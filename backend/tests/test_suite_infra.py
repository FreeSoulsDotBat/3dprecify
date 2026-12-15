"""Guardas da base da suíte do servidor (ADR-0042 §2 e §8) — a suíte vigia a si mesma."""

import os
import re
import subprocess
import sys
from pathlib import Path

import pytest

_TESTS = Path(__file__).parent
_CONTAINER = re.compile(r"\bPostgresContainer\b")


def test_postgres_container_so_aparece_no_conftest() -> None:
    """Um teste que abre o PRÓPRIO Postgres escapa da fixture `docker_disponivel` e, sem Docker,
    vira ERROR em vez de pulo — ou, no gate, deixa de ser coberto pelo `--require-db`. Quem precisa
    de um banco só seu pede `postgres_isolado`."""
    fora = [
        str(arquivo.relative_to(_TESTS))
        for arquivo in sorted(_TESTS.rglob("*.py"))
        if arquivo.name not in {"conftest.py", Path(__file__).name}
        and _CONTAINER.search(arquivo.read_text(encoding="utf-8"))
    ]
    assert fora == [], (
        f"PostgresContainer fora do conftest.py: {fora} — peça a fixture `postgres_isolado`."
    )


def test_mp_stub_fora_da_pasta_billing_falha_com_o_conserto(tmp_path: Path) -> None:
    """O simulador do MP é por pasta (ADR-0042 §8): fora de `tests/billing/` pedir `mp_stub` não
    entrega `None` calado — reprova e diz para onde mover o arquivo. Roda um pytest filho numa
    pasta temporária que importa só a fixture da raiz."""
    (tmp_path / "pytest.ini").write_text("[pytest]\n", encoding="utf-8")
    (tmp_path / "conftest.py").write_text(
        "from tests.conftest import mp_stub  # noqa: F401\n", encoding="utf-8"
    )
    (tmp_path / "test_fora.py").write_text(
        "def test_pede_o_simulador(mp_stub):\n    pass\n", encoding="utf-8"
    )
    backend = _TESTS.parent
    resultado = subprocess.run(
        [sys.executable, "-m", "pytest", "-p", "no:cacheprovider", "-c", "pytest.ini", "-q"],
        cwd=tmp_path,
        env={**os.environ, "PYTHONPATH": str(backend)},
        capture_output=True,
        text=True,
        check=False,
    )
    saida = resultado.stdout + resultado.stderr
    assert resultado.returncode != 0, saida
    assert "mova o arquivo para lá" in saida, saida


def test_seed_grant_de_zero_hora_vence_agora(migrated_db: str) -> None:
    """`expires_delta_h=0` quer dizer "vence agora" — não "ilimitado" (0 é falso em Python, e o
    `if expires_delta_h` antigo o tratava como `None`). Só `None` é sem vencimento."""
    import sqlalchemy as sa

    from tests.helpers import seed_grant

    seed_grant(migrated_db, "infra-zero-h", expires_delta_h=0)
    seed_grant(migrated_db, "infra-sem-vencimento")
    engine = sa.create_engine(migrated_db)
    with engine.connect() as conn:
        linhas = {
            uid: expira
            for uid, expira in conn.execute(
                sa.text(
                    "SELECT account_uid, expires_at FROM entitlement_grants"
                    " WHERE account_uid IN ('infra-zero-h', 'infra-sem-vencimento')"
                )
            )
        }
    engine.dispose()
    assert linhas["infra-zero-h"] is not None
    assert linhas["infra-sem-vencimento"] is None


def test_seed_grant_aceita_a_origem(migrated_db: str) -> None:
    import sqlalchemy as sa

    from tests.helpers import seed_grant

    seed_grant(migrated_db, "infra-origem", source="payment")
    engine = sa.create_engine(migrated_db)
    with engine.connect() as conn:
        origem = conn.execute(
            sa.text("SELECT source FROM entitlement_grants WHERE account_uid = 'infra-origem'")
        ).scalar_one()
    engine.dispose()
    assert origem == "payment"


def test_client_nao_herda_p3d_do_terminal(
    monkeypatch: pytest.MonkeyPatch, request: pytest.FixtureRequest
) -> None:
    """Um `P3D_*` exportado no terminal de quem roda a suíte não pode mudar o app do teste."""
    monkeypatch.setenv("P3D_CORS_ORIGINS", '["https://herdado.example"]')
    c = request.getfixturevalue("client")
    resposta = c.options(
        "/health",
        headers={"Origin": "https://herdado.example", "Access-Control-Request-Method": "GET"},
    )
    assert resposta.headers.get("access-control-allow-origin") != "https://herdado.example"

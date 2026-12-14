"""Guardas da base da suíte do servidor (ADR-0042 §2 e §8) — a suíte vigia a si mesma."""

import os
import re
import subprocess
import sys
from pathlib import Path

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

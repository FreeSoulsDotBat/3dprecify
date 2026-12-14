"""Guardas da base da suíte do servidor (ADR-0042 §2 e §8) — a suíte vigia a si mesma."""

import re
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

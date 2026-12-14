import asyncio
import os
import sys
from collections.abc import Iterator
from functools import lru_cache
from typing import NoReturn

import pytest
from fastapi.testclient import TestClient

from app.main import create_app
from app.settings import Settings

# psycopg async cannot run on Windows' default ProactorEventLoop — tests (and any Windows dev
# server touching DB routes) need the selector loop. Linux (CI/Cloud Run) is unaffected.
# set_event_loop_policy is deprecated from Py 3.14, but we pin >=3.12,<3.13 (pyproject) and it
# is the only policy hook on 3.12 — revisit when the Python pin moves.
if sys.platform == "win32":  # pragma: no cover - platform-specific
    asyncio.set_event_loop_policy(  # pyright: ignore[reportDeprecated]
        asyncio.WindowsSelectorEventLoopPolicy()
    )


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    # @doc ADR-0042 §8 — o app do teste não herda `P3D_*` exportado no terminal de quem roda.
    from app.settings import get_settings

    for chave in [k for k in os.environ if k.startswith("P3D_")]:
        monkeypatch.delenv(chave)
    get_settings.cache_clear()
    app = create_app(Settings(app_env="dev"))
    with TestClient(app, raise_server_exceptions=False) as test_client:
        yield test_client
    get_settings.cache_clear()


# --- Infraestrutura dos testes de banco (E2, ADR-0013; pulo e modo gate: ADR-0042 §2) ------------
# Os testes de banco rodam contra um Postgres de verdade, via testcontainers. O SQLite não é um
# dublê aceito (divergência de dialeto — ADR-0013). O pulo sem Docker mora na fixture de sessão
# `docker_disponivel`: quem pede banco é coberto sem marca nenhuma, e dentro do gate
# (`pytest --require-db`) pular é proibido.


def pytest_addoption(parser: pytest.Parser) -> None:
    # @doc ADR-0042 §2 — o `gate:be` passa --require-db; à mão, o comando não a leva.
    parser.addoption(
        "--require-db",
        action="store_true",
        default=False,
        help="modo gate: sem Docker, teste de banco dá ERROR em vez de ser pulado",
    )


@lru_cache
def _docker_available() -> bool:
    try:
        from testcontainers.core.docker_client import DockerClient

        DockerClient()
        return True
    except Exception:  # qualquer falha de daemon/conexão quer dizer "sem Docker aqui"
        return False


@pytest.fixture(scope="session")
def docker_disponivel(request: pytest.FixtureRequest) -> None:
    # @doc ADR-0042 §2 — o pulo vive aqui; com --require-db a mesma condição é ERROR, nunca pulo.
    if _docker_available():
        return
    if request.config.getoption("--require-db"):
        pytest.fail(
            "DOCKER INDISPONÍVEL — modo gate: pular é proibido; ligue o Docker Desktop "
            "(docs/environments.md, seção 'Ferramentas locais')",
            pytrace=False,
        )
    pytest.skip(
        "DOCKER INDISPONÍVEL — teste de banco PULADO; o gate (pnpm gate:all) exige o Docker"
    )


@pytest.fixture(scope="session")
def postgres_url(docker_disponivel: None) -> Iterator[str]:
    """Um Postgres de verdade para a sessão de testes (testcontainers), URL psycopg3."""
    import os

    # O Ryuk (sidecar que limpa os containers) falha no mapeamento de porta em algumas instalações
    # Docker Desktop/Windows; o gerenciador de contexto abaixo já garante a limpeza.
    os.environ.setdefault("TESTCONTAINERS_RYUK_DISABLED", "true")
    from testcontainers.postgres import PostgresContainer

    with PostgresContainer("postgres:17-alpine", driver="psycopg") as pg:
        yield pg.get_connection_url()


@pytest.fixture
def postgres_isolado(docker_disponivel: None) -> Iterator[str]:
    """Um Postgres só deste teste (testcontainers), para o que a sessão não consegue medir: partir
    de uma revisão antiga do esquema, ou fazer `downgrade` até a base. A guarda
    `test_suite_infra.py` proíbe abrir `PostgresContainer` fora deste arquivo."""
    import os

    os.environ.setdefault("TESTCONTAINERS_RYUK_DISABLED", "true")
    from testcontainers.postgres import PostgresContainer

    with PostgresContainer("postgres:17-alpine", driver="psycopg") as pg:
        yield pg.get_connection_url()


@pytest.fixture(scope="session")
def migrated_db(postgres_url: str) -> Iterator[str]:
    """Aponta o app para o banco do container (env) e aplica as migrações até a última (`head`),
    na sessão inteira."""
    import os

    from alembic.config import Config

    from alembic import command
    from app.db import reset_engine_for_tests
    from app.settings import get_settings

    old = os.environ.get("P3D_DATABASE_URL")
    os.environ["P3D_DATABASE_URL"] = postgres_url
    get_settings.cache_clear()
    reset_engine_for_tests()
    command.upgrade(Config("alembic.ini"), "head")
    yield postgres_url
    if old is None:
        os.environ.pop("P3D_DATABASE_URL", None)
    else:
        os.environ["P3D_DATABASE_URL"] = old
    get_settings.cache_clear()
    reset_engine_for_tests()


# --- Simulador do Mercado Pago (E6; por pasta: ADR-0042 §8) ---------------------------------------
# O `mp_stub` autouse vive em `tests/billing/conftest.py` e vale para quem mora naquela pasta.
# Esta versão, da raiz, só existe para dar o conserto a quem o pede de fora dela.


@pytest.fixture
def mp_stub() -> NoReturn:
    # @doc ADR-0042 §8 — a mais próxima vence: em tests/billing/ vale a autouse; fora, esta falha.
    pytest.fail(
        "a fixture `mp_stub` só existe para testes em tests/billing/ — mova o arquivo para lá",
        pytrace=False,
    )

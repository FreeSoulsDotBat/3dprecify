"""Infraestrutura de teste da cobrança (E6; simulador por pasta: ADR-0042 §8).

Todo teste que mora em `tests/billing/` recebe o simulador do Mercado Pago, sem lista de módulos
para alguém lembrar de atualizar. Fora desta pasta, pedir `mp_stub` reprova com o conserto (ver
`tests/conftest.py`).
"""

from collections.abc import Iterator
from typing import TYPE_CHECKING

import pytest

if TYPE_CHECKING:
    from tests.mp_stub.stub import MPStub


@pytest.fixture(autouse=True)
def mp_stub(request: pytest.FixtureRequest) -> Iterator["MPStub | None"]:
    # @doc ADR-0042 §8 — o simulador é por pasta: quem mora em tests/billing/ o recebe, sem lista.
    """Autouse para os testes desta pasta que pedem banco (`migrated_db`):

    1. Instala o simulador LOCAL do MP (T011b, `tests/mp_stub/stub.py`) como transporte httpx de
       todo `MercadoPagoProvider` durante o teste — nenhum teste de cobrança toca a rede real
       (`test_billing_security.py`, T007, é FROZEN e não leva essa fiação por conta própria).
    2. Apaga `billing_events`/`subscriptions` e as concessões `source='payment'` ANTES de cada
       teste.
       `test_billing_security.py::test_SEC105_unknown_subscription_grants_nothing` afirma uma
       contagem GLOBAL de `entitlement_grants WHERE source='payment'` igual a zero — diferente das
       demais asserções da casa, escopadas por uid — o que só vale com isolamento por teste nestas
       três tabelas (por ordem de arquivo ele roda DEPOIS de SEC201/203/204, que gravam concessões
       legitimamente).

    Entrega a instância de `MPStub` para `test_billing_terminus.py` (T008) usar a API de cadastro
    (`mp_stub.create_preapproval(...)`, `.authorize_payment(...)`, `.fire_webhook(...)`); a suíte
    SEC congelada nunca o cita pelo nome, e o autouse segue valendo.
    """
    if "migrated_db" not in request.fixturenames:
        yield None
        return

    import sqlalchemy as sa
    from sqlalchemy import text

    from app.billing.providers import mercadopago as mp_provider

    url = request.getfixturevalue("migrated_db")
    engine = sa.create_engine(url)
    with engine.begin() as conn:
        conn.execute(text("DELETE FROM entitlement_grants WHERE source = 'payment'"))
        conn.execute(text("DELETE FROM billing_events"))
        conn.execute(text("DELETE FROM subscriptions"))
    engine.dispose()

    import httpx

    from tests.mp_stub.stub import MPStub

    stub = MPStub(db_url=url)
    mp_provider.set_test_transport(httpx.ASGITransport(app=stub.asgi_app))
    try:
        yield stub
    finally:
        mp_provider.set_test_transport(None)

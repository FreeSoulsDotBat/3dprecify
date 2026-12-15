"""Shared test helpers (E2): token stub + ledger seeding — one source, no per-file copies."""

from datetime import UTC, datetime, timedelta
from typing import Any

import pytest
import sqlalchemy as sa

from app import auth


def patch_verify(
    monkeypatch: pytest.MonkeyPatch,
    uid: str,
    email: str | None = None,
    name: str | None = None,
) -> None:
    """Deterministic token verification: any bearer resolves to the given uid/email/name.

    ``name`` mirrors the Firebase ID-token ``name`` claim the export reads for seller identity
    (FR-514 / Q13) — absent by default, so existing callers are unchanged."""

    def ok(_token: str) -> dict[str, Any]:
        claims: dict[str, Any] = {"uid": uid}
        if email:
            claims["email"] = email
        if name:
            claims["name"] = name
        return claims

    monkeypatch.setattr(auth.firebase_auth, "verify_id_token", ok)


def seed_grant(
    db_url: str,
    uid: str,
    *,
    email: str | None = None,
    expires_delta_h: int | None = None,
    revoked: bool = False,
    source: str = "beta",
) -> None:
    """Insere conta + concessão no ledger direto (costura de teste — em produção, só pelo CLI).

    `expires_delta_h=0` vence AGORA; só `None` é sem vencimento."""
    engine = sa.create_engine(db_url)
    now = datetime.now(UTC)
    with engine.begin() as conn:
        conn.execute(
            sa.text(
                "INSERT INTO accounts (account_uid, email) VALUES (:uid, :email)"
                " ON CONFLICT (account_uid) DO NOTHING"
            ),
            {"uid": uid, "email": email},
        )
        conn.execute(
            sa.text(
                "INSERT INTO entitlement_grants"
                " (id, account_uid, source, granted_by, granted_at, expires_at, revoked_at)"
                " VALUES (gen_random_uuid(), :uid, :source, 'test-operator', :now, :exp, :rev)"
            ),
            {
                "uid": uid,
                "source": source,
                "now": now,
                "exp": (now + timedelta(hours=expires_delta_h))
                if expires_delta_h is not None
                else None,
                "rev": now if revoked else None,
            },
        )
    engine.dispose()

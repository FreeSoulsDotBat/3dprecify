# Contratos — 020 · A Shopee de outubro

**Nenhum contrato muda nesta fatia.** Declarado de propósito, para a revisão conferir por FORMA:

| Contrato | Arquivo | Muda? | Como se prova |
|---|---|---|---|
| API HTTP (OpenAPI → Orval) | `contracts/openapi.json` · `apps/web/src/shared/api/generated.ts` | **não** | nenhuma rota/modelo de `backend/app/api/**` é tocado; o drift-guard do CI fica verde sem regeneração |
| Esquema do catálogo (Zod no cliente, Pydantic no servidor) | `apps/web/src/shared/fee-catalog/fee-catalog.ts` · `backend/app/api/fee_catalog.py` | **não** | `schemaVersion "1"` fica; só VALORES mudam (`data-model.md`) |
| Motor de preço | `packages/pricing-core/**` (ADR-0011, 4.2.0) | **não** | `git diff develop -- packages/pricing-core` vazio (SC-004) |
| Envelope congelado / documento de simulação | ADR-0019 / ADR-0021 | **não** | nenhuma linha de `entities/history`, `entities/scenario`, `backend/alembic/**` |

O único "contrato" que a fatia altera é o **dado** do artefato servido, cuja forma antes→depois campo a campo está em
`../data-model.md`.

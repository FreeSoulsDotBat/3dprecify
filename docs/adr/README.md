# Architecture Decision Records

MADR-style. One file per decision: `NNNN-kebab-title.md`. Use `template.md`. Statuses: Proposed → Accepted → Superseded.
Every ADR lists ≥3 options with pros/cons/scalability/confidence (Constitution). Link ADRs from the relevant
`plan.md` Constitution Check.

## Index
| ADR | Title | Status |
|-----|-------|--------|
| [0001](0001-development-process.md) | Development process & meta-plan | Accepted (nota 2026-12-09: refinado pelo 0006) |
| [0002](0002-api-contract-error-observability.md) | API contract, wire casing, error model & observability | Accepted |
| [0003](0003-no-inference-decide-before-implement.md) | Architecture & standards decided before implementation (no inference) | Accepted |
| [0004](0004-technology-stack-and-coding-standards.md) | Technology stack & coding standards (full ratified stack) | Accepted (emendado pelo 0036, 2026-12-09) |
| [0005](0005-environments-and-promotion.md) | Environments (local/UAT/prod) & promotion model | Accepted |
| [0006](0006-branching-and-pr-automation.md) | Branching model, PR automation, convention-only protection | Accepted (superseded in part pelo 0040 P17 + TP-03b, 2026-12-09) |
| [0007](0007-design-system-layer.md) | Design system layer — Radix behavior skinned with `tf-*` tokens | Accepted (emendado pelo 0037, 2026-12-09) |
| [0008](0008-pricing-core-versioning-rounding.md) | pricing-core version registry & rounding policy | Accepted |
| [0009](0009-machine-hour-cost-recovery.md) | Machine-hour capital-recovery method | Accepted |
| [0010](0010-marketplace-fee-catalog-architecture.md) | Marketplace fee-catalog architecture (served endpoint + persisted cache + bundled seed · ML PR-ingestion · freight model) | Accepted (Part 3 ingestion runtime amended 2026-07-24 → CI-first; emendado pelo 0040 e pelo 0036, 2026-12-09) |
| [0011](0011-pricing-core-3-0-0-multichannel-result-contract.md) | pricing-core 3.0.0 — multi-channel result contract, band fixed-point & snapshot policy (extends ADR-0008) | Accepted |
| [0012](0012-entitlement-flag-mechanism.md) | Entitlement flag mechanism — server-authoritative Postgres ledger, per-request check (TD-005) | Accepted (emendado pelo 0035, 2026-12-09) |
| [0013](0013-persistence-stack.md) | Persistence stack — SQLAlchemy 2.0 typed + Alembic + psycopg3 on PostgreSQL (TD-004) | Accepted |
| [0014](0014-knowledge-graph-maintenance-and-agent-search.md) | Knowledge-graph maintenance (refresh on every `develop` merge) & graph-first agent code search (graphify) | Accepted |
| [0015](0015-e3-bom-entitlement-enforcement.md) | E3 BOM entitlement — server-informed feature guard over a client-side compute (extends ADR-0012) | Accepted (superseded in part pelo 0035/DEC-050, 2026-12-09) |
| [0016](0016-pricing-core-3-1-0-bom-compose-contract.md) | pricing-core 3.1.0 — `computeBom` assembly contract with per-channel rollup (extends ADR-0008/0011) | Accepted |
| [0017](0017-kit-save-materialization.md) | Kit-save materialization — atomic txn, path-scoped FR-310 relaxation, name-dedup (extends ADR-0013) | Accepted (emendado pelo 0039 e pela Emenda 2026-12-08, TB-37b) |
| [0018](0018-offline-snapshot-outbox.md) | Offline snapshot outbox — device-durable queue, exactly-once sync, entitlement at sync | Accepted (emendado pelo 0036, 2026-12-09) |
| [0019](0019-snapshot-immutability-enforcement.md) | Snapshot immutability — enforcement in depth + provenance without a foreign key | Accepted |
| [0020](0020-export-artifact-rendering.md) | Export artifact rendering — server-rendered PDF/CSV behind an active-entitlement gate | Accepted |
| [0021](0021-scenario-persistence-live-reference-model.md) | Scenario persistence & the live-reference model — hybrid JSONB config, store-intent/resolve-live, no-FK Product-or-Kit basis (extends ADR-0013/0017) | Accepted |
| [0022](0022-token-cost-engineering-dev-workflow.md) | Token-cost engineering of the dev workflow — per-role model routing + command-output filter + graphify auto-rebuild (amends ADR-0014) | Accepted |
| [0023](0023-payments-mercado-pago-recurring.md) | Payments — Mercado Pago recurring (preapproval + hosted checkout, verify-by-lookup, exactly-once inbox, shared grant_writer, Play flag-ready OFF; extends ADR-0012) | Accepted (gate do E6 PR-A, T020) |
| [0024](0024-progressive-price-bands.md) | Bandas de preço progressivas — comissão por parcela, sem reinterpretar o passado (014/PR-A) | Accepted (2026-08-30 — em revisão dedicada no fechamento do 019, não no gate do 014; a prova de três pontos re-executada) |
| [0025](0025-marketplace-level-fee-axes.md) | Eixos de tarifa de nível de marketplace (custo fixo ML) | Accepted em parte (2026-12-09: §3.4 e §3.5, rodando desde o 016); o resto (§3.1–3.3) segue Proposed — adiado com ML/US6-ML/M6 do ADR-0040 |
| [0026](0026-pricing-core-4-0-0-waste-removal.md) | pricing-core 4.0.0 — remoção do `wasteGrams` e a regra de leitura do legado | Accepted (2026-08-07) |
| [0027](0027-price-dependent-fixed-fee-and-surcharges.md) | Taxa fixa como função do preço + sobretaxas por item (pricing-core 4.1.0) | Accepted (2026-08-07) |
| [0028](0028-laco-mensal-coletor-emite-fatia.md) | O laço mensal de tarifas — coletor emite FATIA, a composição publica (017; emendado pelo 0040) | Accepted (2026-12-09) |
| [0029](0029-semente-como-projecao-gerada.md) | A semente como projeção gerada do artefato servido (017; emendado pelo 0040) | Accepted (2026-12-09) |
| [0030](0030-ocr-admissivel-para-dinheiro.md) | OCR admissível para dinheiro — motor fixado, endereço por bytes, guardas conjuntivas (017) | Proposed (flip no gate da M3 do ADR-0040, ex-PR-C do 017) |
| [0031](0031-desktop-composition-gate.md) | O gate de composição desktop, e a invariância mobile por construção (018; §Emendas 2026-08-26 e §2 2026-08-27/29) | Accepted (2026-08-26) |
| [0032](0032-primitivos-do-porte-do-design.md) | Os primitivos do porte — onde cada classe `tf-*` mora, e como o porte não cria uma segunda camada (estende ADR-0007) | Accepted (2026-08-30; emendado pelo 0037, 2026-12-09) |
| [0033](0033-observacao-e-fixacao-de-preco.md) | Observação de preço, fixação de preço e unicidade de nome — o Catálogo ganha dado novo sem virar fonte de preço (019/PR-D) | Accepted (2026-08-30) |
| [0034](0034-orcamento-montado-motor-e-congelamento.md) | "Montar e Enviar" — `computeQuote` no motor e o congelamento pela maquinaria do E4 (019/PR-E) | Accepted (2026-08-30) |
| [0035](0035-politica-central-de-acesso-premium.md) | Política central de acesso Premium — uma tabela de acesso, com o servidor como autoridade (ARQ-01 da homologação técnica) | Accepted (2026-12-08; emendado pelo 0036, 2026-12-09) |
| [0036](0036-estrutura-shared-dominio-componente-burro.md) | Um lugar só para o que se repete, uma entrada por domínio e o componente burro (ARQ-02, ARQ-03, ARQ-06 da homologação técnica) | Accepted (2026-12-08) |
| [0037](0037-um-jeito-de-estilizar.md) | Um jeito de estilizar — aparência só em CSS com tokens do DS, Tailwind só para layout (ARQ-04 da homologação técnica) | Accepted (2026-12-08) |
| [0038](0038-logs-por-jornada.md) | Logs legíveis por jornada — três ids, um catálogo de eventos e todo passo de toda requisição (ARQ-05 da homologação técnica; emenda o ADR-0002 §5) | Accepted (2026-12-08) |
| [0039](0039-entidades-referencia-nao-copia.md) | Entidades por referência, não por cópia — super-tabela "item precificável", avulso embutido, apagar = marcar (ARQ-07 da homologação técnica; substitui em parte ADR-0017 §4/§6, ADR-0021 e ADR-0033 §2) | Accepted (2026-12-08) |
| [0040](0040-motor-de-busca-de-tarifas.md) | O motor de busca de tarifas — um coletor por marketplace, duas fontes por número, vida visível e conserto por agente com o dono no fim (ARQ-09 da homologação técnica; emenda ADR-0010, 0028, 0029) | Accepted (2026-12-09) |
| [0041](0041-assinaturas-duas-portas-um-admin.md) | Assinaturas com duas portas — um estado canônico, empurrar + puxar + conferir, e um admin único (ARQ-08 da homologação técnica; emenda ADR-0012, 0023, 0035, 0038 e a spec 012) | Accepted (2026-12-11) |
| [0042](0042-gate-e-ci-honestos.md) | Gate e CI honestos — vermelho diz a causa, verde quer dizer que tudo rodou (FT-01; emenda o pulo sem Docker do ADR-0013) | Proposed (2026-12-14) |

## Pending (to be written; numbers assigned when authored)
- ~~Assinaturas — modelo canônico de estados, admin e as duas portas (ARQ-08)~~ → **resolved as ADR-0041**
  (2026-12-11).
- Painel de saúde no admin (ARQ-10, demanda do dono em 2026-12-11 no gate do ADR-0041); ainda sem ADR.
- ~~Payments — Google Play Billing vs Mercado Pago recurring~~ → **resolved as ADR-0023** (2026-07-20;
  Play Billing's own ADR is authored at E7 turn-on).

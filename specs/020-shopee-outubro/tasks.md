# Tasks: A Shopee de outubro (FT-13)

**Input**: `specs/020-shopee-outubro/` — spec.md (US1–US4, FR-001..012, SC-001..006), plan.md (arquivos exatos, testes,
riscos, decisões P-1/P-2), research.md (R1–R12), data-model.md (antes→depois campo a campo), quickstart.md (comandos e
valores esperados), contracts/README.md (nenhum contrato muda).

**Executor**: domínio de preço → **opus** (CLAUDE.md, escalação NÃO-NEGOCIÁVEL). Testes vistos **vermelhos** antes do
dado mudar (TDD, como o hotfix A2).

**Commits** (a revisão lê um de cada vez — US3 e P-2):
1. `test(extracao)`: a extração mecânica de P-2 (Fase 2) — nenhum valor esperado muda.
2. `test(020)`: a suíte nova vermelha (Fase 3, T005).
3. `fix(catalogo)`: o dado + a semente + os re-baselines (Fase 3).
4. `docs(fonte)`: FONTE-002, FONTE-001, spec 016, evidência (Fase 4).
5. `fix(copy)`: o aviso da regressiva (Fase 6).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode rodar em paralelo (arquivos diferentes, sem dependência pendente)
- **[Story]**: US1–US4 do spec

---

## Phase 1: Setup

- [x] T001 Conferir a pré-condição do gerador: nenhum `*.verdict.json` pendente em `packages/fee-ingest/` (quickstart §0; risco 2 do plano) e `git status` limpo fora de `specs/020-shopee-outubro/`, `docs/fontes/`, `docs/product/020-*` e `docs/token-ledger.md`
- [x] T002 Rodar a linha de base: `pnpm vitest run apps/web/src/features/calculator apps/web/src/shared/fee-catalog packages/fee-ingest packages/pricing-core` e `pnpm gate:artifact` — anotar contagem de testes e verde (prova de que a base estava verde antes de qualquer mudança)
- [x] T003 Registrar o SHA-256 do `backend/app/data/catalog.json` e das seções AMAZON e MERCADO_LIVRE (script descartável do quickstart §3) em `specs/020-shopee-outubro/evidence/antes.txt`

---

## Phase 2: Foundational — extração dos testes que leem o catálogo (P-2, commit 1)

**Purpose**: pagar a exceção datada `EXCECOES_DATADAS` ANTES de mudar o dado, para que os re-baselines da Fase 3 já
caiam nos arquivos `*.artifact.test.ts`. Mecânico: blocos movidos verbatim, nenhum valor esperado muda.

- [x] T004 Mover verbatim os blocos `describe` que leem o artefato de `apps/web/src/features/calculator/fee-prefill.test.ts` para o novo `apps/web/src/features/calculator/fee-prefill.artifact.test.ts`, e o bloco T046 de `apps/web/src/features/calculator/calculator-model.test.ts` para o novo `apps/web/src/features/calculator/calculator-model.artifact.test.ts` (imports mínimos; mesmos nomes de teste); remover as duas linhas de `EXCECOES_DATADAS` em `packages/fee-ingest/src/catalog-artifact.artifact.test.ts`; provar: mesma contagem total de testes que T002, todos verdes, meta-guarda verde; commit `test(extracao)`

**Checkpoint**: base verde, extração isolada num commit.

---

## Phase 3: User Story 1 — O preço Shopee usa a tabela de outubro (P1) 🎯 MVP

**Goal**: a taxa Shopee calculada é a de 01/10/2026 (R$ 4,50; metade do preço abaixo de R$ 9; CPF alto volume R$ 7,50).

**Independent Test**: `pnpm vitest run apps/web/src/features/calculator/shopee-outubro.artifact.test.ts` — os 10
cenários da US1 ao centavo, sobre o servido e sobre a semente.

### Tests for User Story 1 (escritos antes, vistos vermelhos)

- [x] T005 [US1] Criar `apps/web/src/features/calculator/shopee-outubro.artifact.test.ts` com os itens 1–4 de plan.md §Testes (taxa no preço sobre [servido, semente] · ida e volta pelo motor · sem degrau em R$ 9 com varredura 0,30–20,00 · mutação março→outubro 35,30→35,93 e 39,05→39,68 com fixture de março sem literal de `catalogVersion`); rodar e registrar que está **vermelho** contra o catálogo de março; commit `test(020)`

### Implementation for User Story 1

- [x] T006 [US1] Editar `backend/app/data/catalog.json` exatamente como data-model.md §1/§3/§4: entrada catch-all `[0,8)`→`[0,9)` (PCT_OF_PRICE 50) e `[8,80)` 4→`[9,80)` 4.5; entrada `CPF_ALTO_VOLUME` faixa `[12,80)` 7→7.5; `effectiveDate` `2026-10-01` e `lastReviewed` `2026-12-12` nas duas; `catalogVersion` `2026-12-12.0` e `generatedAt` conforme research (via `nextCatalogVersion`); nada mais
- [x] T007 [US1] Regenerar a semente com `pnpm fee:build` (nunca à mão) → `apps/web/src/shared/fee-catalog/seed.data.json`; conferir o desfecho impresso e que `seed-projection.artifact.test.ts` passa
- [x] T008 [P] [US1] Re-baseline em `apps/web/src/shared/fee-catalog/fee-catalog.artifact.test.ts` (describe Shopee: `[0,9)` · `[9,80)` · 4.5), com os valores antes→depois do quickstart §4
- [x] T009 [P] [US1] Re-baseline em `apps/web/src/features/calculator/fee-prefill.artifact.test.ts` (blocos Shopee US18/US17/A1 + `resolveSlot` movidos no T004)
- [x] T010 [P] [US1] Re-baseline em `apps/web/src/features/calculator/calculator-model.artifact.test.ts` (pin T046 56,66 → 57,29)
- [x] T011 [P] [US1] Re-baseline do e2e em `apps/web/tests/e2e/shopee-profile-volumoso.spec.ts` (35,30→35,93 · 39,05→39,68; o volumoso 109,58 fica)
- [x] T012 [P] [US1] Corrigir no lugar, mesmo número de linhas, os comentários que ficariam falsos: `apps/web/src/features/calculator/fee-prefill.ts:249–250` (R$ 8/R$ 4,00 → R$ 9/R$ 4,50) e `apps/web/src/features/calculator/calculator-model.ts:88` (R$ 8 → R$ 9)
- [x] T013 [US1] Rodar `shopee-outubro.artifact.test.ts` + os re-baselines → **verdes**; commit `fix(catalogo)` (dado + semente + re-baselines + comentários)

**Checkpoint**: US1 entregue e provada; a fatia já é útil sozinha.

---

## Phase 4: User Story 2 — Cada número novo diz de onde veio (P1)

**Goal**: FONTE-002 com citações literais, evidência versionada, FONTE-001 marcado, Clarification no spec 016.

**Independent Test**: abrir `docs/fontes-verbatim.md` FONTE-002 e conferir cada número contra
`docs/fontes/shopee-26839-2026-12-12/` (SHA256SUMS confere).

- [x] T014 [P] [US2] Escrever `## FONTE-002` em `docs/fontes-verbatim.md` a partir do Anexo A do plano (URLs 26839/18483/18484/23431, leitura 2026-12-12 em navegador real, tabelas em imagem, citações literais por número, vigência inferida ~85%, regra do CPF < 450 com evidência ~85%, contradição interna do 18484, seção "Onde isso vive no código"); marcar os itens 1–3 do FONTE-001 "superado por FONTE-002 em 2026-12-12" sem reescrever citações
- [x] T015 [P] [US2] Trocar a âncora de `apps/web/src/shared/fee-catalog/seed.ts:5` para `@doc FONTE-002` (≤ 100 colunas) e as linhas `apps/web/src/shared/i18n/messages/calculator.pt-br.ts:310–311` por uma âncora `@doc FONTE-002`; `:250` "R$ 8"→"R$ 9" no lugar
- [x] T016 [P] [US2] Acrescentar `### Session 2026-12-12` em `specs/016-correcao-homologacao/spec.md` (Anexo B do plano): FR-927 e SC-909 com o valor antigo riscado ao lado do novo (molde da FR-111a do 005), limiar R$ 9, regra vale para CPF < 450, uma linha no topo da US18
- [x] T017 [US2] Conferir `docs/fontes/shopee-26839-2026-12-12/SHA256SUMS` (`sha256sum -c`) e rodar `pnpm vitest run packages/repo-audit` (FONTE-002 citado, nenhuma âncora morta, densidade não sobe); commit `docs(fonte)`

**Checkpoint**: todo número novo é rastreável.

---

## Phase 5: User Story 3 — Nada além disso muda (P1)

**Goal**: provar por forma e por teste que só a Shopee de outubro mudou.

**Independent Test**: quickstart §3 (diffs e script de seções) + os testes "devem continuar verdes" do plano.

- [x] T018 [US3] Rodar o script de seções do quickstart §3 e gravar em `specs/020-shopee-outubro/evidence/depois.txt`: AMAZON e MERCADO_LIVRE com SHA-256 idêntico ao T003; na Shopee, `freightSubsidyInfo` e `optionalSurcharges` idênticos
- [x] T019 [US3] Provar diffs vazios: `git diff develop -- packages/pricing-core backend/app/api backend/alembic contracts apps/web/src/entities specs/005-* specs/017-* docs/adr` (SC-004 e escopo); `packages/fee-ingest` só com a linha removida de `EXCECOES_DATADAS`
- [x] T020 [US3] Rodar os existentes que devem continuar verdes sem edição (lista do plano §Testes: `seed-projection`, `artifact-fixed-point`, `band-dominance`, `freight-declared`, `frozen-payload`, `voucher-legacy-payload`, `use-fee-catalog*`, `backend/tests/test_fee_catalog.py`) e registrar o resultado em `specs/020-shopee-outubro/evidence/depois.txt`
- [x] T021 [US3] Varredura SC-006 com o escopo de research R7 (quickstart §5): nenhum requisito vivo cita R$ 8 ou R$ 4,00 como valor atual da Shopee; resultado em `specs/020-shopee-outubro/evidence/depois.txt`

**Checkpoint**: a fatia mexeu só no que devia.

---

## Phase 6: User Story 4 — O aviso da regressiva cita a Shopee com fonte e data (P2)

**Goal**: o aviso atribui o exemplo ao art. 18484 com a data da leitura e mantém "o app não estima".

**Independent Test**: `pnpm vitest run apps/web/src/features/calculator/shopee-warnings.test.tsx apps/web/src/shared/i18n/copy-honesty.test.ts`.

- [x] T022 [US4] Asserções novas em `apps/web/src/features/calculator/shopee-warnings.test.tsx` (título 26839→18484; contém "artigo da Shopee sobre a comissão de vendedores CPF", "12/12/2026", "não aplicamos nenhuma estimativa", os dois pontos verbatim) → ver **vermelho**
- [x] T023 [US4] Trocar `shopeeWarnings.regressiveBody` em `apps/web/src/shared/i18n/messages/calculator.pt-br.ts` pelo texto aprovado no plano (research R6); atualizar a atribuição em `apps/web/src/shared/i18n/copy-honesty.test.ts:32–34` (26839→18484, mesmo número de linhas) → **verde**; commit `fix(copy)`

---

## Phase 7: Polish & Cross-Cutting

- [x] T024 `pnpm gate:all` verde (com Docker ligado; Postgres pelo testcontainers) — 2198/2198 front + 643 back, 6 contratos mantidos (2026-12-12), depois do 6º commit: `use-fee-catalog.test.ts` tinha a literal `catalogVersion "2026-08-20.0"` (classe do ADR-0029) e passou a derivar a versão da semente
- [x] T025 Rodar o e2e afetado: `pnpm e2e -- shopee-profile-volumoso` (servidores órfãos de :4173/:8100/:8200 mortos antes — memória `e2e-orphaned-preview-server`)
- [x] T026 Percorrer o quickstart inteiro e marcar cada valor esperado como conferido em `specs/020-shopee-outubro/evidence/depois.txt`
- [x] T027 Homologação visual pelo `qa-produto` (quickstart §7): mutação no navegador, congelado com SHA-256 idêntico, aviso a 360/1280 px com geometria do DOM, selo "atualizada em 12/12/2026" — sai como **CORREÇÃO DECLARADA** (Rodada 1 aberta) — PASS COM RESSALVAS 93%, 28 capturas, 6/6 itens ao centavo (`evidence/homologacao/RELATORIO.md`); F-01 (critério do PDF) corrigido no quickstart
- [ ] T028 Linha do `docs/token-ledger.md` com o custo real da implementação; marcar a FT-13 como entregue em `docs/homologacao/tecnica/familias-e-backlog.md`; push + PR para `develop` (merge do dono)

---

## Dependencies & Execution Order

- **Setup (T001–T003)** → **Foundational (T004)** → **US1 (T005–T013)** → US2, US3, US4.
- US1 bloqueia US3 (a prova do "nada mais muda" é sobre o dado já mudado).
- US2 e US4 são independentes entre si e de US3; US2-T015 e US4-T023 tocam o mesmo arquivo `calculator.pt-br.ts` →
  não rodar em paralelo.
- Polish depende de todas.

### Within US1
T005 (vermelho) → T006 → T007 → T008–T012 [P] → T013 (verde).

## Parallel Example: User Story 1

```text
Depois do T007:
T008 fee-catalog.artifact.test.ts  |  T009 fee-prefill.artifact.test.ts  |  T010 calculator-model.artifact.test.ts
T011 shopee-profile-volumoso.spec.ts  |  T012 comentários em fee-prefill.ts e calculator-model.ts
```

## Implementation Strategy

- **MVP = US1** (Fases 1–3): o número certo, provado. Já entrega o valor da fatia.
- Depois US2 (rastreabilidade) e US3 (prova do escopo), ambos P1 e obrigatórios para o merge.
- US4 (P2) fecha a fatia; tudo numa PR só, em 5 commits legíveis um a um.

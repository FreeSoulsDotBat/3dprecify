# Implementation Plan: A Shopee de outubro (FT-13)

**Branch**: `020-shopee-outubro` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/020-shopee-outubro/spec.md` · brief `docs/product/020-shopee-outubro-brief.md`
§7 (decisões do dono P1–P4, 2026-12-12) · evidência `docs/fontes/shopee-26839-2026-12-12/`.

**Note**: autor `arquiteto` (opus — domínio de preço, escalação obrigatória do CLAUDE.md/ADR-0022). Autoridade técnica
desta fatia: [research.md](research.md) (R1–R12). **[medido]** = arquivo:linha lido em 2026-12-12.

## Summary

Fatia de **dado**: as duas entradas Shopee do catálogo servido passam para a tabela vigente desde 01/10/2026 — banda
`[0,9)` com `PCT_OF_PRICE 50` (era `[0,8)`), banda `[9,80)` com R$ 4,50 (era `[8,80)` com R$ 4), `CPF_ALTO_VOLUME`
`[12,80)` com R$ 7,50 (era R$ 7) — com `effectiveDate 2026-10-01`, `lastReviewed 2026-12-12` e
`catalogVersion 2026-12-12.0`. Caminho: **edição à mão do artefato servido** (política escrita no ADR-0010 `:158–159` e
no ADR-0040 §7 `:396`; precedentes hotfix A2 e 016/PR-F) **+ `pnpm fee:build`** para regenerar a semente (ADR-0029 —
semente é saída, nunca editada). Nenhuma mudança de forma, de contrato ou de `pricing-core` (o limiar é a borda da
banda e o motor deriva os candidatos do dado — `channels.ts:335–337` [medido]). Junto: verbete FONTE-002, marcas de
superação no FONTE-001, Clarification datada no FR-927 do 016 e o aviso da regressiva atribuindo o exemplo ao art. 18484
com a data da leitura.

## Technical Context

**Language/Version**: TypeScript (Node 24, `engines >=24 <25`) no front e nos pacotes; Python 3.12 no backend (não tocado).

**Primary Dependencies**: nenhuma nova. Usa o que existe: `@3dprecify/pricing-core` 4.2.0 (`bandContaining`,
`bandFixedFee`, `grossUp` — `index.ts:40` [medido]), Zod do catálogo (`fee-catalog.ts`), gerador `packages/fee-ingest`
(`build.mjs`, `projectSeed`), `computeFromForm` + `defaultCalcValues` do formulário (`calculator-model.ts:452`,
`calculator-schema.ts:300`).

**Storage**: arquivo versionado `backend/app/data/catalog.json` (servido pelo backend com ETag) → semente gerada
`apps/web/src/shared/fee-catalog/seed.data.json` → cache do cliente em IndexedDB. Nenhuma migração, nenhuma tabela.

**Testing**: vitest (unit/integração, incluindo o subconjunto `pnpm gate:artifact`), Playwright e2e (`pnpm e2e`),
`packages/repo-audit` (âncoras `@doc` e catraca de densidade), homologação visual por `qa-produto` em navegador real.

**Target Platform**: PWA web (mobile-first + desktop) e o mesmo núcleo para Android; offline via semente.

**Project Type**: monorepo web (front `apps/web` + backend `backend` + pacotes `packages/*`).

**Performance Goals**: N/A — a semente cresce 0 bytes de forma (só valores); orçamento de boot SC-810 intacto (o guarda
`seed-projection.artifact.test.ts:82–84` continua valendo).

**Constraints**: offline-capable (semente = projeção do servido); `pricing-core` com diff vazio (SC-004); Amazon/ML byte a
byte (SC-003); congelados imutáveis (ADR-0019); rótulo de versão sem literal em teste (ADR-0029); comentários pelo
padrão `@doc` (≤ 100 colunas, catraca de densidade só desce).

**Scale/Scope**: 10 valores em 1 arquivo de dado + 1 semente gerada + 1 texto de aviso + 6 comentários no lugar + 1
suíte nova + 5 testes re-baselinados + 2 documentos (FONTE, Clarification). Custo **P**. Sem deploy (decisão de
2026-07-09); exposição real hoje = zero.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **I. Scalability & Quality First** — a correção usa o caminho que escala (dado no artefato único servido +
      semente gerada, compartilhado por web e Android); não cria entrada paralela por data nem atalho no motor. A
      vigência por data (ADR-0040 §7) fica para a M3, onde é decisão estrutural.
- [x] **II. Truth Over Approval** — todo número novo tem citação literal e captura versionada (FONTE-002, SHA256SUMS);
      as três incertezas reais estão declaradas com confiança: vigência 01/10 (~85%), CPF < 450 com a metade abaixo de
      R$ 9 (~85%), R$ 7,50 do CPF de alto volume (~95%). Premissa errada do brief sinalizada: "o selo mostra 'vigente
      desde 01/10/2026'" é **falso** — o selo da comissão só mostra `lastReviewed` (`fee-seal.tsx:153`) → P-1.
- [x] **III. Test-First** — testes numéricos planejados ANTES (suíte nova red-first contra o artefato atual; re-baselines
      listados com antes→depois calculados); visual: homologação com screenshot + geometria do aviso e mutação no
      navegador (padrão A2). Ver §Testes.
- [x] **IV. Server-Side Entitlements** — N/A: nenhuma regra de acesso muda; o catálogo é público, o canal marketplace
      continua Premium pelo gate que já existe (diff vazio em `app/entitlement`).
- [x] **V. Clean Architecture Integrity** — reusa o gerador e os guardas existentes; nenhum código novo de produção;
      comentários que a fatia tornaria falsos são corrigidos no lugar (research R10). Dívida conhecida que a fatia
      encosta e não paga: `EXCECOES_DATADAS` → P-2 (declarada, não escondida).
- [x] **VI. Lean Living Documentation** — o que ficou falso no FR-927/SC-909 é **riscado e substituído no lugar**
      (o padrão da FR-111a do 005, `005/spec.md:287`), com a história na Clarification datada; FONTE-001 recebe marca de
      superação (regra de ouro do arquivo: aspas nunca reescritas). Nenhum documento novo além dos do Spec Kit e do
      verbete.
- [x] **VII. Spec-Driven Flow** — plan após specify/clarify (decisões P1–P4 registradas no brief §7); `tasks` e
      `analyze` seguem. **Um ponto para o analyze**: a redação do US2-AC3 ("mostrada ao vendedor") não corresponde à
      tela (P-1).
- [x] **VIII. No Inference** — nada estrutural é decidido aqui por inferência: caminho de escrita, forma do rótulo,
      geração da semente, modelo de bandas, regra de comentários e de fontes já estão em ADR aceitos (0010, 0027, 0029,
      0040 §7) ou no `PADRAO_DE_COMENTARIOS.md`. Os pontos abertos (P-1 conteúdo/produto, P-2 escopo de uma dívida de
      teste já decidida em forma) não são decisões de arquitetura.

**Re-check pós-desenho (Phase 1)**: mantém-se. Sem violações → Complexity Tracking vazio.

## Project Structure

### Documentation (this feature)

```text
specs/020-shopee-outubro/
├── spec.md              # entrada (specify)
├── plan.md              # este arquivo
├── research.md          # R1–R12: decisões, racional, alternativas
├── data-model.md        # as duas entradas Shopee antes→depois, campo a campo
├── quickstart.md        # comandos de validação e valores esperados
├── contracts/README.md  # declara que NENHUM contrato muda (e como provar)
└── tasks.md             # /speckit-tasks (não criado aqui)
```

### Source Code (arquivos exatos que a implementação toca)

```text
# DADO
backend/app/data/catalog.json                                   # 10 valores: :2–4 e :1882–1969 (data-model §1/§3/§4)
apps/web/src/shared/fee-catalog/seed.data.json                  # GERADO por `pnpm fee:build` — nunca à mão

# TEXTO (US4/FR-011)
apps/web/src/shared/i18n/messages/calculator.pt-br.ts           # shopeeWarnings.regressiveBody (research R6)
                                                                # + :250 "R$ 8"→"R$ 9" (no lugar)
                                                                # + :310–311 (2 linhas) → 1 âncora `@doc FONTE-002`

# COMENTÁRIOS QUE FICARIAM FALSOS (no lugar, mesmo nº de linhas — research R10)
apps/web/src/shared/fee-catalog/seed.ts                         # :5 `@doc FONTE-001` → `@doc FONTE-002` (≤100 col)
apps/web/src/features/calculator/fee-prefill.ts                 # :249–250 R$ 8/R$ 4,00 → R$ 9/R$ 4,50
apps/web/src/features/calculator/calculator-model.ts            # :88 R$ 8 → R$ 9

# TESTES — novo
apps/web/src/features/calculator/shopee-outubro.artifact.test.ts

# TESTES — extração P-2 (commit mecânico separado, decisão do dono 2026-12-12)
apps/web/src/features/calculator/fee-prefill.artifact.test.ts     # NOVO: blocos que leem o artefato, movidos verbatim
apps/web/src/features/calculator/calculator-model.artifact.test.ts # NOVO: bloco T046, movido verbatim
packages/fee-ingest/src/catalog-artifact.artifact.test.ts       # EXCECOES_DATADAS perde as 2 linhas (:157–158)

# TESTES — re-baseline (RODADO, não estimado)
apps/web/src/shared/fee-catalog/fee-catalog.artifact.test.ts    # describe Shopee :108–159 ([0,9) · [9,80) · 4.5)
apps/web/src/features/calculator/fee-prefill.artifact.test.ts   # blocos de :588–694 e :749–753 (já movidos no P-2)
apps/web/src/features/calculator/calculator-model.artifact.test.ts # pin T046 (56,66 → 57,29; já movido no P-2)
apps/web/src/features/calculator/shopee-warnings.test.tsx       # :44 título (26839→18484) + asserções FR-011
apps/web/src/shared/i18n/copy-honesty.test.ts                   # :32–34 atribuição 26839→18484 (mesmo nº de linhas)
apps/web/tests/e2e/shopee-profile-volumoso.spec.ts              # 35,30→35,93 · 39,05→39,68 (volumoso 109,58 fica)

# DOCUMENTOS
docs/fontes-verbatim.md                                         # ## FONTE-002 (Anexo A) + marcas no FONTE-001
specs/016-correcao-homologacao/spec.md                          # ### Session 2026-12-12 + FR-927/US18/SC-909 (Anexo B)
docs/fontes/shopee-26839-2026-12-12/**                          # já presente — versionado como está (P4), SHA256SUMS confere
```

**NÃO tocados (prova por forma no quickstart §3)**: `packages/pricing-core/**` · `packages/fee-ingest/**` (só é
EXECUTADO, exceto as 2 linhas de `EXCECOES_DATADAS` removidas pela extração P-2) · `backend/app/api/**` · `backend/alembic/**` · `contracts/**` · `apps/web/src/entities/**` ·
`apps/web/tests/homologacao/**` · `specs/005-*/**` · `specs/017-*/**` · `docs/adr/**`.
`docs/token-ledger.md`: linha da operação registrada pelo coordenador (regra do dono 2026-07-10), fora deste plano.

**Structure Decision**: monorepo existente, sem estrutura nova. A fatia vive no artefato de dado e nos pontos que o
leem; o motor e a forma do catálogo não mudam.

## Testes

### Novos — `apps/web/src/features/calculator/shopee-outubro.artifact.test.ts`

Lê o artefato ⇒ **tem** de se chamar `*.artifact.test.ts` (meta-guarda `catalog-artifact.artifact.test.ts:199–205`) e
por isso roda também no `pnpm gate:artifact`. Escrito ANTES da edição do dado e visto **vermelho** contra o catálogo de
março.

1. **SC-001 / US1 1–8 — taxa no preço**, tabela parametrizada sobre **[servido, `FEE_CATALOG_SEED`]** (a semente cobre o
   cenário 9, offline): resolve a entrada por perfil com o mesmo seam da tela (`resolveSlot(cat, "SHOPEE", "", undefined,
   "CNPJ"|"CPF", "SIM"|"NAO")`) e calcula `comissão + bandFixedFee(bandContaining(bandas, preço), preço)`. Valores:
   quickstart §4 (14,50 · 5,95 · 6,30 · 4,90 · 27,20 · 41,00 · 110,00 · 17,50 · CPF 11,00 → `null` · CPF<450 = CNPJ).
2. **SC-001 — ida e volta pelo motor**: `grossUp(base)` → anúncio exato nos 7 pares do quickstart §4 (o caso R$ 80 fica
   só como taxa-no-preço, com o porquê no nome do teste).
3. **Sem degrau em R$ 9**: `bandFixedFee` em 8,99 e 9,00 difere ≤ R$ 0,01 e o líquido é contínuo; varredura de bases
   0,30–20,00 com anúncio monótono e banda que sempre contém o anúncio (molde de `fee-prefill.test.ts:603–617`).
4. **SC-005 — mutação**: o MESMO formulário (`defaultCalcValues` + slot Shopee sem taxa digitada; e o mesmo com
   CPF + "SIM") via `computeFromForm` com `ctx` de MARÇO (fixture = `structuredClone` do servido com as bandas/datas de
   março, datada e citando FONTE-001, **sem literal de `catalogVersion`** — ADR-0029) e de OUTUBRO (servido):
   anúncio varejo **35,30 → 35,93** e CPF **39,05 → 39,68**; líquido 24,24 nos dois; intenção (perfil, categoria
   vazia) igual antes e depois. Os números coincidem de propósito com o e2e (mesma semente de formulário).
5. **US4/FR-011** (em `shopee-warnings.test.tsx`): o aviso contém "artigo da Shopee sobre a comissão de vendedores CPF",
   "12/12/2026" e "não aplicamos nenhuma estimativa", e mantém os dois pontos verbatim.

### Re-baselines (ficam vermelhos pela mudança — é o esperado) — antes→depois no quickstart §4

`fee-catalog.artifact.test.ts` (Shopee) · `fee-prefill.test.ts` (Shopee US18/US17/A1 + `resolveSlot`) ·
`calculator-model.test.ts` (T046) · `shopee-profile-volumoso.spec.ts` (e2e) · títulos que citam R$ 8/art. 26839.

### Existentes que DEVEM continuar verdes sem edição

`seed-projection.artifact.test.ts` (paridade (i) byte a byte) · `fee-catalog.artifact.test.ts` P0-a (ii)/(iii) e
"nenhuma literal de versão" · `catalog-artifact.artifact.test.ts` (cobertura de bandas, sanidade 0–30%, meta-guarda) ·
`artifact-fixed-point.artifact.test.ts` (Amazon ponto fixo — prova que a Amazon não se moveu) · `slice*.artifact.test.ts`
· `packages/pricing-core/tests/band-dominance.artifact.test.ts` (varre a tabela publicada NOVA sozinho — US3-AC5) ·
`freight-declared.artifact.test.ts` · `frozen-payload.test.ts` e `voucher-legacy-payload.test.ts` (congelados com a
taxa antiga continuam lidos igual) · `use-fee-catalog*.test.ts` (`freshest`/`adoptCatalog`) · `copy-honesty.test.ts` ·
`packages/repo-audit` (FONTE-002 citado, âncoras ≤ 100 colunas, densidade não sobe) · `backend/tests/test_fee_catalog.py`.

### Provas por forma (sem teste, por desenho)

SC-003 (Amazon/ML byte a byte) e SC-004 (`pricing-core` vazio) são provadas por **diff** e pelo script de seções
(quickstart §3), não por um hash pinado em teste: um hash da seção Amazon dentro de um teste quebraria o próximo PR
legítimo do motor de tarifas — a mesma classe do literal de versão que o ADR-0029 proibiu.

### Visual (qa-produto) — quickstart §7

Mutação no navegador; congelado com SHA-256 idêntico; aviso a 360/1280 px com geometria do DOM; selo "atualizada em
12/12/2026". Sai como **CORREÇÃO DECLARADA** (Rodada 1 aberta — PROCESSO-HOMOLOGACAO).

## Riscos

| # | Risco | Mitigação | Confiança |
|---|---|---|---|
| 1 | Cliente offline com cache `2026-08-07.0` vê março mesmo com app novo (`adoptCatalog` adota persistido sobre semente, `use-fee-catalog.ts:126–127`) | aceito pela spec (edge case); ao buscar, `freshest` adota `2026-12-12.0`; exposição zero (sem deploy) | medido |
| 2 | `fee:build` com `*.verdict.json` esquecido reescreve a Amazon | pré-condição §0 do quickstart + desfecho impresso `SEM PR` + script de seções | medido |
| 3 | Conflito de rótulo com outra fatia de dado (ex.: `017-pr-b-precos`) | rebase + `nextCatalogVersion` sobre o rótulo de `develop`; nunca dois conteúdos sob o mesmo rótulo | 80% |
| 4 | Simulações Shopee reprecificam; selo dispensado reaparece; Catálogo pode avisar "N preços mudaram" (ADR-0033) | comportamento correto (ADR-0021/0033); documentado na entrega | 60% (Catálogo, não medido) |
| 5 | Selo de idade volta em 2027-01-26 sem nova releitura | é a política (STALENESS 45 dias; ADR-0040 P6) — a M3 assume a releitura | medido |
| 6 | Fonte: vigência 01/10 e CPF < 450 abaixo de R$ 9 em ~85%; 18484 se contradiz (R$ 4,50 na tabela × "R$4" no texto) | FONTE-002 registra tudo; maioria das leituras (3 × 1); suporte Shopee = verificação opcional do dono | 85% |
| 7 | Drift-guard/contrato | nada muda (contracts/README.md); se algum arquivo de `backend/app/api` aparecer no diff, é erro de escopo | medido |
| 8 | Âncora `@doc FONTE-002` em `seed.ts` passar de 100 colunas / densidade subir | edição no lugar, mesma contagem de linhas; `pnpm vitest run packages/repo-audit` | 90% |

## Perguntas ao dono

- **P-1 — US2-AC3 diz "a vigência mostrada ao vendedor é 'desde 01/10/2026'", e a tela não mostra vigência no selo da
  comissão** (mostra "atualizada em {lastReviewed}", `fee-seal.tsx:153`; o brief afirmou o contrário por engano).
  - (a) **Corrigir o AC no `/speckit-analyze`** para "a vigência 2026-10-01 fica registrada no catálogo (`effectiveDate`)
    e o vendedor vê 'atualizada em 12/12/2026'". Zero UI; cabe na fatia de dado. **Recomendo (a), 85%.**
  - (b) Acrescentar "vigente desde {effectiveDate}" ao selo da comissão. Mudança de UI na prancheta 13 (copy verbatim do
    handoff 019) — vira fatia de UI com `designer-ux`, e vale para todo marketplace, não só a Shopee. 10%.
  - (c) Pôr "(vigente desde 01/10/2026)" dentro do texto `source`. Hack de dado: o teste da Amazon já proíbe a mesma
    duplicação (`fee-catalog.artifact.test.ts:292–296`) e a data viraria texto solto. 5%.

- **P-2 — A lista `EXCECOES_DATADAS` (`packages/fee-ingest/src/catalog-artifact.artifact.test.ts:150–159`) diz que
  `fee-prefill.test.ts` e `calculator-model.test.ts` leem o artefato fora da convenção `*.artifact.test.ts`, e atribui a
  extração a "a fatia que mexer nesses arquivos por outro motivo". A 020 mexe nos dois (re-baseline).**
  - (a) **Não extrair nesta fatia; registrar a dívida como item próprio do backlog** (com custo medido: 5 blocos
    `describe` do `fee-prefill.test.ts`, ~300 linhas, + o T046 do `calculator-model.test.ts`). A prova de outubro já
    roda no `gate:artifact` pela suíte nova. Mantém o diff de revisão "só Shopee" que a US3 exige. **Recomendo (a), 70%.**
  - (b) Extrair agora, num commit mecânico separado (blocos movidos verbatim para `fee-prefill.artifact.test.ts` e
    `calculator-model.artifact.test.ts`; as duas linhas saem da lista). Paga a dívida como a lista manda, mas afoga o
    diff de dinheiro em ~380 linhas movidas e toca `packages/fee-ingest`. 25%.
  - (c) Extrair só os blocos Shopee. Não remove nenhuma exceção (a lista é por arquivo) — custo sem o benefício. 5%.

P1–P4 do brief já decididas (§7); o 017 US5-AC2 fica para a M3 por decisão registrada (research R8), não por pergunta.

**Decisão do dono (2026-12-12): "segundo o recomendado" pelo loop principal.**
- **P-1 → (a)**: o AC3 da US2 foi corrigido no spec (Clarifications, Session 2026-12-12): a vigência 2026-10-01 fica
  registrada no catálogo; o vendedor vê "atualizada em 12/12/2026". Nenhuma UI muda.
- **P-2 → (b)**: extrair **agora**, num **commit mecânico separado** dentro desta fatia (blocos movidos verbatim para
  `fee-prefill.artifact.test.ts` e `calculator-model.artifact.test.ts`; as duas linhas saem de `EXCECOES_DATADAS`).
  Motivo do dono: o que estamos resolvendo não vira débito técnico. A US3 continua verificável porque o commit de
  dinheiro e o commit de extração ficam separados (a revisão lê um de cada vez), e o commit de extração não muda nenhum
  valor esperado (prova: os mesmos testes, com os mesmos nomes, passam antes e depois da mudança de dado).

## Complexity Tracking

Sem violações do Constitution Check — nada a justificar.

---

## Anexo A — FONTE-002 (esqueleto para `docs/fontes-verbatim.md`, formato do FONTE-001)

> Aspas = cópia literal. Linhas de tabela vêm de **imagem**; a transcrição é marcada "(tabela-imagem)" e a captura é a
> prova. Inserir DEPOIS do FONTE-001.

```markdown
## FONTE-002 — Shopee: a tabela de 01/10/2026 (arts. 26839, 18483 e 18484; frete relido no 23431)

**Fonte**: Centro de Educação do Vendedor da Shopee — [art. 26839](https://seller.shopee.com.br/edu/article/26839),
[art. 18483](https://seller.shopee.com.br/edu/article/18483), [art. 18484](https://seller.shopee.com.br/edu/article/18484),
[art. 23431](https://seller.shopee.com.br/edu/article/23431) · **Lidos**: 2026-12-12 (26839 03:45:53Z; 23431 03:46:05Z;
18484 17:37:19Z; 18483 17:37:31Z), **em navegador real (Chromium), tabelas em imagem** · **Evidência**:
`docs/fontes/shopee-26839-2026-12-12/` (texto + capturas, hashes em `SHA256SUMS`) · **Governa**: as duas entradas
Shopee de `backend/app/data/catalog.json` (e a semente gerada) e o aviso `regressiveBody` · **Supera**: FONTE-001
itens 1–3.

**1. Art. 26839 — a tabela do CNPJ (e do CPF com menos de 450 pedidos).** (tabela-imagem, `art-26839-tabela-cnpj.png`;
a mesma tabela no 18483, `art-18483.png`)

> "Até R$79,99 | 20% + R$4,50" · "Acima de R$80 até R$99,99 | 14% + R$16" · "Acima de R$100 até R$199,99 | 14% + R$20"
> · "Acima de R$200 até R$499,99 | 14% + R$26" · "Acima de R$500 | 14% + R$26"

Muda só a primeira linha (R$ 4 → R$ 4,50). A linha de R$ 500 tem a mesma tarifa da de R$ 200 (muda só o Pix).

**2. Arts. 26839 e 18483 — o limiar da metade do preço passou para R$ 9.**

> "Para produtos com preço abaixo de R$9, o adicional por item é equivalente a metade do preço do produto. Produtos a
> partir de R$9 mantêm a comissão conforme a variação de valor do item." (26839)

> "Para produtos com preço abaixo de R$9, o adicional por item é a metade do preço do produto. Produtos acima de R$9
> mantêm a comissão conforme a variação de valor do item;" (18483, atualizado em 21/10/2026)

A comissão de 20% continua incidindo; em R$ 9,00 as duas regras dão R$ 4,50 — sem degrau ("a partir de" × "acima de"
não muda nada no ponto exato).

**3. Arts. 26839 e 18484 — o CPF com mais de 450 pedidos paga R$ 7,50 até R$ 79,99.** (tabela-imagem,
`art-26839-tabela-cpf.png`; a mesma no `art-18484.png`)

> "20% + R$4,50 + R$ 3 de taxa vendedor CPF"

> "Para vendedores que operam na modalidade CPF e ultrapassam 450 pedidos em um período de 90 dias, além do valor da
> comissão* é aplicada uma taxa adicional de R$3 por item vendido." (26839)

Confirma o que o ADR-0040 §2 tratava como suposição. Faixas de R$ 80 para cima: R$ 16/20/26 + R$ 3 (iguais a março).

**4. A regressiva abaixo de R$ 12 — sem fórmula (26839) e com o exemplo (18484).**

> "Para produtos com preço abaixo de R$12, a taxa por item vendido segue uma estrutura regressiva: quanto menor o valor
> do produto, menor será o valor aplicado. Produtos com preço igual ou acima de R$12 seguem a comissão padrão conforme a
> variação de valor do item." (26839)

> "Para produtos com preço abaixo de R$12, a taxa por item vendido é regressiva: quanto menor o valor do produto, menor
> será o valor aplicado. Por exemplo, um produto de R$10 tem uma taxa de R$6,50, enquanto um de R$8 terá taxa de R$6."
> (18484, "Última atualização: 27 de novembro de 2026.")

O app continua **sem preço** abaixo de R$ 12 nesse perfil (I9). O exemplo é oficial e atual — o aviso o cita com o
artigo e a data da leitura.

**5. O CPF com menos de 450 pedidos segue a tabela do CNPJ, inclusive a metade abaixo de R$ 9 (decisão do dono P3,
~85%).**

> "Vendedores com menos de 450 pedidos nos últimos 90 dias estão isentos da taxa adicional de R$3; nesse caso,
> aplica-se apenas a taxa fixa por item (R$4,50, R$16, R$20 ou R$26, de acordo com a faixa de valor do item);" (26839)

> "Especificidades para vendedores CPF: Para vendedores que operam na modalidade CPF, e emitem mais de 450 pedidos no
> período de 90 dias, confira como funciona a Política de comissão para a categoria “Como funciona a comissão para
> vendedores CPF?”." (18483 — a única especificidade de CPF nos avisos gerais é a de quem passa de 450)

Nenhuma página oficial exclui o CPF pequeno da regra dos R$ 9. **Verificação opcional do dono** (não é débito):
perguntar ao suporte de vendedor da Shopee.

**Contradição interna do art. 18484 (registrada, nenhum número tirado dela):** a tabela-imagem diz "20% + R$4,50 + R$ 3"
e o texto diz:

> "ficando vigente apenas a taxa padrão por item vendido (R$4, R$16, R$20 ou R$26 de acordo com o valor do produto)."

O catálogo usa R$ 4,50: é o que dizem a tabela do 18484, a tabela do 26839 e o texto do 26839 (três leituras contra uma).

**6. Vigência 01/10/2026 (~85%).** O art. 26839 é datado "18-09-2026" e termina com:

> "Última atualização: 01 de outubro de 2026."

A página não diz "a partir de". A data vem dessa linha, confirmada pelas fontes secundárias do ADR-0040 §2.

**7. O que foi relido e NÃO mudou.**

> "A Shopee oferece subsídios de frete para todos os vendedores nos valores de R$20 para itens de até R$79,99, R$30 para
> itens de R$80 a R$199,99 e R$40 para itens acima de R$200." (26839) — e o 23431 com os mesmos R$ 20/30/40.

> "O subsídio Pix atual permanece sem alterações em todas as faixas de valor já aplicáveis." (26839; o exemplo oficial
> de R$ 500 dá líquido R$ 404 no cartão e no Pix — tabela-imagem)

O manuseio de item volumoso (art. 3305) não foi relido: FONTE-001 item 5 segue valendo.

### Onde isso vive no código

- `apps/web/src/shared/fee-catalog/seed.ts` → `FEE_CATALOG_SEED`
- `apps/web/src/shared/i18n/messages/calculator.pt-br.ts` → `regressiveBody`
```

**Marcas no FONTE-001** (aspas intocadas): ao fim do título de cada um dos itens 1, 2 e 3, acrescentar
`— **superado por FONTE-002 em 2026-12-12**`. Itens 4 e 5 ficam. A "Pendência herdada" ganha uma linha: "a releitura
de 2026-12-12 é o FONTE-002; as âncoras executáveis da M3 (ADR-0040) partem dele."

## Anexo B — Clarification datada para `specs/016-correcao-homologacao/spec.md`

Inserir como nova sessão **depois** de `### Session 2026-08-05` (antes do `---` da linha 73):

```markdown
### Session 2026-12-12 — a Shopee de 01/10/2026 (spec 020, FT-13; ADR-0040 P12)

- Q: A Shopee mudou a tabela em 01/10/2026. O FR-927 e a US18 continuam valendo como estão? → A: **A regra fica; os
  números mudam.** Releitura em navegador real em 2026-12-12 (FONTE-002; evidência em
  `docs/fontes/shopee-26839-2026-12-12/`): a "metade do preço" vale **abaixo de R$ 9** ("Para produtos com preço abaixo
  de R$9, o adicional por item é equivalente a metade do preço do produto", art. 26839) e a taxa fixa até R$ 79,99 é
  **R$ 4,50** ("Até R$79,99 · 20% + R$4,50", tabela do art. 26839); o CPF com mais de 450 pedidos paga **R$ 7,50**
  (R$ 4,50 + R$ 3). A comissão de 20% continua; em R$ 9 as duas regras dão R$ 4,50 (sem degrau). Vigência registrada
  2026-10-01 ("Última atualização: 01 de outubro de 2026"; ~85%). A cláusula "a partir de R$ 8 o comportamento atual
  permanece byte-idêntico" era a guarda de regressão do 016 e está superada: a partir de R$ 9 vale a tabela nova.
- Q: "A regra NÃO se aplica a CPF" — qual CPF? → A: **Só o CPF com mais de 450 pedidos/90 dias**, que abaixo de R$ 12 tem
  a taxa regressiva não publicada (US17). O CPF com menos de 450 pedidos segue a tabela do CNPJ, **inclusive a metade do
  preço abaixo de R$ 9** (decisão do dono P3; arts. 18483 e 18484; ~85%; a confirmação com o suporte de vendedor da
  Shopee é verificação opcional do dono, não débito). É o que o catálogo já fazia: a entrada catch-all atende os dois.
- Q: Os dois pontos da regressiva (US17-AC1) ainda são "verbatim, art. 26839"? → A: **O exemplo continua oficial, o
  artigo é outro.** O art. 26839 relido não traz números na frase da regressiva; "um produto de R$10 tem uma taxa de
  R$6,50, enquanto um de R$8 terá taxa de R$6" está no **art. 18484** (atualizado em 27/11/2026). O aviso passa a
  atribuir o exemplo a esse artigo, com a data da leitura (spec 020, US4).
- Efeito no texto desta spec: FR-927 e SC-909 tiveram os valores antigos **riscados e substituídos no lugar** (o padrão
  da FR-111a da spec 005); a US18 ganhou uma linha com os números novos no topo. Nada mais muda no 016.
```

**Edições no lugar (padrão `005/spec.md:287` — riscado + novo, sem apagar o antigo):**

- **FR-927** (`:615–620`) passa a ler:
  `- **FR-927** *(clarify Q8; números de 01/10/2026 — Clarification 2026-12-12)*: Para canal Shopee com perfil CNPJ e
  preço abaixo de ~~R$ 8~~ **R$ 9**, o adicional fixo MUST ser metade do preço do produto (regra oficial publicada, art.
  26839); ~~a partir de R$ 8 o comportamento atual permanece byte-idêntico~~ **a partir de R$ 9 vale "20% + R$ 4,50"**;
  ~~a regra NÃO se aplica a CPF (US17 cobre esse caso como aviso)~~ **a regra vale também para o CPF com menos de 450
  pedidos/90 dias; não se aplica ao CPF com mais de 450 (abaixo de R$ 12, US17 cobre como aviso)**.` — o parágrafo
  "**Pré-condição de implementação**" que segue fica como está (cumprido em 016/T057 e de novo em 2026-12-12).
- **US18** (`:485–502`): logo abaixo do título, a linha
  `> **Números de 01/10/2026 (Clarification 2026-12-12):** onde esta US diz ~~R$ 8~~ leia **R$ 9**, e ~~"20% + R$ 4"~~
  leia **"20% + R$ 4,50"**; o AC3 ("perfil CPF") é o CPF com **mais** de 450 pedidos.` (os ACs não são reescritos — a
  US18 é registro de entrega do 016; a linha no topo desativa os números como valor atual).
- **SC-909** (`:669`): `metade-do-preço < ~~R$ 8~~ **R$ 9** CNPJ (Clarification 2026-12-12)`.

# Revisão do conjunto de ADRs — o que está defasado (fecho da etapa 2)

**Data**: 2026-12-09 · **Base**: `019-polish` @ `beb7031` + mudanças de documentação não commitadas (status do git no início
da sessão) · **Autor**: `arquiteto` · **Pedido**: dono, 2026-12-08 (README desta pasta, "Fecho da etapa 2").

**Nada foi editado.** Nenhum ADR e nem o índice foram tocados: este documento só propõe. O dono decide e o loop principal
aplica. A consolidação das famílias de defeito (`familias-e-backlog.md`) fica fora daqui.

**Convenção**:
- **[medido]**: lido no documento ou no código nesta sessão, com arquivo:linha;
- **[suposição]**: não conferido.

Todo achado da tabela é [medido], salvo marca em contrário.

**Profundidade da revisão (dita, para não vender cobertura que não houve)**:
- **Lidos inteiros**: 0001, 0002, 0004, 0005, 0006, 0028, 0029, 0032 e o índice.
- **Lidos em parte**: 0007 (:56–115), 0010 (:1–30, :596–716), 0015 (:51–85), 0017 (:78–97, :180–219), 0018 (:1–25,
  :95–139), 0022 (:135–190), 0023 (:1–20, :205–240), 0025 (:1–25, :100–150), 0030 (:1–20), 0031 (:40–114), 0033
  (:10–39), 0034 (:12–36), e os trechos "Relação"/"Emendas"/"Decisão"/"Defasagens" de 0035–0040.
- **Só varredura por Grep** (cabeçalho, status, caminhos, símbolos, palavras de premissa): 0003, 0008, 0009, 0011 (fora
  de :209–224), 0012, 0013, 0014, 0016, 0019, 0020, 0021, 0024, 0026, 0027. "Limpo" nesses ADRs quer dizer
  "limpo na varredura". **[suposição]**: não há premissa defasada fora do que a busca cobriu.

---

## 1. Resumo

- **Revistos**: 40 ADRs (0001–0040) e o índice `docs/adr/README.md`.
- **Limpos (17)**: 0003, 0008, 0009, 0013, 0014, 0016, 0019, 0020, 0021, 0024, 0026, 0027, 0028, 0036, 0037, 0038 e
  0039. O 0021 e o 0028 já tinham nota e não têm achado novo.
- **Com achado (23)**: 0001, 0002, 0004, 0005, 0006, 0007, 0010, 0011, 0012, 0015, 0017, 0018, 0022, 0023, 0025, 0029,
  0030, 0031, 0032, 0033, 0034, 0035 e 0040, mais o índice.
- **Achados: 31**, nas tabelas abaixo.

| Tipo | Qtde | | Gravidade | Qtde | | Natureza | Qtde |
|---|---|---|---|---|---|---|---|
| status | 5 | | ALTA | 5 | | mecânica | 23 |
| superseded | 5 | | MÉDIA | 12 | | decisão do dono | 8 |
| premissa | 8 | | BAIXA | 14 | | | |
| ponteiro | 7 | | | | | | |
| conflito | 5 | | | | | | |
| âncora | 1 | | | | | | |

**Os 5 ALTA**: em todos, a decisão já foi tomada em outro lugar e o ADR continua dizendo o contrário. Quem ler só o ADR
volta a implementar o que já foi corrigido ou revogado.
- **R11 e R12**: o frete da Shopee. Os ADRs 0010 e 0011 ainda mandam abater o voucher da Shopee do vendedor, o defeito
  que o hotfix A2 matou.
- **R16**: o ADR-0015 ainda mostra uma parede em volta do compositor de kit, e compor é livre desde o DEC-050.
- **R17**: o ADR-0017 ainda diz "a referência vence e os valores digitados são superados", e o dono decidiu outra coisa
  no TB-37b.
- **R09**: o ADR-0006 diz "repositório privado, proteção só por convenção". O repositório é público, e o ruleset foi
  decidido (TP-03b, ADR-0040 P17).

---

## 2. Tabela de achados

Gravidade: **ALTA** induz decisão errada; **MÉDIA** engana, mas o erro aparece logo; **BAIXA** é cosmética.
Natureza: **mec.** se aplica sem decisão nova (a decisão já existe, ou é só nome/caminho); **dono** se pede decisão.

| # | ADR e seção | Tipo | Evidência: diz × é | Correção proposta (texto pronto) | Grav. | Natureza |
|---|---|---|---|---|---|---|
| R01 | Índice `README.md:51–54` | status | Diz "o índice parou de ser atualizado em 0023 — não preenchi as linhas 0024–0031". É: as linhas 0024–0031 estão em `README.md:33–40`, com status. | Apagar a nota das linhas 51–54. | MÉDIA | mec. |
| R02 | Índice (linhas e §Pending) | status | (a) A linha do 0010 (`:19`) não diz "emendado pelo 0040"; as do 0028/0029 (`:37–38`) dizem. (b) As linhas 0001, 0004, 0006, 0007, 0012, 0015, 0017, 0018 e 0032 não citam as emendas que recebem (ver R03, R05, R09, R16, R17, R30). (c) §Pending (`:56–58`) sem o ADR do ARQ-08. (d) Status em duas línguas ("Aceito"/"Proposto" em `:33–36`, `:39`; "Accepted" no resto), contra o cabeçalho `:3` (`Proposed → Accepted → Superseded`). | (a) Na linha 0010, coluna Status: "Accepted (Part 3 amended 2026-07-24 → CI-first; emendado pelo 0040, 2026-12-09)". (b) Depois de aplicadas as notas de R03/R05/R09/R16/R17/R30: acrescentar "(emendado pelo 00NN)" na coluna Status de cada linha. (c) Em §Pending: "- Assinaturas — modelo canônico de estados, admin e as duas portas (ARQ-08); espera a sessão de regras de negócio com o dono e o `product-owner`". (d) Usar `Accepted`/`Proposed` no índice, como no `template.md:3`. | BAIXA | mec. |
| R03 | 0001 §2, §3, DoD, Follow-ups | premissa | Diz "Private GitHub remote… squash-merge to `main`" (`:18–20`); "keep the repo private and enforce the gate by convention" (`:23–25`); DoD "visual homologated by qa-produto" (`:36`); "Everything else is agent-autonomous" (`:17`). É: integração em `develop` (ADR-0006:13–17); repositório público (ADR-0040:543, :630); ruleset decidido (TP-03b, `paralelos.md:278–279`; ADR-0040 P17); só o dono fecha uma homologação (`docs/homologacao/PROCESSO-HOMOLOGACAO.md`, regra de 2026-08-10); o dono autoriza cada push/merge (`CLAUDE.md`). | Ver **P2**. Texto sugerido para a opção (a), logo abaixo do Status: "**Nota (2026-12-09)**: o §2 é refinado pelo ADR-0006 (`develop` é a integração; `main` é release). O §3 (convenção por repositório privado) deixou de valer: o repositório é público, e o ruleset em `develop`/`main` foi decidido (TP-03b; ADR-0040 P17). No DoD, a homologação do `qa-produto` é `CORREÇÃO DECLARADA`; quem fecha é o dono (`docs/homologacao/PROCESSO-HOMOLOGACAO.md`). Todo push/merge é autorizado pelo dono." | MÉDIA | dono |
| R04 | 0002 §3 | ponteiro | O exemplo do envelope usa `"correlation_id"` (`:30`). É `correlationId` no fio (`backend/app/errors.py:4`, `:58`), como manda o próprio §2 (`:17`). Os códigos-semente `QUOTA_EXCEEDED`, `CONFLICT` e `RATE_LIMITED` (`:40–41`) não existem no `ErrorCode` (`errors.py:31–47`). | No exemplo, trocar `"correlation_id": "0f9c…uuid"` por `"correlationId": "0f9c…uuid"`. Depois da lista de códigos-semente: "*(2026-12-09: o enum real fica em `backend/app/errors.py`; `QUOTA_EXCEEDED`, `CONFLICT` e `RATE_LIMITED` nunca entraram — sem código fantasma, ADR-0023 §8.)*" | BAIXA | mec. |
| R05 | 0004 Frontend ("no internal barrels") | conflito | Diz "**no internal barrels**" (`:22–23`). É: o ADR-0007:74 já abre a exceção ("the only permitted barrel is `shared/ui/index.ts`"); `shared/fee-catalog/index.ts:1` se declara "module barrel"; o ADR-0036:294–297 registra os dois. Esta é a frase do README que motivou o item. | Depois da frase: "*(Refinado: o ADR-0007 permite um único barril, `shared/ui/index.ts`. `shared/fee-catalog/index.ts` contraria esta regra e some com a subida das tarifas para `entities/pricing`, ADR-0036 F3. A entrada pública de domínio são os segmentos `model/`/`lib/`, por arquivo, ADR-0036 §4.)*" | MÉDIA | mec. |
| R06 | 0004 Monorepo e Frontend | premissa | Diz "Vite `base:'./'`" (`:16`). É: `apps/web/vite.config.ts:21` usa `base: process.env.CAPACITOR === "1" ? "./" : "/"`; o `./` sem condição era a causa do deep-link em branco (016/T072-A4, `vite.config.ts:8`). Diz também "shadcn/ui… atoms/molecules = shadcn" (`:19–21`), refinado pelo ADR-0007:59–61 e pelo 0037. Os follow-ups TD-005/TD-006 (`:65–66`) já viraram os ADR-0012 e ADR-0023. | Logo abaixo do Status: "**Nota (2026-12-09)**: `base:'./'` vale só no build do Capacitor (`CAPACITOR=1`); na web é `'/'` (016/T072-A4) — não voltar ao `./` incondicional. "shadcn/ui" = fonte do cabeamento Radix, nunca a pele de utilitários (ADR-0007); estilo pelo ADR-0037. TD-005 → ADR-0012; TD-006 → ADR-0023." | MÉDIA | mec. |
| R07 | 0004 Data (RLS) | premissa | Diz "Multi-tenancy = defense-in-depth phased (app-layer `owner_uid` helper first + RLS backstop)" (`:40`). É: nenhuma política RLS no backend. A única menção é um comentário em `alembic/versions/0003_e4_snapshots.py:26`, e nenhuma decisão das abas a agenda (Grep "RLS" nas abas: 0). A defesa no banco que existe é a FK composta com `owner_uid` (ADR-0039 P11). | Ver **P8**. | BAIXA | dono |
| R08 | 0005 Decision e Mechanics | premissa | Diz que a UAT é provisionada "**now**" (`:16`) e que as variáveis `UAT_ENABLED`/`PROD_ENABLED` ligam o deploy (`:31`). É: provisionamento e deploy adiados até a v1 (decisão do dono de 2026-07-09, Clarifications da spec 006, `CLAUDE.md`), e a variável é `DEPLOY_ENABLED`, uma por Environment (`.github/workflows/deploy.yml:5`, `:31`). A alternativa "All-local until MVP" (`:43–44`) é, na prática, a que vale hoje. | Logo abaixo do Status: "**Nota (2026-12-09)**: por decisão do dono de 2026-07-09 (spec 006, Clarifications), o provisionamento da UAT e o primeiro deploy ficam adiados até a v1 (E1–E6). Revisável; a mudança entra como Clarification datada. O deploy é ligado por `DEPLOY_ENABLED=true` em cada GitHub Environment (`deploy.yml`), não por `UAT_ENABLED`/`PROD_ENABLED`." | MÉDIA | mec. |
| R09 | 0006 título, Context e Enforcement | conflito | Diz que "GitHub branch protection / rulesets return 403 on a **private repo on the Free plan**… repo stays private → **no branch protection**" (`:6–7`, `:20–23`). É: o repositório é **público** (ADR-0040:543, :620, :630); o dono decidiu o ruleset em `develop`/`main` com Code Owner, antes da M0a (ADR-0040 P17, `:699`; `seguranca` ALTA, `:845`), e reviu a decisão do T048a (TP-03b, `paralelos.md:278–279`). Hoje não há ruleset (ADR-0040:766). | Ver **P1**. Texto da opção (a), logo abaixo do Status: "**Superseded in part by ADR-0040 (P17) e TP-03b (2026-12-08/09)**: o repositório é público e a proteção deixa de ser só convenção. Um ruleset em `develop` e `main` exige PR, `ci-pass` (pulado não é verde) e a revisão do Code Owner (o dono), sem bypass para robô. Ele é criado antes da M0a do ADR-0040. Seguem valendo o fluxo `feature → develop → main → release`, o auto-PR e o deploy manual." | ALTA | dono |
| R10 | 0007 Follow-ups | premissa | Diz "freezes the homologated 87-token color graph" (`:96–99`). É: são 88 tokens desde o `--warning-text` (`apps/web/src/styles/token-parity.test.ts:16–17`; ADR-0032 §4). Os itens "ADR-0008 (pending)" e "Entitlement enforcement ADR (pending, TD-005)" (`:109–110`) já viraram os ADR-0008 e ADR-0012. | Em `:97`: "87-token" → "87-token (88 desde o `--warning-text`, ADR-0032 §4)". Riscar `:109–110` com "~~…~~ — feito: ADR-0008 / ADR-0012". A emenda do 0037 está em R30. | BAIXA | mec. |
| R11 | 0010 Part 1 (`:71`) e Part 4 (`:185`) | superseded | Diz "Shopee → `{ kind: "BAND_VOUCHER", bands… }` # curatable from art. 26839" (`:185`). É: o hotfix A2 (PR #51, 2026-08-07) mostrou que o art. 23431 põe o cupom de frete na conta da **Shopee**. Desde então o frete da Shopee é `NONE`, com o aditivo `freightSubsidyInfo` (`backend/app/data/catalog.json:1858`; zero `BAND_VOUCHER` no artefato), e a FR-111a foi revogada na spec 005 (Clarification datada). O ADR não tem nota nenhuma. | Logo abaixo da linha `:185`: "> **Superseded (hotfix A2, 2026-08-07)**: o cupom de frete da Shopee é pago pela Shopee (art. 23431, verbatim em `docs/fontes-verbatim.md`), não pelo vendedor. A Shopee publica `freight: { kind: "NONE" }` + `freightSubsidyInfo` (informativo, nunca abatido); a FR-111a foi revogada na spec 005 (Clarification datada). `BAND_VOUCHER` fica no formato, mas **nenhuma** entrada o usa; reintroduzi-lo na Shopee reabre o defeito A2." Repetir uma linha igual no cabeçalho de notas (`:9`). | ALTA | mec. |
| R12 | 0011 Consequences ("Freight resolved in pricing-core (FR-111a)") | superseded | Diz que "`grossUp` deducts the voucher for the band of the RESULTING announce" e que isso "closes the truth gap… overstated `recebido líquido`" (`:209–217`). É: a FR-111a foi revogada pelo hotfix A2, e o voucher não é custo do vendedor (ver R11). | No início do item `:209`: "**Superseded (hotfix A2, 2026-08-07)**: o abatimento do voucher de frete da Shopee foi revogado — o art. 23431 o põe na conta da Shopee. O mecanismo `freightVoucherBands` continua no motor, mas nenhum catálogo o alimenta (ver ADR-0010 Part 4)." | ALTA | mec. |
| R13 | 0010 Context ("whole calculator stays free") | premissa | Diz "The whole calculator stays **free, signed-out, offline**… a brand-new, signed-out, **offline** visitor MUST still price" (`:22–24`). É: o marketplace virou Premium no 016/PR-E (Clarifications nas specs 005 e 007, `CLAUDE.md`), e o ADR-0035 dá à linha `marketplace` o modo `invite` para quem não é ativo (P4a/P4d, `0035:494–498`). O endpoint continua público. | Logo abaixo de `:24`: "*(2026-12-09: desde o 016/PR-E o marketplace é Premium — ADR-0035, linha `marketplace`. O catálogo de tarifas continua dado público, sem trava (FR-117 vale para o **endpoint**). A semente continua servindo a primeira carga offline de quem usa o marketplace.)*" **[suposição]** no "continua servindo": não medi quem consome a semente sem login. | MÉDIA | mec. |
| R14 | 0010 §A11 e 0030 "Relaciona" | conflito | 0010:531–532 diz "SC-811 (**0 LLM tokens** — parsing stays deterministic; no `docs/token-ledger.md` row is created by the monthly loop)"; 0030:11 diz "ADR-0010 §A11 (0 tokens LLM — tesseract conta como 0)". É: o ADR-0040 põe um agente (`claude-code-action`, Sonnet) no laço, acordado por sinal, com custo em token e linha no ledger (P2/P3, `0040:674–677`; custo em `:546`). O 0040 não cita o SC-811 (Grep: 0 ocorrências). | Em 0010 §A11, depois de `:532`: "*(Emendado pelo ADR-0040 P2/P3, 2026-12-09: o caminho que **produz número** continua com 0 token — coletor, OCR e composição são determinísticos. O agente de **conserto** acorda só com sinal, gasta tokens e registra cada execução no `docs/token-ledger.md`; ele nunca publica número.)*" A mesma frase em 0030:11. Clarification datada na spec 014 sobre o SC-811, junto da M0a. | MÉDIA | mec. |
| R15 | 0010 §A15 e §Evidence | superseded | A §A15 (`:656–673`, "Declared exception… freshness is not money") não tem marca de revogada no corpo; só a nota do cabeçalho (`:9`) avisa. A §Evidence (`:607–611`) aponta `scripts/probes/{g1…,g2…,g3…}.mjs` e `scripts/probes/ml-oauth.mjs`, que não existem mais: `scripts/` tem só `graph-refresh.sh`, `check-migrations.sh` e `check-action-pins.sh`. O próprio texto mandava apagá-los. | No título da §A15: "~~A15. Declared exception…~~ — **REVOGADA** (TP-13a; ADR-0040, 2026-12-09): nenhum PR de tarifa dispensa revisão humana, nem só de frescor." No fim de `:611`: "*(Descartáveis, apagados como previsto; o histórico fica no branch `014-fee-category-mapping`.)*" | BAIXA | mec. |
| R16 | 0015 Decision e Honesty clause | superseded | Diz "the BOM feature route-guard… gates on… `status = active`… Free/lapsed/signed-out users see the honest US5 teaser" (`:53–63`). É: "Montar um kit é permitido para todos; só 'Salvar' bloqueia" (DEC-050, `docs/decisoes-de-codigo.md:1420–1423`, atualizado no 019/PR-B); o ADR-0035 mede "Compor kit: usar · usar · usar · usar" (`0035:82`) e decide `kits.compose` = `use` (`0035:379`, P4c `:496`). O ADR não tem nota. | Logo abaixo do Status: "**Superseded in part (2026-12-09)**: compor kit é livre para todos desde o DEC-050 (019/PR-B), e a trava é só no **salvar** (persistência, servidor). A linha `kits.compose` do ADR-0035 é a regra vigente. Seguem valendo a cláusula de honestidade (o cálculo no aparelho não é trava) e a nuance do guarda (`:81–84`)." | ALTA | mec. |
| R17 | 0017 §Decision 3 (`:83–87`) e Emenda 2026-08-29 §1 (`:207–209`) | conflito | Diz "A collision with **different** values → the reference wins and the typed values are **superseded**", e a Emenda mantém o mesmo ("o resto da sub-regra 3 fica intacto"). É: decisão do dono no TB-37b (2026-12-08, `backend.md:2234–2238`). Valores iguais → referencia. Valores diferentes → **cria produto novo com sufixo "(2)"**, e a tela avisa. O registro pede "emenda datada no ADR-0017". Grep por "TB-37" no 0017: 0. | Nova seção no fim: "## Emenda 2026-12-08 (TB-37b) — colisão com valores diferentes não descarta o que o vendedor digitou. **Status**: decidida pelo dono (2026-12-08); até a fatia que a executa, o código segue a Emenda de 2026-08-29. Linha avulsa que casa por `name_norm` com produto vivo: **valores iguais** ⇒ referencia o existente; **valores diferentes** ⇒ materializa um produto novo com o sufixo '(2)' (regra de nomes do ADR-0033 §4), e a tela avisa ('já existia um "Gancho" com outros valores; criamos "Gancho (2)"'). O salvamento continua atômico (SC-411), e o teste `test_dedup_references_the_existing_live_product_and_supersedes_values` passa a afirmar os dois caminhos." Na §3 e na Emenda §1, acrescentar "*(superado pela Emenda 2026-12-08)*". Execução no opus (domínio de preço). | ALTA | mec. |
| R18 | 0017 Emenda 2026-08-29 | ponteiro | Diz `_dedup_match` (`app/api/boms.py:294-309`) (`:198`) e "`test_dedup_is_case_sensitive` (`tests/test_boms.py:441`)" (`:212`). É: `boms.py:280` (`_dedup_match`); o teste foi reescrito como `test_dedup_matches_by_name_norm` (`tests/test_boms.py:442`). | `:198`: "(`app/api/boms.py` → `_dedup_match`)". `:212`: "O teste antigo `test_dedup_is_case_sensitive` foi reescrito na PR-D como `test_dedup_matches_by_name_norm`." Ponteiro por símbolo, não por linha. | BAIXA | mec. |
| R19 | 0018 §10 | ponteiro | Diz "`signOutUser()` is called from `widgets/top-bar` **and** `pages/conta`" (`:124`). É: a pasta `pages/conta` virou `pages/account` (`apps/web/src/pages/account/account-page.tsx` chama `signOutUser`/`requestSignOut`). | `pages/conta` → `pages/account`. | BAIXA | mec. |
| R20 | 0022 §2 (snippet do `CLAUDE.md`) | premissa | Diz "`qa-produto` runs `model: haiku` + `effort: low`" (`:168`). É: a tabela do próprio ADR (`:142`) registra o "ROLLED BACK 2026-07-19 → `opus`", e `.claude/agents/qa-produto.md:4` diz `model: opus`. | Em `:168`: "~~`qa-produto` runs `model: haiku` + `effort: low`~~ — revertido para `opus` em 2026-07-19 (tabela, linha 7); o bloco vigente está no `CLAUDE.md`." | BAIXA | mec. |
| R21 | 0022 §3 (Q2, escopo do rtk) | conflito | Diz "The filter is project-scoped (ratified Q2…): `rtk init` **without `--global`**… a leak beyond this repo is a defect" (`:188–190`). É: decisão do dono no TF-08 (2026-12-07): "reinstalar o hook do rtk (`rtk init -g`)" (`frontend.md:954`). Executada em 2026-12-08 com `rtk init -g --auto-patch` (`README.md:128`). O gancho por projeto também segue em `.claude/settings.json:9`. | Ver **P3**. | MÉDIA | dono |
| R22 | 0023 Context e §7–§8 | ponteiro | (a) Diz "the four existing teasers (`features/catalog/premium-teaser.tsx`, `features/bom/bom-teaser.tsx`, `features/history/history-teaser.tsx`, `features/scenarios/scenario-teaser.tsx`)" (`:218–220`). É: nenhum existe; há um teaser único em `apps/web/src/shared/billing/premium-teaser.tsx` (016/PR-A, "single teaser"). (b) Diz `pages/conta/conta-page.tsx` (`:227`); é `pages/account/account-page.tsx`. (c) Diz `read_entitlement_state` em `__init__.py:55` (`:20`); é `:58`. | (a) "…os teasers do E2–E5, hoje **um componente único** (`shared/billing/premium-teaser.tsx`, 016/PR-A)…". (b) `pages/conta/conta-page.tsx` → `pages/account/account-page.tsx`. (c) "(`backend/app/entitlement/__init__.py` → `read_entitlement_state`)". | BAIXA | mec. |
| R23 | 0023 Decision 3 e §7 | premissa | Diz "MP retries and duplicates deliveries" (`:30`) e "process idempotently (**MP retries on non-2xx**)" (`:177`). É: o ARQ-08 achou uma página do MP dizendo que a notificação não respondida **não é reenviada** — o contrário desta premissa. Ainda não está confirmado: depende do T002 (`README.md:446–449`). As decisões de cobrança ficaram "sujeitas ao ARQ-08" (`README.md:471–472`), e o ADR não tem nota. | Ver **P5**. Texto sugerido, logo abaixo do Status: "**Nota (2026-12-09)**: sob revisão do ARQ-08, cujo ADR espera a sessão de regras de negócio. A premissa 'o MP reenvia notificação não respondida' está **em dúvida** e é medida no T002; se cair, a reconciliação deixa de ser rede e vira caminho principal. O mecanismo pode mudar; os problemas que ele resolve continuam." | MÉDIA | dono |
| R24 | 0025 Status | status | Diz "**Proposto**" (`:3`; índice `:34`, "adiado com ML/US6-ML/017"). É: a §3.4 (`feeAxes` + `channelFieldPlan`, `:118–131`) e a §3.5 (o perfil do vendedor como determinante, `:133–147`) estão em `develop` (`apps/web/src/features/calculator/channel-field-plan.ts`; `sellerProfile` 2× em `catalog.json`; 016/PR-E e PR-F). O "Proposto" foi mantido de propósito pelo dono em 2026-08-05 (`specs/016-correcao-homologacao/dod-evidence.md:343–345`). O "017" do índice virou as fatias do ADR-0040 (a do ML é a M6, `0040:492`). | Ver **P4**. Em qualquer opção, no índice: "017" → "M6 do ADR-0040". | MÉDIA | dono |
| R25 | 0029 §1 e Nota de procedência | ponteiro | Diz "`projetarSemente(servido)`" (`:17`). É: o símbolo é `projectSeed` (`packages/fee-ingest/src/seed-projection.ts:34`), e a seção "Onde isso vive" (`:63`) já usa o nome novo. Diz também "pendentes na PR-C do 017 (T026)" (`:57`); pelo ADR-0040 é a M3 (`0040:489`), e a nota do cabeçalho (`:4`) já diz isso. | `:17`: "`projectSeed(servido)` (era `projetarSemente`)". `:57`: "pendentes na **M3** do ADR-0040 (ex-PR-C do 017, T026)". | BAIXA | mec. |
| R26 | 0030 Status; 0040 "Relação com os ADRs" | status | 0030:3 e o índice (`:39`) dizem "flip no gate do dono da **PR-C do 017**". Pelo ADR-0040, as PR-B/C/D do 017 viraram M3/M4/M5, e a M3 é a "Shopee no robô… (Chromium + **OCR do 017 US5**)" (`0040:489`, `:516`). A tabela de relação do 0040 (`:503–516`) não cita o 0030 nem o 0025, embora a M3 use o OCR do 0030 e a M6 seja o ML que o 0025 espera. | 0030:3: "Proposto (2026-08-07 — flip no gate do dono da **M3 do ADR-0040**, ex-PR-C do 017)". O mesmo no índice. Na tabela do 0040, duas linhas: "**ADR-0030** · só usa · a M3 aplica o OCR com as guardas deste ADR; o flip dele é no gate da M3." e "**ADR-0025** · só usa (espera) · a parte ML (custo fixo por logística, §3.1–3.3) espera a M6/US6-ML." | MÉDIA | mec. |
| R27 | 0031 Decision ("Aprovação") | status | Diz "**Aprovação**: Proposed — o dono flipa para Accepted no gate da primeira fatia, como fez com ADR-0025–0030" (`:89–90`). É: o cabeçalho diz Accepted (2026-08-26); o 0025 e o 0030 seguem Proposto; o 0028 e o 0029 só viraram em 2026-12-09. | Trocar a linha por "**Aprovação**: Accepted no gate do PR #58 (2026-08-26) — ver Status." | BAIXA | mec. |
| R28 | 0032 Context e §1 | ponteiro | (a) Diz `pages/catalogo/produto-page.tsx:298,366,386` (`:31`); é `pages/catalog/product-page.tsx`, hoje dividido em `product-page-*.tsx`. (b) Diz `shared/ui/aviso.{tsx,css}` · `Aviso` (`:87`); é `shared/ui/notice.{tsx,css}` · `Notice` (`notice.tsx:25`), e a classe `tf-aviso` ficou (`notice.tsx:27`). (c) Diz `PList` (`:88`); é `Plist` (`plist.tsx:40`). (d) `shopee-warnings.css:5` (`:26`) foi apagado pelo próprio §2. | (a) "`pages/catalog/product-page.tsx` (e os `product-page-*.tsx` que saíram dele)". (b) "**novo** `shared/ui/notice.{tsx,css}` · `Notice` (a classe continua `tf-aviso`)". (c) "`Plist`". (d) Depois de `:26`: "*(apagado na PR-A, como o §2 decide)*". | BAIXA | mec. |
| R29 | 0033 Context; 0034 Fatos medidos | ponteiro | 0033:16 e `:31` apontam `backend/app/models/__init__.py:198-204` e `:206-288`. Hoje o `__init__.py` só reexporta: os modelos foram para `models/{product,kit,scenario,observation,snapshot,…}.py`, e a frase citada ("NO price column exists anywhere") não está mais no código. 0034:18–29 aponta `pricing-core/src/index.ts:510/:480/:29` e `models/__init__.py:584/:607/:618-626/:652`. Hoje é `src/bom.ts` (`computeBom`), `src/model-version.ts:7` (`PRICING_MODEL_VERSION = "4.2.0"`) e `models/snapshot.py`. | Ver **P7**. Opção (a): no início de cada bloco "Fatos medidos", "*(retrato de 2026-08-26; os números de linha não são mantidos — `models/` e `pricing-core/src/` foram divididos por módulo depois)*". | BAIXA | dono |
| R30 | Emendas aceitas e não anotadas (alvos 0004, 0007, 0010, 0012, 0015, 0018, 0032, 0035) | superseded | Os ADR-0035 (`:419–426`), 0036 (`:510–517`) e 0037 (`:488–493`) listam "Emendas que este ADR dispara (quando aceito)", e os três foram aceitos em 2026-12-08. Mesmo assim, nenhum alvo tem nota: 0012 e 0015 (do 0035); 0004, 0018, 0010 e 0035 (do 0036); 0007 e 0032 (do 0037); o DEC-037 (`decisoes-de-codigo.md:1085`) também não. Já o 0038 (→ 0002:47), o 0039 (→ 0017:4, 0021:5, 0033:4) e o 0040 (→ 0010:9, 0028:4, 0029:4) puseram nota curta. A regra ficou desigual. | Ver **P6**. Notas propostas, uma linha cada, logo abaixo do Status, no molde do 0039: **0012** "Emendado pelo ADR-0035 (2026-12-08): `require_entitlement`/`require_catalog_read` dão lugar a `require_access(feature, need)` e à tabela de acesso; o livro e a avaliação por pedido não mudam. Até a execução, o código segue este ADR." · **0015** (junto de R16) "…a trava de tela vira a linha `kits.compose` da tabela do ADR-0035." · **0004** "Emendado pelo ADR-0036: segmentos `model/`/`lib/`/`api/`; backend `app.api → app.domain → app.models` (sai `app/services`)." · **0018** "Emendado pelo ADR-0036: a fila fica fora do persistidor comum (`keep`); o `entitlement-cache.ts` do §9 é substituído pelo persistidor (TF-30)." · **0010** (somar à nota `:9`) "…e pelo ADR-0036: o catálogo mora em `entities/pricing`, persistido pelo mecanismo comum, com a semente como valor inicial." · **0035** "Emendado pelo ADR-0036: `EntitlementView` sai de `app/api/entitlement.py`; `useFeatureAccess` em `entities/user/model/`." · **0007** "Emendado pelo ADR-0037: aparência só por `tf-*` com tokens; Tailwind só para layout, com o `@theme` do DS." · **0032** "Emendado pelo ADR-0037: o primitivo se usa pelo componente (S5); a unicidade vale para toda classe (S9)." · **DEC-037** "Substituído pelo ADR-0035 (`featureAccess`)." | MÉDIA | dono |
| R31 | Âncoras e citações de ADR no código | âncora | **Amostra**: as 9 âncoras `@doc ADR-` fora de `docs/` (100%) e 40 citações livres "ADR-00NN", de 689 em 266 arquivos. As 9 `@doc` estão vivas e com sentido certo (0018 §Decision e §7, 0021, 0029, 0031 §Decision/§Emenda 2/§Option C, 0008). Três citações livres têm sentido errado: `shared/i18n/messages/bom.pt-br.ts:2` ("Premium feature (Q3, ADR-0015)" — compor é livre, R16); `pages/bom/bom-page.test.tsx:177` (`describe("BomPage — server-informed gate (ADR-0015…)")` — o teste afirma o compositor, não a trava); `shared/ui/field.css:171` (cita `shared/ui/aviso.tsx`, que virou `notice.tsx`). | `bom.pt-br.ts:2`: "Compor é livre; só salvar é Premium (DEC-050; ADR-0035 `kits.compose`)". `bom-page.test.tsx:177`: "BomPage — o compositor (DEC-050)". `field.css:171`: `shared/ui/aviso.tsx` → `shared/ui/notice.tsx`. (Código: entra numa fatia, não nesta revisão.) | BAIXA | mec. |

**Defasagens que nascem na execução** (não contadas: o ADR está certo hoje e fica errado quando a fatia rodar):
- o `require_entitlement` citado nos ADR-0020:25/:116 e 0023:15 (vira `require_access`, ADR-0035);
- o `entitlement-cache.ts` do ADR-0018:111 (sai com o persistidor, ADR-0036);
- o "ausente = SELECTION" do ADR-0024. Hoje também chega `null` no fio (TB-59a, `backend.md:3508`), e o TB-30a devolve
  a regra à letra do ADR — então o ADR fica certo e não precisa mudar.

---

## 3. A lista da README, conferida item por item

| # | Item (README) | Veredito | Onde, e o que fazer |
|---|---|---|---|
| 1 | Índice sem as linhas 0024–0031 | **Já corrigido**, mas deixou uma nota falsa | As linhas estão em `docs/adr/README.md:33–40`. A nota `:51–54` ainda diz que faltam → **R01**. |
| 2 | ADR-0032 com nomes antigos | **Confirmado** | `0032:31` (`pages/catalogo/produto-page.tsx`), `:87` (`aviso`/`Aviso`) e `:88` (`PList`) → **R28**. Mais um no código: `shared/ui/field.css:171` → **R31**. |
| 3 | ADR-0004 "sem barris internos" × `shared/ui/index.ts` e `shared/fee-catalog/index.ts` | **Confirmado, com nuance** | O ADR-0007:74 já autoriza `shared/ui/index.ts` como o único barril. O conflito que sobra é `shared/fee-catalog/index.ts:1` → **R05**. |
| 4 | Comentário de `styles/tf-class-uniqueness.test.ts:35–38` autoriza o que o TF-41b proíbe | **Confirmado** (`:36–38`, "override contextual… não conta") | É código, não ADR. A emenda está listada no ADR-0037 (`:491–492`, P9 aceita) e entra na fatia E do 0037. |
| 5 | Contagens do TF-42a (46 → 47) e do TF-29 (19 → 20) | **Não reproduzido** | Grep dá 33 ocorrências de `text-[var(--text-muted)]` e 45 de `[var(--` em `.tsx` de `apps/web/src`. Nenhum dos números (46, 47) bate. **[suposição]**: as contagens usaram outro recorte. Não é defasagem de ADR; fica para a aba. O TF-29 não foi remedido. |
| 6 | ADR-0017 §4/§6 e ADR-0021 substituídos em parte pelo ARQ-07 | **Já corrigido (parcial, como decidido)** | Notas curtas em `0017:4`, `0021:5` e `0033:4`. O texto "Superseded by" definitivo vai na RF3 (`0039:750–753`). Achado novo no mesmo ADR: a §3 × TB-37b → **R17**. |
| 7 | Ordem das duas "Decisão do dono" do ARQ-07 no README | **Confirmado** | A que vale está em `README.md:411` ("segunda"); a antiga ("filamento/impressora privado") vem depois, em `:422–424`. O parágrafo `:415–417` também ficou falso ("cópias viram filamentos/impressoras privados"). Correção: em `:422`, acrescentar "**(substituída pela decisão 'segunda', acima — vale o Objeto de Valor embutido)**"; em `:417`, "…viram Objeto de Valor embutido ou referências". |
| 8 | TB-19 ("duas FKs + exatamente uma") | **Confirmado** | `backend.md:1386–1387`. Correção: "…substituído pela super-tabela `priceable_items` (ADR-0039 P1); ver TB-36d." |
| 9 | TB-18 (18 → 19 `CHECK` em `BomLine`) | **Confirmado** que o texto diz 18 (`backend.md:1303`) | O 19 vem do ADR-0039:696; não recontei → **[suposição]** quanto ao 19. |
| 10 | Specs 007/008/010 (Clarifications na RF3) | **Confirmado, programado** | Grep por "0039"/"ARQ-07" nas três specs: 0. A Clarification vai na RF3 (`0039:540`). |
| 11 | Comentário de `erase_account.py:52–53` | **Confirmado** | `:53`: "a ordem entre eles não importa". Vira âncora na RF0 (ajuste do `seguranca`, `0039:741–742`). |
| 12 | TB-30a × TB-51c (onde mora o Zod do catálogo) | **Confirmado** | O TB-30a diz "esquema Zod (em `entities`, TF-36a)" (`backend.md:1895`); o TB-51c diz "no pacote do motor" (`:3051`). Os ADRs concordam entre si: o 0040 segue o 51c, e o F3 do 0036 consome a consulta "importando o esquema do pacote" (`0040:511`). Só o texto do TB-30a ficou para trás. Correção: "*(superado pelo TB-51c e pelo ADR-0040: o esquema mora no pacote do motor; `entities/pricing` o importa)*". Mecânica. |
| 13 | Spec 017 (mensal → diária; PR-B/C/D → M3/M4/M5) | **Confirmado, programado** | `specs/017-ingestao-mensal/spec.md:1` (título "mensal") e `:7` ("Status: Draft"). A Clarification vai na M0a (`0040:516`). Efeito nos ADRs: **R25**, **R26**. |
| 14 | ADR-0002 §5 emendado pelo 0038 | **Já corrigido** | Nota em `0002:47–51`. Achado novo no §3 → **R04**. |
| 15 | ADR-0010 emendado pelo 0040 | **Já corrigido** no ADR (`0010:9`) | Falta no índice → **R02**. Achados novos no mesmo ADR: **R11**, **R13**, **R14**, **R15**. |
| 16 | ADR-0028/0029 viram Accepted (P15) | **Já corrigido** | Cabeçalhos `0028:3`, `0029:3` e índice `:37–38`. |
| 17 | "Defasagens encontradas" do 0039 (código e specs) | **Confirmado por amostra** | `models/scenario.py:30` ("No catalog FK"), `models/observation.py:64` ("Sem FK, de propósito"), `api/catalog_resolver.py:45` e `api/boms.py:25` ("link-or-snapshot") seguem como o 0039 descreve. São reescritos na RF2/RF3. |
| 18 | "Defasagens encontradas" do 0040 (código, FONTE, README ARQ-09) | **Confirmado por amostra** | `apps/web/src/shared/fee-catalog/fee-catalog.ts:15–18` segue com "bumped on a breaking catalog-shape change" e "O laco mensal le no dia 1". São corrigidos nas fatias M. |

**Fora da lista e fora dos ADRs** (registrado, sem contar): o README, no ARQ-01 item 1, ainda propõe
`contracts/feature-access.json`, mas o ADR-0035 P2 decidiu `backend/app/entitlement/feature-access.json` mais uma cópia
gerada na tela (`0035:490–492`). Como é "desenho proposto (a confirmar no ADR)", basta a linha "*(decidido no ADR-0035
P2: o arquivo mora no backend)*".

---

## 4. Para o dono decidir

**P1 — ADR-0006 e a proteção dos ramos (R09, ALTA).** O repositório é público e você decidiu o ruleset (TP-03b; P17 do
0040). Como o 0006 registra isso?
- **(a)** Nota "Superseded in part by ADR-0040 P17 + TP-03b" no 0006, com o texto da R09. O fluxo de ramos, o auto-PR e
  o deploy manual continuam valendo. **Prós**: uma linha; quem abre o 0006 vê na hora. **Contras**: a regra de
  proteção fica espalhada entre o 0006, o 0040 e o TP-03b. **Escala**: suficiente até entrar colaborador.
- **(b)** ADR novo, "Proteção de ramos e ruleset", que substitui o §Enforcement do 0006. **Prós**: um lugar só.
  **Contras**: um ADR para uma regra que já está decidida.
- **(c)** Reescrever o §Enforcement no próprio 0006. **Contras**: apaga o histórico do porquê (Free + privado).

**Recomendo (a), 80%.** O ruleset ainda não existe (`GET /rulesets` = `[]`, `0040:766`); quando você o criar, a nota
vira fato.

**P2 — ADR-0001 (R03, MÉDIA).**
- **(a)** Nota curta apontando o 0006, o processo de homologação e "o dono autoriza cada push/merge".
- **(b)** Um ADR de processo novo que substitui o 0001.
- **(c)** Deixar como está.

**Recomendo (a), 75%.** O 0001 é o registro de origem. O que mudou já tem dono: o 0006, o `PROCESSO-HOMOLOGACAO.md` e o
`CLAUDE.md`.

**P3 — O escopo do rtk (R21, MÉDIA).** O ADR-0022 Q2 diz "só neste repositório; vazar é defeito". Você decidiu
`rtk init -g` no TF-08, e foi executado. O gancho por projeto também segue em `.claude/settings.json:9`.
- **(a)** Emendar o Q2: o gancho global passa a valer, por decisão de 2026-12-07.
- **(b)** Voltar ao escopo de projeto e remover o global.
- **(c)** Manter os dois, documentados.

**Recomendo (a), 70%.** É a sua decisão mais recente, e, sem a emenda, um agente que leia o 0022 vai "consertar" o
global como defeito. **[suposição]**: com os dois ganchos registrados, a saída pode ser filtrada duas vezes. Vale
conferir num comando antes de escolher entre (a) e (c).

**P4 — ADR-0025 (R24, MÉDIA).** A §3.4 e a §3.5 estão em `develop` desde o 016; a parte do ML (§3.1–3.3) não está.
- **(a)** Dividir: Accepted na §3.4/§3.5 e Proposto na §3.1–3.3, com o flip no gate da M6.
- **(b)** Manter "Proposto" inteiro, com nota "a §3.4 e a §3.5 estão em código desde o 016/PR-E e PR-F".
- **(c)** Accepted inteiro.

**Recomendo (a), 70%.** Hoje há código de dinheiro em produção regido por um ADR que oficialmente não foi aceito. Você
manteve o "Proposto" de propósito em 2026-08-05 (`016/dod-evidence.md:344–345`); a pergunta é se isso ainda serve.

**P5 — ADR-0023 e o ARQ-08 (R23, MÉDIA).** Pôr nota agora no 0023 ("sob revisão do ARQ-08; o reenvio do MP está em
dúvida até o T002")? **Recomendo sim, 80%.** A premissa sustenta o 503 honesto e a reconciliação como rede, e hoje
quem lê o 0023 a toma como fato.

**P6 — Regra para nota de emenda (R30, MÉDIA).** Três ADRs aceitos (0035, 0036, 0037) prometeram emendas "quando
aceito" e não as anotaram; outros três (0038, 0039, 0040) anotaram. Além disso, o 0002 diz "onde diverge, vale o
0038", e o 0039 diz "até a RF3 o código segue este".
- **(a)** Nota curta já, em todo ADR emendado, sempre no molde "Emendado pelo ADR-00NN (data): … Até a fatia <X>, o
  código segue este ADR". Corrigir o 0002 para esse molde também.
- **(b)** Anotar só quando a fatia executar.
- **(c)** Só o índice.

**Recomendo (a), 85%.** Uma linha por ADR, e ninguém implementa o texto velho sem saber que ele mudou.

**P7 — Ponteiros por linha em "Fatos medidos" datados (R29, BAIXA).**
- **(a)** Manter o retrato e acrescentar uma linha dizendo que as linhas não são mantidas.
- **(b)** Reescrever por símbolo.
- **(c)** Deixar.

**Recomendo (a), 70%.** São fatos de um dia, não regra. Reescrevê-los por símbolo falsificaria o retrato, e a regra
"por símbolo" do `PADRAO_DE_COMENTARIOS.md` vale para a seção "Onde isso vive", que já é cobrada pelo `repo-audit`.

**P8 — O RLS do ADR-0004 (R07, BAIXA).**
- **(a)** Nota "a fase RLS não está agendada; a defesa no banco é a FK composta com `owner_uid` (ADR-0039 P11)".
- **(b)** Agendar o RLS.
- **(c)** Retirar a cláusula.

**Recomendo (a), 65%**, com parecer do `seguranca` antes de (b) ou (c). É defesa em profundidade, e decidir sobre ela
é com ele.

**Mecânicas de maior efeito, aplicáveis sem perguntar** (a decisão já existe): R11 e R12 (frete Shopee, hotfix A2), R16
(DEC-050 e 0035 P4c), R17 (TB-37b), R26 (gatilho do 0030) e R01. A R17 é texto de domínio de preço, então a execução é
no opus (regra do `CLAUDE.md`).

## 5. Decisão do dono (2026-12-09)

Dono: "como sugere". Ficou decidido:

- **B0**: aplicar os **23 achados mecânicos** como estão na tabela da §2.
- **B1**: ADR-0006 recebe a nota "Superseded in part by ADR-0040 P17 + TP-03b" (repositório público; ruleset decidido).
- **B2**: ADR-0001 recebe a nota que aponta o fluxo real: ADR-0006, `PROCESSO-HOMOLOGACAO.md` e "o dono autoriza cada
  push/merge".
- **B3**: o Q2 do ADR-0022 é emendado. O rtk foi instalado no global por decisão do dono (TF-08).
- **B4**: o status do ADR-0025 é dividido. §3.4 e §3.5 viram Accepted, porque rodam desde o 016; o resto segue
  Proposto (adiado com ML/US6-ML/017).
- **B5**: ADR-0023 recebe a nota "sob revisão do ARQ-08; o reenvio do MP fica em dúvida até o T002".
- **B6**: as emendas prometidas pelos ADR-0035/0036/0037 em 8 ADRs e no DEC-037 recebem uma nota curta agora, num molde
  único.
- **B7**: os ponteiros por linha dos "Fatos medidos" datados (0033/0034) ficam como retrato, com uma linha de aviso.
- **B8**: ADR-0004 recebe a nota "RLS não agendado". O parecer do `seguranca` vem quando o RLS entrar no backlog.

A aplicação está registrada no `docs/token-ledger.md`.

## 6. Aplicação (2026-12-09)

Aplicado conforme a §5 (B0 = os 23 mecânicos; B1–B8 = as notas). Nenhum código tocado, nenhum commit. Caminhos relativos a `docs/` salvo indicação.

| # | Situação | Arquivo(s) tocado(s) |
|---|---|---|
| R01 | aplicado (nota das linhas 51–54 apagada) | `adr/README.md` |
| R02 | aplicado: (a) linha do 0010; (b) "emendado pelo…" nas linhas 0001, 0004, 0006, 0007, 0012, 0015, 0017, 0018, 0032, 0035; (c) §Pending; (d) status em `Accepted`/`Proposed` | `adr/README.md` |
| R03 | aplicado como nota (B2) | `adr/0001-development-process.md` |
| R04 | aplicado | `adr/0002-api-contract-error-observability.md` |
| R05 | aplicado | `adr/0004-technology-stack-and-coding-standards.md` |
| R06 | aplicado | `adr/0004-technology-stack-and-coding-standards.md` |
| R07 | aplicado como nota (B8) | `adr/0004-technology-stack-and-coding-standards.md` |
| R08 | aplicado | `adr/0005-environments-and-promotion.md` |
| R09 | aplicado como nota (B1) | `adr/0006-branching-and-pr-automation.md` |
| R10 | aplicado | `adr/0007-design-system-layer.md` |
| R11 | aplicado no corpo (Part 4); a repetição "no cabeçalho `:9`" virou uma linha de nota nova, porque a nota `:9` (2026-12-09) não se toca | `adr/0010-marketplace-fee-catalog-architecture.md` |
| R12 | aplicado | `adr/0011-pricing-core-3-0-0-multichannel-result-contract.md` |
| R13 | aplicado | `adr/0010-marketplace-fee-catalog-architecture.md` |
| R14 | aplicado (0010 §A11 e 0030 "Relaciona"); a Clarification na spec 014 fica para a M0a | `adr/0010-…`, `adr/0030-ocr-admissivel-para-dinheiro.md` |
| R15 | aplicado | `adr/0010-marketplace-fee-catalog-architecture.md` |
| R16 | aplicado como nota | `adr/0015-e3-bom-entitlement-enforcement.md` |
| R17 | aplicado (nova seção "Emenda 2026-12-08" + marcas "superado" na §3 e na Emenda de 2026-08-29) | `adr/0017-kit-save-materialization.md` |
| R18 | aplicado | `adr/0017-kit-save-materialization.md` |
| R19 | aplicado | `adr/0018-offline-snapshot-outbox.md` |
| R20 | aplicado | `adr/0022-token-cost-engineering-dev-workflow.md` |
| R21 | aplicado como emenda do Q2 (B3) + nota no cabeçalho | `adr/0022-token-cost-engineering-dev-workflow.md` |
| R22 | aplicado (a, b, c) | `adr/0023-payments-mercado-pago-recurring.md` |
| R23 | aplicado como nota (B5) | `adr/0023-payments-mercado-pago-recurring.md` |
| R24 | aplicado (B4): status dividido + nota; "017" → "M6 do ADR-0040" no índice | `adr/0025-marketplace-level-fee-axes.md`, `adr/README.md` |
| R25 | aplicado | `adr/0029-semente-como-projecao-gerada.md` |
| R26 | aplicado: 0030 (status), índice e duas linhas na tabela de relação do 0040 | `adr/0030-…`, `adr/README.md`, `adr/0040-motor-de-busca-de-tarifas.md` |
| R27 | aplicado | `adr/0031-desktop-composition-gate.md` |
| R28 | aplicado (a–d); em (a) o sufixo de linhas `:298,366,386` ficou como retrato | `adr/0032-primitivos-do-porte-do-design.md` |
| R29 | aplicado como aviso de retrato (B7) | `adr/0033-observacao-e-fixacao-de-preco.md`, `adr/0034-orcamento-montado-motor-e-congelamento.md` |
| R30 | aplicado (B6): notas em 0004, 0007, 0010, 0012, 0015, 0018, 0032, 0035 e no DEC-037; no 0010 a nota nova é uma linha separada (a nota `:9` não foi tocada) | os ADRs citados + `decisoes-de-codigo.md` |
| R31 | **não aplicado — alvo é código** (`bom.pt-br.ts:2`, `bom-page.test.tsx:177`, `field.css:171`); a própria tabela manda para uma fatia | — |

**Totais**: 30 aplicados · 0 já feitos · 1 não aplicado (R31, código, fora do escopo desta edição).

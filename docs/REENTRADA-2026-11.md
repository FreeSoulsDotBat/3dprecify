# Reentrada no 3DPrecify — nota de 2026-11-23

> Para quem ficou ~3 meses fora (último commit: 2026-09-01). Tudo aqui foi **medido hoje** no
> repositório, no GitHub e no ambiente local — não copiado do CLAUDE.md, que está desatualizado
> em pontos que vão listados na §4.

---

## 1. O que é a aplicação (em 1 minuto)

**3DPrecify / Precifica3D** — calculadora de preço para quem vende impressão 3D no Brasil.
O vendedor informa filamento, tempo de máquina, energia, mão de obra, embalagem etc., e o app
devolve o preço por **marketplace** (Shopee, Mercado Livre, Amazon, venda direta), já descontando
comissão, taxa fixa, frete subsidiado e faixas de preço de cada canal.

- **Grátis:** a calculadora (funciona offline, anônima).
- **Premium (assinatura Mercado Pago):** catálogo de filamentos/impressoras/produtos, kits
  (multi-peça), histórico de preços congelados com export PDF/CSV, cenários salvos, orçamento
  "Montar e Enviar".

**Arquitetura em uma frase:** o preço é calculado **só no cliente**, por um pacote TypeScript puro
(`packages/pricing-core`); o backend **nunca recalcula preço** — ele guarda, controla o acesso
premium (entitlement) e renderiza PDF/CSV de valores já congelados.

| Pedaço | Onde | Tamanho (linhas de produção, sem teste) |
|---|---|---|
| Fórmula de preço (o coração) | `packages/pricing-core/src` | ~1,3 mil |
| Gerador do catálogo de tarifas (roda em CI, nunca no app) | `packages/fee-ingest/src` | ~2,2 mil |
| Guarda de comentários/âncoras `@doc` | `packages/repo-audit` | pequeno |
| Backend FastAPI + Postgres | `backend/app` | ~8,9 mil |
| Front React 19 PWA (FSD-Lite) | `apps/web/src` | ~32,7 mil |

Front em camadas FSD-Lite (de baixo para cima; cada uma só importa as de baixo):
`shared` → `entities` → `features` → `widgets` → `pages` → `app`.

---

## 2. O que foi feito (linha do tempo)

| Incremento | O quê | Estado |
|---|---|---|
| 001–003 | Esqueleto, fundação, app-shell + design system `tf-*` | em `develop` |
| **E1** (004/005) | Modelo de preço + multi-marketplace + catálogo de tarifas servido/cacheado | em `develop` |
| 006 | Endurecimento p/ UAT, paridade `gate:all` local↔CI | em `develop` |
| **E2** (007) | Catálogo premium + entitlement + ledger append-only | em `develop` |
| **E3** (008) | Kits / BOM multi-peça | em `develop` |
| **E4** (009) | Histórico imutável (snapshots), outbox offline, export PDF/CSV | em `develop` |
| **E5** (010) | Cenários salvos de marketplace | em `develop` |
| **E6** (012) | Billing Mercado Pago: checkout, webhook, cancelamento, carência, estorno | em `develop` (contra **stub** local) |
| 011 | Otimização de tokens (roteamento de modelos, rtk, graphify) | em `develop` |
| 013 | Remediação da auditoria de 81 achados (`AUDITORIA.md`) | em `develop` |
| 014 | Categoria → comissão (mapa Amazon), loop mensal, selo de defasagem | parcial (ver §3) |
| 016 | Correções da homologação Rodada 1 (pricing-core 4.1.0) | em `develop` |
| 017 | Ingestão mensal de tarifas — PR-A (coletor Amazon) | PR-A em `develop`; PR-B parada desde 08/08 |
| 018 | Abas desktop | em `develop` |
| **019** | Porte do design (157 superfícies do Claude Design) — 6 fatias + Polish, pricing-core **4.2.0** | em `develop` (PR #67, 30/08) |

**v1 = E1–E6 está com o código completo.** Deploy foi adiado por decisão sua (2026-07-09) até v1
completa — e ainda **nenhum deploy rodou**: o workflow `Deploy` existe, mas está inerte
(`DEPLOY_ENABLED` não setado). Há uma branch `release` (promovida em 30/08), mas sem deploy.

### ⚠️ O que aconteceu DEPOIS do último merge e NÃO está em `develop`

A branch atual, **`019-polish`, tem 50 commits (31/08–01/09) que nunca viraram PR** — e o CI
**nunca rodou sobre eles** (o último CI dessa branch é de 30/08, antes deles). São:

1. **Refatoração de legibilidade (Ondas 1–8):** arquivos gigantes quebrados
   (`catalog-panel` 739→340, `historico-page` 790→140…), ratchet de `max-lines` 750→600.
   Relatório: `docs/RELATORIO_LEGIBILIDADE.md`.
2. **12 bugs (B1–B12) achados pela auditoria de legibilidade — todos fechados**, com suas decisões
   (ex.: B12, o servidor passa a conferir o desconto percentual).
3. **Padrão de comentários `@doc`:** a explicação saiu do código para `docs/decisoes-de-codigo.md`
   (114 verbetes DEC) e `docs/fontes-verbatim.md`; `packages/repo-audit` derruba o gate se uma
   âncora morrer. Regra: `docs/PADRAO_DE_COMENTARIOS.md`.
4. **Nomes:** identificadores em inglês no código; português só em rota e tradução.
5. **`docs/MAPA_DO_CODIGO.md`** — o mapa de navegação para quem nunca viu o código. **É o melhor
   ponto de partida para a leitura linha a linha** (e só existe nesta branch).

Diff real contra `develop` (ignorando espaços): 536 arquivos, +30 mil / −21 mil linhas.

---

## 3. O que falta

### Bloqueado no dono (você)
- **E6 T002** — provisionar o sandbox do Mercado Pago (todo o billing foi validado só contra stub).
- **E6 T036** — provedor de `purchaseToken` da Play Store.
- **Homologação Rodada 1** — aberta desde 10/08; pelo processo
  (`docs/homologacao/PROCESSO-HOMOLOGACAO.md`), só você fecha cada ponto repassando no produto, e
  enquanto ela estiver aberta **nenhum cenário novo de homologação abre**. O 019 inteiro saiu como
  `CORREÇÃO DECLARADA` esperando isso.
- **014 US6-ML** (Mercado Livre) — exige as 8 condições do parecer de segurança + autorização
  separada sua.
- **Decisões registradas esperando você:** DEC-099 (frase da assinatura cancelada), 4(4) (unificar a
  validação de faixas Zod ↔ motor — "deixa registrado"), o sinal de menos tipográfico (DEC-057).

### Implementável
- **🔴 Ingestão mensal de tarifas quebrada há 3 meses.** O job `fee-refresh` falha todo dia 1º:
  - set/2026: asserção de data presa em `2026-08-07`;
  - out e nov/2026: **a Amazon mudou o formato da tabela** — `"15% until BRL 100.00 10% above
    BRL 100.00"` (Electronics and PC Accessories) e o parser recusa (falha fechada, corretamente).
  Consequência: o catálogo servido está com tarifas de **agosto**. Precisa de uma regra nova no
  parser (é uma faixa progressiva — encaixa no ADR-0024) e revalidar o resto da tabela.
- **Achado ALTA aberto:** `apps/web/src/app/app-shell.tsx` tem `<Outlet/>` em dois ramos
  (mobile × desktop, linhas ~93 e ~107) — cruzar o breakpoint desmonta a página e perde o estado.
- **019:** 6 tarefas abertas (as pranchetas de correção da PR-C).
- **017 PR-B** (preços/ingestão; branch `017-pr-b-precos`, parada) + condição RA4 do ADR-0029
  nunca cumprida (verbatims da Shopee como âncoras executáveis).
- **014:** 57 tarefas abertas (US1 residual, Polish, A1-r, monotonicidade, C, U5/U8…).
- Achados menores do relatório de legibilidade: byte NUL em `packages/fee-ingest/src/slice.ts`
  (rg trata como binário), contagem errada na Emenda 2 do ADR-0031.
- **Deploy** quando você decidir (runbook: `docs/runbooks/uat-deploy.md`).

---

## 4. As documentações estão atualizadas?

| Documento | Situação |
|---|---|
| `docs/MAPA_DO_CODIGO.md`, `RELATORIO_LEGIBILIDADE.md`, `PADRAO_DE_COMENTARIOS.md`, `decisoes-de-codigo.md` | Atuais (01/09) — **mas só na branch `019-polish`** |
| `CLAUDE.md` (o "ground") | **Defasado:** para no merge do Polish (30/08); não registra os 50 commits de 31/08–01/09, nem a falha do fee-refresh, nem a PR #66 |
| PR #66 `develop → main` | Aberta desde 30/08, **em conflito** |
| Memória do Claude (`019 porte do design — estado`) | Defasada ("push/PR em curso") |
| `AUDITORIA.md` / `PLANO-CORRECAO.md` (raiz) | Históricos (jul/2026) — a remediação virou o 013 |

---

## 5. Ferramentas e bibliotecas

### Workflow de desenvolvimento (o que mais importa)

| Ferramenta | Instalada | Última | Observação |
|---|---|---|---|
| **graphify** (`graphifyy`) | 0.9.12 | **0.9.118** | ~100 versões atrás; hooks `post-commit/post-checkout` instalados |
| **spec-kit** (`specify-cli`) | 1.0.1.dev0 (templates 0.11.10.dev0) | **1.4.3** (19/11) | atualizar CLI + reconferir templates/skills `speckit-*` |
| **rtk** | 0.43.0 | **1.2.1** (major) | o hook de projeto funciona; o aviso "No hook installed" em todo comando é sobre o hook *global* — ruído |
| lefthook | 2.1.9 | 2.2.2 | |
| pnpm | 11.0.8 | 12.23.0 (major) | |
| uv 0.11.24 · Node 24.14 · Python 3.12.3 · gh 2.94 · Claude Code 2.1.330 | ok | | Docker 26.1 antigo mas funcional |

### Front / pacotes — majors pendentes (cada um merece PR própria)
TypeScript **5.9 → 7.0** (o compilador nativo — o maior risco) · vitest + coverage-v8 **4 → 5** ·
jsdom **29 → 31** · jest-dom **6 → 8** · vite-plugin-pwa **1 → 2** · firebase **12 → 13** ·
@sentry/react **10 → 11** · eslint-plugin-boundaries **6 → 7** · pnpm **11 → 12**.
Minors/patches (lote seguro): react 19.3, vite 8.3, TanStack Router/Query, zod 4.6, RHF, Radix,
orval 8.49, eslint 10.15, Playwright 1.65, tailwind 4.3.5 etc. — ~30 pacotes.

### Backend
sentry-sdk **2 → 3** (major) · SQLAlchemy **2.0 → 2.1** · ruff 0.15 → 0.17 (regras novas podem
pegar) · fastapi 0.138 → 0.165 · alembic, uvicorn, pydantic-settings, schemathesis, reportlab 5.1 —
minors. ⚠️ `reportlab` está pinado de propósito (ADR-0020) e a fastapi muda o OpenAPI → rodar o
drift-guard após o bump.

---

## 6. Ordem recomendada para retomar

1. **Colocar os 50 commits em `develop`** — abrir PR `019-polish → develop`, deixar o CI rodar
   (nunca rodou neles), você revisa e mergeia. Tudo o mais depende disso.
2. **Ferramentas de workflow** (graphify, spec-kit, rtk, lefthook) numa branch curta — baixo risco,
   e o graphify atualizado ajuda na leitura do código.
3. **Consertar o fee-refresh** (parser Amazon) — é o único defeito que afeta dado em produção-futura.
4. **Leitura linha a linha** (abaixo) — pode começar em paralelo ao passo 2.
5. Bibliotecas: lote de minors → depois um major por PR, TypeScript 7 por último.

---

## 7. Roteiro da leitura linha a linha (proposta)

Do núcleo para a borda — cada passo só depende do anterior:

| # | Módulo | Por quê nesta ordem | Linhas |
|---|---|---|---|
| 1 | `packages/pricing-core/src` | A fórmula. Tudo o resto existe para alimentá-la ou exibi-la | ~1,3k |
| 2 | `apps/web/src/shared/fee-catalog` + formato do catálogo | Os dados de tarifa que a fórmula consome | pequeno |
| 3 | `apps/web/src/features/calculator` + `pages/calculator` | O fluxo gratuito ponta a ponta (MAPA §1) | médio |
| 4 | `backend/app` (main, auth, entitlement, api) | Onde o premium é decidido | ~8,9k |
| 5 | `entities/*` + `features/{catalog,bom,history,scenarios}` | As features premium, uma por vez | grande |
| 6 | `backend/app/billing` + `features/billing` | Mercado Pago (o mais delicado) | médio |
| 7 | `packages/fee-ingest` | O gerador mensal (junto com o conserto do passo 3 da §6) | ~2,2k |

Combinado de trabalho para evitar *vibe code*: eu explico o arquivo, você lê, e **nada muda sem
você entender e aprovar a mudança** — e cada explicação aponta para o ADR/DEC de onde a decisão
veio (`// @doc` no código).

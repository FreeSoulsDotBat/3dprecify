# Quickstart — validar a 020 (Shopee de outubro)

Ordem load-bearing: **0 → 1 → 2** antes de qualquer teste; **6** é o portão; **7–8** são da homologação.
Comandos da RAIZ do repositório (nunca rodar prettier de dentro de `apps/web` — memória do projeto).

## 0. Pré-condição do gerador (research R2)

```powershell
Test-Path D:\projects\3dprecify\packages\fee-ingest\artifacts   # esperado: False (ou pasta sem *.verdict.json)
```
Se existir algum `*.verdict.json`, **pare**: o `fee:build` comporia um PR e reescreveria a Amazon.

## 1. Dado (o único passo manual)

Editar `backend/app/data/catalog.json` exatamente como `data-model.md` §1, §3, §4 (10 valores). Nada mais.

## 2. Semente pelo gerador (ADR-0029) — duas vezes, idempotente

```powershell
pnpm fee:build
# esperado na saída: "fee:build — SEM PR: …" e "fee:build — vereditos lidos: 0"
git add apps/web/src/shared/fee-catalog/seed.data.json
pnpm fee:build
git diff --exit-code -- apps/web/src/shared/fee-catalog/seed.data.json   # sai 0: o 2º run não mudou nada
```
O 1º run muda a semente (esperado); o 2º não pode mudar nada — ponto fixo, ADR-0029 §3.

## 3. Prova por FORMA — só a Shopee mudou (SC-003, SC-004, FR-007)

```powershell
git diff --stat develop -- packages/pricing-core                                   # esperado: vazio
git diff --stat develop -- apps/web/src/entities backend/app/api backend/app/models backend/alembic contracts   # vazio
git diff -U0 develop -- backend/app/data/catalog.json            # toda linha +/- em :2–4 ou :1882–1969
```
Comparação seção a seção (script de rascunho, NÃO commitado — salvar no scratchpad como `secoes.mjs` e rodar
`node <caminho>\secoes.mjs` com a raiz do repo como diretório atual):
```js
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
const antes = JSON.parse(execSync("git show develop:backend/app/data/catalog.json", { encoding: "utf8", maxBuffer: 1e8 }));
const depois = JSON.parse(readFileSync("backend/app/data/catalog.json", "utf8"));
const sec = (c, mk) => JSON.stringify(c.marketplaces.find((m) => m.marketplace === mk));
for (const mk of ["AMAZON", "MERCADO_LIVRE"]) console.log(mk, sec(antes, mk) === sec(depois, mk) ? "IDÊNTICA" : "MUDOU ✗");
const sa = antes.marketplaces.find((m) => m.marketplace === "SHOPEE");
const sd = depois.marketplaces.find((m) => m.marketplace === "SHOPEE");
for (const k of ["determinantsSchema", "feeAxes", "optionalSurcharges", "freightSubsidyInfo"])
  console.log("SHOPEE." + k, JSON.stringify(sa[k]) === JSON.stringify(sd[k]) ? "IDÊNTICO" : "MUDOU ✗");
```
Esperado: 6 linhas "IDÊNTICA/IDÊNTICO". Rodar o mesmo trocando o caminho para
`apps/web/src/shared/fee-catalog/seed.data.json` (AMAZON da semente = casca podada idêntica; ML idêntica).

## 4. Testes do dado e do preço (vitest, raiz)

```powershell
pnpm gate:artifact          # todos os *.artifact.test.* (paridade semente, forma, dominância, a nova suíte)
pnpm vitest run apps/web/src/features/calculator/shopee-outubro.artifact.test.ts
pnpm vitest run apps/web/src/features/calculator/fee-prefill.test.ts apps/web/src/features/calculator/calculator-model.test.ts apps/web/src/features/calculator/shopee-warnings.test.tsx
pnpm vitest run packages/repo-audit       # FONTE-002 citado (não órfão), âncoras ≤ 100 colunas, densidade não subiu
```

### Valores esperados (calculados à mão, `ROUND_HALF_UP`; o teste PINA o valor RODADO)

Taxa no preço (comissão + `bandFixedFee`), por perfil — servido **e** semente:

| Caso (US1) | Perfil | Preço | Banda | Taxa | Antes |
|---|---|---|---|---|---|
| 1 | CNPJ | 50,00 | `[9,80)` | **14,50** | 14,00 |
| 2 | CNPJ | 8,50 | `[0,9)` regra | **5,95** | 5,70 |
| 3 | CNPJ | 9,00 | `[9,80)` (= regra) | **6,30** | 5,80 |
| 4 | CNPJ | 7,00 | `[0,9)` regra | 4,90 | 4,90 |
| 5 | CNPJ | 80,00 · 150,00 · 600,00 | `[80,100)` · `[100,200)` · `[200,∞)` | 27,20 · 41,00 · 110,00 | iguais |
| 6 | CPF > 450 | 50,00 | `[12,80)` | **17,50** | 17,00 |
| 7 | CPF > 450 | 11,00 | nenhuma | **sem referência** (`null`) | igual |
| 8 | CPF < 450 | 50,00 · 8,50 | catch-all | 14,50 · 5,95 | 14,00 · 5,70 |

Ida e volta pelo motor (`grossUp(base)` → anúncio), onde o preço É o mais barato que entrega a base:
base 35,50 → **50,00** · 2,55 → **8,50** · 2,70 → **9,00** · 2,10 → **7,00** · 109,00 → **150,00** · 490,00 → **600,00** ·
CPF 32,50 → **50,00**. (O caso de R$ 80 é só taxa-no-preço: base 52,80 anuncia em **71,63**, mais barato que 80 — o
vale antigo em R$ 80, que o motor já resolve.)

Re-baselines nos testes existentes (RODADOS, não estimados):

| Teste | Antes | Depois |
|---|---|---|
| `fee-prefill.test.ts` — base 1,50 | 5,00 em `[0,8]` | 5,00 em `[0,9]` |
| `fee-prefill.test.ts` — base 41,33 | 56,66 em `[8,80]` · fixo 4 | **57,29** em `[9,80]` · fixo 4,5 |
| `fee-prefill.test.ts` — CPF base 10 | 21,25 · fixo 7 | **21,88** · fixo 7,5 |
| `calculator-model.test.ts` T046 — Shopee | anúncio 56,66 · líquido 41,33 | **57,29** · 41,33 |
| e2e `shopee-profile-volumoso.spec.ts` — semente 24,24 | 35,30 · CPF 39,05 · volumoso 109,58 | **35,93** · CPF **39,68** · volumoso 109,58 (não muda) · líquido 24,24 |

Mutação (SC-005), mesma intenção (`defaultCalcValues` + slot Shopee sem taxa digitada; varejo 24,24): catálogo de MARÇO
(fixture datada, FONTE-001) → **35,30**; catálogo servido de OUTUBRO → **35,93**. Com CPF + "SIM": **39,05** → **39,68**.
Líquido 24,24 nos dois lados.

## 5. SC-006 — a varredura (escopo em `research.md` R7)

```powershell
rg -n "R\$ ?8\b|R\$ ?8,00|R\$ ?4,00|R\$ ?7,00|\+ R\$ ?4\b|\+ R\$ ?7\b" specs --glob "*/spec.md" --glob "!020-shopee-outubro/**"
```
Esperado: todo acerto IN (`016` FR-927, SC-909) aparece **riscado** (`~~R$ 8~~`) ao lado do valor novo, e os da US18
ficam sob a linha "Números de 01/10/2026 (Clarification 2026-12-12)"; os OUT são os classificados em R7 (Clarification
de 2026-08-05, tabela datada e vetor ilustrativo do 005, US5-AC2 do 017 → M3).

## 6. Portão

```powershell
pnpm gate:all     # front (format/lint/boundaries/depcruise/typecheck/coverage) + back (ruff/basedpyright/pytest/import-linter)
pnpm e2e          # antes: matar órfãos em :4173, :8100, :8200 (memória do projeto)
```

## 7. Homologação (qa-produto, navegador real) — sai como CORREÇÃO DECLARADA (Rodada 1 aberta)

1. **Mutação** (padrão hotfix A2): simulação Shopee salva ANTES da fatia; interceptar `GET /api/v1/fee-catalog` com o
   catálogo antigo → número de março; liberar o novo → número de outubro, intenção intacta. Armadilha conhecida: a
   SEMENTE responde a primeira pintura — esperar o valor MUTADO, não o primeiro número que aparece.
2. **Congelado**: um registro do Histórico/Orçamento gravado antes — SHA-256 do payload da API e do CSV exportado
   idêntico antes e depois; o PDF idêntico **fora de `/CreationDate`, `/ModDate` e `/ID`** (carimbados na hora do
   export — achado F-01 da homologação T027); o número mostrado é o de março.
3. **Aviso da regressiva**: CPF > 450, base que cai abaixo de R$ 12 — screenshot a 360 px e 1280 px; geometria lida do
   DOM (sem estouro horizontal); o texto cita "artigo da Shopee sobre a comissão de vendedores CPF (lido em
   12/12/2026)" e "não aplicamos nenhuma estimativa".
4. **Selo**: "atualizada em 12/12/2026", sem pílula de desatualizado.

## 8. Docs

`docs/fontes-verbatim.md` tem `## FONTE-002` com "Onde isso vive no código"; FONTE-001 itens 1–3 marcados
"superado por FONTE-002 em 2026-12-12" sem tocar as aspas; `specs/016-correcao-homologacao/spec.md` tem
`### Session 2026-12-12`; os hashes da evidência conferem com `SHA256SUMS`:
```powershell
Get-FileHash -Algorithm SHA256 D:\projects\3dprecify\docs\fontes\shopee-26839-2026-12-12\* | Format-Table Hash, Path
```

# Data model — 020 · A Shopee de outubro

**Nenhuma entidade nova, nenhum campo novo, nenhuma mudança de forma.** `schemaVersion` fica `"1"`; `pricing-core`
fica intocado. O que muda é **valor** em 2 entradas + o cabeçalho do artefato servido; a semente é regenerada.

Arquivo: `backend/app/data/catalog.json` (servido, editado à mão, por PR — ADR-0010 `:158`).
Derivado: `apps/web/src/shared/fee-catalog/seed.data.json` (`pnpm fee:build`, ADR-0029 — nunca à mão).

---

## 1. Cabeçalho (`catalog.json:2–4`)

| Campo | Antes | Depois | Regra |
|---|---|---|---|
| `catalogVersion` | `"2026-08-07.0"` | `"2026-12-12.0"` | `nextCatalogVersion("2026-08-07.0", "2026-12-12", true)` — `guardrails.ts:109–123` |
| `schemaVersion` | `"1"` | `"1"` | sem mudança de forma |
| `generatedAt` | `"2026-08-07T00:00:00.000Z"` | `"2026-12-12T00:00:00.000Z"` | relação (ii): data do rótulo = data de `generatedAt` |

## 2. Shopee — nível de marketplace (`catalog.json:1835–1880`)

**Byte a byte idêntico**: `marketplace`, `determinantsSchema`, `feeAxes`, `optionalSurcharges` (inclusive
`effectiveDate "2026-02-02"`/`lastReviewed "2026-08-06"`), `freightSubsidyInfo` (inclusive `effectiveDate
"2026-03-01"`/`lastReviewed "2026-08-07"`). Ordem das entradas: catch-all primeiro, `CPF_ALTO_VOLUME` segundo (fica).

## 3. Entrada catch-all — `determinants: null` (CNPJ e CPF com menos de 450 pedidos/90 dias)

`commissionPct: null`, `fixedFee: null`, `freight: {kind:"NONE"}`, `source`, `sourceUrl` → **iguais**.

| Banda | Campo | Antes | Depois | Fonte (FONTE-002) |
|---|---|---|---|---|
| 0 | `minPrice` | `0` | `0` | — |
| 0 | `maxPrice` | `8` | **`9`** | "Para produtos com preço abaixo de R$9, o adicional por item é equivalente a metade do preço do produto" (26839 `:156`; 18483 `:153`) |
| 0 | `commissionPct` | `20` | `20` | tabela CNPJ "Até R$79,99 · 20% + R$4,50" |
| 0 | `fixedFee` | `0` | `0` | (nunca lido com `fixedFeeRule` presente — `channels.ts:22`) |
| 0 | `fixedFeeRule` | `{kind:"PCT_OF_PRICE", pct:50}` | `{kind:"PCT_OF_PRICE", pct:50}` | "metade do preço" |
| 1 | `minPrice` | `8` | **`9`** | "Produtos a partir de R$9 mantêm a comissão conforme a variação de valor do item" (26839 `:156`) |
| 1 | `maxPrice` | `80` | `80` | "Até R$79,99" (fronteira herdada, fora de escopo) |
| 1 | `commissionPct` | `20` | `20` | tabela CNPJ |
| 1 | `fixedFee` | `4` | **`4.5`** | tabela CNPJ "20% + R$4,50" (imagem `art-26839-tabela-cnpj.png`; 18483 imagem) |
| 2 | `[80,100)` | `14% + 16` | `14% + 16` | "Acima de R$80 até R$99,99 · 14% + R$16" |
| 3 | `[100,200)` | `14% + 20` | `14% + 20` | "Acima de R$100 até R$199,99 · 14% + R$20" |
| 4 | `[200,null)` | `14% + 26` | `14% + 26` | "Acima de R$200 até R$499,99 · 14% + R$26" e "Acima de R$500 · 14% + R$26" (mesma tarifa — a linha de R$ 500 só muda o Pix, que fica fora) |
| — | `effectiveDate` | `"2026-03-01"` | **`"2026-10-01"`** | "Última atualização: 01 de outubro de 2026." (26839 `:206`) — P1 |
| — | `lastReviewed` | `"2026-08-06"` | **`"2026-12-12"`** | data da leitura |

Forma das duas primeiras bandas depois (cada chave em sua linha no arquivo, 2 espaços, como hoje em
`catalog.json:1887–1902`):

```json
{ "minPrice": 0, "maxPrice": 9, "commissionPct": 20, "fixedFee": 0,
  "fixedFeeRule": { "kind": "PCT_OF_PRICE", "pct": 50 } },
{ "minPrice": 9, "maxPrice": 80, "commissionPct": 20, "fixedFee": 4.5 }
```

## 4. Entrada `determinants: {sellerProfile: "CPF_ALTO_VOLUME"}` (CPF com mais de 450 pedidos/90 dias)

`commissionPct: null`, `fixedFee: null`, `freight: {kind:"NONE"}`, `source`, `sourceUrl` → **iguais**.

| Banda | Campo | Antes | Depois | Fonte (FONTE-002) |
|---|---|---|---|---|
| — | (nenhuma banda abaixo de 12) | ausente | **ausente** | "Para produtos com preço abaixo de R$12, a taxa por item vendido segue uma estrutura regressiva" (26839 `:169`) — sem fórmula ⇒ sem banda ⇒ "sem referência" (I9; `publishedFloor`, DEC-113) |
| 0 | `minPrice` | `12` | `12` | "Produtos com preço igual ou acima de R$12 seguem a comissão padrão" (26839 `:169`) |
| 0 | `maxPrice` | `80` | `80` | — |
| 0 | `commissionPct` | `20` | `20` | tabela CPF |
| 0 | `fixedFee` | `7` | **`7.5`** | tabela CPF "20% + R$4,50 + R$ 3 de taxa vendedor CPF" (imagem `art-26839-tabela-cpf.png`; 18484 imagem) |
| 1 | `[80,100)` | `14% + 19` | `14% + 19` | "14% + R$16+ R$ 3 de taxa vendedor CPF" |
| 2 | `[100,200)` | `14% + 23` | `14% + 23` | "14% + R$20+ R$ 3 …" |
| 3 | `[200,null)` | `14% + 29` | `14% + 29` | "14% + R$26+ R$ 3 …" |
| — | `effectiveDate` | `"2026-03-01"` | **`"2026-10-01"`** | idem catch-all |
| — | `lastReviewed` | `"2026-08-06"` | **`"2026-12-12"`** | idem |

Invariante preservada (guarda `fee-catalog.artifact.test.ts:144–151`): CPF = catch-all com **+R$ 3,00 em cada banda
a partir da banda de R$ 4,50** — 4,5 + 3 = 7,5 · 16 + 3 = 19 · 20 + 3 = 23 · 26 + 3 = 29.

## 5. Diff total esperado em `catalog.json`

Exatamente **10 valores**: 2 no cabeçalho (`catalogVersion`, `generatedAt`) + 5 no catch-all (`maxPrice` da banda 0,
`minPrice`/`fixedFee` da banda 1, `effectiveDate`, `lastReviewed`) + 3 no CPF (`fixedFee` da banda 0,
`effectiveDate`, `lastReviewed`). A revisão confere por FORMA: **toda** linha `-`/`+` do `git diff` cai em
`catalog.json:2–4` ou em `:1882–1969`; nenhuma outra.

## 6. O que NÃO muda (prova por forma, SC-003/SC-004/FR-007)

- Seções `MERCADO_LIVRE` e `AMAZON` do servido e da semente: byte a byte.
- `packages/pricing-core/**`: diff vazio. `PRICING_MODEL_VERSION` e a versão do pacote ficam.
- Documentos congelados (ADR-0019) e simulações (ADR-0021): nenhuma linha de `entities/history`, `entities/scenario`,
  `backend/app/api/**`, `backend/alembic/**` muda; o congelado carrega a própria cópia das taxas e o próprio rótulo
  `2026-08-07.0`.
- Wire/contrato: `backend/app/api/fee_catalog.py` (modelos Pydantic) e `contracts/openapi.json` intocados.

## 7. Estados do selo depois da fatia (para a homologação)

| Situação | Selo da comissão Shopee |
|---|---|
| online, catálogo servido | "Comissão · {source} · atualizada em 12/12/2026", sem pílula "pode estar desatualizada" até 2027-01-26 |
| offline, primeira visita (semente) | selo "referência embutida (offline)" com a MESMA tabela (semente = projeção do servido) |
| offline, cache antigo `2026-08-07.0` no dispositivo | tabela de março até a próxima busca online (risco R12-1, aceito pela spec) |
| CPF > 450, anúncio < R$ 12 | "sem referência" + aviso da regressiva com o texto novo (research R6) |

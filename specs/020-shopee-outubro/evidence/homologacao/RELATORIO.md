# 020 — Homologação visual (T027) · qa-produto · 2026-12-12

**Estado (PROCESSO-HOMOLOGACAO.md §3): CORREÇÃO DECLARADA.** Isto é a caminhada do agente, não a do dono.
A Rodada 1 está aberta; só a segunda passada do dono, no produto rodando, fecha os pontos.

**Veredito: PASS COM RESSALVAS — 93%.** Os seis itens batem no navegador, centavo a centavo. A ressalva
é de critério, não de produto: o quickstart §7.2 pede o SHA-256 do PDF exportado idêntico antes e
depois, e isso não é alcançável (F-01). O payload congelado e o CSV são idênticos byte a byte; o PDF é
idêntico fora dos três campos de data/ID da geração.

## Como foi medido

- Stack real, montada e desmontada por mim: `vite preview` :4173 (build em modo emulador), API FastAPI
  :8100 (`scripts/run_e2e_server.py`), emulador de auth :19099 (`--config` temporário fora do repo) e um
  banco descartável `precifica3d_homolog020` (Postgres do compose, migrações até 0009, apagado no fim).
  Não subi o stub do MP (:8200): nenhum item depende dele.
- Chromium headless via Playwright (o servidor MCP do Playwright não conectou nesta sessão; usei a
  biblioteca do repo direto). `deviceScaleFactor: 1`: toda captura está em 1:1. Service worker
  bloqueado no contexto, para a interceptação ver a requisição do catálogo.
- Cada conta nasce no primeiro login e recebe Premium por `grant_premium grant … --source comp --expires 2027-12-31`.
- **Catálogo de MARÇO** = `git show develop:backend/app/data/catalog.json` (versão `2026-08-07.0`, o
  catálogo real de antes da fatia), entregue no lugar do corpo de `GET /api/v1/fee-catalog` com os
  cabeçalhos reais (CORS intacto). **Catálogo de OUTUBRO** = a resposta real da API (`2026-12-12.0`).
- **A armadilha da semente**: a semente desta branch já é outubro (35,93). O que diz qual catálogo
  respondeu é o **selo**: a semente mostra "referência embutida (offline)"; o catálogo servido mostra a
  citação da Shopee e a data. Toda leitura abaixo foi feita com o selo mostrando o catálogo servido e com
  o log da interceptação registrando a versão entregue (`resultados.json`, campo `hits`).
- Geometria lida do DOM (caixas, `scrollWidth/scrollHeight` nos dois eixos, `elementFromPoint`).
- Dados medidos: `resultados.json` (saída bruta das execuções).

## Itens

### 1. Mutação (SC-005) — PASS

Formulário padrão (varejo R$ 24,24), slot Shopee, sem taxa digitada.

| Passo | Catálogo servido | Selo lido | Anúncio | Líquido | Captura |
|---|---|---|---|---|---|
| CNPJ, calculadora | março `2026-08-07.0` | "atualizada em 06/08/2026" + "pode estar desatualizada" | **R$ 35,30** | R$ 24,24 | `01a-…slot.png`, `01b-…preco.png` |
| CPF + mais de 450, calculadora | março | idem | **R$ 39,05** | R$ 24,24 | `01c-…preco.png` |
| Simulação CNPJ salva sob março, **reaberta** com o IndexedDB guardando março e a API servindo outubro | outubro `2026-12-12.0` (adotado por cima de março: versão maior) | "atualizada em 12/12/2026" | **R$ 35,93** | R$ 24,24 | `01d-…slot.png`, `01e-…preco.png` |
| Simulação CPF + mais de 450 salva sob março, reaberta | outubro | idem | **R$ 39,68** | R$ 24,24 | `01f-…preco.png` |

Intenção preservada na reabertura: marketplace `SHOPEE`, perfil `CNPJ`; no segundo, `CPF` + `SIM`.
O campo "Taxa fixa" mostra o valor da faixa como placeholder: `4,00` em março e `4,50` em outubro
(compare `01a` com `01d`). Nenhuma leitura precisou esperar a mutação: a seleção da Shopee aconteceu
depois que o catálogo servido já tinha sido adotado.

### 2. Faixas na tela — PASS

A tela não tem campo de "preço do item". Ela calcula o anúncio a partir do custo, então montei bases
exatas: markup varejo 0, energia 0, máquina 0, 100 g de um rolo de 1 kg, base = custo do rolo ÷ 10.
Taxa = anúncio − líquido (frete 0).

| Caso | Base | Anúncio | Líquido | Taxa | Placeholders (Comissão · Taxa fixa) | Captura |
|---|---|---|---|---|---|---|
| CNPJ, R$ 50 | 35,50 | **R$ 50,00** | R$ 35,50 | **R$ 14,50** | 20 · 4,50 | `02a-…` |
| CNPJ, R$ 8,50 | 2,55 | **R$ 8,50** | R$ 2,55 | **R$ 5,95** | 20 · 4,25 (metade do preço) | `02b-…` |
| CNPJ, R$ 9,00 | 2,70 | **R$ 9,00** | R$ 2,70 | **R$ 6,30** | 20 · 4,50 | `02c-…` |
| CPF + mais de 450, R$ 50 (extra) | 32,50 | **R$ 50,00** | R$ 32,50 | **R$ 17,50** | 20 · 7,50 | `02d-…` |

No caso de R$ 8,50, a legenda da faixa diz "Nesta faixa, a taxa fixa é 50% do preço do anúncio — o
placeholder mostra o valor já calculado" (`02b-faixa-cnpj-8-50-slot.png`).

### 3. Selo — PASS

Shopee sob outubro: "Comissão · Central de Educação do Vendedor Shopee — Política… · **atualizada em
12/12/2026** · Ver fonte". Sem "vigente desde" e sem a pílula "pode estar desatualizada"
(`03-selo-shopee-outubro-1280.png`). Sob março o mesmo selo mostrava 06/08/2026 com a pílula, o que prova
que é o selo que acompanha o catálogo. O "vigente desde 01/03/2026" que aparece no slot pertence à
legenda do subsídio de frete (`freightSubsidyInfo`, que não muda pela FR-003), não à comissão.

### 4. Aviso da regressiva (US4) — PASS

CPF + mais de 450 pedidos, base R$ 1,00. O anúncio cairia abaixo de R$ 12. O cartão de preço mostra "Sem
tarifa publicada para a faixa de preço deste anúncio…", sem número inventado. O aviso diz literalmente:
"…O único exemplo está no artigo da Shopee sobre a comissão de vendedores CPF (lido em 12/12/2026): “um
produto de R$10 tem uma taxa de R$6,50, enquanto um de R$8 terá taxa de R$6”. Sem a fórmula completa,
não aplicamos nenhuma estimativa — informe a taxa manualmente se precisar calcular este preço."

| Viewport | Caixa do aviso (x · largura × altura) | Página scrollW/clientW | Elementos com clip (X/Y), fora da caixa, ellipsis ou clamp | Oclusão (grade 5×5, `elementFromPoint`) | Capturas |
|---|---|---|---|---|---|
| 360×800 | 37→323 · 286 × 416 | 360/360 | 0 | 0 de 25 pontos | `04-aviso-360-{viewport,elemento,pagina}.png` |
| 1280×900 | 621→883 · 262 × 458 | 1280/1280 | 0 | 0 de 25 pontos | `04-aviso-1280-{viewport,elemento,pagina}.png` |

O aviso cabe inteiro na altura do viewport nos dois tamanhos. A 360 px a navegação inferior fixa fica
abaixo da caixa: nenhum ponto da grade caiu nela.
**Vizinho** (mesma base, CPF com menos de 450 pedidos): 0 avisos, anúncio **R$ 3,33**, líquido R$ 1,00.
Pela metade do preço: 20% de 3,33 + 1,665 ≈ 2,33. Sem overflow nos dois tamanhos
(`04-vizinho-cpf-menos450-{360,1280}.png`).

### 5. Congelado (US3-AC3) — PASS (com F-01 sobre o critério do PDF)

Registro gravado em Orçamentos sob o catálogo de março. Depois a calculadora passou a receber outubro e
o registro foi reaberto.

| Artefato | Antes (março) | Depois (outubro ao vivo) | Idêntico? |
|---|---|---|---|
| Payload `GET /api/v1/history?clientSnapshotId=…` | `4b226899…b8f367d` | `4b226899…b8f367d` | **sim** (`05-{antes,depois}-payload.json`) |
| CSV "Meus orçamentos" | `964bc9b9…375b388` | `964bc9b9…375b388` | **sim** |
| PDF "Orçamento para o cliente" | `8c9bff37…bd2631` (1888 B) | `4ac7a198…2668b3` (1888 B) | **não**: 60 bytes diferem, todos em `/CreationDate`, `/ModDate` e `/ID` do trailer. Com os três normalizados, os SHA-256 são iguais (F-01). |

O payload congelado carrega `catalogVersion 2026-08-07.0` e `fixedFee "4"` (março). A tela do registro,
lida depois da troca, mostra **Shopee · Preço para anunciar · Varejo R$ 35,30**, e não R$ 35,93
(`05a-…antes-1280.png` × `05b-…depois-1280.png`, idênticas no conteúdo). Ao mesmo tempo, a simulação
reaberta no item 1 mostrou 35,93. As duas prateleiras se comportam como devem.

### 6. Amazon e Mercado Livre — PASS

Mesmo formulário padrão sob os dois catálogos. O catálogo de março aqui é o arquivo de `develop` byte a
byte. O código de tela de `develop` para esta branch só muda em comentários (`git diff develop` em
`calculator-model.ts`, `fee-prefill.ts` e `seed.ts`).

| | develop (março) | 020 (outubro) |
|---|---|---|
| Amazon · Profissional | anúncio **R$ 28,52** · líquido R$ 24,24 · selo "atualizada em 07/08/2026" | **R$ 28,52** · R$ 24,24 · mesmo selo |
| Mercado Livre · Clássico, sem taxa | "Informe a comissão do marketplace para ver os preços." · "sem referência" | idem |
| Mercado Livre · Clássico, comissão 12% + R$ 6,75 manuais | **R$ 35,22** · R$ 24,24 | **R$ 35,22** · R$ 24,24 |

Capturas: `06a-amazon-ml-catalogo-develop-1280.png`, `06b-amazon-ml-catalogo-020-1280.png`,
`06c-ml-manual-12-6-75-{marco,outubro}.png`.

## Achados

- **F-01 (BAIXA, de critério, não de produto).** O quickstart §7.2 pede "SHA-256 do PDF/CSV exportado
  idêntico antes e depois". O PDF é gerado na hora do export e carimba `/CreationDate`, `/ModDate` e
  `/ID`, então dois exports do mesmo registro nunca terão o mesmo hash, com ou sem a 020. Medido: 60
  bytes diferentes, todos nesses três campos; normalizados, os hashes coincidem. **Correção mínima
  proposta (só documento):** reescrever o critério para "SHA-256 idêntico do payload congelado e do CSV;
  PDF idêntico fora de `/CreationDate`, `/ModDate` e `/ID`". Nenhuma mudança de código.

## Observações fora do escopo da 020 (o mesmo código existe em `develop`; não são achados desta fatia)

- Console: só três `403`, todos de `GET /scenarios`, `/filaments` e `/printers` antes de a conta receber
  Premium. É a resposta esperada do gate de entitlement. Depois do grant: 0 erros, 0 exceções de página.
- A 1280 px, o rótulo "Mão de obra (horas)" do cartão "Mão de obra e custos" quebra uma palavra por
  linha ("Mão / de / obra / (horas)"), e o painel lateral "Minhas simulações" fica centralizado na
  vertical, longe do topo (`06b`). Ambos são anteriores à 020; ficam para o backlog visual do dono, se
  ele quiser.

## Limites desta caminhada

Chromium headless apenas: 360 px é viewport emulado, não aparelho. O caso "CPF + mais de 450 a R$ 11,00"
foi exercitado por uma base cujo anúncio cairia abaixo de R$ 12, porque a tela não aceita preço de
anúncio digitado. O `apps/web/dist` foi reconstruído em modo emulador, como o `pnpm e2e` faz; é saída de
build ignorada pelo git.

**Capturas: 28 PNG (todas 1:1)**, mais 2 PDFs, 2 CSVs, 2 payloads e `resultados.json` nesta pasta.
Servidores :4173/:8100/:19099 parados por PID depois de conferir a linha de comando; :8200 nunca subiu;
nenhum órfão.

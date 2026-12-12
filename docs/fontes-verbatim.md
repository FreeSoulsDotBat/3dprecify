# Fontes verbatim (FONTE)

O terceiro tipo de conteúdo que vivia dentro dos comentários e não é decisão nossa: **a citação
literal da fonte externa que determinou um número**. Um artigo de central de ajuda de marketplace, um
trecho de documentação de PSP, um valor publicado.

Não é ADR (não decidimos nada) nem DEC (não é escolha local): é **procedência**. Fica aqui pelos
mesmos motivos que o resto saiu do código — verbatim é texto longo, e texto longo dentro da linha
esconde o código que o leitor foi procurar.

**Regra de ouro deste arquivo: o texto entre aspas é cópia literal da fonte e nunca é reescrito.**
Se a fonte mudar, entra um verbete NOVO com a data da releitura; o antigo fica, marcado. É o que
permite responder "de onde veio esse número" meses depois, e é a diferença entre procedência e
lembrança.

Como todo verbete, é citado do código (`// @doc FONTE-xxx — resumo`) e o guarda `packages/repo-audit`
derruba o portão se a citação morrer ou se o verbete ficar órfão.

---

## FONTE-001 — Shopee: comissão, taxa por item, frete e manuseio (arts. 26839 e 23431)

**Fonte**: Central de Ajuda da Shopee, artigos 26839 e 23431 · **Lidos**: 2026-08-06 (art. 26839,
016/T057) e 2026-08-07 (art. 23431, relido no hotfix 016/A2) · **Governa**: os números da Shopee em
`seed.data.json` e no catálogo servido.

Estes textos eram os comentários curatoriais de `apps/web/src/shared/fee-catalog/seed.ts`, e eram o
único lugar do repositório que os carregava — o literal TS virou JSON gerado (ADR-0029) e a prosa
ficou sem casa. Aqui está a casa.

**1. Art. 26839 (T057, US18/FR-927) — a banda [0, 80) parte em duas.** — **superado por FONTE-002 em 2026-12-12**

> "Para produtos com preço abaixo de R$8, o adicional por item é a metade do preço do produto.
> Produtos acima de R$8 mantêm a comissão conforme a variação de valor do item"

A comissão de 20% **continua** incidindo; o que vira função do preço é o **adicional**. Em L = R$
8,00 as duas linhas cobram o mesmo (metade de 8 = os R$ 4 constantes): a fonte é contínua no limiar,
e a partição não inventa degrau nenhum.

**2. Art. 26839 (T057, US17/FR-926) — o CPF sem volume paga a tabela do catch-all.** — **superado por FONTE-002 em 2026-12-12**

> "a taxa adicional de R$3 … não será aplicada, ficando vigente apenas a taxa por item vendido (R$4,
> R$16, R$20 ou R$26)"

Logo **duas** entradas, não três. Um eixo **composto** e não dois: "CNPJ + alto volume" não existe
publicado, e dois eixos criariam um espaço cartesiano com buracos irrepresentáveis. A entrada
catch-all (`determinants: null`) é o regime CNPJ — e é isso que mantém byte-idêntico todo documento
salvo antes do campo existir.

**3. Art. 26839 (T057) — a regressiva que o app NÃO precifica.** — **superado por FONTE-002 em 2026-12-12**

> "um produto de R$10 tem uma taxa de R$6,50, enquanto um de R$8 terá taxa de R$6"

A fórmula não é publicada. Abaixo de R$ 12 o nível fica **sem referência** (I9) em vez de mentir sob
selo.

**4. Art. 23431 (relido 2026-08-07, hotfix 016/A2) — o subsídio de frete é da SHOPEE, não do vendedor.**

> "Todos os vendedores têm os benefícios do Programa de Frete Grátis. A Shopee também oferece
> subsídios de frete. … Para itens de até R$79,99: Cupons de frete grátis válidos para fretes de até
> R$20; … R$30; … R$40."

O valor é o **teto de validade do cupom**, e por isso `freightSubsidyInfo` é INFORMAÇÃO que não entra
em conta nenhuma. Era `freight: BAND_VOUCHER`, e o motor descontava os R$ 20 do líquido do vendedor —
o achado A2.

**5. Art. 3305 (016/US16, FR-923) — manuseio de item volumoso é POR PEDIDO.**

Num pedido de vários itens ela é cobrada **uma** vez.

> **Pendência herdada (registrada em 2026-08-07, ainda aberta):** a fatia que transforma estes
> verbatims em ÂNCORAS EXECUTÁVEIS é a PR-C do 017 (T026,
> `packages/fee-ingest/data/shopee-art26839.baseline.json`), onde deixam de ser prosa e viram guarda
> que dispara. Enquanto isso não acontece, este documento é a única procedência que existe.
> A releitura de 2026-12-12 é o FONTE-002; as âncoras executáveis da M3 (ADR-0040) partem dele.

### Onde isso vive no código

- `apps/web/src/shared/fee-catalog/seed.ts` → `FEE_CATALOG_SEED`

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

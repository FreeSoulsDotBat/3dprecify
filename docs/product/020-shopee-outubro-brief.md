# 020 — Brief: a Shopee de outubro (FT-13)

**Status**: rascunho de produto (entrada do `/speckit-specify`) · **Autor**: product-owner · **Data**: 2026-12-12
**Origem**: decisão do dono P12 do ADR-0040 ("corrigir já, numa fatia de dado") · backlog
`docs/homologacao/tecnica/familias-e-backlog.md` FT-13 (custo **P**, opus = sim, sem deploy).
**Natureza**: fatia de **dado**. Não muda fórmula, não muda tela, não muda `pricing-core`. Muda números do catálogo,
a procedência deles e, se o dono aprovar a P2 da §4, um texto de aviso.

> Convenção: **[medido]** = li hoje no arquivo ou na captura; **[inferência]** = conclusão minha a partir do medido,
> com confiança; nada aqui é número inventado.

---

## 1. O problema, em três linhas

A Shopee aumentou a taxa fixa por item de **R$ 4,00 para R$ 4,50** nos itens até R$ 79,99, e a regra da "metade do
preço" passou a valer **abaixo de R$ 9** (antes, abaixo de R$ 8). O nosso catálogo ainda tem a tabela de março. Por isso,
para itens Shopee até R$ 79,99, o app mostra uma taxa **até R$ 0,50 menor** do que a real e sugere um preço um pouco baixo.

Exposição real hoje: **nenhum vendedor** (não há deploy). Mesmo assim, é dado de dinheiro que sabemos estar errado.

---

## 2. A tabela: antes → depois

Fonte: art. 26839 da Shopee, lido hoje (2026-12-12) num navegador real; as duas tabelas são **imagens** e eu as li nas
capturas `p26839-0.png` (CNPJ) e `p26839-1.png` (CPF) **[medido]**.

**Vendedor CNPJ** (e vendedor CPF com **menos** de 450 pedidos em 90 dias, que paga a mesma tabela, sem o adicional de R$ 3):

| Preço do item | Antes (tabela de 01/03/2026) | Depois (tabela de 01/10/2026) | Muda? |
|---|---|---|---|
| abaixo de R$ 8 | 20% + metade do preço | 20% + metade do preço | não |
| R$ 8,00 a R$ 8,99 | 20% + R$ 4,00 | 20% + **metade do preço** (R$ 4,00 a R$ 4,49) | **sim**, de R$ 0 a R$ 0,49 a mais |
| R$ 9,00 a R$ 79,99 | 20% + R$ 4,00 | 20% + **R$ 4,50** | **sim**, R$ 0,50 a mais |
| R$ 80 a R$ 99,99 | 14% + R$ 16 | 14% + R$ 16 | não |
| R$ 100 a R$ 199,99 | 14% + R$ 20 | 14% + R$ 20 | não |
| R$ 200 ou mais | 14% + R$ 26 | 14% + R$ 26 | não |

**Vendedor CPF com mais de 450 pedidos em 90 dias** (`CPF_ALTO_VOLUME`, a tabela acima + R$ 3 por item):

| Preço do item | Antes | Depois | Muda? |
|---|---|---|---|
| abaixo de R$ 12 | sem número: a Shopee diz só que é "regressiva" | igual (a fonte de hoje também não dá números) | não |
| R$ 12 a R$ 79,99 | 20% + R$ 7,00 (4 + 3) | 20% + **R$ 7,50** (4,50 + 3) | **sim**, R$ 0,50 a mais |
| R$ 80 a R$ 99,99 | 14% + R$ 19 | 14% + R$ 19 | não |
| R$ 100 a R$ 199,99 | 14% + R$ 23 | 14% + R$ 23 | não |
| R$ 200 ou mais | 14% + R$ 29 | 14% + R$ 29 | não |

**O valor do `CPF_ALTO_VOLUME` está CONFIRMADO.** O ADR-0040 §2 tratava R$ 7,50 como suposição. A tabela CPF oficial
diz textualmente "20% + R$4,50 + R$ 3 de taxa vendedor CPF" na faixa até R$ 79,99 **[medido, 95%]**.

**O que NÃO muda** (todos conferidos na fonte de hoje):
- os percentuais (20% e 14%) e todas as faixas a partir de R$ 80;
- o subsídio de frete da Shopee (cupons de R$ 20, R$ 30 e R$ 40). Os mesmos números aparecem no art. 26839 e no art.
  23431, ambos relidos hoje. Continua sendo informação e não entra na conta (hotfix A2);
- o subsídio Pix (5% a 8%). A própria fonte diz "permanece sem alterações", e o exemplo oficial de R$ 500 mostra
  **líquido igual** no cartão e no Pix (R$ 404 = R$ 404) **[medido]**. Ignorar o Pix não deixa o preço errado;
- a taxa de manuseio de item volumoso (R$ 50 por pedido, art. 3305). Não foi relida hoje e fica como está.

**Por que a fronteira em R$ 9 não cria um degrau:** em R$ 9,00 as duas regras dão o mesmo valor (metade de 9 = R$ 4,50).
Março tinha a mesma propriedade em R$ 8 (FONTE-001 §1).

---

## 3. User stories e critérios de aceite

### US1 (P1) — O preço Shopee usa a tabela de outubro

*Como vendedor que anuncia na Shopee, quero que a taxa calculada seja a que a Shopee cobra hoje, para não vender um
item até R$ 79,99 com R$ 0,50 a menos de margem sem saber.*

O que o vendedor passa a ver (preço de venda fixo; taxa Shopee = comissão + taxa por item):

| Caso | Taxa antes | Taxa depois | Líquido antes → depois |
|---|---|---|---|
| CNPJ, item de **R$ 50,00** | 10,00 + 4,00 = **R$ 14,00** | 10,00 + 4,50 = **R$ 14,50** | R$ 36,00 → R$ 35,50 |
| CNPJ, item de **R$ 8,50** | 1,70 + 4,00 = **R$ 5,70** | 1,70 + 4,25 = **R$ 5,95** | R$ 2,80 → R$ 2,55 |
| CPF alto volume, item de **R$ 50,00** | 10,00 + 7,00 = **R$ 17,00** | 10,00 + 7,50 = **R$ 17,50** | R$ 33,00 → R$ 32,50 |

Quando o app calcula o preço **a partir do custo**, o preço sugerido sobe um pouco **mais** que R$ 0,50, porque a
comissão de 20% incide também sobre o acréscimo. Só com a comissão, o mínimo é 0,50 ÷ 0,80 ≈ R$ 0,63. Imposto e margem
aumentam esse valor **[inferência, 85%]**.

**Critérios de aceite**
1. **Given** vendedor CNPJ, item de R$ 50,00 · **When** o app calcula o canal Shopee · **Then** a taxa é R$ 14,50.
2. **Given** vendedor CNPJ, item de R$ 8,50 · **When** calcula · **Then** a taxa é R$ 5,95 (20% + metade do preço).
3. **Given** vendedor CNPJ, item de R$ 9,00 · **When** calcula · **Then** a taxa é R$ 6,30, pelas duas regras (sem degrau).
4. **Given** vendedor CNPJ, item de R$ 7,00 · **When** calcula · **Then** a taxa é R$ 4,90, **igual a antes**.
5. **Given** vendedor CNPJ, item de R$ 80,00, R$ 150,00 ou R$ 600,00 · **When** calcula · **Then** a taxa é **igual a
   antes** (R$ 27,20 · R$ 41,00 · R$ 110,00).
6. **Given** vendedor CPF com mais de 450 pedidos, item de R$ 50,00 · **When** calcula · **Then** a taxa é R$ 17,50.
7. **Given** vendedor CPF com mais de 450 pedidos, item de R$ 11,00 · **When** calcula · **Then** continua "sem
   referência" com o aviso da regressiva, **como hoje** (nenhum número é inventado abaixo de R$ 12).
8. **Given** vendedor CPF com menos de 450 pedidos, item de R$ 50,00 · **When** calcula · **Then** a taxa é R$ 14,50,
   igual à do CNPJ.
9. **Given** o app **sem internet** e com o catálogo embutido (semente) · **When** calcula o caso 1 · **Then** dá
   R$ 14,50, porque a semente é regenerada a partir do catálogo servido e é idêntica a ele (ADR-0029).
10. **Given** uma simulação Shopee salva **antes** da fatia · **When** o vendedor a reabre · **Then** ela reprecifica
    com a tabela nova e mantém a intenção (perfil, categoria, preço). É o "resolve vivo" do ADR-0021. Homologação por
    **mutação**, como no hotfix A2: catálogo antigo interceptado → número de março; catálogo novo → número de outubro.

### US2 (P1) — A procedência diz de onde veio cada número, e desde quando

*Como dono do produto, quero que cada número novo tenha a citação literal da fonte e a data em que foi lido, para
responder "de onde veio esse R$ 4,50" daqui a um ano.*

**Critérios de aceite**
1. **Given** a fatia mergeada · **Then** `docs/fontes-verbatim.md` tem um verbete **novo** (FONTE-002) com: URL do art.
   26839; data da leitura **2026-12-12**; a observação "lido em navegador real (Chromium), tabelas em imagem"; e as
   citações **literais**: a linha "Até R$79,99 · 20% + R$4,50" da tabela CNPJ, a linha "20% + R$4,50 + R$ 3 de taxa
   vendedor CPF" da tabela CPF, a frase dos R$ 9, a frase da regressiva **sem números** e a frase "aplica-se apenas a
   taxa fixa por item (R$4,50, R$16, R$20 ou R$26…)".
2. **Given** o verbete antigo FONTE-001 · **Then** os itens 1–3 recebem a marca "superado por FONTE-002 em 2026-12-12"
   e o texto entre aspas **não é reescrito** (regra de ouro do arquivo). Os itens 4–5 (frete e manuseio) continuam
   valendo.
3. **Given** o catálogo · **Then** as duas entradas Shopee passam a ter `effectiveDate "2026-10-01"` e
   `lastReviewed "2026-12-12"`. O selo do app mostra "vigente desde 01/10/2026", e o selo de idade (45 dias) deixa de
   aparecer nessas duas entradas.
4. **Given** o requisito FR-927 do spec 016, que diz "abaixo de R$ 8" · **Then** ele recebe uma Clarification datada
   (R$ 8 → R$ 9, fonte FONTE-002), e nenhum requisito vivo continua citando R$ 8 ou R$ 4,00 como valor atual.

### US3 (P1) — Nada além disso muda

*Como dono, quero provar que a fatia mexeu só na Shopee e só nos números de outubro.*

**Critérios de aceite**
1. **Given** o catálogo antes e depois · **Then** `catalogVersion` sobe (hoje `2026-08-07.0`; o novo é maior, no mesmo
   formato `AAAA-MM-DD.n`). A lição do 014/PR-A: dado mudado com versão parada é bloqueio.
2. **Given** o catálogo antes e depois · **Then** as seções Amazon e Mercado Livre são **idênticas byte a byte**. Na
   Shopee, `freightSubsidyInfo` e `optionalSurcharges` mantêm os valores e as faixas.
3. **Given** um Orçamento/Histórico congelado (ADR-0019) gravado antes da fatia · **Then** o documento tem **SHA-256
   idêntico** antes e depois, e mostra os números de março, que eram os da data em que foi cotado.
4. **Given** a semente embutida · **Then** ela é igual ao catálogo servido (o guarda que já existe passa).
5. **Given** a guarda de dominância de faixas (`band-dominance`, 014) · **Then** ela passa sobre a tabela nova: o
   anúncio publicado continua sendo o mais barato que entrega a base.
6. **Given** `pricing-core` · **Then** diff vazio (a fatia não toca fórmula nem versão do motor).

### US4 (P2, depende da P2 da §4) — O aviso da regressiva não cita o que a fonte deixou de dizer

> **Superado pela §7 (P2, decisão do dono de 2026-12-12)**: o art. 18484 ainda publica o exemplo; o aviso o mantém,
> atribuído ao artigo com a data. O texto abaixo fica como registro da proposta original.

Hoje o aviso do CPF abaixo de R$ 12 cita entre aspas "um produto de R$10 tem uma taxa de R$6,50, enquanto um de R$8
terá taxa de R$6" (`calculator.pt-br.ts`, `regressiveBody`). **A página de hoje não traz mais esses dois pontos**: diz
só "quanto menor o valor do produto, menor será o valor aplicado" **[medido]**.

**Critério de aceite**: **Given** vendedor CPF com mais de 450 pedidos e item abaixo de R$ 12 · **When** o aviso
aparece · **Then** ele não atribui à Shopee nenhum número que o FONTE-002 não contenha, e continua dizendo que o app
não estima essa taxa.

---

## 4. Perguntas para o dono

**P1 — Substituir a entrada de março ou criar uma nova, datada de 01/10?**
- (a) **Substituir no lugar**: mesmas duas entradas, números novos, `effectiveDate` 2026-10-01. *Pró*: é o que o modelo
  suporta hoje; o histórico congelado fica intacto porque cada Orçamento carrega a própria cópia (ADR-0019). *Contra*:
  o catálogo não guarda a tabela de março, que fica só no FONTE-001 e no git.
- (b) **Duas entradas por perfil** (março + outubro). *Contra decisivo*: o leitor do catálogo **recusa** duas entradas
  com os mesmos determinantes (`fee-catalog.ts`, recusa "duplicate determinant set"). O app cairia na semente em
  silêncio. Exigiria construir a vigência do ADR-0040 §7, que é a M3, e não uma fatia P.
- (c) **Esperar a M3** (vigência + coletor). *Contra*: P12 já decidiu "já".
- **Recomendo (a), 90%.** Até a §7 do ADR-0040, quando existir, apaga as entradas superadas e mantém só a vigente e as
  futuras. Nota de honestidade: a página oficial não diz literalmente "a partir de 01/10". Ela diz "Última atualização:
  01 de outubro de 2026" (data do artigo: 18-09-2026). A data 01/10 vem dessa linha, confirmada pelas quatro fontes
  secundárias do ADR-0040 §2 **[inferência, 85%]**. O FONTE-002 deve registrar isso.

**P2 — O aviso da regressiva (US4)**
- (a) **Tirar a citação dos dois pontos** e dizer que a Shopee não publica os valores abaixo de R$ 12. O texto exato
  fica com `designer-ux`.
- (b) Manter a citação marcada como "publicado até set/2026".
- (c) Não mexer.
- **Recomendo (a), 80%.** (c) põe na boca da Shopee algo que a fonte atual não diz, e (b) mostra um número velho ao lado
  de uma regra nova. Custo: uma linha de texto + teste. Cabe na fatia P.

**P3 — CPF com menos de 450 pedidos, item abaixo de R$ 9: vale a "metade do preço"?**
A fonte põe a regra dos R$ 9 **só** na seção CNPJ. Para esse CPF ela diz só "apenas a taxa fixa por item (R$4,50…)". O
catálogo hoje aplica a metade a esse CPF, porque ele usa a mesma entrada do CNPJ (FONTE-001 §2). Já o FR-927 do 016 diz
"a regra NÃO se aplica a CPF". É uma ambiguidade **antiga**, que a fatia não cria, só herda.
- (a) **Manter como hoje** e registrar a ambiguidade no FONTE-002 e na Clarification. *Efeito*: no pior caso, para um
  CPF pequeno com item abaixo de R$ 9, a taxa pode estar **subestimada** em até R$ 4,50 menos a metade do preço.
- (b) Criar uma terceira entrada sem a regra da metade. Contraria a decisão "duas entradas, não três" do 016/T057 e
  muda o formato. Não é fatia P.
- (c) Mostrar um aviso nesse caso.
- **Recomendo (a), 60%**, com um follow-up registrado. A fonte não decide, e (b) seria inventar uma regra.

**P4 — Onde guardar a evidência da leitura (o texto e as duas capturas)?**
Hoje ela está fora do projeto, em `C:\Users\Jonatan\AppData\Local\Temp\shopee-fonte\` (pasta temporária do Windows), e
pode ser apagada numa limpeza do sistema.
- (a) **Versionar** em `docs/fontes/shopee-26839-2026-12-12/` e apontar o FONTE-002 para lá.
- (b) Versionar só o texto, mais o SHA-256 das duas imagens dentro do verbete.
- (c) Não versionar.
- **Recomendo (a), 70%.** As tabelas **são** as imagens, e o verbete promete "lido num navegador real". Sem a captura,
  essa promessa não tem prova. A retenção geral de evidências continua com o ADR-0040 §3.

---

## 5. Fora de escopo

- O motor de busca, o agente que abre PR, o oráculo e a vigência com entradas futuras (ADR-0040 M0–M5). Esta fatia é
  a correção manual que o P12 mandou fazer **antes** deles.
- Calcular a taxa **regressiva** do CPF abaixo de R$ 12: a fonte não publica números.
- O **subsídio Pix**: não muda o líquido do vendedor (exemplo oficial, §2).
- Reler o art. 3305 (manuseio de item volumoso) ou qualquer outro artigo.
- Amazon, Mercado Livre e o restante da ingestão do 017.
- Avisar o vendedor de que "a tarifa da Shopee mudou" (aviso, notificação, diff na tela).
- As fronteiras exatas em R$ 80,00 e R$ 500,00. A fonte escreve "até R$79,99" e "acima de R$80", e o catálogo põe
  R$ 80,00 na faixa de cima. É herdado e não muda aqui.
- A migração CPF → CNPJ (adicional de R$ 3 some em até 7 dias úteis), a regra do faturamento de R$ 81 mil e os cupons
  de 50% de frete: são informação da fonte e não entram no cálculo.

---

## 6. Fontes

- Art. 26839 (Shopee): texto `C:\Users\Jonatan\AppData\Local\Temp\shopee-fonte\art-26839.txt` (lido
  2026-12-12T03:45:53Z) e as capturas `p26839-0.png` (tabela CNPJ + Pix) e `p26839-1.png` (tabela CPF + regras).
- Art. 23431 (frete): `…\shopee-fonte\art-23431.txt` (lido 2026-12-12T03:46:05Z). Faixas 20/30/40
  inalteradas.
- O catálogo de hoje: `backend/app/data/catalog.json` (`catalogVersion 2026-08-07.0`; Shopee nas linhas 1835–1971)
  e a semente gerada `apps/web/src/shared/fee-catalog/seed.data.json`.
- A recusa de entradas duplicadas: `apps/web/src/shared/fee-catalog/fee-catalog.ts` (validação "duplicate determinant
  set").
- `docs/fontes-verbatim.md` FONTE-001 · `docs/adr/0040-motor-de-busca-de-tarifas.md` §2, §7 e decisão P12 · ADR-0010,
  ADR-0019, ADR-0021, ADR-0027, ADR-0029 · `specs/016-correcao-homologacao/spec.md` FR-926/FR-927 · precedente
  `docs/homologacao/hotfix-a2-a3-desenho.md` (mutação + SHA-256 dos congelados).
- O aviso da regressiva: `apps/web/src/shared/i18n/messages/calculator.pt-br.ts` (`regressiveBody`).

**Próximo passo**: `/speckit-specify` com este brief. Depois, `arquiteto` (opus, domínio de preço) para a forma da
mudança no catálogo e a ordem semente ↔ servido.

---

## §7 Decisão do dono (2026-12-12)

- **P1 → (a)**: substituir a entrada de março no lugar, com vigência 2026-10-01 (sem entradas por data até a vigência
  do ADR-0040 §7).
- **P2 → manter o exemplo, com fonte e data** (revisto pelo dono depois da pesquisa): o art. 18484 (CPF), atualizado em
  27/11/2026, **ainda publica** "um produto de R$10 tem uma taxa de R$6,50, enquanto um de R$8 terá taxa de R$6". A
  premissa da recomendação original ("a fonte não traz mais") estava errada. O texto do app passa a atribuir o exemplo
  à Shopee, com artigo e data; o app segue sem precificar a faixa (CPF acima de 450 pedidos, abaixo de R$ 12, I9).
  Registrar no verbete a contradição interna do 18484 (tabela R$ 4,50 × texto "R$4, R$16, R$20 ou R$26").
- **P3 → resolvido agora, não vira débito** (pedido do dono): o CPF com menos de 450 pedidos segue a tabela do CNPJ,
  **inclusive a metade do preço abaixo de R$ 9**. Evidência (2026-12-12, navegador real):
  - art. 18483 (política geral, atualizado 21/10/2026): a regra "abaixo de R$9 … metade do preço" está nos avisos
    gerais; a única especificidade de CPF citada é a de quem passa de 450 pedidos;
  - art. 18484 (CPF, atualizado 27/11/2026): CPF com menos de 450 pedidos fica com "apenas a taxa padrão por item
    vendido";
  - fonte de mercado (Hunter HUB): CPF com até 450 pedidos paga a mesma tabela do CNPJ;
  - nenhuma página oficial exclui o CPF pequeno da regra.
  Confiança ~85%; a confirmação final é uma pergunta ao suporte de vendedor da Shopee (não bloqueia). O FR-927 do
  spec 016 ("NÃO se aplica a CPF", que falava do CPF de alto volume) ganha Clarification datada.
- **P4 → (a)**: versionar a evidência em `docs/fontes/shopee-26839-2026-12-12/` (texto + capturas dos arts. 26839,
  18483, 18484 e 23431).

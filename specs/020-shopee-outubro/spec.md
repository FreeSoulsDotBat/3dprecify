# Feature Specification: A Shopee de outubro (FT-13)

**Feature Branch**: `020-shopee-outubro`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "FT-13 — Shopee de outubro: fatia de dado do catálogo de tarifas (ADR-0040 P12). Desde
01/10/2026 a Shopee cobra taxa fixa de R$ 4,50 (não R$ 4,00) por item até R$ 79,99 e o limiar da "metade do preço"
passou de R$ 8 para R$ 9; o CPF de alto volume paga 20% + R$ 4,50 + R$ 3 = R$ 7,50 até R$ 79,99; faixas de R$ 80 para
cima, percentuais, frete e Pix não mudam. […] Escopo e decisões do dono no brief docs/product/020-shopee-outubro-brief.md
(§7)."

**Origem**: decisão P12 do ADR-0040 ("corrigir já, numa fatia de dado") · backlog
`docs/homologacao/tecnica/familias-e-backlog.md`, FT-13 (custo P; domínio de preço → **opus**) · brief do
`product-owner` `docs/product/020-shopee-outubro-brief.md`, com as decisões do dono na §7 (2026-12-12).

**Natureza**: fatia de **dado**. A fórmula de preço não muda; mudam os números da Shopee no catálogo de tarifas, a
procedência deles e um texto de aviso.

## Clarifications

### Session 2026-12-12

- Q: O selo mostra ao vendedor "vigente desde 01/10/2026"? → A: Não. O selo da comissão da Shopee mostra "atualizada em
  {data da revisão}" (`fee-seal.tsx`); a vigência 2026-10-01 fica registrada no catálogo e a tela não muda (achado do
  plano, P-1; decisão do dono: corrigir o critério, não a tela).
- Q: A extração dos blocos de teste que leem o catálogo (`EXCECOES_DATADAS`) entra nesta fatia? → A: Sim, num commit
  mecânico separado, sem mudar valor esperado (P-2; o dono não quer o que estamos resolvendo como débito técnico).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - O preço Shopee usa a tabela de outubro (Priority: P1)

O vendedor que anuncia na Shopee vê a taxa que a Shopee cobra hoje. Itens de até R$ 79,99 passam a pagar R$ 4,50 de
taxa fixa (antes R$ 4,00); abaixo de R$ 9 a taxa fixa é a metade do preço (antes, abaixo de R$ 8); o CPF de alto volume
paga R$ 7,50 de taxa fixa até R$ 79,99 (antes R$ 7,00). Sem isso, o vendedor vende com até R$ 0,50 a menos de margem por
item sem saber.

**Why this priority**: é dinheiro que o app sabe estar errado desde 01/10/2026; é a razão da fatia.

**Independent Test**: calcular o canal Shopee para os preços de referência abaixo e comparar com a tabela oficial lida
em 2026-12-12.

**Acceptance Scenarios**:

1. **Given** vendedor CNPJ e item de R$ 50,00, **When** o app calcula o canal Shopee, **Then** a taxa é R$ 14,50
   (20% + R$ 4,50).
2. **Given** vendedor CNPJ e item de R$ 8,50, **When** calcula, **Then** a taxa é R$ 5,95 (20% + metade do preço).
3. **Given** vendedor CNPJ e item de R$ 9,00, **When** calcula, **Then** a taxa é R$ 6,30 (as duas regras dão o mesmo
   valor: não há degrau em R$ 9).
4. **Given** vendedor CNPJ e item de R$ 7,00, **When** calcula, **Then** a taxa é R$ 4,90, igual à de antes.
5. **Given** vendedor CNPJ e item de R$ 80,00, R$ 150,00 ou R$ 600,00, **When** calcula, **Then** a taxa é igual à de
   antes (R$ 27,20 · R$ 41,00 · R$ 110,00).
6. **Given** vendedor CPF com mais de 450 pedidos em 90 dias e item de R$ 50,00, **When** calcula, **Then** a taxa é
   R$ 17,50 (20% + R$ 4,50 + R$ 3).
7. **Given** vendedor CPF com mais de 450 pedidos e item de R$ 11,00, **When** calcula, **Then** o nível continua "sem
   referência", com o aviso da taxa regressiva, como hoje: o app não inventa número abaixo de R$ 12.
8. **Given** vendedor CPF com menos de 450 pedidos e item de R$ 50,00 ou de R$ 8,50, **When** calcula, **Then** a taxa
   é a mesma do CNPJ (R$ 14,50 · R$ 5,95).
9. **Given** o app sem internet, usando o catálogo embutido, **When** calcula o cenário 1, **Then** a taxa é R$ 14,50:
   o catálogo embutido é igual ao servido.
10. **Given** uma simulação Shopee salva antes da fatia, **When** o vendedor a reabre, **Then** ela é recalculada com a
    tabela de outubro e mantém a intenção salva (perfil, categoria, preço).

---

### User Story 2 - Cada número novo diz de onde veio e desde quando (Priority: P1)

O dono responde "de onde veio esse R$ 4,50?" daqui a um ano: cada número novo tem a citação literal da fonte oficial,
a data da leitura e a prova guardada no projeto.

**Why this priority**: número de dinheiro sem procedência é a falha que o projeto já pagou (ADR-0040, FONTE-001); a
correção só vale se puder ser conferida.

**Independent Test**: abrir o verbete novo e conferir cada número contra as capturas versionadas.

**Acceptance Scenarios**:

1. **Given** a fatia concluída, **Then** existe um verbete de fonte novo (FONTE-002) com: as URLs dos artigos oficiais
   26839, 18483 e 18484; a data da leitura (2026-12-12); a observação "lido em navegador real, tabelas em imagem"; o
   caminho da evidência versionada; e as citações literais que governam cada número novo.
2. **Given** o verbete antigo (FONTE-001), **Then** os itens superados recebem a marca "superado por FONTE-002 em
   2026-12-12" e o texto entre aspas não é reescrito; os itens de frete e de manuseio continuam valendo.
3. **Given** as duas entradas Shopee do catálogo, **Then** a vigência registrada no catálogo é 2026-10-01 e a data de
   revisão é 2026-12-12; o selo da comissão mostra ao vendedor "atualizada em 12/12/2026" (a tela não muda).
4. **Given** o requisito FR-927 do spec 016 (que cita "abaixo de R$ 8" e "NÃO se aplica a CPF"), **Then** ele recebe
   uma Clarification datada: limiar R$ 9, e a regra vale para o CPF com menos de 450 pedidos (decisão do dono P3);
   nenhum requisito vivo continua citando R$ 8 ou R$ 4,00 como valor atual da Shopee.
5. **Given** a evidência, **Then** o texto e as capturas dos artigos 26839, 18483, 18484 e 23431 estão versionados em
   `docs/fontes/shopee-26839-2026-12-12/`, com o hash de cada arquivo.

---

### User Story 3 - Nada além disso muda (Priority: P1)

O dono prova que a fatia mexeu só na Shopee e só nos números de outubro.

**Why this priority**: uma fatia de dado de dinheiro que muda outra coisa sem querer é pior que a defasagem que ela
corrige.

**Independent Test**: comparar o catálogo antes e depois, os documentos congelados antes e depois, e rodar as guardas
existentes.

**Acceptance Scenarios**:

1. **Given** o catálogo antes e depois, **Then** a versão do catálogo sobe (hoje `2026-08-07.0`); dado mudado com versão
   parada é bloqueio (lição do 014/PR-A).
2. **Given** o catálogo antes e depois, **Then** as seções Amazon e Mercado Livre são idênticas byte a byte, e na
   Shopee o subsídio de frete e as sobretaxas opcionais mantêm valores e faixas.
3. **Given** um orçamento ou registro do Histórico congelado antes da fatia, **Then** ele continua idêntico byte a byte
   e mostra os números da data em que foi cotado.
4. **Given** o catálogo embutido, **Then** ele é igual ao catálogo servido (a guarda existente passa).
5. **Given** a guarda de dominância de faixas, **Then** ela passa sobre a tabela nova: o anúncio publicado continua
   sendo o mais barato que entrega a base.
6. **Given** o motor de preço, **Then** ele não muda (nem fórmula nem versão).

---

### User Story 4 - O aviso da regressiva cita a Shopee com fonte e data (Priority: P2)

Para o CPF com mais de 450 pedidos e item abaixo de R$ 12, o app mostra um aviso (não calcula a taxa). O aviso cita o
exemplo "um produto de R$10 tem uma taxa de R$6,50, enquanto um de R$8 terá taxa de R$6", que o artigo oficial 18484
**ainda publica** (atualizado em 27/11/2026). O aviso passa a dizer de onde vem o exemplo e de quando.

**Why this priority**: o número é oficial e atual; o defeito é só a falta de procedência. Decisão do dono P2 (revista
depois da pesquisa).

**Independent Test**: abrir a calculadora com CPF de alto volume e item abaixo de R$ 12 e ler o aviso.

**Acceptance Scenarios**:

1. **Given** vendedor CPF com mais de 450 pedidos e item abaixo de R$ 12, **When** o aviso aparece, **Then** ele
   atribui o exemplo ao artigo da Shopee sobre CPF, com a data da leitura, e continua dizendo que o app não estima essa
   taxa.
2. **Given** o verbete FONTE-002, **Then** ele registra a contradição interna do artigo 18484 (tabela com R$ 4,50 e texto
   com "R$4, R$16, R$20 ou R$26"), sem tirar dela número nenhum para o catálogo.

### Edge Cases

- **Preço exatamente R$ 9,00** (CNPJ e CPF com menos de 450 pedidos): metade do preço e taxa fixa dão R$ 4,50; não pode
  haver degrau.
- **Preço R$ 8,00 a R$ 8,99**: muda de "R$ 4,00 fixo" para "metade do preço" (R$ 4,00 a R$ 4,49).
- **Preço R$ 79,99 × R$ 80,00**: a faixa de R$ 80 continua com 14% + R$ 16; a fronteira não muda (a fonte escreve "Até
  R$79,99" e "Acima de R$80"; o vão em R$ 80,00 é antigo e fica como está).
- **CPF de alto volume abaixo de R$ 12**: continua sem referência (sem número inventado).
- **App offline com catálogo em cache antigo**: o cache antigo serve até o app buscar o novo; ao buscar, a versão maior
  substitui a antiga.
- **Orçamento enviado em outubro ou novembro com a tabela de março**: continua como foi enviado (documento congelado);
  só o que é recalculado ao vivo muda.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Para a Shopee, vendedor CNPJ e vendedor CPF com menos de 450 pedidos em 90 dias, o catálogo MUST cobrar,
  na faixa até R$ 79,99, 20% + R$ 4,50 de taxa fixa por item; abaixo de R$ 9,00, 20% + metade do preço.
- **FR-002**: Para a Shopee, vendedor CPF com mais de 450 pedidos em 90 dias, o catálogo MUST cobrar, de R$ 12,00 a
  R$ 79,99, 20% + R$ 7,50 por item (R$ 4,50 + R$ 3); abaixo de R$ 12, o nível continua sem referência.
- **FR-003**: As faixas de R$ 80 para cima, os percentuais, o subsídio de frete, as sobretaxas opcionais e o subsídio Pix
  da Shopee MUST permanecer como estão.
- **FR-004**: As duas entradas Shopee MUST ser substituídas no lugar (sem entradas paralelas por data), com vigência
  2026-10-01 e revisão 2026-12-12 (decisão do dono P1).
- **FR-005**: A versão do catálogo MUST subir, e o catálogo embutido no app MUST ser regenerado e igual ao servido.
- **FR-006**: As seções Amazon e Mercado Livre do catálogo MUST ficar idênticas byte a byte.
- **FR-007**: Documentos congelados (orçamentos e Histórico) MUST ficar idênticos byte a byte; o motor de preço MUST
  ficar sem mudança.
- **FR-008**: MUST existir o verbete FONTE-002 com as citações literais que governam cada número novo, as URLs, a data de
  leitura e o caminho da evidência; o FONTE-001 MUST receber as marcas de superação sem reescrever citações.
- **FR-009**: A evidência (texto e capturas dos artigos 26839, 18483, 18484 e 23431) MUST estar versionada em
  `docs/fontes/shopee-26839-2026-12-12/`, com o hash de cada arquivo.
- **FR-010**: O FR-927 do spec 016 MUST receber Clarification datada (limiar R$ 9; a regra vale para o CPF com menos de
  450 pedidos); nenhum requisito vivo MUST citar R$ 8 ou R$ 4,00 como valor atual da Shopee.
- **FR-011**: O aviso da taxa regressiva (CPF de alto volume, abaixo de R$ 12) MUST atribuir o exemplo ao artigo oficial
  da Shopee sobre CPF, com a data, e continuar dizendo que o app não estima essa taxa. O texto exato segue o padrão de
  copy do projeto.
- **FR-012**: A regra "CPF com menos de 450 pedidos segue a tabela do CNPJ, inclusive a metade do preço abaixo de R$ 9"
  MUST estar registrada no FONTE-002 com a evidência (arts. 18483 e 18484) e a confiança declarada (~85%), e a
  confirmação com o suporte de vendedor da Shopee MUST constar como verificação opcional do dono, não como débito; se
  feita, o resultado entra como adendo datado no FONTE-002.

### Key Entities

- **Entrada de tarifa da Shopee**: o conjunto de faixas de preço de um perfil de vendedor (CNPJ/CPF comum e CPF de alto
  volume), cada faixa com percentual, taxa fixa (valor ou metade do preço) e vigência.
- **Catálogo de tarifas**: o documento servido e embutido que reúne as entradas de todos os marketplaces, com uma versão.
- **Verbete de fonte (FONTE-002)**: a citação literal, a URL, a data de leitura e a evidência de cada número novo.
- **Documento congelado**: orçamento ou registro do Histórico que guarda a própria cópia dos números da data da cotação.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Os 10 cenários de aceite da US1 dão exatamente os valores esperados (centavo a centavo), online e offline.
- **SC-002**: 100% dos números novos da Shopee têm citação literal e data no FONTE-002, conferíveis contra a evidência
  versionada.
- **SC-003**: 0 bytes de diferença nas seções Amazon e Mercado Livre do catálogo e nos documentos congelados de teste.
- **SC-004**: 0 linhas mudadas no motor de preço.
- **SC-005**: Uma simulação Shopee salva antes da fatia muda de valor ao ser reaberta (prova por mutação: catálogo
  antigo → número de março; catálogo novo → número de outubro).
- **SC-006**: Nenhum requisito vivo do projeto cita R$ 8 ou R$ 4,00 como valor atual da Shopee.

## Assumptions

- A vigência 01/10/2026 vem da linha "Última atualização: 01 de outubro de 2026" do artigo 26839 (artigo datado de
  18-09-2026), confirmada por fontes secundárias (ADR-0040 §2); a página não diz literalmente "a partir de". O FONTE-002
  registra isso (confiança ~85%).
- O CPF com menos de 450 pedidos segue a tabela do CNPJ, inclusive a metade do preço abaixo de R$ 9 (arts. 18483 e
  18484; confiança ~85%; decisão do dono P3).
- Não há deploy (decisão do dono de 2026-07-09); a exposição real hoje é zero, mas o dado vale para a próxima publicação.
- A escolha de tarifa por data (vigência do ADR-0040 §7) não existe ainda; por isso a substituição é no lugar.
- O subsídio Pix não muda o líquido do vendedor (exemplo oficial de R$ 500: R$ 404 no cartão e no Pix) e segue fora do
  cálculo.

## Out of Scope

- O motor de busca de tarifas e o agente do ADR-0040 (M0–M7).
- A fórmula da taxa regressiva do CPF de alto volume abaixo de R$ 12 (a Shopee não a publica).
- O subsídio Pix e o vão das fronteiras em R$ 80,00 e R$ 500,00.
- Qualquer mudança em Amazon e Mercado Livre.

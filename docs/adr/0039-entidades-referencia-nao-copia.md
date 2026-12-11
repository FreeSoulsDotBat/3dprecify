# ADR-0039: Entidades por referência, não por cópia — cada valor mora num lugar só (ARQ-07)

- **Status**: Accepted (2026-12-08 — decisão do dono no fim, P1–P12 + ajustes do `seguranca`)
- **Date**: 2026-12-08
- **Deciders**: Jonatan (owner) + arquiteto (revisão de dado pessoal/LGPD: `seguranca`, seção própria no fim)
- **Origem**: ARQ-07 (`docs/homologacao/tecnica/README.md`, seção `### ARQ-07`), nascido do TB-17d; a **segunda**
  decisão do dono de 2026-12-08 ("Base em POO": super-tabela por *Class Table Inheritance* + "avulso" como *Embedded
  Value*) é a que vale — ver "Defasagens encontradas"
- **Pontos que alimentam**: TB-17d (OBRIGATÓRIA), TB-14d, TB-16a, TB-16b, TB-17a, TB-18a/b/c, TB-19 (chave do item),
  TB-19a, TB-20c, TB-35b, TB-35c, TB-36d, TB-37c, TB-38a, TB-38c, TB-52e, TB-60b · TF-27a (a classe "campo some num
  caminho só"), TF-29a
- **Substitui em parte (proposto — o texto das notas está no §11)**: ADR-0017 §4 e o Adendo §6 · ADR-0021 §Decision 2
  (N2) e 4 · ADR-0033 §2 (o `subject_id` sem FK)
- **Relaciona**: ADR-0004 (FSD-Lite, backend "domain-modular") · ADR-0008 (o backend nunca recalcula) · ADR-0010
  (catálogo de tarifas servido) · ADR-0011 (versão do modelo de preço) · ADR-0018/0019/0034 (documentos congelados — a
  exceção) · ADR-0026 (campo removido com recusa nominal) · ADR-0033 §4 (unicidade de nome por conta **e tipo**) ·
  ADR-0036 (B1, B2, F0–F8, T) · ADR-0037 (E0–E8)
- **Fronteiras**: ARQ-08 (assinaturas) e ARQ-09 (tarifas) **não** são decididos aqui; este ADR só fixa a interface
  ("Consequences → Fronteiras").

> **Convenção deste ADR.** **[medido]** = lido no código em `019-polish` @ `beb7031`, em 2026-12-08, por leitura e
> busca (Grep/Glob). Nada foi executado: este agente não tem terminal, e nenhum banco foi consultado. **[medido na
> homologação]** = número registrado nas abas TF/TB/TP, não remedido hoje. **[verificado]** = conferido na documentação
> oficial em 2026-12-08 (fontes no fim). **[suposição]** = conclusão não conferida, que precisa ser medida antes de
> virar código. O que não tem marca é proposta deste ADR. Os números de linha valem para `beb7031`; a seção "Onde isso
> vive no código" (quando os símbolos existirem) aponta por **símbolo**, como manda `docs/PADRAO_DE_COMENTARIOS.md`.

## Context

**A regra do dono** (ARQ-07, 2026-12-08): o relacionamento entre as entidades segue a orientação a objetos e precisa
estar **bem definido**. Um valor mora em **um lugar só**; os outros lugares o **referenciam** e o reutilizam — nunca o
copiam. E a justificativa é de **padrão**, não de banco: "o importante não é necessariamente ter uma chave estrangeira,
mas seguir as regras da POO". A chave estrangeira é só o **mapeamento** da referência (*Foreign Key Mapping*).

**Restrições que não se negociam**:
- **Constituição VIII**: estrutura e padrões são decididos com o dono. As perguntas do fim são bloqueantes.
- **Domínio de preço** (CLAUDE.md, "Escalation"): toda mudança de esquema que toca entradas de preço, payload de
  kit/simulação/snapshot roda no **opus**. Todas as fatias de banco deste ADR estão nessa regra.
- **O comportamento D3/D6 das specs 007/008 fica** (o item ligado reflete a edição do catálogo; o item apagado degrada
  para os últimos valores, editáveis, com aviso honesto). **Muda só o mecanismo.** A única diferença de número que este
  ADR produz é a correção do "salto" (Inventário §3, pergunta P5).
- **Deploy adiado**: nenhum ambiente foi provisionado e nenhum deploy rodou **[medido: `docs/REENTRADA-2026-11.md:59`]**.
  A migração de dados roda hoje só sobre bancos de dev/teste — mas é desenhada como se houvesse dado real.
- **Rodada 1 aberta**: cada fatia sai como **CORREÇÃO DECLARADA**; só o dono homologa.
- **Decisões da etapa 1 que este ADR cumpre**: TB-17d (os 8 lugares deixam de ser cópias) · TB-18a (a linha do kit
  guarda só produto + quantidade + posição; "valor ausente nunca vira zero — falha alto") · TB-18b/18c (dois índices
  saem; `(bom_id, position)` única, na migração do ARQ-07) · TB-19 + TB-36d (a observação referencia o item; id
  inexistente recusado pelo banco; a limpeza segue a vida do item) · TB-20c (a base sai do JSON e vira referência; o
  JSON fica só com a intenção) · TB-35b (um Objeto de Valor por "valores do filamento"/"valores da impressora", com as
  regras dentro) · TB-35c (o produto com seus vínculos pela relação do modelo) · TB-37c (a linha é composição) · TB-38a
  (carregamento junto pela referência, com teste de contagem de consultas) · TB-38c (a linha degradada tem o nome do
  produto marcado) · TB-14d (`alembic check` + teste das travas) · TB-16b (base comum) · TB-19a/TB-52e (tabelas com dono
  classificadas a partir do modelo).

## Inventário (estado medido)

### 1. Os 8 lugares do TB-17d — confirmados, e 3 pontos que a contagem agrupava

| # | Lugar (como o TB-17d conta) | Símbolo — arquivo:linha **[medido]** | O que repete | Veredito |
|---|---|---|---|---|
| 1 | A fonte | `Filament` — `backend/app/models/catalog.py:62–64`; `Printer` — `:113–118` | — | **é o lugar único**; fica |
| 2 | A cópia no produto | `Product.filament_material/_cost_per_roll/_roll_weight_kg` — `models/product.py:198–200`; `Product.printer_*` — `:206–209` | 7 colunas | confirmado |
| 3 | A lista do apagamento | `delete_filament` — `api/filaments.py:227–236` (3 valores); `delete_printer` — `api/printers.py:211–221` (4 valores) | 7 valores, em 2 rotas | confirmado (o TB-17d conta as duas como um lugar) |
| 4 | A linha do kit | `BomLine` — `models/kit.py:213–241` | 20 colunas (10 entradas da peça + `include_marketplace` + 3 do filamento + 4 da impressora + `channels` + `other_costs`) | confirmado |
| 5 | A degradação do kit | `_to_out`, ramo degradado — `api/boms.py:464–501` | 16 `degraded_or` | confirmado (o TB-17d citava `:473–496`) |
| 6 | A degradação da simulação | `_price_input_dict_from_bom_line` — `api/scenarios.py:303–330` | os mesmos 16 | confirmado |
| 7 | O resolvedor de leitura | `product_to_out` — `api/catalog_resolver.py:89–114` | filamento e impressora | confirmado |
| 8 | O resolvedor de escrita | `apply_product` — `api/catalog_resolver.py:174–202` | filamento e impressora | confirmado |
| + | O escritor da cópia do kit | `_snapshot_line` — `api/boms.py:304–331` | as 20 colunas | **ponto extra**: o TB-17d o conta dentro do lugar 4 |
| + | A cópia da simulação (JSON) | `_resnapshot_cost_basis` — `api/scenarios.py:471–513` + `_price_input_dict` — `:277–300`; grava `config.costBasis.lastKnown` e `config.costBasis.ref.name` | as 16 entradas + o nome | **ponto extra**: o README cita "degradação de simulações", o TB-17d não o lista como lugar |
| + | As regras copiadas | `FilamentValues`/`PrinterValues` — `api/products.py:158–204` **[medido na homologação, TB-35b]** | os validadores de `FilamentIn`/`PrinterIn` | **ponto extra** (TB-35b) |

**Resultado**: os 8 lugares do TB-17d estão **confirmados**. Contados por quem escreve ou lê a cópia, são **11 pontos de
código**; a coluna `filament_cost_per_roll` aparece em 6 arquivos de `backend/app` (`boms.py`, `catalog_resolver.py`,
`filaments.py`, `scenarios.py`, `models/kit.py`, `models/product.py`) **[medido]**. Nos testes, `PIECE`/`FILAMENT`/
`PRINTER` copiados em 7 arquivos **[medido na homologação, TB-60b]**; **14** testes têm "degrad" no nome
(`test_boms.py` 4, `test_products.py` 3, `test_scenarios.py` 7) **[medido]**.

### 2. Colunas que repetem valor de outra entidade (modelos × migrações) [medido]

| Tabela | Coluna(s) | Modelo | Migração | Natureza |
|---|---|---|---|---|
| `products` | `filament_material`, `filament_cost_per_roll`, `filament_roll_weight_kg` | `product.py:198–200` | `0001_e2_full_schema.py:225–227` | cópia de `filaments` (morta quando ligado; autoritativa quando desligado) |
| `products` | `printer_machine_value`, `printer_machine_lifetime_hours`, `printer_avg_power_kw`, `printer_maintenance_reserve_per_hour` | `product.py:206–209` | `0001:229–236` | cópia de `printers` (idem) |
| `products` | FKs `filament_id`/`printer_id` `ON DELETE SET NULL` | `product.py:195–197`, `:203–205` | `0001:330–344` | referência que o apagamento **zera** (`filaments.py:231`, `printers.py:215`) |
| `bom_lines` | as 20 colunas da linha 4 acima | `kit.py:213–241` | `0002_e3_boms.py:65–95` (`waste_grams` saiu na 0007) | cópia de `products` resolvido, regravada a cada salvamento do kit |
| `bom_lines` | 17 `CHECK` das cópias (16 de valor + `link_or_snapshot`), de 19 no total | `kit.py:104–192` | `0002` | travas das cópias (o TB-18 registrou 18; a contagem por nome dá 19) |
| `bom_lines` | `product_id` nulável, `ON DELETE SET NULL` | `kit.py:207–209` | `0002:64`, `:187` | referência; toda linha já nasce com ela (ADR-0017) |
| `scenarios` | `config.costBasis.{kind, ref:{id,name}, lastKnown}` (JSONB) | `scenario.py:30–32`, `:82` | `0004_e5_scenarios.py` | referência **sem chave** + cópia (`lastKnown`) + cópia do nome (`ref.name`) |
| `price_observations` | `subject_kind` + `subject_id` sem FK | `observation.py:48`, `:62–67` | `0008_…:123` ("sem FK, de propósito") | *Polymorphic Associations* (Karwin) |

`snapshots.payload` (ADR-0019) e o orçamento `kind=QUOTE` (ADR-0034, migração 0009) também repetem valores — **por
desenho**: são documentos (§6). Não há tabela de tarifas no banco — o catálogo de tarifas é um documento versionado
servido (ADR-0010); nenhum arquivo de `backend/app/models` define tarifa **[medido]**.

**Total a migrar**: 1 tabela nova (`priceable_items`); `bom_lines` perde **20 colunas e 17 `CHECK`**; `products` mantém
as 7 colunas, que **mudam de papel** (viram o Objeto de Valor embutido, preenchidas só sem referência) e trocam 2
`CHECK`; `scenarios` ganha **1 coluna** e perde a base de dentro do JSON; `price_observations` troca **2 colunas por
1**; `filaments`/`printers` ganham uma unicidade `(id, owner_uid)`; as 3 FKs `SET NULL` de hoje (produto → filamento,
produto → impressora, linha → produto) passam a `RESTRICT`, e nascem 4 FKs (produto e kit → super-tabela; simulação e
observação → super-tabela).

### 3. Os resolvedores D3/D6 hoje — e um defeito que o mecanismo de cópia esconde

**Backend [medido]**:
- **Filamento/impressora → produto: degradação no APAGAMENTO** (cópia ansiosa). `delete_filament` copia os valores para
  todo produto e zera o link na mesma transação (`filaments.py:227–236`). Por isso `live_links`
  (`catalog_resolver.py:42–72`) **não** filtra `deleted_at`: ele confia que "link presente ⇒ linha viva" (`:45–46`).
- **Produto → linha do kit: degradação na LEITURA**. `resolve_views` (`catalog_resolver.py:224–258`) só devolve produto
  vivo e da conta; o produto ausente do mapa cai no ramo degradado de `_to_out` (`boms.py:461–501`), que lê a cópia da
  linha. O `product_id` continua apontando para a linha marcada (ADR-0017 Adendo §6).
- **Produto/kit → simulação: degradação na LEITURA**. `_resolve_cost_basis_for_read` (`scenarios.py:409–444`): resolve
  ⇒ valores vivos; não resolve ⇒ o `lastKnown` guardado. Para base KIT, uma linha cujo produto sumiu cai em
  `_price_input_dict_from_bom_line` (`:303–330`).
- O próprio ADR-0017 registrou a assimetria e a direção certa: "If uniformity is ever wanted, the correct direction is to
  migrate E2 toward R under its own ADR" (`0017-kit-save-materialization.md:175–176`). **Este ADR é essa migração — e
  vai um passo além: o "R" (leitura) deixa de precisar de cópia.**

**O "salto" — achado desta leitura [medido por leitura; não executado]**: a cópia da linha do kit só é regravada quando
o **kit** é salvo (`_write_lines` → `_snapshot_line`, `boms.py:413–426`); `api/products.py` não toca `bom_lines` (0
ocorrências). Sequência: (1) kit salvo com o produto P na versão 1; (2) P editado para a versão 2 — o kit mostra a
versão 2 (D3); (3) P apagado — o kit volta a mostrar a **versão 1**, a da cópia. O preço muda no instante do apagamento,
sem aviso de mudança de valor. O mesmo vale para a simulação (`lastKnown` e `ref.name` capturados no salvamento da
simulação, `scenarios.py:506–512`). O filamento → produto **não** tem o salto (a cópia é tirada no apagamento). Com a
referência, o degradado passa a mostrar exatamente o que a tela mostrava logo antes do apagamento. Pergunta P5.

**Frontend [medido]**:
- "Precisa de atenção" (K3) é derivado de `filamentId === null || printerId === null`
  (`apps/web/src/entities/catalog/product-summary.ts:36–38`); o resumo mostra "manual" para id nulo (`:23–28`).
- A linha degradada do kit é reconhecida por `productId` nulo: `productId: line.productId ?? ""` e o comentário "a
  degraded one (product deleted) has no product to point at and saves as its own piece" (`pages/bom/bom-page.tsx:72–74`);
  `degraded={line.degraded && line.productId === ""}` (`pages/bom/bom-lines-column.tsx:66`); a re-hidratação do
  compositor depende de `productId→null` (`kitSignature`, `bom-page.tsx:84–89`).
- A simulação usa o `degraded` do servidor (`entities/scenario/resolved-basis.ts:34–40`).

### 4. O que o `pricing-core` recebe [medido]

`PriceInput` é **plano** (`packages/pricing-core/src/calculator.ts:15–40`: `costPerRoll`, `rollWeightKg`, `printGrams`,
… `laborRatePerHour`) — não conhece filamento, impressora, produto nem kit. Quem monta a entrada é o front, a partir dos
valores **já resolvidos** pelo servidor (`ProductOut.filamentValues/printerValues/pieceInputs/tariffPerKwh`; o
`PriceInputWire` plano da simulação, `scenarios.py:238–274`). Versão: pacote `4.2.0` (`package.json:3`),
`PRICING_MODEL_VERSION = "4.2.0"` (`src/model-version.ts:7`).

**Consequência**: a fórmula **não muda** e **não há bump** de `PRICING_MODEL_VERSION` nem do semver do pacote. Muda de
onde o servidor tira os valores que já entrega resolvidos — da referência, em vez da cópia. Como o motor é função pura da
entrada (ADR-0008), entrada igual ⇒ preço igual; a prova da migração é sobre as **entradas** (§8).

### 5. O fio e o cache offline [medido]

- O fio é gerado do OpenAPI (Orval) e conferido pelo guarda de drift; toda mudança em rota ou docstring de rota muda o
  `openapi.json`.
- Os caches de leitura offline são 5 caches por chave em IndexedDB (`shared/lib/uid-cache.ts`), com guarda **estreita**:
  só exige `id` em cada linha (`isIdentifiedRowArray`, `uid-cache.ts:61–71`; uso no catálogo em
  `entities/catalog/catalog-cache.ts:30–33`). Um item de formato antigo **passa** e chega à tela.
- Precedente de leitor tolerante: `readSellerFixedPrice` trata o `undefined` de um item cacheado antes da 0008
  (`catalog-cache.ts:54–66`).
- O ADR-0036 (aceito) troca esses 5 caches por um persistidor único com `buster` = hash do contrato (F1): contrato novo,
  cache velho descartado sem lembrar de nada à mão. Ainda não implementado (nenhuma fatia F executada).

### 6. Os documentos congelados — o que fica cópia, e por quê

- `snapshots.payload` (ADR-0019) e o orçamento enviado `kind=QUOTE` (ADR-0034): sem FK para a origem, proveniência
  `{kind, id, name}` dentro do documento, gatilho de imutabilidade (`0003_e4_snapshots.py:20–23`: `SET NULL` escreveria
  numa linha imutável; `RESTRICT` faria o histórico "refém" do catálogo; `CASCADE` apagaria a prova).
- A fila do histórico (ADR-0018): a única cópia de um orçamento que não chegou ao servidor.
- Esses três **continuam cópia**, e é o certo: um orçamento enviado ao cliente não pode mudar quando o filamento muda de
  preço. Em padrão, é um *Snapshot* (Fowler: "a view of an object with all the temporal aspects removed") — um
  **documento**, não um relacionamento.

### 7. O apagamento de conta (LGPD) [medido]

`erase` (`backend/app/scripts/erase_account.py:114–162`) apaga `scenarios, boms, products, printers, filaments`
(`OWNED_TABLES`, `:54`) com `DELETE … WHERE owner_uid = :u` **sem filtro de `deleted_at`** (`:154–158`) — as linhas
marcadas vão embora junto. O comentário de `:52–53` diz que a ordem entre produtos e filamentos "não importa" por causa
do `ON DELETE SET NULL`. `price_observations` não está em lista nenhuma e o `DELETE FROM accounts` (`:161`) esbarra na
FK dela (TB-19a, OBRIGATÓRIA, já decidida).

## Options considered (≥3, per Constitution)

Todas as opções preservam o comportamento D3/D6 e deixam os documentos congelados como estão. Elas diferem no
**mecanismo** e em quão fiel ele é à POO.

### Option A — Referência por identidade: *Class Table Inheritance* para o "item precificável", *Embedded Value* para o avulso, apagar = marcar ✅ recomendada (a decidida pelo dono)

- **O quê**: `priceable_items` é a super-tabela de `products` e `boms` (mesma chave primária); simulação e observação
  referenciam a super-tabela; produto referencia filamento e impressora; a linha do kit referencia o produto e não guarda
  mais nada; o avulso é um Objeto de Valor embutido no produto; apagar só marca `deleted_at`, e quem referencia continua
  apontando para a linha, que guarda os valores.
- **Por padrão**:
  - *Information Expert* (GRASP, Larman): o custo do rolo é informação do **filamento**; só ele o sabe.
  - *Foreign Key Mapping* (Fowler: "maps an object reference to a foreign key in the database"): a FK é o mapeamento da
    referência, não a regra.
  - DDD (Evans; Vernon, "reference other aggregates by identity"): filamento, impressora, produto e kit são
    **Entidades** — identidade e ciclo de vida — e são referenciados por identidade. A linha pertence ao Agregado Kit e
    morre com ele (*Dependent Mapping*, Fowler: "has one class perform the database mapping for a child class").
  - *Embedded Value* (Fowler: "maps an object into several fields of another object's table"): o avulso não tem
    identidade nem é compartilhado — é um Objeto de Valor, e mora no dono.
  - *Class Table Inheritance* (Fowler: "one table for each class"): "produto ou kit" é polimorfismo; a super-tabela é a
    classe abstrata. O `tipo + id` sem chave de hoje é o antipadrão *Polymorphic Associations* (Karwin), cuja solução
    "super-tabela comum" é exatamente esta.
  - "Apagar = marcar" é ciclo de vida de Entidade (Evans: a identidade tem continuidade); o estado "apagado" é atributo,
    não destruição — por isso a referência continua válida.
- **Prós**: um lugar por valor; campo novo de entrada de preço = 1 coluna + 1 mapeamento (hoje são 8–11 pontos); morrem
  as 20 colunas e 17 travas da linha do kit, os zeros do TB-18a e o salto (Inventário §3); integridade referencial e
  **de conta** no banco (FK composta com `owner_uid`); observação e simulação não apontam mais para item inexistente
  (TB-36d); uma forma só para "produto ou kit", que serve a qualquer referência futura (linha de orçamento, por exemplo).
- **Contras**: uma tabela e uma junção a mais; a completude do CTI (todo item tem a sua especialização) não é garantida
  só por FK; linhas marcadas nunca saem enquanto referenciadas; a leitura degradada passa a percorrer a cadeia (custo de
  consulta — o TB-38a vira obrigação de desenho, não detalhe); migração de dados em 3 passos.
- **Escala**: boa — tipo novo de item precificável = uma especialização, sem tocar quem referencia (aberto/fechado);
  junções por chave primária indexada.
- **Confiança: 80%.**

### Option B — "Arco exclusivo": duas FKs (`product_id`, `bom_id`) + `CHECK` "exatamente uma" em quem referencia

- **O quê**: igual à A no produto, no kit e no avulso; a referência polimórfica vira duas colunas com FK e
  `CHECK (num_nonnulls(product_id, bom_id) = 1)` em `scenarios` e `price_observations` (era a primeira decisão do
  TB-19).
- **Por padrão**: é a saída "exclusive arcs" do capítulo do Karwin — integridade real, mas sem o supertipo: a POO tem um
  "item precificável" que o banco não tem.
- **Prós**: sem tabela nova; FKs diretas; sem problema de completude; o mais simples de migrar.
- **Contras**: cada tipo novo de item exige uma coluna + uma trava nova em **toda** tabela que referencia (viola
  aberto/fechado); a regra "exatamente uma" se repete por tabela (a mesma classe de repetição que o ARQ-07 quer matar,
  agora em travas); menos fiel à POO.
- **Escala**: média — linear no produto (tipos × tabelas que referenciam).
- **Confiança: 55%.**

### Option C — Manter as cópias, com um único módulo de cópia e um tipo único de "entradas da peça"

- **O quê**: `PieceInputs`/`FilamentValues`/`PrinterValues` viram um tipo único (TB-35b); um módulo único copia e lê; a
  linha do kit e a simulação continuam guardando a cópia; a observação e a simulação continuam sem FK.
- **Por padrão**: trata a cópia como *cache* desnormalizado — legítimo quando há medição de desempenho que o justifique;
  aqui não há.
- **Prós**: a menor mudança; nenhuma migração de dados; a degradação continua "sem junção".
- **Contras**: **contraria a regra do dono** (o valor continua em vários lugares); o salto continua; o `tipo + id` sem
  chave continua; campo novo continua exigindo coluna nova em `products` **e** `bom_lines` (o TF-27a muda de forma, não
  some).
- **Escala**: ruim no tempo — a dívida cresce com cada entrada nova.
- **Confiança: 25%.**

### Option D — Inverter a referência: tabelas de interseção por tipo (`scenario_product_bases`, `scenario_kit_bases`, …)

- **O quê**: em vez de a simulação apontar para "produto ou kit", uma tabela de ligação por par (referenciador × tipo),
  cada uma com FK real (outra saída do mesmo capítulo do Karwin).
- **Prós**: FKs reais sem supertipo; nenhuma coluna polimórfica.
- **Contras**: "uma base por simulação" vira regra entre tabelas, que nenhuma trava expressa sem gatilho; N×M tabelas
  com o crescimento de tipos e referenciadores; a leitura vira união.
- **Escala**: ruim.
- **Confiança: 20%.**

**Sub-escolha dentro da A — onde mora o Objeto de Valor embutido**: (A1) **colunas prefixadas** na tabela do dono (as 7
de `products` que já existem) — ✅ recomendada, 85%: tipos `numeric` com as mesmas travas e a guarda do `NaN` (TB-16a),
nenhum dado se move para o avulso de hoje, e o SQLAlchemy mapeia o grupo num objeto só (*composite*, "normally a Python
dataclass" **[verificado]**); (A2) uma coluna `JSONB` — perde as travas do banco, e o JSONB é a troca que a casa aceitou
só para documentos (ADR-0019) e para a intenção da simulação (ADR-0021 N1), 15%. A base avulsa da **simulação** já é
JSONB dentro do documento de intenção e fica como está.

## Decision

**Option A**, com a sub-escolha **A1**, nas regras abaixo.

### 1. O mapa de entidades

| Entidade (domínio) | Tabela | Relação | Mapeamento | Padrão |
|---|---|---|---|---|
| Conta | `accounts` | 1—N com tudo abaixo | `owner_uid` | — |
| Filamento | `filaments` | Conta 1—N | FK `owner_uid` | Entidade |
| Impressora | `printers` | Conta 1—N | FK `owner_uid` | Entidade |
| Item precificável (abstrato) | `priceable_items` | Conta 1—N | FK `owner_uid` + `kind` | *Class Table Inheritance* (classe abstrata) |
| Produto | `products` | é um Item precificável; N—1 Filamento; N—1 Impressora | PK = FK para `priceable_items`; `filament_id`/`printer_id` **ou** o Objeto de Valor embutido | Entidade; *Foreign Key Mapping*; *Embedded Value* (avulso) |
| Kit | `boms` | é um Item precificável; 1—N Linha | PK = FK para `priceable_items` | Entidade, raiz de Agregado |
| Linha do kit | `bom_lines` | Kit 1—N; N—1 Produto | `bom_id` `CASCADE`; `product_id` obrigatório | *Dependent Mapping* (composição) |
| Simulação | `scenarios` | Conta 1—N; N—0..1 Item precificável | `priceable_item_id` (nulo = base avulsa, no documento) | *Foreign Key Mapping*; avulso = Objeto de Valor no documento |
| Observação de preço | `price_observations` | Conta 1—N; N—1 Item precificável | `priceable_item_id` | *Foreign Key Mapping* |
| Histórico / orçamento | `snapshots` | Conta 1—N; **sem** FK de item | proveniência dentro do documento | *Snapshot* — a exceção |
| Catálogo de tarifas | (documento servido, ADR-0010) | referenciado pela chave canal/categoria dentro de `channels` | chave natural, sem FK | fora deste ADR (ARQ-09) |

```mermaid
erDiagram
    accounts ||--o{ filaments : "owner_uid"
    accounts ||--o{ printers : "owner_uid"
    accounts ||--o{ priceable_items : "owner_uid"
    accounts ||--o{ scenarios : "owner_uid"
    accounts ||--o{ snapshots : "owner_uid (documento)"
    priceable_items ||--o| products : "CTI: mesma PK (kind = PRODUCT)"
    priceable_items ||--o| boms : "CTI: mesma PK (kind = KIT)"
    filaments |o--o{ products : "filament_id (nulo = valores embutidos)"
    printers |o--o{ products : "printer_id (nulo = valores embutidos)"
    boms ||--o{ bom_lines : "composicao (CASCADE)"
    products ||--o{ bom_lines : "product_id (obrigatorio)"
    priceable_items |o--o{ scenarios : "priceable_item_id (nulo = base avulsa)"
    priceable_items ||--o{ price_observations : "priceable_item_id"

    priceable_items {
        uuid id PK
        text owner_uid FK
        text kind "PRODUCT ou KIT"
    }
    products {
        uuid id PK "= priceable_items.id"
        uuid filament_id FK "ou filament_* embutido"
        uuid printer_id FK "ou printer_* embutido"
        timestamptz deleted_at "apagar = marcar"
    }
    bom_lines {
        uuid bom_id FK
        int position
        int quantity
        uuid product_id FK
    }
    scenarios {
        uuid priceable_item_id FK "nulo = avulso"
        jsonb config "so a intencao"
    }
```

### 2. O esquema proposto (nomes em inglês, seguindo os existentes)

**`priceable_items`** (nova) — a classe abstrata. **Fina de propósito** (P2): identidade, dono e tipo.
- `id uuid PK` · `owner_uid text NOT NULL` FK → `accounts` · `kind text NOT NULL CHECK (kind IN ('PRODUCT','KIT'))` ·
  `created_at timestamptz NOT NULL DEFAULT now()`.
- `UNIQUE (id, owner_uid)` — alvo das referências com dono (simulação, observação).
- `UNIQUE (id, owner_uid, kind)` — alvo das especializações. (O Postgres exige que a FK aponte para PK ou unicidade sobre
  exatamente aquelas colunas **[verificado]**.)
- Índice em `owner_uid`.
- **Por que fina**: `name`, `name_norm` e `deleted_at` ficam nas especializações porque (a) a unicidade de nome é **por
  conta e tipo** (ADR-0033 §4, Q5) — um produto "Gancho" e um kit "Gancho" convivem hoje; (b) o índice único parcial
  `(owner_uid, name_norm) WHERE deleted_at IS NULL` precisa das duas colunas **na mesma tabela** — o predicado de um
  índice parcial só pode usar colunas da tabela indexada **[verificado]**. A classe abstrata declara o que é comum **ao
  papel** "precificável" (identidade, dono, tipo); nome e ciclo de vida são declarados por especialização.

**`products`** (muda):
- `item_kind text NOT NULL DEFAULT 'PRODUCT' CHECK (item_kind = 'PRODUCT')` + FK `(id, owner_uid, item_kind)` →
  `priceable_items (id, owner_uid, kind)` `ON DELETE CASCADE`. O discriminador constante é o idioma do Postgres para
  especialização disjunta; não é cópia — é parte da chave, e o banco garante a igualdade.
- FK `(filament_id, owner_uid)` → `filaments (id, owner_uid)` `ON DELETE RESTRICT` (troca o `SET NULL` de
  `0001:330–335`); idem `(printer_id, owner_uid)` → `printers`.
- As 7 colunas `filament_*`/`printer_*` **ficam**, como o Objeto de Valor embutido. Duas travas substituem
  `filament_link_or_snapshot` e `printer_link_or_snapshot` (`product.py:89–103`):
  - `filament_source_exclusive`: `(filament_id IS NOT NULL AND filament_material IS NULL AND filament_cost_per_roll IS
    NULL AND filament_roll_weight_kg IS NULL) OR (filament_id IS NULL AND filament_cost_per_roll IS NOT NULL AND
    filament_roll_weight_kg IS NOT NULL)` — referência **ou** valores, nunca os dois (hoje é "ou" inclusivo);
  - `printer_source_exclusive`: o mesmo com as 4 da impressora.
- Mantidos: `name`, `name_norm`, `uq_products_owner_name_norm` parcial (`product.py:143–149`), `deleted_at`, entradas
  da peça, `channels`, `other_costs`, `seller_fixed_price`.

**`boms`** (muda): `item_kind` constante `'KIT'` + a mesma FK composta para `priceable_items`; `DROP INDEX
ix_boms_owner_uid` (TB-18b).

**`bom_lines`** (encolhe): ficam `id`, `bom_id` (FK `CASCADE`), `position`, `quantity`, `product_id`, `created_at`,
`updated_at`.
- `product_id NOT NULL`, FK → `products(id)` `ON DELETE RESTRICT`.
- Saem as 20 colunas e as 17 travas das cópias; ficam `quantity_non_negative` e `position_non_negative`.
- `UNIQUE (bom_id, position)` (TB-18c) no lugar de `ix_bom_lines_bom_id_position`; `DROP INDEX ix_bom_lines_bom_id`
  (TB-18b).
- Sem `owner_uid` (a posse vem do kit — o elogio do TB-18 fica). A garantia "a linha só aponta para produto da mesma
  conta" segue na aplicação ("Para o `seguranca` revisar", item 3).

**`filaments`, `printers`** (crescem): `UNIQUE (id, owner_uid)`.

**`scenarios`** (muda):
- `priceable_item_id uuid NULL` + FK `(priceable_item_id, owner_uid)` → `priceable_items (id, owner_uid)`
  `ON DELETE RESTRICT` + índice em `priceable_item_id` (o Postgres não indexa o lado que referencia **[verificado]**).
  Com a FK padrão, uma coluna nula dispensa a checagem **[verificado]** — é o que deixa a base avulsa existir.
- `config.costBasis` passa a existir **só** para a base avulsa (o Objeto de Valor dentro do documento de intenção).
  Trava `basis_reference_xor_embedded`: `(priceable_item_id IS NULL) = (config ? 'costBasis')`. Para base PRODUCT/KIT,
  `kind`, `ref` e `lastKnown` saem do JSON (o tipo vem de `priceable_items.kind`; o nome, do item).
- Junto, a trava do TB-20a (`config ? 'schemaVersion' AND …`), já decidida.

**`price_observations`** (muda): `priceable_item_id uuid NOT NULL` + FK `(priceable_item_id, owner_uid)` →
`priceable_items (id, owner_uid)` `ON DELETE CASCADE` (a observação é contexto e "segue a vida do item", TB-36d); `UNIQUE
(owner_uid, priceable_item_id)` substitui `uq_price_observations_subject`; saem `subject_kind`, `subject_id` e
`subject_kind_enum`.

**Por que `RESTRICT` nas referências**: com "apagar = marcar", nenhuma FK dispara no uso normal; o único apagamento
físico é o da conta. `RESTRICT` faz um apagamento físico errado falhar **alto** e na hora (não é adiável, ao contrário de
`NO ACTION` **[verificado]**); `SET NULL` violaria as travas exclusivas de qualquer forma. `CASCADE` só onde há
composição (linha ← kit; especialização ← super-tabela) e na observação (contexto).

### 3. Apagar = marcar: as regras de leitura e escrita

- **L1 — A referência sempre resolve.** Viva ou marcada, a linha existe e tem os valores. O estado degradado é
  **derivado**: alguma linha da cadeia (item → produto → filamento/impressora) tem `deleted_at`. Nenhuma leitura
  substitui ausência por zero; se a cadeia não resolver (com FK, só por defeito), é erro alto (regra do TB-18a).
- **L2 — Escopo de conta** em toda consulta (como hoje) **e** no banco (FK composta com `owner_uid`).
- **E1 — Adquirir referência**: só para item **vivo** e da conta; inexistente, marcado ou de outra conta = o mesmo 422
  de hoje (sem oráculo de existência).
- **E2 — Manter referência** (a partir da RF4): um registro pode **manter** a referência que já tem a um item marcado —
  salvar sem mexer não desliga. Ninguém **adquire** referência nova a item marcado. (P4)
- **E3 — Editar um valor degradado = desligar.** O produto grava o Objeto de Valor embutido com os valores editados e
  zera a referência; o item marcado não é editável (como hoje: `_owned_filament` filtra `deleted_at`,
  `filaments.py:143`). (P3)
- **E4 — A linha do kit** guarda só `product_id` + quantidade + posição. A linha avulsa continua materializando um
  produto (ADR-0017 §1–§3, com a emenda do TB-37b).
- **E5 — O apagamento de filamento/impressora não escreve em produto nenhum.** `delete_filament`/`delete_printer` só
  marcam `deleted_at`; morre a cópia ansiosa de `filaments.py:227–236` e `printers.py:211–221`.
- **K3 (atenção)** continua derivado e unificado: "sem referência (avulso) **ou** referência a item marcado". O remédio
  continua o mesmo (ligar um filamento e uma impressora vivos).

### 4. A exceção por desenho e as projeções

- **Documentos** (cópia imutável, sem FK de item): `snapshots.payload` (ADR-0019), orçamento `QUOTE` (ADR-0034), a fila
  do histórico (ADR-0018). Nada muda neles.
- **Projeções de leitura**: o React Query, os caches IndexedDB e o persistidor do ADR-0036 guardam respostas
  **resolvidas** do servidor. São projeções descartáveis (o servidor é a autoridade, Constituição IV), não registros —
  não violam a regra. A regra vale para o **armazenamento de registro** (o banco).
- A **regra de revisão** (item 5 do ARQ-07) ganha este texto: "coluna nova que repete uma coluna de outra entidade só
  entra se (a) for parte de uma FK, (b) for membro de um Objeto de Valor embutido declarado com a sua trava exclusiva, ou
  (c) morar num documento congelado (ADR-0019/0034). Caso contrário, não entra."

### 5. O fio — em duas fases

**Fase 1 (RF2): o fio não muda.** O servidor **projeta** a referência no formato de hoje: referência a item marcado sai
como `filamentId: null`/`printerId: null` (produto), `productId: null` + `pieceName: null` (linha do kit) e
`costBasis: {kind, ref:{id,name}, degraded: true, lastKnown}` (simulação), com os valores lidos da linha marcada.
- **Prova pela forma**: `openapi.json` regenerado **idêntico byte a byte** (o guarda de drift) e os testes de
  degradação passando **sem edição**, exceto os listados na RF2 (§10).
- **Por quê**: separa "o banco mudou" de "o contrato mudou". A fase 1 é o comportamento de hoje em todo caminho — o
  cliente que reenvia um produto degradado manda "sem referência + valores", e o servidor grava o Objeto de Valor
  (exatamente o estado que o apagamento ansioso produz hoje). As diferenças são o salto (P5) e a P4(b).

**Fase 2 (RF4): o fio diz a verdade sobre a referência** (aditivo; P6):
- `ProductOut`: `filamentId`/`printerId` passam a vir preenchidos também quando o item está marcado; campos novos
  `filamentLink`/`printerLink: "LIVE" | "DELETED" | "EMBEDDED"`.
- `BomLineOut`: `productId` sempre preenchido; `pieceName` = o nome do produto, mesmo marcado (TB-38c); `degraded`
  mantém o significado.
- `ScenarioOut.config.costBasis`: mesmo formato; `ref.name` passa a vir do item.
- `PriceObservation`: o fio pode continuar `subjectKind` + `subjectId` (o id do item é o id do produto/kit — mesma
  chave primária); o servidor confere que o tipo bate.
- **Consumidores a mudar no front [medido]**: `product-summary.ts:23–38`, `bom-page.tsx:72–89` (incluindo a
  `kitSignature`), `bom-lines-column.tsx:66`; `resolved-basis.ts` não muda de significado.
- **Cache antigo**: se a RF4 entrar **depois** da F1 (persistidor com `buster` = hash do contrato), o cache antigo é
  descartado sozinho. Se entrar **antes**, o leitor tem de tolerar a ausência dos campos novos e cair na derivação de
  hoje (`filamentId === null`), no molde de `readSellerFixedPrice`, com teste próprio — a guarda dos caches só exige `id`
  (DEC-128), então um item antigo **chega** à tela. Recomendado: depois da F1.

### 6. `pricing-core`

Fórmula intacta; `PriceInput` intacto; **sem bump** de `PRICING_MODEL_VERSION` (4.2.0) nem do pacote. O catálogo de
tarifas e o `catalogVersion` não são tocados. O mapeamento fio → formulário → `PriceInput` continua no módulo único
decidido no TF-27a/TF-29a; na fase 2 ele recebe o estado da referência (só exibição, não cálculo).

### 7. O Objeto de Valor no código

- Python: `FilamentValues` e `PrinterValues` viram **um** tipo cada (TB-35b), com as regras dentro, usados pela
  Entidade (`Filament` os **tem**) e pelo produto avulso (os **embute** via `composite()`); somem as cópias de validador
  de `api/products.py:158–204` e o "maior que zero" do TB-11b.
- O fio continua com `filamentValues`/`printerValues` resolvidos (é leitura, não armazenamento).
- `degraded_or` (`catalog_resolver.py:261–268`) morre com o último leitor de cópia: o cuidado com a escala do zero
  (`Decimal("0.000")`) passa a ser natural, porque o valor vem da coluna de origem.

### 8. Plano de migração de dados (expandir → migrar → contrair)

As revisões entram a partir da próxima livre (hoje a cabeça é `0009`, `0009_snapshot_quote.py:33`) — **[suposição]**
o número final depende de quantas migrações da etapa 1 (TB-14a, TB-16a, TB-20a…) entrarem antes. Toda migração mergeada
é imutável (`scripts/check-migrations.sh`, citado em `0008_…:26–29`); por isso as funções de resolução usadas no
`upgrade`/`downgrade` são **cópias congeladas** dentro do arquivo, como o `_norm` da 0008.

**M1 — expandir (aditiva, sem mudar leitura)**:
1. Cria `priceable_items`; cria as unicidades `(id, owner_uid)` em `filaments`/`printers`.
2. **Pré-checagem**: nenhum `id` em `products` ∩ `boms` (uuid7 gerados separadamente; colisão é improvável, mas a
   migração **para** e lista, nunca escolhe).
3. `INSERT INTO priceable_items` a partir de `products` (`PRODUCT`) e `boms` (`KIT`), com `owner_uid` e `created_at` de
   origem — linhas marcadas incluídas.
4. Adiciona `item_kind` em `products`/`boms` e as FKs compostas para `priceable_items`.
5. Adiciona `scenarios.priceable_item_id` e `price_observations.priceable_item_id`, nuláveis.
- `downgrade`: remove tudo o que criou; os dados originais estão intactos.

**M2 — migrar dados (mesma revisão ou a seguinte)**:
- **Simulação PRODUCT/KIT**: `ref.id` → `priceable_item_id` quando o item existe **na mesma conta** (vivo ou marcado).
  Se não existe (nunca existiu, outra conta, id malformado), a migração **para** e lista as linhas — "falha alto", nada
  inventado (P8). Hoje nenhum caminho do app grava esse caso (o seletor lista itens vivos), só testes **[suposição:
  contagem esperada 0 em dev; medir]**.
- **Observação**: `(subject_kind, subject_id)` → `priceable_item_id` quando existe na mesma conta e o tipo bate.
  Órfãs (o TB-36d mostrou que o servidor aceitava qualquer id) são **apagadas**, com a contagem registrada no log da
  migração — são contexto, nunca fonte (ADR-0033 §2) (P8).
- **Linha do kit**: nada a preencher — toda linha nasce com `product_id` (ADR-0017). **Pré-checagem**: zero linhas com
  `product_id` nulo; se houver, para e lista **[suposição: 0 — só um expurgo físico zeraria, e o único é o `erase`, que
  apaga o kit junto]**.
- **Produto ligado**: nada muda ainda (as cópias mortas saem na contração).
- **Produto desligado** (avulso de nascença ou degradado pelo apagamento ansioso): **fica avulso** — já é o Objeto de
  Valor embutido. **Não** é religado ao filamento marcado por semelhança de valores: seria inferência, e mais de um
  filamento marcado pode ter os mesmos valores (P9).

**Prova antes de contrair (gate da RF1)**:
1. **Contagens** antes/depois por tabela: `products`, `boms`, `bom_lines`, `scenarios`, `price_observations`;
   `count(priceable_items) = count(products) + count(boms)`; observações apagadas = órfãs contadas na pré-checagem.
2. **Varredura de igualdade de ENTRADAS**: para cada produto, cada linha de kit e cada base de simulação, o
   `PriceInputWire` resolvido pelo caminho antigo (cópia congelada do resolvedor de hoje) e pelo novo (referência) —
   comparados **como texto** (escala incluída). Iguais em tudo, **exceto** a classe do salto (Inventário §3), que sai
   listada com o valor antigo e o novo. Entrada igual ⇒ preço igual (motor puro, ADR-0008). Para as linhas listadas, um
   script TS roda `computeBom`/`computeQuote` nos dois conjuntos e mostra a diferença em R$ ao dono — o molde da
   varredura de igualdade do `computeQuote` 4.2.0 do 019.
3. **Sobre qual banco**: o banco de teste semeado com **dado adversarial** (a lição do E4/E5): produto ligado vivo;
   ligado com filamento marcado; avulso de nascença; filamento sem `material`; zeros com escala (`"0.000"`); kit com
   produto editado depois do salvamento do kit e depois marcado (o salto); simulação PRODUCT e KIT viva e marcada; kit
   com uma linha marcada (o caso do `test_E5_04…`).

**M3 — trocar o mecanismo (código, não migração; RF2)**: os resolvedores leem pela referência (com carregamento junto,
TB-38a); `apply_product` grava o Objeto de Valor só sem referência; `delete_filament`/`delete_printer` só marcam;
`_snapshot_line`, `_price_input_dict_from_bom_line`, `_resnapshot_cost_basis` e o ramo degradado de `_to_out` são
apagados; a escrita da simulação mapeia `ref.id` → coluna.

**M4 — contrair (RF3)**:
- `products`: `NULL` nas 7 colunas onde há referência; troca as 2 travas pelas exclusivas; FKs compostas `RESTRICT`.
- `bom_lines`: `DROP` das 20 colunas e 17 travas; `product_id SET NOT NULL`; FK `RESTRICT`; índices do TB-18b/18c
  (pré-checagem de `(bom_id, position)` repetido).
- `scenarios`: `config - 'costBasis'` onde há referência; trava `basis_reference_xor_embedded`.
- `price_observations`: `priceable_item_id SET NOT NULL`; `DROP` de `subject_kind`/`subject_id`; unicidade nova.
- `downgrade` da M4 **reconstrói os valores**, não só o esquema (melhor que a 0007/0008): as linhas marcadas continuam
  no banco, então as cópias se regeneram das referências (a linha do kit, o `lastKnown` e o `ref.name` da simulação, as
  colunas do produto ligado). Única perda: a classe do salto volta com o valor do momento do apagamento, não o da última
  gravação. **[Suposição]**: o custo de escrever essa reconstrução em SQL (uma consulta por tabela) — medir na RF3.

### 9. As guardas que impedem a volta (cada uma com prova por mutação)

| # | Guarda | Onde mora | O que derruba o `gate:all` | Prova por mutação |
|---|---|---|---|---|
| R1 | **Modelo × banco** (TB-14d) | `alembic check` no banco de teste + o teste das travas (o `alembic check` não compara expressão de `CHECK`: a detecção de `CHECK` é opcional e só por nome **[verificado]**) | coluna/índice/FK do modelo ausente na migração ou vice-versa; trava com expressão diferente | apagar a trava `filament_source_exclusive` só da migração → vermelho |
| R2 | **Sem cópia** (novo) | `backend/tests/test_architecture.py` (proposto), percorrendo `Base.metadata` | coluna cujo nome é igual ao de outra tabela, ou `<entidade>_<coluna>` de outra tabela, que **não** seja membro de FK, nem membro de um `composite()` declarado (o Objeto de Valor), nem de tabela-documento (`snapshots`); as colunas comuns da base do TB-16b (`id`, `owner_uid`, `name`, `name_norm`, datas) ficam de fora | (a) recolocar `bom_lines.filament_cost_per_roll` → vermelho; (b) acrescentar `scenarios.cost_per_roll` → vermelho; (c) declarar um `composite()` sem a trava exclusiva correspondente → vermelho |
| R3 | **Objeto de Valor exclusivo** | mesmo teste: todo `composite()` de um modelo exige, no banco real, a trava `<prefixo>_source_exclusive` | composite sem trava, ou trava "ou" inclusiva | trocar a trava exclusiva pela antiga `link_or_snapshot` → vermelho |
| R4 | **Base da simulação** | trava `basis_reference_xor_embedded` no banco + teste que grava os dois estados proibidos | `config.costBasis` com referência, ou sem nenhum dos dois | o teste tenta gravar base PRODUCT com `costBasis` no JSON → o banco recusa |
| R5 | **Contagem de consultas** (TB-38a) | teste de toda rota de listagem: página de 1 e de 25 com o mesmo número de comandos | a leitura degradada voltando a resolver item a item | trocar o carregamento junto por laço → vermelho |
| R6 | **Tabelas com dono classificadas** (TB-19a) | teste sobre `Base.metadata`: toda tabela com `owner_uid`/`account_uid` em `OWNED_TABLES` ou `RETAINED_TABLES`, e a ordem de apagamento **gerada** das FKs | `priceable_items` (ou a próxima) fora das listas; ordem que viola um `RESTRICT` | remover `priceable_items` da lista → vermelho |

**[Suposição]**: falsos positivos do R2 fora do domínio de catálogo (por exemplo, colunas de mesmo nome nas tabelas de
cobrança). Medir na RF3; o que sobrar entra como lista de exceção **com motivo escrito**, no molde de catraca do ADR-0036
§6 (a lista só diminui).

### 10. Fatias — encaixe nas trilhas aceitas

> **Emenda (2026-12-09, decisão A3 do dono em `homologacao/tecnica/familias-e-backlog.md`).** TB-16a/17a (as travas com
> `NaN`) saem da RF3 e vão antes, na feature FT-25, sobre as colunas que existem hoje. Na RF3 fica só a conferência de que
> as colunas que sobram mantêm as travas.

Todas as fatias de banco são **opus** (regra do domínio de preço). Cada uma: um PR, `gate:all` + e2e, CORREÇÃO
DECLARADA.

| Fatia | Conteúdo | Trilha (ADR-0036/0037) | Depende de |
|---|---|---|---|
| **RF0 — pré-requisitos** | TB-14d (`alembic check` + teste das travas) e TB-19a (classificação das tabelas com dono gerada do modelo, `price_observations` no apagamento). Nenhum código do ARQ-07 | **T**/backend, cedo; pode ir junto da **F0** | — |
| **RF1 — expandir + migrar** | M1 + M2; leitura inalterada; a prova (contagens + varredura de igualdade) | **B2** (o ADR-0036 P9 já põe o CRUD genérico "junto do ARQ-07") | **B1** (o `catalog_resolver` já em `app/domain/catalog`; o ADR-0036 §8 diz que a B1 só move e o ARQ-07 reescreve) e RF0 |
| **RF2 — trocar o mecanismo, fio idêntico** | M3; base comum TB-16b + CRUD genérico TB-33a + Objeto de Valor único TB-35b no mesmo movimento (os mesmos modelos); `openapi.json` byte a byte; testes de degradação sem edição, exceto os que fixam mecanismo ou o caso da P4(b): `test_a_hard_purge_nulls_the_fk_and_the_line_still_degrades_and_the_check_holds` (vira "expurgo físico recusado"), `test_VR606_a_cross_tenant_referenced_product_degrades_honestly`, `test_VR606_a_never_existed_referenced_product_degrades_honestly` e `test_KIT_D6_a_never_existed_referenced_kit_degrades_honestly` (viram 422); a observação com id inexistente vira 422 (TB-36d) — **[suposição]**: quantos testes de `test_price_observations.py` usam id inventado; medir | **B2** | RF1 + P4(b) respondida |
| **RF3 — contrair + guardas** | M4; R2/R3/R4 com prova por mutação; TB-18b/18c; TB-16a/17a (as travas com `NaN`) **só nas colunas que sobram** (as de `bom_lines` deixam de existir); Clarifications datadas nas specs 007, 008, 010; as notas "Superseded" do §11 | **B2** | RF2 + a janela de prova do dono |
| **RF4 — o fio explícito** | fase 2 do §5 (estado da referência, nome do degradado, "manter, nunca adquirir"); o texto da tela com o `designer-ux` (copy verbatim) | **F**: depois da **F1** (persistidor com `buster`) e com os domínios no molde (**F2** kits, **F4** catálogo, **F5** simulação) — pode ser um PR por domínio | RF3 + F1 (+ F2/F4/F5 para cada domínio) |

- **Trilha E (ADR-0037)**: nenhuma dependência. A RF4 toca arquivos que a **E5**, **E6** e **E7** também tocam (painel do
  catálogo, barra da simulação, página do kit): não podem estar abertas ao mesmo tempo no mesmo arquivo; quem chegar
  depois rebaseia.
- **TB-35a (OBRIGATÓRIA, categoria no canal)**: independente. Antes da RF3, a categoria também é copiada para
  `bom_lines.channels` pelo `_snapshot_line` (o dump do `ChannelSlot` leva o campo novo); depois da RF3, só `products`.
- **Homologação**: a RF2 é a que o dono precisa repassar no produto (degradação de produto, kit e simulação); a RF4
  muda texto de tela.

### 11. Texto proposto das notas (o arquiteto não edita esses ADRs; quem implementa a RF3 aplica)

- **ADR-0017 §4**, ao fim do item: "**Superseded by ADR-0039 (parte)**: o estado de atenção continua derivado e
  unificado, mas a derivação passa a ser 'sem referência (Objeto de Valor embutido) **ou** referência a item marcado
  como apagado'; `filament_id`/`printer_id` não são mais zerados pelo apagamento."
- **ADR-0017 Adendo §6**, no topo do adendo: "**Superseded by ADR-0039**: a degradação continua sendo de leitura, mas
  **sem cópia** — a linha guarda só `product_id` + quantidade + posição e lê os valores da linha do produto, viva ou
  marcada. `_snapshot_line` deixa de existir; a FK passa a `RESTRICT` e `NOT NULL`. A direção que este adendo recomendava
  ('migrate E2 toward R') foi a seguida."
- **ADR-0021 §Decision 2 (N2)**: "**Superseded by ADR-0039**: a base PRODUCT/KIT é a coluna `priceable_item_id` com FK
  composta para a super-tabela `priceable_items` (*Class Table Inheritance*); `config.costBasis` só existe para a base
  avulsa." **§Decision 4**: "**Superseded by ADR-0039 (mecanismo)**: D3/D6 resolvem pela referência; não há mais
  recaptura no salvamento." **Decisão do dono de 2026-07-19 'save-to-deleted-id = accept-and-degrade'**: "**Revista pelo
  ADR-0039 (P4)**: id marcado da própria conta continua aceito; inexistente ou de outra conta = 422."
- **ADR-0033 §2**: "**Superseded by ADR-0039 (parte)**: `subject_kind`/`subject_id` sem FK viram `priceable_item_id`
  com FK para `priceable_items`, `ON DELETE CASCADE`."
- **Specs** (Clarifications datadas, na RF3): `specs/007-e2-catalog-entitlement/data-model.md` §D6 (`:153–155`, "writes
  last-known values … sets `filament_id`/`printer_id` = NULL"); `specs/008-e3-multi-piece-bom/data-model.md` (`:36`,
  "ON DELETE SET NULL … NULL = degraded"; `:88`; `:94–106`); `specs/010-e5-saved-scenarios/data-model.md` N2 (`:90`).

## Consequences

- **Positivas**:
  - cada valor de entrada de preço mora num lugar só; um campo novo é uma coluna e um mapeamento (a classe do TF-27a
    perde os caminhos onde se esconde);
  - morrem 20 colunas e 17 travas da linha do kit, os 32 `degraded_or` (16 + 16), os zeros silenciosos do TB-18a, as
    duas listas de cópia do apagamento e a recaptura da simulação;
  - morre o salto: o degradado mostra o que a tela mostrava antes do apagamento;
  - o banco passa a garantir que a referência é da **mesma conta** (FK composta) e que observação e simulação apontam
    para item existente (TB-36d);
  - "produto ou kit" tem um tipo só, pronto para o próximo referenciador.
- **Negativas e trocas aceitas**:
  - uma tabela e uma junção a mais; a leitura degradada de uma simulação de kit percorre kit → linhas → produtos →
    filamentos/impressoras, onde antes lia um JSON guardado. O carregamento junto e a guarda R5 deixam de ser opcionais;
  - a **completude** do CTI (todo `priceable_items` tem a sua especialização) não é garantida só por FK: fica no caminho
    único de criação (o CRUD genérico do TB-33a) + um teste de integridade (contagem por tipo); um gatilho de restrição
    adiada é possível, mas fica fora (seria mais PL/pgSQL num projeto que só o usa para imutabilidade);
  - linhas marcadas **não podem** ser apagadas fisicamente enquanto referenciadas (`RESTRICT`) — o volume só cresce até
    existir uma política de coleta (P10);
  - editar um valor degradado desliga a referência (E3) — o produto perde o vínculo com o item marcado, por desenho;
  - a migração tem três passos, e o `downgrade` da contração é código não trivial (cópia congelada do resolvedor).
- **Emendas que este ADR dispara (quando aceito)**: as do §11; o ADR-0036 §5 (o `catalog_resolver` em `domain/catalog`
  muda de semântica, não de lugar); `erase_account.py` (ordem gerada; o comentário de `:52–53` fica falso com
  `RESTRICT`).
- **Seção "Onde isso vive no código"**: entra na RF2/RF3, quando os símbolos existirem (o `repo-audit` derruba ponteiro
  para símbolo inexistente).
- **Fora deste ADR**: o índice `docs/adr/README.md` precisa da linha do 0039 — não alterado, por instrução desta tarefa.

### Fronteiras com o que não é decidido aqui

- **ARQ-08 (assinaturas)**: nenhuma tabela de cobrança referencia catálogo. A leitura degradada continua sob
  `require_catalog_read` (ativo ou vencido) e a escrita sob `require_entitlement`; este ADR não muda nenhuma das duas.
- **ARQ-09 (tarifas)**: o catálogo de tarifas é global e versionado, servido como documento (ADR-0010), não tabela. O
  produto e a simulação o referenciam pela **chave** (marketplace, modalidade, categoria) dentro de `channels`; taxa em
  branco resolve viva, taxa digitada é **intenção** do vendedor (ADR-0021 §3), não cópia. Se o ARQ-09 fizer do catálogo
  uma tabela, a chave vira candidata a FK **lá**.
- **ARQ-05 (logs)**: a resolução da referência é um passo da requisição; o nome do evento é do ADR-0038.
- **ADR-0036**: este ADR decide a **forma do dado**; o 0036 decide **onde o código mora**. A B1 move; a RF1–RF3
  reescrevem.

## Perguntas para o dono

- **P1 — Opção.** A (CTI + Objeto de Valor embutido + apagar = marcar), B (arco exclusivo), C (cópia com módulo único)
  ou D (tabelas de interseção)?
  - **Recomendo A (80%)** — é a sua segunda decisão, e a única que cumpre a regra sem repetir "exatamente uma" em cada
    tabela que referencia.
- **P2 — Super-tabela fina.** `priceable_items` só com identidade, dono e tipo; nome, `name_norm` e `deleted_at` ficam em
  `products`/`boms`?
  - **Recomendo fina (75%)**. A unicidade de nome é por conta **e tipo** (ADR-0033 §4) e o índice parcial precisa do nome
    e do `deleted_at` na mesma tabela. A "cheia" exigiria `(owner_uid, kind, name_norm)` e mover três colunas.
- **P3 — Editar um valor degradado.** Quando o vendedor edita os valores de um filamento marcado dentro do produto, o
  produto passa a avulso (Objeto de Valor com os valores editados, referência zerada)?
  - **Recomendo sim (85%)**. O item marcado não é editável, e editá-lo mudaria todo produto que o referencia.
- **P4 — "Manter, nunca adquirir".** Um registro pode manter a referência que já tem a um item marcado, mas ninguém
  adquire referência nova a item marcado. Isso muda duas coisas: (a) a linha degradada do kit, ao salvar, **continua**
  apontando para o produto marcado em vez de materializar um produto novo (hoje materializa, `bom-page.tsx:72–74`); (b) a
  simulação salva com id **inexistente ou de outra conta** passa a ser 422 (hoje é "accept-and-degrade", sua decisão de
  2026-07-19 no ADR-0021; id **marcado** da própria conta continua aceito).
  - **Recomendo sim (75%)**: (b) já na RF2 — com a FK, um id inexistente não tem onde morar, e a RF2 não começa sem esta
    resposta; (a) na RF4, quando o fio passa a dizer a referência — materializar um produto novo a cada salvamento de kit
    degradado cria itens no Catálogo que o vendedor não pediu.
- **P5 — O salto.** Aceitar que a linha de kit e a simulação degradadas passem a mostrar o valor do produto **como
  estava ao ser apagado** (o que a tela mostrava logo antes), e não o da última gravação do kit/simulação? E, na
  migração, aceitar essas diferenças (listadas, com o R$) em vez de criar linhas sintéticas para preservar o número
  antigo?
  - **Recomendo sim nas duas (80%)**. O valor de hoje é um defeito do mecanismo (o preço muda no instante do apagamento,
    sem aviso); e não há dado real (nenhum deploy).
- **P6 — O fio em duas fases.** Fase 1 com o fio idêntico (prova byte a byte) e fase 2 explícita (`filamentLink`/
  `printerLink: LIVE | DELETED | EMBEDDED`, `productId` e `pieceName` sempre preenchidos) depois da F1?
  - **Recomendo sim (80%)**. Separa "o banco mudou" de "o contrato mudou" e deixa o persistidor descartar o cache antigo.
- **P7 — Nomes do Objeto de Valor embutido.** Manter `filament_*`/`printer_*` em `products` (declarado pelo
  `composite()` e pela trava exclusiva) ou renomear para um prefixo que diga "avulso" (`adhoc_filament_*`)?
  - **Recomendo manter (60%)**. Renomear é migração e mudança de leitura em todo lugar sem ganho de comportamento; a
    declaração no código e a guarda R3 dizem o que a coluna é. Confiança baixa porque é convenção de nome — decisão sua.
- **P8 — Dados que não resolvem, na migração.** Observação de preço órfã é apagada (com contagem); simulação com
  referência que não resolve **para** a migração e lista as linhas (ninguém escolhe por você)?
  - **Recomendo sim (80%)**.
- **P9 — Produtos hoje degradados** (link zerado pelo apagamento ansioso) ficam avulsos, sem religar ao filamento marcado
  por semelhança de valores?
  - **Recomendo sim (85%)**. Religar seria inferência; para o K3 eles já são o mesmo estado.
- **P10 — Linhas marcadas sem ninguém referenciando.** Fica para depois uma coleta (apagar de verdade o que está marcado e
  não é mais referenciado), com política de retenção sua e parecer do `seguranca`?
  - **Recomendo registrar como pendência, fora deste ADR (70%)**. Hoje as linhas marcadas já ficam para sempre (as 5
    tabelas já usam `deleted_at`); o ARQ-07 não piora isso, mas torna a coleta segura (`RESTRICT` impede apagar o que
    ainda é usado).

## Para o `seguranca` revisar

1. **Apagamento de conta × "apagar = marcar"**: o `erase` apaga linhas marcadas junto (sem filtro de `deleted_at`,
   `erase_account.py:154–158`) — continua valendo. Com `RESTRICT`, a ordem passa a importar: o comentário de `:52–53`
   ("a ordem entre eles não importa") fica falso. Proposta: a ordem **gerada** das FKs (TB-52e), com `priceable_items` e
   `price_observations` em `OWNED_TABLES` e o teste R6.
2. **Retenção**: linhas marcadas (nomes digitados pelo vendedor, como "Filamento do cliente João") ficam enquanto a conta
   existir — já é assim hoje nas 5 tabelas. O ARQ-07 as torna **carga** (são lidas na degradação) e, na RF4, o nome de
   um produto marcado volta a aparecer na linha do kit (TB-38c). Quem apagou um item "para tirar o nome" o verá de novo.
   Avaliar contra o princípio da necessidade (LGPD art. 6º, III) e a P10.
3. **Isolamento entre contas**: a FK composta com `owner_uid` leva ao banco a garantia de que produto, simulação e
   observação só apontam para itens da mesma conta. A linha do kit **não** tem `owner_uid` (TB-18): a garantia
   "linha → produto da mesma conta" segue só na aplicação. Pôr `owner_uid` na linha com FK composta fecharia o furo, ao
   custo de uma coluna que repete a do kit (amarrada por FK, não cópia livre). Decidir.
4. **Oráculo de existência**: E1 mantém o 422 único (inexistente, marcado, outra conta). Com E2, um `PUT` que mantém a
   referência a item marcado dá 200 e um que tenta adquirir dá 422 — a diferença depende só do próprio registro do
   titular. Na RF4 o fio expõe ids de itens marcados **ao próprio dono**. Conferir.
5. **Migração com dado real**: hoje não há (nenhum deploy). Se o deploy vier antes da RF1, a migração roda sobre dado
   pessoal: backup antes, `downgrade` testado no banco semeado, e a lista de órfãs apagadas (P8) sem dado pessoal no
   log (só contagens e ids).
6. **Documentos congelados**: inalterados — a proveniência pendurada (`{kind, id, name}`) e a anonimização do TB-52a
   seguem como decididas.

## Defasagens encontradas

Frases que este ADR torna falsas (nenhuma foi editada aqui):

- **`docs/homologacao/tecnica/README.md`, ARQ-07**:
  - item 3 do "Desenho" (o "filamento/impressora **privado**") — já riscado e marcado como substituído; ok;
  - o parágrafo "**Muda decisões aceitas**": "com migração de dados (cópias atuais viram filamentos/impressoras privados
    ou referências)" — pela segunda decisão, viram **Objeto de Valor embutido** ou referências;
  - a primeira "**Decisão do dono (2026-12-08)**", no fim da seção: "'avulso' = filamento/impressora privado do produto"
    — substituída pela "Decisão do dono (2026-12-08, segunda)", que aparece **antes** dela no arquivo. A ordem induz a
    ler a antiga como a final.
- **`docs/homologacao/tecnica/backend.md`, TB-19, "Decisão do dono (2026-12-08)"**, item "Chave do item observado":
  "duas chaves estrangeiras (produto, kit) + trava 'exatamente uma', como na Simulação" — substituído pela super-tabela
  (o TB-36d, no mesmo arquivo, já diz "super-tabela").
- **README ARQ-07, "Estado medido"**: "em **8 lugares**" — confirmado na contagem do TB-17d, mas são **11 pontos de
  código** contados por quem escreve ou lê a cópia (Inventário §1).
- **TB-18, "Como está"**: "18 `CHECK`" em `BomLine` — a contagem por nome dá 19 (17 das cópias + quantidade + posição).
- **Specs**: `007/data-model.md` §D6 (`:153–155`), `008/data-model.md` (`:36`, `:88`, `:94–106`), `010/data-model.md`
  N2 (`:90`) — ver §11.
- **Código (docstrings e comentários que a RF2/RF3 reescrevem)**: `models/product.py:46–48` ("NULL (via
  delete-degradation) ⇒ the resolved columns are authoritative"); `models/kit.py:83–98` (a docstring de `BomLine`);
  `models/scenario.py:30–32` ("No catalog FK"); `models/observation.py:43`, `:64–66` ("kits entram sem migração"; "Sem
  FK, de propósito"); `api/catalog_resolver.py:45–46` ("deleted links degrade in the delete txn"); `api/boms.py:22–27`
  (o "link-or-snapshot"); `scripts/erase_account.py:52–53` (a ordem "não importa").
- **ADR-0017 §4 e Adendo §6; ADR-0021 N2 e §4; ADR-0033 §2** — as notas propostas no §11.

## Decisão do dono (2026-12-08)

Dono: "como você sugere". Status → **Accepted**.

- **P1** — **Opção A**: super-tabela `priceable_items` (*Class Table Inheritance*) + "avulso" como Objeto de Valor
  embutido (*Embedded Value*) + apagar = marcar.
- **P2** — super-tabela fina: só id, dono e tipo. Nome, `name_norm` e `deleted_at` ficam em `products`/`boms`.
- **P3** — editar um valor degradado transforma o produto em avulso: o Objeto de Valor recebe os valores editados e a
  referência é zerada.
- **P4** — "manter, nunca adquirir":
  - (a) a linha degradada do kit continua apontando para o produto marcado, na RF4;
  - (b) simulação com id inexistente ou de outra conta = 422, na RF2. Revê o "accept-and-degrade" do ADR-0021
    (2026-07-19).
  - "Manter" vale só quando o id enviado é igual ao já gravado **neste** registro (condição 4(a) do `seguranca`).
- **P5** — o salto é corrigido, inclusive na migração. As diferenças são listadas com o R$, sem linhas sintéticas.
- **P6** — o fio muda em duas fases: primeiro idêntico (prova byte a byte), depois explícito
  (`LIVE | DELETED | EMBEDDED`).
- **P7** — mantém os nomes `filament_*`/`printer_*` para o Objeto de Valor.
- **P8** — na migração, a observação de preço órfã é apagada (com contagem). Para simulações vale a **P12**.
- **P9** — produtos hoje degradados ficam avulsos, sem religar por semelhança.
- **P10** — a **RF4 só entra com o aviso honesto no diálogo de apagar** ("o nome continua aparecendo nos N
  kits/simulações que usam este item"; texto com o `designer-ux`). A coleta (apagar de verdade o que está marcado há mais
  de N dias e ninguém usa) fica **pendente, com o prazo N decidido pelo dono** e parecer do `seguranca`.
- **P11** (item 3 do `seguranca`, contrário à recomendação original deste ADR) — `bom_lines.owner_uid NOT NULL`:
  - FK `(bom_id, owner_uid)` → `boms` `CASCADE`;
  - FK `(product_id, owner_uid)` → `products` `RESTRICT`;
  - `UNIQUE (id, owner_uid)` em `boms` e `products`;
  - índice `(product_id, owner_uid)`.

  A garantia "linha → produto da mesma conta" passa ao banco. Uma linha de outra conta não pode bloquear o `erase` do
  titular.
- **P12** (achado N2 do `seguranca`) — na migração, simulação cuja referência não resolve (inexistente ou de outra conta)
  vira **base avulsa com o próprio `lastKnown`**, ou seja, o que o vendedor já vê. Não há inferência, e a migração não
  trava o deploy.
- **Ajustes do `seguranca` aceitos**:
  - item 1(a–c): o `erase` executado no teste sobre todas as tabelas com dono, explícito das folhas para a raiz, com o
    comentário `:52–53` virando âncora;
  - item 4(a–d): a mesma resposta byte a byte para inexistente / outra conta viva / outra conta marcada; violação de FK
    = o mesmo 422, nunca 500; as 3 cópias de `_unresolvable` juntadas;
  - item 5(a–c): backup com restauração testada antes da RF1 e da RF3; o log da migração só com contagens e uuids; a
    ligação da M2 sempre por `owner_uid`;
  - N1: a **RF0 é dependência dura da RF1**, porque sem ela a super-tabela quebra o `erase` de toda conta com produto
    ou kit;
  - N3.
- **Notas nos ADRs substituídos**:
  - O texto definitivo "Superseded by" (§11) é aplicado **na RF3**, quando o mecanismo muda de fato.
  - Desde já, ADR-0017, ADR-0021 e ADR-0033 levam um ponteiro curto avisando a substituição futura. Até a RF3, o código
    segue esses ADRs.

## Fontes

Consultadas em 2026-12-08.

- Martin Fowler, *Patterns of Enterprise Application Architecture* (2002), catálogo online:
  [Class Table Inheritance](https://martinfowler.com/eaaCatalog/classTableInheritance.html) ("one table for each
  class") · [Embedded Value](https://martinfowler.com/eaaCatalog/embeddedValue.html) · [Foreign Key
  Mapping](https://martinfowler.com/eaaCatalog/foreignKeyMapping.html) · [Dependent
  Mapping](https://martinfowler.com/eaaCatalog/dependentMapping.html) — **[verificado]**.
- Martin Fowler, [Snapshot](https://martinfowler.com/eaaDev/Snapshot.html) ("a view of an object with all the temporal
  aspects removed") — **[verificado]**.
- Bill Karwin, *SQL Antipatterns* (Pragmatic Bookshelf, 2010), cap. "Polymorphic Associations": índice da edição em
  [O'Reilly](https://oreilly.com/library/view/sql-antipatterns/9781680500073) e slides do autor; as soluções "exclusive
  arcs", "reverse the reference" e "common super-table" — **[verificado em parte]**: o texto integral do capítulo não
  estava acessível; o resumo da "super-tabela comum" veio de um curso de terceiros
  ([Educative](https://www.educative.io/courses/sql-antipatterns-database-programming/solution-2-create-a-common-super-table)).
- Craig Larman, *Applying UML and Patterns* (GRASP, *Information Expert*); Eric Evans, *Domain-Driven Design* (2003);
  Vaughn Vernon, *Implementing Domain-Driven Design* (2013), "reference other aggregates by identity" — referências
  bibliográficas já citadas no ARQ-07, **não** conferidas na web hoje.
- PostgreSQL (documentação atual): [Constraints — Foreign Keys](https://www.postgresql.org/docs/current/ddl-constraints.html)
  (referência a PK/unicidade; FK com coluna nula dispensada por padrão, salvo `MATCH FULL`; o lado que referencia não é
  indexado sozinho; `RESTRICT` não é adiável, `NO ACTION` é) · [Partial
  Indexes](https://www.postgresql.org/docs/current/indexes-partial.html) ("so long as only columns of the table being
  indexed are involved") — **[verificado]**.
- SQLAlchemy 2.0, [Composite Column Types](https://docs.sqlalchemy.org/en/20/orm/composites.html) ("normally a Python
  dataclass") — **[verificado]**; o comportamento do composite com todas as colunas nulas **não** está nessa página
  **[suposição: conferir na RF2 — é o caso do produto ligado]**.
- Alembic, [Auto Generating Migrations](https://alembic.sqlalchemy.org/en/latest/autogenerate.html) (`alembic check`
  desde 1.9.0; `CHECK` só por nome, via plugin, expressão nunca comparada) — **[verificado]**.
- LGPD (Lei 13.709/2018), art. 6º, III (necessidade) — citação de memória, **não** conferida hoje; o `seguranca`
  confere.

## Parecer do seguranca (2026-12-08)

> Inserido pelo loop principal a partir do relatório do `seguranca` (read-only + Bash; `python -B` em memória sobre
> `Base.metadata`, nada escrito no repositório). Conferido pelo loop principal: não há tratamento global de
> `IntegrityError` em `errors.py` (só o local em `api/naming.py`), e o `erase` apaga as `OWNED_TABLES` sem filtrar
> `deleted_at` (`erase_account.py:154–158`).

### Os 6 itens

1. **Apagamento de conta × "apagar = marcar" — AJUSTA.** A direção está certa: ordem gerada das FKs, com
   `priceable_items` e `price_observations` nas listas, e o teste R6. Hoje `price_observations` não está em lista
   nenhuma, e nenhuma FK para `accounts` tem `ON DELETE` [medido em memória]. Os ajustes:
   - (a) O R6 **executa** o `erase` sobre um banco semeado com todas as tabelas que têm dono: linhas marcadas, kit com
     produto, simulação de kit, observação. Conferir a ordem estaticamente não basta.
   - (b) O `DELETE` é explícito, das folhas para a raiz: scenarios → observações → kits (as linhas caem junto) →
     products → priceable_items → printers/filaments → accounts. Não depender de `CASCADE` e `RESTRICT` no mesmo
     `DELETE` [suposição sobre a ordem do Postgres; medir no banco de teste].
   - (c) O comentário de `:52–53` vira âncora `@doc`.
2. **Retenção — AJUSTA.** Hoje a linha degradada do kit **não** mostra nome (`piece_name=None`, `boms.py:469–470`)
   [medido]. A piora nasce na RF4 (TB-38c). Pela LGPD, o dado é eliminado ao fim do tratamento (art. 16), quando deixou
   de ser necessário (art. 15, I) [verificado]. Recomendação, com o prazo decidido pelo dono:
   - (a) A P10 vira **condição da RF4**: a RF4 não mostra nome de item marcado sem antes ter a coleta **ou** o aviso
     honesto.
   - (b) A coleta apaga de verdade o item marcado há mais de N dias (N é do dono) que ninguém referencia. O `RESTRICT`
     deixa isso seguro.
   - (c) Item marcado ainda referenciado continua em uso, e a finalidade não acabou. O diálogo de apagar diz a verdade:
     "o nome continua aparecendo nos N kits/simulações que usam este item" (art. 6º, VI; texto com o `designer-ux`).
   - (d) As observações de item marcado seguem o item, e só saem na coleta ou no `erase`.
   - (e) O `erase` continua sendo a garantia firme do art. 18, VI.
3. **`owner_uid` na `bom_lines` com FK composta — AJUSTA: SIM, obrigatório** (o ADR propunha não).
   - Por quê:
     - O isolamento linha → produto hoje vem do filtro de dono em cada consulta. O projeto já corrigiu esse "isolamento
       por disciplina" duas vezes (E2-03, `catalog_resolver.py:48–53`; F05-002, `:206–211`) [medido].
     - Com a carga por relação (TB-38a), o filtro some do salto.
     - Uma linha de outra conta apontando para o meu produto faria o **meu** `erase` falhar no `RESTRICT`, ou seja, o
       direito do titular bloqueado por dado de terceiro.
   - Forma:
     - `bom_lines.owner_uid NOT NULL`;
     - FK `(bom_id, owner_uid)` → `boms(id, owner_uid)` `CASCADE`;
     - FK `(product_id, owner_uid)` → `products(id, owner_uid)` `RESTRICT`;
     - `UNIQUE (id, owner_uid)` em `boms` e `products`;
     - índice em `(product_id, owner_uid)`.
   - A regra (a) do §4 deste ADR já admite a coluna (é parte de FK).
4. **Oráculo de existência (422 × 200) — RATIFICA com condições.** A FK composta não distingue "outra conta" de "não
   existe", então não há oráculo entre contas. As condições:
   - (a) "Manter" = o id enviado é igual ao já gravado **neste** registro, lido com filtro de dono. Não vale "qualquer
     item marcado da conta".
   - (b) Checagem prévia por consulta, e a violação de FK vira o **mesmo** 422 de reserva. Hoje vira 500 genérico,
     porque não há tratamento de `IntegrityError` [medido].
   - (c) Teste com o trio inexistente / outra conta viva / outra conta marcada, com respostas idênticas byte a byte,
     inclusive no lote de `PUT /price-observations`.
   - (d) Juntar as 3 cópias de `_unresolvable` (TB-32).
5. **Migração com dado real — AJUSTA.**
   - (a) Backup **com restauração testada** antes da RF1 e da RF3. A M4 destrói dado: `DROP` de 20 colunas e
     `config - 'costBasis'`.
   - (b) O log da migração leva só contagens e uuids de item/simulação. Nunca `owner_uid` junto de nome, nem
     `config`/`ref.name`.
   - (c) A ligação da M2 sempre junta por `owner_uid`, com um teste que semeia referência de outra conta.
6. **Documentos congelados — RATIFICA.** Sem FK; a anonimização do TB-52a segue como pré-requisito do `erase`.

### Achados novos

- **N1 · ALTA (condicional).** A M1 sozinha quebra o `erase` de **toda** conta com produto ou kit:
  - `priceable_items.owner_uid` tem FK para `accounts` sem `ON DELETE`;
  - o `erase` não apaga a super-tabela;
  - o `CASCADE` desce da super-tabela para a especialização, nunca sobe;
  - resultado: o `DELETE FROM accounts` é recusado, a classe do TB-19a.

  A RF0 (lista gerada + `erase` executado no teste) é **dependência dura** da RF1, ou o `erase` muda na própria RF1.
- **N2 · MÉDIA.** Hoje o servidor aceita em simulação `ref.id` inexistente ou de outra conta, e `lastKnown`/`ref.name`
  vindos do cliente ("accept-and-degrade", `scenarios.py:26–27, 476–478`) [medido]. O "0 em dev" vale só para a tela.
  Com dado real, o "para e lista" da P8 pode travar um deploy. Opção sem inferência: essas linhas viram base avulsa com
  o próprio `lastKnown`, que é o que o vendedor já vê. Não há vazamento hoje, porque as leituras filtram dono
  (`:345–346`, `:375`).
- **N3 · BAIXA.** Uma violação da FK composta que vire 500 leva `Key (…, owner_uid)=(…)` ao log/Sentry. A condição 4(b)
  e o ADR-0038 (sem mensagem de exceção) fecham isso.

### Resumo do parecer

- **Obrigatório antes da RF1:**
  - N1 (RF0 com o `erase` executado);
  - item 3, decidido antes de escrever a M1/M4;
  - item 5(a–c), se houver deploy antes;
  - a decisão do dono sobre o N2.
- **Antes da RF2:** item 4(a–c).
- **Condição da RF4:** item 2 (prazo da coleta **ou** o aviso no diálogo de apagar).
- **Sem pendência:** item 6.
- **Confiança:** 80%. O ponto fraco é `RESTRICT` dentro de um `DELETE` em cascata, que o 1(a) obriga a medir.

Fonte: LGPD, Lei 13.709/2018 (planalto.gov.br), art. 5º VI–VII, 6º III e VI, 15 I, 16, 18 VI [verificado].

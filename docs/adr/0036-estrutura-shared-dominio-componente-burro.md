# ADR-0036: Um lugar só para o que se repete, uma entrada por domínio e o componente burro (ARQ-02, ARQ-03, ARQ-06)

- **Status**: Accepted (2026-12-08 — o dono respondeu as perguntas P1–P10; ver "Decisão do dono" no fim)
- **Date**: 2026-12-08
- **Deciders**: Jonatan (owner) + arquiteto
- **Origem**: ARQ-02 (TF-17b), ARQ-03 (TF-18) e ARQ-06 (dono, 2026-12-08), em `docs/homologacao/tecnica/README.md`
- **Pontos que alimentam**:
  - **ARQ-02**: TF-17b, TF-19d, TF-20e, TF-21b, TF-22f, TF-23b, TF-24a, TF-24b, TF-25b, TF-25c, TF-26e, TF-27b,
    TF-28a, TF-29d, TF-35c, TF-39c, TF-40f, TF-41b, TF-41c, TF-43b, TF-45b, TF-53e · TB-11b, TB-11c, TB-16b, TB-17a,
    TB-20b, TB-31a, TB-32b, TB-33a, TB-35c, TB-53c, TB-54d, TB-56c, TB-59c, TB-60b, TB-62b, TB-65c · TP-02c, TP-03d,
    TP-16b, TP-16e
  - **ARQ-03**: TF-02f (e 02/1b), TF-13g, TF-13h, TF-18b, TF-18c, TF-19b, TF-20d, TF-21e, TF-22c, TF-22g, TF-23c,
    TF-24e, TF-27a, TF-30, TF-31a, TF-32a, TF-33a, TF-34a, TF-36a, TF-38a · TB-02b, TB-17c, TB-29b, TB-30a, TB-35a,
    TB-49c
  - **ARQ-06**: TF-18c, TF-24f, TF-26d, TF-26f, TF-27d
- **Relaciona**: ADR-0004 (FSD-Lite, "no internal barrels", backend "domain-modular") · ADR-0010 (catálogo de tarifas:
  servido + cache + semente) · ADR-0012/0035 (acesso Premium) · ADR-0017/0021 (cópias que o ARQ-07 substitui) · ADR-0018
  (fila offline) · ADR-0019/0034 (documento congelado) · DEC-029, DEC-045, DEC-054
- **Fronteiras**: ARQ-01 (ADR-0035, aceito) · ARQ-04 (estilo) · ARQ-05 (logs) · ARQ-07 (entidades e relacionamentos,
  ADR próprio) · ARQ-08 (assinaturas). Nenhum deles é decidido aqui (ver §8).

> **Convenção deste ADR.** **[medido]** = lido no código em `019-polish` @ `beb7031`, em 2026-12-08, por leitura e busca
> (Grep/Glob). Nada foi executado. **[medido na homologação]** = número registrado nas abas TF/TB/TP, não remedido hoje.
> **[verificado]** = conferido na documentação oficial em 2026-12-08. **[suposição]** = conclusão não conferida, que
> precisa ser medida antes de virar código. O que não tem marca é proposta deste ADR.
>
> **O jscpd NÃO foi rodado.** Este agente não tem shell. Os números de duplicação abaixo vêm de busca exata (Grep) e
> das medições da homologação. São **estimativas** do que o jscpd vai achar; a linha de base real é o primeiro passo
> da fatia F0 (§7).

## Context

**As três regras do dono**:
- **ARQ-02**: o que está escrito em dois lugares vai para um lugar só, e os dois passam a só chamá-lo. Vale para
  componente, função, regra, constante, e também para teste (TF-43b, TB-54d). Uma guarda de duplicação (jscpd) com
  catraca para baixo impede a volta.
- **ARQ-03**: cada domínio usado em mais de um lugar tem **uma entrada só**, com leitura ("getters") e alteração com as
  regras já aplicadas ("setters"). O React Query é a única cópia do dado do servidor; o Zustand guarda só rascunho e
  estado de tela; só `entities/*` chama o cliente gerado. No backend (TB-02b), os modelos do fio e as regras saem dos
  arquivos de rota, e rota não importa rota.
- **ARQ-06**: o componente só chama hooks e desenha. Regra de negócio é função pura; o hook só costura. Sem pasta
  `services/`: os lugares são os segmentos `model/`, `lib/` e `api/` do FSD-Lite. Estado só visual pode ficar no
  componente. Uma guarda proíbe o componente de importar `pricing-core`, o cliente gerado, `@tanstack/react-query` e
  `zod`, com os casos de hoje como dívida que só diminui.

**Critério do dono**: o mais simples que não traga dor de cabeça lá na frente.

**Restrições que não se negociam**:
- **Constituição VIII**: estrutura e padrões são decididos com o dono. Por isso as perguntas do fim são bloqueantes.
- **ADR-0004 [medido]**: FSD-Lite com eslint-plugin-boundaries + dependency-cruiser; **"no internal barrels (public API
  via lint entry-point rules)"**; backend "domain-modular → modular-monolith + import-linter; thin-selective
  repository".
- **Decisões tomadas na etapa 1** que este ADR cumpre: TF-02 opção **1b** (o persistidor do TanStack Query sobre
  IndexedDB substitui os caches à mão); TF-02f (hooks gerados, piloto nos kits, uma entidade por PR); TF-13h ("dado de
  usuário se registra, não se lembra"); TF-30 (os 5 `*-cache.ts` deixam de existir; a fila offline **não** é cache);
  TF-31a (uma regra só de "pode estar desatualizado"); TF-31b (a garantia do DEC-029 sobrevive à troca, com teste
  próprio); TF-18b (o domínio de preço desce para `entities/pricing`); TF-36a (tarifas sobem de `shared` para `entities`;
  "o ADR escolhe" se ficam junto do preço; `shared` não conhece domínio); TF-38a (o catálogo de tarifas vira um estado
  único); TF-43b (`tests/support/`); TB-54d (o equivalente no backend); TB-33a (CRUD genérico de "item de catálogo da
  conta"); TP-02c (as camadas do FSD num arquivo só).
- **Domínio de preço (regra do projeto)**: toda mudança em `packages/pricing-core`, no catálogo de tarifas, em folha de
  dinheiro/taxa/percentual ou nos documentos de snapshot/kit/simulação é **executada no opus**. Os pontos estão marcados
  **(opus)** abaixo.

**Por que o problema é estrutural [medido]**:
- As `entities/` são **planas**: 22 arquivos de código sem segmentos, importados por caminho interno
  (`@/entities/history/outbox`, `…/frozen-payload`, `…/history-format`). Não existe entrada pública.
- O domínio de preço mora numa feature (`features/calculator`), importada por **14 arquivos de `pages/` e 1 de
  `widgets/`** (TF-18b, conferido hoje). Como feature não importa feature, cada tela que precisa de preço monta o
  domínio sozinha, e o mesmo `ProductOut` falso aparece em `pages/bom/kit-save.ts:109` e `pages/history/recalc-today.tsx:109`.
- Duas entidades não podem se importar (`eslint.config.mjs`, regra `entities → shared`), então o que é comum vira
  cópia: a chave de produtos reescrita em `entities/bom/use-bom.ts` (TF-30) e os 5 caches de aparelho.
- No backend, 52 modelos do fio moram em 11 arquivos de rota, e dois módulos de domínio (`catalog_resolver.py`,
  `naming.py`) moram em `app/api/` porque o contrato `api → services → models` os impediria de construir `ProductOut`.
- Nenhuma guarda cobre duplicação, nem import de rota para rota, nem o que um componente pode importar.

## Inventário

### 1. Domínios do front × onde são lidos e alterados hoje [medido]

Caminhos relativos a `apps/web/src/`. "Entrada única" = todo leitor e todo escritor passa por um módulo só.

| Domínio | Leitura hoje | Alteração hoje | Regras do domínio fora da entrada | Entrada única? |
|---|---|---|---|---|
| **Catálogo** (filamento, impressora, produto) | `entities/catalog/use-catalog.ts` (`useFilaments`, `usePrinters`, `useProducts`), usado por `features/catalog/*-panel.tsx`, `pages/calculator/{calculator-page,catalog-picker-card}.tsx`, `pages/catalog/{catalog-page,product-page}.tsx`, `pages/bom/bom-page.tsx`, `pages/history/{history-page,snapshot-detail-page}.tsx` | mutações de `use-catalog.ts`, chamadas de `features/catalog/{filaments,printers,products}-panel.tsx` e `pages/catalog/product-page.tsx` | `features/catalog/catalog-schema.ts` (Zod do formulário), `features/catalog/product-price-state.ts`, `features/calculator/product-mapping.ts` (fio ⇄ formulário), `applyFilament`/`applyPrinter` duas vezes (TF-17b), `shared/lib/name-norm.ts` | **parcial**: os hooks sim; as regras em 3 camadas |
| **Observação de preço** | `entities/catalog/price-observations.ts` (`usePriceObservations`) | `useObservePrices`, disparado por efeito em `pages/catalog/catalog-page.tsx` e por `pages/catalog/product-page.tsx` | o filtro "403 não é erro" copiado em `pages/calculator/catalog-picker-card.tsx` (TF-17g) | parcial |
| **Kit** | `entities/bom/use-bom.ts` (`useBoms`), usado por `features/catalog/kits-panel.tsx`, `pages/bom/bom-page.tsx`, `pages/history/{history-page,snapshot-detail-page}.tsx` | `useCreateBom`/`useUpdateBom` via `pages/bom/kit-save.ts` (adaptador **na página**); `useDeleteBom` em `kits-panel.tsx` | o rascunho do kit em 6 `useState` + 3 `useRef` de `pages/bom/bom-page.tsx` (TF-18); `parseQuantity` e `LineState` na página (TF-18f); a chave de produtos copiada em `use-bom.ts` (TF-30) | **não** |
| **Simulação** | `entities/scenario/use-scenarios.ts` (`useScenarios`) em `features/scenarios/scenarios-list-sheet.tsx` | `features/scenarios/{save-scenario-sheet,rename-scenario-sheet,delete-scenario-dialog,scenario-context-bar}.tsx` | `features/calculator/scenario-bridge.ts`; o documento `entities/scenario/config-document.ts` com `marketplace: string` porque o tipo mora em `features/calculator` (TF-18b); renomear duas vezes (TF-24a) | parcial |
| **Histórico / orçamento** | `entities/history/use-history.ts` em `pages/history/{history-ledger,snapshot-detail-page}.tsx` | `useRecordSnapshot` em `features/history/{record-snapshot-sheet,quote-builder}.tsx` e `pages/history/recalc-today.tsx`; gerir em `features/history/{snapshot-manage,entry-actions}.tsx`; fila em `features/history/{outbox-syncer,sign-out-outbox-guard}.tsx` (este com `useQueryClient` direto) | as mesmas 3 invalidações em 4 lugares (TF-35c); "registro travado" 3 vezes (TF-19b); `pages/history/quote-line-input.ts` e `features/history/quote-catalog-item.ts` montando o domínio de preço | parcial |
| **Plano / conta** | `entities/user/{use-identity,use-entitlement}.ts`; a assinatura em `features/billing/use-subscription.ts` (**fora** de `entities`, com `useQuery`/`useMutation` próprios) | checkout chamado **dentro do componente** `features/billing/billing-cta.tsx` (`createCheckout…Post`); cancelar em `use-subscription.ts` | `shared/billing/{premium-gate,plans,price-line}.ts`; a chave da assinatura sem `uid` e fora da limpeza (TF-22c) | **não** (ADR-0035 trata o acesso; a assinatura fica para cá) |
| **Tarifas** | `shared/fee-catalog/use-fee-catalog.ts` (`useFeeCatalog`), com estado próprio em `useState` e **8 chamadas** (uma cópia por montagem, TF-38a) | — (somente leitura; o servidor publica) | o domínio inteiro mora em `shared` (TF-36a), e o hook chama `apiFetch` direto, sem o cliente gerado | **não** (e na camada errada) |
| **Preço** (opus) | `features/calculator/{calculator-model,calculator-schema,product-mapping,fee-prefill,channel-field-plan,machine-cost,marketplace-change,scenario-bridge}.ts`, `features/bom/bom-compute.ts`, `pages/bom/kit-save.ts`, `pages/history/quote-line-input.ts`, `features/history/quote-catalog-item.ts`, `shared/lib/{plausibility,channel-fee}.ts` | — (cálculo no aparelho) | `@3dprecify/pricing-core` importado direto por **21 arquivos de produção**, 10 deles `.tsx` | **não** (TF-18b) |
| **Sessão** | `shared/session/session-store.ts` (Zustand) | idem | — | sim (infraestrutura, fica em `shared`) |

### 2. O cliente gerado e o transporte fora de `entities/` [medido]

- **Arquivos de produção fora de `entities/` que importam `@/shared/api/generated`: 31.**
  - **3 importam valor**:
    - `features/billing/billing-cta.tsx`: chama `createCheckoutApiV1BillingCheckoutPost` **de dentro do componente**;
    - `features/billing/use-subscription.ts`: chama `get…Subscription…Get` e `cancel…Subscription…Post`;
    - `shared/billing/plans.ts`: usa a constante `CheckoutInPeriod`.
  - **28 importam só tipo**, quase sempre `ProductOut`, `BomOut`, `FilamentOut`, `PrinterOut`, `ScenarioOut`, `SnapshotIn`.
- **`apiFetch` direto, sem o cliente gerado**: `shared/fee-catalog/use-fee-catalog.ts`.
- **`@tanstack/react-query` fora de `entities/`**: `features/billing/use-subscription.ts`,
  `features/history/sign-out-outbox-guard.tsx` e `shared/fee-catalog/use-fee-catalog.ts`, mais `app/providers.tsx`
  (a raiz de composição, exceção legítima).
- **`unreachableStatus(`**: 29 chamadas mais a definição em `shared/api/transport.ts`. 26 delas estão em `entities`, e as
  outras 3 em `features/billing` (o ramo morto do TF-02f).
- **Casts**:
  - `as unknown as`: 10 ocorrências em 8 arquivos de produção (mais 3 no `match-media.test-helper.ts`);
  - `as ProductOut` (o `ProductOut` falso): `pages/bom/kit-save.ts:109` e `pages/history/recalc-today.tsx:109`.

### 3. A dívida da guarda do ARQ-06 [medido]

- **`.tsx` de produção que importam um dos 4 módulos proibidos: 30**. São 29 se a raiz de composição
  (`app/providers.tsx`) ficar como exceção permanente. O número bate com os "~30" do ARQ-06.
  - **10 importam `pricing-core`**:
    - `pages/history/recalc-today.tsx`;
    - `pages/bom/{bom-summary-panel,bom-lines-column}.tsx`;
    - `features/history/{quote-builder,quote-review}.tsx`;
    - `features/calculator/form-molecules/result-notice.tsx`;
    - `features/calculator/form-organisms/price-results.tsx`;
    - `features/bom/{bom-line-card,assembly-summary,channel-rollup}.tsx`.
  - **22 importam o cliente gerado** (lista no §2; 4 estão nas duas listas).
  - **2 importam o React Query**: `app/providers.tsx` e `features/history/sign-out-outbox-guard.tsx`.
  - **0 importam `zod`**. Os 5 arquivos com `zod` são `.ts`: `features/calculator/calculator-schema.ts`,
    `features/catalog/catalog-schema.ts`, `shared/fee-catalog/{fee-catalog,category-tree}.ts` e `shared/lib/env.ts`.
- **O furo da guarda como foi escrita**: o domínio de preço chega ao componente **sem** passar pelo `pricing-core`,
  porque vem de `features/calculator/{calculator-model,product-mapping,…}` e de `features/bom/bom-compute`.
  - **17 `.tsx`** importam esses módulos;
  - **12 deles não estão** entre os 30 (por exemplo `pages/calculator/calculator-page.tsx`,
    `pages/catalog/product-page.tsx` e `features/calculator/form-organisms/channel-slot.tsx`).
  - Depois da fatia de preço (§7, F3), o caminho deles será `entities/pricing/lib/**`, e esse caminho entra na lista
    proibida para `.tsx` (pergunta P8).
- **Lógica sem import, que nenhuma guarda de import vê**: `pages/bom/bom-page.tsx` tem 12 chamadas de
  `useState`/`useRef`/`useMemo`/`useEffect`. A guarda é um **indicador**, não uma prova: a revisão continua necessária.

### 4. Duplicações mais relevantes (estimativa por busca, não pelo jscpd)

| Onde | O quê | Fonte |
|---|---|---|
| `backend/app/api/filaments.py` × `printers.py` | 139 de 193 linhas de código idênticas | [medido na homologação] TB-33a |
| `entities/{bom,scenario,catalog,history}/*-cache.ts` + `entities/user/entitlement-cache.ts` | o mesmo molde 5 vezes (`bom-cache` × `scenario-cache` diferem só nos comentários) | [medido na homologação] TF-30 |
| `entities/*` | 26 montagens de `useQuery`/`useMutation`; o molde de escrita 10 vezes em `use-catalog.ts`, 5 em `use-scenarios.ts` | [medido na homologação] TF-02f |
| `app/providers.tsx` | a lista à mão de limpeza na troca de conta: 6 `removeQueries` + 5 `purge*`. A assinatura ficou de fora | [medido] (TF-13h, TF-22c) |
| `apps/web/tests/e2e/*` | 32 definições de `signUpThrowaway`/`grantPremium`/`setTheme`/`itemVisible`/`createFilament`, em 24 arquivos | [medido] (TF-43b) |
| `backend/tests/*` | 23 definições de `_premium`/`db_client`, em 12 arquivos | [medido] (TB-54d) |
| `.dependency-cruiser.cjs` × `eslint.config.mjs` | a ordem das camadas FSD escrita duas vezes | [medido] (TP-02c) |
| `catalog-picker-card.tsx` × `product-page-identity-section.tsx` | o seletor de catálogo e o `applyFilament`/`applyPrinter` | [medido na homologação] TF-17b |

### 5. Backend: rotas que importam rotas e modelos que moram em rotas [medido]

- **Importações entre módulos de `app/api/`: 11.**
  - **Rota → rota (3)**:
    - `boms.py → products.py` (`ChannelSlot`, `FilamentValues`, `OtherCost`, `PieceInputs`, `PrinterValues`,
      `ProductIn`, `ProductOut`);
    - `scenarios.py → products.py` (`ProductOut`);
    - `export.py → history.py` (`owned_snapshot`).
  - **Rota → domínio que mora em `api/` (7)**:
    - `boms`, `products` e `scenarios` → `catalog_resolver.py`;
    - `boms`, `products`, `filaments` e `printers` → `naming.py`.
  - **Domínio → rota, o ciclo (1)**: `catalog_resolver.py → products.py`. O import vai sob `TYPE_CHECKING` e de novo
    **dentro da função** (`product_to_out`), para contornar o ciclo.
- **Modelos do fio dentro de rotas: 52 classes, em 11 arquivos**:
  - `fee_catalog` 14, `products` 8;
  - `billing`, `boms`, `price_observations` e `scenarios` 5 cada;
  - `history` 4;
  - `filaments` e `printers` 2 cada;
  - `entitlement` e `me` 1 cada.
- A base `CamelModel` mora em `app/errors.py`.
- **Tamanho dos arquivos de `app/api/`**: 4.291 linhas. Os maiores são `scenarios.py` (726), `boms.py` (628),
  `history.py` (589) e `products.py` (504).
- **Contratos do import-linter hoje (6)**: 3 folhas (`settings`, `lib`, `validation`) e 3 camadas (`api → entitlement →
  db`, `api → services → models`, `api → billing → models`). **Nenhum** controla imports **dentro** de `app.api`.
- O `import-linter` instalado é o **2.12** (`backend/uv.lock`).

## Options considered (≥3, per Constitution)

As quatro opções querem as mesmas três coisas: um lugar só, uma entrada por domínio e o componente sem regra. Elas
diferem em **quanto da estrutura muda** e em **onde mora o dado do servidor no cliente**.

### Option A — Só as guardas, sobre a estrutura de hoje
Ligar jscpd, a guarda de componente, "só `entities` chama o cliente" e a independência das rotas no import-linter,
com a dívida congelada. Cada ponto da homologação é corrigido isoladamente, sem módulo de domínio, sem trocar a camada
de dados.
- **Prós**: barato; nenhuma reorganização de pastas; começa amanhã.
- **Contras**:
  - não cria a "entrada única". As `entities` continuam planas, e o domínio de preço continua numa feature, de onde 15
    arquivos o importam. A guarda do componente teria de aceitar o furo dos 12 `.tsx` (§3);
  - os 5 caches à mão ficam, contra a decisão 1b do TF-02 e o TF-30;
  - a dívida congelada não tem para onde ir: sem um lugar de destino, ninguém a paga.
- **Escalabilidade**: ruim. Cada domínio novo repete o molde que a homologação acabou de medir.
- **Confiança**: 25%.

### Option B — Módulo de domínio por entidade, com o React Query como a única store do servidor ✅ recomendada
- **Front**: cada domínio vira `entities/<domínio>/` com três segmentos:
  - `api/`: interno. É o único lugar que toca o cliente gerado;
  - `model/`: os hooks de leitura e os comandos, o rascunho em Zustand e o registro do domínio;
  - `lib/`: as regras, em funções puras.
- **Camada de dados**: os hooks gerados pelo Orval com as regras escritas uma vez (TF-02f), mais o persistidor oficial
  sobre IndexedDB (TF-02/1b) no lugar dos 5 caches. Um registro de dados do usuário, por domínio, resolve a limpeza
  (TF-13h).
- **Preço**: `entities/pricing` (opus), **com o catálogo de tarifas dentro**.
- **Backend**: `app/domain/<domínio>/` com o fio, as regras e as consultas. A rota fica fina, e o import-linter proíbe
  rota de importar rota.
- **Guardas**: jscpd, lint de componente, lint de camada e import-linter, todos com catraca que aperta sozinha.
- **Prós**:
  - cumpre as três regras ao pé da letra e executa decisões já tomadas (1b, TF-13h, TF-18b, TF-30, TF-36a, TF-38a,
    TB-02b), em vez de reabri-las;
  - usa só o que o projeto já tem: FSD-Lite, React Query, Zustand, Orval e import-linter. A única ferramenta nova é o
    jscpd;
  - a dívida tem destino: cada fatia move um domínio e a contagem cai;
  - o mesmo molde serve à web, ao desktop e ao Android (o Capacitor embrulha o mesmo app).
- **Contras**:
  - é a maior reorganização desde a 003: toca as 5 entidades, o domínio de preço e ~30 arquivos de rota e de teste
    do backend;
  - troca o desenho do cache offline (1b), o que é o maior risco (a garantia do DEC-029 e a do FR-309);
  - duas fatias são opus (preço; e qualquer mudança no formato dos documentos).
- **Escalabilidade**: a melhor das quatro. Um domínio novo nasce no molde, se registra sozinho, e as guardas cobram o
  resto.
- **Confiança**: 75%. Os 25% restantes são, principalmente, o persistidor: um blob só com o Histórico inteiro, e a
  restauração com conferência de formato, ainda precisam ser medidos no piloto (§7, F2).

### Option C — Uma store de cliente por domínio (getters e setters literais)
Um store Zustand (ou uma classe "repositório") por domínio, que espelha o dado do servidor e expõe `get…()`/`set…()`.
O React Query vira só o transporte.
- **Prós**: é a imagem literal de "getters e setters" da orientação a objetos; tudo num objeto só por domínio.
- **Contras**:
  - cria **a segunda cópia do banco** no cliente, que é exatamente o que o ARQ-03 §5 recusa ("seria uma segunda cópia
    do banco para sincronizar à mão, o padrão que o próprio TanStack Query substituiu");
  - reinventa cache, invalidação, nova tentativa e offline;
  - joga fora o TF-02f e o 1b.
- **Escalabilidade**: piora a cada domínio, porque cada store sincroniza à mão.
- **Confiança**: 10%.

### Option D — Pacotes de domínio no workspace (`packages/domain-<x>`)
Cada domínio vira um pacote pnpm, no molde do `pricing-core`, com fronteira de pacote.
- **Prós**: a fronteira é a mais dura possível; daria para reaproveitar fora do app.
- **Contras**:
  - os hooks dependem do React Query, do cliente gerado e da sessão do app, então cada pacote arrastaria o app junto ou
    exigiria injeção de tudo;
  - um `package.json`, um `tsconfig` e um build por domínio. É complexidade sem ganho: não existe outro consumidor (a
    web, o desktop e o Android são o mesmo app);
  - o `pricing-core` já é o pacote certo para a parte que vale a pena isolar.
- **Escalabilidade**: alta em isolamento, baixa em custo de manutenção.
- **Confiança**: 15%.

## Decision

**Opção B — aceita pelo dono em 2026-12-08** (P1). As respostas às perguntas estão em "Decisão do dono".

### 1. O lugar único (ARQ-02): a camada mais baixa que tem o conhecimento necessário

"Vai para o `shared`" é lido assim: **para a camada mais baixa que todos os usuários alcançam e que tem o conhecimento de
que a peça precisa**. Na prática:
- **Peça genérica** (sem nome de campo, sem regra de negócio, sem texto de domínio) → `shared`.
- **Peça de um domínio** → `entities/<domínio>/lib` ou `/model`.
- **Peça de uma ação do usuário** → `features/<x>`.

O desenho do ARQ-02 já previa isto ("a dependência desce junto, ou a peça recebe por parâmetro"), e a decisão do TF-36a o
exige ("`shared` não conhece domínio"). Exemplo, o TF-17b:
- a parte visual (título, dica, grade, dois `Select`) vai para `shared/ui`, recebendo as opções por parâmetro;
- o `applyFilament`/`applyPrinter` é regra de preço e vai para `entities/pricing/lib`.

Isso pede o aval do dono (P6), porque o TF-17b diz "vão para o `shared`".

**Testes também** (TF-43b, TB-54d):
- `apps/web/tests/support/{auth,catalog,history,billing,theme,contrast,network}.ts`, importado pelo e2e e pela
  homologação;
- `backend/tests/support/` (o módulo único de auxiliares: `db_client`, conta Premium, semear concessão, fábricas de
  preço);
- os auxiliares de teste unitário do front saem de `src/shared/lib` para `apps/web/src/test-support/` (TF-36b).

### 2. A forma de um módulo de domínio (ARQ-03, front)

```
entities/<domínio>/
  api/     interno ao domínio: o ÚNICO lugar que importa `@/shared/api/generated`
           (hooks gerados + adaptação fio ⇄ domínio, quando houver)
  model/   público: leitura (`useKits()`, `useKit(id)`), comandos (`useSaveKit()`, `useDeleteKit()`),
           rascunho (`useKitDraft()`, Zustand), tipos (`types.ts`: `export type Kit = BomOut`),
           registro (`user-data.ts`)
  lib/     público: regras puras (`kitSignature`, `parseQuantity`, `isStuck`, `isDirty(rascunho, salvo)`)
  @x/      só se o dono aceitar a P4: tipos para outra entidade
```

- **Leitura ("getters")**: hooks que devolvem o dado já no formato da tela, com a regra única de "pode estar
  desatualizado" (TF-31a).
- **Alteração ("setters")**: comandos que validam com a regra do `lib/`, chamam o servidor e atualizam o cache. Quem
  chama não conhece chave, invalidação nem formato de API.
- **Tipos**: o tipo do domínio **é** o tipo do fio, por apelido (`export type Kit = BomOut`). Não existe mapeamento
  manual, e a dependência passa pela entidade. Isso elimina os 28 imports de tipo do §2. O mapeamento só existe onde a
  tela precisa de outra forma (por exemplo, o formulário do preço).
- **Entrada pública sem barril**: o ADR-0004 proíbe barris internos, e o graphify para neles (TF-02c). A entrada
  pública é **os segmentos `model/` e `lib/`**, por arquivo; `api/` é interno, e o lint cobra (§6, G4). O
  `shared/ui/index.ts` e o `shared/fee-catalog/index.ts` existem hoje **[medido]** e contrariam a letra do ADR-0004. O
  primeiro é deliberado (a vitrine do design system); o segundo some com a subida das tarifas.
- **Os segmentos valem também em `features/` e `pages/`**, quando houver lógica: `model/` para o hook que costura a
  tela, `lib/` para regra local. O componente (`.tsx`) fica na raiz do slice ou em `ui/`.
- **Componente = arquivo `.tsx`; hook e regra = arquivo `.ts`.** É o critério mecânico que a guarda do ARQ-06 usa
  (P8).

**Os domínios-alvo do front**:

| Módulo | Contém | Observação |
|---|---|---|
| `entities/catalog` | filamento, impressora, produto e observação de preço | **um** módulo (P3): o produto referencia filamento e impressora, e separar exigiria importação cruzada entre entidades |
| `entities/bom` (kit) | kits, linhas, rascunho do compositor | o nome fica `bom`: o repositório acabou de padronizar identificadores em inglês, e renomear não traz ganho |
| `entities/scenario` | simulações e o documento | o tipo `MarketplaceId` deixa de ser `string` (TF-18b): vem do `pricing-core` ou, se a P4 for aceita, por `@x` |
| `entities/history` | registro, orçamento, documento congelado, fila offline (ADR-0018) | a fila **fica fora** do persistidor (TF-30 item 4) |
| `entities/user` | identidade, plano (`useFeatureAccess`, ADR-0035), assinatura, checkout | `features/billing/use-subscription.ts` e a chamada de checkout de `billing-cta.tsx` descem para cá; o `plans.ts` acompanha o TF-38b |
| `entities/pricing` **(opus)** | o modelo formulário ⇄ preço, o esquema, o mapeamento (aceita os **valores**, não o produto: somem os `ProductOut` falsos), kit e orçamento, plausibilidade e as duas stores de dispensa, e o **catálogo de tarifas** (consulta única com a semente como valor inicial, TF-38a) | tarifas **dentro** de `pricing` (P3): todos os consumidores medidos delas são cálculo de preço, e um módulo separado exigiria importação cruzada entre entidades |

**Como o preço chega a quem tem catálogo, sem importação cruzada**: as funções de `entities/pricing/lib` recebem
**valores** com um tipo próprio do preço (por exemplo `PieceValues`). O produto de `entities/catalog` satisfaz esse tipo
**pela forma**, porque o TypeScript compara por estrutura, e nenhum import é necessário. Quem junta os dois é a
feature ou a página, pelo hook dela (por exemplo `features/catalog/model/use-product-price.ts`).

### 3. A camada de dados: hooks gerados, persistidor e o registro (TF-02f, 1b, TF-13g, TF-13h, TF-30, TF-31)

Este ADR é também o "ADR do TF-02f" que o TF-13h, o TF-30 e o TF-31 pediram (P2).

**O mecanismo mora em `shared/api/`** (ele não conhece domínio nenhum):
- `query-policy.ts`:
  - `useAppQueryOptions` e `useAppMutationOptions`, os ganchos do Orval que todo hook gerado chama (chave com `uid`,
    `enabled`, `retry`, `staleTime`);
  - o `QueryClient` com `defaultOptions` (TF-13g);
  - a regra única de "pode estar desatualizado": "a última leitura falhou e a tela mostra dado antigo" (TF-31a).
  - O TF-31a e o TF-30 diziam "em `entities`". Mas um ajudante usado por **todas** as entidades não pode morar numa
    delas, porque entidade não importa entidade: o lugar dele é `shared`.
- `persister.ts`: o persistidor sobre IndexedDB, no molde oficial com `idb-keyval` (`persistClient`, `restoreClient`,
  `removeClient`) **[verificado]**.
  - O `PersistQueryClientProvider` grava **um objeto só** para o cliente inteiro e descarta tudo se o `buster` mudar ou
    se o dado passar do `maxAge` **[verificado]**.
  - O `gcTime` precisa ser ≥ `maxAge` (padrão de 5 min contra 24 h), senão o coletor apaga o que deveria persistir
    **[verificado]**.
  - O `buster` = o hash do contrato OpenAPI gerado no `gen:api`. Contrato novo, cache velho descartado, sem lembrar de
    nada à mão.
  - Existe também um persistidor **por consulta** (`experimental_createQueryPersister`), mas ele ainda é experimental
    **[verificado]**. Fica de fora.
- `user-data.ts`: o **tipo** do registro de um domínio. Em esboço:

```ts
interface UserDataDomain {
  name: string;
  queryRoots: readonly string[];     // as raízes das chaves geradas do domínio
  persist: boolean;                  // entra no persistidor (1b)?
  restoreSchema?: ZodType;           // conferência de formato na restauração (DEC-029)
  onAccountChange: "purge" | { keep: string }; // "keep" exige o motivo escrito
  draftStores?: readonly { purge(): void }[];  // rascunhos do domínio (Zustand persistido)
}
```

**O registro (TF-13h): cada domínio declara o seu, e o app percorre.**
- Cada `entities/<domínio>/model/user-data.ts` exporta o seu `UserDataDomain`.
- Um arquivo do app, `app/user-data-registry.ts`, os reúne com `import.meta.glob("../entities/*/model/user-data.ts",
  { eager: true })`: um domínio novo entra **sem editar lista**.
  - **[Suposição]**: o eslint-boundaries e o dependency-cruiser não enxergam arestas de `import.meta.glob`. Isso não
    quebra nada (`app` pode importar tudo), mas a aresta some do grafo.
- O provider e o teste percorrem o mesmo registro:
  - **Troca de conta**: remove todas as raízes `purge` e limpa os rascunhos. A fila do histórico declara
    `{ keep: "ADR-0018 §10: única cópia de um orçamento que não chegou" }`, e o motivo vira dado.
  - **Persistência**: só as raízes `persist: true` entram no blob (por `dehydrateOptions`).
    - **[Suposição a conferir nos tipos instalados]**: o nome do filtro é `shouldDehydrateQuery`. A página oficial
      cita só `dehydrateOptions`.
  - **Restauração (DEC-029)**: o `restoreClient` próprio percorre as consultas restauradas e aplica o
    `restoreSchema` da raiz.
    - Uma consulta que falhar é descartada ("sem cópia, nunca dado inventado").
    - Uma raiz que ninguém registrou também é descartada (**negar por padrão**).
    - O plano corrompido ou forjado vira "sem resposta", **nunca** Premium, com teste próprio (TF-31b).
- **Isolamento entre contas (FR-309)**: a garantia principal continua sendo o `uid` na chave, aplicado em
  `useAppQueryOptions`. A restauração acontece antes de o Firebase dizer quem está logado, e a chave impede a conta B
  de ler o que veio da conta A. A remoção na troca de conta é a segunda camada.
- **Invalidação entre domínios** (o kit invalida os produtos): declarada **uma vez** no `orval.config.ts`
  (`mutationInvalidates`), sobre as chaves geradas, que moram em `shared/api` **[medido na homologação, TF-02f]**. Some
  a chave de produtos copiada em `use-bom.ts`. O TF-30 dizia "o kit usa a chave de produtos do registro de
  `entities`", mas isso exigiria importação cruzada entre entidades; a chave gerada em `shared` resolve sem ela.
- **O que continua à mão, por decisão**:
  - a fila offline (ADR-0018);
  - exportar PDF/CSV como mutação (DEC-054);
  - o catálogo de tarifas: consulta com a semente como valor inicial e persistida, agora em `entities/pricing/api`.

**Nomes das operações**: o `operationId` legível no backend (TB-06e) vem **antes** do piloto. Mudar nomes depois
reescreveria tudo de novo.

### 4. Stores (ARQ-03 §5, ARQ-06 leitura 3)

- **Dado do servidor**: só o React Query, atrás do `model/` do domínio.
- **Rascunho e estado de tela**: Zustand, em `entities/<domínio>/model/*-store.ts` (rascunho do domínio) ou em
  `features/<x>/model/` (estado de uma ação).
  - O rascunho persistido entra no registro para ser limpo na troca de conta.
  - O "alterado" é a comparação rascunho × salvo, feita por função de `lib/`, o padrão por assinatura do DEC-115 (fecha
    o TF-18e).
- **Estado só visual** (aberto/fechado, aba, item em foco): `useState` no componente é permitido (ARQ-06 leitura 4).
- **As 7 stores de hoje [medido]**:
  - ficam em `shared`: tema, menu, toasts, sessão e expiração de sessão (infraestrutura);
  - as duas de dispensa (`plausibility-dismiss-store`, `fee-seal-dismiss-store`) sobem para `entities/pricing/model`
    (TF-36a).
- **Sem Redux** nem terceira ferramenta.

### 5. Backend (TB-02b, TB-33a)

```
app/domain/<domínio>/
  wire.py      modelos do fio (In/Out) — saem dos routers
  rules.py     regras puras do domínio
  queries.py   acesso ao banco do domínio ("thin-selective repository", ADR-0004)
app/api/<x>.py só rota: Depends, status HTTP, chamada ao domínio
```

- **Domínios**:
  - `catalog`: filamento, impressora e produto. Recebe o `catalog_resolver.py` e o `naming.py`, que saem de `api/`;
  - `kits`: inclui a materialização do ADR-0017;
  - `scenarios`;
  - `history`: inclui o `owned_snapshot` e o renderizador de `services/quote_render.py`. Com isso, `app/services`
    deixa de existir, para não ter dois nomes para a mesma coisa (ARQ-06 leitura 2, ARQ-02);
  - `observations`;
  - `fee_catalog`: com o TB-30a, a rota passa a servir os bytes, e os 14 modelos ficam só para o contrato.
- **`app.billing` e `app.entitlement` ficam onde estão.** Eles já estão fora das rotas, e o ADR-0035 acabou de fixar
  caminhos dentro de `app.entitlement` (P7).
- **Regra única e mecânica**: nenhuma classe Pydantic é **definida** em `app/api/`. Isso vale também para o
  `EntitlementView` e o `CurrentUser`, que vão para `app/entitlement/wire.py` e `app/domain/account/wire.py`. A emenda do
  ADR-0035 que adiciona `access`/`paidActive` faz isso no mesmo movimento.
- **A base `CamelModel`** sai de `app/errors.py` para `app/lib/wire.py`. O `app.lib` é folha e não importa nada de
  `app.*`; o Pydantic é externo. É um detalhe proposto, sem mudança de comportamento.
- **Mover não muda o contrato**: o nome de um esquema OpenAPI é o nome da classe, não o módulo. A prova da fatia é o
  `openapi.json` regenerado **idêntico byte a byte** (o guarda de drift), "pela forma", como no SC-709.
  - **[Suposição]**: nenhuma classe homônima em dois módulos, o que faria o FastAPI qualificar o nome. A conferência é a
    própria comparação do diff.
- **CRUD genérico (TB-33a)**: `app/domain/catalog/account_item.py`, junto com a base comum dos modelos (TB-16b). Como
  ele mexe nos modelos que o ARQ-07 vai redesenhar, **entra junto com a implementação do ARQ-07**, não antes (P9).

### 6. As guardas (onde mora cada uma, e a prova de que não é vazia)

Toda guarda nasce com **prova por mutação**: introduzir de propósito uma violação → `gate:all` vermelho → desfazer. A
prova fica registrada na evidência da fatia. Toda dívida usa o mesmo molde de catraca: **o teto é o número medido, o gate
falha se passar do teto e falha também se o teto ficar folgado** (o "aperta sozinho" decidido no TP-02d).

| # | Guarda | Onde mora | O que derruba o `gate:all` | Dívida hoje |
|---|---|---|---|---|
| G1 | **Componente burro** (ARQ-06) | `eslint.config.mjs`: bloco para `apps/web/src/**/*.tsx` (fora `app/`), com `no-restricted-imports` | `.tsx` importa `@3dprecify/pricing-core`, `@/shared/api/generated`, `@tanstack/react-query` ou `zod`; e, depois da F3, `@/entities/pricing/lib/**` (P8) | **29** (+12 com a extensão de preço) [medido] |
| G2 | **Só `entities/*/api` fala com o servidor** (ARQ-03) | mesmo arquivo, `no-restricted-imports` em `apps/web/src/**` fora de `entities/*/api/**` e `shared/api/**` | importar `@/shared/api/generated` (valor **ou** tipo), ou `apiFetch`/`apiFetchFile` do transporte | **31** + 1 [medido] |
| G3 | **React Query só na camada de dados** | mesmo arquivo | `@tanstack/react-query` fora de `entities/*/{api,model}/**`, `shared/api/**` e `app/` | **3** [medido] |
| G4 | **Entrada pública do domínio** | mesmo arquivo, `no-restricted-imports` por padrão de caminho | importar `@/entities/*/api/**` ou um arquivo fora de `model/`/`lib/`/`@x/` de outro slice | a medir quando os segmentos existirem (hoje 0 segmentos) |
| G5 | **Casts proibidos** (TF-18b, TF-20d, TF-24e) | `no-restricted-syntax` (seletor de `TSAsExpression` aninhado) | `as unknown as` | **10** em 8 arquivos [medido] |
| G6 | **`shared` não conhece domínio** (TF-36a) | `no-restricted-imports` em `shared/**` | `shared` importa `pricing-core` ou `@/shared/i18n` de domínio | a medir. Hoje `shared/lib/decimal-leaf.ts` e `shared/fee-catalog/*` importam `pricing-core` [medido]. **`shared/billing` é exceção declarada** (ADR-0035, aceito) |
| G7 | **Store só com rascunho** | `no-restricted-imports` em arquivos que importam `zustand` | uma store importar `@/shared/api/generated` ou `entities/*/api` (um indicador; a revisão cobre o resto) | 0 [medido] |
| G8 | **Camadas num arquivo só** (TP-02c) | `tooling/fsd-layers.cjs`, lido por `eslint.config.mjs` e `.dependency-cruiser.cjs` | (estrutural) mutação: inverter duas camadas no arquivo → os dois vermelhos | — |
| G9 | **Registro de dados do usuário** (TF-13h) | `app/user-data-registry.test.ts` | toda entidade com `api/` sem `model/user-data.ts`; raiz de consulta gerada sem dono no registro; depois da troca de conta, sobra consulta fora do `keep` | 0 depois da F2 |
| G10 | **Rota não importa rota** (TB-02b) | `backend/pyproject.toml`: contrato `independence` com `modules = ["app.api.*"]` (aceita curinga **[verificado]**) | qualquer import entre rotas | 3 rota→rota + 7 rota→domínio-em-`api` + 1 ciclo [medido]; nasce verde com a fatia B1 |
| G11 | **Domínio não sobe para rota** | contrato `layers`: `app.api → app.domain → app.models` (substitui `api → services → models`) | `app.domain` importa `app.api` | — |
| G12 | **Sem ciclo entre domínios do backend** | contrato `acyclic_siblings` sobre `app.domain` **[verificado que o tipo existe na documentação estável; suposição: existir na 2.12 instalada]**; alternativa: `layers` com a ordem `history → scenarios → kits → catalog` | `kits` ⇄ `catalog` em ciclo | — |
| G13 | **Nenhum modelo do fio em rota** | `backend/tests/test_architecture.py`: percorre `app.api.*` e procura subclasse de `BaseModel` definida ali | classe Pydantic definida em `app/api/` | **52** [medido]; 0 depois da B1 |
| G14 | **Duplicação** (ARQ-02) | jscpd (versão fixada na raiz) sobre `apps/web/src`, `apps/web/tests`, `packages/*/src`, `backend/app` e `backend/tests`, excluindo o gerado e as migrações; passo próprio no `gate:all` | percentual acima do teto (`--threshold`, que mede a árvore inteira **[verificado]**); teto folgado demais (conferido pelo `repo-audit` no relatório JSON) | linha de base na F0 |

**Mecanismo da dívida no ESLint**: as **supressões em massa** nativas (`eslint --suppress-rule`, arquivo
`eslint-suppressions.json` versionado) **[verificado]**:
- uma supressão que deixou de ocorrer **derruba** a execução até ser podada (`--prune-suppressions`), então a lista só
  encolhe sozinha **[verificado]**;
- o que a ferramenta não impede é **acrescentar** supressão à mão. Para isso, o `packages/repo-audit` guarda o total por
  regra e falha se ele subir.

No import-linter, o mesmo papel é do `ignore_imports` com alerta de ignore sem uso (`unmatched_ignore_imports_alerting`)
**[verificado que a opção existe; suposição: o nível padrão na 2.12]**.

**jscpd**:
- a versão 5 é um binário em Rust, e a 4 (TypeScript) segue mantida como `jscpd@4` **[verificado]**;
- a 5 cita suporte a Python, o que permite **uma** ferramenta para o front, o back e os testes;
- **[Suposição]**: a forma de instalar a 5 por pnpm, os nomes exatos de `--min-tokens`/`--ignore` na versão fixada e o
  tempo de execução. Medir na F0 antes de ligar.
- O aviso no terminal do `pnpm dev` (canal do TF-01) vira um resumo de uma linha na subida, **se** a medição mostrar
  que custa poucos segundos. Caso contrário, fica só no `gate:all`.

### 7. Ordem de migração (fatias pequenas; a dívida medida só diminui)

Cada fatia: um PR, `gate:all` + e2e, a contagem de dívida **menor ou igual** à da anterior (as guardas acima falham se
subir), e a entrega sai como **CORREÇÃO DECLARADA** (o dono homologa no produto rodando).

| Fatia | Conteúdo | Por que nesta ordem | Opus? |
|---|---|---|---|
| **F0 — linha de base** | jscpd medido e ligado (G14); G1, G2, G3, G5 e G7 ligados com supressões; G8 (TP-02c); G13 escrito com os 52 como dívida | congela a dívida **antes** de mover qualquer coisa, para que toda fatia seguinte seja medida contra ela | não |
| **F1 — o mecanismo** | `operationId` legível (TB-06e); Orval com formatador, `tags-split` e pasta própria (TF-02a/c/d); `includeHttpResponseReturnType: false`; `query-policy`, `persister` e o tipo do registro; `PersistQueryClientProvider` com o registro vazio (persiste nada) | o persistidor entra **desligado**; os 5 caches à mão seguem funcionando, e os domínios migram um a um | não |
| **F2 — piloto: kits** | `entities/bom` no molde (`api`/`model`/`lib`), hooks gerados, registro, `bom-cache.ts` apagado, invalidação dos produtos declarada; linhas antes/depois medidas | **confirma o TF-02f**: é a menor entidade com CRUD completo e com a invalidação entre domínios, e não depende do domínio de preço. O compositor (`useKitComposer`, TF-18c) **não** entra aqui, porque depende da F3 | não |
| **F3 — preço** | `entities/pricing` com tarifas, plausibilidade e dispensas; o mapeamento que aceita valores (somem os 2 `ProductOut` falsos); o catálogo de tarifas como consulta única (TF-38a); G1 estendido a `entities/pricing/lib/**`; G6 ligado | destrava o ARQ-06 em 17 `.tsx` e o compositor de kit; vem logo depois do piloto porque usa o mesmo mecanismo | **sim** |
| **F4 — catálogo** | `entities/catalog` no molde; o molde de escrita (10 vezes) vira hooks gerados; observação de preço; o seletor do TF-17b | o maior CRUD; depois do piloto, já com o mecanismo provado | não |
| **F5 — simulação** | `entities/scenario`; o tipo do documento (TF-32a) | o documento é payload do domínio de preço | **sim** (formato do documento) |
| **F6 — histórico** | `entities/history`; `keep` da fila; "o histórico mudou" numa entrada só (TF-35c); `isStuck` (TF-19b); a validação do documento congelado na leitura (TF-34a) | o mais arriscado (fila offline, ADR-0018), por isso depois que o molde amadureceu | **sim** (documento congelado) |
| **F7 — plano e conta** | `entities/user` com assinatura e checkout; o cache do plano no persistidor, com o teste do DEC-029 | **depois** da implementação do ADR-0035, que muda o mesmo contrato (`GET /entitlement`). Duas mudanças no mesmo arquivo, em PRs separados | não |
| **F8 — compositor e telas** | `useKitComposer` (TF-18c), rascunho do kit em Zustand (TF-18d/e), páginas só compondo; a dívida do G1 tende a zero | precisa de F2 + F3 | o que tocar preço |
| **B1 — backend: mover** (paralela às F) | `app/domain/*`; os 52 modelos, `catalog_resolver`, `naming` e `owned_snapshot` saem de `api/`; `services` absorvido; G10, G11, G12 e G13 nascem verdes; `openapi.json` idêntico | mecânica e com prova por forma; independente do front | **sim** nos modelos de produto/kit/simulação/snapshot (payloads), mesmo sem mudar forma |
| **B2 — CRUD genérico** | TB-33a + TB-16b + TB-59c | junto do ADR e da implementação do ARQ-07, que mexe nos mesmos modelos (P9) | sim (com ARQ-07) |
| **T — testes** (qualquer momento, cedo de preferência) | `apps/web/tests/support/` (TF-43b, com o "dar Premium" do TF-43a), `backend/tests/support/` (TB-54d), `src/test-support/` (TF-36b) | baixa a linha de base do jscpd e mata uma família de vermelho intermitente | não |

## Consequences

- **Positivas**:
  - cada domínio passa a ter **um** lugar onde se lê e se altera, e as telas passam a só compor;
  - a regra de "não vazar dado entre contas" mora num lugar só (`useAppQueryOptions` + o registro), e um domínio novo
    que esquecer de se registrar **derruba o gate** em vez de vazar com os testes verdes (TF-13h);
  - os 5 caches à mão, as 29 verificações de status mortas e as chaves copiadas deixam de existir;
  - no backend, o ciclo `catalog_resolver ⇄ products` acaba por construção, e as rotas encolhem;
  - a dívida das três regras fica **contada** e só pode cair.
- **Negativas e trocas aceitas**:
  - é uma reorganização grande (8 fatias de front, 2 de back, 1 de testes), e quatro delas pedem opus;
  - o persistidor troca 5 armazenamentos por chave por **um** blob. O Histórico inteiro dentro dele pode pesar
    **[suposição: medir o tamanho na F6; se pesar, persistir só a primeira página]**;
  - as guardas de import são **indicadores**: lógica escrita sem import (contas em `useMemo`) continua cabendo num
    componente, e a revisão continua necessária;
  - o registro por `import.meta.glob` tira essas arestas do grafo de dependências.
- **Emendas que este ADR dispara (quando aceito)**:
  - ADR-0004: os segmentos `model/lib/api`, `app/domain` e o fim de `app/services`;
  - ADR-0018: a fila declarada `keep` no registro e fora do persistidor;
  - ADR-0010: o catálogo de tarifas em `entities/pricing`, persistido pelo mecanismo comum, com a semente como valor
    inicial;
  - ADR-0035: o `EntitlementView` sai de `app/api/entitlement.py`, e `useFeatureAccess` mora em
    `entities/user/model/`;
  - a especificação 002 (FR-C4.1) e o A8 ganham uma Clarification datada: os hooks gerados passam a ser usados.
- **Seção "onde isso vive no código"** (`PADRAO_DE_COMENTARIOS.md`): entra quando os símbolos existirem, como no
  ADR-0035 (o `repo-audit` derruba ponteiro para símbolo inexistente).
- **Fora deste ADR**: o índice `docs/adr/README.md` precisa da linha do 0036. Não foi alterado, por instrução desta
  tarefa.

### 8. Fronteiras com os outros ARQ

- **ARQ-01 (ADR-0035)**:
  - a **tabela** de acesso e `featureAccess` seguem em `shared/billing`, que é a exceção declarada da G6;
  - `useFeatureAccess` é o "getter" do domínio plano em `entities/user/model`;
  - a barreira de ação continua sendo a ausência do handler, e o componente só recebe o modo.
- **ARQ-04**: o bloco de lint dos `.tsx` (G1) é o mesmo lugar onde as regras de estilo do ARQ-04 vão morar. Este ADR não
  decide estilo.
- **ARQ-05**:
  - os **comandos** de `model/` (front) e as funções de `app/domain` (back) são o lugar natural de emitir os eventos
    `<domínio>.<ação>.<resultado>`. O componente nunca loga;
  - o catálogo de eventos e os ids são do ADR do ARQ-05.
- **ARQ-07**:
  - este ADR decide **onde o código mora e por onde se acessa**;
  - o ARQ-07 decide **a forma do dado**: referência no lugar de cópia, a super-tabela "item precificável", o Objeto de
    Valor do avulso, o `deleted_at`;
  - a B1 só **move** o `catalog_resolver`, e o ARQ-07 reescreve a semântica dele;
  - o CRUD genérico (B2) espera o ARQ-07;
  - no front, o tipo do domínio é apelido do tipo do fio, então, quando o ARQ-07 mudar o fio, os tipos acompanham pela
    regeneração.
- **ARQ-08**: a assinatura no front desce para `entities/user`. As regras de estado e o admin são do ARQ-08, e
  `app.billing` não se move.

## Perguntas para o dono

- **P1 — Opção.** B (módulo por domínio com o React Query como única store do servidor), A (só as guardas), C (store
  espelho) ou D (pacotes)?
  - **Recomendo B.** É a única que dá destino à dívida e executa o que a etapa 1 já decidiu (1b, TF-13h, TF-18b, TF-30,
    TF-36a, TF-38a, TB-02b).
- **P2 — Escopo.** Este ADR **absorve** o "ADR do TF-02f/1b" (hooks gerados, persistidor, registro), em vez de existir um
  ADR separado?
  - **Recomendo absorver.** O formato do módulo de domínio depende da camada de dados, e o TF-13h, o TF-30 e o TF-31 já
    pediam "o mesmo ADR". Separar criaria dois ADRs que só fazem sentido juntos.
- **P3 — Recorte dos domínios.** (a) Filamento, impressora, produto e observação de preço formam **um** módulo
  (`entities/catalog`)? (b) O catálogo de tarifas mora **dentro** de `entities/pricing` (o TF-36a deixou a escolha ao
  ADR)?
  - **Recomendo sim nas duas.** Separar exigiria importação cruzada entre entidades nos dois casos, e todo consumidor
    medido das tarifas é cálculo de preço.
- **P4 — Importação cruzada entre entidades.** Permitir a notação `@x` do FSD (`entities/A/@x/B.ts`), **só para
  tipos**?
  - **Recomendo sim, só tipos, contada pela G4.** O primeiro caso conhecido é o tipo do marketplace no documento da
    simulação. Sem ela, o caminho é a tipagem estrutural, que resolve a maioria dos casos, mas não todos.
- **P5 — Entrada pública sem barril.** A entrada de um domínio são os arquivos de `model/` e `lib/`; o `api/` é interno
  (G4), e não existe `index.ts` (ADR-0004, graphify).
  - **Recomendo sim.** O `shared/ui/index.ts` fica como exceção deliberada (a vitrine do design system).
- **P6 — Leitura do ARQ-02.** "Vai para o `shared`" = para a **camada mais baixa que tem o conhecimento necessário**:
  genérico em `shared`, domínio em `entities/<d>`. No TF-17b: o visual em `shared/ui` por parâmetro, e o
  `applyFilament`/`applyPrinter` em `entities/pricing/lib`.
  - **Recomendo sim.** É o que o TF-36a exige ("`shared` não conhece domínio").
- **P7 — Backend: nome e fronteira.** `app/domain/<domínio>/{wire,rules,queries}.py`; `app/services` absorvido
  (`quote_render` vai para `domain/history`); `app.billing` e `app.entitlement` ficam onde estão; **nenhum** modelo
  Pydantic definido em `app/api/` (G13).
  - **Recomendo sim.** O contêiner único deixa os contratos com curinga, e um domínio novo cai nas regras sem editar lista
    (a lição do TB-02a).
- **P8 — A guarda do componente.** (a) "Componente" = arquivo `.tsx`, e hook e regra moram em `.ts`? (b) Além dos 4
  módulos do ARQ-06, proibir também `apiFetch`/`apiFetchFile` e, depois da F3, `entities/pricing/lib/**` (o furo dos 12
  `.tsx`)?
  - **Recomendo sim nos dois.** Sem o (b), metade da lógica de preço chega ao componente por um caminho que a guarda não
    vê.
- **P9 — Ordem.** Piloto nos **kits** (confirma o TF-02f), preço logo depois (opus), plano e conta só depois do ADR-0035
  implementado; a B1 (mover o backend) em paralelo; o CRUD genérico (TB-33a) **junto do ARQ-07**, não antes.
  - **Recomendo esta ordem.** O único ajuste ao TF-02f: o compositor de kit (TF-18c) sai do piloto, porque depende do
    domínio de preço.
- **P10 — O mecanismo da dívida.** Supressões nativas do ESLint mais um total por regra no `repo-audit`; `ignore_imports`
  no import-linter; o `--threshold` do jscpd com o teto que aperta sozinho.
  - **Recomendo sim.** É o molde de catraca que a casa já usa (`max-lines`, TP-02d), sem ferramenta nova além do jscpd.

## Decisão do dono (2026-12-08)

Aceito como recomendado (o dono: "como você sugere"), P1–P10:
- **P1 — Opção B**; **P2** — este ADR é também o do TF-02f/1b (persistidor), sem ADR separado; **P3** — catálogo como
  um módulo só e tarifas dentro de `entities/pricing`; **P4** — notação `@x` só para tipos, contada pela guarda;
  **P5** — entrada pública sem `index.ts`, `api/` interno (ADR-0004); **P6** — "vai para o `shared`" = "para a camada
  mais baixa que tem o conhecimento necessário"; **P7** — backend em `app/domain/<d>`, `app/services` absorvido, nenhum
  modelo Pydantic definido em `app/api/`; **P8** — "componente" = `.tsx`, e a guarda proíbe também `apiFetch`/
  `apiFetchFile` e, depois da F3, `entities/pricing/lib` direto (fecha o furo das 17 telas); **P9** — a ordem de
  migração F0–F8 + B1/B2/T como está; **P10** — dívida congelada pelas supressões nativas do ESLint (total no
  `repo-audit`), pelo `ignore_imports` do import-linter e pelo limite do jscpd, que só pode diminuir.
- As F0–F8 são o trilho de ESTRUTURA dentro do plano de desenvolvimento (que ainda será montado depois da etapa 2 e da
  Rodada 1), não o plano de implementar todos os pontos da homologação.
- Medição pendente: a duplicação real (jscpd) não foi medida na escrita deste ADR — o `arquiteto` não tem terminal e a
  execução do `pnpm dlx jscpd` em memória foi negada pelo modo automático; é o primeiro passo da F0.
- Ajustes registrados nas decisões da fase 1: TF-30/TF-31a (o mecanismo do registro mora em `shared/api`; cada domínio
  declara a sua parte) e TF-36a (`shared/billing` como exceção declarada, pela tabela do ADR-0035).

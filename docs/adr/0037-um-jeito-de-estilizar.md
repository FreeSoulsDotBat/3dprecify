# ADR-0037: Um jeito de estilizar — aparência só no design system, layout no Tailwind com o tema do DS (ARQ-04)

- **Status**: Accepted (2026-12-08 — o dono respondeu as perguntas P1–P13; ver "Decisão do dono" no fim)
- **Date**: 2026-12-08
- **Deciders**: Jonatan (owner) + arquiteto
- **Origem**: ARQ-04 (TF-23d), com os complementos TF-29b, TF-41b e TF-42a (`docs/homologacao/tecnica/README.md`)
- **Pontos que alimentam**: TF-01 (guarda de uso de token, canal do terminal), TF-13b, TF-14d, TF-15f, TF-17d, TF-19g,
  TF-21f, TF-23a, TF-23d, TF-26g, TF-26h, TF-29b, TF-29d, TF-41b, TF-41c (`cx()`, pilha do `Card`), TF-42a, TF-42c,
  TF-42d · TP-02e (o `prettier-plugin-tailwindcss` sai; "o ARQ-04 decide o estilo")
- **Relaciona**: ADR-0007 (DS `tf-*` cabeado em Radix, não a pele de utilitários do shadcn) · ADR-0032 (uma classe
  `tf-*`, um arquivo dono; anel de foco removido) · ADR-0036 (o bloco de lint dos `.tsx`, a G1, o mecanismo de dívida
  da P10 e o trilho F0–F8) · ADR-0004 (FSD-Lite)
- **Fronteiras**: aparência **nova** (vem das pranchetas do Claude Design, handoff `docs/design/handoff-019/`, com o
  `designer-ux`); o anel de foco (decidido: nenhum, exceção explícita ao WCAG 2.4.7, **não reaberto aqui**); o tamanho
  de tela nos testes (TF-44a); a cor da marca no manifesto (TF-06c); a árvore única do shell (TF-13a)

> **Convenção deste ADR.** **[medido]** = lido no código em `019-polish` @ `beb7031`, em 2026-12-08, por busca exata
> (Grep/Glob) e leitura. Nada foi executado: o `arquiteto` não tem terminal. Cada número diz como foi contado.
> **[verificado]** = conferido na documentação oficial ou no registro do npm em 2026-12-08. **[suposição]** = conclusão
> não conferida, que precisa ser medida antes de virar código. O que não tem marca é proposta deste ADR.

## Context

**A regra do dono (ARQ-04, 2026-12-07)**:
1. **Aparência** (cor, tipografia, borda, sombra) vem **só** das classes do design system.
2. **Posição e espaçamento** podem usar os utilitários do Tailwind, como o ADR-0007 já prevê.
3. **Proibidos por lint**: `style={{…}}`, objetos de estilo em JS e o Tailwind arbitrário com variável. Exceção só
   escrita, quando inevitável (por exemplo, uma largura calculada em tempo real).
4. A guarda de uso de token do TF-01 cobre o que sobrar; os avisos também saem no terminal do `pnpm dev`.

**Complementos decididos (2026-12-07)**, que este ADR cumpre e não contraria:
- **TF-29b**: o DS ganha os primitivos de texto que faltam (Legenda, Rótulo, Kicker, Título de cartão). Os 8 objetos de
  `form-styles.ts` e a cópia do kicker do Catálogo saem. É pré-requisito da lint.
- **TF-41b**: a `Plist` corrigida (`aria-pressed`/`aria-current`) e usada; o `Ornament` sem uso sai; lint proíbe usar
  fora do DS as classes de uma peça que existe. A tela usa o componente, não a classe.
- **TF-42a**: o `@theme` do Tailwind v4 passa a ter as escalas do DS, com os padrões do Tailwind **zerados**, **só** para
  espaçamento, tamanhos de layout e pontos de corte (lista única, resolve o TF-29d). Cor, tipografia, borda e sombra
  **não** entram: seguem só por `tf-*` ("sem um sexto jeito de estilizar").
- **TF-01**: os nomes de token quebrados são trocados; nasce a guarda de uso ("todo `var(--x)` usado precisa existir nos
  tokens ou ter fallback"); o canal do terminal (plugin do Vite em desenvolvimento, nada no build de produção). **SCSS
  continua fora.**
- **TF-29d/TF-13b/TF-26g**: uma lista única de cortes de tela no `shared`; um detector só de faixa de layout.
- **TF-41c**: uma `cx()` no lugar das cópias; o `Card` ganha prop de pilha.
- **TF-42c/d**: `base.css` em `@layer base`; um utilitário só de leitor de tela (`sr-only`; `.tf-vh` sai).

**Critério do dono**: o mais simples que não traga dor de cabeça lá na frente.

**Restrições que não se negociam**:
- **Constituição VIII**: estrutura e padrões são decididos com o dono. As perguntas do fim são bloqueantes.
- **ADR-0007/0032**: o DS é `tf-*` em CSS, uma classe por arquivo dono, importado pelo `.tsx` que a usa. Este ADR não
  troca a pele; decide **onde** cada tipo de estilo pode morar e **como a máquina cobra**.
- **Copy e visual** vêm das pranchetas (handoff do 019). Este ADR não decide aparência nova. Onde a migração mudar um
  pixel, a fatia declara e mede (ver §9).
- **Sem anel de foco** (decisão do dono, 25/08, reafirmada 27/08). Nenhuma guarda deste ADR toca `:focus-visible`.

**Por que o problema é estrutural [medido]**:
- Não existe `@theme`. O Tailwind usa a escala padrão dele, e os tokens do DS só entram por valor arbitrário
  (`text-[var(--text-muted)]`). Resultado: duas escalas com os mesmos nomes (`text-sm` do Tailwind = 14px; `--fs-sm` do
  DS = 13px).
- O DS não tem primitivo de texto. Cada feature inventou o seu: objetos `CSSProperties`, utilitários, `style` em linha.
- As guardas que existem (`token-parity`, `tf-class-uniqueness`, `prancheta-devices`) protegem **definições**. Nenhuma
  confere **usos**: nem `className`, nem `style`, nem `var(--x)`.

## Inventário [medido]

Caminhos relativos a `apps/web/src/`. "Produção" = `.tsx` que não é `*.test.tsx`. Base: **224 `.tsx`**, dos quais **94
são teste** e **130 são produção**; **24** de produção estão em `shared/ui` (o DS) e **106** fora dele.

### 1. Os cinco jeitos, contados

| Jeito | Onde | Quanto | Como contei |
|---|---|---|---|
| Classe `tf-*` do DS | todo o app | (o jeito certo) | — |
| Utilitário Tailwind de **layout/espaçamento** | **≈74** `.tsx` de produção fora do DS | ≈298 ocorrências (incluindo teste) | Grep de famílias de layout (`flex`, `grid`, `gap-N`, `p*-N`, `m*-N`, `w-`, `h-`, `items-`, `justify-`, `truncate`, `sr-only`…) entre aspas/espaço; aproximado: pode ter falso positivo em texto |
| Utilitário Tailwind de **aparência** | **21** `.tsx` | **68** de tipografia (`text-sm` 36, `text-xs` 16, `text-base` 1, `font-medium`/`font-semibold` 15) + **7** de borda/opacidade (`border`, `border-t` ×2, `border-b`, `border-0` ×2, `opacity-60`) | Grep `-o` das famílias; zero utilitário de cor por nome (`text-red-500` etc.: **0**) |
| Tailwind **arbitrário** | **20** `.tsx` | **49**: 47 com variável (42 `text-[var(--…)]`, 4 `border-[var(--…)]`, 1 `rounded-[var(--radius-card)]`) em 19 arquivos + 2 de layout sem variável (`flex-[3]`, `flex-[2]` em `other-cost-row.tsx`) | Grep `-o` de `[a-z]+-\[[^\]]*\]` (45 linhas, 2 delas com dois valores) |
| `style={…}` em linha | **27** `.tsx` (25 fora do DS) | **65** | Grep `style=\{` (tabela 3) |
| Objeto de estilo em JS (`CSSProperties`) | **2** módulos: `features/calculator/form-atoms/form-styles.ts` (8 objetos) e `features/catalog/catalog-panel-styles.ts` (3) | **11** objetos, consumidos por **20** `.tsx` | Grep dos 11 nomes; o `captionText` está escrito **duas vezes, idêntico**, um em cada módulo (caso ARQ-02) |

### 2. Fatos que valem destaque

- `pages/bom/bom-summary-panel.tsx:102` — `border-[var(--border)]`: `--border` não existe, e no Tailwind isso vira cor de
  borda inválida (TF-01, ainda aberto).
- `features/bom/channel-rollup.tsx:30` — `border-[var(--border-soft,transparent)]`: o nome não existe e o fallback
  `transparent` esconde o erro (TF-23a). **Um fallback escondeu um nome errado** — isto pesa na P10.
- Os utilitários de tipografia mapeiam para tokens **por valor, não por nome**: `text-xs` = 12px = `--fs-caption`;
  `text-sm` = 14px = `--fs-body-sm` (não `--fs-sm`, que é 13px); `text-base` = 16px = `--fs-base`; `font-semibold` = 600
  = `--fw-semibold`. **Mas a entrelinha muda**: o Tailwind 4 põe a entrelinha junto (`text-xs` → `calc(1 / 0.75)` =
  16px; `text-sm` → `calc(1.25 / 0.875)` = 20px) **[verificado]**, e a legenda do handoff usa `--lh-normal` (1,5 →
  18px em 12px) (`tf-components.css`, `.tf-field__hint`).
- **Colisão de nomes escondida**: os tokens do DS `--radius-*`, `--tracking-*` e `--font-*` (em `:root`, fora de camada)
  têm os mesmos nomes dos namespaces de tema do Tailwind. Um `rounded-md` hoje leria 14px do DS, não os 6px do Tailwind
  **[suposição forte: `:root` sem camada vence a camada `theme`]**. **Zero usos hoje** [medido], então não há defeito
  vivo; o `@theme` zerado fecha a porta.
- E os tokens de cor do DS `--text-muted`, `--text-body`, `--text-strong`, `--text-link` estão no namespace `--text-*`,
  que no Tailwind é **tamanho de fonte** **[verificado]**. Registrá-los no `@theme` como estão criaria utilitários de
  tamanho de fonte com valor de cor. É mais um motivo, além da decisão do TF-42a, para cor ficar fora do `@theme`.

### 3. `style={…}` por finalidade (65 ocorrências)

| Finalidade | Quanto | Onde (exemplos) | Destino |
|---|---|---|---|
| Objeto de estilo JS (`style={captionText}`, `{...sectionLabel}`) | **41** | `features/calculator/form-*` (13 arquivos), `features/catalog/catalog-panel-{dense-table,master-detail,mobile-list}.tsx`, `pages/calculator/{calculator-page,catalog-picker-card}.tsx`, `pages/catalog/product-page-identity-section.tsx`, `widgets/bom-line-editor/bom-line-editor.tsx` | primitivo `Text` (§3) |
| Tipografia/cor literal | **7** | `features/auth/sign-in-screen.tsx:54,80`, `features/billing/plan-panel.tsx:224`, `features/calculator/form-molecules/machine-cost-readout.tsx:39,49`, `pages/account/account-page.tsx:166,172` | `Text` |
| `margin: 0` | **7** | `pages/privacy/privacy-page.tsx` (6), `sign-in-screen.tsx:51` | sai **[suposição: o preflight do Tailwind 4 já zera a margem de todo elemento — medir antes de apagar]** |
| `textAlign` | **3** | `catalog-panel-dense-table.tsx:48,51`, `marketplace-section.tsx:102` | utilitário `text-right`/`text-center` (layout de texto, permitido) |
| Layout estático | **2** | `machine-cost-readout.tsx:36` (`flexWrap`), `widgets/session-expiry-banner/session-expiry-banner.tsx:21` (`sticky`, `top`, `zIndex`) | utilitários de layout |
| Rotação de ícone | **2** | `features/calculator/fee-seal.tsx:94,190` | prop do `Icon` ou classe do DS |
| **Valor de tempo de execução** (a exceção legítima) | **3** | `cost-proportion-bar.tsx:31` (largura % e cor por linha), `shared/ui/breakdown-row.tsx:50` (cor do ponto vinda do dado), `shared/ui/ornament.tsx:25` | propriedade customizada `--_nome` (§4) |

### 4. Classes de primitivo do DS usadas fora de `shared/ui` (o alvo da lint do TF-41b)

Os primitivos foram listados lendo os seletores-raiz de `shared/ui/*.css` (26 raízes: `tf-alert`, `tf-badge`, `tf-brow`,
`tf-btn`, `tf-card`, `tf-dialog`, `tf-empty`, `tf-field`, `tf-inputwrap`, `tf-input`, `tf-frozen`, `tf-icon`,
`tf-infotip`, `tf-logo`, `tf-aviso`, `tf-grafismo`, `tf-plist`, `tf-price`, `tf-segmented`, `tf-selectwrap`, `tf-select`,
`tf-spinner`, `tf-switch`, `tf-table`, `tf-toaster`, `tf-toast`). Depois, Grep `-o` em `.tsx` de produção fora do DS,
descontando comentários.

**21 `.tsx`, ≈75 ocorrências**, em seis famílias:

| Família | Arquivos | O que deveria ser |
|---|---|---|
| Moldura de campo à mão (`tf-inputwrap` + `<input className="tf-input">`) | **8**: `features/calculator/category-picker.tsx`, `features/catalog/{catalog-controls,catalog-panel-master-detail}.tsx`, `features/history/{quote-item-picker,record-snapshot-sheet}.tsx`, `features/scenarios/{rename-scenario-sheet,save-scenario-sheet}.tsx`, `pages/history/history-filter-bar.tsx` (3×) | `TextField` (TF-19g) |
| Link imitando botão (`tf-btn tf-btn--…`) | **5**: `pages/not-found/not-found-page.tsx`, `pages/history/{history-queue-banner,snapshot-detail-sync-alert}.tsx`, `shared/billing/teaser-upgrade.tsx`, `widgets/session-expiry-banner/session-expiry-banner.tsx` | `Button` que renderiza link (TF-14d, TF-19g, TF-21b) |
| Lista e tabela à mão (`tf-plist__…`, `tf-table__…`) | **4**: `features/catalog/{catalog-panel,catalog-panel-mobile-list,catalog-panel-master-detail,catalog-panel-dense-table}.tsx` | `Plist`, `Table` (TF-41b; hoje `Plist` tem 0 uso) |
| Cartão por classe (`tf-card`, `tf-card--interactive`) | **3**: `catalog-panel-master-detail.tsx` (2), `catalog-panel.tsx`, `pages/calculator/calculator-page.tsx` | `Card` |
| Partes internas de `Field` (`tf-field__aviso`, `tf-field__error`, `tf-field__label`) | **4**: `features/bom/bom-line-card.tsx`, `features/calculator/{category-picker,form-molecules/channel-fee-field,form-organisms/price-results}.tsx` | prop do `Field` |
| Modificador passado como `className` (`tf-badge--sm`) | **1**: `features/calculator/fee-seal.tsx` (4×) | prop `size` do `Badge` |

**No CSS**: **5 regras** em 2 arquivos de tela reescrevem as partes internas de um primitivo por seletor de contexto:
`features/bom/assembly-summary.css:26,40,50,56` (`.assembly-summary__pinned-prices .tf-price…`) e
`features/calculator/category-picker.css:87` (`.tf-inputwrap.category-picker--chosen`). O comentário do
`styles/tf-class-uniqueness.test.ts:35-38` **autoriza** isso hoje ("é uma feature estilizando o primitivo dentro do
próprio escopo"). Ver P9.

### 5. CSS fora do DS

- **53 `.css`** em `src`: **22** em `shared/ui`, **8** em `styles/` (global, base, 6 de tokens) e **23 fora do DS**
  (`app/` 1, `features/` 10, `pages/` 6, `shared/billing/` 2, `widgets/` 4), com **≈1.620 linhas não vazias**.
- Esses 23 declaram aparência: **69** declarações de tipografia (`font-size`, `font-weight`, `letter-spacing`,
  `text-transform`, `font-family`) em 16 arquivos e **108** de cor/fundo/borda/raio/sombra em 18 arquivos (Grep por
  propriedade no início da linha).
- A maior parte dessas classes **está no handoff** (`tf-components.css` tem as classes de tela `tf-catalog-*`,
  `tf-historico__*`, `tf-export*`, `tf-nav*`, `tf-topbar*`, `tf-page-*`, `tf-error*`, e até `category-picker__*`). Ou
  seja: no desenho do dono, "classe do design system" inclui as classes **de tela** da folha, não só os primitivos. Ver
  P2.
- **4 arquivos** definem classes sem o prefixo `tf-` (39 seletores): `features/bom/assembly-summary.css`,
  `features/calculator/{calculator-form,category-picker,fee-seal}.css`. A guarda de unicidade só olha `tf-*`, então
  essas escapam dela. Ver P11.
- Cores literais fora dos tokens: **zero** em TS/TSX; as do CSS já estão decididas no TF-01 (o `rgba` do `badge.css`
  vira o token idêntico; o `#c9a4ff` vira token de marca).

### 6. Pontos de corte: 8 valores, 10 lugares, nenhuma lista

| Valor | Onde |
|---|---|
| ≤425 (celular) | `app/app-shell.tsx:18` (`MOBILE_QUERY`, cópia do hook — TF-13b); comentário em `widgets/top-bar/top-bar.tsx:11` |
| ≤599 (menu forçado) | `shared/lib/use-is-wide.ts:7` |
| ≥640 | `widgets/top-bar/top-bar.css:72` |
| ≥768 | `shared/ui/toast.css:15` |
| ≥1024 | `shared/lib/use-is-wide.ts:10,13` (**dois nomes** para o mesmo valor); `features/calculator/calculator-form.css` (5 regras); `app/app-shell.css:80` |
| ≥1280 | `shared/lib/use-is-wide.ts:4`; `app/app-shell.css:92`; `pages/account/account-page.css:99`; `pages/bom/bom-page.css:15` |
| ≥1440 | `pages/history/history-page.css:202` |
| ≥1600 | `features/catalog/catalog-master-detail.css:45` |

- Total: **13 regras `@media`** em **8** CSS e **5 constantes** em **2** TS. **Zero** variantes responsivas do Tailwind
  (`sm:`, `md:`…) nos `.tsx`.
- 640 e 768 coincidem com o `sm`/`md` **padrão** do Tailwind **[verificado]**: parecem herdados, não decididos.
- Os testes e2e têm a sua própria lista de larguras (TF-44a), fora desta contagem.

### 7. Texto que deveria ser primitivo (TF-29b)

| Hoje | Quanto | Valores | Primitivo |
|---|---|---|---|
| `captionText` (2 cópias), `warnCaption`, `rowSummaryStyle`, `text-xs text-[var(--text-muted)]` | 4 objetos + 16 `text-xs` | `--fs-caption`, `--text-muted` (ou `--danger-text`) | **Legenda** |
| `sectionLabel` | 1 objeto, 5 usos | `--fs-sm`, `--fw-semibold`, `--text-strong` | **Rótulo** |
| `kickerLabel` + `.tf-catalog-md__kicker` (cópia proposital) | 1 objeto + 1 classe | `--fs-caption`, semibold, `0.06em`, maiúscula, muted | **Kicker** |
| `channelCardTitle` (+ `channelModality`), `rowNameStyle` | 2 objetos | `--fs-body-sm`, semibold, `--text-strong` | **Título de cartão** |
| `text-sm text-[var(--text-muted)]` e `text-sm` solto | 36 `text-sm` | 14px = `--fs-body-sm` | **5ª variante medida**: corpo pequeno (ver P3) |
| Tipografia literal em `style` | 7 | idem | a variante correspondente |

`gridCard` (grade de duas colunas) é **layout** e vira utilitário (`grid grid-cols-2 gap-3`). `proportionTrack` é a
trilha da barra de proporção, sem classe no handoff: vira primitivo visual do DS ou classe de tela, com a largura de cada
parte por propriedade customizada (§4).

### 8. Fatos do Tailwind 4 que moldam o desenho [verificado]

Instalado: `tailwindcss` e `@tailwindcss/vite` **^4.3.1** (`apps/web/package.json`); ESLint **^10.6.0** (raiz).
- Os namespaces do tema geram os utilitários: `--color-*`, `--font-*`, `--text-*`, `--font-weight-*`, `--tracking-*`,
  `--leading-*`, `--breakpoint-*`, `--container-*` (também `max-w-*`), `--spacing-*`/`--spacing`, `--radius-*`,
  `--shadow-*`, entre outros (tailwindcss.com/docs/theme).
- `--<namespace>-*: initial` remove um namespace; `--*: initial` remove o tema padrão inteiro, e "nenhuma classe
  utilitária padrão dirigida pelo tema" sobra (idem).
- Variável de tema que referencia outra variável deve usar `@theme inline` (idem).
- Pontos de corte: `--breakpoint-*: initial` zera os padrões; a documentação pede **uma unidade só** em todos, por causa
  da ordenação (tailwindcss.com/docs/responsive-design).
- `theme()` está **depreciado** (tailwindcss.com/docs/functions-and-directives). Variável CSS não funciona dentro de
  `@media`. Por isso a lista de cortes não pode ser só um token.
- `@reference` existe para usar `@apply`/`@variant` em folhas separadas (idem). **[Suposição]**: que o `@variant <corte>`
  funcione nos `.css` dos componentes importados pelo `.tsx`. Não é necessário no desenho recomendado.

## Options considered (≥3, per Constitution)

As quatro opções querem a mesma coisa: um jeito só de dar aparência. Elas diferem em **onde a aparência mora** e em
**quanto o Tailwind participa**.

### Option A — Só a lint, sobre o que existe
Ligar as proibições (`style`, objeto JS, arbitrário) com a dívida congelada, sem `@theme` nem primitivo novo.
- **Prós**: barato; começa amanhã; nenhuma tela muda.
- **Contras**:
  - a regra 1 fica **sem alternativa**: o TF-29b diz que o primitivo de texto é pré-requisito da lint. Sem ele, quem
    precisa de uma legenda não tem o que usar, e a dívida não tem para onde ir;
  - as duas escalas com o mesmo nome (TF-42a, OBRIGATÓRIA) continuam;
  - os 10 lugares dos pontos de corte continuam.
- **Escalabilidade**: ruim. Cada tela nova repete o dilema.
- **Confiança**: 20%.

### Option B — DS primeiro: `@theme` só de layout, primitivos de texto, lint e guardas com catraca ✅ recomendada
- **Aparência**: só em CSS com tokens, em classe do DS. Primitivo de `shared/ui` é usado **só pelo componente**; classe
  de tela do handoff mora no `.css` do slice dono (ADR-0032).
- **Texto solto**: o primitivo `Text` (Legenda, Rótulo, Kicker, Título de cartão e corpo pequeno).
- **Tailwind**: só layout e espaçamento, com o `@theme` zerado e preenchido pelo DS (espaçamento, larguras e cortes).
- **`style`**: só para passar valor de tempo de execução como propriedade customizada (`--_nome`).
- **Lint**: `eslint-plugin-better-tailwindcss` para as classes; ESLint nativo para `style` e `CSSProperties`.
- **Guardas** em teste para o que a lint não vê: classe de primitivo fora do DS, uso de token, forma do `@theme`, lista
  de cortes.
- **Prós**:
  - cumpre o ARQ-04 e os três complementos ao pé da letra, sem contrariar decisão tomada;
  - a migração é **neutra por valor** (mapeia pixel para token), exceto a entrelinha, que é declarada e medida;
  - um só jeito por tipo de estilo, e a máquina cobra cada um;
  - uma dependência nova só (`eslint-plugin-better-tailwindcss`), que serve exatamente ao TF-01 nos utilitários: com o
    tema zerado, uma classe que não existe vira erro em vez de silêncio.
- **Contras**:
  - toca ≈30 `.tsx` e 2 módulos de estilo, em fatias por área;
  - duas incógnitas a medir na E0/E1: os falsos positivos da `no-unknown-classes` e a convivência de `@theme` com
    `@theme inline`.
- **Escalabilidade**: a melhor. Uma tela nova tem um caminho para cada tipo de estilo, e as guardas que leem o DS se
  atualizam sozinhas quando um primitivo nasce.
- **Confiança**: 75%.

### Option C — Tailwind primeiro: todos os tokens no `@theme`, utilitários como pele
Registrar cor, tipografia, raio e sombra no `@theme` (`text-muted`, `rounded-card`) e encolher o CSS `tf-*`.
- **Prós**: o padrão de mercado do Tailwind; menos arquivos CSS.
- **Contras**:
  - **contraria a decisão do dono no TF-42a** ("cor, tipografia, borda e sombra não entram no `@theme`") e o ADR-0007
    (a pele é `tf-*`, não utilitário);
  - colide com o namespace `--text-*` (§2 do inventário);
  - cria o "sexto jeito" que o dono recusou.
- **Escalabilidade**: boa em geral, ruim aqui: dois sistemas de pele concorrendo.
- **Confiança**: 10%. Fica registrada só para constar.

### Option D — Só CSS: o Tailwind sai, inclusive do layout
Todo estilo em classes `tf-*`, com primitivos de layout (`Stack`, `Grid`) no lugar dos utilitários.
- **Prós**: literalmente um jeito; uma ferramenta a menos.
- **Contras**:
  - contraria a regra 2 do ARQ-04 e o ADR-0007, que liberam o Tailwind para layout;
  - ≈74 arquivos e ≈300 ocorrências de layout a reescrever, sem defeito nenhum a corrigir nelas;
  - primitivos de layout viram uma API paralela ao `className`.
- **Escalabilidade**: alta em uniformidade, baixa em custo.
- **Confiança**: 25%.

## Decision

**Opção B — aceita pelo dono em 2026-12-08** (P1). As respostas às perguntas estão em "Decisão do dono".

### 1. A regra: onde cada tipo de estilo pode morar

| O quê | Onde mora | Como se usa | Proibido |
|---|---|---|---|
| **Cor, tipografia, borda, raio, sombra, opacidade, fundo** | CSS com tokens `var(--…)`, em classe do DS: **(a)** primitivo em `shared/ui/<x>.css`; **(b)** classe de tela do handoff no `.css` do slice dono (ADR-0032, P2) | **(a)** só pelo componente (`<Card>`, nunca `className="tf-card"`); **(b)** pela classe, no próprio slice | utilitário do Tailwind, `style`, objeto JS, valor arbitrário, valor literal (cor, tamanho) fora de `styles/tokens/` |
| **Texto solto** (legenda, rótulo, kicker, título de cartão, corpo pequeno) | `shared/ui/text.{tsx,css}` | `<Text variant="caption" tone="muted">` | idem |
| **Espaçamento e layout** (display, flex, grid, gap, padding, margem, tamanho, posição, `z`, overflow, alinhamento de texto, `truncate`, `whitespace`, `sr-only`) | utilitário do Tailwind no `className` | escala do `@theme` (§2) | valor arbitrário |
| **Ponto de corte** | `@theme` `--breakpoint-*`, espelhado em `shared/lib/breakpoints.ts` | variante `<corte>:` no `className`; `@media` com valor da lista no CSS; `minWidth("wide")` no TS | literal fora da lista |
| **Valor de tempo de execução** (largura calculada, cor que vem do dado) | `style={{ "--_nome": valor }}`, consumido por uma classe do DS | a classe lê `var(--_nome)` | qualquer propriedade CSS real em `style` |
| **Tokens** | `styles/tokens/*.css` | `var(--token)` | — |
| **Base e resets** | `styles/base.css`, dentro de `@layer base` (TF-42c) | — | — |

"Aparência" inclui `opacity` e `background`, que o ARQ-04 não listou literalmente, mas que são pele, não posição.

### 2. O `@theme`

Fica em `styles/global.css`, logo depois de `@import "tailwindcss"`. Estado final (depois da E8):

```css
@theme {
  /* Zera TODO o tema padrão: cor, família, tamanho de texto, peso, entrelinha, espaçamento entre letras,
     raio, sombra, container, pontos de corte, easing, animação. Aparência não passa pelo Tailwind. */
  --*: initial;

  /* Pontos de corte — a lista única (§6). Literais: variável CSS não funciona em @media. px, como hoje. */
  --breakpoint-desktop: 426px;
  --breakpoint-menu: 600px;
  --breakpoint-split: 1024px;
  --breakpoint-wide: 1280px;
  /* + os que a P8 mantiver (640, 768, 1440, 1600) */
}

@theme inline {
  /* Espaçamento: a grade de 4px do DS (P7). p-3 = calc(var(--space-1) * 3) = 12px = --space-3. */
  --spacing: var(--space-1);

  /* Larguras de layout do DS: max-w-app, max-w-content. */
  --container-app: var(--app-max);
  --container-content: var(--content-max);
}
```

- **Entra**: `--spacing` (base), `--container-*` (as larguras de layout do DS) e `--breakpoint-*`. **Nada mais.**
- **Zera**: tudo o resto. `text-sm`, `font-semibold`, `rounded-*`, `shadow-*`, `text-red-500` deixam de existir. Com a
  `no-unknown-classes` (§5), escrevê-los vira erro.
- **Por que base multiplicadora e não escala nomeada** (P7): a grade do DS **é** de 4px (`spacing.css`: "4px base
  grid"), e o código usa hoje `gap-0.5` (3×) e `min-h-11` (2×, = `--touch-min` 44px), que uma escala nomeada quebraria.
- **[Suposição a medir na E1]**: `@theme` e `@theme inline` convivem no mesmo arquivo (a documentação mostra cada um
  sozinho); e nada além dos utilitários dependia do tema padrão (`--default-font-family` do preflight tem fallback, e o
  `body` já usa `--font-body`). A prova é o CSS gerado antes × depois.
- **4 usos dependem do `--container-*` padrão**: `max-w-sm` em `features/auth/sign-in-screen.tsx:46` e `max-w-md` em
  `pages/catalog/product-page.tsx:267,280` e `pages/privacy/privacy-page.tsx:10`. A largura certa vem da prancheta, não
  deste ADR. Se a prancheta pedir 384/448px, nasce um token de layout novo; se não, `max-w-app`.

### 3. Os primitivos de texto (TF-29b) e as peças que faltam

- **`Text`** em `shared/ui/text.{tsx,css}` (P3):
  - `variant`: `"caption" | "label" | "kicker" | "card-title" | "body-sm"` — Legenda, Rótulo, Kicker, Título de cartão
    e o corpo pequeno medido (36 usos de `text-sm`);
  - `tone`: `"body" | "muted" | "strong" | "danger" | "warning" | "success"`, só os tokens semânticos `*-text` que já
    existem (ADR-0007);
  - `as`: `"p" | "span" | "h2" | "h3" | "h4"`. A semântica do elemento é de quem chama; a aparência, do primitivo;
  - classes `tf-text`, `tf-text--<variant>`, `tf-text--<tone>`. **Os valores vêm do handoff** (`.tf-field__hint`,
    `.tf-catalog-md__kicker`, `.tf-alert__title`…), conferidos pelo `designer-ux`. Nenhum valor novo nasce aqui.
- **Peças que a migração precisa** (todas já decididas na fase 1):
  - `cx()` em `shared/lib` (TF-41c);
  - `Card` com `stack`/`gap` (TF-41c);
  - `Badge` com `size="sm"` (o `tf-badge--sm` passado como `className` no `fee-seal`);
  - `Button` que renderiza link (TF-14d, TF-19g, TF-21b);
  - `Plist` corrigida (TF-41b); `Ornament` sai (TF-41b);
  - `Icon` com rotação, se a prancheta usar o chevron girado.
- O `.tf-title`/`.tf-display`/`.tf-tnum` de `base.css` continuam: são utilitários de tipografia **do DS**.

### 4. `style` e valores de tempo de execução

- **A única forma permitida**, em todo o app (DS inclusive), é `style={{ "--_nome": valor }}`: chave literal que começa
  com `--_`. A classe do DS lê `var(--_nome)`.
- **Exemplo**: a barra de proporção passa `--_part` (largura %) e `--_color` (cor do dado); a regra
  `.tf-proportion__part { inline-size: var(--_part); background: var(--_color); }` mora no CSS.
- **É a "exceção escrita" do ARQ-04 item 3**, pela forma: o valor dinâmico é legal, a propriedade CSS em linha não.
  Não precisa de `eslint-disable`.
- Um caso que não caiba (improvável) usa `// eslint-disable-next-line no-restricted-syntax -- @doc DEC-nnn`, contado pelo
  `repo-audit` (P4).
- **Tipagem**: os tipos do React não aceitam chave `--x` em `CSSProperties`. Uma ampliação de módulo única
  (`shared/ui/css-vars.d.ts`, `[key: \`--_${string}\`]: string | number`) resolve sem `as`
  **[suposição: o padrão de ampliação funciona com o `@types/react` instalado; medir na E2]**.

### 5. A lint

**Ferramentas**:
- **`eslint-plugin-better-tailwindcss`** para as classes: versão 4.12.0, MIT, `peerDependencies` `eslint ^10` e
  `tailwindcss ^4.1.17` **[verificado no registro do npm]**. Lê `className`, chamadas de função (a `cx()`), variáveis e
  modelos de texto. As regras usadas:
  - `no-restricted-classes`: lista de expressões regulares, com mensagem própria por padrão **[verificado]**;
  - `no-unknown-classes`: lê o CSS de entrada (`entryPoint`), com `ignore` por padrão **[verificado]**.
- **ESLint nativo** (`no-restricted-syntax`) para `style` e `CSSProperties`. Não precisa de plugin.
- Fica de fora o `eslint-plugin-tailwindcss` (4.4.0 tem `peerDependencies` `eslint ^9 || ^10` e `tailwindcss ^4`
  **[verificado]**, mas o README do projeto ainda chama o suporte ao v4 de parcial **[verificado]**, e ele não tem regra de
  proibição por padrão).
- Fica de fora o `prettier-plugin-tailwindcss` (TP-02e): com aparência fora do `className`, a ordem das classes não
  justifica uma ferramenta.

**Onde mora**: no `eslint.config.mjs`, no mesmo bloco de `apps/web/src/**/*.tsx` da G1 do ADR-0036, como aquele ADR já
previu (§8).

| Regra | Escopo | O que barra |
|---|---|---|
| **R1** `no-restricted-syntax` — `style` só com `--_*` | `apps/web/src/**/*.tsx` | `JSXAttribute[name.name="style"]` cujo valor não é objeto literal; propriedade com chave identificador (`color`, `margin`); chave literal que não começa com `--_`; espalhamento (`...captionText`) |
| **R2** `no-restricted-syntax` — sem objeto de estilo | `apps/web/src/**/*.{ts,tsx}`, menos `shared/ui/css-vars.d.ts` | referência ao tipo `CSSProperties` (`TSTypeReference`/`TSQualifiedName`) |
| **R3** `no-restricted-classes` — sem valor arbitrário | fora de `shared/ui` | qualquer classe com `[…]` (P6): `text-[var(--x)]`, `flex-[3]` |
| **R4** `no-restricted-classes` — sem aparência por utilitário | fora de `shared/ui` | as famílias de aparência que **não** dependem do tema e por isso sobrevivem ao zeramento: `text-(current\|inherit\|transparent)`, `bg-*`, `border` e `border-*`, `rounded*`, `shadow*`, `ring*`, `outline*`, `divide-*`, `opacity-*`, `uppercase`, `lowercase`, `capitalize`, `italic`, `underline`, `line-through`, `tabular-nums`, `antialiased`; cada padrão com mensagem que aponta o caminho certo ("use `<Text>`", "use o componente") |
| **R5** `no-unknown-classes` | `apps/web/src/**/*.tsx` | classe que não existe no Tailwind configurado nem nos padrões de `ignore` (`^tf-` e os prefixos de tela do handoff). Depois do zeramento, pega `text-sm`, `font-semibold` e o erro de digitação que hoje não faz nada |

- **[Suposição a medir na E0]**: quantos falsos positivos a R5 dá com as classes de tela sem prefixo `tf-`
  (`assembly-summary__*`, `calc-*`, `category-picker*`, `fee-seal*`). Se o `ignore` não os contiver, a R5 fica de fora
  e as R3/R4 seguram sozinhas. A R5 é ganho, não pilar.
- A **classe de primitivo fora do DS** (TF-41b) **não** fica numa lista à mão no ESLint: a lista de primitivos muda
  quando nasce um primitivo. Ela vira guarda que lê o próprio DS (S5, §7).

### 6. A lista única de pontos de corte (TF-29d, TF-13b, TF-26g)

- **A lista é o `@theme`** (decisão do TF-42a). Valores em px, como hoje, sem mudança de comportamento.
- **O espelho em TS**: `shared/lib/breakpoints.ts`, com `BREAKPOINTS` (`as const`), `minWidth(nome)` e
  `belowWidth(nome)` (`max-width: valor − 1`). O `use-is-wide.ts` e o `MOBILE_QUERY` do `app-shell` passam a derivar dele.
  O detector único de faixa do TF-26g usa o mesmo módulo.
- **No CSS**: `@media (min-width: 1024px)` continua literal (variável não funciona em `@media`), e a guarda S8 prova que
  o literal está na lista.
- **Nomes propostos** (P8): `desktop` 426, `menu` 600, `split` 1024, `wide` 1280. Os nomes descrevem a faixa. Eles não
  reaproveitam `sm`/`md`, cujo valor padrão do Tailwind é outro.
- **Consolidação**: os valores 640, 768, 1440 e 1600 entram na lista **como estão**, para a migração não mudar nada. Se
  eles ficam ou se juntam a um vizinho é decisão do `designer-ux`, contra as pranchetas, na E8.
- O `playwright.config.ts` pode importar o mesmo módulo para os projetos por faixa (TF-44a decide os projetos).

### 7. As guardas

**Toda guarda nasce com prova por mutação**: introduzir a violação de propósito → `gate:all` vermelho → desfazer. A prova
fica na evidência da fatia.

**Toda dívida usa a catraca que aperta sozinha** (ADR-0036 P10, sem ferramenta nova):
- nas regras de ESLint, as supressões nativas (`eslint-suppressions.json`) mais o total por regra no `repo-audit`;
- nas guardas em teste, um `*.baseline.json` no molde do `packages/repo-audit/comment-density.baseline.json`, que falha
  se a contagem subir **e** se o teto ficar folgado.

| # | Guarda | Onde mora | O que derruba o `gate:all` | Dívida hoje [medido] | Mutação que prova |
|---|---|---|---|---|---|
| S1 | `style` só com `--_*` | R1 | §5 | **65** | `style={{ color: "red" }}` num `.tsx` |
| S2 | Sem objeto de estilo JS | R2 | §5 | **2** módulos (11 objetos) + o `as CSSProperties` do `ornament.tsx` | declarar `const x: CSSProperties = {}` |
| S3 | Sem valor arbitrário | R3 | §5 | **49** em 20 arquivos | `className="text-[var(--text-muted)]"` |
| S4 | Sem aparência por utilitário | R4 + R5 | §5 | **75** (68 tipografia + 7 borda/opacidade) em 21 arquivos (sobrepõe a S3) | `className="uppercase"`; depois do zeramento, `className="text-sm"` |
| S5 | Primitivo só pelo componente (TF-41b) | `styles/primitive-closed.test.ts`: lê os seletores-raiz de `shared/ui/*.css` (a mesma extração do `tf-class-uniqueness`) e procura esses nomes em `className` de `.tsx` e em seletor de `.css` fora de `shared/ui` | classe de primitivo usada fora do DS | **21** `.tsx` (≈75) + **5** regras CSS (P9) | `className="tf-card"` numa página; ou um primitivo novo usado por classe (a guarda o vê sem editar lista) |
| S6 | Uso de token (TF-01) | `styles/token-use.test.ts` | `var(--x)` em `.css`/`.tsx` que não está (a) nos tokens, (b) definido no mesmo `.css` (como `--sidebar-w`), nem (c) é `--_*` posto por um `style`; cor literal (`#…`, `rgb(`, `hsl(`) fora de `styles/tokens/` | **6** nomes quebrados (TF-01: `--border` ×4, `--fs-body`, `--border-soft`) + `--color-accent`; corrigidos na E1, a guarda nasce verde | trocar `--text-muted` por `--text-mutted` num CSS |
| S7 | Forma do `@theme` | `styles/theme-shape.test.ts` | namespace diferente de `--spacing`, `--container-*` e `--breakpoint-*` dentro de `@theme`; depois da E8, ausência de `--*: initial` | — | acrescentar `--color-brand: #f00` ao `@theme` |
| S8 | Lista de cortes | `styles/breakpoints.test.ts` | `breakpoints.ts` ≠ `@theme`; `@media (min\|max-width: N)` ou `matchMedia` com N fora da lista (no `max`, N = valor − 1) | 0 se a P8 mantiver os 8 valores | `@media (min-width: 1100px)` num CSS |
| S9 | Classe única em **todo** o CSS | extensão do `styles/tf-class-uniqueness.test.ts` (P11) | a mesma classe definida em dois arquivos, com ou sem `tf-` | a medir na E0 | duplicar `.category-picker__note` |

- **S6 e o fallback** (P10): proponho que fallback **não** conte como "existe". Foi exatamente um fallback que escondeu o
  `--border-soft` (TF-23a). A decisão do TF-01 dizia "existir ou ter fallback", por isso é pergunta.
- **O que nenhuma guarda vê**: aparência declarada **com tokens** no CSS de uma tela que **não** está no handoff. A
  revisão segue necessária, e a origem da classe se confere na prancheta.

### 8. O canal do terminal (ARQ-04 item 4, TF-01)

- Um plugin do Vite **só de desenvolvimento** (`apply: "serve"` **[verificado]**), em `apps/web/tooling/style-guards/`.
- Ele roda as **mesmas funções puras** das guardas S5, S6 e S8 (uma implementação, duas portas: o teste e o plugin) a cada
  `.css`/`.tsx` transformado, e escreve o aviso no terminal com arquivo e linha.
- **[Suposição]**: a API de log do Vite que o plugin usa (`config.logger` guardado no `configResolved`, ou o `this.warn`
  do contexto). A documentação de plugins não a mostra; medir na E1.
- As regras de ESLint **não** vão ao terminal: o editor já as mostra, e o `gate:all` derruba. Rodar o ESLint a cada
  arquivo no `pnpm dev` custaria tempo sem ganho.
- Nada disso entra no build de produção.

### 9. Ordem de migração (fatias pequenas, encaixadas no trilho F0–F8 do ADR-0036)

**Regra de encaixe**: a fatia de estilo de uma área vem **depois** da fatia F que reescreve os mesmos `.tsx`. Assim, cada
arquivo é migrado uma vez só, já no lugar final. As fatias F são de estrutura e não carregam mudança de estilo (a B1, por
exemplo, prova "contrato idêntico", e estilo misturado a estragaria).

**Toda fatia de tela**:
- sai como **CORREÇÃO DECLARADA**;
- mapeia **por valor** (§2 do inventário) e prova a neutralidade medindo, antes e depois, o estilo computado (tamanho,
  peso, cor e entrelinha) dos elementos tocados;
- onde a entrelinha mudar, declara a mudança e mede por **caixa** (a lição do 014/E5), com captura no 1:1, a 360, 1024
  e 1280px.

Nenhuma fatia toca o domínio de preço: nenhuma é opus.

| Fatia | Conteúdo | Encaixe | Visual |
|---|---|---|---|
| **E0 — linha de base** | `eslint-plugin-better-tailwindcss` fixado; R1–R5 ligadas com supressões; S5 e S9 com baseline; falsos positivos da R5 medidos | junto da **F0** (mesmo mecanismo de dívida; pode ser o mesmo PR) | nenhum |
| **E1 — fundação de tokens** | TF-01: os nomes quebrados trocados e a S6 nasce verde; `@theme` com `--spacing`, `--container-*`, `--breakpoint-*` e o zeramento **parcial** (só os namespaces sem uso medido: cor, raio, sombra, tracking, entrelinha, família, ease, animação, breakpoint); S7 e S8; `shared/lib/breakpoints.ts` e os hooks derivados (TF-13b, TF-29d); `base.css` em `@layer base` (TF-42c); `sr-only` único (TF-42d); o plugin do terminal | independe das F | só as bordas e a fonte do TF-01 |
| **E2 — primitivos** | `Text`, `cx()`, `Card` com pilha, `Badge size`, `Button` como link, `Plist` corrigida, `Ornament` fora, a ampliação de `CSSProperties`, a barra de proporção | independe (só `shared/ui` e `shared/lib`) | nenhum fora do DS |
| **E3 — telas pequenas** | sign-in, privacidade, não encontrada, erro, banner de sessão, banner da fila, alerta de sincronização, `teaser-upgrade`, `top-bar`/`app-nav`, banner offline | independe (nenhuma F reescreve essas telas) | neutro por valor; link → `Button` |
| **E4 — Calculadora** | os 8 objetos de `form-styles.ts` saem; `channel-slot`, `price-results`, `machine-cost-*`; o `Segmented` escrito uma vez (TF-29d); a moldura do `category-picker` | depois da **F3** (o domínio de preço sai de `features/calculator`; a marcação fica) | entrelinha das legendas |
| **E5 — Catálogo** | `catalog-panel-*` com `Plist`/`Table`/`Card` de verdade; `catalog-panel-styles.ts` sai; a cópia do kicker sai (TF-29b) | depois da **F4** | entrelinha; a lista volta ao primitivo |
| **E6 — Simulações, Histórico, Conta** | folhas de simulação; `quote-item-picker`, `quote-review`, `history-filter-bar` (com `TextField`); `account-page`, `plan-panel` | depois da **F5**, **F6** e **F7**, área por área (podem ser três PRs) | neutro por valor |
| **E7 — Kits** | `features/bom/*`, `pages/bom/*`, `widgets/bom-line-editor` | depois da **F8** (que reescreve a página do Kit; a F2 sozinha não basta) | entrelinha |
| **E8 — fecho** | `--*: initial` completo; S1–S5 com dívida **zero** e supressões apagadas; a S7 passa a exigir o zeramento total; consolidação dos cortes com o `designer-ux` (P8) | por último | o que a consolidação dos cortes decidir |

### 10. Fronteiras com os outros ARQ e ADRs

- **ARQ-02 (ADR-0036)**: o `captionText` duplicado, os 30 `.filter(Boolean)` de montagem de classe (TF-41c, conferidos
  hoje: 30 em 26 `.tsx`) e a moldura `tf-inputwrap` escrita 3 vezes no DS são cópias. A `cx()` e o `Text` as resolvem.
- **ARQ-06 (ADR-0036 G1)**: as regras R1–R5 moram no mesmo bloco de lint dos `.tsx`. "Componente burro" (sem regra de
  negócio) e "aparência só no DS" se somam: o componente de tela compõe primitivos e layout.
- **ADR-0032**: continua valendo ("uma classe, um arquivo dono"). Este ADR acrescenta "o primitivo se usa pelo
  componente" (S5) e estende a unicidade a toda classe (S9).
- **TF-44a**: o tamanho de tela nos testes é do projeto do Playwright; a lista de cortes é importável por ele.

## Consequences

- **Positivas**:
  - um caminho por tipo de estilo, cobrado por máquina: a próxima tela não tem onde inventar um sexto jeito;
  - o TF-01 vira estrutural nos dois lados: `var(--x)` errado derruba o gate (S6), e utilitário que não existe também (R5);
  - a escala paralela some (`text-sm` deixa de existir), e a dúvida "14 ou 13px" acaba;
  - a lista de cortes vira uma, com os hooks derivados dela;
  - as guardas que leem o DS (S5, S9) se atualizam sozinhas quando um primitivo nasce.
- **Negativas e trocas aceitas**:
  - uma dependência nova (`eslint-plugin-better-tailwindcss`);
  - ≈30 `.tsx` e 2 módulos de estilo migrados em 9 fatias, quatro delas presas a uma fatia F;
  - a entrelinha das legendas muda onde o utilitário trazia a dele (16px → 18px nas de 12px). É mudança visual
    declarada, conferida contra a prancheta;
  - aparência com tokens no CSS de uma tela fora do handoff continua dependendo de revisão.
- **Emendas que este ADR dispara (quando aceito)**:
  - ADR-0007: a convenção "aparência por `tf-*`, layout por Tailwind com o tema do DS";
  - ADR-0032: o primitivo usado só pelo componente; a unicidade estendida a toda classe;
  - o comentário de `styles/tf-class-uniqueness.test.ts:35-38` (a autorização do override contextual), se a P9 for
    aceita;
  - TF-01: a leitura do fallback (P10).
- **Seção "Onde isso vive no código"** (`docs/PADRAO_DE_COMENTARIOS.md`): entra quando os símbolos existirem (`Text`,
  `BREAKPOINTS`, as guardas). O `repo-audit` derruba ponteiro para símbolo inexistente.
- **Fora deste ADR**: a linha do 0037 em `docs/adr/README.md` não foi escrita, por instrução desta tarefa.

## Perguntas para o dono

- **P1 — Opção.** B (DS primeiro: `@theme` só de layout, primitivos de texto, lint e guardas), A (só a lint), C (tokens
  no `@theme`) ou D (Tailwind fora)?
  - **Recomendo B.** É a única que dá alternativa à regra (o TF-29b exige) e executa o TF-42a como decidido.
- **P2 — O que é "classe do design system".** Duas camadas: (a) primitivo de `shared/ui`, usado só pelo componente;
  (b) classe de tela que está no handoff (`tf-historico__*`, `tf-catalog-*`…), no `.css` do slice dono, com aparência
  só por tokens?
  - **Recomendo sim.** É o que o handoff e o ADR-0032 já fazem. A alternativa (toda aparência em `shared/ui`) levaria
    ≈177 declarações de 18 arquivos para o DS e quebraria o "um arquivo dono por classe".
- **P3 — Primitivos de texto.** Um componente `Text` com `variant` fechada (Legenda, Rótulo, Kicker, Título de cartão e
  **corpo pequeno**, a 5ª medida) e `tone`, ou quatro componentes separados?
  - **Recomendo um `Text`.** Uma API, uma folha, e o corpo pequeno entra sem outro componente. Os nomes em inglês
    seguem o padrão recente do repositório (`caption`, `label`, `kicker`, `card-title`, `body-sm`).
- **P4 — `style`.** Só com propriedade customizada `--_nome`, no app inteiro (DS inclusive); a rara exceção por
  `eslint-disable … -- @doc DEC-nnn`, contada?
  - **Recomendo sim.** O valor dinâmico continua possível, a propriedade em linha some, e a exceção fica escrita, como o
    ARQ-04 pede.
- **P5 — Ferramenta da lint.** `eslint-plugin-better-tailwindcss` (R3–R5) + ESLint nativo (R1, R2), ou só o ESLint
  nativo (seletores com expressão regular no `className` e na `cx()`, sem dependência nova)?
  - **Recomendo o plugin.** Só ele transforma "classe que não existe" em erro (o TF-01 nos utilitários) e entende
    `cx()`/modelos de texto sem seletor frágil. Se a R5 der falso positivo incontornável na E0, fico com o plugin só
    para as R3/R4; o nativo é o plano B.
- **P6 — Valor arbitrário.** Proibir **todos** (inclusive `flex-[3]`, de layout) ou só os com variável, como o ARQ-04
  escreveu?
  - **Recomendo todos.** São 2 casos de layout, e um valor de layout fora da escala é sinal de token faltando. Uma regra
    sem "depende" é mais simples **[suposição: `flex-3` existe no v4 como `flex: 3`; conferir na E4]**.
- **P7 — Espaçamento.** Base multiplicadora `--spacing: var(--space-1)` (a grade de 4px; mantém `gap-0.5` e `min-h-11`)
  ou só a escala nomeada do DS (`--spacing-1` … `--spacing-24`, que quebra esses usos)?
  - **Recomendo a base.** A grade do DS **é** a de 4px, e a escala nomeada só proibiria degraus que o próprio desenho
    usa (44px é o alvo de toque).
- **P8 — Pontos de corte.** (a) Lista em px, com os nomes `desktop` 426 · `menu` 600 · `split` 1024 · `wide` 1280;
  (b) 640, 768, 1440 e 1600 entram como estão, e a consolidação fica para a E8 com o `designer-ux`?
  - **Recomendo sim nas duas.** A migração não muda comportamento; juntar cortes é decisão de desenho. Os nomes são
    proposta: troco por outros se o dono preferir.
- **P9 — Override das partes internas de um primitivo** por CSS de tela (`.assembly-summary__pinned-prices
  .tf-price__label`, 5 regras hoje): proibir? O primitivo ganharia uma variante ou prop.
  - **Recomendo proibir.** É o equivalente em CSS do TF-41b ("a tela usa o componente, não a classe"). Hoje o comentário
    da guarda de unicidade autoriza; ele seria corrigido junto.
- **P10 — Fallback na guarda de uso de token.** O TF-01 decidiu "existir nos tokens **ou ter fallback**". O TF-23a mostra
  um fallback (`transparent`) escondendo um nome errado. Fallback deixa de contar como "existe" (contam o token, a
  variável local do mesmo `.css` e a `--_*` dinâmica)?
  - **Recomendo sim.** É a leitura que fecha a família do TF-01. Mudar uma decisão tomada é do dono, por isso pergunto.
- **P11 — Unicidade de classe.** Estender a guarda de unicidade a **toda** classe (hoje só `tf-*`; 4 arquivos e 39
  seletores escapam) em vez de renomear para `tf-`?
  - **Recomendo estender.** O próprio handoff usa `category-picker__*` sem prefixo. Renomear mudaria o handoff sem
    ganho, e a guarda cobre o risco real (dois lugares para o mesmo nome).
- **P12 — Ordem.** E0 junto da F0; E1–E3 livres; cada área de tela depois da sua F (Calculadora após F3, Catálogo após
  F4, Simulações/Histórico/Conta após F5/F6/F7, Kits após F8); o zeramento total e a consolidação dos cortes por último?
  - **Recomendo esta ordem.** Cada arquivo é migrado uma vez, e as F continuam mecânicas.
- **P13 — Canal do terminal.** Plugin do Vite só de desenvolvimento, que roda as guardas S5, S6 e S8 (as mesmas funções
  dos testes); o ESLint fica no editor e no gate?
  - **Recomendo sim.** É o desenho do acréscimo do dono no TF-01 com uma implementação só.

## Decisão do dono (2026-12-08)

Aceito como recomendado (o dono: "como você sugere"), P1–P13:
- **P1 — Opção B**; **P2** — "classe do DS" = o primitivo de `shared/ui` e a classe de tela do handoff no `.css` do
  slice dono; **P3** — um `Text` com variantes (legenda, rótulo, kicker, título de cartão, corpo pequeno) e `tone`;
  **P4** — `style` só para propriedade customizada `--_nome`; exceção rara por `eslint-disable … -- @doc DEC`, contada;
  **P5** — `eslint-plugin-better-tailwindcss` + regras nativas do ESLint (se a regra de classe desconhecida der falso
  positivo incontornável, só as nativas); **P6** — todo valor arbitrário `[…]` proibido, inclusive de layout;
  **P7** — espaçamento em base de 4px; **P8** — pontos de corte em px com nomes (`desktop`, `menu`, `split`, `wide`),
  os 8 valores mantidos e a consolidação na E8 com o `designer-ux`; **P9** — CSS de tela não reescreve partes internas
  de primitivo (o caminho é variante do primitivo); **P10** — `var(--x, fallback)` deixa de contar como token
  existente (reabre parte do TF-01 — anotado lá); **P11** — a guarda de classe única vale para toda classe;
  **P12** — a ordem E0–E8 encaixada no trilho F0–F8 do ADR-0036; **P13** — os avisos de estilo no terminal do
  `pnpm dev` por plugin do Vite só de desenvolvimento (regra do TF-01).
- Diferença visual declarada: a entrelinha da legenda passa de 16px (`text-xs` do Tailwind) para 18px (a do handoff);
  cada fatia mede.
- As premissas listadas "a medir antes do código" continuam valendo como pré-condição da E0/E1.

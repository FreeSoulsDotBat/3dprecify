# Homologação técnica — aba 1: Frontend (`apps/web`)

**Aberta em**: 2026-11-27 · **Estado da aba**: FECHADA em 2026-12-01 (leitura completa, TF-01 a TF-55 + Consolidação) · Regras: [README](README.md)

**Medido sobre**: branch `019-polish`, HEAD `beb7031`.

## Progresso da leitura

| Data | Arquivo(s) | Pontos gerados |
|---|---|---|
| 2026-11-27 | `.env.example`, `.env.development` | — |
| 2026-11-27 | `index.html` | TF-01 (a pergunta do dono sobre o tema levou a ele) |
| 2026-11-27 | `orval.config.ts` | TF-02 (formatador, código gerado sem uso, divisão por tag, prettierignore, typecheck) |
| 2026-11-28 | `playwright.config.ts` | TF-03 (servidor reaproveitado, portas repetidas, comentários de decisão, erro do `process`) |
| 2026-11-28 | `tsconfig.json` | TF-04 (`baseUrl` obsoleto, versão do TS do editor, tsconfig dos arquivos de config, alias em três lugares) |
| 2026-11-29 | `playwright.homolog.config.ts` | TF-05 (comentário x código, retry x paralelo, trace morto, ninguém roda, destino da suíte) |
| 2026-11-29 | `vite.config.ts` | TF-06 (precache sem fontes/ornamentos, alias único, cor da marca em 3 lugares, ícone maskable, comentários de decisão) |
| 2026-11-30 | `vitest.config.ts` | TF-07 (alias copiado, não herda o Vite, passWithNoTests, jsdom em 104 arquivos, timeout) |
| 2026-11-30 | `package.json` | — (dispensado pelo dono) |
| 2026-11-30 | `.rtk-tee/` (pasta) | TF-08 (sobra local de 21/07 — remover; notas para a aba Paralelos) |
| 2026-11-30 | `coverage/` (pasta, visão geral) | — (relatório gerado e velho, de 29/07; o dono decidiu não registrar) |
| 2026-11-30 | `dist/` (pasta, visão geral) | — (build velho de 30/08; bundle único de ~1 MB considerado ok pelo dono) |
| 2026-11-30 | `public/` (pasta, visão geral) | TF-09 (textos desatualizados; "assets sem uso" não registrado, por decisão do dono) |
| 2026-11-30 | `tests/` + `test-results/` (visão geral) | TF-10 (evidência misturada com regressão, corrida do premium escondida pelo retry, skips da cobrança no celular) |
| 2026-11-30 | `src/` (pasta, visão geral) | TF-11 (estrutural: páginas gordas, sem porta de entrada por slice, nomes entre camadas) |
| 2026-11-30 | `src/main.tsx` | TF-12 (tema gravado 3 vezes, boot preso em "carregando", tela de espera crua, IDs soltos nos comentários) |
| 2026-11-30 | `src/app/` (router, providers, app-shell + CSS, 3 testes) | TF-13 (2×`<Outlet/>`, hook duplicado, comentários errados/densos, redirects sem release, validateSearch à mão, QueryClient sem padrões, limpeza manual) |
| 2026-11-30 | `pages/` sign-in, privacy, not-found, error | TF-14 (erro derruba a moldura, só "Recarregar", texto de privacidade defasado, estilos misturados) |
| 2026-11-30 | `pages/account/` | TF-15 (search com cast, teste decidindo produto, regra de sessão duplicada, comentários falsos, DOM direto, estilos) |
| 2026-11-30 | `pages/catalog/` (lista + ficha do produto) | TF-16 (aviso "preço mudou" se apaga sozinho, `entitled: true` morto, dois estados no formulário, props gigantes, regra duplicada, aviso piscando) |
| 2026-11-30 | `pages/calculator/` | TF-17 (premium lido de 5 jeitos, seletor duplicado, rollup KIT 3×, estilo em objeto JS, testes 52% preparação) + evidência no TF-13a |
| 2026-11-30 | `pages/bom/` (Kits) | TF-18 (ESLint sem regra de hooks, causa raiz das páginas gordas, compositor na página, Kit sem aviso de perda, `dirty` manual, filho importa o pai, props gigantes) |
| 2026-11-30 | `pages/history/` parte 1 (página, lista, filtros, card, banner da fila) | TF-19 (filtros perdidos no celular, "travado" 3×, premium 4×, portão duplicado com Kits, botões dentro de link, premissa falsa, DS contornado) |
| 2026-11-30 | `pages/history/` parte 2 (registro, recalcular, comparar, ponte do orçamento) | TF-20 (kit parcial no orçamento, "Recalcular" que não recalcula, data divergente, casts duplos, "Entrar de novo" duplicado) + evidência no TF-18b |
| 2026-11-30 | `widgets/` (app-nav, top-bar, page-header, banners, bom-line-editor) | TF-21 (marketplace Premium liberado nos Kits, justificativa falsa do `<a>`, e-mail no Sentry, foco roubado em remontagem, cálculo dobrado) |
| 2026-11-30 | `features/auth/` + `features/billing/` | TF-22 (login sem teste, popup fechado = erro, assinatura vaza entre contas, polling à mão, datas cruas, tipos duplicados, DEC-099 pendente, intenção de assinar perdida) |
| 2026-11-30 | `features/bom/` | TF-23 (token `--border-soft` inexistente, rótulo de marketplace 5×, dois analisadores de quantidade, Tailwind arbitrário) |
| 2026-11-30 | `features/scenarios/` | TF-24 (renomear duplicado com validação divergente, dois padrões de overlay, doorGate copiado, casts duplos, refs imperativas, DEC-016 caduco) |
| 2026-11-30 | `features/history/` | TF-25 (desconto inválido ignorado e gravado no orçamento, dreno paralelo no guarda do Sair, analisadores de número, guarda de envio em dobro) + evidência no TF-19f |
| 2026-11-30 | `features/catalog/` | TF-26 (DEC-047 falso, kit repete contagem, lixeira que edita, gate 5× na tela, painéis cópia, resolvers à mão, faixas de layout sobrepostas) + evidência no TF-16a |
| 2026-11-30 | `features/calculator/` parte 1 (motor e esquema) | TF-27 (produto perde categoria/perfil/sobretaxas, dois `numField`, DEC-091 contradito, três validações, contagens erradas) + evidência no TF-18b |
| 2026-11-30 | `features/calculator/` parte 2 (taxas) | TF-28 (RA5 falso: tela e busca de determinantes divergem, tipo de domínio em componente, invariante tratada de dois jeitos, casts velhos) |
| 2026-11-30 | `features/calculator/` parte 3 (formulário) | TF-29 (três conversões fio→formulário, lacuna de tipografia no DS, reexports de compatibilidade, cortes de tela espalhados) + evidência no TF-27a e no TF-28a |
| 2026-11-30 | `entities/` (visão geral) | TF-30 (estrutural: os 5 caches de aparelho são o mesmo molde copiado) |
| 2026-11-30 | `entities/user/` + `entities/bom/` | TF-31 ("desatualizado" com duas fórmulas, leitura offline à mão em 6 lugares) + evidência no TF-30 e no TF-02f |
| 2026-11-30 | `entities/scenario/` | TF-32 (documento sem tipo único, `serializeKitBasis` sem uso, `schemaVersion` decorativo) + evidência no TF-18b e no TF-02f |
| 2026-11-30 | `entities/catalog/` | TF-33 (editar filamento/impressora não atualiza produtos nem kits, comentário por número de linha) + evidência no TF-26a e no TF-02f |
| 2026-11-30 | `entities/history/` parte 1 (formato, origem, cache, exportação) | TF-34 (documento congelado nunca validado na leitura, `toLocaleDateString` sem regra) + evidência no TF-22f |
| 2026-11-30 | `entities/history/` parte 2 (fila, leitura, documento) | TF-35 ("pendente" sem backoff, ordenação por texto, invalidações repetidas, fallback que fabrica entrada) + correção do TF-25a pelo backend |
| 2026-11-30 | `shared/` + `styles/` (visão geral) | TF-36 (estrutural: domínio de taxas em `shared` × de preço em `features`; auxiliar de teste no código de produção) |
| 2026-11-30 | `shared/api/transport` + `error-messages` + `session/` + `observability/` | TF-37 (banner de sessão some numa rota pública, todo erro vai ao Sentry, busca do vendedor nos rastros, arquivos fora do formatador) + correção do TF-21c |
| 2026-11-30 | `shared/billing/` + `shared/fee-catalog/` | TF-38 (catálogo de taxas copiado por componente, preço exibido sem ligação com o cobrado, teaser com 4 variantes mortas, árvore reindexada a cada busca) + evidência no TF-24d |
| 2026-11-30 | `shared/lib/` | TF-39 (build sem URL da API aponta para localhost, plausibilidade com listas paralelas, teste de armazenamento copiado, valor recusado vira "0") + evidências no TF-11c, TF-18a, TF-24a e TF-36a |
| 2026-11-30 | `shared/i18n/` | TF-40 (28 chaves sem uso — kit parado, produto parado e margem apertada sem tela?; interpolação à mão 116×; plural em três estilos; guarda de honestidade encolhendo) |
| 2026-11-30 | `shared/ui/` (design system) | TF-41 (Card clicável sem teclado no orçamento, primitivos sem uso com marcação copiada, `forwardRef`/`cx` à mão, texto fixo no DS, máscara por gambiarra, preço ausente vira R$ 0,00) + evidência no TF-39c |
| 2026-11-30 | `src/styles/` (tokens, base, 3 guardas) | TF-42 (tokens fora do Tailwind = duas escalas com o mesmo nome, comentário de foco contra a decisão, `base.css` fora das camadas) + evidências no TF-01 e no TF-41c + correção do TF-41f |
| 2026-11-30 | `tests/e2e/` grupo 1 (`global-setup`, `billing-helpers`, `history-helpers`) | TF-43 (concessão de premium espera o que não provoca, auxiliares copiados sem a espera, assinatura do webhook em 3 lugares) + correção do TF-10b |
| 2026-11-30 | `tests/e2e/` grupo 2 (moldura, auth, navegação — 12 specs) | TF-44 (viewport fixo rodando nos dois projetos, guarda de foco que passa sem o controle, medição V0 rodando no CI) + evidências no TF-37a e no TF-43b |
| 2026-12-01 | `tests/e2e/` grupo 3 (Calculadora — 6 specs) | TF-45 (teste de "sem convite Premium" que só procura botão, preços da semente escritos à mão em 18 arquivos, comentários que se contradizem, ordem `route`→cadastro resolvida à mão) + evidência no TF-43b |
| 2026-12-01 | `tests/e2e/` grupo 4 (Catálogo — 5 specs) | TF-46 (guarda 13-D vazia por texto literal, ausência provada por relógio, prova do SC-305 lendo o elemento errado) + evidências no TF-11c, TF-38b, TF-43a e TF-43b |
| 2026-12-01 | `tests/e2e/` grupo 5 (Kits e Simulações — 4 specs) | TF-47 (testes que afirmam mais do que conferem, faixa 1024–1279 evitada por razão envelhecida, regra do link de 2 segmentos caducada, ausência de preço por texto) + evidências no TF-43a e TF-43b |
| 2026-12-01 | `tests/e2e/` grupo 6 (Histórico e orçamento — 5 specs) | TF-48 (espera do "Salvo" copiada em vez de estrutural, testes que afirmam mais do que conferem, regra de navegação desmentida no mesmo arquivo, IndexedDB lido à mão com prefixo que pode esvaziar o teste) + evidência no TF-43b |
| 2026-12-01 | `tests/e2e/` grupo 7 (cobrança e premium — 5 specs) | TF-49 (cobrança presa a chromium/série/ordem por um atalho do stub que já tem substituto, testes que afirmam o que não conferem, guarda de "de/por" com número derivado à mão) + evidência no TF-43b |
| 2026-12-01 | `tests/e2e/` grupo 8 (geometria e a11y — 4 specs) | TF-50 (nós de texto medidos e não afirmados, Conta medida sobre backend simulado, esperas fixas após trocar a largura, alfa descartado no contraste do botão fantasma) + evidência no TF-49a |
| 2026-12-01 | `tests/e2e/` grupo 9 (`porte-*` — 9 specs) | TF-51 (teste do CI com oráculo reescrito pela evidência sob demanda, estado "parado" só fora do CI, `porte-medidas` medindo marcação injetada) + correção no TF-40a + evidência no TF-43b |
| 2026-12-01 | `tests/homologacao/` grupo A (infraestrutura — config, `global-setup`, `_harness`, `_leigo`, `_diagnostico`) | TF-52 (medidor de foco registra a decisão do dono como defeito, resultados versionados truncados pela metade, `_diagnostico` rodando como spec, `fatorEsperado` morto) + evidência no TF-43a e no TF-42b |
| 2026-12-01 | `tests/homologacao/` grupo B1 (`cf-001-005`, `cf-008-042`, `cf-010` — 3 specs) | TF-53 (5 guardas que nunca disparam, verde sem exercitar nada, "773 verificações reais" contadas à mão, confirmação gravada como defeito, boilerplate de `defeito`) + evidência no TF-52c |
| 2026-12-01 | `tests/homologacao/` grupo B2 (`cf-011`, `cf-012`, `cf-021`, `cf-029` — 4 specs) | TF-54 (7 guardas satisfeitas pela moldura da página, 2 testes no layout antigo das Simulações, correção do PR #58 em 2 de 9 testes, open-redirect com crítica falsa possível) + evidência no TF-53d e no TF-43b |
| 2026-12-01 | `tests/homologacao/` grupo C (`estresse-leigo`) — fecha `apps/web/tests` | TF-55 (cegueira que o próprio produto documentou e o teste manteve, caso-controle que não controla, LEIGO-B/C contando sem conferir) + evidência no TF-52a/d |
| 2026-12-01 | Consolidação do frontend (TF-01 a TF-55) | 13 famílias com raiz comum, 5 cadeias que se somam e a ordem de conserto — seção "Consolidação" abaixo |
| 2026-12-07 | `shared/i18n/` (acréscimo do dono após o fechamento) | TF-40f (o texto é difícil de achar da tela para o código e do código para a tela: 69 nomes de chave repetidos, 56 textos repetidos, 128 apelidos `t`) |

## Consolidação (2026-12-01)

**Origem**: pedido do dono, ao fim da leitura do `apps/web` (TF-01 a TF-55): ver quais pontos têm relação
entre si — o mesmo problema em arquivos diferentes porque um importa do outro, ou porque as cópias não
importam a versão corrigida. As cadeias de import citadas foram conferidas no código em 2026-12-01.

**Resumo**: os ~260 sub-pontos saem de 13 raízes. Em várias, o defeito nasce num arquivo e chega aos outros
pelo import; nas demais, fica congelado em cópias que não recebem a correção.

### C1 — O domínio de preço preso em `features/calculator` (raiz: TF-18b)

- Uma feature não importa outra, então toda tela que calcula preço monta o domínio na **página**.
- `productToForm` (`features/calculator/product-mapping.ts`) é importado em 6 lugares: `pages/bom/bom-page`,
  `pages/bom/kit-save`, `pages/catalog/catalog-page`, `pages/catalog/product-page`,
  `pages/history/quote-line-input` e `pages/history/recalc-today`. Por isso o **TF-27a** (categoria, perfil
  Shopee e sobretaxas perdidos) vale para **todo** recálculo de produto — lista do Catálogo, linhas de kit,
  orçamento, "Recalcular hoje" — e não só para a ficha. A máscara divergente (TF-29a) mora no mesmo módulo;
  o `scenario-bridge` faz certo.
- `bomLineToInput` mora em `recalc-today.tsx` e `quote-line-input.ts` o importa: a mesma função com duas
  políticas opostas para o `null` — o recálculo recusa o kit parcial, o orçamento pula a peça (**TF-20a**).
- Sintomas do mesmo nó: `ProductOut` falso 3× (TF-18b), páginas gordas (TF-11a, 18c, 18f), `bom-line-editor`
  em `widgets` e cálculo em dobro (TF-21e), seletor de catálogo duplicado (TF-17b), `plausibility` e
  `fee-catalog` em `shared` (TF-36a), `marketplace: string` com casts no cenário, tipo de domínio em
  componente (TF-28b).
- **Fecha com**: descer o domínio de preço (arquiteto) + um módulo único de mapeamento (produto, linha de
  kit, cenário).

### C2 — "É premium?" decidido em muitos lugares (raiz: `premiumGate` incompleto, TF-24d)

- O `premiumGate` não recebe o erro da lista; cada tela recria o desvio do 403 (TF-24d).
- `MarketplaceSection` recebe um booleano `entitled` paralelo ao `gate`, com 3 consumidores: a Calculadora
  (certo), `product-page.tsx:401` (`entitled: true`, **TF-16b**) e `bom-line-editor.tsx:212` (`entitled`,
  **TF-21a**). Mesmo defeito, mesma prop, as duas justificadas por uma parede que o 019/PR-B tirou.
- Leituras cruas do status: TF-17a (5), 19c (4), 20e (6 no Histórico), 22j, 24h, 25e; `premiumGate`
  calculado 5× no Catálogo (TF-26d); o portão "verificando" com duas regras (TF-19d); dois `EntitlementLike`
  (TF-22g, 38e).
- **Fecha com**: `premiumGate` recebe o erro da lista; componentes recebem o `gate`, nunca um booleano; a
  página deriva uma vez.

### C3 — Sessão expirada: uma regra, cinco donos (raiz: `shared/api/transport.ts`, TF-37a)

- O `transport` limpa a marca em qualquer 2xx; o catálogo de taxas é rota pública (TF-38e) e apaga o banner
  com a sessão morta.
- A regra reescrita ou desviada: `account-page.tsx:62` (TF-15c); `retryUnauthenticated` com duas regras
  (TF-19f); "Entrar de novo" como `<a>` imitando botão em `history-queue-banner`, `snapshot-detail-sync-alert`
  e `session-expiry-banner` (TF-21b, 20e, 19g).
- Os testes não veem: o e2e `session-expiry` não confere o banner (TF-37a); a homologação aceita o rótulo do
  botão como prova.
- **Fecha com**: `isSessionExpired(err)` exportado do `shared/api`; limpar só em rota autenticada; um
  componente de "Entrar de novo".

### C4 — Dado por conta e cache offline: o molde copiado (raiz: "entity não importa entity" sem registro)

- 5 caches iguais (TF-30), 6 leituras offline à mão (TF-31b), duas fórmulas de "desatualizado" (TF-31a).
- A lista de limpeza manual (TF-13h) já esqueceu a assinatura: **TF-22c** (vazamento entre contas).
- Invalidações à mão: editar filamento não invalida produtos nem kits (**TF-33a**); 3 invalidações ×4
  (TF-35c); o Sair esvazia a fila por caminho paralelo (TF-25b); chave de produtos duplicada (TF-30).
- Também daqui: `QueryClient` sem padrões (TF-13g), 30 `unreachableStatus` (TF-02f), uma cópia do catálogo
  de taxas por componente (TF-38a).
- **Fecha com**: TF-02f (hooks gerados com `useAppQueryOptions`/`mutationInvalidates`) + um registro de
  caches por uid percorrido pelo `providers`.

### C5 — Tipos escritos à mão contra o contrato gerado

- O cenário é `config: {[key]: unknown}` no contrato (TF-32a → casts do TF-24e); o documento congelado é
  tipado à mão (TF-20d, 25e) e nunca validado na leitura (TF-34a; `schemaVersion` nunca lido, TF-32c).
- `useSearch(...) as {...}` em 4 páginas (TF-15a, 16h, 18g, 19h) e `validateSearch` à mão (TF-13f).
- Os casts existem porque os testes montam as páginas sem router e mockam o `useSearch` — o mesmo motivo de a
  Conta não ter link para a privacidade (TF-15b). O teste moldou o produto (também TF-25d).
- **Fecha com**: modelos tipados no backend (aba TB), `useSearch({ from })` + Zod no `validateSearch`, um
  auxiliar de teste que monte com router.

### C6 — Número digitado: uma gramática, regras divergentes nas pontas

- `decimal-ptbr` é a fonte única (DEC-002), mas: `parseQuantity` inteiro × `parseDecimal` no aviso (TF-18f,
  23c); `Math.floor(parseDecimal)` e `Number()` no orçamento e no registro (TF-25c); dois `numField` (TF-27b);
  duas conversões fio→formulário (TF-29a); máscara do `NumberField` por gambiarra (TF-41e);
  `ptBrToWireDecimal` → `"0"` (TF-39d); teto de 120 copiado (TF-24a).
- Datas são o irmão: o helper existe e 3 telas o contornam (TF-20c, 22f, 34b).
- O teste que pegaria isso (LEIGO-B, TF-55c) não confere interpretação.

### C7 — Estilo: tokens fora do Tailwind e tipografia fora do DS (raiz: TF-42a + TF-29b)

- Sem `@theme`, os tokens entram por valor arbitrário (46×): `--border-soft` invisível (TF-23a), usos
  quebrados sem guarda (TF-01), os "5 jeitos de estilizar" (TF-14d, 15f, 17d, 23d).
- Sem primitivos de texto no DS, `form-atoms/form-styles.ts` virou um DS paralelo importado por **19
  arquivos** (páginas e `features/catalog` inclusive; o kicker é copiado, TF-26h).
- Primitivo que existe e é copiado: `Plist` (TF-41b); falta a pilha no `Card` (TF-41c).
- Os testes herdam: seletor por classe (TF-54a) e medição de marcação copiada (TF-51c).

### C8 — Corte de tela por remontagem (raiz: TF-13a)

- Cortes em dois arquivos (TF-13b, 29d, 26g); cruzar um corte remonta a árvore, e cada consequência virou um
  ponto: Calculadora perde o formulário, Kit perde o trabalho sem aviso (TF-18d/18e), Histórico perde os
  filtros (TF-19a), `PageHeader` rouba o foco (TF-21d), mestre-detalhe perde a seleção (TF-26g).
- Os testes fogem dos cortes: TF-44a, 47b, 54b, 50c.

### C9 — "Sem anel de foco" sem dono no código

- `base.css` remove; `elevation.css` diz o contrário (TF-42b); cada CSS do DS repete a remoção.
- O `Card` clicável não funciona no teclado (TF-41a), e o seletor do orçamento depende dele.
- Os testes discordam: `focus-none` passa calado sem o controle (TF-44b); `focoInvisivel` registra a decisão
  como defeito (TF-52a).

### C10 — Tema: a falta de um `setTheme` vazou para os testes

- Sem `setTheme`, a Conta usa `toggle()` (TF-15g); os testes escrevem o formato interno do Zustand (12
  `setTheme` no e2e, TF-43b; `aplicarSubcenario` com a chave literal, TF-52d); tema gravado 3× (TF-12a);
  sonda do armazenamento em 3 variantes (TF-39c).

### C11 — A correção certa existe num arquivo e não chega aos irmãos (raiz: suítes sem módulo de apoio)

Cópia não recebe correção. Em todos estes casos a versão boa está escrita no repositório:

| Correção que existe | Onde | Cópias sem ela |
|---|---|---|
| Concessão que espera o servidor | `_harness` `premium()` | `grantPremium` e variantes (TF-10b, 43a/b) |
| Pré-condição registrada | `cf-021:153` | 7 `return` mudos (TF-54c) |
| XSS que dispara | `cf-012` (`onerror`) | `cf-001` com `<script>` (TF-53a) |
| Aviso preso ao campo | `data-testid="aviso-*"` | regex no corpo (TF-53a, 55e) |
| Contraste com alfa composto | `porte-medidas`, `_harness` | `a11y-targets-contrast` (TF-50d) |
| `useCachedPreload` | `shared/lib` | o resto do molde, 6× (TF-31b) |

- Mesma raiz: guardas satisfeitas pela moldura e literais à mão (TF-45a/b, 46a, 47a/d, 48b, 49b/c, 53a, 54a,
  55a/b); verde mudo e contagem à mão (TF-53b/c); um banco para todos os workers (TF-03a, 05b, 10c, 49a).

### C12 — Premissa morta, código vivo

Quando a premissa de um comentário morre, o código que ela justificava vira o defeito:

- **019/PR-B ("sem parede")**: TF-16b, 21a, 19f, 26a, 38c, 22i, 15d.
- **016/T072-A4 (`base: '/'`)**: TF-06e, 13c, 15d, 19i, 24g (DEC-016), 26h, 47c, 48c.
- **Renomeação para o inglês**: TF-09, 11c, 13c, 16h, 17f, 21f, 42d, 52d.
- **Versão do motor**: "a fórmula não mudou (3.1.0)" no "Recalcular hoje" (TF-20b).
- O `repo-audit` não cobre config, testes, IDs soltos nem ponteiro por linha (TF-03c, 12d, 13d, 33b, 40e, 53f).

### C13 — Ferramental: a mesma configuração em três lugares

- Alias `@/` ×3 (TF-04d, 06b, 07a); configs fora do typecheck (TF-02e, 03d, 04c — o erro do Orval e o do
  `process` são o mesmo); `.prettierignore` largo demais (TF-02d, 37d).

### Cadeias que se somam

1. **Preço errado no Catálogo, gravado como verdade**: TF-33a (`use-catalog.ts` não invalida produtos) +
   TF-27a (`product-mapping.ts`, tabela genérica) → TF-16a (`catalog-page` `observe()` grava esse preço; o
   "preço mudou" some).
2. **Orçamento enviado ao cliente**, todos no caminho do `quote-line-input`: TF-27a + TF-20a (kit parcial) +
   TF-25a (desconto declarado e não aplicado) + TF-41a (item que não se adiciona pelo teclado).
3. **Girar o celular**: TF-13a → TF-21d + TF-18d + TF-19a.
4. **Sessão**: TF-37a + TF-38e → banner some → a fila marca `unauthenticated` sem a volta; nem o e2e nem a
   homologação percebem.
5. **Premium de graça**: TF-21a e TF-16b, a mesma prop.

**Sem ligação (isolados)**: TF-06a, 14a/b, 14c, 22b, 22e, 35a, 35b, 39a, 08, 09.

### Ordem que fecha mais com menos (proposta, aguardando o dono)

1. Arquiteto: descer o domínio de preço + módulo único de mapeamento (C1).
2. TF-02f + registro de caches por uid (C4).
3. `premiumGate` como fonte única e `gate` como prop (C2); `isSessionExpired` + "Entrar de novo" único (C3).
4. Um módulo de apoio compartilhado pelas suítes de teste (C11).
5. DS: `@theme`, primitivos de texto, guarda de uso de `var()` (C7).
6. Shell com uma árvore só e um módulo de cortes (C8).

Os candidatos a OBRIGATÓRIA que mexem com dinheiro (TF-25a, 20a, 27a, 33a+16a, 21a) caem quase todos em C1,
C2 e C4.

## Pontos

### TF-01 — Tokens de estilo: um uso quebrado falha em silêncio · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA

**Origem**: leitura do `index.html`. O dono perguntou se o jeito de trocar de tema é o padrão do
Tailwind, se o projeto usa Tailwind ou SCSS, onde ficam os tokens e se eles são infalíveis.

**Como funciona hoje** (registrado para não ter de redescobrir):
- **Tailwind v4 sim, SCSS não.** O Tailwind está ligado como plugin do Vite. Há zero `.scss`/`.sass`
  e 53 `.css` puros. O uso é misto: classes `tf-*` do design system (~317) e utilitários Tailwind para
  layout (~236). ADR-0007.
- **O tema não usa o recurso do Tailwind.** Não existe nenhum `dark:` no código. O script do
  `index.html` grava `data-theme` no `<html>` antes da primeira pintura. Os tokens são variáveis CSS
  redefinidas por tema, e os componentes só usam as variáveis.
- **Onde ficam os tokens**: `src/styles/tokens/`. Os arquivos `colors.css` e `elevation.css` mudam com o
  tema: o claro está em `:root` e o escuro em `[data-theme="dark"]`. Os arquivos `typography`, `spacing`,
  `radius` e `motion` não mudam. Há dois níveis: os primitivos `--tf-*` e os semânticos (`--bg-base`,
  `--text-link`…), e os componentes usam só os semânticos.
- **Guardas que existem**:
  - `token-parity.test.ts` congela os 88 tokens de cor e exige que existam nos dois temas.
  - `tf-class-uniqueness.test.ts` impede definir a mesma classe duas vezes.
  - O `--warning-text` tem gate de contraste (ADR-0032).

**O problema**: as guardas protegem as **definições** dos tokens, e ninguém confere os **usos**. Uma
variável CSS inexistente não gera erro nem no build nem no console: o navegador descarta a regra.
Medido em 2026-11-27:

| Onde | O que está escrito | Efeito esperado (pelo comportamento do CSS; **não conferido no navegador**) |
|---|---|---|
| `src/features/billing/billing.css:27` | `border: 1px solid var(--border)` | `--border` não existe → cartão de plano do checkout **sem borda** |
| `src/features/history/export-sheet.css:23` | idem | sem borda |
| `src/features/history/record-snapshot-sheet.css:17` | idem | sem borda |
| `src/pages/account/account-page.css:108` | `font-size: var(--fs-body)` | não existe (o real é `--fs-body-sm`) → herda o tamanho do pai |
| `src/pages/history/history-page.css:64` | `var(--color-accent, var(--text-link, #2563eb))` | o 1º nome não existe; funciona pelo fallback, mas engana quem lê |

**Cores escritas à mão, fora dos tokens** (zero em TS/TSX; três no CSS):
- `src/shared/ui/badge.css:46`: `#c9a4ff`, só no escuro. Intencional e documentado: o token não passa
  no contraste AA ali.
- `src/shared/ui/badge.css:34`: `rgba(247, 147, 30, 0.16)` é o laranja da marca escrito à mão (porte
  byte a byte do handoff). Se o laranja da marca mudar, esse fundo não acompanha.

**Evidência (remedição em 2026-11-30, leitura de `styles/`)**: os 5 usos da tabela continuam. Somam-se:
- `src/pages/bom/bom-summary-panel.tsx:102`: `border-[var(--border)]` num `.tsx` — no Tailwind vira
  `border-color` inválido e a borda sai na **cor do texto**, não na sutil pretendida;
- `src/features/bom/channel-rollup.tsx:30`: `--border-soft` (TF-23a).
A guarda de uso segue inexistente.

**Decisão já registrada sobre SCSS**: não adicionar.
- O Tailwind v4 declara não ser projetado para uso com pré-processadores.
- As variáveis `$x` do Sass são de build e não trocam o tema em tempo real.
- As guardas leem `.css`.
- A troca pede um ADR que substitua o 0007.

O único ganho real do SCSS (quebrar o build quando um nome não existe) se consegue com a guarda da
proposta abaixo.

**Proposta, aguardando o dono**:
1. Conferir no navegador as três bordas e o tamanho da fonte da conta (confirmar o efeito acima).
2. Trocar os 4 nomes quebrados pelos tokens certos (provavelmente `--border-default`/`--border-subtle`
   e `--fs-body-sm`) e limpar o `--color-accent`.
3. Criar uma guarda no estilo da `token-parity`: todo `var(--x)` usado precisa estar definido ou ter
   fallback, senão o `gate:all` cai.
4. Decidir se o `rgba` do badge vira token.

---

**Decisão do dono (2026-12-07)**:
- **OBRIGATÓRIA · PRIORIZADO.** Trocar os nomes quebrados pelos tokens certos (`--border` ×3 e no
  `bom-summary-panel.tsx`, `--fs-body`, `--border-soft`) e limpar o `--color-accent` (e o `#2563eb` do fallback).
- **→ ARQUITETURA**: criar a guarda de uso — todo `var(--x)` usado no CSS/TSX precisa existir nos tokens ou ter
  fallback, senão o `gate:all` cai.
- **Cores da marca**: o laranja e o roxo são da identidade e dificilmente mudam; mesmo assim, ficam num lugar só, como
  tokens de marca do design system, e todo uso passa a referenciá-los.
- **SCSS continua fora** (decisão já registrada na rodada de perguntas da stack).
- **Reolhada pedida pelo dono — "que outros contextos de marca estão fora do design system?"** (medido em
  2026-12-07, toda cor literal em `apps/web/src`, `index.html` e `vite.config.ts`, fora de `styles/tokens/`):
  - **TS/TSX: zero cores literais.** Todo o código de tela usa tokens.
  - `badge.css:34` — `rgba(247, 147, 30, 0.16)` é **idêntico** ao token existente `--tf-warning-soft`
    (`colors.css:196`): troca sem mudança visual.
  - `badge.css:46` — `#c9a4ff` (roxo claro, só no escuro) não existe como token (o mais próximo é `--accent-text`
    `#b79aff`): vira token de marca.
  - `segmented.css:71/75` e `badge.css:39` — as cores aparecem só **dentro de comentário** (nada a fazer no código).
  - `index.html:6` (`theme-color`) e `vite.config.ts:54` (`theme_color`) — o roxo da marca `#7800ff` repetido fora
    dos tokens, porque meta tag e manifesto não leem variável CSS (já registrado no **TF-06c**). E o
    `background_color: "#0f0f12"` do manifesto (`vite.config.ts:55`) **não é token nenhum**: é a única cor da
    identidade do app que está totalmente fora do design system. Decidir junto com o TF-06c (uma constante única
    usada pelo `vite.config` e pelo `index.html`, conferida contra `colors.css` por teste).
- **Acréscimo do dono (2026-12-07) — o terminal do `pnpm dev` como canal de diagnóstico · → ARQUITETURA**: além de
  derrubar o `gate:all`, a guarda de tokens deve **avisar no terminal enquanto o projeto roda em desenvolvimento**, e
  não no console do navegador (que é do cliente). O mesmo canal vai servir a outros pontos desta lista. Desenho
  proposto, a confirmar no ADR:
  - **verificações estáticas** (como o nome de token inexistente) rodam num plugin do Vite durante o `pnpm dev`, a
    cada arquivo carregado ou alterado, e escrevem o aviso no terminal, com arquivo e linha;
  - **eventos que só acontecem no navegador** são enviados ao terminal pelo canal que o servidor de desenvolvimento
    do Vite já mantém aberto com a página (HMR), só em desenvolvimento;
  - **nada disso entra no build de produção** (código atrás de `import.meta.env.DEV`, removido pelo build).



> **Ajuste (2026-12-08, ADR-0037 P10)**: um token com fallback (`var(--x, valor)`) deixa de contar como "existe" para
> a guarda — foi um fallback (`--border-soft`, `transparent`) que escondeu uma borda quebrada (TF-23a). Vale a regra
> "falhar alto".

### TF-02 — O cliente gerado pelo Orval (`orval.config.ts` → `src/shared/api/generated.ts`) · PRIORIZADO · → ARQUITETURA

**Origem**: leitura do `orval.config.ts`, mais a pergunta do dono sobre o erro de tipo na linha 23.

**Critério do dono para todo este ponto** (2026-11-27): *a prioridade é a legibilidade*. O código
gerado tem de poder ser lido por um humano, não só por uma IA. O que não traz ganho de legibilidade e
não tem uso previsto deve sair.

**Medições**: feitas em 2026-11-27, gerando variantes numa pasta temporária, fora do repositório. A
reprodução da configuração atual bateu com o `generated.ts` commitado (6.135 linhas). **Nada foi
alterado no repositório.**

#### TF-02a — O formatador (linha 23) · OBRIGATÓRIA · PRIORIZADO

- **O erro de tipo**: o Orval 8 removeu a opção `prettier` e criou `formatter?: "prettier" | "biome" |
  "oxfmt"`. O `prettier: false` é ignorado em silêncio, porque o Orval só lê `formatter`. Na prática a
  linha nunca fez nada. O projeto nasceu no Orval `^8.19.0`, então a linha provavelmente sempre esteve
  errada.
- **Há ganho de legibilidade, e ele é grande.** O `generated.ts` sai hoje no estilo cru do Orval:

  | | Sem formatador (hoje) | Com Prettier |
  |---|---|---|
  | Linhas com mais de 100 colunas | **638** | **3** |
  | Linha mais longa | 368 colunas | 103 |
  | Linhas em branco soltas | 1.861 | 840 |
  | Indentação | errática (2, 3, 4, 6 espaços no mesmo bloco) | a do projeto (4) |

  Pelo critério do dono, então, **o formatador entra**.
- **Estado atual**: o dono já editou a linha 23 para `formatter: "prettier"`. A edição está na
  árvore de trabalho e não foi commitada.
- **⚠ Condição obrigatória para essa edição**: ela só pode ser commitada **junto** com o cliente
  regenerado (`pnpm gen:api` rodado a partir da raiz) e com o `generated.ts` reformatado. Caso
  contrário, o job `contract-drift` do CI regenera o cliente já formatado, compara com o commitado (sem
  formatação) e fica **vermelho**.
- **Custo assumido**: a versão do Prettier passa a fazer parte da saída do gerador. Toda atualização do
  Prettier exige regenerar o cliente no mesmo commit, ou o `contract-drift` acusa uma divergência que
  não tem a ver com a API.

#### TF-02b — Os 45% do arquivo que nada usa · DESCARTADO (substituído pelo TF-02f)

> **2026-11-27, mais tarde no mesmo dia.** O dono definiu como **prioridade** *usar* os hooks
> gerados, porque menos código à mão significa menos boilerplate e mais legibilidade. A análise de
> viabilidade (TF-02f) mostrou que o Orval 8 consegue gerar hooks que já cumprem as regras do
> projeto. A recomendação "remover" abaixo fica registrada como histórico. Ela valia **para os hooks
> como são gerados hoje**, sem configuração.

**O que são.** Por causa da linha 16 (`client: "react-query"`), o Orval gera, além das funções de
chamada e dos tipos, uma camada de React Query para cada operação:

| O quê | Quantos | Para que serve no TanStack Query |
|---|---|---|
| Hooks `useXxx` (`useListBomsApiV1BomsGet`…) | 45 (20 leituras + 25 escritas) | o hook pronto para o componente |
| `getXxxQueryKey` | 20 | a chave de cache da leitura |
| `getXxxQueryOptions` | 20 | a configuração da leitura (chave + função) |
| `getXxxMutationOptions` | 25 | a configuração da escrita |
| Tipos `XxxQueryResult` / `XxxQueryError` | 40 | os tipos de retorno dos hooks |

São **150 exports e ~2.761 linhas (45% do arquivo)**. Cada um deles foi procurado em todo `apps/web/src`
e **nenhum é usado**. O app usa só os outros 502 exports, que são as **funções de chamada**
(`listBomsApiV1BomsGet`…) e os **tipos** (`BomOut`, `ProductIn`…). Os hooks que o app usa de verdade
(`useBoms`, `useProducts`…) são escritos à mão, em outra pasta, por cima dessas funções.

**Por que foram criados.** Foi uma decisão da fundação (2026-06), tomada **antes de existir qualquer
feature**. A escolha do Orval (`docs/decisions/tech-stack-decisions.md`, C1.1) se justificou como "a
única ferramenta madura que faz snake→camel **+ hooks do TanStack**". O FR-C4.1 da spec 002 e o A8
(`docs/decisions/audit-findings.md`) pedem "cliente + hooks do TanStack Query". A suposição da época era
que as features usariam os hooks gerados.

**Por que nenhuma feature os usou.** Não é esquecimento: os hooks gerados **não podem cumprir as
regras que o projeto adotou depois**.
1. **A chave de cache não tem a conta do usuário.** A chave gerada é `["/api/v1/boms"]`, e a do projeto
   é `["boms", uid]`. Com a chave gerada, quem sai e entra com outra conta pode ver, dentro do tempo de
   cache, os dados da conta anterior. Esse é o "identity-leak lesson (D1)", registrado em
   `entities/bom/bom-cache.ts`.
2. **Não existe cache offline.** As leituras premium caem para um cache em IndexedDB por usuário quando
   não há rede (ADR-0018 e o cache offline do E2), e os hooks gerados não têm onde encaixar isso.
3. **Ação não é leitura.** O DEC-054 registra que o hook gerado para exportar PDF/CSV é um `useQuery`.
   Ele guardaria o arquivo em cache e **baixaria o arquivo de novo** sempre que a janela ganhasse foco.
   Por isso o export foi escrito à mão, como `useMutation`.
4. As leituras premium dependem de gate de entitlement e de estado de sessão, que os hooks gerados
   desconhecem.

**Seriam úteis no futuro?** Não. Qualquer hook novo de dado de usuário vai precisar das mesmas regras
1–4, então será escrito à mão como todos os outros. Os endpoints públicos também não aproveitam: o
catálogo de tarifas tem servidor, cache e semente próprios (ADR-0010), e o `health` não é consumido
pelo app.

**Ganho de deixar**: praticamente zero. Esse código não pesa no app em produção, porque o build
descarta export não usado. E, se um dia for preciso, voltar é trocar uma linha de configuração e
regenerar.

**Custo de deixar**:
- (a) 45% do arquivo é ruído para quem lê, contra o critério do dono.
- (b) **É uma armadilha.** O editor autocompleta `useListBomsApiV1BomsGet`, e quem o usar (humano ou
  IA) reintroduz em silêncio o vazamento entre contas da regra 1.
- (c) Cada checagem de tipos processa um volume maior de tipos.

**Recomendação: remover**, trocando a linha 16 para `client: "fetch"`.
- **Medido**: os 502 exports usados continuam existindo (nenhum some, nenhum aparece) e o arquivo cai
  de 6.135 para 3.374 linhas. Com Prettier, ficam 3.492 linhas, e só 3 passam de 100 colunas.
- **Falta conferir na execução**: rodar o typecheck (`gate:all`) para confirmar que as assinaturas das
  funções são idênticas nos dois modos.
- **Documentos a atualizar no mesmo commit**: o comentário da linha 3 do `orval.config.ts`, o FR-C4.1
  da spec 002 e o A8 dizem "hooks". Fica uma Clarification datada.

#### TF-02c — Dividir o arquivo por grupo de rotas · ANALISAR · PRIORIZADO (junto com o piloto do 02f)

- O Orval não divide **por rota**. Ele divide **por tag**, e cada tag é um grupo de rotas que
  corresponde a um arquivo de rotas do backend (`history`, `scenarios`, `boms`…). O contrato tem 24
  caminhos, 45 operações e 12 tags.
- Com `mode: "tags-split"` + `client: "fetch"` (medido), saem **12 arquivos de chamadas**, de 54
  (`me`) a 461 linhas (`history`), mais **85 arquivos de tipos**, um por schema, somando 1.485 linhas.
- **Ganho de legibilidade**: você abre o grupo que interessa em vez de procurar em 3–6 mil linhas, e a
  estrutura espelha o backend. O código de cada operação é o mesmo, só repartido.
- **Custos e cuidados**:
  - **75 arquivos** importam de `@/shared/api/generated` e teriam de mudar. A alternativa é um barril
    `index.ts`, mas barril corta as setas do grafo (o graphify para nele).
  - **Arquivos órfãos**: com `clean: false` e vários arquivos, uma tag ou um schema removido do
    contrato deixa o arquivo antigo para sempre, e o `contract-drift` não percebe. **Exige** mover o
    gerado para uma pasta só dele (por exemplo `src/shared/api/generated/`) e ligar `clean` apenas
    nela.
  - Três configurações citam o nome `generated.ts` e viram padrão de pasta: `eslint.config.mjs:21`,
    `vitest.config.ts:34` e `packages/repo-audit/tests/scan.ts:24`.
- **Ordem**: ~~02b primeiro, depois 02c~~. Substituída em 2026-11-27: o 02c vai junto com o piloto
  do 02f (ver a ordem lá).

#### TF-02d — O `.prettierignore` ignora a pasta inteira · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA

- O `.prettierignore` da raiz ignora `apps/web/src/shared/api/**` (linha 8). Isso cobre o arquivo
  gerado **e** os arquivos escritos à mão ao lado dele (`transport.ts`, `error-messages.ts` e os
  testes), que portanto **nunca são formatados**.
- O comentário da linha 4 do `orval.config.ts` diz que a saída é "exempt from ESLint/Prettier", mas o
  ESLint isenta só o `generated.ts`.
- Se o 02c mover o gerado para uma pasta própria, a correção natural é ignorar **só essa pasta**.

#### TF-02e — Arquivos de configuração fora da checagem de tipos · OBRIGATÓRIA · PRIORIZADO (via TF-04c)

- O `tsconfig.json` de `apps/web` inclui só `src` e `vite.config.ts` (linha 21).
- Por isso o `orval.config.ts` não passa pelo typecheck do `gate:all`, e o erro da linha 23 só
  aparecia no editor.
- A conferir, quando chegarmos neles: `playwright.config.ts`, `playwright.homolog.config.ts` e
  `vitest.config.ts`.
- **Confirmado no `playwright.config.ts` (2026-11-28)**: ver TF-03d. A correção é a mesma do TF-04
  (um tsconfig próprio para os arquivos de configuração).

#### TF-02f — Usar os hooks gerados no lugar dos escritos à mão · ANALISAR · PRIORIZADO · → ARQUITETURA

**Pedido do dono** (2026-11-27): avaliar o uso dos hooks gerados com o que a aplicação tem hoje, e
tratar isso como prioridade, porque quanto menos coisa à mão, menos código, menos boilerplate e mais
legibilidade.

**Resposta curta: é viável.** Com a configuração de hoje, os hooks gerados violam as regras do
projeto. Mas o Orval 8 tem **pontos de personalização** que permitem gerá-los já cumprindo essas
regras, de modo que elas fiquem escritas **uma vez**, num lugar só, em vez de repetidas em cada
entidade. Isso foi **provado com um protótipo gerado** fora do repositório (configuração e arquivo em
pasta temporária, nada alterado no repo).

**O padrão escrito à mão hoje** (exemplo: `entities/bom/use-bom.ts`, 144 linhas). Toda entidade
repete os mesmos blocos:

| Bloco repetido | Onde aparece |
|---|---|
| Chave de cache com o `uid` + `enabled` (logado e com uid) + `retry: false` + `staleTime` | em cada leitura |
| `if (res.status !== 200) throw unreachableStatus(...)` | **30 vezes** em produção, e é um ramo morto: o transporte já lança erro em todo status que não é 2xx. Conferido: nenhum código decide nada pelo `status` |
| `useQuery`/`useMutation` montados à mão | **26** em produção |
| Invalidação depois de escrever, incluindo a de **outra** entidade | em cada escrita. No kit, a chave de produtos é **duplicada de propósito** (`productsQueryKey`), porque o FSD proíbe uma entidade importar outra, e dois testes prendem as duas cópias |
| Pré-carga do cache offline por usuário (IndexedDB) + persistência + estados honestos (`stale`, `isLoading`…) | em cada leitura premium |

**Os quatro recursos do Orval 8.19 que resolvem isso** (todos conferidos nos tipos e no código
instalados):

1. **`override.fetch.includeHttpResponseReturnType: false`**: as funções geradas devolvem **o corpo**,
   e não `{ data, status, headers }`. Somem as 30 verificações de status mortas. O `apiFetch` (mesma
   assinatura) passa a ser o mutador, e o `orvalFetch` deixa de ser necessário.
2. **`override.query.queryOptions`** com um **hook** (nome começando com `use`): o Orval chama essa
   função em **toda** leitura gerada, passando as opções, os parâmetros e `{ url, operationId,
   operationName }`. É ali que se escreve, **uma vez**:
   - a chave com o `uid`;
   - o `enabled`;
   - o `retry`;
   - o `staleTime`.

   E, se preciso, uma decisão por operação (rotas públicas versus premium).
3. **`override.query.mutationOptions`**: o mesmo, para as escritas.
4. **`override.query.mutationInvalidates`**: a invalidação vira **declaração na configuração**. Por
   exemplo, "criar/editar/excluir kit invalida a lista de kits **e** a de produtos", e o Orval gera as
   chamadas. A chave de produtos duplicada some, porque as chaves geradas moram em `shared/api` e
   qualquer entidade pode usá-las.

**O que o protótipo gerou** (com `tags-split` + Prettier; o arquivo de kits ficou com 759 linhas):
- `listBomsApiV1BomsGet()` devolve `Promise<BomOut[]>` direto, sem envelope.
- `useListBomsApiV1BomsGetQueryOptions` passa tudo por `useAppQueryOptions(...)`, o único arquivo à
  mão onde as regras moram.
- A mutação de criar kit já sai com `invalidateQueries` das listas de kits **e** de produtos.
- A chave gerada `["/api/v1/boms"]` invalida por prefixo a chave estendida `["/api/v1/boms", uid]`,
  porque o TanStack compara por prefixo.

**O que NÃO sai de graça e continua exigindo código à mão** (ou decisão):
1. **Cache offline por usuário e os estados honestos.** Duas saídas:
   - (a) **um** helper genérico escrito uma vez, por cima das opções geradas, no lugar das 5 cópias
     por entidade;
   - (b) o persistidor oficial do TanStack (`PersistQueryClientProvider` sobre IndexedDB). Ele já
     herdaria a chave com uid, mas troca o desenho do cache de leitura, o que é **decisão de
     arquitetura** (ADR, `arquiteto`).
2. **A fila offline de envio de snapshots (ADR-0018).** É um motor próprio e continua à mão.
3. **Exportar PDF/CSV (DEC-054).** É ação, não leitura: um override **por operação** transforma o GET
   em mutação, ou o hook continua à mão.
4. **Rotas especiais**: catálogo de tarifas (semente + cache), entitlement (cache próprio) e identidade.
   Precisam de override por operação, ou continuam à mão.
5. Uma camada fina por entidade pode continuar existindo para devolver o formato que a tela consome
   (`BomListState`).

**Ganhos**:
- Somem os 30 ramos mortos, os 26 `useQuery`/`useMutation` montados à mão, os helpers de invalidação
  e a duplicação de chave entre entidades.
- A regra de **não vazar dados entre contas** passa a morar num lugar só, e todo hook gerado fica
  seguro **por construção**. A armadilha do TF-02b (autocompletar um hook gerado inseguro) deixa de
  existir.
- O quanto de código cai **não está medido**. Só um piloto mede sem chute (ver a recomendação).

**Custos e riscos**:
- **Reescrever as 6 entidades e seus testes** (só os testes de `use-history`, `use-catalog` e
  `use-scenarios` somam ~48 KB). O e2e funciona como rede de segurança.
- **Os nomes gerados são ilegíveis** (`useListBomsApiV1BomsGet`). Eles vêm do `operationId` que o
  FastAPI cria por padrão (nome da função + caminho + verbo). A correção está **no backend**: um
  `operationId` próprio (`list_boms`) gera `listBoms`/`useListBoms`. Isso fica anotado para a aba de
  backend (TB). Mudar os nomes muda todos os exports gerados, então convém fazer **junto**.
- Com o `queryOptions` sendo hook, as funções de opções geradas também viram hooks e só podem ser
  chamadas dentro de componente. Por exemplo, não serviriam para pré-carregar dados no loader do
  router. Hoje o app não faz isso.
- O app passa a depender desses recursos do Orval: uma atualização (8.19 → 8.49 pendente) pode mudar o
  código gerado. O `contract-drift` pega a diferença, mas a revisão fica maior.
- **Muda o padrão estabelecido da camada de dados.** Pelo Princípio VIII, a decisão passa pelo
  `arquiteto` e vira ADR antes de implementar.

**Recomendação**:
1. **ADR** (`arquiteto`): "a camada de dados usa os hooks gerados; as regras do projeto moram em
   `useAppQueryOptions`/`useAppMutationOptions` e na configuração do Orval". Incluir a decisão do cache
   offline (1a × 1b).
2. **Piloto no kit (`use-bom.ts`)**: é a menor entidade com CRUD completo e tem o caso da invalidação
   entre entidades. Medir as linhas antes e depois, rodar `gate:all` + e2e, e o dono revisa o diff.
3. Só então, a migração das outras entidades, uma por PR.
4. Ordem dentro do TF-02:
   - `operationId` legível no backend;
   - piloto 02f com o 02a (formatador) e o 02c (divisão por grupo);
   - o 02b deixa de existir como remoção: os hooks ficam e passam a ser usados.

**Evidência da leitura de `entities/` (2026-11-30)**: **30 chamadas** `if (res.status !== X) throw
unreachableStatus(...)` em 10 arquivos, uma por chamada ao cliente gerado, só para estreitar o tipo. Os hooks
gerados eliminam isso. O padrão de leitura offline escrito à mão (TF-31b) é a decisão "1a × 1b" acima,
medida: 6 cópias.
As 5 escritas de `entities/scenario/use-scenarios.ts` repetem o mesmo molde de ~20 linhas (`useQueryClient`
+ `uid` + `useMutation` + `networkMode: "always"` + status + invalidação). Com padrões no `QueryClient`
(TF-13g) e os hooks gerados, cada uma vira poucas linhas.
`entities/catalog/use-catalog.ts`: o hook genérico apaga o tipo gerado (`listFn: () => Promise<{ status:
number; data: unknown }>` + `res.data as T[]`, `:69`, `:94`), e o molde das escritas se repete **10 vezes**.

**Decisão do dono (2026-12-07)** — como sugerido, com o cache offline pela opção **1b**:
- **02a · OBRIGATÓRIA · PRIORIZADO**: ligar `formatter: "prettier"`, commitado **junto** com o `generated.ts` regenerado
  e formatado. O working tree de hoje (só `prettier: false` removido, sem o `formatter`) é o TP-07b e é corrigido no
  mesmo commit.
- **02b · DESCARTADO**: substituído pelo 02f (os hooks gerados ficam e passam a ser usados).
- **02c · PRIORIZADO**: dividir por grupo de rotas (`tags-split`, pasta própria com `clean`), junto com o piloto do 02f.
- **02d · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA**: o `.prettierignore` passa a ignorar só a pasta do gerado (mesmo
  achado do TP-02a; família "lição aplicada a uma cópia só").
- **02e**: decidido no TF-04 (mesma correção).
- **02f · PRIORIZADO · → ARQUITETURA**: ADR com o `arquiteto` → piloto nos **kits** (linhas antes/depois, `gate:all` +
  e2e, o dono revisa o diff) → uma entidade por PR. Vai junto com o `operationId` legível no backend (TB-06e).
- **Cache offline: opção 1b** — o persistidor oficial do TanStack (`PersistQueryClientProvider` sobre IndexedDB) no
  lugar das 6 cópias do padrão offline escrito à mão. Muda o desenho do cache de leitura: o ADR do 02f registra a
  troca, a chave com `uid` (que o persistidor herda) e o que acontece com o cache por usuário na troca de conta.


### TF-03 — `playwright.config.ts`: a configuração do e2e · PRIORIZADO · → ARQUITETURA

**Origem**: leitura do `playwright.config.ts` (2026-11-28). O dono mandou registrar os três candidatos
e apontou o erro do `process` (03d).

#### TF-03a — `reuseExistingServer` reaproveita servidor esquecido · OBRIGATÓRIA · PRIORIZADO

- Linhas 64, 73 e 103: `reuseExistingServer: !process.env.CI`. Fora do CI, se a porta já estiver
  ocupada, o Playwright **não sobe nada**. No servidor 1 isso pula também o `pnpm build`.
- Efeito: um preview esquecido de outra execução faz os testes rodarem contra um **build velho**, e
  um backend esquecido, contra um **banco não resetado**.
- Já custou depuração antes (memória do projeto "E2E orphaned servers"). O que se registrava como
  armadilha do ambiente **nasce desta configuração**.
- A analisar: desligar o reaproveitamento, ou mantê-lo e fazer a execução recusar porta ocupada com
  uma mensagem clara.

#### TF-03b — As portas do backend e do stub repetidas e fixas · ANALISAR · PRIORIZADO (baixo)

- A **8100** aparece em 4 lugares: linhas 24, 72 e 76, mais a constante `E2E_BACKEND_URL` (linha 33),
  que existe e não é usada pelas outras três. A **8200** aparece nas linhas 32 e 106.
- A 4173 e a 9099 podem ser trocadas por variável de ambiente por causa das faixas de portas que o
  Windows reserva. A 8100 e a 8200 **não podem**, embora sofram do mesmo problema.
- O comentário da linha 69 está **desatualizado**: diz que o backend sobe "na localhost:8000", mas ele
  sobe na 8100.

#### TF-03c — Decisões escritas em comentário dentro do código · ANALISAR · PRIORIZADO · → ARQUITETURA

- São cerca de 30 linhas de comentário que explicam decisões (portas do Windows, retries, CORS,
  stub do MP).
- O padrão aprovado em 2026-09-01 (`docs/PADRAO_DE_COMENTARIOS.md`) diz: a explicação vai para
  ADR/DEC/FONTE, e no código fica uma âncora `@doc`.
- **A conferir em `packages/`**: se o `repo-audit` cobre arquivos de configuração fora de `src/`.
  Se não cobre, este arquivo escapou do guarda.

#### TF-03d — `Cannot find name 'process'` no editor · OBRIGATÓRIA · PRIORIZADO (via TF-04c)

- **Visto pelo dono no editor**: erro em toda linha que usa `process`.
- **Causa medida**: o `tsconfig.json` não inclui este arquivo (TF-02e). O editor então o checa com
  as opções padrão, que só enxergam os pacotes de tipos ligados em `apps/web/node_modules/@types`:
  `react` e `react-dom`. **`@types/node` não é dependência do `apps/web`**; existe no store do pnpm
  (26.0.1) só como dependência de outro pacote.
- O `gate:all` não vê o erro porque não checa o arquivo. É o mesmo caso do `orval.config.ts`, linha 23.
- **Não corrigir pondo `"node"` no `types` do `tsconfig.json`**: isso liberaria `process` no código
  do navegador (`src/`) sem o typecheck reclamar. A correção é a do TF-04: um tsconfig separado para
  os arquivos de configuração, com os tipos do Node, mais `@types/node` como devDependency.

**Decisão do dono (2026-12-07)** — como sugerido:
- **03a · OBRIGATÓRIA · PRIORIZADO**: desligar o `reuseExistingServer`; porta ocupada faz a execução parar com mensagem
  clara, escrita no terminal (o canal de diagnóstico do TF-01).
- **03b · PRIORIZADO (baixo)**: uma constante por porta, todas configuráveis por variável de ambiente; corrigir o
  comentário que diz 8000.
- **03c · PRIORIZADO · → ARQUITETURA**: levar as explicações para DECs e alargar o `repo-audit` aos arquivos de
  configuração (junto com o TP-18b).
- **03d**: decidido no TF-04 (mesma correção).


### TF-04 — `tsconfig.json` de `apps/web` · PRIORIZADO · → ARQUITETURA

**Origem**: leitura do `tsconfig.json` (2026-11-28). O dono apontou o erro da linha 7.

#### TF-04a — `baseUrl` obsoleto (linha 7) · OBRIGATÓRIA · PRIORIZADO

- **Visto pelo dono no editor**: "Option 'baseUrl' is deprecated and will stop functioning in
  TypeScript 7.0".
- **Medido**: o TypeScript instalado no projeto é o **5.9.3**, e `tsc --noEmit -p apps/web` passa
  **sem nenhum erro**. A mensagem é do **TypeScript 6** que o editor usa (ver 04b). O projeto não
  quebra hoje, mas quebra quando subir para o TS 7.
- **Correção proposta**: apagar o `baseUrl` e escrever o alias relativo,
  `"paths": { "@/*": ["./src/*"] }`. Desde o TS 4.1, `paths` funciona sem `baseUrl`.
- **Medido também**: o `baseUrl` permite importar `"src/..."` sem prefixo, e **0** arquivos fazem isso.
  O alias `@/` é usado em **256** arquivos e continua igual com a correção.
- **Não recomendado**: silenciar com `"ignoreDeprecations": "6.0"`. Isso só empurra o problema para o
  TS 7.

#### TF-04b — O editor e o gate usam versões diferentes do TypeScript · ANALISAR · PRIORIZADO

- O editor roda o TS **6.x** e o `gate:all` roda o **5.9.3**. Então o editor mostra erros que o gate
  não pega (o `baseUrl`), e o contrário também pode acontecer.
- Caminhos (a decidir na aba Paralelos, porque ficam na raiz): fixar o editor na versão do workspace
  (`.vscode/settings.json` → `typescript.tsdk`), e/ou subir o TypeScript do catálogo do pnpm para o 6.

#### TF-04c — Arquivos de configuração sem tsconfig (fecha TF-02e e TF-03d) · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA

- O `include` (linha 21) cobre só `src` e `vite.config.ts`. Ficam de fora `orval.config.ts`,
  `playwright.config.ts`, `playwright.homolog.config.ts` e `vitest.config.ts`.
- O `vite.config.ts` usa `process` e passa, porque os tipos do Node chegam por dentro dos tipos do
  próprio Vite.
- O `types` (linha 6) restringe a `vite/client` e `vite-plugin-pwa/client`, e isso está **certo para
  `src/`** (código de navegador não deve enxergar `process`).
- **Proposta**: o padrão do template oficial do Vite.
  - `tsconfig.json` com `references` para dois arquivos;
  - `tsconfig.app.json`: `src`, DOM, tipos do Vite;
  - `tsconfig.node.json`: os `*.config.ts`, com tipos do Node;
  - `@types/node` como devDependency;
  - o typecheck do `gate:all` passa a checar os dois.
- Isso fecha o TF-02e e o TF-03d de uma vez.

#### TF-04d — O alias `@/` declarado em três lugares · ANALISAR · PRIORIZADO (baixo)

- O alias está em `paths` aqui, em `resolve` no `vite.config.ts` (linha 66) e em `resolve` no
  `vitest.config.ts` (que diz espelhar o Vite).
- A confirmar ao ler esses dois arquivos: se dá para ter **uma** fonte só, com o Vite lendo o `paths`
  do tsconfig.
- Os comentários das linhas 10–14 e 16–18 são decisões dentro do código, o mesmo caso do TF-03c.

**Decisão do dono (2026-12-07)** — como sugerido:
- **04a · OBRIGATÓRIA · PRIORIZADO**: apagar o `baseUrl` e escrever `"paths": { "@/*": ["./src/*"] }` (o TS 7 já saiu,
  TP-20).
- **04b · PRIORIZADO**: fixar o editor no TypeScript do workspace (`.vscode/settings.json` → `typescript.tsdk`) agora;
  o upgrade do TypeScript vai com o TP-20, num PR próprio.
- **04c · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA** ("todo arquivo que roda é conferido"): `tsconfig.app.json`
  (`src`, navegador) + `tsconfig.node.json` (os `*.config.ts`, Node) + `@types/node` como devDependency; o `gate:all`
  confere os dois. Fecha o TF-02e e o TF-03d; a mesma regra vale para o TP-19a (`.mjs` do `fee-ingest`).
- **04d · PRIORIZADO (baixo)**: o alias numa fonte só (o `paths` do tsconfig), lida pelo Vite e pelo Vitest; as
  explicações das linhas 10–18 vão para DEC.


### TF-05 — `playwright.homolog.config.ts`: a suíte da homologação automatizada · PRIORIZADO (opção B: migrar e apagar)

**Origem**: leitura do `playwright.homolog.config.ts` (2026-11-29). O dono perguntou se remover o
arquivo causa dano e mandou registrar para analisar depois.

**O que é**: a config da bateria de estresse de agosto (773 verificações, 35 achados, relatório em
`docs/homologacao/automatizada/RELATORIO.md`). Ela herda tudo do `playwright.config.ts` e troca a
pasta (`tests/homologacao`), o setup, o retry, o timeout, o reporter e os projetos.

#### TF-05a — O comentário contradiz o código · DESCARTADO (a suíte sai, 05e = B)

- A linha 7 diz que a suíte reusa "o mesmo globalSetup do e2e".
- A linha 15 aponta para `tests/homologacao/global-setup.ts`, um arquivo **diferente** (os dois
  existem). Ou o comentário está velho, ou a troca foi acidental.

#### TF-05b — `retries: 0` com execução paralela não garante "vermelho = defeito" · DESCARTADO (a suíte sai, 05e = B)

- Esta config usa `retries: 0` + `fullyParallel`, contra um banco e um backend só.
- A config do e2e (linha 48) diz que essa combinação gera falhas de concorrência sob carga que não são
  defeito do produto, e por isso adotou retry.
- Saídas: `workers: 1` (vermelho confiável) ou aceitar retry.

#### TF-05c — O trace nunca é gravado · DESCARTADO (a suíte sai, 05e = B)

- O arquivo herda `trace: "on-first-retry"` e não tem retry, então nunca existe trace de uma falha.
- Correção natural: `trace: "retain-on-failure"`.

#### TF-05d — Nada roda esta suíte · DESCARTADO (a suíte sai, 05e = B)

- Não há script no `package.json`, e nenhum CI a chama. O único caminho é o comando manual em
  `RELATORIO.md:263`.
- A config não muda desde 31/08 (commit só de formatação). Os testes da pasta receberam manutenção
  em 28/08 e 31/08 sem ninguém rodar a suíte para conferir.

#### TF-05e — Manter, aproveitar ou apagar a suíte · ANALISAR · PRIORIZADO (opção B)

- **Remover só a config não quebra nada que roda hoje** (medido em 2026-11-29): nenhum código a
  importa, o Vitest só roda `src/**/*.test.{ts,tsx}` e o e2e usa `tests/e2e`.
- **Mas é a pior opção**: os 12 arquivos de `tests/homologacao/` (~266 KB) viram código morto que
  ainda recebe manutenção.
- Perde-se a régua para reconferir os achados. O PR #58 corrigiu 26 dos 35, e o critério de pronto do
  `PLANO-CORRECAO.md:249` era rodar esta suíte de novo. O estado dos 9 restantes **não foi
  conferido**.
- Opções:
  - **A. Manter**: ganha um script (`pnpm homolog`), e corrigem-se 05a–05d.
  - **B. Aproveitar e apagar**: as verificações úteis migram para o e2e (algumas já migraram, como
    `overflow-geometria` e `focus-none`), depois apagam-se a config e a pasta, e os documentos são
    marcados como históricos.
  - **C. Apagar as duas** e aceitar a perda.
- Ponteiro já quebrado hoje: um comentário de `tests/e2e/focus-none.spec.ts` cita
  `tests/homologacao/_diag-foco.spec.ts`, que não existe mais.
- O arquivo também herda o TF-03a (servidor reaproveitado) e o TF-04c (fora do typecheck). As
  correções daqueles pontos o cobrem.

**Decisão do dono (2026-12-07)** — como sugerido:
- **05e · PRIORIZADO, opção B**: as verificações que valem migram para o e2e (que roda no CI); depois saem o
  `playwright.homolog.config.ts` e a pasta `tests/homologacao/`, e o `RELATORIO.md` é marcado como histórico. O que
  migra é decidido item a item no TF-52 a TF-55.
- **05a–05d · DESCARTADO**: a suíte sai.
- **Os 9 achados de agosto nunca reconferidos** (o PR #58 corrigiu 26 de 35) entram na Rodada 1 visual.
- Ponteiro a corrigir na mesma remoção: `tests/e2e/focus-none.spec.ts` cita `tests/homologacao/_diag-foco.spec.ts`,
  que não existe mais.


### TF-06 — `vite.config.ts`: o build e o PWA · PRIORIZADO · → ARQUITETURA

**Origem**: leitura do `vite.config.ts` (2026-11-29). O dono deixou registrar se fosse importante.

#### TF-06a — O offline não guarda as fontes nem os ornamentos · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA

- O `includeAssets` (linhas 32–42) guarda para uso offline só `favicon.svg`, os dois ícones do app e
  `brand/logo/*.{svg,png}`. O padrão do plugin guarda só `js`, `css` e `html`.
- **Ficam de fora**:
  - `public/brand/fonts/` (6 `.woff2`), usadas pelo CSS via `url("/brand/fonts/…")`;
  - `public/brand/ornaments/`, usados como **máscara** CSS (`url("/brand/ornaments/…")`).
- **Efeito esperado** num boot frio sem rede: o texto cai na fonte reserva, e os ornamentos somem
  (uma máscara que não carrega esconde o elemento).
- **Correção de 2026-11-30 (leitura de `public/`)**: o componente `Ornament` é exportado pelo
  `shared/ui`, mas **nenhuma tela o usa**. Hoje o efeito real é **só o das fontes**; os ornamentos viram
  questão de código sem uso (ver a leitura de `public/`).
- **Medido**: o `dist/sw.js` local tem 0 fontes e 0 ornamentos no precache (só os 10 logos). Esse build
  é de 30/08, anterior à última mudança dos assets (`beb7031`, 01/09). **Falta confirmar** com um build
  novo e o app offline no navegador.
- **É a 3ª vez da mesma classe de defeito**: 009/T016-N5 (logo SVG) e 016/T072-A1 (logo PNG). O
  comentário da linha 40 já reconhece que "o glob por EXTENSÃO é o defeito recorrente", e a correção da
  época acrescentou mais uma extensão, em vez de fechar a classe.
- **Correção natural**:
  - guardar `brand/**` inteiro (as 6 fontes somam ~127 KB, aceitável);
  - um teste que confira que todo asset de `public/` usado pelo código está no manifest do service
    worker, para a classe não voltar.

#### TF-06b — O alias `@/` pode ter uma fonte só · ANALISAR · PRIORIZADO (baixo, com o TF-04d)

- **Medido**: o Vite instalado (8.1.0) tem `resolve.tsconfigPaths: true`, e com isso ele lê o `paths`
  do `tsconfig.json`.
- O `alias` da linha 67 e a cópia do `vitest.config.ts` podem sair. Isso resolve o TF-04d.
- Confirmar no `vitest.config.ts` se o Vitest herda o mesmo comportamento.

#### TF-06c — A cor da marca escrita em 3 lugares · ANALISAR · PRIORIZADO

- `#7800ff` aparece no `manifest.theme_color` (linha 54), no `<meta name="theme-color">` do
  `index.html` (linha 6) e no token `--tf-purple` (`src/styles/tokens/colors.css:22`).
- Nada confere se as três batem.
- O `background_color` (`#0f0f12`, linha 55) é a cor da tela de abertura do app instalado. Ver se bate
  com o fundo do tema.

#### TF-06d — Falta o ícone "maskable" (TD-016) · ANALISAR · PRIORIZADO (antes do E7)

- Linha 58: a variante maskable é um item pendente desde o E1.
- Sem ela, o ícone instalado no Android pode aparecer cortado ou dentro de um círculo branco.
- Passa a pesar mais com o app Android (E7).

#### TF-06e — Decisões em comentário dentro do código · ANALISAR · PRIORIZADO · → ARQUITETURA

- Linhas 8–19 (o `base`), 27–31 e 37–40 (o precache): a mesma classe do TF-03c.
- Nota: o defeito do `base: "./"` descrito nas linhas 8–19 (página em branco em rota de 2 segmentos)
  está **resolvido** desde o 016/T072-A4.

**De passagem (não é ponto ainda)**: o `icon.tsx` diz que os ícones lucide "também" ficam em
`public/brand/icons/lucide/`. Essa pasta pode ser uma cópia que nada usa. Conferir em `src/shared/ui`.

**Decisão do dono (2026-12-07)** — como sugerido:
- **06a · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA**: pré-carregar `brand/**` inteiro e criar o teste que confere que
  todo asset de `public/` usado pelo código está no manifest do service worker (fecha a classe, 3ª ocorrência). A
  confirmação offline no navegador entra na Rodada 1.
- **06b · PRIORIZADO (baixo)**: `resolve.tsconfigPaths: true` — é o "como" do TF-04d.
- **06c · PRIORIZADO**: uma constante única de marca usada pelo `vite.config` e pelo `index.html`, conferida por teste
  contra `colors.css`; o `background_color` (`#0f0f12`, fora dos tokens) passa a ser o fundo do tema escuro (decisão
  do TF-01: cores da marca num lugar só).
- **06d · PRIORIZADO (antes do E7)**: o ícone maskable, com o design.
- **06e · PRIORIZADO · → ARQUITETURA**: explicações para DEC, junto com o TF-03c; o comentário do `base` conta um
  defeito já resolvido (016/T072-A4).


### TF-07 — `vitest.config.ts`: a config dos testes unitários · PRIORIZADO

**Origem**: leitura do `vitest.config.ts` (2026-11-30). Registrado pelo mesmo critério do TF-06.
O dono dispensou a leitura do `package.json`.

**Fato que liga os pontos**: este arquivo **não herda** o `vite.config.ts`. Ele usa o `defineConfig` do
`vitest/config` sozinho, sem `mergeConfig`. Os testes rodam sem os plugins (react, tailwind, PWA) e
sem o `dedupe` do React. Esta config é um projeto do `vitest.config.ts` da **raiz** (fica para a aba
Paralelos).

#### TF-07a — O alias é cópia manual do Vite (fecha com TF-04d / TF-06b) · ANALISAR · PRIORIZADO

- A linha 9 repete o alias da linha 67 do `vite.config.ts`, e o comentário da linha 6 diz "mirrors".
  Nada confere se as duas cópias batem.
- Como este arquivo não herda o Vite, ligar `tsconfigPaths` só no `vite.config.ts` **não** basta. Há
  duas formas de ter uma fonte só:
  - `resolve.tsconfigPaths: true` nos dois arquivos;
  - este arquivo herdar o Vite via `mergeConfig` (aí os plugins também entram nos testes, o que precisa
    ser avaliado).

#### TF-07b — Testes e app montados por configs diferentes · ANALISAR · PRIORIZADO (baixo)

- Medido: hoje não há efeito. O `src` importa 0 módulos `virtual:pwa*`, e o JSX sai do `tsconfig`.
- O risco é futuro: um plugin ou opção de resolução acrescentado ao `vite.config.ts` muda o app e **não**
  muda os testes, e os dois divergem em silêncio. Vale decidir junto com o 07a.

#### TF-07c — `passWithNoTests: true` · DESCARTADO (o piso de cobertura pega o caso)

- Se o `include` (linha 12) quebrar por um erro de digitação ou uma pasta movida, este projeto passa
  **verde com zero testes**.
- **A conferir na aba Paralelos**: se a cobertura mínima configurada na raiz pega esse caso. Se pegar,
  o risco é baixo. Se não pegar, um gate verde estaria rodando nada.
- **Respondido em 2026-11-30**: a raiz tem piso **por glob** (`apps/web/src/**`: 77/73/74/78). Zero
  testes daria 0% de cobertura e derrubaria o gate. O risco é **baixo**.

#### TF-07d — O ambiente DOM declarado arquivo a arquivo · ANALISAR · PRIORIZADO (baixo)

- O padrão é `environment: "node"` (linha 14). Medido: **104 dos 151** arquivos de teste declaram
  `// @vitest-environment jsdom` no topo (os 94 `.test.tsx` e mais 10 `.test.ts`).
- É explícito e legível por arquivo, mas é uma linha repetida 104 vezes.
- O `environmentMatchGlobs` saiu no Vitest 4 (instalado: 4.1.9). A alternativa atual são dois
  `projects` (node / jsdom) separados por convenção de nome.
- Avaliar pelo critério do dono (menos boilerplate × legibilidade): a declaração no arquivo diz na
  hora em que ambiente ele roda; a convenção de nome esconde isso na config.

#### TF-07e — `testTimeout: 20_000` · ANALISAR · PRIORIZADO (baixo)

- O teto foi medido (comentário das linhas 15–17): páginas pesadas passam de 5 s sob a suíte completa
  com cobertura.
- É 4× o padrão, então um teste lento de verdade só falha muito tarde.
- A config de timeout está dividida entre a raiz e este arquivo ("o root não propaga").
- O comentário é decisão dentro do código, a classe do TF-03c.

**Decisão do dono (2026-12-07)** — como sugerido:
- **07a · PRIORIZADO**: `resolve.tsconfigPaths: true` no `vite.config.ts` **e** aqui (forma concreta do TF-04d).
- **07b · PRIORIZADO (baixo)**: uma base comum de resolução (+ `dedupe` do React) usada pelos dois arquivos, sem levar
  os plugins de PWA/Tailwind para os testes.
- **07c · DESCARTADO**: o piso de cobertura por glob da raiz (77%) derruba o gate com zero testes.
- **07d · PRIORIZADO (baixo)**: dois grupos pela extensão — `.test.tsx` roda no jsdom, `.test.ts` sem; somem 94 linhas
  `@vitest-environment jsdom`; os 10 `.test.ts` que precisam de DOM mantêm a linha ou viram `.tsx`.
- **07e · PRIORIZADO (baixo)**: o `testTimeout` de 20 s fica só aqui; a cópia inerte da raiz sai (TP-02e); a explicação
  vai para DEC.


### TF-08 — `apps/web/.rtk-tee/`: sobra local para apagar · OBRIGATÓRIA · PRIORIZADO

**Origem**: leitura da pasta `.rtk-tee/` (2026-11-30). O dono decidiu **remover**.

- **O que é**: um único arquivo, `full-e2e-e6a2.json`. É o relatório JSON do Playwright de uma execução
  de **21/07/2026** que falhou no setup (`uv run alembic upgrade head`) e rodou **0 testes**.
- **Não é saída do rtk**: o tee do rtk está fixado na raiz (`RTK_TEE_DIR` =
  `D:\projects\3dprecify\.rtk-tee`) e grava `<timestamp>_<comando>.log`. Alguém usou o nome da pasta
  como depósito, porque o `.gitignore` da raiz (linha 63) ignora `.rtk-tee/` em qualquer nível.
- **Remover não tem efeito**: a pasta não está no git, e nenhum código ou documento aponta para ela.
- **Ação**: apagar `apps/web/.rtk-tee/`. É uma limpeza local, sem commit.
- **Para não voltar (decidir na aba Paralelos)**: trocar a linha 63 do `.gitignore` por `/.rtk-tee/`
  (só a raiz). Assim um depósito fora do lugar aparece no `git status` em vez de sumir.
- **Notas para a aba Paralelos (TP)**:
  - a pasta da raiz tem 29 arquivos, acima do `max_files = 20`, porque inclui logs postos à mão
    (`push-*.log`);
  - o rtk está **sem hook instalado** nesta máquina (aviso "No hook installed" em todo comando), então a
    economia do ADR-0022 pode não estar ativa.

**Decisão do dono (2026-12-07)** — como sugerido:
- **OBRIGATÓRIA · PRIORIZADO**: apagar `apps/web/.rtk-tee/` (limpeza local, sem commit), executada depois da fase de
  decisão.
- **PRIORIZADO (baixo)**: o `.gitignore` passa a ignorar só a pasta da raiz (`/.rtk-tee/`).
- **PRIORIZADO (ambiente)**: reinstalar o hook do rtk (`rtk init -g`) e atualizá-lo (0.43 → 1.2.1, memória da
  reentrada) — todo comando desta sessão imprimiu "No hook installed", então a economia do ADR-0022 provavelmente não
  está ativa.


### TF-09 — `public/`: textos desatualizados que enganam quem lê · OBRIGATÓRIA · PRIORIZADO (baixo) · → ARQUITETURA

**Origem**: leitura da pasta `public/` (2026-11-30). O dono mandou registrar **só** este item. O
candidato "assets sem uso" (os 35 SVGs lucide, 6 variantes de logo, os 4 ornamentos com o componente
`Ornament`) **não foi registrado**, por decisão do dono.

- `public/brand/fonts/.gitkeep` diz que as fontes estão "**ABSENT for now (TD-014)**" e que o fallback
  renderiza "until they are delivered". As **6** `.woff2` estão na pasta e são usadas pelo
  `@font-face` de `src/styles/base.css`. O texto está desatualizado, e o arquivo `.gitkeep` nem é mais
  necessário, porque a pasta não está vazia.
- `src/shared/ui/icon.tsx` (linha 7) diz "the same **43-SVG** source also lives in
  `public/brand/icons/lucide`". A pasta tem **35** SVGs, e o mapa embutido tem **27** ícones.
- `src/shared/ui/ornament.tsx` / `ornament.css`: a classe ainda se chama `tf-grafismo`, nome de antes
  da renomeação para o inglês (`beb7031`). A pasta já virou `ornaments/`.
- Verificar o TD-014 no registro de dívidas: se ainda consta como aberto, fechá-lo.

**Decisão do dono (2026-12-07)** — como sugerido:
- **OBRIGATÓRIA · PRIORIZADO (baixo)**: apagar o `public/brand/fonts/.gitkeep` (o TD-014 foi fechado em 2026-07-03,
  `docs/decisions/audit-findings-r2.md:220`); tirar a contagem do `icon.tsx:7` (43 escrito, 35 na pasta, 27 no mapa —
  um número escrito à mão sempre envelhece); renomear `tf-grafismo` → `tf-ornament`.
- **→ ARQUITETURA**: a família "afirmação que envelhece e ninguém vê" (comentário, contagem, estado escrito à mão),
  com TP-05a, TP-16d, TP-17a e outros.
- **Arquivos sem uso**: continuam fora, como decidido na leitura.


### TF-10 — `tests/` e `test-results/`: as suítes do Playwright · PRIORIZADO · → ARQUITETURA

**Origem**: visão geral das pastas `tests/` e `test-results/` (2026-11-30). O dono mandou registrar os
três candidatos.

**Como está** (para não redescobrir):
- `tests/e2e/`: 50 specs + 3 auxiliares (`global-setup.ts`, `history-helpers.ts`,
  `billing-helpers.ts`), ~219 testes, cada um nos 2 projetos (desktop e Pixel 7). Config: TF-03.
- `tests/homologacao/`: 12 arquivos, a bateria de agosto. Config: TF-05.
- `test-results/`: os artefatos da última execução (contexto de erro, trace) e o `.last-run.json`
  (usado pelo `--last-failed`). Está fora do git (`.gitignore:34`). A cópia local é de 30/08.

#### TF-10a — Geradores de evidência misturados com a suíte de regressão · ANALISAR · PRIORIZADO

- Os 9 `porte-*.spec.ts` (2.064 linhas) só rodam com `PORTE_SCREENSHOTS=1` e gravam imagens em
  `specs/019-porte-design/evidencias/`. São ferramenta de homologação do 019, não proteção contínua.
- Pelo mesmo interruptor, também são evidência sob demanda: `a11r-catalogo-densidade.spec.ts` (inteiro)
  e um bloco de `calculator-layout.spec.ts` (linha 425).
- **Atenção**: `porte-medidas` (11 asserções) e `porte-pr-f-t093` (25 asserções) **não tiram
  screenshot**. Podem ser guardas de verdade presos atrás do interruptor de evidência e, nesse caso,
  **não rodam no CI**. Confirmar na leitura arquivo a arquivo.
- O dilema é o do TF-05e:
  - manter como está;
  - separar numa pasta e config próprias (por exemplo, junto da `tests/homologacao`);
  - ou apagar depois da homologação do 019, promovendo para o e2e o que for guarda de verdade.

#### TF-10b — A corrida "liberar premium antes de a conta existir" continua, e o retry a esconde · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA

- **Medido em `test-results/` (30/08)**: o `.last-run.json` diz `"status": "passed"`, e mesmo assim a
  pasta guarda a falha da 1ª tentativa de `porte-screenshots-pr-e` ("Enviar habilitado", light,
  mobile). O retry passou.
- **Causa** (do `error-context.md`): o `grant_premium` rodou antes de a conta existir no backend
  ("no existing account matches … the user must sign in once first"). A conta é criada na hora, só na
  1ª requisição autenticada, e o teste não esperou por ela.
- A memória do projeto dá essa corrida como "endurecida" (E5), e o caso de 30/08 mostra que **não está
  morta**.
- Liga-se ao TF-03 (retries no e2e) e ao TF-05b: um relatório verde com uma instabilidade por baixo é
  falsa segurança. Correção na causa: o auxiliar de premium **esperar** a conta existir (consultar o
  backend até ela aparecer) em vez de depender do retry.
- **Correção (2026-11-30, leitura de `tests/e2e/history-helpers.ts`)**: a espera **já existe** — o
  `grantPremium` repete por até 15s enquanto a conta não existe — e a falha de 30/08 aconteceu **com ela**
  (o `porte-screenshots-pr-e` usa o auxiliar; o `error-context.md` mostra o erro depois de esgotar a
  espera). A causa real: o auxiliar espera **passivamente** por uma requisição autenticada que ele não
  provoca, e depois do cadastro a Calculadora não fez nenhuma a tempo. Correção: o auxiliar **provoca** a
  criação da conta (abrir `/conta` ou chamar `/api/v1/me`) antes de conceder. Ver TF-43a.

#### TF-10c — Os `skip` do e2e · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA

- **Medido**: 13 arquivos têm `skip`, e **todos são condicionais**. Não há teste pulado em silêncio:
  - **11**: interruptor de evidência `PORTE_SCREENSHOTS` (os 9 `porte-*`, `a11r-catalogo-densidade` e o
    bloco de `calculator-layout`). Ver o 10a.
  - **3**: `billing.spec.ts`, `billing-lifecycle.spec.ts` e `billing-teasers.spec.ts` rodam **só no
    chromium**, porque "checkouts concorrentes de dois projetos compartilham UM banco de e2e".
- **Consequência**: a cobrança **nunca é testada no viewport de celular** (Pixel 7).
- A causa é a mesma raiz do TF-03 e do TF-05b: **um banco só para todos os workers**. Avaliar:
  - dados isolados por teste ou por worker (por exemplo, um usuário e uma assinatura únicos por teste
    já isolariam);
  - ou um banco por projeto.

**Decisão do dono (2026-12-07)** — como sugerido:
- **10a · PRIORIZADO**: separar agora os geradores de evidência (`porte-*`, `a11r-catalogo-densidade`, o bloco de
  `calculator-layout`) numa pasta e config próprias (`tests/evidencia/`), porque ainda servem à homologação do 019 na
  Rodada 1; as verificações reais presas atrás do interruptor (`porte-medidas`, `porte-pr-f-t093`) sobem para o e2e e
  passam a rodar no CI. A lista exata se decide no TF-51.
- **10b · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA**: o auxiliar de Premium **provoca** a criação da conta
  (`/api/v1/me`) antes de liberar (TF-43a); um retry que passou precisa aparecer no relatório, não sumir.
- **10c · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA**: dados únicos por teste (usuário e assinatura próprios), para os
  dois projetos rodarem juntos sobre o mesmo banco; a cobrança passa a ser testada também no celular (Pixel 7).


### TF-11 — `src/`: a estrutura das camadas (ponto estrutural) · PRIORIZADO · → ARQUITETURA

**Origem**: visão geral da pasta `src/`, a pedido do dono (2026-11-30), antes da leitura arquivo a arquivo.

**Como está** (para não redescobrir):
- FSD-Lite em 6 camadas mais `styles/`, e o `main.tsx` solto na raiz. Medido em 2026-11-30:

  | Camada | Código | Testes | Linhas de código |
  |---|---|---|---|
  | `app/` | 3 | 3 | 435 |
  | `pages/` | 36 | 32 | 4.855 |
  | `widgets/` | 6 | 4 | 529 |
  | `features/` | 83 | 51 | 10.372 |
  | `entities/` | 22 | 18 | 2.798 |
  | `shared/` | 72 | 40 | 9.869 (6.135 são o `shared/api/generated.ts` do Orval; à mão, ~3,7 mil) |
  | `styles/` | só CSS | 3 | — |

- As fronteiras são cobradas no lint (`eslint.config.mjs` da raiz, `boundaries/dependencies`, com tudo
  proibido por padrão). **Medido**: nenhuma feature importa outra feature, e nem `shared` nem
  `entities` importam de camadas acima.

#### TF-11a — Páginas gordas · ANALISAR · PRIORIZADO · → ARQUITETURA (resolvido pela C1)

- No FSD, a página só compõe as camadas de baixo. Mas: `pages/bom/bom-page.tsx` tem 499 linhas,
  `pages/catalog/product-page.tsx` tem 417 e `pages/calculator/calculator-page.tsx` tem 387.
- Isso sugere estado e regra de negócio morando na página. Confirmar na leitura de `pages/`: o que
  ali é composição e o que deveria estar numa feature.

#### TF-11b — Nenhuma "porta de entrada" (`index.ts`) por slice · DESCARTADO (regra do FSD-Lite, registrar em DEC)

- Só `shared/ui` e `shared/fee-catalog` têm `index.ts`.
- **Medido**: 596 imports entram em arquivos internos de outro slice (`@/camada/slice/arquivo`), contra
  128 que param na raiz do slice. O lint não cobra uma porta de entrada.
- **A favor de deixar como está**, pelo critério do dono: zero boilerplate de barrel.
- **Contra**: renomear um arquivo interno quebra quem está fora, e o import não diz o que é público e
  o que é detalhe interno.
- Decidir: aceitar como regra do "Lite" (e escrever isso) ou exigir uma porta de entrada por slice.

#### TF-11c — Nomes que não batem entre camadas · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA

- `entities/scenario` está no singular e `features/scenarios` no plural.
- O domínio se chama `bom` no código e "Kits" na tela. Pela regra do refactor de nomes (identificador
  em inglês, rota e texto em pt) isso parece intencional, mas quem lê precisa saber o mapa. Avaliar se
  basta um glossário curto ou se algum nome muda.
- **Evidência (leitura de `shared/lib/`, 2026-11-30)**: o commit `b3c4788` diz que `apps/web` ficou "em ZERO"
  identificadores em português. Não ficou: só em `shared/lib` restam `useRailForcado`/`RAIL_FORCADO_QUERY`
  (exportados), `comErro`/`onEntendi` (interface pública do `useFieldWarning`), os parâmetros `nome`,
  `bruto`, `valorBruto`, `temErro` e locais (`acima`, `teto`, `pecaExiste`, `resultado`, `erro`). O
  inventário varreu declarações e deixou passar parâmetros e campos. E **9 comentários + 1 `describe`**
  citam nomes que não existem mais (`useAvisoDeCampo`, `avisoDeCampo`, `avisosDePlausibilidade`,
  `plausibilidade.ts`): `field-notice.tsx:10`, `controlled-field.tsx:17`, `time-hm-field.tsx:22`,
  `machine-cost-fields.tsx:195–197`, `bom-line-card.tsx:102`, `calculator.pt-br.ts:118`,
  `plausibility-dismiss-store.ts:12`, `machine-readout.test.tsx:135`, `plausibility.test.ts:157`.

- **Evidência (grupo 4 do e2e, 2026-12-01)**: comentários de teste ainda citam os nomes antigos —
  `catalogo-page.tsx`, `produto-page.tsx`, `CatalogoPage` (`catalog-recalculo.spec.ts:110,171,248,432`),
  `deep-links.spec.ts:160`, `scenarios-manage.spec.ts:9`.

**Decisão do dono (2026-12-07)** — como sugerido:
- **11a · PRIORIZADO · → ARQUITETURA**: resolvido pela raiz C1 da Consolidação (descer o domínio de preço para uma
  camada compartilhável); as páginas emagrecem como consequência, sem refatoração própria.
- **11b · DESCARTADO**: o FSD-Lite fica sem porta de entrada por slice; o motivo vai para um DEC ("menos boilerplate,
  e o grafo de código não se corta no barril").
- **11c · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA**: terminar a renomeação (parâmetros, campos e comentários, não só
  declarações), corrigir os comentários que citam nomes mortos, normalizar singular/plural, e escrever um glossário
  curto tela ↔ código (Kits = `bom`, Simulações = `scenarios`, Orçamentos = `history`/`quote`…), que serve à busca do
  TF-40f; o guarda de nomes passa a olhar parâmetros, campos e comentários.


### TF-12 — `src/main.tsx`: o boot do app · PRIORIZADO

**Origem**: leitura do `main.tsx` (2026-11-30).

**Como está** (para não redescobrir):
1. **No carregamento do módulo**, nesta ordem:
   - o `env` é validado com Zod já no import;
   - `initObservability` liga o Sentry (sem DSN, não faz nada);
   - `applyInitialTheme()`;
   - `void initSessionListener()`: espera o `authStateReady()` do Firebase, grava o status e depois
     ouve `onIdTokenChanged`.
2. **`App`**:
   - segura a tela enquanto `status === "loading"` (DEC-028: nunca mandar quem está logado para
     `/sign-in`);
   - chama `router.invalidate()` a cada troca de status, para os guardas `beforeLoad` rodarem de novo;
   - entrega `{ status }` como contexto do router.

   Esse é o padrão documentado do TanStack Router para guardas de autenticação, e está correto.
3. **Monta** `StrictMode` › `AppProviders` › `App` no `#root`.

#### TF-12a — O tema é gravado 3 vezes, e o `applyInitialTheme()` sobra · ANALISAR · PRIORIZADO (baixo)

- O script do `index.html` resolve o tema antes da primeira pintura (preferência salva → sistema →
  escuro) e grava `<html data-theme>`.
- O `theme-store` **lê o tema desse atributo** (`resolveInitialTheme`), e o `onRehydrateStorage` grava
  de novo.
- O `applyInitialTheme()` (`shared/ui/theme-store.ts:54`) grava o mesmo valor pela terceira vez.
- **Medido**: só o `main.tsx` chama a função. Remover a chamada, a função e o export em
  `shared/ui/index.ts:81`. É código à mão sem efeito (critério do dono).

#### TF-12b — Uma falha na sessão trava o app em "carregando" · ANALISAR · PRIORIZADO

- `void initSessionListener()` dispara a promessa sem esperar nem tratar erro. Se
  `authStateReady()` rejeitar, o status **nunca sai de `loading`**.
- Efeito: o usuário fica preso no texto de espera, e o erro vira uma rejeição sem tratamento. Nenhum
  `ErrorBoundary` cobre isso, porque acontece fora do React.
- Na prática o Firebase quase nunca rejeita aqui. Avaliar um `catch` que caia em `anonymous` (ou num
  estado de erro) e reporte ao Sentry.

#### TF-12c — A tela de espera é um `<p className="p-4">` cru · ANALISAR · PRIORIZADO (baixo)

- É utilitário do Tailwind fora do design system `tf-*` (ADR-0007) e não tem `role="status"` para
  leitor de tela.
- É a primeira coisa que todo usuário vê. Avaliar um componente do design system, como um
  esqueleto ou o logo com indicador.

#### TF-12d — Comentários com IDs soltos, fora do padrão `@doc` · ANALISAR · PRIORIZADO (baixo) · → ARQUITETURA

- "(D2)" e "(A22)" são IDs de auditoria, não âncoras `@doc` (ADR/DEC/FONTE). O `repo-audit` não
  verifica esse tipo de referência, então elas podem apodrecer sem aviso.
- São curtos e explicam contrato, então provavelmente cabem na regra. Liga-se ao TF-03c: confirmar
  o que o `repo-audit` cobre.

**Decisão do dono (2026-12-07)** — como sugerido:
- **12a · PRIORIZADO (baixo)**: apagar a chamada, a função `applyInitialTheme` e o export em `shared/ui/index.ts`.
- **12b · PRIORIZADO**: tratar o erro do `initSessionListener` — cair em "não logado" (o usuário vê o login, não uma
  espera eterna), reportar ao Sentry e, em desenvolvimento, escrever no terminal (canal do TF-01).
- **12c · PRIORIZADO (baixo)**: a tela de espera vira componente do design system com `role="status"`; a forma final
  sai do design e é conferida na Rodada 1.
- **12d · PRIORIZADO (baixo) · → ARQUITETURA**: IDs soltos ("(D2)", "(A22)") viram `@doc` quando importam ou saem;
  junto com o TF-03c, toda referência a documento no código precisa ser conferível pelo guarda.


### TF-13 — `src/app/`: router, providers e a moldura das telas · PRIORIZADO · → ARQUITETURA

**Origem**: leitura linha a linha de `router.tsx`, `providers.tsx`, `app-shell.tsx`, `app-shell.css` e
dos 3 testes (2026-11-30).

**Como está** (para não redescobrir):
- **`router.tsx`**: 11 rotas.
  - Públicas: `/calcular`, `/catalogo`, `/kits`, `/historico`, `/privacidade`.
  - Com login condicional, só com parâmetro: `/catalogo?produto=`, `/historico?snapshot=|construir=`.
  - Com login sempre: `/conta`.
  - `/sign-in` manda quem já está logado ao destino.
  - 4 redirecionamentos de forma de URL: `/` e os 3 caminhos antigos de dois segmentos.
  - O `safeRedirect` só aceita a volta para `/catalogo`, `/kits`, `/historico` e `/conta`, exatos ou com
    `?query`; o resto vai para `/calcular`. Também é a proteção contra open-redirect.
  - Os guardas são só UX; o servidor é a fronteira.
- **`providers.tsx`**: um `QueryClient` sem configuração padrão. A assinatura da sessão age quando ela
  vira anônima ou quando o uid muda direto:
  - tira 6 raízes de query da memória;
  - apaga 5 lojas do IndexedDB do uid anterior;
  - **preserva a fila de saída (outbox)** de propósito (ADR-0018 §10).
- **`app-shell.tsx` + `.css`**:
  - celular (≤425px): TopBar, `main` e TabBar fixa;
  - desktop: menu lateral e uma coluna com TopBar e `main`;
  - o menu recolhe à força abaixo de 600px e por escolha a partir de 1280px (`--sidebar-w` 240 → 76);
  - `--pinned-bottom` faz elementos fixos pararem acima da TabBar;
  - `.tf-page-wide`: 460 → 1120px (a partir de 1024) → 1720px (a partir de 1280).
- **Testes**:
  - `router.guards`: o router real em memória, URL × status;
  - `providers`: a limpeza loja por loja, exceto a outbox;
  - `sign-out-entry-points`: os dois "Sair" passam pelo guarda da fila.

#### TF-13a — `app-shell`: dois `<Outlet/>` apagam o estado da página ao cruzar 425px · OBRIGATÓRIA · PRIORIZADO

- Os ramos celular e desktop (`app-shell.tsx:88–111`) põem o `<Outlet/>` em **posições diferentes da
  árvore**. Ao cruzar 425px, o React desmonta a página inteira e a monta de novo, e todo o estado
  local se perde.
- Gatilhos reais:
  - girar o celular (Pixel 7: 412px em pé, 915px deitado);
  - tela dividida;
  - redimensionar a janela.
- É o "Achado ALTA pré-existente" registrado como follow-up no PR-E do 019 e nunca tratado.
- Correção: uma árvore só, com o `<Outlet/>` sempre na mesma posição; só o menu (sidebar × TabBar) e
  o lugar da TopBar mudam. Confirmar no navegador quais páginas perdem dados (por exemplo, a
  Calculadora com o formulário preenchido).
- **Evidência da leitura de `pages/calculator/` (2026-11-30)**:
  - o formulário da Calculadora vive no `useForm` da página, sem persistência (DEC-089). Cruzar 425px
    remonta a página, e **tudo o que o vendedor digitou some**. Girar o celular apaga a calculadora;
  - versão menor do mesmo problema em 1280px (`calculator-page.tsx:345–386`): o `pageInner` muda de
    posição na árvore e remonta os filhos. Os valores do formulário sobrevivem, mas o estado local dos
    filhos não (por exemplo, o seletor de catálogo volta a "Selecione").

#### TF-13b — `useIsMobile` duplica o `useMediaQuery` de `shared/lib/use-is-wide.ts` · ANALISAR · PRIORIZADO (baixo)

- São as mesmas ~15 linhas, linha a linha.
- `use-is-wide.ts` já reúne os outros cortes (600, 1024, 1280) com âncora `@doc`; o 425 é o único fora.
- Proposta: levar `MOBILE_QUERY` e `useIsMobile` para lá e apagar a cópia.

#### TF-13c — Comentários que contradizem o código ou citam nomes que não existem mais · ANALISAR · PRIORIZADO (baixo) · → ARQUITETURA

- `app-shell.css:20–23` diz que o `data-rail` "só existe acima de 1280px". É **falso**: o
  `app-shell.tsx:69–71` diz, e faz, valer em todo desktop.
- `app-shell.tsx:49–51` é um comentário corrigindo outro comentário.
- **`router.tsx` cita 6 nomes de antes do refactor para inglês**:
  - `historicoRoute` (87, 188), `catalogoRoute` (177), `produtoEditRoute` (188);
  - `CatalogoPage` / `ProdutoPage` (89), `ContaPage` (41, 199).
  - O mesmo acontece em `pages/catalog/catalog-page.tsx` (88, 180) e
    `features/catalog/catalog-controls.tsx:16`.
- Três justificativas (`router.tsx` 87, 168, 199) citam a "armadilha do `base:'./'`", resolvida no
  016/T072-A4.

#### TF-13d — Densidade de comentários no `app/` · ANALISAR · PRIORIZADO (baixo) · → ARQUITETURA

- O `router.tsx` tem ~100 linhas de comentário em 267, quase todas histórico de decisão (US/T/PR), e só
  2 âncoras `@doc`. O `app-shell.tsx` e o `providers.tsx` seguem o mesmo padrão.
- Pela regra `docs/PADRAO_DE_COMENTARIOS.md`, a decisão sai da linha. O `repo-audit` deixou passar.
  Liga-se ao TF-03c e ao TF-12d.

#### TF-13e — As 3 rotas de redirecionamento antigas talvez sejam código morto · ANALISAR · PRIORIZADO

- `/catalogo/produtos/novo`, `/catalogo/produtos/$productId` e `/historico/$snapshotId` ficaram "por
  ≥1 release" para não quebrar links salvos. **Nunca houve release**: o deploy foi adiado até a v1.
- Antes de remover, confirmar que nada externo (PDF, e-mail, `back_url` do Mercado Pago) gera essas URLs.
- Remover apaga:
  - as 3 rotas e o DEC-006;
  - 5 testes do `router.guards`;
  - o bloco T072-A4 do e2e `deep-links.spec.ts`.

#### TF-13f — `validateSearch` escritos à mão · ANALISAR · PRIORIZADO (baixo)

- São 4 funções com cadeias de `typeof` e comparações (`/catalogo`, `/kits`, `/historico`, `/conta`,
  `/sign-in`).
- O Zod 4 (já dependência, implementa Standard Schema) entra direto no `validateSearch` do TanStack
  Router, e cada função vira um `z.object` curto.
- Há uma inconsistência para o mesmo conceito de "flag": `copy` e `construir` viram `boolean`,
  enquanto `assinar` vira a string `"1"`.

#### TF-13g — `QueryClient` sem padrões: a política está espalhada pelos hooks · ANALISAR · PRIORIZADO (com o TF-02f)

- `providers.tsx:15` é `new QueryClient()` cru.
- **Medido**: `retry: false` aparece em 8 hooks e `networkMode: "always"` em ~13 lugares (`entities/*`,
  `features/billing`). O `shared/fee-catalog` usa `retry: 1`.
- Decidir a política padrão e centralizar em `defaultOptions`. Os hooks guardam só as exceções.

#### TF-13h — A lista de limpeza na troca de conta é manual, e o teste repete a lista · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA

- São 6 `removeQueries` e 5 `purge*` escritos à mão, e o `providers.test.tsx` semeia a mesma lista à mão.
- Um domínio novo de dados do usuário esquecido nos dois lugares **vaza dado entre contas com os
  testes verdes**.
- Proposta: cada entity exporta o seu par (raiz da query + função de limpeza) num registro, e o provider
  e o teste percorrem esse registro.
- De quebra, padronizar os nomes: hoje há `_ROOT` × `_KEY`, e os imports vêm de `*-cache` ou de
  `use-*`, sem regra.

#### TF-13i — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `.tf-page-wide` é largura de página mas mora no CSS do shell (8 arquivos de `pages/` usam). Os
  fallbacks repetem valores de token (`var(--app-max, 460px)`).
- `router.guards.test.tsx`:
  - `it.each` sobre uma lista de 1 item (`["/conta"]`);
  - o teste do transporte (`/me` 401, GC-5) mora no arquivo de guardas do router;
  - comentários velhos ("product create/edit routes remain guarded").

**Decisão do dono (2026-12-07)** — como sugerido:
- **13a · OBRIGATÓRIA · PRIORIZADO**: uma árvore só no `app-shell`, com o `<Outlet/>` sempre na mesma posição (só o
  menu e o lugar da TopBar mudam); idem para o `pageInner` da Calculadora em 1280px. Confirmado no navegador ao
  corrigir e revisto na Rodada 1.
- **13b · PRIORIZADO (baixo)**: `useIsMobile` vai para `shared/lib/use-is-wide.ts`; a cópia sai.
- **13c/13d · PRIORIZADO (baixo) · → ARQUITETURA**: comentários contraditórios e nomes mortos corrigidos; o histórico
  de decisão sai para os documentos (famílias do TF-09 e do TF-03c).
- **13e · PRIORIZADO**: remover as 3 rotas de endereço antigo, o DEC-006, os 5 testes do `router.guards`, o bloco
  T072-A4 do e2e **e** os 3 redirecionamentos do `firebase.json` (fecha o TP-06a) — depois de confirmar que nada
  externo (PDF, e-mail, `back_url` do MP) gera essas URLs.
- **13f · PRIORIZADO (baixo)**: `validateSearch` em Zod; as três flags no mesmo tipo (`assinar` deixa de ser `"1"`).
- **13g · PRIORIZADO**: política padrão no `defaultOptions` do `QueryClient`, junto com o TF-02f.
- **13h · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA** ("dado de usuário se registra, não se lembra"): cada domínio
  registra a sua raiz de query e a sua limpeza; o provider e o teste percorrem o registro. No mesmo ADR do TF-02f/1b
  (o persistidor do TanStack muda parte da limpeza).
- **13i · PRIORIZADO (baixo)**.


### TF-14 — `pages/`: as quatro páginas pequenas (sign-in, privacy, not-found, error) · PRIORIZADO

**Origem**: leitura linha a linha das quatro páginas, dos CSS e dos testes (2026-11-30).

**Como está** (para não redescobrir):
- **`sign-in`** (8 linhas): só devolve o `<SignInScreen/>` da feature `auth`. É o modelo de página fina.
  Sem teste próprio, e nem precisa.
- **`privacy`**: título e um `Card` com 5 frases de `messages.privacy`. Pública, apontada pela tela de
  login.
- **`not-found`**: um `EmptyState` com link de volta para `/calcular`.
- **`error`**:
  - o código de suporte é o `correlationId` do backend, ou `local-<uuid>`, estável por `useMemo`;
  - o erro vai ao Sentry com o mesmo código que o usuário vê;
  - "Recarregar" é a única ação.
  - O teste cobre os dois códigos, a estabilidade e o Sentry.

#### TF-14a — Um erro em qualquer página derruba a moldura inteira · OBRIGATÓRIA · PRIORIZADO

- Só a rota raiz tem `errorComponent` (`router.tsx:60`), e o router não define
  `defaultErrorComponent`.
- **Conferido no código do TanStack Router** (`Match.js:73–78`): rota sem `errorComponent` não ganha
  limite de erro próprio, então o erro sobe até a raiz. O limite da raiz envolve o `AppShell`, e a
  `ErrorPage` **substitui a moldura inteira**: somem menu, TabBar e banner de offline.
- Confirmar no navegador. Correção natural: `defaultErrorComponent` (ou `errorComponent` por página)
  dentro da moldura.

#### TF-14b — "Recarregar" é a única saída da tela de erro · ANALISAR · PRIORIZADO

- Se o erro for determinístico na URL (por exemplo, um `?produto=` que quebra a página), recarregar cai
  no mesmo erro, e a saída fica só no "voltar" do navegador.
- O router entrega um `reset` que o componente ignora, e não há link para `/calcular`, ao contrário do
  404. Avaliar junto com o 14a.

#### TF-14c — O texto de privacidade ficou para trás do produto · OBRIGATÓRIA · PRIORIZADO (antes do primeiro deploy)

- Escrito antes do E6. Revisar o conteúdo (é texto legal, não só código):
  - não cita o **Mercado Pago** (dados de pagamento de quem assina);
  - diz que o Premium salva o "catálogo (filamentos, impressoras e produtos)", mas hoje a conta também
    guarda **kits, histórico de orçamentos, cenários e observações de preço** (019/PR-D);
  - "A calculadora não coleta nada" convive com o Sentry, que registra erros também de quem não tem
    login.
- O comentário em `shared/i18n/messages/common.pt-br.ts:74–75` diz "LGPD completa adiada para o E2". O E2
  foi entregue há meses, e a LGPD completa segue sem dono.

#### TF-14d — Estilos misturados e imitação de componente · ANALISAR · PRIORIZADO (baixo)

- `privacy-page.tsx` mistura utilitários do Tailwind, `tf-title` e **`style={{ margin: 0 }}` 6 vezes**,
  enquanto as outras páginas pequenas têm o próprio CSS `tf-*`.
- `not-found-page.tsx:20` imita o botão com as classes cruas `tf-btn tf-btn--primary` num `Link` em vez
  de usar o componente `Button`. Se o botão mudar, este link fica para trás.
- Há dois jeitos de estilizar o título de página: `tf-title` (privacy) e `tf-error__title` com
  tamanho próprio (error).
- `error-page.css:9` fixa `max-width: 28rem` fora dos tokens.

#### TF-14e — Comentários que não batem · ANALISAR · PRIORIZADO (baixo) · → ARQUITETURA

- `not-found-page.tsx:9` promete tom "calmo, sem alarme" e usa o ícone `triangle-alert`.
- `error-page.tsx:30` diz que "o log no Sentry é o follow-up T069/D2", mas ele já está feito nas linhas
  35–45.

**Decisão do dono (2026-12-07)** — como sugerido:
- **14a · OBRIGATÓRIA · PRIORIZADO**: `defaultErrorComponent` (ou `errorComponent` por página) **dentro** da moldura —
  a página quebrada mostra o erro e o menu, a TabBar e o banner de offline continuam. Confirmado no navegador ao
  corrigir.
- **14b · PRIORIZADO**: a tela de erro ganha "Tentar de novo" (o `reset` do router) e "Ir para a Calculadora".
- **14c · OBRIGATÓRIA · PRIORIZADO (antes do primeiro deploy)**: reescrever o texto de privacidade (Mercado Pago, os
  dados que a conta guarda hoje, o Sentry). Claude redige a base técnica (que dado vai para onde); o dono — ou um
  advogado — aprova o texto. Liga com a LGPD do Backend (TB-19a, TB-52a/b).
- **14d · PRIORIZADO (baixo)**: alinhar ao design system (sem `style={{ margin: 0 }}`, `Link` com o componente
  `Button`, um jeito só de título de página, a largura por token).
- **14e · PRIORIZADO (baixo) · → ARQUITETURA** (família do TF-09).


### TF-15 — `pages/account/`: a tela Conta · PRIORIZADO · → ARQUITETURA

**Origem**: leitura linha a linha de `account-page.tsx` (337), `account-page.css` (118) e dos 3 testes
(2026-11-30).

**Como está** (para não redescobrir):
- **`IdentitySection`**: `useIdentity()` (`GET /me`).
  - Carregando: `Spinner`.
  - Erro: sessão expirada mostra só a mensagem; outro erro mostra a mensagem e "Tentar novamente".
  - Sucesso: avatar e e-mail. Sem `title`, de propósito, por causa dos breadcrumbs do Sentry.
- **`PlanSection`**: `useEntitlement()` + `useSubscription()`, resolvidos por `planView()` (regra pura em
  `features/billing`).
  - Selo, legenda, nota e tom; "última informação" quando offline.
  - Com estado free, lapsed ou cancelada, a oferta aparece em linha a partir de 1280px; abaixo disso,
    numa gaveta (`Sheet`).
  - `?assinar=1` abre a oferta uma vez, no estado inicial.
- **`ThemeSection`**: seletor "Claro / Escuro" a partir de 1280px, interruptor abaixo. Os dois usam o
  `useThemeStore`.
- **`PrivacySection`**: 2 das 5 frases da privacidade, sem link.
- **`AccountPage`**:
  - `?checkout=retorno` troca a página pelo `CheckoutReturnPanel`;
  - sem isso, monta a grade de 3 colunas (1 abaixo de 1280px). O Sair passa pelo `requestSignOut`.

#### TF-15a — `useSearch({ strict: false }) as {...}` joga fora os tipos do router · ANALISAR · PRIORIZADO

- O `validateSearch` da rota já tipa a busca, e `useSearch({ from: "<rota>" })` devolveria o tipo
  pronto, sem `as`. O cast escreve o tipo à mão e pode divergir da rota sem aviso.
- **Medido: 4 lugares**:
  - `account-page.tsx:119` e `:300`;
  - `bom-page.tsx:156`;
  - `catalog-page.tsx:73`.
- Causa provável: os testes montam a página sem router e mockam o `useSearch`. Liga-se ao TF-13f e ao 15b.

#### TF-15b — O teste decidiu o produto: Conta sem link para a privacidade · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA

- `account-page.tsx:282–284`: não há link para `/privacidade` porque o link "quebrava 7 testes que
  montam a página sozinha". A ordem está invertida: o teste é que deveria se adaptar ao produto.
- Mesma causa do 15a (página testada sem router). Avaliar um auxiliar de teste que monte com router,
  e eliminar os mocks do `@tanstack/react-router` nos 3 testes.
- Liga-se ao TF-14c: a Conta mostra só 2 das 5 frases.

#### TF-15c — A regra de "sessão expirada" está duplicada · OBRIGATÓRIA · PRIORIZADO

- `account-page.tsx:62` reescreve `401 || UNAUTHENTICATED || TOKEN_EXPIRED`, mas
  `shared/api/transport.ts:17` já tem `SESSION_EXPIRED_CODES`.
- Um código novo entra lá e a Conta não acompanha. Expor um `isSessionExpired(err)` no `shared/api` e
  usá-lo aqui.

#### TF-15d — Comentários falsos ou velhos · ANALISAR · PRIORIZADO (baixo) · → ARQUITETURA

- O cabeçalho (`account-page.tsx:40–43`) diz "indicador 'Gratuito' estático", "sem campo de
  entitlement" e "sem upsell/billing". As três afirmações são **falsas** hoje.
- `:296–297` cita a armadilha do `base:'./'`, resolvida no 016/T072-A4.
- Os testes ainda chamam a página de `ContaPage` (mesma classe do TF-13c).

#### TF-15e — Rolar até a oferta usa DOM direto, duplicado e inconsistente · ANALISAR · PRIORIZADO (baixo)

- `document.getElementById("tf-conta-oferta").scrollIntoView` aparece em `:155` e `:189`, com um id
  fixo no código.
- Uma chamada usa `?.()` (o jsdom não tem `scrollIntoView`) e a outra não.
- Um `ref` do React resolve os dois.

#### TF-15f — Quatro jeitos de estilizar numa página · ANALISAR · PRIORIZADO (baixo)

- Classes `tf-conta__*`, utilitários do Tailwind e `style={{ fontSize, color }}` duas vezes
  (`:166`, `:172`).
- `tf-conta__offer-title` serve também ao título da privacidade, mas o nome diz "offer".
- Mesmo padrão do TF-14d.

#### TF-15g — O tema usa `toggle()` para escolher um valor · ANALISAR · PRIORIZADO (baixo)

- `:259–261` faz `if (next !== theme) toggle()`, porque o `theme-store` não tem `setTheme`.

#### TF-15h — A página no limite da espessura (instância do TF-11a) · ANALISAR · PRIORIZADO (baixo)

- São quatro componentes num arquivo, e a `PlanSection` sozinha tem ~120 linhas de orquestração (oferta
  em linha × gaveta, intenção da URL, rolagem).
- A regra pesada já está em `features/billing` (`planView`), então isso é composição, não regra de
  negócio. Sugestão: manter na página e separar cada seção num arquivo, como `catalog/` e `history/`
  já fazem.

**Decisão do dono (2026-12-07)** — como sugerido:
- **15a · PRIORIZADO**: `useSearch({ from: <rota> })` nos 4 lugares (`account-page.tsx:119`/`:300`, `bom-page.tsx:156`,
  `catalog-page.tsx:73`), sem `as`; junto com o 15b.
- **15b · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA** ("o teste não molda o produto"; páginas testadas com roteador
  real): um auxiliar de teste que monta a página com o router, eliminando os mocks de `@tanstack/react-router`; o link
  para `/privacidade` volta à Conta (liga com o TF-14c).
- **15c · OBRIGATÓRIA · PRIORIZADO**: um `isSessionExpired(err)` exposto pelo `shared/api` (a partir de
  `SESSION_EXPIRED_CODES`), usado por todos.
- **15d · PRIORIZADO (baixo) · → ARQUITETURA** (família do TF-09).
- **15e–15h · PRIORIZADO (baixo)**: `ref` no lugar do `getElementById`; um jeito só de estilizar; `setTheme` no
  `theme-store`; cada seção num arquivo, mantendo a composição na página.


### TF-16 — `pages/catalog/`: a lista do Catálogo e a ficha do produto · PRIORIZADO · → ARQUITETURA

**Origem**: leitura linha a linha de `catalog-page.tsx` (220), `product-page.tsx` (417) e dos pedaços
`-header` (167), `-body` (143), `-identity-section` (96) e `-editable-section` (19), mais os 5 testes
(2026-11-30).

**Como está** (para não redescobrir):
- **`catalog-page.tsx`**:
  - a aba vem da URL (`?tab=`, DEC-068), e trocar de aba usa `navigate(..., replace)`;
  - o `gate` vem de `premiumGate`;
  - **o recálculo do catálogo mora aqui** (`features/catalog` não pode importar `features/calculator`):
    `productToForm` + `computeFromForm` por produto, pulando os degradados e esperando
    filamentos/impressoras carregarem; o resultado é cruzado com as observações de preço;
  - depois do render, `observe()` faz o PUT dos preços de hoje (DEC-098);
  - `?produto=` troca a página pela ficha.
- **`product-page.tsx`**:
  - React Hook Form para o preço, mais 5 `useState` (nome, filamento, impressora, material, erros);
  - `watch()` + `computeFromForm` a cada render;
  - cabeçalho com 4 estados (fixado, parado, mudou, sem mudança), "Manter R$ X" e "Aceitar novo preço";
  - salvar valida nome vazio e repetido, campos e vínculos;
  - registro no histórico e cenário só para produto salvo.
- **Os pedaços** foram extraídos "verbatim" no 019/Polish. `EditableSection` alterna `<fieldset>` e
  `<Frozen>`.

#### TF-16a — O aviso "o preço mudou" se apaga antes de o vendedor ver · OBRIGATÓRIA · PRIORIZADO

- `catalog-page.tsx:161–175`: o `observe()` dispara com a lista visível, **em qualquer aba**. A aba
  padrão é Filamentos.
- Sequência:
  1. o vendedor abre `/catalogo`;
  2. o PUT grava os preços de hoje;
  3. a invalidação relê as observações, que agora são iguais aos preços de hoje;
  4. o "mudou" deixa de existir;
  5. ao clicar em Produtos, **a faixa "N preços mudaram" e o "era R$ X" já sumiram**.
- Pelo mesmo motivo, "Manter R$ X" na ficha (`product-page.tsx:176–181`) quase nunca aparece, porque
  a passagem pela lista já avançou a marca.
- Contradiz o próprio DEC-098 ("a visita é a LISTA, senão o PUT sobrescreve um 'era' que o vendedor
  nunca viu").
- **O e2e esconde isso**: `tests/e2e/catalog-recalculo.spec.ts:171–180` **bloqueia o PUT** para
  conseguir ver a faixa, e chama o sumiço de "correção automática, não um defeito".
- **Evidência da leitura de `features/catalog/` (2026-11-30)**: a legenda "Salvo em {data}" dos produtos
  (`products-panel.tsx:104–107`) usa `observedAt ?? updatedAt`. Como a observação é regravada a cada
  visita, depois de qualquer visita todo produto diz "Salvo em hoje". O rótulo diz salvamento, e o dado é
  a última visita.
- **Correção mínima**: observar só com `active === "products"`. Ainda assim, a faixa some assim que o
  PUT responde, mesmo na aba certa. **Decisão do dono**: quando a marca deve avançar (ADR-0033 §2).
  Por exemplo: ao sair da lista, ou só quando o vendedor reconhece a mudança.

#### TF-16b — `entitled: true` fixo na ficha, com justificativa morta · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (ARQ-01)

- `product-page.tsx:398–402` diz que a ficha "só monta atrás do gate da página do catálogo". O
  019/PR-B **tirou essa parede**, e hoje a ficha abre para qualquer gate.
- O efeito é pequeno (o `<Frozen>` congela tudo), mas a prop mente para o `MarketplaceSection`.
  Passar `gate === "active"`.

#### TF-16c — Dois sistemas de estado no mesmo formulário · ANALISAR · PRIORIZADO (baixo)

- Nome, filamento, impressora e material ficam em `useState`, fora do React Hook Form
  (`product-page.tsx:88–93`). Daí vêm:
  - a sincronização manual (`:98–106`);
  - a validação de nome à mão;
  - o `nameError` separado.
- Pôr tudo no formulário corta ~20 linhas (critério do dono).

#### TF-16d — A extração "verbatim" criou interfaces enormes · ANALISAR · PRIORIZADO · → ARQUITETURA

- `ProductPriceHeader` recebe **16 props**, uma delas `editing: unknown`.
- `ProductIdentitySection` recebe 10, e `ProductFormGrid` recebe um objeto `marketplaceSectionProps`
  com 16 campos.
- O código mudou de arquivo, mas o dono continuou sendo a página. Um hook `useProductForm(productId)`
  com estado e derivados reduziria as props a um objeto só.
- `productHeaderState` decide com ternários aninhados em 4 níveis, que custam a ler.

#### TF-16e — A regra de "preço mudou" está duplicada · ANALISAR · PRIORIZADO (baixo)

- `product-page.tsx:181` reescreve a comparação em centavos (`Math.round(x*100)`), que já existe em
  `entities/catalog/price-observations.ts` (`centavos`, `derivePriceChanges`).

#### TF-16f — "Precisa de filamento e impressora" pisca enquanto as listas carregam · ANALISAR · PRIORIZADO (baixo)

- `product-page.tsx:265` checa `filaments.length === 0 || printers.length === 0` sem olhar
  `isLoading`. Quem abre `?produto=novo` de primeira vê o aviso falso até as listas chegarem.
- É a mesma classe de "mentira momentânea" que a `catalog-page.tsx:107–110` evita.

#### TF-16g — O recálculo roda sempre, e o `useMemo` não segura · ANALISAR · PRIORIZADO (baixo)

- O preço de todos os produtos é recalculado em qualquer aba, e também com a ficha aberta.
- `derivePriceChanges` (`catalog-page.tsx:152`) não está memorizado, então `changed` é um array novo a
  cada render, e o `useMemo` da linha 153 nunca reaproveita nada.

#### TF-16h — Comentários velhos e cast na aba · ANALISAR · PRIORIZADO (baixo)

- `catalog-page.tsx:31–34` diz que "Produtos navega para as rotas de página cheia", que não existem
  mais.
- Nomes de antes do refactor (`ProdutoPage`, `CatalogoPage`, `produto-page.tsx`, `calcular-page.tsx`,
  `catalogo-page.tsx`) aparecem nos comentários e nos `describe` dos testes (classe do TF-13c).
- `product-page.tsx:277` diz "Edit route".
- `catalog-page.tsx:73–80`: `as { tab?: string }` + `search.tab as TabId`. Com a busca tipada
  (TF-15a), vira `search.tab ?? "filaments"`.

**Decisão do dono (2026-12-07)**:
- **16a · OBRIGATÓRIA · PRIORIZADO, opção 1 — a marca do "visto" avança ao reconhecer**: a observação de preço só é
  regravada quando o vendedor age ("Manter R$ X", "Aceitar novo preço" ou um "Entendi" na faixa); até lá, a faixa
  "N preços mudaram" e o "era R$ X" continuam. A legenda "Salvo em" passa a mostrar a data de **salvamento**. O e2e
  (`catalog-recalculo.spec.ts:171–180`) para de bloquear o PUT e passa a provar que o aviso fica. Liga com o TB-36 (a
  observação de preço no backend) e o ADR-0033 §2.
- **16b · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (ARQ-01)**: o dono não quer a fronteira Premium como decisão
  espalhada pelo código, porque ela vai mudar com frequência no início (uma funcionalidade paga hoje pode ficar
  gratuita amanhã). Decisão: **centralizar o que é Premium e o que é gratuito num guarda único** de permissões; as
  funcionalidades aparecem, ficam só leitura ou são bloqueadas conforme o que esse guarda responde, e mudar a
  fronteira não mexe na arquitetura. Tratado como funcionalidade/correção de grande porte: inventário de todas as
  funcionalidades e de como cada uma é liberada hoje (frente e servidor), depois o guarda. O desenho fica com o
  Claude (ver **ARQ-01** no `README.md` da trilha). O `entitled: true` fixo da ficha sai nessa correção; o mesmo
  defeito nos Kits (TF-21a) entra junto.
- **16c · PRIORIZADO (baixo)**: nome, filamento, impressora e material passam para o React Hook Form (somem a
  sincronização manual, a validação de nome à mão e o `nameError` separado).
- **16d · PRIORIZADO · → ARQUITETURA**: um hook `useProductForm(productId)` com estado e derivados, entregue como um
  objeto só; junto com a C1 / TF-11a.
- **16e–16h · PRIORIZADO (baixo)**: a comparação em centavos única (a da entidade, cf. TP-08b); esperar o carregamento
  antes do "precisa de filamento e impressora" (visual, Rodada 1); memorizar o `derivePriceChanges` e não recalcular
  com a ficha aberta; comentários e nomes antigos; o `as` da aba (resolvido pelo TF-15a).


### TF-17 — `pages/calculator/`: a Calculadora · PRIORIZADO · → ARQUITETURA

**Origem**: leitura linha a linha de `calculator-page.tsx` (387), `calculator-page-body.tsx` (181),
`calculator-page-kit-blocks.tsx` (75), `catalog-picker-card.tsx` (136) e dos 9 testes (2026-11-30).

**Como está** (para não redescobrir):
- **Formulário**: um `useForm` + Zod, com arrays de canais e de "outros custos". O `isDirty` liga o aviso
  de saída (DEC-025). Sem persistência (DEC-089).
- **Cenário reaberto**:
  - `openScenario` aplica o cenário com `setValue` e troca os arrays;
  - a **assinatura** do formulário é tirada logo depois de carregar, e "alterado" é a assinatura atual
    ser diferente dela (DEC-115). É uma solução sólida.
- **Cálculo**: `watch()` + `computeFromForm` a cada render. O catálogo de taxas nunca bloqueia (DEC-117).
- **"Minhas simulações"**: coluna ao lado a partir de 1280px, gaveta abaixo (DEC-118).
- **Base KIT**: resumo só-leitura e o botão de registrar próprio. O registrar escalar é suprimido
  (DEC-123).
- **Pedaços** (extraídos "verbatim" no 019/Polish):
  - `-body`: a grade de 2 colunas ("Outros custos" e "Marketplace" mudam de posição conforme o premium)
    e o rodapé;
  - `-kit-blocks`: descarte e registro do KIT;
  - `catalog-picker-card`: os seletores e o cartão de falha de leitura.
- **É a página que melhor segue a regra de comentários**: quase tudo é âncora `@doc` de 1–2 linhas.

#### TF-17a — A verdade do premium é derivada de 5 jeitos numa página só · ANALISAR · PRIORIZADO · (ARQ-01)

- `calculator-page.tsx`:
  - `showTeaserSlot` (`:135`, deslogado ou `none`);
  - `marketplaceEntitled` (`:139`, `active`);
  - `scenariosGate` (`:179`, `premiumGate()`);
  - `scenariosLapsed` (`:180`, `lapsed`);
  - `lapsed` **lido de novo** na `:245`.
- O `premiumGate` (`shared/billing`) foi criado no 019/PR-B para ser a função única, e aqui convive com
  quatro leituras cruas de `entitlement.data?.status`. Derivar tudo do `gate`.

#### TF-17b — O seletor de catálogo está duplicado · ANALISAR · PRIORIZADO · → ARQUITETURA (ARQ-02)

- `catalog-picker-card.tsx` (Calculadora) e o bloco de seletores em
  `catalog/product-page-identity-section.tsx` (ficha) repetem título, dica, grade e dois `Select` com o
  mesmo mapeamento de opções.
- `applyFilament`/`applyPrinter` existem duas vezes: `catalog/product-page.tsx:108–120` e
  `catalog-picker-card.tsx:43–54`. Bastaria um componente só (`features/calculator` ou
  `features/catalog`).

#### TF-17c — O resumo do KIT é calculado 3 vezes por render · ANALISAR · PRIORIZADO (baixo)

- `KitDiscardedNotice`, `KitBasisSummary` e `KitScenarioRecordButton` chamam
  `computeScenarioKitChannels` cada um.
- A condição `costBasis.kind === "KIT"` aparece duas vezes seguidas (`calculator-page.tsx:275` e
  `:289`).
- Calcular uma vez na página e passar adiante.

#### TF-17d — Tipografia em objetos de estilo JS · ANALISAR · PRIORIZADO (baixo) · → ARQUITETURA

- `captionText`, `sectionLabel` e `gridCard` (de `features/calculator/calculator-form`) viram
  `style={...}` na Calculadora, na ficha do produto e no seletor, em vez de classes do design system.
- Mesma família do TF-14d e do TF-15f: o estilo de texto deveria ter um dono só (o DS).

#### TF-17e — Metade dos testes é preparação · ANALISAR · PRIORIZADO · → ARQUITETURA

- **Medido**: nos 9 arquivos de teste, **~827 de ~1.580 linhas (≈52%) vêm antes do primeiro
  `describe`** (mocks e montagem). Há 23 `vi.mock`, quase sempre dos mesmos hooks (sessão, plano,
  catálogo).
- Um auxiliar `renderCalculatorPage({ sessão, plano, catálogo })` cortaria a maior parte. Liga-se ao
  TF-15b (testes sem router e com mocks repetidos).

#### TF-17f — Comentários · ANALISAR · PRIORIZADO (baixo)

- A página segue o `@doc`, mas os pedaços não: `calculator-page-body.tsx:139–168` tem um comentário de
  **30 linhas** dentro do JSX.
- Há 4 menções a `calcular-page.tsx` e `describe`s com `CalcularPage` (classe do TF-13c).
- `calculator-page.tsx:195–197` diz que o `MarketplaceSection` "é renderizado duas vezes abaixo", mas
  isso hoje está no `-body`.

#### TF-17g — Tipos e regras soltos · ANALISAR · PRIORIZADO (baixo)

- `CatalogPickerCard` recebe `sessionStatus: string` em vez de `SessionStatus`.
- O filtro "403 `ENTITLEMENT_REQUIRED` não é erro" é reescrito à mão aqui
  (`catalog-picker-card.tsx:62–65`) e em `entities/catalog/price-observations.ts`. Medir o total quando
  lermos `entities/`.

**Decisão do dono (2026-12-07)** — como sugerido, com uma regra geral para a duplicação:
- **17a · PRIORIZADO · (ARQ-01)**: tudo derivado da resposta única da política de acesso.
- **17b · PRIORIZADO · → ARQUITETURA (ARQ-02)**: o seletor de catálogo e o `applyFilament`/`applyPrinter` vão para o
  `shared`, e a Calculadora e a ficha passam a chamá-lo. **Regra do dono**: o que está escrito duas vezes em lugares
  diferentes vai para o `shared`, e os lugares de origem só chamam (ver **ARQ-02** no `README.md` da trilha).
- **17c · PRIORIZADO (baixo)**: o resumo do KIT calculado uma vez na página e passado adiante.
- **17d · PRIORIZADO (baixo) · → ARQUITETURA**: o estilo de texto (`captionText`, `sectionLabel`, `gridCard`) passa a
  ter dono só no design system.
- **17e · PRIORIZADO · → ARQUITETURA** ("um jeito de montar página em teste", com o TF-15b): auxiliar
  `renderCalculatorPage({ sessão, plano, catálogo })`.
- **17f/17g · PRIORIZADO (baixo)**.


### TF-18 — `pages/bom/`: o montador de Kits · PRIORIZADO · → ARQUITETURA (ARQ-03)

**Origem**: leitura linha a linha de `bom-page.tsx` (499), `bom-lines-column.tsx` (118),
`bom-summary-panel.tsx` (180), `kit-save.ts` (111), `skipped-by-marketplace.ts` (30), do CSS e dos 4
testes (2026-11-30).

**Como está** (para não redescobrir):
- **`BomPage`**: o portão. Sessão carregando mostra spinner; logado sem resposta do plano mostra
  "verificando" ou "erro + tentar". Fora isso monta o compositor com o `gate` (DEC-050: montar é livre,
  só Salvar bloqueia).
- **`BomComposer`**:
  - 6 `useState` + 3 `useRef` (`hydratedSig`, `dirty`, `justSavedId`);
  - `?id=` reabre e `&copy=1` duplica;
  - um efeito hidrata do servidor só quando o "carimbo" (`kitSignature`, `JSON.stringify` das linhas)
    muda e o vendedor não mexeu; outro efeito limpa tudo quando o `?id` some;
  - o preço é ao vivo: `computeFromForm` por linha + `composeBom`. As linhas inválidas ficam fora e são
    contadas;
  - salvar: uma linha vinculada e intacta vira referência; qualquer outra vira peça nova no catálogo
    (ADR-0017). Depois de criar, adota o id e o carimbo da resposta, para não duplicar no 2º Salvar.
- **`kit-save.ts`**: o adaptador para o backend. Mora na página porque "uma feature não pode importar
  outra" (diz o próprio comentário).
- **`bom-lines-column` / `bom-summary-panel`**: extraídos "verbatim" quando a página "passou de ~450
  linhas".

#### TF-18a — O ESLint do projeto não tem a regra de hooks do React · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA

- O `eslint.config.mjs` (raiz) carrega só `@eslint/js`, `eslint-plugin-boundaries`, `typescript-eslint`
  e `eslint-config-prettier`. **Não há `eslint-plugin-react-hooks`**, ou seja, nem `rules-of-hooks` nem
  `exhaustive-deps`. Também não há `jsx-a11y`.
- **Consequência**: a regra dos hooks é garantida **só por comentário**. Exemplo:
  `catalog-page.tsx:85–88` ("hooks incondicionais acima de todo early return").
- Exemplo de dependência incompleta não vigiada: `bom-page.tsx:189–197` declara só `[openedSig]` e lê
  `openedKit` e `duplicating`. Aqui funciona de propósito, por causa do carimbo, mas ninguém confere os
  outros casos.
- Ligar o plugin vai acusar casos que precisam ser revisados um a um. Medir quantos antes de decidir.
- **Evidência (leitura de `shared/lib/`, 2026-11-30)**: `use-cached-preload.ts:40` passa `args` como lista
  de dependências e deixa `load` de fora; `use-field-warning.ts:28` escreve no ref durante o render. Os
  dois funcionam hoje, e são exatamente o que a regra de hooks pegaria.

#### TF-18b — A causa raiz das páginas gordas (explica o TF-11a) · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (C1, ARQ-03)

- O domínio "formulário ⇄ preço" (`calculator-model`, `calculator-schema`, `product-mapping`) mora em
  `features/calculator`. Como uma feature não pode importar outra, **toda feature que precisa calcular
  preço tem de se encontrar na página**:
  - o `kit-save.ts` (diz isso no cabeçalho);
  - o recálculo da `catalog-page.tsx` (TF-16);
  - a ficha do produto.
- **Proposta**: descer esse domínio para `entities/` (é dado e regra de domínio, não ação do usuário).
  Assim `features/bom` e `features/catalog` passam a ser donos da própria lógica, e as páginas voltam
  a só compor.
- Sintoma do mesmo problema: `kit-save.ts:95–109` (`lineToForm`) monta um **`ProductOut` falso com
  `as ProductOut`** e datas vazias só para reaproveitar o `productToForm`. O mapeamento deveria aceitar
  o conjunto de valores, não o produto inteiro.
- **Evidência da leitura de `features/calculator/` (2026-11-30)**: `calculator-model.ts` é domínio puro
  (não importa React; só `pricing-core`, o esquema, `fee-prefill` e `shared`). Pode descer para
  `entities/` como está. E, medido, **14 arquivos de `pages/` + 1 de `widgets/` importam
  `features/calculator`, e nenhuma outra feature importa**.
- **Evidência de `entities/scenario/` (2026-11-30)**: o documento do cenário usa `marketplace: string` e
  `modality: string` (`config-document.ts:33–34`, `:152–153`) porque `MarketplaceId`/`Modality` moram em
  `features/calculator/calculator-schema`, que a entity não pode importar. Daí os casts `as MarketplaceId`
  no `scenario-bridge`.
- Liga-se ao follow-up do 019 "mapeamento produto→PriceInput triplicado (arquiteto)". **Decisão
  estrutural: passa pelo arquiteto.**
- **Evidência da leitura de `pages/history/` (2026-11-30)**: a triplicação está escrita no próprio
  código.
  - `recalc-today.tsx:84–111` (`bomLineToInput`) é a 3ª cópia do `ProductOut` falso ("Mirror of
    pages/bom `lineToForm` kept local", porque uma página não pode importar outra).
  - `quote-line-input.ts:25–28` registra a triplicação como follow-up para o arquiteto.
  - O construtor de orçamento (`history-page.tsx` `QuoteBuilderRoute`) é o 4º lugar onde uma página
    monta o domínio de preço.

#### TF-18c — O compositor de kit é uma feature inteira morando na página · ANALISAR · PRIORIZADO (ARQ-03)

- 6 estados, 3 refs, 2 efeitos, a hidratação por carimbo e o salvar com adoção do id caberiam num
  `useKitComposer` em `features/bom`, que o 18b destrava.

#### TF-18d — O Kit não avisa antes de perder o trabalho · OBRIGATÓRIA · PRIORIZADO

- A Calculadora usa `useUnsavedChangesWarning(isDirty)` (DEC-025). O compositor de kit, que guarda bem
  mais trabalho manual, **não usa nada**. O `dirty` existe, mas é um ref que ninguém liga ao aviso.
- Sair de `/kits` ou girar o celular (TF-13a) perde o kit montado.

#### TF-18e — `dirty` marcado à mão em 5 lugares · ANALISAR · PRIORIZADO

- `dirty.current = true` em `addLine`, `updateLine`, `removeLine`, `bindProduct` e `onKitNameChange`. Um
  handler novo que esqueça a linha quebra a proteção.
- A Calculadora resolve o mesmo problema por assinatura (DEC-115). Usar o mesmo padrão aqui deixa as
  duas telas coerentes e alimenta o 18d.

#### TF-18f — Tipo e função pura moram na página, e os filhos importam da página · ANALISAR · PRIORIZADO (baixo)

- `LineState` e `parseQuantity` estão em `bom-page.tsx`. `bom-lines-column.tsx` e
  `skipped-by-marketplace.ts` importam `./bom-page`, ou seja, o filho importa o pai.
- `parseQuantity` ainda é **passado como prop** (uma função pura viajando pela árvore).
- Mover os dois para `kit-save.ts`.

#### TF-18g — Props gigantes e comentários · ANALISAR · PRIORIZADO (baixo)

- `BomSummaryPanel` recebe 16 props, incluindo `lapsed` **e** `gate`, sendo que `lapsed` é derivado do
  `gate`. `BomLinesColumn` recebe 13. É a família do TF-16d: extrair para baixar linhas, sem dar dono ao
  estado.
- Só uma âncora `@doc`. Blocos longos de decisão em `bom-page.tsx` 98–106, 184–187, 343–346, 356–362,
  374–378, 414–418 e 449–454, mais os do painel.
- `bom-page.tsx:156`: cast do `useSearch` (TF-15a).
- Um quinto jeito de estilizar: `text-[var(--text-muted)]`, valor arbitrário do Tailwind.

**Decisão do dono (2026-12-07)** — como sugerido, com uma preocupação que vira regra geral (**ARQ-03**):
- **18a · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA**: medir quantos casos `eslint-plugin-react-hooks` e `jsx-a11y`
  acusam, revisar um a um (exceção escrita onde for intencional) e ligar os dois no `eslint.config.mjs`.
- **18b · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (C1, ARQ-03)**: o domínio de preço (formulário ⇄ preço,
  `calculator-model`, esquema, mapeamento) desce para `entities/pricing`, com um mapeamento que aceita os valores e
  não o produto inteiro (somem os `ProductOut` falsos do `kit-save`, do `recalc-today` e do orçamento). ADR com o
  `arquiteto`.
- **18c · PRIORIZADO (ARQ-03)**: `useKitComposer` em `features/bom`, depois do 18b.
- **18d · OBRIGATÓRIA · PRIORIZADO**: o montador de Kit avisa antes de perder o trabalho, como a Calculadora.
- **18e · PRIORIZADO**: o "alterado" por assinatura (padrão DEC-115 da Calculadora), alimentando o 18d.
- **18f/18g · PRIORIZADO (baixo)**.
- **Preocupação do dono → ARQ-03**: produto, kit, cálculo e os demais domínios usados em várias telas precisam ter
  **uma entrada só, uma fonte de verdade só**, que expõe funções de leitura e de alteração (com as regras do domínio)
  para quem usa — a ideia de getters e setters da orientação a objetos —, e não vários lugares setando a mesma coisa
  sem conversar. Vale para tudo o que é reutilizado (ver **ARQ-03** no `README.md` da trilha).


### TF-19 — `pages/history/` (parte 1): a lista de orçamentos e os filtros · PRIORIZADO · → ARQUITETURA

**Origem**: leitura linha a linha de `history-page.tsx` (129), `history-master-detail.tsx` (40),
`history-gate-states.tsx` (38), `history-search.ts` (13), `history-ledger.tsx` (291),
`history-filter-bar.tsx` (183), `history-snapshot-card.tsx` (86), `history-queue-banner.tsx` (81), do
CSS (206) e de 3 testes (2026-11-30).

**Como está** (para não redescobrir):
- **`history-page.tsx`** decide a tela, nesta ordem:
  1. sessão ou plano carregando: spinner;
  2. sem resposta do plano e sem cache: "não deu para verificar" + tentar;
  3. `?construir=1` com ativo: o construtor de orçamento (`QuoteBuilderRoute`);
  4. a partir de 1280px: o mestre-detalhe;
  5. `?snapshot=`: o registro em tela cheia;
  6. fora isso: a lista.
- **`history-ledger.tsx`**:
  - filtros com debounce de 250 ms alimentam `useHistory`, que junta servidor e outbox;
  - "nunca assinou" e "deslogado" veem só o vazio didático;
  - vazio frio × vazio de busca nunca se confundem (texto digitado × filtro aplicado);
  - no mestre-detalhe o primeiro registro abre sozinho;
  - paginação por keyset ("Carregar mais").
- **Card**: `<Link>` para `?snapshot=`, com a data antes do dinheiro e "Valor cotado" (DEC-071).
- **Banner da fila**: precedência falha > bloqueado > sem sessão > offline > pendente, e "Sincronizar
  agora" só quando pode funcionar (DEC-066).
- **É a tela com o raciocínio de estados mais cuidadoso até aqui.**

#### TF-19a — No celular, abrir um orçamento apaga os filtros · OBRIGATÓRIA · PRIORIZADO

- Busca, período e intervalo são `useState` da lista (`history-ledger.tsx:42–45`).
- Abaixo de 1280px, `?snapshot=` troca a lista pela página do registro, e a lista desmonta. Ao voltar,
  **busca e período zeram** e a paginação volta à primeira página.
- O Catálogo resolveu o mesmo problema com a aba na URL (DEC-068). Proposta: filtros na URL
  (`validateSearch`).

#### TF-19b — A regra de "registro travado" está escrita 3 vezes · OBRIGATÓRIA · PRIORIZADO · (ARQ-03)

- `failed` / `blocked` / `unauthenticated` aparecem em:
  - `history-ledger.tsx:108–113`;
  - `history-snapshot-card.tsx:42–45`;
  - `history-queue-banner.tsx:26–31`.
- Um estado novo esquecido em um dos três esconde o botão de destravar. Mover para `entities/history`
  (por exemplo, `isStuck(item)`).

#### TF-19c — O premium é lido de 4 jeitos na lista (família do TF-17a) · ANALISAR · PRIORIZADO · (ARQ-01)

- `history-ledger.tsx`: `entitled` (`:57`, `active`), `gate` (`:61`), `doorGate` (`:62`) e
  `status === "lapsed"` (`:171`).

#### TF-19d — O portão "verificando o plano" está duplicado com os Kits · OBRIGATÓRIA · PRIORIZADO · (ARQ-02)

- `history-gate-states.tsx` (`GateShell`/`GateChecking`/`GateError`) repete `bom-page.tsx:100–147`.
- A regra "sem resposta do plano → verificando/erro" tem duas implementações com diferenças sutis:
  - Kits: `isError && !data`;
  - Histórico: `unknown && !data && isLoading`.
- Uma das duas pode estar errada. Unificar num componente ou hook só.

#### TF-19e — Botões dentro de um link · OBRIGATÓRIA · PRIORIZADO

- O card inteiro é `<Link>` (`history-snapshot-card.tsx:48`), e `EntryActions` põe botões **dentro**
  dele. Isso é HTML inválido (conteúdo interativo dentro de `<a>`), e o leitor de tela anuncia um link
  com botões dentro.
- Hoje funciona por `preventDefault` + `stopPropagation` (`features/history/entry-actions.tsx:24–25`).
- Sem `jsx-a11y` (TF-18a), nada acusa.

#### TF-19f — Comentário com premissa falsa · OBRIGATÓRIA · PRIORIZADO

- `history-ledger.tsx:67–70` diz que a lista "só monta depois do gate autenticado da página". É
  **falso desde o 019/PR-B**: deslogado também monta (vê o vazio didático).
- A decisão `retryUnauthenticated: true` se apoia nessa premissa. Conferir o efeito real para
  deslogado na leitura de `entities/history`.
- **Evidência da leitura de `features/history/` (2026-11-30)**: o `OutboxSyncer` usa a regra correta,
  `retryUnauthenticated: status === "authenticated" && !sessionExpired` (hotfix R3: "não é re-tentado
  sozinho" enquanto a sessão está morta no servidor). A lista usa `true`. São **duas regras para o mesmo
  retry**, e a da lista contraria o R3 quando o vendedor clica em sincronizar com a sessão morta.
  Unificar na regra do `OutboxSyncer`.

#### TF-19g — Os filtros contornam o design system · ANALISAR · PRIORIZADO (baixo)

- São 3 `<input className="tf-input">` crus em `tf-inputwrap` (busca e duas datas,
  `history-filter-bar.tsx`), embora exista `TextField` no DS.
- O "Entrar de novo" (`history-queue-banner.tsx:64–69`) é um `<a>` imitando botão (classe do TF-14d).
  Recarrega a página inteira, de propósito.

#### TF-19h — Nomes que enganam e dois jeitos de "embutido" · ANALISAR · PRIORIZADO (baixo)

- `QuoteBuilderRoute` (`history-page.tsx:95–99`): o mapa chamado `observations` é o `updatedAt` do
  produto, e o próprio comentário (`:81–83`) diz que **não** é observação de preço.
- "Embutido" tem dois mecanismos: a prop `embedded` (lista) e o `SnapshotEmbeddedContext` (detalhe).
- `useHistorySearch` só centraliza o cast (TF-15a).

#### TF-19i — Instância do TF-18b e limpeza · ANALISAR · PRIORIZADO (baixo; o domínio de preço pela C1)

- O `QuoteBuilderRoute` + `quote-line-input.ts` é o **4º lugar** onde uma página monta o domínio de preço.
- Imports absolutos do próprio slice (`@/pages/history/...`) misturados com `./` no mesmo arquivo.
- Comentários velhos: `HistoricoPage`, `base:'./'` (`history-page.tsx:41–42`), "moved verbatim".

**Decisão do dono (2026-12-07)** — como sugerido:
- **19a · OBRIGATÓRIA · PRIORIZADO**: os filtros (busca, período, intervalo) vão para a URL (`validateSearch`, como a
  aba do Catálogo, DEC-068).
- **19b · OBRIGATÓRIA · PRIORIZADO · (ARQ-03)**: `isStuck(item)` em `entities/history`, usado pelos três.
- **19c · PRIORIZADO · (ARQ-01)**.
- **19d · OBRIGATÓRIA · PRIORIZADO · (ARQ-02)**: um componente e uma regra só para "verificando o plano / não deu para
  verificar", no `shared`; ao unificar, decide-se qual das duas regras está certa, e ela é testada.
- **19e · OBRIGATÓRIA · PRIORIZADO**: o link sai do card inteiro (fica no título ou numa área própria) e os botões ficam
  fora dele.
- **19f · OBRIGATÓRIA · PRIORIZADO**: uma regra só de retry, a do `OutboxSyncer`
  (`status === "authenticated" && !sessionExpired`); o comentário falso é corrigido.
- **19g–19i · PRIORIZADO (baixo)**: `TextField` do DS nos filtros e o componente de botão no "Entrar de novo"; o mapa
  `observations` renomeado e um mecanismo só de "embutido"; o domínio de preço do construtor pela C1; imports e
  comentários.


### TF-20 — `pages/history/` (parte 2): o registro, "Recalcular hoje" e "Comparar com hoje" · PRIORIZADO

**Origem**: leitura linha a linha de `snapshot-detail-page.tsx` (227) e dos pedaços `-quote`, `-channels`,
`-tech` e `-sync-alert`, de `recalc-today.tsx` (312), `compare-today.tsx` (115), `quote-line-input.ts`
(74) e de 4 testes (~1.460 linhas) (2026-11-30).

**Como está** (para não redescobrir):
- **Registro** (DEC-015): **zero recálculo**; todo número é texto gravado, e linha ausente não é zero.
  - O catálogo vivo é consultado só para oferecer "abrir origem".
  - Carregando × "falhou ao carregar" × "não existe" são estados distintos.
  - "Recalcular" e "Exportar" ficam fora do bloco do payload, para um payload ilegível não levar a
    exportação junto.
- **`recalcToday`**:
  - com origem, reprecifica do produto ou kit vivo com o catálogo de hoje; num kit, **todas** as peças
    precisam calcular;
  - sem origem, devolve o congelado com `fromFrozen: true`;
  - o diálogo grava um registro novo e persiste `repricedFromFrozen` (SC-818).
- **Comparar**: o mesmo `recalcToday`, sem gravar e sem calcular diferença.
- **`quote-line-input.ts`**: produto ou kit → linhas de venda direta (`channels` removidos) para o
  `computeQuote`.

#### TF-20a — Um kit pode entrar num orçamento pela metade, sem aviso · OBRIGATÓRIA · PRIORIZADO

- `quote-line-input.ts:56–67` **pula** (`continue`) a peça cujo `bomLineToInput` devolve `null` e monta o
  orçamento só com as sobreviventes.
- `recalc-today.tsx:141–143` proíbe exatamente isso: "registrar um kit parcial como se fosse o inteiro".
- O `degraded` do resultado marca peças **sem vínculo**, não peças que **falharam**.
- Efeito possível: um orçamento enviado ao cliente com total menor, sem nada na tela dizer isso.
- Próximo passo: um teste com uma peça que não calcula, para medir o que o construtor mostra. Decidir
  entre recusar o kit (como o recálculo) ou mostrar "N peças fora".

#### TF-20b — "Recalcular hoje" sem origem não recalcula, e o comentário promete o contrário · OBRIGATÓRIA · PRIORIZADO

- O cabeçalho (`recalc-today.tsx:46–47`) diz que "reprecifica os insumos congelados sob a fórmula
  atual". O código (`:159`) devolve o documento congelado **como está**.
- A justificativa (`:113–117`) diz que "a fórmula não mudou (pricing-core 3.1.0 nesta épica)". Ela já
  mudou: 4.0.0, 4.1.0 e 4.2.0.
- Na prática, sem origem, o botão grava uma cópia do orçamento antigo com a data de hoje. A marcação
  `repricedFromFrozen` é honesta, mas o nome "Recalcular" não é.
- Decidir: não oferecer o botão nesse caso, ou recalcular de fato os insumos congelados com a fórmula
  atual.

#### TF-20c — A data do diálogo pode divergir da data do registro · OBRIGATÓRIA · PRIORIZADO

- `recalc-today.tsx:226`: `new Date(item.deviceQuotedAt).toLocaleDateString("pt-BR")` usa o fuso do
  navegador. O resto da tela usa `quotedDate(deviceQuotedAt, offsetOf(item))`, com o fuso do aparelho
  que cotou.
- Perto da meia-noite, ou com o vendedor em outro fuso, o diálogo diz uma data e o registro outra.
- A variável local ainda tem o mesmo nome do helper.

#### TF-20d — Casts duplos entre o tipo gravado e o tipo do fio · ANALISAR · PRIORIZADO · (ARQ-03)

- `recalc-today.tsx:263`: `storedPayload as unknown as SnapshotIn["payload"]`.
- `recalc-today.tsx:241` e `compare-today.tsx:69`: `item.headlineBasis as SnapshotInHeadlineBasis`.
- O tipo escrito à mão (`FrozenSnapshotPayload`) e o gerado pelo Orval não batem. Liga-se ao TF-02.

#### TF-20e — Premium lido de novo e "Entrar de novo" duplicado · ANALISAR · PRIORIZADO (baixo) · (ARQ-01, ARQ-02)

- `RecalcTodayButton` usa `status !== "active"` (`recalc-today.tsx:180`) e o detalhe usa
  `status === "lapsed"` (`snapshot-detail-page.tsx:141`). Família do TF-17a/19c: só no Histórico já são
  6 leituras cruas.
- O mesmo `<a href="/sign-in?redirect=/historico">` com classes de botão aparece em
  `snapshot-detail-sync-alert.tsx:50–55` e em `history-queue-banner.tsx:64–69`. Um componente só.

#### TF-20f — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `structuralModelNote` é calculado duas vezes por render (`recalc-today.tsx:297–298`,
  `compare-today.tsx:102–103`).
- A exclusão de "orçamento enviado" se repete em 3 lugares (`RecalcTodayButton`, `CompareTodayBlock`,
  `snapshot-detail-page.tsx:187`).
- `frozenPayloadOf(item)!` usa asserção não nula. Há comentários "moved verbatim".

**Decisão do dono (2026-12-07)** — como sugerido:
- **20a · OBRIGATÓRIA · PRIORIZADO, opção A**: o construtor de orçamento **recusa o kit inteiro** enquanto alguma peça
  não calcular, com a mensagem nomeando a peça (mesma regra do "Recalcular hoje"). Antes, um teste com uma peça que não
  calcula registra o comportamento atual. Família do TP-11a (parcial apresentado como inteiro).
- **20b · OBRIGATÓRIA · PRIORIZADO, opção A**: sem origem, o botão "Recalcular hoje" não aparece; no lugar, uma frase
  curta do porquê ("este orçamento não veio do catálogo; não há o que recalcular"). O comentário falso (fórmula
  "3.1.0") sai.
- **20c · OBRIGATÓRIA · PRIORIZADO**: a data do diálogo usa `quotedDate(deviceQuotedAt, offsetOf(item))`, como o resto
  da tela.
- **20d · PRIORIZADO · (ARQ-03)**: uma fonte só do formato do documento congelado (com o TF-02), sem
  `as unknown as`.
- **20e/20f · PRIORIZADO (baixo) · (ARQ-01, ARQ-02)**: leituras cruas do Premium pela política central; "Entrar de
  novo" num componente só; nota calculada uma vez; a exclusão de "orçamento enviado" numa função só.


### TF-21 — `widgets/`: os blocos de tela reaproveitados · PRIORIZADO · → ARQUITETURA

**Origem**: leitura linha a linha dos 6 widgets (7 arquivos de código, 4 CSS, 3 testes) (2026-11-30).

**Como está** (para não redescobrir):
- **`app-nav`**:
  - 5 seções fixas (`satisfies`), `<nav>` de links reais;
  - um único ponto de tabulação com setas, Home e End;
  - `aria-current="page"` na seção ativa;
  - recolhido, o rótulo fica `sr-only` e ganha `title`; o botão de recolher fica fora da lista.
  - É o widget mais bem feito de acessibilidade.
- **`top-bar`**: logo compacto ou completo (some em `/sign-in`), e-mail + "Sair" (pelo guarda da fila) e
  tema com `aria-pressed`.
- **`page-header`**: `<h1>` focável. Uma flag de módulo poupa o 1º cabeçalho; todo cabeçalho montado
  depois foca o título (DEC-053).
- **`offline-banner`**: `role="status"`, usa o `useOnline` comum.
- **`session-expiry-banner`**: tom `info`, sticky, com link de volta para a página atual.
- **`bom-line-editor`**:
  - mora em `widgets` porque `features/bom` não pode importar `features/calculator` (sintoma do TF-18b);
    só os Kits o usam;
  - um `useForm` por linha, com toda alteração subindo para a página via `watch`;
  - "usar produto salvo" com selo;
  - o corpo da calculadora com os opcionais atrás de um botão de abrir.

#### TF-21a — O marketplace (Premium) está liberado de graça nos Kits · OBRIGATÓRIA · PRIORIZADO · (ARQ-01)

- `bom-line-editor.tsx:209–213` passa `entitled` **fixo em `true`**, justificando que o compositor "só
  monta atrás do próprio gate da página (`BomGatePanel`)".
- **O `BomGatePanel` não existe mais**: aparece só nesse comentário. Desde o 019/PR-B (DEC-050), o
  compositor monta para **todos** (deslogado, grátis, lapsed).
- Na Calculadora, `entitled=false` desliga a chave do marketplace e mostra o convite
  (`features/calculator/form-organisms/marketplace-section.tsx:85–96`). Nos Kits, um usuário grátis
  **edita canais e vê os preços por marketplace**; só o Salvar é bloqueado.
- Desde o 016/PR-E, marketplace é Premium. É o irmão maior do TF-16b: lá o `<Frozen>` congela a tela,
  aqui ela está viva.
- Como confirmar: abrir `/kits` deslogado, adicionar uma linha e abrir "Mão de obra · Outros custos ·
  Marketplace".
- Correção: passar o `gate` real (`gate === "active"`) e `signedOut`.

#### TF-21b — A justificativa do `<a>` no banner de sessão é falsa · ANALISAR · PRIORIZADO (baixo) · (ARQ-02)

- O DEC-056 (`session-expiry-banner.tsx:8–9`) diz "`<a>` puro e não `<Link>`, para renderizar sem
  `RouterProvider`". Mas a linha 12 usa `useRouterState`, que **exige** o `RouterProvider`.
- É o **3º `<a>` "Entrar de novo" imitando botão**, junto com `history-queue-banner.tsx:64–69` e
  `snapshot-detail-sync-alert.tsx:50–55` (TF-20e). Unificar num componente.

#### TF-21c — A barra de cima expõe o e-mail ao Sentry · ANALISAR · PRIORIZADO (baixo)

- `top-bar.tsx:46` põe `title={email}`.
- A Conta (`account-page.tsx:95–96`) tirou o `title` de propósito, porque ele "seria capturado
  literalmente nos breadcrumbs de clique do Sentry (PII)". A regra está aplicada numa tela e quebrada
  na barra que aparece em **todas** as páginas.
- **Correção (2026-11-30, leitura de `shared/observability/sentry.ts:50–58`)**: o `beforeBreadcrumb` **já apaga**
  `title="…"` dos rastros de clique. O e-mail da barra de cima não chega ao Sentry por esse caminho. A
  inconsistência entre as telas continua, mas o vazamento está mitigado: **baixo**.

#### TF-21d — O `PageHeader` rouba o foco em qualquer remontagem, não só na navegação · OBRIGATÓRIA · PRIORIZADO

- A regra "todo cabeçalho montado depois do 1º foca o título" dispara também em remontagens sem
  navegação:
  - portão "verificando" → conteúdo (Kits, Histórico);
  - "precisa de filamento" → formulário na ficha do produto (TF-16f);
  - o corte de 1280px (Histórico, Calculadora);
  - o TF-13a.
- O foco pula para o título sem o usuário ter navegado. A flag `initialHeaderPending` é global de
  módulo e persiste entre testes.
- Avaliar: focar por mudança de rota (por exemplo, `pathname` mudou desde o último foco), não por montagem.

#### TF-21e — O cálculo do kit roda duas vezes por linha · ANALISAR · PRIORIZADO (baixo) · (ARQ-03)

- Cada linha aberta é calculada no editor (`bom-line-editor.tsx:83–87`) **e** na página
  (`bom-page.tsx:217`).
- Há dois estados para os mesmos valores (formulário da linha + página), sincronizados por `watch`.
  Consequência do TF-18b/18c.

#### TF-21f — Pequenos · ANALISAR · PRIORIZADO (baixo)

- O comentário do `AccountChrome` (`top-bar.tsx:36–38`) diz que "a página Conta chega no US5"; ela já
  existe.
- `forwardRef` com fusão manual de refs (`page-header.tsx:34–48`): no React 19 o `ref` já é uma prop.
- Estilo inline `style={{ position: "sticky" ... }}` no banner de sessão; Tailwind arbitrário
  (`text-[var(--text-muted)]`) no editor.
- Comentários com `calcular-page.tsx`/`produto-page.tsx` no editor.

**Decisão do dono (2026-12-07)** — como sugerido:
- **21a · OBRIGATÓRIA · PRIORIZADO · (ARQ-01)**: o `entitled: true` fixo do `bom-line-editor` sai; a política central de
  acesso responde. Antes da correção, confirmar no navegador (`/kits` deslogado → adicionar linha → abrir
  "Marketplace").
- **21b · PRIORIZADO (baixo) · (ARQ-02)**: um componente só para os 3 "Entrar de novo" (com o TF-20e).
- **21c · PRIORIZADO (baixo)**: tirar o `title={email}` da barra de cima (o `beforeBreadcrumb` já mitiga; é coerência
  com a Conta).
- **21d · OBRIGATÓRIA · PRIORIZADO**: o `PageHeader` foca o título quando o endereço muda, não quando o cabeçalho monta;
  a flag global de módulo sai.
- **21e/21f · PRIORIZADO (baixo) · (ARQ-03)**: uma fonte só para os valores da linha do kit (o rascunho do kit); os
  pequenos.


### TF-22 — `features/auth/` e `features/billing/` · PRIORIZADO · → ARQUITETURA

**Origem**: leitura linha a linha de `auth/sign-in-screen.tsx` (91) e dos 6 arquivos de `billing/`
(`plan-view.ts`, `plan-panel.tsx`, `use-subscription.ts`, `checkout-return.tsx`, `offer-panel.tsx`,
`billing-cta.tsx`) (2026-11-30).

**Como está** (para não redescobrir):
- **Login**: estados parado, enviando, erro e offline (`auth/network-request-failed`). `signInWithGoogle()`
  abre o popup; a tela nunca navega, quem leva ao destino é o router.
- **`plan-view.ts`**: a regra pura. Ledger + espelho do MP viram um `PlanState` de 7 casos, e **o ledger
  manda** (corrigiu o "falso ativo" do E6).
- **`plan-panel.tsx`**: só desenha. "Gerenciar" e "atualizar cartão" saem para o MP; "Cancelar" é nosso,
  com diálogo. O toast mora no `onSuccess` do hook porque o diálogo desmonta.
  - **É o melhor exemplo do frontend de regra pura separada da tela.**
- **`checkout-return`**: consulta o servidor a cada 3s por até 45s e termina em confirmado, pendente ou
  "não confirmado".
- **`offer-panel`**: dois planos e o CTA; quem já é Premium não vê a oferta.
- **`billing-cta`**: deslogado vai para o login; logado cria o checkout e sai para o MP. 409 e outras
  falhas viram textos honestos.

#### TF-22a — A tela de login não tem nenhum teste unitário · ANALISAR · PRIORIZADO

- Nenhum arquivo de teste menciona `SignInScreen`. Os estados offline, não-configurado e erro só são
  exercitados, se forem, no e2e.

#### TF-22b — Fechar o popup do Google aparece como erro vermelho · OBRIGATÓRIA · PRIORIZADO

- `auth/popup-closed-by-user` e `auth/cancelled-popup-request` (o usuário fechou a janela) caem no erro
  genérico `danger` (`sign-in-screen.tsx:40–42`). Fechar não é erro.
- `auth/popup-blocked`, comum no celular e no PWA instalado, também cai no genérico sem explicar.
- Risco futuro: no Android via Capacitor (`CAPACITOR=1` no `vite.config`), popup não funciona em
  WebView. Vai precisar de outro caminho de login.

#### TF-22c — A assinatura de uma conta pode aparecer para a próxima no mesmo aparelho · OBRIGATÓRIA · PRIORIZADO · (ARQ-03)

- `use-subscription.ts:22`: `SUBSCRIPTION_QUERY_KEY = ["billing", "subscription"]` **não leva o uid**, e a
  limpeza da troca de conta (`app/providers.tsx`) **não remove essa chave**.
- Se A sai e B entra no mesmo aparelho, até a nova leitura chegar a Conta de B combina **a assinatura de
  A** com o plano de B. Se B tem cortesia ativa, pode mostrar "Premium · renova em {data de A}" e o botão
  "Cancelar assinatura".
- É **exatamente** o risco do TF-13h: um domínio novo esquecido na lista manual, com os testes verdes.
- Correção: chave por uid e entrada na limpeza (ou o registro do TF-13h).

#### TF-22d — O polling da volta do checkout está escrito à mão · ANALISAR · PRIORIZADO

- `checkout-return.tsx:45–55`: `setTimeout` + contador + efeito com dependências incompletas. O comentário
  diz "**No exhaustive-deps lint rule is configured in this project — nothing to suppress**": o time sabia
  do TF-18a e documentou em vez de corrigir.
- O React Query faz isso com `refetchInterval` (forma em função: para no sucesso ou depois de N tentativas).

#### TF-22e — O sucesso do checkout exige `source === "payment"` · ANALISAR · PRIORIZADO

- `checkout-return.tsx:30–32`. Se o vendedor já tinha uma cortesia ativa e pagou, o ledger responde
  `payment` ou a cortesia? Se responder a cortesia, o "confirmado" nunca aparece, e depois de 45s a tela
  diz "não confirmado" sobre um pagamento que deu certo.

#### TF-22f — Datas formatadas cruas · OBRIGATÓRIA · PRIORIZADO · (ARQ-02)

- `plan-panel.tsx:19–20` (`data()`) e o toast de `use-subscription.ts` usam `toLocaleDateString` direto.
  Com o `recalc-today` (TF-20c), são 3 lugares fora do helper de datas.
- Uma data do servidor à meia-noite UTC aparece como **o dia anterior** no Brasil (UTC−3). Conferir o
  formato do `currentPeriodEnd` que o MP manda, e unificar num helper.
- **Evidência de `entities/history/` (2026-11-30)**: `shared/lib/format-date.ts:26–31` **já trata** esse defeito
  (data sem hora lida como `new Date("2026-12-01")` cai à meia-noite UTC e volta um dia no Brasil). O
  `plan-panel`, o toast do `use-subscription` e o `recalc-today` usam `toLocaleDateString` cru, **sem** o
  helper. Se o MP mandar `currentPeriodEnd` só com a data, a Conta mostra "renova em" um dia antes.

#### TF-22g — Tipos da API copiados à mão · ANALISAR · PRIORIZADO · (ARQ-03)

- `plan-view.ts:5–18`: `EntitlementLike` e `SubscriptionLike` copiam os gerados `EntitlementView` e
  `SubscriptionOut`, e ainda com `status: string` solto. Liga-se ao TF-02.

#### TF-22h — Decisão do dono pendente, escrita no código · RATIFICADA (DEC-099) · PRIORIZADO

- DEC-099 (`plan-view.ts:93–97`): "assinatura cancelada + cortesia mais longa → dizer 'ativo até X · não
  renova' implica um corte que não vem. **PENDENTE de ratificação do dono**." Ratificar ou rever.

#### TF-22i — O deslogado que clica "Assinar" perde a intenção de assinar · ANALISAR · PRIORIZADO

- `billing-cta.tsx:36`: `signInRedirect = "/conta"`. Depois do login, a pessoa cai na Conta **sem** a
  oferta aberta. Com `/conta?assinar=1` (que o `safeRedirect` aceita), ela abriria sozinha.
- O comentário (`:15–17`) diz que "nada está ligado aos teasers ainda", mas já está.

#### TF-22j — Pequenos · ANALISAR · PRIORIZADO (baixo)

- URL de gerenciar assinatura do MP fixa no código (`plan-panel.tsx:181`).
- `offer-panel.tsx:26` lê `status === "active"` cru (família do TF-17a).
- `sign-in-screen.tsx`: 3 estilos inline; o comentário `:27–28` diz que o login "só destrava
  Catálogo/Histórico/Conta" (dois são públicos, e os Kits não aparecem).
- Comentários narrativos longos.

**Decisão do dono (2026-12-07)** — como sugerido:
- **22a · PRIORIZADO**: testes dos estados do login (com o auxiliar de página com roteador real, TF-15b).
- **22b · OBRIGATÓRIA · PRIORIZADO**: fechar a janela do Google volta ao estado parado, sem erro; pop-up bloqueado ganha
  mensagem própria (liberar os pop-ups). O caminho de login do Android (WebView sem pop-up) fica anotado para o E7.
- **22c · OBRIGATÓRIA · PRIORIZADO · (ARQ-03)**: agora, a chave da assinatura com o uid e a entrada na limpeza da troca
  de conta; o registro do TF-13h impede a próxima.
- **22d · PRIORIZADO**: o polling da volta do checkout com `refetchInterval` do React Query (para no sucesso ou depois
  de N tentativas).
- **22e · PRIORIZADO**: o retorno do checkout pergunta "existe concessão de pagamento desta assinatura?", não "qual é a
  concessão mais recente?" (resposta do backend no TB-29a).
- **22f · OBRIGATÓRIA · PRIORIZADO · (ARQ-02)**: `plan-panel`, o toast do `use-subscription` e o `recalc-today` usam o
  helper único de `shared/lib/format-date.ts`.
- **22g · PRIORIZADO · (ARQ-03)**: `EntitlementLike`/`SubscriptionLike` dão lugar aos tipos gerados.
- **22h · RATIFICADA**: o dono ratifica o **DEC-099** — com assinatura cancelada e uma concessão que vai além do fim do
  período, a frase diz que o acesso continua até a data dessa concessão; no empate, a frase normal. O status do
  verbete em `docs/decisoes-de-codigo.md` passa de "pendente de ratificação" para ratificado na correção.
- **22i · PRIORIZADO**: o "Assinar" de quem está deslogado volta para `/conta?assinar=1`.
- **22j · PRIORIZADO (baixo)**: a URL de gerenciar no MP vira configuração; a leitura crua do Premium vai pelo ARQ-01;
  estilos inline e comentários.


### TF-23 — `features/bom/`: as peças do Kit · PRIORIZADO · → ARQUITETURA (ARQ-04)

**Origem**: leitura linha a linha de `bom-compute.ts` (39), `bom-line-card.tsx` (121),
`assembly-summary.tsx` (104), `channel-rollup.tsx` (117) e do CSS (2026-11-30).

**Como está** (para não redescobrir):
- **`composeBom`**: manda só as linhas válidas ao `computeBom` (pricing-core) e realinha os resultados,
  com `null` nas excluídas. Nenhuma conta aqui.
- **`BomLineCard`**:
  - rótulo sem prefixo repetido;
  - abrir/fechar com `aria-expanded`;
  - quantidade e remover com o nome da peça no `aria-label`;
  - legendas de zero, quantidade absurda (limite `int4`), inválida e degradada.
- **`AssemblySummary`**: sem linha válida, "ainda sem preço" (nunca R$ 0,00); com linhas, o rollup rola e o
  total fica numa barra fixa (sticky no celular, coluna no desktop).
- **`ChannelRollup`**: um bloco por canal. Soma as linhas recusadas pelo formulário às contagens do motor,
  e um canal sem nenhuma linha válida ganha um bloco "sintético" honesto.
- **Feature limpa e no tamanho certo**: toda a matemática fica no `pricing-core`.

#### TF-23a — Token `--border-soft` inexistente: a divisória entre canais nunca aparece · OBRIGATÓRIA · PRIORIZADO (decidido no TF-01)

- `channel-rollup.tsx:30`: `border-[var(--border-soft,transparent)]`. **`--border-soft` não existe** em
  `styles/`, então o fallback `transparent` sempre vence, e a borda está no código mas é invisível.
- Mesma classe do TF-01 (token errado falha em silêncio). Valor arbitrário do Tailwind dentro de `[...]`
  não é verificado por nada.

#### TF-23b — O nome do marketplace é traduzido de 5 jeitos · ANALISAR · PRIORIZADO · (ARQ-02)

- O rótulo com fallback é reimplementado em:
  - `bom/channel-rollup.tsx:16–20`;
  - `calculator/kit-basis-summary.tsx:54` (com `as Record<string,string>`);
  - `calculator/form-organisms/channel-price-blocks.tsx:38`;
  - `pages/history/snapshot-detail-channels.tsx:47`;
  - `calculator/fee-seal.tsx:25`.
- Um `marketplaceLabel()` em `shared/i18n` resolve.

#### TF-23c — Dois analisadores para o mesmo campo de quantidade · OBRIGATÓRIA · PRIORIZADO · (ARQ-03)

- A página aceita só inteiro (`parseQuantity`, `^\d+$`, TF-18f).
- O aviso usa `parseDecimal` (decimal pt-BR), chamado **duas vezes** seguidas (`bom-line-card.tsx:142–144`).
- "1,5" é inválido para a página e válido para o aviso.

#### TF-23d — Estilo por Tailwind arbitrário · ANALISAR · PRIORIZADO · → ARQUITETURA (ARQ-04)

- São 7 `text-[var(--text-muted)]` nos três componentes, mais o `border-[...]` do 23a. É o jeito mais
  frágil: um token errado dentro de `[...]` não quebra nada visível.
- Junto com o TF-14d/15f/17d: são **5 jeitos de estilizar** no app (classe `tf-*`, utilitário do
  Tailwind, `style={{}}` inline, objeto de estilo JS, Tailwind arbitrário).

#### TF-23e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `formatBRL(rollup.precoAnuncioVarejo ?? 0)` (`channel-rollup.tsx:38–50`). **Conferido**
  (`pricing-core/src/bom.ts:170`): o `null` só vem com `contributingLines === 0`, que cai no outro ramo,
  então o `?? 0` só acalma o tipo, sem fabricar zero. Um tipo do motor em união por `contributingLines`
  tiraria o ruído.
- `bom-line-card.tsx:49–51` é mais uma confirmação escrita do TF-18b.

**Decisão do dono (2026-12-07)** — como sugerido, e o ARQ-04 entra com a regra proposta:
- **23a**: decidido no TF-01 (troca do nome + guarda de uso de token).
- **23b · PRIORIZADO · (ARQ-02)**: um `marketplaceLabel()` só, usado pelos 5 lugares.
- **23c · OBRIGATÓRIA · PRIORIZADO · (ARQ-03)**: uma regra só de quantidade (inteira) na entidade do kit, usada pela
  página e pelo aviso; o `parseDecimal` duplo sai.
- **23d · PRIORIZADO · → ARQUITETURA (ARQ-04 — um jeito de estilizar)**: ver o `README.md` da trilha.
- **23e · PRIORIZADO (baixo)**.
- Liga com o **TP-11a** (o rollup "1 peça(s) somaram" de um kit de 2): decidido na aba Paralelos.


### TF-24 — `features/scenarios/`: as simulações salvas · PRIORIZADO · → ARQUITETURA

**Origem**: leitura linha a linha de `scenarios-list-sheet.tsx` (393), `scenario-context-bar.tsx` (269),
`save-scenario-sheet.tsx` (184), `rename-scenario-sheet.tsx` (113) e `delete-scenario-dialog.tsx` (83)
(2026-11-30).

**Como está** (para não redescobrir):
- **Lista**:
  - cards com "há N min/h/dias" (nunca data: simulação é viva);
  - ícones de renomear, duplicar e excluir com `aria-label` e o motivo por `aria-describedby` (DEC-017);
  - busca com debounce; escrita bloqueada em lapsed ou offline;
  - um 403 conta como "nunca assinou";
  - renomear e excluir abrem por referência imperativa.
- **`scenarioOpenArgs`**: o único tradutor de item para o que a Calculadora abre.
- **Barra de contexto**: nome, "viva", selo "não salvo"; abrir origem, renomear, duplicar e "Salvar
  alterações"; fechar com mudança pede confirmação.
- **Salvar**: `buildConfig()` roda uma vez, ao abrir (DEC-069); sem ativo, o botão não existe.
- **Renomear**: nome ≤ 120 e nota ≤ 500, com mensagens. **Excluir**: sempre confirmado.

#### TF-24a — Renomear existe duas vezes, com validações diferentes · OBRIGATÓRIA · PRIORIZADO · (ARQ-02)

- A barra (`scenario-context-bar.tsx:136–148`, `:222–244`) tem o próprio renomear, separado do
  `RenameScenarioSheet`:
  - na barra, nome > 120 → o botão **não faz nada**, em silêncio (`:138`, `return` sem mensagem), e a
    nota não é editável;
  - no `RenameScenarioSheet`, o mesmo caso mostra "nome longo demais", e a nota é editável.
- A barra deveria usar o `RenameScenarioSheet`.
- **Evidência (leitura de `shared/lib/`, 2026-11-30)**: o teto de 120 existe em `shared/lib/name-norm.ts`
  (`NAME_MAX`, copiado à mão do backend) e de novo como constante local em `save-scenario-sheet.tsx:71`.

#### TF-24b — Duplicar e o motivo do bloqueio copiados entre lista e barra · ANALISAR · PRIORIZADO (baixo) · (ARQ-02)

- `writesDisabled`/`writesReason`: `scenarios-list-sheet.tsx:179–185` ≡ `scenario-context-bar.tsx:70–76`.
- `handleDuplicate` (lista) ≈ `doDuplicate` (barra).

#### TF-24c — Dois padrões contraditórios para abrir e fechar overlays · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA

- `rename-scenario-sheet.tsx:73–75` documenta que desmontar o `SheetContent` no mesmo instante em que
  `open` vira `false` "deixa o overlay e o bloqueio de clique presos". Foi o defeito T030 do **app
  congelado**, em diálogo aninhado.
- **6 lugares** usam `{open && <SheetContent>}`:
  - `features/history/export-sheet.tsx:73`;
  - `features/history/record-snapshot-sheet.tsx:68`;
  - `save-scenario-sheet.tsx:61`;
  - `scenario-context-bar.tsx:223`;
  - `scenarios-list-sheet.tsx:371` (que **contém** os aninhados Renomear e Excluir);
  - `pages/account/account-page.tsx:217`.
- O design system deveria ser dono de uma regra só (o `Sheet`/`Dialog` decide como montar), em vez de
  cada tela escolher. Medir no navegador o caso aninhado (lista → renomear → fechar).

#### TF-24d — A regra "403 conta como nunca assinou" está copiada · ANALISAR · PRIORIZADO · (ARQ-01)

- `scenarios-list-sheet.tsx:191–193` ≡ `pages/history/history-ledger.tsx:62–65` (TF-19c). Pertence ao
  `premiumGate` em `shared/billing`.
- **Evidência (leitura de `shared/billing/premium-gate.ts`, 2026-11-30)**: o `premiumGate` não recebe o
  erro da lista, e por isso cada tela recriou o desvio. Um parâmetro opcional (`listError`) no próprio
  `premiumGate` elimina as duas cópias.

#### TF-24e — Casts duplos no documento do cenário · ANALISAR · PRIORIZADO · (ARQ-03)

- `item.config as unknown as ScenarioConfig` (`scenarios-list-sheet.tsx:351`,
  `scenario-context-bar.tsx:126`).
- `config as unknown as ScenarioIn["config"]` (`scenario-context-bar.tsx:111`).
- É o 3º domínio com tipo escrito à mão que não bate com o gerado (família do TF-20d e do TF-02).

#### TF-24f — Abrir por referência imperativa é boilerplate · ANALISAR · PRIORIZADO (baixo)

- `RenameScenarioSheet` e `DeleteScenarioDialog` usam `forwardRef` + `useImperativeHandle` +
  `ref.current.open(item)` (criado no 019/Polish para tirar estado da lista).
- Um estado `alvo` na lista + `<RenameScenarioSheet alvo={...} onClose={...}>` faz o mesmo de forma
  declarativa, sem refs e, no React 19, sem `forwardRef`.

#### TF-24g — A premissa do DEC-016 caducou · ANALISAR · PRIORIZADO (baixo)

- `scenarios-list-sheet.tsx:35–36`: "Sheet e não sub-rota: com `base:'./'` uma rota de 2 segmentos abre em
  BRANCO; em e2e, nunca `page.goto`". O `base` foi resolvido no 016/T072-A4.
- A escolha de Sheet pode continuar certa, mas a justificativa e a regra de e2e estão velhas. A memória
  do projeto já marca a regra "nunca `page.goto`" como possivelmente obsoleta. Revisar o DEC-016.

#### TF-24h — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `relativeLabel` (`scenarios-list-sheet.tsx:52–64`) escrito à mão; `Intl.RelativeTimeFormat("pt-BR")` é
  nativo.
- `<textarea className="tf-input">` cru (`rename-scenario-sheet.tsx:94–100`) contorna o DS (TF-19g).
- Leituras cruas do plano: `status === "lapsed"` (`scenarios-list-sheet.tsx:381`), `status === "active"`
  (`save-scenario-sheet.tsx`).
- Um comentário cita `ScenarioListBody`, nome antigo. Mais Tailwind arbitrário.

**Decisão do dono (2026-12-07)** — como sugerido:
- **24a · OBRIGATÓRIA · PRIORIZADO · (ARQ-02)**: a barra de contexto usa o `RenameScenarioSheet` (some o renomear
  próprio que falha calado); o teto de 120 vem de um lugar só (hoje em `shared/lib/name-norm.ts` e em
  `save-scenario-sheet.tsx:71`).
- **24b · PRIORIZADO (baixo) · (ARQ-02)**: duplicar e o motivo do bloqueio num lugar só.
- **24c · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA**: o design system passa a ser dono da regra de montar/desmontar do
  `Sheet`/`Dialog` (as telas não escolhem); antes, confirmar no navegador o caso aninhado (lista → renomear → fechar),
  a classe do T030 ("app congelado").
- **24d · PRIORIZADO · (ARQ-01)**: o "403 conta como nunca assinou" passa para a política central.
- **24e · PRIORIZADO · (ARQ-03)**: uma fonte só do formato do documento do cenário, sem `as unknown as`.
- **24f · PRIORIZADO (baixo)**: renomear e excluir abertos de forma declarativa (estado "alvo" na lista), sem
  `forwardRef`/`useImperativeHandle`.
- **24g · PRIORIZADO (baixo)**: revisar o DEC-016 (o motivo `base:'./'` acabou) e a regra de e2e "nunca `page.goto`".
- **24h · PRIORIZADO (baixo)**: `Intl.RelativeTimeFormat`, `textarea` do DS, leituras do plano pelo ARQ-01, estilo pelo
  ARQ-04.


### TF-25 — `features/history/`: orçamentos, registro, exportação e a fila · PRIORIZADO · → ARQUITETURA

**Origem**: leitura linha a linha dos 10 arquivos de `features/history/` (~1.580 linhas) (2026-11-30).

**Como está** (para não redescobrir):
- **Serviços de app** (montados no `app-shell`):
  - **`OutboxSyncer`** esvazia a fila ao montar, ao voltar a rede, no `focus` e no `visibilitychange`
    (ADR-0018 §7). O exatamente-uma-vez mora no banco (DEC-021). "Sem sessão" só é re-tentado com a
    sessão de volta de verdade (hotfix R3).
  - **`SignOutOutboxGuard`**: o Sair espera num diálogo bloqueante (DEC-085). "Sincronizar agora" não
    sai se sobrar algo; "Sair e descartar" tem 2ª confirmação.
  - **`EntryActions`**: tentar de novo e descartar (sempre confirmado), com `stop()` em todo clique por
    morar dentro do card-link.
- **Registro** (`record-snapshot-sheet`):
  - `freeze()` uma vez, ao abrir;
  - id gerado ao registrar;
  - **barreira de tipo** contra `QUOTE` (`Exclude<…>`): excelente.
- **Exportar**: PDF/CSV do servidor, com ativo ou lapsed. **Gerenciar**: renomear e excluir, sincronizado
  e ativo.
- **Construtor de orçamento**: escolher (busca, quantidades, "parado" não entra) → revisar (desconto % ou
  R$, validade, enviar), com `computeQuote` do pricing-core e proteção contra clique duplo.

#### TF-25a — Desconto inválido é ignorado em silêncio, e o orçamento enviado afirma o desconto · OBRIGATÓRIA · PRIORIZADO

- O `computeQuote` **recusa** desconto > 100% e desconto em R$ maior que o total
  (`packages/pricing-core/src/quote.ts:68–85`).
- O construtor captura a recusa e **recalcula sem desconto** (`computeQuoteWithDiscountFallback`,
  `quote-builder.tsx:71–80`), pensado para "um dígito em trânsito".
- O mesmo atalho é usado **no envio** (`quote-builder.tsx:202`). Nada na revisão avisa ou bloqueia: ela
  mostra "Desconto (150%) −R$ 0,00" e o total cheio (`quote-review.tsx:136–145`).
- O payload grava `discount: { mode, value: "150.00", amount: "0.00" }`
  (`entities/history/frozen-payload.ts:390–397`). O documento enviado declara um desconto que vale zero.
- O próprio motor diz que "o documento congelado não pode carregar um número que não existe"
  (ADR-0034 §1.6).
- **Correção**: na revisão, mostrar a recusa no campo e desabilitar Enviar; no envio, nunca usar o atalho.
- **Refinamento pela leitura do backend (2026-11-30)**:
  - **% acima de 100**: o servidor **recusa** (`backend/app/api/history.py:165–166`). O orçamento vira `failed`
    na fila, com a mensagem genérica de falha, e o vendedor não sabe que foi o desconto.
  - **R$ acima do total**: o servidor **aceita**. Ele confere `amount ≤ grossTotal` e `gross − amount =
    líquido`, mas **só confere `amount` contra `value` no modo %** (`:180–187`). O documento "desconto R$ 500,
    abatido R$ 0" é gravado imutável.
  - `buildQuotePayload` (`entities/history/frozen-payload.ts`) recebe o desconto digitado separado do
    resultado do motor, e nada no frontend amarra os dois.
  - **Correção em 3 lugares**: a tela recusa; o construtor confere `meta.discount` contra o resultado; o
    backend verifica também o modo R$ (aba TB).

#### TF-25b — O guarda do Sair esvazia a fila por um caminho paralelo · OBRIGATÓRIA · PRIORIZADO · (ARQ-02)

- `sign-out-outbox-guard.tsx:110–130` (`syncNow`) chama `drainOutbox` direto e repete à mão as
  invalidações do `useSyncOutbox`. O comentário admite que isso já causou um defeito (M10).
- Não há `try/catch`: se `drainOutbox` lançar, `syncing` fica `true` para sempre e o botão morre.

#### TF-25c — Mais analisadores de número, cada um com uma regra (família do TF-23c) · OBRIGATÓRIA · PRIORIZADO · (ARQ-02)

- Quantidade no orçamento: `Math.floor(parseDecimal(qtyRaw) || 0)` (`quote-builder.tsx:165`). "1,5" vira 1
  em silêncio, e 0 é aceito.
- Validade no registro: `Number(validity)` (`record-snapshot-sheet.tsx`). "15,5" vira `NaN` e é enviado
  como `null` em silêncio. O construtor de orçamento usa `parseDecimal` (`quote-builder.tsx:193`).
- Somados à página de Kits (regex de inteiro) e ao aviso (`parseDecimal`): **quatro regras** para "um
  número inteiro digitado". Um analisador só.

#### TF-25d — Guarda de envio em dobro, criada pelo teste · ANALISAR · PRIORIZADO · → ARQUITETURA

- `sending` + `sendingRef` + `sent` + `sentRef` (`quote-builder.tsx:100–110`). Os refs existem porque "um
  mock que resolve no mesmo microtask" colapsava os estados: é complexidade criada pelo teste.
- `useMutation` já oferece `isPending`/`isSuccess`.

#### TF-25e — Os padrões de sempre · ANALISAR · PRIORIZADO (baixo)

- `payload as unknown as SnapshotIn["payload"]` (`quote-builder.tsx:215`), como no TF-20d.
- `headlineTotal: ... ?? "0.00"` (`:213`) fabrica um zero.
- Leituras cruas do plano: `snapshot-manage.tsx:32`, `export-sheet.tsx:33–37`,
  `record-snapshot-sheet.tsx:48` (TF-17a).
- `QuoteReview` recebe ~20 props (TF-16d).
- Reexport "para não quebrar quem importava daqui" (`quote-builder.tsx:40–44`); um comentário cita
  `historico-page.tsx`.
- `SheetContent` condicional em `record-snapshot-sheet` e `export-sheet` (TF-24c).

**Decisão do dono (2026-12-07)** — como sugerido:
- **25a · OBRIGATÓRIA · PRIORIZADO — corrigir nos 3 lugares**: (1) a revisão mostra a recusa do desconto no próprio
  campo e desabilita Enviar; (2) o construtor nunca usa o `computeQuoteWithDiscountFallback` no envio e confere o
  desconto digitado contra o resultado do motor; (3) o servidor confere também o modo R$ (TB-39a, decidido na aba
  Backend). O `?? "0.00"` do `headlineTotal` sai junto.
- **25b · OBRIGATÓRIA · PRIORIZADO · (ARQ-02)**: o "Sincronizar agora" do diálogo de Sair usa o mesmo caminho do
  `useSyncOutbox`, e o botão é liberado em qualquer desfecho (sem `syncing` preso).
- **25c · OBRIGATÓRIA · PRIORIZADO · (ARQ-02)**: um leitor de número inteiro só, no `shared`, que recusa com mensagem
  (quantidade do orçamento, validade do registro, quantidade do kit e o aviso do TF-23c).
- **25d · PRIORIZADO · → ARQUITETURA** ("o teste não molda o produto"): `isPending`/`isSuccess` do `useMutation` no
  lugar dos 4 controles.
- **25e · PRIORIZADO (baixo)**: tipos pelo ARQ-03, plano pelo ARQ-01, `Sheet` pela regra do TF-24c, reexport e
  comentários.


### TF-26 — `features/catalog/`: os painéis do Catálogo · PRIORIZADO · → ARQUITETURA

**Origem**: leitura linha a linha de `catalog-panel.tsx` (500), dos 4 painéis, de `catalog-form-shell`,
`filament-form`, `catalog-schema` e `catalog-panel-master-detail`. Os pedaços de layout e estado
(`dense-table`, `mobile-list`, `states`, `controls`, `styles`) foram lidos pela estrutura (2026-11-30).

**Como está** (para não redescobrir):
- **`CatalogPanel` genérico**:
  - ~25 props, 10 delas funções (`rowName`, `rowSummary`, `rowNote`, `rowPrice`, `rowWas`, `rowFlag`,
    `rowMeta`, `deleteWarning`, `toFormValues`, `renderForm`);
  - dois modos: gaveta (filamentos/impressoras) e navegar (produtos/kits);
  - toast só depois de um 2xx real, e sem mutator não há sucesso inventado (T106);
  - estados: carregando, vazio didático, erro, vazio curto;
  - **três layouts por largura**: lista (<1024), tabela densa (1024–1279), mestre-detalhe (≥1280).
- **Os 4 painéis** ligam as leituras e escritas ao genérico; fora do ativo, passam os mutators como
  `undefined` (a barreira é a ausência). Produtos acrescenta preço, "era", marca e data por linha, e
  "duplicar". Kits acrescenta contagem e duplicar no compositor.
- **`CatalogFormShell`**: a casca única (DEC-126). Fora do ativo, `<Frozen>`, botão `type="button"`
  desabilitado e o convite no rodapé.

#### TF-26a — O cabeçalho do painel de produtos (DEC-047) é falso duas vezes · ANALISAR · PRIORIZADO (baixo)

- `products-panel.tsx:35–36`:
  - "a LISTA nunca mostra preço numa linha": o painel calcula `priceOf` e passa `rowPrice` (o 019/PR-D
    trouxe preço por linha);
  - "Hooks só na PAGE; este painel é puro": o painel chama **8 hooks**.
- Revisar o próprio DEC-047.
- **Evidência de `entities/catalog/` (2026-11-30)**: `product-summary.ts:4–5` também diz que a linha mostra
  "os NOMES, nunca um preço (FR-310: um preço na linha implicaria um snapshot guardado)". Mesma contradição.

#### TF-26b — A linha do kit repete a contagem de peças · ANALISAR · PRIORIZADO (baixo)

- `kits-panel.tsx:46` põe "{n} peças" no resumo; `:50–54` põe "{n} peças · salvo em {data}" na legenda. A
  legenda "soma-se ao resumo, nunca o substitui", então a linha diz a contagem duas vezes.

#### TF-26c — A lixeira abre a edição · OBRIGATÓRIA · PRIORIZADO · (ARQ-01)

- Fora do ativo (sem `remove`), o botão de lixeira com o rótulo acessível **"Remover {nome}"** abre o
  formulário de edição inerte (`catalog-panel.tsx:252`, `:413`).
- A intenção é um "intercepto honesto", mas o leitor de tela anuncia uma ação e o app faz outra. Esconder
  a lixeira ou rotulá-la pelo que ela faz.

#### TF-26d — O `premiumGate` é calculado 5 vezes numa só tela · ANALISAR · PRIORIZADO · (ARQ-01)

- `catalog-page.tsx:91` já calcula o `gate`, e **cada um dos 4 painéis** recalcula
  (`filaments-panel.tsx:38`, `printers-panel.tsx`, `products-panel.tsx:64`, `kits-panel.tsx:28`).
- Cada painel ainda repete `gate === "active" ? … : undefined` em 2 ou 3 props.
- **4 camadas** checam a mesma barreira: painel, `renderForm`, `handleSubmit` e casca. A defesa em
  profundidade foi deliberada (T106), mas a repetição não precisa ser: o genérico poderia receber os
  mutators sempre e aplicar o gate uma vez. Família do TF-17a.

#### TF-26e — Os painéis de filamentos e impressoras são cópias · ANALISAR · PRIORIZADO (baixo) · (ARQ-02)

- O `diff` entre os dois, trocando o nome, dá **só comentários e o nome de uma variável**. São ~75 linhas
  de ligação repetida que poderiam ser uma configuração.

#### TF-26f — Resolvers de validação escritos à mão · ANALISAR · PRIORIZADO

- `filamentResolver` e `printerResolver` (`catalog-schema.ts:106–115`, `:171–180`) são idênticos, e o
  `calculatorResolver` (`calculator-schema.ts:188`) é a 3ª versão.
- A cola padrão Zod ↔ RHF é o `zodResolver` (`@hookform/resolvers`), que **não é dependência**, sendo que o
  stack declarado é "RHF+Zod". Adotá-lo tira ~30 linhas.

#### TF-26g — Três layouts escolhidos por dois hooks que se sobrepõem · ANALISAR · PRIORIZADO (baixo)

- `isDense = useIsListDense() && !isWide` (`catalog-panel.tsx:158`), e o comentário explica o remendo. Um
  único hook de "faixa de layout" (celular, denso, largo) seria mais claro.
- Trocar de faixa monta outro componente, e a seleção do mestre-detalhe se perde (família do TF-13a,
  menor).

#### TF-26h — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Excluir não mostra toast de sucesso; criar e editar mostram.
- `toFormValues!` (asserção não nula).
- `products-panel.tsx:99–101` cita a armadilha do `base:'./'`.
- A checagem de nome repetido (`nameNormKey`) é reescrita aqui e na ficha do produto.
- Mais um arquivo de estilo em objeto JS (`catalog-panel-styles.ts`, TF-17d) e um `<input
  className="tf-input">` cru na busca do mestre-detalhe (TF-19g).

**Decisão do dono (2026-12-07)** — como sugerido:
- **26a · PRIORIZADO (baixo)**: revisar o DEC-047 e os dois comentários falsos (`products-panel.tsx:35–36`,
  `product-summary.ts:4–5`).
- **26b · PRIORIZADO (baixo)**: a contagem de peças do kit uma vez só na linha (confirmado no navegador ao corrigir).
- **26c · OBRIGATÓRIA · PRIORIZADO · (ARQ-01)**: sem permissão de alterar, a lixeira não aparece (modo "ver").
- **26d · PRIORIZADO · (ARQ-01)**: a política central responde uma vez e o painel genérico aplica.
- **26e · PRIORIZADO (baixo) · (ARQ-02)**: os painéis de filamentos e impressoras viram uma configuração.
- **26f · PRIORIZADO**: `zodResolver` (`@hookform/resolvers`) no lugar dos três resolvers escritos à mão.
- **26g · PRIORIZADO (baixo)**: um detector só de faixa de layout; a seleção do mestre-detalhe sobrevive à troca de
  faixa (com o TF-13a / ARQ-03).
- **26h · PRIORIZADO (baixo)**: toast também no excluir; `nameNormKey` num lugar só (ARQ-02); estilo pelo ARQ-04.


### TF-27 — `features/calculator/` (parte 1): o motor do formulário e o esquema · PRIORIZADO · → ARQUITETURA

**Origem**: leitura linha a linha de `calculator-model.ts` (549), `calculator-schema.ts` (507),
`product-mapping.ts` (159), `form-signature.ts`, `use-unsaved-changes-warning.ts`, `marketplace-change.ts`,
`catalog-prefill.ts` e `catalog-prefill-apply.ts`, mais o esboço de `scenario-bridge.ts` (2026-11-30).

**Como está** (para não redescobrir):
- **`computeFromForm`**: Zod nos escalares → "outros custos" por linha → **cada canal isolado** (um
  inválido erra só ele, SC-107) → `computeCalculator` (pricing-core) → realinhamento por mapa explícito
  de índices.
- **`processSlot`/`resolveSlotFees`**:
  - canal em branco aceita o catálogo (selo "Referência");
  - taxa digitada = override, e **só uma comissão digitada derruba as faixas** (DEC-010);
  - taxas aplicadas só são mostradas quando o valor é único (DEC-060).
- **`pricedSlotOutcome`**: um nível recusado pelo motor derruba o selo para "sem referência" (SC-817).
- **É o código mais cuidadoso do frontend em honestidade de número.**

#### TF-27a — O produto (e o kit) perde a categoria, o perfil Shopee e as sobretaxas do canal · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (ARQ-03)

- O contrato do produto, `ChannelSlotInput` (`shared/api/generated.ts:92–99`), só tem `marketplace`,
  `modality` e as 4 taxas. **Não tem** `category`, `sellerType`, `highVolume` nem `surcharges`.
- `product-mapping.ts` (`productToForm` `:89–96`, `formToProductIn` `:126–133`) só leva e traz esses
  campos.
- A ficha do produto mostra o **mesmo** `MarketplaceSection` da Calculadora, com seletor de categoria,
  "Você vende como" e sobretaxas. O vendedor escolhe, salva, e **a escolha some em silêncio**.
- Ao reabrir, e em todo lugar que recalcula o produto (lista do Catálogo, construtor de orçamento,
  linhas de kit), o preço sai pela tabela **genérica** (catch-all), não pela categoria escolhida. Isso
  contraria o SC-305 (produto byte-idêntico à Calculadora).
- Os cenários guardam esses campos (014/US8); produtos e kits não. **Não achei decisão registrada** de
  que produto fica sem categoria.
- Como confirmar: salvar um produto com categoria e perfil Shopee, reabrir e comparar o preço com a
  Calculadora.
- **Evidência da parte 3 (2026-11-30)**: o `scenario-bridge.ts` (`channelIntentToForm`, `:57–83`) **já leva**
  `category`, `sellerType`, `highVolume` e `surcharges` nos dois sentidos. O domínio sabe; só o caminho do
  produto perde. Um módulo único de mapeamento resolveria o 27a e o TF-29a juntos.

#### TF-27b — Duas versões de `numField` com regras diferentes · OBRIGATÓRIA · PRIORIZADO · (ARQ-02)

- A do catálogo (`catalog/catalog-schema.ts:~30–70`) **exige** um teto (FB-05: "todo campo diz o domínio
  numérico em que escreve").
- A da calculadora (`calculator-schema.ts:113–150`) **não tem teto** e carrega uma opção morta,
  `ltExclusive`, que nenhum campo usa.
- A ficha do produto usa o esquema da calculadora, então um valor absurdo passa no formulário e o servidor
  recusa tarde, com erro genérico. Unificar num `numField` só.

#### TF-27c — Comentários contradizem o DEC-091, e a mesma falha segue no preenchimento pelo catálogo · OBRIGATÓRIA · PRIORIZADO

- `marketplace-change.ts` **sempre** revalida ("a revalidação é da FUNÇÃO"). Mesmo assim:
  - `pages/calculator/calculator-page.tsx:172–173`: "este é o ÚNICO sítio que passa
    `shouldValidate: true`";
  - `pages/catalog/product-page.tsx:150–151` e `widgets/bom-line-editor/bom-line-editor.tsx:89–90`: "este
    sítio NÃO passa (divergência registrada)".
- Os três estão velhos.
- A classe de defeito que o DEC-091 matou continua no catálogo: a Calculadora passa
  `shouldValidate: true` ao escolher filamento/impressora (FA-03, o erro antigo some), e a ficha do produto
  não passa (`product-page.tsx:113`, `:119`). Lá, **o erro antigo fica na tela** depois de escolher um
  filamento válido. Levar a revalidação para dentro de `applyFilamentFields`/`applyPrinterFields`, como o
  DEC-091 fez.

#### TF-27d — Três mecanismos de validação no mesmo formulário · OBRIGATÓRIA · PRIORIZADO

- Zod (escalares, via resolver à mão, TF-26f), `parseManualFees` (canais) e `parseOtherCosts` (outros
  custos), cada um com as próprias mensagens.
- O `ValidationError` do motor é mapeado por `err.field as CalcFieldName` (`calculator-model.ts:536–545`):
  se o motor recusar um campo que não existe no formulário, o preço some sem nenhum campo marcado.
- O isolamento por item era o objetivo, e o Zod também faz isso item a item.

#### TF-27e — Contagens erradas e um tipo que não distingue · ANALISAR · PRIORIZADO (baixo) · → ARQUITETURA

- `CALC_FIELD_NAMES` tem **16** campos. O comentário do esquema (`:19`) diz "20", e o `form-signature.ts:9`
  diz "17".
- `kind: "prefilled"` valida igual a `"required"`: na prática a regra é só "opcional ou não".
- `export { formatBRL }` em `calculator-model.ts:40–42` é reexport de compatibilidade (família do TF-25e).

**Decisão do dono (2026-12-07)** — como sugerido:
- **27a · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (ARQ-03)**: estender o contrato do canal do produto e do kit
  (`ChannelSlotInput`) para levar `category`, `sellerType`, `highVolume` e `surcharges` (backend + migração, com o
  TB-35a), e um módulo único de mapeamento — o mesmo que o `scenario-bridge` já usa —, que resolve também o TF-29a. É
  mudança de modelo no domínio de preço: ADR e escalada ao opus (regra do projeto). Antes, confirmar no navegador
  (salvar produto com categoria e perfil Shopee, reabrir, comparar com a Calculadora).
- **27b · OBRIGATÓRIA · PRIORIZADO · (ARQ-02)**: um `numField` só, com teto obrigatório; a opção morta `ltExclusive`
  sai.
- **27c · OBRIGATÓRIA · PRIORIZADO**: a revalidação vai para dentro de `applyFilamentFields`/`applyPrinterFields` (como
  o DEC-091 fez para o marketplace) — o erro antigo deixa de ficar na ficha do produto; os três comentários velhos são
  corrigidos.
- **27d · OBRIGATÓRIA · PRIORIZADO**: um mecanismo só de validação (Zod, com o `zodResolver` do TF-26f); um
  `ValidationError` do motor sem campo correspondente vira aviso geral do formulário, nunca silêncio.
- **27e · PRIORIZADO (baixo) · → ARQUITETURA** (família "afirmação que envelhece": sem contagem escrita à mão).


### TF-28 — `features/calculator/` (parte 2): as taxas · PRIORIZADO

**Origem**: leitura linha a linha de `fee-prefill.ts` (349), `channel-field-plan.ts` (170) e
`shopee-warnings.tsx` (46). `fee-seal.tsx` (269) e `category-picker.tsx` (351) foram lidos pela estrutura e
pelos trechos centrais (2026-11-30).

**Como está** (para não redescobrir):
- **`resolveSlot`**: ML = modalidade (+ categoria), Amazon = plano (+ categoria), Shopee = perfil do
  vendedor. A assimetria do catch-all **vem dos dados** (a Amazon publica "Outros", o ML não). O
  `viaCatchAll` pergunta se a entrada citada carrega categoria.
- **`entryToChannelFees`**: faixas intactas (`bandMode`, `fixedFeeRule`); faixa sem taxa fixa quebra alto.
- **`appliedBandFees`**: mostra a faixa que o motor escolheu, sem segundo preço.
- **`feeSealState`**: embutido + desatualizado compõem; catch-all ≠ categoria; a semente não tem "Ver fonte".
- **`channelFieldPlan`**: decide seletores, campos de taxa, perfil Shopee e sobretaxas a partir do
  catálogo. Trocar de marketplace apaga só o que sumiu (DEC-067).
- **Avisos Shopee**: informativos, e a fórmula linear é proibida (há teste guardando).
- **Módulo mais disciplinado do app**: "nunca inventar um número" por construção.

#### TF-28a — "Uma função decide o que aparece e o que é enviado" (RA5) é falso · OBRIGATÓRIA · PRIORIZADO · (ARQ-02)

- O comentário RA5 aparece em `channel-field-plan.ts:12–13`, `fee-prefill.ts:53` e
  `form-organisms/marketplace-section.tsx:61–62`.
- Mas o `slotDeterminants` (`fee-prefill.ts:60–77`) **não chama** o `channelFieldPlan`: ele fixa ML →
  `listingType`, Amazon → `plan`, Shopee → `sellerProfile`.
- A tela é genérica (toda chave não vazia do `determinantsSchema` vira um SELECT), mas o formulário só tem
  **um** campo (`modality`), e a busca só conhece 2 chaves. Um eixo novo no catálogo mostraria um seletor
  cujo valor **não é guardado nem enviado**, sob um selo "Referência".
- Há duas listas de marketplaces: `CATALOG_MARKETPLACES` (`channel-field-plan.ts:72`) e `MARKETPLACES`
  (`shared/fee-catalog`).
- Fazer a busca derivar do plano (ou o plano da busca), de verdade.
- **Evidência da parte 3 (2026-11-30)**: `form-organisms/channel-slot.tsx:46–47` repete a promessa RA5. Na
  linha ~67, a tela usa `plan.determinants.find((d) => d.kind === "SELECT")`, ou seja, **mostra só o
  primeiro** seletor. O plano "genérico" já não consegue desenhar dois.

#### TF-28b — Um tipo de domínio mora num arquivo de componente · ANALISAR · PRIORIZADO (baixo)

- `FeeSealState` está em `fee-seal.tsx` (componente React) e é importado pelos módulos puros
  `fee-prefill.ts` e `calculator-model.ts`. Isso atrapalha a descida para `entities/` (TF-18b). Mover o
  tipo para o lado puro.

#### TF-28c — A mesma garantia tratada de dois jeitos · ANALISAR · PRIORIZADO

- Em `entryToChannelFees`, a faixa com `fixedFee` nulo **quebra alto** (FR-928), e a faixa com
  `commissionPct` nulo vira **0 em silêncio** (`fee-prefill.ts:238`), assim como a comissão do topo.
- O esquema já recusa os dois (`shared/fee-catalog/fee-catalog.ts:153`, `:166`), então ambos são
  invariantes: um falha alto, o outro calado. Escolher um estilo.

#### TF-28d — Casts sobre campos já tipados · ANALISAR · PRIORIZADO (baixo)

- `mk as { feeAxes?: … }` e `mk as { optionalSurcharges?: … }` (`channel-field-plan.ts:144`, `:149`) sobre
  campos que o Zod já tipa (`fee-catalog.ts:264`, `:267`). Sugerem um tipo que ficou para trás.

#### TF-28e — Pequenos · ANALISAR · PRIORIZADO

- `resolveSlotEntry` (`fee-prefill.ts:144–153`) só é usado por testes.
- DEC-039 mantém o ramo `BAND_VOUCHER` para catálogos gravados antes do hotfix A2. É deliberado, mas um
  aparelho sem atualizar o catálogo por muito tempo segue com a regra que o A2 provou errada. Avaliar um
  prazo de validade para esse caminho.

**Decisão do dono (2026-12-07)** — como sugerido:
- **28a · OBRIGATÓRIA · PRIORIZADO · (ARQ-02)**: a busca da tarifa deriva do mesmo plano que a tela desenha (fim do
  `slotDeterminants` fixo); a tela desenha todos os seletores do plano, não só o primeiro; uma lista só de
  marketplaces (`CATALOG_MARKETPLACES` × `MARKETPLACES`). O comentário RA5 passa a ser verdade, ou sai.
- **28b · PRIORIZADO (baixo)**: `FeeSealState` vai para o lado puro, junto com a C1 (descida para `entities/pricing`,
  TF-18b).
- **28c · PRIORIZADO**: os dois invariantes falham alto (taxa fixa nula e comissão nula), coerente com "nunca inventar
  um número" e com o TP-10a (o motor recusa valores de faixa inválidos).
- **28d · PRIORIZADO (baixo)**: os dois `as {…}` saem; o tipo vem do Zod.
- **28e · PRIORIZADO**: `resolveSlotEntry` (só de teste) sai. Catálogo guardado com `catalogVersion` anterior ao
  hotfix A2 (`2026-08-07.0`) é descartado na abertura e o app usa a semente embutida; o ramo `BAND_VOUCHER` do
  DEC-039 deixa o cálculo do dia e fica só para ler documentos antigos (imutáveis). O DEC-039 é revisado junto.


### TF-29 — `features/calculator/` (parte 3): o formulário · PRIORIZADO · → ARQUITETURA (ARQ-04)

**Origem**: leitura de `calculator-form.tsx`, `form-atoms/form-styles.ts`, `machine-cost.ts`,
`time-input.ts`, `scenario-bridge.ts` (trechos centrais), `form-organisms/channel-slot.tsx` e
`form-organisms/machine-cost-fields.tsx`. Os demais átomos, moléculas e organismos e o
`kit-basis-summary` foram lidos pela estrutura (2026-11-30).

**Como está** (para não redescobrir):
- **`calculator-form.tsx`**: barrel (DEC-080) sobre `form-atoms/`, `form-molecules/` e `form-organisms/`.
- **`channel-slot`**: marketplace, seletores do plano, categoria, perfil Shopee, campos de taxa (os do
  plano **ou** os que já têm valor, para um número salvo nunca ficar escondido cobrando), selo e subsídio
  de frete Shopee.
- **`machine-cost-fields`**: "Estimar" (ritmo × anos) ou "Ajustar" (horas). O modo é derivado do valor
  (DEC-094), e voltar a "Estimar" com horas fora de toda combinação pede confirmação.
- **`machine-cost.ts`/`time-input.ts`**: conversões puras de borda (bijetivas em minutos inteiros, "2:30 /
  2h30" dos fatiadores). Nada disso entra no motor. **São exemplares.**
- **`scenario-bridge`**: taxa não sobrescrita volta em branco (nunca zero); moeda com máscara e precisão
  por campo (DEC-074); campo aposentado é declarado ao reabrir.

#### TF-29a — Três conversões fio→formulário com regras diferentes · OBRIGATÓRIA · PRIORIZADO (com o TF-27a)

- `scenario-bridge.ts` usa `moneyLeafToPtBr` (máscara de milhar + precisão por campo, DEC-074/R5).
- `product-mapping.ts` e `catalog-prefill.ts` usam `wireToPtBr` puro, sem máscara.
- O mesmo valor reaberto aparece como "2.500,00" num cenário e "2500,00" na ficha do produto.
- Junto com o TF-27a: um módulo único de mapeamento (produto, linha de kit, cenário).

#### TF-29b — A causa do TF-17d é uma lacuna no design system · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (ARQ-04)

- `form-atoms/form-styles.ts` tem **8 objetos de estilo** (rótulo de seção, legenda, kicker, título de
  cartão, legenda de aviso, grade, trilha...): é a tipografia que o DS não oferece.
- O próprio arquivo admite que o `kickerLabel` é **cópia** proposital de `.tf-catalog-md__kicker`, para
  não acoplar features.
- Sem um primitivo de texto no DS (Legenda, Rótulo, Kicker), cada feature inventa o seu: são os 5 jeitos
  de estilizar do TF-23d. **A correção é no DS**, não nas telas.

#### TF-29c — Três reexports de compatibilidade · ANALISAR · PRIORIZADO (baixo)

- O barrel `calculator-form.tsx` (DEC-080: "consumidor nenhum mudou de import"), o `export { formatBRL }`
  (TF-27e) e o reexport do `quote-builder` (TF-25e).
- O barrel importa `calculator-form.css` como efeito colateral, então importar um objeto de estilo
  carrega o CSS.
- Boilerplate que só existe para não atualizar imports.

#### TF-29d — Mais um corte de tela, e um componente escrito duas vezes · ANALISAR · PRIORIZADO (baixo) · (ARQ-02)

- `machine-cost-fields.tsx` usa `useIsCalcWide` (1024px) e escreve o mesmo `Segmented` **duas vezes**
  (opções literais repetidas), uma por layout.
- O app tem cortes em 425, 600, 1024 (com dois nomes) e 1280, em dois arquivos (`app/app-shell.tsx` e
  `shared/lib/use-is-wide.ts`). Liga-se ao TF-13b e ao TF-26g.

#### TF-29e — Comentários narrativos e velhos · ANALISAR · PRIORIZADO (baixo)

- Quase todo organismo abre com "extracted verbatim from calculator-form.tsx (019-polish …)" (~15 arquivos).
- `applyScenarioConfig` carrega uma "PR-A scope note … PR-B/T024" de julho.

**Decisão do dono (2026-12-07)** — como sugerido:
- **29a · OBRIGATÓRIA · PRIORIZADO**: resolvido pelo módulo único de mapeamento decidido no TF-27a (produto, linha de
  kit, cenário): uma conversão fio→formulário só, com a máscara de milhar e a precisão por campo do DEC-074.
- **29b · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (ARQ-04)**: o design system ganha os primitivos de texto que faltam
  (Legenda, Rótulo, Kicker, Título de cartão); os 8 objetos de `form-styles.ts` e a cópia do kicker do Catálogo saem.
  É pré-requisito do lint do ARQ-04 (sem o primitivo, a regra não teria alternativa).
- **29c · PRIORIZADO (baixo)**: os imports são atualizados e os três reexports de compatibilidade saem (barrel do
  DEC-080, `formatBRL`, `quote-builder`); o CSS deixa de vir por efeito colateral; regra de lint contra reexport
  de compatibilidade (→ ARQUITETURA).
- **29d · PRIORIZADO (baixo) · (ARQ-02)**: uma lista única de cortes de tela no `shared` (com o TF-13b e o TF-26g); o
  `Segmented` do custo da máquina escrito uma vez, com o layout variando por fora.
- **29e · PRIORIZADO (baixo)**: os comentários narrativos ("extracted verbatim…", a nota de escopo PR-A/PR-B) saem
  (família "afirmação que envelhece").


### TF-30 — `entities/`: os 5 caches de aparelho são o mesmo molde, copiado (ponto estrutural) · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (ARQ-03)

**Origem**: visão geral de `entities/` (2026-11-30).

**Como está** (para não redescobrir):
- 5 entidades: `user` (identidade + plano), `bom` (kits), `scenario` (cenários + documento JSONB),
  `catalog` (filamentos/impressoras/produtos + observações de preço) e `history` (documento congelado,
  **fila de saída offline**, formatação, exportação). São 22 arquivos de código (~2,8 mil linhas) e 18
  testes.
- **Medido**: `bom-cache.ts` × `scenario-cache.ts`, trocando o nome, diferem **só nos comentários**. O
  mesmo molde se repete em `catalog-cache`, `history-cache` e `entitlement-cache`.

**O ponto**:
- Cada `*-cache.ts` tem ~45 linhas, e a lógica é **uma** chamada a `createUidCache`
  (`shared/lib/uid-cache`). O resto:
  - 3 funções que só repassam (`load`/`persist`/`purge`);
  - as funções de chave do IndexedDB e da query, e a constante da raiz;
  - um comentário longo explicando por que é cópia ("uma entity não pode importar outra").
- **Proposta**: `createUidCache` devolver tudo pronto (chaves, raiz, load/persist/purge) e cada entidade
  declarar o seu em ~3 linhas.
- **De quebra resolve o TF-13h**: o `app/providers.tsx` percorreria um registro desses caches em vez da
  lista manual, que já esqueceu a assinatura (TF-22c).
- **Evidência de `entities/bom/` (2026-11-30)**: as **chaves de query** também são copiadas entre entidades.
  `use-bom.ts:23–29` reescreve `["catalog", "products", uid]` porque uma entity não pode importar outra
  ("mantenha em sincronia com `entities/catalog/catalog-cache`"). O registro deveria incluir as chaves.
  Ele serviria às invalidações cruzadas, à limpeza do `providers` (TF-13h) e ao caso da chave sem uid
  (TF-22c).

**Decisão do dono (2026-12-07)** — como sugerido:
- **OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (ARQ-03)**. Conferido na fase de decisão: os 5 usuários do
  `createUidCache` (`bom`, `catalog`, `history`, `scenario`, `entitlement`) são todos **cache de leitura de dado do
  servidor**, exatamente o que o persistidor do TanStack (opção 1b do TF-02) faz. Por isso os 5 `*-cache.ts`
  **deixam de existir**: não se enxuga o molde, ele sai.
- O que não some e tem de ir junto, no **mesmo ADR do TF-02f/1b**:
  1. a chave por uid (FR-309: conta B nunca vê dado da conta A) passa para a chave do persistidor;
  2. a conferência de formato (dado corrompido no aparelho = "sem cópia", nunca dado inventado) passa para a
     restauração do persistidor;
  3. um **registro de chaves por domínio** em `entities/<domínio>`: o kit usa a chave de produtos em vez de copiá-la
     (fim do "mantenha em sincronia" de `use-bom.ts`), e a limpeza na troca de conta e as invalidações cruzadas
     percorrem o registro (fecha o TF-13h e o TF-22c);
  4. a **fila de envio offline não é cache** (é dado que ainda não chegou ao servidor): fica fora do persistidor, com
     o mecanismo próprio do ADR-0018, e o ADR diz isso explicitamente.
- A troca é feita domínio a domínio, começando pelo piloto nos kits já decidido no TF-02f.


> **Ajuste (2026-12-08, ADR-0036)**: o registro de chaves/limpeza por domínio não pode morar DENTRO de `entities`
> (uma entidade não importa outra): o MECANISMO mora em `shared/api`, e cada domínio declara a sua parte; o app os
> reúne sem lista à mão. O espírito da decisão fica igual.

### TF-31 — `entities/user/` e `entities/bom/` · PRIORIZADO · → ARQUITETURA (ARQ-03)

**Origem**: leitura linha a linha de `user.ts`, `use-identity.ts`, `use-entitlement.ts`,
`entitlement-cache.ts`, `use-bom.ts` e `bom-cache.ts`, mais o `shared/lib/use-cached-preload.ts` que eles
usam (2026-11-30).

**Como está** (para não redescobrir):
- **`useIdentity`**: `GET /me` com chave por uid (D1), só autenticado, sem retry.
- **`useEntitlement`**:
  - pré-carrega o último plano do aparelho;
  - busca com `networkMode: "always"` (falha offline em vez de pausar);
  - grava cada resposta;
  - a resposta nova vence, e `stale` diz que é o plano da última vez (DEC-045).
- **`entitlement-cache`**: só confia em status que o servidor responde. Corrompido ou forjado vira "sem
  resposta", nunca premium (DEC-029). **O aparelho só ecoa o servidor.**
- **`useBoms`**: o mesmo padrão de leitura. As escritas são online e invalidam também os produtos
  (ADR-0017).

#### TF-31a — "Desatualizado" tem duas fórmulas, e duas telas escondem uma falha · OBRIGATÓRIA · PRIORIZADO · (ARQ-03)

- Kits (`entities/bom/use-bom.ts:95`) e Catálogo (`entities/catalog/use-catalog.ts:118`):
  `stale = isError && data === undefined && items > 0`. Avisa **só** quando serve o cache do aparelho.
- Plano (`entities/user/use-entitlement.ts:83`), Histórico (`entities/history/use-history.ts:256`, `:326`) e
  Cenários (`entities/scenario/use-scenarios.ts:119`): `stale = isError && temDado`. Avisa também quando
  uma nova leitura falhou com o dado antigo em memória.
- Com o app aberto, se a rede cair e a nova leitura falhar, **Kits e Catálogo não dizem "pode estar
  desatualizado"**, e as outras três telas dizem. Uma regra só, num lugar só.

#### TF-31b — O padrão de leitura offline escrito à mão em 6 lugares · PRIORIZADO (coberto pelo TF-02/1b e TF-30)

- Cada entidade repete: `useCachedPreload` + `useQuery` + efeito de gravar + `data ?? cached` + 3 ou 4 flags
  derivadas. O `useCachedPreload` já saiu de 6 cópias; o resto segue copiado.
- O TanStack Query tem persistência própria (`persistQueryClient` com armazenamento IndexedDB), que faz o
  pré-carregar e o gravar. Restariam a chave por uid, a limpeza na troca de conta e a regra única de
  `stale` (31a), num lugar só.
- Tira de uma vez os caches do TF-30, os efeitos e boa parte das flags.

#### TF-31c — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `user.ts:3–12` diz que a identidade "não carrega plano (o indicador da Conta é um 'Gratuito' estático)" e
  que a busca "será ligada no T068". As duas estão velhas (classe do TF-15d).
- `toUserIdentity` só copia `uid`/`email` do tipo gerado para um tipo igual.
- `useDeleteBom` não checa o status como as outras mutações.
- `[uid!] as const` (asserção não nula com o mesmo comentário) aparece em 6 lugares.

**Decisão do dono (2026-12-07)** — como sugerido:
- **31a · OBRIGATÓRIA · PRIORIZADO · (ARQ-03)**: uma regra só de "pode estar desatualizado" para as cinco telas — a
  mais honesta: *a última leitura falhou e a tela mostra dado antigo* (hoje Kits e Catálogo calam quando a rede cai
  com o app aberto). Com o persistidor 1b, vira um ajudante único em `entities` usado por todos os domínios.
- **31b · coberto** pela opção 1b (TF-02) e pelo TF-30. Cuidado registrado para o ADR do TF-02f: a garantia do
  DEC-029 (plano corrompido ou forjado no aparelho vira "sem resposta", **nunca** Premium) é a conferência de formato
  mais importante do app e tem de sobreviver à troca para o persistidor, com teste próprio.
- **31c · PRIORIZADO (baixo)**: comentário velho de `user.ts` corrigido; `toUserIdentity` sai; `[uid!] as const` some
  com o registro de chaves do TF-30. O `useDeleteBom` sem conferência de status foi **conferido e não é defeito** (o
  transporte já transforma não-2xx em `ApiError`; `unreachableStatus` só estreita o tipo) — é inconsistência que some
  com os hooks gerados (TF-02f).


> **Ajuste (2026-12-08, ADR-0036)**: o registro de chaves/limpeza por domínio não pode morar DENTRO de `entities`
> (uma entidade não importa outra): o MECANISMO mora em `shared/api`, e cada domínio declara a sua parte; o app os
> reúne sem lista à mão. O espírito da decisão fica igual.

### TF-32 — `entities/scenario/`: o documento do cenário · PRIORIZADO · (ARQ-03)

**Origem**: leitura linha a linha de `config-document.ts` (213), `use-scenarios.ts` (235),
`resolved-basis.ts` (41) e `scenario-cache.ts` (49) (2026-11-30).

**Como está** (para não redescobrir):
- **Documento (JSONB)**:
  - folhas numéricas como string (DEC-005); guarda intenção (ADR-0021);
  - `feeOverrides` só com o que foi digitado; chave ausente = resolver ao vivo;
  - categoria, perfil e sobretaxas aditivos (cenário antigo reabre idêntico);
  - base avulsa/produto/kit com `lastKnown`;
  - vazio omite a chave, nunca grava `""`.
- **`useScenarios`**: paginação por cursor + cache só da lista sem filtro. Cinco escritas só online, com
  `networkMode: "always"` (DEC-076).
- **`resolved-basis`**: lê o `degraded` do servidor; "Abrir origem" só quando resolve.

#### TF-32a — O documento do cenário não tem uma fonte única de tipo · ANALISAR · PRIORIZADO · (ARQ-03)

- O contrato tipa `config` como `{ [key: string]: unknown }` (`shared/api/generated.ts:717`), porque no
  backend o JSONB é um dicionário livre.
- O formato só existe à mão em `config-document.ts`, e cada uso precisa de cast duplo (TF-24e, 3 lugares).
- Um modelo tipado no backend (Pydantic) faz o Orval gerar o tipo, e os casts somem.

#### TF-32b — `serializeKitBasis` não é usado no produto · ANALISAR · PRIORIZADO (remover)

- Só os testes chamam (`config-document.ts:130–145`). A criação de cenário com base KIT foi **adiada** pelo
  dono em 2026-07-20. Manter (o adiamento segue) ou tirar.

#### TF-32c — `schemaVersion` é gravado e nunca lido · ANALISAR · PRIORIZADO (baixo)

- O documento grava a versão 1, mas `applyScenarioConfig` não confere a versão ao reabrir. Uma versão 2 não
  teria como ser distinguida.

#### TF-32d — Comentário velho · ANALISAR · PRIORIZADO (baixo)

- `use-scenarios.ts:62–63` diz que a busca `q` "é da PR-B; a PR-A nunca a liga", mas ela está ligada.

**Decisão do dono (2026-12-07)** — como sugerido:
- **32a · PRIORIZADO · (ARQ-03)**: o servidor segue com o `config` livre (razão aceita no TB-38: um bump do
  pricing-core nunca pode fazer o backend recusar as próprias configs). O front ganha **um esquema Zod único** do
  documento em `entities/scenario` e lê o documento passando por ele; documento que não bate vira mensagem honesta
  ("esta simulação não pôde ser aberta"), nunca formulário meio preenchido. Os `as unknown as` somem (é a fonte única
  decidida no TF-24e).
- **32b · PRIORIZADO — remover** a escrita `serializeKitBasis` (só testes a chamam; família "o teste não molda o
  produto"). O git guarda o código; volta quando a criação de simulação com base KIT for desenhada (adiada pelo dono em
  2026-07-20, → designer-ux). A **leitura** de base KIT (reabrir, `kit-basis-summary`, barra de contexto) fica.
- **32c · PRIORIZADO (baixo)**: o esquema do 32a confere o `schemaVersion`; versão desconhecida → a mesma mensagem
  honesta, sem chute.
- **32d · PRIORIZADO (baixo)**: o comentário de `use-scenarios.ts:62–63` é corrigido.


### TF-33 — `entities/catalog/` · PRIORIZADO · → ARQUITETURA

**Origem**: leitura linha a linha de `use-catalog.ts` (326), `catalog-cache.ts` (76) e `product-summary.ts`
(38). O `price-observations.ts` foi lido no TF-16 (2026-11-30).

**Como está** (para não redescobrir):
- **`useCatalogList`**: um hook de leitura para filamentos, impressoras e produtos (pré-carrega, busca,
  grava, flags). Já corrigiu o furo do catálogo vazio salvo (`[]`) que silenciava o erro.
- **Escritas** só online, invalidando depois de 2xx. Invalidações cruzadas:
  - excluir filamento/impressora → produtos (degradam, D6);
  - editar/excluir produto → kits (leem o produto vivo, D3).
- **`productSummary`**: "filamento · impressora", com "carregando…" (nunca "manual" por engano).
  **`productNeedsAttention`**: derivado, nunca guardado.

#### TF-33a — Editar o custo de filamento/impressora não atualiza produtos nem kits · OBRIGATÓRIA · PRIORIZADO · (ARQ-03)

- Os produtos usam filamento e impressora **ao vivo** (o servidor resolve na leitura). O e2e
  `catalog-recalculo.spec.ts` muda o filamento de 100 para 120 e espera o produto mudar.
- `useUpdateFilament` (`use-catalog.ts:179–194`) e `useUpdatePrinter` (`:225–240`) **só invalidam a própria
  lista**. Só o *excluir* invalida produtos, e nenhum dos dois invalida kits.
- A lista de produtos fica 5 min sem nova leitura (`staleTime`). Editar o filamento e ir à aba Produtos
  **sem recarregar** mostra **o preço antigo** por até 5 minutos. Somado ao TF-16a, a visita **grava** esse
  preço antigo como observação.
- O e2e não pega o caso, porque faz `page.goto` (recarregamento completo) entre editar e conferir.
- Como confirmar: editar o custo do filamento e ir a Produtos pela navegação do app.
- Correção: editar filamento/impressora invalida também produtos e kits (a mesma matriz do excluir).

#### TF-33b — Comentário que aponta para um número de linha que não existe mais · ANALISAR · PRIORIZADO (baixo) · → ARQUITETURA

- `use-catalog.ts:292` remete a "`persistCachedCatalog`, linha 111–113 acima"; a gravação está em `:99–102`.
- `docs/PADRAO_DE_COMENTARIOS.md` manda referenciar "por símbolo, **nunca por linha**", e o `repo-audit` não
  pegou. Liga-se ao TF-03c.

**Decisão do dono (2026-12-07)** — como sugerido:
- **33a · OBRIGATÓRIA · PRIORIZADO · (ARQ-03)**: antes, confirmar no navegador (editar o custo do filamento e ir a
  Produtos e a Kits pela navegação do app, sem recarregar). Correção: editar filamento/impressora invalida produtos
  **e** kits, e excluir filamento/impressora também alcança os kits. Antirrecorrência: o mapa "quem depende de quem"
  (filamento/impressora → produto → kit) é escrito **uma vez**, no registro de chaves do TF-30; cada escrita só
  declara o que mudou. O e2e `catalog-recalculo.spec.ts` passa a navegar pelo app entre editar e conferir (sem
  `page.goto`; família "o teste não molda o produto"). Com o TF-16a decidido, a visita já não grava o preço velho
  como observação; o que sobra é o preço errado na tela, que esta correção mata.
- **33b · PRIORIZADO (baixo) · → ARQUITETURA**: a referência vira o nome da função (`persistCachedCatalog`); o
  `repo-audit` passa a recusar comentário que aponta "linha N" (família "afirmação que envelhece", junto com o
  TF-03c).


### TF-34 — `entities/history/` (parte 1): formato, origem, cache e exportação · PRIORIZADO · → ARQUITETURA

**Origem**: leitura linha a linha de `history-format.ts` (125), `origin.ts` (35), `sync-toast.ts` (30),
`history-cache.ts` (38) e `use-export.ts` (47) (2026-11-30).

**Como está** (para não redescobrir):
- **`frozenPayloadOf`**: o documento onde ele estiver (servidor ou fila); pendente aparece igual a
  sincronizado.
- **`quotedDate`/`quotedTime`**: a data no fuso gravado na cotação.
- **`BASIS_CAPTION`**: `Record` sobre a união do contrato (base nova não compila sem rótulo), com teste
  contra o `openapi.json`; desconhecida vira "—".
- **`origin`**: link só se a origem existir; produto e kit não se cruzam; cenário nunca gera link.
- **`sync-toast`**: `switch` exaustivo (DEC-014). **`use-export`**: `useMutation`, não `useQuery` (DEC-054).
- **É o código de formatação mais seguro do app.**

#### TF-34a — O documento congelado nunca é validado na leitura · OBRIGATÓRIA · PRIORIZADO · (ARQ-03)

- `frozenPayloadOf` faz só um cast (`raw as FrozenSnapshotPayload`, `history-format.ts:22`). O
  `schemaVersion` é gravado pelos 3 construtores (`frozen-payload.ts:311`, `:334`, `:383`) e **não é lido em
  lugar nenhum**.
- `pages/history/snapshot-detail-page.tsx:189–192` se apoia em "um documento que este cliente não consegue ler
  (versão futura) não pode levar a exportação junto". **O cliente nunca tenta ler**: tudo passa como versão 1.
  Um campo faltando quebra a tela, e pelo TF-14a o erro derruba a moldura inteira.
- Pesa mais que o TF-32c: os documentos são imutáveis e a fila pode guardar documentos de uma versão anterior
  do app.
- Proposta: checar a versão e a forma antes de ler, com um estado honesto de "registro de uma versão mais nova".

#### TF-34b — `toLocaleDateString` direto sem regra que o impeça · ANALISAR · PRIORIZADO (baixo) · → ARQUITETURA

- Os dois helpers (`shared/lib/format-date`: fuso do aparelho; `quotedDate`: fuso gravado) existem por bons
  motivos. O que falta é que nenhum caminho de tela use `toLocaleDateString` direto (TF-20c, TF-22f).
- Uma regra de lint (`no-restricted-syntax`) cobraria isso.

**Decisão do dono (2026-12-07)** — como sugerido:
- **34a · OBRIGATÓRIA · PRIORIZADO · (ARQ-03)**: um esquema Zod único do documento congelado em `entities/history`,
  que confere **versão e forma** antes de mostrar (o mesmo remédio do TF-32a/32c). Versão mais nova que a conhecida →
  estado honesto "registro feito por uma versão mais nova do app; atualize para vê-lo", sem exportação (o que
  `snapshot-detail-page.tsx` já promete); forma inválida → "não foi possível abrir este registro", nunca tela meio
  montada (e nunca a moldura inteira derrubada, TF-14a). Os 3 construtores de `frozen-payload.ts` usam a mesma
  constante de versão.
- **34b · PRIORIZADO (baixo) · → ARQUITETURA**: regra de lint proíbe `toLocaleDateString`/`toLocaleString` fora de
  `shared/lib/format-date` e `quotedDate` — quem formata data escolhe o fuso (aparelho × gravado na cotação), nunca
  herda o do aparelho sem perceber (fecha a classe do TF-20c e do TF-22f).


### TF-35 — `entities/history/` (parte 2): a fila, a leitura e o documento congelado · PRIORIZADO · → ARQUITETURA

**Origem**: leitura linha a linha de `outbox.ts` (348), `use-history.ts` (456) e `frozen-payload.ts` (452),
mais as validações de `backend/app/api/history.py` que eles alimentam (2026-11-30).

**Como está** (para não redescobrir):
- **`outbox.ts`**:
  - 5 estados (`unauthenticated` existe para não culpar a conexão);
  - leitura dupla: `listOutbox` engole erro (para mostrar), `readOutboxStrict` propaga (para escrever,
    DEC-083 Safari);
  - Web Locks + corrente na mesma aba (DEC-114);
  - `synced` só com POST resolvido; 404 só com duas provas (DEC-031); 401/403/422 mapeados, o resto
    `pending`;
  - `drainOutbox` resolve cada entrada sozinha, sob a trava;
  - `mergeHistory`: servidor ∪ fila, cronológico pela data do aparelho (DEC-111).
- **`useRecordSnapshot`**: grava no aparelho **antes** de enviar (DEC-075); se não grava, lança.
- **`frozen-payload`**: dinheiro em string, 2 casas, `ROUND_HALF_UP` explícito (B8); linhas lidas só via
  `frozenKitLines`/`frozenQuoteLines`.
- **`outbox.ts` é o melhor código do frontend.**

#### TF-35a — "Pendente" sem limite nem espaçamento · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA

- Status 0 e todo 5xx viram `pending` ("pode ter chegado"), o que está certo. Mas **não há backoff**: a fila
  é re-enviada a cada `focus`, `visibilitychange`, `online` e novo registro.
- `attempts` cresce e nada o usa. `outbox.ts:189–190` promete "a política de backoff/limite que virá", e ela
  nunca veio.
- Numa queda do servidor, cada foco de cada aba bate de novo, e a tela promete "sincroniza sozinho" sem fim.

#### TF-35b — A lista ordena por texto, não por instante · ANALISAR · PRIORIZADO (baixo)

- `mergeHistory` usa `localeCompare` sobre `deviceQuotedAt` (`outbox.ts:345–347`). O cliente grava
  `…T10:00:00.000Z`, e o servidor devolve no formato do Pydantic (`+00:00`, sem milissegundos...). Só
  funciona enquanto os formatos coincidirem. Ordenar por `Date.parse`.

#### TF-35c — As mesmas 3 invalidações em 4 lugares · ANALISAR · PRIORIZADO (baixo) · (ARQ-02/ARQ-03)

- `historyQueryPrefix` + `historyDetailPrefix` + `outboxQueryKey` em `useRecordSnapshot`, `useSyncOutbox`,
  `useEntryActions` e no guarda do Sair (TF-25b). Um `invalidateHistory(uid)`.

#### TF-35d — Fallback que fabrica dado num documento imutável · ANALISAR · PRIORIZADO

- `freezeBomResult`: `lines[index]?.input ?? ({} as PriceInput)` congela uma entrada **vazia** se o
  alinhamento quebrar. A filosofia do FR-928 (quebrar alto) caberia aqui.

**Decisão do dono (2026-12-07)** — como sugerido:
- **35a · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA** (família "retry visível"): espera crescente entre tentativas
  usando o `attempts` (ex.: 30 s → 1 min → 5 min, com teto); depois de N falhas seguidas a mensagem deixa de prometer
  "sincroniza sozinho" e diz a verdade ("Não conseguimos enviar há X · Tentar agora", com botão). O registro nunca é
  apagado por isso; o comentário de `outbox.ts` que promete a política sai quando ela existir.
- **35b · PRIORIZADO (baixo)**: `mergeHistory` ordena por instante (`Date.parse`), não por texto.
- **35c · PRIORIZADO (baixo) · (ARQ-02/ARQ-03)**: as 3 invalidações viram uma entrada só ("o histórico mudou") no
  registro de chaves do TF-30, usada pelos 4 lugares (inclui o guarda do Sair, TF-25b).
- **35d · PRIORIZADO**: `freezeBomResult` falha alto quando peças e resultados desalinham (o registro é recusado com
  erro), nunca congela uma entrada vazia — mesma regra do TF-28c.


### TF-36 — `shared/`: dois pontos estruturais da visão geral · PRIORIZADO · → ARQUITETURA

**Origem**: visão geral de `shared/` e `styles/` (2026-11-30).

**Como está** (para não redescobrir):
- `api/` (generated 6.135 + `transport` 240 + `error-messages`), `session/`, `observability/`, `billing/`
  (`premium-gate` e os teasers), `fee-catalog/` (esquema 459 + hook com semente + árvore de categorias),
  `lib/` (18 utilitários), `i18n/` (textos por domínio), `ui/` (27 componentes do DS `tf-*`).
- `styles/`: tokens (579 linhas de CSS) + `base`/`global`, com testes de paridade e unicidade.

#### TF-36a — O domínio de taxas mora em `shared/`, e o de preço em `features/` · ANALISAR · PRIORIZADO · → ARQUITETURA (ARQ-03)

- `shared/fee-catalog/` (esquema, resolução, árvore de categorias) é **domínio**, na camada mais baixa.
- O motor do formulário que o usa está preso em `features/calculator` (TF-18b).
- A pergunta de para onde descer o domínio de preço (`entities/` ou junto do catálogo de taxas) é uma decisão
  só, e tem de considerar os dois.
- **Evidência (leitura de `shared/lib/`, 2026-11-30)**: `shared/lib/plausibility.ts` (+ o store de dispensa
  e o `useFieldWarning`) é domínio da Calculadora — nomes dos campos do formulário, textos de
  `messages.calculator`, teto `int4` do backend — e mora em `shared` pela mesma razão (o
  `bom-line-editor` não pode importar `features/calculator`). Entra na mesma decisão.

#### TF-36b — Auxiliar de teste no meio do código de produção · ANALISAR · PRIORIZADO (baixo)

- `shared/lib/match-media.test-helper.ts` (123 linhas) não termina em `.test.ts`. É infraestrutura de teste
  entre os utilitários do app, e o `vitest`/`coverage` podem contá-la como código. Mover para uma pasta de
  apoio de teste (ou dar o sufixo que o glob exclui).

**Decisão do dono (2026-12-07)** — como sugerido:
- **36a · PRIORIZADO · → ARQUITETURA (ARQ-03)**, no **mesmo ADR do TF-18b** (com o `arquiteto`): `shared/fee-catalog/`
  sobe para `entities` (`entities/fee-catalog` ou dentro de `entities/pricing` — o ADR escolhe), e `plausibility` +
  o store de dispensa + `useFieldWarning` sobem para `entities/pricing`. Conferido na fase de decisão: nada dentro de
  `shared` importa essas peças (os usuários são `features`, `pages` e `widgets/bom-line-editor`), então a subida não
  quebra regra de camada. Antirrecorrência: regra de lint/depcruise impede `shared` de conhecer domínio (ex.: importar
  `messages.calculator` ou nomes de campo do formulário).
- **36b · PRIORIZADO (baixo)**: `match-media.test-helper.ts` vai para uma pasta de apoio de teste (ex.:
  `src/test-support/`), fora do build e da cobertura; a mesma regra vale para os próximos auxiliares.


> **Ajuste (2026-12-08, ADR-0036)**: `shared/billing` (onde o ADR-0035 põe a tabela de acesso Premium) fica como
> exceção DECLARADA à regra "o `shared` não conhece domínio" — a política de acesso atravessa todos os domínios.

### TF-37 — `shared/api/transport`, `error-messages`, `session/` e `observability/` · PRIORIZADO · → ARQUITETURA (ARQ-05)

**Origem**: leitura linha a linha de `transport.ts` (240), `error-messages.ts` (53), `session-expiry.ts`,
`sign-out-guard.ts` e `sentry.ts`, mais `backend/app/api/fee_catalog.py` (2026-11-30).

**Como está** (para não redescobrir):
- **`request()`**: timeout de 15s somado ao sinal de quem chamou; **token só para a origem da API**; falha
  de rede = `ApiError` status 0; 2xx não-JSON = `blob` (PDF intacto); corpo malformado = `ApiError`
  tipado; 4xx/5xx = `ApiError` com `code`/`correlationId`. Um 401 de sessão marca "expirada"; qualquer 2xx
  limpa.
- **`error-messages`**: `Record` exaustivo (código novo não compila sem frase). `honestWriteError` diz
  "precisa de conexão" só com status 0 (DEC-061).
- **`session-expiry`**: um booleano que **não consegue** deslogar nem purgar (DEC-007). **`sign-out-guard`**:
  o único caminho de saída, interrompível (DEC-038).
- **`sentry`**: só com DSN, com rastros de console, rede, cliques e navegação; apaga `title="…"`.

#### TF-37a — O aviso de "sessão expirada" some sem a sessão ter voltado · OBRIGATÓRIA · PRIORIZADO

- `transport.ts:175–177` limpa a marca em **qualquer** 2xx ("todo sucesso prova que a sessão está bem").
- Mas há rotas **públicas**: o catálogo de taxas (`GET /api/v1/fee-catalog`, sem dependência de auth em
  `backend/app/api/fee_catalog.py:224`) é buscado por `apiFetch` na Calculadora, com nova leitura no foco
  da janela.
- Sequência: o servidor recusa o token e o banner aparece. O vendedor abre a Calculadora (ou volta à
  janela), o catálogo responde 200, e **o banner some** com a sessão ainda morta. A próxima escrita volta a
  falhar, e a fila marca `unauthenticated` sem a "volta" visível. Desfaz o hotfix A3/H5.
- Correção: limpar só no 2xx de rota autenticada, ou só no novo login.

- **Evidência (leitura de `tests/e2e/session-expiry.spec.ts`, 2026-11-30)**: o e2e simula o 401 **só no
  POST** (token válido); ao ir para `/historico`, o `GET /api/v1/history` responde 200 — e o spec, dali em
  diante, só confere o banner **da fila** (`.tf-historico__banner`), nunca o `session-expiry-banner`.
  Acrescentar `expect(banner).toBeVisible()` depois do `goto("/historico")` confirma ou derruba o TF-37a
  sem abrir o navegador.

#### TF-37b — Todo erro de API vai ao Sentry, inclusive os esperados · ANALISAR · PRIORIZADO · (ARQ-05)

- `captureApiError` roda em **todo** `ApiError` (`transport.ts:123`, `:154`, `:167`), inclusive:
  - o **403 `ENTITLEMENT_REQUIRED`** de cada usuário grátis que abre o Catálogo;
  - o **status 0** de cada nova leitura offline e de cada tentativa da fila sem rede (TF-35a);
  - o 401 de sessão expirada.
- São estados de negócio registrados como exceção: ruído que esconde o real e gasta a cota. Reportar só
  5xx/malformado/`UNKNOWN`; os esperados ficam como rastro (breadcrumb).

#### TF-37c — Os rastros de rede levam a busca do vendedor ao Sentry · OBRIGATÓRIA · PRIORIZADO · (ARQ-05)

- Breadcrumbs de `fetch`/`xhr` ligados (`sentry.ts:38–44`), com a URL completa. Isso inclui
  `GET /api/v1/history?q=<termo>` (o termo costuma ser o **nome do cliente**) e o `?q=` dos cenários.
- O `beforeBreadcrumb` só apaga `title`. Estender às query strings.

#### TF-37d — Os arquivos escritos à mão de `shared/api/` ficam fora do formatador · PRIORIZADO (coberto pelo TF-02d)

- `.prettierignore:8` ignora `apps/web/src/shared/api/**` (por causa do gerado), e leva junto
  `transport.ts` e `error-messages.ts`, que estão com indentação de 2 e 4 espaços misturada. Ignorar só o
  `generated.ts` (linha do TF-02a).

#### TF-37e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `transport.ts:181–190`: dois JSDoc empilhados; o do `apiFetch` ficou acima do `unreachableStatus`.
- `isSessionExpired` "só para teste" é exportado do código de produção.
- O guarda do Sair é um só global: um segundo registro substitui o primeiro em silêncio.

**Decisão do dono (2026-12-07)** — como sugerido, e o dono abriu o **ARQ-05** (logs legíveis por jornada, com um id
que segue todas as requisições do cliente; ver o `README.md` da trilha):
- **37a · OBRIGATÓRIA · PRIORIZADO**: primeiro o e2e `session-expiry.spec.ts` confere o `session-expiry-banner`
  depois do `goto("/historico")` (confirma ou derruba sem navegador); a marca de sessão expirada só é limpa com a
  sessão **provada** (novo login, ou 2xx de rota autenticada) — rota pública (`/fee-catalog`) não conta.
- **37b · PRIORIZADO · (ARQ-05) · antes do deploy**: ao Sentry como exceção só 5xx, resposta malformada e código
  desconhecido; 403 de Premium, status 0 e 401 de sessão viram rastro (breadcrumb) e evento de jornada do ARQ-05.
- **37c · OBRIGATÓRIA · PRIORIZADO · (ARQ-05) · antes do deploy**: o filtro de rastros remove toda query string das
  URLs (o `?q=` leva nome de cliente); teste prova que `?q=Maria` não sai do aparelho; o `seguranca` revisa (LGPD).
- **37d**: coberto pelo TF-02d.
- **37e · PRIORIZADO (baixo)**: JSDoc no lugar certo; `isSessionExpired` de teste fora do código do app; um segundo
  registro do guarda do Sair falha alto em desenvolvimento (aviso no terminal do `pnpm dev`, canal do TF-01).


### TF-38 — `shared/billing/` e `shared/fee-catalog/` · PRIORIZADO · → ARQUITETURA

**Origem**: leitura linha a linha de `premium-gate.ts`, `plans.ts`, `price-line.ts`, `premium-teaser.tsx`,
`teaser-upgrade.tsx`, `didactic-empty.tsx`, `use-fee-catalog.ts` (187) e `fee-catalog.ts` (459), mais
`messages/billing.pt-br.ts` (2026-11-30).

**Como está** (para não redescobrir):
- **`premiumGate`**: função pura com 5 estados; sessão carregando ou status desconhecido = `unknown`, nunca
  grátis nem premium (DEC-037). Decide o que a tela mostra, não o que ela pode fazer.
- **Preço** (DEC-042): textos em `messages.billing`; o anual entra pelo equivalente mensal.
- **Catálogo de taxas**: semente empacotada e validada no carregamento (resiliente) → catálogo salvo no
  aparelho → servidor (validado por Zod). A semente é piso (`adoptCatalog`); entre dois reais vence a
  versão (`freshest`, sequência como inteiro, versão ilegível perde). O aviso "não atualizou" fica travado
  até o próximo sucesso.

#### TF-38a — Cada componente tem a sua própria cópia do catálogo de taxas · OBRIGATÓRIA · PRIORIZADO · (ARQ-03)

- O catálogo ativo vive num `useState` dentro do `useFeeCatalog` (`use-fee-catalog.ts:140`), usado em
  **8 arquivos**, incluindo `widgets/bom-line-editor` (um por linha de kit).
- Cada montagem nasce com a **semente**, relê o IndexedDB e só no render seguinte adota o catálogo real:
  a cada navegação há um render com a semente, N leituras do IndexedDB e N cópias do mesmo dado.
- É a armadilha "a SEMENTE responde a primeira pintura" (hotfix A2/A3) repetida a cada montagem, não só
  no boot.
- Correção: um estado único (store, ou o cache do React Query com a semente como valor inicial).

#### TF-38b — O preço exibido não tem ligação com o preço cobrado · OBRIGATÓRIA · PRIORIZADO (antes do deploy)

- `R$ 15,99/mês`, `R$ 155,88/ano` e `equivalente a R$ 12,99/mês` são **texto** em
  `messages/billing.pt-br.ts:52–56`. O valor cobrado mora no plano do Mercado Pago
  (`P3D_MP_PLAN_ID_MONTHLY/ANNUAL`); o backend não tem esses números.
- A "fonte única" do DEC-042 é única só no frontend: se o plano mudar de preço, a tela mostra o antigo e
  nada acusa.
- `~19% de economia` foi calculado à mão (o real é 18,8%).
- Caminho: o preço vir do backend, que o lê do plano (aba TB) ou, no mínimo, uma checagem na operação
  (aba TP).

- **Evidência (grupo 4 do e2e, 2026-12-01)**: o preço do plano também está escrito à mão nos testes —
  `catalog.spec.ts:188` e `bom.spec.ts:183` (`["15,99", "12,99", "155,88"]`); o `billing.spec` usa as chaves.

#### TF-38c — O teaser de página tem 4 variantes mortas · ANALISAR · PRIORIZADO (baixo) · (ARQ-01)

- `PremiumFeatureId` tem 5 valores (`SCENARIOS`, `CATALOG`, `CATALOG_PICKER`, `KITS`, `QUOTES`), mas o
  `PremiumTeaser` só é usado uma vez, com `CATALOG_PICKER` (`pages/calculator/calculator-page.tsx:297`),
  desde o 019/PR-B ("sem parede").
- Os outros 4 e os textos deles em `messages.premiumTeaser` são código e texto sem uso.

#### TF-38d — A busca de taxa reindexa a árvore de categorias a cada consulta · ANALISAR · PRIORIZADO (baixo)

- `resolveEntry` chama `indexSpine(mk.categorySpine)` toda vez (`fee-catalog.ts:433`).
- A consulta roda por canal, por render e por produto no recálculo do Catálogo (TF-16). O seletor de
  categoria memoriza o índice; a resolução não. Memorizar por catálogo.

#### TF-38e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `plans.ts:75–82`: JSDoc órfão de `teaserPriceLine`, que foi para `price-line.ts` com o mesmo texto.
- Dois tipos chamados `EntitlementLike` com formas diferentes (`premium-gate.ts:7` e
  `features/billing/plan-view.ts:5`).
- `SessionLike` copia o `SessionStatus` à mão "para não importar nada".
- Ligação: o catálogo de taxas é a rota pública que limpa o banner de sessão (TF-37a).

**Decisão do dono (2026-12-07)** — como sugerido:
- **38a · OBRIGATÓRIA · PRIORIZADO · (ARQ-03)**: o catálogo de taxas vira um estado único do app — uma consulta do
  TanStack Query com a semente como valor inicial e o persistidor do 1b (TF-02) guardando no aparelho; as 8 telas
  (inclusive cada linha de kit) leem a mesma cópia, sem releitura do IndexedDB nem render com a semente a cada
  montagem. Junto com a subida do domínio para `entities` (TF-36a).
- **38b · OBRIGATÓRIA · PRIORIZADO · antes do deploy** (toca o backend; confirmado na aba TB em 2026-12-06): o backend
  declara o preço de cada plano junto com o `P3D_MP_PLAN_ID_*` e o expõe (`GET /billing/plans`); a tela lê dali e a
  economia anual é **calculada** (hoje "~19%" à mão; real 18,8%). Na subida e na reconciliação, o backend lê o plano
  no Mercado Pago e compara o valor: divergência = erro no log (evento do ARQ-05) e checkout bloqueado até corrigir.
  Os e2e (`catalog.spec.ts:188`, `bom.spec.ts:183`) deixam de digitar o preço.
- **38c · PRIORIZADO (baixo) · (ARQ-01)**: o inventário do ARQ-01 (modo "convite") decide quais variantes do
  `PremiumTeaser` existem; o que não for usado sai, com os textos.
- **38d · PRIORIZADO (baixo)**: o índice da árvore de categorias é montado uma vez por versão do catálogo.
- **38e · PRIORIZADO (baixo)**: JSDoc órfão sai; `EntitlementLike`/`SessionLike` somem com o ARQ-01 e o ARQ-03.


### TF-39 — `shared/lib/` · PRIORIZADO

**Origem**: leitura linha a linha dos 17 arquivos de produção de `shared/lib/`, mais
`backend/app/lib/name_norm.py` e `.github/workflows/deploy.yml` (2026-11-30).

**Como está** (para não redescobrir):
- **`decimal-ptbr`**: a gramática é a validação (DEC-002), 5 formas aceitas, só as pontas são aparadas;
  ida e volta ao fio sem float (SC-305); `formatBRL` é a casa única do dinheiro.
- **`decimal-leaf`**: folha exata dos documentos (snapshot e cenário), recursiva.
- **`format-date`**: data pura não passa por fuso; timestamp no fuso do aparelho.
- **`channel-fee`**: "tem taxa" com a mesma regra para vivo e congelado; sobretaxa sozinha conta (DEC-034).
- **`uid-cache` + `use-cached-preload`**: a base do TF-30/TF-31b.
- **`name-norm`**: conferido contra `backend/app/lib/name_norm.py` — mesmos passos.
- **`plausibility` + `use-field-warning` + stores de dispensa**: aviso nunca vira validação (DEC-003);
  nasce no blur; dispensa por sessão (plausibilidade) ou até a fonte mudar (selo, DEC-082).
- Pasta considerada a mais sólida até aqui. Os pontos de nomes, hooks, `NAME_MAX` e domínio foram
  anexados ao TF-11c, TF-18a, TF-24a e TF-36a.

#### TF-39a — Um build sem `VITE_API_BASE_URL` aponta para `localhost:8000`, sem acusar · ANALISAR · PRIORIZADO (antes do deploy)

- `env.ts:19` tem `default("http://localhost:8000")` para qualquer build. O deploy injeta a variável
  (`deploy.yml:89`), mas um build que a perder entrega um app que chama o localhost do vendedor: tudo vira
  "sem conexão" (status 0) e a fila acha que está offline.
- O padrão serve ao dev e ao e2e; o build de produção deveria falhar sem a variável.

#### TF-39b — A plausibilidade mantém listas paralelas e monta a entrada com cast · ANALISAR · PRIORIZADO (baixo)

- `FIELDS_WITH_RANGE` (`plausibility.ts:195–204`) copia as chaves de `PlausibleInput` como `string[]`: um
  campo novo num lado não obriga o outro.
- `fieldWarning` monta a entrada com `as Record<string, number>` e roda a lista inteira para pegar um
  aviso.
- O JSDoc de `fieldWarning` está em cima da constante (órfão, como no TF-38e).

#### TF-39c — O teste "o armazenamento local funciona?" está copiado · ANALISAR · PRIORIZADO (baixo) · (ARQ-02)

- `fee-seal-dismiss-store.ts:19–29` repete o de `shared/ui/nav-rail-store.ts`; o próprio comentário diz
  "mesma lição do nav-rail-store". Cabe numa função só.
- **Evidência (leitura de `shared/ui/`, 2026-11-30)**: `theme-store.ts:42` é uma 3ª variante, **sem** a
  sonda (`createJSONStorage(() => localStorage)` direto). Três stores persistidos, três jeitos.

#### TF-39d — Pequenos · ANALISAR · PRIORIZADO

- `ptBrToWireDecimal` transforma um valor recusado em `"0"` (`decimal-ptbr.ts:66`): fabrica um número e
  confia que alguém bloqueou antes (classe do TF-35d).
- O JSDoc de `isAcceptedForm` diz "quatro formas"; são cinco.

**Decisão do dono (2026-12-07)** — como sugerido:
- **39a · PRIORIZADO · antes do deploy**: o build de produção falha sem `VITE_API_BASE_URL`; o padrão
  `http://localhost:8000` vale só para desenvolvimento e e2e.
- **39b · PRIORIZADO (baixo)**: `FIELDS_WITH_RANGE` derivada do tipo (campo novo sem faixa não compila) e
  `fieldWarning` confere só o campo pedido, sem cast — junto com a subida da plausibilidade para `entities/pricing`
  (TF-36a).
- **39c · PRIORIZADO (baixo) · (ARQ-02)**: uma função só de "armazenamento seguro" (com a sonda) no `shared`, usada
  pelos 3 stores persistidos (`nav-rail-store`, `fee-seal-dismiss-store` e o `theme-store`, que hoje não sonda) —
  família "lição aplicada a uma cópia só".
- **39d · PRIORIZADO**: `ptBrToWireDecimal` falha alto com valor recusado, nunca devolve `"0"` (mesma regra do TF-28c
  e do TF-35d); o JSDoc de `isAcceptedForm` passa a dizer cinco formas.


### TF-40 — `shared/i18n/` · PRIORIZADO · → ARQUITETURA (ARQ-02)

**Origem**: leitura de `messages.pt-br.ts`, dos 8 arquivos de `messages/` (1.569 linhas) e dos 3 testes;
medição das chaves e da interpolação em todo `src/` (2026-11-30).

**Como está** (para não redescobrir):
- `messages.pt-br.ts` só compõe os 8 arquivos num objeto `as const`: **795 chaves**, só pt-BR (biblioteca de
  i18n = dívida TD-001).
- Guardas que varrem todas as folhas: vocabulário sem "canal" (`messages.test.ts`), honestidade sem
  provedor/cancelamento/"R$" fora de `billing` (`copy-honesty.test.ts`), e o snapshot das 6 frases de
  "Premium pausado" (`premium-pausado-trio.test.ts`).

#### TF-40a — 28 chaves sem uso, e parte delas parece estado desenhado que não foi entregue · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA

- Medido: 28 das 795 chaves não são citadas em nenhum arquivo fora de `i18n/` (busca pelo nome da chave,
  testes excluídos). Grupos:
  - **Kit parado (17e — "o kit herda o pior estado de qualquer peça")**: `kitStoppedCount`,
    `kitStoppedTitle`, `kitStoppedBody`, `kitLineStopped` (`catalog.pt-br.ts:145–149`). Nada na aba Kits
    do Catálogo usa esses textos.
  - **Produto parado (16f/17g)**: `stoppedTitle`, `stoppedBody`, `chooseAnotherFilament`
    (`catalog.pt-br.ts:125–128`). A ficha mostra só "Preço parado", sem o porquê e sem a ação.
  - **Margem apertada no orçamento (18)**: `tightMarginTitle`, `tightMarginBody` (`quote.pt-br.ts:30–31`).
    Só o "abaixo do custo" aparece.
  - Outros: `sentCaption`, `documentKicker`, `openInCalculator`, `saveAsNew`, `saveTooLarge`,
    `basisKindKit`, `savedAtLower`, `suggestedToday`, `capRecalculatedShort`, `capWasWhenSaved`,
    `fixedBadge`, `deleteProductBody`, `saveName`, `reactivateTitle`, `openingCheckout`,
    `calculationStaysFree`, `planRefreshHint`, `channelNet`, `syncedAnnounce`.
- Cada grupo é **sobra** ou **estado sem entrega**. Confirmar contra o punch-list do handoff do 019
  (`docs/design/handoff-019/`) e no navegador. Kit parado e margem apertada são os candidatos a defeito
  funcional.
- Soma-se às 4 variantes mortas do `PremiumTeaser` (TF-38c).

- **Correção (grupo 9 do e2e, 2026-12-01)**: o estado "parado" do **produto** foi entregue —
  `stoppedPrice` ("Preço parado") é usado em `product-page-header.tsx`. O que ficou sem tela é a
  **explicação e a saída**: `stoppedTitle` ("Este preço parou em {data}"), `stoppedBody` e a ação
  `chooseAnotherFilament`. O vendedor vê "parado" sem o porquê nem o caminho. O estado só é exercitado em
  `porte-screenshots-pr-d.spec.ts:424–429` (fora do CI); nenhum teste do CI cita `stoppedPrice`. A
  candidatura a OBRIGATÓRIA continua, agora pela explicação e pela ação ausentes.

#### TF-40b — Interpolação à mão em 116 pontos, sem checagem · ANALISAR · PRIORIZADO · → ARQUITETURA

- `.replace("{n}", String(x))` em **44 arquivos** (116 ocorrências fora de testes; 12 só em
  `shared/lib/plausibility.ts`).
- Nomes de marcador misturam línguas e sinônimos: `{data}`/`{date}`, `{nome}`/`{name}`,
  `{valor}`/`{value}`/`{v}`.
- Um marcador digitado errado aparece literal na tela (`{v}`), e nem o TypeScript nem os testes pegam.
- Uma função `format(template, valores)` com os marcadores tipados a partir do texto (template literal
  types) transforma o erro em erro de compilação.

#### TF-40c — Plural em três estilos · ANALISAR · PRIORIZADO (baixo)

- `"(s)"` em 17 chaves (`"{n} registro(s) pendente(s)"`).
- Duas chaves + ternário em quem chama: o par `itemCountOne`/`itemCount` repete o mesmo ternário em 3
  arquivos (`history-format.ts:95`, `quote-item-picker.tsx:163`, `snapshot-detail-quote.tsx:61`).
- Sempre plural: `"Kit · {n} peças"`, `"{n} peças · salvo em {data}"`.
- `Intl.PluralRules` dentro da função do TF-40b põe a regra num lugar só.

#### TF-40d — A guarda de honestidade vai perdendo alcance · ANALISAR · PRIORIZADO (baixo)

- `copy-honesty.test.ts` exclui `billing`, `fieldTips`, `tooltipRefs`, `shopeeWarnings` e
  `plausibility`, cada um com a justificativa escrita no próprio teste (~40 linhas de comentário).
  As áreas excluídas são justamente as que mais têm "R$".
- Excluir por **chave**, não por área, e levar as justificativas para um DEC (regra `@doc`).

#### TF-40f — Da tela para o código, e do código para a tela: o texto é difícil de achar · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (ARQ-02)

- **Origem**: pedido do dono em 2026-12-07, depois do fechamento da aba: "os tipos e as chaves são muito parecidos, e
  acaba se confundindo quando eu tento procurar algo que vem do código e onde está o correspondente daquela mensagem
  dentro da tela". Medido no mesmo dia, carregando o objeto `messages` completo (cópia fora do repositório, sem
  alterar nada).
- **Medido**:
  - **804** textos, em até 5 níveis de aninhamento (`premiumTeaser.CATALOG_PICKER.title`).
  - **69** nomes de chave repetidos em namespaces diferentes, **52** deles com texto diferente: `title` existe em 15
    lugares ("Entrar", "Calcular preço", "Conta", "Monte seus kits"…), `subtitle` em 8, `offline` em 2 com frases
    diferentes, `rollWeight`/`grams` valem o rótulo do campo em `calculator.fields` e o aviso de plausibilidade em
    `calculator.plausibility`.
  - **56** textos iguais sob chaves diferentes: "Tentar novamente" em 9 chaves (`retry`, `retryAgain`, `guardRetry`,
    `refreshRetry`…), "Excluir" em 6, "Voltar" em 6 (`back`, `backToList`, `cancel`, `cancelBack`…), "Varejo" em 3.
  - **128** arquivos fazem `const t = messages.<namespace>`: no código a tela lê `t.retry` ou `t.title`, e o namespace
    fica fora de vista — buscar `title` ou `retry` devolve dezenas de lugares.
  - As chaves estão em inglês e os textos em português: quem parte da tela ("Tentar novamente") precisa adivinhar o
    nome em inglês e qual das 9 chaves aquela tela usa.
- **Efeito**: o caminho tela → código passa por uma busca de texto que devolve várias chaves, e o caminho código →
  tela passa por um `t.` cujo namespace está no topo do arquivo. Um texto compartilhado ("Tentar novamente") é
  editado em 9 lugares, ou divergem sem querer.
- **Direções possíveis** (decidir na revisão, nada aplicado): nomes de chave que digam a tela e o papel
  (`historico.lista.erro.tentarDeNovo` em vez de `history.retry`); textos comuns num só lugar (`comum.acoes.tentarDeNovo`);
  evitar o apelido `t` genérico; ou um índice gerado "texto → chave → arquivos que usam". Liga com o TF-40b
  (interpolação à mão) e o TF-40c (plural).

#### TF-40e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `premium-pausado-trio.test.ts`: chama-se "trio" e fixa 6 frases; cita `messages.pt-br.ts:622`, `:950`,
  `:1132`, `:1251` (números de linha de um arquivo que hoje tem 55); testa cada frase duas vezes
  (isolada e no snapshot).
- `messages.test.ts:40` testa acentos de uma frase dentro do bloco de vocabulário, com `as string`.

**Decisão do dono (2026-12-07)** — como sugerido:
- **40a · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA**: antes, confirmar contra o punch-list de
  `docs/design/handoff-019/` e no navegador; os 3 estados desenhados e não entregues são entregues — **kit parado**
  (`kitStopped*`, `kitLineStopped`), a **explicação e a saída do produto parado** (`stoppedTitle`, `stoppedBody`,
  `chooseAnotherFilament`) e a **margem apertada no orçamento** (`tightMargin*`); as demais chaves sem uso saem (com
  as variantes do TF-38c pelo inventário do ARQ-01). Antirrecorrência: um teste falha com texto sem uso.
- **40b · PRIORIZADO · → ARQUITETURA**: uma função `format(texto, valores)` com os marcadores tipados a partir do
  próprio texto (template literal types) — marcador esquecido ou errado não compila; os 116 `.replace("{…}")` somem e
  os marcadores ficam num idioma só.
- **40c · PRIORIZADO (baixo)**: plural dentro do `format()`, com `Intl.PluralRules` (fim do `"(s)"`, dos pares
  `itemCountOne`/`itemCount` com ternário em 3 arquivos e do "1 peças").
- **40d · PRIORIZADO (baixo)**: `copy-honesty.test.ts` exclui por texto, não por área; as justificativas vão para um
  DEC (`@doc`).
- **40f · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (ARQ-02)** — pedido do dono, critério de legibilidade:
  1. textos comuns num grupo `common` ("Tentar novamente", "Voltar", "Excluir", "Cancelar"…): os 56 repetidos viram um;
  2. chave no formato `tela.bloco.papel` (ex.: `history.list.emptyTitle`), sem `title`/`subtitle` solto; **as chaves
     continuam em inglês**, coerentes com a regra de nomes do código;
  3. ferramenta de terminal `pnpm texto "<texto>"` → chave + arquivos e linhas que a usam (caminho tela → código);
  4. modo "mostrar chaves" no app em desenvolvimento (ex.: `?chaves=1`): passar o mouse sobre um texto mostra a chave;
  5. o apelido genérico `t` sai (caminho completo ou apelido com nome de área).
- **40e · PRIORIZADO (baixo)**: o teste "trio" sem números de linha e sem testar cada frase duas vezes; o teste de
  acento vai para o lugar dele.


### TF-41 — `shared/ui/` (design system) · PRIORIZADO · → ARQUITETURA (ARQ-04)

**Origem**: leitura linha a linha dos 27 arquivos de código (1.710 linhas) e varredura dos 25 CSS (1.575
linhas); contagem de uso de cada primitivo fora do DS (2026-11-30).

**Como está** (para não redescobrir):
- `index.ts` é o único barrel permitido (ADR-0007) e é respeitado: 91 arquivos importam por ele, 4 vão
  direto ao arquivo.
- Formulário: `Field` (rótulo/dica/erro + ARIA, aceita render-fn), `TextField`/`NumberField`/`Select`
  na moldura `tf-inputwrap`, `Segmented` (`tablist` × `radiogroup`, DEC-026), `Switch` (Radix).
- Sobreposição: `Dialog`/`Sheet` e `InfoTip` em Radix; `Toaster` com store Zustand.
- Mensagem: `Alert` (`role="alert"` só no perigo), `Notice` (3ª categoria, `role="status"`),
  `EmptyState`, `Spinner`.
- Leitura: `PriceHero`, `BreakdownRow` (sinal "−" da prancheta, DEC-057), `Card`, `Badge`, `Plist`,
  `Table`, `Frozen` (`<fieldset disabled>` sem prop `disabled` — estrutural).
- Sem anel de foco é **decisão do dono** (019, exceção ao WCAG 2.4.7); não é achado aqui.
- Uso medido fora do DS: `Alert` 62, `Card` 42, `Field` 41, `BreakdownRow` 25, `TextField` 13,
  `NumberField`/`Select` 12, `DialogContent` 11, `EmptyState`/`Spinner` 10, `SheetContent` 9, `Badge` 9,
  `Frozen` 7, `Notice`/`PriceHero`/`Switch`/`Segmented`/`InfoTip` 4, `Logo` 2, `Table` 1, `Plist` 0,
  `Ornament` 0.

#### TF-41a — O `Card` clicável não funciona no teclado, e o orçamento depende dele · OBRIGATÓRIA · PRIORIZADO

- `card.tsx:36`: `interactive` põe `role="button"` + `tabIndex=0`, sem tratador de Enter/Espaço.
- Único uso pelo componente: o seletor de itens do orçamento (`quote-item-picker.tsx:112–118`), só com
  `onClick`. Pelo teclado, o item recebe foco e **não pode ser adicionado**.
- A seleção só aparece no ícone (check/plus decorativo), sem `aria-pressed`.
- Somado à ausência de anel de foco, quem usa teclado fica sem caminho.
- Correção no DS: `interactive` renderiza um `<button>` de verdade (ou trata as teclas).

#### TF-41b — Primitivos sem uso enquanto a marcação deles é copiada à mão · ANALISAR · PRIORIZADO · (ARQ-02) · → ARQUITETURA (ARQ-04)

- `Plist`: 0 usos, mas `catalog-panel-mobile-list.tsx:58` e `catalog-panel-master-detail.tsx:121`
  escrevem `tf-plist__row`/`tf-plist__main` à mão. O master-detail também escreve
  `tf-card tf-card--interactive` por classe.
- `Ornament`: 0 usos. `Table`: 1.
- É o inverso do DEC-128 ("primitivo que falta vira cópia"): aqui o primitivo existe e virou cópia.
- No próprio `Plist`: `aria-selected` num `<button>` (`plist.tsx:88`) não é válido e o leitor de tela o
  ignora — `aria-pressed` ou `aria-current`. Corrigir num lugar e trocar as cópias por ele.

#### TF-41c — Boilerplate no DS · ANALISAR · PRIORIZADO (baixo) · (ARQ-02)

- **9 `forwardRef`** (`button`, `text-field`, `number-field`, `select`, `switch`, 4 em `dialog`). No
  React 19 `ref` é prop comum.
- **30** cópias de `[...].filter(Boolean).join(" ")` nos `.tsx` → uma `cx()`.
- A montagem das classes `tf-inputwrap` existe 3× (`TextField`, `NumberField`, `Select`).
- `NumberField` reexporta `parseDecimal`/`formatDecimal` ("qualquer caminho") e o barrel também; nenhum
  arquivo importa por aí (medido: 0). Remover.

- **Evidência (leitura de `styles/`, 2026-11-30)**: `<Card className="flex flex-col gap-N">` aparece **23
  vezes em 16 arquivos** — o padrão mais repetido do app. Falta ao `Card` uma prop de pilha (`stack`/`gap`).

#### TF-41d — O DS guarda texto em alguns primitivos e não em outros · ANALISAR · PRIORIZADO (baixo)

- A regra 013/FC-02 ("o DS não guarda copy") vale em `Toaster`, `Alert` e `Dialog` (`messages.ds`).
- `Spinner` tem `"Carregando…"` fixo (`spinner.tsx:16`) e `Field` tem `"opcional"` fixo (`field.tsx:81`).

#### TF-41e — A máscara de milhar do `NumberField` funciona por gambiarra · ANALISAR · PRIORIZADO (baixo)

- No blur, escreve em `e.target.value` e passa o evento de foco como de mudança
  (`number-field.tsx:75–76`, `as unknown as ChangeEvent`). Funciona porque o `field.onChange` do RHF lê
  `target.value`. Um `onValueChange(texto)` seria honesto.

#### TF-41f — Pequenos · ANALISAR · PRIORIZADO

- `PriceHero`: `value = 0` por padrão e `Number(value || 0)` — preço ausente ou `NaN` aparece como
  **R$ 0,00** (classe do "dinheiro invisível"). Os 4 usos precisam garantir o valor.
- ~~`badge.css:46`: cor crua `#c9a4ff` em vez de token.~~ **Corrigido em 2026-11-30**: é intencional e
  já está documentado no TF-01 (o token não passa em AA ali). Não é achado.
- A seta do `Select` é o texto `▾`, não o `Icon chevron-down`.
- `dialog.tsx:17` ainda diz "o primeiro consumidor chega no E2".
- `index.ts` agrupa por histórico ("batch-1", "018", "019/PR-A"), não por tipo.

**Decisão do dono (2026-12-07)** — como sugerido:
- **41a · OBRIGATÓRIA · PRIORIZADO**: antes, confirmar no navegador (adicionar item ao orçamento só com teclado). A
  correção é no DS: o `Card` `interactive` renderiza um `<button>` de verdade (Enter/Espaço nativos) e anuncia a
  seleção (`aria-pressed`); vale para todo uso futuro.
- **41b · PRIORIZADO · (ARQ-02) · → ARQUITETURA (ARQ-04)**: a `Plist` corrigida (`aria-pressed`/`aria-current` no lugar
  do `aria-selected` inválido) e usada no lugar das cópias à mão do Catálogo; o que seguir sem uso (`Ornament`) sai.
  Antirrecorrência, ampliando o ARQ-04: lint proíbe usar fora do DS as classes de uma peça que existe (`tf-card`,
  `tf-plist__…`) — a tela usa o componente, não a classe.
- **41c · PRIORIZADO (baixo) · (ARQ-02)**: sem `forwardRef` (React 19); uma `cx()` no lugar das 30 cópias; uma moldura
  `tf-inputwrap` só; o reexport sem uso do `NumberField` sai; o `Card` ganha uma prop de pilha (`stack`/`gap`) e as 23
  cópias de `className="flex flex-col gap-N"` somem.
- **41d · PRIORIZADO (baixo)**: "Carregando…" do `Spinner` e "opcional" do `Field` vão para o catálogo de mensagens
  (grupo `common` do TF-40f).
- **41e · PRIORIZADO (baixo)**: o `NumberField` expõe `onValueChange(texto)`, sem disfarçar o blur de change.
- **41f · PRIORIZADO**: o valor do `PriceHero` passa a ser obrigatório, sem padrão; valor ausente ou inválido mostra
  "—", nunca R$ 0,00 (classe do "dinheiro invisível"). Baixo: seta do `Select` pelo `Icon`, comentário velho do
  `dialog.tsx`, `index.ts` agrupado por tipo.


### TF-42 — `src/styles/`: tokens, base e as guardas de estilo · PRIORIZADO · → ARQUITETURA (ARQ-04)

**Origem**: leitura de `global.css`, `base.css`, dos 6 arquivos de `tokens/` (395 linhas) e dos 3 testes;
medição de uso de tokens e de utilitários Tailwind em `src/` (2026-11-30).

**Como está** (para não redescobrir):
- `global.css`: Tailwind (preflight) → 6 arquivos de tokens → `base.css`.
- Só `colors.css` e `elevation.css` têm versão escura (`[data-theme="dark"]`).
- `base.css`: fontes da marca servidas pelo app (offline), padrões de `body`/`a`/`h1–h4`, remoção de todo
  anel de foco (decisão do dono, exceção ao WCAG 2.4.7), `.tf-display`/`.tf-title`/`.tf-tnum`/`.tf-vh`,
  movimento reduzido.
- Guardas: `token-parity` (88 tokens de cor nos dois temas), `tf-class-uniqueness` (uma classe `tf-*`,
  um arquivo — guarda exemplar, prova de não vacuidade escrita), `prancheta-devices` (classes de
  prancheta fora do produto).

#### TF-42a — Tokens fora do Tailwind: duas escalas com os mesmos nomes · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (ARQ-04)

- Não há `@theme`. O Tailwind usa a escala padrão dele, e os tokens só entram por valor arbitrário
  (`text-[var(--text-muted)]`, **46** ocorrências).
- `text-sm` do Tailwind = **14px** (37 usos); token `--fs-sm` = **13px** (3 usos). Mesmo nome, tamanhos
  diferentes.
- Registrar os tokens no `@theme` (nativo do Tailwind v4) dá `text-muted`, `rounded-card`,
  `text-sm` = token, e acaba com a escala paralela.
- Raiz comum do TF-29b (lacuna de tipografia no DS), dos "cinco jeitos de estilizar" (TF-13) e dos
  valores arbitrários (TF-23).

#### TF-42b — O comentário de foco contradiz a decisão do dono · ANALISAR · PRIORIZADO (baixo)

- `tokens/elevation.css:24–29` diz que "o anel roxo fica nos inputs (veja `base.css`)"; o `base.css` tira
  todos.
- `--ring`/`--focus-ring` definidos e usados 1×.
- Cada CSS do DS repete `:focus-visible { outline: none }` (alert, button, card, dialog…) por cima da
  regra global.

- **Evidência (`tests/homologacao` grupo A, 2026-12-01)**: a homologação automatizada mede o contrário da
  decisão — ver TF-52a.

#### TF-42c — `base.css` fora das camadas: ganha de qualquer utilitário · ANALISAR · PRIORIZADO (baixo; preventivo)

- CSS sem camada vence CSS em camada, seja qual for a especificidade. `:where(h1–h4)` (fonte, peso,
  entrelinha, cor) e `:where(a)` (cor) derrubam em silêncio um utilitário Tailwind posto num título ou
  link.
- Medido: 1 caso hoje (`quote-review.tsx:183`), com o mesmo valor.
- `@layer base` resolve e evita repetir os resets que o preflight já faz (box-sizing, margem do body,
  `font: inherit`).

#### TF-42d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Dois utilitários de "só leitor de tela": `sr-only` do Tailwind (12 usos) e `.tf-vh` (1).
- `tf-class-uniqueness.test.ts:15–19, 68` cita `shared/ui/grafismo.css` (hoje `ornament.css`) e conta a
  história do V0 no cabeçalho (regra `@doc`).
- `prancheta-devices` confere o `dist/` se existir — e o `dist/` local é um build velho de 30/08: o teste
  examina um artefato morto.

**Decisão do dono (2026-12-07)** — como sugerido:
- **42a · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (ARQ-04)**, com `designer-ux` + `arquiteto`: o `@theme` do Tailwind
  v4 passa a ter as escalas do DS, com as escalas padrão do Tailwind **zeradas** (não existe mais `text-sm` = 14px
  concorrendo com `--fs-sm` = 13px). Entram no `@theme` só o que o ARQ-04 libera ao Tailwind: espaçamento, tamanhos de
  layout e os **pontos de corte de tela** (lista única — resolve o TF-29d). Cor, tipografia, borda e sombra **não**
  entram: seguem só pelas classes `tf-*` (sem um sexto jeito de estilizar).
- **42b · PRIORIZADO (baixo)**: o comentário de `tokens/elevation.css` passa a dizer a decisão do dono (sem anel em
  lugar nenhum); os `:focus-visible { outline: none }` repetidos nos CSS do DS saem (fica a regra global); `--ring`/
  `--focus-ring` saem se ficarem sem uso. A homologação que mede o contrário é o TF-52a.
- **42c · PRIORIZADO (baixo; preventivo)**: `base.css` em `@layer base`, sem repetir os resets do preflight.
- **42d · PRIORIZADO (baixo)**: um utilitário só de leitor de tela (`sr-only`; `.tf-vh` sai); o
  `tf-class-uniqueness.test.ts` sem o nome velho e sem história no cabeçalho; o `prancheta-devices` roda sobre o build
  que o próprio CI gera e, sem build, **acusa** em vez de passar (hoje examina um `dist/` de 30/08).


### TF-43 — `tests/e2e/`: os auxiliares (`global-setup`, `billing-helpers`, `history-helpers`) · PRIORIZADO · → ARQUITETURA

**Origem**: leitura linha a linha dos 3 auxiliares e das cópias deles nos specs; releitura do
`test-results/…pr-e…/error-context.md` de 30/08 (2026-11-30).

**Como está** (para não redescobrir):
- `global-setup.ts`: sobe o Postgres do compose, apaga e recria `precifica3d_e2e` a cada execução, aplica
  as migrações reais (ADR-0013); força UTF-8 (armadilha do Windows).
- `billing-helpers.ts`: `fireStubWebhook` assina em TS como o stub Python (manifesto `id;request-id;ts`,
  HMAC) e posta no backend; `captureEntitlementBearerToken` pega o token da requisição do próprio app.
- `history-helpers.ts`: `signUpThrowaway` (conta descartável via `__e2eAuth`), `grantPremium`/
  `revokePremium` pela CLI real do ledger (com espera de 15s), `goOffline`/`goOnline` (flag do CDP **e**
  evento — lição do falso PASS do T016), `recordFromCalculator`.

#### TF-43a — `grantPremium` espera passivamente pelo que não provoca (causa real do TF-10b) · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA

- A conta nasce na **primeira requisição autenticada**. O auxiliar repete a concessão por 15s sem
  disparar essa requisição.
- Medido em `test-results/` (30/08): `porte-screenshots-pr-e` usa o auxiliar com espera e falhou com
  "no existing account matches" depois dos 15s.
- `catalog.spec.ts:58–61` sabe disso e navega a `/catalogo` antes "para provisionar a conta".
- Correção: o auxiliar provoca a criação (abrir `/conta` ou chamar `/api/v1/me`) e só então concede.

- **Evidência (grupo 4 do e2e, 2026-12-01)**: a ordem da concessão varia — `catalog`, `catalog-recalculo`
  e `a11r` visitam `/catalogo` antes do `grantPremium` ("JIT-provisiona a conta"); `catalog-honest-error`
  (13-B/13-D) e `catalog-table-name-visible:20–22` concedem logo após o cadastro e dependem da espera
  passiva.

- **Evidência (grupo 5 do e2e, 2026-12-01)**: `kits-save.spec.ts:73–74,137–138` concede logo após o
  cadastro, sem visita que provisione a conta, usando a própria cópia do `grantPremium` **sem** retry — a pior
  combinação desta corrida. `bom` (T118/T042), `scenarios` e `scenarios-manage` também concedem logo após o
  cadastro, mas com o retry.

- **Evidência (`tests/homologacao` grupo A, 2026-12-01)**: a correção certa já existe no repositório —
  `premium()` em `tests/homologacao/_harness.ts:135–156` visita `/conta` (provisiona a conta JIT), concede
  com espera e só segue quando o **servidor** responde `/api/v1/entitlement` com `status: "active"`. Nunca
  foi levada ao e2e. São 4 implementações da concessão (`history-helpers`, as cópias sem retry em
  `catalog`/`kits-save`, o `grant` de 20 s do harness); só esta espera o fato.

#### TF-43b — Os auxiliares estão copiados, e as cópias não têm a espera · OBRIGATÓRIA · PRIORIZADO · (ARQ-02) · → ARQUITETURA

- `signUpThrowaway` reescrito em **7 specs** (`a11y-overflow`, `auth-boundary`, `calculator`,
  `catalog`, `focus-to-title`, `kits-save`, `premium-sem-parede`), mais o `signUp` de
  `homologacao/_harness.ts`.
- `grantPremium` copiado **sem** espera em `catalog.spec.ts:45` e `kits-save.spec.ts:62`; o `kits-save`
  concede logo depois do cadastro, sem navegar — a corrida do TF-43a em estado puro.
- Um terceiro `grant` em `homologacao/_harness.ts:105`, com 20s em vez de 15.
- O arquivo chama-se `history-helpers` e guarda o cadastro e o premium de todos. Proposta: um
  `auth-helpers.ts` único.

- **Evidência (grupo 2 do e2e, 2026-11-30)**: as funções de apoio do Catálogo e do Histórico
  (`itemVisible`, `createFilamentAndPrinter`, `historicoDetail`, `openCatalogItem`) aparecem em **14**
  lugares, com a mesma lógica de "≥1280 = mestre-detalhe"; `deep-links.spec.ts:56–57` admite ser cópia do
  `catalog.spec`.

- **Evidência (grupo 3 do e2e, 2026-12-01)**: `calculator.spec.ts:27–46` tem o próprio `signInThrowaway`
  — a 8ª cópia.

- **Evidência (grupo 4 do e2e, 2026-12-01)**: `createFilament`/`createPrinter`/`createProduct` copiados
  de novo em `catalog-recalculo` e `catalog-table-name-visible`; `catalog.spec.ts:26–51` tem o próprio
  `signUpThrowaway` e o `grantPremium` sem retry.

- **Evidência (grupo 5 do e2e, 2026-12-01)**: `kits-save.spec.ts:43–68` copia `signUpThrowaway` e
  `grantPremium`; `itemVisible` ×3, `openCatalogItem` ×2, `openScenariosList` ×2 nos quatro specs.

- **Evidência (grupo 6 do e2e, 2026-12-01)**: `quote-builder` copia `setupPremiumAccount`/`createFilament`/
  `createPrinter` mais uma vez (mistura `exact: true` e RegExp para os mesmos rótulos).

- **Evidência (grupo 7 do e2e, 2026-12-01)**: a assinatura em dois cliques (linha do plano → card) com o
  mesmo comentário aparece 6× (o `lifecycle` já tem `assinar()`); `page.route(stub)` 6×; `forcarExpiracao`
  (`billing-lifecycle`) ≡ `vencerGrants` (`premium-sem-parede`), 3º mecanismo de `execSync` ao lado de
  grant/revoke; `__e2eAuth.signUp` copiado em linha no teste deslogado.

- **Evidência (grupo 9 do e2e, 2026-12-01)**: `setTheme` definido em 12 arquivos; a conta de contraste
  WCAG em 3 versões (`a11y-targets-contrast`, `porte-medidas`, `homologacao/_harness`), só uma compondo o
  alfa direito; cada `porte-screenshots-*` com o próprio `shot()` e os próprios `createX`.

- **Evidência (`tests/homologacao` grupo B2, 2026-12-01)**: `cf-012-039-premium.spec.ts:19–21` e
  `cf-021-034-kits-cenarios.spec.ts:20–22` dizem usar "os MESMOS seletores da suíte e2e", mas copiam em vez
  de importar — `criarFilamento` é mais uma cópia do cadastro de filamento.

#### TF-43c — A assinatura do webhook existe em 3 lugares, conferidos uma vez · ANALISAR · PRIORIZADO (baixo)

- Backend, stub Python e `billing-helpers.ts` montam o mesmo manifesto; o comentário diz "verificado
  contra as fixtures durante esta task" (E6/T016) — conferência única, nenhum teste amarra os três. Um
  manifesto mudado no backend vira 401 sem motivo claro no e2e de cobrança.

#### TF-43d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `captureEntitlementBearerToken` nunca remove o ouvinte nem rejeita: sem a requisição, o teste fica
  preso até o timeout geral, sem mensagem.
- `global-setup.ts:5` diz "migration 0001 applied"; aplica `head`.
- `grantPremium` chama `uv run python` a cada tentativa (~1s) e dorme com `Atomics.wait`, travando o
  worker.

**Decisão do dono (2026-12-07)** — como sugerido:
- **43a · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA** (família "vermelho intermitente"): um único "dar Premium", no
  padrão do `premium()` de `tests/homologacao/_harness.ts` — **provoca** a criação da conta (visita `/conta` ou chama
  `/api/v1/me`), concede pela CLI real e **espera o fato** (`/api/v1/entitlement` responde `active`), nunca um tempo
  fixo.
- **43b · OBRIGATÓRIA · PRIORIZADO · (ARQ-02) · → ARQUITETURA** (família "um jeito de montar página em teste"): uma
  pasta `tests/support/` com auxiliares por assunto (`auth`, `catalog`, `history`, `billing`, `theme`, `contrast`,
  `network`), importada por **todos** os testes — e2e e homologação; as 8 cópias do cadastro, as 4 do Premium, as 14
  do catálogo, as 12 do tema e as 3 da conta de contraste somem (fica a que compõe o alfa direito). O detector de
  duplicação do ARQ-02 passa a olhar também os testes.
- **43c · PRIORIZADO (baixo)**: um vetor de teste único da assinatura do webhook (entrada fixa + assinatura esperada),
  conferido pelo backend (pytest), pelo stub Python e pelo `billing-helpers.ts`.
- **43d · PRIORIZADO (baixo)**: `captureEntitlementBearerToken` falha com mensagem e prazo ("não vi a requisição X em N
  s") e remove o ouvinte; o comentário de `global-setup.ts` diz `head`; a espera do Premium deixa de bloquear o worker
  (`Atomics.wait` sai).


### TF-44 — `tests/e2e/` grupo 2: moldura, auth e navegação · PRIORIZADO · → ARQUITETURA

**Origem**: leitura linha a linha de `shell`, `auth-boundary`, `privacy`, `deep-links`, `focus-to-title`,
`focus-none`, `session-expiry`, `offline-banner`, `pages-desktop-width`, `label-sweep`, `teaser-sweep` e
`v0-grupo0`; medição de viewport e de funções de apoio em todo `tests/e2e` (2026-11-30).

**Como está** (para não redescobrir):
- `shell`: `/` → Calculadora pública; um logo; tema alterna; menu recolhido persiste e libera ≥160px.
- `auth-boundary`: Calcular público; Conta passa pelo login e volta à intenção; logado sai de `/sign-in`.
- `deep-links`: GET a frio em `?snapshot=`/`?produto=` e nas URLs antigas de 2 segmentos.
- `focus-to-title` / `focus-none`: foco ao título na troca de aba; zero anel (estilo computado, foco por
  teclado).
- `session-expiry`: 401 simulado no POST → toast de sessão, banner, nada purgado.
- `offline-banner`, `pages-desktop-width`, `label-sweep`, `teaser-sweep` (exatamente 1 convite por
  tela, contando o CTA), `v0-grupo0` (medição).
- `focus-none` e `teaser-sweep` são guardas de propriedade bem escritas.

#### TF-44a — 32 dos 50 specs fixam o viewport e ainda rodam nos dois projetos · ANALISAR · PRIORIZADO · → ARQUITETURA

- O config roda tudo em `Desktop Chrome` **e** `Pixel 7` (`playwright.config.ts:111–115`). Um spec com
  `setViewportSize`/`test.use({viewport})` roda duas vezes no mesmo tamanho, mudando só toque e
  user-agent (ex.: `focus-to-title` força 390px no desktop; `pages-desktop-width` força 1440px no Pixel).
- Dobra o tempo sem intenção declarada, e o nome do projeto engana no relatório.
- Ou o spec escolhe o projeto (`test.skip(project !== …)`), ou o viewport sai do spec. Liga-se ao TF-03.

#### TF-44b — `focus-none` passa em silêncio quando o controle não existe · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA

- Aba, switch e dispensa de alerta caem em `annotations.push({type: "skip"})` se não estiverem na tela —
  o teste fica verde.
- O comentário diz que a dispensa "chega na PR-C — até lá…"; a PR-C saiu em 29/08.
- Não medido quais ramos são pulados hoje. Uma guarda de "zero anel" deveria ir buscar o controle (outra
  rota, abrir o formulário) em vez de anotar a ausência.

#### TF-44c — `v0-grupo0` é medição rodando como regressão · ANALISAR · PRIORIZADO (baixo)

- Grava prints em `specs/016-…/evidencias/v0`, escreve no console, usa `waitForTimeout(1500)` e só afirma
  "nenhum 5xx". Sem o interruptor `PORTE_SCREENSHOTS`, roda no CI todo dia gravando imagens. Classe do
  TF-10a.

#### TF-44d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `deep-links.spec.ts:28` diz "nunca `.first()`"; a linha 102 usa `.first()`.
- `shell.spec.ts:32` depende de o navegador do teste preferir tema claro, sem declarar.
- `focus-to-title` cobre troca de aba, não **remontagem** (girar o celular) — o caso do TF-21d.

**Decisão do dono (2026-12-07)** — como sugerido:
- **44a · PRIORIZADO · → ARQUITETURA** (com o TF-03): o tamanho de tela é escolhido pelo **projeto** do Playwright,
  nunca dentro do spec; spec que só faz sentido num formato declara o projeto em que roda. Lint proíbe
  `setViewportSize`/`test.use({ viewport })` fora da configuração, salvo exceção escrita (ex.: giro de tela).
- **44b · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA** (família "o teste que passa sem testar"): o `focus-none` vai
  buscar cada controle (abre a rota ou o formulário onde ele existe) e **falha** se não achar. Regra geral: nenhum teste
  do CI transforma "não achei" em "pulado".
- **44c · PRIORIZADO (baixo)**: o `v0-grupo0` sai do CI — vai para as medições ligadas por interruptor explícito (como
  os `porte-screenshots-*`, TF-10a), ou é apagado se a evidência já está guardada.
- **44d · PRIORIZADO (baixo)**: o `.first()` do `deep-links` coerente com a regra do próprio arquivo; o `shell` fixa o
  tema; o `focus-to-title` ganha o caso de remontagem (giro de tela, TF-21d).


### TF-45 — `tests/e2e/` grupo 3: Calculadora · PRIORIZADO · → ARQUITETURA

**Origem**: leitura de `calculator`, `calculator-layout`, `category-picker`, `marketplace-premium`,
`shopee-profile-volumoso` e `waste-removal`; contagem dos valores em R$ literais em `tests/e2e` e
`tests/homologacao` (2026-12-01).

**Como está** (para não redescobrir):
- `calculator` (739): vetor canônico (custo R$ 27,55 / varejo 41,33 / atacado 35,82); rolo de peso zero dá
  erro amigável; offline com SW, logado e deslogado; falha ao atualizar o catálogo vira aviso que não
  bloqueia; 390px sem transbordo; vários canais; selos; seletor de categoria como campo; chave
  "Incluir marketplaces"; outros custos itemizados.
- `calculator-layout` (522): geometria do desktop, cartão de preço com preço de seis dígitos, bloco da
  máquina, legenda do frete Shopee, rodapé do 019 (+ bloco de evidência atrás de `PORTE_SCREENSHOTS`).
- `category-picker` (142): a lista não parece 2º campo; contador com o total real; árvore nasce recolhida.
- `marketplace-premium` (180): grátis nunca obtém número de canal (nem por deep-link); campo de taxa
  escondido não cobra; gate em largura inteira a 1440px.
- `shopee-profile-volumoso` (187): números "produzidos rodando o pricing-core, nunca chutados".
- `waste-removal` (230): semeia pelo backend documentos que a UI de hoje não produz e prova que seguem
  legíveis — o melhor tipo de e2e do grupo.

#### TF-45a — O teste diz "sem convite Premium" e a tela tem dois · OBRIGATÓRIA · PRIORIZADO

- `calculator.spec.ts:136–172` ("no save/export, no paywall") afirma zero
  `getByRole("button", {name: /salvar|exportar|assinar|premium|upgrade|desbloquear/i})` para o deslogado.
- `teaser-sweep.spec.ts:85` prova que a mesma tela tem **2 links** "Assinar Premium", por desenho.
- O teste passa só porque procura **botão**; o nome e o comentário afirmam uma propriedade que o produto
  não tem, e a asserção não protege nada. Ou passa a dizer a verdade (2 convites, nenhum salvar/exportar),
  ou se apoia no `teaser-sweep`.

#### TF-45b — Os preços da semente estão escritos à mão em 18 arquivos · ANALISAR · PRIORIZADO · (ARQ-02)

- "16,16"/"24,24" aparecem **66 vezes** em `tests/e2e` + `tests/homologacao` (64 valores em R$ literais).
- Cada mudança da semente reescreveu dezenas de asserções e deixou um comentário datado por linha
  ("016/PR-C homologação B1 — seed R$ 16,16").
- Um `fixtures/seed-prices.ts` único, conferido pelo pricing-core (como o `shopee-profile-volumoso` faz
  por fora), mantém o literal como oráculo independente — só que num lugar.

#### TF-45c — Comentários que se contradizem dentro do mesmo teste · ANALISAR · PRIORIZADO (baixo) · → ARQUITETURA

- `calculator.spec.ts:336`: "No backend runs in e2e (vite preview only)". Vinte linhas acima o mesmo teste
  explica que o abort existe **porque** agora há backend real; `:329` admite "the comment below predates
  that change".
- As linhas acumulam camadas datadas ("015/A11 …", "016/PR-C B1 …", "019/PR-F (T142, adoção) …") — é
  história; a regra `@doc` manda tirá-la da linha.

#### TF-45d — A ordem `route` antes do cadastro é armadilha resolvida à mão · ANALISAR · PRIORIZADO

- `calculator.spec.ts:213–221` e `:316–319` explicam a mesma lição: o `page.route` do catálogo precisa vir
  **antes** do cadastro, porque o cadastro já monta a Calculadora e **persiste** o catálogo servido.
- Um auxiliar (`withSeedCatalogOnly(page)`) tornaria a ordem estrutural. Liga-se ao TF-38a e à lição do
  hotfix A2/A3 ("a semente responde à primeira pintura").

#### TF-45e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `calculator.spec.ts` tem o próprio `signInThrowaway` (8ª cópia, TF-43b) e lê
  `backend/app/data/catalog.json` direto.
- `calculator-layout.spec.ts:424–425`: bloco `PORTE_SCREENSHOTS` (classe do TF-10a).
- Os cabeçalhos de `category-picker` e `marketplace-premium` guardam uma "correção de caminho do
  tasks.md" que não interessa a quem lê o teste.

**Decisão do dono (2026-12-07)** — como sugerido:
- **45a · OBRIGATÓRIA · PRIORIZADO** (famílias "o teste que passa sem testar" e "afirmação que envelhece"): o teste de
  `calculator.spec.ts:136–172` passa a afirmar a verdade (nenhum salvar/exportar para o deslogado) e a contagem de
  convites Premium fica só no `teaser-sweep`.
- **45b · PRIORIZADO · (ARQ-02)**: um arquivo único de preços esperados (`tests/support/seed-prices.ts`), com os números
  **escritos à mão** (oráculo independente do motor), e um teste rápido que confere que o pricing-core os produz; os 66
  literais dos 18 arquivos passam a importá-lo, e os comentários datados por linha somem.
- **45c · PRIORIZADO (baixo) · → ARQUITETURA**: comentários contraditórios e camadas datadas saem; o `repo-audit` passa
  a cobrir também os testes (regra `@doc`).
- **45d · PRIORIZADO**: auxiliar `withSeedCatalogOnly(page)` em `tests/support/` faz a interceptação do catálogo antes
  do cadastro — a ordem vira estrutural.
- **45e · PRIORIZADO (baixo)**: coberto pelo TF-43b (cadastro único) e pelo TF-44c (prints de porte fora da regressão);
  cabeçalhos com história do tasks.md saem.


### TF-46 — `tests/e2e/` grupo 4: Catálogo · PRIORIZADO · → ARQUITETURA

**Origem**: leitura de `catalog`, `catalog-recalculo`, `catalog-honest-error`, `catalog-table-name-visible`
e `a11r-catalogo-densidade`; conferência das cópias citadas contra `src/shared/i18n` e `src/` (2026-12-01).

**Como está** (para não redescobrir):
- `catalog` (247): ciclo premium completo (cadastro → CLI → filamento+impressora → a Calculadora se
  preenche, R$ 25,65 → Conta Premium → seletor offline); grátis/deslogado veem o vazio didático;
  mestre-detalhe a 1920/1280 troca a ficha sem rota.
- `catalog-recalculo` (495): "preço mudou / era X" → fixar/desfixar na ficha; nome duplicado vira
  "gancho (2)" **no servidor** (provado pela API); densidade 390/1024–1279/1280–1920; nenhum PUT de
  observação antes das referências resolverem (cenário 6) nem offline (cenário 7).
- `catalog-honest-error` (160): 13-B/13-C/13-D (erro honesto com cache `[]`) + N01 (erro de `/conta`
  empilhado a 360px, provado por mutação viva).
- `catalog-table-name-visible` (130): botão do nome na `tf-table` com largura > 40px e clicável nas 3 abas.
- `a11r-catalogo-densidade` (105): medição atrás de `PORTE_SCREENSHOTS` — corretamente desligada no CI.

#### TF-46a — A guarda 13-D não guarda mais nada · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA

- `catalog-honest-error.spec.ts:111` afirma a AUSÊNCIA de `/Nenhum filamento salvo ainda/` escrito à mão; o
  texto de hoje é "Nenhum filamento cadastrado" (`catalog.pt-br.ts:14`) — a regex nunca casa, o teste passa
  em qualquer caso.
- A propriedade "a tela não nega os itens depois de uma leitura que falhou" está sem proteção.
- Regra geral: asserção de ausência com texto literal fica vazia em silêncio quando o texto muda — usar a
  chave (`t.catalog.emptyFilamentsTitle`).

#### TF-46b — Ausência provada por relógio, e `console.log` esquecido · ANALISAR · PRIORIZADO · → ARQUITETURA

- 13-C: `waitForTimeout(4000)` e "sem erro", sem esperar antes um estado positivo (o teaser visível).
- 13-B/13-D: `waitForTimeout(3000/3500)` para o cache `[]` "ser gravado", em vez de esperar a resposta do
  GET.
- 4 `console.log` de depuração no arquivo (classe do TF-44c).
- As janelas de 1.500ms dos cenários 6 e 7 do `recalculo` são legítimas (provam que algo *não* acontece).

#### TF-46c — A prova do SC-305 provavelmente lê o elemento errado · OBRIGATÓRIA · PRIORIZADO

- `catalog.spec.ts:115`: `getByText("R$ 25,65").first()`. O próprio arquivo (linhas 156–161) explica que o
  `price-hero` quebra em spans e `getByText` não o enxerga — o `.first()` casa outro elemento
  (provavelmente o líquido do canal).
- As linhas 162 e 201 fazem certo (`getByTestId("price-hero").toContainText`).

#### TF-46d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Comentários do `recalculo` citam nomes antigos (`catalogo-page.tsx`, `produto-page.tsx`, `CatalogoPage` —
  linhas 110, 171, 248, 432; também `deep-links:160`, `scenarios-manage:9`) e linha errada
  (`use-catalog.ts:120`; o `isLoading` está na 114) — evidência do TF-11c.
- `catalog.spec.ts:188` e `bom.spec.ts:183` escrevem à mão `["15,99", "12,99", "155,88"]` — evidência do
  TF-38b (o `billing.spec` usa as chaves).
- O N01 (geometria de `/conta`) mora num arquivo chamado "catalog-honest-error", e o cabeçalho do arquivo é
  diário de homologação (regra `@doc`).
- Cenário 6 apaga chaves do IndexedDB conhecendo o banco interno do `idb-keyval` e os prefixos do
  `catalog-cache.ts`.
- Cenário 3c afirma só "≠ preço anterior", não o preço recalculado esperado.

**Decisão do dono (2026-12-07)** — como sugerido:
- **46a · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA**: o 13-D afirma a ausência pela **chave** do texto
  (`messages.catalog…`), não pelo texto digitado, e é provado por mutação (quebrar o código e ver o vermelho). Regra
  geral, com guarda de lint nos testes: toda checagem de ausência de texto usa a chave do catálogo de mensagens.
- **46b · PRIORIZADO · → ARQUITETURA** (família "esperar o fato, não o relógio", com o TF-43a): 13-B/13-C/13-D esperam
  um estado positivo (resposta do GET, teaser visível) antes de afirmar ausência; os 4 `console.log` saem.
  `waitForTimeout` proibido nos testes salvo exceção escrita ("janela de ausência", como os cenários 6 e 7 do
  `recalculo`).
- **46c · OBRIGATÓRIA · PRIORIZADO**: a prova do SC-305 (`catalog.spec.ts:115`) lê o `price-hero` pelo
  `getByTestId` e é provada por mutação. Regra: checagem de dinheiro nunca usa `getByText(...).first()`.
- **46d · PRIORIZADO (baixo)**: comentários com nomes antigos e linhas erradas corrigidos; preço do plano pelo TF-38b;
  o N01 vai para um arquivo da Conta e o cabeçalho-diário sai; o cenário 6 usa um auxiliar `clearPersistedCache(page)`
  (o persistidor 1b muda o interno de qualquer jeito); o cenário 3c afirma o preço recalculado esperado.


### TF-47 — `tests/e2e/` grupo 5: Kits e Simulações · PRIORIZADO

**Origem**: leitura de `bom`, `kits-save`, `scenarios` e `scenarios-manage` (2026-12-01).

**Como está** (para não redescobrir):
- `bom` (232): kit de 3 linhas com total ao vivo (16,16 → 64,64 → 85,14 → 64,64); T118 barra do total não
  fica atrás da TabBar a 390/412px (caixas, com pré-condição de rolagem); T042 coluna a 1920 / sticky a
  1279; deslogado vê o vazio didático e um único CTA.
- `kits-save` (195): salvar materializa a peça avulsa e diz isso; mesmo nome referencia, sem duplicar;
  reabrir recalcula; apagar o produto degrada a linha para "(avulsa)" sem afirmar remoção.
- `scenarios` (347): 2xx real e configuração restaurada a 390px com nome de 120 caracteres; leitura offline
  pelo cache, salvar offline falha honesto; sair apaga a chave do IndexedDB e a 2ª conta vê lista vazia;
  R5 (máscara de milhar na reabertura).
- `scenarios-manage` (451): D3 (25,65 → 42,15), D6 (último valor conhecido, editável), cópia independente
  nos dois sentidos, renomear/editar/buscar/apagar, lapso só-leitura → nova concessão restaura.

#### TF-47a — Dois testes afirmam mais do que conferem · OBRIGATÓRIA · PRIORIZADO

- `kits-save.spec.ts:181` — "a FREE account cannot save a kit — and nothing is materialized": só confere o
  botão desabilitado; nunca olha o catálogo, e o "servidor é a fronteira (SC-1903)" do comentário não é
  testado aqui.
- `bom.spec.ts:195–198` — "no premium wall appears anywhere on this page": confere só o título do teaser de
  Kits; "a REAL price renders" aceita qualquer `R$ <dígito>`, inclusive `R$ 0,00`.
- Classe do TF-45a.

#### TF-47b — Simulações fogem da faixa 1024–1279 por uma razão que envelheceu · ANALISAR · PRIORIZADO

- `scenarios.spec.ts:29–33` e `scenarios-manage.spec.ts:38–43` fixam 900px porque a 1024 o
  `createFilamentAndPrinter` "achou 'PLA Azul' OCULTO" ("achado real, mas de OUTRA fatia").
- É o defeito do botão de largura zero que `catalog-table-name-visible` guarda hoje — corrigido no T099.
- As cópias de `itemVisible`/`openCatalogItem` só conhecem o corte de 1280; a faixa `tf-table` ficou fora
  de todo fluxo de Kits e Simulações.

#### TF-47c — Regra de teste caducada: "nunca `goto` em link de 2 segmentos" · PRIORIZADO (coberto pelo TF-24g)

- `scenarios.spec.ts:16–17` e `scenarios-manage.spec.ts:11–12` proíbem `page.goto` em link de 2 segmentos
  (armadilha `base:'./'`). Resolvida no 016/T072-A4; o `deep-links.spec` (TF-44) já faz GET a frio nessas
  URLs.
- A regra obriga caminhos longos de clique para chegar à tela.

#### TF-47d — Ausência de preço provada por texto literal · OBRIGATÓRIA · PRIORIZADO

- "R$ 16,16" 10× em `scenarios*` + 4× em `kits-save`, além de 25,65/42,15/64,64/85,14 (TF-45b).
- A prova D3 (`scenarios-manage.spec.ts:194`, `getByText("R$ 25,65").toHaveCount(0)`) é ausência por texto;
  pelo TF-46c o `price-hero` não é lido por `getByText` — "o preço velho sumiu" fica provado só nos
  elementos que têm o valor num único nó de texto.

#### TF-47e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Cabeçalho do `scenarios-manage` (linhas 14–27) é a história dos defeitos #1/#2/#3 e do diagnóstico errado
  — lição boa, lugar errado (regra `@doc`).
- `scenarios-manage.spec.ts:39` cita "(linha 85)".
- O teste de sair lê o IndexedDB interno do Firebase (`firebaseLocalStorageDb`).
- `bom.spec.ts:19` ainda diz "Persistence e2e lands in PR-B".

**Decisão do dono (2026-12-07)** — como sugerido:
- **47a · OBRIGATÓRIA · PRIORIZADO**: o teste do gratuito (`kits-save.spec.ts:181`) chama a API de salvar kit direto,
  espera **403** e confere que a contagem de produtos não mudou; o "preço real" do `bom.spec.ts:195–198` afirma o valor
  esperado (arquivo único do TF-45b), nunca um padrão que aceita `R$ 0,00`.
- **47b · PRIORIZADO**: o desvio de 900px sai (o defeito do botão de largura zero foi corrigido no T099 e tem guarda
  própria); os auxiliares únicos de `tests/support` (TF-43b) conhecem as três faixas, e o tamanho vem do projeto
  (TF-44a) — a faixa 1024–1279 passa a ser exercitada nos fluxos de Kits e Simulações.
- **47c**: coberto pelo TF-24g (revisar a regra "nunca `page.goto`").
- **47d · OBRIGATÓRIA · PRIORIZADO**: a prova do D3 (`scenarios-manage.spec.ts:194`) lê o `price-hero` pelo
  `getByTestId` e afirma o valor novo (R$ 42,15); literais pelo TF-45b; mesma regra do TF-46c.
- **47e · PRIORIZADO (baixo)**: cabeçalho-história sai (regra `@doc`), sem "(linha 85)", o teste de sair usa um
  auxiliar de `tests/support` em vez do IndexedDB interno do Firebase, comentário velho do `bom.spec.ts` sai.


### TF-48 — `tests/e2e/` grupo 6: Histórico e orçamento · PRIORIZADO

**Origem**: leitura de `history-export`, `history-manage`, `history-offline`, `history-signout-queue` e
`quote-builder`; conferência dos prefixos de chave do IndexedDB no `src` (2026-12-01).

**Como está** (para não redescobrir):
- `history-export` (177): PDF de ponta a ponta (`%PDF-`, nome do servidor); padrão
  `includeCostBreakdown=false`, opt-in volta desligado; lapso pausa com motivo; offline desabilita com
  motivo. O cabeçalho diz o que a camada NÃO prova e por quê.
- `history-manage` (285): T119 (rótulo de 120 sem espaço não transborda), T120 (o congelado herda a recusa
  da Calcular), SC-502 (apagar a origem tira só o link), lapso congela escrita e não leitura, T035
  (mestre-detalhe a 1440, reload mantém `?snapshot=`).
- `history-offline` (83): pendente → sobrevive ao reload → sincroniza, com o mesmo valor em cada etapa.
- `history-signout-queue` (102): 403 na sincronização oferece Tentar novamente/Descartar; sair com fila
  cheia passa pela guarda.
- `quote-builder` (440): total comparado com `computeQuote` rodado no teste sobre a resposta real do POST
  (o modelo que o TF-45b pede); desconto até o piso avisa e não bloqueia; offline não enfileira; 1 POST
  ao reconectar.

#### TF-48a — A espera do "Salvo" está copiada, não estrutural · ANALISAR · PRIORIZADO

- `recordFromCalculator` (`history-helpers.ts:91`) clica em salvar e volta sem esperar o "Salvo".
- `history-export` criou o próprio `recordAndWaitSaved`; `history-manage` repete `await expect(saved)` 4×,
  cada uma com o comentário "assentar antes de navegar". O T119 registra que a omissão deu falha só na 1ª
  tentativa.
- `recordFromCalculator(page, { espera: "salvo" | "pendente" })` torna a armadilha estrutural.

#### TF-48b — Três testes afirmam mais do que conferem · OBRIGATÓRIA · PRIORIZADO

- `history-signout-queue.spec.ts:96–101` — "never leaked into the next session": só confere teaser visível
  e "Salvar" ausente; não lê `history:outbox:{uid}` nem entra com outra conta (o `scenarios.spec` faz isso
  para as simulações).
- `history-manage.spec.ts:232/241/249` — "the record intact the whole time" com `getByText(/R\$/).first()`
  (qualquer valor); não compara antes/depois como o `history-offline` faz.
- `quote-builder.spec.ts:291–307` compara o primeiro `R$` da página antes/depois de renomear — a ≥1280px é
  o card da lista, não necessariamente o total do documento (classe do TF-46c).
- Classe do TF-45a / TF-47a.

#### TF-48c — A regra "nunca abrir `?snapshot=` a frio" é desmentida no mesmo arquivo · ANALISAR · PRIORIZADO

- `history-manage.spec.ts:24–27` e `history-export.spec.ts:40–41`: abrir `?snapshot=` a frio "corre contra
  a carga da sessão".
- O T035 (`history-manage.spec.ts:281–284`) dá reload nessa URL e afirma que o registro reabre.
- Ou a corrida existe e o T035 é instável, ou a regra caducou (TF-47c).

#### TF-48d — IndexedDB lido à mão; uma leitura pode ficar vazia sem aviso · ANALISAR · PRIORIZADO

- `catalog-recalculo`, `scenarios` e `quote-builder` abrem `keyval-store`/`keyval` e copiam os formatos de
  chave do `src` (`history:outbox:` — `outbox.ts:28`; `catalog:…:` — `catalog-cache.ts:18`; `scenarios:` —
  `scenario-cache.ts:18`).
- `quote-builder.spec.ts:339–378`: se o prefixo mudar, o laço roda zero vezes e "fila vazia" passa sem ter
  lido nada.
- Exportar os construtores de chave e ter um auxiliar de e2e único.

#### TF-48e — Comentários que se contradizem ou erram · ANALISAR · PRIORIZADO (baixo)

- `history-manage.spec.ts:114–115` ("o slot padrão de 100% dos usuários nasce em Mercado Livre") contra
  `:126–131` do mesmo teste ("o padrão virou AMAZON") — classe do TF-45c.
- `quote-builder.spec.ts:278–279`: "o padrão do projeto Playwright já é ≥1280px" — falso no projeto
  `mobile` (Pixel 7); no `chromium` é exatamente 1280.
- `quote-builder.spec.ts:67–70` cita `field.tsx:76` e documenta o sufixo " opcional" no nome acessível
  (evidência do TF-41d).

#### TF-48f — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `history-export.spec.ts:59`: `t.history.quotedAt.split("{")[0]` (TF-40b).
- Localizadores por classe CSS (`.tf-historico__money strong`, `__channel`, `__link`) em vez de `testid`.
- `/1 registro/` escrito à mão.

**Decisão do dono (2026-12-07)** — como sugerido:
- **48a · PRIORIZADO**: `recordFromCalculator(page, { espera: "salvo" | "pendente" })` não volta antes do estado pedido;
  o `recordAndWaitSaved` e as 4 esperas copiadas do `history-manage` somem.
- **48b · OBRIGATÓRIA · PRIORIZADO**: o "nunca vaza para a próxima sessão" (`history-signout-queue.spec.ts:96–101`)
  lê a fila guardada da conta A depois de sair e entra com a conta B, que não pode ver nada da A (promessa de
  privacidade, como o `scenarios.spec` já faz); o "registro intacto" (`history-manage`) e o "total não muda ao
  renomear" (`quote-builder`) guardam o valor exato antes e comparam depois, no elemento exato (regra do TF-46c).
- **48c · PRIORIZADO**: decidir medindo — o T035 roda repetidas vezes (ex.: `--repeat-each=20`). Estável → a regra
  "nunca abrir `?snapshot=` a frio" sai (com o TF-24g); instável → é defeito do produto (link direto de orçamento
  falhando) e a correção vai no app, não no teste.
- **48d · PRIORIZADO**: um auxiliar único em `tests/support` que **importa** os construtores de chave do código (não
  copia formatos) e **falha** se não achar o armazenamento esperado, em vez de devolver "vazio"; acompanha a troca para o
  persistidor 1b.
- **48e · PRIORIZADO (baixo)**: comentários contraditórios e errados corrigidos.
- **48f · PRIORIZADO (baixo)**: o corte no `{` some com o `format()` (TF-40b); localizar por `testid`, não por classe
  CSS; "1 registro" pelo catálogo de mensagens.


### TF-49 — `tests/e2e/` grupo 7: cobrança e premium · PRIORIZADO · → ARQUITETURA

**Origem**: leitura de `billing`, `billing-lifecycle`, `billing-teasers`, `billing-offer-geometry` e
`premium-sem-parede` (2026-12-01).

**Como está** (para não redescobrir):
- `billing` (311): deslogado → login; oferta com preços exatos, sem "de/por", anual pré-marcado; o
  pagamento do stub concede sem novo login; volta do checkout "confirmando" → "sucesso"; webhook ×3 concede
  uma vez; abandono sem premium fantasma, 2ª tentativa com a cópia do 409; assinatura forjada → 401.
- `billing-lifecycle` (268): cancelar mantém até o fim do período (sem transbordo a 390, `expect.poll`);
  expirado congela; recusa mostra a carência com o selo Premium; recuperação limpa o aviso. Afirma as
  ausências que importam.
- `billing-teasers` (120): a linha de preço vem da própria `teaserPriceLine()`; CTA abre a oferta; estorno
  derruba na hora; rotas do Play 404 no servidor real.
- `billing-offer-geometry` (41): radio compacto (≤ 28px, quase quadrado), limites tirados do defeito medido.
- `premium-sem-parede` (329): grátis/deslogado/vencido com zero escrita de API (todas contadas por
  `page.route`, incluindo `requestSubmit` programático) e zero outbox; `<fieldset disabled>`; um convite
  fora do fieldset; vencido vê itens e "Reative".

#### TF-49a — A cobrança roda só no chromium, em série e em ordem, por um atalho do stub que já tem substituto · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA

- `billing.spec.ts:11–28`: os testes de webhook dependem do `_fallback_authorized_payment` do stub ("a
  única assinatura pendente do banco") — daí `serial`, ordem fixa (abandono por último) e um só projeto; o
  `lifecycle` herda a restrição.
- O stub já aceita registro explícito (`_test/payments` com `preapprovalId`), usado por `lifecycle` e
  `teasers`. Migrar flip/flip-ui/once para o registro explícito deixa o atalho, a ordem e provavelmente o
  "só chromium" saírem.
- O motivo do pulo foi copiado para testes que não fazem checkout (teasers de exibição; o 404 do Play, que
  é só API).

- **Evidência (grupo 8 do e2e, 2026-12-01)**: o "mobile da Conta" que o `billing.spec` delega ao
  `a11y-overflow` mede só a Conta de uma conta grátis, com `/api/v1/me` simulado; os estados pagos
  (ativo/cancelado/carência/pausado) só existem nos specs de cobrança chromium-only — a 390px, só o "ativo"
  é medido, dentro do teste de cancelar.

#### TF-49b — Três testes afirmam o que não conferem · OBRIGATÓRIA · PRIORIZADO

- `billing-lifecycle.spec.ts:245` — "o cancelamento é idempotente pela rota, sem tocar o ledger": confere o
  botão sumido e `/health` 200; nenhuma das duas coisas do título (o comentário admite que é do pytest).
- `billing-teasers.spec.ts:16` — "os quatro teasers acesos": o laço cobre 2 rotas; o parâmetro `abrir` é
  sempre `null`.
- `billing.spec.ts:49–57` — "the CTA's only reachable door today" e "os teasers não consomem o CTA ainda
  (T031/T032, abertas)": a PR-C acendeu os teasers; `billing-teasers` e `billing-offer-geometry` chegam à
  oferta pelo teaser.
- Classe do TF-45a / TF-47a / TF-48b.

#### TF-49c — A guarda de "de/por" depende de um número derivado escrito à mão · ANALISAR · PRIORIZADO

- `billing.spec.ts:81` confere a ausência de `/191,88/` (= 12 × 15,99). Se o preço mensal mudar, a guarda
  fica vazia (classe do TF-46a).
- Sem constante de preço (o preço só existe como texto de i18n, TF-38b), não há de onde derivar.

#### TF-49d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `premium-sem-parede.spec.ts:46–81` (`entradasNoOutbox`), 4º leitor do outbox, devolve 0 em qualquer erro —
  falha de leitura vira "fila vazia" (TF-48d).
- `billing-lifecycle.spec.ts:159`: `tb.cancelDone.split("{data}")[0]` em `RegExp` sem escapar (TF-40b).
- `premium-sem-parede.spec.ts:243`: literal `"Premium pausado"` em vez de `messages.account.planLapsed`.
- Comentários do `lifecycle` alternam com e sem acento ("nao", "e").
- O cabeçalho do `billing.spec` delega o mobile da Conta ao `a11y-overflow.spec.ts` (conferir no grupo 8).

**Decisão do dono (2026-12-07)** — como sugerido:
- **49a · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA** (família "isolamento de dados de teste"): todos os testes de
  cobrança usam o registro explícito do stub (`_test/payments` com `preapprovalId`) e o atalho
  `_fallback_authorized_payment` sai do stub; com isso saem o `serial`, a ordem fixa e o "só chromium" — a cobrança
  roda nos dois projetos. Entram as medições de layout dos 4 estados pagos da Conta (ativo, cancelado, carência,
  pausado) a 390px. O motivo do pulo deixa de ser copiado para testes que não fazem checkout.
- **49b · OBRIGATÓRIA · PRIORIZADO**: o título do teste de cancelar (`billing-lifecycle.spec.ts:245`) passa a dizer o
  que ele confere, e a idempotência sem tocar o ledger fica com o pytest; o laço do `billing-teasers` cobre os 4
  teasers; o comentário velho do `billing.spec.ts:49–57` sai.
- **49c · PRIORIZADO**: o valor do falso "de/por" é derivado no teste (12 × o mensal da rota de planos do TF-38b), nunca
  `191,88` à mão.
- **49d · PRIORIZADO (baixo)**: `entradasNoOutbox` vai para o auxiliar único que falha (TF-48d); o corte no `{data}`
  some com o `format()` (TF-40b); "Premium pausado" pela chave `messages.account.planLapsed`; acentos nos comentários.


### TF-50 — `tests/e2e/` grupo 8: geometria e a11y · PRIORIZADO

**Origem**: leitura de `a11y-overflow`, `a11y-targets-contrast`, `a5-a6-geometry` e `overflow-geometria`
(2026-12-01).

**Como está** (para não redescobrir):
- `a11y-overflow` (234): sem transbordo a 360 nos dois temas (`/calcular` com valores gigantes, `/sign-in`,
  404, e `/catalogo`/`/historico`/`/conta` logado); preço de seis dígitos não quebra no meio (linhas pelo
  `Range`) nem rola dentro do cartão, a 360 e 390, com guarda de não-vacuidade.
- `a11y-targets-contrast` (279): alvos ≥ 44px; contraste ≥ 4,5:1 de status, texto e esmaecido nos dois
  fundos e temas; o aviso offline sobre a tinta composta; o botão fantasma onde renderiza; declara por que
  não mede desabilitados.
- `a5-a6-geometry` (384): A5 (36/14,4/18px e a regra de proporção), A5-c (altura da barra do kit
  invariante até 2.423.975,76), A6 (ⓘ 28×28 de glifo, ≥ 44×44 por `elementFromPoint`) — cada guarda com
  mutação viva que precisa derrubá-la.
- `overflow-geometria` (128): Calculadora (nome de 300 caracteres sem espaço) e abas públicas em 10
  larguras, com o par 599/600 do corte do rail.

#### TF-50a — `overflow-geometria` mede nós de texto mas só os usa na mensagem de erro · OBRIGATÓRIA · PRIORIZADO

- O cabeçalho (linhas 16–19) apresenta como diferencial "mede NÓS DE TEXTO por `Range`" (o texto que pinta
  fora da caixa sem alargá-la).
- `culpados` só aparece na mensagem; a asserção é `scrollWidth - clientWidth ≤ 1`. Texto cortado dentro de
  um contêiner `overflow: hidden` aparece em `culpados` e o teste passa.
- Ou `expect(culpados).toEqual([])`, ou o cabeçalho para de prometer.

#### TF-50b — A Conta é medida sobre backend simulado, por um motivo que não vale mais · ANALISAR · PRIORIZADO

- `a11y-overflow.spec.ts:209–219`: "No backend runs in the e2e harness" + simulação de `/api/v1/me`, dizendo
  que isso "proves the transport→/me→identity wire" (comentário velho do TF-45c; simular não prova o fio).
- É o caso para o qual o `billing.spec` delega o mobile da Conta — mede só a conta grátis (ver evidência no
  TF-49a).

#### TF-50c — Esperas fixas depois de trocar a largura · ANALISAR · PRIORIZADO (baixo)

- `overflow-geometria`: `waitForTimeout(150)` após cada `setViewportSize` (10 larguras × 5 rotas); o
  `billing-lifecycle.spec.ts:128–144` documenta o `467 contra 390` intermitente dessa leitura única e usa
  `expect.poll`.
- Também `waitForTimeout(200)` e `waitForLoadState("networkidle").catch(() => undefined)`.

#### TF-50d — Contraste do botão fantasma descarta o alfa · ANALISAR · PRIORIZADO (baixo)

- O aviso offline compõe a tinta translúcida sobre o fundo; o botão fantasma sobe até o primeiro fundo "não
  transparente" e o lê com `parseRgb`, que descarta o alfa — uma tinta de 16% seria medida como cor cheia.

#### TF-50e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `a11y-targets-contrast.spec.ts:101` comenta "4 nav items" (hoje 5, com Kits); o `≥` esconde.
- `a11y-overflow.spec.ts:226` cita o EmptyState "Catálogo em breve", que não existe mais.
- Laço de um só elemento em `a11y-targets-contrast.spec.ts:251` (resto da metade removida).
- `console.log` em `a5-a6-geometry.spec.ts:272`.
- `fillSixDigitPrice` copiado do `calculator-layout`; mais uma cópia de `signUpThrowaway` no `a11y-overflow`.
- Rótulos `/^Nome do custo$/` e `/^Valor$/` escritos à mão.
- Os testes de contraste não fixam a largura e rodam nos dois projetos (TF-44a).

**Decisão do dono (2026-12-08)** — como sugerido:
- **50a · OBRIGATÓRIA · PRIORIZADO**: a lista de culpados reprova (`expect(culpados).toEqual([])`), provado por
  mutação (texto cortado de propósito dentro de `overflow: hidden` → vermelho).
- **50b · PRIORIZADO**: a Conta é medida com o backend real; sai a simulação de `/api/v1/me` e o comentário velho. Os
  estados pagos em 390 px ficam no TF-49a.
- **50c · PRIORIZADO (baixo)**: `expect.poll` no lugar das esperas fixas (regra "esperar o fato", TF-46b).
- **50d · PRIORIZADO (baixo)**: a conta de contraste única do `tests/support`, que compõe o alfa (TF-43b).
- **50e · PRIORIZADO (baixo)**: comentários, laço de um elemento, `console.log`, cópias (TF-43b), rótulos por chave,
  contraste com projeto fixo (TF-44a).


### TF-51 — `tests/e2e/` grupo 9: `porte-*` · PRIORIZADO

**Origem**: leitura dos 9 specs `porte-*`, do `medidas-baseline.json` e de quem o escreve; busca de
`stoppedPrice` em `src` e `tests` (2026-12-01).

**Como está** (para não redescobrir):
- `porte-screenshots` (PR-A) e `-pr-b` … `-pr-f`: prints 1:1 nos dois temas + caixas medidas, gravados em
  `specs/019-porte-design/evidencias/pr-*/`; só com `PORTE_SCREENSHOTS=1` (~100 `expect` fora do CI).
- `porte-baseline-pr-f`: grava o `medidas-baseline.json` (sob demanda).
- `porte-pr-f-t093`: roda no CI (chromium) comparando com aquele JSON.
- `porte-medidas`: roda no CI (dois projetos) — contraste do `Frozen`, densidade do `Plist`, rótulo da
  TabBar a 10px com ≥ 7px de respiro. Seu `contrastOf` compõe as camadas translúcidas (o instrumento certo
  que falta no TF-50d).

#### TF-51a — Um teste do CI compara contra um arquivo que a evidência sob demanda reescreve · OBRIGATÓRIA · PRIORIZADO

- `porte-pr-f-t093.spec.ts:21–30` lê `specs/…/pr-f/baseline-mobile/medidas-baseline.json` como oráculo;
  quem o escreve é `porte-baseline-pr-f.spec.ts:59–66`, sob `PORTE_SCREENSHOTS=1`, **mesclando** as medidas
  de hoje sobre as antigas. Regerar a evidência transforma o "antes" no "depois", e a guarda passa a
  comparar o produto consigo mesmo.
- A parte de desktop usa `if (baselineRatio !== undefined)` (linha 126): chave ausente, asserção não roda.
- Era aceite da fatia (antes × depois) e virou regressão permanente com o oráculo congelado em `specs/`;
  uma mudança de desenho intencional derruba o teste sem apontar decisão nenhuma.

#### TF-51b — O estado "parado" do produto só é exercitado fora do CI · OBRIGATÓRIA · PRIORIZADO (com o TF-40a)

- O único lugar que leva um produto a "parado" (apagar o filamento) é `porte-screenshots-pr-d.spec.ts:424–429`,
  sob `PORTE_SCREENSHOTS=1`. Nenhum teste de unidade ou de e2e do CI cita `stoppedPrice`.
- A explicação (`stoppedTitle`/`stoppedBody`) e a ação (`chooseAnotherFilament`) não têm tela — ver a
  correção no TF-40a.

#### TF-51c — `porte-medidas` mede marcação injetada por um motivo que já passou · ANALISAR · PRIORIZADO

- O comentário (linhas 11–12) diz que "nenhuma tela monta Frozen/Plist antes da PR-B/PR-D" e injeta HTML
  copiado da prancheta. As duas PRs estão mergeadas: o `Frozen` real existe (`catalog-form-frozen`) e a
  lista real usa `tf-plist` montada à mão (TF-41b).
- O teste mede uma 3ª cópia manual da marcação do DS, não o que vai ao vendedor; o contraste da dica real
  dentro do formulário congelado não é medido em lugar nenhum (`premium-sem-parede` só confere opacidade).

#### TF-51d — Evidência versionada que se sobrescreve · ANALISAR · PRIORIZADO (baixo)

- Os 7 specs sob demanda gravam dentro de `specs/` (versionado); rodá-los de novo reescreve a evidência
  histórica de uma fatia já homologada.
- Cópias de `setTheme`, `shot()` e da conta de contraste — ver evidência no TF-43b.

**Decisão do dono (2026-12-08)** — como sugerido:
- **51a · OBRIGATÓRIA · PRIORIZADO** (família "o teste que passa sem testar"): a guarda T093 deixa de comparar com o
  `medidas-baseline.json` e afirma a REGRA que a fatia queria (proporção/limite), com o valor escrito em `tests/`;
  nada sob demanda escreve nesse valor; medida ausente reprova (sai o `if (baselineRatio !== undefined)`).
- **51b · OBRIGATÓRIA · PRIORIZADO (com o TF-40a)**: entregue a tela do "parado", um e2e do CI faz o caminho real
  (apagar o filamento) e afirma explicação e ação; um teste de unidade cobre o cálculo que devolve `stoppedPrice`.
- **51c · PRIORIZADO**: `porte-medidas` mede os componentes reais (`Frozen` do catálogo, `Plist` após o TF-41b); sai
  a marcação injetada e o comentário velho; entra o contraste da dica real no formulário congelado.
- **51d · PRIORIZADO (baixo)**: evidência sob demanda grava em pasta própria (datada ou fora do versionamento) e
  nunca sobrescreve a de fatia homologada; cópias de auxiliares saem pelo TF-43b.


### TF-52 — `tests/homologacao/` grupo A: a infraestrutura · PRIORIZADO

**Origem**: leitura de `playwright.homolog.config.ts`, `global-setup.ts`, `_harness.ts`, `_leigo.ts` e
`_diagnostico.spec.ts`; busca dos chamadores de `focoInvisivel` e de `fatorEsperado`; listagem de
`docs/homologacao/automatizada/resultados/` (2026-12-01).

**Como está** (para não redescobrir):
- Suíte **separada** do e2e: `playwright.homolog.config.ts` estende a base, `testDir: ./tests/homologacao`,
  `retries: 0`, timeout de 240 s, um projeto (`homolog`, Desktop Chrome). Sem script no `package.json` e
  sem job no CI: roda à mão.
- `_harness.ts` (706 linhas): `defeito()`/`executado()` gravam JSONL por worker em
  `docs/homologacao/automatizada/resultados/`; `premium()` espera o `active` do servidor; medidores de
  transbordo nos 2 eixos, culpados por `Range`, contraste com alfa composto, foco visível, alvos de 24/44 px
  (contando o `::after`), vazamento técnico, tela branca, campo sem rótulo; `varreduraDeSaude()` junta todos.
- `_leigo.ts` (255): 13 erros de unidade plausíveis, 15 formatos de número, 11 de tempo, 6 personas.
- **Elogio**: o `_leigo` pergunta "**avisou?**" e não "quebrou?" — um preço 1000× errado entregue em
  silêncio é o pior defeito do produto e nenhuma asserção de tipo o encontra; o harness registra em vez de
  parar (`expect.soft` + `defeito`); os medidores guardam a história dos próprios falsos positivos.

#### TF-52a — O medidor de foco registra a decisão do dono como defeito · OBRIGATÓRIA · PRIORIZADO

- `focoInvisivel()` (`_harness.ts:391`) mede a WCAG 2.4.7: elemento cujo estilo é idêntico com e sem foco.
  `cf-001-005-calculadora.spec.ts:387` (18 paradas) e `cf-011-048-shell-teasers-rotas.spec.ts:538`
  (8 paradas) registram cada um como `defeito` de severidade **média**.
- O dono decidiu **zero anel de foco** (exceção explícita à 2.4.7, 25/08, reafirmada 27/08); o
  `focus-none.spec` do e2e reprova se aparecer anel.
- As duas suítes se contradizem: o produto que obedece à decisão gera "defeitos" de foco a cada rodada, no
  relatório que o dono lê. Mesma família do TF-42b.

#### TF-52b — Resultados versionados, truncados pela metade · ANALISAR · PRIORIZADO

- O `global-setup.ts` apaga `defeitos-w{0..31}.jsonl` e `execucoes-w{0..31}.jsonl` porque estão
  versionados e "ressuscitariam defeitos já corrigidos".
- Ficam de fora `execucoes-pdf.jsonl` / `defeitos-pdf.jsonl` (escritos por
  `docs/homologacao/automatizada/scripts/pdf_geometria.py:36–37`; o primeiro já tem 37,6K) e o
  `playwright-raw.json`: acumulam entre rodadas — o problema que o próprio comentário descreve.
- Toda rodada reescreve arquivos versionados em `docs/` (mesma classe do TF-51d).

- **Evidência (grupo C, 2026-12-01)**: o oráculo morto tem um irmão — a persona P1 se declara "o
  caso-controle" (`_leigo.ts:179`) e nenhuma asserção a usa (TF-55b).

#### TF-52c — `_diagnostico.spec.ts` é rascunho rodando como spec · ANALISAR · PRIORIZADO (baixo)

- Está dentro do `testDir`: toda rodada da homologação o executa. Não afirma nada, só `console.log`, e
  entra na contagem do relatório.
- O 3º teste carrega a versão antiga dos "culpados" (só caixas), o furo que o `_harness` corrigiu com `Range`.

- **Evidência (grupo B1, 2026-12-01)**: `cf-010-canais.spec.ts:82` traz outro diagnóstico (`DIAGCANAL`)
  dentro de um spec de verdade — só `console.log`, roda a cada rodada.

#### TF-52d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `fatorEsperado` está declarado nas 13 entradas de `ERROS_DE_UNIDADE` e nunca é lido: o
  `estresse-leigo.spec.ts` mede o fator real e não o compara com o esperado — seria a prova de que o
  cenário exercita o erro que diz.
- `aplicarSubcenario` grava o tema com a chave `"precifica3d-theme"` e o formato interno do Zustand
  (`{state:{theme}, version:0}`) em vez de importar `THEME_STORAGE_KEY` de `theme-store.ts:13` (TF-39c).
- O comentário do `_leigo` cita `messages.pt-br.ts`, que hoje só agrega (1,4K); o texto dos campos vive em
  `messages/calculator.pt-br.ts`.
- Mais uma cópia de `signUp`, da conta de contraste (a correta) e do `Atomics.wait` — TF-43b.

**Decisão do dono (2026-12-08)** — como sugerido:
- **52a · OBRIGATÓRIA · PRIORIZADO**: o `focoInvisivel` sai da homologação (e das chamadas em `cf-001-005` e
  `cf-011-048`); a decisão "zero anel de foco" vive num lugar só (o DEC/ADR que a registra); o `focus-none` do e2e é a
  guarda única do foco.
- **52b · PRIORIZADO**: cada rodada grava numa pasta própria, fora do versionamento, que nasce vazia (sem lista de nomes
  a apagar — os `*-pdf.jsonl` e o `playwright-raw.json` deixam de acumular); o relatório entra em `docs/` só quando o
  dono fecha a rodada.
- **52c · PRIORIZADO (baixo)**: saem o `_diagnostico.spec.ts` e o `DIAGCANAL` do `cf-010-canais.spec.ts`.
- **52d · PRIORIZADO (baixo)**: `fatorEsperado` passa a ser comparado com o fator medido; a chave do tema é importada
  (`THEME_STORAGE_KEY`, TF-39c); comentário do `_leigo` corrigido; cópias pelo TF-43b.


### TF-53 — `tests/homologacao/` grupo B1: calculadora, Shopee/outbox e canais · PRIORIZADO

**Origem**: leitura de `cf-001-005-calculadora.spec.ts` (776), `cf-008-042-shopee-bandas-outbox.spec.ts`
(695) e `cf-010-canais.spec.ts` (595), conferida contra `machine-cost-fields.tsx`, `select.tsx`,
`category-picker.test.tsx`, `common.pt-br.ts`, `cf-012-039-premium.spec.ts` e o
`docs/homologacao/automatizada/RELATORIO.md` (2026-12-01).

**Como está** (para não redescobrir):
- `cf-001`: semente e linhas do detalhamento contra um `recalcular()` escrito à mão; lixo em 12 campos;
  h+min; modo ritmo; 20 sub-custos; unidade ao lado do valor; faixa de 1024 px.
- `cf-008`: perfil Shopee (CPF/CNPJ/volume), fixo-por-regra abaixo de R$ 8, contagem de categorias, fila
  diante de 401 e 403, peça apagada de um kit.
- `cf-010`: duas invariantes do gross-up sobre 24 combinações de tarifa, comissão digitada pelo leigo,
  isolamento por canal, procedência da tarifa.
- **Elogio**: o `recalcular()` relê a fórmula em vez de importar o pacote; a invariante I2 do `cf-010` usa
  **só números lidos da tela** e não depende de supor arredondamento nem banda; os comentários guardam os
  erros do próprio harness (seletor `/Valor/`, prefixo "Comissão", os "DOZE críticos" do frete, a largura
  errada no CF-024).

#### TF-53a — Cinco guardas nunca disparam, e o relatório publica duas · OBRIGATÓRIA · PRIORIZADO

- **XSS (CF-004 T03, `cf-001:633–636`)**: o payload é `<script>alert(1)</script>` e a conferência é
  `window.__xss === true`, que esse payload nunca define — passa sempre. O `RELATORIO.md:207` afirma
  "payloads `<script>` e `<img onerror>`"; só a metade de `cf-012-039-premium.spec.ts:97` (payload que
  define `__xss`) prova algo.
- **"Mudar o ritmo muda o custo" (CF-003, `cf-001:535–557`)**: procura `radio` ou `button`, mas o ritmo é
  um `<select>` nativo (`machine-cost-fields.tsx:162`, `shared/ui/select.tsx`); não há `radio` no app —
  `nOp >= 2` é falso e o bloco nunca roda.
- **"A contagem que não pode mentir" (CF-008, `cf-008:346–369`)**: conta `role="option"`, mas a lista de
  categorias é `list` de `button`s (`category-picker.test.tsx:54/74`). Conta 0 (checagem pulada) ou as
  `<option>` dos selects nativos.
- **Selo de procedência (CF-010-D, `cf-010:525–526`)**: `/catálogo|…/` sobre o corpo inteiro; o item
  "Catálogo" da navegação (`common.pt-br.ts:93`) já satisfaz.
- **"O registro não sumiu" (CF-025/CF-042, `cf-008:434` e `:536`)**: `/R\$/.test(corpo)` — qualquer "R$" em
  `/historico` passa. É a propriedade do hotfix A3 (401 nunca purga); o lugar de lê-la é a outbox no
  IndexedDB (TF-48d).
- Risco no "avisou?" do CF-010-B (`cf-010:268`): aceita "confir"/"parece"/"atenção" em qualquer lugar da
  página, quando o produto tem `data-testid="aviso-*"` (que o `cf-001:258` usa).

#### TF-53b — Verde sem exercitar nada · OBRIGATÓRIA · PRIORIZADO

- `if (!visível) return;` em CF-025, CF-042, CF-024 e CF-010-B: o teste termina verde sem nenhuma
  checagem, na suíte cuja config diz "um vermelho é um vermelho".
- `.catch(() => undefined)` 39× nos 3 arquivos (11 + 20 + 8): `escolherMarketplace` devolve `true` mesmo
  com a seleção falhando; um `fill` que erra o campo vira "defeito **crítico** de cálculo" — o
  `RELATORIO.md:220` registra que já aconteceu.
- Leituras `null` pulam a conferência em silêncio (`if (x !== null && …)`).

#### TF-53c — "773 verificações reais" é contagem à mão · ANALISAR · PRIORIZADO

- O número do `RELATORIO.md:24` sai de `executado()`, chamado à mão (71× nos 3 arquivos: 28 + 26 + 17),
  muitas vezes sem checagem: CF-004 T05 conta `-100` e não afirma nada; CF-002 promete "defesa contra
  entradas absurdas" e só procura `NaN`; CF-003 conta "fluxo" para o bloco que nunca roda (TF-53a);
  `cf-001:324–325` marca duas categorias para uma chamada.
- Comentários "T05..T08", "T09..T14", "T15..T20" (`cf-001:366/380/384`) rotulam uma chamada como 4–6 testes.

#### TF-53d — Confirmação gravada como defeito · ANALISAR · PRIORIZADO (baixo)

- `cf-010:212–224` grava "Amazon sem campo de frete" como `defeito` (`observacao`, baixa) a cada rodada,
  com o texto "registrado aqui como confirmação, não como defeito". Vai para o arquivo de defeitos que o
  dono lê. Mesma família do TF-52a.

- **Evidência (grupo B2, 2026-12-01)**: `cf-029-exportacao.spec.ts:273–283` grava o CSV com fórmula crua
  (risco aceito no E4/PR-C) como `defeito` "observacao" a cada rodada.

#### TF-53e — Boilerplate de conferência · ANALISAR · PRIORIZADO · (ARQ-02)

- Cada checagem é `expect.soft` + `if` + `defeito({…})` de ~9 linhas: 68 blocos nos 3 arquivos
  (20 + 27 + 21), com tolerâncias que divergem (CF-003: `toBeCloseTo(…, 1)` × 0,03).
- O leitor de tela em 3 cópias (`lerTela`/`leituraCanal`/`lerCanal`), `brl` em 5; 129 `waitForTimeout` na
  suíte.

#### TF-53f — Pequenos · ANALISAR · PRIORIZADO (baixo)

- O cabeçalho do `cf-001` cita `packages/pricing-core/src/index.ts:219-339`; o arquivo tem 52 linhas
  (ponteiro por linha morto — o que a regra do `@doc` proíbe).
- CF-004 digita `String((i+1)*1.11)` — `"3,3300000000000005"` no campo.
- `abrirCalculadoraPremium(page, tag)` (`cf-010:73`) não concede premium e descarta o `tag` (`void tag`).
- CF-010-C conta o **rótulo** "Preço para anunciar" para concluir que o preço do vizinho não sumiu.
- Copy à mão (`/^Nome do custo$/`, `/^Valor$/`, `/categorias? encontradas?/`, `/sessão expirou|entrar de
  novo/`) com `t.*` disponível.
- O "clique frenético" (CF-001 T16) clica nos 4 primeiros botões da **página** (shell), não da calculadora.

**Decisão do dono (2026-12-08)** — como sugerido:
- **53a · OBRIGATÓRIA · PRIORIZADO**: cada guarda passa a mirar o elemento real — XSS com payload que define `__xss`,
  o `<select>` do ritmo, os botões da lista de categorias, o testid do selo de procedência, a outbox lida no
  IndexedDB (TF-48d) e os `data-testid="aviso-*"` no "avisou?" — e cada uma é provada por mutação; o `RELATORIO.md`
  é corrigido no que afirmou sem prova (`:207`).
- **53b · OBRIGATÓRIA · PRIORIZADO** (regra do TF-44b): elemento ausente vira defeito registrado, nunca `return`
  verde; saem os `.catch(() => undefined)` que engolem; os auxiliares (`escolherMarketplace` etc.) falham alto;
  leitura `null` é defeito.
- **53c · PRIORIZADO**: a contagem nasce da verificação (um `conferir()` único que conta ao afirmar); o `executado()`
  à mão e os rótulos "T05..T08" saem; o número do relatório é regerado.
- **53d · PRIORIZADO (baixo)**: confirmações e riscos aceitos (frete Amazon, CSV com fórmula do `cf-029`) saem do
  arquivo de defeitos; se valer guardar, vão para uma seção "confirmado" separada.
- **53e · PRIORIZADO · (ARQ-02)**: o mesmo `conferir()` do 53c com tolerância por grandeza num lugar só; um leitor de
  tela e um `brl` no `_harness`; esperas pela regra do TF-46b.
- **53f · PRIORIZADO (baixo)**: ponteiro por linha morto, número digitado com ruído de ponto flutuante,
  `abrirCalculadoraPremium` honesto, CF-010-C confere o preço e não o rótulo, copy por `t.*`, clique frenético
  dentro da calculadora.


### TF-54 — `tests/homologacao/` grupo B2: shell, premium, kits/simulações e exportação · PRIORIZADO

**Origem**: leitura de `cf-011-048-shell-teasers-rotas.spec.ts` (551), `cf-012-039-premium.spec.ts` (492),
`cf-021-034-kits-cenarios.spec.ts` (877) e `cf-029-exportacao.spec.ts` (461), conferida contra
`common.pt-br.ts`, `catalog.pt-br.ts`, `billing.pt-br.ts`, `bom.pt-br.ts`, `save-scenario-sheet.tsx`,
`calculator-page.tsx` e `shared/ui/segmented.tsx` (2026-12-01).

**Como está** (para não redescobrir):
- `cf-011`: varredura de 5 rotas públicas × 3 larguras × 2 temas + 404 de 1 e 2 segmentos; um teaser por
  aba; free = anônimo; falha de rede nunca vendida como "não é premium"; open-redirect; rotas legadas; tema;
  rail; offline; tela de entrada.
- `cf-012`: catálogo com nomes adversariais (o XSS **certo**, `onerror=window.__xss=1`); registro online e
  offline; Conta (identidade, plano, oferta); servidor falhando; prefill do catálogo.
- `cf-021`: total do kit × soma das linhas; 11 quantidades do leigo; teto do `int4` ao salvar; reabrir;
  validação de simulação; máscara R5; free; offline.
- `cf-029`: PDF e CSV baixados de verdade (bytes `%PDF-`, tamanho, nome de arquivo válido no Windows);
  separador do CSV; entitlement revogado; offline.
- **Elogio**: o `cf-029` abre o arquivo; o `cf-021` pergunta "um valor recusado que mesmo assim soma no
  total"; o CF-045-UI-02 testa o ponto 15 do dono; o registro `precondicao` do review do PR #58
  (`cf-021:153`) é o jeito certo de matar o verde mudo; o open-redirect mede o **pouso** após login real.

#### TF-54a — Sete guardas que a moldura da página satisfaz · OBRIGATÓRIA · PRIORIZADO

- **Offline "explicou"** — `cf-012:260` (registrar fica pendente), `cf-029:444` (exportar) e `cf-021:851`
  (salvar simulação) aceitam `/offline|sem conexão/`; a faixa global "Você está offline…"
  (`common.pt-br.ts:108`), que o CF-045 exige, satisfaz as três.
- **"O orçamento offline sumiu?"** (`cf-012:279`): `/R\$/` em `/historico`, que já lista o registro online
  do T02 — não tem como falhar.
- **"A Conta afirma Premium"** (`cf-012:321–322`, crítica): `/premium|ativo/` casa com qualquer "Assinar
  Premium"; `/gratuito|grátis para sempre/` não casa com nenhum texto do produto (`billing.pt-br.ts` diz
  "grátis", nunca "gratuito"). Um falso-free nunca seria pego.
- **Estado vazio do catálogo "ensina"** (`cf-012:52`): `/adicionar|…/` casa com o botão "Adicionar
  filamento" (`catalog.pt-br.ts:34`), sempre na tela.
- **Premium revogado "explicou"** (`cf-029:356` e `:387`): `/premium|…/` casa com qualquer "Premium".
- **Salvar acima do `int4` "explicou"** (`cf-021:271`): `/quantidade|…/` casa com o rótulo "Quantidade"
  (`bom.pt-br.ts:18`) do próprio campo.
- **Segmentado de tema só no desktop** (`cf-011:380`): mede `.tf-segmented`, a classe do primitivo, que a
  calculadora usa no bloco da máquina e no `PriceResults` — mede o componente errado.

#### TF-54b — Dois testes escritos para o layout antigo das Simulações · OBRIGATÓRIA · PRIORIZADO

- CF-013 T06 (`cf-021:589–611`) e CF-032-UI-01 (`cf-021:686–744`) rodam a 1440 px e procuram
  `getByRole("dialog")` após "Minhas simulações". Pelo DEC-121 a gaveta **não monta** no largo — a lista já
  está ao lado (`calculator-page.tsx:229–236`).
- O T06 registra "não aparece" (alta) e sai; a busca adversarial do CF-032 é pulada inteira.

#### TF-54c — A correção do PR #58 ficou em 2 testes · ANALISAR · PRIORIZADO

- `cf-021:153` e `:325` trocaram o `return` mudo por registro `precondicao`; seguem mudos `cf-021:662` e
  `:829`, `cf-029:196`, `:199`, `:315`, `:413` e `:414`.
- O comentário da correção está copiado 2× palavra por palavra (`cf-021:153–155` e `:325–327`), assim como o
  do `data-testid` (`:537–539` e `:840–842`).

#### TF-54d — O open-redirect pode gerar uma CRÍTICA falsa · OBRIGATÓRIA · PRIORIZADO

- `cf-011:285–291`: `waitForURL(…).catch()` — se o cadastro não termina, a URL segue
  `/sign-in?redirect=<malicioso>` e o `decodeURIComponent` faz a regex casar: login travado vira "destino
  externo honrado".
- `signUp`/`signOut` são `void` (sem `await`); `clearCookies` não desloga o Firebase (sessão no IndexedDB);
  o caso `javascript:` não aparece na URL — só um `page.on("dialog")` o provaria.

#### TF-54e — Promessas além da asserção · ANALISAR · PRIORIZADO (baixo)

- Rotas legadas aceitam qualquer `/sign-in`, embora a mensagem diga "preservando o id" (`cf-011:327`).
- CF-038 "não pode AFIRMAR premium antes da confirmação" não afirma nada (`cf-012:380–384`).
- O PDF com "rótulo adversarial" nunca tem o conteúdo lido; o rótulo só pesa no nome do arquivo.

#### TF-54f — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Regex de vazamento `/500|422/` casa com qualquer "R$ 1.500,00" (`cf-021:296`).
- Seletor por classe (`.tf-nav__collapse`, `cf-011:406`) e copy à mão ("Total da linha", "Entendi",
  `/Assinar Premium/`) com `t.*` disponível.
- CSV com fórmula gravado como `defeito` "observacao" (TF-53d); cópia de `criarFilamento` (TF-43b).

**Decisão do dono (2026-12-08)** — como sugerido:
- **54a · OBRIGATÓRIA · PRIORIZADO**: cada uma das 7 guardas mira o elemento da mensagem (testid + chave i18n, no
  contêiner certo) e é provada por mutação; a "Conta afirma Premium" confere o selo do plano pela chave (e o lado
  free pela chave do "grátis"). Regra que fica, junto do `conferir()` do TF-53c: nenhuma verificação lê o texto da
  página inteira.
- **54b · OBRIGATÓRIA · PRIORIZADO**: CF-013 T06 e CF-032-UI-01 cobrem os dois layouts (lista lateral ≥ 1280 px pelo
  DEC-121; gaveta no estreito), e a busca adversarial roda nos dois.
- **54c · PRIORIZADO**: os sete `return` mudos restantes (`cf-021:662/829`, `cf-029:196/199/315/413/414`) entram na
  regra do TF-53b; o comentário copiado vira um `@doc` num lugar só.
- **54d · OBRIGATÓRIA · PRIORIZADO**: o pouso é esperado como fato (login que não termina = `precondicao`, nunca
  crítica); afirma-se o host da URL final; `await` em `signUp`/`signOut` e logout pelo app; o `javascript:` provado
  por `page.on("dialog")`; o `seguranca` revisa o teste corrigido.
- **54e · PRIORIZADO (baixo)**: rotas legadas afirmam o id preservado; o CF-038 afirma a ausência do selo Premium antes
  da confirmação; o rótulo adversarial é lido dentro do PDF.
- **54f · PRIORIZADO (baixo)**: regex de vazamento que não casa com dinheiro; seletores e copy por testid/`t.*`; CSV
  pelo TF-53d; `criarFilamento` pelo TF-43b.


### TF-55 — `tests/homologacao/` grupo C: `estresse-leigo` · PRIORIZADO

**Origem**: leitura de `estresse-leigo.spec.ts` (511) com `_leigo.ts`, conferida contra
`machine-cost-fields.tsx` e `calculator.pt-br.ts` (`plausibility`) (2026-12-01).

**Como está** (para não redescobrir):
- LEIGO-A: 13 erros de unidade — preço com o valor certo × com o digitado, os dois lidos da tela; mudou de
  ordem de grandeza (10×) sem aviso ⇒ defeito alta. LEIGO-B: 4 campos × 15 formatos. LEIGO-C: 11 jeitos de
  digitar tempo. LEIGO-D: 6 personas. LEIGO-E: 5 jornadas (reload, voltar, duas abas, dobra, 40 cliques).
- **Elogio**: o arquivo que mais rendeu ao produto — os nove ALTA viraram os avisos de plausibilidade
  (`calculator.pt-br.ts:111`); a retratação do `1,000` (SC-305) guarda o custo de "consertar" para ninguém
  reabrir o achado.

#### TF-55a — O produto documentou que a medição era cega, e o teste continua cego · OBRIGATÓRIA · PRIORIZADO

- `machine-cost-fields.tsx:191–201` (review do PR #58): "a medição da homologação era CEGA a isto: a bateria
  faz `continue` quando o campo não está visível, e a semente 3600h abre em modo ritmo, onde ele nem é
  montado". O aviso foi corrigido no produto; o `continue` segue em `estresse-leigo.spec.ts:91`.
- 2 dos 13 erros de unidade (vida útil "3" e "36" — R$ 1,11/h → R$ 1.333,33/h) nunca rodam, em silêncio e
  sem `executado()`.
- A persona P3 ("Pensa em anos") registra "não encontrou o campo" como defeito média a cada rodada — e o
  modo ritmo, que pergunta em anos, é a resposta do produto para ela.

#### TF-55b — O caso-controle não controla nada · OBRIGATÓRIA · PRIORIZADO

- P1 se declara "o caso-controle" (`_leigo.ts:179`); nenhuma asserção confere que ela recebe preço certo e
  **nenhum** aviso. Aviso falso para quem acerta — a outra metade do "avisou?" — nunca é medido. Mesma
  direção do `fatorEsperado` morto (TF-52d).

#### TF-55c — LEIGO-B e LEIGO-C contam sem conferir · ANALISAR · PRIORIZADO

- LEIGO-B pergunta "'1,000' e '1.000' significam mil… E para o produto?" e as 60 combinações só procuram
  `NaN`: `"R$ 100"`, `"100 g"`, `"100.00"` viram que número, ninguém confere. A retratação valia para o
  `1,000` no custo do rolo e desligou a verificação inteira; o bloco `RETRATADO_VER_SC305 = false`
  (`:161–192`) é código que nunca roda guardando a explicação (pela regra do `@doc`, ela vai a um DEC).
- LEIGO-C confere 3 dos 11 casos; o dos "150 minutos" é reconhecido porque a **descrição** contém
  "MINUTOS" (`caso.nota.includes("MINUTOS")`, `:250`).

#### TF-55d — Jornadas que medem pouco · ANALISAR · PRIORIZADO (baixo)

- J3 (duas abas) só confere que o rótulo "Custo total" existe; J2 só que o corpo não está vazio; J5 clica 40×
  no primeiro botão da página (shell — TF-53f). O J1 (preço antes × depois do reload) é o único que mede.

#### TF-55e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `houveAviso` procura `/confir…|atenção/` no corpo inteiro: o aviso de **outro** campo ainda na tela conta
  como aviso deste. O produto expõe `data-testid="aviso-<campo>"` (`FieldNotice`), que amarra o aviso ao
  campo — o `cf-001` já o usa.
- `preco()` é mais um leitor de tela e o `brl` aqui é a 5ª cópia (TF-53e).

**Decisão do dono (2026-12-08)** — como sugerido:
- **55a · OBRIGATÓRIA · PRIORIZADO**: sai o `continue` de `estresse-leigo.spec.ts:91`; a bateria põe a calculadora no
  modo em que o campo existe e testa os dois modos (os 2 erros de vida útil, "3" e "36", passam a rodar); campo
  ausente é registro (regra do TF-53b); a persona P3 percorre o modo ritmo e afirma que o produto a atende.
- **55b · OBRIGATÓRIA · PRIORIZADO**: a P1 (caso-controle) afirma o preço contra o `recalcular()` e ZERO avisos,
  contados pelos `data-testid="aviso-*"` — a outra metade do "avisou?" (aviso falso); anda junto com o
  `fatorEsperado` do TF-52d.
- **55c · PRIORIZADO**: cada formato do LEIGO-B e cada caso do LEIGO-C declara o desfecho esperado como dado ("aceito
  como N" ou "recusado com aviso"; minutos esperados) e o teste o afirma — nada de reconhecer caso pela descrição;
  o bloco `RETRATADO_VER_SC305` sai e a explicação vai a um DEC.
- **55d · PRIORIZADO (baixo)**: toda jornada afirma o preço (como o J1); o J5 clica dentro da calculadora.
- **55e · PRIORIZADO (baixo)**: `houveAviso` lê o aviso pelo testid do campo; leitor de preço e `brl` únicos
  (TF-53e).

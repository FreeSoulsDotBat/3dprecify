# ADR-0035: Política central de acesso Premium — uma tabela de acesso, com o servidor como autoridade (ARQ-01)

- **Status**: Accepted (2026-12-08 — o dono respondeu as perguntas P1–P8; ver "Decisão do dono" no fim)
- **Nota (2026-12-09)**: emendado pelo ADR-0036: `EntitlementView` sai de `app/api/entitlement.py`; `useFeatureAccess` em `entities/user/model/`. Até a execução, o código segue o que está aqui — decidido no ADR-0036 (B6 da revisão de ADRs).
- **Date**: 2026-12-08
- **Deciders**: Jonatan (owner) + arquiteto
- **Origem**: ARQ-01 (`docs/homologacao/tecnica/README.md`), nascido do TF-16b
- **Pontos que alimentam**: TF-16b, TF-17a, TF-19c, TF-20e, TF-21a, TF-22j, TF-24d, TF-24h, TF-25e, TF-26c,
  TF-26d, TF-38c, TF-38e · TB-29a, TB-36c, TB-48b
- **Relaciona**: ADR-0012 (livro de concessões; `require_entitlement`/`require_catalog_read` são substituídos,
  o mecanismo não) · ADR-0015 (cálculo no aparelho não tem trava de servidor; a "cláusula de honestidade" fica) ·
  ADR-0018 (fila offline; entitlement na sincronização) · ADR-0020 (exportação só com ativo) · ADR-0023
  (cobrança escreve concessões) · DEC-037, DEC-045, DEC-050, DEC-098, DEC-116, DEC-117 · ARQ-03, ARQ-05, ARQ-06,
  ARQ-08

> **Convenção deste ADR.** **[medido]** = lido no código em `019-polish` @ `beb7031`, em 2026-12-08, por
> leitura e busca. Nada foi executado nem aberto no navegador. **[suposição]** = conclusão que não conferi e que
> precisa ser medida antes de virar código. O que não traz marca é proposta deste ADR.

## Context

**A regra do dono** (ARQ-01, 2026-12-07): a fronteira entre o que é gratuito e o que é Premium muda com
frequência, sobretudo no início, e não pode ser uma decisão espalhada pelo código. Um guarda único guarda essas
decisões; as funcionalidades aparecem, ficam só leitura ou são bloqueadas conforme ele responde. **Mudar a
fronteira não pode exigir mexer na arquitetura.** O critério de desenho é "o mais simples que não traga dor de
cabeça lá na frente".

**Restrições que não se negociam**:
- **Constituição IV**: o servidor é a autoridade, e toda operação protegida é verificada nele.
- **Constituição VIII**: estrutura, contrato e padrões são decididos com o dono antes do código. Por isso as
  perguntas do fim deste ADR são bloqueantes.
- **ADR-0015 (medido de novo hoje)**: parte das funcionalidades Premium é **cálculo no aparelho**, sem operação
  no servidor: os canais de marketplace, a composição de kits e o "comparar com hoje". O catálogo de tarifas é
  público (`backend/app/api/fee_catalog.py`, sem `current_claims`) **[medido]**. Nessas funcionalidades a tela
  é a **única** barreira. É uma fronteira branda, e assumida como tal.
- **Decisões do dono que este ADR precisa cumprir**:
  - TB-29a: a resposta ganha o campo "Premium pago ativo".
  - TB-36c: gravar a observação de preço segue a permissão de **leitura**.
  - TB-48b: `lapsed` = teve e **venceu**; uma concessão revogada não conta como "já teve".
  - TF-21a e TF-16b: sai o `entitled: true` fixo.
  - TF-26c: sem permissão de alterar, a lixeira não aparece.
  - TF-24d: o "403 = nunca assinou" vai para um lugar só.
- **Fato de infraestrutura que corrige o desenho do README [medido]**: o deploy sobe só a pasta do backend
  (`.github/workflows/deploy.yml`: `gcloud run deploy … --source ./backend`), e a imagem copia só `app`
  (`backend/Dockerfile`: "Build context = backend/", `COPY app ./app`). **Um arquivo em `contracts/` na raiz não
  existe no servidor em produção.** O `contracts/discount-parity.json`, que serviu de molde, é fixture **de
  teste**: nenhum código de produção o lê em execução. O precedente de dado lido em execução é o
  `backend/app/data/catalog.json` (ADR-0010).
- **Nomes [medido nos commits `b3c4788`/`beb7031`]**: o repositório acabou de passar os identificadores para
  inglês ("só rota e tradução em pt"). Por isso os modos e os estados no código e no arquivo saem em inglês. Neste
  texto, o nome em português vem ao lado.

**Por que o problema é estrutural, e não pontual [medido]**:
- **19 leituras cruas** de `entitlement.data?.status` ("active", "lapsed" ou "none"), em **13 arquivos** fora de
  `shared/billing`.
- **10 chamadas** de `premiumGate()`, em 10 arquivos. Ele foi criado no 019/PR-B para ser a função única
  (DEC-037).
- **2 `entitled` fixos em verdadeiro**: `widgets/bom-line-editor/bom-line-editor.tsx` (`BomLineEditor`) e
  `pages/catalog/product-page.tsx` (`ProductPage`).
- **~40 comparações** de `gate === …` espalhadas pelas telas.
- **Nenhum lint impede** nada disso.
- **No servidor**, 37 rotas usam uma de duas travas binárias: **13** com `require_catalog_read` (aceita ativo ou
  vencido) e **24** com `require_entitlement` (só ativo). A trava que cada rota usa é escolhida à mão, e nada
  liga uma rota a uma funcionalidade.

## Inventário — como cada funcionalidade é liberada hoje (item 5 do ARQ-01)

Modos como a tela se comporta hoje: **usar** (vivo) · **ver** (só leitura, inerte, ou visível e desabilitado com
motivo) · **convite** (mostra "Assinar"/"Reativar" ou o vazio didático) · **oculto** (não renderiza, ou uma parede
de "verificando/erro"). Os estados vêm da sessão e do `GET /entitlement`: **sem login**; **gratuito** (`none`);
**ativo** (`active`); **vencido** (`lapsed`); **verificando** (logado e sem resposta, com leitura em curso);
**erro** (logado e sem resposta, leitura falhou). A "resposta obsoleta" (servidor fora do ar, última resposta
persistida) conta hoje como o **último estado conhecido** (`entities/user/use-entitlement.ts:useEntitlement`
devolve `query.data ?? cached`) **[medido]**. ⚠ marca uma divergência (lista na seção seguinte).

### Tela (front)

| # | Funcionalidade | Onde decide (arquivo:símbolo, `apps/web/src/`) | Sem login | Gratuito | Ativo | Vencido | Verificando | Erro | Servidor |
|---|---|---|---|---|---|---|---|---|---|
| F1 | Calculadora (a peça) | `pages/calculator/calculator-page.tsx:CalculatorPage` | usar | usar | usar | usar | usar | usar | nenhum (no aparelho) |
| F2 | Marketplace na Calculadora | `calculator-page.tsx:marketplaceEntitled` → `features/calculator/form-organisms/marketplace-section.tsx:MarketplaceSection` | convite | convite | usar | convite | convite ⚠D6 | convite ⚠D6 | nenhum (no aparelho; tarifas públicas) |
| F3 | Seletor de catálogo na Calculadora | `pages/calculator/catalog-picker-card.tsx:CatalogPickerCard` + `calculator-page.tsx:showTeaserSlot` | convite | convite | usar (com itens) | usar (pré-preencher é leitura) | usar se houver itens; sem convite | idem | `GET /filaments`, `/printers` |
| F4 | Compor kit | `pages/bom/bom-page.tsx:BomComposer` (DEC-050) | usar | usar | usar | usar | oculto (`GateChecking`) | oculto (parede de erro) | nenhum (no aparelho) |
| F5 | Marketplace nas linhas do kit | `widgets/bom-line-editor/bom-line-editor.tsx:BomLineEditor` (`entitled` fixo) | usar ⚠D1 | usar ⚠D1 | usar | usar ⚠D1 | não monta | não monta | nenhum (no aparelho) |
| F6 | Salvar kit | `pages/bom/bom-summary-panel.tsx` (`onClick` só com `active`) | convite | convite | usar | convite ("Reativar") | não monta | não monta | `POST`/`PUT /boms` |
| F7 | Catálogo: listas (filamentos, impressoras, produtos, kits) | `features/catalog/{filaments,printers,products,kits}-panel.tsx` (`premiumGate`) + `catalog-controls.tsx` | convite (vazio didático) | convite | usar | ver | ver (o que o servidor ou o cache responder; sem convite) | ver | `GET` das quatro listas |
| F8 | Catálogo: criar, editar, excluir, duplicar, fixar preço | `*-panel.tsx` (mutators `gate === "active" ? … : undefined`), `features/catalog/catalog-form-shell.tsx`, `product-page.tsx:active` | não monta | ver; a lixeira abre a edição ⚠D7 | usar | ver ⚠D7 | ver | ver | `POST/PUT/PATCH/DELETE` de filaments, printers, products; `DELETE /boms` |
| F9 | Ficha do produto (`?produto=`) | `pages/catalog/product-page.tsx:ProductPage` (`<Frozen>` fora do ativo) | oculto (vai ao login: `app/router.tsx:requireAuth`) | ver | usar | ver | ver | ver | (F7/F8) |
| F10 | Marketplace na ficha | `product-page.tsx:ProductPage` (`entitled: true`) | — | ver (dentro do `<Frozen>`) ⚠D2 | usar | ver ⚠D2 | ver | ver | nenhum |
| F11 | Gravar observação de preço | `pages/catalog/catalog-page.tsx:CatalogPage` (efeito com `gate !== "active"`), `product-page.tsx:handleAcceptNewPrice` | oculto | oculto | usar | oculto ⚠D4 | oculto | oculto | `PUT /price-observations` ⚠D4 |
| F12 | Ler observação de preço | `entities/catalog/price-observations.ts:usePriceObservations` (o 403 é engolido) | — | 403 em silêncio | usar | usar | conforme servidor | conforme servidor | `GET /price-observations` |
| F13 | Histórico: lista e detalhe | `pages/history/history-page.tsx:HistoryPage`, `history-ledger.tsx:HistoryLedger` (`doorGate`) | convite | convite | usar | ver (+ `lapsedBanner`) | oculto (`GateChecking`) | oculto (`GateError`) | `GET /history`, `GET /history/{id}` |
| F14 | Registrar (foto do preço), também "Recalcular hoje" | `features/history/record-snapshot-sheet.tsx:RecordSnapshotButton`, `pages/history/recalc-today.tsx:RecalcTodayButton`; fila: `features/history/outbox-syncer.tsx:OutboxSyncer` (`retryBlocked` só com ativo) | oculto | oculto | usar | oculto | oculto | oculto | `POST /history` |
| F15 | Gerenciar registro (renomear, excluir) | `features/history/snapshot-manage.tsx` | oculto | oculto | usar | oculto | oculto | oculto | `PATCH`/`DELETE /history/{id}` |
| F16 | Comparar com hoje | `pages/history/compare-today.tsx:CompareTodayBlock` (sem trava de plano) | — | — | usar | usar | (se o detalhe abrir) | — | nenhum (no aparelho) |
| F17 | Exportar PDF/CSV | `features/history/export-sheet.tsx:ExportButton` | oculto | oculto | usar | ver (desabilitado, com motivo) | oculto | oculto | `GET /history/export.csv`, `GET /history/{id}/quote.pdf` |
| F18 | Montar e enviar orçamento | `history-ledger.tsx` ("Novo orçamento") + `history-page.tsx` (`construir`) | oculto | oculto | usar | oculto | oculto | oculto | `POST /history` (kind `QUOTE`) |
| F19 | Simulações: lista e abrir | `features/scenarios/scenarios-list-sheet.tsx:ScenariosListSheet` | convite | convite | usar | ver | lista; convite se a lista ouvir 403 ⚠D8 | idem ⚠D8 | `GET /scenarios[/{id}]` |
| F20 | Simulações: salvar nova | `features/scenarios/save-scenario-sheet.tsx:SaveScenarioSheet` | oculto | oculto | usar | oculto | oculto | oculto | `POST /scenarios` |
| F21 | Simulações: renomear, duplicar, excluir, salvar alterações | `scenarios-list-sheet.tsx:ScenariosList`, `features/scenarios/scenario-context-bar.tsx:ScenarioContextBar` (`writesDisabled = lapsed \|\| !online`) | — | — | usar | ver | **usar** ⚠D5 | **usar** ⚠D5 | `PUT/PATCH/DELETE /scenarios/{id}`, `POST …/duplicate` |

Fora da tabela, de propósito:
- a oferta e o checkout (`features/billing/offer-panel.tsx`, `billing-cta.tsx`; `POST /billing/checkout` só com
  `current_claims`, 409 quando já existe assinatura viva) são **a porta de compra**, não uma funcionalidade
  Premium. A regra de quem pode assinar é do ARQ-08;
- a exibição do plano na Conta (`features/billing/plan-view.ts`) **é** a leitura do estado. Ela lê `status` por
  definição.

### Servidor (back) [medido]

| Arquivo (`backend/app/api/`) | Rotas com `require_catalog_read` (ativo ou vencido) | Rotas com `require_entitlement` (só ativo) |
|---|---|---|
| `filaments.py` | `GET /filaments`, `GET /filaments/{id}` | `POST`, `PUT /{id}`, `DELETE /{id}` |
| `printers.py` | `GET /printers`, `GET /printers/{id}` | `POST`, `PUT /{id}`, `DELETE /{id}` |
| `products.py` | `GET /products`, `GET /products/{id}` | `POST`, `PUT /{id}`, `PATCH /{id}` (fixar preço), `DELETE /{id}` |
| `boms.py` | `GET /boms`, `GET /boms/{id}` | `POST`, `PUT /{id}`, `DELETE /{id}` |
| `price_observations.py` | `GET /price-observations` | `PUT /price-observations` ⚠D4 |
| `history.py` | `GET /history`, `GET /history/{id}` | `POST /history` (registro e orçamento), `PATCH /{id}`, `DELETE /{id}` |
| `export.py` | — | `GET /history/export.csv`, `GET /history/{id}/quote.pdf` |
| `scenarios.py` | `GET /scenarios`, `GET /scenarios/{id}` | `POST`, `PUT /{id}`, `PATCH /{id}`, `POST /{id}/duplicate`, `DELETE /{id}` |
| **Sem trava de plano** | `GET /me`, `GET /entitlement` (só `current_claims`); `GET /fee-catalog` (público); `/billing/*` (assinatura do MP ou `current_claims`; as duas rotas do Play ficam atrás da flag desligada) | |

A derivação do estado é feita por `backend/app/entitlement/__init__.py:read_entitlement_state`:
- **`none`**: nenhuma concessão;
- **`active`**: há concessão não revogada e dentro do prazo;
- **`lapsed`**: todo o resto, **inclusive uma conta cuja única concessão foi revogada** ⚠D3.

### Divergências encontradas

1. **D1 — TF-21a: o marketplace dos Kits é grátis para todo mundo.**
   - Onde: `widgets/bom-line-editor/bom-line-editor.tsx:BomLineEditor` passa `entitled` sem valor (= `true`). O
     comentário justifica com um `BomGatePanel` que não existe desde o 019/PR-B.
   - O contraste: a Calculadora (`calculator-page.tsx:marketplaceEntitled`) só libera para o ativo.
   - Por que pesa: é cálculo no aparelho, sem servidor atrás. A tela é a única barreira, e aqui ela está aberta.
2. **D2 — TF-16b: a ficha do produto passa `entitled: true` fixo** (`pages/catalog/product-page.tsx:ProductPage`).
   - O `<Frozen>` congela tudo, então o efeito visível é "ver".
   - A Calculadora, para o mesmo estado, diz "convite". São dois modos para a mesma funcionalidade.
3. **D3 — TB-48b: quem tomou estorno lê para sempre.**
   - `read_entitlement_state` responde `lapsed` sempre que existe **qualquer** concessão, inclusive revogada.
   - Com isso o `require_catalog_read` deixa passar.
   - A decisão do dono diz o contrário: revogada não conta como "já teve".
4. **D4 — TB-36c: gravar a observação de preço exige ativo nos dois lados.**
   - Front: o efeito em `catalog-page.tsx:CatalogPage` só grava com `gate === "active"`.
   - Back: o `PUT` em `price_observations.py` usa `require_entitlement`.
   - Os dois lados concordam entre si e contrariam a decisão (seguir a leitura).
   - O DEC-098 também diz "`gate === "active"` é a barreira" e precisa ser emendado.
5. **D5 — Escrita de simulação liberada com o estado desconhecido.**
   - `ScenarioContextBar` e `ScenariosList` desligam a escrita só com `lapsed || !online`.
   - O `lapsed` vem de `entitlement.data?.status === "lapsed"` (`calculator-page.tsx`, `scenarios-list-sheet.tsx`).
   - Em "verificando" ou "erro", `data` é indefinido e os botões ficam **habilitados**. O servidor recusa, mas a
     tela fere o "negar por padrão".
6. **D6 — "Verificando" tem três comportamentos.**
   - **Convite** na Calculadora: `MarketplaceSection` mostra o `TeaserUpgrade` sempre que `!entitled`. Isso
     contraria o DEC-116, que só aceita convite "sobre um estado positivamente conhecido".
   - **Parede** nos Kits e no Histórico, cada um com uma regra diferente (TF-19d): `bom-page.tsx` usa
     `isError && !data`; `history-page.tsx` usa `unknown && !data && isLoading`.
   - **Ver** no Catálogo.
7. **D7 — TF-26c: a lixeira abre a edição.**
   - Sem `remove`, o botão "Remover {nome}" abre o formulário inerte
     (`features/catalog/catalog-panel.tsx:CatalogPanel`).
   - O leitor de tela anuncia uma ação, e o app faz outra.
8. **D8 — TF-24d: "403 = nunca assinou" está copiado.**
   - Aparece em `scenarios-list-sheet.tsx:ScenariosList` e em `pages/history/history-ledger.tsx:HistoryLedger`
     (os dois `doorGate`).
   - O `premiumGate` não recebe o erro da lista, e cada tela recriou o desvio.
9. **D9 — TB-29a: o retorno do checkout deduz o pagamento pelo `source`.**
   - `features/billing/checkout-return.tsx` testa `status === "active" && source === "payment"`.
   - `backend/app/api/entitlement.py:EntitlementView` não tem o campo "Premium pago ativo".
10. **D10 — Documento × código: o DEC-117 está errado.**
    - O texto diz que uma resposta obsoleta "degrada para não habilitado".
    - O código usa a última resposta (`useEntitlement`), como mandam o DEC-045 e a "nuance do guarda" do ADR-0015.
11. **D11 — Contraste entre as duas camadas.**
    - O servidor tem **uma** regra por rota.
    - A tela tem 10 `premiumGate`, 19 leituras cruas e 2 `entitled` fixos (Contexto). Nenhum teste liga uma
      coisa à outra.

## Options considered (≥3, per Constitution)

As quatro opções têm o mesmo núcleo: uma tabela "funcionalidade × estado → modo", "negar por padrão", e o servidor
fazendo valer o que tem operação nele. Elas diferem em **onde a tabela mora** e em **como a tela a recebe**.

### Option A — Tabela empacotada nos dois lados (o desenho do README, corrigido)
Um arquivo JSON versionado, lido pelo servidor ao subir e importado pela tela no build. A tela calcula
`tabela[funcionalidade][estado]`, e o servidor faz o mesmo em cada rota. Para funcionar em produção, o arquivo
precisa morar **dentro de `backend/`** ou ser copiado para lá no build (ver o Contexto).
- **Prós**:
  - é a opção mais simples: nenhuma mudança de contrato da API;
  - a paridade vem de construção, porque é o mesmo arquivo;
  - mudar a fronteira é trocar células.
- **Contras**:
  - mudar a fronteira exige deploy da tela **e** do servidor juntos;
  - clientes já instalados seguem a tabela antiga até se atualizarem: o PWA até a próxima recarga com o service
    worker novo, o app Android do E7 até a atualização na loja;
  - nas funcionalidades **só de aparelho** (marketplace, compor kit) não existe servidor atrás. Um app antigo
    continua dando de graça o que virou Premium **indefinidamente**. Nas funcionalidades de servidor, ele mostra
    "usar" e leva 403: honesto, mas feio.
- **Escalabilidade**: boa na web; ruim no Android (E7), onde a defasagem entre versões é a regra.
- **Confiança**: 65%.

### Option B — Tabela no servidor, entregue com o estado da conta; a mesma tabela empacotada como semente na tela ✅ recomendada
A tabela mora no backend e entra na imagem pelo `COPY app ./app` **[medido]**. O servidor:
- faz valer a tabela nas rotas;
- **devolve a linha já resolvida para a conta** no `GET /entitlement`, num campo novo `access`
  (funcionalidade → modo), junto com `paidActive` (TB-29a).

A tela:
- usa o `access` do servidor nos três estados que só ele conhece (gratuito, ativo, vencido). Ele é persistido
  por uid como o resto da resposta (DEC-045), então funciona offline;
- usa a **mesma tabela**, importada no build, como **semente** nos estados que o servidor não vê (sem login,
  verificando, erro) e como resposta para uma funcionalidade que o servidor ainda não conhece (janela de deploy).
- **Prós**:
  - a fronteira muda **só com deploy do servidor**, e todo cliente logado, inclusive o app antigo, recebe a
    fronteira nova na próxima leitura do plano (`staleTime` de 60 s em `useEntitlement` **[medido]**);
  - resolve justamente o ponto fraco da opção A nas funcionalidades só de aparelho;
  - reaproveita o cache persistido que já existe (DEC-045), sem infraestrutura nova;
  - abre o caminho para exceções por conta (beta, cortesia de uma funcionalidade só) e, no futuro, para a tabela
    sair do arquivo para o banco com o admin do ARQ-08, **sem mudar o contrato**.
- **Contras**:
  - muda o contrato (`EntitlementView` ganha dois campos; regenerar o Orval e respeitar o guarda de drift, que
    também dispara com docstring);
  - a tela tem duas fontes em execução (a linha do servidor e a semente), o que pede uma regra de precedência
    explícita (abaixo);
  - a coluna "sem login" ainda exige deploy da tela;
  - há um teste a mais (o servidor devolve a linha certa).
- **Escalabilidade**: a melhor das quatro para o caminho que o produto vai seguir (web, depois Android, com
  versões convivendo). A tabela cabe em memória (~20 linhas × 6 colunas), e a trava não acrescenta consulta ao
  banco.
- **Confiança**: 78%.

### Option C — Regras em código, espelhadas nos dois lados (sem arquivo de dados)
Uma função `canUse(feature, state)` com `switch` em TS e outra em Python, mais um teste de paridade com casos
compartilhados.
- **Prós**: tipagem total sem carregar JSON; nenhum arquivo novo a empacotar.
- **Contras**:
  - mudar a fronteira é **editar código em duas linguagens**, exatamente o que o dono pediu para não acontecer;
  - a paridade depende de casos de teste, e não de construção;
  - é a classe C11 ("lição aplicada a uma cópia só") convidada a voltar.
- **Escalabilidade**: piora a cada funcionalidade nova.
- **Confiança**: 35%.

### Option D — Serviço externo de flags (Firebase Remote Config com modelo de servidor, ou similar)
O Remote Config tem avaliação no servidor pelo Admin SDK de Python **a partir da versão 6.7.0**
(`init_server_template` → `load` → `evaluate`) **[verificado na documentação oficial, 2026-12-08]**.
- **Prós**:
  - muda a fronteira sem deploy nenhum, por um console;
  - tem segmentação por usuário.
- **Contras**:
  - a fronteira sai do repositório: sem PR, sem `gate:all`, sem trilha de homologação. Isso choca com o processo
    da casa, em que toda mudança passa pelo dono no merge;
  - cria dependência de rede do Google para o servidor carregar o modelo;
  - o suporte no emulador que usamos em dev e e2e **não foi verificado** **[suposição]**;
  - a tela ainda precisaria de uma semente para sem login, verificando e erro;
  - é uma superfície de fornecedor nova para uma tabela de ~120 células.
- **Escalabilidade**: alta em operação, baixa em governança.
- **Confiança**: 20%.

## Decision

**Opção B — aceita pelo dono em 2026-12-08** (P1). As respostas às perguntas do fim estão em "Decisão do dono". O desenho concreto abaixo vale para a B. Se o dono escolher a A, mudam só o item 3 (o servidor
não devolve `access`) e a precedência da tela.

### 1. O arquivo de contrato

**Onde** (pergunta P2): `backend/app/entitlement/feature-access.json`. Ele entra na imagem pelo `COPY app ./app`
**[medido]**, e o `.prettierignore` já exclui `backend/**` **[medido]**. **Não** fica em `contracts/`, porque essa
pasta não chega ao Cloud Run (Contexto).

**Formato** (versionado; ordem dos modos e lista de estados **dentro do arquivo**, para nenhum dos lados ter uma
segunda cópia):

```json
{
  "version": 1,
  "modes": ["hidden", "invite", "view", "use"],
  "states": ["signedOut", "free", "active", "lapsed", "checking", "error"],
  "features": {
    "marketplace": {
      "enforcement": "client",
      "access": { "signedOut": "invite", "free": "invite", "active": "use", "lapsed": "invite", "checking": "hidden", "error": "hidden" }
    },
    "catalog": {
      "enforcement": "server",
      "access": { "signedOut": "invite", "free": "invite", "active": "use", "lapsed": "view", "checking": "hidden", "error": "hidden" }
    }
  }
}
```

**Os modos, do mais restrito ao mais aberto**:

| Modo | Na tela | No servidor (a rota declara de que precisa) |
|---|---|---|
| `hidden` (oculto) | não renderiza | nega |
| `invite` (convite) | mostra "Assinar"/"Reativar" ou o vazio didático | nega |
| `view` (ver) | só leitura: `<Frozen>` num formulário, ação visível e desabilitada com motivo, lista sem ações | aceita rota que precisa de `view` |
| `use` (usar) | vivo | aceita rota que precisa de `view` ou de `use` |

`enforcement`:
- **`server`** = existe rota que faz valer o modo;
- **`client`** = cálculo no aparelho, sem rota. A tela é a única barreira, e isso é **declarado** na tabela (a
  cláusula de honestidade do ADR-0015 vira dado).

### 2. Negar por padrão (invariantes da tabela, provadas por teste)
1. Toda funcionalidade tem as seis colunas, e todo valor está em `modes`.
2. **Verificando e erro nunca dão mais do que o pior estado conhecido**: o modo é ≤ `min(free, lapsed, active)` e
   **nunca é `invite`**. Um convite para quem talvez seja Premium é mentira (DEC-116). Isso corrige o D5 e o D6
   por construção.
3. Funcionalidade que não está na tabela = `hidden`, nos dois lados.
4. O servidor nunca vê "sem login" (a autenticação recusa antes, com 401), nem "verificando" ou "erro" (são
   estados só da tela). Para ele a coluna `signedOut` é inerte. Uma funcionalidade de servidor aberta a quem não
   tem login exigiria uma rota pública, e isso pede ADR próprio.
5. A resposta obsoleta continua valendo como o último estado conhecido (DEC-045 e ADR-0015), sinalizada como
   obsoleta. Isso é confirmação, não mudança (pergunta P5).

### 3. Uma pergunta só, no servidor
- `backend/app/entitlement/access.py` (nome a confirmar):
  - carrega e valida a tabela **na subida** (pydantic com `Literal` de modos e estados): o app **não sobe** com
    uma tabela inválida;
  - `require_access(feature, need)` é a dependência FastAPI que **substitui** `require_entitlement` e
    `require_catalog_read`. O código de erro continua `ENTITLEMENT_REQUIRED`, com 403, então o contrato de erro
    não muda;
  - `check_access(state, feature, need)` é a forma chamada, para decisão que depende do corpo do pedido. O caso
    real é `POST /history`, que grava registro **e** orçamento: hoje os dois exigem ativo, então não há mudança
    de comportamento, mas separar a fronteira dos dois vira uma troca de células;
  - cada decisão sai como uma linha de log (funcionalidade, `need`, estado, modo, aceito ou negado), que é o
    passo "decisão do entitlement" do ARQ-05.
- `backend/app/entitlement/__init__.py:read_entitlement_state` continua dono da **derivação do estado** (a outra
  metade da política central):
  - **TB-48b**: `lapsed` passa a exigir uma concessão **não revogada** e vencida; quem só tem revogadas é `none`;
  - **TB-29a**: `paid_active` = existe concessão ativa com `source = payment`. A regra pode ser revista pelo
    ARQ-08.
- `backend/app/api/entitlement.py:EntitlementView` ganha `access` (funcionalidade → modo da linha do estado da
  conta, resolvido no servidor) e `paidActive`.
- As 37 rotas passam a citar uma funcionalidade. O mapeamento proposto está na tabela-alvo (§6). O
  `PUT /price-observations` cita `catalog` com `need = view` (**TB-36c**).

### 4. Uma pergunta só, na tela
- `apps/web/src/shared/billing/feature-access.ts` (substitui o `premium-gate.ts`, no mesmo lugar do DEC-037):
  - `accountState(...)` devolve os **seis** estados, com uma regra só para verificando × erro (fecha o TF-19d). O
    403 que uma lista ouviu com o estado ainda desconhecido conta como `free`, uma vez, aqui (fecha o TF-24d);
  - `featureAccess(feature, state, serverAccess)` é pura e segue esta precedência:
    1. nos estados que o servidor conhece, vale o `access` do servidor;
    2. sem esse `access`, ou sem a funcionalidade nele, vale a semente;
    3. funcionalidade desconhecida dá `hidden`.
  - `allows(mode, need)` lê a ordem do arquivo.
- `apps/web/src/entities/user/use-feature-access.ts` (o domínio "plano" do ARQ-03, onde já mora o
  `useEntitlement`): `useFeatureAccess(feature)` devolve `{ mode, stale, signedOut }`.
- O componente só desenha conforme o modo (**ARQ-06**). As formas que já existem continuam:
  - o `<Frozen>` é o `view` de um formulário;
  - a **ausência do handler** é a barreira de uma ação (DEC-037);
  - "um convite por tela" (FR-1906) continua sendo regra de composição da tela. A proposta: dentro de um
    contêiner em `view`, um filho em `invite` desenha como `view` (pergunta P4b).
- Os tipos vêm do próprio arquivo: `type FeatureId = keyof typeof table.features`. Um nome de funcionalidade
  digitado errado **não compila**.

### 5. A guarda que impede a volta (onde cada peça mora)

| Guarda | Onde (a criar) | O que derruba o `gate:all` |
|---|---|---|
| G1 — invariantes da tabela | `backend/tests/test_feature_access_table.py` + `apps/web/src/shared/billing/feature-access.test.ts` (leem o mesmo arquivo) | coluna faltando; modo fora da lista; verificando/erro acima do pior conhecido ou em `invite` |
| G2 — toda rota cita a tabela | `backend/tests/test_routes_cite_feature.py` (percorre `app.routes` e inspeciona as dependências) | rota de `/api/v1` sem `require_access` e fora da lista de exceções (`GET /me`, `GET /entitlement`, `GET /fee-catalog`, `/billing/*`); funcionalidade citada que não existe ou que é `client`; funcionalidade `server` sem nenhuma rota; funcionalidade `client` citada por rota |
| G3 — migração só muda o decidido | `backend/tests/test_access_equivalence.py` | para cada rota × {none, active, lapsed}, aceita/nega igual à matriz de hoje (§Inventário), **exceto** as células que o dono mudou (TB-36c, TB-48b). Mesma prova "pela forma" do SC-709 |
| G4 — paridade TS × Python | os testes de G1 nos dois lados + um teste do servidor que confere `GET /entitlement` → `access == tabela[estado]` | os lados leem o mesmo arquivo; o que se testa é a **interpretação** (ordem dos modos, precedência, padrão `hidden`) |
| G5 — nenhuma leitura crua | regra do ESLint (`no-restricted-syntax` + `no-restricted-imports`) no config do `apps/web` | `=== "active"\|"lapsed"\|"none"` sobre `status` ou `gate`, a prop `entitled` ou `premiumGate` fora de `shared/billing` e `entities/user`; `useEntitlement` importado fora de `entities/user` e da exibição do plano (`features/billing/plan-view.ts`, pergunta P7) |
| G6 — as travas antigas não voltam | `import-linter` ou um teste de nomes no backend | os símbolos `require_entitlement` e `require_catalog_read` deixam de existir |

A seção "onde isso vive no código" que o `PADRAO_DE_COMENTARIOS.md` pede (§6) entra **quando os símbolos
existirem**. O `packages/repo-audit` derruba o gate com ponteiro para símbolo inexistente **[medido em
`packages/repo-audit/tests/doc-anchors.test.ts`]**, então ela não pode nascer num ADR Proposed.

### 6. Tabela-alvo proposta (preenchimento inicial)
Ponto de partida: o comportamento de hoje, mais as decisões já tomadas, mais o "negar por padrão". ⚠ = célula que
**muda** o comportamento atual e pede o aval do dono (perguntas P4).

| Funcionalidade (id) | enforcement | Sem login | Gratuito | Ativo | Vencido | Verificando | Erro | Rotas (`need`) |
|---|---|---|---|---|---|---|---|---|
| `calculator` | client | use | use | use | use | use | use | — |
| `marketplace` (Calculadora, Kits e ficha) | client | invite | invite | use | invite | hidden ⚠ | hidden ⚠ | — |
| `calculator.catalogPicker` | client | invite | invite | use | use | hidden ⚠ | hidden ⚠ | — (lê pelo `catalog`) |
| `kits.compose` | client | use | use | use | use | use ⚠ | use ⚠ | — |
| `kits.save` | server | invite | invite | use | invite | hidden | hidden | `POST`/`PUT /boms` (use) |
| `catalog` | server | invite | invite | use | view | hidden ⚠ | hidden ⚠ | `GET` das quatro listas e `GET /price-observations` (view); `PUT /price-observations` (**view**, TB-36c); `POST/PUT/PATCH/DELETE` de filaments, printers, products e `DELETE /boms` (use) |
| `history` | server | invite | invite | use | view | hidden | hidden | `GET /history[/{id}]` (view); `PATCH`/`DELETE /history/{id}` (use) |
| `history.record` | server | hidden | hidden | use | hidden | hidden | hidden | `POST /history`, kind ≠ `QUOTE` (use, por `check_access`) |
| `history.compare` | client | hidden | hidden | use | use | hidden | hidden | — |
| `history.export` | server | hidden | hidden | use | view | hidden | hidden | `GET /history/export.csv`, `GET /history/{id}/quote.pdf` (use) |
| `quotes` | server | hidden | hidden | use | hidden | hidden | hidden | `POST /history`, kind `QUOTE` (use, por `check_access`) |
| `scenarios` | server | invite | invite | use | view | hidden ⚠ | hidden ⚠ | `GET /scenarios[/{id}]` (view); `PUT/PATCH/DELETE /{id}`, `POST /{id}/duplicate` (use) |
| `scenarios.save` | server | hidden | hidden | use | hidden | hidden | hidden | `POST /scenarios` (use) |

Efeitos nos pontos da homologação:
- a linha `marketplace` única fecha o D1 e o D2 (TF-21a e TF-16b), se o dono aceitar a P4a;
- `catalog.view` no `PUT` de observação fecha o D4;
- a invariante 2 fecha o D5 e o D6;
- `view` sem `remove` esconde a lixeira (D7 e TF-26c);
- o `accountState` fecha o D8;
- `paidActive` fecha o D9;
- as células `invite` definem quais variantes do `PremiumTeaser` sobrevivem (TF-38c).

**Mudar a fronteira, depois disto**: trocar células → G1 e G2 verdes → PR → o dono faz o merge → deploy do
servidor. A tela logada segue sozinha. A coluna "sem login" pede também deploy da tela. **Não** são mudança de
fronteira, e seguem o processo normal: funcionalidade nova (uma linha + rotas, cobradas pelo G2) e estado novo
(uma coluna, que o G1 obriga a preencher em toda linha; por exemplo, se o ARQ-08 criar "retenção sem acesso").

## Consequences

- **Positivas**:
  - a fronteira vira **dado revisável num PR**, com aval do dono no merge, e a mudança chega aos clientes
    instalados sem atualizar o app;
  - o servidor continua a autoridade (Constituição IV) e passa a ser também o dono da **tabela**;
  - as 37 rotas ficam ligadas a uma funcionalidade por teste;
  - as 31 decisões espalhadas na tela viram uma pergunta, feita por um hook;
  - "verificando" e "erro" ganham uma regra só, que é segura por construção.
- **Negativas e trocas aceitas**:
  - muda o contrato de `GET /entitlement` (o drift-guard pede regerar o Orval);
  - as funcionalidades só de aparelho continuam sendo uma fronteira **branda**, e isso fica **declarado** na
    tabela, não escondido;
  - a coluna "sem login" segue presa ao build da tela;
  - a migração toca ~25 arquivos de tela e 8 de rota; o G3 prova que só mudou o que o dono decidiu.
- **Emendas que este ADR dispara (quando aceito)**:
  - ADR-0012: as travas binárias dão lugar a `require_access`; o livro de concessões e a avaliação por pedido não
    mudam;
  - ADR-0015: a trava de rota da tela vira linha da tabela, e a cláusula de honestidade fica;
  - DEC-037: o `premiumGate` é substituído;
  - DEC-098: a barreira da observação passa a ser `catalog.view`;
  - DEC-117: o texto está errado sobre a resposta obsoleta (D10);
  - DEC-050: a composição de kit fica como `kits.compose`.
- **Testes que hoje prendem decisões que este ADR muda** (TB-29a, TB-36c, TB-48b) e passam a afirmar a decisão:
  - `backend/tests/test_price_observations.py` (403 do `lapsed` ao gravar);
  - `test_entitlement_gate.py` e `test_entitlement_route.py` (`lapsed` semeado com `revoked=True`);
  - `test_entitlement_expiry_reporting.py` (`source == "comp"`).
- **Ordem de execução proposta**:
  1. o dono responde P1–P8;
  2. TF-21a é confirmado no navegador antes da correção (exigência da decisão 21a);
  3. backend: tabela, `require_access`, G1, G2, G3, TB-48b, `paidActive`;
  4. contrato e Orval;
  5. tela: `accountState`, `featureAccess`, `useFeatureAccess`; trocar 10 `premiumGate`, 19 leituras cruas e 2
     `entitled` fixos;
  6. G5 e G6 ligados;
  7. tudo sai como **CORREÇÃO DECLARADA**, e o dono homologa no produto rodando.
- **Fora deste ADR**:
  - quem pode assinar, a carência, a retenção e o mapa de estados dos provedores (ARQ-08). A tabela é indexada
    pelo **estado de acesso da conta**, que é a saída do livro, e não pelo estado do MP ou do Play, então o
    ARQ-08 pode mudar o que escreve no livro sem tocar nela;
  - o `index` do `docs/adr/README.md` precisa da linha do 0035. Não foi alterado, por instrução desta tarefa.

## Perguntas para o dono

- **P1 — Opção.** B (servidor entrega a linha; a mesma tabela é semente na tela) ou A (tabela só empacotada,
  sem mudar o contrato)? A diferença prática aparece quando houver app instalado (PWA hoje, Android no E7):
  - na A, uma mudança de fronteira só chega com o app atualizado;
  - na B, chega na próxima leitura do plano.
- **P2 — Onde mora o arquivo, e como a tela o lê.** Proposta: `backend/app/entitlement/feature-access.json`,
  importado pela tela por **um** atalho de import declarado uma vez.
  - **[Suposição a medir]**: se o `eslint-boundaries` e o `dependency-cruiser` aceitam um import de fora de
    `apps/web/src`. O TypeScript e o Vite, pelo comportamento documentado, aceitam.
  - Alternativas: (ii) o arquivo em `contracts/`, com uma cópia gerada em `backend/app/data/` e um guarda de
    igualdade byte a byte (molde do ADR-0029); (iii) mudar o deploy para subir a raiz (mexe no
    `deploy.yml` e no `Dockerfile`).
- **P3 — Granularidade das linhas.** As 13 linhas da §6 estão no tamanho certo?
  - É preciso separar "ver a lista" de "a ação de dentro dela" quando os modos diferem: `history` ×
    `history.record`, `scenarios` × `scenarios.save`, `catalog` × `kits.save`.
  - `quotes` (orçamento) fica separado de `history.record` (registro), embora usem a mesma rota hoje?
- **P4 — Células com divergência ou com mudança de comportamento**:
  - **(a)** Marketplace: **uma linha só** para a Calculadora, os Kits e a ficha? Isso fecha TF-21a e TF-16b com a
    mesma resposta, e os Kits deixam de ter marketplace grátis.
  - **(b)** Na ficha congelada (gratuito ou vencido), o marketplace aparece como `view` (como hoje, dentro do
    `<Frozen>`) ou como `invite`? A proposta é `view`, pela regra "um convite por tela"; com `invite`, a ficha
    teria dois convites.
  - **(c)** Verificando e erro: aceitar a invariante "nunca mais que o pior estado conhecido, nunca convite"?
    Consequências: no Catálogo e nas Simulações a lista some enquanto verifica (hoje aparece do cache); o
    convite do marketplace some enquanto verifica; e **compor kit** passa a funcionar enquanto verifica (hoje há
    uma parede), porque compor é livre para todos.
  - **(d)** Vencido no marketplace: `invite` (hoje) ou `view`?
  - **(e)** Vencido na exportação: `view` (hoje: visível, desabilitado, com motivo) ou `invite` ("Reativar")?
- **P5 — Resposta obsoleta = último estado conhecido** (como o código faz hoje, DEC-045 e ADR-0015)? Se sim, o
  texto do DEC-117 é corrigido.
- **P6 — "Premium pago ativo" (TB-29a)**: `paidActive` = existe concessão ativa com `source = payment`. O nome e a
  regra estão bons, ou esperam a sessão de regras do ARQ-08?
- **P7 — Exceções do lint (G5)**: a exibição do plano na Conta (`features/billing/plan-view.ts`) e o retorno do
  checkout podem ler o estado diretamente, porque mostram o plano e não liberam funcionalidade?
- **P8 — Nomes**: modos `hidden/invite/view/use` e estados `signedOut/free/active/lapsed/checking/error`, em
  inglês pela regra dos identificadores. São valores de fio (o `access` do `GET /entitlement`): ficam em inglês
  também no fio?

## Decisão do dono (2026-12-08)

Aceito como recomendado (o dono: "como você sugere"):
- **P1 — Opção B**: a tabela no servidor, que a aplica nas rotas e devolve a linha resolvida (`access`) no
  `GET /entitlement`; o argumento decisivo é o app antigo instalado (PWA hoje, Android depois).
- **P2 — o arquivo mora no backend** (`backend/app/entitlement/feature-access.json`, que entra na imagem); a tela recebe
  uma **cópia gerada e conferida byte a byte por teste** (padrão do ADR-0029) — sem mexer nas regras de fronteira para
  importar de fora de `apps/web/src`.
- **P3 — as 13 funcionalidades ficam**; o orçamento (`quotes`) separado do registro no Histórico (`history.record`).
- **P4a — uma linha `marketplace`** para Calculadora, Kits e ficha (fecha TF-21a e TF-16b).
- **P4b — na ficha congelada, `marketplace` = `view`**: um convite só por tela (no salvar).
- **P4c — aceita a regra de "verificando"** (`hidden` nas listas Premium, `kits.compose` = `use`): nunca mostrar como
  liberado nem convidar falsamente; com o plano persistido (DEC-045), o estado é raro e curto.
- **P4d — vencido no `marketplace` = `invite`** (ferramenta Premium; a leitura da Q3 é para os dados do vendedor).
- **P4e — vencido em `history.export` = `invite`**, coerente com o ADR-0020 (exportar exige ativo).
- **P5 — a resposta persistida obsoleta vale como último estado conhecido** (o offline-first de hoje); o texto do
  DEC-117 foi corrigido.
- **P6 — `paidActive` entra agora**, com a regra simples "existe concessão ativa de origem `payment`"; o ARQ-08 pode
  refiná-la.
- **P7 — exceção explícita do lint** para a exibição do plano na Conta e o retorno do checkout (mostram o plano, não
  liberam funcionalidade), numa lista curta.
- **P8 — modos e estados em inglês também na API**; a tela traduz.

Registrado junto (sem código): linha no índice `docs/adr/README.md`; DEC-117 corrigido (P5); DEC-098 emendado pelo
TB-36c. Os quatro testes que mudam (`test_price_observations.py`, `test_entitlement_gate.py`,
`test_entitlement_route.py`, `test_entitlement_expiry_reporting.py`) mudam na implementação, já previstos pelas
decisões TB-36c, TB-48b e TB-29a.

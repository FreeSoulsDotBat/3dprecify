# Homologação técnica — leitura do código arquivo por arquivo

**Aberta em**: 2026-11-27, por decisão do dono.

## O que é, e como convive com a Rodada 1

A Rodada 1 (`../PROCESSO-HOMOLOGACAO.md`) é a homologação **de produto**: o dono caminha pelo app
rodando e julga o que vê. Ela segue **aberta e intocada**. Esta trilha é outra coisa: o dono **lê o
código**, arquivo por arquivo, para entendê-lo por completo, e **anota** o que precisa ser corrigido
ou investigado.

- Esta trilha **registra** pontos; ela **não fecha** nenhum. Um ponto técnico corrigido continua
  sendo `CORREÇÃO DECLARADA` até o dono reverificá-lo (§2 do processo), e, se o ponto tiver efeito
  visível, a reverificação é no produto rodando.
- **Nada é corrigido durante a leitura.** Os pontos ficam anotados; a prioridade (seguir a Rodada 1,
  atacar estes pontos, ou unir as duas) é decidida **depois** que as três abas fecharem.

## As três abas

| Aba | Escopo | Prefixo | Estado |
|---|---|---|---|
| [Frontend](frontend.md) | `apps/web` | `TF-nn` | FECHADA (2026-12-01) |
| [Backend](backend.md) | `backend/` | `TB-nn` | FECHADA (2026-12-06) |
| [Paralelos](paralelos.md) | infraestrutura, CI/CD, pacotes, scripts, configuração da raiz | `TP-nn` | FECHADA (2026-12-07) |

Uma aba **fecha** quando o dono termina a leitura da sua pasta; só então a próxima abre.

## Classificação de um ponto

| Tipo | Significado |
|---|---|
| **OBRIGATÓRIA** | Defeito confirmado. Tem de ser corrigido. |
| **ANALISAR** | Comportamento estranho ou suspeito. Precisa de investigação antes de decidir. |

| Estado | Significado |
|---|---|
| **STANDBY** | Anotado. Ninguém mexe até o dono priorizar. |
| **PRIORIZADO** | O dono decidiu atacar. |
| **CORREÇÃO DECLARADA** | Alguém afirma ter corrigido. **Não está fechado.** |
| **REVERIFICADO ✔** | O dono conferiu depois da correção. |
| **DESCARTADO** | O dono decidiu não corrigir. O motivo fica registrado. |

Regra herdada do processo: um ponto **mantém o mesmo número** para sempre, mesmo se reaberto.

## Fase de decisão (aberta em 2026-12-07)

As três abas fecharam a leitura (TF-01..55, TB-01..66, TP-01..20). A sequência combinada com o dono:

1. **Decidir cada ponto**, aba por aba (Frontend → Backend → Paralelos), um ponto por vez. Para cada um:
   resumo didático do problema, o que foi analisado e a sugestão de correção; o dono decide.
2. **Decisões de arquitetura e de processo** que impeçam as famílias de defeito de voltar (as famílias estão na
   Consolidação do Frontend e nos Fechamentos do Backend e dos Paralelos).
3. **Homologação visual e funcional** (Rodada 1, `../PROCESSO-HOMOLOGACAO.md`), que segue aberta.
4. Só então a continuação do desenvolvimento.

**Como uma decisão é registrada**: no próprio ponto, uma linha `**Decisão do dono (data)**: …`, e o cabeçalho passa a
dizer a classificação final (OBRIGATÓRIA ou ANALISAR) e o estado (PRIORIZADO, DESCARTADO com o motivo, ou STANDBY
mantido). Um ponto que alimenta uma decisão de arquitetura leva a marca `→ ARQUITETURA`, para a etapa 2.

**Etapa 1 CONCLUÍDA em 2026-12-08**: todos os pontos das três abas decididos (TF-01..55, TB-01..66, TP-01..20 — nenhum
STANDBY). Nasceram na etapa as regras ARQ-01 a ARQ-09 (abaixo). Ficam abertos para as etapas seguintes:
- **Etapa 2 (arquitetura)**: ADRs dos ARQ-01..09 com o `arquiteto` (o `seguranca` no ARQ-05, ARQ-08 e nos itens de
  segurança; o opus nos itens do domínio de preço) e a consolidação das famílias de defeito.
  **Fecho da etapa 2 (pedido do dono, 2026-12-08)**: depois de escritos os ADRs dos ARQ, revisar o conjunto inteiro
  — os ADR-0001..0034 que já existiam + os novos — procurando o que está **defasado** no estado atual (decisão
  substituída sem `Superseded by`, status errado, premissa que deixou de valer, ponteiro morto, conflito entre ADRs
  e com as decisões da fase 1).
  Já anotados para essa revisão, achados pelos ADRs 0035–0037: índice `docs/adr/README.md` sem as linhas 0024–0031;
  ADR-0032 com nomes antigos (`pages/catalogo/produto-page.tsx` → `pages/catalog/product-page.tsx`; `Aviso`/`PList` →
  `Notice`/`Plist`); ADR-0004 diz "sem barris internos" e existem `shared/ui/index.ts` e `shared/fee-catalog/index.ts`;
  comentário de `styles/tf-class-uniqueness.test.ts:35–38` autoriza o que o TF-41b proíbe; contagens do TF-42a (46 →
  47) e do TF-29 (19 → 20 consumidores) mudaram; ADR-0017 §4/§6 e ADR-0021 substituídos em parte pelo ARQ-07.
  **Progresso da etapa 2**:

  | ARQ | ADR | Status |
  |---|---|---|
  | ARQ-01 | 0035 | Accepted (2026-12-08) |
  | ARQ-02, ARQ-03, ARQ-06 | 0036 | Accepted (2026-12-08) |
  | ARQ-04 | 0037 | Accepted (2026-12-08) |
  | ARQ-05 | 0038 | Accepted (2026-12-08) |
  | ARQ-07 | 0039 | Accepted (2026-12-08) |
  | ARQ-09 | 0040 | Accepted (2026-12-09) |
  | ARQ-08 | 0041 | Accepted (2026-12-11) |

  O ADR-0038 emenda o ADR-0002 §5, e o `docs/observability.md` foi marcado como defasado. O dono declarou que o operador
  **será pessoa jurídica**, então o art. 15 do Marco Civil se aplica e vale a opção C (`access.record`, 183 dias, no
  Brasil). A confirmação jurídica, inclusive dos termos de transferência internacional do Sentry e do Google, é
  **tarefa do dono**.

  O ADR-0039 (ARQ-07) recebeu parecer do `seguranca`, que trouxe três mudanças aceitas pelo dono:
  - `owner_uid` com FK composta na linha do kit;
  - simulação antiga com referência inválida vira base avulsa;
  - a RF4 só entra com o aviso honesto no diálogo de apagar.

  A coleta de itens marcados fica **pendente, com prazo N do dono**.

  Defasagens acrescentadas ao fecho:
  - a ordem das duas "Decisão do dono" do ARQ-07 neste README (a antiga, "filamento/impressora privado", aparece depois
    da que vale);
  - TB-19 ("duas FKs + exatamente uma");
  - TB-18 (18 → 19 CHECKs em `BomLine`);
  - specs 007/008/010 (Clarifications na RF3);
  - o comentário de `erase_account.py:52–53`.

  O ADR-0040 (ARQ-09) teve parecer do `seguranca` e foi aceito com P1–P18. No mesmo gate, os ADR-0028 e ADR-0029
  viraram Accepted (P15).

  **Pendências do dono nascidas aqui:**
  - **criar o ruleset** em `develop`/`main` antes da M0a (P17, ALTA: hoje não há proteção nenhuma) — **adiado para o provisionamento** (dono, 2026-12-11): o ruleset não é pendência agora; ele é criado quando a aplicação for provisionada. Consequência mantida: a M0a (o agente que abre PR) e qualquer automação que escreva no repositório esperam o ruleset;
  - a fatia de dado da Shopee de outubro, que roda já (P12);
  - o aceite do risco da chave do agente, revisto na M5 (P18).

  Defasagens acrescentadas ao fecho:
  - TB-30a × TB-51c (onde mora o Zod do catálogo; segue o TB-51c);
  - a spec 017 (mensal → diária; PR-B/C/D viram M3/M4/M5).

  Falta o ARQ-08, que espera a sessão de regras de negócio com o dono e o `product-owner`.
  **Consolidação e fecho (2026-12-09).** Os dois trabalhos foram feitos, e o dono decidiu "como sugerido".
  - `familias-e-backlog.md`:
    - 31 famílias, das quais 6 sem regra (com regra proposta);
    - 55 features do Spec Kit, do menor custo para o maior;
    - cobertura provada: 580 subpontos PRIORIZADOS → 541 em features, 35 esperando o ARQ-08/T002 e 4 executados,
      esperando a reverificação do dono.
  - `revisao-adrs.md`:
    - 31 achados em 23 ADRs, dos quais 5 ALTA;
    - os 23 mecânicos e as notas B1–B8 foram aplicados (a seção 6 do arquivo registra a aplicação).

  Com isso, **a etapa 2 fica fechada, exceto o ARQ-08**.

  **ARQ-08 fechado (2026-12-11).** Sessão de regras feita com o `product-owner`
  (`arq-08-regras-de-negocio.md`: 31 respostas, pesquisa de uma porta só, decisão de manter as duas portas);
  ADR-0041 escrito pelo `arquiteto`, com parecer do `seguranca` (27 itens, 0 críticos, 11 altos), e aceito com
  P1–P12 e S1–S5. **A etapa 2 fica inteira fechada.** Nasceu no gate uma demanda nova, o **ARQ-10** (painel de
  saúde no admin), que não bloqueia a etapa 2.
  **Fora da lista de pendências (dono, 2026-12-11)**: as confirmações jurídicas (PJ/Marco Civil, transferência
  internacional, arrependimento de 7 dias, guarda de 5 anos) e a do contador (conta do MP separada) só serão vistas no
  **provisionamento** da aplicação; não são pendência da fase.
- **Sessão de regras de negócio das assinaturas** (dono + `product-owner`, ARQ-08), antes do ADR do ARQ-08.
- **Medições do T002** (sandbox do MP), acumuladas na fase: o MP reenvia notificação não respondida? (ARQ-08 item 2);
  id do estorno (TB-15b); semântica de `cancelled` (TB-44c); autocancelamento e `PUT` de cancelar (TB-47a); paginação
  da busca (TB-44d); horário da assinatura nos reenvios (TB-42a); vetor de assinatura real (TB-65a).
- **Execuções adiadas para depois da fase de decisão** (limpeza local/GitHub, sem mudança de código de produto):
  apagar `apps/web/.rtk-tee/`, `backend/specs/013-audit-remediation/`, `backend/firebase-debug.log` e `.config/`
  (TB-05b, TP-02e); descartar a mudança não commitada em `apps/web/orval.config.ts` (TP-07b); desativar os registros
  "G1 probe"/"G2 probe" no GitHub (TP-05c); reinstalar o gancho do rtk; atualizar o estado do DEC-099.
  **FEITAS em 2026-12-08** (autorização do dono): os quatro alvos conferidos antes de apagar (a pasta do 013 tinha só
  subpastas vazias; o `filters.toml` era inerte — só `schema_version`) e apagados; `orval.config.ts` de volta ao
  commitado; "G1 probe"/"G2 probe" em `disabled_manually` (o `Fee refresh` segue desligado de propósito — religá-lo é
  parte do TB-51d); gancho do rtk registrado (`rtk init -g --auto-patch`; vale após reiniciar o Claude Code; backup do
  `settings.json` pelo próprio rtk); DEC-099 marcado como ratificado (TF-22h).
- **Decisão pendente do dono**: o destino das pastas fora do escopo (`.claude/settings.json`, `docs/`, `specs/` e a pasta
  `homologação/` da raiz — TP-02e).

## Decisões de arquitetura levantadas na fase de decisão

Itens de grande porte que o dono decidiu durante a etapa 1 e que viram ADR/spec na etapa 2. Os pontos marcados
`→ ARQUITETURA` sem número entram na consolidação das famílias.

### ARQ-01 — Política central de acesso Premium (origem: TF-16b, 2026-12-07)

**Decisão do dono**: a fronteira entre o que é gratuito e o que é Premium muda com frequência, sobretudo no início, e
não pode ser decisão espalhada pelo código. Um guarda único guarda essas decisões; as funcionalidades aparecem, ficam
só leitura ou são bloqueadas conforme ele responde. Mudar a fronteira não pode exigir mexer na arquitetura. O desenho
é do Claude, com o critério "o mais simples que não traga dor de cabeça lá na frente".

**Desenho proposto (a confirmar no ADR)**:
1. **Uma tabela, não código.** Um arquivo de contrato versionado (`contracts/feature-access.json`, no molde do
   `contracts/discount-parity.json` que a casa já usa) com uma linha por funcionalidade e uma coluna por estado da
   conta (sem login, gratuito, Premium ativo, vencido, verificando, erro). Cada célula diz o modo: `usar`, `ver`
   (só leitura), `convite` (mostra o "Assinar") ou `oculto`. Tornar o marketplace gratuito = trocar células desta
   tabela, sem tocar em tela nenhuma.
2. **Uma pergunta só, dos dois lados.** No front, `featureAccess(funcionalidade, estado)` em `shared/billing` (onde já
   mora o `premiumGate`); no servidor, o mesmo arquivo lido pelo guarda das rotas. O servidor continua sendo a
   autoridade (Constituição IV: nunca confiar no cliente); um teste de paridade lê o mesmo arquivo nos dois lados.
3. **Negar por padrão.** Funcionalidade fora da tabela, ou estado "verificando"/"erro", cai no modo mais restrito —
   nunca um "sim" adivinhado.
4. **A guarda que impede a volta.** Um teste/lint proíbe `entitled: true` literal e `gate === "active"` fora de
   `shared/billing`, e exige que toda rota com trava no servidor cite uma funcionalidade da tabela.
5. **Antes de tudo, o inventário**: cada funcionalidade e como ela é liberada hoje, no front e no servidor — o próprio
   inventário vai mostrar as divergências que já existem (TF-16b, TF-21a, e o "vencido lê o Catálogo para sempre" do
   TB-48b/TB-36c).

**Pontos que alimentam**: TF-16b, TF-21a (e os que aparecerem na sequência, com a marca `(ARQ-01)`).

### ARQ-02 — O que se repete vai para o `shared` (origem: TF-17b, 2026-12-07)

**Regra do dono**: se a mesma coisa está escrita em dois lugares diferentes, ela vai para o `shared`, e os dois
lugares passam a só chamá-la. Vale para componentes, funções, regras e constantes; é a resposta às famílias "lição
aplicada a uma cópia só" (C11) e "fixture/código copiado" das três abas.

**Desenho proposto (a confirmar no ADR)**:
1. **Onde**: no `shared`, que é a camada que todas as outras alcançam no FSD-Lite. O que for movido não pode depender
   de camada acima (o lint de fronteiras já cobra isso); se uma cópia depende de `entities`/`features`, a dependência
   desce junto ou a peça recebe o dado por parâmetro.
2. **A guarda que impede a volta**: um detector de duplicação (por exemplo `jscpd`) no `gate:all`, com limite medido
   na primeira execução e catraca para baixo (o mesmo molde do `repo-audit`), avisando também no terminal do
   `pnpm dev` (o canal do TF-01).
3. **Os pontos já registrados** que esta regra resolve entram com a marca `(ARQ-02)` à medida que forem decididos
   (TF-17b é o primeiro).

**Pontos que alimentam**: TF-17b.

### ARQ-03 — Uma fonte de verdade por domínio, com leitura e alteração expostas (origem: TF-18, 2026-12-07)

**Regra do dono**: todo domínio usado em mais de um lugar (produto, filamento, impressora, kit, cálculo de preço,
simulação, orçamento, plano…) tem **uma entrada só**. Essa entrada expõe funções de **leitura** (como o domínio está)
e de **alteração** (com as regras do domínio já aplicadas) — a ideia dos getters e setters da orientação a objetos —,
e todos os lugares que usam o domínio passam por ela. Nenhum outro lugar monta, copia ou altera o dado por conta
própria. Estende o ARQ-02 (o que se repete vai para um lugar só) do código para o dado.

**Desenho proposto (a confirmar no ADR)**:
1. **Um módulo por domínio em `entities/<domínio>`** — a camada do FSD-Lite feita para isso, que toda feature e
   página alcança. Ele expõe:
   - **leitura**: hooks (`useProduct(id)`, `useProducts()`) e funções puras derivadas (`priceToday(produto)`), os
     "getters";
   - **alteração**: comandos (`useSaveProduct()`, `useDeleteKit()`) que validam com as regras do domínio, chamam o
     servidor e atualizam o cache, os "setters". Quem chama não sabe de chave de cache, invalidação nem formato de API.
2. **O servidor é a verdade do dado salvo; o cache do React Query é a única cópia no cliente.** Telas não guardam cópia
   própria do dado salvo; estado local fica só para rascunho (o que está sendo digitado). Encaixa com o TF-02f (hooks
   gerados com as regras num lugar só), o TF-02/1b (persistidor) e o TF-13h (cada domínio registra a sua limpeza).
3. **O cálculo de preço também é um domínio** (`entities/pricing`, decisão do TF-18b): funções puras sobre o
   `pricing-core`, usadas pela Calculadora, Kits, Catálogo, Histórico e orçamento.
4. **A guarda que impede a volta**: o lint de fronteiras passa a permitir chamar o cliente da API
   (`shared/api/generated`) **só** de dentro de `entities/*`; um teste/lint barra `as <TipoDaApi>` fora de `entities`
   (o `ProductOut` falso).

5. **Stores: as duas que o projeto já tem, cada uma no seu papel** (pergunta do dono, 2026-12-07: "isso não seria
   resolvido com uma store?"). Sim — e o app já tem as duas certas; o que falta é a porta única por domínio:
   - **dado do servidor** (produtos, kits, orçamentos, plano): o **TanStack Query** é a única store, com o persistidor
     offline (TF-02/1b). Nenhuma cópia desse dado em store de cliente — seria uma segunda cópia do banco para
     sincronizar à mão, o padrão que o próprio TanStack Query substituiu. O módulo `entities/<domínio>` é o "slice":
     os hooks de leitura são os seletores (getters) e os comandos são as ações (setters);
   - **rascunhos e estado de tela** (o formulário da Calculadora, o kit sendo montado, preferências): **Zustand**, que
     já está no projeto (7 stores hoje: tema, sessão, menu, toasts, avisos dispensados), também atrás da porta do
     domínio (`useKitDraft()`), persistido no navegador. O rascunho sobrevive a girar a tela, recarregar e sair sem
     querer, e o "alterado" vira comparar o rascunho com o salvo — reforça a correção do TF-13a, do TF-18d e do TF-18e;
   - **sem Redux** nem uma terceira ferramenta.

**Pontos que alimentam**: TF-18b, TF-18c; e, pelo mesmo motivo, TF-02f, TF-13h, TF-16d, TF-17b.

### ARQ-04 — Um jeito de estilizar (origem: TF-23d, 2026-12-07)

**Decisão do dono**: o app usa hoje 5 formas de dar estilo (classes `tf-*` do design system, utilitários do Tailwind,
`style={{…}}` em linha, objetos de estilo em JavaScript e Tailwind arbitrário com variável, `text-[var(--x)]`). A regra:
1. **Aparência** (cor, tipografia, borda, sombra) vem **só** das classes do design system.
2. **Posição e espaçamento** podem usar os utilitários do Tailwind, como o ADR-0007 já prevê.
3. **Proibidos por lint**: `style={{…}}`, objetos de estilo em JS e o Tailwind arbitrário com variável. Exceção só
   escrita, quando inevitável (por exemplo, uma largura calculada em tempo real).
4. A guarda de uso de token do TF-01 cobre o que sobrar; os avisos também saem no terminal do `pnpm dev`.

**Pontos que alimentam**: TF-23d; e, pelo mesmo motivo, TF-14d, TF-15f, TF-17d, TF-19g, TF-21f.

**Complementos decididos depois** (2026-12-07):
- **TF-29b**: o DS ganha os primitivos de texto que faltam (Legenda, Rótulo, Kicker, Título de cartão) — sem eles a
  regra 1 não teria alternativa.
- **TF-41b**: lint proíbe usar fora do DS as classes de uma peça que existe (`tf-card`, `tf-plist__…`): a tela usa o
  componente, não a classe.
- **TF-42a**: o `@theme` do Tailwind passa a ter as escalas do DS (padrões do Tailwind zerados), só para espaçamento,
  layout e pontos de corte de tela; cor, tipografia, borda e sombra seguem só por `tf-*`.

### ARQ-05 — Logs legíveis por jornada do cliente (origem: TF-37, 2026-12-07)

**Pedido do dono**: o Sentry e os logs só fazem sentido se forem **fáceis de entender por uma pessoa**, não só
"implementados". Logs estruturados por jornada do cliente, e um id que siga **todas** as requisições de quem usa a
plataforma — em vez de jogar linhas no log e esperar que alguém (ou uma IA) entenda.

**Estado medido (2026-12-07)**:
- **Backend**: uma linha JSON por requisição com `correlationId`, rota pelo padrão, status, latência e `releaseSha`
  (bom). Mas: das outras 27 chamadas de log, só 2 levam o id, com nomes diferentes (TB-10b); `errorCode` vazio nos
  erros de negócio (TB-10a); `level` em vez do `severity` que o Cloud Logging lê, e `event` em vez de `message`
  (TB-10d); access log do uvicorn em texto, duplicando a linha (TB-10f); `excMessage` cru (TB-10e); recusa de
  assinatura do webhook em `info` (TB-10b). Os nomes de evento são texto livre (`auth_rejected`, `grant_written`,
  `snapshot_replay`), sem domínio nem catálogo.
- **O id nasce no backend, um por requisição**. O frontend **não envia** id nenhum — e o CORS
  (`allow_headers=["Authorization","Content-Type","Accept"]`) nem permitiria. O frontend só conhece o id quando volta
  um erro; no sucesso ele é descartado; no 500 sem CORS (TB-06a) ele se perde.
- **Não existe jornada**: duas requisições do mesmo cliente não se ligam no log, e não há referência ao usuário (o
  `userUid` do `docs/observability.md` nunca existiu — TB-10c).
- **Frontend**: zero log no código do app; o Sentry só tem os rastros automáticos (URL, clique, navegação), sem
  eventos de negócio, sem `setUser`/tags de sessão, sem tracing; manda como exceção o que é esperado (TF-37b) e leva
  a busca do vendedor (TF-37c).

**Proposta** (a detalhar em ADR com o `arquiteto`; o `seguranca` revisa a parte de dado pessoal):
1. **Três ids, cada um com um papel**:
   - `requestId` (o `correlationId` de hoje): **gerado no frontend**, enviado em `X-Correlation-Id` (CORS passa a
     aceitar); o backend aceita o recebido (o `asgi-correlation-id` já faz isso, validando UUID). O frontend conhece o
     id de toda requisição, inclusive a que falha sem resposta.
   - `sessionId` (a jornada): um por visita ao app (aba), enviado em `X-Session-Id`, ligado no `contextvars` do
     backend → **toda** linha de log da visita carrega. É o "id que segue todas as requisições do cliente".
   - `userRef`: referência **pseudônima** do usuário (HMAC do uid com segredo do servidor — nunca uid nem e-mail),
     para seguir um cliente ao longo de dias sem dado pessoal no log.
2. **Catálogo de eventos de jornada** (contrato único, como o `ErrorCode`): nome no padrão
   `<domínio>.<ação>.<resultado>` (`quote.record.ok`, `quote.record.queued`, `kit.save.rejected`,
   `auth.session.expired`, `billing.webhook.signature_rejected`…), cada um com os campos declarados. Evento fora do
   catálogo não compila (TS) / falha no teste (Python).
3. **Toda linha do backend** sai com `ts`, `severity`, `message` (= o evento), `requestId`, `sessionId`, `userRef`,
   `route`, `releaseSha` — por `bind_contextvars` no middleware, não por disciplina de quem escreve o log (fecha
   TB-10a/b/d/e/f).
4. **Frontend com um `logEvent()` só** (`shared/observability`), com o mesmo catálogo: em desenvolvimento escreve no
   **terminal do `pnpm dev`** (canal do TF-01); em produção vira rastro do Sentry, e exceção só para erro real
   (TF-37b). O Sentry do front e do back carregam as mesmas tags (`requestId`, `sessionId`, `userRef`, `release`).
5. **Legibilidade como entregável**: o `docs/observability.md` vira "como ler", com o catálogo de eventos e 3 jornadas
   de exemplo ("o cliente diz que o orçamento não sincronizou" → filtrar `sessionId` → a sequência de eventos em
   português técnico legível).
6. **Log como contrato testado**: um e2e percorre uma jornada e confere que as linhas produzidas têm os campos
   obrigatórios e só eventos do catálogo; e que nenhum dado pessoal (query string, e-mail, nome) aparece (TF-37c,
   TB-10e).
7. A alternativa do tracing distribuído do Sentry (`sentry-trace`, amostragem > 0) fica avaliada no ADR (custo ×
   ganho); os ids próprios valem com ou sem ele.

**Pontos que alimentam**: TF-37b, TF-37c, TF-35a (tentativas da fila), TF-01 (canal do terminal); TB-06a, TB-10a–g.

**Complemento do dono (2026-12-08, na decisão do TB-10) — logar todos os passos de toda requisição**: um interceptor
por onde passa **toda** requisição que chega ao backend, e o log registra **tudo** o que acontece dentro dela. Muito
log não é motivo para logar menos: é sinal de que o **backend** precisa ser otimizado. O alvo é o mais simples
possível, falando o máximo possível. Desenho proposto:
1. **Entrada e saída de toda requisição** (o interceptor — o middleware que já existe, virado ASGI puro): uma linha
   ao entrar (rota, método, ids) e uma ao sair, com o **resumo dos passos**: status, latência, `errorCode`, quantas
   consultas ao banco e o tempo somado, quantas chamadas externas (Mercado Pago, Google) e o tempo somado.
2. **Cada passo dentro da requisição, automático** (ninguém precisa lembrar de logar):
   - cada consulta ao banco (gancho de eventos do SQLAlchemy): tipo (`SELECT`/`INSERT`…), tabela, duração, linhas;
   - cada chamada externa (gancho do `httpx`): destino e caminho, status, duração;
   - o resultado da portaria (autenticado / recusado e por quê) e a decisão do entitlement (premium sim/não e a fonte);
   - cada evento de domínio do catálogo (item 2 acima: `quote.record.ok`, `billing.grant.written`…).
3. **"Tudo" = todo passo, não todo valor**: o que já está decidido continua valendo — nenhum dado pessoal ou segredo
   no log (TF-37c, TB-10e, LGPD). Concretamente: nunca o cabeçalho `Authorization`, nunca parâmetros das consultas,
   nunca corpo cru de pedido ou de resposta do MP; do corpo do pedido sai a **forma** (campos presentes, tamanhos) e
   uma lista fechada de campos seguros (ids, enums, status). O teste do item 6 prova que nada fora disso vaza.
4. **O excesso vira diagnóstico**: o resumo do item 1 torna o problema de desempenho visível no próprio log — uma
   listagem com dezenas de consultas é o N+1 do TB-38a aparecendo sozinho.
5. **Legível para uma pessoa**: em desenvolvimento, as linhas saem formatadas e coloridas no terminal (regra do TF-01);
   em produção, o mesmo conteúdo em JSON para o Cloud Logging. A gravidade separa o que importa (`info` para passos,
   `warning` para recusas, `error` para falhas) sem esconder nada.
6. Os passos do item 2 são, na prática, *spans* de tracing: o ADR (item 7 acima) decide se viram linhas próprias,
   tracing do Sentry/OpenTelemetry, ou os dois.

**Decisão do dono (2026-12-08)**: como sugerido, inclusive o limite do item 3 ("tudo" = todo passo, não todo
valor).


### ARQ-06 — Componente burro: nenhuma regra de negócio dentro do componente (origem: dono, 2026-12-08)

**Regra do dono**: lógica, validação e regra de negócio **não ficam no componente**. Telas, páginas e componentes só
chamam hooks e desenham — "o mais simples e o mais burro possível". O que é regra fica em hooks, stores ou funções
de domínio; onde exatamente, tanto faz, desde que fora do componente. Estende o ARQ-03 (que já põe leitura e
alteração de cada domínio em hooks de `entities/<domínio>`) para **toda** a lógica. Conferida contra as decisões
anteriores: **não contradiz nenhuma**.

**Medido (2026-12-08)**: até **30** `.tsx` de produção importam direto `pricing-core`, o cliente gerado
(`shared/api/generated`) ou `@tanstack/react-query` (inclui imports só de tipo; lógica sem import, como contas em
`useMemo`, não entra na conta). Exemplos já registrados: TF-26d (`premiumGate` 5× numa tela), TF-27d (três
mecanismos de validação num formulário).

**Leituras decididas (para encaixar no que já está decidido)**:
1. **"Dentro do hook" = "fora do componente"**: a regra de negócio é **função pura** (testável sem React — como o
   cálculo de preço em `entities/pricing`, TF-18b); o hook só costura (regra + servidor + cache).
2. **Sem pasta `services/`**: os lugares são os segmentos do FSD-Lite — `model/` (hooks e stores), `lib/` (funções
   puras), `api/` (cliente). Um segundo nome para a mesma coisa iria contra o ARQ-02.
3. **Stores pelo ARQ-03 §5**: dado do servidor no React Query; rascunho e estado de tela no Zustand; ambos atrás do
   hook do domínio. Dado do servidor nunca copiado no Zustand.
4. **Estado puramente visual pode ficar no componente** (aberto/fechado, aba ativa, item em foco — como o "alvo" do
   TF-24f). Toda decisão de negócio ("pode salvar?", "quanto custa?", "é válido?", "é premium?") sai.

**A guarda que impede a volta**: o lint de fronteiras proíbe arquivos de componente de importar `pricing-core`, o
cliente gerado, `@tanstack/react-query` e `zod` — só hooks/funções do `model/`/`lib/`. Os ~30 casos medidos entram
como lista de dívida que só pode diminuir. Vira ADR na etapa de arquitetura, junto do ARQ-03.

**Pontos que alimentam**: TF-26d, TF-26f, TF-27d, TF-24f (leitura 4), TF-18b (leitura 1); toda correção de tela das
etapas seguintes.

### ARQ-07 — Entidades com relacionamento definido: cada valor mora num lugar só (origem: TB-17d, 2026-12-08)

**Regra do dono**: o relacionamento entre as entidades (catálogo, produto, kit, simulação…) segue o padrão da
orientação a objetos e precisa estar **bem definido**. Um valor mora em **um lugar só**; os outros lugares o
**referenciam** (chave estrangeira) e o reutilizam — nunca o copiam. "Se isso não está definido, vamos definir."

**Estado medido (2026-12-08)**:
- O produto **não guarda preço calculado** (o preço é sempre recalculado no aparelho). O que se repete são as
  **entradas** do custo — os valores do filamento (custo e peso do rolo…) e da impressora (valor, vida útil,
  energia, manutenção): em **8 lugares** (`Filament`/`Printer`; a cópia `filament_*`/`printer_*` no `Product`; as
  listas de cópia ao apagar filamento e impressora; a cópia inteira em `BomLine`, regravada a cada salvamento do
  kit; a degradação de kits e de simulações; o resolvedor do catálogo, 2×) e em 7 arquivos de teste (TB-17d,
  TB-60b). Esquecer um lugar faz o campo sumir em silêncio num caminho só — a classe do TF-27a.
- **Por que as cópias existem** (decisões aceitas, não acidente): o comportamento D3/D6 das specs 007/008 — o item
  ligado reflete edições do catálogo (D3) e, se o item do catálogo for apagado, **degrada para os últimos valores,
  editáveis** (D6). O mecanismo escolhido foi copiar: ADR-0017 §4 (produto "manual" = sem link, com os valores nele) e
  §6 (a linha do kit regrava a cópia inteira a cada salvamento), ADR-0021 (a base da simulação sem chave estrangeira,
  com cópia capturada).

**Desenho (confirmado pelo dono em 2026-12-08; ADR com o `arquiteto`, execução no opus — domínio de preço)**:
1. **Mapa de entidades** (cada seta = chave estrangeira obrigatória, salvo indicado):
   - `Conta` 1—N `Filamento`, `Impressora`, `Produto`, `Kit`, `Simulação`, `Orçamento/Histórico`.
   - `Produto` N—1 `Filamento`; `Produto` N—1 `Impressora`. Os valores do filamento e da impressora moram **só** nas
     tabelas deles.
   - `Kit` 1—N `LinhaDoKit`; `LinhaDoKit` N—1 `Produto` (+ quantidade). A linha não copia entrada nenhuma.
   - `Simulação` N—1 `ItemPrecificável` (super-tabela de `Produto` e `Kit` — ver "Base em POO"; substitui as "duas
     chaves + exatamente uma").
   - `Produto`/`Simulação` → `Catálogo de tarifas` pela chave da categoria/canal (o catálogo é global, não da conta).
2. **Apagar não copia — apagar é marcar** (`deleted_at`, que filamento, impressora e produto já têm): quem referencia
   continua apontando para a mesma linha, que mantém os valores; a tela mostra o estado degradado. O D6 continua
   valendo (preço continua, aviso honesto), sem cópia.
3. **(Substituído pelo refinamento "Base em POO": Objeto de Valor embutido.)** ~~Valor "avulso" é uma entidade própria, não uma cópia~~: o produto feito com valores digitados (sem filamento do
   catálogo) ganha um filamento/impressora **privado** dele (fora da lista do catálogo). "Editar o valor degradado" =
   editar esse privado. Mesmo formato para todos os casos — some o "link **ou** cópia".
4. **A exceção, por desenho: a foto congelada.** O histórico e o orçamento enviado (ADR-0019, ADR-0034) continuam
   cópia imutável do momento — um orçamento enviado ao cliente não pode mudar quando o filamento muda de preço. Não é
   relacionamento; é documento.
5. **A guarda que impede a volta**: o teste de modelo × banco (TB-14d) mais uma regra de revisão — coluna nova que
   repete uma coluna de outra entidade precisa citar a exceção do item 4 ou não entra.

**Base em POO — por que referência, e de onde vem (pergunta do dono, 2026-12-08: "o importante não é
necessariamente ter uma chave estrangeira, mas seguir as regras da POO")**:
- **Associação por referência, não por cópia**: em POO um objeto guarda uma *referência* ao outro (o `Produto` tem um
  `filamento`, não `custoDoRolo` próprio) — encapsulamento e Especialista da Informação (GRASP, Larman).
- **A chave estrangeira é o mapeamento da referência**, não a regra: o banco relacional não guarda ponteiros, e o padrão
  objeto-relacional é *Foreign Key Mapping* (Fowler, *Patterns of Enterprise Application Architecture*, 2002); o
  `relationship()` do SQLAlchemy é isso.
- **DDD** (Evans, 2003; Vernon, *Implementing DDD*, 2013): **Entidade** (identidade, compartilhada — filamento,
  impressora, produto, kit) é referenciada **por identidade**; **composição/Agregado** (a linha pertence ao kit e
  morre com ele — Fowler, *Dependent Mapping*); **Objeto de Valor** (sem identidade, não compartilhado) mora **embutido**
  no dono (Fowler, *Embedded Value*).
- **Referência polimórfica** ("produto OU kit"): em POO, polimorfismo — os dois são um "item precificável". O `tipo +
  id` sem chave de hoje é o antipadrão *Polymorphic Associations* (Karwin, *SQL Antipatterns*). Das saídas aceitas, a
  mais fiel à POO é *Class Table Inheritance* (Fowler): uma super-tabela "item precificável", com produto e kit como
  especializações; simulação (TB-20) e observação (TB-19) referenciam a super-tabela. (O "arco exclusivo" — duas
  chaves + "exatamente uma" — é a alternativa mais simples, menos fiel.)
- **Refinamento do item 3 (o "avulso")**: valores digitados num produto que não são um filamento do catálogo não têm
  identidade nem são compartilhados — são **Objeto de Valor embutido** no produto (*Embedded Value*), não uma entidade
  "privada" (que seria simular POO). Continua "um lugar só": é o único lugar desses valores; o que o ARQ-07 elimina é a
  cópia de algo que já existe em outro lugar.

**Decisão do dono (2026-12-08, segunda)**: como sugerido — referência polimórfica pela super-tabela "item
precificável" (*Class Table Inheritance*), para simulação e observação; "avulso" = Objeto de Valor embutido no produto
(*Embedded Value*), substituindo o "filamento/impressora privado" do item 3 e do D2 anterior.

**Muda decisões aceitas** (por isso o dono confirma antes): ADR-0017 §4 e §6, ADR-0021 (base sem chave estrangeira)
e o mecanismo de D6 das specs 007/008 — o comportamento de produto fica, o mecanismo muda. Vira ADR novo que
substitui essas partes, com migração de dados (cópias atuais viram filamentos/impressoras privados ou referências).

**Pontos que alimentam**: TB-17d, TB-16b (base comum), TB-14d, TB-60b; TF-27a; e, ao ler, TB-18 (kit), TB-20
(simulação), TB-35/TB-37/TB-38 (rotas que copiam).

**Decisão do dono (2026-12-08)**: como sugerido — ARQ-07 adotado; o mecanismo de cópia dos ADR-0017 §4/§6 e do
ADR-0021 será substituído (comportamento D3/D6 preservado); "avulso" = filamento/impressora privado do produto;
histórico e orçamento seguem foto congelada (a exceção).

### ARQ-08 — Assinaturas: regras de negócio, padrão de mercado e um admin que unifique as duas portas (origem: dono, na leitura do TB-49, 2026-12-08)

**Pedido do dono**: o estado da assinatura deve seguir um **padrão**, e não ser reinventado. Pesquisar padrões de
mercado (inclusive em Python), principalmente para **Mercado Pago** e **Google Play** — as duas portas de entrada. É
preciso um **admin que unifique as duas** para gerenciar as assinaturas (framework ou do zero, a decidir). Antes de
qualquer solução: **regras de negócio muito bem postas** e uma análise mais aprofundada — "tirar um pouco mais de tempo
para analisar, ao invés de já vir com uma solução".

**Primeira leitura do que existe (pesquisa de 2026-12-08, a aprofundar)**:
1. **Há modelo de estados consagrado**, e ele é parecido nos grandes:
   - Google Play (`subscriptionsv2`): `PENDING`, `ACTIVE`, `IN_GRACE_PERIOD` (mantém acesso), `ON_HOLD` (retenção de
     conta: **bloqueia** acesso), `PAUSED`, `CANCELED` (acesso até o fim do período), `EXPIRED`; notificações em tempo
     real (RTDN) por Pub/Sub, ex. `SUBSCRIPTION_RECOVERED`, `SUBSCRIPTION_RENEWED`.
   - Stripe: `incomplete`, `incomplete_expired`, `trialing`, `active`, `past_due`, `unpaid`, `paused`, `canceled`
     (terminal; voltar = assinatura nova).
   - Mercado Pago (pré-aprovação): `pending`, `authorized`, … `cancelled` (a lista completa não está numa página só —
     medir no T002); tópicos `subscription_preapproval` e `subscription_authorized_payment`; **cancela sozinho após 3
     parcelas recusadas**.
   - O nosso modelo atual (`pending|authorized|grace|paused|cancelled`) é uma versão parcial disso, sem a distinção
     "carência (com acesso)" × "retenção (sem acesso)" nem "expirada", e sem mapa explícito de cada provedor para ele.
2. **Achado que pode mudar decisões já tomadas**: uma página da documentação do MP diz que notificação não respondida
   com 200/201 **é perdida e não é reenviada** — o contrário da premissa do 503 honesto (015/A2, TB-41, TB-42a, TB-44a:
   "o MP reenvia"). **Confirmar no T002 antes de tudo**; se valer, a reconciliação deixa de ser rede e vira caminho
   principal.
3. **Serviços que unificam lojas**: o RevenueCat unifica Google Play, App Store, Stripe, Paddle e cobrança web própria,
   com painel e "entitlements" — mas **não suporta Mercado Pago** (nada encontrado). Usá-lo implicaria trocar o MP na web
   por Stripe/Paddle/RevenueCat Billing (decisão de negócio: meios de pagamento no Brasil, custo por receita).
   O Kill Bill (código aberto, com admin) não tem plugin de Mercado Pago (seria escrito em Java).
4. **Admin em Python no nosso stack**: o **SQLAdmin** (FastAPI + SQLAlchemy assíncrono, interface pronta) dá a listagem e
   a edição das tabelas; as ações de negócio (conceder, revogar, cancelar, reconciliar) entram como ações próprias que
   chamam as MESMAS funções do domínio — nunca editar o livro direto.
5. **O nosso desenho já segue o padrão "entitlement agnóstico à loja"** (o mesmo conceito do RevenueCat): o livro de
   concessões (ADR-0012) + o `VerifiedEvent` único. O que falta é o **modelo canônico de estados** explícito, com a
   tabela de transições e o mapa de cada provedor para ele (Strategy por provedor, TB-43b).

**Caminhos a analisar (nenhum decidido)**: (A) **comprar** — RevenueCat ou similar, trocando o MP na web; (B) **construir
sobre o padrão** — máquina de estados canônica (modelada no ciclo do Google Play/Stripe), um adaptador por provedor,
admin pelo SQLAdmin com ações do domínio; (C) **híbrido**.

**Regras de negócio a definir antes** (`product-owner`, com o dono): o que cada estado dá de acesso; carência e retenção
por provedor (o Play configura as dele no Console); cancelar (fim do período × imediato); estorno e chargeback; pausa
(permitir?); reassinar; mudar de mensal↔anual; **a mesma pessoa nas duas portas** (impedir cobrança dupla); cortesia e
beta; o que o admin pode fazer, quem, e a trilha de auditoria; LGPD.

**Processo proposto**: análise dedicada — `product-owner` (regras), `arquiteto` (comprar × construir, ADR), `seguranca`
(admin e webhooks), medições do T002 no sandbox do MP e do Play. As decisões já tomadas na cobrança (TB-15, TB-41 a
TB-48, TB-53, TB-55) ficam **sujeitas ao ARQ-08**: o problema que cada uma aponta continua valendo; o mecanismo pode mudar.

**Fontes da pesquisa**: ciclo de vida de assinatura do Google Play
(developer.android.com/google/play/billing/lifecycle/subscriptions); referência RTDN
(developer.android.com/google/play/billing/rtdn-reference); webhooks do Mercado Pago
(mercadopago.com/developers/en/docs/your-integrations/notifications/webhooks) e assinaturas sem plano
(mercadopago.com.br/developers/en/docs/subscriptions/integration-configuration/subscription-no-associated-plan/authorized-payments);
estados do Stripe (docs.stripe.com/billing/subscriptions/overview); RevenueCat Web (revenuecat.com/docs/web/overview);
SQLAdmin (github.com/aminalaee/sqladmin).

**Decisões do dono (2026-12-08, sobre o ARQ-08)**:
- **RevenueCat (ou trocar de provedor) está fora**: o Mercado Pago fica — o dono tem loja no Mercado Pago e no Mercado
  Livre e quer **unificar todas as vendas** (Mercado Livre + assinaturas). A solução é construída com o que existe.
- **Regras de negócio**: sessão conjunta dono + `product-owner`, estado por estado, antes de qualquer desenho.
- **Admin**: medir o esforço de um admin nosso, reaproveitando as funções Python — "talvez essa seja a solução, pelo
  menos por enquanto".

**Esforço medido de um admin nosso (2026-12-08)**:
- **O que já existe para reaproveitar** (≈1.380 linhas em `app/scripts/`, `app/billing/`, `app/entitlement/`):
  conceder/revogar/listar concessões (`scripts/grant_premium.py`: `grant`, `revoke`, `list_grants`), apagar conta
  (`scripts/erase_account.py`: `build_plan`, `erase`), reconciliar (`billing/reconcile.py: reconcile_all`), cancelar e ler
  assinatura (`billing/subscription.py`), estado do Premium (`entitlement.read_entitlement_state`), processar evento
  (`grant_writer.process_verified_event`).
- **O que falta em QUALQUER opção** (a maior parte do esforço, e que já é devido por outros pontos):
  1. **Serviços de domínio chamáveis** — `grant`/`revoke`/`erase` hoje moram em scripts de CLI, síncronos e com SQL cru;
     viram funções assíncronas do domínio, e o CLI e o admin passam a ser só "portas" para elas (TB-52, TB-53, ARQ-02,
     Strategy do TB-43b).
  2. **Quem é admin** — papel declarado (ex.: *custom claim* `admin` no Firebase, concedido por CLI), conferido no
     servidor a cada ação, com revogação conferida (TB-08c).
  3. **Trilha de auditoria** — tabela só-acrescenta `admin_actions` (quem, o quê, alvo, motivo, quando, `requestId` do
     ARQ-05), com a mesma trava do livro (TB-14b).
  4. **O modelo canônico de estados** do ARQ-08 — sem ele, o admin mostraria estados do MP, não da plataforma.
- **Opção 1 — admin gerado no backend (SQLAdmin, ou Starlette-Admin)**: montado em `/admin` no FastAPI; telas
  geradas das tabelas (listar, filtrar, detalhe), **somente leitura** sobre o livro, as assinaturas e os eventos (criar,
  editar e apagar desligados — o livro nunca é editado à mão); as ações (conceder, revogar, cancelar, reconciliar,
  apagar conta) são ações próprias que chamam os serviços do item 1. O SQLAdmin traz `AuthenticationBackend` (login
  próprio a integrar com o Firebase) e páginas próprias (`BaseView`); o Starlette-Admin documenta ações com `@action`
  e formulário de confirmação. Esforço: **pequeno** depois dos pré-requisitos (≈ uma fatia pequena). Custos: interface
  fora do design system (aceitável para ferramenta interna), sessão por cookie no backend (superfície nova — `seguranca`
  revisa: CSRF, sessão), maturidade da biblioteca a conferir (o SQLAdmin parece ter mudado de organização no GitHub).
- **Opção 2 — admin próprio no app (React, rota `/admin`, endpoints `/api/v1/admin/*`)**: mesmo login (Bearer do
  Firebase), mesmo DS, mesmos padrões (Orval, Query, testes, e2e); telas de lista/filtro/paginação/detalhe e endpoints
  escritos por nós. Esforço: **2 a 3 fatias**. Vantagem: cresce para o **painel unificado de vendas** (Mercado Livre +
  assinaturas) que o dono quer, o que um CRUD gerado não faz bem.
- **Leitura**: os pré-requisitos (1–4) são o ativo e servem às duas opções; a Opção 1 resolve "gerenciar assinaturas
  agora" barato, e a Opção 2 vem quando o painel de vendas unificado entrar no roadmap, reaproveitando os mesmos
  serviços. A escolha final sai junto com as regras de negócio e o ADR do `arquiteto`.
- Fontes: SQLAdmin — autenticação (aminalaee.github.io/sqladmin/authentication) e repositório
  (github.com/aminalaee/sqladmin); Starlette-Admin — ações (jowilf.github.io/starlette-admin/user-guide/actions).

### ARQ-09 — De onde vêm as tarifas dos marketplaces: API × ingestão (origem: dono, na leitura do TB-51, 2026-12-08)

**Pedido do dono**: "não é possível que não exista uma solução" que devolva as tarifas de Mercado Livre, Shopee e Amazon
por API. Análise mais profunda antes de seguir com o caminho manual/automatizado de hoje (o `fee-ingest` do 017, que lê
as páginas oficiais e gera o `catalog.json`).

**Primeira leitura (pesquisa de 2026-12-08, a aprofundar)**:
| Marketplace | API oficial de tarifa? | O que ela dá | Ressalvas |
|---|---|---|---|
| **Mercado Livre** | **Sim** — `GET /sites/MLB/listing_prices?price=&category_id=&listing_type_id=` | comissão (`sale_fee_amount`, `sale_fee_details`) por preço, categoria e tipo de anúncio (Clássico/Premium) | a taxa fixa passou a depender do tipo de logística (`logistic_type`, `shipping_mode`); pede app autorizado. Já conhecida no projeto: 014 D1–D4 e a US6-ML (gateada pelas 8 condições do `seguranca` + autorização separada do dono — **nada aqui a autoriza**) |
| **Amazon** | **Parcial** — SP-API *Product Fees* (`getMyFeesEstimateForASIN`/`ForSKU`) | estimativa de tarifas para um ASIN/SKU a um preço proposto | exige conta de vendedor autorizada; é por **produto**, não por categoria; "estimativa, não garantida"; 1 req/s |
| **Shopee** | **Não encontrada** | só dados **depois** da venda (repasse/escrow, extrato) | a regra de tarifa segue publicada em página, não em API (confirmar na Open Platform) |
| Agregadores/ERPs (Bling, UpSeller, calculadoras) | **Não como API consumível** | calculadoras para o usuário; ERPs leem a tarifa **cobrada** em pedidos já feitos | — |

**Leitura**: não existe um serviço único que devolva as três; o Mercado Livre tem API boa, a Amazon tem estimativa por
produto com conta de vendedor, a Shopee não tem. Uma pergunta de produto aparece por baixo: **tarifa pública (catálogo
global, para qualquer vendedor, antes de anunciar)** × **tarifa da conta do vendedor (via OAuth com a conta dele —
exata, inclusive contrato próprio)**. A segunda conversa com o ARQ-08: o dono quer unificar as vendas do Mercado Livre,
e a mesma conexão OAuth com o ML serviria às vendas e às tarifas.

**Segunda busca, aprofundada e incluindo serviços pagos (2026-12-08, a pedido do dono — a primeira tinha sido uma
busca genérica só)**:
- **Achado — API paga de terceiro**: "Mercado Livre, Shopee & TikTok Shop Fee Calculator (Brazil)", um *actor* no Apify
  (apify.com/tiagobquadros/brazil-marketplace-fee-calculator): API com OpenAPI e cliente Python, cobrança por uso (a
  partir de US$ 2 por 1.000 cálculos); devolve tarifas, repasse e margem por produto; diz usar "as tabelas oficiais de
  2026". **Não cobre a Amazon.** Ressalvas: mantido por um autor individual, sem garantia/SLA nem fonte por número;
  precisão a conferir contra as páginas oficiais.
- **Shopee — Affiliate Open API** (oficial): devolve taxas de comissão por produto, mas é a comissão de **afiliado**
  (paga pela Shopee e pelo vendedor ao afiliado), não a tarifa do marketplace ao vendedor; exige ser afiliado aprovado.
  Não serve como fonte de tarifa.
- **Shopee — Open Platform**: tarifas só como dado de pagamento do vendedor autorizado (pós-venda).
- **Mercado Livre**: a API `listing_prices` respondia sem autenticação até 2025 e agora exige credencial de aplicação
  (aintegrare.com.br/ferramentas/tarifas-marketplaces).
- **Integradores/ERPs** (Anymarket, Plugg.to, Hub2b, Ideris, Olist, Bling): nenhum endpoint público de tarifa estimada
  encontrado; publicam tabelas em blog. **Real Trends / Nubimetrics**: ferramentas de análise por assinatura, sem API de
  tarifa documentada encontrada.
- **Sinal de defasagem**: várias fontes de 2026 descrevem mudança da Shopee em 01/03/2026 (comissão por faixa de preço,
  taxa fixa por item, fim do teto) com números divergentes entre si; o nosso catálogo é de agosto e o `fee-refresh` está
  parado desde setembro (TP). Conferir se o `catalog.json` está atrasado é parte desta análise.
- **Leitura**: existe API paga, mas só para ML + Shopee (+TikTok), de um autor individual. Uso possível sem dependência
  crítica: como **segunda fonte de conferência** no `fee-refresh` (o nosso catálogo × a API dele — divergência acende
  alerta), não como fonte primária de preço.

**Caminhos a analisar (nenhum decidido)**: (A) manter o catálogo global e trocar a FONTE por marketplace — ML pela API,
Amazon pela SP-API com a conta da casa e ASINs representativos por categoria, Shopee pela página; (B) tarifa pela conta
do vendedor (OAuth) onde houver API, catálogo global como padrão para quem não conectar; (C) híbrido.

**Independe da fonte**: o catálogo continua sendo consumido por apps instalados de versões diferentes — o TB-51a
(versão de formato comparada) vale em qualquer caminho.

**Processo proposto**: análise dedicada com `product-owner` (tarifa pública × da conta), `arquiteto` (ADR da fonte por
marketplace, revisitando ADR-0010 e o 017), `seguranca` (OAuth com conta de terceiro — as 8 condições da US6-ML);
medições: chamar a API do ML e a SP-API num ambiente de teste e comparar com o `catalog.json`.

**Fontes**: Mercado Livre — tarifas por anúncio (developers.mercadolivre.com.br/en_us/fees-for-listing) e comissão
por vender (developers.mercadolivre.com.br/pt-br/comissao-por-vender); Amazon SP-API — Product Fees
(developer-docs.amazon.com/sp-api/docs/product-fees-api); Shopee — lista de APIs (docs.celigo.com/hc/en-us/articles/18977971017883);
Bling — taxas de marketplace (blog.bling.com.br/taxas-marketplace).

**Direção do dono (2026-12-08)**: sem API única, construir **um motor de busca de tarifas robusto, para todos os
marketplaces**, mais confiável para quem consome a aplicação. A análise geral (não só do `catalog.json`) foi
acrescentada ao TB-51 como **TB-51d**; o ADR deste ARQ desenha o motor.

**Complemento do dono (2026-12-08, na decisão do TB-51) — detectar e corrigir sozinho o que ficar legado**: além do
motor, automatizar (a) a **identificação** de integração legada/depreciada quando um marketplace mudar (os três de hoje
e os próximos) e (b) a **correção**, por CI/CD, rede de agentes ou outra forma. Primeiro desenho, para o ADR:
1. **Sinais de mudança, de três tipos**:
   - **anunciados** — páginas de mudanças e de descontinuação de cada marketplace (changelog de desenvolvedores do
     Mercado Livre, calendário de descontinuação da SP-API da Amazon, avisos da Open Platform da Shopee), lidas pelo
     mesmo robô e comparadas por assinatura; cabeçalhos de descontinuação das próprias APIs (ex.: `Deprecation`/`Sunset`);
   - **observados** — o coletor que falha passa a classificar a falha (formato mudou × língua mudou × rede × credencial)
     em vez de só "não lido"; um teste-canário por marketplace roda diariamente contra a fonte real;
   - **divergência** — a conferência de duas fontes do item 2 que discorda.
2. **Correção automatizada, com o dono no fim da linha**: um agente agendado (CI ou rotina de agentes) recebe o sinal,
   reproduz a falha com a evidência guardada, propõe a correção (parser, mapeamento, nova regra), roda o gate e **abre um
   PR** com a evidência, o diff do catálogo e o motivo. **Nunca publica sozinho**: tarifa é dinheiro, e a regra já
   decidida no item 2 vale (divergência → revisão humana); todo merge segue autorizado pelo dono.
3. **Marketplace novo entra pelo mesmo molde**: implementar a interface do coletor + declarar as fontes de sinal; o resto
   (vida, conferência, PR) vem de graça.
4. **Custo controlado**: os agentes só acordam com sinal (não varrem por rotina cara); cada execução com custo real
   entra no `docs/token-ledger.md` (regra do projeto).

### ARQ-10 — Painel de saúde no admin (origem: dono, no gate do ADR-0041, 2026-12-11)

**Pedido do dono**: o admin precisa de um painel para analisar a saúde da aplicação, parecido com o Datadog ou o
CloudWatch da AWS, sem contratar ferramenta paga, desde que o custo de desenvolvimento não seja alto. O painel mostra:
- o estado dos pagamentos e das assinaturas;
- a saúde e o estado da plataforma, e os logs;
- o que cada usuário fez no dia;
- os logins: quantos foram feitos, e se uma conta está sendo usada por uma pessoa ou por mais de uma.

Esses dados serão acompanhados 24 h por agentes de IA, parte de uma rede de agentes que o dono planeja, um para cada
área da empresa.

**Fronteiras já fixadas**:
- ADR-0038: eventos de catálogo, sem PII, `userRef` em HMAC, 30 dias de log de aplicação, Sentry só para erro;
- ADR-0041: o admin em `/admin`, num endereço próprio, com 2º fator e a trilha `admin_actions`.

**A analisar**: `arquiteto` (fonte dos dados: Cloud Logging/Monitoring × tabela própria; custo) e `seguranca` (LGPD do
rastreio de comportamento e de login; leitura por agentes). Sem ADR ainda; não bloqueia a etapa 2.

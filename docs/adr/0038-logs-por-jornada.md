# ADR-0038: Logs legíveis por jornada — três ids, um catálogo de eventos e todo passo de toda requisição (ARQ-05)

- **Status**: Accepted (2026-12-08 — decisão do dono no fim)
- **Date**: 2026-12-08
- **Deciders**: Jonatan (owner) + arquiteto (revisão de dado pessoal/LGPD: `seguranca`, seção própria no fim)
- **Origem**: ARQ-05 (`docs/homologacao/tecnica/README.md`), nascido do TF-37; complemento do dono "logar todos os passos
  de toda requisição" e a decisão do limite ("tudo" = todo PASSO, não todo VALOR), ambos de 2026-12-08
- **Pontos que alimentam**: TF-01 (canal do terminal), TF-35a, TF-37a–e · TB-06a, TB-06f, TB-07c, TB-07d, TB-08b,
  TB-08d, TB-09e, TB-10a–g (TB-10e OBRIGATÓRIA antes do deploy, LGPD), TB-23e, TB-29c, TB-38a, TB-39c, TB-44a, TB-48c ·
  TF-38b · TP-16c (interface, ver §12)
- **Relaciona**: ADR-0002 §5 (observabilidade; este ADR o **emenda**, ver Consequências) · ADR-0005 (ambientes) ·
  ADR-0029 (cópia gerada conferida byte a byte) · ADR-0035 (a decisão de acesso vira passo logado; o arquivo de contrato
  mora no backend) · ADR-0036 (o que se repete vai para um lugar só; `shared/observability`)
- **Fronteiras**: ARQ-08 (assinaturas) e ARQ-09 (tarifas) **não** são decididos aqui; este ADR só fixa a interface
  (§12).

> **Convenção deste ADR.** **[medido]** = lido no código em `019-polish` @ `beb7031`, em 2026-12-08, por leitura e
> busca (Grep/Glob). Nada foi executado: este agente não tem terminal. **[medido na homologação]** = número registrado
> nas abas TF/TB/TP (com execução em memória feita lá), não remedido hoje. **[verificado]** = conferido na documentação
> oficial em 2026-12-08 (fontes no fim). **[suposição]** = conclusão não conferida, que precisa ser medida antes de
> virar código. O que não tem marca é proposta deste ADR.

## Context

**O pedido do dono** (ARQ-05, 2026-12-07): o Sentry e os logs só valem se uma **pessoa** os entender. Logs
estruturados por jornada do cliente e um id que siga **todas** as requisições de quem usa a plataforma. **Complemento
(2026-12-08)**: um interceptor por onde passa toda requisição, registrando **todo passo** dentro dela (banco, chamadas
externas, portaria, entitlement, eventos de domínio); muito log não é motivo para logar menos — é sinal de que o
backend precisa ser otimizado. **Limite decidido**: "tudo" = todo passo, não todo valor. Nunca o `Authorization`, nunca
parâmetros de consulta, nunca corpo cru; do corpo do pedido só a **forma** e uma **lista fechada de campos seguros**.

**Restrições que não se negociam**:
- **Constituição VIII**: estrutura, comunicação entre aplicações e padrões são decididos com o dono. As perguntas do
  fim são bloqueantes.
- **Constituição IV**: o servidor continua a autoridade; nada aqui move decisão para o cliente.
- **Deploy adiado até a v1**: o desenho precisa funcionar **em dev desde já** (terminal do `pnpm dev` e do `uvicorn`) e
  estar pronto para o Cloud Run sem retrabalho.
- **Decisões da etapa 1 que este ADR cumpre** (nenhuma é contrariada):
  - TF-37b: ao Sentry como exceção só 5xx, resposta malformada e código desconhecido; 403 de Premium, status 0 e 401
    viram rastro + evento de jornada.
  - TF-37c: nenhuma query string sai do aparelho; teste prova que `?q=Maria` não vai ao Sentry; `seguranca` revisa.
  - TF-35a: a fila ganha espera crescente; as tentativas viram eventos.
  - TF-01: o terminal do `pnpm dev` é o canal de diagnóstico; nada disso entra no build de produção.
  - TB-06a: a exceção não prevista é capturada **dentro** do CORS e do middleware de correlação.
  - TB-10a–g: `errorCode` em toda linha de requisição; ids presos no contexto; um nome só; recusa de assinatura em
    `warning`; `severity`/`message`; só o tipo da exceção na linha de requisição; todo log do processo no mesmo JSON,
    sem o access log do uvicorn; middleware ASGI puro; configuração uma vez; o `/health` continua logado, com marca.
  - TB-44a: 401/403 do Mercado Pago = log de **erro** (configuração).
  - TB-38a: a contagem de consultas expõe o N+1 sozinha.

**Por que o problema é estrutural, e não pontual [medido]**:
- O backend tem **27 chamadas de log** (inventário abaixo). **2** levam o id da requisição, com **dois nomes**
  (`correlationId`, `correlation_id`). Nenhum `bind_contextvars` existe, embora o `merge_contextvars` esteja ligado
  (`backend/app/observability.py:_configure_structlog`).
- Os nomes de evento são texto livre (`auth_rejected`, `grant_written`, `snapshot_replay`); o nível é escolhido por
  quem escreve, e as 7 recusas de assinatura do webhook saem em `info`.
- **Três linhas gravam o `uid` cru** do Firebase (`billing/grant_writer.py`: `grant_written`, `grace_opened`,
  `grants_revoked`), enquanto dois comentários afirmam que "o repo não loga `uid` hoje em nenhum ponto"
  (`auth.py:verify_id_token`, `entitlement/__init__.py:require_entitlement`).
- O frontend **não envia id nenhum**; o CORS (`main.py:create_app`, `allow_headers=["Authorization","Content-Type",
  "Accept"]`) nem permitiria. Não há log de jornada no app; o Sentry recebe toda `ApiError` como exceção.
- O Sentry do **backend**, quando o DSN for ligado, enviaria por padrão o corpo JSON do pedido, a query string e as
  variáveis locais do quadro da exceção (onde mora `claims.email`) **[verificado na documentação do sentry-sdk 2.x; a
  versão travada é 2.63.0, medido no `uv.lock`]**. Nada no `sentry_sdk.init` de hoje desliga isso.
- Nenhuma guarda (lint ou teste) impede `console.*`, `import "@sentry/react"` fora de `shared/observability`, ou um
  campo pessoal numa linha de log.

## Inventário

### 1. Toda chamada de log do backend [medido]

**Como contei**: Grep em `backend/app/` por `_log\.|log\.(info|warning|error|debug|exception|critical)|logger\.`
(28 ocorrências, das quais 1 é `logging.INFO` na configuração, não uma chamada) e por `structlog.get_logger` (11
módulos). Cada ocorrência lida no arquivo para extrair evento, nível e campos. Os `print(` dos scripts de CLI estão na
tabela 2. **Total: 27 chamadas**, que batem com o número do TB-10.

| # | Arquivo:símbolo (`backend/app/`) | Evento | Nível | Leva o id? | Pode vazar dado pessoal? |
|---|---|---|---|---|---|
| 1 | `observability.py:_emit` | `request` | `info` (inclusive no 500) | sim, `correlationId` | **sim**: `excMessage=str(exc)` (TB-10e) |
| 2 | `errors.py:_handle_unexpected` | `unhandled_error` | `error` | sim, `correlation_id` (outro nome) | **sim**: o traceback leva a mensagem da exceção. Uma `IntegrityError` do Postgres carrega o `DETAIL` com os valores da chave (ex.: o `name_norm`) **[suposição a medir com psycopg 3]** |
| 3 | `main.py:lifespan` | `billing_config_status` | `info` | — (subida) | não |
| 4–6 | `auth.py:verify_id_token`, `current_claims` | `auth_rejected` (`token_expired`, `invalid_token` + `exc_type`, `missing_bearer_token`) | `info` | não | não (nunca o token) |
| 7–8 | `entitlement/__init__.py:require_entitlement`, `require_catalog_read` | `entitlement_denied` (`gate`, `status`) | `info` | não | não |
| 9–15 | `billing/signature.py:verify_signature` | `webhook_signature_rejected` × 7 motivos | `info` (TB-10b: deveria ser `warning`) | não | não |
| 16 | `api/billing.py:mercadopago_webhook` | `billing_webhook_provider_unavailable` (`event_type`, `data_id`, `reason`) | `warning` | não | id de recurso do MP (ratificar, §Seguranca) |
| 17 | `billing/grant_writer.py:process_verified_event` | `event_unmatched` (`subscription_ref`, `kind`) | `info` | não | id de recurso do MP |
| 18 | idem | `event_kind_not_processed` | `info` | não | não (uuid interno) |
| 19 | idem | `event_unboundable` | `info` | não | não |
| 20 | idem | `grant_written` (`account_uid`, …) | `info` | não | **sim: `uid` cru** |
| 21 | `grant_writer.py:_open_grace` | `event_unboundable` | `info` | não | não |
| 22 | idem | `grace_opened` (`account_uid`, …) | `info` | não | **sim: `uid` cru** |
| 23 | `grant_writer.py:_revoke_for_refund` | `grants_revoked` (`account_uid`, `count`) | `info` | não | **sim: `uid` cru** |
| 24 | `billing/reconcile.py:reconcile_all` | `reconcile_subscription_unreachable` (`mp_preapproval_id`, `reason`) | `warning` | não | id de recurso do MP |
| 25 | `api/naming.py:flush_with_unique_name` | `name_conflict_resolved` (`index`, `base`, `final`, `attempt`) | `info` | não | **sim: o nome digitado pelo vendedor** (produto/filamento; pode ser nome de cliente) |
| 26–27 | `api/history.py:record_snapshot` | `snapshot_replay` × 2 (`client_snapshot_id`, `outcome`) | `info` | não | não |

Resumo: **2/27** com id (dois nomes) · **0/27** com sessão ou usuário · **6/27** com risco de dado pessoal (#1, #2,
#20, #22, #23, #25; quatro causas: mensagem de exceção, traceback, `uid` cru, nome digitado) · **3/27** com id de
recurso do MP (#16, #17, #24; a ratificar) · **7/27** com nível errado pela regra do dono (#9–15).

### 2. Outras saídas do processo backend [medido]

| Saída | Onde | Estado |
|---|---|---|
| Access log do uvicorn (texto) | `backend/Dockerfile` `CMD … uvicorn app.main:app …` sem `--no-access-log` | duplica a linha de requisição em outro formato (TB-10f) |
| `logging` padrão (uvicorn, SQLAlchemy, Alembic, firebase-admin) | nenhum `ProcessorFormatter` configurado; o structlog usa a fábrica padrão (imprime direto), não o `logging` | sai em texto, fora do JSON |
| Motor do SQLAlchemy | `db/__init__.py:get_engine` — `create_async_engine(url, pool_pre_ping=True)` | **sem `hide_parameters=True`**: a representação de erro de comando leva os parâmetros |
| Sentry do backend | `observability.py:configure_observability` — `sentry_sdk.init(dsn, release, environment, traces_sample_rate=0.0)` | sem `send_default_pii`, `include_local_variables`, `max_request_body_size`, `before_send`: valem os padrões do SDK 2.x (corpo JSON, query string, variáveis locais) **[verificado]** |
| Scripts de CLI | `scripts/erase_account.py` (imprime **o e-mail** do titular), `grant_premium.py` (imprime o `uid`), `reconcile_subscriptions.py` (resumo) | `print` direto; se o reconciliador virar Cloud Run job (docstring do próprio script), a saída vai ao Cloud Logging |

### 3. O que o frontend manda ao Sentry hoje [medido]

**Como contei**: Grep em `apps/web/src` (sem testes) por `Sentry|sentry|console\.(log|warn|error|info|debug)`.

- **Inicialização** (`shared/observability/sentry.ts:initObservability`, chamada em `main.tsx`): só com DSN;
  `release`, `environment`; integração de rastros com `console`, `dom`, `fetch`, `xhr`, `history`; o
  `beforeBreadcrumb` só apaga `title="…"` dos cliques. Sem `setUser`, sem tag de sessão, sem tracing.
- **Exceções explícitas** (`reportError`): 3 pontos em `shared/api/transport.ts:request` (status 0, corpo
  malformado, toda resposta não-2xx) com tags `code`, `correlationId`, `status`; 1 ponto em
  `pages/error/error-page.tsx:ErrorPage` (o "código de suporte", que é `local-<uuid>` quando não há id do servidor).
- **Automático do SDK**: erros e promessas não tratados; rastros de rede **com a URL completa**, inclusive
  `GET /api/v1/history?q=<termo>` e o `?q=` das simulações (`entities/history/use-history.ts`,
  `entities/scenario/use-scenarios.ts`) — TF-37c. As URLs **das páginas** só levam ids (`router.tsx`, todos os
  `validateSearch`), então a navegação não leva o termo.
- **`console.*` no código do app**: 3 (`shared/fee-catalog/fee-catalog.ts` ×2, `shared/lib/use-cached-preload.ts`
  ×1). Viram rastros do Sentry pela integração de console.
- **Id de requisição**: o front **não gera**; só conhece o id quando volta um erro com envelope. No status 0 o id é
  `null`; num timeout de 15 s a requisição pode ter chegado ao servidor e não há como achá-la no log.
- **Guardas**: o `eslint.config.mjs` da raiz não tem `no-console` nem `no-restricted-imports` para o Sentry.

### 4. O que falta para cada item da proposta

| Item do ARQ-05 | Hoje | Falta |
|---|---|---|
| `requestId` nascido no front, em `X-Correlation-Id` | nasce no back (`asgi-correlation-id` 5.0.1, gerador `uuid4().hex`) | o transport gerar e enviar; CORS aceitar o cabeçalho |
| `sessionId` em `X-Session-Id` | não existe | nascer no front (por aba); CORS; prender no contexto do back |
| `userRef` pseudônimo | não existe; 3 linhas com `uid` cru | HMAC com segredo do servidor; entrega ao front (P3) |
| Catálogo `<domínio>.<ação>.<resultado>` | texto livre | arquivo único + tipos gerados nos dois lados + guardas |
| Toda linha com os campos-base | só a linha de requisição | processador de contexto; `severity`/`message` |
| `logEvent()` único no front | zero log de jornada | `shared/observability/log-event.ts` + plugin do Vite (dev) + rastro do Sentry (prod) |
| "Como ler" | `docs/observability.md` promete `userUid` que nunca existiu | reescrita (TB-10c) |
| Log como contrato, sem PII | nenhum teste de log (só `test_reconcile_subscriptions.py` usa `capsys`) | teste de canário nos dois lados |
| Entrada/saída com resumo de passos | uma linha só, sem contagem | middleware ASGI puro com o rastro da requisição |
| Banco por gancho | nada | evento do SQLAlchemy no `sync_engine` |
| Chamada externa por gancho | nada | transporte do `httpx` que mede |
| Portaria e entitlement como passo | `auth_rejected`/`entitlement_denied` só na recusa | passo também no aceite (o ADR-0035 já prevê o do acesso) |
| Terminal formatado em dev, JSON em prod | JSON sempre | renderizador por ambiente |

### 5. Achados do inventário (fora do que o ARQ-05 já sabia)

1. **O `uid` cru já está no log** em 3 linhas do `grant_writer.py`, e os comentários de `auth.py` e
   `entitlement/__init__.py` afirmam o contrário. Família "afirmação que envelheceu".
2. **O Sentry do backend vazaria o corpo, a query string e as variáveis locais** no primeiro erro com DSN ligado
   (padrões do SDK 2.x). O ADR-0002 §5 promete "PII scrubbed (no tokens, no sensitive raw inputs)", e o código não
   faz nada para isso.
3. **`name_conflict_resolved` grava o nome digitado** (`base`, `final`).
4. **O motor do SQLAlchemy não tem `hide_parameters=True`**: os parâmetros entram na mensagem do erro e, pelo #2 da
   tabela 1, no traceback.
5. **A rota pública do catálogo de tarifas passaria a ter preflight**: hoje ela não manda cabeçalho não-simples; com
   `X-Correlation-Id`/`X-Session-Id` passa a mandar. As rotas autenticadas já têm preflight (o `Authorization` não é
   cabeçalho simples), então o custo novo é só nesta, e o `max_age` padrão do CORS do Starlette (600 s) o amortiza
   **[suposição a medir]**.
6. **O log de requisição da própria plataforma Cloud Run** (criado automaticamente e impossível de desligar no Cloud
   Run, só de excluir no Cloud Logging **[verificado]**) leva a URL do pedido; pelo formato `HttpRequest` do Cloud
   Logging, a URL inclui a query string — logo o `?q=<nome do cliente>` — além do IP e do user-agent **[suposição forte;
   conferir no 1º deploy]**. O limite "nunca parâmetros de consulta" pode ser furado pela plataforma, não pelo nosso
   código.
7. **A busca do certificado do Google pelo `firebase-admin` não passa pelo `httpx`** (usa a pilha `requests` do
   `google-auth`) **[suposição a medir]**: o gancho do `httpx` não a vê. O passo "portaria" mede a verificação inteira.
8. **Ao rotear o structlog pelo `logging` padrão (exigência do TB-10f), a `LoggingIntegration` do Sentry, ligada por
   padrão, passa a transformar todo `log.error` em evento do Sentry** (duplicando o `capture_exception`) e toda linha
   `info` em rastro **[suposição a medir]**. Precisa ser configurada de propósito.

## Options considered (≥3, per Constitution)

Um ponto que reorganiza as opções: **nenhuma ferramenta de tracing substitui as linhas de log**. O SDK de logs do
OpenTelemetry para Python ainda está em "Development" **[verificado]**, e o "logar todo passo de toda requisição" pede
100% das requisições, o que tracing amostrado não dá. As opções B e C são, na prática, "A + traces".

### Option A — Ids, catálogo e passos próprios, em structlog; Sentry só para erro ✅ recomendada
Os três ids presos num **rastro da requisição** (objeto por requisição num `ContextVar`), um processador do structlog
que injeta os campos-base em toda linha, ganchos do SQLAlchemy e do `httpx` que emitem uma linha por passo, e um
resumo na saída. No Cloud Run, as linhas ganham `logging.googleapis.com/trace` (do `X-Cloud-Trace-Context`) e
aparecem **aninhadas sob o log de requisição da plataforma** no Logs Explorer, sem biblioteca nenhuma **[verificado]**.
- **Prós**:
  - zero dependência nova no backend (structlog 26.1.0, `asgi-correlation-id` 5.0.1, `sentry-sdk` 2.63.0 e `httpx`
    0.28.1 já estão no `uv.lock` **[medido]**) e zero no front;
  - "toda requisição, todo passo" por construção, sem amostragem;
  - a mesma linha serve dev (terminal colorido) e prod (JSON no Cloud Logging);
  - a regra de PII vive num lugar só (o processador), testável por canário;
  - a sequência de passos com `ms` já é uma cascata legível em texto, que é o pedido do dono.
- **Contras**:
  - escrevemos ~4 peças pequenas (middleware, processador, dois ganchos) e as mantemos;
  - sem visual de cascata gráfico (o Logs Explorer agrupa, não desenha);
  - o volume cresce com o número de consultas (é o desejado, mas custa; §9).
- **Escalabilidade**: o custo é linear em requisições × passos. O Cloud Logging dá 50 GiB/mês grátis por projeto e
  cobra US$ 0,50/GiB acima **[verificado]**. Há válvula (P4) sem tocar no desenho.
- **Custo**: US$ 0 até ~5,8 milhões de requisições/mês (estimativa da §9).
- **Confiança**: 75%.

### Option B — OpenTelemetry: traces + logs correlacionados, exportando ao Cloud Trace
`opentelemetry-instrumentation-fastapi`, `-sqlalchemy`, `-httpx` criam os spans; um exportador manda ao Cloud
Trace; o structlog põe `trace_id`/`span_id` em cada linha. No front, instrumentação de `fetch` no navegador propaga
`traceparent`.
- **Prós**: padrão aberto e neutro de fornecedor; cascata gráfica no Cloud Trace; os spans de banco e `httpx` vêm
  prontos; Cloud Trace barato (2,5 milhões de spans grátis por conta de faturamento, US$ 0,20 por milhão acima
  **[verificado]**).
- **Contras**:
  - os pacotes de instrumentação estão em **beta** (`opentelemetry-instrumentation-fastapi` 0.67b1, de 2026-12-04,
    classificador "4 - Beta", marcado como pré-lançamento **[verificado no PyPI]**);
  - **logs em Python ainda "Development"** **[verificado]**: as linhas continuam sendo do structlog, isto é, B = A +
    traces;
  - no navegador a instrumentação é **experimental** **[verificado]**;
  - em dev é preciso um visualizador local (Jaeger no compose, ou exportador de console), contra o "terminal do
    `pnpm dev`" do TF-01;
  - os spans do SQLAlchemy carregam o texto SQL por padrão **[suposição a medir]**: a regra de PII precisa ser
    reimplementada no processador de spans;
  - 5–7 dependências novas no backend e 3–5 no front, num pacote "beta".
- **Escalabilidade**: alta em operação; em governança, mais uma superfície onde a regra de PII precisa valer.
- **Custo**: dinheiro baixo (~US$ 30/mês em 15 milhões de requisições com ~10 spans cada, contas da §9); custo real em
  manutenção e dependências.
- **Confiança**: 35%.

### Option C — Tracing do Sentry (front + back), com as linhas em structlog
`traces_sample_rate > 0` no backend (o SDK cria spans de SQLAlchemy e `httpx` pelas integrações automáticas
**[suposição a confirmar na 2.63]**) e `browserTracingIntegration` no front com `tracePropagationTargets` apontando a
API, o que acrescenta `sentry-trace` e `baggage` às requisições.
- **Prós**: cascata ponta a ponta (clique → requisição → consultas) num lugar só, junto dos erros; quase nada a
  escrever.
- **Contras**:
  - "toda requisição" exigiria amostragem de 100%: com ~10 spans por requisição, a cota do plano gratuito (5 milhões de
    spans/mês, número de agregadores, **não confirmado na página oficial**) acaba em ~500 mil requisições/mês;
  - dado de jornada sai do Google Cloud para um terceiro, por padrão nos EUA — transferência internacional (LGPD)
    para **todo** passo, não só para erro (§Seguranca);
  - spans levam URL com query string e texto SQL por padrão **[verificado para URL/query]**: mais uma superfície
    para a regra de PII;
  - o CORS precisa aceitar `sentry-trace` e `baggage`;
  - continua exigindo as linhas de A para o Cloud Logging.
- **Escalabilidade**: o custo escala com spans e força amostragem, contra a regra do dono.
- **Custo**: US$ 0 até a cota; depois plano Team (US$ 26/mês por agregadores) + excedente por span.
- **Confiança**: 40% como substituta; maior como complemento futuro (Option D).

### Option D — A agora + tracing (C ou B) com amostragem baixa já ligado
A completa, mais `traces_sample_rate` de 5–10% para ter a cascata gráfica de uma amostra.
- **Prós**: o melhor dos dois para depurar lentidão.
- **Contras**: soma as superfícies de PII de A e C desde o primeiro dia, antes de a regra de A estar provada; o
  "resumo de passos" de A já mostra o N+1 sem cascata.
- **Confiança**: 45%. Fica como **gatilho de revisão** (P9), não como ponto de partida.

## Decision

**Recomendação: Opção A** (75%). O tracing do Sentry ou do OpenTelemetry fica **desligado** e com gatilho de revisão
escrito (P9). O desenho concreto abaixo vale para A.

### 1. Os três ids

| Id | Nasce | Forma | Viaja | Vive |
|---|---|---|---|---|
| `requestId` | no **front**, um por chamada a `request()` em `shared/api/transport.ts`; no back, gerado se ausente ou inválido (webhook do MP, scripts, `curl`) | uuid4 em 32 hex, sem hífen — a mesma forma do gerador padrão do `asgi-correlation-id` **[verificado]**, para um formato só | cabeçalho `X-Correlation-Id` (pedido e resposta; já exposto ao navegador); envelope de erro `correlationId` | uma requisição |
| `sessionId` | no **front**, na primeira chamada da aba; guardado em `sessionStorage` (sobrevive à recarga, morre com a aba); **renovado ao sair da conta** (duas pessoas na mesma aba não dividem jornada) | 32 hex | cabeçalho `X-Session-Id`, **só para a origem da API** (a mesma regra do token, `isApiOrigin`) | uma visita (aba) |
| `userRef` | no **back**, logo depois da verificação do token (`auth.py:current_claims`, o único lugar onde o `uid` nasce) | `u_` + 16 hex de `HMAC-SHA256(chave, uid)` (64 bits) | preso no rastro da requisição; entregue ao front no `GET /me` (P3) para marcar o Sentry do front | estável por usuário enquanto a chave não girar |

- **A chave do `userRef`**: `P3D_LOG_PSEUDONYM_KEY` (`SecretStr`), obrigatória fora de `dev` (a subida recusa sem ela,
  no molde do TB-07a); em `dev`, uma chave fixa de desenvolvimento.
- **Validação no back**: o `asgi-correlation-id` continua dono do `requestId` (valida, gera e ecoa; e põe o id no
  Sentry como `transaction_id` **[verificado]**). O `X-Session-Id` é validado pelo mesmo critério (32 hex); inválido ou
  ausente = `sessionId: null`, nunca o valor recebido.
- **CORS** (`main.py:create_app`): `allow_headers` = `Authorization`, `Content-Type`, `Accept`, `X-Correlation-Id`,
  `X-Session-Id`; `expose_headers` mantém `X-Correlation-Id` e `Content-Disposition`; `allow_credentials=False`
  (TB-06f). A ordem dos middlewares, de fora para dentro: CORS → correlação → **rastro da requisição** (novo, ASGI puro,
  que também captura a exceção não prevista e devolve o envelope — TB-06a) → rotas.
- **Nomes (P2)**: o fio continua `X-Correlation-Id` e `correlationId` no envelope (decidido no ARQ-05; mudar seria
  quebra de contrato e do "código de suporte" já visível). Nos logs e nas tags do Sentry, o nome é `requestId`. O
  "como ler" registra a equivalência numa linha.
- **Fora de requisição**: subida, scripts e o reconciliador usam `runId` no lugar de `requestId`, com `sessionId` e
  `userRef` nulos — exceto quando o passo resolve um usuário (ex.: o `grant_writer` acha a assinatura → liga o
  `userRef` do dono). É isso que liga um pagamento à jornada de dias antes.

### 2. O formato da linha

Toda linha do backend, de qualquer origem (nosso código, uvicorn, SQLAlchemy, Alembic, firebase-admin), sai do mesmo
encadeamento de processadores. Campos-base, injetados pelo processador de contexto, **nunca** escritos por quem loga:

```json
{
  "ts": "2026-12-08T14:03:11.482Z",
  "severity": "INFO",
  "message": "db.query.ok",
  "requestId": "3f9c2a7e1b4d4c0e9a1f6b2d8e7c5a10",
  "sessionId": "9b1e4c7d2a3f4e5b8c6d0a1f2e3b4c5d",
  "userRef": "u_5f2a9c1e7b3d8a40",
  "route": "GET /api/v1/scenarios",
  "seq": 4,
  "service": "precifica3d-api",
  "env": "prod",
  "releaseSha": "<sha do deploy>",
  "logging.googleapis.com/trace": "projects/<projeto>/traces/<id do X-Cloud-Trace-Context>",
  "op": "SELECT", "table": "scenarios", "ms": 2.41, "rows": 25
}
```

- `severity` em maiúsculas (`DEBUG`/`INFO`/`WARNING`/`ERROR`/`CRITICAL`) e `message` = o nome do evento: são as chaves
  que o Cloud Logging promove **[verificado]** (fecha TB-10d). Sai o `level`/`event` de hoje.
- `route` é o **padrão** da rota (já é assim hoje, `observability.py:_route_template`), nunca o caminho cru.
- `seq` numera as linhas da requisição (ordem garantida mesmo com timestamps iguais).
- `logging.googleapis.com/trace` só quando o cabeçalho existe (Cloud Run); o id do projeto vem de configuração
  (`firebase_project_id` ou um campo próprio — detalhe de implementação). O `region` do TB-07d **não** volta: o Cloud
  Run já põe a região nos rótulos do recurso.
- Campos do evento ficam **planos** (filtráveis como `jsonPayload.errorCode="…"`); o catálogo proíbe um evento de
  declarar um nome de campo-base.
- **Como o contexto chega a toda linha**: o middleware cria **um objeto** `RequestTrail` e o põe num `ContextVar` uma
  vez; dependências e ganchos **alteram o objeto**, não re-atribuem a variável. Isso evita o problema clássico de
  contexto copiado (threadpool, tarefas) que faria o resumo da saída não ver o `userRef` preso dentro da rota. Que o
  gancho do SQLAlchemy (que roda em greenlet) enxerga o mesmo contexto é **[suposição a medir]** — o teste de contrato
  (§6) prova ou derruba.

### 3. O catálogo de eventos

**Onde mora (P5)**: `backend/app/observability/events.json` — no backend, porque é lá que o processo roda e o arquivo
entra na imagem pelo `COPY app ./app`, o mesmo raciocínio do ADR-0035 P2. Formato:

```json
{
  "version": 1,
  "events": {
    "quote.record.ok":      { "side": "back",  "level": "info",    "fields": { "clientSnapshotId": "uuid", "kind": "enum:QUOTE|SNAPSHOT" }, "pt": "Orçamento registrado" },
    "outbox.send.retry":    { "side": "front", "level": "info",    "fields": { "clientSnapshotId": "uuid", "attempt": "int", "nextDelayS": "int" }, "pt": "Fila: nova tentativa agendada" },
    "billing.webhook.signature_rejected": { "side": "back", "level": "warning", "fields": { "reason": "enum:missing_secret|…|hmac_mismatch" }, "pt": "Webhook recusado: assinatura" }
  }
}
```

- **Nome**: `<domínio>.<ação>.<resultado>`, em inglês (regra dos identificadores), resultado num vocabulário curto:
  `ok`, `rejected`, `denied`, `failed`, `queued`, `retry`, `conflict`, `unavailable`.
- **`level` vem do catálogo**, não de quem loga. A regra do dono vira dado: `info` para passo, `warning` para recusa,
  `error` para falha. Fecha por construção as 7 recusas de assinatura em `info`.
- **`fields` declara o tipo de cada campo**: `uuid`, `int`, `ms`, `bool`, `enum:…`, `ref` (o `userRef`), `mpId` (id
  de recurso do MP, se o `seguranca` ratificar — item 4 da lista dele). **Não existe tipo "texto livre"**: um evento não
  consegue declarar um campo que aceite um nome.
- **`pt`**: uma frase curta em português, usada pelo renderizador de dev e pelo "como ler" (a pessoa lê "Orçamento
  registrado", a máquina filtra `quote.record.ok`).
- **"Evento fora do catálogo não compila / falha no teste"**:
  - **TS**: um gerador escreve `apps/web/src/shared/observability/events.generated.ts` (`as const`); um teste confere
    que o arquivo gerado é igual ao que o gerador produz agora (padrão do ADR-0029). `logEvent<N extends FrontEvent>(name:
    N, fields: FieldsOf<N>)`: nome ou campo errado **não compila**.
  - **Python**: o mesmo gerador escreve `backend/app/observability/event_names.py` com `EventName = Literal[…]`;
    `log_event(name: EventName, **fields)` — o basedpyright estrito (já no `gate:all`) recusa um nome fora da lista.
    Em execução, `log_event` valida os campos contra o tipo declarado: em `dev`/teste, campo desconhecido ou de tipo
    errado **levanta**; em `prod`, o campo é trocado por `"<redacted>"` e a linha ganha `catalogViolation: true` (log
    nunca derruba uma requisição).
  - **Linhas de biblioteca** (uvicorn, Alembic…): saem com `message: "lib.log"`, `logger` e o texto **só a partir de
    `WARNING`**; abaixo disso, desligadas. Assim "toda linha tem `message` do catálogo" vale para todo o processo.
- **Migração das 27 chamadas**: cada uma vira um evento do catálogo (ex.: `auth_rejected` → `auth.verify.rejected`;
  `grant_written` → `billing.grant.written` com `userRef` no lugar de `account_uid`; `name_conflict_resolved` →
  `catalog.name.suffixed` só com `index` e `attempt`; `snapshot_replay` → `history.record.replayed`).

### 4. Os ganchos automáticos de passo

| Passo | Mecanismo | Evento | Campos (nunca valores) |
|---|---|---|---|
| Entrada | middleware ASGI do rastro | `request.start` | método, `route`, `contentLength`, `probe` |
| Portaria | `auth.py:current_claims` | `auth.verify.ok` / `.rejected` / `.unavailable` (TB-08b/08d) | `reason`, `ms` |
| Acesso | `require_access`/`check_access` do ADR-0035 §3 | `access.check.allowed` / `.denied` | `feature`, `need`, `state`, `mode` |
| Banco | `event.listen(engine.sync_engine, "before_cursor_execute" / "after_cursor_execute")` — o alvo `sync_engine` é o documentado para o motor assíncrono **[verificado]** | `db.query.ok` / `.failed` | `op` (primeira palavra do SQL: `SELECT`/`INSERT`/…), `table` (a primeira tabela depois de `FROM`/`INTO`/`UPDATE`), `ms`, `rows` (`cursor.rowcount`) — **nunca** o SQL, **nunca** `parameters` |
| Chamada externa | um `httpx.AsyncBaseTransport` que embrulha o transporte real (inclusive o `_test_transport` do MP) | `http.call.ok` / `.failed` | `host`, `pathTemplate` (ids trocados por `{id}`), `status`, `ms`; **nunca** query, cabeçalho ou corpo |
| Domínio | `log_event(...)` do catálogo | `quote.record.ok`, `billing.grant.written`, … | os declarados |
| Saída | middleware | `request.end` | o resumo (§5) |

- **Por que transporte, e não `event_hooks` do `httpx`**: o gancho de resposta não roda quando a conexão falha, e a
  falha de rede é justamente o passo que importa (015/A2, TB-44a). O transporte vê os dois. Ambos são API pública do
  `httpx` **[suposição: conferir a assinatura na 0.28.1 ao implementar]**.
- **Motor do SQLAlchemy**: passa a ser criado com `hide_parameters=True`, para que nem a mensagem de erro leve
  parâmetros.
- **TB-44a**: o 401/403 do MP aparece duas vezes, de propósito — como passo `http.call.ok` com `status: 401` e como
  evento de domínio `billing.provider.misconfigured` em `error`.
- **O certificado do Google** (achado 7): fica dentro do `ms` de `auth.verify.*`; não se cria gancho na pilha
  `requests` do `google-auth`.

### 5. O resumo da requisição

A linha `request.end` carrega, além dos campos-base:

| Campo | Fonte |
|---|---|
| `status`, `latencyMs` | middleware |
| `errorCode` | o tratador que montou o envelope grava no rastro (fecha TB-10a: 401, 403, 404 e o 500 de `AppError` deixam de sair `null`) |
| `excType` | só o **tipo** da exceção não prevista (TB-10e); a mensagem nunca |
| `dbCount`, `dbMs`, `dbWrites` | somados pelo gancho do banco (`dbWrites` mede o TB-29c) |
| `httpCount`, `httpMs` | somados pelo transporte |
| `steps` | número de linhas da requisição |
| `bodyBytes`, `bodyFields` | a **forma** do corpo (§6) |
| `probe` | `true` no `/health` (§10) |

Com isso, a listagem de simulações com N+1 aparece sozinha: `GET /api/v1/scenarios … dbCount=126` (TB-38a). O teste
de contagem de consultas decidido no TB-38a lê o mesmo contador.

### 6. A regra de dado pessoal: lista fechada de campos seguros

**Princípio**: o que pode sair é **listado**; o resto não sai. Nenhuma lista de "proibidos".

1. **Campos-base** (§2) e **campos declarados no catálogo** (§3), com tipo verificado. Como o catálogo não tem tipo
   "texto livre", nenhum evento carrega um nome, e-mail, rótulo, nota ou termo de busca.
2. **A forma do corpo do pedido** (`bodyFields`): os nomes de campo **de topo do modelo de entrada da rota** que vieram
   preenchidos — nomes vêm do esquema, não do vendedor — e `bodyBytes`. Implementação: uma `APIRoute` própria
   (`route_class` do `APIRouter`, recurso documentado do FastAPI **[suposição: conferir na 0.138]**) que, depois do
   handler, lê o corpo já em cache e o modelo da rota.
3. **Valores seguros do corpo** (`bodySafe`): só as chaves desta lista, e só se o valor passar na forma esperada:

   | Chave do fio | Forma aceita |
   |---|---|
   | `id`, `clientSnapshotId`, `productId`, `bomId`, `filamentId`, `printerId`, `scenarioId` | uuid |
   | `kind`, `headlineBasis`, `plan`, `period`, `status`, `source`, `basisKind` | enum do contrato |
   | `schemaVersion`, `modelVersion`, `catalogVersion` | `[0-9A-Za-z.\-]{1,32}` |
   | `includeMarketplace`, `copy` | booleano |

   Valor fora da forma vira `"<redacted>"`. Dinheiro, quantidades e todo texto ficam de fora.
4. **Nunca, em lugar nenhum**: o cabeçalho `Authorization`; qualquer outro cabeçalho que não seja os três ids; a query
   string (só o padrão da rota); o corpo cru do pedido ou da resposta (inclusive do MP); o SQL e seus parâmetros; a
   mensagem de exceção na linha de requisição; o `uid` e o e-mail (só o `userRef`).
5. **O teste que prova** ("log como contrato", ARQ-05 item 6):
   - **Backend** (pytest, captura no nível do **texto JSON emitido**, depois de todo processador, para pegar também as
     linhas de biblioteca): uma jornada percorre as rotas com escrita — cadastrar filamento, produto e kit; registrar
     snapshot e orçamento; buscar o histórico; salvar simulação; webhook do stub — com um **canário** (`CANARIO-PII-7f3a`
     e um e-mail `canario@exemplo.invalid`) em todo campo de texto, no termo `?q=`, no token e no e-mail das
     `claims`. Afirma: (a) o canário não aparece em nenhuma linha; (b) toda linha tem os campos-base e `message` no
     catálogo; (c) o mesmo `requestId` aparece da entrada à saída; (d) uma exceção não prevista provocada com o canário
     na mensagem não o deixa passar (TB-10e). O mesmo teste roda com o Sentry apontado para um transporte em memória e
     afirma (a) sobre o evento enviado.
   - **Frontend**: testes unitários do saneador (`?q=Maria` nunca sai; TF-37c) e um e2e que aponta o DSN do Sentry para
     uma rota interceptada pelo Playwright, percorre a jornada com o canário e afirma que nenhum envelope o contém.
   - **Prova de não-vacuidade**: cada teste roda uma vez com o saneador desligado e **precisa falhar** (a lição do
     014: um teste que afirma presença não prova a ausência de uma mentira).

### 7. O Sentry, nos dois lados

- **Backend** (`sentry_sdk.init`): `send_default_pii=False` explícito; `include_local_variables=False`;
  `max_request_body_size="never"`; um `before_send` que apaga `request.query_string`, `request.data`, `request.cookies`
  e todo cabeçalho fora dos três ids; tags `requestId`, `sessionId`, `userRef` postas pelo middleware no escopo da
  requisição; `LoggingIntegration` configurada para **não** criar evento a partir de log (o erro já vai por
  `capture_exception`) — achado 8. Uma configuração só, uma vez por processo (TB-06b/TB-10g); a checagem redundante de
  DSN no tratador sai (TB-09e).
- **Frontend** (`shared/observability/sentry.ts`): `beforeBreadcrumb` e `beforeSend` tiram a query string de toda URL
  (rastros de rede, navegação e a URL do próprio evento) — TF-37c; rastro de console **desligado** (os `console.*` viram
  `logEvent`); `setTag("sessionId")` na inicialização e na troca de conta; `setUser({ id: userRef })` depois do
  `GET /me`, e nada mais no usuário; exceção só para 5xx, corpo malformado e código desconhecido; 401, 403 e status 0
  viram `logEvent` (rastro) — TF-37b.
- **Escrever o que a versão instalada faz**: a documentação atual do JS mostra um `dataCollection` com `userInfo` e
  `urlQueryParams` **[verificado]**; se a 10.63 instalada já o tiver, ele é a forma preferida; senão, os ganchos acima.
  Conferir na implementação.

### 8. Dev × prod

| | Dev (`app_env=dev`) | Teste | Prod/UAT (Cloud Run) |
|---|---|---|---|
| Backend: renderizador | `structlog.dev.ConsoleRenderer` (colorido; mostra a frase `pt` do catálogo ao lado do nome) | JSON (o teste lê as linhas) | `JSONRenderer` → stdout → `jsonPayload` |
| Backend: logs de biblioteca | pelo mesmo `ProcessorFormatter` com `foreign_pre_chain` **[verificado no structlog 26.1]** | idem | idem; uvicorn com `--no-access-log` |
| Front: `logEvent()` | `import.meta.hot.send("p3d:log", …)` → plugin do Vite em `configureServer` com `server.ws.on("p3d:log")` escreve no **terminal do `pnpm dev`** **[verificado no Vite 8.4]** | sumidouro em memória para os testes | `Sentry.addBreadcrumb` (categoria `journey`); nenhum `console` |
| Front: código de dev no build | atrás de `import.meta.env.DEV`, removido pelo build (TF-01) | — | ausente |
| Escolha | `P3D_LOG_FORMAT=console\|json`, padrão pelo `app_env` | `json` | `json` |

**[suposição a medir no Windows do dono]**: as cores do `ConsoleRenderer` no terminal do Windows.

### 9. Custo e volume

**Preço** **[verificado]**: Cloud Logging, US$ 0,50/GiB ingerido acima de **50 GiB por projeto por mês**, com 30 dias
de retenção incluídos. **Tamanho cobrado de uma linha [suposição]**: ~500 B de payload (exemplo da §2) + metadados do
`LogEntry` (recurso, rótulos, timestamps) ≈ **1 KB**. **Linhas por requisição [suposição]**: início + portaria +
acesso + 4–6 consultas (`ensure_account`, estado do Premium e a rota) + 0–1 evento de domínio + saída ≈ **9**; somando
o log de requisição da plataforma, **~9 KB por requisição**.

| Requisições/mês | Volume | Custo/mês |
|---|---|---|
| 1,5 milhão (ex.: 500 vendedores × 100 req/dia) | ~13 GiB | US$ 0 |
| 5,8 milhões | ~50 GiB | US$ 0 (limite do gratuito) |
| 15 milhões (5 mil × 100/dia) | ~129 GiB | ~US$ 40 |
| 60 milhões (20 mil × 100/dia) | ~515 GiB | ~US$ 232 |

- Os "100 req/dia por vendedor" são um parâmetro, **não uma medida**: o primeiro número real virá do próprio resumo
  (`steps`) em UAT.
- Uma listagem com N+1 (TB-38a) multiplica por ~14 as linhas daquela chamada. É a regra do dono funcionando: o custo
  aparece e aponta o que otimizar.
- **Válvula (P4)**: `P3D_LOG_STEPS=all|summary`. Em `summary`, os passos não saem como linhas próprias e só os
  contadores ficam na `request.end` (~3 linhas por requisição, um terço do volume). Padrão `all`.
- **Sentry**: com o TF-37b, só erro real vira evento; rastros não contam cota. O plano gratuito (5 mil erros/mês, por
  agregadores — confirmar em sentry.io/pricing) é folgado.

### 10. O `/health`

- Continua logado, com `request.start`/`request.end` como qualquer rota, e `probe: true` no rastro (decidido pela rota
  `/health`, nunca por cabeçalho que o chamador controle).
- Filtro de leitura documentado no "como ler": `-jsonPayload.probe=true`.
- Custo: uma sonda HTTP a cada 10 s por instância ≈ 260 mil requisições/mês × 2 linhas ≈ **0,5 GiB/mês por instância**
  **[suposição: a sonda HTTP ainda não está configurada; hoje o deploy não declara sonda]**.

### 11. As guardas que impedem a volta

| Guarda | Onde (a criar) | O que derruba o `gate:all` |
|---|---|---|
| G1 — catálogo válido | `backend/tests/test_event_catalog.py` + `apps/web/src/shared/observability/events.test.ts` | evento sem `level`/`fields`; tipo de campo fora da lista; campo com nome de campo-base; nome fora do padrão `<domínio>.<ação>.<resultado>` |
| G2 — gerados em dia | os mesmos testes | `events.generated.ts` ou `event_names.py` diferente do que o gerador produz |
| G3 — só pelo catálogo | basedpyright (Python, `Literal`) + `tsc` (TS) + teste AST/lint | chamada a `structlog`/`log.` fora de `app/observability`; `console.*` (`no-console`) e `@sentry/react` (`no-restricted-imports`) fora de `shared/observability` |
| G4 — log como contrato, sem PII | §6 | canário numa linha ou num evento do Sentry; linha sem campo-base; `message` fora do catálogo |
| G5 — CORS e ids | `backend/tests/test_cors_ids.py` | preflight sem `X-Correlation-Id`/`X-Session-Id`; 500 inesperado sem os dois cabeçalhos (TB-06a, com `Origin`) |
| G6 — contagem de consultas | o teste de listagem do TB-38a, lendo `dbCount` | página de 1 e de 25 com contagens diferentes |

A seção "Onde isso vive no código" do `PADRAO_DE_COMENTARIOS.md` entra quando os símbolos existirem (o `repo-audit`
derruba ponteiro para símbolo inexistente, como registrado no ADR-0035 §5).

### 12. Interfaces com o que não é decidido aqui

- **ARQ-08 (assinaturas)**: o domínio `billing.*` fica reservado no catálogo. Este ADR fixa só a **forma** — nome no
  padrão, `userRef` no lugar de `uid`, `level` pela regra, ids do MP como tipo `mpId` (se o `seguranca` ratificar). Os
  estados, as transições e quais eventos existem são do ARQ-08. A trilha `admin_actions` prevista lá guarda o
  `requestId` deste ADR.
- **ARQ-09 (motor de tarifas)**: o motor roda no GitHub Actions (`packages/fee-ingest`, Node), **fora** do backend e do
  Cloud Logging. O "registro de vida" do TB-51d item 3 / TP-16c (issue fixa ou status no repositório) é decisão do
  ARQ-09. Se o motor quiser os mesmos nomes de evento (`fees.<marketplace>.read.<resultado>`), pode ler o mesmo
  catálogo; nada aqui o obriga.
- **Outros pontos já decididos que só ganham o nome do evento aqui**: TB-07c (`config.env.unknown`, `warning`, só os
  **nomes** das variáveis), TB-08b/08d (`auth.verify.unavailable`, `error`), TB-39c (`history.record.conflict`,
  `warning`), TB-44a (`billing.provider.misconfigured`, `error`), TB-48c (o CLI usa o mesmo log, com `runId`), TF-38b
  (`billing.plan.price_mismatch`, `error`), TF-35a (`outbox.send.retry`, `outbox.send.gave_up`), TB-06f (a versão do
  contrato vem do `releaseSha`), TB-23e (Alembic pelo mesmo formatador).

## Consequences

- **Positivas**:
  - uma pessoa filtra `jsonPayload.sessionId="…"` e lê a visita em ordem, em frases do catálogo;
  - toda requisição mostra o que custou (consultas, chamadas externas, tempo) sem ninguém lembrar de logar;
  - a regra de dado pessoal vira **lista fechada + teste de canário**, nos dois lados e no Sentry;
  - o front conhece o id de toda requisição, inclusive a que nunca teve resposta;
  - funciona em dev hoje (dois terminais) e no Cloud Run sem biblioteca nova.
- **Negativas e trocas aceitas**:
  - mais linhas = mais custo, linear (§9), com válvula;
  - muda o contrato de `GET /me` (o `userRef`, P3) e o CORS; drift-guard e Orval regenerados (lembrando que docstring
    de rota também dispara o drift-guard);
  - um preflight novo no catálogo de tarifas público (achado 5);
  - eventos só do front (fila offline sem rede) só chegam ao Sentry se um erro for enviado depois (P6);
  - ~4 peças próprias para manter (middleware, processador, dois ganchos) e um gerador de catálogo.
- **Emendas que este ADR dispara (quando aceito)**:
  - **ADR-0002 §5**: "user `uid` (no PII beyond uid)" → `userRef` pseudônimo; "attached to every log line" passa a ser
    verdade por construção; "PII scrubbed" ganha a configuração da §7;
  - `docs/observability.md` reescrito como "como ler" (TB-10c), com o catálogo e 3 jornadas de exemplo;
  - comentários falsos sobre `uid` em `auth.py` e `entitlement/__init__.py` (achado 1);
  - o texto de privacidade (`shared/i18n/messages/common.pt-br.ts`, chave `monitoring`) se o `seguranca` pedir;
  - `docs/runbooks/lgpd-exclusao-de-conta.md`, sobre logs (ver §Seguranca).
- **Ordem de execução proposta** (cada fatia sai como **CORREÇÃO DECLARADA**):
  1. **F1 — o que bloqueia o deploy (LGPD)**: TB-10e, TF-37c, TF-37b, a configuração do Sentry dos dois lados (§7),
     `hide_parameters=True`, as 3 linhas com `uid` cru e o `name_conflict_resolved`. Pequena e independente do resto.
  2. **F2 — o esqueleto**: middleware ASGI do rastro + TB-06a juntos, `severity`/`message`, logs de biblioteca no mesmo
     formato (TB-10f), dev colorido, `errorCode` no resumo (TB-10a), `/health` com `probe`.
  3. **F3 — catálogo e passos**: arquivo + geradores + G1–G3; ganchos de banco e `httpx`; portaria e acesso; forma do
     corpo e lista segura; migração das 27 chamadas.
  4. **F4 — o front**: ids no transport, CORS, `logEvent` + plugin do Vite, tags e `setUser`, eventos da fila (TF-35a),
     `userRef` no `/me`.
  5. **F5 — a prova e o texto**: G4 (canário, nos dois lados, com prova de não-vacuidade) e o "como ler".
- **Fora deste ADR**: as regras de assinatura (ARQ-08), o motor de tarifas (ARQ-09), a configuração das sondas do Cloud
  Run (devops, no deploy) e a linha no índice `docs/adr/README.md` (não alterado, por instrução desta tarefa).

## Perguntas para o dono

- **P1 — Opção.** A (ids, catálogo e passos próprios; tracing desligado com gatilho) ou B/C/D? **Recomendo A** (75%):
  é a única que dá "toda requisição, todo passo" sem amostragem, sem dependência nova e com a regra de PII num lugar
  só. B e C não dispensam as linhas de A; somam uma segunda superfície de dado pessoal.
- **P2 — Um nome para o id da requisição.** O fio fica `X-Correlation-Id`/`correlationId` (como decidido; mudar quebra
  o contrato e o "código de suporte") e o log/Sentry usam `requestId`? Ou tudo vira `requestId`, inclusive o fio?
  **Recomendo manter o fio e usar `requestId` no log**, com a equivalência escrita no "como ler" (60%: a alternativa
  "um nome só em todo lugar" também é boa, e custa uma mudança de contrato).
- **P3 — Como o front recebe o `userRef`.** Campo novo `userRef` no `GET /me` (contrato) ou nenhum `userRef` no Sentry
  do front (só `sessionId`)? **Recomendo o campo no `/me`**: o mesmo usuário fica filtrável nos dois Sentrys e no log, e
  a chave nunca sai do servidor.
- **P4 — A válvula de volume.** Aceita `P3D_LOG_STEPS=all|summary`, **padrão `all`**, para usar só se o custo pedir?
  **Recomendo sim**: não contraria o "logar tudo" (o padrão é tudo) e evita mexer no desenho se o volume crescer.
- **P5 — Onde mora o catálogo.** `backend/app/observability/events.json`, com cópias **geradas e conferidas** em TS e
  em Python (o mesmo padrão aceito no ADR-0035 P2)? **Recomendo sim.**
- **P6 — Eventos só do front em produção.** Ficam como rastro do Sentry (só chegam se um erro for enviado depois), sem
  rota nova de "eventos do cliente" por enquanto? **Recomendo sim**: a jornada no servidor já vem completa pelo
  `sessionId`; uma rota de eventos do cliente é superfície nova (abuso, custo) para pouco ganho agora. Gatilho de
  revisão: um caso real de suporte que só a fila offline explicaria.
- **P7 — O log de requisição da plataforma Cloud Run** (achado 6). Excluir esse log no Cloud Logging (a nossa
  `request.end` o substitui) ou mantê-lo e tirar o termo de busca da URL? **Recomendo excluir** (60%), depois de
  conferir no 1º deploy que ele leva a query string: fecha o vazamento na origem, sem mudar contrato, e reduz volume. O
  custo é perder a latência vista pela plataforma (inclui partida a frio) e o aninhamento visual das nossas linhas. A
  decisão final é do `seguranca` + dono.
- **P8 — Nível do 403 de Premium.** `warning`, pela regra "recusa = warning"? **Recomendo sim**: com o ADR-0035, a tela
  deixa de chamar rota que ela sabe negada, então um 403 passa a ser raro e significativo.
- **P9 — Gatilho para ligar tracing (Sentry ou OpenTelemetry).** **Recomendo escrever o gatilho agora**: ligar com
  amostragem baixa quando (a) uma lentidão não for explicável pelo resumo de passos, ou (b) o app Android (E7) entrar,
  com chamadas de outra origem. Até lá, `traces_sample_rate=0` vem de configuração, não fixo no código (TB-10g).
- **P10 — Vida do `sessionId`.** Por aba (`sessionStorage`), renovado ao sair da conta? **Recomendo sim.** Alternativa:
  por dispositivo (`localStorage`), que liga várias visitas — mas isso é o papel do `userRef`.
- **P11 — Retenção.** Os 30 dias incluídos no Cloud Logging, sem estender? **Recomendo sim** (é também o caminho de
  apagamento dos logs; ver a lista do `seguranca`).

## Para o `seguranca` revisar

Decisões de dado pessoal/LGPD que precisam de ratificação **antes** da F1 sair:

1. **`userRef`**: HMAC-SHA256 do `uid` com chave do servidor, truncado em 64 bits, prefixo `u_`. Ratificar: algoritmo,
   tamanho, que é dado **pseudonimizado** e, portanto, ainda dado pessoal pela LGPD (minha leitura, a confirmar), e a
   **política da chave**: onde mora (Secret Manager), quem lê, se gira e com que frequência (girar quebra a ligação de
   jornadas antigas — é também um jeito de "esquecer").
2. **Retenção e apagamento**: 30 dias no bucket `_Default` como o prazo de vida dos logs; que o apagamento de conta
   (TB-52, `erase_account`) não precisa tocar nos logs porque eles expiram; e o texto do runbook
   `lgpd-exclusao-de-conta.md` sobre isso. Também: a **região** do bucket de log (o projeto usa `southamerica-east1` no
   resto; o bucket padrão do Cloud Logging pode ser global **[suposição]**).
3. **A lista fechada de campos seguros** (§6 item 3), a **forma do corpo** (nomes de campo do modelo + bytes) e a regra
   "valor fora da forma vira `<redacted>`".
4. **Ids do Mercado Pago no log** (`data_id`, `mp_preapproval_id`, `subscription_ref`, como tipo `mpId`): são
   necessários para suporte com o MP, mas reidentificam o pagador do lado do MP. Permitir?
5. **Mensagem de exceção**: na linha de requisição, só o tipo (TB-10e, decidido). Na linha de erro e no evento do
   Sentry: manter a mensagem (útil para depurar; pode trazer o `DETAIL` do Postgres com valores, tabela 1 #2) ou levar
   só tipo + quadros (arquivo, linha, função)? Recomendo **só tipo + quadros no log**, e a mensagem só no Sentry, que tem
   acesso restrito — mas a decisão é sua.
6. **Configuração do Sentry do backend** (§7): `send_default_pii=False`, `include_local_variables=False`,
   `max_request_body_size="never"`, o `before_send` que tira query string, corpo, cookies e cabeçalhos, e
   `hide_parameters=True` no motor do banco.
7. **Configuração do Sentry do front** (§7): query string fora de toda URL (TF-37c), rastro de console desligado, IP
   (não inferir; também o ajuste "Prevent Storing of IP Addresses" do projeto no Sentry), `setUser` só com `userRef`.
8. **Log de requisição da plataforma Cloud Run** (achado 6, P7): URL com query string, IP e user-agent. Excluir, ou
   aceitar com a retenção?
9. **`sessionId`**: por aba, em `sessionStorage`, renovado ao sair da conta (P10); enviado só à origem da API.
10. **Scripts que imprimem dado pessoal** (`erase_account.py` imprime o e-mail; `grant_premium.py`, o `uid`): aceitáveis
    no terminal do operador; **proibidos** se algum virar Cloud Run job. Ratificar a regra.
11. **Transferência internacional**: o Sentry guarda fora do Brasil; com este desenho, só **erros** vão para lá (não a
    jornada inteira, que fica no Google Cloud). Conferir se o aviso de privacidade (chave `monitoring` em
    `common.pt-br.ts`: "Registramos erros técnicos (Sentry)") cobre o log de jornada com id pseudônimo, ou precisa de
    uma frase.
12. **Quem lê os logs**: papéis do IAM com acesso ao Cloud Logging (ex.: só o dono, `roles/logging.viewer`).
13. **O teste de canário** (§6 item 5) como a prova aceita para fechar o TB-10e e o TF-37c, incluindo a exigência de
    falhar com o saneador desligado.

## Decisão do dono (2026-12-08)

Dono: "como você sugere, e sim, vai ser pessoa jurídica, pode deixar que eu vejo isso". Status → **Accepted**.

- **P1** — **Opção A**: ids, catálogo e passos próprios, em structlog; Sentry só para erro; tracing desligado.
- **P2** — o fio continua `X-Correlation-Id`/`correlationId`; log e Sentry usam `requestId`; a equivalência fica escrita no
  "como ler".
- **P3** — campo novo `userRef` no `GET /me` (mudança de contrato, na F4).
- **P4** — `P3D_LOG_STEPS=all|summary`, padrão `all`.
- **P5** — o catálogo mora em `backend/app/observability/events.json`; as cópias em TS e em Python são geradas e conferidas
  byte a byte.
- **P6** — o evento só do front vira rastro do Sentry, sem rota nova. Gatilho de revisão: um caso real de suporte que só
  a fila offline explicaria.
- **P7** — **resolvido pelo item 14 (opção C)**:
  - o log de requisição da plataforma Cloud Run é **excluído**;
  - o app escreve a própria linha `access.record` (ts, IP, `userRef`, rota-padrão, status, **sem query**) num bucket só
    dela em `southamerica-east1`, por **183 dias**, com IAM próprio (só o dono);
  - é **exceção explícita** à regra "nunca IP": vale só para essa linha e esse bucket.
- **P8** — o 403 de Premium sai como `warning`.
- **P9** — o gatilho para ligar tracing fica escrito: (a) uma lentidão que o resumo de passos não explique ou (b) a
  entrada do Android (E7). Até lá, `traces_sample_rate=0` vem de configuração.
- **P10** — `sessionId` por aba (`sessionStorage`), renovado ao **entrar** e ao **sair** da conta (o "entrar" veio do
  `seguranca`, item 9).
- **P11** — 30 dias para os logs do app, no bucket `_Default` reapontado a `southamerica-east1`; o bucket de
  `access.record` fica 183 dias (P7).
- **Item 14 (Marco Civil, art. 15)** — o operador **será pessoa jurídica**, então a lei se aplica e vale a **opção C**.
  - A confirmação jurídica (o enquadramento, os termos de transferência internacional do Sentry e do Google, item 11)
    é **tarefa do dono**. Até ela chegar, o desenho segue a C.
  - Muda a resposta ao titular (item 2): os registros de acesso são guardados por 6 meses por obrigação legal (art. 15),
    sob sigilo; os demais registros técnicos expiram em 30 dias.
- **Ajustes do `seguranca`** — **todos aceitos** (itens 1–13 e achados 15–18), inclusive:
  - o prefixo `u1_` na chave;
  - nenhuma mensagem de exceção no log nem no Sentry, só tipo, quadros, `sqlstate` e `constraintName` (refina o TB-10e);
  - a configuração fechada do Sentry nos dois lados, com o `beforeBreadcrumb` obrigatório no front;
  - a lista de campos seguros por (modelo, campo);
  - o validador estrito `^[0-9a-f]{32}$` nos dois cabeçalhos;
  - `--no-access-log` no Dockerfile;
  - o middleware novo que responde e não relança a exceção;
  - o aviso de privacidade reescrito antes de a URL de UAT ser compartilhada;
  - os 5 casos a mais no canário.
- **Obrigatório antes do 1º deploy**:
  - a F1 com os itens 5, 6 e 7;
  - os achados 15 e 16;
  - o bucket regional (item 2);
  - o bucket de `access.record` (item 14 C).
- **Emenda**: este ADR emenda o ADR-0002 §5. A nota de emenda foi escrita lá na mesma data.

## Fontes (consultadas em 2026-12-08)

- Cloud Logging — preços: [Google Cloud Observability pricing](https://cloud.google.com/stackdriver/pricing)
- Cloud Run — logs, campos especiais, correlação com o log de requisição, exclusão:
  [Logging and viewing logs in Cloud Run](https://docs.cloud.google.com/run/docs/logging),
  [Structured logging](https://docs.cloud.google.com/logging/docs/structured-logging)
- `HttpRequest` do Cloud Logging (URL com a parte de query):
  [google.logging.type](https://docs.cloud.google.com/logging/docs/reference/v2/rpc/google.logging.type)
- Cloud Trace — preços: [Google Cloud Observability pricing](https://cloud.google.com/monitoring/pricing)
- Sentry Python 2.x — dados coletados por padrão:
  [Data Collected (2.x)](https://docs.sentry.io/platforms/python/data-management/data-collected__v2.x),
  [Options](https://docs.sentry.io/platforms/python/configuration/options)
- Sentry JS/React — dados coletados:
  [Data Collected](https://docs.sentry.io/platforms/javascript/guides/react/data-management/data-collected/)
- Sentry — planos (página oficial sem números de cota no resultado; números de agregadores):
  [Pricing](https://sentry.io/pricing), [Sentry pricing 2026 (agregador)](https://www.activepieces.com/blog/sentry-pricing-2026-developer-team-business-plans)
- OpenTelemetry — status por linguagem e navegador:
  [Logs](https://opentelemetry.io/docs/concepts/signals/logs/), [Python](https://opentelemetry.io/docs/languages/python/),
  [JavaScript](https://opentelemetry.io/docs/languages/js), [opentelemetry-instrumentation-fastapi no PyPI](https://pypi.org/project/opentelemetry-instrumentation-fastapi/)
- structlog 26.1 — `ProcessorFormatter`, `ConsoleRenderer`:
  [Standard Library Logging](https://www.structlog.org/en/stable/standard-library.html)
- asgi-correlation-id — parâmetros, validador, Sentry: [snok/asgi-correlation-id](https://github.com/snok/asgi-correlation-id)
- Vite 8 — comunicação cliente → servidor: [Plugin API](https://vite.dev/guide/api-plugin.html)
- SQLAlchemy 2.0 — eventos com o motor assíncrono (`sync_engine`):
  [Asynchronous I/O](https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html)

## Parecer do seguranca (2026-12-08)

> Inserido pelo loop principal a partir do relatório do `seguranca` (read-only + Bash). **[medido]** = lido no pacote
> instalado (`backend/.venv`, `node_modules/.pnpm`) ou executado em memória com `python -B`, sem escrever no
> repositório; **[verificado]** = documentação oficial nesta data; **[suposição]** = não conferido. Os 3 achados
> **[medido]** do inventário foram conferidos e estão certos: `uid` cru em `grant_writer.py` (`grant_written`,
> `grace_opened`, `grants_revoked` — exatamente 3); `name_conflict_resolved` grava `base`/`final`
> (`api/naming.py`); engine sem `hide_parameters` (`db/__init__.py`). Versões instaladas: sentry-sdk 2.63.0, psycopg
> 3.3.4, SQLAlchemy 2.0.51, uvicorn 0.49.0, asgi-correlation-id 5.0.1, @sentry/react e @sentry/browser 10.63.0.

### Os 13 itens

1. **`userRef` — RATIFICA com 2 ajustes.** HMAC-SHA256 truncado em 64 bits é o primitivo certo (colisão ≈ 2,7×10⁻⁸
   com 1 milhão de usuários [calculado]). É dado **pseudonimizado** — continua dado pessoal (LGPD art. 12; art. 13
   §4, citados de memória). Ajustes: (a) versão da chave no prefixo (`u1_…`); (b) chave no Secret Manager com
   replicação em `southamerica-east1`, `secretAccessor` só para a conta de serviço do Cloud Run e o dono, sem rotação
   programada (gira só em suspeita de vazamento; girar não "esquece" um titular), e a subida recusa a chave de dev fora
   de `dev`.
2. **Retenção e apagamento — AJUSTA.** 30 dias é o padrão do `_Default` (configurável 1–3650; o `_Required` guarda
   auditoria 400 dias) [verificado]. Sem configuração de organização, o `_Default` fica em `global` e a região do
   bucket não muda depois [verificado] → antes do 1º deploy, bucket em `southamerica-east1` e o sink `_Default`
   reapontado. "Os logs expiram" é aceito, com conflito com o TB-52c: por 30 dias o `userRef` liga as linhas aos
   snapshots mantidos sob `anon-…` → a resposta ao titular diz "registros técnicos pseudonimizados são eliminados
   automaticamente em até 30 dias". [suposição] O Cloud Logging não apaga entrada individual. Sujeito ao item 14.
3. **Lista fechada de campos seguros — AJUSTA.** A lista é por nome de chave solto, e o mesmo nome tem tipos
   diferentes (`kind`, `status`, `source` como `str`) [medido] → a lista passa a ser por **(modelo, campo)** com o
   conjunto de valores escrito nela; versões com formato real (ex.: `^\d+\.\d+\.\d+$`), não `[0-9A-Za-z.\-]{1,32}`;
   `bodyFields` = interseção com o `model_fields` da rota; linhas de biblioteca a partir de WARNING passam pelo mesmo
   saneador de exceção do item 5 (o `uvicorn.error` loga com `exc_info` [medido]).
4. **Ids do Mercado Pago no log — RATIFICA com forma.** Necessários para suporte/estorno/contestação e já estão no
   banco. Tipo `mpId` valida a forma (só dígitos/hex, tamanho máximo). Nunca: `payer_id`, e-mail do pagador, corpo do
   MP (coerente com o TB-52c).
5. **Mensagem de exceção — AJUSTA (discorda de manter a mensagem no Sentry).** O psycopg usa a verbosidade padrão do
   libpq (DETAIL/HINT/CONTEXT) [medido]: unicidade → `Key (owner_uid, name_norm)=(<uid>, <nome>)`; CHECK/NOT NULL →
   "Failing row contains (…)" com a linha inteira, inclusive o `payload`; o `hide_parameters` não toca o DETAIL
   [medido]; `str(ValidationError)` do pydantic leva `input_value` [executado em memória]. Proposta: no log, tipo,
   quadros (arquivo, linha, função), `sqlstate` e `constraintName` — nunca o texto; no Sentry, o mesmo, com
   `before_send` trocando `exception.values[*].value` por `<redacted>` (inclusive encadeadas), exceto tipos nossos de
   mensagem constante (ex.: `AppError`). Refina o TB-10e: o traceback leva os quadros, sem a linha da mensagem
   (recomendação ao dono).
6. **Sentry do backend — AJUSTA.** Padrões medidos na 2.63.0: `send_default_pii` → False,
   `include_local_variables=True`, `max_request_body_size="medium"`, `include_source_context=True`; o
   `query_string` vai SEMPRE; o `EventScrubber` padrão filtra só por nome de chave, não é recursivo e não toca query
   nem valor da exceção → `send_default_pii=False` sozinho não fecha nada; fecham `include_local_variables=False` +
   `max_request_body_size="never"` + `before_send` (corta cabeçalhos fora dos três ids, a query de `request.url`,
   `data`, `cookies` e, em `user`, tudo além de `id`). `hide_parameters=True` é necessário e não basta
   (`StatementError.params` nas variáveis locais). Já seguros [medido]: rastros SQL sem parâmetros; `httpx` com query
   saneada. Configuração: `LoggingIntegration(event_level=None)`; nunca `SENTRY_SPOTLIGHT` em produção (sem DSN força
   `send_default_pii=True`).
7. **Sentry do frontend — AJUSTA (pequeno).** IP não é inferido por padrão na 10.63.0 (não ligar `userInfo`;
   "Prevent Storing of IP Addresses" como defesa extra). A chave é `queryParams` e não alcança os rastros de
   fetch/xhr (`fetchData.url` cru) → `beforeBreadcrumb` que corta a query é **obrigatório**, e o `beforeSend` faz o
   mesmo em `request.url` e nos rastros de navegação.
8. **Log de requisição do Cloud Run — RECUSA a exclusão simples enquanto o item 14 não for decidido.** Documentação
   [verificado]: o log é automático, controlável só por exclusão no Cloud Logging (`run.googleapis.com/requests`);
   `requestUrl` leva path e query (o `?q=` vai junto), `remoteIp`, `userAgent`, `referer`. Dá para excluir por filtro
   `log_id("run.googleapis.com/requests")` no `_Default`. Mas é o único lugar com IP + data/hora — o registro de
   acesso do Marco Civil (item 14).
9. **`sessionId` — RATIFICA com ajuste.** `sessionStorage`, uma por aba, só à origem da API: correto. Renovar também
   no **login**. O validador padrão do `asgi-correlation-id` aceita qualquer forma de `UUID()` e repassa o valor cru
   [medido] → validador estrito `^[0-9a-f]{32}$` nos dois cabeçalhos.
10. **Scripts que imprimem dado pessoal — RATIFICA.** Hoje [medido]: `erase_account.py` imprime `uid` e e-mail e
    `erro: {exc}` (pode trazer o DETAIL do item 5); `grant_premium.py` imprime o `uid`. Regra estrutural: script que
    vire job usa `log_event` (TB-48c), e a guarda G3 derruba `print` em módulo de job. TB-52c mantido.
11. **Transferência internacional e aviso de privacidade — AJUSTA.** O aviso atual ("Registramos erros técnicos
    (Sentry)…") não cobre o registro técnico de cada uso com id pseudônimo por 30 dias, nem o Sentry fora do Brasil; o
    bucket `global` também é transferência. Resolução CD/ANPD nº 19/2024 (cláusulas-padrão até 23/08/2025): conferir
    os termos do Sentry e do Google é tarefa do dono/jurídico.
12. **Quem lê os logs — RATIFICA.** Só o dono (`roles/logging.viewer`); a conta do Cloud Run só `logWriter`; a conta
    de deploy do CI não lê; um eventual bucket de registros de acesso (item 14) com IAM próprio (art. 15: "sigilo,
    em ambiente controlado"); Sentry só com o dono, com 2FA.
13. **Teste de canário — RATIFICA com 5 casos a mais:** (a) violação de CHECK com o canário numa coluna de texto;
    (b) `ValidationError` do pydantic fora da rota; (c) canário em `X-Session-Id`/`X-Correlation-Id` inválidos;
    (d) canário em variável local do handler, com o Sentry em transporte de memória; (e) guarda que lê o `CMD` do
    Dockerfile e exige `--no-access-log`.

### Achados novos

14. **ALTA — decisão do dono (Princípio VIII). Marco Civil, art. 15** [verificado]: o provedor de aplicações
    constituído como **pessoa jurídica**, com fins econômicos, guarda por **6 meses**, sob sigilo, os registros de
    acesso (data, hora, IP); entrega a terceiros só com ordem judicial. Conflita com o P7 e o P11. Opções: (A) a lei não
    se aplica (operador não é PJ) — exclui o log da plataforma, 30 dias; reavaliar se virar PJ; (B) aplica, e o log da
    plataforma vai por sink próprio a um bucket em `southamerica-east1` por 183 dias com IAM estreito (guarda o `?q=`
    por 6 meses, ou obriga a tirar o termo da URL); (C) aplica, e o app escreve a própria linha `access.record` (ts,
    IP, `userRef`, rota-padrão, status, sem query) só nesse bucket, com o log da plataforma excluído — exceção explícita
    ao "nunca IP". **Recomenda C se a lei se aplicar (65%)**; chance de valer para SaaS pago operado por PJ ~85%.
15. **ALTA — OBRIGATÓRIA antes do deploy.** O access log do uvicorn vaza o `?q=` hoje: o `CMD` do Dockerfile não tem
    `--no-access-log`, e o uvicorn 0.49 loga path com query e endereço do cliente [medido]. O TB-10f tratou como
    formato; é também LGPD.
16. **ALTA.** Uma exceção não prevista sai hoje em 3 cópias de log com a mensagem (`request.excMessage`, o traceback do
    `unhandled_error`, o traceback em texto do `uvicorn.error` — o `ServerErrorMiddleware` sempre relança [medido]). O
    middleware de rastro novo responde e **não relança**.
17. **MÉDIA.** "A calculadora funciona sem login e não coleta nada" (`common.pt-br.ts`) deixa de ser verdade (catálogo
    com `sessionId`, IP no Cloud Run, Sentry no front) → reescrever antes de a URL de UAT ser compartilhada.
18. **BAIXA.** O `requestId` passa a ser escolhido pelo cliente; o "como ler" filtra por `requestId` junto de
    `sessionId`/`userRef`, com o validador estrito do item 9.

### Resumo do parecer

- **Obrigatório antes do 1º deploy:** a F1 com os ajustes dos itens 5, 6 e 7; os achados 15 (`--no-access-log`) e 16
  (não relançar); o bucket regional (item 2); a decisão do dono no item 14, que condiciona o item 8.
- **Junto da F1:** o canário do backend nos casos a, b e d do item 13 — a prova dela.
- **Pode esperar F2–F5:** `userRef`/`sessionId` (1, 9), lista fechada (3), `mpId` (4) e o canário completo. O aviso de
  privacidade (11, 17) pronto antes de a URL de UAT ser compartilhada.

Fontes: Cloud Run logging (docs.cloud.google.com/run/docs/logging) · LogEntry
(docs.cloud.google.com/logging/docs/reference/v2/rest/v2/LogEntry) · Routing overview
(docs.cloud.google.com/logging/docs/routing/overview) · Log buckets, Quotas, Default settings
(docs.cloud.google.com/logging/docs/…) · Lei 12.965/2014 (planalto.gov.br) · ANPD, transferência internacional
(gov.br/anpd) · código instalado em `backend/.venv` e `node_modules/.pnpm` como fonte primária.

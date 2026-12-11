# ADR-0041: Assinaturas com duas portas — um estado canônico, empurrar + puxar + conferir, e um admin único (ARQ-08)

- **Status**: Accepted (2026-12-11 — com a "Decisão do dono" no fim: P1–P12, S1–S5 e quatro demandas novas)
- **Date**: 2026-12-11
- **Deciders**: Jonatan (owner) + arquiteto (livro de concessões, fatos de pagamento e preço: **opus**; admin, webhooks,
  Pub/Sub, Brick/PCI e reembolso automático: `seguranca`, seção própria no fim)
- **Origem**: ARQ-08 (`docs/homologacao/tecnica/README.md`, `### ARQ-08`), com as regras de negócio decididas pelo dono
  em `docs/homologacao/tecnica/arq-08-regras-de-negocio.md` §6 (31 respostas) e §8 (decisões finais de 2026-12-11:
  **duas portas mantidas**, admin único com todas as operações do cliente, comunicação "beirando a perfeição",
  programática e determinística, carência de **10 dias nossos e fixos**, retenção até **60 dias totais**)
- **Pontos que alimentam**: os **35 subpontos** do pacote da cobrança (`familias-e-backlog.md` §4.2: TB-15a/b/c/e/f,
  TB-41a/b/c, TB-42a/b, TB-43b/c, TB-44a/b/c/d, TB-45a/b/c, TB-46a/b/c/d, TB-47a/b/c, TB-48a/c, TB-53a/b/c/d,
  TB-55a/d, TB-65a) — destino de cada um na §11 · F-30 (cobrança sem modelo canônico) · FT-08 (testes da cobrança) ·
  FT-12 (preço do plano) · CFG-5 (T002) · S-1 (a sessão do ARQ-08, feita)
- **Emenda (proposto — lista na seção "Emendas")**: ADR-0012 · ADR-0023 · ADR-0035 · ADR-0038 · spec 012
  (FR-708, FR-711, FR-713; Q4 de 2026-07-20)
- **Relaciona (só usa)**: ADR-0002 (contrato e `ErrorCode`) · ADR-0005 (ambientes) · ADR-0006 (ramos) · ADR-0013
  (Alembic) · ADR-0018 (o princípio da fila, não o mecanismo) · ADR-0036 (`app.billing` e `app.entitlement` ficam onde
  estão; a assinatura no front desce para `entities/user`) · ADR-0039 (referência, não cópia) · ADR-0040 §13 (custódia
  do OAuth do ML)
- **Fronteiras**: a **US6-ML** segue gateada (8 condições do `seguranca` + autorização separada do dono); o **painel
  unificado de vendas** (L1) fica fora, mas o admin escolhido aqui precisa crescer até ele; o **app Android** (E7) não é
  desenhado aqui — só o que o servidor exige dele (§12).

> **Convenção deste ADR.** **[medido]** = lido no código em `019-polish` @ `beb7031`, em 2026-12-11, por leitura e
> busca (Grep/Glob). Nada foi executado: este agente não tem terminal. **[verificado]** = conferido na documentação
> oficial em 2026-12-11 (fontes no fim). **[verificado pelo PO]** = fonte lida pelo `product-owner` em 2026-12-11
> (código F1–F25 do §7.8 do roteiro). **[suposição]** = não conferido; medir antes de virar código. **[T002]** = só o
> sandbox responde (lista na seção própria). O que não tem marca é proposta deste ADR.

## Context

**O pedido do dono** (ARQ-08, 2026-12-08; §8, 2026-12-11): o estado da assinatura segue um **padrão de mercado**, não
uma invenção; as duas portas (Mercado Pago no site, Google Play no app Android) chegam a **um** estado nosso; **um
admin só** faz todas as operações do cliente; e qualquer cancelamento ou mudança feita em qualquer lado chega
**sozinha e o mais rápido possível**, por um observador **programático e determinístico, não por IA**.

**Restrições que não se negociam**:
- **Constituição IV**: só um pagamento **verificado no servidor** liga o Premium (FR-704). Nada do que o aparelho ou o
  corpo de um aviso diz vira concessão sem consulta ao provedor.
- **Constituição VIII**: estrutura, contrato entre aplicações e padrões são decididos com o dono. As perguntas do fim
  são bloqueantes; nada aqui vira código antes delas.
- **Domínio de dinheiro** (CLAUDE.md, ADR-0022; precedente do ADR-0023): toda fatia que mexe no livro de concessões,
  nos fatos de pagamento ou no preço roda no **opus**.
- **Deploy adiado até a v1**: o desenho precisa funcionar **em dev hoje** (CLI, stub do MP) e no Cloud Run sem
  retrabalho. Alertas de produção são configuração do `devops` no primeiro deploy.
- **Rodada 1 aberta**: toda fatia sai como **CORREÇÃO DECLARADA**; só o dono homologa.
- **Política da Play** [verificado pelo PO, F1/F2]: no app Android a compra é **só** pelo Play; nenhum botão, link ou
  webview que leve a outro meio de pagamento.

**Decisões do dono que este ADR cumpre** (§6 e §8 do roteiro): A1 (tabela de acesso, "só leitura" é de quem **teve**
Premium) · A2 (carência ≠ pagamento: estado próprio, "Premium por tolerância") · B1 (preço e estado do Premium num lugar
só) · B2 (a) · B3 (a) · C1 (carência só da 2ª cobrança em diante) · C2 (60 dias totais) · C3 (troca de cartão sem sair:
módulo no site para o MP; botão que abre o Play no app) · C4 (a) · D1 · D2 (a) · D3 (a) · D4 (a) · E1 (devolução tira só
o período daquele pagamento; quem perdeu Premium **por qualquer motivo** vira gratuito **com leitura**) · E2 (b) · E3
(a) · F1 (sem pausa) · G1 (a) · G2 (a, cobrança do plano novo no dia seguinte ao fim) · G3 (a) · H1 (automático) · H2
(mesmo preço) · I1/I2 (cortesia à mão, sempre com fim) · J1 (só o dono) · J2 (vê tudo o que guardamos) · J3 (motivo
obrigatório, trilha imutável) · K1 · K2 (c, com a base legal da nota 6) · L1 (fora; o admin precisa crescer até ele) ·
L2 (contas separadas, com o contador) · §8 "carência = 10 dias nossos, fixos" · §8 "trabalho do Play mantido".

## Inventário — o que existe hoje [medido]

| Peça | Onde | O que faz | O que falta para o pedido |
|---|---|---|---|
| Espelho da assinatura | `models/billing.py:Subscription` | `status` em `pending/authorized/grace/paused/cancelled`; índice "uma aberta por conta" só do MP | estados de retenção e expirada; mapa explícito por provedor; H1 entre portas |
| Caixa exactly-once | `models/billing.py:BillingEvent` | `event_key` único (só o id, TB-15b) | chave id + status; ligação fato → concessão (TB-46a) |
| Escritor único | `billing/grant_writer.py:process_verified_event` | pagamento → concessão; recusa → carência `max(10, 7)`; estorno → revoga **todas** as pagas ativas | carência como fonte própria (A2); só andar para frente (TB-46b); cancelamento vindo do MP (TB-47a) |
| Cliente do MP | `billing/providers/mercadopago.py:MercadoPagoProvider` | consulta o recurso; `None` × `ProviderUnavailable` | 401/403/429 e corpo ilegível (TB-44a/b); **ler a camada certa do status** (achado abaixo) |
| Reconciliação | `billing/reconcile.py:reconcile_all` | só pagamentos de assinaturas abertas; primeira página | estado da pré-aprovação; terminadas com concessão ativa; paginação; cadência |
| Ler e cancelar | `billing/subscription.py` | cancela no MP primeiro e só então espelha | cancelar no Play; arrependimento; continuação |
| Play | `api/billing.py:play_router` | duas rotas atrás da flag desligada, sempre 503 (T036 bloqueado no dono) | provedor inteiro |
| Concessão manual e apagamento | `scripts/grant_premium.py`, `scripts/erase_account.py` | CLIs síncronos, SQL cru no apagamento | viram serviços do domínio (pré-requisito 1 do README) |
| Admin | — | não existe | tudo |

**Achado novo, ALTA — o código lê a camada errada do status da cobrança do MP** [verificado; confirmar no T002]. A
referência oficial de `GET /authorized_payments/{id}` tem **duas** camadas: o `status` da cobrança
(`scheduled`, `processed`, `recycling`, `cancelled`) e o `payment.status` do pagamento associado (`approved`,
`refunded`, `charged_back`, `rejected`, `in_process`, …). A página de cobranças diz, literal, que "`processed` não
indica aprovação" e que o resultado fica no pagamento associado. O código (`_approved_kind`, em
`normalise_authorized_payment`) lê o `status` **de cima** e o compara a `approved` [medido]; o stub
(`tests/mp_stub/stub.py:MPStub`) devolve `status: "approved"` no topo e um `period_end` que a referência não lista
[medido]. Se a referência valer, **nenhuma cobrança real do MP vira concessão** (`processed` cai em `payment_failed`; na
1ª cobrança a carência não tem âncora e o evento é descartado como `event_unboundable`), e uma cobrança `cancelled` vira
estorno (o TB-44c por outro caminho). É a classe do TB-55a ("o stub é o MP como o código imagina"), agora com a fonte
oficial contra. Vai para a fatia **F0**, com o stub respondendo nas duas formas até o T002.

## Options considered (≥3, per Constitution)

Três eixos independentes. Em todos, o livro de concessões (ADR-0012) continua a única fonte do acesso, e a tabela do
ADR-0035 continua indexada pelo **estado da conta** (`none/active/lapsed`), não pelo estado de um provedor.

### Eixo 1 — Como o nosso estado acompanha os provedores

#### Option A — Empurrar síncrono, 5xx para pedir reenvio, reconciliação como rede (o desenho de hoje, corrigido)
- **Prós**: já existe; o webhook e a reconciliação convergem no mesmo escritor; zero peça nova.
- **Contras**: a recuperação de um aviso que falhou depende de o **MP reenviar**, e isso está em dúvida (README item 2 ×
  a página atual, que diz "a cada 15 minutos, até receber uma resposta" [verificado]); o evento é tratado como
  **borda** (o que o aviso diz), então a ordem importa (TB-46b); a reconciliação lê só pagamentos de assinaturas
  abertas (TB-47a); nada mede se um aviso se perdeu.
- **Escalabilidade**: o Play entra como um segundo caminho síncrono com as mesmas fraquezas.
- **Confiança**: 25%.

#### Option B — Empurrar como gatilho + caixa de entrada durável + estado relido no provedor + puxar em camadas + conferência com alerta ✅ recomendada
Todo aviso é só um **"vá reler"** (nível, não borda): gravamos o aviso, consultamos o recurso no provedor e aplicamos o
**estado atual** dele à nossa máquina. Um puxar periódico faz a mesma releitura sem aviso nenhum, em camadas de
frequência. Uma conferência compara o nosso estado com o do provedor e grita quando divergem.
- **Prós**:
  - correto **nos dois casos** do MP (reenvia ou não): o aviso gravado é nosso, e o puxar não depende de aviso;
  - a ordem dos avisos deixa de importar para o estado (sempre se aplica a leitura mais recente);
  - é o que os dois provedores pedem: "chame a API depois de receber a notificação… elas só dizem que o estado mudou"
    (Play, RTDN [verificado]); "o recurso consultado, não o corpo, é a autoridade" (ADR-0023);
  - "zero evento perdido" passa a ser **medido** (cada divergência curada pelo puxar é um empurrar perdido, contado).
- **Contras**: três peças novas (caixa de entrada, caixa de saída de comandos, executor periódico) e mais chamadas às
  APIs dos provedores.
- **Escalabilidade**: linear em assinaturas vivas; as cotas do Play (3.000 consultas/minuto por grupo [verificado])
  sobram; as do MP são medidas no T002.
- **Confiança**: 80%.

#### Option C — Só puxar (sem webhook; Play por assinatura Pub/Sub de *pull*)
- **Prós**: nenhum endpoint público novo para o Play (sem verificar token OIDC); um só caminho de código.
- **Contras**: o atraso é o intervalo do puxar (no melhor caso ~1 min com o agendador por minuto), contra o "o mais rápido
  possível"; mais chamadas à API para o mesmo atraso; o MP não tem *pull* — continuaria precisando de webhook ou de
  consultar tudo a cada minuto.
- **Escalabilidade**: custo de API cresce com a frequência × assinaturas.
- **Confiança**: 30%. Fica como **modo de queda** do Play se o `seguranca` recusar o push (§4.3).

#### Option D — Terceiro que unifica lojas (RevenueCat ou similar)
- Já decidido **fora** pelo dono em 2026-12-08: não suporta Mercado Pago (README §ARQ-08 item 3). Listada só para
  registro. **Confiança**: 5%.

### Eixo 2 — O modelo de estado

#### Option A — Espelho do status de cada provedor, com a tela derivando
- **Prós**: o menor salto a partir de hoje.
- **Contras**: o admin e a Conta passam a conhecer o vocabulário de cada provedor (o README já recusou isso: "o admin
  mostraria estados do MP, não da plataforma"); cada regra nossa (carência de 10 dias, retenção de 60) vira um `if` por
  provedor.
- **Confiança**: 20%.

#### Option B — Máquina canônica própria, de nível: estado = função pura de (fatos de pagamento, última leitura do provedor, relógio), com histórico de transições ✅ recomendada
- **Prós**: um vocabulário para Conta, admin e logs; as regras do dono vivem uma vez; a função pura é testável por
  propriedade (ordem embaralhada, duplicatas); o histórico de transições dá ao admin o "o que aconteceu" e mede o atraso.
- **Contras**: um mapa por provedor a manter e a provar contra as respostas reais (T002).
- **Confiança**: 80%.

#### Option C — *Event sourcing* completo (o estado é a dobra de todos os eventos recebidos)
- **Prós**: reprocessável do zero.
- **Contras**: os avisos dos dois provedores **não** carregam o estado completo (o Play diz isso explicitamente), então a
  dobra precisaria das releituras de qualquer forma; ordem e perda de eventos voltam a ser o problema central.
- **Confiança**: 15%.

### Eixo 3 — O admin único

#### Option A — Admin gerado no backend (SQLAdmin ou Starlette-Admin), em `/admin`
- **Prós**: o menor esforço depois dos pré-requisitos (≈ uma fatia pequena, README); listagens prontas.
- **Contras**: sessão por **cookie** no backend (superfície nova: CSRF, login próprio integrado ao Firebase); fora do
  design system; as ~13 operações do §7.3 são ações próprias de qualquer jeito (o grosso do trabalho não some); **não
  cresce** para o painel de vendas (L1), que o dono quer; maturidade da biblioteca a conferir.
- **Escalabilidade**: boa para CRUD, ruim para um painel de negócio.
- **Confiança**: 35%.

#### Option B — Admin no próprio app (React, rota `/admin`, endpoints `/api/v1/admin/*`), sobre os serviços do domínio ✅ recomendada
- **Prós**: o **mesmo login** (token do Firebase + papel `admin` conferido no servidor; sem cookie, sem CSRF); o mesmo
  DS, Orval, React Query, testes e e2e; cresce para o painel unificado de vendas (L1) sem trocar de ferramenta; "todas
  as operações do cliente num lugar só" com telas pensadas para um dono não técnico.
- **Contras**: 2–3 fatias (README); telas de lista, filtro e paginação escritas por nós.
- **Escalabilidade**: a melhor para o roteiro do dono (assinaturas agora, vendas do ML depois).
- **Confiança**: 70%.

#### Option C — SQLAdmin agora, React depois
- **Prós**: algo no ar mais cedo.
- **Contras**: dois admins ao longo do tempo (o "um admin só" do dono vira dois, um deles jogado fora); a superfície de
  cookie é aberta e depois fechada.
- **Confiança**: 25%.

#### Option D — Ferramenta externa de painel (Retool, Appsmith…) sobre a nossa API de admin
- **Prós**: telas sem código.
- **Contras**: dados de cobrança e de cliente saem para um terceiro (LGPD, transferência); mais um fornecedor com acesso
  privilegiado; o desenho do painel de vendas fica fora do repositório e do processo de homologação.
- **Confiança**: 10%.

## Decision

**Recomendação: Eixo 1 = B, Eixo 2 = B, Eixo 3 = B.** O desenho concreto abaixo vale para essa combinação.

### 1. O estado canônico

#### 1.1 Os estados

| Estado (código) | Nome para o dono | Premium? | Estado da conta no ADR-0035 | O que existe no livro |
|---|---|---|---|---|
| `pending` | Pendente | Não | `none` se nunca teve Premium | nada |
| `scheduled` | Agendada (continuação de G1/G2) | o acesso vem da assinatura anterior | — | nada ainda |
| `active` | Ativa | Sim | `active` | concessão `payment` até o fim do período pago pelo provedor |
| `in_grace` | Em carência | Sim, **por tolerância** (A2) | `active` | concessão `grace` até **fim do período + 10 dias** |
| `on_hold` | Retida | Não (só leitura) | `lapsed` | nenhuma ativa |
| `canceled` | Cancelada, vale até o fim | Sim, até a data | `active` até a data | a concessão `payment` que já existe |
| `expired` | Expirada | Não (só leitura) | `lapsed` | nenhuma ativa |
| `replaced` | Substituída (H1, troca de plano, cadeia do Play) | Não por esta | — | nenhuma por esta |

- **O acesso continua vindo do livro**, nunca do estado da assinatura. O estado canônico é para a Conta, o admin, os
  logs e as decisões da máquina. Uma conferência interna (§4.5) garante que os dois concordam — é a classe do
  "falso ativo" que a PR-B do E6 pagou.
- **"Estornada"** (§1 do roteiro) não é um estado da assinatura: é um **fato de um período** (a concessão daquele
  pagamento revogada, com o motivo). O que acontece com a assinatura depois depende da P3.
- **"Pausada"** não existe como produto (F1). Se o MP pausar sozinho por cobrança vencida (a página atual diz que
  pode [verificado]) ou o Play mostrar `PAUSED`, o canônico é `on_hold` e sai um `ERROR` no caso do Play (a pausa
  estará desligada no Console).
- **A grafia**: o canônico usa `canceled` (a do Play e do Stripe); o valor do provedor fica como chegou em
  `provider_status` (o MP grafa `cancelled`, confirmado no §7.7 do roteiro). Um não se compara com o outro: o mapa
  traduz.
- **Da conta para o ADR-0035** (decisão do dono §8): quem **teve** Premium e perdeu, por qualquer motivo, é `lapsed`;
  quem nunca teve é `none`. A carência é Premium, mas **não** é "pago ativo": `paidActive` = existe concessão ativa de
  origem `payment` (a `grace` não conta).

#### 1.2 As transições

| De → para | Gatilho (sempre depois de reler o provedor) | Guarda |
|---|---|---|
| (nova) → `pending` | checkout aberto no MP / compra `PENDING` no Play | — |
| `pending` → `active` | 1º pagamento verificado | H1 livre (§5) |
| `pending` → `replaced` | H1 ocupado; ou um checkout novo substitui o pendente (B2) | — |
| `pending` → `expired` | abandono: prazo nosso (P8) ou `SUBSCRIPTION_PENDING_PURCHASE_CANCELED` | — |
| `scheduled` → `active` | 1ª cobrança da continuação aprovada | — |
| `scheduled` → `in_grace` | 1ª cobrança da continuação recusada | P5 (recomendo carência) |
| `scheduled` → `expired` | cancelada antes de começar | — |
| `active` → `active` | renovação paga | `current_period_end = max(atual, novo)` |
| `active` → `in_grace` | renovação recusada depois do fim do período | ≥1 período pago (C1); recusa de período **já pago** é ignorada (TB-46b) |
| `active` → `canceled` | cancelamento (no app, no admin, no site do MP, na Play) com período restante | — |
| `active` → `expired` | arrependimento (D2); chargeback ou devolução total com parada (P3) | — |
| `in_grace` → `active` | pagamento recuperado | a data de renovação é a que o provedor cobrou |
| `in_grace` → `on_hold` | agora ≥ fim do período + 10 dias | relógio; no Play, `SUBSCRIPTION_ON_HOLD` chega junto |
| `in_grace` → `expired` | cancelamento durante a carência (D1/TB-47b) | P6 para o Play |
| `on_hold` → `active` | pagamento recuperado | — |
| `on_hold` → `expired` | agora ≥ fim do período + 60 dias (nós cancelamos no MP; o Play expira sozinho) ou cancelamento | — |
| `on_hold` → `replaced` | assinatura nova (em qualquer porta) | a retida é cancelada no provedor |
| `canceled` → `active` | *restore* do Play (`SUBSCRIPTION_RESTARTED`) | no MP é impossível (`cancelled` é irreversível [verificado]); G1 usa `scheduled` |
| `canceled` → `expired` | o período pago acabou | relógio |
| `expired` → `canceled` | **exceção C4**: pagamento verificado tardio com período ainda no futuro | nenhuma outra assinatura paga viva (senão vale a P4); a renovação **não** volta |

- **Terminais**: `expired` (salvo a exceção C4) e `replaced`.
- **Só anda para frente** (TB-46b): uma transição que contradiz o que já aconteceu é recusada e logada
  (`billing.transition.rejected`), nunca aplicada. Exemplos: `canceled` → `active` no MP (impossível no provedor ⇒
  divergência, não transição); recusa de um período já pago; `pending` depois de `active`.
- **A função**: `decide(estado, fatos, leitura_do_provedor, agora) → (novo_estado, efeitos_no_livro, comandos)`, pura,
  sem I/O. Webhook, RTDN, reconciliação, admin e relógio chamam **a mesma**.

#### 1.3 Fatos de pagamento e o livro

- **Fato de pagamento** (evolução de `billing_events`): uma linha por (provedor, id do pagamento/pedido, status), única
  (TB-15b). No MP, o id é o do pagamento associado (`payment.id`) e o da cobrança fica junto; no Play, o `orderId`
  (cada renovação tem um novo [verificado]).
- **Concessões** (ADR-0012, emendado): a `payment` aponta para o fato que a originou (TB-46a); nova origem `grace`
  (tolerância, A2), uma por ciclo de falha; a revogação ganha motivo (`refund`, `chargeback`, `withdrawal`,
  `canceled_in_grace`, `admin`, `h1_duplicate`). Devolver um pagamento revoga **só** a concessão daquele fato (E1).
- **Um único escritor**: só `app.billing` escreve estado de assinatura, fatos e concessões pagas; o admin e os CLIs
  chamam os mesmos serviços (§7.4). Uma guarda de import prova (§10, G4).

### 2. O mapa de cada provedor

#### 2.1 Mercado Pago (pré-aprovação + cobranças + pagamento associado)

| Leitura no MP (recurso consultado) | Condição nossa | Canônico | Efeito no livro |
|---|---|---|---|
| pré-aprovação `pending`, nenhum pagamento aprovado | — | `pending` | — |
| pré-aprovação `authorized` com `auto_recurring.start_date` futura e sem pagamento | continuação (G1/G2) | `scheduled` | — |
| cobrança com `payment.status = approved` | H1 livre | `active` (ou segue `canceled`: C4) | `payment` até o fim do período do provedor, verbatim |
| cobrança `recycling` ou `payment.status = rejected` numa renovação | ≥1 período pago; agora < fim + 10 d | `in_grace` | `grace` até fim + 10 d (uma por ciclo) |
| idem na 1ª cobrança | C1 | `pending` | — |
| `payment.status` `in_process`, `pending` ou `authorized` | B3 | sem mudança (1ª cobrança: `pending`) | — |
| pré-aprovação `authorized` ou `paused`, sem pagamento, agora entre fim + 10 d e fim + 60 d | — | `on_hold` | — (a `grace` venceu sozinha) |
| idem, agora ≥ fim + 60 d | C2 | comando "cancelar no MP" → `expired` | — |
| pré-aprovação `cancelled`, período pago restante, fora da carência | D3 | `canceled` | — |
| pré-aprovação `cancelled` em carência ou retida | D1 | `expired` | revoga a `grace` (`canceled_in_grace`) |
| `payment.status = refunded` (total) | E1 | conforme P3 | revoga só aquele período |
| `payment.status = charged_back` | E1/E2 | conforme P3 + conta marcada para revisão | revoga só aquele período |
| devolução parcial | E3 | sem mudança | — |
| `payment.status = cancelled` | TB-44c | sem mudança + `warning` | nada até o T002 |
| `payment.status = in_mediation` | — | sem mudança + `warning` | — |
| status fora do mapa | — | sem mudança + `ERROR` (M9) | — |

- **Tópicos ouvidos**: `subscription_preapproval`, `subscription_authorized_payment` **e** `payment` (a devolução pode
  chegar por este; qual chega é [T002] — ouvindo os três o desenho é correto em qualquer caso).
- **O período**: o fim do período é o que o MP diz (campo exato [T002]); nunca recalculado por nós (a regra "a
  fronteira favorece quem pagou" do `grant_writer`).

#### 2.2 Google Play (`purchases.subscriptionsv2.get` + RTDN)

| `subscriptionState` lido / RTDN que acordou | Condição nossa | Canônico | Efeito no livro |
|---|---|---|---|
| `PENDING` | — | `pending` | — |
| `PENDING_PURCHASE_CANCELED` (RTDN 20) | — | `expired` (abandono) | — |
| `ACTIVE`, reconhecimento pendente (RTDN 4) | H1 livre ⇒ **nós** reconhecemos (*acknowledge*) | `active` | `payment` até `lineItems[].expiryTime`, ligada ao `latestOrderId` |
| idem | H1 ocupado | `replaced` | não reconhecer; `revoke` com `fullRefund` (§5) |
| `ACTIVE` com `linkedPurchaseToken` que é nosso | troca de plano ou reassinatura | a anterior → `replaced`; a nova herda | conforme o pedido novo |
| `ACTIVE` depois de `RENEWED` (2) ou `RECOVERED` (1) | pedido novo | `active` | `payment` do pedido novo |
| `ACTIVE` depois de `RESTARTED` (7) | estava `canceled` | `active` | — (mesmo período) |
| `IN_GRACE_PERIOD` (6) | carência do Console = **P10D** | `in_grace` | `grace` até fim + 10 d |
| `ON_HOLD` (5) | retenção do Console = **P50D** | `on_hold` | — |
| `PAUSED` (10) | pausa desligada | `on_hold` + `ERROR` | — |
| `CANCELED` (3), `expiryTime` futuro | — | `canceled` | — |
| `CANCELED`, `expiryTime` passado ou em carência | D1 | `expired` | revoga a `grace` (P6) |
| `EXPIRED` (13) | — | `expired` | — |
| `EXPIRED` por `REVOKED` (12) ou `voidedPurchaseNotification` | E1 | `expired` | revoga a concessão daquele `orderId` |
| `pendingRefundReviewNotification` | chargeback em revisão | sem mudança; aparece no admin (P12) | — |
| 8, 9, 11, 17, 18, 19, 21, 22 | recursos que não usamos (pausa, parcelado, add-on, transição) | sem mudança; registrado | — |

- **A carência e a retenção do Play batem com as nossas**: o Console aceita carência em dias inteiros de P0D até o menor
  entre 30 dias e o período do plano, e carência + retenção entre P30D e P60D [verificado]. **P10D + P50D = 60 dias**
  dá exatamente C1/C2 nas duas portas, mensal e anual. Uma guarda confere a configuração lida pela API
  `monetization.subscriptions` na subida e na reconciliação diária (§10, G10).
- **O token do Play vale até 60 dias depois de expirar** [verificado]: o puxar para de consultar a assinatura depois
  disso.
- **Reconhecer em até 3 dias**, senão o Google devolve e revoga sozinho [verificado]. O reconhecimento é um comando da
  caixa de saída (§4.4), feito só depois de H1 e da concessão; o puxar quente reconhece primeiro o que estiver pendente.
- **Ligar a compra à conta**: `obfuscatedAccountId` = um identificador aleatório nosso por conta (`billing_ref`), nunca
  o uid nem o e-mail. Compras feitas fora do app (reassinatura na Play Store) chegam com `outOfAppPurchaseContext`
  [verificado], que liga pelo token ou pelo identificador da assinatura anterior.

### 3. "Beirando a perfeição", medido

Cada meta tem a sua fonte de medida. Todas são eventos do catálogo do ADR-0038 (§9) ou consultas às tabelas.

| # | Meta | Número | Como se mede |
|---|---|---|---|
| M1 | Atraso com o empurrar funcionando (do evento no provedor até a nossa transição) | **p95 ≤ 60 s; p99 ≤ 5 min** | `billing.state.changed` com `lagMs` = `applied_at` − hora do evento (Play `eventTimeMillis`; MP: campo de data do recurso [T002]) |
| M2 | Atraso máximo com o empurrar **perdido** | **≤ 15 min** no conjunto quente; **≤ 6 h** em toda assinatura viva; **≤ 24 h** para devolução/chargeback de assinatura já terminada | `billing.reconcile.healed` com `missedForS`; teste com o stub sem enviar aviso nenhum (G8) |
| M3 | Zero evento perdido | **0** mudanças no provedor que o nosso estado não reflita dentro do prazo M2 | toda rodada completa termina com **0 divergências não curadas**; divergência que sobrevive a 2 rodadas = `ERROR` |
| M4 | Divergência detectada e avisada | detectada em **≤ 1 ciclo** da camada; alerta em **≤ 5 min** depois | `billing.reconcile.divergence` (`warning`) → alerta de log (`devops`, no deploy) |
| M5 | Idempotência | **N entregas (até 100) = 1 efeito** | teste de propriedade sobre a função pura e sobre o escritor |
| M6 | Ordem | **qualquer permutação** dos sinais de uma sequência dá o mesmo estado final | teste de propriedade com sequências embaralhadas (≥ 1.000 casos por execução) |
| M7 | Caixas sem entupir | **0** avisos sem processar há > 15 min; **0** comandos sem confirmação há > 30 min; **0** mensagens na fila de mortos do Pub/Sub; **0** compras do Play sem reconhecimento há > 24 h | `billing.inbox.stuck`, `billing.command.overdue`, alerta da fila de mortos |
| M8 | O puxar está vivo | `billing.reconcile.completed` de cada camada em ≤ **2×** a cadência | alerta de ausência ("homem morto") |
| M9 | Mapa completo | **100%** dos status reais vistos no T002 têm linha no mapa; status desconhecido = nenhuma transição + `ERROR` | fixtures capturadas no T002 rodando no `gate:all` |
| M10 | Comando confirmado | **100%** dos cancelamentos, devoluções, revogações e reconhecimentos só contam como feitos quando a **releitura** do provedor mostra o efeito | estado do comando na caixa de saída |

- **O conjunto quente**: `pending`, `in_grace`, `on_hold`; qualquer aviso ou comando nas últimas 72 h; fim de período em
  ±48 h; `canceled` a < 48 h do fim; reconhecimento do Play pendente.
- **O que estes números custam** [suposição, por 1.000 assinaturas vivas]: no MP, ~2 consultas por assinatura a cada 6 h
  (~8.000/dia) + o conjunto quente a cada 15 min; no Play, uma fração da cota de 3.000/minuto [verificado]. Os limites
  do MP são medidos no T002 antes de fixar a cadência (P2).

### 4. A comunicação: empurrar, puxar, conferir

#### 4.1 Empurrar — guardar primeiro, responder depois

1. **MP**: confere o `x-signature` (TB-42) → grava o aviso na **caixa de entrada** (único por tipo + `data.id` + id da
   entrega) → *commit* → tenta processar na mesma requisição, com orçamento de ~10 s (o MP espera 22 s [verificado]) →
   responde **200 se o aviso ficou gravado**, processado ou não. Responde 5xx **só** quando não conseguiu gravar (banco
   fora).
2. **Play**: o Pub/Sub entrega por *push* no Cloud Run → confere o token OIDC do Pub/Sub (§4.3) e o `packageName` →
   grava (único pelo `messageId`, que o Google recomenda usar para deduplicar [verificado]) → processa
   (`subscriptionsv2.get`) → 2xx = reconhecido (102/200/201/202/204 [verificado]).
3. **Por que isso troca o "503 honesto" do 015/A2**: o 503 delegava a recuperação ao reenvio do provedor. Com o aviso
   gravado, a recuperação é **nossa** (o drenador da §4.4) e o puxar é a rede final. O desenho fica correto **se o MP
   reenviar e se não reenviar**; o reenvio vira redundância, não premissa.

#### 4.2 Puxar — em camadas

| Camada | Cadência | O que relê |
|---|---|---|
| Drenador | 1 min | avisos gravados e não processados (espera crescente: 1, 2, 4… até 60 min); comandos da caixa de saída |
| Quente | 15 min | o conjunto quente (§3), no provedor de cada uma |
| Geral | 6 h | toda assinatura não terminal **e** toda terminada que ainda tem concessão ativa (cura o estorno perdido do TB-47a) |
| Diária | 24 h | Play: API de compras anuladas (últimos 30 dias, janelas sobrepostas; 6.000 consultas/dia e 30 a cada 30 s [verificado]); MP: releitura dos pagamentos com concessão nos últimos 180 dias [suposição: janela de chargeback, conferir com o MP]; abandono de pendentes; avisos do anual (D4); conferência de preço (B1); conferência interna livro × estado |

- **No MP**, a releitura é `GET /preapproval/{id}` + `GET /authorized_payments/search?preapproval_id=…` **paginado**
  (TB-44d) + o pagamento associado de cada cobrança. A busca de pré-aprovações (`GET /preapproval/search`, filtros
  `status`, `payer_id`, `offset`/`limit` [verificado]) acha pré-aprovações que existem no MP e não do nosso lado (a
  órfã do TB-45a). O MP avisa que `/v1/payments/search` filtrando por `recurring_payment` deixa a 1ª cobrança de fora
  [verificado]: não usar.
- **Execução**: em dev, um CLI (`uv run …`); no deploy, Cloud Scheduler → Cloud Run Job (o precedente do ADR-0023 §4).
  Cada rodada sai com código distinto para "parcial" e "quebrou" (TB-48c).

#### 4.3 Autenticação do que chega

- **MP**: `x-signature` com o segredo do ambiente; a guarda de ambiente passa a ler o `live_mode` **do recurso
  consultado**, não do corpo (TB-41a); a janela de 300 s é confirmada (TB-42a) e o T002 mede se o reenvio traz `ts`
  novo; sem `data.id`, a parte `id:` sai do manifesto (TB-42b).
- **Pub/Sub**: o Pub/Sub assina um JWT e o manda no cabeçalho `Authorization` [verificado]. O Cloud Run só faz essa
  verificação sozinho quando o serviço exige IAM (`roles/run.invoker`) [verificado] — e o nosso serviço é público (a
  API do app e o webhook do MP passam por ele). Então a verificação é **no código**: emissor do Google, `aud` fixo da
  assinatura, `email` = a conta de serviço do *push*, `email_verified`. Os tokens podem ter até 1 h [verificado]: a
  deduplicação pelo `messageId` cobre a repetição. Se o `seguranca` preferir não verificar token no código, o modo de
  queda é a Option C do Eixo 1 (*pull* agendado por minuto, sem endpoint).
- **Configuração da assinatura Pub/Sub** [verificado nos limites]: prazo de reconhecimento 60 s (faixa 10–600 s);
  retenção 7 dias (padrão; máximo 31); política de nova tentativa com espera exponencial; fila de mortos depois de
  100 tentativas (faixa 5–100), com alerta se receber qualquer mensagem (M7).

#### 4.4 A caixa de saída de comandos

Toda ação **nossa** num provedor (cancelar, devolver, revogar, reconhecer, cancelar o pendente substituído, cancelar no
dia 60, atualizar o cartão) é uma linha na caixa de saída, gravada **na mesma transação** da decisão que a pediu, e
executada fora dela pelo drenador:
- chave de idempotência por comando (no MP, o cabeçalho `X-Idempotency-Key`, **obrigatório** na devolução
  [verificado]);
- estados `queued → sent → confirmed | failed`; **confirmado só pela releitura** do provedor (M10);
- falhou por 24 h → `ERROR` e fila do admin;
- a criação da pré-aprovação no checkout continua síncrona (a pessoa espera o link), com a reserva antes da chamada
  (TB-45a) e só a trava de unicidade certa virando 409 (TB-45b).

#### 4.5 Conferir — a divergência

A cada releitura (quente, geral, diária), além de aplicar o estado:
- **Provedor × nós**: o estado que o provedor diz × o canônico gravado. Diferente ⇒ aplica (pela função pura) e emite
  `billing.reconcile.healed` (era um empurrar perdido ou atrasado) — ou, se a transição for proibida (ex.: `cancelled`
  → `authorized` no MP), **não** aplica e emite `billing.reconcile.divergence` (`warning`; `ERROR` se durar 2 rodadas).
- **Livro × estado** (diária, toda conta com cobrança): `active`/`canceled` ⇒ existe concessão `payment` ativa desta
  assinatura; `in_grace` ⇒ existe `grace` ativa; `on_hold`/`expired` ⇒ nenhuma ativa desta assinatura. Diferente ⇒
  `ERROR` (`billing.ledger.inconsistent`). É o "falso ativo" da PR-B virando alarme, não descoberta de homologação.

#### 4.6 Ordem, concorrência e queda

- **Ordem**: o estado vem da leitura **mais recente** (nível); os fatos de pagamento são únicos por (provedor, id,
  status); `current_period_end = max(…)`; recusa de período pago é ignorada. M6 prova.
- **Concorrência**: webhook, Pub/Sub, puxar e admin sobre a mesma assinatura se serializam por trava de linha
  (`SELECT … FOR UPDATE`) na assinatura; ativação ou reativação trava também a **conta** (H1, §5). Uma leitura só é
  aplicada se for mais nova que a última aplicada (`last_provider_read_at`).

| Se cai… | O que acontece | Como volta | Pior atraso |
|---|---|---|---|
| O nosso serviço (Cloud Run) | MP: reenvia se reenviar [T002]; Play: o Pub/Sub guarda até 7 dias e reenvia com espera | os reenvios + a primeira rodada do puxar | queda + ≤ 15 min (quente) / ≤ 6 h (geral) |
| O banco | não gravamos ⇒ 5xx ⇒ o provedor tenta de novo | idem | idem |
| A API de um provedor | o aviso fica gravado; o drenador espera; a rodada conta "inalcançável" | o drenador e a próxima rodada | volta do provedor + ≤ 1 ciclo |
| O agendador | nada roda; o empurrar continua | alerta M8 | M8 |
| Um status novo do provedor | nenhuma transição; o aviso fica "falhou" para reprocessar | corrigir o mapa; o admin reprocessa | até a correção (com `ERROR` desde o 1º caso) |

- **Risco específico do Play**: compra nova não reconhecida em 3 dias é devolvida pelo Google [verificado]. Uma queda
  longa do nosso lado devolve dinheiro de verdade. Por isso o alerta de 24 h de reconhecimento pendente (M7).

### 5. H1 — uma assinatura paga viva por conta, somando as portas

- **No banco**: índice único parcial em `subscriptions(owner_uid)` para os estados pagos vivos — `active`, `in_grace`,
  `canceled`, `on_hold` — **em qualquer provedor**. `pending` e `scheduled` ficam fora (B2 e G1/G2 precisam de dois ao
  mesmo tempo). A guarda modelo × banco do TB-43a cobre este predicado (§10, G5).
- **Na porta (prevenção)**: o checkout do MP recusa com 409 havendo assinatura paga viva; a compra no Play exige antes
  `POST /billing/play/intent`, que só devolve o `obfuscatedAccountId` se não houver. A tela esconde o botão.
- **A corrida (compra nas duas ao mesmo tempo, ou compra fora do app)**: a transação que leva uma assinatura de
  `pending` a `active` trava a conta. Se já há outra paga viva, a que chegou **depois** (ordem da trava, determinística)
  vai para `replaced` e gera, na mesma transação:
  - MP: comando "devolver tudo" (`POST /v1/payments/{id}/refunds` sem `amount` [verificado]) + "cancelar a
    pré-aprovação";
  - Play: **não reconhecer** + comando `purchases.subscriptionsv2.revoke` com `fullRefund` — exatamente o que o Google
    manda fazer com compra que não se vai entregar [verificado];
  - trilha: linha em `admin_actions` com ator `system`, motivo `h1_duplicate`; evento `billing.h1.duplicate_refunded`
    (`warning`); a Conta diz "Você já era assinante; a cobrança em dobro foi devolvida".
- **Não é duplicata**: a cadeia do Play (`linkedPurchaseToken` apontando para a nossa), a continuação `scheduled` da
  mesma conta (G1/G2), e a substituição de uma `on_hold` (que é cancelada no provedor, sem devolução: nada foi cobrado
  nela no período).
- **O que cada porta mostra a quem assina pela outra**:

| Quem assina por… | No site (porta MP) | No app Android (porta Play) |
|---|---|---|
| MP | Conta completa: plano, próxima cobrança, trocar cartão (C3), cancelar, desistir em 7 dias (D2), trocar mensal↔anual (G2) | "Você é Premium pela assinatura feita no site." **Sem** link, sem preço com botão (política, F1/F2). Cancelar e desistir: P11 |
| Play | Conta com o estado; "Gerenciar no Google Play" (link para a central de assinaturas, que não é compra); cancelar (pela API do Play) | Conta completa; "Trocar forma de pagamento" abre `play.google.com/store/account/subscriptions?sku=…&package=…` [verificado pelo PO, F17b] |
| Ninguém | Assinar pelo MP | Assinar pelo Play |

### 6. As regras do dono como mecanismo

| Regra | Mecanismo |
|---|---|
| **Carência 10 dias, fixos, nossos** (§8, C1, A2) | constante única `GRACE_DAYS = 10` (sai o `max(MP, 7)`); âncora no fim do período pago, nunca no relógio; concessão `grace`; Play configurado P10D |
| **Só da 2ª cobrança em diante** (C1) | a recusa da 1ª cobrança deixa `pending`; o retorno do checkout mostra "pagamento recusado" |
| **Retenção até 60 dias totais** (C2) | `on_hold` de fim + 10 d até fim + 60 d; no dia 60, comando "cancelar no MP" (o Play expira sozinho com P50D); as tentativas do provedor continuam durante a carência e a retenção |
| **Pendente abandonado** (B2) | um checkout novo substitui o pendente (comando "cancelar a pré-aprovação antiga"); o abandono expira no prazo da P8; a Conta mostra "Gratuito", e o aviso aparece só na volta do checkout |
| **Em análise** (B3) | `in_process` mantém `pending`; aviso só na volta do checkout; texto do prazo só se o T002 confirmar |
| **Troca de cartão** (C3) | **MP, só no site**: módulo na Conta com o Card Payment Brick (campos num iframe do MP [verificado pelo PO, F21]) → token → `PUT /preapproval/{id}` com `card_token_id` [verificado pelo PO, F14/F19]. "O MP tenta cobrar de novo" **não é garantido** [verificado pelo PO, F22]: se o T002 mostrar que não tenta, o módulo cria uma pré-aprovação nova com o cartão novo (cobra agora) e cancela a retida — mesmo resultado para a pessoa. **Play**: botão que abre a central de assinaturas da Play + a API de mensagens no app em carência e retenção (E7). O app Android **nunca** contém o Brick (§12) |
| **Pagamento atrasado** (C4) | concede o período pago (exceção `expired` → `canceled`), sem religar a renovação; com outra assinatura viva vale a P4 |
| **Arrependimento 7 dias** (D2) | botão na Conta só até 7 dias da **primeira** assinatura (definição na P9); MP: comando "devolver tudo" + "cancelar"; Play: `revoke` com `fullRefund` [verificado]; a concessão é revogada na hora (`withdrawal`); a conta vira `lapsed` (§8); confirmação imediata na tela (Decreto 7.962) |
| **Cancelamento por fora** (D3) | MP: o aviso `subscription_preapproval` passa a ser tratado (hoje é ignorado, TB-47a); Play: RTDN 3; nos dois, a releitura geral pega o que o aviso perder |
| **Aviso 30 dias antes do anual** (D4) | rodada diária: anual `active` com renovação em 30 dias e sem aviso para aquele período ⇒ envia (canal: P7) e grava `billing_notices` (único por assinatura + período). O Google também manda e-mail de renovação dos planos anuais desde 2020, mas o prazo não está documentado [verificado em parte]: o nosso vale para as duas portas |
| **Devolução tira só aquele período** (E1) | concessão ligada ao fato (§1.3) |
| **Chargeback marca para revisão** (E2) | `account_flags.review` + motivo; aparece no admin; não bloqueia (bloquear: P10) |
| **Devolução pelo dono** (E3) | operação do admin (§7.3): total revoga o período; parcial não revoga. No Play, devolução parcial de valor livre pela API **não** existe sem revogar (`revoke` aceita `fullRefund` ou `proratedRefund` [verificado]) — o parcial no Play é pelo Play Console [suposição: conferir] |
| **Sem pausa** (F1) | Play: pausa desligada no Console; MP: não oferecida; pausa automática do MP = `on_hold` |
| **Desfazer cancelamento** (G1) | Play: *restore* (obrigatório para todo app [verificado]) → `RESTARTED`; MP: pré-aprovação nova `scheduled`, 1ª cobrança no dia seguinte ao fim do período pago (sem cobrar em dobro) |
| **Trocar mensal ↔ anual** (G2) | a troca é feita quando a pessoa quiser; a cobrança do plano novo **no dia seguinte ao fim** do atual. Play: troca de plano com cobrança na próxima data (`CHARGE_ON_NEXT_BILLING_DATE`, o padrão [verificado]); MP: cancela a atual no fim + `scheduled` nova |
| **Preço por assinante** (G3) | a assinatura guarda `price_cents` e `price_version` do momento da assinatura; mudar preço cria versão nova; migrar quem já assina é decisão datada do dono, com aviso |
| **Preço num lugar só** (B1, H2) | `backend/app/billing/plans.json` (no backend, pelo raciocínio do ADR-0035 P2): plano, período, preço, versão, e o mapeamento para cada provedor (plano/pré-aprovação no MP; `productId`/`basePlanId` no Play). Servido por `GET /billing/plans` (FT-12); conferido na subida e na rodada diária contra o MP e contra o Play (`monetization.subscriptions`) ⇒ `billing.plan.price_mismatch` (`ERROR`) |
| **Cortesia** (I1/I2) | operação do admin, sempre com data de fim (data sem hora = fim do dia em Brasília; passado recusado — TB-53b); revogar cortesia nunca toca período pago (TB-53a) |
| **Guardar cobrança na exclusão** (K2) | o apagamento de conta (serviço do domínio) mantém, **sem anonimizar**, só os registros de cobrança (assinaturas, fatos, concessões pagas e de carência, trilha do admin) e a linha mínima da conta (uid, e-mail, `erased_at`); o resto segue o apagamento de hoje. Base: LGPD art. 16 (obrigação legal) e art. 7º, VI (exercício de direitos), limitado ao necessário, prazo do contador; aviso de privacidade diz isso. **Muda** o desenho atual (§Defasagens) — `seguranca` |

- **O provedor decide a data do período**: o fim de cada período é o que o provedor cobrou (Play: recuperar da carência
  **não** muda a data; recuperar da retenção **muda** para a data da recuperação [verificado]; MP: o que ele devolver
  [T002]). Nós nunca recalculamos.
- **Sobre o fluxo do MP "com plano" (ADR-0023) × "sem plano"**: a continuação `scheduled` precisa de `start_date`
  futura e o C3 precisa de `card_token_id`. Os dois existem na pré-aprovação [verificado pelo PO, F14/F20]; se valem
  para a assinada **a um plano** é [T002]. O adaptador do MP esconde a escolha; com plano, um plano por **versão de
  preço** já cumpre a G3. A troca para "sem plano" só acontece se o T002 mostrar que "com plano" não aceita as duas
  coisas — e vira emenda datada do ADR-0023. É técnico; não vai às perguntas do dono.

### 7. O admin único

#### 7.1 Onde (Option B do Eixo 3)

Rota `/admin` no app (React, DS, Orval), endpoints `/api/v1/admin/*`. No front, `pages/admin` + `features/admin`; os
dados por `entities/*` (ADR-0036). No back, `app/api/admin.py` só traduz o fio e chama os serviços de `app.billing`,
`app.entitlement` e da conta. O painel de vendas (L1) nasce depois como outra página do mesmo admin.

#### 7.2 Quem (J1)

- Papel no **token do Firebase** (*custom claim* `admin`), concedido por um CLI de operador, conferido no servidor a
  cada requisição, **e** a conta na lista `P3D_ADMIN_UIDS` (defesa em profundidade; decisão final do `seguranca`).
- Operação que muda algo exige login recente (`auth_time` ≤ 10 min) [suposição: o número é do `seguranca`].
- `GET /me` ganha `isAdmin` (a tela esconde a rota; quem decide é o servidor).
- Papéis novos ("suporte" só lê) entram quando houver funcionários (J2); o desenho já é por papel.

#### 7.3 O que (J2: vê tudo o que guardamos)

**Ver**: busca por e-mail, uid, id do MP, token/pedido do Play; ficha da conta com o estado da conta (ADR-0035), as
concessões (inclusive revogadas, com motivo), as assinaturas das duas portas com o histórico de transições, os fatos de
pagamento, os avisos recebidos (podados), os comandos, a trilha do admin, as marcas de revisão e os avisos de renovação;
"ver agora no provedor" (releitura ao vivo, não gravada).

**Fazer** — toda operação pede **motivo obrigatório** e chama a mesma função que webhook, puxar e CLI chamam:

| Operação | Função do domínio | No provedor | Efeito |
|---|---|---|---|
| Conceder cortesia | `grant_courtesy` | — | concessão `beta`/`comp` com fim obrigatório (I1/I2) |
| Revogar cortesia | `revoke_courtesy` | — | só manuais (TB-53a) |
| Revogar período pago | `revoke_paid_period` | — | explícito, com motivo (TB-53a) |
| Cancelar assinatura | `request_cancel` | MP `PUT /preapproval` `cancelled`; Play `purchases.subscriptionsv2.cancel` [verificado] | `canceled` (vale até o fim) |
| Devolver pagamento (total/parcial) | `request_refund` | MP `POST /v1/payments/{id}/refunds`; Play `revoke` (total) | E3 |
| Marcar / desmarcar revisão | `set_review_flag` | — | E2 |
| Bloquear assinatura nova | `set_subscribe_block` | — | P10 |
| Reconciliar agora (uma conta ou todas) | `reconcile_account` / `reconcile_all` | releitura | o mesmo da §4.2 |
| Reprocessar aviso falhado | `reprocess_inbox_item` | releitura | depois de corrigir o mapa |
| Reenviar comando falhado | `retry_command` | o do comando | §4.4 |
| Apagar conta (LGPD) | `erase_account` | cancela antes o que estiver vivo | K2 |
| Conferir preço | `check_plan_prices` | leitura | B1 (só leitura) |
| Ver contestação do Play | — | — | P12 |

**Não pode**: editar ou apagar linha do livro, de assinatura, de fato, da caixa de entrada ou da trilha; mudar preço
(preço muda por PR em `plans.json`, com o dono no merge).

#### 7.4 Mesmas funções, sempre

Os pré-requisitos 1–4 do README viram regra: `grant`/`revoke`/`erase` saem dos scripts para serviços assíncronos do
domínio; o CLI, o admin, o webhook, o Pub/Sub e o puxar são **portas** que chamam os mesmos serviços. O admin acrescenta
só três coisas, na mesma transação: conferir o papel, exigir o motivo e gravar a trilha. Uma guarda de import proíbe
`app/api/admin.py` de importar modelos para escrita (G4).

#### 7.5 A trilha (J3)

`admin_actions`, só-acrescenta (gatilho no banco recusa `UPDATE`/`DELETE`, como o snapshot do ADR-0019): quando, ator
(`admin` + uid, ou `system` + regra), operação, conta-alvo, referência-alvo, **motivo** (texto obrigatório, mínimo de
caracteres), parâmetros (lista fechada), resultado (`requested/succeeded/failed`), `requestId` (ADR-0038), comando ligado.
Visível só ao admin; guardada pelo prazo dos registros de cobrança (K2). As ações automáticas (H1, dia 60, substituição
de pendente) entram na mesma trilha com ator `system`.

### 8. Dados (resumo; o desenho físico é da fatia, no **opus**)

- `subscriptions`: `state` canônico + `provider_status` cru + `end_reason`; `provider_ref` (id da pré-aprovação ou
  token do Play); `plan_id`, `price_cents`, `price_version`; `current_period_end`; `last_provider_read_at`;
  `superseded_by`; índice H1 (§5); `CHECK` de pares (TB-15e).
- `subscription_transitions` (só-acrescenta): de, para, causa (aviso, puxar, admin, relógio), `lagMs`, quando.
- `billing_events` → fatos de pagamento: chave (provedor, id, status) (TB-15b); id da cobrança e do pagamento no MP;
  `orderId` no Play.
- `billing_inbox` (avisos recebidos, podados) e `billing_commands` (caixa de saída).
- `entitlement_grants`: origem `grace`; `payment_fact_id`; `revoke_reason` (emenda ADR-0012).
- `admin_actions` (§7.5); `account_flags` (revisão, bloqueio); `billing_notices` (D4); `accounts.billing_ref` (Play)
  e `accounts.erased_at` (K2).

### 9. Os eventos `billing.*` (ADR-0038 §12 reservou o domínio)

| Evento | Nível | Campos (tipos do catálogo) |
|---|---|---|
| `billing.webhook.signature_rejected` | warning | `reason` (já no ADR-0038) |
| `billing.notification.stored` / `.duplicate` | info | `provider`, `topic`, `mpId` ou `refHash` |
| `billing.provider.unavailable` / `.misconfigured` / `.unknown_status` | warning / error / error | `provider`, `status`, `httpStatus` |
| `billing.state.changed` | info | `subscriptionId`, `from`, `to`, `cause`, `lagMs`, `userRef` |
| `billing.transition.rejected` | warning | `subscriptionId`, `from`, `to`, `cause` |
| `billing.grant.written` / `.revoked` / `billing.grace.opened` | info | `subscriptionId`, `source`, `reason`, `userRef` |
| `billing.reconcile.completed` | info | `tier`, `checked`, `healed`, `divergences`, `unreachable` |
| `billing.reconcile.healed` / `.divergence` | info / warning | `subscriptionId`, `missedForS`, `kind` |
| `billing.ledger.inconsistent` | error | `subscriptionId`, `expected`, `found` |
| `billing.inbox.stuck` / `billing.command.overdue` / `.failed` | error | `itemId`, `ageS`, `kind` |
| `billing.h1.duplicate_refunded` | warning | `subscriptionId`, `provider` |
| `billing.hold.auto_canceled` · `billing.withdrawal.refunded` · `billing.chargeback.flagged` · `billing.notice.sent` | info / info / warning / info | `subscriptionId`, `userRef` |
| `billing.plan.price_mismatch` | error | `planId`, `provider` (já no ADR-0038) |
| `admin.action.ok` / `.rejected` | info / warning | `action`, `targetRef`, `actionId` |

- Token do Play nunca em log: só `refHash` (tipo novo, a ratificar pelo `seguranca`, como foi o `mpId`).

### 10. As guardas (cada uma provada não-vacuosa por mutação)

| Guarda | O que derruba o `gate:all` |
|---|---|
| G1 — tabela completa | algum par (estado × sinal) sem resultado definido na função pura |
| G2 — mapa completo | status de provedor das fixtures do T002 sem linha no mapa |
| G3 — ordem e repetição | sequência embaralhada ou repetida que muda o estado final (M5, M6) |
| G4 — um escritor | escrita em `Subscription`, fatos ou concessão paga fora de `app.billing`; `app/api/admin.py` importando modelo para escrever |
| G5 — banco = código | índice H1 × estados vivos do código; `CHECK` de estados e origens × enums (estende o TB-43a/FT-26) |
| G6 — trilha imutável | `UPDATE`/`DELETE` aceito em `admin_actions` |
| G7 — o app Android não vende pelo MP | o pacote construído para Android contém o Brick, o checkout do MP ou link para pagamento |
| G8 — sem empurrar | com o stub sem enviar aviso nenhum, o puxar não converge dentro de uma rodada (M2) |
| G9 — conferência acorda | divergência injetada não produz `billing.reconcile.divergence` |
| G10 — Play configurado | carência ≠ P10D ou carência + retenção ≠ P60D lidos da API (no deploy; no dev, contra fixture) |

### 11. Destino dos 35 subpontos

| Subponto | Onde neste ADR | Fatia |
|---|---|---|
| TB-15a (B2) | §6 B2, P8 | F5 |
| TB-15b | §1.3, chave (provedor, id, status) | F2 |
| TB-15c | §6, `GRACE_DAYS` nosso; docstrings | F0 |
| TB-15e | §8, `CHECK` de pares | F2 |
| TB-15f | docstrings → este ADR e o 0023 (âncora `@doc`) | F0 |
| TB-41a | §4.3, `live_mode` do recurso | F0 |
| TB-41b | cobertos (TB-07b, TB-15a, TB-09d, TB-06b) | — |
| TB-41c | `Literal` dos estados canônicos; o Play declara as respostas | F1 |
| TB-42a, TB-42b | §4.3 + T002 | F0 |
| TB-43b | `PaymentProvider` (`Protocol`) por injeção; o Play é a 2ª implementação | F6 |
| TB-43c | `raw` = "podado" | F0 |
| TB-44a, TB-44b | §Inventário; só 404 é "não existe" | F0 |
| TB-44c (E1) | §2.1, `cancelled` não revoga até o T002 | F6 |
| TB-44d | §4.2, busca paginada | F5 |
| TB-45a, TB-45b | §4.4, reserva antes do MP; só a trava certa é 409 | F5 |
| TB-45c | cobertos | — |
| TB-46a (E1) | §1.3, concessão ↔ fato | F2 |
| TB-46b (C4 + ordem) | §1.2, §4.6, G3 | F1 (função) + F2 (livro) |
| TB-46c | docstring | F0 |
| TB-46d (A2) | origem `grace`; `ProcessResult` com casos | F2 |
| TB-47a (C2/C3/D3) | §2.1, §4.2, §6 | F6 |
| TB-47b (C1/D1) | §1.2 `in_grace` → `expired` | F6 |
| TB-47c (F1) | §1.1, pausa automática = `on_hold` | F6 |
| TB-48a | docstring do `entitlement` | F0 |
| TB-48c | contadores separados; códigos de saída | F5 |
| TB-53a, TB-53b (I1/J2) | §6, §7.3 | F4 |
| TB-53c | uma busca de conta por e-mail | F4 |
| TB-53d (J2/I2 + técnico) | CLIs como portas finas | F4 |
| TB-55a | stub nas duas hipóteses + modos de falha HTTP | F0 (falhas) + F6 (comportamentos) |
| TB-55d | pequenos do stub | F0 |
| TB-65a | vetor real como condição do deploy | T002 + F0 |

## Fatias — do menor custo de desenvolvimento ao maior

Cada fatia vira uma feature do Spec Kit (specify → clarify → plan → tasks), sai como **CORREÇÃO DECLARADA** e só é
homologada pelo dono depois da Rodada 1. Ordem por custo (P < M < G); quando uma dependência obriga, a fatia aparece com
⤷.

| # | Fatia | Custo | Conteúdo | Depende de | Modelo |
|---|---|---|---|---|---|
| 1 | **F0 — Ler o MP certo** | P | achado da camada do status (com o stub nas duas formas), TB-44a/b, TB-41a, TB-42a/b, TB-43c, TB-46c, TB-48a, TB-15c/f, TB-55a (falhas HTTP), TB-55d, TB-65b | — | opus |
| 2 | **F1 — O vocabulário, puro** | M | estados, transições e mapas MP/Play como funções puras; G1–G3; TB-41c | — | opus |
| 3 | **F2 — Livro e fatos** | M | migração: estado canônico, transições, fatos (TB-15b), `grace`, concessão ↔ fato (TB-46a), índice H1, `CHECK`s (TB-15e), G5; emendas do ADR-0035 | F1 | opus |
| 4 | **F3 — Preço num lugar só** | M | `plans.json`, `GET /billing/plans` (FT-12), preço por assinante (G3), conferência | — | opus |
| 5 | **F4 — Serviços, papel e trilha** | M | pré-requisitos 1–3; TB-53a–d; busca única de conta; `admin_actions` + G6; papel `admin` + CLI; `account_flags`; K2 no apagamento | F2 | opus no livro; sonnet no resto |
| 6 | **F7a — Admin: ver** ⤷ | M | `/admin` com busca e ficha completa (§7.3 "ver") | F4 | sonnet |
| 7 | **F5 — Comunicação** | G | caixa de entrada, caixa de saída, drenador, camadas, conferência (§4), eventos `billing.*`, G8/G9, TB-15a/B2, TB-44d, TB-45a/b, TB-48c | F2 | opus |
| 8 | **F6 — O ciclo completo do MP** | G | TB-47a/b/c, carência 10, retenção 60 com cancelamento automático, C1, C4, D3, E1/E2, `PaymentProvider` (TB-43b), stub com os comportamentos (TB-55a) | F5 | opus |
| 9 | **F7b — Admin: fazer** ⤷ | M | as operações do §7.3 | F5, F7a | sonnet (opus na revisão) |
| 10 | **F8a — Arrependimento e devolução** | M | D2 e E3 nas duas portas (o Play liga na F9) | F5 | opus |
| 11 | **F8b — Desfazer e trocar de plano** | M | G1/G2 com `scheduled` | F6 + T002 | opus |
| 12 | **F8c — Trocar o cartão** | M | C3 com o Brick no site | F6 + parecer do `seguranca` (PCI) + T002 | sonnet + `seguranca` |
| 13 | **F8d — Aviso do anual** | M | D4 com o canal da P7 | F5 + P7 | sonnet |
| 14 | **F9 — A porta Play** | G (a maior) | T036; RTDN por *push*; `subscriptionsv2`; reconhecimento; compras anuladas; cadeia `linkedPurchaseToken`; `billing_ref`; H1 entre portas com devolução automática; lado Play de C3/D2/G1/G2; Console P10D/P50D, pausa desligada; G7, G10 | F6, F8a, E7 (app empacotado), T036 (dono), parecer do `seguranca` | opus |

- **O que pode andar já, sem T002**: F0 (exceto o vetor real), F1, F2, F3, F4, F7a, F5. A F6 anda com o stub nas duas
  hipóteses e fecha o mapa no T002.
- **Relação com o backlog**: F0 absorve parte da FT-08; F3 é a FT-12; F4 encosta na FT-11 (LGPD) e na FT-26 (TB-43a).
  A FT-18 deixa de executar o TB-48b (Emendas).

## O que depende do T002 (o que medir)

**Mercado Pago (sandbox, conta da L2)**:
1. Reenvio de aviso não respondido: depois de 5xx e de *timeout*, com que intervalo, por quanto tempo, e se o `ts` da
   assinatura muda (TB-42a). **O desenho não depende da resposta**; ela só calibra o alerta.
2. A forma real de `GET /authorized_payments/{id}`: `status` da cobrança × `payment.status`; o campo do fim do período
   (o `period_end` do stub existe?); o id do pagamento associado (achado do Inventário).
3. Devolução: o id se mantém e o status muda (TB-15b)? Por qual tópico chega (`payment`,
   `subscription_authorized_payment`)? Como aparece a devolução **parcial** (E3)?
4. O que `cancelled` num pagamento significa (TB-44c).
5. Paginação de `/authorized_payments/search` e de `/preapproval/search`; limite de `limit` (TB-44d).
6. O vetor de assinatura real (TB-65a), condição do deploy.
7. A pré-aprovação abandonada: expira sozinha? Em quanto tempo (B2, P8)?
8. Estados de "em análise" na assinatura (B3).
9. Cobrança recusada: `recycling`, pausa automática, cancelamento automático — tempos e avisos `subscription_preapproval`
   em cada um; e o aviso do cancelamento feito pelo comprador (D3).
10. `PUT /preapproval` com `card_token_id` numa assinada a plano; o MP tenta cobrar de novo ao trocar (C3)?
11. `auto_recurring.start_date` futura numa pré-aprovação nova, com e sem plano (G1/G2).
12. Devolução de uma cobrança de assinatura por `POST /v1/payments/{id}/refunds`: efeito na pré-aprovação.
13. `live_mode` presente no recurso consultado (TB-41a).
14. Limites de taxa das APIs usadas (calibra a §4.2).
15. Os campos de data para o M1 (hora do evento).

**Google Play (teste interno, testadores de licença)**:
1. RTDN chegando por *push* num endpoint de UAT; a verificação do token OIDC.
2. Carência P10D + retenção P50D aceitas no mensal e no anual.
3. Recusa → carência → retenção → recuperação/expiração (os testadores de licença têm renovação acelerada; medir os
   tempos reais de cada transição na escala do teste).
4. `revoke` com `fullRefund` → `REVOKED` + aviso de anulação; API de compras anuladas com `type=1`.
5. Reconhecimento: compra não reconhecida devolvida no prazo.
6. Reassinatura fora do app e o `outOfAppPurchaseContext`.
7. *Restore* e troca de plano com cobrança na próxima data.
8. Cancelar **durante a carência**: o `expiryTime` fica no futuro ou no passado (P6)?

## Emendas a ADRs aceitos (nenhum foi editado aqui)

| ADR | O quê |
|---|---|
| **ADR-0035** | (1) **TB-48b revertido** pela decisão do dono de 2026-12-11 (§8): concessão revogada **conta** como "já teve"; quem perdeu Premium por qualquer motivo é `lapsed`. O D3 do inventário dele deixa de ser divergência; o código de hoje já faz isso. (2) `paidActive` = concessão ativa de origem `payment`, **sem** a `grace` (refina a P6 dele, A2). (3) "Retida" entra como `lapsed`; a tabela de acesso não muda, porque é indexada pelo estado da conta. |
| **ADR-0023** | §2: o status vira o estado canônico; fatos com chave (provedor, id, status); concessão ligada ao fato. §3/§4: a reconciliação deixa de ser só rede e passa a camadas com conferência (§4). §5: guardar antes de responder substitui o 503 como mecanismo de recuperação (o 503 fica só para "não gravei"); `live_mode` do recurso. §6: o Play deixa de ser só "pronto atrás da flag" e vira provedor completo (F9). §7: carência = 10 dias nossos (sai o `max`), cancelar em carência encerra; arrependimento de 7 dias (reabre a Q4). §1: plano por versão de preço; "sem plano" se o T002 obrigar. A leitura do `payment.status` (achado). |
| **ADR-0012** | origem `grace`; concessão ligada ao fato; motivo da revogação; o admin remoto que ele adiou "para o E6" é este ADR; "operador só por ausência de caminho" passa a "operador só pelo papel `admin` + trilha". |
| **ADR-0038** | a lista de eventos `billing.*` e `admin.*` da §9; tipo novo `refHash`; a trilha `admin_actions` com `requestId` (já previsto). |
| **Spec 012** | Clarifications datadas: FR-708 (10 dias fixos), FR-711 (só o período daquele pagamento; chargeback marca revisão), FR-713 (G2 "no dia seguinte ao fim"), Q4 (arrependimento de 7 dias), e as regras novas C1, C2, C4, D3, D4, H1. |

## Consequences

- **Positivas**:
  - um estado só, com nome de mercado, para Conta, admin e logs; as regras do dono vivem uma vez;
  - "perder um evento" deixa de ser opinião: tem número, alerta e prova (M1–M10);
  - correto se o MP reenviar e se não reenviar;
  - H1 resolvido sem mão humana, com trilha;
  - o admin é o mesmo login, o mesmo DS e as mesmas funções, e cresce para o painel de vendas;
  - o defeito da camada de status do MP é pego antes de qualquer cobrança real.
- **Negativas e trocas aceitas**:
  - mais peças: caixa de entrada, caixa de saída, drenador, três camadas de puxar, conferência, um endpoint Pub/Sub
    com verificação de token, um Brick no site;
  - mais chamadas às APIs dos provedores (custo dentro das cotas do Play; o MP é medido no T002);
  - devolução automática (H1, D2) é dinheiro saindo por código: superfície de abuso e de defeito (`seguranca`);
  - no Play, a margem é menor (taxa de 15% [verificado pelo PO, F5]) com o mesmo preço (H2, aceito);
  - guardar registros de cobrança sem anonimizar muda o apagamento de conta (K2).
- **Fora deste ADR**: o app Android (E7); o painel de vendas (L1); a US6-ML; o canal de e-mail como fornecedor (escolhido
  e verificado na F8d); a linha no índice `docs/adr/README.md` (não alterado, por instrução desta tarefa).

## 12. Interfaces com o que não é decidido aqui

- **E7 (app Android)**: a porta é decidida **no build**: o pacote Android é construído sem o checkout do MP, sem o Brick
  e sem link de pagamento (G7), não escondido em tempo de execução. Se o empacotamento for Capacitor (o build já tem
  `CAPACITOR=1`), o Play Billing precisa de um plugin nativo; com TWA, existe a Digital Goods API [verificado pelo PO,
  F12]. Escolha do E7.
- **L1 (painel de vendas)**: nasce como página do admin da §7, sobre os mesmos papéis e a mesma trilha.
- **Custódia do OAuth do ML (ADR-0040 §13)**: este é o primeiro ADR que chega; a proposta é a regra para **toda**
  credencial de provedor: segredo por provedor e por ambiente no Secret Manager, lido só pela conta de serviço do Cloud
  Run, nunca no navegador nem no repositório; *refresh token* de terceiro guardado cifrado, com revogação documentada
  em runbook. A decisão fica com o parecer do `seguranca` e só se aplica quando a US6-ML ou o painel forem autorizados.
- **`designer-ux`**: textos da Conta em cada estado, do H1, do arrependimento, da troca de cartão e do aviso do anual,
  verbatim.
- **`devops`**: Cloud Scheduler, Cloud Run Jobs, tópico e assinatura Pub/Sub, alertas de log (M4, M7, M8), no deploy.

## Onde isso vive no código

Os símbolos que existem hoje e que este ADR muda (os novos entram aqui quando existirem):

- `backend/app/billing/grant_writer.py` → `process_verified_event`, `_open_grace`, `_revoke_for_refund`, `GRACE_WINDOW_DAYS`, `MP_RETRY_WINDOW_DAYS`
- `backend/app/billing/providers/mercadopago.py` → `MercadoPagoProvider`, `_approved_kind`, `_REFUND_STATUSES`, `_prune_raw`, `ProviderUnavailable`
- `backend/app/billing/reconcile.py` → `reconcile_all`
- `backend/app/billing/subscription.py` → `cancel_subscription`, `read_subscription`
- `backend/app/billing/states.py` → `SubscriptionStatus`, `NON_TERMINAL_STATUSES`
- `backend/app/billing/events.py` → `VerifiedEvent`, `EventKind`
- `backend/app/billing/checkout.py` → `start_checkout`
- `backend/app/models/billing.py` → `Subscription`, `BillingEvent`
- `backend/app/models/account.py` → `EntitlementGrant`
- `backend/app/entitlement/__init__.py` → `read_entitlement_state`
- `backend/app/api/billing.py` → `mercadopago_webhook`, `play_router`
- `backend/app/scripts/grant_premium.py` → `grant`, `revoke`, `list_grants`
- `backend/app/scripts/erase_account.py` → `build_plan`, `erase`
- `backend/tests/mp_stub/stub.py` → `MPStub`

## Perguntas ao dono

Cada pergunta traz um exemplo, as opções e a minha recomendação. Basta responder "como sugerido" ou escolher outra.

**P1 — Onde fica o admin?**
- *Exemplo*: daqui a um ano você quer ver, na mesma tela, "assinaturas deste mês" e "vendas do Mercado Livre".
- *Opções*: (A) um painel gerado automaticamente a partir do banco, com aparência própria e login separado — barato
  agora, mas não vira o painel de vendas; (B) uma área `/admin` dentro do próprio 3DPrecify, com o seu login de sempre e
  a mesma aparência — custa 2 a 3 fatias e cresce para o painel de vendas; (C) o (A) agora e o (B) depois (dois admins
  ao longo do tempo).
- **Recomendo B** (70%): é "um admin só" de verdade, e o login é o mesmo que você já usa.

**P2 — O que é "o mais rápido possível", em números?**
- *Exemplo*: um assinante cancela pelo app do Mercado Pago às 10h. Quando o nosso sistema precisa saber?
- *Proposta*: quando o aviso chega (o normal), em até 1 minuto; se o aviso se perder, em até 15 minutos para quem está
  num momento sensível (pagamento falhando, perto da renovação) e em até 6 horas para todos os outros; devolução de quem
  já saiu, em até 24 horas. Qualquer diferença entre nós e o provedor gera alerta em até 5 minutos.
- *Opções*: (a) esses números; (b) mais rápido (5 minutos para todos), com muito mais consultas às APIs; (c) mais
  lento (1 hora para todos), mais barato.
- **Recomendo (a)** (75%), ajustando depois do T002 se o Mercado Pago limitar as consultas.

**P3 — Depois de um chargeback ou de uma devolução total, a assinatura continua cobrando?**
- *Exemplo*: alguém contesta no cartão a cobrança de março. O período de março sai (já decidido). Em abril, o Mercado
  Pago cobra de novo?
- *Opções*: (a) no chargeback, nós **paramos** a renovação (a pessoa contestou; cobrar de novo tende a gerar outra
  contestação); na devolução total que você der pelo admin, você escolhe na hora (o padrão é parar); (b) nunca paramos:
  a assinatura segue e a próxima cobrança devolve o acesso; (c) sempre paramos.
- **Recomendo (a)** (70%). O arrependimento de 7 dias já para (decidido).

**P4 — Pagamento atrasado quando a pessoa já tem outra assinatura viva**
- *Exemplo*: a pessoa cancelou no site em janeiro e assinou pelo celular. Em fevereiro chega uma cobrança atrasada da
  assinatura antiga. A regra C4 diria "dá o período"; mas ela já é Premium pela outra.
- *Opções*: (a) devolver essa cobrança automaticamente (é cobrança em dobro, H1); (b) dar o período mesmo assim.
- **Recomendo (a)** (75%): o período dado em dobro não vale nada para ela; o dinheiro de volta vale.

**P5 — Desfazer o cancelamento ou trocar de plano, e a 1ª cobrança da nova falha**
- *Exemplo*: a pessoa trocou do mensal para o anual. No dia da 1ª cobrança do anual, o cartão é recusado.
- *Opções*: (a) carência de 10 dias, como uma renovação (ela nunca deixou de ser assinante); (b) sem acesso, como a 1ª
  cobrança de quem nunca assinou (C1).
- **Recomendo (a)** (65%).

**P6 — Cancelar durante a carência, na porta do Play**
- *Exemplo*: o cartão falhou, a pessoa está em carência e cancela pela Play Store. A regra D1 diz "o Premium acaba na
  hora". O Google proíbe tirar o acesso de quem "ainda tem direito", e pode considerar que, na carência, ela tem.
- *Opções*: (a) no Play, seguir a data que o Google informar (se ele disser que vale até o fim da carência, vale); no
  Mercado Pago, a regra D1; (b) a regra D1 nas duas portas.
- **Recomendo (a)** (60%), só se o T002 mostrar que o Google mantém a data no futuro. Se mostrar no passado, as duas
  portas ficam iguais sozinhas.

**P7 — Por onde avisamos, 30 dias antes, que o anual vai renovar?**
- *Exemplo*: a pessoa assinou o anual em janeiro e não abriu o app em dezembro. Ela precisa saber antes de ser cobrada.
- *Opções*: (a) **e-mail e aviso no app** (precisa de um serviço de envio de e-mail, que o projeto não tem — escolhido e
  conferido na fatia F8d); (b) só aviso no app (quem não abre o app não vê); (c) confiar no aviso das lojas (o Google
  manda e-mail no anual; o Mercado Pago, não se sabe).
- **Recomendo (a)** (70%): é a única que chega a quem não abre o app, que é justamente quem mais reclama.

**P8 — Pagamento abandonado: quando nós o cancelamos?**
- *Exemplo*: a pessoa abriu o pagamento e fechou a aba. Ele fica "pendente" no Mercado Pago.
- *Opções*: (a) cancelamos em 24 horas (o Stripe faz em 23); (b) em 7 dias; (c) nunca (só quando ela tentar de novo).
- **Recomendo (a)** (65%). E confirmo a sua B2: a Conta mostra "Gratuito", e o aviso só aparece na volta do pagamento.
  Isso substitui a parte do TB-15a que mandava a Conta mostrar "pagamento iniciado".

**P9 — Arrependimento de 7 dias: o que é a "primeira assinatura"?**
- *Exemplo*: a pessoa assinou pelo site, cancelou, e um ano depois assina pelo celular. Ela tem 7 dias de novo?
- *Opções*: (a) só a primeira da conta, somando as duas portas; (b) a primeira em cada porta; (c) toda assinatura nova
  depois de uma expirada.
- **Recomendo (a)** (60%), levando (c) ao jurídico junto com a dúvida das renovações que você já mandou.

**P10 — O admin pode bloquear alguém de assinar de novo?**
- *Exemplo*: a mesma pessoa contesta no cartão três vezes seguidas.
- *Opções*: (a) sim, só à mão, com motivo, e desfazível; (b) não, só a marca de revisão.
- **Recomendo (a)** (70%): sem automatismo; a marca de revisão continua sendo o padrão (E2).

**P11 — No celular, quem assinou pelo site vê "Cancelar" e "Desistir em 7 dias"?**
- *Exemplo*: a pessoa assinou pelo site e só usa o app. Ela quer cancelar pelo app.
- *Opções*: (a) sim, os dois botões aparecem (cancelar e desistir não são compra), sem nenhum link de pagamento;
  (b) não, só o texto "cancele no site".
- **Recomendo (a)** (65%), conferindo na primeira revisão do Google. A lei pede que a desistência seja aceita pela mesma
  ferramenta da contratação; para quem contratou no site, o site já cumpre.

**P12 — Contestação no Play com prazo de 24 horas**
- *Exemplo*: a pessoa contesta a compra no cartão; o Google pergunta se queremos sugerir uma resposta em 24 horas.
- *Opções*: (a) na primeira versão não respondemos (o Google decide) e o admin só mostra; (b) responder pelo admin desde
  o início.
- **Recomendo (a)** (70%): responder bem pede evidência de uso, que é outra conversa.

## Para o `seguranca` revisar

1. **Admin**: papel no token do Firebase (*custom claim*) + lista de uids no servidor; login recente para operações que
   mudam algo (o número); MFA na conta do dono; sem cookie (Bearer), então sem CSRF — confirmar; CORS; limite de taxa;
   teste "nega por padrão" em toda rota `/api/v1/admin/*`; o CLI que concede o papel.
2. **Pub/Sub push autenticado**: verificação do JWT **no código** (o serviço é público, então o IAM do Cloud Run não
   verifica): emissor, `aud`, `email` da conta de *push*, `email_verified`; tokens de até 1 h e a deduplicação pelo
   `messageId`; o `packageName`; ou o modo de queda por *pull* (§4.3).
3. **Webhook do MP**: o `x-signature` com o tópico `payment` acrescentado; `live_mode` do recurso (TB-41a); a janela de
   300 s × o reenvio (TB-42a); o vetor real como condição do deploy (TB-65a); guardar antes de responder (§4.1) e o
   risco de enchente da caixa de entrada (só o MP assina, mas medir).
4. **Brick e PCI SAQ A**: os campos do cartão num iframe do MP; o critério de 2025 que exige proteger contra scripts a
   página que hospeda o iframe [verificado pelo PO, F25] (CSP, SRI, ou a confirmação do provedor); o script do MP na
   CSP; o Brick só no build do site (G7); o canário do ADR-0038 cobrindo a página do Brick.
5. **Segredos por provedor e ambiente**: token e segredo do webhook do MP; acesso à API do Play pela conta de serviço do
   Cloud Run sem chave baixada [suposição: conferir se a Play Developer API aceita a credencial padrão do ambiente];
   conta de serviço do *push*; chave do serviço de e-mail (P7); `billing_ref` aleatório (nunca uid ou e-mail) no
   `obfuscatedAccountId`.
6. **Devolução automática como superfície de abuso**: H1 e arrependimento devolvem dinheiro por código. Limites (só a
   primeira da conta, P9); contas novas em série; volume por dia com alerta; o custo da tarifa que o provedor não
   devolve; chave de idempotência em todo comando.
7. **K2 sem anonimizar**: base legal (art. 16 e art. 7º, VI), o mínimo necessário (só cobrança + uid e e-mail), prazo do
   contador, aviso de privacidade; muda o `erase_account` (que hoje pseudonimiza também a cobrança) e as decisões do
   TB-52/FT-11.
8. **"Vê tudo" (J2)**: o admin vê e-mail e ids de provedor; os logs continuam sem nada disso (ADR-0038); o motivo da
   trilha é texto livre e pode conter dado pessoal (mesmo prazo do K2).
9. **Token do Play**: guardado no banco (necessário), nunca em log (`refHash`).
10. **Custódia do OAuth do ML** (§12): ratificar a regra proposta.

## Defasagens e contradições encontradas

Nenhuma foi corrigida aqui.

1. **ALTA — a camada do status do MP** (Inventário): `providers/mercadopago.py` e o stub tratam o `status` da cobrança
   como se fosse o do pagamento; a referência oficial diz o contrário. Se valer no T002, nenhuma cobrança real liga o
   Premium.
2. **Decisão do dono × ADR-0035 e FT-18**: o §8 manda quem teve Premium e perdeu por devolução ler (`lapsed`); o
   ADR-0035 §3 e a decisão do TB-48b mandavam `none`, e o `familias-e-backlog.md` §4.2 diz que a FT-18 executa o
   TB-48b. A FT-18 precisa largar essa parte; o código de hoje já está como o §8 quer.
3. **Carência**: o ADR-0023 §7, a FR-708 e `grant_writer.py` (`GRACE_WINDOW_DAYS = max(10, 7)`, com o comentário
   "medido na doc oficial… até 4 retentativas… auto-cancelamento após 3 recusas") × o §8 (10 dias nossos, fixos) e a
   página atual do MP ("a quantidade e o intervalo das tentativas não são fixos"). O número coincide; a regra e o
   comentário, não.
4. **B2 × TB-15a**: a decisão do TB-15a (2026-12-08) manda a Conta mostrar "pagamento iniciado"; a B2 (a) de
   2026-12-11 manda mostrar "Gratuito". A mais nova vale (P8 confirma).
5. **D1/TB-47b × política da Play**: "cancelar na carência encerra na hora" pode contrariar "não tire o acesso de quem
   ainda tem direito" (P6).
6. **K2 (c) × o apagamento de hoje**: `erase_account.py` reponta a cobrança para um pseudônimo irreversível
   (`anon-…`); a K2 manda guardar sem anonimizar.
7. **F1 "sem pausa" × MP**: a página atual diz que o MP pode pausar sozinho por cobrança vencida. Não é contradição de
   regra (vira `on_hold`), mas derruba a premissa do TB-47c de que `paused` talvez seja estado morto.
8. **ADR-0023 §6 × código**: o ADR fala em Play "construído e validado em sandbox atrás da flag"; o código só tem as
   duas rotas que devolvem 503 (T036 bloqueado no dono). O Play está por fazer inteiro (F9).
9. **ADR-0012**: "o console de admin remoto fica para o E6" — o E6 saiu sem console; é este ADR.
10. **Chave do cancelamento**: `lookup_verified_event` grava o cancelamento com `event_key = "cancel:{id}"`, uma vez por
    pré-aprovação; com o estado relido (§4), a chave passa a ser (provedor, id, status) como os outros fatos.

## Fontes (consultadas em 2026-12-11)

- Google Play — referência das RTDN (tipos 1–22, `voidedPurchaseNotification`, `pendingRefundReviewNotification`,
  "chame a API depois de receber", `messageId`):
  [developer.android.com/google/play/billing/rtdn-reference](https://developer.android.com/google/play/billing/rtdn-reference)
- Google Play — ciclo de vida (carência, retenção 60 − carência, recuperação, cancelamento, revogação, *restore*,
  reassinatura fora do app, `linkedPurchaseToken`, reconhecimento em 3 dias, token válido até 60 dias depois de expirar,
  "não tire o acesso de quem tem direito"):
  [developer.android.com/google/play/billing/lifecycle/subscriptions](https://developer.android.com/google/play/billing/lifecycle/subscriptions)
- Google Play — `monetization.subscriptions` (`gracePeriodDuration`, `accountHoldDuration`, soma P30D–P60D,
  `prorationMode`): [developers.google.com/…/monetization.subscriptions](https://developers.google.com/android-publisher/api-ref/rest/v3/monetization.subscriptions)
- Google Play — `purchases.subscriptionsv2.revoke` (`fullRefund`, `proratedRefund`):
  [developers.google.com/…/purchases.subscriptionsv2/revoke](https://developers.google.com/android-publisher/api-ref/rest/v3/purchases.subscriptionsv2/revoke)
- Google Play — API de compras anuladas (30 dias, cotas, `type=1`):
  [developers.google.com/android-publisher/voided-purchases](https://developers.google.com/android-publisher/voided-purchases)
- Google Play — cotas (3.000/min por grupo): [developers.google.com/android-publisher/quotas](https://developers.google.com/android-publisher/quotas)
- Google Play — e-mail de renovação do anual (2020):
  [android-developers.googleblog.com/2020/04/building-user-trust-through-more.html](https://android-developers.googleblog.com/2020/04/building-user-trust-through-more.html)
- Pub/Sub — *push* (códigos de reconhecimento, espera de 100 ms a 60 s, JWT):
  [docs.cloud.google.com/pubsub/docs/push](https://docs.cloud.google.com/pubsub/docs/push)
- Pub/Sub — propriedades da assinatura (retenção 7 d/31 d, prazo 10–600 s, fila de mortos 5–100):
  [docs.cloud.google.com/pubsub/docs/subscription-properties](https://docs.cloud.google.com/pubsub/docs/subscription-properties)
- Pub/Sub — autenticação do *push* (JWT, `aud`, `email`, Cloud Run com `roles/run.invoker`, tokens de até 1 h):
  [docs.cloud.google.com/pubsub/docs/authenticate-push-subscriptions](https://docs.cloud.google.com/pubsub/docs/authenticate-push-subscriptions)
- Mercado Pago — webhooks (22 s, a cada 15 min "até receber uma resposta", prazo prorrogado depois da 3ª, tópicos):
  [mercadopago.com.br/developers/pt/docs/your-integrations/notifications/webhooks](https://www.mercadopago.com.br/developers/pt/docs/your-integrations/notifications/webhooks)
- Mercado Pago — `GET /preapproval/search`:
  [mercadopago.com.br/developers/pt/reference/subscriptions/_preapproval_search/get](https://www.mercadopago.com.br/developers/pt/reference/subscriptions/_preapproval_search/get)
- Mercado Pago — `GET /preapproval/{id}` (status, `summarized`, `auto_recurring.start_date`, `external_reference`):
  [mercadopago.com.br/developers/pt/reference/online-payments/subscriptions/get-preapproval/get](https://www.mercadopago.com.br/developers/pt/reference/online-payments/subscriptions/get-preapproval/get)
- Mercado Pago — `GET /authorized_payments/{id}` (duas camadas de status):
  [mercadopago.com.br/developers/pt/reference/subscriptions/_authorized_payments_id/get](https://www.mercadopago.com.br/developers/pt/reference/subscriptions/_authorized_payments_id/get)
- Mercado Pago — cobranças de assinatura ("`processed` não indica aprovação", tentativas "não são fixas", pausa e
  cancelamento automáticos, a 1ª cobrança fora de `/v1/payments/search`):
  [mercadopago.com.br/…/authorized-payments](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/integration-configuration/subscription-no-associated-plan/authorized-payments)
- Mercado Pago — devolução (`POST /v1/payments/{id}/refunds`, `amount` = parcial, `X-Idempotency-Key` obrigatório):
  [mercadopago.com.br/developers/pt/reference/chargebacks/_payments_id_refunds/post](https://www.mercadopago.com.br/developers/pt/reference/chargebacks/_payments_id_refunds/post)
- Fontes F1–F25 do roteiro (`arq-08-regras-de-negocio.md` §7.8), lidas pelo `product-owner` em 2026-12-11: política da
  Play (F1, F2), taxas (F5), TWA (F12), troca de plano e link de gestão (F17b), `PUT /preapproval` com `card_token_id`
  (F14, F19), assinatura sem plano (F20), Card Payment Brick (F21), SAQ A de 2025 (F25).

## Parecer do seguranca (2026-12-11)

> Li o ADR inteiro, o roteiro §6–§8 (as regras do dono **não** foram reabertas; aqui só entra o risco que elas criam), a
> `specs/012-e6-billing/seguranca-round.md`, os ADRs 0035 e 0038 e o código em `019-polish` @ `beb7031`. **[medido]** =
> lido no código; **[oficial]** = conferido na fonte nesta data (lista no fim). Nada foi executado.
> **Nenhum achado CRÍTICO**: nada disto está no ar, e o desenho (aviso = "vá reler"; o livro como única fonte do acesso)
> já tira do corpo dos avisos o poder de conceder. Os ALTOS são lacunas de **desenho** que viram falha explorável se a
> fatia seguir o texto ao pé da letra. Confiança geral no parecer: ~80%.

| # | Item | Risco | Sev. | Condição / ajuste exigido | Evidência |
|---|---|---|---|---|---|
| SEG-1 | Admin: revogação | `verify_id_token` roda sem `check_revoked`; o `RevokedIdTokenError` capturado nunca é levantado sem essa flag. Tirar o papel (ou travar a conta do dono comprometida) só vale quando o token expira (~1 h). | ALTA | Dependência `require_admin` com `verify_id_token(check_revoked=True)`. Claim `admin` **e** `P3D_ADMIN_UIDS`, as duas exigidas (a lista é a revogação que não depende do Firebase). CLI `admin revoke` = tirar a claim + `revoke_refresh_tokens(uid)` + tirar da lista, com linha em `admin_actions`. Atenção: `set_custom_user_claims` **substitui** todas as claims. | `backend/app/auth.py:71-73,79-85` [medido]; Firebase, *Manage user sessions* [oficial] |
| SEG-2 | Admin: MFA e login recente | `Claims` só carrega `uid/email/name`: o servidor não vê `auth_time` nem o 2º fator. O login é só Google por popup, e a verificação em duas etapas da conta Google não chega ao token do Firebase, então o servidor não consegue exigi-la. | ALTA | Toda rota de admin exige `email_verified` e prova de 2º fator; mudança reversível exige `auth_time` ≤ 10 min, irreversível ≤ 5 min. Opções (Princípio VIII, o dono escolhe): **(a)** MFA do Identity Platform (TOTP), conferido no token por `firebase.sign_in_second_factor`. Pede o upgrade do Auth para Identity Platform e e-mail verificado [oficial]; o nome da claim está [a conferir na doc do token]. **Recomendo, 70%.** (b) TOTP nosso no backend, só para o admin: mais código e mais um segredo para guardar, 50%. (c) Confiar só no 2SV da conta Google, que o servidor não verifica: 15%, não aceito como barreira única. | `auth.py:34-48,95`; `apps/web/src/shared/session/session-store.ts:52-54` [medido]; Identity Platform, *web MFA* [oficial] |
| SEG-3 | Admin: negar por padrão | Um `Depends` esquecido numa rota nova expõe o "vê tudo". | MÉDIA | `APIRouter(prefix="/admin", dependencies=[Depends(require_admin)])`: a barreira fica no **registro**, como no DEC-055. Teste que percorre `app.routes` e falha se alguma `/api/v1/admin/*` responder sem admin (token comum → 403; sem token → 401). `isAdmin` do `/me` serve só à tela. `P3D_ADMIN_ENABLED` desligada não registra o roteador. | `backend/app/api/billing.py:329-330`; `backend/app/main.py:128-171` [medido] |
| SEG-4 | Admin: CSRF, CORS, *clickjacking* | **Confirmo**: Bearer no cabeçalho e nenhum cookie, então não há CSRF. Mas `allow_credentials=True` não tem uso e deixa a porta aberta para um cookie futuro. Também não existe `frame-ancestors`, então a tela do admin pode ser embutida em outra página para enganar o clique. | MÉDIA | `allow_credentials=False`; a regra "nenhum cookie de sessão" escrita no ADR; `frame-ancestors 'none'` em toda a hospedagem (SEG-19). | `backend/app/main.py:103-106`; `firebase.json` sem bloco `headers` [medido] |
| SEG-5 | Admin: raio de explosão se a conta do dono cair | Quem tomar a conta lê o e-mail de todos (incidente do art. 48), devolve pagamentos, apaga contas e dá cortesia a si mesmo. | ALTA | Ações irreversíveis (devolver, apagar conta, revogar período pago, cancelar assinatura): login ≤ 5 min + **digitar o alvo** (o `--confirm` do CLI de hoje, levado à tela) + **teto diário no servidor** (sugestão: 3 apagamentos e 5 devoluções manuais por dia; acima disso, recusa e `admin.action.rejected`). Apagamento com **espera de 24 h, cancelável** (cabe nos 15 dias do runbook). Nenhum endpoint em lote para irreversíveis e nenhuma exportação em massa. Toda ação irreversível emite `warning` com alerta (e e-mail ao dono quando o canal da P7 existir). | ADR §7.3; `backend/app/scripts/erase_account.py:3-4,193-194`; `docs/runbooks/lgpd-exclusao-de-conta.md:3-4` [medido] |
| SEG-6 | Admin: alvo errado; e-mail em log | `accounts.email` não é único, e o apagamento resolve `uid OR lower(email)` com `.first()`: com dois e-mails iguais, apaga uma conta qualquer. Uma busca por `GET ?email=` grava o e-mail no log de requisição do Cloud Run, que guarda a URL inteira. | MÉDIA | A busca devolve **lista**; toda ação recebe só o `uid` (ou o id da assinatura) que vem da ficha; termos de busca (e-mail, token, ids) vão no **corpo de um POST**, nunca na query. Validar o formato do id antes de montar o caminho da API do provedor. | `backend/app/models/account.py:22`; `erase_account.py:68-78`; `backend/app/billing/providers/mercadopago.py:165,210` [medido] |
| SEG-7 | "Vê tudo" (J2) | Duas extensões silenciosas. (1) "Ver agora no provedor" devolve o recurso cru do MP, que traz e-mail, CPF e dígitos do cartão do pagador: dado que **não** guardamos, logo fora de "vê tudo o que guardamos". (2) A leitura de dado pessoal não deixa registro. O motivo em texto livre pode conter dado pessoal. | MÉDIA | A leitura ao vivo passa pela mesma poda por lista branca (`_prune_raw`), provada com a fixture real do T002. Cada ficha aberta emite `admin.view` (`targetRef` = `userRef`, sem e-mail), que é o registro de operações do art. 37. O motivo nunca vai a log nem ao Sentry (só o `actionId`) e segue o prazo do K2. | `mercadopago.py:68-96` [medido]; LGPD art. 37 [oficial] |
| SEG-8 | Pub/Sub *push* | Sem conferir o `email`, **qualquer** conta de serviço do Google emite token com o `aud` certo, e o exemplo oficial em Python deixa essa conferência só em comentário. Como o aviso é só "vá reler", o forjado não concede nada, mas gasta a cota do Play (3.000/min) e pode atrasar o reconhecimento de 3 dias, o que faz o Google devolver a compra sozinho. | ALTA | No código: `verify_oauth2_token` com `aud` fixo + `iss` ∈ {`accounts.google.com`, `https://accounts.google.com`} + `email` == a conta do *push* + `email_verified` + `subscription` == a nossa + `packageName` == o nosso. Se falhar: **401 sem escrita** + `billing.rtdn.auth_rejected` (warning, amostrado). Se verificar mas for alheio: 204 (senão o Pub/Sub reenvia para sempre) + log. Teste de mutação com token de **outra** conta de serviço e `aud` certo. Onde verificar (Princípio VIII): **(a)** no serviço público, como no ADR, 60%; **(b)** num serviço Cloud Run separado e privado (`run.invoker`), em que a plataforma verifica e o código confere de novo, **65%, recomendo**; (c) *pull* agendado (Option C), 50%. | `backend/app/api/billing.py:370-382` [medido]; Pub/Sub, *Authenticate push subscriptions* [oficial] |
| SEG-9 | Pub/Sub: repetição | Os tokens podem ter até 1 h. | BAIXA | Ratifico: único por `messageId` + releitura de nível, então repetir é inofensivo. | ADR §4.3 |
| SEG-10 | Webhook MP: a chave da caixa de entrada | O manifesto assinado cobre só `data.id`, `x-request-id` e `ts`; o `type` do corpo **não** é assinado. Com a chave "tipo + `data.id` + entrega", um aviso capturado vira várias linhas dentro da janela de 300 s. | MÉDIA | Único em (provedor, `data.id`, `x-request-id`), só campos assinados; o `type` é dica, nunca chave nem decisão. No máximo **uma** linha pendente por recurso (coalescer). Colunas mínimas, **sem o corpo**; processados podados em 30 dias; alerta acima de N linhas por hora. | `backend/app/billing/signature.py:34-36`; `api/billing.py:100-104,123` [medido] |
| SEG-11 | Webhook MP: janela do `ts` | Com o aviso gravado, a releitura e a chave do SEG-10, repetir é inofensivo. | BAIXA | Aceito ampliar a janela até o horizonte de reenvio do MP se o T002 mostrar que o reenvio mantém o `ts`; se o `ts` vier novo, fica em 300 s. | `signature.py:29,74` [medido] |
| SEG-12 | Webhook MP: corpo e `live_mode` | O corpo é lido inteiro antes da verificação, sem limite de tamanho, e o `live_mode` vem do corpo (TB-41a). | BAIXA | Limite de tamanho (ex.: 16 KB) antes do *parse*; `max-instances` no Cloud Run; `live_mode` lido do recurso. Se o recurso não trouxer o campo, vale o isolamento pelo token de cada ambiente (o token de sandbox não lê recurso de produção), com log. | `api/billing.py:87-93,118-121` [medido] |
| SEG-13 | Tópico `payment` e conta compartilhada (L2) | Se a conta do MP for a da loja, os avisos das vendas da loja chegam aqui; e `GET /v1/payments/{id}` traz e-mail, CPF e cartão do pagador. | MÉDIA | Um pagamento só vira fato se estiver ligado a uma pré-aprovação **nossa**, e nunca há devolução de pagamento que não seja de assinatura nossa. Poda por lista branca no formato do recurso `payments`, provada com fixture real. Pelo ângulo de segurança, a L2 (a), contas separadas, reduz o raio: o token do MP não tem escopo, e quem consulta também devolve. | `mercadopago.py:55-96,243-270` [medido] |
| SEG-14 | Ligação compra → conta (Play) | A rota do Play recebe o `purchaseToken` **do cliente**. Ligar só pelo token deixa quem conseguir o token de outra pessoa trazer a compra dela para a própria conta. Se essa conta já tiver assinatura viva, o H1 **devolve e revoga a assinatura da vítima**. | ALTA | Liga **só** quando `obfuscatedExternalAccountId` == `billing_ref` de quem chamou, ou pela cadeia do provedor (`linkedPurchaseToken`/`outOfAppPurchaseContext`) até uma assinatura que já é dela. Cada token fica preso a **uma** conta para sempre (único). Divergência ⇒ recusa + `warning`, **nunca** H1. Compra sem identificador vai para a fila do admin (sem reconhecimento, o Google devolve em 3 dias: a falha favorece o cliente). `billing_ref` com ≥128 bits aleatórios. | `api/billing.py:333-338` [medido]; ADR §2.2 |
| SEG-15 | Ligação compra → conta (MP) | `create_preapproval` não manda `external_reference`. A órfã achada pelo `/preapproval/search` (TB-45a) não tem nenhum dado nosso para ser ligada, e o plano do MP tem link de assinatura público. | MÉDIA | `external_reference` = `billing_ref` na criação. A órfã só se liga por ele, **nunca** pelo e-mail do pagador; sem ele, vai para a fila do admin. | `mercadopago.py:174-176` [medido] |
| SEG-16 | Devolução automática (H1, C4/P4, D2) | Dinheiro sai por código. Um defeito de mapa (a mesma assinatura vista duas vezes, uma cadeia do Play mal lida) devolve em massa; um reenvio depois de *timeout* devolve duas vezes. | ALTA | (1) Chave de idempotência **determinística** por (comando, id do pagamento), nunca aleatória por tentativa. (2) Alvo conferido na releitura: o pagamento pertence à assinatura `replaced`, e a assinatura ao mesmo `owner_uid` travado; o valor é só daquele pagamento. (3) **Disjuntor**: mais de N devoluções automáticas em 24 h (sugestão N = 3; o dono fixa) ⇒ os comandos de devolução ficam `queued`, sai `ERROR` e o admin libera. O automático continua sendo a regra; o disjuntor só segura a anomalia. Declarar no ADR a tensão com o "sem devolução à mão" do H1. (4) `P3D_AUTO_REFUND_ENABLED` para incidentes. (5) Trilha `system` em `admin_actions` (já no ADR). Ninguém cancela a assinatura de outra pessoa, porque nada vem do corpo do aviso: o alvo é sempre o `owner_uid` travado. | ADR §4.4, §5 |
| SEG-17 | Arrependimento em série (D2/P9) | "Só a primeira assinatura da conta", mas criar conta nova é de graça. | BAIXA | Elegibilidade calculada no servidor a partir dos nossos fatos, nunca do cliente. Marca de revisão (sem bloquear) quando o mesmo `payer_id` do MP aparece em mais de uma conta com arrependimento. | ADR §6 D2 |
| SEG-18 | Troca de cartão (C3) e checkout usados como oráculo | Uma rota autenticada que manda cartão ao MP serve para testar cartão roubado (*card testing*), o que pode suspender a conta do MP. A B2 (cada "Assinar" cria uma pré-aprovação e cancela a anterior) dobra as chamadas por clique e gasta a cota do MP de todos. | ALTA | Troca de cartão só para a própria assinatura, em `active/in_grace/on_hold`. Teto por conta guardado no banco (sugestão: 3/h e 5/dia; checkout 5/h). Alerta de rajada. Resposta sem o motivo detalhado da recusa. O cancelamento do pendente vai pela caixa de saída, coalescido. | `api/billing.py:200-243` (sem teto hoje) [medido] |
| SEG-19 | Brick e PCI SAQ A | Desde 01/04/2025, o SAQ A exige que a página que hospeda o iframe seja protegida contra scripts (técnicas dos req. 6.4.3 e 11.6.1) **ou** a confirmação escrita do provedor. Hoje não há CSP nem nenhum cabeçalho de segurança. O Brick é um SDK que roda na nossa página (só os campos do cartão ficam em iframe) [a confirmar com o MP]. | ALTA | Antes da F8c: (1) pedir ao MP o AOC e a confirmação escrita (opção 2 da FAQ 1588), **e** (2) CSP na página do Brick, primeiro `Report-Only` e depois imposta: `script-src` mínimo (`'self'` + o SDK do MP medido no relatório), sem `'unsafe-inline'`/`'unsafe-eval'`, `frame-src`/`connect-src` do MP, `frame-ancestors 'none'`. (3) Inventário dos scripts da página com justificativa (6.4.3). O SDK do MP não é versionado, então SRI não se aplica a ele; aplica-se aos nossos, que já têm hash do Vite. (4) Detecção semanal de mudança nos cabeçalhos e na lista de scripts, por job ou e2e (11.6.1). (5) O *service worker* não guarda o SDK nem a página (NetworkOnly). (6) Sentry do front sem captura de campos nessa página. (7) G7 no Android. Cabeçalhos básicos (`frame-ancestors`, `nosniff`, `Referrer-Policy`) em todo o site já na F7a. | `firebase.json` sem `headers`; `apps/web/index.html` sem CSP [medido]; PCI SSC, FAQ 1588 [oficial] |
| SEG-20 | Um só origin para o SDK do MP e a sessão do admin | O Firebase guarda o *refresh token* no armazenamento do origin. Qualquer script de terceiro (o SDK do MP) ou de dependência nossa que rode nesse origin lê a sessão do dono, e a sessão do dono é o admin. | ALTA | Decidir com o dono (Princípio VIII). **(a)** Tudo no mesmo origin, com a CSP do SEG-19 e o SDK carregado só na rota do cartão: 45%. **(b)** O admin com o **mesmo código React**, mas num site próprio do Firebase Hosting (outro origin, login próprio), que nunca carrega o SDK do MP: **65%, recomendo**. Não fere a Option B do Eixo 3 (mesmo DS, Orval e testes). (c) O Brick num origin de pagamento próprio, aberto com um código de uso único: 40% (mais código e mais um fluxo). | ADR §6 C3, §7.1 |
| SEG-21 | Segredos e contas de serviço | O token do MP não tem escopo: quem consulta também devolve e cancela. | MÉDIA | Um segredo por provedor **e** por ambiente no Secret Manager, com IAM por segredo. Uma conta de serviço por serviço ou job, cada uma só com os segredos que usa (o segredo do webhook só no serviço público). Nenhuma chave JSON baixada: credencial do ambiente, e deploy por WIF (já decidido). Play: a conta de serviço é convidada **só no app**, com "ver dados financeiros" e "gerenciar pedidos e assinaturas", sem nenhuma permissão de conta. Pub/Sub: só `google-play-developer-notifications@system.gserviceaccount.com` publica no tópico, e a conta do *push* serve só para assinar o token. Que a API do Play aceita a credencial do ambiente é [suposição: conferir no T002/E7]. | `backend/app/settings.py:47-50` [medido] |
| SEG-22 | Token do Play e `refHash` | — | BAIXA | Ratifico: o token fica no banco (é necessário), nunca em log, URL ou Sentry. O `refHash` é um HMAC com chave do servidor e prefixo de domínio (ex.: `play-token:`), não um SHA puro. | ADR §9 |
| SEG-23 | K2: a conta apagada volta | Hoje o apagamento troca o uid por um pseudônimo, e o usuário do Firebase **não** é apagado (limite 1 do runbook). Com a K2 o uid fica: no próximo login, o `ensure_account` faz *upsert* na **mesma** linha. Quem pediu para sair reencontra o histórico, e uma concessão ainda ativa o deixa Premium de novo. | ALTA | O serviço de apagamento, nesta ordem: (1) cancela o que estiver vivo, por comandos **confirmados** pela releitura (M10); sem confirmação, o apagamento espera. (2) Revoga as concessões ativas (motivo `erased`). (3) Apaga o usuário no Firebase Auth (`delete_user`) e revoga os tokens. (4) `ensure_account` recusa uid com `erased_at`. (5) A linha retida sai da busca normal do admin e só aparece numa busca explícita de "contas apagadas". | `backend/app/entitlement/__init__.py:44-53`; `docs/runbooks/lgpd-exclusao-de-conta.md:106-109`; `erase_account.py:114-161` [medido] |
| SEG-24 | K2: base legal, mínimo e prazo | O art. 16 autoriza conservar para os fins dos incisos I–IV e **não cita** o art. 7º, VI. A conservação sem anonimizar se ancora no **inciso I** (obrigação legal: registros fiscais e contábeis). A defesa em processo (art. 7º, VI) vale enquanto durar o prazo de prescrição; o jurídico confirma. O runbook cita a Lei 8.212/91, art. 32, para a cobrança de cliente; conferir com o contador se é a norma certa [suposição]. Guardar para sempre também viola a LGPD. | MÉDIA | Mínimo retido: `subscriptions` (refs, datas, estado, preço), fatos de pagamento podados, concessões `payment`/`grace` com as revogações, `admin_actions` daquela conta e a linha `uid` + e-mail + `erased_at`. `billing_inbox` e `subscription_transitions` com prazo próprio, curto. **Purga automática** no fim do prazo, inclusive na trilha: o gatilho só-acrescenta de `admin_actions` precisa de um caminho de purga por idade (como a anonimização do snapshot). Antes do deploy, a regra para reaplicar exclusões depois de restaurar um backup (limite 2 do runbook). | LGPD arts. 7º VI, 16 e 18 VI [oficial]; `erase_account.py:18-21`; runbook:23,110-112 [medido] |
| SEG-25 | K2: aviso de privacidade | O texto de hoje diz que o e-mail é "usado apenas para identificar sua conta" e não fala de cobrança, Mercado Pago, Google Play, prazo nem da exceção à exclusão. Isso contradiz a K2. | ALTA | Antes da 1ª cobrança real, o aviso diz: o que se guarda da cobrança; com quem se compartilha (MP, Google Play, Firebase, Sentry; transferência internacional); por quanto tempo; a base legal; e que o pedido de exclusão não apaga esses registros (art. 9º, I–VII). Copy do `designer-ux`, verbatim. | `apps/web/src/shared/i18n/messages/common.pt-br.ts:76-86` [medido]; LGPD art. 9º [oficial] |
| SEG-26 | A imutabilidade depende do papel no banco | O dono da tabela pode desligar o gatilho que protege `admin_actions`, e hoje há uma só `database_url`. | BAIXA | No deploy: o papel de migração (dono das tabelas) é diferente do papel do app (sem DDL). | `backend/app/settings.py:35` [medido] |
| SEG-27 | Custódia do OAuth do ML (§12) | — | BAIXA | Ratifico a regra geral (Secret Manager por provedor e ambiente; só a conta de serviço do Cloud Run lê; nunca no navegador nem no repositório), com dois acréscimos: *refresh token* no banco só com cifra de envelope (Cloud KMS) e escopo mínimo; runbook de revogação testado. **Não** levanta as 8 condições da US6-ML. | ADR §12 |

**Condições para Accepted** (o texto do ADR precisa assumir cada uma antes do *flip*):
1. §7.2 com o contrato de SEG-1/2/3: `check_revoked`, claim **e** lista, 2º fator verificado no servidor (opção escolhida
   pelo dono), login recente de 10 min (reversível) e 5 min (irreversível), barreira no registro do roteador.
2. Ações irreversíveis do admin com confirmação reforçada, teto diário e espera no apagamento (SEG-5); busca por POST e
   ação só por `uid` (SEG-6).
3. Pub/Sub verificado com `email`, `subscription` e `packageName`, e a escolha de onde verificar (SEG-8).
4. A regra de ligação compra → conta nas duas portas: o H1 nunca age sobre compra sem vínculo provado pelo provedor
   (SEG-14, SEG-15).
5. Devolução automática com chave determinística, alvo conferido e disjuntor (SEG-16).
6. A chave da caixa do MP só com campos assinados, coalescida e podada (SEG-10).
7. O apagamento da K2 na ordem do SEG-23, com purga no fim do prazo (SEG-24).
8. A decisão do dono sobre o origin do admin e do Brick (SEG-20).

**Pode esperar** (não trava o Accepted; cada item trava a fatia indicada):
- SEG-4 e os cabeçalhos básicos do SEG-19: F7a.
- SEG-19 inteiro (CSP, inventário, detecção de mudança, confirmação do MP) e SEG-18: F8c (o teto do checkout, na F5).
- SEG-25 (aviso de privacidade): F4, e obrigatório antes da 1ª cobrança real.
- SEG-7: F7a. SEG-13: F5/F6, com as fixtures do T002. SEG-11, SEG-12, SEG-22: F0/F5. SEG-17: F8a.
- SEG-21, SEG-26 e a regra de backups do SEG-24: no primeiro deploy (`devops`).
- SEG-27: quando a US6-ML ou o painel de vendas forem autorizados.

Fontes do parecer (lidas em 2026-12-11):
[Firebase — Manage user sessions](https://firebase.google.com/docs/auth/admin/manage-sessions) ·
[Identity Platform — web MFA](https://docs.cloud.google.com/identity-platform/docs/web/mfa) ·
[Pub/Sub — Authenticate push subscriptions](https://docs.cloud.google.com/pubsub/docs/authenticate-push-subscriptions) ·
[PCI SSC — FAQ do critério do SAQ A](https://blog.pcisecuritystandards.org/faq-clarifies-new-saq-a-eligibility-criteria-for-e-commerce-merchants) ·
[LGPD (Planalto)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm).

---

## Decisão do dono (2026-12-11)

Respostas dadas de uma vez, sobre a versão didática das perguntas P1–P12 e S1–S5 (as S vêm do parecer do
`seguranca`). Texto do dono condensado; **"Nota"** = acréscimo do loop principal.

| # | Decisão |
|---|---|
| P1 | **(B)**: admin em `/admin` dentro do 3DPrecify, com o login de sempre e o mesmo DS. |
| P2 | **(a)**: as metas M1–M10 como propostas. O dono esclarece a **prioridade**: é o **admin** saber rápido e com informação real (ex.: cancelou no Play → o admin mostra em minutos), porque dali saem ações de relacionamento (e-mail de confirmação de cancelamento, e-mail perguntando se a pessoa quer mesmo cancelar). O acesso Premium segue a mesma fonte, então também fica rápido. |
| P3 | **(a)**: contestação no cartão **cancela a renovação** (regra geral; o caso pode ser revisto pelo admin). Devolução total pelo admin: o dono escolhe na hora, padrão parar. |
| P4 | **(a)**: cobrança em dobro é devolvida automaticamente. **Exigência nova**: **toda cobrança e toda transação, de qualquer porta, fica registrada do nosso lado**, para que a duplicidade seja detectável e auditável. |
| P5 | **(a)**: carência de 10 dias também na 1ª cobrança depois de trocar de plano ou desfazer o cancelamento. |
| P6 | **A regra do Play vale nas DUAS portas** (uma regra só): cancelar durante a carência segue o que o Google exige — não tirar o acesso a que a pessoa ainda tem direito — e o Mercado Pago passa a seguir a mesma regra. Emenda a D1 do roteiro e a decisão do TB-47b ("encerra na hora"). A data exata que o Google usa é medida no T002 e vale para as duas portas. |
| P7 | **(a)**: **e-mail e aviso no app**, os dois. O e-mail sai pelo **Google Workspace** que o dono já tem preparado. |
| P8 | **(a)**: o pendente abandonado é cancelado por nós em 24 h. B2 confirmada: a Conta mostra "Gratuito". |
| P9 | **(a)**: o arrependimento de 7 dias vale só para a 1ª assinatura da conta, somando as duas portas. |
| P10 | **(a)**: o admin pode bloquear nova assinatura, só à mão, com motivo, desfazível. |
| P11 | **Nenhuma das duas; parcial (b)**: comunicação franca — "você assinou pelo site, então cancela pelo site" / "você assinou pelo Google Play, então cancela pelo Google Play". **Com link**: no app Android, um link para a página de cancelamento do **site** (abre no navegador do celular); no site, para quem assinou pelo Play, um link para a gestão de assinaturas do **Google Play**. |
| P12 | **(b)**: responder às contestações do Play **pelo admin desde o início**, dentro das 24 h, para seguir as regras e manter boa reputação. |
| S1 | **(a)**: segundo fator por **app autenticador** (TOTP: Google Authenticator ou qualquer outro), conferido no servidor. Sem reinventar: usar o mecanismo pronto do provedor de login. |
| S2 | **Aceito tudo** (digitar o alvo, login recente, teto diário, apagamento com espera de 24 h cancelável). **Demanda nova**: ver "Painel de saúde" abaixo. |
| S3 | **(a)**: admin num endereço próprio, desde que o custo não seja extravagante. |
| S4 | **Aceito, com limite menor**: **3 devoluções automáticas por dia** já seguram as próximas e disparam o alarme ("uma devolução não deve ser normal"). **Demanda nova**: ver "Assinaturas indisponíveis" abaixo. |
| S5 | Guardar os registros de cobrança de quem apagou a conta por **até 5 anos**; a dúvida da LGPD é tirada depois (jurídico/contador). |

**Demandas novas do dono (não decididas aqui)**:
1. **Painel de saúde no admin** (S2): um painel parecido com o Datadog ou o CloudWatch, sem contratar ferramenta paga,
   desde que o custo de desenvolvimento não seja alto. Conteúdo: estado dos pagamentos e das assinaturas, saúde e
   estado da plataforma, logs, o que cada usuário fez no dia, logins (quantos, e se uma conta está sendo usada por
   mais de uma pessoa). Será acompanhado 24 h por agentes de IA (rede de agentes por área da empresa, plano do dono).
   → Vira um item próprio (**ARQ-10**), com o `arquiteto` e o `seguranca` (logs de login e de comportamento têm
   impacto de LGPD; a leitura por agentes cruza com as regras do ADR-0038: catálogo de eventos, sem PII, `userRef`).
2. **Assinaturas indisponíveis** (S4): quando o disjuntor de devolução disparar, ou quando o dono quiser, o app
   mostra a quem tenta assinar "o serviço de assinatura está indisponível, voltamos já", nas duas portas, sem mexer
   em quem já assina.
3. **Registro de toda transação** (P4): já registrado acima; o mecanismo é do ADR.
4. **E-mails de relacionamento no cancelamento** (P2): confirmação de cancelamento e "quer mesmo cancelar?".

**Notas do loop principal**:
1. **Como o 3DPrecify sabe se a pessoa tem Premium** (pergunta do dono no P2): cada porta tem uma interface para nos
   avisar. O **Mercado Pago** manda uma notificação ao nosso servidor (webhook) quando algo muda numa assinatura ou num
   pagamento; o **Google Play** manda a dele pelo Pub/Sub do Google (RTDN). Em nenhum dos dois o aviso é aceito como
   verdade: ele só faz o nosso servidor **perguntar à porta** o estado real (pela API dela) e gravar o resultado no
   livro de concessões, que é o que o app lê para ligar ou desligar o Premium. A ronda periódica (§4) cobre o aviso
   que se perder. Por isso o admin e o acesso ficam rápidos juntos: os dois leem o mesmo livro.
2. **P4 — onde registrar toda transação.** Recomendo o **mesmo Postgres**, numa tabela só-acrescenta (o projeto já
   tem `billing_events`, podada de PII, e a trava de imutabilidade do livro). Um banco não relacional à parte traria
   custo e operação novos para um volume pequeno; a decisão fica com o `arquiteto` na fatia F2.
3. **P11 — o link do app Android para o site** é permitido pela Play **se a página de destino não levar a pagamento**
   (§7.1 do roteiro, fonte F2): a página de cancelamento aberta a partir do app não pode ter "Assinar", preço com botão
   nem outro meio de compra. Conferir na primeira revisão do Google. O arrependimento (D2) segue "pela mesma ferramenta
   da contratação": quem assinou no site desiste no site.
4. **P7 — Google Workspace como remetente**: a conta tem limite diário de envio por usuário; serve para o começo. Se o
   volume crescer, o `arquiteto` avalia um serviço de envio. Os e-mails de cobrança e de cancelamento são
   transacionais; o "quer mesmo cancelar?" tende a ser **marketing** e, pela LGPD, pede base legal própria (o
   `seguranca` confere na fatia).
5. **S1 — segundo fator**: o mecanismo pronto é o MFA TOTP do Identity Platform (o login do Firebase com recursos
   pagos). O custo do Identity Platform é conferido na fatia F4 antes de ligar.
6. **S3 — endereço próprio**: o Firebase Hosting permite mais de um site no mesmo projeto sem custo de licença; o
   custo é só de configuração.
7. **S4 — "Assinaturas indisponíveis" de forma automática**: sim. A chave fica do **nosso lado** (um interruptor
   "assinaturas pausadas" que o disjuntor liga sozinho e o dono liga e desliga no admin); com ela ligada, o botão
   "Assinar" mostra o aviso em vez de abrir o pagamento, no site e no app. Não é preciso pausar nada no Mercado Pago
   nem no Google Play: é o nosso app que mostra o botão. Quem já assina não é afetado.
8. **Emendas que a decisão provoca**, além das listadas na seção "Emendas": a D1 e o TB-47b (P6); o limite do
   disjuntor (S4: 3/dia); a §6 K2 (5 anos, purga automática no fim).

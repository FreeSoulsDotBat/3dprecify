# Feature Specification: Gate e CI honestos (FT-01)

**Feature Branch**: `021-gate-ci-honesto`

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "FT-01 — Gate e CI honestos (homologação técnica: TP-01a/b/c, TP-03a–e, TB-54a/b/c/e). Um
vermelho é defeito real e nomeia a causa; um verde quer dizer que tudo o que devia rodar rodou. […] Ruleset (metade da
CFG-1) fora — adiado ao provisionamento. Escopo, critérios e decisões do dono em
docs/product/021-gate-ci-honesto-brief.md (§3, §5, §8)."

**Origem**: backlog `docs/homologacao/tecnica/familias-e-backlog.md`, FT-01 (custo P; nº 2 da sequência §3.2; não toca
domínio de preço) · brief do `product-owner` `docs/product/021-gate-ci-honesto-brief.md`, com as decisões do dono na §8
(2026-12-14) · decisões de 2026-12-08 registradas em `paralelos.md` (TP-01, TP-03) e `backend.md` (TB-54).

**Natureza**: fatia de **ferramenta e CI**. Não muda tela, contrato da API, motor de preço, catálogo de tarifas nem regra
de negócio. Quem "usa" esta fatia é o dono (e os agentes que trabalham para ele) no momento de empurrar código e de
revisar um PR.

**Vocabulário** (para leitura sem jargão):
- **Gate**: a bateria de verificações (formatação, regras de código, tipos, testes, cobertura) que roda antes de o
  código sair da máquina e, de novo, no GitHub. É um único comando, o mesmo nos dois lugares.
- **CI**: a execução dessa bateria (e de outras verificações) no GitHub, a cada PR.
- **Resumo final do CI**: a verificação que junta o resultado de todas as outras num único verde/vermelho.
- **Branch oficial**: `develop`, `main` ou `release`.
- **Teste de banco**: teste do servidor que precisa do banco de dados de teste, que só existe com o Docker ligado.

## Clarifications

### Session 2026-12-14

- Q: Sem Docker, existe uma saída oficial para empurrar mesmo assim? → A: Não (P1-A). O dono sempre empurra do próprio
  computador; se o Docker estiver desligado o gate recusa e o agente avisa antes do push para ligarem juntos. O atalho
  que pula o gate não é documentado, não é sugerido pela mensagem e nenhum agente o usa.
- Q: O que precisa ser testado pelo CI? → A: O CI é o teste da revisão (P2): todo PR para um branch oficial roda a
  bateria completa, "normalmente". Push em branch de trabalho sem PR não ganha execução própria; o cancelamento de
  execuções antigas fica como hoje. O veredito por commit exato que o deploy vai exigir é da FT-10.
- Q: A limpeza dos dados de teste a cada teste entra agora? → A: Não (P3-A). Aqui só a pasta da cobrança recebe o
  simulador do provedor de pagamento por estar na pasta; "cada teste desfaz o que fez" é da FT-05.
- Q: A mensagem do Docker cita "~27%"? → A: Não (P-1-B do plano). Diz, sem número, que os testes de banco do servidor —
  a maior parte da suíte — ficariam sem prova; número que envelhece não entra em texto (US9).
- Q: Os pedaços que o backlog pôs em outras features entram aqui? → A: Não (P4-A). TP-01d fica na FT-03, TB-54d na
  FT-05, a preparação única nos workflows de deploy e de tarifas na FT-10/FT-48.

## User Scenarios & Testing *(mandatory)*

Regra transversal (lição do projeto: uma guarda que nunca falha não prova nada): **todo cenário de aceite tem prova de
que a guarda falha quando deve** — gravar a saída de hoje (vermelho-antes) ou quebrar de propósito e ver a guarda ficar
vermelha (mutação). As saídas antes/depois vão para o `dod-evidence.md` da 021.

### User Story 1 - Sem Docker, o gate diz "Docker" em segundos (Priority: P1)

Hoje, com o Docker desligado (ele vive no SSD externo), o push espera cerca de 4 minutos e reprova dizendo "cobertura
insuficiente". O dono lê a causa errada. Depois desta história, o gate confere o Docker **antes** de qualquer outro
passo e, se ele não estiver respondendo, reprova em segundos dizendo que é o Docker e o que fazer.

**Why this priority**: é o vermelho mais frequente e mais enganoso do dia a dia; ele faz o dono desconfiar de defeito
onde não há (TP-01a, TB-54b).

**Independent Test**: com o Docker parado, rodar o gate e ler a mensagem e o tempo; com o Docker ligado, rodar de novo e
ver os mesmos passos de hoje.

**Acceptance Scenarios**:

1. **Given** o Docker parado, **When** o gate roda (pelo comando ou pelo push), **Then** ele termina reprovado em até
   10 s, antes de qualquer passo do frontend, com mensagem em pt-BR que nomeia o Docker, diz como resolver e explica que
   sem ele os testes de banco do servidor — a maior parte da suíte — ficariam sem prova (sem número: P-1, dono 2026-12-14); as palavras "coverage"/"cobertura" não aparecem.
2. **Given** o Docker **travado** (responde à pergunta de versão mas não atende pedidos), **When** o gate roda, **Then**
   ele termina reprovado em até 20 s dizendo que o Docker não respondeu — não fica pendurado.
3. **Given** só a metade do servidor do gate é rodada, com o Docker parado, **Then** acontece o mesmo que no cenário 1.
4. **Given** o Docker saudável (na máquina e no CI), **When** o gate roda, **Then** a conferência leva até 3 s e os
   passos seguintes são os mesmos de hoje, na mesma ordem.

---

### User Story 2 - Teste de banco nunca vira verde pulado dentro do gate (Priority: P1)

Hoje cada teste de banco precisa de uma marca para "pular se não houver Docker", e um teste ficou sem ela (erro em vez de
pulo). Depois desta história, o pulo é automático para qualquer teste que use o banco, quando alguém roda os testes à
mão; e, dentro do gate, pular é **impossível**: se o banco não estiver lá, o teste falha e diz por quê.

**Why this priority**: um verde que prova 27% da suíte não é prova (decisão do dono, 2026-12-08); e uma marca que
depende de alguém lembrar já falhou uma vez (TB-54a).

**Independent Test**: rodar os testes do servidor à mão sem Docker (pulos automáticos, zero erros) e em modo gate sem
banco (falha que nomeia a causa).

**Acceptance Scenarios**:

1. **Given** o Docker parado, **When** os testes do servidor são rodados à mão (fora do gate), **Then** há 0 erros, todo
   teste de banco sai como pulado com motivo que nomeia o Docker, e os testes sem banco rodam.
2. **Given** o teste de "sem login recebe 401 antes de qualquer checagem de assinatura", **Then** ele não depende mais do
   banco e passa sem Docker.
3. **Given** a suíte do servidor, **Then** não existe mais marca por teste para "pular sem Docker"; um teste novo que use
   o banco é coberto sem ninguém lembrar de nada.
4. **Given** o modo gate (na máquina ou no CI) e o banco inalcançável depois da conferência da US1, **When** um teste de
   banco roda, **Then** ele fica vermelho (o relatório pode chamá-lo de erro de preparação em vez de falha), nunca
   pulado, e a mensagem nomeia a causa.
5. **Given** o Docker saudável, **Then** o número de testes coletados é igual ao de antes da fatia; o único pulo que
   continua permitido é o do portão de corte E6-01 (espera o sandbox do provedor de pagamento, CFG-5).

---

### User Story 3 - Todo PR para branch oficial roda a bateria completa (Priority: P1)

O CI é o teste da revisão de código (decisão do dono, P2). Todo PR aberto para um branch oficial roda a bateria completa
na ponta do PR, e a página do PR mostra o resumo final daquele commit. A fatia fixa isso com um teste, para que ninguém
desligue o gatilho sem perceber, e registra a regra de processo: código só entra num branch oficial por PR com CI verde.

**Why this priority**: TP-03a — 70 commits do `019-polish` chegaram a ficar sem CI por terem sido empurrados sem PR. A
causa de processo é "PR é o caminho"; a imposição pelo GitHub (regra que exige o resumo verde para mergear) foi adiada
ao provisionamento.

**Independent Test**: o próprio PR desta fatia mostra a execução no commit da ponta; um teste de leitura do workflow
fica vermelho se o gatilho de PR for removido ou restrito.

**Acceptance Scenarios**:

1. **Given** um PR aberto para `develop`, `main` ou `release`, **Then** o CI roda sobre a versão do PR juntada ao
   destino e a página do PR mostra o resumo final no commit da ponta (detalhe que a FT-10 precisa saber).
2. **Given** um push num branch de trabalho sem PR, **Then** nenhuma execução nova é exigida; a prova acontece quando o
   código entra em revisão.
3. **Given** um merge num branch oficial, **Then** o CI continua rodando nesse branch, como hoje.
4. **Given** a documentação do ambiente, **Then** a regra "código só entra num branch oficial por PR com CI verde" está
   escrita, e diz que a imposição automática espera o provisionamento.

---

### User Story 4 - O resumo final do CI só fica verde se tudo passou (Priority: P1)

Hoje o resumo final aceita uma verificação **pulada** como se tivesse passado, e só enxerga as verificações que alguém
listou à mão. Depois desta história, verde quer dizer "tudo rodou e tudo passou", e uma verificação nova não pode ficar
de fora do resumo.

**Why this priority**: é o verde que o dono olha antes de mergear (TP-03b, metade do código).

**Independent Test**: a regra do resumo testada nos quatro resultados possíveis; uma execução real com uma verificação
pulada de propósito; uma verificação nova fora da lista deixando uma guarda vermelha.

**Acceptance Scenarios**:

1. **Given** uma verificação que termina pulada, **Then** o resumo final reprova e diz qual verificação e com que
   resultado.
2. **Given** uma verificação que falhou ou foi cancelada, **Then** o resumo reprova; **Given** todas passaram, **Then**
   ele passa.
3. **Given** uma verificação nova no workflow que não entrou no resumo, **Then** uma guarda reprova.
4. **Given** qualquer resultado das outras, **Then** o resumo final sempre roda (ele mesmo nunca é pulado).

---

### User Story 5 - A validação dos arquivos do CI não se desliga sozinha (Priority: P2)

Hoje a validação dos arquivos de configuração do CI sai "ok" em silêncio quando falta a ferramenta que lê esses arquivos.
Depois desta história, no CI a ferramenta é instalada pelo próprio workflow e a falta dela reprova; na máquina local,
continua o aviso (TP-03c).

**Why this priority**: guarda que passa calada sem a própria ferramenta (família F-13); menos frequente que as P1.

**Independent Test**: rodar a validação em modo CI sem a ferramenta (reprova) e em modo local sem ela (avisa e passa).

**Acceptance Scenarios**:

1. **Given** o CI, **Then** a ferramenta de leitura é instalada pelo próprio workflow, sem depender do que vem pronto na
   máquina do GitHub.
2. **Given** o CI sem a ferramenta, **When** a validação roda, **Then** ela reprova com mensagem clara.
3. **Given** a máquina local sem a ferramenta, **Then** ela imprime um aviso e passa, como hoje.

---

### User Story 6 - A preparação do CI num lugar só (Priority: P2)

Hoje a preparação do ambiente (gerenciador de pacotes, Node, Python, instalação) está copiada em quatro verificações, e
as versões de Node e Python estão digitadas à mão em cada uma. Depois desta história, a preparação vive num lugar só, as
versões são lidas dos arquivos que já as declaram, e o guarda que confere as ações de terceiros continua enxergando cada
uma (TP-03d, ARQ-02).

**Why this priority**: arrumação da regra "o que se repete vai para um lugar só"; reduz o risco de uma verificação rodar
com versão diferente das outras.

**Independent Test**: o workflow não tem versão digitada; uma ação de terceiros sem fixação dentro da preparação comum
deixa o guarda vermelho; mudar a versão no arquivo de origem muda a versão no log do CI.

**Acceptance Scenarios**:

1. **Given** o workflow do CI, **Then** não há versão de Node nem de Python digitada nele; elas vêm dos arquivos de
   origem do projeto.
2. **Given** as verificações que preparam ambiente, **Then** todas usam a mesma preparação comum, com opção para quem não
   precisa de Python e para a que precisa de Java.
3. **Given** uma ação de terceiros sem fixação por hash dentro da preparação comum, **Then** o guarda de fixação reprova
   (hoje ele não olha para lá).
4. **Given** a fatia aplicada, **Then** as verificações têm os mesmos nomes e o mesmo resultado de antes, e nenhuma some
   do resumo final.

---

### User Story 7 - Um jeito de rodar os testes do frontend e um nome para o gate (Priority: P3)

Hoje há dois comandos que rodam os testes JS com configurações diferentes, e o gate tem dois nomes. Depois desta
história, os dois comandos usam a mesma configuração, o tempo-limite dos testes é declarado uma vez, e o gate tem um nome
só: `gate:all` (TP-01b).

**Why this priority**: confusão, não defeito; baixo risco.

**Independent Test**: os dois comandos coletam o mesmo número de testes; mudar o tempo-limite num lugar muda o efetivo.

**Acceptance Scenarios**:

1. **Given** o comando de testes simples, **Then** ele usa a mesma configuração do gate e coleta o mesmo número de testes
   que o comando com cobertura.
2. **Given** o tempo-limite dos testes, **Then** ele é declarado uma vez e vale para o app web.
3. **Given** os comandos do projeto, **Then** fica só `gate:all`; o template de PR e o modelo de evidência passam a citá-lo.
   Specs antigas (registro histórico) não são reescritas.

---

### User Story 8 - A base da suíte do servidor sem lista à mão e sem armadilha (Priority: P3)

Hoje os testes de cobrança recebem o simulador do provedor de pagamento por estarem numa lista escrita à mão (6 nomes,
há 10 arquivos, e o comentário diz "dois"); e a função que cria uma assinatura de teste trata "vence em 0 horas" como
"nunca vence". Depois desta história, os testes de cobrança vivem numa pasta própria e recebem o simulador por estarem
nela, e as pequenas armadilhas da base da suíte são corrigidas (TB-54c parte da pasta, TB-54e).

**Why this priority**: arrumação com dois defeitos latentes (o "0 vira ilimitado" e a herança de configuração do shell);
nenhum dispara hoje.

**Independent Test**: um arquivo novo na pasta recebe o simulador sem editar lista; os números da cobrança (coletados,
passados, pulados) ficam iguais; os dois defeitos latentes têm teste vermelho antes e verde depois.

**Acceptance Scenarios**:

1. **Given** os 10 arquivos de teste da cobrança, **Then** eles vivem numa pasta própria e recebem o simulador por estarem
   nela; a lista à mão deixa de existir.
2. **Given** um arquivo novo nessa pasta que pede o simulador, **Then** ele o recebe sem editar lista; um teste **fora**
   da pasta que pede o simulador falha com o conserto escrito, como hoje.
3. **Given** a troca, **Then** a cobrança tem o mesmo número de testes coletados, passados e pulados de antes.
4. **Given** uma assinatura de teste criada com "vence em 0 horas", **Then** ela vence agora, não fica ilimitada; a
   origem da concessão passa a ser escolhível, com padrão que mantém quem já usa.
5. **Given** o comentário da preparação do banco de teste, **Then** ele diz que aplica todas as migrações até a última.
6. **Given** uma configuração do app exportada no terminal de quem roda os testes, **Then** o cliente de teste não a
   herda.
7. **Given** os comentários tocados, **Then** ficam em pt-BR com acento e seguem o padrão de comentários da casa.

---

### User Story 9 - Ferramentas que avisam e textos que não envelhecem (Priority: P3)

Hoje os comandos do grafo de código dão erro cru quando a ferramenta não está instalada, e o aviso automático manda rodar
um comando que também precisa dela; o template de PR está em inglês e cita o nome antigo do gate; um comentário do CI
cita "migração 0001" (hoje vão até a 0009). Depois desta história, as ferramentas dizem o que falta e onde está a
instrução, e os textos não citam números que envelhecem (TP-01c, TP-03e na parte que cabe aqui).

**Why this priority**: baixo risco; melhora a primeira impressão de quem chega ao repositório.

**Independent Test**: com a ferramenta do grafo fora do caminho, os comandos dizem o nome dela e onde instalar.

**Acceptance Scenarios**:

1. **Given** uma máquina sem a ferramenta do grafo, **When** um comando do grafo roda, **Then** ele reprova com mensagem
   em pt-BR que nomeia a ferramenta e diz onde está a instrução de instalação.
2. **Given** a atualização automática do grafo depois de um pull, sem a ferramenta, **Then** continua sem bloquear, mas o
   conselho deixa de ser circular.
3. **Given** a instrução de instalação, **Then** ela está escrita num lugar só (a documentação de ambiente), com o
   comando medido, não suposto.
4. **Given** o template de PR, **Then** está em pt-BR e cita `gate:all` como o gate único.
5. **Given** o comentário do teste de ponta a ponta no CI, **Then** ele diz "até a última migração", sem número.

---

### Edge Cases

- **Docker travado** (versão responde, pedidos não): a conferência tem tempo-limite e reprova em até 20 s (US1-2).
- **Docker cai no meio do gate** (passou na conferência e parou depois): os testes de banco falham nomeando a causa,
  nunca viram pulo (US2-4).
- **Teste de banco novo sem marca nenhuma**: coberto automaticamente (US2-3).
- **Verificação nova no CI esquecida no resumo**: guarda reprova (US4-3).
- **Verificação condicional que é pulada**: o resumo reprova (US4-1); se um dia uma verificação precisar ser pulada de
  propósito, isso exige mudar a regra do resumo de forma explícita e revisada.
- **Ação de terceiros movida para a preparação comum**: continua vigiada pelo guarda de fixação (US6-3).
- **Push de tag**: já não dispara o CI (o push filtra só branches); a guarda do gatilho mantém isso verdadeiro.
- **Execução dupla** (push + PR): não acontece mais em branch de trabalho; só no PR de promoção `develop→main`, onde as
  duas execuções provam versões diferentes. Fica como está.
- **Teste fora da pasta da cobrança pede o simulador**: falha com o conserto escrito (US8-2).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O gate MUST conferir que o Docker responde **antes** de qualquer outro passo, com tempo-limite, e reprovar
  em pt-BR nomeando o Docker quando ele estiver parado ou travado (US1).
- **FR-002**: O gate MUST continuar sendo um único comando literal, o mesmo no pre-push e no CI (paridade D4); a
  conferência do Docker vive dentro dele, não num passo só do CI nem só do pre-push.
- **FR-003**: A mensagem de Docker indisponível MUST NOT sugerir pular o gate.
- **FR-004**: A suíte do servidor MUST pular testes de banco automaticamente, sem marca por teste, quando rodada fora do
  gate sem Docker, com motivo que nomeia o Docker (US2-1, US2-3).
- **FR-005**: Em modo gate, um teste de banco sem banco disponível MUST ficar vermelho (falha ou erro de preparação),
  nunca pular (US2-4).
- **FR-006**: O teste de "sem login → 401" MUST NOT depender do banco (US2-2).
- **FR-007**: O CI MUST rodar a bateria completa em todo PR para `develop`, `main` e `release`, e continuar rodando em
  push nesses branches; uma guarda MUST reprovar se esse gatilho for removido ou restrito (US3).
- **FR-008**: A regra "código só entra em branch oficial por PR com CI verde" MUST estar escrita na documentação do
  ambiente, com a nota de que a imposição automática espera o provisionamento (US3-4).
- **FR-009**: O resumo final do CI MUST passar só se **todas** as verificações terminaram com sucesso; pulada, falha ou
  cancelada reprovam, nomeando a verificação e o resultado (US4-1, US4-2).
- **FR-010**: Uma guarda MUST reprovar quando existir verificação no workflow do CI que não entra no resumo final (US4-3).
- **FR-011**: O resumo final MUST rodar sempre, qualquer que seja o resultado das outras (US4-4).
- **FR-012**: No CI, a validação dos arquivos de configuração MUST instalar a própria ferramenta e reprovar se ela faltar;
  localmente, MUST avisar e passar (US5).
- **FR-013**: A preparação de ambiente do CI MUST existir num lugar só, usada por todas as verificações que preparam
  ambiente, com as versões de Node e Python lidas dos arquivos de origem do projeto (US6-1, US6-2).
- **FR-014**: O guarda de fixação de ações de terceiros e a validação de YAML MUST cobrir também a preparação comum
  (US6-3).
- **FR-015**: As verificações do CI MUST manter os mesmos nomes e resultados depois da troca (US6-4).
- **FR-016**: O comando de testes JS simples e o do gate MUST usar a mesma configuração; o tempo-limite MUST ser declarado
  uma vez; o alias curto do gate MUST sair, ficando só `gate:all` (US7).
- **FR-017**: Os testes de cobrança MUST receber o simulador do provedor de pagamento por estarem numa pasta própria, sem
  lista à mão; fora da pasta, pedir o simulador MUST falhar com o conserto escrito (US8-1, US8-2).
- **FR-018**: Criar uma assinatura de teste com vencimento em 0 horas MUST produzir uma concessão vencida agora; a origem
  MUST ser parâmetro com padrão compatível (US8-4).
- **FR-019**: O cliente de teste MUST NOT herdar configuração do app exportada no terminal (US8-6).
- **FR-020**: Os comandos do grafo MUST reprovar com mensagem que nomeia a ferramenta e aponta a instrução de instalação,
  que vive num lugar só; a atualização automática MUST continuar não bloqueando (US9-1 a US9-3).
- **FR-021**: O template de PR MUST estar em pt-BR e citar `gate:all`; comentários tocados MUST NOT citar número de
  migração (US9-4, US9-5, US8-5).
- **FR-022**: Nenhuma prosa de decisão nova MUST ser acrescentada em YAML ou script de shell; as decisões vão para o
  **ADR-0042**, com âncora de uma linha (`docs/PADRAO_DE_COMENTARIOS.md`). DEC não serve aqui: o guarda de órfão só lê
  código de produção e nenhum arquivo da fatia está lá. O ADR-0042 emenda a frase do pulo sem Docker do ADR-0013.
- **FR-023**: Toda guarda nova ou alterada MUST ter prova de não-vacuidade gravada no `dod-evidence.md` (vermelho-antes ou
  mutação).

### Key Entities

- **Gate**: o comando único de verificação; tem duas metades (frontend e servidor) e passa a ter uma conferência de
  ambiente na frente.
- **Resumo final do CI**: a verificação que agrega todas as outras; seu resultado é o que o dono lê no PR.
- **Preparação comum do CI**: o conjunto de passos de ambiente compartilhado pelas verificações.
- **Pasta da cobrança**: o lugar dos testes que recebem o simulador do provedor de pagamento.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Com o Docker parado, o push reprova em até 10 s (até 20 s se travado), com a causa "Docker" na mensagem —
  hoje leva ~4 min e diz "cobertura".
- **SC-002**: Com o Docker saudável, o tempo total do gate não cresce mais que 3 s.
- **SC-003**: Sem Docker, rodar os testes do servidor à mão dá **0 erros** (hoje: 1).
- **SC-004**: Em modo gate, **0** testes de banco são contados como pulados (exceto o portão E6-01 já declarado).
- **SC-005**: Com o Docker ligado, **todo** teste que existia antes da fatia continua sendo coletado (comparação por
  identificador; os da cobrança mudam só de caminho), e os testes novos que a fatia cria aparecem listados à parte.
- **SC-006**: O resumo final do CI dá vermelho em **4 de 4** cenários não-sucesso testados (pulado, falha, cancelado, e
  verificação fora do resumo) e verde só no cenário em que tudo passou.
- **SC-007**: **0** versões de Node/Python digitadas no workflow do CI (hoje: 8); **1** lugar onde a preparação vive (hoje:
  4 cópias).
- **SC-008**: **100%** das guardas novas ou alteradas têm prova de não-vacuidade gravada (vermelho-antes ou mutação).
- **SC-009**: O PR desta fatia passa no CI com todas as verificações verdes, sem rodar de novo.

## Assumptions

- O Docker do dono fica no SSD externo e pode estar desligado; no CI ele está sempre disponível. O dono sempre empurra do
  próprio computador (P1).
- A imposição do resumo verde pelo GitHub (ruleset, metade da CFG-1) foi adiada para o provisionamento; até lá o merge
  segue por convenção, com o dono autorizando cada um.
- O `checkout` do repositório não cabe dentro da preparação comum local, porque ela só existe depois do download; fica
  como primeiro passo de cada verificação (brief §4-2; a confirmar no plano).
- O repositório é público, então os minutos de CI não são cobrados; o limite de verificações simultâneas do plano
  gratuito é ponto para o plano conferir (brief §4-9).
- A instrução de instalação do grafo vai para `docs/environments.md` (não existe README na raiz; decisão menor não
  vetada, brief §4-5).

### Fora de escopo

- O ruleset do GitHub (exigir o resumo verde para mergear) — adiado ao provisionamento.
- TP-16d (FT-49), TP-01d (FT-03), TB-54d (FT-05), isolamento por teste (FT-05), vínculo hash ↔ versão das ações (FT-04),
  auditoria de dependências (FT-04), deploy (FT-10), `alembic check` no gate (FT-26), fonte única de configuração do app
  (FT-21), preparação comum nos workflows de deploy e de tarifas (FT-10/FT-48), o pulo E6-01 (CFG-5), os ganchos do
  grafo fora do lefthook (ADR-0022).

### Homologação

A fatia sai em **CORREÇÃO DECLARADA**. A segunda passada do dono é empurrar com o Docker desligado e ler a mensagem
(US1), e ver o resumo final do PR desta fatia (US3/US4).

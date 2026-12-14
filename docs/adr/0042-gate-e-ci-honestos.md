# ADR-0042: Gate e CI honestos — vermelho diz a causa, verde quer dizer que tudo rodou (FT-01)

- **Status**: Proposed (2026-12-14). Vira Accepted no merge da PR da 021, se o dono aprovar as escolhas (P-2 do plano).
- **Date**: 2026-12-14
- **Deciders**: Jonatan (dono) + arquiteto
- **Origem**: FT-01 da homologação técnica (TP-01a/b/c, TP-03a–e, TB-54a/b/c/e). Spec `specs/021-gate-ci-honesto/spec.md`,
  brief `docs/product/021-gate-ci-honesto-brief.md` §8. As opções descartadas e as fontes de cada decisão estão em
  `specs/021-gate-ci-honesto/research.md` (R0–R12).
- **Emenda**: ADR-0013 (a frase "sem Docker, o `gate:be` PULA os testes de banco, de forma visível", `:45–48` e `:54–55`).
  O `ci-pass` passa a exigir sucesso de todos, como já anunciava o ADR-0006 (nota de 2026-12-09).
- **Relaciona**: ADR-0001 (gate), ADR-0006 (ramos), ADR-0014/0022 (graphify), `docs/PADRAO_DE_COMENTARIOS.md`.
- **Fora**: o ruleset do GitHub que *obriga* o `ci-pass` verde para mergear (CFG-1), adiado para o provisionamento.

> **Convenção.** **[medido]** quer dizer que foi lido no código em 2026-12-14. **[verificado]** quer dizer que foi
> conferido na documentação oficial. O que só a execução prova está marcado **A MEDIR** e virou tarefa.

## Em palavras simples

O gate tem duas promessas:

1. **Um vermelho é defeito real e diz qual é.** Hoje, com o Docker desligado, ele demora uns 4 minutos e diz
   "cobertura".
2. **Um verde quer dizer que tudo o que devia rodar rodou.** Hoje um teste pulado ou uma verificação pulada contam como
   verde.

Este ADR decide **como** cumprir as duas promessas.

## Contexto

O ADR-0013 aceitou que, sem Docker, o gate pulasse os testes de banco "de forma visível". Na prática, o pulo derrubava a
cobertura, e o push reprovava pelo motivo errado. Em 2026-12-08 o dono decidiu que um verde que prova só uma parte da
suíte não é prova. O resto dos pontos é da mesma família, F-13 ("guarda que passa calada sem a própria ferramenta"):

- o resumo final do CI aceita `skipped`;
- a validação de YAML vira "ok" sem o PyYAML;
- o pulo depende de uma marca que alguém precisa lembrar de pôr em cada teste.

## Decisão

### §1 Conferência do Docker, no começo do gate
`scripts/check-docker.mjs`, em Node puro, é o primeiro passo do `gate:all` e também do `gate:be`. O literal
`pnpm gate:all` continua o mesmo no pre-push e no CI (paridade D4).

- **A sonda** é `docker ps`, com tempo-limite de 10 s. Não pode ser `docker version`: no estado travado, `version`
  responde e `ps` fica pendurado [medido, armadilha de 2026-08-28].
- **Saídas:** 0 quando responde, 1 quando está parado, 2 quando está travado, 3 quando não está instalado.
- **Por que Node:** sem `.npmrc`, o pnpm roda os scripts no `cmd.exe` do Windows. Lá `sh` e `VAR=1 comando` falham, e
  Node funciona igual no Windows e no Ubuntu.
- **A mensagem** é em pt-BR e nomeia o Docker. Diz como resolver e explica, **sem número**, que sem ele os testes de
  banco do servidor, que são a maior parte da suíte, ficariam sem prova (decisão do dono, P-1).
- **A mensagem nunca diz** "cobertura", "coverage", "pular" nem "--no-verify" (P1-A: não existe saída oficial).
- **Orçamento:** até 10 s com o Docker parado, até 20 s com ele travado e até 3 s de custo com ele saudável.
  **A MEDIR.** Se as duas sondas somarem mais de 3 s, o `gate:all` sonda uma vez só.

### §2 Modo gate: dentro do gate, teste de banco não pula
- O `gate:be` passa ao pytest a opção `--require-db`. Fora do gate, quem roda `uv run pytest` à mão não vê mudança.
- **O pulo mora numa fixture de sessão** (`docker_disponivel`), da qual o banco depende. Sem Docker e fora do gate, ela
  pula com um motivo que nomeia o Docker. Com `--require-db`, ela reprova; o pytest chama isso de ERROR, que é vermelho
  e não é pulo.
- **`requires_db` deixa de existir.** São 69 usos em 30 arquivos [medido]. Qualquer volta dele quebra no import.
- **Os 3 testes de migração** que abrem um banco próprio passam a pedir a fixture `postgres_isolado`.
- **Uma guarda** proíbe abrir `PostgresContainer` fora do `conftest.py`. Assim, um teste novo de banco fica coberto sem
  ninguém lembrar de nada.

### §3 Resumo final do CI (`ci-pass`): só sucesso conta
- A regra sai da expressão do YAML e vai para `scripts/ci-verdict.mjs`. O script lê o resultado de cada verificação
  (`toJSON(needs)`, por variável de ambiente) e passa **só** se todas forem `success`.
- `failure`, `cancelled` e `skipped` reprovam, e a mensagem nomeia a verificação. Lista vazia também reprova.
- O `ci-pass` fica com `if: always()`. Com `!cancelled()`, numa execução cancelada ele sairia pulado, e pulado conta
  como verde, que é justamente o buraco que esta decisão fecha.
- **Uma guarda no `gate:all`** exige que o `needs` do `ci-pass` seja igual ao conjunto de todos os jobs do `ci.yml`.
  Assim, uma verificação nova não pode ficar de fora.
- **Se um dia** uma verificação precisar ser pulada de propósito, a regra muda aqui, de forma explícita e revisada.

### §4 O CI é o teste da revisão (P2)
- **Os gatilhos não mudam:**
  - todo PR para qualquer branch, o que inclui `develop`, `main` e `release`;
  - push em `develop`, `main` e `release`.
- **Uma guarda reprova** se o gatilho de PR sumir ou for estreitado (`branches` sem os três oficiais, `paths` ou
  `types`). Reprova também se o push ganhar um branch de trabalho ou tags.
- **Tags** já não disparam o CI [verificado]. **Execução dupla** só existe no PR de promoção, `develop→main`, e lá as
  duas execuções provam árvores diferentes. Fica como está.
- **Para a FT-10:** o PR testa o *commit de merge*, mas publica o status no commit da ponta [verificado].
- **A regra de processo** fica em `docs/environments.md`: código só entra num branch oficial por PR com CI verde. Quem
  imporá isso é o ruleset, no provisionamento.

### §5 Preparação do CI num lugar só
- A ação composta `.github/actions/preparar-ambiente` tem as entradas `node`, `python`, `java` e `dependencias`.
- **O Node vem do `.nvmrc`** e o pnpm, do `packageManager`.
- **O Python vem do `requires-python` do `backend/pyproject.toml`.** Para isso, o `setup-uv` vai *sem* `python-version`,
  porque esse input passaria por cima do arquivo [verificado].
- O `checkout` fica em cada job, porque uma ação local só existe depois do download. Os SHAs das ações continuam os de
  hoje.
- **Uma guarda** garante que o `ci.yml` não tenha versão de Node ou Python digitada, nem ações de preparação fora da
  composta.
- **O guarda de pins e a validação YAML** passam a ler também `.github/actions/*/action.yml`. Sem isso, mover os `uses:`
  para lá os tiraria da vista do guarda.

### §6 Validação dos arquivos do CI não se desliga sozinha
- Com `CI=true`, a falta de python ou de PyYAML reprova. Na máquina local, continua o aviso. O modo vem do ambiente, e
  não de um flag que alguém pudesse apagar do YAML.
- O PyYAML do CI é instalado pelo próprio workflow, a partir de `scripts/requirements-ci.txt` (`pyyaml==6.0.4`), com
  `uv run --no-project --with-requirements`.

### §7 Testes JS: uma configuração e um nome
- `pnpm test` passa a ser `vitest run`, com a mesma configuração do gate. O alias `gate` sai e fica só `gate:all`.
- O `testTimeout` fica declarado uma vez. **Qual das duas declarações sai é decidido por medição:** mutar o valor para
  1 ms e ver qual vale. A documentação do vitest 4 diz que um projeto referenciado por diretório não herda a
  configuração da raiz.
- **Medido (2026-12-14):** com `testTimeout: 1` na raiz, os 194 arquivos e os 2218 testes passaram, ou seja, a
  declaração da raiz era código morto. Com `1` em `apps/web/vitest.config.ts`, 1006 testes estouraram o tempo. Fica
  só a de `apps/web`, com o teto de 20 s: as páginas pesadas passam de 5 s sob a suíte completa com cobertura
  (medido em 2026-08-31), e 20 s não mascara um travamento de verdade. Evidência: `evidence/73` e `evidence/74`.
- **Achado no push do T048 (2026-12-14):** a mesma medição mostra que os três pacotes (`pricing-core`, `fee-ingest`,
  `repo-audit`) **nunca** tiveram os 20 s. Rodavam no padrão de 5 s, e a varredura de `band-convergence` (≈1,2 s
  isolada) estourou os 5 s com a máquina carregada. **Decisão do dono: corrigir nesta fatia.** O número passa a viver
  num lugar só, `vitest.shared.ts` (`TEMPO_LIMITE_TESTE_MS`), importado pela configuração de cada projeto. A raiz
  continua sem `testTimeout`, porque não alcança os projetos. Prova por mutação: com o valor em 1 ms, os quatro projetos
  ficam vermelhos (`evidence/75`); antes, o `pricing-core` ignorava a raiz e passava inteiro (`evidence/76`).

### §8 Base da suíte do servidor
- **Os 10 arquivos de teste da cobrança** vão para `backend/tests/billing/` (com `git mv`). O conftest dessa pasta
  entrega o simulador do Mercado Pago (`mp_stub`) a quem está nela, e `_BILLING_TEST_MODULES` deixa de existir.
- **Fora da pasta,** pedir `mp_stub` reprova, com a instrução "mova o arquivo para tests/billing/".
- **`seed_grant`:** `expires_delta_h=0` passa a querer dizer "vence agora", e não mais "ilimitado". A origem (`source`)
  vira parâmetro, com o padrão `"beta"`.
- **A fixture `client`** não herda mais `P3D_*` do terminal. O `backend/.env` fica para a FT-21.
- **A suíte congelada do E6** (`test_billing_security.py`) só muda de pasta e perde 2 linhas. Nenhuma asserção muda.

### §9 Onde moram os scripts e as guardas
- **Executáveis** (`check-docker.mjs`, `ci-verdict.mjs`, `graphify.mjs`) ficam em `scripts/`, em Node puro, só com
  módulos nativos.
- **Guardas e testes de caixa-preta**, que executam o script de verdade, ficam em `packages/repo-audit/tests/`. O pacote
  passa a guardar "o repositório e as ferramentas do gate".
- **As guardas leem o YAML** com a biblioteca `yaml@2.9.0`, que já está no lockfile; nada novo é baixado.
- **O `graphify`:** um wrapper nomeia a ferramenta e aponta para `docs/environments.md`, que passa a ser o único lugar
  com a instrução de instalação (`uv tool install graphifyy`, medido nesta máquina).

### §10 Onde fica escrito o porquê
A explicação fica **neste ADR, e não em DEC**. O guarda de âncoras só lê código de produção e reprova um `DEC` que
nenhuma âncora escaneada cite; todo o código da FT-01 fica fora dessas pastas. Os arquivos tocados recebem uma linha
`@doc ADR-0042 §n — …`. Nenhuma prosa de decisão nova entra em YAML ou `.sh`.

## Consequências

- **Positivas:**
  - o vermelho de Docker aparece em segundos e com a causa certa;
  - o verde do gate e do CI passa a significar "tudo rodou e passou";
  - uma verificação nova, um teste de banco novo ou uma ação nova ficam cobertos sem ninguém lembrar;
  - a versão do Node e a do Python mudam num lugar só.
- **Negativas e custos:**
  - sem Docker, não se empurra; é a decisão do dono;
  - o `ci-pass` ganha uns 10 s, de checkout e Node;
  - entram três scripts JS sem tipagem, pequenos e testados em todos os ramos;
  - o `repo-audit` passa a ter mais de uma responsabilidade;
  - quatro módulos de cobrança que estavam fora da lista passam a receber a limpeza e o simulador. A prova é contar
    os testes antes e depois.
- **Risco aceito:** uma verificação condicional futura, como o "motor vivo" do ADR-0040, vai deixar o `ci-pass`
  vermelho quando for pulada. Quem a criar muda a §3 de forma explícita.
- **Pendências nominais:**
  - FT-10/FT-48 adotam a ação composta em `deploy.yml` e `fee-refresh.yml`;
  - FT-21 cuida do `backend/.env`;
  - FT-03 faz o `repo-audit` ler YAML e `.sh`;
  - FT-04 cuida do vínculo SHA ↔ `# vN`.

## Alternativas consideradas

Estão resumidas, com prós, contras e confiança de cada uma, em `specs/021-gate-ci-honesto/research.md`:

| Decisão | Alternativas descartadas | Onde |
|---|---|---|
| Docker em Node | `sh` + `timeout`; sonda em Python, que dá falso positivo no estado travado | R1 |
| `--require-db` | variável de ambiente, que o `cmd.exe` não aceita inline; inferir do `CI=true`, que deixaria o gate local de fora | R2 |
| `ci-verdict.mjs` | ampliar a expressão, que não nomeia o job; consultar a API do run, que só falha depois do push | R3 |
| Ação composta | workflow reutilizável; âncoras YAML | R5 |
| `requirements-ci.txt` | PyYAML no grupo `dev` do backend; `pip --user`, que esbarra na PEP 668 | R6 |
| Pasta `tests/billing/` | marcador por nome de arquivo; lista gerada por glob | R8 |
| Scripts + `repo-audit` | lógica em `src/` com catraca de 100%; pacote novo `gate-tools` | R9 |

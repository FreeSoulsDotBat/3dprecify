# Tasks: Gate e CI honestos (FT-01)

**Input**: `specs/021-gate-ci-honesto/`:
- `spec.md`: US1–US9, FR-001..023, SC-001..009, Clarifications de 2026-12-14.
- `plan.md`: os arquivos exatos, a ordem dos commits, os riscos e as decisões P-1/P-2.
- `research.md`: R0–R12.
- `data-model.md`.
- `quickstart.md`: os comandos de prova, §0–§10.
- `contracts/README.md`: as saídas e mensagens dos scripts e os invariantes do `ci.yml`.
- `docs/adr/0042-gate-e-ci-honestos.md`: Proposed; P-2 aprovada pelo dono.

**Executor**: fatia de ferramenta/CI, **fora** do domínio de preço. Roda como executor `devops` (sonnet, effort medium,
ADR-0022). Sem lift de effort, salvo bloqueio registrado no ledger.

**Testes**: obrigatórios (Princípio III). Cada guarda é vista **vermelha** antes do verde, por vermelho-antes gravado
ou por mutação. A saída vai para `specs/021-gate-ci-honesto/evidence/` e é resumida no `dod-evidence.md` (FR-023,
SC-008). **Nenhum commit fica vermelho**: o vermelho-antes é gravado, não commitado.

**Commits**: uma PR, na ordem do plan §Ordem. Cada commit fica verde no `gate:all` com o Docker ligado.

**Pushes**: o dono autoriza **cada** push. Antes de cada push, o executor confere o Docker (`docker ps` com
tempo-limite) e, se ele não responder, PARA e avisa. Nunca usa `--no-verify`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode rodar em paralelo (arquivos diferentes, sem dependência pendente).
- **[Story]**: US1–US9 da spec.

---

## Phase 1: Setup — medições de base (quickstart §0, sem código)

- [x] T001 Conferir a pré-condição: branch `021-gate-ci-honesto`; `git status` limpo fora de `specs/021-gate-ci-honesto/`, `docs/product/021-*`, `docs/adr/0042-*`, `docs/adr/README.md`, `docs/token-ledger.md`, `docs/homologacao/tecnica/familias-e-backlog.md` e `.specify/feature.json`; Docker ligado (`docker ps`)
- [x] T002 Com o Docker LIGADO, gravar em `specs/021-gate-ci-honesto/evidence/00-base-*.txt` (quickstart §0):
  - a lista de ids coletados do pytest (`--collect-only -q`) e do vitest (raiz);
  - a linha "N passed, M skipped" da suíte do servidor;
  - coletados, passados e pulados dos 10 `test_billing_*`;
  - o tempo de `docker ps` frio e quente.
- [x] T003 Com o Docker PARADO, gravar o vermelho de hoje (quickstart §0): o tempo e a saída de `pnpm gate:all` (~4 min, "82%") e de `uv run pytest` à mão (1 ERROR, `test_entitlement_gate.py:143`). Religar o Docker depois

---

## Phase 2: Foundational — o ADR (commit 1) e o PR em rascunho

- [x] T004 Commitar `docs/adr/0042-gate-e-ci-honestos.md` + a linha do índice em `docs/adr/README.md`, junto com os artefatos da spec, o brief e as linhas do ledger, que estão pendentes de commit (commit `docs(021): spec, plano e ADR-0042 (Proposed)`). **Autorização do dono para o commit; NÃO empurrar sem autorização separada**
- [ ] T005 Com a autorização do dono: conferir o Docker, empurrar e abrir a PR **em rascunho** para `develop` (o CI só roda em PR, P2). Anotar o link em `evidence/`

**Checkpoint**: PR rascunho aberto; CI de base verde.

---

## Phase 3: User Story 1 — sem Docker, o gate diz "Docker" em segundos (P1) 🎯 MVP · commit 2

**Goal**: FR-001/002/003, SC-001/002. **Independent Test**: quickstart §1.

- [x] T006 [US1] Criar `packages/repo-audit/tests/gate-scripts.test.ts`, parte do `check-docker.mjs`, com caixa-preta via `spawnSync(process.execPath, [script])`:
  - parado, com `DOCKER_HOST` para um endereço inexistente → sai 1 e a mensagem nomeia o Docker;
  - travado, com um servidor TCP que aceita e nunca responde e `--timeout-ms=1000` → sai 2 com "não respondeu";
  - ausente, com PATH sem `docker` → sai 3;
  - a mensagem NÃO contém "cobertura", "coverage", "pular" nem "--no-verify";
  - a mensagem NÃO contém número de porcentagem (P-1).

  Ver **vermelho** (script ausente) e gravar.
- [x] T007 [US1] Criar `scripts/check-docker.mjs` conforme contracts §1: `docker ps --quiet`, timeout padrão 10 s, `--timeout-ms=N`, quatro saídas, mensagem em pt-BR sem número; em sucesso imprime "Docker respondeu em N ms". Âncora `// @doc ADR-0042 §1 — …`
- [x] T008 [US1] Em `package.json`, pôr `node scripts/check-docker.mjs &&` no início de `gate:all` e de `gate:be`. O literal `pnpm gate:all` do `lefthook.yml` e do `ci.yml` não muda (FR-002)
- [x] T009 [US1] Provar (quickstart §1.1–§1.5) e gravar:
  - parado ≤ 10 s;
  - endereço inexistente;
  - travado simulado ≤ 20 s;
  - `pnpm gate:be` sozinho;
  - `git push` com o Docker parado, recusado pelo pre-push. Se passar de 10 s por causa do `migration-guard`, acrescentar `piped: true` ao `pre-push` do `lefthook.yml` e repetir;
  - Docker ligado: as duas sondas somadas ≤ 3 s. Se passar, aplicar o recuo do R1 (`gate:be:corpo`);
  - mutação: sem a sonda, a mensagem de cobertura volta.
- [x] T010 [US1] `pnpm gate:all` verde com o Docker ligado → commit `fix(gate): sem Docker o gate diz "Docker" em segundos (US1)`

---

## Phase 4: User Story 2 — teste de banco nunca vira verde pulado no gate (P1) · commit 3

**Goal**: FR-004/005/006, SC-003/004/005. **Independent Test**: quickstart §2.

- [x] T011 [US2] Criar `backend/tests/test_suite_infra.py` com a guarda "`PostgresContainer` só aparece em `conftest.py`", que varre `tests/**/*.py`. Ver **vermelho** (os 3 testes de migração abrem container no corpo) e gravar
- [x] T012 [US2] Em `backend/tests/conftest.py`:
  - `pytest_addoption("--require-db")`;
  - fixture de sessão `docker_disponivel`: sem Docker, `skip` com motivo que nomeia o Docker, ou `fail(pytrace=False)` com a opção;
  - `postgres_url` passa a depender de `docker_disponivel`;
  - fixture `postgres_isolado`;
  - sai `requires_db` e `_docker_available` se não tiver outro uso;
  - docstrings tocadas em pt-BR com acento.

  Âncora `# @doc ADR-0042 §2 — …`
- [x] T013 [US2] Remover os 69 usos de `requires_db` em 30 arquivos (import, `pytestmark` e decoradores; lista no research R2) e reescrever a menção em prosa de `backend/tests/test_discount_parity_mirror.py:16`
- [x] T014 [US2] `backend/tests/test_migrations.py`, `test_migration_0008.py` e `test_migration_0009.py`: trocar o `with PostgresContainer(...)` do corpo pela fixture `postgres_isolado`, sem mudar asserção nenhuma
- [x] T015 [US2] `backend/tests/test_entitlement_gate.py:143`: o teste perde o parâmetro `migrated_db`
- [x] T016 [US2] Em `package.json` `gate:be`: acrescentar `--require-db` ao pytest
- [x] T017 [US2] Provar (quickstart §2.1–§2.5) e gravar:
  - sem Docker, à mão: 0 ERROR. Se aparecer ERROR, o teste passa a pedir `migrated_db` (risco 1 do plano); nunca ganha marca;
  - mutação: teste novo com `migrated_db` sem marca → SKIPPED à mão e vermelho com `--require-db`;
  - mutação da guarda `PostgresContainer`;
  - com o Docker ligado, o conjunto de ids antigo é coletado inteiro (comparar com T002 por `comm`);
  - modo gate: 0 pulos de banco, além do E6-01.
- [x] T018 [US2] `pnpm gate:all` verde → commit `fix(testes): o pulo sem Docker mora na fixture e é proibido no gate (US2)`

---

## Phase 5: User Story 8 — base da suíte do servidor (P3, antes no plano por depender do commit 3) · commits 4 e 5

**Goal**: FR-017/018/019, US8-1..7. **Independent Test**: quickstart §8.

- [x] T019 [US8] Fazer `git mv` dos 10 `backend/tests/test_billing_*.py` para `backend/tests/billing/` e criar `backend/tests/billing/__init__.py` e `backend/tests/billing/conftest.py`, com o `mp_stub` autouse, mesmo corpo e mesma condição "pede `migrated_db`", sem lista. Âncora `# @doc ADR-0042 §8 — …`
- [x] T020 [US8] Em `backend/tests/conftest.py`: sai `_BILLING_TEST_MODULES` e a introspecção por `co_varnames`, e fica um `mp_stub` não-autouse que faz `pytest.fail("… mova o arquivo para tests/billing/")`. Acrescentar a `test_suite_infra.py` o teste "fora da pasta, pedir `mp_stub` falha com o conserto"
- [x] T021 [US8] Provar (quickstart §8):
  - coletados, passados e pulados da cobrança iguais aos de T002 (risco 5: se mudar, investigar antes de seguir; nunca ajustar teste para passar);
  - mutação: um arquivo novo na pasta recebe o stub sem lista.

  Corrigir `docs/MAPA_DO_CODIGO.md:298`. `pnpm gate:all` verde → commit `refactor(testes): a cobrança numa pasta própria com o simulador por pasta (US8)`
- [x] T022 [US8] Em `backend/tests/test_suite_infra.py`, ver **vermelhos** e gravar:
  - `seed_grant(..., expires_delta_h=0)` vence agora;
  - `client` com `P3D_APP_ENV=prod` exportado não herda.
- [x] T023 [US8] Ajustar a base:
  - `backend/tests/helpers.py`: `if expires_delta_h is not None` e `source: str = "beta"`;
  - `backend/tests/conftest.py` `client`: `monkeypatch.delenv` de todo `P3D_*` e `get_settings.cache_clear()` antes e depois;
  - docstring do `migrated_db`: "até a última migração (`head`)".

  `pnpm gate:all` verde → commit `fix(testes): seed_grant de 0 h vence agora e o client não herda o terminal (US8)`

---

## Phase 6: User Stories 3 + 4 — o CI é o teste da revisão; o resumo só fica verde com tudo verde (P1) · commit 6

**Goal**: FR-007/008/009/010/011, SC-006. **Independent Test**: quickstart §3 e §4.

- [x] T024 [US4] Em `packages/repo-audit/tests/gate-scripts.test.ts`, parte do `ci-verdict.mjs`, cobrir quatro estados mais os casos de borda:
  - `success` → 0;
  - `failure`, `cancelled` e `skipped` → 1, nomeando o job e o resultado;
  - lista vazia e JSON inválido → 1.

  **Vermelho-antes**: rodar o teste contra uma versão rascunho que copia a regra de hoje (`failure||cancelled`), ver o caso `skipped` vermelho e gravar (o rascunho não é commitado)
- [x] T025 [US4] Criar `scripts/ci-verdict.mjs` conforme contracts §3 (lê `NEEDS_JSON`). Âncora `// @doc ADR-0042 §3 — …`
- [x] T026 [P] [US3] [US4] Adicionar `yaml@2.9.0` como devDependency de `packages/repo-audit/package.json` (`pnpm install` só atualiza o importer) e criar `packages/repo-audit/tests/ci-workflow.test.ts` com os invariantes W1–W7 de contracts §4:
  - o gatilho `pull_request` não some nem é estreitado (`branches` sem os oficiais, `paths`, `types`);
  - `push.branches` == {develop, main, release}, sem `tags`;
  - o `needs` do `ci-pass` == todos os jobs menos ele;
  - `if: always()`;
  - o passo final roda `node scripts/ci-verdict.mjs` com `NEEDS_JSON: ${{ toJSON(needs) }}` em `env`.

  Atualizar o comentário do carimbo em `packages/repo-audit/tsconfig.json` (R9)
- [x] T027 [US4] Em `.github/workflows/ci.yml` `ci-pass`: checkout, Node (pela composta, quando existir; até o commit 7, o passo `setup-node` de hoje com SHA), `NEEDS_JSON` em `env` e `node scripts/ci-verdict.mjs`. Fica `if: always()`. Âncora `# @doc ADR-0042 §3 — …`
- [x] T028 [US3] Escrever a regra "código só entra num branch oficial por PR com CI verde; a imposição pelo ruleset espera o provisionamento (CFG-1)" em `docs/environments.md` §Promotion
- [x] T029 [US3] [US4] Provar por mutação, gravando cada caso:
  - job fora do `needs` → `ci-workflow.test.ts` vermelho;
  - `pull_request` removido → vermelho;
  - `pull_request.paths` → vermelho;
  - `push.tags` → vermelho.

  `pnpm gate:all` verde → commit `fix(ci): o ci-pass exige sucesso de todos e uma guarda vigia gatilho e completude (US3, US4)`

---

## Phase 7: User Stories 6 + 5 — preparação num lugar só; validação que não se desliga (P2) · commit 7

**Goal**: FR-012/013/014/015, SC-007. **Independent Test**: quickstart §5 e §6.

- [x] T030 [US6] Ver **vermelhos** e gravar:
  - um `uses:` sem SHA num `.github/actions/x/action.yml` de rascunho passa no `check-action-pins.sh` de hoje;
  - com `CI=true` e um python sem PyYAML, o script sai 0 hoje.
- [x] T031 [US6] Criar `.github/actions/preparar-ambiente/action.yml` conforme contracts §5:
  - inputs `node`, `python`, `java` e `dependencias`;
  - `pnpm/action-setup` sem `version`;
  - `setup-node` com `node-version-file: .nvmrc` e `cache: pnpm`;
  - `setup-uv` **sem** `python-version`;
  - `setup-java` temurin 21 só com `java: "true"`;
  - os mesmos SHAs de hoje.
- [x] T032 [US6] Refatorar `.github/workflows/ci.yml` para usar a composta em `gate`, `build`, `contract-drift`, `e2e`, `migration-guard`, `action-pins` e `ci-pass` (as combinações estão no research R5). Os `name:` e os ids dos jobs não mudam (FR-015). Trocar o comentário do e2e por "aplica todas as migrações até a última" (US9-5)
- [x] T033 [US5] [US6] Em `scripts/check-action-pins.sh`:
  - ler também `.github/actions/*/action.y*ml` (laço, contagem e validação Python que exige `runs.using` para ação);
  - modo estrito com `CI=true`: sem python ou sem PyYAML, sai 1 com "ERRO … (modo CI)"; localmente, aviso e 0.

  Âncora `# @doc ADR-0042 §5/§6 — …`, sem migrar a prosa antiga (FT-03)
- [x] T034 [US5] Criar `scripts/requirements-ci.txt` (`pyyaml==6.0.4`). O job `action-pins` prepara uv pela composta (`node: "false"`, `dependencias: "false"`) e roda `uv run --no-project --with-requirements scripts/requirements-ci.txt sh scripts/check-action-pins.sh`
- [x] T035 [US6] Acrescentar a `ci-workflow.test.ts` a guarda "um lugar só":
  - o `ci.yml` não tem `node-version`, `python-version`, nem `uses:` de `setup-node`, `setup-uv`, `pnpm/action-setup` ou `setup-java`;
  - a composta usa `node-version-file: .nvmrc` e não declara `python-version`.

  Mutação: pôr `node-version: 24` no `ci.yml` → vermelho; gravar
- [x] T036 [US5] [US6] Provar:
  - os vermelhos de T030 agora reprovam;
  - modo local sem PyYAML avisa e sai 0.

  `pnpm gate:all` verde → commit `refactor(ci): a preparação num lugar só, versões lidas dos arquivos, PyYAML instalado (US5, US6)`

---

## Phase 8: User Story 7 — um jeito de rodar os testes JS (P3) · commit 8

**Goal**: FR-016. **Independent Test**: quickstart §7.

- [x] T037 [US7] Medir qual `testTimeout` vale (quickstart §7): pôr `testTimeout: 1` em `vitest.config.ts` (raiz) e rodar o projeto `apps/web` pela raiz, depois o mesmo no `apps/web/vitest.config.ts`. Gravar. Apagar a declaração que se provar morta e deixar a viva com a âncora de procedência
- [x] T038 [US7] Em `package.json`: `"test": "vitest run"` e sai o alias `"gate"`. Provar que `pnpm test` e `pnpm test:coverage` coletam o mesmo número de testes. Gravar
- [x] T039 [P] [US7] [US9] Reescrever `.github/pull_request_template.md` em pt-BR, citando `pnpm gate:all` como o gate único. Em `docs/templates/dod-evidence.md`, uma linha só com `pnpm gate:all`. Specs antigas não são tocadas
- [x] T040 [US7] `pnpm gate:all` verde → commit `chore(testes): um jeito de rodar os testes JS e um nome para o gate (US7)`

---

## Phase 9: User Story 9 — ferramentas que avisam (P3) · commit 9

**Goal**: FR-020/021. **Independent Test**: quickstart §9.

- [x] T041 [US9] Ver **vermelho** e gravar: com o `graphify` fora do PATH, `pnpm graph:query x` dá o erro cru do shell
- [x] T042 [US9] Criar `scripts/graphify.mjs` conforme contracts §6: repassa os argumentos e o código de saída, ou sai 1 nomeando o `graphify` e apontando `docs/environments.md`. `package.json` `graph:update` e `graph:query` passam pelo wrapper. Acrescentar o caso "sem graphify" a `gate-scripts.test.ts`
- [x] T043 [US9] `scripts/graph-refresh.sh`: o conselho deixa de ser circular ("instale o graphify — veja docs/environments.md") e continua não bloqueando
- [x] T044 [US9] `docs/environments.md`, seção nova "Ferramentas locais":
  - Docker Desktop: o gate exige; como ligar; o que fazer quando ele trava;
  - graphify: `uv tool install graphifyy` + `graphify hook install`, citando o ADR-0014/0022 sem copiar.
- [x] T045 Em `docs/homologacao/tecnica/familias-e-backlog.md`, registrar as pendências nominais:
  - FT-10/FT-48 adotam a composta em `deploy.yml` e `fee-refresh.yml`;
  - FT-21 cuida do `backend/.env` herdado pelo `client`;
  - FT-10 lida com o detalhe do commit de merge do `pull_request`.
- [x] T046 [US9] `pnpm gate:all` verde → commit `fix(ferramentas): o graphify avisa e a instrução vive num lugar só (US9)`

---

## Phase 10: Provas reais no CI (commits 10 e 11 — temporários)

- [ ] T047 Com a autorização do dono para o push, fazer o commit **temporário** com:
  - um job `sonda-pulada` com `if: false`, incluído no `needs` do `ci-pass`;
  - o `.nvmrc` com a versão exata local.

  Empurrar e gravar o link: o `ci-pass` fica **vermelho** nomeando `sonda-pulada (skipped)`, e o log do setup-node mostra a versão do `.nvmrc`. Gravar também que o `action-pins` imprime "os N arquivos parseiam" no modo CI (risco 4; recuo `PYTHON=` se não imprimir)
- [x] T047a Achado no push do T048, corrigido por decisão do dono (2026-12-14): os pacotes rodavam no padrão de 5 s porque nunca herdaram o tempo-limite da raiz. Agora há um só `TEMPO_LIMITE_TESTE_MS` em `vitest.shared.ts`, importado por `apps/web` e pelos três pacotes. Mutação em `evidence/75`, estado anterior em `evidence/76`, decisão no ADR-0042 §7
- [ ] T048 Reverter o T047 (commit `revert`). Com a autorização do dono para o push: execução **toda verde** (SC-009), link gravado

---

## Phase 11: Polish & fechamento

- [x] T049 Prova por forma (quickstart §10): `git diff develop --stat` sem `backend/app/**`, `apps/web/src/**`, `packages/*/src/**`, `contracts/**`, `backend/alembic/**`, nem `.github/workflows/{deploy,fee-refresh,auto-pr}.yml`
- [x] T050 Escrever `specs/021-gate-ci-honesto/dod-evidence.md`: cada SC com a evidência (arquivo em `evidence/` ou link do CI), cada guarda com o vermelho-antes ou a mutação (SC-008), e as contagens antes e depois. Commit `docs(021): evidência`
- [ ] T051 Marcar as tarefas feitas neste arquivo, registrar a linha da implementação no `docs/token-ledger.md`, tirar a PR de rascunho e avisar o dono. Merge só pelo dono; o ADR-0042 vira Accepted no gate de merge. A fatia sai em **CORREÇÃO DECLARADA**; a segunda passada do dono é empurrar com o Docker desligado e ler a mensagem

---

## Dependencies & Execution Order

- **Setup (T001–T003)** vem antes de tudo: as medições de base precisam do código de hoje.
- **T004–T005** abrem o PR. Sem PR, o CI não roda (P2).
- **US1 → US2**: o `--require-db` pressupõe a conferência no começo do `gate:be`.
- **US2 → US8**: a pasta da cobrança herda a troca do `requires_db`.
- **US4/US3 → US6/US5**: o `ci-pass` ganha a composta no commit 7.
- **US7** e **US9** são independentes entre si, depois do commit 7.
- **T047–T048** vêm depois de todos os commits de código.
- **T049–T051** fecham.
- Paralelo possível: T026 junto com T024/T025, e T039 junto com T037/T038. O resto é sequencial, porque cada commit precisa ficar verde sozinho.

## Implementation Strategy

- **MVP** = US1 + US2: o vermelho com a causa certa e nenhum pulo silencioso no gate. É o que o dono sente no dia a dia.
- O resto entra na mesma PR (R11). A ordem dos commits permite revisar um de cada vez.
- **Pushes previstos**, cada um com autorização: T005 (rascunho), os commits de código (de uma vez ou em blocos), T047 (prova temporária), T048 (final).

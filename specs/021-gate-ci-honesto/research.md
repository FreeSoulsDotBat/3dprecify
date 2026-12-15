# Research — 021 · Gate e CI honestos (FT-01)

**Data**: 2026-12-14 · **Autor**: arquiteto · **Entrada**: `spec.md` (Clarifications 2026-12-14), brief
`docs/product/021-gate-ci-honesto-brief.md` (§2, §3, §4, §8).

> Convenção: **[medido]** = li hoje no arquivo do branch `021-gate-ci-honesto` (= `develop` `0c49584`), com
> arquivo:linha; **[verificado: fonte]** = conferido hoje na documentação oficial; **[conhecimento, N%]** = fato geral
> da ferramenta, não medido aqui; **[inferência, N%]** = conclusão minha a partir do medido. Nenhum número é inventado.
> O que só a execução prova fica marcado **A MEDIR (quickstart §n)** e vira tarefa — nunca premissa.

Este documento é também o **rascunho do ADR-0042** (R0). Cada decisão estrutural/de ferramenta tem ≥3 opções, prós,
contras, escala e confiança, porque o Princípio VIII lista "build/tooling" e "test conventions" entre as áreas que não
se infere: o dono aprova as escolhas abaixo (P-2 do plano) antes da implementação que depende delas.

---

## R0 — Onde as decisões desta fatia ficam escritas: ADR-0042, e nenhum DEC

**Fato que decide** [medido]: o guarda de âncoras só enxerga código de produção. `packages/repo-audit/tests/scan.ts:8–15`
varre `apps/web/src`, `packages/pricing-core/src`, `packages/fee-ingest/src`, `backend/app`, extensões `.ts/.tsx/.py`, sem
testes. E `doc-anchors.test.ts:146–156` (asserção 3) reprova **todo `DEC-xxx` que nenhuma âncora escaneada cite**.

Toda a FT-01 vive fora dessas árvores: `scripts/`, `package.json`, `lefthook.yml`, `.github/**`, `backend/tests/**`,
`packages/repo-audit/tests/**`. Logo, **um DEC novo citado só por esses arquivos nasce órfão e derruba o `gate:all`**.
A FR-022 ("DEC ou ADR") só tem uma saída viável aqui: **ADR** (ADR não tem checagem de órfão).

E é ADR também pela escada do `PADRAO_DE_COMENTARIOS.md` §2: mudar isto "mexeria em mais de um módulo" (gate, hook, CI,
suíte do servidor). Além disso a fatia **revoga uma frase de um ADR aceito**: o ADR-0013 `:45–48` decide "testcontainers
with a Docker-availability skip guard — `gate:be` on a machine without Docker SKIPS the DB-backed tests VISIBLY" e
`:54–55` aceita "pre-push `gate:be` is only FULLY authoritative where Docker runs" [medido]. A decisão do dono de
2026-12-08 (TP-01a/TB-54a, "verde de 27% não é prova") inverte isso — tem de virar emenda escrita, não comentário.

**Decisão**: `docs/adr/0042-gate-e-ci-honestos.md`, **Proposed**, com as seções §1–§9 abaixo (uma por R), emendando o
ADR-0013 (§Decision/§Consequences, a frase do skip) e registrando no ADR-0001 que o `ci-pass` passa a exigir `success` de
todos (o ADR-0006 já anuncia isso na nota de 2026-12-09 [medido, `0006:5`]). Numeração conferida: o maior ADR é o 0041;
`ADR-0042` e `DEC-129` não aparecem em `docs/` nem `specs/` [medido, Grep]. Âncoras de uma linha `# @doc ADR-0042 §n —
…` nos arquivos tocados; o scanner não as lê até a FT-03 (TP-01d), então a gramática é conferida na revisão.

| Opção | Prós | Contras | Confiança |
|---|---|---|---|
| **A — um ADR-0042 com seções** (recomendada) | passa no guarda de órfão; registra a emenda ao 0013; um lugar para o "porquê" de gate/CI | ADR médio (~10 KB) | **90%** |
| B — DECs `DEC-129…` | degrau "mais barato" | **reprovam no `gate:all`** (órfãos, asserção 3) até a FT-03 | 0% |
| C — prosa nos próprios YAML/`.sh` | perto do cursor | proibido pela FR-022 e pela regra de 2026-09-01 | 0% |

---

## R1 — A conferência do Docker (US1, FR-001/002/003)

### Fatos
- `gate:all` = `pnpm gate:fe && pnpm gate:be`, nenhuma checagem de ambiente [medido, `package.json:20–22`]; o pytest roda
  com `--cov-fail-under=82` (`:21`), daí o "cobertura" de hoje.
- **Não existe `.npmrc`** [medido, Read]: o pnpm no Windows roda scripts no `cmd.exe` por padrão [conhecimento, 80%].
  Consequência: `VAR=1 comando` não funciona inline, e `sh script.sh` depende de o `sh` do Git estar no PATH do `cmd`
  (por padrão o instalador do Git põe só `cmd/` no PATH) [conhecimento, 70%]. `node arquivo.mjs` funciona igual no
  `cmd`, no Git Bash e no Ubuntu.
- O estado **travado** é real e está registrado: "`docker version` answers, but `docker ps`/`inspect`/`compose up` hang
  forever" [medido, memória `windows-toolchain-traps.md:54–59`, 2026-08-28]. Logo a sonda **não pode** ser `docker
  version`; tem de ser um pedido que o daemon precisa atender. `docker ps` é o que comprovadamente pendura.
- No CI (ubuntu) o CLI do Docker existe e atende o usuário do runner: o job `gate` já roda testcontainers hoje
  [medido, `ci.yml:16–32` + suíte verde] — [conhecimento, 95%] que o CLI está instalado.

### Decisão
`scripts/check-docker.mjs` (Node puro, zero dependência), primeiro passo de `gate:all` **e** de `gate:be`:

```
"gate:be":  "node scripts/check-docker.mjs && cd backend && uv run ruff … && uv run pytest -q --require-db --cov=app … && uv run lint-imports"
"gate:all": "node scripts/check-docker.mjs && pnpm gate:fe && pnpm gate:be"
```

- Sonda: `spawnSync("docker", ["ps", "--quiet"], { timeout })`. Classifica: código 0 → **ok**; `error.code === "ENOENT"`
  → **ausente**; `error.code === "ETIMEDOUT"` (morto pelo timeout) → **travado**; qualquer outro ≠0 → **parado**
  [conhecimento, 85%, semântica do `spawnSync`; os quatro casos são provados por teste de caixa-preta — R9].
- **Timeout 10 s** (padrão), ajustável só por argumento (`--timeout-ms=N`), para o teste do travado rodar em 1 s. Argumento
  e não variável de ambiente: não vaza de um shell exportado.
- Orçamentos: parado ≤ 10 s (o CLI responde erro em < 1 s quando o pipe não existe [conhecimento, 75%] + ~1–2 s de
  pnpm/node); travado ≤ 20 s (10 s de timeout + arranque); saudável ≤ 3 s **somando as duas sondas** (`gate:all` e
  `gate:be`). **A MEDIR (quickstart §0)**: `docker ps` frio e quente nesta máquina. **Regra de recuo, decidida já**: se
  a soma das duas sondas saudáveis passar de 3 s, `gate:all` chama a sonda uma vez e o corpo do servidor vai para um
  script interno `gate:be:corpo` — sem mudar o literal `pnpm gate:all` (D4).
- Por que sondar duas vezes no `gate:all`: a US1-3 exige que `gate:be` sozinho também recuse; e a segunda sonda
  re-confere o Docker logo antes da metade que precisa dele (o `gate:fe` leva minutos; o Docker no SSD externo pode cair
  no meio — edge case da spec).
- Mensagem: pt-BR, nomeia o Docker, diz como resolver e por que o gate exige; **não contém** "coverage", "cobertura",
  "--no-verify", "pular" (P1-A). Texto em `contracts/README.md` §1 (o trecho do "~27%" depende da P-1 do plano).
- Sucesso imprime uma linha com o tempo gasto — é a evidência do SC-002 e torna o passo visível no log do CI.
- **Pre-push** (US1-4): o lefthook roda `gate` e depois `migration-guard` mesmo com o primeiro vermelho (`piped` é
  `false` por padrão) [verificado: lefthook.dev/configuration/piped, via busca]. O `check-migrations.sh` faz `fetch`
  best-effort. **A MEDIR (quickstart §1.4)**: se o push com Docker parado passar de 10 s por causa disso, acrescentar
  `piped: true` ao `pre-push` (configuração, não prosa).

| Opção | Prós | Contras | Escala | Confiança |
|---|---|---|---|---|
| **A — Node `.mjs` com `spawnSync`+timeout, sonda `docker ps`** (recomendada) | mesmo comportamento em `cmd`/Git Bash/Ubuntu; timeout nativo; sem `jq`/`bc`/`timeout`; testável por caixa-preta | um arquivo JS sem tipagem (pequeno, coberto por teste de todos os ramos) | qualquer runner com Node | **80%** |
| B — `sh` com `timeout` do coreutils | familiar (há `.sh` na casa) | `cmd.exe` não acha `sh` por padrão; o `timeout` do Windows é outro programa | frágil no Windows | 15% |
| C — sonda em Python (`uv run python -c …` / testcontainers) | mesma biblioteca que os testes usam | só roda depois do `uv` subir (~1–2 s); o `DockerClient()` responde no estado travado (usa `/version`) — é exatamente o falso positivo | — | 5% |

---

## R2 — O "modo gate" da suíte do servidor e o pulo dentro da fixture (US2, FR-004/005/006)

### Fatos
- `requires_db` = `pytest.mark.skipif(not _docker_available(), …)` [medido, `conftest.py:51–57`]: **71 ocorrências em 32
  arquivos** [medido, Grep] = 1 definição (`conftest.py`) + **1 menção em prosa** (`test_discount_parity_mirror.py:16`,
  docstring) + **69 usos em 30 arquivos**: 30 imports `from tests.conftest import requires_db` + 25 `pytestmark =
  requires_db` de módulo + 14 decoradores `@requires_db` (`test_entitlement_gate.py` 7, `test_entitlement_route.py` 3,
  `test_export.py` 2, `test_billing_play_flag.py` 1, `test_history_basis_mirror.py` 1).
- O teste órfão: `test_entitlement_gate.py:143` pede `migrated_db` sem marca e não usa o banco (a 401 vem antes de
  qualquer checagem) → ERROR sem Docker [medido].
- **Três testes sobem um Postgres PRÓPRIO, fora da fixture** [medido]: `test_migrations.py:68–77`,
  `test_migration_0008.py:269–276`, `test_migration_0009.py:295–300` (`with PostgresContainer(...)` dentro do teste). Hoje
  estão cobertos pelo `pytestmark` do módulo; **sem o decorador, eles dariam ERROR sem Docker** — a spec e o brief não
  viram este caso.
- Não há `addopts`, `markers` nem `--strict-markers` no `pyproject.toml:71–74` [medido].
- `migrated_db` grava `P3D_DATABASE_URL` em `os.environ` **para a sessão inteira** (`conftest.py:85–90`) [medido].
  [inferência, 70%]: pode haver teste que usa o banco **sem pedir a fixture**, funcionando hoje só porque roda depois de
  outro que pediu (e por estar num módulo com `pytestmark`). Sem Docker e sem o decorador, ele daria ERROR. **A MEDIR
  (quickstart §2.1)**: rodar a suíte sem Docker depois da troca; cada ERROR encontrado é um teste de banco que passa a
  pedir `migrated_db` explicitamente (é um defeito latente de ordem, não um efeito colateral da fatia).

### Decisão
1. **Sinal de modo gate = opção de linha de comando do pytest**, registrada no `backend/tests/conftest.py`
   (`pytest_addoption`), presente só no literal do `gate:be`: `uv run pytest -q --require-db …`. Fora do gate, nada muda
   para quem roda `uv run pytest`.
2. **O pulo vive numa fixture de sessão** (nome de trabalho `docker_disponivel`), da qual `postgres_url` depende:
   Docker ausente → `pytest.skip("DOCKER INDISPONÍVEL — …")` fora do gate; `pytest.fail("…", pytrace=False)` com
   `--require-db`. Uma fixture de escopo `session` que falha tem a exceção guardada e re-levantada para cada teste que a
   pede [conhecimento, 85%] — sem 400 tentativas de conexão.
3. **Fixture nova `postgres_isolado`** (função): sobe um container próprio e entrega a URL, dependendo da mesma
   `docker_disponivel`. Os três testes de migração passam a pedi-la em vez de abrir `PostgresContainer` no corpo.
4. **Guarda estrutural** (`backend/tests/test_suite_infra.py`): `PostgresContainer` só pode aparecer em `conftest.py`
   (varredura de `tests/**/*.py`). É isso que torna verdade o "um teste novo que use o banco é coberto sem ninguém lembrar"
   — inclusive quem quiser um container próprio. Prova por mutação.
5. `requires_db` **deixa de existir** (definição removida): qualquer volta dele quebra no import — guarda por construção,
   sem teste. A menção em prosa de `test_discount_parity_mirror.py:16` é reescrita (história → nome de teste, padrão §1).
6. `test_signed_out_is_401_before_any_entitlement_check` perde o parâmetro `migrated_db`.

**Precisão para a spec** (não muda o desenho): o pytest relata falha **dentro de fixture** como **ERROR** (setup), não
como FAILED [conhecimento, 90%]. Os dois são vermelhos (saída ≠ 0) e nenhum é pulo — atende a FR-005. O quickstart
grava a saída real.

**Contagem**: tirar o `pytestmark` não muda a COLETA, só o resultado sem Docker. Com Docker ligado, todo teste roda como
antes (SC-005). Sem Docker, fora do gate, os testes de módulos com `pytestmark` que **não** pedem banco passam a RODAR
(antes eram pulados por tabela) — é o efeito pretendido do "pulo automático só para teste de banco".

| Opção (sinal de modo gate) | Prós | Contras | Confiança |
|---|---|---|---|
| **A — `--require-db` (pytest_addoption)** (recomendada) | explícito no literal do `gate:be`, igual em `cmd`/bash/CI; não vaza de shell | um flag novo para conhecer (documentado no ADR e no `--help`) | **85%** |
| B — variável `P3D_GATE=1` | sem mexer em CLI | `cmd.exe` não aceita `VAR=1 cmd` inline (exigiria `cross-env` ou wrapper); o prefixo `P3D_` é o do app (Settings lê, `extra="ignore"`); vaza se alguém exportar | 10% |
| C — inferir do `CI=true` ou do `--cov-fail-under` | zero mudança no comando | o gate LOCAL ficaria sem a proibição (é o caso que mais importa); inferência implícita | 5% |

| Opção (onde vive o pulo) | Prós | Contras | Confiança |
|---|---|---|---|
| **A — fixture de sessão + `postgres_isolado` + guarda do `PostgresContainer`** (recomendada) | decisão do dono ("o pulo vive na fixture"); cobre os 3 containers próprios; regra num lugar | toca 3 testes de migração (só a abertura do container) | **85%** |
| B — hook `pytest_collection_modifyitems` marcando quem pede fixture de banco | não toca os testes | não enxerga os 3 containers abertos no corpo; mágica de coleta | 10% |
| C — só a fixture, deixando os 3 com `pytestmark` próprio | diff menor | mantém o decorador que a spec manda extinguir | 5% |

---

## R3 — O resumo final `ci-pass` (US4, FR-009/010/011)

### Fatos
- Hoje: `needs` com 8 jobs listados à mão (`ci.yml:161`), `if: always()` (`:162`), e a regra
  `contains(needs.*.result,'failure') || contains(needs.*.result,'cancelled')` (`:166`) — `skipped` passa [medido].
- `needs.<job_id>.result`: "Possible values are `success`, `failure`, `cancelled`, or `skipped`" [verificado:
  docs.github.com, contexts].
- `always()`: "Causes the step to always execute, and returns `true`, even when canceled"; a documentação recomenda
  `!cancelled()` para tarefas que podem travar [verificado: docs.github.com, expressions]. **Para o `ci-pass`, `always()`
  é o certo**: com `!cancelled()`, numa execução cancelada o `ci-pass` sairia **pulado**, e uma verificação obrigatória
  pulada conta como satisfeita na proteção de branch do GitHub [conhecimento, 80%] — o mesmo buraco que a fatia fecha. Os
  passos do `ci-pass` são triviais (checkout + node), sem o risco de travar que o aviso descreve.

### Decisão
- A regra sai da expressão e vai para `scripts/ci-verdict.mjs`: lê `NEEDS_JSON` (preenchido pelo workflow com
  `${{ toJSON(needs) }}` **em `env:`**, nunca interpolado no script), lista cada job com o resultado e sai 0 **só** se a
  lista não for vazia e **todos** forem `success`. Vazio ou JSON inválido → 1 (um resumo sem nada para resumir não prova
  nada). Contrato em `contracts/README.md` §3.
- O `ci-pass` ganha checkout + preparação comum só com Node (R5) para rodar o script — **sem** depender do Node que vem
  na imagem do runner (a mesma lição da US5).
- **Guarda de completude** em `packages/repo-audit/tests/ci-workflow.test.ts` (roda no `gate:all`, local e CI): o
  conjunto de jobs de `ci.yml` menos `ci-pass` é **igual** ao `needs` do `ci-pass`; o `ci-pass` tem `if: always()`; o
  passo final roda `node scripts/ci-verdict.mjs` com `NEEDS_JSON: ${{ toJSON(needs) }}`.
- Prova dos quatro estados: teste de caixa-preta do script (R9) — `success` → 0; `failure`/`cancelled`/`skipped` → 1
  nomeando job e resultado; **vermelho-antes** local: o mesmo teste rodado contra uma primeira versão do script que copia a
  regra de hoje (`failure||cancelled`) fica vermelho no caso `skipped` (registrado, nunca commitado vermelho). Execução
  real: commit temporário com um job `if: false` (quickstart §4).

| Opção | Prós | Contras | Confiança |
|---|---|---|---|
| **A — script `ci-verdict.mjs` sobre `toJSON(needs)` + guarda estática de completude no `gate:all`** (recomendada) | nomeia job e resultado (FR-009); regra testável nos 4 estados fora do GitHub; omissão pega ANTES do push | +~10 s no fim da execução (checkout + node) | **80%** |
| B — só ampliar a expressão (`… \|\| contains(needs.*.result,'skipped')`) | uma linha | não nomeia o job; não é testável fora do GitHub; completude continua à mão | 10% |
| C — `ci-pass` consulta a API do run (`gh api …/jobs`) e exige todos | completude por construção, sem lista | precisa de token com `actions: read` e rede; só falha no GitHub, depois do push; não roda no gate local | 10% |

---

## R4 — O gatilho de PR fixado por guarda; execução dupla; tags (US3, FR-007/008; brief §4-9)

### Fatos
- `on: push: branches: [develop, main, release]` + `pull_request:` sem filtro [medido, `ci.yml:3–6`];
  `concurrency: ci-${{ github.ref }}`, `cancel-in-progress: true` (`:8–10`).
- `pull_request` sem filtro: "By default, a workflow only runs when a pull_request event's activity type is opened,
  synchronize, or reopened"; `GITHUB_REF` = `refs/pull/N/merge`; `GITHUB_SHA` = "Last merge commit on the GITHUB_REF
  branch" [verificado: docs.github.com, events-that-trigger-workflows].
- Só `branches` declarado em `push` ⇒ "the workflow won't run for events affecting the undefined Git ref" — **push de
  tag já não dispara o CI hoje** [verificado: docs.github.com, workflow-syntax].
- Limite de jobs simultâneos no plano gratuito, runner padrão: **20** [verificado: docs.github.com, limits]. Minutos de
  repositório público não cobrados [conhecimento, 85%].
- `auto-pr.yml` abre o PR de promoção `develop→main` / `main→release` depois de CI verde [medido, `auto-pr.yml:3, 16–32`].

### Decisões
- **Gatilho**: **não muda** (P2: nenhum gatilho novo). A guarda em `ci-workflow.test.ts` reprova se: (a) `pull_request`
  sumir; (b) ganhar `branches` que não inclua os três oficiais, ou `branches-ignore`, `paths`, `paths-ignore`, ou `types`
  (estreitar `types` poderia tirar o `synchronize`, isto é, o commit novo do PR); (c) `push.branches` deixar de ser
  **exatamente** `{develop, main, release}` (acrescentar branch de trabalho seria o gatilho novo que a P2 recusou) ou
  ganhar `tags`.
- **Execução dupla**: [inferência, 90%] **para branch de trabalho ela não existe mais** — sem gatilho de push, um PR de
  `021-…` roda só pelo `pull_request`. Ela só ocorre no PR cuja CABEÇA é branch oficial (o PR de promoção que o
  `auto-pr.yml` abre): o push em `develop` (grupo `ci-refs/heads/develop`) e o `synchronize` do PR `develop→main` (grupo
  `ci-refs/pull/N/merge`). As duas provam árvores **diferentes** (a ponta de `develop` × o merge de `develop` em `main`),
  então não é desperdício. 2 × 9 jobs = 18 ≤ 20 simultâneos. **Decisão: fica como está** (P2: cancelamento como hoje).
- **Tag**: nada a fazer (já não dispara); a guarda (c) mantém isso verdadeiro.
- **Precisão para a FT-10** (não muda esta fatia): o `pull_request` testa o **commit de merge** `refs/pull/N/merge` e
  publica o status no SHA da ponta do PR. O "veredito por SHA exato" do deploy (TP-04b) precisa saber disso.
- **Regra de processo** (US3-4): parágrafo novo em `docs/environments.md` §Promotion — "código só entra num branch oficial
  por PR com CI verde (`ci-pass`); a imposição pelo GitHub (ruleset, CFG-1) espera o provisionamento".
- O cabeçalho do `ci.yml` (`:13–15`) diz que a paridade D4 é "never asserted by a meta-test" [medido]. A guarda nova **não**
  afirma paridade (não compara `ci.yml` com `lefthook.yml`): afirma gatilho e resumo. A decisão do 006 fica intacta.

| Opção (onde a guarda do gatilho mora) | Prós | Contras | Confiança |
|---|---|---|---|
| **A — `repo-audit/tests/ci-workflow.test.ts`, no `gate:all`** (recomendada) | pega antes do push, local e CI; mesmo arquivo da completude | amplia o carimbo do `repo-audit` (R9) | **80%** |
| B — no bloco PyYAML do `check-action-pins.sh` | parser real já disponível | só no CI; localmente sem PyYAML vira aviso | 15% |
| C — ruleset do GitHub exigindo o check | imposição real | adiado ao provisionamento (CFG-1, fora) | 5% |

---

## R5 — A preparação comum do CI (US6, FR-013/014/015)

### Fatos
- 4 cópias de pnpm → node → (uv) → install → sync: `gate` (`ci.yml:20–31`), `build` (`:41–47`), `contract-drift`
  (`:54–65`), `e2e` (`:77–97`); `migration-guard` só uv + sync (`:121–125`). `node-version: 24` ×4 (`:24,45,58,81`),
  `python-version: "3.12"` ×4 (`:28,62,94,123`) = **8 versões digitadas** [medido]. Java `"21"` no `e2e` (`:87`).
- `.nvmrc` = `24` [medido]; `requires-python = ">=3.12,<3.13"` (`backend/pyproject.toml:5`) [medido].
- `actions/setup-node` v4: `node-version-file` — "Examples: package.json, .nvmrc, .node-version, .tool-versions"; com
  `cache: pnpm`, "Package manager should be pre-installed" [verificado: README setup-node v4].
- `pnpm/action-setup` v4: "Omit `version` input to use the version in the `packageManager` field in the `package.json`"
  [verificado: README action-setup v4] — já é o uso de hoje (sem `version`), e `package.json:5` = `pnpm@11.0.8` [medido].
- `astral-sh/setup-uv` v5: o input `python-version` "will override any python version specifications in `pyproject.toml`
  and `.python-version`" [verificado: README setup-uv v5]. Sem ele, o uv "uses the first Python version compatible with
  `requires-python`" e "will automatically download Python versions if they cannot be found" [verificado:
  docs.astral.sh/uv, python-versions]. **Logo: tirar o `python-version` é o que faz o Python vir do `pyproject.toml`.**
- Ação composta: `shell` "Required if `run` is set"; `uses` e `if` aceitos nos passos [verificado: docs.github.com,
  metadata-syntax]. Uma ação local `uses: ./…` só existe depois do checkout [conhecimento, 90%; a doc não diz
  explicitamente] → **premissa 2 do brief confirmada: o `checkout` fica em cada job**.
- O guarda de pins lê só `.github/workflows/*.yml` (`check-action-pins.sh:20`) e exclui `uses: ./` (`:24`) [medido].

### Decisão
`.github/actions/preparar-ambiente/action.yml` (composta), inputs string com padrão:

| input | padrão | passos que liga |
|---|---|---|
| `node` | `"true"` | `pnpm/action-setup` (lê `packageManager`) → `actions/setup-node` com `node-version-file: .nvmrc`, `cache: pnpm` |
| `python` | `"true"` | `astral-sh/setup-uv` **sem** `python-version` |
| `java` | `"false"` | `actions/setup-java` temurin `"21"` (a única versão digitada que sobra, e dentro da ação, não do workflow) |
| `dependencias` | `"true"` | `pnpm install --frozen-lockfile` (se node) · `uv sync --frozen` em `backend` (se python) |

Uso por job: `gate` e `contract-drift` = padrão; `build` = `python: "false"`; `e2e` = `java: "true"`; `migration-guard` =
`node: "false"`; `action-pins` = `node: "false"`, `dependencias: "false"` (R6); `ci-pass` = `python: "false"`,
`dependencias: "false"` (R3). `docker` e `secret-scan` não preparam ambiente — ficam só com checkout. Os SHAs das ações
dentro da composta são **os mesmos de hoje** (sem bump: vínculo SHA↔tag é FT-04). Nomes (`name:`) e ids dos jobs não
mudam (FR-015).

**Guarda "um lugar só"** (em `ci-workflow.test.ts`): `ci.yml` não contém `node-version`, `python-version`, nem `uses:` de
`actions/setup-node`, `astral-sh/setup-uv`, `pnpm/action-setup` ou `actions/setup-java` — tudo isso só na composta; e a
composta usa `node-version-file: .nvmrc` e não declara `python-version`. Mantém o SC-007 verdadeiro depois da fatia.

**Pins + YAML na composta** (FR-014): o laço do `check-action-pins.sh` passa a ler `.github/workflows/*.yml` **e**
`.github/actions/*/action.yml`/`.yaml`; a contagem final (`:52`) idem; a validação Python passa a ler as duas árvores e,
para uma ação, exige `runs.using` (uma ação não tem `jobs`).

| Opção | Prós | Contras | Escala | Confiança |
|---|---|---|---|---|
| **A — ação composta local com inputs** (recomendada) | um lugar; parametriza Python/Java/deps; o guarda de pins a alcança com 1 glob | o checkout fica fora (inevitável) | adotável por `deploy.yml`/`fee-refresh.yml` na FT-10/FT-48 | **80%** |
| B — workflow reutilizável (`workflow_call`) | um lugar | opera em nível de JOB: cada job faz coisa diferente depois da preparação → reescreve a estrutura dos jobs | pior | 10% |
| C — âncoras YAML | fica no mesmo arquivo | âncora não parametriza; sequência não faz merge → uma âncora por combinação (duplicação de novo) | — | 10% |

---

## R6 — PyYAML no CI e os dois modos do `check-action-pins.sh` (US5, FR-012)

### Fatos
- Sem python → `exit 0` (`check-action-pins.sh:64–67`); sem PyYAML → `sys.exit(0)` (`:72–74`) [medido]. O job
  `action-pins` só faz checkout (`ci.yml:136–138`) [medido].
- O PyYAML **já está** no `backend/uv.lock` como transitiva (`pyyaml 6.0.3`, `uv.lock:1140–1141`) [medido] — depender
  disso seria a mesma família F-13 (a ferramenta chega por acaso). Última versão publicada: **PyYAML 6.0.4**,
  2026-11-20 [verificado: pypi.org/project/PyYAML].
- O GitHub define `CI=true` em todo runner [conhecimento, 95%].

### Decisão
- **Modo** pelo ambiente: `CI=true` → estrito (falta de python **ou** de PyYAML sai 1 com "ERRO … (modo CI)"); senão →
  aviso e 0, como hoje. Ambiente e não flag: o modo estrito não pode ser desligado editando o YAML (tirar um `--estrito`
  do passo devolveria o silêncio — exatamente a F-13).
- **Instalação pelo próprio workflow**: `scripts/requirements-ci.txt` com `pyyaml==6.0.4`; o job `action-pins` prepara uv
  (composta, `node: "false"`, `dependencias: "false"`) e roda
  `uv run --no-project --with-requirements scripts/requirements-ci.txt sh scripts/check-action-pins.sh`.
  [conhecimento, 80%]: o `uv run` põe o `bin` do ambiente efêmero no `PATH` do comando, então o `python3` que o script acha
  é o que tem PyYAML. **A MEDIR na primeira execução do CI** (o log imprime "ok - os N arquivos parseiam"); recuo
  decidido: o script aceita `PYTHON=` explícito, e o passo passa
  `PYTHON=$(uv run … python -c 'import sys;print(sys.executable)')`.
- A prosa antiga do script (`:2–16`, `:50–59`, `:88–94`) **não** é migrada (TP-01d → FT-03, P4-A); o que a fatia
  acrescenta entra como âncora `# @doc ADR-0042 §6 — …`.

| Opção | Prós | Contras | Confiança |
|---|---|---|---|
| **A — `requirements-ci.txt` + `uv run --no-project --with-requirements`** (recomendada) | versão num manifesto auditável (FT-04 lê `requirements*.txt`); não acopla ao backend; não depende da imagem | um arquivo de 1 linha | **70%** |
| B — declarar `pyyaml` no grupo `dev` do backend e rodar com `uv run --project backend` | versão no `uv.lock` | mistura ferramenta de CI no manifesto do servidor; o job passa a precisar de `uv sync` (~10–20 s) | 20% |
| C — `pip install --user pyyaml` no Python do sistema | curto | Ubuntu 24.04 marca o Python do sistema como "externally managed" (PEP 668) [conhecimento, 85%]; depende da imagem | 10% |

---

## R7 — Vitest: uma configuração, um tempo-limite, um nome de gate (US7, FR-016)

### Fatos
- `test` = `pnpm -r test` (config de cada pacote) e `test:coverage` = `vitest run --coverage` (raiz, `projects:
  ["packages/*", "apps/web"]`) [medido, `package.json:15–16`, `vitest.config.ts:14`]; `gate` = alias (`:19`).
- `testTimeout: 20_000` em `vitest.config.ts:20` **e** em `apps/web/vitest.config.ts:18`; o comentário do segundo diz
  "o root vitest.config.ts não propaga testTimeout para o projeto" (`:15`) [medido].
- Vitest instalado: **4.1.9** [medido, `node_modules/vitest/package.json:4`]. Na v4, projeto referenciado por diretório
  ou arquivo não herda nada da raiz ("None of the configuration options are inherited from the root-level config file");
  herança só para projeto inline com `extends: true` [verificado: v4.vitest.dev/guide/projects].
- `pnpm gate` (curto) só aparece no template de PR (`:6`), em `docs/templates/dod-evidence.md:7` e em registros
  históricos (`audit-findings-r2.md`, specs antigas) [medido, Grep]. Nenhuma ocorrência em `.claude/` [medido].

### Decisão
- `"test": "vitest run"` (a config da raiz, a mesma do `test:coverage`, sem cobertura). Mesmo número de testes por
  construção. Sai `"gate"`.
- **Tempo-limite declarado uma vez — decidido por MEDIÇÃO, não por suposição** (quickstart §7): mutação `testTimeout: 1`
  na raiz e rodar só o projeto `apps/web` pela raiz. Se **nada** quebrar, a declaração da raiz é **código morto**
  (hipótese mais provável pela doc v4 e pelo comentário medido) → sai a da raiz, fica a do `apps/web` com a âncora de
  procedência. Se quebrar, a da raiz vale → sai a do `apps/web`. Nos dois casos sobra **uma** declaração, e a mutação na
  que ficou muda o efetivo. **Nota**: o brief §3 US7-2 supôs o segundo resultado ("sai a cópia do apps/web"); a spec
  (FR-016) só exige "uma vez" — a medição escolhe.
- Template de PR reescrito em pt-BR citando `pnpm gate:all` (US9-4); `docs/templates/dod-evidence.md` troca as duas linhas
  "`pnpm gate`" + "backend gate" por uma "`pnpm gate:all`" (a separação deixou de existir no D4). Registros históricos
  ficam.

| Opção (tempo-limite) | Prós | Contras | Confiança |
|---|---|---|---|
| **A — medir qual declaração vale e apagar a outra** (recomendada) | remove código morto de verdade; continua valendo no `pnpm --filter @3dprecify/web test` se a viva for a do pacote | resultado só depois da medição | **70%** |
| B — projeto inline `{ extends: true, … }` na raiz para o `apps/web` | a raiz vira a única fonte, como o brief imaginou | move a config do `apps/web` para a raiz (alias `@`, include) e quebra o `vitest run` dentro do pacote | 20% |
| C — constante num `vitest.shared.ts` importada pelas duas configs | explícito | arquivo novo para um número; duas configs continuam "declarando" por import | 10% |

---

## R8 — A pasta da cobrança, o stub por pasta e as armadilhas da base (US8, FR-017/018/019)

### Fatos
- 10 arquivos `test_billing_*` [medido, Glob]: `cancel`, `checkout`, `grace`, `play_flag`, `refund`, `schema`,
  `security`, `settings`, `terminus`, `webhook_unavailable`. A lista `_BILLING_TEST_MODULES` tem 6 (`conftest.py:101–108`;
  faltam `play_flag`, `schema`, `settings`, `webhook_unavailable`); a docstring diz "the two" (`:113`) [medido].
- O `mp_stub` autouse, quando o módulo está na lista **e** o teste pede `migrated_db`: apaga `entitlement_grants`
  (`source='payment'`), `billing_events`, `subscriptions` e instala o stub como transporte do `MercadoPagoProvider`
  (`:149–171`) [medido]. Fora da lista, quem pede `mp_stub` pelo nome falha com o conserto escrito (`:139–145`), por
  inspeção de `co_varnames` [medido].
- Imports dos testes são absolutos a partir do pacote `tests` (`from tests.helpers…`, `from tests.mp_stub.stub…`)
  [medido]; `pythonpath = ["."]`, `testpaths = ["tests"]` [medido, `pyproject.toml:73–74`]. Nenhum teste de cobrança usa
  `Path(__file__)` relativo à própria pasta (`test_billing_security.py:269` usa `app_pkg.__file__`) [medido].
- Cobertura `--cov=app`, import-linter `root_package = "app"`, ruff `"**/tests/**"`, basedpyright `include = ["app",
  "tests"]` [medido]: **nenhum** depende do caminho dos testes.
- Referência a caminho de teste fora de `specs/`: `docs/MAPA_DO_CODIGO.md:298` cita `tests/test_billing_webhook.py`, que
  **já não existe** [medido] — corrigir junto (documento vivo).
- `test_billing_security.py` é a suíte "FROZEN" do E6 (T007; conftest `:117`). A fatia toca nele **só** para movê-lo e
  tirar 2 linhas (`import requires_db`, `pytestmark`) — nenhuma asserção muda; tirar o pulo só o deixa mais estrito.
- `seed_grant`: `if expires_delta_h` (`helpers.py:62`) trata `0` como "sem vencimento"; `source` fixo `'beta'` (`:57`)
  [medido]. Cópia privada idêntica em `test_entitlement_gate.py:105–137` (`_seed_grant`) [medido] — dedupe é TB-54d/FT-05
  (P4-A), **fora**.
- `client` = `create_app(Settings(app_env="dev"))` (`conftest.py:26–30`); `Settings` tem `env_prefix="P3D_"` e
  `env_file=".env"` (`app/settings.py:17`) [medido] → herda `P3D_*` do shell **e** o `backend/.env` de quem roda.
  Nenhum teste que usa `client` pede banco (5 arquivos: `test_entitlement_route.py:63`, `test_errors`, `test_fee_catalog`,
  `test_health`, `test_me`) [medido].

### Decisão
- `git mv` dos 10 para `backend/tests/billing/` (+ `__init__.py`, para os módulos virarem `tests.billing.test_…` e não
  colidirem por nome base). `backend/tests/billing/conftest.py` recebe o `mp_stub` **autouse** (mesmo corpo, mesma
  condição "o teste pede `migrated_db`"), sem lista. No `backend/tests/conftest.py` fica um `mp_stub` **não-autouse** que
  só faz `pytest.fail("… mp_stub só existe para testes em tests/billing/ — mova o arquivo para lá")`: a fixture mais
  próxima vence [conhecimento, 90%], então dentro da pasta vale a autouse e fora o pedido explícito falha com o conserto.
  Some a inspeção de `co_varnames`.
- **Efeito declarado**: os 4 módulos que não estavam na lista passam a receber limpeza + stub quando pedem `migrated_db`
  (`schema`, `play_flag`, `webhook_unavailable`; `settings` não usa banco). [inferência, 80%] inofensivo:
  `webhook_unavailable` troca o transporte no corpo (o autouse instala antes e desinstala depois) e mede por DELTA
  (`:86–95`). **Prova (US8-3)**: coletados/passados/pulados da cobrança idênticos antes e depois (quickstart §8).
- `seed_grant(…, source: str = "beta")` e `if expires_delta_h is not None` (vermelho-antes: `expires_delta_h=0` dá
  `expires_at` nulo hoje).
- `client`: durante a fixture, `monkeypatch.delenv` de todo `P3D_*` + `get_settings.cache_clear()` antes e depois.
  Vermelho-antes: exportar `P3D_APP_ENV=prod` (via `monkeypatch.setenv` antes de `request.getfixturevalue("client")`) e ver
  o app herdar. **O `backend/.env` fica de fora** — a spec diz "exportada no terminal", e a fonte única de configuração é
  TB-06b/FT-21; registrado como pendência nominal da FT-21, não corrigido pela metade aqui.
- Docstring do `migrated_db`: "aplica todas as migrações até a última (`head`)". Comentários tocados em pt-BR com acento.

| Opção | Prós | Contras | Confiança |
|---|---|---|---|
| **A — pasta `tests/billing/` + conftest da pasta (autouse) + `mp_stub` raiz que falha** (recomendada) | decisão do dono (P3-A, "pasta própria"); arquivo novo coberto sem lista; mensagem de conserto sem introspecção | 10 renomeações no diff | **85%** |
| B — marcador por padrão de nome (`test_billing_*`) num hook de coleta | não move arquivo | regra por NOME é lista disfarçada; não é "pasta" | 10% |
| C — gerar a lista por glob | mínimo | continua lista; contraria o decidido | 5% |

---

## R9 — Onde moram as guardas e os scripts testados (estrutura — Princípio VIII)

### Fatos
- `packages/repo-audit` é o pacote de guardas de propriedade do REPOSITÓRIO: só `tests/`, roda no `gate:all` pelos
  `projects` da raiz, fora da catraca de 100% (não tem `src/`) [medido, `package.json`, `vitest.config.ts:3–7`,
  `tsconfig.json:10–13`].
- A única auditoria de workflow hoje mora em `packages/fee-ingest/src/workflow-audit.test.ts` (dono: tarifas) [medido].
- Os executáveis de ferramenta moram em `scripts/` (`check-action-pins.sh`, `check-migrations.sh`, `graph-refresh.sh`)
  [medido]; o ESLint da raiz lê `scripts/*.mjs` (só ignora `backend/**`, `dist`, etc.) e o prettier os formata
  [medido, `eslint.config.mjs:11–22`, `.prettierignore`]. `.github/**` está fora do prettier (indentação de 2 espaços
  pinada) [medido, `.prettierignore:28–31`].
- O lockfile **já contém** `yaml@2.9.0` como transitiva [medido, `pnpm-lock.yaml:6489`]; o pacote não tem dependências,
  licença ISC, mantido em `eemeli/yaml`; última versão 2.9.1 [verificado: registry.npmjs.org/yaml/latest].

### Decisão
- Executáveis novos em `scripts/`: `check-docker.mjs`, `ci-verdict.mjs`, `graphify.mjs` (Node puro, só `node:` builtins).
- Testes em `packages/repo-audit/tests/`: `ci-workflow.test.ts` (gatilho, completude, `always()`, "um lugar só") e
  `gate-scripts.test.ts` (caixa-preta dos três scripts via `spawnSync(process.execPath, [script], { env })`: o teste
  EXECUTA o ponto de entrada — a lição do 014/US4). O carimbo do pacote ("existe para LER o repositório") é ampliado
  para "guardas do repositório e das ferramentas do gate" no `tsconfig.json` e no ADR-0042 §9.
- O estado **saudável** do `check-docker.mjs` não é testado em vitest (exigiria Docker para rodar `pnpm test`): ele é
  provado por **toda** execução do gate, que imprime a linha "Docker respondeu em …" (gravada no `dod-evidence`).
- `yaml` **2.9.0** (a versão já resolvida no lockfile — nenhum pacote novo baixado) como `devDependency` do
  `@3dprecify/repo-audit`, para as guardas lerem o `ci.yml` por estrutura e não por regex de indentação.
- O `workflow-audit.test.ts` do `fee-ingest` **não** é movido (fora de escopo; candidato a FT-03).

| Opção | Prós | Contras | Confiança |
|---|---|---|---|
| **A — scripts em `scripts/` + guardas e testes de caixa-preta em `repo-audit`** (recomendada) | segue a casa (executável em `scripts/`, guarda de repositório em `repo-audit`); roda no `gate:all`; testa o ponto de entrada | amplia o carimbo do `repo-audit`; JS sem tipagem nos scripts (pequenos, todos os ramos testados) | **65%** |
| B — lógica em `.ts` sob `packages/<x>/src` (catraca 100%) + `.mjs` fino (padrão do `fee-ingest/build.mjs`) | tipagem + cobertura total | exige costura de injeção para `spawn`/TCP; o `ci-pass` passa a depender do *type stripping* do Node 24 | 25% |
| C — pacote novo `packages/gate-tools` | dono próprio e limpo | pacote, `package.json`, `tsconfig`, `vitest.config` para ~150 linhas | 10% |

| Opção (ler YAML nas guardas) | Prós | Contras | Confiança |
|---|---|---|---|
| **A — `yaml@2.9.0` (já no lockfile)** (recomendada) | estrutura exata (`Object.keys(doc.jobs)`); zero download novo | uma `devDependency` declarada | **75%** |
| B — regex sobre o arquivo de 2 espaços | sem dependência | frágil (lista `needs` em fluxo × bloco; comentários) | 20% |
| C — guardas no bloco PyYAML do `check-action-pins.sh` | parser real | só no CI (localmente vira aviso), contraria D4 "checagem nova dentro do `gate:all`" | 5% |

---

## R10 — O `graphify` que avisa (US9, FR-020)

### Fatos [medido nesta máquina, 2026-12-14]
- `graphify` está instalado como **ferramenta do uv**: `C:\Users\…\AppData\Roaming\uv\tools\graphifyy\uv-receipt.toml`
  registra `requirements = [{ name = "graphifyy" }]` e o ponto de entrada `graphify` (de `graphifyy`) em
  `~/.local/bin/graphify.exe`; versão `graphifyy-0.9.119.dist-info`. **Logo o comando de instalação medido é
  `uv tool install graphifyy`** (pacote com dois "y"; o binário é `graphify`). O skill do graphify usa o mesmo comando
  (`uv tool install --upgrade graphifyy`) como caminho preferido.
- `package.json:25–26` chama `graphify` direto (erro cru sem ele); `graph-refresh.sh:20–22` avisa, mas manda rodar
  `pnpm graph:update` — que também precisa do `graphify` (conselho circular) [medido].
- Não existe `README.md` na raiz; `docs/environments.md` reúne o ambiente [medido]. Decisão menor da §4-5, não vetada.

### Decisão
- `scripts/graphify.mjs <args>`: procura `graphify` no PATH; achou → repassa argumentos e código de saída; não achou →
  sai 1 com "o `graphify` não está instalado; a instrução está em docs/environments.md (Ferramentas locais)". Scripts:
  `"graph:update": "node scripts/graphify.mjs update ."`, `"graph:query": "node scripts/graphify.mjs query"`.
- `graph-refresh.sh`: continua não bloqueando; a frase troca "fallback: pnpm graph:update" por "instale o graphify — veja
  docs/environments.md". As mensagens **apontam** para o documento; o comando vive **só** lá (FR-020: um lugar).
- `docs/environments.md` ganha **"Ferramentas locais"** (pt-BR): Docker Desktop (o gate exige; como ligar; o passo a passo
  do travado, hoje só na memória do agente) e `graphify` (`uv tool install graphifyy`, mais `graphify hook install` do
  ADR-0014/0022, citado e não copiado).

| Opção | Prós | Contras | Confiança |
|---|---|---|---|
| **A — wrapper Node que nomeia a ferramenta e aponta o doc** (recomendada) | é o que a FR-020 pede; portátil no `cmd` | um script a mais | **75%** |
| B — wrapper `sh` | casa com `graph-refresh.sh` | `cmd.exe` sem `sh` no PATH (R1) | 15% |
| C — `uvx --from graphifyy graphify …` (instala sob demanda) | some o "não instalado" | contraria a FR-020; versão do `uvx` ≠ versão dos ganchos `post-commit` instalados → dois grafos | 10% |

---

## R11 — Fatiamento e ordem dos commits

**Uma PR** (custo P, um tema; a homologação da spec é "o PR desta fatia") — **75%**. Alternativas recusadas: (B) PR-A
local (US1/2/7/8) + PR-B CI (US3/4/5/6/9) — dobra o ciclo de homologação sem reduzir risco (o que é só do CI se prova no
GitHub de qualquer jeito), 20%; (C) uma PR por US — 9 ciclos para custo P, 5%. Ordem dos commits e marcas vermelho-antes
no `plan.md` §Ordem. Cada commit fica verde no `gate:all` com Docker ligado; as provas que só o GitHub dá exigem a PR
aberta (P2: sem PR não há execução) → **abrir como rascunho cedo**.

## R12 — Riscos medidos e o que fica fora

- `.env` herdado pelo `client` e por `get_settings()` → FT-21 (TB-06b), pendência nominal.
- Composta em `deploy.yml`/`fee-refresh.yml` (`node-version: 24` em `deploy.yml:82`, `fee-refresh.yml:62,108` [medido])
  → FT-10/FT-48 (P4-A), pendência nominal no backlog.
- Um job futuro condicional (ex.: o `motor-vivo` "só de CI" do ADR-0040 `:406`) passará a deixar o `ci-pass` vermelho se
  for `skipped`: é o comportamento decidido (edge case da spec) — a fatia que o criar muda a regra do resumo de forma
  explícita e revisada (ADR-0042 §3).
- Ruleset (CFG-1), TP-01d (FT-03), TB-54d (FT-05), isolamento por teste (FT-05), SHA↔`# vN` (FT-04): fora.

# Quickstart — 021 · Gate e CI honestos (validação executável)

Tudo aqui roda no **Git Bash**, da **raiz do repositório** (o `rtk` engole saída fora da raiz — memória
`windows-toolchain-traps`). Regra de leitura: **nunca** ler o verde de um pipe — sempre `> arquivo 2>&1; echo EXIT: $?`.
As saídas vão para `specs/021-gate-ci-honesto/evidence/` e são citadas no `dod-evidence.md` (FR-023/SC-008).

```bash
EV=specs/021-gate-ci-honesto/evidence; mkdir -p "$EV"; T="${TMPDIR:-/tmp}"
```

"Docker parado" = fechar o Docker Desktop pela bandeja (ou o SSD desligado). "Docker ligado" = `docker ps` responde.

---

## §0 — Medições de base (ANTES de qualquer mudança, no `develop` `0c49584`)

```bash
# Docker LIGADO
(cd backend && uv run pytest --collect-only -q) > "$EV/00-pytest-ids-antes.txt" 2>&1; echo EXIT: $?
(cd backend && uv run pytest -q tests/test_billing_*.py) > "$EV/00-cobranca-antes.txt" 2>&1; echo EXIT: $?
#   linha final: "N passed, M skipped" — é a régua da US8-3
pnpm test           > "$EV/00-pnpm-test-antes.txt"     2>&1; echo EXIT: $?   # hoje = pnpm -r test
pnpm test:coverage  > "$EV/00-test-coverage-antes.txt" 2>&1; echo EXIT: $?   # "Tests N passed"
for i in 1 2 3; do ( time docker ps -q > /dev/null ) 2>&1 | grep real; done > "$EV/00-docker-ps-quente.txt"
#   repetir logo depois de abrir o Docker Desktop (tempo "frio") → "$EV/00-docker-ps-frio.txt"

# Docker PARADO — o vermelho de hoje (vermelho-antes da US1/SC-001 e da US2)
( time pnpm gate:all > "$EV/00-gate-sem-docker-antes.txt" 2>&1; echo EXIT: $? ) 2> "$EV/00-gate-sem-docker-tempo.txt"
#   esperado: ~4 min, "Required test coverage of 82% not reached" (medido em 2026-12-06: 60,32%)
(cd backend && uv run pytest -q tests/test_entitlement_gate.py) > "$EV/00-entitlement-gate-sem-docker.txt" 2>&1; echo EXIT: $?
#   esperado: 1 error (o :143 pede migrated_db sem marca)
```

(O `echo EXIT` dentro do `( time … )` sai no terminal; o tempo vai para o arquivo `…-tempo.txt`.)

## §1 — US1: o gate diz "Docker" em segundos

```bash
# 1.1 Docker PARADO
( time pnpm gate:all > "$EV/11-parado.txt" 2>&1; echo EXIT: $? ) 2> "$EV/11-parado-tempo.txt"
grep -c "Docker" "$EV/11-parado.txt"                                  # ≥ 1
grep -ciE "coverage|cobertura|no-verify|pular" "$EV/11-parado.txt"    # 0
grep -ciE "prettier|Checking formatting|eslint" "$EV/11-parado.txt"   # 0 (nada do gate:fe rodou)
#   esperado: EXIT ≠ 0 (o script sai 1 = PARADO), real ≤ 10 s

# 1.2 Endereço inexistente (o Docker pode estar ligado)
DOCKER_HOST=tcp://127.0.0.1:1 pnpm gate:all > "$EV/12-endereco-inexistente.txt" 2>&1; echo EXIT: $?

# 1.3 TRAVADO simulado: um servidor que aceita a conexão e nunca responde
node -e "require('net').createServer(()=>{}).listen(23750,()=>console.log('mudo em 23750'))" &
MUDO=$!; sleep 1
( time DOCKER_HOST=tcp://127.0.0.1:23750 pnpm gate:all > "$EV/13-travado.txt" 2>&1; echo EXIT: $? ) 2> "$EV/13-travado-tempo.txt"
kill $MUDO
#   esperado: real ≤ 20 s, "TRAVADO", EXIT ≠ 0 — o gate não pendura

# 1.4 Só a metade do servidor, e o push (Docker PARADO)
pnpm gate:be > "$EV/14-gate-be-parado.txt" 2>&1; echo EXIT: $?   # mesma mensagem do 1.1
( time git push > "$EV/14-push-parado.txt" 2>&1; echo EXIT: $? ) 2> "$EV/14-push-parado-tempo.txt"
#   o push é RECUSADO pelo pre-push (nada chega ao remoto). Se passar de 10 s porque o lefthook seguiu
#   para o migration-guard (piped é false por padrão), acrescentar `piped: true` ao pre-push (research R1)
#   e repetir. É também a segunda passada do dono (spec §Homologação).

# 1.5 Docker LIGADO — o custo (SC-002): as duas sondas somadas ≤ 3 s
node scripts/check-docker.mjs; node scripts/check-docker.mjs   # cada uma imprime "Docker respondeu em X s"
pnpm gate:all > "$EV/15-gate-saudavel.txt" 2>&1; echo EXIT: $?  # 0; 1ª linha = a sonda; depois, os passos de hoje
```

O SC-002 é provado pelo tempo que a própria sonda imprime (o único passo acrescentado): o ruído do gate inteiro
(~7 min) é maior que o orçamento de 3 s, então cronometrar o gate todo não provaria nada.

**Mutação 1.6** (prova de que é a sonda que dá o vermelho certo): tirar `node scripts/check-docker.mjs && ` das duas
linhas do `package.json` (sem commit), Docker parado, `pnpm gate:all > "$EV/16-mutacao-sem-sonda.txt" 2>&1`. Esperado:
volta a demorar minutos e a falhar DEPOIS do `gate:fe` — agora com ERRORs "DOCKER INDISPONÍVEL — modo gate" (US2), não
"cobertura". Reverter (`git checkout -- package.json`).

**Caixa-preta no gate**: `pnpm vitest run packages/repo-audit/tests/gate-scripts.test.ts > "$EV/17-caixa-preta.txt" 2>&1`
— cobre PARADO, TRAVADO (`--timeout-ms=1000`) e AUSENTE (`PATH` sem `docker`). Vermelho-antes: rodado antes de existir o
script (falha por arquivo ausente).

## §2 — US2: teste de banco não vira verde pulado

```bash
# 2.1 Docker PARADO, à mão — 0 ERROR (SC-003; hoje: 1)
(cd backend && uv run pytest -q -rs) > "$EV/21-manual-sem-docker.txt" 2>&1; echo EXIT: $?
grep -cE "^ERROR|[0-9]+ error" "$EV/21-manual-sem-docker.txt"   # 0
grep -c "DOCKER INDISPONÍVEL" "$EV/21-manual-sem-docker.txt"     # = nº de testes de banco pulados
#   Se aparecer ERROR: é um teste que usa o banco SEM pedir a fixture (risco 1 do plano) —
#   ele passa a pedir migrated_db; nunca ganha marca de pulo.

# 2.2 Mutação: teste novo SEM marca nenhuma que usa o banco
cat > backend/tests/test_tmp_sem_marca.py <<'EOF'
def test_usa_banco_sem_marca(migrated_db: str) -> None:
    assert migrated_db
EOF
(cd backend && uv run pytest -q -rs tests/test_tmp_sem_marca.py)              > "$EV/22-mutacao-manual.txt" 2>&1; echo EXIT: $?  # SKIPPED
(cd backend && uv run pytest -q -rs --require-db tests/test_tmp_sem_marca.py) > "$EV/22-mutacao-gate.txt"   2>&1; echo EXIT: $?  # ERROR, ≠ 0
rm backend/tests/test_tmp_sem_marca.py

# 2.3 Mutação da guarda: abrir Postgres fora do conftest
printf 'from testcontainers.postgres import PostgresContainer  # noqa\n_ = PostgresContainer\n' > backend/tests/test_tmp_container.py
(cd backend && uv run pytest -q tests/test_suite_infra.py) > "$EV/23-mutacao-container.txt" 2>&1; echo EXIT: $?  # vermelho, nomeia o arquivo
rm backend/tests/test_tmp_container.py

# 2.4 Docker LIGADO — o conjunto antigo é coletado inteiro (SC-005, leitura do plano §Achados 1)
(cd backend && uv run pytest --collect-only -q) > "$EV/24-pytest-ids-depois.txt" 2>&1; echo EXIT: $?
sed 's#^tests/test_billing_#tests/billing/test_billing_#' "$EV/00-pytest-ids-antes.txt" | grep '::' | sort > "$T/a"
grep '::' "$EV/24-pytest-ids-depois.txt" | sort > "$T/b"
comm -23 "$T/a" "$T/b" > "$EV/24-sumiram.txt"   # DEVE ficar vazio
comm -13 "$T/a" "$T/b" > "$EV/24-novos.txt"     # = só os testes novos da fatia, listados no dod-evidence

# 2.5 Modo gate com Docker LIGADO — 0 pulo de banco, só o E6-01 (SC-004)
(cd backend && uv run pytest -q -rs --require-db) > "$EV/25-gate-skips.txt" 2>&1; echo EXIT: $?
grep -E "^SKIPPED" "$EV/25-gate-skips.txt"              # exatamente 1 linha: test_billing_security.py … E6-01
grep -rc --include='*.py' "requires_db" backend/tests | grep -v ':0$'   # vazio
```

## §3 — US3: o gatilho de PR não some sem uma guarda ver

Mutações locais no `.github/workflows/ci.yml` (sem commit), uma de cada vez; cada uma deixa
`pnpm vitest run packages/repo-audit/tests/ci-workflow.test.ts` **vermelho**, nomeando o invariante (contracts §4):

| Mutação | Invariante |
|---|---|
| apagar a linha `pull_request:` | W1 |
| `pull_request:` → `pull_request: { branches: [develop] }` | W1 |
| acrescentar `types: [opened]` sob `pull_request` | W1 |
| `push.branches` ganha `"021-*"` | W2 |
| `push` ganha `tags: ["v*"]` | W2 |

Gravar cada saída em `"$EV/3x-….txt"` e reverter (`git checkout -- .github/workflows/ci.yml`). A prova positiva é o
próprio PR: o CI roda no PR e a página mostra o `CI pass` do commit da ponta (link no `dod-evidence`).

## §4 — US4: o resumo só fica verde se tudo passou

```bash
ok='"result":"success","outputs":{}'
for caso in success failure cancelled skipped; do
  NEEDS_JSON="{\"gate\":{$ok},\"e2e\":{\"result\":\"$caso\",\"outputs\":{}}}" node scripts/ci-verdict.mjs \
      > "$EV/41-verdict-$caso.txt" 2>&1; echo "$caso EXIT: $?"
done
#   esperado: success 0 · failure 1 · cancelled 1 · skipped 1 (e a saída nomeia "e2e (skipped)")
NEEDS_JSON='{}' node scripts/ci-verdict.mjs; echo "vazio EXIT: $?"            # 1
NEEDS_JSON='não é json' node scripts/ci-verdict.mjs; echo "inválido EXIT: $?" # 1
```

- **Vermelho-antes** (SC-006): a primeira versão do script copia a regra de hoje (`failure || cancelled`); o caso
  `skipped` dá EXIT 0 — gravar `"$EV/40-regra-de-hoje-skipped.txt"`; só então a regra muda.
- **Completude (mutação)**: acrescentar ao `ci.yml` um job `extra:` fora do `needs` do `ci-pass` → `ci-workflow.test.ts`
  vermelho (W3) → reverter. Tirar o `if: always()` → vermelho (W4).
- **Execução real** (commit 10 do plano): job `sonda-pulada` com `if: false`, incluído no `needs`. Na página do PR, o
  `CI pass` fica vermelho e o log diz `sonda-pulada (skipped)`. Link no `dod-evidence`; o commit 11 reverte.
  Opcional (vermelho-antes real): o mesmo job antes do commit 6 mostra o `CI pass` de hoje VERDE.

## §5 — US5: a validação YAML não se desliga sozinha no CI

```bash
# Um Python SEM PyYAML, isolado (o Python do sistema pode ter PyYAML; o alias "python3" da loja do Windows atrapalha)
uv venv "$T/sem-yaml" > /dev/null
SEMYAML="$T/sem-yaml/Scripts"; [ -d "$SEMYAML" ] || SEMYAML="$T/sem-yaml/bin"
PATH="$SEMYAML:/usr/bin:/bin" python -c "import yaml" 2>&1 | tail -1      # deve dizer ModuleNotFoundError

PATH="$SEMYAML:/usr/bin:/bin" CI=true sh scripts/check-action-pins.sh > "$EV/51-ci-sem-pyyaml.txt"   2>&1; echo EXIT: $?  # 1 (hoje: 0)
PATH="$SEMYAML:/usr/bin:/bin"         sh scripts/check-action-pins.sh > "$EV/52-local-sem-pyyaml.txt" 2>&1; echo EXIT: $?  # 0 + AVISO
PATH="/usr/bin:/bin" CI=true sh scripts/check-action-pins.sh > "$EV/53-ci-sem-python.txt" 2>&1; echo EXIT: $?          # 1 (hoje: 0)
```

Conferir antes que `/usr/bin` do Git Bash não tem Python (`PATH=/usr/bin:/bin command -v python3 python` → vazio).
Vermelho-antes: as três linhas rodadas com o script do `develop` dão EXIT 0 (gravar `"$EV/50-…antes.txt"`). No CI real, o
log do job `action-pins` termina com `ok - os N arquivos parseiam` (N conta workflows **e** a ação composta).

## §6 — US6: a preparação num lugar só

```bash
# Vermelho-antes: o guarda de hoje é cego para .github/actions/
mkdir -p .github/actions/tmp-cego
printf 'name: x\nruns:\n  using: composite\n  steps:\n    - uses: actions/checkout@v4\n' > .github/actions/tmp-cego/action.yml
sh scripts/check-action-pins.sh > "$EV/61-pins-acao-sem-sha.txt" 2>&1; echo EXIT: $?
#   no develop: EXIT 0 (cego). Depois da fatia: EXIT 1 listando .github/actions/tmp-cego/action.yml
rm -r .github/actions/tmp-cego

grep -cE "node-version|python-version" .github/workflows/ci.yml   # 0 (SC-007; hoje: 8)
pnpm vitest run packages/repo-audit/tests/ci-workflow.test.ts > "$EV/62-um-lugar-so.txt" 2>&1; echo EXIT: $?  # W6/W7 verdes
```

- **Mutação W6**: recolocar `node-version: 24` num job do `ci.yml` → `ci-workflow.test.ts` vermelho → reverter.
- **Execução real** (commit 10): `.nvmrc` = a versão exata local (`node --version | tr -d v`); o log do passo do
  setup-node no CI mostra essa versão (não "a última 24"); o commit 11 reverte para `24`.
- **Mesmos nomes** (FR-015): `gh run view <id-do-develop> --json jobs --jq '.jobs[].name'` e o mesmo na execução final
  do PR → listas idênticas (memória: usar o `--jq` do `gh`; não há `jq`).

## §7 — US7: um jeito de rodar os testes JS

```bash
pnpm test          > "$EV/71-pnpm-test.txt"     2>&1; echo EXIT: $?
pnpm test:coverage > "$EV/72-test-coverage.txt" 2>&1; echo EXIT: $?
grep -E "Tests +[0-9]+" "$EV/71-pnpm-test.txt" "$EV/72-test-coverage.txt"   # mesmo número nos dois
grep -c '"gate":' package.json                                              # 0
```

**A medição que decide qual `testTimeout` sai** (research R7), antes da edição:
1. raiz `testTimeout: 1` → `pnpm vitest run apps/web/src > "$EV/73-raiz-1ms.txt" 2>&1`. Muitos "Test timed out in 1ms"? A
   raiz vale. Nenhum? A raiz é código morto.
2. reverter; `apps/web/vitest.config.ts` `testTimeout: 1` → mesmo comando → `"$EV/74-web-1ms.txt"`.
3. Apagar a declaração MORTA; a mutação `1` na que ficou continua quebrando (prova final de "uma vez, e vale").

## §8 — US8: a pasta da cobrança e as armadilhas

```bash
(cd backend && uv run pytest -q tests/billing) > "$EV/81-cobranca-depois.txt" 2>&1; echo EXIT: $?
tail -1 "$EV/00-cobranca-antes.txt"; tail -1 "$EV/81-cobranca-depois.txt"   # mesmos coletados/passados/pulados

# Mutação: arquivo novo NA pasta recebe o simulador sem editar lista
cat > backend/tests/billing/test_tmp_novo.py <<'EOF'
from tests.mp_stub.stub import MPStub


def test_recebe_o_simulador(mp_stub: MPStub, migrated_db: str) -> None:
    assert isinstance(mp_stub, MPStub)
EOF
(cd backend && uv run pytest -q tests/billing/test_tmp_novo.py) > "$EV/82-novo-na-pasta.txt" 2>&1; echo EXIT: $?  # 0
mv backend/tests/billing/test_tmp_novo.py backend/tests/test_tmp_fora.py
(cd backend && uv run pytest -q tests/test_tmp_fora.py) > "$EV/83-fora-da-pasta.txt" 2>&1; echo EXIT: $?  # ≠0, "mova o arquivo para"
rm backend/tests/test_tmp_fora.py
```

Vermelho-antes (testes de `test_suite_infra.py`, rodados contra o `helpers.py`/`conftest.py` do `develop`):
`seed_grant(…, expires_delta_h=0)` → `expires_at` nulo (vermelho); `P3D_APP_ENV=prod` posto antes do `client` → o app
herda (vermelho). Gravar `"$EV/84-…antes.txt"` e `"$EV/85-…depois.txt"`.

## §9 — US9: ferramentas que avisam

```bash
SEMGRAPH=$(echo "$PATH" | tr ':' '\n' | grep -v '\.local/bin' | paste -sd: -)
PATH="$SEMGRAPH" command -v graphify; echo "achou? $?"              # 1 = fora do PATH
PATH="$SEMGRAPH" pnpm graph:query "gate" > "$EV/91-graph-sem-graphify.txt" 2>&1; echo EXIT: $?
#   develop: erro cru do cmd ("'graphify' não é reconhecido…"). Depois: EXIT 1, nomeia o graphify e aponta
#   docs/environments.md. O comando de instalação aparece SÓ no documento:
grep -rn "uv tool install graphifyy" docs scripts package.json | grep -v "^docs/environments.md"   # vazio
grep -n "migration 0001\|migração 0001" .github/workflows/ci.yml                                     # vazio
```

O `graph-refresh.sh` só age em `develop`; a frase nova é conferida por leitura (não manda mais rodar `pnpm graph:update`).

## §10 — Fechamento

```bash
# Prova por FORMA: nada de produto mudou
git diff --stat develop -- backend/app apps/web/src packages/pricing-core packages/fee-ingest contracts backend/alembic \
    > "$EV/A1-forma.txt"; wc -l < "$EV/A1-forma.txt"     # 0
pnpm gate:all > "$EV/A2-gate-final.txt" 2>&1; echo EXIT: $?   # 0, primeira linha = sonda do Docker
```

- **SC-009**: na ponta final do PR, `gh pr checks <nº>` todo verde, e a execução tem `attempt` 1
  (`gh run view <id> --json attempt --jq .attempt`).
- **SC-008**: o `dod-evidence.md` lista, para cada guarda nova ou alterada (sonda, `--require-db`, guarda do
  `PostgresContainer`, `ci-verdict`, W1–W7, pins em ações, modo CI, timeout único, `mp_stub` por pasta, `seed_grant`,
  `client`, `graphify`), o arquivo do vermelho-antes ou da mutação desta página.
- **Homologação** (CORREÇÃO DECLARADA): a segunda passada do dono é o §1.4 (push com o Docker desligado, ler a mensagem)
  e a página do PR (o `CI pass` da ponta, e o vermelho do commit 10).

# Contratos — 021 · Gate e CI honestos

**Nenhum contrato de produto muda nesta fatia.** Declarado de propósito, para a revisão conferir por FORMA:

| Contrato | Arquivo | Muda? | Como se prova |
|---|---|---|---|
| API HTTP (OpenAPI → Orval) | `contracts/openapi.json` · `apps/web/src/shared/api/generated.ts` | **não** | nenhuma linha de `backend/app/**`; drift-guard verde sem regenerar |
| Motor de preço | `packages/pricing-core/**` | **não** | `git diff develop -- packages` só em `packages/repo-audit/` |
| Esquema do banco | `backend/alembic/**` | **não** | diff vazio |
| Front | `apps/web/src/**` | **não** | diff vazio (só `apps/web/vitest.config.ts` pode mudar — R7) |

Os "contratos" desta fatia são os da **ferramenta**: o que o gate e o CI prometem a quem os lê. Cada um tem guarda ou
teste de caixa-preta (coluna "Guardado por").

---

## §1 — `scripts/check-docker.mjs` (primeiro passo de `gate:all` e `gate:be`)

**Uso**: `node scripts/check-docker.mjs [--timeout-ms=N]` (padrão 10000). Sem outra entrada; lê o ambiente do Docker como
o CLI lê (`DOCKER_HOST`, contexto).

| Saída | Estado | stdout/stderr (pt-BR) |
|---|---|---|
| 0 | OK | `[gate] Docker respondeu em {s} s.` |
| 1 | PARADO | bloco "parado" abaixo |
| 2 | TRAVADO | bloco "travado" abaixo |
| 3 | AUSENTE | bloco "ausente" abaixo |

**Texto** (a linha marcada **[P-1]** depende da resposta do dono; até lá vale a forma da spec):

```
[gate] O Docker não está respondendo. O gate parou aqui, antes de qualquer outro passo.

Por que o gate exige o Docker: os testes de banco do servidor rodam num Postgres de verdade, dentro do
Docker. Sem ele, os testes de banco do servidor — a maior parte da suíte — ficariam sem prova.

Como resolver: abra o Docker Desktop (o disco externo onde ele mora precisa estar ligado), espere cerca
de um minuto até ele ficar pronto e rode o comando de novo.
Passo a passo: docs/environments.md, seção "Ferramentas locais".
```

```
[gate] O Docker não respondeu em {N} s: ele parece TRAVADO (aceita a conexão, mas não atende).
O gate parou aqui, antes de qualquer outro passo.

Como resolver: reinicie o Docker Desktop e rode o comando de novo.
Passo a passo (inclusive quando fechar a janela não basta): docs/environments.md, seção "Ferramentas locais".
```

```
[gate] O comando `docker` não foi encontrado neste computador. O gate parou aqui, antes de qualquer outro passo.
O gate exige o Docker para provar os testes de banco do servidor.
Como instalar: docs/environments.md, seção "Ferramentas locais".
```

**Proibições asseridas** (ausência, não só presença — lição do 014/US4): nenhuma das três mensagens contém `coverage`,
`cobertura`, `--no-verify`, `no-verify`, `pular`. Toda mensagem de falha contém `Docker`/`docker`.

**Orçamentos**: PARADO ≤ 10 s e TRAVADO ≤ 20 s do comando ao fim (com `pnpm gate:all`); OK: as duas sondas somadas ≤ 3 s.

**Guardado por**: `packages/repo-audit/tests/gate-scripts.test.ts` (PARADO via `DOCKER_HOST` para porta fechada;
TRAVADO via servidor TCP que aceita e cala, com `--timeout-ms=1000`; AUSENTE via `PATH` sem `docker`). OK: provado por
toda execução do gate (linha gravada no `dod-evidence`).

## §2 — Suíte do servidor: `--require-db`

| Contrato | Garantia |
|---|---|
| `uv run pytest` (sem a opção) | teste de banco sem Docker → `SKIPPED` com motivo começando por `DOCKER INDISPONÍVEL`; 0 ERROR |
| `uv run pytest --require-db` | teste de banco sem Docker → `ERROR` (setup) com `DOCKER INDISPONÍVEL — modo gate: pular é proibido`; nunca SKIPPED |
| `gate:be` | sempre passa `--require-db` |
| abrir Postgres fora do `conftest.py` | proibido (`test_suite_infra.py`) — use `postgres_isolado` |
| `requires_db` | não existe (import quebra se alguém o trouxer de volta) |
| `mp_stub` fora de `tests/billing/` | falha: `… mp_stub só existe para testes em tests/billing/ — mova o arquivo para lá` |

## §3 — `scripts/ci-verdict.mjs` (a regra do `ci-pass`)

**Entrada**: variável de ambiente `NEEDS_JSON` com o `toJSON(needs)` do GitHub. **Nunca** interpolada no texto do script.

**Saída**: lista `  {job}: {result}` para cada job; última linha `CI pass: verde — as {N} verificações terminaram com
sucesso.` (saída 0) ou `CI pass: VERMELHO — {k} de {N} não terminaram com sucesso: {job} ({result}), …` (saída 1).
Vazio → 1 `nenhuma verificação recebida`. Ausente/inválido → 1 `NEEDS_JSON ausente ou inválido`.

**Regra**: 0 ⇔ `N ≥ 1` e todo `result === "success"`. `skipped` **reprova** (FR-009).

**Guardado por**: `gate-scripts.test.ts` (os 4 resultados + vazio + inválido; vermelho-antes do `skipped`).

## §4 — Invariantes do `.github/workflows/ci.yml`

Guardados por `packages/repo-audit/tests/ci-workflow.test.ts` (no `gate:all`, lendo o YAML com `yaml@2.9.0`):

| # | Invariante | Origem |
|---|---|---|
| W1 | existe `on.pull_request`; sem `branches-ignore`, `paths`, `paths-ignore`, `types`; se tiver `branches`, contém `develop`, `main`, `release` | FR-007, P2 |
| W2 | `on.push.branches` = exatamente `{develop, main, release}`; `on.push` sem `tags` | FR-007, P2; tag não dispara |
| W3 | `needs` do `ci-pass` = todos os ids de `jobs` − `ci-pass` (igualdade de conjuntos) | FR-010 |
| W4 | `ci-pass.if` = `always()` | FR-011 |
| W5 | o passo do `ci-pass` roda `node scripts/ci-verdict.mjs` com `env.NEEDS_JSON` = `${{ toJSON(needs) }}` | FR-009 |
| W6 | nenhuma chave `node-version`/`python-version` no `ci.yml`; nenhum `uses:` de `actions/setup-node`, `astral-sh/setup-uv`, `pnpm/action-setup`, `actions/setup-java` no `ci.yml` | FR-013, SC-007 |
| W7 | a composta usa `node-version-file: .nvmrc` e não declara `python-version` | FR-013 |

O que **não** é asserido, de propósito: a paridade `lefthook.yml` × `ci.yml` (decisão do 006: "parity is by identical
invocation, never asserted by a meta-test", `ci.yml:13–15`).

## §5 — `.github/actions/preparar-ambiente/action.yml`

Inputs (string): `node` = `"true"`, `python` = `"true"`, `java` = `"false"`, `dependencias` = `"true"`. Ordem dos passos:
pnpm → Node (`.nvmrc`, cache pnpm) → Java → uv → `pnpm install --frozen-lockfile` → `uv sync --frozen` (em `backend`).
Toda ação de terceiro dentro dela é fixada por SHA de 40 caracteres (os mesmos SHAs de hoje). Não faz checkout (a ação
local só existe depois dele). Tabela por job em `data-model.md` §4.

**Guardado por**: `scripts/check-action-pins.sh` (pins + YAML, agora também em `.github/actions/**`) e W6/W7.

## §6 — `scripts/check-action-pins.sh` e `scripts/graphify.mjs`

- `check-action-pins.sh`: pins em `.github/workflows/*.yml` + `.github/actions/*/action.y[a]ml`; validação YAML nas duas
  árvores. `CI=true`: falta de python/PyYAML → saída 1 com `ERRO … (modo CI)`. Fora do CI: `AVISO`, saída 0. Tabela em
  `data-model.md` §5.
- `graphify.mjs <args>`: com `graphify` no PATH, repassa argumentos e devolve o código de saída dele. Sem ele: saída 1 e
  `[graph] O graphify não está instalado. A instrução de instalação está em docs/environments.md, seção "Ferramentas
  locais".` A mensagem nomeia a ferramenta e aponta o documento; o comando de instalação vive **só** no documento.
- `graph-refresh.sh` (post-merge): continua saindo 0 sempre; sem `graphify`, imprime o mesmo apontamento (não mais
  "fallback: pnpm graph:update").

**Guardado por**: `gate-scripts.test.ts` (graphify ausente); mutações do quickstart §5/§6 para o script de pins.

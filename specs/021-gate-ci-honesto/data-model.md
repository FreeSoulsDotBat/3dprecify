# Data model — 021 · Gate e CI honestos

Nenhuma entidade de banco, nenhuma migração, nenhum contrato de API. O "modelo" desta fatia são **estados, modos e
configurações** de ferramenta. Fonte das decisões: [research.md](research.md).

## 1. A conferência do Docker — estados

Sonda: `docker ps --quiet`, timeout padrão 10 s (`--timeout-ms=N` só para teste).

| Estado | Como se reconhece (`spawnSync`) | Saída | Exemplo real |
|---|---|---|---|
| **OK** | `status === 0` | 0 + uma linha com o tempo | Docker Desktop pronto; runner do CI |
| **PARADO** | `status !== 0`, sem `error` | 1 | Docker Desktop fechado; SSD desligado; `DOCKER_HOST=tcp://127.0.0.1:1` |
| **TRAVADO** | `error.code === "ETIMEDOUT"` | 2 | estado de 2026-08-28 (`version` responde, `ps` pendura); servidor TCP que aceita e não responde |
| **AUSENTE** | `error.code === "ENOENT"` | 3 | máquina sem o CLI `docker` |

Onde roda: primeiro passo de `gate:all` **e** de `gate:be` (`package.json`). Mensagens em `contracts/README.md` §1.

## 2. A suíte do servidor — modo × Docker → resultado de um teste de banco

"Teste de banco" = pede `migrated_db`, `postgres_url` ou `postgres_isolado` (todas dependem de `docker_disponivel`).

| Modo | Docker | Teste de banco | Teste sem banco | Saída do pytest |
|---|---|---|---|---|
| à mão (`uv run pytest`) | ligado | roda | roda | conforme os testes |
| à mão | desligado | **SKIPPED** "DOCKER INDISPONÍVEL — …" | roda | 0 se os sem banco passam (**0 ERROR**, SC-003) |
| gate (`--require-db`) | ligado | roda | roda | conforme os testes |
| gate | desligado (caiu depois da sonda) | **ERROR** no setup, "DOCKER INDISPONÍVEL — modo gate: pular é proibido" | roda | ≠ 0 |

Único pulo permitido no modo gate com Docker ligado: `test_billing_security.py:308` (E6-01, CFG-5) — SC-004.

### Fixtures (escopo · depende de · faz)

| Fixture | Escopo | Depende de | Faz |
|---|---|---|---|
| `docker_disponivel` | session | `request.config` | decide pular/falhar conforme `--require-db` e `_docker_available()` |
| `postgres_url` | session | `docker_disponivel` | Postgres de testcontainers para a sessão (como hoje) |
| `migrated_db` | session | `postgres_url` | `P3D_DATABASE_URL` + `alembic upgrade head` (como hoje; docstring corrigida) |
| `postgres_isolado` | function | `docker_disponivel` | container próprio por teste (os 3 testes de migração) |
| `client` | function | `monkeypatch` | app `dev` **sem** `P3D_*` do shell (limpa e restaura; `get_settings.cache_clear()`) |
| `mp_stub` (raiz) | function | — | **falha** com "mova o arquivo para tests/billing/" |
| `mp_stub` (`tests/billing/conftest.py`) | function, **autouse** | `migrated_db` se pedido | limpa as 3 tabelas de cobrança + instala o stub (corpo de hoje) |

## 3. O resumo `ci-pass` — tabela-verdade

Entrada: `NEEDS_JSON` = `toJSON(needs)` = `{ "<job>": { "result": "<r>", "outputs": {…} }, … }`.

| Situação | Saída | Mensagem nomeia |
|---|---|---|
| todos `success` (≥ 1 job) | **0** | "as N verificações terminaram com sucesso" |
| algum `failure` | 1 | cada job ≠ success e o resultado |
| algum `cancelled` | 1 | idem |
| algum `skipped` | 1 | idem (**hoje passaria** — `ci.yml:166`) |
| `needs` vazio | 1 | "nenhuma verificação recebida" |
| JSON ausente ou inválido | 1 | "NEEDS_JSON ausente/inválido" |

Invariantes estáticos (guarda no `gate:all`): `needs(ci-pass)` = todos os jobs de `ci.yml` − `ci-pass`; `if: always()`.

## 4. A ação composta `preparar-ambiente` — entradas por job

| Job (id) | `node` | `python` | `java` | `dependencias` | Observação |
|---|---|---|---|---|---|
| `gate` | true | true | false | true | roda `pnpm gate:all` |
| `build` | true | **false** | false | true | |
| `contract-drift` | true | true | false | true | |
| `e2e` | true | true | **true** | true | + `playwright install` no job |
| `migration-guard` | **false** | true | false | true | checkout `fetch-depth: 0` no job |
| `action-pins` | **false** | true | false | **false** | `uv run --no-project --with-requirements …` |
| `ci-pass` | true | **false** | false | **false** | só para `node scripts/ci-verdict.mjs` |
| `docker`, `secret-scan` | — | — | — | — | não usam a composta (só checkout) |

Fontes de versão: Node ← `.nvmrc` (`node-version-file`); pnpm ← `package.json` `packageManager`; Python ← `backend/
pyproject.toml` `requires-python` (setup-uv **sem** `python-version`); Java `21` ← a própria composta (único literal).

## 5. `check-action-pins.sh` — modos

| `CI` | python | PyYAML | Resultado da validação YAML |
|---|---|---|---|
| `true` | ausente | — | **sai 1** "ERRO: sem python … (modo CI)" |
| `true` | presente | ausente | **sai 1** "ERRO: PyYAML ausente … (modo CI)" |
| `true` | presente | presente | valida workflows **e** ações |
| ≠ `true` | ausente ou sem PyYAML | — | AVISO, sai 0 (como hoje) |

Arquivos lidos (pins e YAML): `.github/workflows/*.yml` + `.github/actions/*/action.yml|yaml`. Regra de forma: workflow
tem `jobs`; ação tem `runs.using`.

## 6. Layout da suíte do servidor

```text
backend/tests/
├── conftest.py                  # --require-db, docker_disponivel, postgres_*, migrated_db, client, mp_stub (falha)
├── helpers.py                   # patch_verify, seed_grant(…, expires_delta_h, revoked, source="beta")
├── mp_stub/                     # inalterado
├── billing/
│   ├── __init__.py
│   ├── conftest.py              # mp_stub autouse
│   └── test_billing_{cancel,checkout,grace,play_flag,refund,schema,security,settings,terminus,webhook_unavailable}.py
├── test_suite_infra.py          # guardas da base da suíte
└── test_*.py                    # demais (sem requires_db)
```

`seed_grant`: `expires_at = now + timedelta(hours=h)` se `h is not None` (0 → **agora**); `None` → sem vencimento;
`source` padrão `"beta"` (quem já chama não muda).

## 7. Scripts do `package.json` (depois)

| Script | Valor |
|---|---|
| `test` | `vitest run` |
| `test:coverage` | `vitest run --coverage` (inalterado) |
| `gate:fe` | inalterado |
| `gate:be` | `node scripts/check-docker.mjs && cd backend && uv run ruff check . && uv run ruff format --check . && uv run basedpyright && uv run pytest -q --require-db --cov=app --cov-fail-under=82 && uv run lint-imports` |
| `gate:all` | `node scripts/check-docker.mjs && pnpm gate:fe && pnpm gate:be` |
| `gate` | **removido** |
| `graph:update` | `node scripts/graphify.mjs update .` |
| `graph:query` | `node scripts/graphify.mjs query` |

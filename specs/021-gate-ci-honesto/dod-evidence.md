# DoD Evidence — 021 · Gate e CI honestos (FT-01)

Status: **pronta, com a prova real no CI feita (PR #70, T047/T048); falta só a segunda passada do dono.** A fatia sai em
CORREÇÃO DECLARADA. Todas as saídas citadas estão em `specs/021-gate-ci-honesto/evidence/`. Cada commit abaixo passou
no `pnpm gate:all` com o Docker ligado.

## Commits (ordem do plano)

| # | Commit | US |
|---|---|---|
| 2 | `62e06ef` sonda do Docker | US1 |
| 3 | `68b080f` `--require-db`, fixture, `postgres_isolado`, 69 marcas fora | US2 |
| 4 | `ea8b8f6` cobrança em `tests/billing/` | US8 |
| 5 | `e931345` `seed_grant` e `client` | US8 |
| 6 | `d4d7302` `ci-verdict.mjs`, `ci-workflow.test.ts` W1–W5, `yaml@2.9.0` | US3, US4 |
| 7 | `af1c659` ação composta, pins em ações, modo CI, W6/W7 | US5, US6, US9-5 |
| 8 | `8b1988d` `pnpm test`, um `testTimeout`, sai `gate`, templates | US7, US9-4 |
| 9 | `573f40b` `graphify.mjs`, "Ferramentas locais", backlog | US9 |

## Critérios de sucesso

| SC | Resultado | Evidência |
|---|---|---|
| SC-001 | Docker parado: o gate recusa em **0,77 s** (antes: 4 min 28 s, "82%"). Endereço inexistente: recusa. Travado simulado: **10,6 s**. `lefthook run pre-push` com Docker parado: **3,7 s** e recusa, sem precisar de `piped: true`. Mensagem sem "cobertura/coverage/pular/--no-verify" e sem número | `00-gate-sem-docker-antes.txt` + `-tempo`, `11-parado*.txt`, `12-endereco-inexistente.txt`, `13-travado*.txt`, `14-gate-be-parado.txt`, `14-push-parado*.txt` |
| SC-002 | Cada sonda saudável: **0,1 s** (as duas somam 0,2 s, abaixo de 3 s). `docker ps`: 0,22 s quente, 0,25–0,27 s frio. Gate saudável: 5 min 58 s a 6 min 15 s | `00-docker-ps-quente.txt`, `00-docker-ps-frio.txt`, `15-gate-saudavel*.txt` |
| SC-003 | Sem Docker, à mão: **0 ERROR**, EXIT 0 (189 passam, 456 pulados com "DOCKER INDISPONÍVEL"). Antes: 1 ERROR (`test_entitlement_gate.py:143`) | `00-entitlement-gate-sem-docker.txt`, `21-manual-sem-docker.txt` |
| SC-004 | Modo gate com Docker ligado: **1** pulo, o E6-01 (`billing/test_billing_security.py`). `requires_db`: 0 ocorrências | `25-gate-skips.txt` |
| SC-005 | Os 644 ids de antes são coletados todos (`24-sumiram.txt` vazio). Novos: só os testes da fatia (5 em `test_suite_infra.py`). Cobrança idêntica: 107 coletados, 106 passam, 1 pulado, antes e depois | `00-pytest-ids-antes.txt`, `24-*`, `00-cobranca-antes.txt`, `81-cobranca-depois.txt` |
| SC-006 | `ci-verdict`: success 0, failure 1, cancelled 1, skipped 1 (nomeia `e2e (skipped)`), vazio 1, inválido 1. Regra de hoje dá 0 em `skipped` (vermelho-antes). **No CI real (T047, `8b5f377`):** "CI pass: VERMELHO — 1 de 9 não terminaram com sucesso: sonda-pulada (skipped)" (https://github.com/FreeSoulsDotBat/3dprecify/actions/runs/49406160098) | `40-regra-de-hoje-skipped.txt`, `41-verdict-*.txt` |
| SC-007 | `node-version`/`python-version` no `ci.yml`: **0** (antes: 8); preparação em **1** lugar (a composta). W6/W7 vigiam | `62-um-lugar-so.txt`, `63-mut-node-version-no-ci.txt` |
| SC-008 | Tabela abaixo | — |
| SC-009 | **Feito.** Execução final toda verde, 10/10, sobre `76eb03c` (revert do T047 + T047a): https://github.com/FreeSoulsDotBat/3dprecify/actions/runs/49412951217. Primeira execução (T005, `dd231c6`), também 10/10: https://github.com/FreeSoulsDotBat/3dprecify/actions/runs/49398825025 | CI: "CI pass: verde — as 8 verificações terminaram com sucesso" |

## Vermelho-antes e mutações (SC-008)

| Guarda | Prova | Arquivo |
|---|---|---|
| Sonda do Docker (US1) | teste vermelho com o script ausente (4 de 6 vermelhos) | `17-caixa-preta-vermelho-antes.txt` → `17-caixa-preta.txt` |
| Sonda, mutação | sem a sonda no `gate:be`, volta o ERROR + "Required test coverage of 82% not reached" em 1 min 25 s | `16-mutacao-sem-sonda.txt` |
| `--require-db` / fixture | teste novo com `migrated_db` e sem marca: SKIPPED à mão, ERROR com `--require-db` | `22-mutacao-manual.txt`, `22-mutacao-gate.txt` |
| Guarda do `PostgresContainer` | vermelho antes (3 testes de migração abriam container) e mutação com arquivo extra | `11b-guarda-container-vermelho-antes.txt`, `23-mutacao-container.txt` |
| `mp_stub` por pasta | arquivo novo em `billing/` recebe o stub; fora da pasta reprova com "mova o arquivo para lá" | `82-novo-na-pasta.txt`, `83-fora-da-pasta.txt` |
| `seed_grant(0h)` e `client` | 3 testes vermelhos antes (0 h, `source`, `P3D_*` herdado), verdes depois | `84-base-vermelho-antes.txt`, `85-base-depois.txt` |
| `ci-verdict` | caso `skipped` vermelho contra a regra de hoje (rascunho, não commitado) | `40-regra-de-hoje-skipped.txt` |
| W3 job fora do `needs` | vermelho | `43-mut-job-fora-do-needs.txt` |
| W1 sem `pull_request` / com `paths` | vermelho | `44-mut-sem-pull-request.txt`, `45-mut-pr-paths.txt` |
| W2 `push.tags` | vermelho | `46-mut-push-tags.txt` |
| W4 `if` ≠ `always()` | vermelho | `47-mut-sem-always.txt` |
| W6 `node-version` no `ci.yml` | vermelho | `63-mut-node-version-no-ci.txt` |
| Pins em ações | `uses: actions/checkout@v4` numa ação passava (EXIT 0), agora reprova (EXIT 1); ação sem `runs.using` reprova | `61-pins-acao-sem-sha-antes.txt` → `61-pins-acao-sem-sha.txt`, `61b-acao-sem-runs.txt` |
| Modo CI sem PyYAML / sem python | EXIT 0 antes, EXIT 1 agora; local: AVISO e EXIT 0 | `50-*-antes.txt` → `51`, `53`; `52-local-sem-pyyaml.txt` |
| `testTimeout` | raiz `1 ms`: 2218 passam (declaração morta); `apps/web` `1 ms`: 1006 estouram (declaração viva) | `73-raiz-1ms.txt`, `74-web-1ms.txt` |
| `testTimeout` dos pacotes (achado no push do T048) | antes: com a raiz em `1 ms`, o `pricing-core` passa inteiro, porque roda no padrão de 5 s, e a varredura `band-convergence` estourou os 5 s sob carga. Depois: um só `TEMPO_LIMITE_TESTE_MS` em `vitest.shared.ts`; em `1 ms`, os 4 projetos ficam vermelhos (pricing-core 61, fee-ingest 37, repo-audit 26, web 1001) | `75-tempo-limite-1ms-todos.txt`, `76-pricing-core-antes.txt` |
| `graphify` ausente | erro cru do `cmd` antes; agora EXIT 1 nomeando o `graphify` e o documento | `90-graph-sem-graphify-antes.txt` → `90-graph-sem-graphify.txt`, `91-graphify-caixa-preta.txt` |
| `pnpm test` = `test:coverage` | 194 arquivos e 2218 testes nos dois | `71-pnpm-test.txt`, `72-test-coverage.txt` |

## Contagens

- Servidor: **643 passam + 1 pulado** (644) antes; **648 passam + 1 pulado** (649) depois = +5 de `test_suite_infra.py`.
- JS: 2218 testes na medição do commit 8 (`pnpm test` = `test:coverage`); 2220 no commit 9 (+2 de `graphify.mjs`).
- Cobrança: 107 / 106 / 1 → 107 / 106 / 1.
- Os 69 usos de `requires_db` em 30 arquivos saíram (conferido: 69 e 30).

## Prova por forma (T049)

`git diff --stat develop -- backend/app apps/web/src packages/pricing-core/src packages/fee-ingest/src contracts
backend/alembic .github/workflows/{deploy,fee-refresh,auto-pr}.yml` está **vazio** (`A1-forma.txt`, 0 bytes). Em
`apps/web` só `vitest.config.ts` muda (R7).

## Provas que só o CI dava (T005, T047, T048)

- **T005:** PR #70 em rascunho para `develop`. Primeira execução 10/10 verde (https://github.com/FreeSoulsDotBat/3dprecify/actions/runs/49398825025).
- **`setup-node` lê o `.nvmrc`:** "Resolved .nvmrc as 24" na T005; com o `.nvmrc` temporário em `24.14.0` (T047), "Resolved .nvmrc as 24.14.0" e download dessa versão exata.
- **`action-pins` no modo CI:** imprime "ok - os 5 arquivos parseiam". O PyYAML foi achado, e o recuo `PYTHON=` não foi preciso.
- **`ci-pass` vermelho com um job pulado (T047):** ver SC-006. **Toda verde depois do revert (T048):** ver SC-009.
- **Achado no push do T048 (T047a):** os pacotes rodavam no tempo-limite padrão de 5 s. Corrigido com decisão do dono; ver a linha `testTimeout` dos pacotes e o ADR-0042 §7.

## O que falta (dono)

- Merge da PR #70; o ADR-0042 vira Accepted no gate de merge.
- Segunda passada do dono: empurrar com o Docker desligado e ler a mensagem.

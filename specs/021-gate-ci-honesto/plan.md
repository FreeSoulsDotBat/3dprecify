# Implementation Plan: Gate e CI honestos (FT-01)

**Branch**: `021-gate-ci-honesto` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/021-gate-ci-honesto/spec.md` · brief `docs/product/021-gate-ci-honesto-brief.md`
(§2 evidências, §3 critérios, §4 premissas, §8 decisões do dono P1–P4, 2026-12-14).

**Note**: autor `arquiteto`. Autoridade técnica desta fatia: [research.md](research.md) (R0–R12), que é também o rascunho
do **ADR-0042**. **[medido]** = arquivo:linha lido em 2026-12-14 no branch (= `develop` `0c49584`). Não toca domínio de
preço: executores em `sonnet` bastam (ADR-0022).

## Summary

Fatia de **ferramenta e CI**: vermelho passa a nomear a causa, verde passa a querer dizer "tudo rodou e passou".
(1) `gate:all` e `gate:be` começam por `node scripts/check-docker.mjs`, que sonda `docker ps` com timeout de 10 s e
recusa em segundos dizendo "Docker" (parado, travado ou ausente) — nunca "cobertura", nunca sugerindo pular.
(2) O pulo dos testes de banco sai das 69 marcas `requires_db` e vai para uma fixture de sessão; dentro do gate
(`pytest --require-db`) pular é impossível — vira erro que nomeia o Docker. Três testes de migração que abriam um
Postgres próprio passam a pedir a fixture `postgres_isolado`, e uma guarda impede que outro volte a abrir.
(3) O `ci-pass` passa a exigir `success` de todos (`scripts/ci-verdict.mjs` sobre `toJSON(needs)`), e guardas no
`gate:all` (`packages/repo-audit`) reprovam job fora do resumo, gatilho de PR removido/estreitado e versão digitada no
workflow. (4) A preparação do CI vira a ação composta `.github/actions/preparar-ambiente` (Node do `.nvmrc`, Python do
`requires-python`), vigiada pelo guarda de pins e pela validação YAML, que no CI instala o PyYAML e reprova sem ele.
(5) Arrumação: `pnpm test` = config da raiz, um `testTimeout`, só `gate:all`; testes de cobrança em `tests/billing/`
com o simulador por pasta; `seed_grant(0h)` vence agora; o `client` não herda `P3D_*`; `graphify` ausente avisa e
aponta `docs/environments.md`; template de PR em pt-BR.

## Technical Context

**Language/Version**: Node 24 (`.nvmrc` = `24`, `engines >=24 <25`) para scripts e guardas; Python 3.12 (`requires-python
>=3.12,<3.13`) na suíte do servidor; YAML de GitHub Actions; `sh` POSIX no `check-action-pins.sh`/`graph-refresh.sh`.

**Primary Dependencies**: nenhuma dependência de runtime nova. Desenvolvimento: `yaml@2.9.0` como `devDependency` do
`@3dprecify/repo-audit` (já resolvido no `pnpm-lock.yaml:6489` como transitiva — zero download novo, R9); `pyyaml==6.0.4`
só no job `action-pins`, por `scripts/requirements-ci.txt` (R6). Usa o que existe: vitest 4.1.9, pytest +
testcontainers, lefthook, `actions/setup-node`/`pnpm/action-setup`/`astral-sh/setup-uv`/`actions/setup-java` **nos mesmos
SHAs de hoje** (`ci.yml:21–26, 84`).

**Storage**: N/A (nenhuma migração, nenhuma tabela; o banco de teste continua sendo testcontainers).

**Testing**: vitest (`packages/repo-audit/tests/*`, caixa-preta dos scripts e guardas de workflow) · pytest
(`backend/tests/test_suite_infra.py` e testes vermelho-antes da US8) · execuções reais do CI no PR (ci-pass vermelho com
job pulado; log do Node vindo do `.nvmrc`) · mutações manuais gravadas no `dod-evidence.md`. Sem teste visual: a fatia
não toca tela (Princípio III — a camada "visual" desta fatia é a saída de terminal e a página do PR, lidas pelo dono).

**Target Platform**: Windows 11 + Git Bash/PowerShell (máquina do dono; não há `.npmrc`, então o pnpm roda scripts no
`cmd.exe` [conhecimento, 80%]) e runner `ubuntu-latest` do GitHub.

**Project Type**: monorepo (pnpm workspaces `packages/*` + `apps/web`; `backend/` com uv; `.github/` com Actions).

**Performance Goals**: Docker parado → recusa ≤ 10 s; travado → ≤ 20 s; saudável → a conferência soma ≤ 3 s ao gate
(SC-001/SC-002). Nenhuma mudança no tempo do resto do gate.

**Constraints**: paridade D4 (o mesmo literal `pnpm gate:all` no `lefthook.yml:20` e no `ci.yml:32`); sem `jq`/`bc`; sem
prosa de decisão nova em YAML/`.sh` (FR-022, âncoras `@doc ADR-0042 §n`); P1-A (nenhuma saída oficial sem Docker);
P2 (nenhum gatilho novo; cancelamento como hoje); P3-A; P4-A.

**Scale/Scope**: ~50 arquivos: 1 ADR novo · 3 scripts novos + 2 alterados + 1 requirements · 1 ação composta · `ci.yml` ·
`package.json` · `lefthook.yml` (só se a medição do quickstart §1.4 pedir) · 2 configs vitest · 2 testes novos em
`repo-audit` · `conftest.py` + `billing/conftest.py` + `helpers.py` + `test_suite_infra.py` · 30 arquivos de teste perdem
o import e a marca de pulo (1 a 8 linhas cada); os 10 de cobrança mudam de pasta (9 deles estão entre os 30) · 5
documentos. Custo **P** (backlog FT-01).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **I. Scalability & Quality First** — a fatia escala o processo, não o atalho: a regra do resumo e a preparação comum
      vivem num lugar só e são adotáveis pelos workflows de deploy/tarifas (FT-10/FT-48); o gate fica igual em Windows e
      Ubuntu (Node, não shell). Nenhuma troca de qualidade por conveniência.
- [x] **II. Truth Over Approval** — toda API/ação/biblioteca do plano foi conferida hoje na fonte (GitHub docs:
      `needs.result`, `always()`, filtros de `push`, `pull_request`, limite de 20 jobs; READMEs de setup-node/action-setup/
      setup-uv; docs do uv e do vitest 4; PyPI; registry do npm). O que só a execução prova está marcado **A MEDIR** com
      lugar no quickstart. Premissas erradas da spec/brief listadas abaixo (§Achados na spec), não escondidas.
- [x] **III. Test-First** — cada guarda nova nasce vermelha antes (ou por mutação) e a saída vai para o `dod-evidence`
      (FR-023/SC-008): ver §Ordem (marcas **[VA]**) e quickstart. Sem fórmula de preço. Visual: N/A (sem tela).
- [x] **IV. Server-Side Entitlements** — N/A: nenhuma regra de acesso muda. O `test_billing_security.py` (suíte E6
      "FROZEN") só muda de pasta e perde a marca de pulo — nenhuma asserção é tocada; ele fica mais estrito, não menos.
- [x] **V. Clean Architecture Integrity** — remove duplicação (4 cópias da preparação, 2 `testTimeout`, 2 nomes de gate,
      lista à mão), remove código morto (a declaração de `testTimeout` que não vale — R7), não reimplementa nada. Dívida que
      a fatia encosta e não paga, declarada: `_seed_grant` duplicado em `test_entitlement_gate.py:105–137` (TB-54d → FT-05),
      `.env` herdado (FT-21), prosa antiga do `check-action-pins.sh`/`lefthook.yml` (TP-01d → FT-03).
- [x] **VI. Lean Living Documentation** — o que fica falso é corrigido no lugar: ADR-0013 (frase do pulo) emendado pelo
      ADR-0042; `docs/MAPA_DO_CODIGO.md:298` (caminho que já não existe); template de PR e de evidência. Documento novo:
      só o ADR-0042 e a seção "Ferramentas locais" de `docs/environments.md` (que absorve o que hoje só existe na memória do
      agente sobre o Docker travado).
- [x] **VII. Spec-Driven Flow** — plan após specify/clarify (P1–P4 decididas). Para o `/speckit-analyze`: os pontos de
      redação da spec (§Achados) e a P-1.
- [~] **VIII. No Inference** — **PASS CONDICIONAL.** As decisões de substância são do dono (P1–P4, 2026-12-08/14). As
      FORMAS técnicas que caem nas áreas que o VIII protege — ferramenta de build/gate (script Node, flag `--require-db`,
      ação composta, `yaml` como devDependency, PyYAML por requirements) e convenção de teste (onde moram as guardas, pasta
      `tests/billing/`, fixture `postgres_isolado`) — **não foram inferidas em silêncio**: cada uma está no research com ≥3
      opções e confiança, e consolidada no ADR-0042 (Proposed). **A implementação só começa depois de o dono aprovar essas
      escolhas (P-2)**; o flip para Accepted acontece no gate de merge, como 0032–0034.

**Re-check pós-desenho (Phase 1)**: mantém-se. A única condição aberta é a P-2. Sem violações → Complexity Tracking vazio.

## Project Structure

### Documentation (this feature)

```text
specs/021-gate-ci-honesto/
├── spec.md              # entrada (specify + clarify)
├── plan.md              # este arquivo
├── research.md          # R0–R12: decisões, ≥3 opções cada, confiança (= rascunho do ADR-0042)
├── data-model.md        # estados, modos, tabelas-verdade, entradas da ação composta, layout da pasta
├── quickstart.md        # validação executável + provas de não-vacuidade (antes/depois)
├── contracts/README.md  # códigos de saída e mensagens do gate, regra do ci-pass, invariantes do ci.yml
├── evidence/            # saídas gravadas pelo quickstart (criado na implementação)
├── dod-evidence.md      # criado na implementação
└── tasks.md             # /speckit-tasks (não criado aqui)
```

### Source Code (arquivos exatos que a implementação toca)

```text
# DECISÃO
docs/adr/0042-gate-e-ci-honestos.md                      # NOVO, Proposed — §1–§9 = research R1–R9; emenda ADR-0013

# GATE LOCAL (US1, US7, US9)
package.json                                             # gate:all/gate:be começam pela sonda; --require-db; test = vitest run;
                                                         # sai "gate"; graph:* pelo wrapper
scripts/check-docker.mjs                                 # NOVO — sonda `docker ps`, timeout 10 s, 4 estados (contracts §1)
scripts/graphify.mjs                                     # NOVO — repassa ao graphify ou avisa (contracts §6)
scripts/graph-refresh.sh                                 # :21 a frase do conselho (não-circular); segue não bloqueando
lefthook.yml                                             # SÓ se a medição do quickstart §1.4 pedir: `piped: true` no pre-push
vitest.config.ts · apps/web/vitest.config.ts             # sai a declaração de testTimeout que a medição provar morta (R7)

# SUÍTE DO SERVIDOR (US2, US8)
backend/tests/conftest.py                                # pytest_addoption(--require-db); docker_disponivel; postgres_isolado;
                                                         # sai requires_db e _BILLING_TEST_MODULES; mp_stub raiz que falha;
                                                         # client sem P3D_*; docstring do migrated_db
backend/tests/billing/__init__.py                        # NOVO
backend/tests/billing/conftest.py                        # NOVO — mp_stub autouse da pasta
backend/tests/billing/test_billing_*.py (10)             # git mv; 9 perdem import + pytestmark/decorador
backend/tests/helpers.py                                 # seed_grant: `is not None` + source=
backend/tests/test_suite_infra.py                        # NOVO — PostgresContainer só em conftest; seed_grant 0h; client env;
                                                         # mp_stub fora da pasta falha com o conserto
backend/tests/test_*.py (21 fora da cobrança)            # perdem import + pytestmark/decoradores (lista no research R2),
                                                         # incluindo test_entitlement_gate.py (:143 perde migrated_db) e
                                                         # test_migrations.py · test_migration_0008.py · test_migration_0009.py
                                                         # (passam a pedir postgres_isolado)
backend/tests/test_discount_parity_mirror.py             # :16 a menção em prosa a requires_db

# CI (US3, US4, US5, US6, US9-5)
.github/actions/preparar-ambiente/action.yml             # NOVO — composta (inputs node/python/java/dependencias)
.github/workflows/ci.yml                                 # jobs usam a composta; ci-pass novo; comentário do e2e "até a última
                                                         # migração"; âncoras @doc ADR-0042
scripts/ci-verdict.mjs                                   # NOVO — regra do ci-pass (contracts §3)
scripts/check-action-pins.sh                             # lê .github/actions/**; modo CI estrito; contagem; validação de ação
scripts/requirements-ci.txt                              # NOVO — pyyaml==6.0.4

# GUARDAS (rodam no gate:all)
packages/repo-audit/package.json                         # + devDependency yaml 2.9.0
packages/repo-audit/tsconfig.json                        # comentário do carimbo do pacote (R9)
packages/repo-audit/tests/ci-workflow.test.ts            # NOVO — gatilho PR/push, completude + always(), "um lugar só"
packages/repo-audit/tests/gate-scripts.test.ts           # NOVO — caixa-preta de check-docker/ci-verdict/graphify
pnpm-lock.yaml                                           # importer do repo-audit ganha yaml (pacote já resolvido)

# TEXTOS (US3-4, US7-3, US9)
docs/environments.md                                     # "Ferramentas locais" (Docker, graphify) + regra "só por PR com CI verde"
.github/pull_request_template.md                         # pt-BR, `pnpm gate:all`
docs/templates/dod-evidence.md                           # `pnpm gate:all` numa linha
docs/MAPA_DO_CODIGO.md                                   # :298 caminho de teste de cobrança
docs/homologacao/tecnica/familias-e-backlog.md           # pendências nominais: FT-10/FT-48 (adotar a composta), FT-21 (.env)
```

**NÃO tocados (prova por forma, quickstart §10)**: `backend/app/**` · `apps/web/src/**` · `packages/*/src/**` ·
`contracts/**` · `backend/alembic/**` · `.github/workflows/{deploy,fee-refresh,auto-pr}.yml` · `lefthook.yml` (salvo §1.4)
· specs antigas. `CLAUDE.md` e `docs/token-ledger.md`: do coordenador.

**Structure Decision**: monorepo existente, sem pacote novo. Executáveis de ferramenta em `scripts/` (padrão da casa);
guardas de repositório em `packages/repo-audit` (carimbo ampliado, R9); preparação de CI em `.github/actions/`; testes de
cobrança em `backend/tests/billing/`.

## Ordem dos commits (uma PR — research R11)

Cada commit verde no `gate:all` com Docker ligado. **[VA]** = vermelho-antes gravado (ou mutação) antes do verde.
Pushes precisam de autorização do dono; o mínimo é 4 (abrir rascunho · CI completo · evidência temporária · reversão).

| # | Commit | US | Prova |
|---|---|---|---|
| 0 | **Medições de base** (sem commit de código): contagens pytest/vitest com Docker; cobrança coletados/passados/pulados; `docker ps` frio/quente; gate de hoje com Docker parado (~4 min, "82%") | — | quickstart §0 |
| 1 | `docs/adr/0042-…` (Proposed) | — | — |
| 2 | `check-docker.mjs` + `gate-scripts.test.ts` (parte Docker) + `package.json` (sonda nos dois gates) | US1 | **[VA]** teste vermelho (script ausente); saídas parado/endereço inexistente/travado simulado; mutação: sem a sonda o vermelho volta a ser outro |
| 3 | `conftest.py` (`--require-db`, `docker_disponivel`, `postgres_isolado`), 69 marcas fora, 3 testes de migração, `:143`, `test_suite_infra.py` (guarda do `PostgresContainer`), `--require-db` no `gate:be` | US2 | **[VA]** sem Docker: ERROR do `:143` hoje; mutação: teste novo com `migrated_db` sem marca → SKIPPED à mão / ERROR com `--require-db`; mutação do `PostgresContainer` fora do conftest; conjunto coletado com Docker igual |
| 4 | `git mv` dos 10 → `tests/billing/` + `billing/conftest.py` + `mp_stub` raiz que falha | US8-1/2/3 | contagens da cobrança iguais; mutação: arquivo novo na pasta recebe o stub; teste fora da pasta falha com o conserto |
| 5 | `seed_grant` (`is not None`, `source=`), `client` sem `P3D_*`, docstrings em pt-BR | US8-4/5/6/7 | **[VA]** os dois testes vermelhos hoje |
| 6 | `ci-verdict.mjs` + testes dos 4 estados + `ci.yml` `ci-pass` + `ci-workflow.test.ts` (gatilho + completude) + `yaml` devDep | US3, US4 | **[VA]** caso `skipped` vermelho contra a regra de hoje; mutações: job fora do `needs`, `pull_request` removido/estreitado |
| 7 | composta + `ci.yml` refatorado + `check-action-pins.sh` (ações, modo CI, contagem) + `requirements-ci.txt` + guarda "um lugar só" + comentário do e2e | US5, US6, US9-5 | **[VA]** `uses:` sem SHA em `.github/actions/` passa hoje; modo CI sem PyYAML sai 0 hoje |
| 8 | `vitest` (`test`, timeout único), sai `gate`, template de PR pt-BR, `dod-evidence` template | US7, US9-4 | mutação do timeout (decide qual declaração sai) |
| 9 | `graphify.mjs` + `graph:*` + `graph-refresh.sh` + `docs/environments.md` + `MAPA_DO_CODIGO` + backlog | US3-4, US9 | **[VA]** sem `graphify` no PATH: erro cru hoje |
| 10 | **temporário**: job `sonda-pulada` com `if: false` (no `needs`) + `.nvmrc` com a versão exata local | US4, US6 | execução real: `ci-pass` vermelho nomeando `sonda-pulada (skipped)`; log do setup-node com a versão do `.nvmrc` |
| 11 | reverte o 10 | — | execução final toda verde (SC-009) |
| 12 | `dod-evidence.md` (+ `evidence/`) | — | — |

Abrir a PR como **rascunho logo depois do commit 1** (o CI só roda em PR — P2). Opcional, se o dono quiser o
vermelho-antes REAL do resumo: um commit temporário com o job `if: false` **antes** do 6 mostra o `ci-pass` de hoje verde
com um job pulado (+1 execução).

## Riscos

| # | Risco | Mitigação | Confiança |
|---|---|---|---|
| 1 | Teste de banco que não pede fixture e só passa por ordem de sessão vira ERROR sem Docker (SC-003) | medir sem Docker depois do commit 3 (quickstart §2.1); cada caso passa a pedir `migrated_db` | 70% de existir ≥1 |
| 2 | As duas sondas saudáveis somarem > 3 s (Docker Desktop frio) | medição §0; recuo decidido (R1): uma sonda + `gate:be:corpo` | 75% de caber |
| 3 | Push com Docker parado passar de 10 s porque o lefthook segue para o `migration-guard` (`fetch`) | medição §1.4; `piped: true` | 70% de caber sem mexer |
| 4 | `uv run --no-project --with-requirements` não pôr o `python3` com PyYAML no PATH do `sh` | primeira execução do CI mostra; recuo `PYTHON=` (R6) | 80% |
| 5 | Os 4 módulos de cobrança antes fora da lista mudarem de resultado com limpeza + stub | contagens §8 antes/depois; se mudar, investigar antes de seguir (não ajustar o teste para passar) | 80% inofensivo |
| 6 | `docker ps` travar por outro motivo no runner do CI | timeout de 10 s dá vermelho nomeado, nunca pendura | 90% |
| 7 | Evidência real no CI exige pushes com vermelho de propósito | commits 10/11 isolados; o head final é verde (SC-009 vale para a ponta) | — |

## Achados na spec (para o `/speckit-analyze`)

1. **SC-005 contradiz a própria fatia**: "número de testes coletados idêntico antes e depois" — mas a fatia **cria**
   testes (guardas em `repo-audit`, `test_suite_infra.py`, vermelho-antes da US8). Leitura correta: *o conjunto de
   testes que já existiam é coletado inteiro* (nenhum some na troca; os da cobrança mudam só de caminho) *e os novos
   somam-se, listados*. O quickstart §2.4 mede assim (conjunto de ids, não só o número).
2. **US1-1 cita "~27%"** na mensagem: número que envelhece (FR-021/US9 pedem textos sem número que envelhece) e que vem de
   uma medição de 2026-12-05 sobre o comportamento que a própria fatia muda → **P-1**.
3. **US2-4/FR-005 "falha"**: o pytest relata erro dentro de fixture como **ERROR** (setup), não FAILED. Vermelho, não pulo —
   atende a intenção; só a palavra.
4. **TB-54a não cobria tudo**: três testes de migração abrem `PostgresContainer` no corpo (`test_migrations.py:68–77`,
   `test_migration_0008.py:269–276`, `test_migration_0009.py:295–300`); sem a fixture `postgres_isolado` eles virariam
   ERROR sem Docker. Incluído no desenho (R2).
5. **FR-022 "DEC ou ADR"**: DEC é inviável nesta fatia (o guarda de órfão só lê código de produção, e nada da FT-01 está
   lá) → ADR-0042 (R0). E a fatia **revoga** a frase do pulo do ADR-0013 `:45–48/:54–55`, que a spec não cita.
6. **US3-1 "roda no commit da ponta do PR"**: o `pull_request` testa o commit de **merge** (`refs/pull/N/merge`) e publica o
   status no SHA da ponta [verificado]. Certo para a revisão; registrado para a FT-10 (veredito por SHA exato).
7. **Edge cases "push de tag" e "execução dupla"**: o primeiro já não acontece hoje (filtro só de `branches`
   [verificado]); o segundo não acontece mais para branch de trabalho — só no PR de promoção cuja cabeça é branch oficial,
   e lá as duas execuções provam árvores diferentes. Nada a mudar; a guarda do gatilho mantém os dois verdadeiros (R4).
8. **Brief §3 US7-2** supôs que a declaração viva do `testTimeout` é a da raiz; o comentário medido e a doc do vitest 4
   dizem o contrário. A medição decide (R7); a FR-016 é atendida nos dois casos.
9. **US8-1 "receber o simulador"** muda o comportamento de 4 módulos que não estavam na lista (`schema`, `play_flag`,
   `webhook_unavailable` passam a ter limpeza + stub; `settings` não usa banco). Previsto inofensivo; a US8-3 (contagens
   iguais) é a prova.
10. **`docs/MAPA_DO_CODIGO.md:298`** cita `tests/test_billing_webhook.py`, que não existe — corrigido junto.

## Perguntas ao dono

**P-1 — A mensagem do Docker deve dizer "~27%"?**

*O que está em jogo, sem jargão.* A spec pede que a mensagem explique por que o gate exige o Docker, "sem ele só ~27% da
suíte do servidor seria provada". O número veio de uma medição de 05/12 (176 de 643 testes). Ele envelhece a cada teste
novo — e esta própria fatia o muda: testes que hoje são pulados em bloco sem Docker passam a rodar. A mesma spec pede, na
US9, que os textos não citem números que envelhecem.
- **(A) Manter "~27%"** como está na spec. *Implicação*: a frase fica falsa em silêncio com o tempo; ninguém a recalcula.
- **(B) Sem número**: "sem ele, todos os testes de banco do servidor — a maior parte da suíte — ficariam sem prova".
  *Implicação*: diz o mesmo e não envelhece; perde a força de um número.
- **(C) Número com data**: "sem ele, só ~27% da suíte do servidor seria provada (medido em 05/12/2026)". *Implicação*:
  honesto sobre a idade, mas continua envelhecendo e exige alguém para atualizar.
- **Recomendo (B), 70%.** Até a resposta, a implementação segue a spec (A).

**P-2 — Aprovar as escolhas de ferramenta do ADR-0042 (Princípio VIII).**

*O que está em jogo.* O "o quê" você já decidiu (P1–P4). O "como" mexe em ferramenta de build e convenção de teste, que o
Princípio VIII manda decidir com você. O research traz cada uma com três opções; as recomendadas, em uma linha cada:
1. A conferência do Docker é um script Node (`scripts/check-docker.mjs`) — funciona igual no seu Windows e no GitHub.
2. O "modo gate" é um flag do pytest, `--require-db`, escrito no comando do `gate:be`.
3. Os três testes de migração que sobem banco próprio passam a pedir uma fixture `postgres_isolado`, e uma guarda proíbe
   abrir banco fora do `conftest.py`.
4. A regra do resumo do CI vira `scripts/ci-verdict.mjs`, testada nos quatro resultados.
5. As guardas de workflow e os testes dos scripts moram em `packages/repo-audit` (que passa a guardar também as
   ferramentas do gate), lendo o YAML com a biblioteca `yaml` — que já está no projeto como dependência indireta.
6. A preparação do CI é uma ação composta `.github/actions/preparar-ambiente`.
7. O PyYAML do CI vem de `scripts/requirements-ci.txt` (`pyyaml==6.0.4`).
8. Os testes de cobrança vão para `backend/tests/billing/`.
- **(A) Aprovar as 8 como recomendadas** — a implementação começa; o ADR flipa para Accepted no merge. **Recomendo, 80%.**
- **(B) Aprovar com trocas** — diga o número e a opção (as alternativas estão em research R1–R10).
- **(C) Rever item a item numa conversa** antes das tasks.

## Decisões do dono (2026-12-14)

- **P-1 → (B)**: a mensagem do Docker não cita número ("sem ele, os testes de banco do servidor — a maior parte da
  suíte — ficariam sem prova"). Aplicado na spec (US1-1, Clarifications) e em `contracts/README.md` §1.
- **P-2 → (A)**: as 8 escolhas de ferramenta aprovadas como recomendadas ("concordo, siga"), depois de ler o ADR-0042
  (`docs/adr/0042-gate-e-ci-honestos.md`, Proposed; flip para Accepted no merge). A condição do Princípio VIII está
  satisfeita.

## Complexity Tracking

Sem violações do Constitution Check — nada a justificar (a condição do VIII é a P-2, não uma violação).

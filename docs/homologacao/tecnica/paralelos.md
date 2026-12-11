# Homologação técnica — aba 3: Paralelos (infraestrutura, CI/CD, pacotes, scripts, configuração da raiz)

**Aberta em**: 2026-12-06 · **Estado da aba**: FECHADA em 2026-12-07 (leitura completa, TP-01 a TP-20 + Fechamento; TP-19/20 = lacunas de cobertura) · Regras: [README](README.md)

**Medido sobre**: branch `019-polish`, HEAD `beb7031`.

**Pendências herdadas da aba Backend** (registradas lá, conferir aqui):
- TB-04a / TB-07a — o deploy não leva o env de produção nem roda as migrações (`.github/workflows/deploy.yml`).
- `scripts/check-migrations.sh` — conferir o que ele de fato garante.
- TB-05a — dependências paradas desde julho; falta auditoria de dependências.
- O fee-refresh (`.github/workflows/fee-refresh.yml`) parado desde setembro (a Amazon mudou o formato).
- TB-54b — sem Docker, o gate local prova 27% da suíte (176 passam, 467 pulam, 1 erro).

## Progresso da leitura

| Data | Arquivo(s) | Pontos gerados |
|---|---|---|
| 2026-12-06 | `package.json` + `pnpm-workspace.yaml` + `lefthook.yml` | TP-01 (sem Docker o push fica vermelho por "cobertura", dois jeitos de rodar os testes JS, `graphify` fora dos manifestos, decisão em YAML fora do guarda). Ordem combinada da aba: raiz → CI/CD → ambiente local → contratos → pacotes |
| 2026-12-06 | `eslint.config.mjs` + `.dependency-cruiser.cjs` + `vitest.config.ts` + `tsconfig.base.json` + `prettier.config.mjs` + `.gitattributes` + `.gitignore` + `.prettierignore` (**raiz fechada**) | TP-02 (lição do T-07 em 2 de 4 ferramentas, `noUncheckedIndexedAccess` desligado, camadas do FSD escritas duas vezes, catraca de tamanho parada) |
| 2026-12-06 | `.github/workflows/ci.yml` + `scripts/check-action-pins.sh` + `.github/CODEOWNERS` + `.github/pull_request_template.md` | TP-03 (70 commits sem CI, `ci-pass` aceita `skipped`, validação de YAML que se desliga sozinha, preparação copiada quatro vezes) |
| 2026-12-06 | `.github/workflows/deploy.yml` + `scripts/check-migrations.sh` | TP-04 (TB-04a/TB-07a confirmados e o `--set-env-vars` apaga o remendo, deploy sem ligação com CI verde, chave JSON no Hosting, ordem sem volta) + anexos no TB-04a e TB-07a |
| 2026-12-06 | `.github/workflows/fee-refresh.yml` + `auto-pr.yml` + `scripts/graph-refresh.sh` (**CI/CD fechado**) | TP-05 (**laço de tarifas falhou set/out/nov e foi desligado pelo GitHub; o arquivo diz que não roda e promete um aviso que não existe**; PR do bot sem CI; gatilhos mortos; idempotência só no mesmo dia) |
| 2026-12-06 | `docker-compose.yml` + `firebase.json` + `.firebaserc` + `.mcp.json` (+ `firebase.e2e-local.json`, local) (**ambiente local fechado**) | TP-06 (redirects sem nada que os exerça, Hosting sem cabeçalhos, `firebase deploy` sem argumento mira o UAT real) |
| 2026-12-06 | `contracts/openapi.json` + `contracts/discount-parity.json` (**contratos fechados**) | TP-07 (contrato em dia, medido; geração depende do ambiente de quem gera; mudança não commitada no `orval.config.ts` mira o guarda do contrato) |
| 2026-12-06 | `packages/pricing-core/src/{rounding,errors,model-version,index}.ts` + `package.json`/`tsconfig.json`/`vitest.config.ts` | TP-08 (rótulo da fórmula preso à versão do pacote — bump sem diferença medida; "fonte única" do arredondamento reescrita no front; "zero-dependency" e `@types/node` de outra versão). Ordem do pacote: fundação → peça → canais → kit/orçamento → testes |
| 2026-12-06 | `packages/pricing-core/src/{calculator,channel-slot}.ts` | TP-09 (**isolamento por slot quebra com erro de forma; erro do motor em inglês na tela e gravado**; entrada finita com resultado absurdo ou erro cru; outro custo sem nome passa) |
| 2026-12-06 | `packages/pricing-core/src/channels.ts` | TP-10 (**o motor não valida os valores da faixa: divisão por zero, líquido negativo sem erro**; faixas sobrepostas — a ordem decide o preço; float no meio do Decimal; docstring do algoritmo antigo) |
| 2026-12-06 | `packages/pricing-core/src/{bom,quote}.ts` | TP-11 (**o preço do kit num marketplace pode ser o de uma peça só, e o Histórico grava "1 de 1 peças"**; nome só com espaços passa; duas línguas no mesmo motor) |
| 2026-12-06 | `packages/pricing-core/tests/` (por estrutura) + `__fixtures__/` (**`pricing-core` fechado**) | TP-12 (nenhum achado medido do TP-09 ao TP-11 tem teste, README parado na 1ª fatia) + anexo no TP-11a |
| 2026-12-06 | `packages/fee-ingest/src/{verdict,inert-fields,exemption,guardrails}.ts` (+ testes) | TP-13 (dispensa de revisão decidida e sem executor; NUL no `slice.ts`; `zod` declarado e não usado; trava genérica presa à Amazon) + TP-10b respondido + anexo no TP-05a. Blocos do pacote: (a) contrato → (b) Amazon → (c) composição → (d) diff e PR → (e) auditorias |
| 2026-12-06 | `packages/fee-ingest/src/{amazon-parse,amazon-to-catalog,amazon-collector}.ts` + `build-amazon.mjs` | TP-14 (**a causa do laço parado: contradição rótulo × `generatedAt` em todo mês sem mudança de tarifa; página servida em inglês; falha de leitura sem veredito**) + anexo no TP-05a |
| 2026-12-06 | `packages/fee-ingest/src/{slice,compose,seed-projection}.ts` + `build.mjs` | TP-15 (o único leitor da dispensa lê o campo errado; vereditos do disco sem validação derrubam a composição) + anexos no TP-14a e TP-13b |
| 2026-12-06 | `packages/fee-ingest/src/{catalog-diff,refresh,pr-body,pr-artifacts}.ts` | TP-16 (dois corpos de PR e dois classificadores, um de cada calculado e descartado; o `noNews` copiado; prova de vida impossível; proteção afirmada e negada em dois arquivos) + anexo no TP-05a |
| 2026-12-07 | `packages/fee-ingest/src/{catalog-artifact.artifact,workflow-audit}.test.ts` + suíte (**`fee-ingest` fechado**) | TP-17 (teste que obriga o comentário falso; "tautologia útil" vazia; escreve antes de validar; nenhuma suíte vê o TP-14a) + anexos no TP-05a e TP-14a |
| 2026-12-07 | `packages/repo-audit/` (`scan.ts`, `comment-density.test.ts`, `doc-anchors.test.ts`, baseline) (**pacotes fechados; leitura da aba concluída**) | TP-18 (docstring Python invisível ao guarda — 1489 linhas, 81 acima do teto; árvores e extensões à mão; catraca que só aperta à mão) |
| 2026-12-07 | **Fechamento da aba** | 18 TP, 76 subpontos; candidatas, decisões, primeiro deploy, pendências herdadas e famílias (seção abaixo) |
| 2026-12-07 | `packages/fee-ingest/src/*.test.ts` (os 11 colocados, por estrutura) + `tsconfig.json` (lacuna de cobertura) | TP-19 (`tsconfig` não confere os `.mjs`; os defeitos do laço sem teste; títulos de teste com os nomes antigos) |
| 2026-12-07 | dependências JS (`pnpm audit`, `pnpm audit --prod`, `pnpm outdated -r`) (lacuna de cobertura) | TP-20 (17 críticos/93 altos no total, 2 críticos/13 altos em produção; 41 atrasados, 9 MAJOR; boa parte corrige dentro da faixa) — **cobertura do código fechada** |

## Fechamento da leitura (2026-12-07)

**Origem**: leitura completa da aba (TP-01 a TP-18, 76 subpontos), por decisão do dono. Esta seção só aponta: o
texto de cada ponto está no TP.

**1. Candidatas a OBRIGATÓRIA (8)**

| Assunto | Pontos |
|---|---|
| O laço de tarifas | TP-05a (falhou set/out/nov e foi desligado pelo GitHub; o arquivo diz que não roda e promete um aviso que não existe), TP-14a (falha por construção em todo mês sem mudança de tarifa), TP-14c (falha de leitura sem veredito; o motivo some no log) |
| O motor de preço (`pricing-core`) | TP-09a (erro de forma num slot derruba a calculadora inteira), TP-10a (valores da faixa sem validação: divisão por zero, líquido negativo sem erro), TP-09b (erro do motor em inglês na tela, gravado no snapshot) |
| O que o vendedor vê | TP-11a (preço do kit num marketplace = preço de uma peça só; o Histórico grava "1 de 1") |

**2. Esperam decisão do dono**: TP-03a (70 commits sem CI: abrir PR ou disparar o CI em todo push), TP-07b (a mudança
não commitada no `orval.config.ts`), TP-08a (separar o rótulo da fórmula da versão do pacote), TP-14b (página em
inglês: forçar português ou ensinar inglês), TP-13a + TP-16a (retirar a máquina sem executor: dispensa, corpo de PR e
classificador do 014).

**3. Antes do primeiro deploy** (somam-se ao TB-04a e TB-07a): TP-04a (`--set-env-vars` apaga o remendo do console),
TP-04b (nada liga o deploy a um commit verde), TP-04c (chave JSON no Hosting), TP-04d (sem volta e sem conferência),
TP-06b (Hosting sem cabeçalhos), TP-06c (`firebase deploy` sem argumento mira o UAT).

**4. Pendências herdadas da aba Backend**: deploy e migrações (TP-04), `check-migrations.sh` (TP-04, ativo de verdade),
fee-refresh (TP-05, TP-14, TP-16, TP-17, com a causa medida), gate sem Docker (TP-01a). **Dependências: só em parte**
— o backend no TB-05a e o `@types/node` 26 no TP-08c; as dependências JS foram auditadas depois, no TP-20
(corrigido em 2026-12-07, na conferência de cobertura, item 6).

**5. Famílias (ponteiros)**

| Família | Pontos |
|---|---|
| Afirmação que envelheceu e ninguém viu (comentário, docstring, teste) | TP-05a, TP-13 (`verdict.ts`), TP-16d, TP-17a, TP-02d, TP-12b |
| Lição aplicada a uma cópia só (C11) | TP-02a, TP-09d, TP-10a, TP-13b, TP-16b |
| Guarda que passa calado sem a própria ferramenta | TP-03c, TP-04e, TP-17b |
| Lista à mão | TP-02c, TP-16e, TP-18b |
| Suíte verde, programa quebrado | TP-12a, TP-17d |
| Catraca que não aperta | TP-02d, TP-18c |
| Decisão fora do alcance do guarda (YAML, `.sh`, `.mjs`, docstring Python) | TP-01d, TP-18a |

**6. Cobertura da leitura (conferida em 2026-12-07, a pedido do dono)**: os 787 arquivos versionados de código e
configuração (`apps/`, `backend/`, `packages/`, `.github/`, `scripts/`, `contracts/` e a raiz) foram cruzados com o
texto das três abas (`frontend.md`, `backend.md`, `paralelos.md`).
- **Lidos por grupo, sem nome por arquivo** (cobertos): os 53 arquivos de `apps/web/tests/e2e/` e os 12 de
  `apps/web/tests/homologacao/` (TF-43 a TF-55); os 19 testes do `pricing-core` (TP-12, por estrutura).
- **Lacunas — FECHADAS em 2026-12-07** (TP-19 e TP-20; o item 4 continua valendo como registro do que faltava):
  - os 11 testes colocados do `fee-ingest` (`amazon-collector.artifact`, `amazon-parse`, `artifact-fixed-point.artifact`,
    `exemption`, `inert-fields`, `pr-artifacts`, `pr-body`, `seed-projection.artifact`, `slice-exhaustive.artifact`,
    `slice.artifact`, `verdict`; 1980 linhas) — vistos só pelo nome e pelo cabeçalho, e executados (273 verdes, TP-17);
  - `packages/fee-ingest/tsconfig.json` (741 bytes);
  - `pnpm-lock.yaml` (gerado) e a auditoria das dependências JS (item 4).
- **Fora do escopo das três abas** (não é código; decidir se entra): `docs/` (612 arquivos), `specs/` (668),
  `.specify/` (27), `.claude/` (23 — agentes, skills e o `settings.json`, que é configuração que executa),
  `CLAUDE.md`, `AUDITORIA.md`, `PLANO-CORRECAO.md`. Não versionados: a pasta `homologação/` da raiz (1,2 MB, TP-02e) e
  `docs/REENTRADA-2026-11.md`.

## Pontos

### TP-01 — `package.json` + `pnpm-workspace.yaml` + `lefthook.yml`: como o gate roda · PRIORIZADO

**Origem**: leitura dos três arquivos (112 linhas), conferidos contra `apps/web/vitest.config.ts`,
`packages/*/package.json` e `packages/repo-audit/tests/scan.ts`; o `gate:be` **executado** sem Docker com o comando
literal do gate (`pytest -q --cov=app --cov-fail-under=82`), 2026-12-06.

**Como está** (para não redescobrir):
- pnpm 11.0.8, Node `>=24 <25` (igual ao `.nvmrc`). `gate:all` = `gate:fe` (prettier → eslint → depcruise →
  typecheck → vitest com cobertura na raiz) `&&` `gate:be` (ruff → ruff format → basedpyright → pytest com piso 82 →
  import-linter). `dev`/`e2e` dentro do emulador de auth; `gate:artifact` é o subconjunto `.artifact.test.` que o
  `fee-refresh.yml` roda.
- Workspace `packages/*` + `apps/web` (backend com uv); catálogo de versão única (TS, vitest, React, Vite);
  `allowBuilds` com o porquê de cada recusa.
- `lefthook`: commit = prettier + eslint nos staged; push = o mesmo `gate:all` do CI + `check-migrations.sh`;
  `post-merge` = grafo.
- **Elogio**: paridade local↔CI pela invocação idêntica, conferível lendo; `allowBuilds` com o erro exato que evita
  (`ERR_PNPM_IGNORED_BUILDS`); o aviso que protege os ganchos do graphify de um `lefthook install`.

#### TP-01a — Sem Docker o push fica vermelho, e o motivo exibido é cobertura · ANALISAR · PRIORIZADO

- Medido: 176 passam, 467 pulados, 1 erro; cobertura **60,32%** contra o piso de 82; mensagem final
  `FAIL Required test coverage of 82% not reached`; 152 s, depois dos ~85 s do `gate:fe`.
- O desenvolvedor espera ~4 min para ler "cobertura insuficiente" quando a causa é "Docker não está rodando" (a memória
  do projeto já registra a armadilha). Uma checagem prévia (`docker info`) no início do `gate:be` daria o motivo certo
  em 1 s. Outra face do TB-54b: lá a suíte passa provando 27%; aqui o gate falha pelo motivo errado.

#### TP-01b — Dois jeitos de rodar os mesmos testes JS, e o gate usa só um · ANALISAR · PRIORIZADO (baixo)

- `pnpm test` (`pnpm -r test`) roda o `vitest run` de cada pacote com a configuração dele; o gate roda o
  `vitest run --coverage` da raiz com `projects`. As configurações divergem (`apps/web/vitest.config.ts:15`: "o root
  não propaga `testTimeout` para o projeto" — conferir no `vitest.config.ts` da raiz).
- Dois nomes para o mesmo gate: `gate` e `gate:all`.

#### TP-01c — `graph:*` e o `post-merge` dependem de ferramenta que nenhum manifesto declara · ANALISAR · PRIORIZADO (baixo)

- O `graphify` é instalado à parte; o script não faz nada sem ele. Para quem clona, o grafo nunca atualiza, e nada
  avisa.

#### TP-01d — Decisão escrita em YAML, onde o guarda não enxerga · ANALISAR · PRIORIZADO (baixo)

- `lefthook.yml:26–36`: 11 linhas de histórico de decisão (emenda do ADR-0022, "MEASURED FACT 2026-07-19", versão do
  git). O `repo-audit` só varre `.ts`/`.tsx`/`.py` (`scan.ts`, `EXTENSIONS`): YAML, `.sh`, `.mjs` e `.cjs` ficam fora
  da regra do `@doc`.

**Decisão do dono (2026-12-08)** — como sugerido:
- **01a · PRIORIZADO** (fecha também o TB-54b): checagem prévia (`docker info`) no INÍCIO do gate, antes do `gate:fe` —
  Docker parado falha em ~1 s com o motivo certo ("o Docker está parado; sem ele o gate prova só 27% da suíte — suba o
  Docker"); o push EXIGE Docker (a promessa D4 é a mesma prova local e no CI; verde de 27% não é prova).
- **01b · PRIORIZADO (baixo)**: um jeito de rodar os testes JS (`pnpm test` = a configuração da raiz, a mesma do gate,
  com o `testTimeout` resolvido nela) e um nome só para o gate.
- **01c · PRIORIZADO (baixo)**: os scripts `graph:*`/`post-merge` avisam quando o `graphify` não está instalado; o README
  diz como instalar.
- **01d · PRIORIZADO (baixo)**: o `repo-audit` passa a varrer também YAML, `.sh`, `.mjs` e `.cjs`; as 11 linhas de
  histórico do `lefthook.yml` viram âncora `@doc` (ADR-0022).


### TP-02 — As configurações das ferramentas da raiz · PRIORIZADO

**Origem**: leitura de `eslint.config.mjs` (129), `.dependency-cruiser.cjs` (75), `vitest.config.ts` (49),
`tsconfig.base.json` (14), `prettier.config.mjs` (9), `.gitattributes` (33), `.gitignore` (89) e `.prettierignore`
(31). **Executados**: `prettier --list-different` nos arquivos de `shared/api` na versão commitada (HEAD), com controle
fora da pasta; `depcruise` em `shared/api`; `tsc --noUncheckedIndexedAccess` no `pricing-core` e no `apps/web`; o
tamanho dos maiores fontes não-teste, 2026-12-06.

**Como está** (para não redescobrir):
- eslint: recomendados JS/TS; fronteiras do FSD (boundaries) só em `apps/web` (camada importa só o de baixo, nunca o
  irmão); `max-lines` 600 fora de testes; prettier manda no estilo.
- depcruise: sem ciclo; `pricing-core` não importa o app; `fee-ingest` não importa `apps/`/`backend/`; direção das
  camadas gerada da tabela `LAYER`.
- vitest: `projects` `packages/*` + `apps/web`; cobertura 100% nos pacotes, piso 77/73/74/78 no app; exclui só o
  `generated.ts`; `testTimeout` 20 s. tsconfig: `strict`, `noUnused*`, `noImplicitOverride`. prettier: largura 100,
  indentação 4, cada ignore com o porquê. `.gitattributes`: LF, `*.ts text diff`.
- **Elogio**: `fee-ingest-is-standalone` nascida de fronteira exercida ("a próxima pessoa recebe a recusa em vez de
  precisar conhecer a conversa"); ignores explicados um a um; catraca de 100% nos pacotes.

#### TP-02a — A lição do T-07 chegou a 2 das 4 ferramentas · ANALISAR · PRIORIZADO

- vitest e eslint excluem só o `generated.ts`; `.prettierignore` (`apps/web/src/shared/api/**`) e o depcruise
  (`exclude ... apps/web/src/shared/api`) excluem a pasta inteira.
- Medido: os 4 arquivos escritos à mão (`transport.ts`, `error-messages.ts` e os dois testes), **na versão commitada**,
  não estão no formato do prettier (indentação de 2 numa casa de 4 — a reformatação da "Onda 1" passou por cima deles);
  o controle fora da pasta sai formatado. O depcruise cruza **0 módulos** em `shared/api`: `transport.ts` fora das
  regras de ciclo e de direção.

#### TP-02b — `noUncheckedIndexedAccess` desligado · ANALISAR · PRIORIZADO

- Nenhum `tsconfig` o liga. Medido com a flag: `pricing-core` **1** erro no `src` (`model-version.ts`) + 120 nos
  testes; `apps/web` **24** fora de testes (`format-date` 6, `bom-lines-column` 3, `channel-price-blocks` 3,
  `decimal-ptbr` 2, …). Cada um é um `lista[i]`/`registro[chave]` tipado como "sempre existe"; um está no parser de
  dinheiro (`decimal-ptbr`).

#### TP-02c — As camadas do FSD escritas duas vezes · ANALISAR · PRIORIZADO (baixo) · (ARQ-02)

- `boundaries/elements` + regras de permissão (eslint) e `LAYER` + `upwardRules` (depcruise): a direção vive nos dois;
  renomear ou criar camada exige os dois.

#### TP-02d — A catraca de tamanho parou · ANALISAR · PRIORIZADO (baixo)

- O comentário diz que o maior é o `calculator-model` (583) e manda "ABAIXE o teto". Medido: o maior é
  `calculator.pt-br.ts` (551), `calculator-model` tem 549; o teto segue 600.

#### TP-02e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- O comentário do NUL no `.gitattributes` diz que a causa raiz "é outra tarefa"; o `CLAUDE.md` a registra fechada. Sem
  acento (TB-07e).
- `prettier.config.mjs` promete `prettier-plugin-tailwindcss` "na Fase 5"; nunca entrou em manifesto nenhum.
- `.gitignore`: `.playwright-mcp/` duas vezes; `.config/` ignorado com "apague à mão" e ainda presente; a pasta
  `homologação/` na raiz (1,2 MB) nem ignorada nem versionada — destino a decidir.
- O `testTimeout` da raiz é inerte para o `apps/web` (o `apps/web/vitest.config.ts:15` o diz e repete o valor): duas
  cópias da decisão, uma morta para o app (confirma o TP-01b).

**Decisão do dono (2026-12-08)** — como sugerido:
- **02a · PRIORIZADO** (família "lição aplicada a uma cópia só"): as quatro ferramentas (Vitest, ESLint, Prettier,
  depcruise) excluem só o arquivo gerado (`generated.ts`), a partir de UMA lista de "arquivos gerados" lida por todas;
  os 4 arquivos escritos à mão de `shared/api` são formatados (da raiz — armadilha do drift-guard) e entram nas regras
  de ciclo e direção.
- **02b · PRIORIZADO**: `noUncheckedIndexedAccess` ligado; os 25 casos de código tratados com "ausente falha alto"
  (inclusive o `decimal-ptbr`); nos testes, um auxiliar que falha com mensagem clara; o caso do `pricing-core`
  (`model-version.ts`) vai ao opus.
- **02c · PRIORIZADO (baixo) · (ARQ-02)**: um arquivo com as camadas do FSD, importado pelo ESLint e pelo depcruise.
- **02d · PRIORIZADO (baixo)**: o teto de `max-lines` ajustado ao medido e uma checagem que falha se o teto estiver
  folgado demais em relação ao maior arquivo (a catraca aperta sozinha).
- **02e · PRIORIZADO (baixo)**: comentário do NUL corrigido; sai a promessa do `prettier-plugin-tailwindcss` (o ARQ-04
  decide o estilo); a entrada duplicada do `.gitignore` sai; `.config/` vai para as execuções adiadas; a pasta
  `homologação/` entra na decisão pendente sobre as pastas fora do escopo; `testTimeout` pelo TP-01b.


### TP-03 — `ci.yml` + `check-action-pins.sh` + `CODEOWNERS` + template de PR · PRIORIZADO

**Origem**: leitura dos quatro arquivos; **medido**: o branch `019-polish` contra o PR #67 (`gh pr view 67`, mergeado
2026-08-30, head `6a4b2ee`) e `origin/019-polish` (em dia com o HEAD local), 2026-12-06.

**Como está** (para não redescobrir):
- `ci.yml`: push em `develop`/`main`/`release` + todo PR. Jobs: `gate` (o `pnpm gate:all` literal, com Docker no
  runner — a suíte inteira roda), `build` (Vite), `contract-drift` (regenera OpenAPI + Orval, falha com diff), `e2e`
  (Playwright + emulador + backend + Postgres), `docker` (constrói a imagem), `migration-guard`, `action-pins`,
  `secret-scan` (gitleaks + trufflehog só verificado); `ci-pass` consolida.
- `check-action-pins.sh`: todo `uses:` num SHA de 40, com o como-resolver; prova que cada workflow parseia e declara
  `jobs`. `CODEOWNERS`: um dono. Template: evidência de DoD.
- **Elogio**: o guarda de pins nasceu da lição "remediação que depende de lembrança não acontece" (0 de 33 medidos);
  a validação de YAML nasceu de uma quebra real que o prettier aprovou; a contagem de workflows calculada, com o
  porquê; `ci-pass` como check único.

#### TP-03a — 70 commits deste branch nunca passaram pelo CI · ANALISAR · PRIORIZADO

- O CI só dispara em push para `develop`/`main`/`release` e em PR. O PR #67 (`019-polish`) foi mergeado em
  2026-08-30; depois dele, **70 commits** foram empurrados para `origin/019-polish`, sem PR aberto — nenhum disparou o
  CI. Entre eles, os refactors de nome e de DRY (`beb7031`, `b3c4788`, `032b84b`…). O único gate que rodou neles foi o
  `pre-push` local, que sem Docker fica vermelho por "cobertura" (TP-01a).
- A memória da reentrada falava em "50 commits sem CI"; agora são 70. Decisão: abrir PR, ou disparar o CI em push de
  qualquer branch.

#### TP-03b — `ci-pass` aceita `skipped` como verde · ANALISAR · PRIORIZADO

- Procura só `failure`/`cancelled` (`:166`). Hoje nenhum job tem `if:`; o primeiro `if:` num gate faz o `ci-pass`
  passar com ele pulado. O seguro é exigir `success` de todos.
- Pela decisão registrada (ruleset do `develop` fora, T048a), o `ci-pass` nem é exigido: o portão de merge é por
  convenção.

#### TP-03c — A validação de YAML se desliga sozinha sem a ferramenta · ANALISAR · PRIORIZADO (baixo)

- Sem `python` ou sem `PyYAML`, imprime AVISO e sai **0** (`check-action-pins.sh:64–74`) — a classe que o próprio
  script combate. O `ci.yml` não instala o PyYAML; no runner ele não é garantido por nada do repositório.

#### TP-03d — A preparação de ambiente copiada quatro vezes · ANALISAR · PRIORIZADO (baixo) · (ARQ-02)

- checkout → pnpm → node 24 → uv/py 3.12 → install → sync em `gate`, `build`, `contract-drift`, `e2e` (uv também no
  `migration-guard`). Node `24` e Python `"3.12"` digitados por job, não lidos do `.nvmrc`/`pyproject`. Uma action
  composta local (`./.github/actions/setup`, que o guarda de pins já aceita) tiraria ~40 linhas.

#### TP-03e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- O template pede "`pnpm gate` + backend gate": desde o D4 o `pnpm gate` já é o `gate:all`; mistura inglês com a casa.
- O comentário do e2e diz "applies migration 0001" (hoje 0001–0009).
- O guarda de pins confere o formato do SHA, não que o `# v4` ao lado corresponde a ele.
- `check-action-pins.sh` com ~30 linhas de comentário de decisão fora do guarda (TP-01d), sem acento (TB-07e).

**Decisão do dono (2026-12-08)** — como sugerido:
- **03a · PRIORIZADO**: o CI dispara em push de QUALQUER branch (nenhum commit fica sem prova); para o `019-polish`, o PR
  para o `develop` é aberto quando o desenvolvimento voltar (depois da fase de decisão) e o CI roda nos 70 commits —
  nada é empurrado agora (push segue autorizado pelo dono).
- **03b · PRIORIZADO**: o `ci-pass` exige `success` de todos os jobs (pulado não é verde); a decisão do T048a (ruleset do
  `develop` fora, 31/07) é REVISTA: com agentes abrindo PRs (ARQ-09), o ruleset do `develop` passa a exigir o `ci-pass`.
- **03c · PRIORIZADO (baixo)**: no CI o PyYAML é instalado e a falta dele reprova; localmente, segue o aviso.
- **03d · PRIORIZADO (baixo) · (ARQ-02)**: uma ação composta local (`./.github/actions/setup`) com checkout → pnpm →
  node → uv/Python → install, lendo as versões do `.nvmrc` e do `pyproject`.
- **03e · PRIORIZADO (baixo)**: template de PR e comentário do e2e corrigidos; o vínculo SHA ↔ `# vN` mantido pela
  atualização automática de dependências (TB-05a); decisões do script via `@doc` (TP-01d); acentos.


### TP-04 — `deploy.yml` + `check-migrations.sh`: o deploy e o guarda das migrações · PRIORIZADO

**Origem**: leitura dos dois arquivos (157 linhas), conferidos contra `backend/app/settings.py` e o TB-04a/TB-07a;
**medido**: o merge-base de `HEAD` com `origin/develop` (`e398fbb`, contém as 9 migrações) e o diff de três pontos em
`backend/alembic/versions` (vazio), 2026-12-06.

**Como está** (para não redescobrir):
- `deploy.yml`: só manual, `uat`/`prod`; inerte sem `DEPLOY_ENABLED=true`; WIF para o GCP; `gcloud run deploy
  --source ./backend` com `APP_ENV`, `REGION`, `RELEASE`, `FIREBASE_PROJECT_ID`, `CORS` (derivado ou `SPA_ORIGINS`) e
  `SENTRY`; depois o SPA com os `VITE_*` reais e o Firebase Hosting.
- `check-migrations.sh`: diff de três pontos contra `origin/develop`; M/D/R numa migração já mergeada dá erro; exige
  exatamente 1 head do Alembic. Roda no CI e no `pre-push`.
- **Elogio**: inerte por padrão com trava explícita; variáveis por `env:` (sem injeção), com o porquê; o `^@^` para
  as vírgulas do JSON; o guarda nascido de defeito real (`0001` editado no lugar) e com o porquê do três-pontos.

#### TP-04a — As pendências herdadas se confirmam, e o deploy apaga o remendo · OBRIGATÓRIA · PRIORIZADO · antes do primeiro deploy

- Sem `P3D_DATABASE_URL`, sem segredos do MP (`ACCESS_TOKEN`, `WEBHOOK_SECRET`, `PLAN_ID_*`), sem passo de migração.
- O `--set-env-vars` (`:74`), pela documentação do `gcloud run deploy`, remove todas as variáveis existentes antes de
  gravar: configurar banco e segredos à mão no console é apagado pelo deploy seguinte — o serviço volta para
  `localhost:5433` sem aviso e o billing morre (webhook recusa tudo, checkout 503). Quando destravar:
  `--update-env-vars` ou `--set-secrets` (Secret Manager).

#### TP-04b — Nada liga o deploy a um commit que passou no CI · OBRIGATÓRIA · PRIORIZADO · antes do primeiro deploy

- `workflow_dispatch` em qualquer ref; o arquivo não confere o branch ("develop é a fonte de UAT, release a de prod"
  fica no comentário) nem o status do CI do SHA. Hoje, 70 commits sem CI (TP-03a) poderiam ir para `prod`. Uma regra
  de branch no Environment do GitHub resolveria — configuração do repositório, conferir lá.

#### TP-04c — O "sem chave" vale só para metade do deploy · ANALISAR · PRIORIZADO (segurança)

- O cabeçalho diz "keyless via WIF"; o Hosting usa `FIREBASE_SERVICE_ACCOUNT` (`:103`), chave JSON de conta de
  serviço de vida longa guardada como segredo — o que o WIF existe para evitar.

#### TP-04d — Ordem sem volta e sem conferência · ANALISAR · PRIORIZADO

- O backend sobe primeiro; se o build do SPA falhar (`:97`), produção fica com backend novo e SPA velho (o descompasso
  que o `contract-drift` impede no CI). Nenhuma verificação depois do deploy (nem `GET /health` na URL nova), nenhuma
  volta automática.

#### TP-04e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `P3D_REGION` passado para um campo morto (TB-07d).
- `check-migrations.sh:42–44` diz que o guarda "só roda no job do CI, nunca dentro do `gate:all`"; roda também no
  `pre-push` (`lefthook.yml:24`).
- Sem o ref base, imprime "skipping" e sai **0** (`:19–21`) — classe do TP-03c.
- Teórico: com squash-merge e o trabalho seguindo no mesmo branch (o caso do #67), se o `develop` não voltar ao
  branch, uma migração criada e mergeada por squash aparece como "A" no três-pontos e uma edição nela passa. Hoje não
  ocorre (o merge-base contém a 0009).

**Decisão do dono (2026-12-08)** — como sugerido:
- **04a · OBRIGATÓRIA · PRIORIZADO · antes do primeiro deploy**: já decidido no TB-04a/TB-07a — Secret Manager
  (`--set-secrets`), variáveis declaradas num lugar só e versionadas (nunca `--set-env-vars` apagando o console),
  migração num passo próprio antes da revisão, "faltou, não sobe".
- **04b · OBRIGATÓRIA · PRIORIZADO · antes do primeiro deploy**: regra de branch nos Environments do GitHub (`uat` só do
  `develop`, `prod` só do `release`); o job confere que o `ci-pass` do SHA está verde antes de subir — senão para.
- **04c · PRIORIZADO (segurança)**: o Firebase Hosting também publica pelo WIF; a chave JSON `FIREBASE_SERVICE_ACCOUNT` é
  apagada; o `seguranca` confere.
- **04d · PRIORIZADO**: (1) construir o app antes de tocar em qualquer coisa; (2) subir o backend e conferir `GET /health`
  na URL nova com o `releaseSha` esperado; (3) conferência falhou → o tráfego volta à revisão anterior do Cloud Run;
  (4) só então publicar o app.
- **04e · PRIORIZADO (baixo)**: `P3D_REGION` pelo TB-07d; comentário "só roda no CI" corrigido; no CI, a falta do ref
  base reprova (localmente, aviso); para o caso do squash-merge, um manifesto commitado com o hash de cada migração
  mergeada — editar migração do manifesto reprova independentemente da topologia dos branches.


### TP-05 — `fee-refresh.yml` + `auto-pr.yml` + `graph-refresh.sh`: os laços automáticos · PRIORIZADO · → ARQUITETURA (ARQ-09)

**Origem**: leitura dos três arquivos (260 linhas); **medido** no GitHub (`gh run list --workflow fee-refresh.yml`,
`gh workflow list --all`, `gh run view` da última run) e no repositório (`git ls-tree origin/main .github/workflows/`,
busca por `loop-liveness`), 2026-12-06.

**Como está** (para não redescobrir):
- `fee-refresh.yml`: `schedule` dia 1 às 06:00 UTC + `workflow_dispatch` + `push` de bootstrap em
  `017-ingestao-mensal`. `amazon-tabela` (Chromium real, `node build-amazon.mjs` puro, sobe veredito e linhas cruas) e
  `publicar` (sempre; `fee:build` duas vezes com ponto fixo; `gate:artifact`; PR `bot/fee-refresh-<data>` → `develop`
  idempotente). Dispensa de revisão só com a string exata `"true"` (`exemption.ts:32`).
- `auto-pr.yml`: CI verde em `develop`/`main` abre o PR de promoção; nunca faz merge nem deploy. `graph-refresh.sh`:
  `post-merge` no `develop` atualiza o grafo, sem bloquear.
- **Elogio**: ponto fixo contra a 1ª passada, nunca contra o HEAD (lição da run real); coletor que falha vira "NÃO
  LIDO" sem sumir com o PR; só o `publicar` escreve; dispensa estrita; `LEFTHOOK=0` com o porquê medido (123 s para
  falhar por ambiente).

#### TP-05a — O laço de tarifas falhou três meses e foi desligado pelo GitHub, e o arquivo diz o contrário · OBRIGATÓRIA · PRIORIZADO (dentro do TB-51d)

- O cabeçalho (`:3–10`) manda ler "ANTES DE ASSUMIR QUE ISTO ESTÁ VIVO": o `schedule` só valeria do `main`, que
  "fica parado", e "o laço NÃO dispara sozinho". Falso: o `main` tem o arquivo (último commit 30/08) e o GitHub
  executou o `schedule`.
- Medido: 2026-09-01, 2026-10-01 e 2026-11-01 — `schedule` no `main`, **failure** (na última, o passo
  `build-amazon.mjs`; o `publicar` passou). 2026-12-01 não rodou: o workflow está **`disabled_inactivity`** (60 dias
  sem commit no branch padrão). O laço está desligado e nada no repositório avisa.
- A rede prometida — "o job `loop-liveness` (`ci.yml`) avisa quando o dado passa de 35 dias" — **não existe**: a única
  menção a `loop-liveness` é este comentário. As tarifas são de agosto (TB-51c).
- Para o dono: reativar o workflow; consertar o coletor da Amazon; criar de verdade o aviso de 35 dias; fazer o
  `publicar` falhar alto quando todo coletor falha.

- **Anexo (leitura do `fee-ingest/src/verdict.ts:17–19`, 2026-12-06)**: a segunda promessa do mesmo aviso — a
  tabela `MARKETPLACE_COVERAGE` "alimenta … a checagem de idade do dado do `ci.yml` (decisão G)". O terceiro leitor não
  existe.

- **Causa medida (logs do GitHub, `gh run view --log-failed`, 2026-12-06; ver TP-14)**: setembro — a Amazon foi
  LIDA, e o `gate:artifact` falhou na contradição entre o rótulo que "nomeia o dado" e o teste web que exige a data do
  rótulo igual à do `generatedAt` (TP-14a); outubro e novembro — a página veio em **inglês** e o parser só lê português
  (TP-14b). A memória "a Amazon mudou o formato" não é exata: mudou a língua servida ao runner.

- **Anexo — a prova de vida é impossível hoje (leitura do `pr-body.ts`/`compose.ts`, 2026-12-06; ver TP-16c)**: o
  "Sem mudança de tarifa nesta leitura" só sai num PR; o mês sem mudança é o que o TP-14a derruba no `gate:artifact`, e
  a leitura que falha (TP-14b/c) dá SEM_PR. O sinal de "o robô está vivo" nunca chega a ninguém.

- **Anexo — um teste obriga o comentário falso (leitura do `fee-ingest/src/workflow-audit.test.ts:81–89`,
  2026-12-07; ver TP-17a)**: o teste exige que o cabeçalho diga que o laço "NÃO dispara sozinho" ("manual", "main",
  "workflow_dispatch"). Corrigir o comentário quebra um teste.

#### TP-05b — O PR que o bot abre nunca dispara o CI · ANALISAR · PRIORIZADO

- Push e PR com o `GITHUB_TOKEN` (`:171`); pela regra do GitHub, eventos do `GITHUB_TOKEN` não disparam outros
  workflows — o `pull_request` do `ci.yml` não roda no PR mensal. O comentário (`:175`) conta com "o CI humano sobre o
  PR" como validação; ele só roda se alguém empurrar ou fechar e reabrir. O mesmo vale para os PRs do `auto-pr.yml`.

#### TP-05c — Gatilho e workflows mortos ainda registrados · ANALISAR · PRIORIZADO (baixo)

- O `push` de bootstrap para `017-ingestao-mensal` (`:31–39`) "morre com a branch no squash-merge" e segue no
  arquivo, no `develop` e no `main`. O GitHub ainda lista "G1 probe" e "G2 probe" como `active`, sem arquivo no
  repositório.

#### TP-05d — Idempotência só no mesmo dia · ANALISAR · PRIORIZADO (baixo)

- Branch `bot/fee-refresh-<data>` e busca só do PR de hoje: uma execução no dia seguinte, com o anterior aberto, abre
  um segundo PR sobre a mesma mudança.

#### TP-05e — Pequenos · ANALISAR · PRIORIZADO (cobertos)

- O comentário do `post-merge` escrito duas vezes, igual (`lefthook.yml:32–36` e `graph-refresh.sh:5–10`).
- Bloco de preparação repetido de novo (TP-03d); ~60 linhas de comentário de decisão em YAML, fora do guarda (TP-01d).

**Decisão do dono (2026-12-08)** — como sugerido:
- **05a · OBRIGATÓRIA · PRIORIZADO (dentro do TB-51d / ARQ-09)**: o que entra primeiro no motor — o workflow é religado e
  a checagem de vida confere também se o GitHub o desligou (estado do workflow pela API, não só a idade do dado); o
  aviso de idade (35 dias) passa a existir; o `publicar` falha alto quando todos os coletores falham; o cabeçalho falso e
  o teste que o obriga (`workflow-audit.test.ts`, TP-17a) são corrigidos juntos; a Amazon pelo TP-14.
- **05b · PRIORIZADO**: os robôs (fee-refresh, auto-pr e os agentes do ARQ-09) abrem PR com o token de um GitHub App do
  projeto, de escopo mínimo — o CI roda em todo PR de robô, e o ruleset do TP-03b deixa de travá-los; o `seguranca`
  revisa o escopo.
- **05c · PRIORIZADO (baixo) · execução adiada**: sai o gatilho de bootstrap do `017-ingestao-mensal`; os registros "G1
  probe"/"G2 probe" são desativados no GitHub.
- **05d · PRIORIZADO (baixo)**: um branch fixo do robô; havendo PR aberto, ele é atualizado, não duplicado (necessário com
  a cadência curta do TB-51d).
- **05e · cobertos** (TP-03d, TP-01d; o comentário duplicado do `post-merge` fica num lugar só).


### TP-06 — `docker-compose.yml` + `firebase.json` + `.firebaserc` + `.mcp.json`: o ambiente local · PRIORIZADO

**Origem**: leitura dos quatro arquivos versionados (78 linhas) e da cópia local `firebase.e2e-local.json` (39, no
`.gitignore`, `git ls-files` vazio), conferidos contra `apps/web/playwright.config.ts:12–13` e
`apps/web/vite.config.ts:15`, 2026-12-06.

**Como está** (para não redescobrir):
- compose: só o Postgres 17-alpine em `localhost:5433`, `trust`, volume nomeado, healthcheck; o app roda fora.
- `firebase.json`: Hosting de `apps/web/dist`; três redirects 301 das URLs antigas de dois segmentos para query; `**`
  → `index.html`; emulador de auth 9099, UI 4000. `.firebaserc`: `default`/`uat` → `precifica3d-uat`, `prod` →
  `precifica3d-prod`. `.mcp.json`: Playwright e Chrome DevTools com versão fixa.
- `firebase.e2e-local.json`: cópia local com o emulador na 9500 (colisão de portas); o `playwright.config.ts` mantém a
  9099 como única porta versionada.
- **Elogio**: `trust` com o porquê (nenhuma credencial para vazar ou ser achada); porta parametrizável; a troca de
  porta é só local; MCP com versão fixa.

#### TP-06a — Os três redirects não são exercidos por nada · ANALISAR · PRIORIZADO (baixo)

- Só existem no Firebase Hosting; o dev e o preview do Vite não leem o `firebase.json`, e o e2e roda sobre o preview
  (`vite.config.ts:15` diz que "os redirects do `firebase.json` tratam as URLs antigas"). Um `:id` que não casa só
  aparece no primeiro link antigo em produção. Também espelham o roteador do front à mão.

#### TP-06b — O Hosting não declara nenhum cabeçalho · OBRIGATÓRIA · PRIORIZADO · antes do primeiro deploy

- Sem bloco `headers`: nem CSP, nem `X-Frame-Options`/`frame-ancestors`, nem `Cache-Control` explícito. Superfície com
  login e com o botão de pagamento que pode ser emoldurada (clickjacking). Item "antes do primeiro deploy", junto do
  TB-04a e do TP-04.

#### TP-06c — `firebase deploy` sem argumento mira o UAT real · ANALISAR · PRIORIZADO (baixo)

- `default` = `precifica3d-uat`. `pnpm dev`/`pnpm e2e` passam `--project=demo-precifica3d` (certo), mas qualquer
  comando à mão sem `--project` mira um projeto real. Risco zero hoje (nada provisionado); passa a valer no
  provisionamento.

#### TP-06d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `firebase.e2e-local.json` repete o arquivo inteiro (redirects incluídos) para mudar uma porta, fora do git: diverge
  em silêncio quando o `firebase.json` muda; gerá-la no `global-setup` tiraria a cópia.
- `container_name: precifica3d-postgres` fixo: dois worktrees não sobem o banco juntos.
- `postgres:17-alpine` com tag móvel, enquanto as actions são fixadas por SHA (ambiente local, peso baixo).

**Decisão do dono (2026-12-08)** — como sugerido:
- **06a · PRIORIZADO (baixo)**: os três redirects saem (o app nunca foi publicado; não há link antigo no mundo); se houver
  links antigos compartilhados (ex.: da homologação), ficam com um teste que lê o `firebase.json` e confere cada destino
  contra o roteador.
- **06b · OBRIGATÓRIA · PRIORIZADO · antes do primeiro deploy**: cabeçalhos declarados no Hosting — CSP,
  `frame-ancestors 'none'` (com `X-Frame-Options: DENY`), `Referrer-Policy`, `Permissions-Policy`,
  `X-Content-Type-Options`; `index.html` sem cache e arquivos com hash com cache longo (PWA); o `seguranca` revisa; um
  teste confere o `firebase.json`, e o primeiro deploy confere a resposta real.
- **06c · PRIORIZADO (baixo)**: o `default` do `.firebaserc` passa a ser o projeto de demonstração; os reais só pelo apelido
  explícito (`uat`, `prod`).
- **06d · PRIORIZADO (baixo)**: o `firebase.e2e-local.json` é gerado no `global-setup` a partir do original; sai o
  `container_name` fixo; a imagem do Postgres fixada por digest (atualização automática, TB-05a).


### TP-07 — `contracts/`: o contrato OpenAPI e a fixture de paridade · PRIORIZADO

**Origem**: `openapi.json` conferido pela geração (não linha a linha) — regenerado **em memória** com
`create_app().openapi()` (padrão, `app_env=prod`, `play_billing_enabled=True`) e comparado ao commitado, sem escrever
no repositório; `discount-parity.json` lido; `git diff apps/web/orval.config.ts`, 2026-12-06.

**Como está** (para não redescobrir):
- `openapi.json`: gerado pelo `backend/scripts/export_openapi.py`, consumido pelo Orval, guardado pelo
  `contract-drift` do CI; 24 rotas; `_debug/boom` fora do esquema.
- Medido: a geração padrão é **idêntica** ao commitado (em dia apesar dos 70 commits sem CI, TP-03a); `app_env=prod`
  dá as mesmas rotas; `play_billing_enabled=True` dá **+2** (`/billing/checkout/play`, `/billing/webhook/play-rtdn`).
- `discount-parity.json`: 13 casos lidos pelo motor TS e pelo validador Python (TB-62).
- **Elogio**: a fixture de paridade é o padrão da casa (uma fonte, dois leitores); o contrato commitado descreve o
  estado real de produção (Play desligado).

#### TP-07a — O contrato gerado depende do ambiente de quem gera · ANALISAR · PRIORIZADO (baixo)

- `export_openapi.py` usa `create_app()` com as variáveis do processo: quem tiver `P3D_PLAY_BILLING_ENABLED=true` no
  shell commita duas rotas que produção responde 404, e o CI fica vermelho por "drift" com a causa na máquina. Fixar
  `Settings(_env_file=None, play_billing_enabled=False)` na exportação tira a dependência (o script é da aba Backend;
  o efeito é no artefato).

#### TP-07b — Uma mudança não commitada mira o guarda do contrato · ANALISAR · PRIORIZADO (execução adiada)

- O working tree tem, desde antes desta leitura, a remoção de `prettier: false` no `apps/web/orval.config.ts`. Se
  commitada, o Orval formata o `generated.ts` localmente — a classe que a memória do projeto registra (prettier sobre
  o cliente gerado derruba o `contract-drift` com diff sem efeito). Não medido: o `gen:api` escreve no repositório.

#### TP-07c — Pequenos · ANALISAR · PRIORIZADO (baixo)

- O `_comment` da fixture (~10 linhas de decisão) repete a explicação das docstrings dos dois testes: três cópias,
  fora do guarda (TP-01d).
- `engineValue: 2.5` é número JSON numa casa de dinheiro em string — proposital (valor cru do motor; o `wireValue` é a
  string).

**Decisão do dono (2026-12-08)** — como sugerido:
- **07a · PRIORIZADO (baixo)**: o `export_openapi.py` usa configuração fixa (estado de produção: `_env_file=None`, Play
  desligado), ignorando o terminal; casa com a configuração única do TB-06b.
- **07b · PRIORIZADO · execução adiada**: descartar a mudança não commitada em `apps/web/orval.config.ts` (a remoção de
  `prettier: false`) — o gerado nunca é formatado (regra do TP-02a); feito depois da fase de decisão.
- **07c · PRIORIZADO (baixo)**: o `_comment` do `discount-parity.json` vira âncora para um DEC, e as docstrings dos dois
  testes apontam para ela; o `engineValue: 2.5` fica (proposital: valor cru do motor; o `wireValue` é a string).


### TP-08 — `pricing-core`, a fundação: `rounding`, `errors`, `model-version`, `index` · PRIORIZADO

**Origem**: leitura linha a linha dos quatro arquivos (161 linhas) + `package.json`, `tsconfig.json`,
`vitest.config.ts` e `tests/version.test.ts`; busca por arredondamento fora do pacote em `apps/web/src`, 2026-12-06.

**Como está** (para não redescobrir):
- `rounding.ts`: `toMoney` (2 casas, HALF_UP, devolve `number`); `sumMoney` soma linhas já arredondadas; reexporta o
  `Decimal`. `errors.ts`: `ValidationError(message, field?)`, `assertNonNegative`, `assertPositive`.
- `model-version.ts`: `PRICING_MODEL_VERSION = "4.2.0"` (âncora DEC-004); `RETIRED_INPUT_FIELDS = ["wasteGrams"]`;
  `stripRetiredFields` recusa por chave presente e devolve o descartado; `isPreRemovalModel` com o major 4 literal.
- `index.ts`: superfície pública (DEC-027, ADR-0008). Pacote 4.2.0, depende de `decimal.js-light`;
  `allowImportingTsExtensions` + teste de boot sob `node` puro.
- **Elogio**: o `delete` (e não `undefined`) do `stripRetiredFields` com o porquê; o 4 literal com o porquê; o
  `tsconfig` que reconhece e fecha a família C11; arquivos pequenos, uma responsabilidade cada.

#### TP-08a — O rótulo da fórmula anda com a versão do pacote · ANALISAR · PRIORIZADO · opus

- DEC-004 (`model-version.ts:5–6`): o rótulo "NÃO se move quando a fórmula não se move". `tests/version.test.ts` obriga
  `PRICING_MODEL_VERSION === pkg.version` (major **e** minor).
- A 4.2.0 só acrescentou `computeQuote`; `version-equality-4.1-4.2.test.ts` prova **0 diferenças** (500 calculadoras,
  200 kits). Ainda assim, todo snapshot de peça/kit gravado depois sai "4.2.0" por uma fórmula idêntica à 4.1.0 — a
  primeira metade da lição do 014/C que o próprio comentário do teste cita ("versão bumpada sem diferença medida…").
  Rótulo da fórmula e versão do pacote são duas perguntas presas numa só.

#### TP-08b — A "única fonte" do arredondamento não é única · ANALISAR · PRIORIZADO · opus

- `rounding.ts:3–4` diz ser a única fonte; `toMoney` devolve `number` e o documento congelado precisa de string: o
  front reescreveu a regra em `toMoneyString` (`frozen-payload.ts:28`, `toFixed(2, ROUND_HALF_UP)`) e compara preço com
  `Math.round(x * 100)` (`price-observations.ts:117`, `product-page.tsx:181`) — arredondamento de float, não HALF_UP
  (`1.005 * 100` → 100). Um `toMoneyString` exportado pelo pacote fecharia a regra numa casa.

#### TP-08c — "Zero-dependency" não é, e `@types/node` de outra versão · ANALISAR · PRIORIZADO (baixo)

- O `.dependency-cruiser.cjs` chama o pacote de "zero-dependency"; ele depende de `decimal.js-light` (consciente; a
  regra só proíbe `apps/`).
- `@types/node` `^26.0.1` com o motor em Node 24 (`engines`, `.nvmrc`): o tsc aceita APIs que o runtime não tem (só o
  teste de boot usa).

#### TP-08d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Três arquivos abrem com histórico ("Movido de index.ts na divisão… chore 2026-08-31; corpo verbatim") — papel do
  `git log`.
- `isPreRemovalModel("lixo")` → `false`: versão ilegível passa como pós-remoção, sem recusa.
- O único erro do `noUncheckedIndexedAccess` no `src` (TP-02b) é este `split(".")[0]`, falso positivo: ligar a flag no
  motor custa quase nada.
- Mensagens do `ValidationError` em inglês ("must be a finite number >= 0"); conferir se alguma chega à tela sem
  tradução.

**Decisão do dono (2026-12-08)** — como sugerido:
- **08a · PRIORIZADO · opus**: separar a versão do pacote (semver da API) da versão da fórmula (`PRICING_MODEL_VERSION`,
  que só sobe quando o preço muda — DEC-004); a guarda passa a ser a medição: a varredura de igualdade contra a fórmula
  anterior decide (diferença zero com versão subida = vermelho; diferença com versão parada = vermelho); o
  `tests/version.test.ts` deixa de exigir igualdade com o `package.json`; o rótulo dos dados de dev é acertado agora
  (sem produção); detalhes no ADR.
- **08b · PRIORIZADO · opus**: o pacote exporta `toMoneyString` (HALF_UP) e uma comparação de dinheiro em `Decimal`; o
  frontend usa só os dois (sai o `toFixed` do `frozen-payload.ts` e o `Math.round(x * 100)` de `price-observations.ts`
  e `product-page.tsx`); uma regra de lint proíbe `Math.round` com dinheiro.
- **08c · PRIORIZADO (baixo)**: o comentário "zero-dependency" do `.dependency-cruiser.cjs` corrigido (depende de
  `decimal.js-light`, de propósito); `@types/node` na versão do runtime (24).
- **08d · PRIORIZADO (baixo)**: história dos cabeçalhos sai (papel do `git log`); `isPreRemovalModel` com versão ilegível
  falha alto; `noUncheckedIndexedAccess` ligado no motor (TP-02b); o `ValidationError` passa a levar um código e a tela
  traduz pelo código (nunca texto em inglês na tela; casa com o TF-27d).


### TP-09 — `pricing-core`, a peça: `calculator.ts` + `channel-slot.ts` · PRIORIZADO

**Origem**: leitura linha a linha dos dois arquivos (358 linhas); casos de borda **executados** em memória com `node`
puro sobre `src/index.ts` (script fora do repositório); busca de onde o `error` do canal é exibido em `apps/web/src`,
2026-12-06.

**Como está** (para não redescobrir):
- `computeCalculator`: recusa campo aposentado primeiro; opcionais → 0; valida cada número; material, energia e
  máquina em precisão cheia; cada linha arredondada; falha = % do subtotal de produção arredondado; acabamento e mão de
  obra fora da base de falha; outros custos nomeados com admin = Σ; custo total = Σ das linhas arredondadas; markup
  sobre o custo exibido; canais independentes.
- `computeChannel`: valida por slot (comissão em [0,100), fixo, piso, frete, voucher, sobretaxa com valor e rótulo,
  forma das faixas); slot ruim devolve `error` com preços nulos (SC-107); repassa `bandMode` e `surcharges`
  explicitamente.
- **Elogio**: a ordem da recusa explicada; `failurePct` sem teto com a decisão e o caso real (300% = três falhas); a
  falha sobre o subtotal exibido fecha a conta que o vendedor vê; `bandMode`/`surcharges` repassados com o risco
  nomeado (perder o campo, não a aritmética).

#### TP-09a — O isolamento por slot quebra com erro de forma · OBRIGATÓRIA · PRIORIZADO · opus

- Medido, dois canais com o 2º malformado: sobretaxa com rótulo `" "` → slot 2 com `error`, slot 1 calculado (certo);
  sobretaxa **sem** `label` (forma de documento gravado) → **`TypeError: Cannot read properties of undefined (reading
  'trim')`**, a calculadora inteira lança; `priceBands: [{}]` → **`DecimalError: Invalid argument: undefined`**, a
  calculadora inteira lança.
- O contrato do `ChannelResult` diz que "o motor nunca lança por um canal ruim". Uma chave ausente vinda de documento
  ou catálogo derruba todos os canais, com erro cru de biblioteca em vez de `ValidationError`. Liga com o TB-34a.

#### TP-09b — O erro do motor chega em inglês à tela, e fica gravado · OBRIGATÓRIA · PRIORIZADO · opus

- As mensagens de slot ("commissionPct must be a finite number in [0, 100)", "surcharges[].label must name the
  charge…") são congeladas no snapshot (`frozen-payload.ts:266`) e o detalhe do Histórico as imprime cruas
  (`snapshot-detail-channels.tsx:100`). Um código de erro traduzido no front resolveria; o texto já gravado fica como
  está, então a decisão também vale para o passado.

#### TP-09c — Entrada finita, resultado que não é número · ANALISAR · PRIORIZADO · opus

- Medido: `machineLifetimeHours: 1e-300` (passa na validação) → máquina **6e+303**, preço 1,2e+304, devolvidos como
  resultado; `costPerRoll` e `printGrams` em 1e300 → **`DecimalError: Invalid argument: Infinity`** (erro cru).
- FR-038 ("nunca calcular um número ruim"): o motor valida só "finito e ≥ 0" e confia nos tetos de quem chama (TB-11).
  Peso baixo hoje (o front limita), mas a "fonte única" não se defende.

#### TP-09d — Sobretaxa sem nome é recusada; outro custo sem nome passa · ANALISAR · PRIORIZADO (baixo) · opus

- `otherCosts: [{name: "", value: 10}]` é aceito e devolvido. O motivo da recusa da sobretaxa ("uma linha de dinheiro
  sem nome é uma taxa sem procedência") vale igual para outros custos, que também viram linha nomeada no PDF.

#### TP-09e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Três jeitos de "omitir quando ausente" no mesmo objeto (`voucherBands.length > 0 ? … : undefined`, spread
  condicional do `bandMode`, spread condicional das `surcharges`).
- Cabeçalho de histórico de novo ("Movido de index.ts…", TP-08d).
- `calculator.ts:173–176` diz que o piso da Amazon, a faixa e o isolamento "land in US1" — já entraram.

**Decisão do dono (2026-12-08)** — como sugerido:
- **09a · OBRIGATÓRIA · PRIORIZADO · opus**: cada canal é validado pela forma antes da conta (sobretaxa sem `label`,
  faixa vazia, chave ausente…) e qualquer problema vira erro DAQUELE canal, com código (TP-08d) — nunca `TypeError`/
  `DecimalError` cru; um teste por propriedade gera canais malformados e exige que `computeCalculator` nunca lance por
  causa de um canal (contrato do `ChannelResult`, SC-107).
- **09b · OBRIGATÓRIA · PRIORIZADO · opus**: o erro de canal passa a ser gravado como código e a tela traduz; para os
  documentos já gravados (imutáveis, TB-21), uma tabela "mensagem antiga → código" traduz na leitura, e o que não casar
  vira frase genérica em pt-BR ("este canal tinha dados inválidos") — o documento não muda, só a exibição
  (`snapshot-detail-channels.tsx`).
- **09c · PRIORIZADO · opus**: o motor confere também o RESULTADO — finito e dentro dos tetos, os mesmos do backend, de
  uma fonte só (TB-11) — e devolve `ValidationError` com código fora disso; nunca número absurdo nem erro cru (FR-038).
- **09d · PRIORIZADO (baixo) · opus**: "outros custos" sem nome recusado como a sobretaxa (mesma razão: linha de dinheiro
  sem procedência); a tela exige o nome.
- **09e · PRIORIZADO (baixo)**: um jeito só de "omitir quando ausente"; cabeçalho de história sai (TP-08d); comentário
  "land in US1" corrigido.


### TP-10 — `pricing-core/src/channels.ts`: o preço de marketplace · PRIORIZADO

**Origem**: leitura linha a linha (463 linhas); faixas adversariais **executadas** em memória com `node` puro
(`computeCalculator` e `grossUp`, script fora do repositório); conferido contra os refines de
`apps/web/src/shared/fee-catalog/fee-catalog.ts`, 2026-12-06.

**Como está** (para não redescobrir):
- Tipos: `FixedFeeRule` (fixo como % do anúncio, ADR-0027); `PriceBand` meio-aberta; `ChannelSurcharge` rotulada;
  `BandMode` (SELECTION/PROGRESSIVE, ausente = SELECTION, DEC-108); `VoucherBand` depreciada e lida para sempre
  (FONTE-001).
- `bandContaining`/`bandFixedFee` (leitura única); `validateBandRules` (regra fora de SELECTION, `pct` fora de
  (0,100), `c + pct ≥ 100`); `grossUpOnce` (álgebra fechada, regime do piso); PROGRESSIVE (cada segmento, sem preço se
  nenhum cai em si, DEC-059); SELECTION (`chooseBand`: toda faixa + limiares, ordem total DEC-103, só publica se um
  cronograma publicado responder, abaixo do piso da tabela sem preço DEC-113); cauda comum de frete e líquido.
- **Elogio**: "sem preço" como estado (SC-817); limiares com o caso medido (base 69,51 cotada a 84,67 quando 79,00
  entregava); DEC-079 nomeia o defeito antigo (R$ 5 a menos, rótulo errado, calado); "fora da tabela ≠ lacuna"; a
  leitura única do fixo com as três chamadas citadas.

#### TP-10a — O motor valida a forma da regra, não os valores da faixa · OBRIGATÓRIA · PRIORIZADO · opus

- `validateBandRules` só olha a `fixedFeeRule`; comissão, fixo e limites de cada faixa não são conferidos, e o
  `computeChannel` valida a comissão do topo, que as faixas substituem.
- Medido: comissão 100% (SELECTION ou PROGRESSIVE) → **`DecimalError: Division by zero`**, a calculadora inteira lança;
  120% → anúncio R$ 31,94 com **líquido −R$ 11,39** e `error: null`; −20% → aceita; fixo `NaN` → `DecimalError`, lança;
  fixo −50 → "sem preço" sem erro; `min > max` → "sem preço" sem erro.
- O schema do catálogo barra esses valores (`fee-catalog.ts`: comissão em `[0,100)`, fixo ≥ 0), e diz que "a recusa
  mora no schema E no motor porque as duas portas são reais: … aquela impede um consumidor de tropeçar num payload
  antigo". A lição das duas portas foi aplicada só à `fixedFeeRule`: o recálculo de documento gravado e o `fee-ingest`
  (que chama o motor direto) passam pela porta que falta. Família C11.

#### TP-10b — Faixas sobrepostas: a ordem do array decide o preço · ANALISAR · PRIORIZADO · opus

- Medido, base R$ 50, as mesmas duas faixas: `[0,100)` 10% primeiro → R$ 55,56; `[40,100)` 30% primeiro →
  **R$ 71,43** (28% a mais). `bandContaining` usa `find` (a primeira que casa vence); nem o motor nem a busca no schema
  conferem ordem ou sobreposição. Conferir no `fee-ingest` se a geração tem guarda.

- **Respondido (leitura do `fee-ingest/src/guardrails.ts`, 2026-12-06)**: a geração barra sobreposição, limite
  invertido e faixa sem teto que não seja a última (`checkBandCoverage`, chamada no `amazon-collector.ts:65` e no
  `catalog-artifact.artifact.test.ts`). O motor continua confiando na ordem, mas o artefato que ele recebe é conferido.

#### TP-10c — Float no meio da conta em Decimal · ANALISAR · PRIORIZADO (baixo) · opus

- `grossUpOnce:190` decide o regime do piso em float (`(commissionPct / 100) * anuncio.toNumber()`), enquanto
  `scoreCandidate` faz a mesma conta em Decimal; `progressiveCommission` mede a fatia em float. Efeito desprezível; a
  regra do ADR-0008 (intermediários em precisão cheia) aplicada em parte.

#### TP-10d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- O cabeçalho do `grossUp` (`:361–368`) fala em "a bounded price-band fixed-point" e "a terminal cap"; o DEC-079 diz
  que o ponto fixo iterado saiu (era o defeito). A docstring descreve o algoritmo antigo.
- `grossUp` "exported for tests" (`:4`), mas é superfície pública no `index.ts` e o `fee-ingest` o usa.
- `ChannelFees.fixedFee` opcional e `PriceBand.fixedFee` obrigatório: a mesma folha com duas regras de ausência.

**Decisão do dono (2026-12-08)** — como sugerido:
- **10a · OBRIGATÓRIA · PRIORIZADO · opus** (família "lição aplicada a uma cópia só"; mesma raiz do TP-09a): o motor
  valida os VALORES de cada faixa — comissão em [0, 100), fixo finito e ≥ 0, `min < max` — e qualquer problema vira erro
  daquele canal, com código (nunca lança, nunca devolve líquido negativo calado); uma regra para as duas portas: as
  funções de validação moram no `pricing-core` e o esquema Zod do catálogo (TB-30a) chama as mesmas; o teste por
  propriedade do TP-09a gera faixas adversariais também.
- **10b · PRIORIZADO · opus**: a validação do 10a recusa também sobreposição e limites invertidos (erro do canal) — o
  motor deixa de confiar na ordem do array, mesmo com o `checkBandCoverage` do `fee-ingest`.
- **10c · PRIORIZADO (baixo) · opus**: `Decimal` em toda a conta (`grossUpOnce`, `progressiveCommission`), provado pela
  varredura de igualdade (TP-08a).
- **10d · PRIORIZADO (baixo)**: a docstring do `grossUp` descreve o algoritmo atual (sem o ponto fixo que o DEC-079
  removeu); o `grossUp` assumido como público (o `fee-ingest` o usa); uma regra de ausência para a taxa fixa
  (`ChannelFees` × `PriceBand`).


### TP-11 — `pricing-core`, o kit e o orçamento: `bom.ts` + `quote.ts` · PRIORIZADO

**Origem**: leitura linha a linha dos dois arquivos (331 linhas); casos **executados** em memória com `node` puro;
conferido onde o rollup é exibido (`apps/web/src/features/bom/channel-rollup.tsx`,
`pages/history/snapshot-detail-channels.tsx`, textos em `shared/i18n/messages/{bom,history}.pt-br.ts`), 2026-12-06.

**Como está** (para não redescobrir):
- `computeBom`: quantidade inteira ≥ 0; linha = calculadora × quantidade com `toMoney(Decimal × qtd)`; totais =
  `sumMoney` das linhas arredondadas (o total é a soma do que se vê); rollup por marketplace soma dinheiro por slot e
  conta por linha (pulada só quando todos os slots dela ali falharam; nível sem preço conta como pulado, nunca R$ 0).
- `computeQuote`: recusa canal antes de tudo (venda direta); bruto = `bom.precoVarejo`; desconto PCT ≤ 100 ou AMOUNT
  ≤ bruto; modo desconhecido recusado; líquido = bruto − desconto; piso = custo; `belowCost` estrito, só avisa.
- **Elogio**: `computeQuote` como função nova e não parâmetro do kit (com o porquê); a recusa de canal com o caminho
  real do erro; `belowCost` estrito com o porquê; modo desconhecido recusado apesar da união fechada; o `!` com o
  invariante escrito em vez de um ramo morto.

#### TP-11a — O preço do kit num marketplace pode ser o de uma peça só, e o Histórico grava "1 de 1" · OBRIGATÓRIA · PRIORIZADO · opus

- Medido: kit de 2 peças (venda direta R$ 245,88 = 26,94 + 218,94), só a 1ª linha com Shopee → rollup SHOPEE anúncio
  varejo **R$ 38,68**, `contributingLines` 1, `skippedLines` **0**. A linha **sem** o marketplace não entra nem como
  "contribuiu" nem como "pulada".
- Compositor: "1 peça(s) somaram neste marketplace" (sem "de 2"). Histórico: `total = contributing + skipped` →
  **"1 de 1 peças"** (`snapshot-detail-channels.tsx:106–110`, texto `"{n} de {total} peças"`) num documento imutável,
  afirmando que o kit inteiro está naquele preço.
- O próprio motor (`bom.ts:122–125`) diz que "uma soma parcial é exatamente a mentira que o rollup existe para
  evitar" — mas trata o slot que falhou, não a linha sem o canal. Os canais são por linha e o "conjunto de canais do
  kit" segue sem UX (adiado no E5): alcançável hoje.

- **Anexo (leitura dos testes, 2026-12-06)**: a semântica do motor é decisão presa por teste —
  `computeBom.test.ts:241–249`: "a marketplace configured on only some lines rolls up those lines alone (not
  skipped)… absent ≠ error". Vira mentira porque o motor não informa as linhas **sem** o marketplace e o Histórico
  deduz o total como `contributing + skipped`. Conserto na exibição (total = linhas do kit) ou um campo novo
  (`absentLines`). Família "teste que fixa uma decisão aberta".

#### TP-11b — Nome só com espaços passa como nome · ANALISAR · PRIORIZADO (baixo) · opus

- `computeQuote` com `name: "   "` devolve `"   "` (`line.name ?? null`): o PDF imprime a linha em branco, e o
  fallback "Peça única/avulsa" do renderizador (TB-49) não entra porque o nome não é `null`.

#### TP-11c — Duas línguas no mesmo motor · ANALISAR · PRIORIZADO (coberto: TP-08d/TP-09b)

- Erros do `bom.ts` em inglês ("quantity must be a finite integer >= 0"), do `quote.ts` em português ("discount.value
  deve ser um número finito >= 0"): nem dentro do pacote há regra.

#### TP-11d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- A docstring do `QuoteDiscount.value` aponta `entities/history/frozen-payload.ts`: ponteiro do pacote para o app, a
  direção que o depcruise proíbe no código.
- `bom.ts` abre com "Sem amortização de mesa compartilhada em 3.1.0" (pacote na 4.2.0); cabeçalho "Movido de
  index.ts…" de novo.

**Decisão do dono (2026-12-08)** — como sugerido:
- **11a · OBRIGATÓRIA · PRIORIZADO · opus** (família "teste que fixa uma decisão aberta"): o motor passa a informar as
  linhas SEM o marketplace (`absentLines`) e marca o rollup como parcial quando houver alguma; a tela mostra "1 de 2
  peças neste marketplace — preço parcial" e nunca apresenta o parcial como preço do kit; nos históricos já gravados, a
  tela calcula o total pelo número de linhas do kit no documento (sem mudar o documento, TB-21); o
  `computeBom.test.ts:241–249` passa a afirmar a regra nova; a pergunta de produto ("o kit tem um conjunto de
  marketplaces próprio?") vai ao `designer-ux` (o adiamento do E5).
- **11b · PRIORIZADO (baixo) · opus**: o nome do orçamento é aparado; em branco vira `null` e o PDF cai no texto padrão
  ("Peça avulsa", TB-49).
- **11c · coberto**: os erros do motor viram códigos e a tela traduz (TP-08d/TP-09b).
- **11d · PRIORIZADO (baixo)**: a docstring do `QuoteDiscount.value` deixa de apontar para o app (âncora `@doc`); sai o
  "3.1.0" e o cabeçalho de história.


### TP-12 — `pricing-core/tests/`: a suíte do motor · PRIORIZADO

**Origem**: leitura por estrutura dos 19 arquivos de teste (3367 linhas) e do gerador
`__fixtures__/generate-equality-4.1.0.mjs`; suíte **executada** (`vitest run`: 19 arquivos, **232 testes, todos
passam, 8,6 s**, nada pulado, nenhum `.only`); conferida contra os achados medidos do TP-09 ao TP-11, 2026-12-06.

**Como está** (para não redescobrir):
- Peça: `computeCalculator` (28), `rounding` (3), `retired-fields` (18). Canais: `channels` (7), `band-floor` (15),
  `band-convergence` (11), `progressive-bands` (11), `fixed-fee-rule` (23), `surcharges` (19),
  `voucher-legacy-payload` (4). Propriedade: `band-dominance.artifact` (2). Kit/orçamento: `computeBom` (22),
  `computeQuote` (17), `discount-parity` (2). Contrato: `version` (2), `version-equality-4.1-4.2` (3, 500 + 200 casos),
  `determinism` (8), `public-surface` (2), `boots-under-node` (1).
- Gerador da igualdade: PRNG com semente fixa, sem `Date`, motor 4.1.0 intocado; cobre faixas, PROGRESSIVE,
  `fixedFeeRule`, sobretaxas, piso e voucher.
- O anexo deste bloco está no TP-11a (a semântica "ausente ≠ erro" presa por teste).
- **Elogio**: `band-dominance` testa a propriedade com prova por mutação; o gerador determinístico faz do SHA uma
  prova; `public-surface` escrito antes da divisão do `index.ts`; `boots-under-node` nascido do vitest tolerante do
  014.

#### TP-12a — Nenhum achado medido do TP-09 ao TP-11 tem teste · ANALISAR · PRIORIZADO · opus

- Sem teste: sobretaxa sem `label`; faixa com comissão ≥ 100, fixo `NaN` ou negativo; faixas sobrepostas/fora de
  ordem; entrada que estoura para `Infinity`; nome em branco no orçamento.
- O isolamento por slot (SC-107) é testado só com erro de **valor** (`determinism:120`, `computeBom:283`), nunca de
  **forma** — o caso que quebra. A suíte prova o que o código escolheu tratar (padrão do TP-02/TB-59).

#### TP-12b — O README dos testes parou na primeira fatia · ANALISAR · PRIORIZADO (baixo)

- Lista 4 arquivos (hoje 19); diz que `version.test.ts` confere "o major" (hoje major e minor); diz que os testes de
  faixa e piso "chegam test-first na US1".

#### TP-12c — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `determinism.test.ts:134`: título "still carries the 3.0.0 stamp", asserção contra `PRICING_MODEL_VERSION` (4.2.0).
- A fixture de 3,4 MB prova uma transição de versão e fica para sempre: na próxima mudança legítima de fórmula
  (MAJOR) ela quebra e precisa ser regenerada ou apagada, sem nada dizendo qual das duas.

**Decisão do dono (2026-12-08)** — como sugerido:
- **12a · PRIORIZADO · opus** (família "o teste prova o que o código escolheu tratar"): uma suíte adversarial do motor —
  testes por propriedade (`fast-check`) gerando canais, faixas e entradas malformados e extremos, com as invariantes
  "nunca lança", "nunca devolve número não finito", "nunca devolve líquido negativo calado" (cobre os achados do TP-09
  ao TP-11: sobretaxa sem `label`, faixa com comissão ≥ 100/`NaN`/negativa, sobreposição, estouro para `Infinity`, nome
  em branco; isolamento por slot testado com erro de FORMA); e teste de mutação (Stryker) no `pricing-core`, agendado no
  CI — o próximo degrau depois dos 100% de cobertura.
- **12b · PRIORIZADO (baixo)**: o README dos testes diz o que cada grupo prova, sem contagens à mão (TF-27e).
- **12c · PRIORIZADO (baixo)**: título do `determinism.test.ts:134` corrigido; regra de vida da fixture de igualdade num
  DEC — fica só a da última transição; ao mudar a fórmula, a antiga sai e a nova é gerada pelo mesmo gerador (fecha o
  ciclo com o TP-08a).


### TP-13 — `fee-ingest`, contrato e decisão: `verdict`, `inert-fields`, `exemption`, `guardrails` · PRIORIZADO · → ARQUITETURA (ARQ-09)

**Origem**: leitura linha a linha dos quatro arquivos (415 linhas) e por estrutura dos testes ao lado; **medido** na
listagem do pacote: bytes NUL em `src/` e importações de `zod`; usos de `classifyExemption`/`RunOutcome.exemption`,
2026-12-06.

**Como está** (para não redescobrir):
- `verdict.ts`: `MARKETPLACE_COVERAGE` em ordem alfabética (a composição não depende de qual job terminou primeiro);
  `Mk` derivado da tabela; veredito em três casos; `resolverVereditos` total (ausente ou duplicado ⇒ NÃO LIDO).
- `inert-fields.ts`: uma lista (`lastReviewed`, `catalogVersion`, `generatedAt`); `effectiveDate` fora de propósito.
- `exemption.ts`: só `"true"` liga; nega por todos os eixos que falharem (flag, diff material, arquivo fora do par,
  folha de OCR); zero arquivos nega.
- `guardrails.ts`: piso de 28 linhas e canárias em par; `checkBandCoverage`; `nextCatalogVersion`; colisão de id de
  categoria; `collectedAtFor` recusa captura sem data, data ilegível e futuro. Tudo devolve veredito, nunca lança.
- **Elogio**: "ausência de artefato e job que nunca começou são indistinguíveis no disco" — a verdade é a tabela;
  duplicidade falha fechada; canárias em par com o defeito que o par pega; o selo que "vem carimbado de fresco".

#### TP-13a — A dispensa de revisão é decidida com cuidado e não faz nada · ANALISAR · PRIORIZADO (baixo)

- `classifyExemption` (4 eixos, 106 linhas de teste) vira `RunOutcome.exemption`, e nenhum código lê o campo; o
  workflow sempre abre PR para revisão humana e nenhum passo faz merge. O único efeito é a linha "Dispensa de revisão:
  CONCEDIDA/NEGADA" no corpo. O cabeçalho ("quem pode entrar sem um humano ler") descreve um portão sem executor.
- `compose.ts` calcula `diffCatalogs(base, publicado)` duas vezes seguidas (`:142` e `:149`).

#### TP-13b — Um byte NUL no `slice.ts` · ANALISAR · PRIORIZADO (baixo)

- `slice.ts:73`: `return "\x00catch-all"` com o NUL literal — `grep`/ripgrep tratam o arquivo como binário. Mesma
  classe do NUL do `fee-catalog.ts` que o `CLAUDE.md` registra como fechado na raiz; reapareceu no irmão. Um
  `"\\u0000catch-all"` escapado mantém o valor e devolve o arquivo às ferramentas.

- **Anexo (leitura do `slice.ts`, 2026-12-06)**: ao abrir o arquivo, o próprio Claude Code avisa que ele tem NUL e
  que Edit e Write vão recusá-lo — o NUL não só esconde o arquivo da busca, impede corrigi-lo pelas ferramentas normais.

#### TP-13c — `zod` declarado e não usado · ANALISAR · PRIORIZADO (coberto: TB-30a/TB-51c)

- O README justifica o pacote por "satisfazer o mesmo schema que o cliente valida"; nada no pacote importa `zod`. A
  validação contra o schema do cliente vem do `fee-catalog.artifact.test.ts` do `apps/web` (via `gate:artifact`). Os
  vereditos lidos do disco pelo `build.mjs` são JSON sem validação (conferir no bloco c).

#### TP-13d — Pequenos · ANALISAR · PRIORIZADO (cobertos)

- `guardrails.ts`, genérico, importa `categoryId` e `ParsedCategory` da Amazon: com coletor de ML/Shopee, a trava puxa
  a Amazon junto.
- `exemption.ts:66–67` imprime no PR que o ruleset do `develop` "ainda não está feito" — afirmação sobre o repositório
  escrita como literal (a lição da contagem de workflows, TP-03).
- `guardrails.ts:149–178` sem acento (TB-07e).

**Decisão do dono (2026-12-08)** — como sugerido (o `fee-ingest` vira o motor de busca de tarifas do TB-51d/ARQ-09; cada
ponto diz o que se carrega e o que morre):
- **13a · PRIORIZADO (baixo)**: a dispensa de revisão (`classifyExemption`, `RunOutcome.exemption`) sai — tarifa nunca
  entra sem o dono (TB-51d item 2; ARQ-09: merge sempre do dono); o `diffCatalogs` do `compose.ts` calculado uma vez.
- **13b · PRIORIZADO (baixo)**: o NUL literal de `slice.ts:73` vira `"\u0000catch-all"` (mesmo valor, arquivo legível
  pelas ferramentas); anti-recorrência: o gate recusa byte NUL em qualquer arquivo de texto (é a segunda vez).
- **13c · coberto** pelo TB-30a/TB-51c: o esquema Zod único mora no pacote do motor, que escreve e lê (inclusive os
  vereditos) por ele.
- **13d · cobertos**: as travas ficam genéricas atrás da interface de coletor do TB-51d (sem importar tipos da Amazon); a
  frase do ruleset morre com o 13a; acentos.


### TP-14 — `fee-ingest`, a Amazon: `amazon-parse`, `amazon-to-catalog`, `amazon-collector`, `build-amazon.mjs` · PRIORIZADO · → ARQUITETURA (ARQ-09)

**Origem**: leitura linha a linha dos quatro arquivos (683 linhas); **medido** nos logs das três execuções agendadas
(`gh run view <id> --log-failed` e `--json jobs`), conferido contra `compose.ts`, `guardrails.ts`
(`nextCatalogVersion`) e `apps/web/src/shared/fee-catalog/fee-catalog.artifact.test.ts:86–88`, 2026-12-06.

**Como está** (para não redescobrir):
- `amazon-parse.ts`: espaço não separável, dinheiro "BRL"/"R$" na mesma célula, aridade exata de 3 colunas; célula
  FLAT / BANDED (só "até / acima de") / UNRECOGNISED (lança); canárias em português.
- `amazon-to-catalog.ts`: `categoryId` (slug), espinha plana, entrada por plano × categoria, R$ 2,00 por item só no
  Individual (com procedência própria e repetido dentro de cada faixa), faixas PROGRESSIVE, "Outros" como cópia e só
  se existir, `effectiveDate` anterior preservado.
- `amazon-collector.ts`: guardas, fatia e veredito sob o ratchet. `build-amazon.mjs`: Chromium em `?locale=pt-BR`,
  linhas cruas como evidência, veredito; ABORTADO sai 0.
- **Elogio**: armadilhas achadas na página real; a célula em três respostas impede desfazer a recusa; o fixo repetido
  na faixa com o porquê; "Outros" como cópia, assimetria com o ML vinda do dado; nenhuma decisão de dinheiro no `.mjs`.

#### TP-14a — O laço falha em todo mês sem mudança de tarifa · OBRIGATÓRIA · PRIORIZADO (dentro do TB-51d)

- Medido, 2026-09-01: job da Amazon **success**; `publicar` falhou no `gate:artifact`, teste web "(ii) a DATA do
  rótulo é a data de `generatedAt`" — `expected '2026-08-07' to be '2026-09-01'`.
- Regra 1 (`compose.ts` + DEC-073): o `catalogVersion` não muda quando só a revisão avança, mas o `generatedAt` avança
  (o documento mudou pelo `lastReviewed`). Regra 2 (`fee-catalog.artifact.test.ts:86–88`): a data do rótulo tem de ser
  a do `generatedAt`. No mês normal as duas não valem juntas — o laço falha por construção sempre que dá certo. Cada
  regra tem teste e cada teste passa sozinho (o web roda sobre o artefato commitado, feito à mão e coerente).

- **Anexo — a raiz no código (leitura do `compose.ts`, 2026-12-06)**: o `generatedAt` avança com `mudouDocumento`
  (qualquer mudança, `lastReviewed` incluído; `compose.ts:114` e `:134–136`); o rótulo avança só com
  `!diff.freshnessOnly` (`:127–131`). Duas noções de "o documento mudou".

- **Anexo — nenhuma suíte vê isto (2026-12-07; ver TP-17d)**: o `compose.test.ts` prova o rótulo parado num mês só
  de revisão; o teste web prova a regra sobre o artefato commitado; nenhum teste compõe esse mês e o passa pela regra
  web. 273 + 232 testes verdes, laço quebrado.

#### TP-14b — A página veio em inglês · ANALISAR · PRIORIZADO

- Medido, 2026-10-01 e 2026-11-01: `unparseable commission cell for "Electronics and PC Accessories": threshold
  wording this parser does not know — "15% until BRL 100.00 10% above BRL 100.00"`, com `?locale=pt-BR` e navegador em
  `pt-BR`. O parser só conhece "até / acima de" e as canárias são nomes em português. Mudou a língua servida ao runner
  (fora do Brasil), não a forma. Forçar português (cookie/`Accept-Language`) ou ensinar o inglês.

#### TP-14c — Falha de leitura não gera veredito, contra a promessa do próprio arquivo · OBRIGATÓRIA · PRIORIZADO

- `build-amazon.mjs:20–22` e `:66–68`: "uma leitura que falhou NUNCA vira…, ela vira um veredito ABORTADO" e "um
  coletor que conclui SEM veredito é proibido (§A.4)". `parseAmazonTable` lança (célula irreconhecível, coluna a mais ou
  a menos) e `fetchRows` pode lançar (timeout); nada captura: exit 1, sem veredito. A composição diz NÃO LIDO, "o job não
  produziu veredito", e o motivo real fica só no log do CI (o `publicar` passou). O ABORTADO cobre só data, seção
  ausente e as guardas.

#### TP-14d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `amazon-parse.ts:2` aponta para `amazon-fetch.ts`, que não existe (a busca mora no `build-amazon.mjs`; classe do
  TB-27).
- Sem acento: `amazon-parse.ts:144–156`, `amazon-to-catalog.ts:57–66` e `:162` (TB-07e).

**Decisão do dono (2026-12-08)** — como sugerido:
- **14a · OBRIGATÓRIA · PRIORIZADO (dentro do TB-51d)**: uma noção única de "o documento mudou", num lugar só, usada
  pelo rótulo e pelo `generatedAt` (`compose.ts` + DEC-073 × `fee-catalog.artifact.test.ts`); um teste que compõe um mês
  sem mudança de tarifa e o passa pelas regras do app (o teste que faltava entre as duas suítes); o mês "li, nada
  mudou" é sucesso visível (registro de vida do TB-51d item 3).
- **14b · PRIORIZADO** (três camadas, dentro do TB-51d): forçar o português de forma mais forte (`Accept-Language`,
  cookie de idioma); o coletor classifica a falha — "a língua mudou" é sinal próprio, distinto de "o formato mudou" (o
  item 9 do dono, detecção automática); a SP-API como segunda fonte cobre o mês em que a página falhar; ensinar inglês ao
  parser fica como alternativa se o idioma não puder ser forçado.
- **14c · OBRIGATÓRIA · PRIORIZADO**: toda falha do coletor (exceção do parser, timeout da busca) vira veredito ABORTADO
  com o motivo e a classificação do 14b — no PR e no aviso de vida, nunca só no log; um teste por tipo de falha.
- **14d · PRIORIZADO (baixo)**: o ponteiro para `amazon-fetch.ts` corrigido (a conferência de caminhos do TB-27a pega);
  acentos.


### TP-15 — `fee-ingest`, a composição: `slice`, `compose`, `seed-projection`, `build.mjs` · PRIORIZADO · → ARQUITETURA (ARQ-09)

**Origem**: leitura linha a linha dos quatro arquivos (516 linhas), conferidos contra o tipo `RunOutcome` e os achados
TP-13/TP-14, 2026-12-06.

**Como está** (para não redescobrir):
- `slice.ts`: `applySlice` aplica só as folhas declaradas, o resto vem da base; silêncio = "não li"; remove só sob
  exaustividade declarada e conferida; identidade por determinantes com chaves ordenadas; quatro recusas; `SectionKey`
  não admite os blocos de curadoria.
- `compose.ts`: resolve vereditos, aplica as fatias em ordem alfabética, teto de mudança por marketplace sobre o
  acumulado; desfecho SEM_PR | PR (catálogo só no PR, FR-020a no tipo); um bump de rótulo por execução; classifica a
  dispensa.
- `seed-projection.ts`: semente = projeção do servido (94% menor); seção com `category` no `determinantsSchema` perde
  espinha e entradas. `build.mjs`: valida a data, lê base e vereditos, compõe, escreve artefato só no PR, corpo/título
  como arquivos, semente sempre.
- Os anexos deste bloco estão no TP-14a (as duas noções de "mudou") e no TP-13b (o NUL bloqueia a edição).
- **Elogio**: a regra da folha lida com o dano exato de errar; exaustividade conferida, não confiada; chave ordenada
  contra tabela duplicada; o teto com o mesmo documento como denominador; semente derivada, rótulo sem digitação.

#### TP-15a — O único leitor da dispensa lê o campo errado · ANALISAR · PRIORIZADO (baixo)

- `build.mjs:92` imprime `desfecho.dispensa ? "CONCEDIDA" : "NEGADA"`; o `RunOutcome` não tem `dispensa`, o campo é
  `exemption` (`compose.ts:28`). O log diz sempre "NEGADA". O `.mjs` não tem tipo e está fora da cobertura — a lição
  que o próprio cabeçalho cita ("nenhuma regra pode morar num lugar isento").

#### TP-15b — Vereditos do disco sem validação derrubam a composição · ANALISAR · PRIORIZADO

- `build.mjs:54` faz `JSON.parse` e passa adiante (o `zod` declarado e sem uso seria o lugar). Um veredito LIDO sem
  `slice.leaves` (artefato truncado, upload parcial) faz `applySlice` lançar `TypeError` e a composição inteira cai — o
  desenho promete que "uma fatia que nem se aplica … vira ABORTADO" (`compose.ts:81–82`); vale só para a fatia bem
  formada.

#### TP-15c — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `generatedAt` = `"<data da coleta>T00:00:00.000Z"`: meia-noite UTC do dia, não o momento da geração.
- `applySlice` aceita folha `MARKETPLACE` em qualquer campo e só protege a `categorySpine`: a proteção de curadoria por
  tipo vale para a exaustividade, não para a escrita direta.
- Entrada duplicada na base (mesmos determinantes): a fatia atualiza só a primeira; a segunda fica velha, ou some com
  exaustividade.

**Decisão do dono (2026-12-08)** — como sugerido:
- **15a · PRIORIZADO (baixo)**: a linha `desfecho.dispensa` morre com a dispensa (TP-13a); regra para o motor: os `.mjs`
  são só porta (chamam funções TypeScript tipadas e cobertas) — nenhuma lógica mora em arquivo sem tipo nem cobertura.
- **15b · PRIORIZADO**: os vereditos lidos do disco são validados pelo esquema Zod único (TP-13c); veredito malformado
  (sem `slice.leaves`, truncado) vira ABORTADO com o motivo e os outros marketplaces seguem (mesma regra do TP-14c).
- **15c · PRIORIZADO (baixo)**: o significado do `generatedAt` decidido junto da noção única de "mudou" (TP-14a); a
  proteção dos campos de curadoria vale também para a escrita direta do `applySlice`; a composição recusa base com
  determinantes duplicados (falha alto).


### TP-16 — `fee-ingest`, o diff e o PR: `catalog-diff`, `refresh`, `pr-body`, `pr-artifacts` · PRIORIZADO · → ARQUITETURA (ARQ-09)

**Origem**: leitura linha a linha de `catalog-diff.ts` (260), `refresh.ts` (223), `pr-artifacts.ts` (21) e da primeira
metade do `pr-body.ts` (a montagem por estrutura); usos fora de teste de `prBody`, `mayAutoMerge`, `decideRefresh`,
`noNews` e `materialEntries` medidos por busca, 2026-12-06.

**Como está** (para não redescobrir):
- `catalog-diff.ts`: `diffCatalogs` pela espinha (entrada, saída, mudança de pai), campos de nível marketplace e
  entradas por determinantes; arrays descidos por índice; `freshnessOnly` falha fechado; `mayAutoMerge` com
  redundância deliberada.
- `refresh.ts`: `decideRefresh` com teto de 50% (≥ 10 entradas), numerador e denominador do mesmo marketplace,
  remoção no numerador; devolve ABORT | PR (`title`, `body` = `prBody` do 014, `mayAutoMerge`).
- `pr-body.ts`: `monthlyPrBody` (017) — decisão, banner de OCR, estado por marketplace, tabela com procedência,
  remoções com a origem da autoridade, prova de vida, vigias, rodapé da dispensa. `pr-artifacts.ts`: escreve corpo e
  título só no PR, num `.ts` testado.
- O anexo deste bloco está no TP-05a (a prova de vida impossível).
- **Elogio**: diff pela espinha pega a mudança de pai; o teto no mesmo marketplace ("um alarme que se desliga sozinho
  quando o sistema cresce é pior que nenhum"); remoção no numerador; `removalProvenance` separa "a fonte deixou de
  publicar" de "o coletor não leu"; o `pr-body` nascido da lição de presença × ausência.

#### TP-16a — Dois corpos de PR e dois classificadores; um de cada é calculado e descartado · ANALISAR · PRIORIZADO

- `compose.ts:94` chama `decideRefresh` e usa só o `kind === "ABORT"`: `title`, `body` (o `prBody` do 014, ~60 linhas)
  e `mayAutoMerge` são calculados e descartados em toda execução. O PR real usa `monthlyPrBody` e `classifyExemption`.
- Vivos e sob teste: `prBody`, `mayAutoMerge` (só em testes: `catalog-diff.test` 25×, `refresh.test` 12×,
  `amazon-to-catalog.test` 4×) e `materialEntries`. A troca 014 → 017 foi feita ao lado, sem retirar o antigo.

#### TP-16b — A lição do `noNews` virou duas cópias de si mesma · ANALISAR · PRIORIZADO (baixo) · (ARQ-02)

- `refresh.ts:51–55`: "um campo novo no `CatalogDiff` que ninguém acrescente aqui volta a produzir a contradição".
  `pr-body.ts:75–89` copia a função idêntica "pelo mesmo motivo do `refresh.ts`"; `label` e `cell`/`celula` também
  copiados. Um campo novo agora precisa ser lembrado em dois lugares.

#### TP-16c — A prova de vida mensal é impossível hoje · OBRIGATÓRIA · PRIORIZADO (dentro do TB-51d)

- O "Sem mudança de tarifa nesta leitura" só sai num PR; o mês sem mudança é derrubado pelo TP-14a, e a leitura que
  falha (TP-14b/c) dá SEM_PR. O sinal de "o robô está vivo" nunca chega — e é por isso que três meses de falha
  passaram calados.

#### TP-16d — Proteção afirmada num arquivo e negada no outro · ANALISAR · PRIORIZADO (coberto: TP-03b, TP-13a)

- `catalog-diff.ts:8`: "`develop` carries platform protection behind this (FR-020c)"; `exemption.ts:66–67` imprime no
  PR que o ruleset de revisão obrigatória em `develop` "ainda não está feito" (o TP-03b confirma).

#### TP-16e — Pequenos · ANALISAR · PRIORIZADO (baixo) · (ARQ-02)

- Três funções de identidade da mesma entrada: `entryKey` (`catalog-diff`, `k=v&…` ordenado), `chaveDeterminantes`
  (`slice`, JSON ordenado), `entryKey` (`amazon-to-catalog`, `plano|categoria`).
- `leafChanges` compara com `JSON.stringify`, sensível à ordem das chaves: objeto igual reordenado vira "mudança
  material".
- Sem acento: `refresh.ts:71–80` e `:177–181` (TB-07e).

**Decisão do dono (2026-12-08)** — como sugerido:
- **16a · PRIORIZADO**: o caminho do 014 sai — o `prBody` antigo, o `mayAutoMerge` (contradiz "tarifa nunca entra sem o
  dono") e os testes deles; do `decideRefresh` sobra só o teto (ABORT); um texto de PR (`monthlyPrBody`) e uma decisão.
- **16b · PRIORIZADO (baixo) · (ARQ-02)**: uma função `noNews` (e um `label`/`cell`) só; a cópia do `pr-body.ts` sai.
- **16c · OBRIGATÓRIA · PRIORIZADO (dentro do TB-51d, item 3)**: toda execução, com ou sem mudança, deixa um registro de
  vida FORA do PR (ex.: uma issue fixa "Saúde do motor de tarifas" atualizada a cada execução, ou um status no
  repositório); o aviso de idade reprova quando esse registro envelhece.
- **16d · coberto**: com o ruleset do TP-03b a frase do `catalog-diff.ts:8` passa a ser verdade; a do `exemption.ts` morre
  com o TP-13a.
- **16e · PRIORIZADO (baixo) · (ARQ-02)**: uma função de identidade de entrada (as três — `entryKey` ×2 e
  `chaveDeterminantes` — viram uma); `leafChanges` compara JSON canônico (ordem das chaves não importa); acentos.


### TP-17 — `fee-ingest`, as auditorias e a suíte · PRIORIZADO · → ARQUITETURA (ARQ-09)

**Origem**: leitura de `catalog-artifact.artifact.test.ts` (por estrutura, 217) e `workflow-audit.test.ts` (integral,
97); suíte **executada** (`vitest run`: **273 testes, todos passam, 5,3 s**); conferida a validação pelo schema do
cliente em `apps/web/src/shared/fee-catalog/fee-catalog.artifact.test.ts:33–38`, 2026-12-07.

**Como está** (para não redescobrir):
- `catalog-artifact`: sobre o artefato servido real — `checkBandCoverage`, colisão de id, entrada → nó da espinha,
  comissão em (0, 30], ponto fixo (fatia vazia ⇒ SEM_PR sem mover byte); meta-guarda (quem lê o artefato se chama
  `*.artifact.test.ts`; exceção morta proibida); não-vacuidade por bloco.
- `workflow-audit`: nenhum segredo `ML_*`, nenhuma sonda removida; no `fee-refresh.yml`, só `GITHUB_TOKEN`, os dois
  gatilhos e o cabeçalho "RA1".
- Confirmado (TP-13c): a validação pelo schema do cliente vem do `apps/web` (`parseFeeCatalog`), via `gate:artifact`.
- Os anexos deste bloco estão no TP-05a (o teste que obriga o comentário falso) e no TP-14a (nenhuma suíte o vê).
- **Elogio**: a meta-guarda deriva quem roda no `gate:artifact` pelo nome, sem lista curada; a faixa (0, 30] é uma
  segunda porta para os valores do TP-10a; o ponto fixo testado sobre o artefato publicado.

#### TP-17a — Um teste obriga o comentário falso a continuar falso · ANALISAR · PRIORIZADO (coberto: TP-05a)

- `workflow-audit.test.ts:81–89` exige que o cabeçalho do `fee-refresh.yml` diga que "o laço NÃO dispara sozinho"
  ("manual", "main", "workflow_dispatch"). O medido no TP-05a é o oposto. Corrigir o comentário exige quebrar o teste:
  ele fixa como requisito uma crença (o risco aceito "RA1") que deixou de ser verdade quando o `main` recebeu o
  arquivo.

#### TP-17b — A "tautologia útil" não protege nada · ANALISAR · PRIORIZADO (baixo)

- `workflow-audit.test.ts:92–97` compara `feeRefreshExiste` com `existsSync(<mesmo caminho>)` — a mesma expressão, não
  pode falhar. O comentário (`:63–65`) diz que ela "falha se a onda 2 tiver entregue o workflow sem que este bloco
  tenha rodado"; não falha. É a lição citada ("um `skipIf` que nunca acorda é um guarda que não existe") virada guarda.
  O arquivo existe desde agosto: o `skipIf` já pode sair.

#### TP-17c — "Compor → validar → escrever" é "compor → escrever → validar depois" · ANALISAR · PRIORIZADO

- `build.mjs:1` promete validar antes de escrever; ele escreve artefato e semente sem validar, e a validação vem no
  passo seguinte do workflow (`gate:artifact`). No CI o inválido fica no runner e é descartado; num `pnpm fee:build`
  local ("o mesmo comando que um humano roda") fica no working tree até alguém rodar o gate.

#### TP-17d — Nenhuma suíte vê o TP-14a · ANALISAR · PRIORIZADO

- `compose.test.ts` prova o rótulo parado num mês só de revisão; o teste web prova a regra sobre o artefato
  commitado; nenhum teste compõe esse mês e o passa pela regra web. 273 + 232 verdes, laço quebrado — a lição do
  014/US4 ("uma suíte verde não prova um programa que roda"); quem pegou foi a execução real de setembro.

#### TP-17e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- O `README` do pacote descreve só o 014 (ingestão da Amazon); não menciona composição, vereditos nem o laço do 017.

**Decisão do dono (2026-12-08)** — como sugerido:
- **17a · coberto pelo TP-05a**: o cabeçalho do `fee-refresh.yml` e o `workflow-audit.test.ts:81–89` são corrigidos
  juntos — o teste passa a afirmar que o laço dispara sozinho e que a vida é conferida (TB-51d).
- **17b · PRIORIZADO (baixo)**: saem a tautologia (`feeRefreshExiste` × `existsSync` do mesmo caminho) e o `skipIf`.
- **17c · PRIORIZADO**: compor → validar (esquema Zod único) → só então escrever artefato e semente — o inválido nunca toca
  o disco, nem no `pnpm fee:build` local.
- **17d · PRIORIZADO** (lição do 014/US4: pelo menos uma lente executa a porta de entrada): o teste composto do TP-14a; e
  um job no CI que executa o motor de ponta a ponta sobre evidências gravadas (as páginas/respostas guardadas pelo item
  1 do TB-51d), sem rede, em todo PR.
- **17e · PRIORIZADO (baixo)**: o README do pacote reescrito como o mapa do motor (TB-51d), sem contagens à mão.


### TP-18 — `packages/repo-audit`: o guarda da regra de comentários · PRIORIZADO

**Origem**: leitura de `tests/scan.ts` (161), `comment-density.test.ts` (117) e `doc-anchors.test.ts` (~200); suíte
**executada** (2 arquivos, **11 testes, todos passam, 1,3 s**); **medido**: a base (2026-09-02, 7389 linhas) contra a
medição atual (7389, 296 arquivos, nenhuma folga); docstrings de `backend/app` por `ast`; as 160 âncoras e as 7 com
seção; `@doc` fora das extensões varridas (nenhum), 2026-12-07.

**Como está** (para não redescobrir):
- `scan.ts`: 4 árvores (`apps/web/src`, `pricing-core/src`, `fee-ingest/src`, `backend/app`), só `.ts`/`.tsx`/`.py`,
  fora testes e o cliente gerado; marcador com estado (continuação de bloco em JSX); mede total, maior bloco e blocos
  de 3+ linhas de prosa.
- `comment-density.test.ts`: catraca por arquivo (estrita) e total absoluto; arquivo novo com teto de 4 blocos e bloco
  de até 6 linhas; `ATUALIZAR_BASELINE=1` regrava a base.
- `doc-anchors.test.ts`: gramática e 100 colunas; toda âncora resolve; seção existe; nenhum DEC/FONTE órfão; ponteiros
  de volta conferidos.
- **Elogio**: total absoluto em vez de razão, com o porquê medido; `proseBlocks` nascido dos 17 blocos que o pico não
  via; as 100 colunas impedem a âncora de virar parágrafo "por construção"; os dois lados do link conferidos.

#### TP-18a — A docstring Python é invisível ao guarda · ANALISAR · PRIORIZADO

- `isLineComment` reconhece `//`, `#` e `/* */`; `"""…"""` não conta. Medido em `backend/app` (`ast`): **1489** linhas
  de docstring, **81** acima do teto de 6 linhas; maiores `models/__init__.py` (33), `scripts/erase_account.py` (32),
  `api/history.py` (31), `Snapshot` (28), `Scenario` (28). No `lib/name_norm.py` (docstring de 20 linhas, TB-50c) o
  guarda mede maior bloco 4 e 1 bloco de prosa.
- A regra "zero decisão no código, contrato de até 6 linhas" vale de fato só para o TypeScript e o `#` do Python: os
  achados de "decisão presa em docstring" da aba Backend (TB-36a, TB-42a, TB-49e, TB-50c…) passam sem sinal.

#### TP-18b — Árvores e extensões numa lista à mão · ANALISAR · PRIORIZADO (baixo)

- Fora: `backend/alembic/` (docstrings longas, TB-20/21), os `.mjs` (`build.mjs`, `build-amazon.mjs`), YAML, `.sh`,
  `.cjs` e o próprio `repo-audit`. Um pacote novo em `packages/` não é varrido até alguém lembrar (família da lista à
  mão que falha calada). Hoje não há `@doc` nessas extensões: o que fica fora é a densidade, não as âncoras.

#### TP-18c — A catraca só aperta à mão · ANALISAR · PRIORIZADO (baixo)

- Hoje a base é igual à medição (regravada no fim da última rodada). Mas um arquivo que perde comentários não baixa o
  próprio teto: a folga fica guardada para a próxima recaída até alguém rodar `ATUALIZAR_BASELINE=1` — que também
  aceita qualquer estado como base nova. O diff do `baseline.json` no PR é a única trava. Mesma forma do TP-02d.

#### TP-18d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- O teste 2b procura o texto da seção em qualquer lugar do documento, não num título: "§7" inventado passaria no
  ADR-0001 porque "7" aparece no texto. Das 160 âncoras, 7 têm seção e as 7 casam com títulos reais (teórico).

**Decisão do dono (2026-12-08)** — como sugerido:
- **18a · PRIORIZADO**: o `scan.ts` passa a ler docstrings Python (`"""…"""`), com a mesma regra do JSDoc —
  contrato até 6 linhas fica; mais que isso é decisão e vira âncora `@doc`; as 81 docstrings acima do teto entram na
  catraca como dívida que só diminui (muitas já decididas nos TB).
- **18b · PRIORIZADO (baixo)**: a guarda descobre sozinha as árvores (todo `packages/*`, `apps/*`, `backend/app`,
  `backend/alembic`) e as extensões do TP-01d (`.mjs`, `.cjs`, `.sh`, YAML); as exceções numa lista curta e explícita.
- **18c · PRIORIZADO (baixo)**: o teste falha quando a base está folgada em relação à medição (obriga a apertar); o
  `ATUALIZAR_BASELINE=1` só aceita diminuir.
- **18d · PRIORIZADO (baixo)**: a seção da âncora (`§N`) tem de casar com um TÍTULO do documento, não com texto solto.


### TP-19 — `fee-ingest`: os 11 testes colocados e o `tsconfig.json` (lacuna de cobertura) · PRIORIZADO (baixo) · → ARQUITETURA (ARQ-09)

**Origem**: lacuna apontada na conferência de cobertura (§6 do Fechamento). Leitura por estrutura dos 11 testes
(`amazon-collector.artifact`, `amazon-parse`, `artifact-fixed-point.artifact`, `exemption`, `inert-fields`,
`pr-artifacts`, `pr-body`, `seed-projection.artifact`, `slice-exhaustive.artifact`, `slice.artifact`, `verdict`; 1980
linhas) e integral do `tsconfig.json`, 2026-12-07.

**Como está** (para não redescobrir):
- O coletor nunca escreve (provado pelo que o módulo exporta); fatia exaustiva; ponto fixo; canárias, piso, colisão e
  faixa inválida abortam antes da fatia; remoção só sob exaustividade. O parser testado na forma real e dos dois lados
  do limiar, com as recusas. A dispensa, os inertes e os vereditos; o corpo do PR com ausência afirmada; a semente
  como projeção; as duas fechaduras do hotfix A2; a regra da folha lida.
- `tsconfig.json`: estende a base, `noEmit`, `resolveJsonModule`, `allowImportingTsExtensions`, `include: ["src"]`.
- **Elogio**: ausência afirmada onde importa (`pr-body`, hotfix A2 byte-idêntico); célula testada dos dois lados do
  limiar; a fronteira do coletor provada pelo que ele exporta.

#### TP-19a — O `tsconfig` não confere os `.mjs`, e o defeito do TP-15a mora lá · ANALISAR · PRIORIZADO (baixo)

- `include: ["src"]` sem `allowJs`/`checkJs` deixa `build.mjs` e `build-amazon.mjs` fora do `tsc`. Com `checkJs`, o
  `desfecho.dispensa` do TP-15a (campo inexistente no `RunOutcome`) seria erro de compilação. Os `.mjs` são isentos de
  cobertura e de tipo — a metade da lição "nenhuma regra num lugar isento" que o pacote não aplicou.

#### TP-19b — Os defeitos do laço aparecem nos testes, mas nenhum teste os enxerga · ANALISAR · PRIORIZADO (coberto: TP-14b/c, TP-17d)

- `amazon-parse.test.ts:138` fixa que o parser lança com célula irreconhecível (certo no nível do parser); nenhum
  teste confere que o coletor transforma a exceção em ABORTADO (TP-14c), e não há fixture da página em inglês (TP-14b).
  Os dois CLIs, onde moram o TP-14c e o TP-15a, não têm teste.

#### TP-19c — Títulos de teste com os nomes antigos · ANALISAR · PRIORIZADO (baixo)

- Os `describe` usam `lerPermissaoDeDispensa`, `classificarDispensa`, `escreverArtefatosDePr`, `projetarSemente`,
  `aplicarFatia`; no código as funções são `readExemptionGrant`, `classifyExemption`, `writePrArtifacts`,
  `projectSeed`, `applySlice`. Buscar o teste pelo nome da função não o encontra.

#### TP-19d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `inert-fields.test.ts:45` confere "os DOIS consumidores" (`refresh`, `catalog-diff`); o terceiro (`pr-body`), que o
  próprio `inert-fields.ts` anuncia, fica fora da guarda.
- `amazon-parse.test` mistura títulos em inglês e em português sem acento (`:171–265`, TB-07e).
- O `tsconfig` não declara `types: ["node"]`, ao contrário dos irmãos (funciona pela inclusão padrão dos `@types`).

**Decisão do dono (2026-12-08)** — como sugerido:
- **19a · PRIORIZADO (baixo)**: `build.mjs` e `build-amazon.mjs` viram `.ts` (o Node 24 executa TypeScript removendo os
  tipos, sem passo de build) e entram no `tsc`; com o TP-15a (são só porta), não sobra lugar isento de tipo nem de
  cobertura.
- **19b · coberto** pelo TP-14b/c (um teste por tipo de falha, com a página em inglês como evidência gravada) e pelo
  TP-17d (o motor de ponta a ponta no CI exercita os scripts).
- **19c · PRIORIZADO (baixo)**: os `describe` usam o nome atual da função + o comportamento (regra do TB-61a/TF-40f).
- **19d · PRIORIZADO (baixo)**: o teste dos campos inertes descobre todos os consumidores (quem importa a lista), não uma
  lista à mão — o `pr-body` entra; acentos; `types: ["node"]` no `tsconfig`.


### TP-20 — As dependências JavaScript (lacuna de cobertura) · PRIORIZADO

**Origem**: lacuna apontada na conferência de cobertura (§6 do Fechamento). **Executados** na raiz, só leitura:
`pnpm audit --json`, `pnpm audit --prod --json` e `pnpm outdated -r --format json`, 2026-12-07. Os números são o que o
banco de avisos do npm reporta nesta data; o **alcance** de cada aviso no nosso uso **não foi conferido**.

**Como está** (para não redescobrir):
- `pnpm audit` (152 dependências): **17 críticos, 93 altos**, 82 moderados, 14 baixos.
- `pnpm audit --prod`: **2 críticos** — `seroval` (via `@tanstack/react-router`), `websocket-driver` (via `firebase`);
  **13 altos** — `@grpc/grpc-js` (via `firebase`), `zod`; 1 moderado (`protobufjs`).
- Críticos só de desenvolvimento: `orval` (12 avisos de execução de código via OpenAPI maliciosa; o nosso é gerado por
  nós, mas o `orval` roda no CI), `handlebars` (via `eslint-plugin-boundaries`), `cross-spawn` (via `eslint`),
  `proxy-addr` (via `firebase-tools`).
- `pnpm outdated -r`: **41** atrasados, **9 MAJOR** — TypeScript 5.9 → 7, vitest 4 → 5, firebase 12 → 13, Sentry
  10 → 11, vite-plugin-pwa 1 → 2, jsdom 29 → 31, jest-dom 6 → 8, eslint-plugin-boundaries 6 → 7, coverage-v8 4 → 5.

#### TP-20a — Boa parte dos críticos e altos se corrige sem trocar de MAJOR · OBRIGATÓRIA · PRIORIZADO · antes do primeiro deploy

- Pelas versões corrigidas que o próprio `audit` informa: `orval` 8.19 → 8.52 (aviso exige ≥ 8.21), `zod` 4.4 → 4.6.7
  (≥ 4.6.6), `vite` 8.1 → 8.4 (≥ 8.1.6), `@tanstack/react-router` com 1.171 disponível. Uma atualização do lockfile
  dentro das faixas declaradas fecha uma parte (não rodada: escreve no `pnpm-lock.yaml`). O `websocket-driver` do
  `firebase` provavelmente exige o firebase 13 (MAJOR).

#### TP-20b — O alcance dos críticos de produção precisa ser conferido · ANALISAR · PRIORIZADO

- `@grpc/grpc-js` é código de Node dentro do SDK do Firebase e pode não entrar no bundle do navegador; `seroval` é a
  serialização do roteador. Conferir no bundle gerado antes de priorizar.

#### TP-20c — Pequenos · ANALISAR · PRIORIZADO (coberto: TP-13c, TB-05a)

- O `zod` do `fee-ingest` aparece na auditoria de produção sem ser usado (TP-13c): risco carregado de graça.
- Liga com o TB-05a (backend parado desde julho) e com a memória da reentrada (TS 7, vitest 5, Sentry 11), agora com
  números do lado JS.

**Decisão do dono (2026-12-08)** — como sugerido:
- **20a · OBRIGATÓRIA · PRIORIZADO · antes do primeiro deploy**: (1) primeiro, atualizar o lockfile dentro das faixas
  declaradas (`orval` ≥ 8.21, `zod` ≥ 4.6.6, `vite` ≥ 8.1.6, roteador), com o gate completo; (2) depois, as versões
  maiores em lotes isolados (Firebase 13 — o `websocket-driver` —, TypeScript 7, Vitest 5, Sentry 11…), cada uma na sua
  mudança (padrão do TB-05a); (3) a ferramenta da auditoria no CI que o TB-05a deixou para esta aba: `pnpm audit` (JS) +
  `pip-audit` (Python), ou o OSV-Scanner lendo os dois lockfiles (conferir o suporte ao `uv.lock`) — reprova em crítico
  ou alto de PRODUÇÃO; desenvolvimento entra como relatório; (4) a atualização automática semanal (Dependabot ou
  Renovate, TB-05a) cobre os dois lados.
- **20b · PRIORIZADO**: medir no bundle gerado quais módulos dos avisos de produção (`@grpc/grpc-js`, `seroval`,
  `protobufjs`) chegam ao navegador antes de priorizar as versões maiores; o que não está no bundle desce de prioridade,
  com a medição registrada.
- **20c · coberto**: o `zod` do `fee-ingest` passa a ser usado (TP-13c) e sobe junto na versão corrigida; os números ligam
  com o TB-05a.

# 021 — Brief: Gate e CI honestos (FT-01)

**Status**: rascunho de produto (entrada do `/speckit-specify`) · **Autor**: product-owner · **Data**: 2026-12-13
**Origem**: backlog `docs/homologacao/tecnica/familias-e-backlog.md` FT-01 (linha 118; custo **P**; opus = não; sem
deploy), nº 2 da sequência (§3.2). Decisões do dono de 2026-12-08 em `paralelos.md` (TP-01, TP-03) e `backend.md`
(TB-54). Família F-13 ("guarda que passa calada sem a própria ferramenta").
**Natureza**: fatia de **ferramenta e CI**. Não muda tela, contrato, `pricing-core`, catálogo nem regra de negócio.
Muda `lefthook.yml`, `package.json`, `.github/workflows/ci.yml`, uma ação composta nova, `scripts/check-action-pins.sh`,
`backend/tests/conftest.py`/`helpers.py`, o template de PR e textos.
**Por que agora**: destrava a FT-04, a FT-10 e a FT-26 (que precisa de Docker no gate) e faz cada PR seguinte ter prova.

> Convenção: **[medido]** = li hoje (2026-12-13) no arquivo do branch `021-gate-ci-honesto` (= `develop` `0c49584`);
> **[inferência]** = conclusão minha a partir do medido, com confiança; **[conhecimento]** = fato geral da ferramenta,
> não medido aqui, com confiança. Nenhum número é inventado.

---

## 1. O problema, em palavras simples

O "gate" é a bateria de verificações que roda antes de o código sair da máquina (no `git push`) e de novo no GitHub (o
CI). Um gate **honesto** cumpre duas promessas:

- **Vermelho quer dizer defeito real, e diz qual.** Hoje, com o Docker desligado (ele fica no SSD externo e às vezes
  não está ligado), o push espera ~4 minutos e reprova dizendo "cobertura insuficiente". A causa verdadeira é "o Docker
  está parado". A mensagem aponta para o lugar errado.
- **Verde quer dizer que tudo o que devia rodar rodou.** Hoje há três buracos: (1) o CI só roda em `develop`, `main`,
  `release` e em PR, então um branch empurrado sem PR fica sem prova (foram 70 commits no `019-polish`); (2) o resumo
  final `ci-pass` aceita um job **pulado** como se tivesse passado; (3) a validação de YAML se desliga sozinha, em
  silêncio, quando falta o PyYAML.

O resto da fatia é arrumação da mesma família: preparação do CI copiada quatro vezes, dois jeitos de rodar os testes
JS, a base da suíte do backend com uma lista à mão e pequenos textos que envelheceram.

---

## 2. Os pontos: o que dizem e como estão hoje

Conferido contra o código atual. A homologação foi lida num tree mais antigo; o `ci.yml`, o `lefthook.yml` e o
`conftest.py` não mudaram desde então nos trechos citados.

| Ponto | O que afirma | Como está hoje (arquivo:linha) | FT-01? |
|---|---|---|---|
| **TP-01a** | Sem Docker, o push reprova por "cobertura", depois de ~4 min | **Vale.** `package.json:20–22`: `gate:all` = `gate:fe && gate:be`, sem nenhuma checagem de Docker; o pytest roda com `--cov-fail-under=82` (`:21`). Medido em 2026-12-06: 60,32% e `FAIL Required test coverage of 82% not reached` | **Sim** (US1) |
| **TP-01b** | Dois jeitos de rodar os testes JS; dois nomes para o gate | **Vale.** `package.json:15` `test` = `pnpm -r test` (config de cada pacote); `:16` `test:coverage` = config da raiz. `vitest.config.ts:20` e `apps/web/vitest.config.ts:15–18` repetem o `testTimeout`. `package.json:19` `gate` = alias de `gate:all` | **Sim** (US7) |
| **TP-01c** | `graph:*` e `post-merge` dependem do `graphify`, que nenhum manifesto declara | **Parcial.** `scripts/graph-refresh.sh:20–22` já avisa quando o `graphify` falta, mas o conselho é circular ("fallback: pnpm graph:update", que também precisa do `graphify`). `package.json:25–26` chama `graphify` direto: sem ele, sai o erro cru do shell. **Não existe `README.md` na raiz** (a decisão diz "o README diz como instalar") | **Sim** (US9) |
| **TP-01d** | Decisão escrita em YAML, fora da vista do `repo-audit` | **Vale.** `lefthook.yml:26–36`; `packages/repo-audit/tests/scan.ts:15` `EXTENSIONS = [".ts", ".tsx", ".py"]` | **Não**: o backlog o põe na **FT-03** (linha 120). Ver P4 |
| **TP-03a** | Commits empurrados sem PR nunca passam pelo CI | **Parcial.** Os 70 commits do `019-polish` foram provados pela A0 (PR #68, `fe023b2`, mergeada com CI verde, segundo a memória do projeto). A causa continua: `ci.yml:4–6` dispara só em `push` para `[develop, main, release]` e em `pull_request` | **Sim** (US3) |
| **TP-03b** | `ci-pass` aceita `skipped` como verde | **Vale.** `ci.yml:166` procura só `failure`/`cancelled`. Hoje nenhum job tem `if:`. O resumo também só enxerga os jobs listados à mão em `needs` (`:161`) | **Sim**, só a agregação (US4). O ruleset fica fora (CFG-1, adiado) |
| **TP-03c** | A validação de YAML se desliga sem `python`/PyYAML | **Vale.** `check-action-pins.sh:64–67` (sem python → `exit 0`) e `:72–74` (sem PyYAML → `exit 0`). O `ci.yml` não instala PyYAML (`:133–138`) | **Sim** (US5) |
| **TP-03d** | Preparação do ambiente copiada 4×; versões digitadas por job | **Vale.** `ci.yml` repete pnpm → node → uv → install → sync em `gate` (`:20–31`), `build` (`:41–47`), `contract-drift` (`:54–65`) e `e2e` (`:77–97`); uv também em `migration-guard` (`:121–125`). `node-version: 24` digitado 4× e `"3.12"` 4×, contra `.nvmrc` (`24`) e `backend/pyproject.toml:5`/`:55`. **Achado novo:** o guarda de pins lê só `.github/workflows/*.yml` (`check-action-pins.sh:20`); mover os `uses:` para uma ação composta os tiraria da vista do guarda | **Sim** (US6) |
| **TP-03e** | Pequenos: template, comentário do e2e, SHA × `# vN`, comentários do script | **Vale.** `pull_request_template.md:6` "`pnpm gate` + backend gate" (em inglês); `ci.yml:89` "applies migration 0001" (hoje vai até a 0009); o guarda não confere SHA × `# v4`; `check-action-pins.sh:2–16`, `:50–59`, `:88–94` com prosa de decisão, sem acento | **Parcial**: template e comentário do e2e **sim** (US9). SHA × `# vN` vai com a **FT-04** (TB-05a). Prosa do script vai com a **FT-03** (o scanner ainda não lê `.sh`) |
| **TB-54a** | O "pula sem Docker" é um decorador por teste, e um teste ficou sem | **Vale.** `conftest.py:51–57` define `requires_db`, usado em 32 arquivos (71 ocorrências). `test_entitlement_gate.py:143` pede `migrated_db` sem `@requires_db` → ERROR sem Docker | **Sim** (US2) |
| **TB-54b** | Sem Docker, o gate local prova 27% da suíte (176 de 643) | **Vale** (medido em 2026-12-05). O backlog o marca como fechado pelo TP-01a (linha 304) | **Sim**, via US1/US2 |
| **TB-54c** | `_BILLING_TEST_MODULES` à mão, e a docstring diz "two" | **Vale.** `conftest.py:101–108` lista 6 módulos; `:113` diz "the two billing test modules". Existem 10 arquivos `test_billing_*`. O isolamento é por uid único, sem limpeza | **Sim**, a pasta e o stub por pasta (US8). O isolamento por transação desfeita depende da P3 |
| **TB-54d** | `helpers.py` promete "one source", e há cópias | **Vale.** `helpers.py:1`; `def _premium`/`db_client`/`_patch_verify` em 14 arquivos (26 definições) | **Não**: o backlog o põe na **FT-05** (linha 122). Ver P4 |
| **TB-54e** | Pequenos: `seed_grant` com `0`, docstring, ambiente herdado, acentos | **Vale.** `helpers.py:62` `if expires_delta_h` (0 vira "sem vencimento"); `:57` grava sempre `'beta'`; `conftest.py:76` "apply migration 0001" (o código migra até o `head`, `:89`); `:28` o `client` herda `P3D_*` do shell; `:86` o `migrated_db` altera `os.environ`; `:132–145` sem acento | **Sim** (US8). A fonte única de configuração do app (TB-06b) fica na FT-21 |
| **TP-16d** | Proteção afirmada num arquivo e negada no outro | **Vale.** Marcado "coberto: TP-03b, TP-13a": a frase de `catalog-diff.ts:8` só fica verdadeira com o **ruleset**, que foi adiado | **Não muda o escopo.** Fica na FT-49 (backlog linha 196) e espera a CFG-1 |

**Diferença com o pedido** [medido]: a linha 118 do backlog lista TP-01a/b/c, TP-03a–e e TB-54a/b/c/e. O **TP-01d** e o
**TB-54d** não estão nela: estão na FT-03 e na FT-05. Este brief segue o backlog. A P4 pergunta se o dono quer trazê-los.

---

## 3. User stories e critérios de aceite

Regra transversal (lição do projeto: guarda que nunca falha não prova nada): **todo critério tem prova
não-vacuidade.** Vale o vermelho-antes (gravar a saída de hoje) ou a mutação (quebrar de propósito e ver a guarda
ficar vermelha). As saídas antes e depois vão para o `dod-evidence.md` da 021.

### US1 (P1) — Com o Docker parado, o gate diz "Docker" em segundos

*Como dono, quero que o push sem Docker reprove na hora e diga a causa verdadeira. Não quero esperar 4 minutos para
ler "cobertura".* (TP-01a, TB-54b; decisão do dono: checagem no **início** do gate, antes do `gate:fe`, e o push
**exige** Docker.)

**Critérios de aceite**
1. **Given** o Docker parado · **When** `pnpm gate:all` · **Then** sai com código ≠ 0 em **≤ 10 s**, antes de qualquer
   passo do `gate:fe` (nenhuma saída do prettier/eslint), com mensagem em pt-BR que **nomeia o Docker** e diz o que
   fazer. A mensagem diz também por que o gate exige Docker: sem ele, a suíte prova só ~27%. As palavras "coverage" e
   "cobertura" **não** aparecem.
2. **Given** o Docker **travado** (`docker version` responde, mas o daemon não atende; a memória do projeto registra
   esse estado) · **When** `pnpm gate:all` · **Then** sai ≠ 0 em **≤ 20 s** com "o Docker não respondeu". O gate não
   fica pendurado.
3. **Given** o Docker parado · **When** `pnpm gate:be` sozinho · **Then** acontece o mesmo que no critério 1.
4. **Given** o Docker parado · **When** `git push` · **Then** o pre-push reprova com a mesma mensagem.
5. **Given** o Docker saudável (local e no CI) · **When** o gate roda · **Then** a checagem passa em ≤ 3 s, e os passos
   seguintes são os mesmos de hoje, na mesma ordem.
6. **Paridade D4 preservada:** `lefthook.yml` e `ci.yml` continuam chamando o **mesmo literal** `pnpm gate:all`. A
   checagem vive dentro dele, não num passo só do CI nem só do hook.
7. A checagem funciona no Git Bash do Windows da casa e no runner Ubuntu, sem depender de `jq` ou `bc`.

**Prova não-vacuidade**: (a) vermelho-antes: gravar a saída e o tempo de hoje (≈ 4 min, "Required test coverage of 82%
not reached"); (b) depois: Docker parado **e** Docker apontado para um endereço inexistente, as duas saídas gravadas;
(c) mutação: desligar a checagem e ver a mensagem de cobertura voltar.

### US2 (P1) — Teste de banco nunca vira verde pulado no gate; fora dele, pula sozinho e avisa

*Como dono, quero que pular por falta de banco seja visível e automático para quem roda o pytest à mão. Dentro do
gate, quero que isso seja **impossível**.* (TB-54a; decisão "o pulo vive dentro da fixture `postgres_url`" + decisão
01a "verde de 27% não é prova".)

**Critérios de aceite**
1. **Given** o Docker parado · **When** `uv run pytest` direto (fora do gate) · **Then** **0 ERROR**, todo teste de
   banco sai como SKIPPED com motivo que nomeia o Docker, e os testes sem banco rodam. Hoje dá 1 ERROR (medido em
   2026-12-05).
2. **Given** `test_signed_out_is_401_before_any_entitlement_check` · **Then** ele não pede mais `migrated_db` e
   **passa** sem Docker.
3. **Given** a pasta `backend/tests` · **Then** `requires_db` tem 0 ocorrências. O pulo vive num lugar só (a fixture do
   banco), e um teste novo que use o banco é coberto sem lembrar de nada.
4. **Given** o modo gate (`gate:all`/`gate:be`, local ou CI) e o banco inalcançável por qualquer motivo depois da
   checagem da US1 · **When** um teste de banco roda · **Then** ele **falha** em vez de pular, e a mensagem nomeia a
   causa.
5. **Given** o Docker saudável · **Then** o número de testes coletados é igual ao de antes da fatia (nenhum teste some
   na troca do decorador pela fixture). O único SKIP que continua permitido é o portão de cutover E6-01
   (`test_billing_security.py:308`), fora de escopo (CFG-5).

**Prova não-vacuidade**: mutação com um teste novo que pede `migrated_db` sem decorador, com o Docker parado. No modo
direto ele deve sair SKIPPED; no modo gate, FAIL. As duas saídas vão gravadas.

### US3 (P1) — O CI é o teste da revisão: todo PR para um branch oficial roda a bateria completa

*Como dono, quero que nenhum código chegue a `develop`, `main` ou `release` sem ter passado pela revisão com o CI
verde.* (TP-03a; **decisão do dono 2026-12-14, P2** — substitui a proposta anterior "CI em push de qualquer branch":
"os testes precisam ser realizados sempre que a gente estiver fazendo review de código; fez review para subir em
alguma das branches oficiais, é necessário rodar o teste normalmente".)

**Critérios de aceite**
1. **Given** um PR aberto para `develop`, `main` ou `release` · **Then** o workflow CI roda no SHA da ponta do PR e a
   página do PR mostra o `ci-pass` desse SHA. (Hoje o gatilho `pull_request` já existe em `ci.yml:4–6`; o critério
   fixa que ele **continua** existindo e cobre os três branches oficiais.)
2. **Given** um push num branch de trabalho **sem** PR · **Then** o CI **não** precisa rodar: a prova desse código
   acontece quando ele entrar em revisão. Nenhum gatilho novo de push é criado.
3. **Given** um merge em `develop`/`main`/`release` · **Then** o push resultante continua rodando o CI, como hoje.
4. **Regra de processo, registrada no `docs/environments.md`:** código só entra num branch oficial por PR com CI
   verde. A **imposição** pelo GitHub (ruleset exigindo `ci-pass`) é a metade da CFG-1 adiada para o provisionamento
   — fora desta fatia.
5. O cancelamento de execuções antigas fica **como hoje** (`ci.yml:8–10`). A exigência futura do deploy ("só sobe o
   SHA com `ci-pass` verde") é da FT-10 e entra lá como pendência nominal.

**Prova não-vacuidade**: o próprio PR desta fatia mostra a execução no SHA da ponta (link no `dod-evidence`); e um
teste de leitura do `ci.yml` falha se o gatilho `pull_request` for removido ou restringido a menos branches oficiais
(mutação: remover o gatilho e ver o teste vermelho).

### US4 (P1) — `ci-pass` só fica verde se todos os jobs passaram

*Como dono, quero que o verde final signifique "tudo rodou e tudo passou". Pulado não é verde.* (TP-03b, metade do
código; o ruleset fica fora, §5.)

**Critérios de aceite**
1. **Given** um job que termina `skipped` · **Then** o `ci-pass` **falha** e diz qual job e com que resultado.
2. **Given** `failure` ou `cancelled` · **Then** falha. **Given** todos `success` · **Then** passa.
3. **Given** um job novo em `ci.yml` que não entrou na lista do `ci-pass` · **Then** uma guarda reprova. "Todos os jobs"
   são todos os do arquivo, não os que alguém lembrou de listar em `needs` (`ci.yml:161`).
4. O `ci-pass` continua rodando sempre (`if: always()`); ele mesmo não pode ser pulado.

**Prova não-vacuidade**: (a) a regra testada nos quatro estados (`success`, `failure`, `cancelled`, `skipped`), com
vermelho-antes: a expressão de hoje dá verde com `skipped`; (b) uma execução real no branch com um job temporário
`if: false`, `ci-pass` vermelho, link gravado e job removido; (c) mutação do critério 3: um job fora de `needs` deixa a
guarda vermelha.

### US5 (P2) — A validação de YAML não se desliga sozinha no CI

*Como dono, quero que, no CI, a falta da ferramenta reprove em vez de virar aviso.* (TP-03c; decisão "no CI o PyYAML é
instalado e a falta reprova; localmente, segue o aviso".)

**Critérios de aceite**
1. **Given** o CI · **Then** o PyYAML é instalado pelo próprio workflow, sem depender do que vem na imagem do runner.
2. **Given** o CI sem `python` ou sem PyYAML · **When** `check-action-pins.sh` roda · **Then** sai ≠ 0 com mensagem
   clara.
3. **Given** a máquina local sem PyYAML · **Then** imprime o AVISO e sai 0, como hoje.

**Prova não-vacuidade**: mutação. O script em modo CI com um python sem PyYAML sai 1; o mesmo cenário em modo local
sai 0 com aviso. As duas saídas vão gravadas.

### US6 (P2) — A preparação do CI num lugar só, com as versões lidas dos arquivos

*Como dono, quero trocar a versão do Node ou do Python num lugar só, e que o guarda de pins continue enxergando cada
action.* (TP-03d, ARQ-02.)

**Critérios de aceite**
1. **Given** o `ci.yml` · **Then** não tem nenhuma versão de Node ou Python digitada. O Node vem do `.nvmrc`; o Python
   vem do `backend/pyproject.toml`.
2. **Given** os jobs que preparam ambiente · **Then** pnpm → node → uv/Python → install → sync vivem numa ação composta
   local, chamada por cada job que precisa (com opção para quem não usa Python, como `build`, e para o Java do `e2e`).
   O `checkout` fica em cada job: veja a §4, premissa 2.
3. **Given** um `uses:` sem SHA **dentro da ação composta** · **Then** o guarda de pins reprova. O guarda passa a ler
   também `.github/actions/**`, e a validação de YAML também.
4. **Given** a fatia aplicada · **Then** os jobs têm os mesmos nomes e o mesmo resultado (todos verdes). Nenhum job some
   do `ci-pass`.

**Prova não-vacuidade**: (a) vermelho-antes do critério 3: hoje o guarda não lê `.github/actions/`
(`check-action-pins.sh:20`), e um `uses:` sem SHA ali passa; (b) mutação do critério 1: num commit de rascunho, mudar
o `.nvmrc` e ver a versão mudar no log do CI; depois, reverter.

### US7 (P3) — Um jeito de rodar os testes JS e um nome para o gate

(TP-01b.)

**Critérios de aceite**
1. **Given** `pnpm test` · **Then** ele usa a mesma configuração da raiz que o gate usa, e coleta o mesmo número de
   testes que `test:coverage`.
2. **Given** o `testTimeout` · **Then** ele é declarado uma vez e vale para o `apps/web`. Sai a cópia de
   `apps/web/vitest.config.ts:15–18`.
3. **Given** os scripts · **Then** fica só `gate:all` e sai o alias `gate` (§4, premissa 6). O template de PR e
   `docs/templates/dod-evidence.md` passam a citar `pnpm gate:all`. Specs antigas, que são registro histórico, não são
   reescritas.

**Prova não-vacuidade**: mutação do critério 2. Mudar o valor na raiz deve mudar o timeout efetivo do `apps/web`. Hoje
não muda, como diz o próprio comentário em `apps/web/vitest.config.ts:15`.

### US8 (P3) — A base da suíte do backend sem lista à mão e sem armadilha

(TB-54c, só a parte da pasta; TB-54e.)

**Critérios de aceite**
1. **Given** os 10 arquivos `test_billing_*` · **Then** eles vivem numa pasta própria e recebem o `mp_stub` por estarem
   nela. `_BILLING_TEST_MODULES` deixa de existir.
2. **Given** um arquivo novo nessa pasta que pede `mp_stub` · **Then** ele recebe o stub sem editar lista nenhuma. Um
   teste **fora** da pasta que pede `mp_stub` falha com o conserto escrito, como hoje.
3. **Given** a troca · **Then** a cobrança tem o mesmo número de testes coletados, passados e pulados de antes.
4. **Given** `seed_grant(..., expires_delta_h=0)` · **Then** a concessão vence **agora**, sem ficar ilimitada. A origem
   (`source`) vira parâmetro, com padrão que mantém quem já chama.
5. **Given** a docstring do `migrated_db` · **Then** ela diz que migra até o `head`.
6. **Given** uma variável `P3D_*` exportada no shell de quem roda os testes · **Then** a fixture `client` não a herda.
   Fazer o app inteiro ler uma fonte só de configuração é o TB-06b, na FT-21.
7. Os comentários tocados ficam em pt-BR com acento e seguem `docs/PADRAO_DE_COMENTARIOS.md`.

**Prova não-vacuidade**: vermelho-antes nos critérios 4 e 6 (o teste falha hoje); mutação no 2 (arquivo novo na
pasta, sem editar lista).

### US9 (P3) — Ferramentas que avisam e textos que não envelhecem

(TP-01c, TP-03e na parte que cabe aqui.)

**Critérios de aceite**
1. **Given** uma máquina sem `graphify` · **When** `pnpm graph:update` ou `pnpm graph:query` · **Then** sai ≠ 0 com
   mensagem em pt-BR que nomeia o `graphify` e diz onde está a instrução de instalação.
2. **Given** o `post-merge` sem `graphify` · **Then** continua não bloqueando, mas o conselho deixa de ser circular: hoje
   ele manda rodar `pnpm graph:update`, que também precisa do `graphify`.
3. **Given** a instrução de instalação · **Then** ela está escrita num lugar só (§4, premissa 5). O comando é **medido**
   no `/speckit-plan`, não suposto.
4. **Given** o template de PR · **Then** está em pt-BR e cita `pnpm gate:all` como o gate único.
5. **Given** o comentário do e2e (`ci.yml:89`) · **Then** não cita "migration 0001" nem outro número que envelheça;
   diz "até o `head`".

**Prova não-vacuidade**: critério 1 com o `graphify` fora do PATH, saída gravada.

---

## 4. Premissas conferidas e decisões menores (o dono pode vetar)

1. **TP-01d e TB-54d não são da FT-01 no backlog** [medido, linha 118 contra 120/122]. Ficam fora até a P4.
2. **O `checkout` não cabe dentro da ação composta local.** A decisão do 03d põe "checkout → pnpm → …" na ação. Uma ação
   local (`uses: ./.github/actions/...`) só existe depois que o repositório foi baixado, então o `checkout` fica como
   primeiro passo de cada job [conhecimento, 90%]. O resto da decisão vale.
3. **A ação composta criaria um ponto cego no guarda de pins** [medido, `check-action-pins.sh:20`]. Por isso o critério
   3 da US6 é parte da fatia, não um extra.
4. **"Nenhum commit sem prova" na prática significa "a ponta de cada push".** O GitHub roda o CI uma vez por push, sobre
   o último commit, e o `ci.yml:8–10` cancela a execução anterior do mesmo branch [medido + conhecimento, 90%]. O que
   fazer com isso é a P2.
5. **Não existe `README.md` na raiz** [medido]. Proponho pôr a instrução do `graphify` em `docs/environments.md`, que
   já reúne o ambiente, e fazer a mensagem do script apontar para lá. Criar um README só para isso contraria "docs
   enxutos" [inferência, 70%].
6. **Fica o nome `gate:all`** [medido]. É o literal do `ci.yml:32`, do `lefthook.yml:20` e do `CLAUDE.md`. `pnpm gate`
   (curto) só aparece em specs antigas (001–005), no template de PR e em `docs/templates/dod-evidence.md`.
7. **Paridade D4**: as checagens novas da US1/US2 vivem dentro do `gate:all`, então o pre-push e o CI continuam
   chamando o mesmo literal.
8. **Padrão de comentários**: a fatia não acrescenta prosa de decisão em YAML nem em `.sh`; usa uma linha `@doc`
   apontando para DEC/ADR. Até a FT-03 o scanner não lê esses arquivos, então até lá isso é conferido na revisão.
9. **Para o `arquiteto` (técnico, não é decisão do dono)**: um branch com PR aberto roda o CI **duas vezes** (push e
   `pull_request` ficam em grupos de concorrência diferentes, `ci-${{ github.ref }}`). Em repositório público, os
   minutos não são cobrados [conhecimento, 85%], mas o plano gratuito tem limite de jobs simultâneos [conhecimento,
   70%; conferir], e cada execução tem 9 jobs. Também é preciso evitar que push de **tag** dispare o CI [conhecimento,
   80%].

---

## 5. Fora de escopo

- **O ruleset do GitHub (metade CFG-1 do TP-03b)**: exigir o `ci-pass` para mergear em `develop`/`main`, revisão do
  Code Owner, sem bypass para robô. **Adiado para o provisionamento** (dono, 2026-12-11; `familias-e-backlog.md` CFG-1;
  ADR-0040, nota do Status). A FT-01 deixa o `ci-pass` **correto**; torná-lo **obrigatório** é configuração do
  repositório, fora daqui. O merge continua por convenção (o dono autoriza cada um).
- **TP-16d**: a frase de `catalog-diff.ts:8` só fica verdadeira com o ruleset; fica na FT-49.
- **TP-01d**: o `repo-audit` passar a ler YAML/`.sh`/`.mjs`/`.cjs`, e as 11 linhas do `lefthook.yml` e os ~30 do
  `check-action-pins.sh` virarem `@doc` → **FT-03** (salvo P4).
- **TB-54d**: módulo único de auxiliares de teste no backend e o detector de duplicação → **FT-05** (salvo P4).
- **TB-54c, isolamento por transação desfeita**: depende da P3 (recomendação: FT-05).
- **TP-03e, vínculo SHA ↔ `# vN`**: vai com a atualização automática de dependências → **FT-04** (TB-05a).
- **FT-04** (auditoria de dependências no CI), **FT-10** (deploy, inclusive o TP-04b que exige o `ci-pass` do SHA e o
  TP-04e do `check-migrations.sh`), **FT-26** (`alembic check` no gate): a FT-01 só os destrava.
- **TB-06b**: uma fonte de configuração no app → **FT-21**.
- **Usar a ação composta em `deploy.yml` e `fee-refresh.yml`**: os dois repetem `node-version: 24`
  (`deploy.yml:82`, `fee-refresh.yml:62`, `:108`), mas um está inerte e o outro quebrado desde setembro. Adotam a ação
  na FT-10 e na FT-48 (salvo P4).
- O teste pulado de propósito E6-01 (`test_billing_security.py:308`): espera o sandbox do MP (CFG-5).
- Os ganchos `post-commit`/`post-checkout` do `graphify` (fora do lefthook por regra do ADR-0022). Não são tocados.

---

## 6. Fontes

- Pontos e decisões: `docs/homologacao/tecnica/paralelos.md` (TP-01 `:97–150`; TP-03 `:224–284`; TP-16d `:1071`,
  decisão `:1091`); `docs/homologacao/tecnica/backend.md` (TB-54 `:3213–3285`; TB-06b `:480`, decisão `:522`).
- Backlog: `docs/homologacao/tecnica/familias-e-backlog.md` (FT-01 `:118`; FT-03 `:120`; FT-05 `:122`; F-13 `:49`;
  CFG-1 `:213`; sequência `:231`; contagem TB-54b `:304`).
- Ruleset adiado: `docs/adr/0040-motor-de-busca-de-tarifas.md` (nota do Status, `:4`).
- Código lido hoje: `.github/workflows/ci.yml`, `.github/workflows/auto-pr.yml`, `lefthook.yml`, `package.json`,
  `vitest.config.ts`, `apps/web/vitest.config.ts`, `scripts/check-action-pins.sh`, `scripts/graph-refresh.sh`,
  `backend/tests/conftest.py`, `backend/tests/helpers.py`, `backend/tests/test_entitlement_gate.py`,
  `backend/tests/test_billing_security.py`, `.github/pull_request_template.md`, `packages/repo-audit/tests/scan.ts`,
  `.nvmrc`, `backend/pyproject.toml`.
- Regras da casa: `.specify/memory/constitution.md` (Princípio VIII); `docs/PADRAO_DE_COMENTARIOS.md`; ARQ-02 ("o que
  se repete vai para um lugar só"); processo de homologação `docs/homologacao/PROCESSO-HOMOLOGACAO.md`. A fatia sai em
  CORREÇÃO DECLARADA; o dono fecha na segunda passada. Para esta fatia, a segunda passada é empurrar com o Docker
  desligado e ler a mensagem.

**Próximo passo**: respostas do dono à §7 → `/speckit-specify` com este brief → `arquiteto` para a forma técnica
(sonnet basta nos executores; não toca domínio de preço).

---

## §7 Perguntas para o dono

São quatro, e cada uma muda o que vai ser construído. As demais decisões já foram tomadas por você em 08/12 ou estão
na §4.

### P1 — Docker desligado e você precisa empurrar mesmo assim: qual é a saída?

**O que está em jogo, sem jargão.** Depois desta fatia, o `git push` vai **recusar** sair da sua máquina se o Docker
estiver parado, porque essa foi a sua decisão: verde que prova só 27% não é prova. O Docker mora no SSD externo; se o
SSD não estiver ligado, o push fica travado. O git sempre teve um jeito de pular essa verificação (`git push
--no-verify`). A pergunta é se esse jeito vira caminho **oficial** ou fica proibido.

- **(A) Sem saída oficial.** Docker desligado = não empurra; liga o SSD e tenta de novo. *Implicação*: máxima
  disciplina, mas, se o SSD não estiver à mão, o trabalho espera. O `--no-verify` continua existindo e só não é
  documentado.
- **(B) Saída documentada e de exceção.** Pode empurrar com `--no-verify`, **só com sua autorização naquele push**
  (agente nenhum usa sozinho). Isso fica seguro porque, com a US3, o CI passa a rodar em **todo** push e dá o
  veredito completo no GitHub em alguns minutos. A prova muda de lugar, não some. *Implicação*: um parágrafo no
  documento do ambiente; a mensagem de erro **não** sugere o atalho, para não virar hábito.
- **(C) Gate "pela metade" automático.** Sem Docker, roda só a parte do frontend e deixa empurrar com aviso destacado.
  *Implicação*: contradiz a sua decisão de 08/12; volta o "verde que prova pouco".
- **Recomendo (B), 70%.** Com o CI em todo push, nada chega ao `develop` sem o veredito completo, e você não fica
  refém do SSD. (A) é razoável se você preferir disciplina total.

### P2 — O que conta como "nenhum commit fica sem prova"?

**O que está em jogo.** O GitHub não testa commit por commit: ele testa o **último** commit de cada push. E hoje, se
chega um push novo no mesmo branch enquanto o anterior ainda está sendo testado, o teste anterior é **cancelado**. Na
prática, "nenhum commit sem prova" quer dizer "a ponta de cada push tem prova". A pergunta é o quanto isso basta.

- **(A) Como hoje.** Prova da ponta de cada push, e push novo cancela o teste anterior em qualquer branch.
  *Implicação*: mais rápido. Um commit que você mandou para o `develop` e foi "atropelado" por outro logo depois fica
  sem veredito próprio, e no futuro o deploy (FT-10) exige o veredito exato do commit que sobe.
- **(B) Ponta de cada push; sem cancelar em `develop`, `main` e `release`.** Nos branches de trabalho, push novo
  cancela o anterior (economiza fila). Nos branches que podem virar deploy, cada push termina o próprio teste.
  *Implicação*: todo commit que **pode** ser publicado tem veredito; os de rascunho, não precisam.
- **(C) Cada commit individualmente.** *Implicação*: o GitHub não faz isso sozinho; exigiria um mecanismo próprio e
  multiplicaria as execuções. Muito custo para pouco ganho.
- **Recomendo (B), 75%.** Casa com a regra futura do deploy ("só sobe SHA com `ci-pass` verde") sem testar à toa os
  commits de rascunho.

### P3 — Limpar os dados de teste a cada teste: agora ou na FT-05?

**O que está em jogo.** Hoje os testes do backend dividem um banco só. Cada teste evita pisar no outro usando um
"usuário" com nome único, e só a cobrança apaga as próprias tabelas antes de rodar. Você decidiu, em 08/12, trocar
isso por "cada teste desfaz o que fez ao terminar". Essa troca mexe em **todos** os ~25 arquivos de teste com banco e
em como o app abre conexão durante o teste. É mais que arrumar o gate.

- **(A) Na FT-01, só a pasta da cobrança e o stub por pasta; o "desfazer ao terminar" vai para a FT-05.** A FT-05 já se
  chama "Infra de teste: apoio único e **isolamento**". *Implicação*: a FT-01 continua pequena (P), e o isolamento é
  feito uma vez, junto com o módulo único de auxiliares.
- **(B) Tudo agora.** *Implicação*: a FT-01 sobe para média (M) e passa a mexer em todos os testes de banco. Testes que
  dependem de dado gravado entre duas chamadas (migrações, corrida de concessão) podem precisar de tratamento
  especial.
- **(C) "Desfazer ao terminar" só na cobrança agora; o resto na FT-05.** *Implicação*: duas formas de isolamento
  convivendo por um tempo, que é justamente o tipo de cópia que o ARQ-02 combate.
- **Recomendo (A), 75%.**

### P4 — Os pedaços que o backlog pôs em outras features: ficam lá ou entram aqui?

**O que está em jogo.** Três coisas encostam nos mesmos arquivos da FT-01, mas o backlog que você aprovou as pôs em
outro lugar: (1) fazer o verificador de comentários ler YAML e scripts `.sh` (TP-01d, na FT-03); (2) um módulo único
de auxiliares de teste no backend (TB-54d, na FT-05); (3) usar a nova "preparação única" também nos workflows de
deploy e de tarifas (FT-10 e FT-48).

- **(A) Seguir o backlog.** A FT-01 não cria prosa nova nesses arquivos e deixa os três para as features deles.
  *Implicação*: fatia pequena. Por algumas semanas o `deploy.yml` e o `fee-refresh.yml` continuam com o "24" digitado,
  registrado como pendência nominal da FT-10/FT-48.
- **(B) Trazer o (1).** *Implicação*: o verificador passa a acusar a prosa de **todos** os workflows e scripts, e a
  FT-01 vira também uma migração de comentários (tamanho M).
- **(C) Trazer só o (3).** *Implicação*: o ARQ-02 fica completo já. Mas os dois workflows **não rodam hoje** (o deploy
  está inerte, o de tarifas quebrado desde setembro), então a mudança não pode ser provada executando, e o
  `workflow-audit.test.ts` lê o `fee-refresh.yml`.
- **Recomendo (A), 70%.** Uma mudança que não dá para executar não dá para provar, que é a lição que o projeto pagou
  no 014/US4.


## §8 Decisões do dono (2026-12-14)

- **P1 → (A) Sem saída oficial.** O dono sempre empurra do próprio computador; se o Docker estiver desligado, o gate
  recusa (US1) e o agente **avisa antes do push** para ligarem juntos. O `--no-verify` não é documentado nem sugerido
  pela mensagem de erro, e nenhum agente o usa.
- **P2 → o CI é o teste da revisão.** "Os testes precisam ser realizados sempre que a gente estiver fazendo review de
  código. Fez review de código para subir em alguma das branches oficiais, é necessário rodar o teste normalmente."
  Consequência: a US3 deixa de ser "CI em todo push de qualquer branch" e passa a ser "todo PR para branch oficial roda
  a bateria completa" (já é o gatilho de hoje; a fatia o fixa com teste e registra a regra). Cancelamento fica como
  hoje; o veredito por SHA exato do deploy vai para a FT-10.
- **P3 → (A), conforme recomendado.** Na FT-01, só a pasta da cobrança e o stub por pasta; "cada teste desfaz o que
  fez" vai para a FT-05.
- **P4 → (A), conforme recomendado.** TP-01d fica na FT-03, TB-54d na FT-05, a preparação única nos workflows de
  deploy e de tarifas na FT-10/FT-48.
- **Decisões menores da §4:** não vetadas — valem como estão.

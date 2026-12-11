# ADR-0040: O motor de busca de tarifas — um coletor por marketplace, duas fontes por número, vida visível e conserto por agente com o dono no fim (ARQ-09)

- **Status**: Accepted (2026-12-09 — decisão do dono no fim, P1–P18 + ajustes do `seguranca`)
- **Nota (2026-12-11)**: o ruleset da P17 fica **adiado para o provisionamento** (dono, 2026-12-11): o ruleset não é pendência agora; ele é criado quando a aplicação for provisionada. Consequência mantida: a M0a (o agente que abre PR) e qualquer automação que escreva no repositório esperam o ruleset.
- **Date**: 2026-12-08
- **Deciders**: Jonatan (owner) + arquiteto (domínio de preço: opus; segredos, token de robô e agente que lê página
  externa: `seguranca`, seção própria no fim)
- **Origem**: ARQ-09 (`docs/homologacao/tecnica/README.md`, `### ARQ-09`), com a direção do dono de 2026-12-08 ("sem
  API única, construir um motor de busca de tarifas robusto, para todos os marketplaces") e o **complemento do item 9**
  (detectar e consertar sozinho o que ficar legado, com o dono no fim da linha)
- **Pontos que alimentam**: TB-51a (OBRIGATÓRIA), TB-51b, TB-51c, TB-51d (OBRIGATÓRIA) · TB-30a–d (o formato servido) ·
  TP-05a (OBRIGATÓRIA), TP-05b–e · TP-13a–d · TP-14a (OBRIGATÓRIA), TP-14b, TP-14c (OBRIGATÓRIA), TP-14d · TP-15a–c ·
  TP-16a–b, TP-16c (OBRIGATÓRIA), TP-16d–e · TP-17a–e · TP-03b (o ruleset do `develop`) · TP-19a/b (cobertos)
- **Emenda (proposto — ver "Relação com os ADRs")**: ADR-0010 (Part 1 `schemaVersion`; Part 2 o selo; Amendment
  2026-07-24 §A6/§A15/QA5; Adendo A14) · ADR-0028 §2, §5 e §6 · ADR-0029 §2(ii)/(iii) e §4 (RA4)
- **Relaciona (só usa)**: ADR-0008 (texto decimal) · ADR-0019 (o rótulo congela no histórico) · ADR-0021 (simulação
  resolve viva) · ADR-0022 (roteamento de modelo) · ADR-0024 (`bandMode`) · ADR-0026 (recusa nominal) · ADR-0027
  (`fixedFeeRule`, sobretaxas) · ADR-0036 (F3, T) · ADR-0037 (E4) · ADR-0038 (logs) · ADR-0039 (o catálogo continua
  documento)
- **Fronteiras**: a **US6-ML** (ingestão do Mercado Livre por API) continua **gateada** pelas 8 condições do
  `seguranca` (`specs/014-fee-category-mapping/seguranca-ci-first.md:488–509`) **e** por uma autorização separada do
  dono — este ADR desenha o coletor do ML, **não o autoriza**. O caminho B (tarifa da conta do vendedor por OAuth) e o
  ARQ-08 (assinaturas e vendas do ML) ficam fora; só a interface é registrada (§13).

> **Convenção deste ADR.** **[medido]** = lido no código em `019-polish` @ `beb7031`, em 2026-12-08, por leitura e
> busca (Grep/Glob). Nada foi executado: este agente não tem terminal, e nenhuma API de marketplace foi chamada com
> credencial. **[medido na homologação]** = número registrado nas abas TF/TB/TP (com execução feita lá), não remedido
> hoje. **[verificado]** = conferido na fonte oficial em 2026-12-08 (fontes no fim). **[verificado em parte]** = fonte
> secundária concordante, fonte oficial inacessível. **[suposição]** = não medido; precisa ser medido antes de virar
> código. O que não tem marca é proposta deste ADR. Os números de linha valem para `beb7031`.

## Context

**O pedido do dono** (ARQ-09 e TB-51d, 2026-12-08): não existe API única que devolva as tarifas de Mercado Livre,
Shopee e Amazon; então o projeto constrói um **motor de busca de tarifas** que serve a todos os marketplaces e é mais
confiável para quem usa o app. O complemento do item 9 pede que o próprio sistema **perceba** quando uma integração
fica legada (o marketplace mudou a página, a língua, a API) e **proponha o conserto**, sem nunca publicar sozinho.

**Restrições que não se negociam**:
- **Constituição VIII**: estrutura e padrões são decididos com o dono. As perguntas do fim são bloqueantes.
- **Domínio de preço** (CLAUDE.md, "Escalation"): o catálogo de tarifas é domínio de preço. Toda fatia que mexe no
  formato, na composição ou no leitor que produz um número roda no **opus**.
- **Tarifa nunca entra sem o dono** (TP-13a, TP-16a): nenhum caminho de publicação automática, nem para frescor.
- **Constituição IV e ADR-0008**: o backend serve; quem calcula é o `pricing-core`, no cliente, offline.
- **Deploy adiado até a v1** (`docs/REENTRADA-2026-11.md`): o motor roda no CI; nenhuma peça nova de runtime de
  servidor é criada aqui.
- **Rodada 1 aberta**: cada fatia sai como **CORREÇÃO DECLARADA**; só o dono homologa.

## Inventário (estado medido)

### 1. O que existe hoje, por peça

| Peça | Onde **[medido]** | Estado | Destino neste ADR |
|---|---|---|---|
| Veredito em 3 estados | `CollectorVerdict` — `packages/fee-ingest/src/verdict.ts:43–46`; resolução total `resolverVereditos` — `:64–86`; `MARKETPLACE_COVERAGE` (3) — `:24` | bom; a falha não é classificada | **reaproveitado e estendido** (§2): ganha `INALTERADO` e a classe da falha |
| Fatia + exaustividade | `CatalogSlice`, `LeafWrite`, `SectionKey` — `slice.ts:14–58` (arquivo com byte NUL; o próprio Read avisa que Edit/Write recusam, TP-13b) | bom; protege o hotfix A2 por tipo | **reaproveitado** sem mudança de forma; o NUL sai |
| Composição | `compose` — `compose.ts:68–166`; `RunOutcome` SEM_PR \| PR — `:22–34` | bom no tipo; **duas noções de "mudou"**: `mudouDocumento` (`:114`, conta `lastReviewed`) move o `generatedAt` (`:134–136`) e `!diff.freshnessOnly` move o rótulo (`:127–131`) — o TP-14a | **reaproveitado**, com uma noção só de "mudou" (§6) |
| Teto de mudança em bloco | `decideRefresh` — `refresh.ts:163–215` (`CHANGED_ROWS_CEILING` 0,5, `CEILING_MIN_ENTRIES` 10 — `:24`, `:35`) | o teto é bom; `prBody`/`mayAutoMerge` (`:94–155`, `:213`) são calculados e jogados fora (TP-16a) | **fica só o teto**; o caminho do 014 sai |
| Dispensa de revisão | `classifyExemption` — `exemption.ts:49`; usado em `compose.ts:138–145` | não faz nada (TP-13a) e contraria "nunca sem o dono" | **sai** |
| Coletor Amazon | decisão em `amazon-collector.ts:51–140` (100% de cobertura); porta `build-amazon.mjs:40–129` (Chromium, `?locale=pt-BR`, `newPage({ locale: "pt-BR" })` — `:32`, `:46`) | quebrado: língua servida em inglês (TP-14b); exceção do parser ou da rede sai sem veredito (TP-14c: nada captura `parseAmazonTable` nem `fetchRows`) | **vira a primeira Strategy** (§2); a porta só chama funções tipadas |
| Evidência | `amazon-rows.json` sobe como artefato da run (`build-amazon.mjs:105–109`; `fee-refresh.yml:79–86`) | existe só para a Amazon, sem assinatura, sem retenção decidida | **generalizada** (§3) |
| Workflow | `.github/workflows/fee-refresh.yml` (199 linhas): `schedule "0 6 1 * *"`, `GITHUB_TOKEN`, ramo `bot/fee-refresh-<data>`, gatilho de bootstrap em `017-ingestao-mensal` (`:31–39`) | cabeçalho falso (`:3–10`, TP-05a); desligado pelo GitHub (`disabled_inactivity`) **[medido na homologação]**; 3 falhas agendadas (01/09, 01/10, 01/11) **[medido na homologação]** | **reescrito** (§8, §9) |
| Aviso de idade do laço | prometido em `fee-refresh.yml:9` e `verdict.ts:17–19` ("checagem de idade do `ci.yml`") | **não existe**: `loop-liveness` aparece só no comentário do `fee-refresh.yml` (busca em `.github/workflows`) | **nasce** (§8) |
| Selo de idade para o vendedor | `isStale` — `apps/web/src/shared/fee-catalog/fee-catalog.ts:454–459`; `STALENESS_DAYS = 31 + 14 = 45` — `:18–29` (DEC-090; Adendo A14 do ADR-0010) | existe; o relógio é `lastReviewed` por entrada | **fica**; ganha a procedência da conferência (§10) |
| Esquema do cliente | `feeCatalogSchema` — `fee-catalog.ts:333–338`; `schemaVersion: z.string().min(1)` — `:335`; `SCHEMA_VERSION = "1"` — `:16` | decorativo (TB-51a): nada compara | **vai para o pacote do motor** (TB-51c) e vira inteiro comparado (§5) |
| Leitura no cliente | `fetchServedCatalog` = `parseFeeCatalog(await apiFetch<unknown>(…))` — `use-fee-catalog.ts:93–95`; `adoptCatalog` — `:126–131`; empate de `catalogVersion` adota o que chega — `:64` | o cliente **não usa** o tipo gerado pelo Orval para o catálogo | o cliente continua com Zod; ganha "não adoto versão maior" (§5) |
| Rota do backend | `backend/app/api/fee_catalog.py` (236 linhas): ~180 linhas de modelos Pydantic espelhando o Zod (`:30–210`), `model_validate_json` + ETag (`:213–236`) | o espelho já "comeu" campo quatro vezes (`:149–152`, `:185–198`; TB-30a) | **serve os bytes** (TB-30a/51c) |
| O artefato | `backend/app/data/catalog.json` — `catalogVersion "2026-08-07.0"`, `schemaVersion "1"` (string), `generatedAt "2026-08-07T00:00:00.000Z"` (`:2–4`) | Amazon 78 entradas (39 `PROFISSIONAL` + 39 `INDIVIDUAL`); Shopee 2 entradas (`:1881–1969`); ML 0 **[medido]** | mora no pacote do motor (TB-51c, §5.4) |
| Quem lê o arquivo por caminho | 41 referências a `catalog.json` em 27 arquivos de `apps/`, `packages/`, `backend/` **[medido]** | os `../../../../../` do TB-51c | passam a importar do pacote |
| Imagem do backend | `backend/Dockerfile:1` "Build context = backend/"; `COPY app ./app` (`:16`); `ci.yml:107` `docker build … ./backend` | o arquivo precisa estar dentro de `backend/` para entrar na imagem | ver P10 |
| Suíte do pacote | 273 testes, 5,3 s **[medido na homologação, TP-17]** | verde com o laço quebrado (TP-17d) | ganha o replay de ponta a ponta (§11) |

### 2. A Shopee: o catálogo está defasado — mas não pela mudança de 01/03/2026

- O `catalog.json` **já tem** a política de 01/03/2026: entrada CNPJ com `effectiveDate "2026-03-01"`, faixas
  `[0,8)` 20% + metade do preço (`fixedFeeRule PCT_OF_PRICE 50`), `[8,80)` 20% + R$ 4, `[80,100)` 14% + R$ 16,
  `[100,200)` 14% + R$ 20, `[200,∞)` 14% + R$ 26; e `CPF_ALTO_VOLUME` a partir de R$ 12 com +R$ 3 somado
  (`catalog.json:1881–1969`) **[medido]**. O "sinal de defasagem" do README (ARQ-09) sobre 01/03 está **coberto**.
- O que **não** está: quatro fontes secundárias independentes e o próprio oráculo do Apify dizem que, **a partir de
  01/10/2026**, a taxa fixa até R$ 79,99 subiu de **R$ 4,00 para R$ 4,50** e o limiar da "metade do preço" passou de
  **R$ 8 para R$ 9**; percentuais e demais faixas não mudaram (Roi Labs, Edson Saldanha, Central do Varejo, Yav; o
  Apify declara "Shopee 1 Oct 2026" e "20% + R$4.50 up to R$79.99") **[verificado em parte]**. A página oficial (art.
  26839) é SPA e devolveu só o título ao leitor sem navegador **[medido hoje]**; a tabela é imagem (fonte secundária).
- **Leitura**: com 80% de confiança, o catálogo está **defasado desde 01/10/2026** na faixa até R$ 79,99 (R$ 0,50 a
  menos por item, e o degrau R$ 8 → R$ 9). Para o `CPF_ALTO_VOLUME` (R$ 7 = R$ 4 + R$ 3) a mesma mudança daria R$ 7,50
  **[suposição — nenhuma fonte lida afirma]**. Exposição real hoje: nenhuma (não há deploy). É exatamente o caso que a
  vigência (§7) e o oráculo (§4) existem para pegar sozinhos. Decisão de dado: P12.

### 3. O que a pesquisa achou sobre fontes e sinais (2026-12-08)

| Marketplace | Fonte primária de tarifa | Segunda fonte possível | Sinal anunciado que existe | Cabeçalho `Deprecation`/`Sunset` |
|---|---|---|---|---|
| **Amazon** | página pública de comissões (`AMAZON_SOURCE_URL`, `amazon-to-catalog.ts:6–7`), Chromium | **SP-API Product Fees v0** (`getMyFeesEstimates`, `…ForASIN`, `…ForSKU`): "Sellers only", "The estimated fees returned by this API are not guaranteed" **[verificado]**; Brasil = `A2Q3Y263D00KWC`, grupo "North America and Brazil" **[verificado]**; a taxa anual de US$ 1.400 anunciada para 2026 foi **cancelada** **[verificado em parte]** | **RSS do SP-API** existe e está vivo (último item 18/11/2026) **[verificado]**; calendário de descontinuação existe — Product Fees **não** consta **[verificado]**; a segunda página oficial `/precos` (vigia do 017 US4) | não documentado pelo SP-API **[verificado: não encontrado]** |
| **Shopee** | artigos da Central de Educação do Vendedor (26839, 23431, 3305) — SPA, tabela em imagem | **API paga do Apify** (`tiagobquadros/brazil-marketplace-fee-calculator`): ML + Shopee + TikTok, **sem Amazon**; US$ 2,00 por 1.000 cálculos; cada linha com `sourceUrl`, cada resultado com `feeTableId` e `feeTableVerifiedOn`; **2 usuários no total, 1 mensal**, mantenedor individual **[verificado]** | Open Platform: **nenhum** changelog/anúncio público achado **[verificado: não encontrado]**; a Open Platform só traz tarifa pós-venda (ARQ-09); o sinal real é a assinatura do próprio artigo e das imagens | não se aplica (não há API de tarifa) |
| **Mercado Livre** | API oficial `GET /sites/MLB/listing_prices` (comissão por categoria e tipo; a taxa fixa depende de `logistic_type`) — **gateada (US6-ML)** | Apify — mas no ML a **comissão é ENTRADA** do oráculo (`mlCommissionPercent`, padrão 12%/17% "flagged as an estimate") **[verificado]**: ele só confere taxa fixa e frete | **nenhum RSS**; `devcenter/news` exige sessão de navegador (302 para login) e as rotas de API de notícias dão 403 sem token — medição de terceiro em 2026-09-03 **[verificado em parte]**; páginas de doc carregam `last_update` (fonte terceira); nosso leitor recebeu **403** hoje **[medido hoje]** | não documentado **[verificado: não encontrado]** |

O **padrão** dos dois cabeçalhos existe: RFC 9745 (`Deprecation`, Proposed Standard, março de 2025) e RFC 8594
(`Sunset`, maio de 2019); o `Sunset` não pode ser anterior ao `Deprecation` **[verificado]**. Nenhum dos três
marketplaces documenta que os envia. Ler os dois cabeçalhos em toda resposta de API custa nada e é mantido como sinal
oportunista, sem expectativa.

### 4. As opções de "agente que abre PR" (2026-12-08)

| Opção | O que é | Custo | Identidade e permissões | Leitura |
|---|---|---|---|---|
| **`anthropics/claude-code-action@v1`** no GitHub Actions | ação oficial; entradas `prompt` e `claude_args` (`--max-turns`, `--allowedTools`, `--permission-mode`); autenticação por chave de API, OAuth, Bedrock, Vertex ou Foundry **[verificado]** | tokens pela tabela da API (ex.: Sonnet 5.5 US$ 2/US$ 10 por milhão, leitura de cache US$ 0,10; Opus 5.5 US$ 4/US$ 20) **[verificado]**; runner hospedado de repositório público é gratuito **[verificado]** | o token é o que o workflow der; `schedule`/`workflow_dispatch` não checam ator externo; o padrão é "auto mode", que é **revisão, não fronteira** — para lista estrita, `--permission-mode default` **[verificado]**; a própria doc avisa de instruções escondidas em conteúdo de terceiros **[verificado]** | **a recomendada** (§9) |
| **Tarefas agendadas na nuvem do Claude Code** (ex-"routines") | prompt + repositórios + gatilhos (agenda, API, eventos do GitHub); ramos `claude/` **[verificado]** | consome a **assinatura** do dono; 100 execuções/h por conta **[verificado]** | **"Commits and pull requests carry your GitHub user"** — o PR do robô sairia como o dono; **research preview** **[verificado]** | rejeitada para abrir PR: mistura a identidade do robô com a do dono (contra o TP-05b) |
| **Script determinístico + humano** | o motor abre issue/PR com a evidência; o conserto é feito numa sessão normal | zero de token automático | GitHub App do projeto | é o **piso** que existe de qualquer forma (§9, passo 1) |

O PR aberto com `GITHUB_TOKEN` não dispara CI; o próprio GitHub recomenda "a GitHub App installation access token or a
personal access token" para isso **[verificado]**. `actions/create-github-app-token@v3`: token de instalação **expira
em 1 hora**, é revogado no passo final, e as permissões devem ser listadas uma a uma **[verificado]**.

### 5. A vida do workflow

- "In a public repository, scheduled workflows are automatically disabled when no repository activity has occurred
  in 60 days"; reativação pela interface, `gh workflow enable` ou REST **[verificado]**. O GitHub **não define** o que
  conta como atividade **[verificado]**.
- Que reativar um workflow já ativo **zera** o contador é afirmado só por ferramenta de terceiro
  (`gh-workflow-immortality`, permissão "Actions: read and write") **[suposição — medir na fatia M0a]**.
- O agendamento roda o **último commit do branch padrão (`main`)** (ADR-0010 §A6.1, verificado lá em 2026-07-24): o
  código que roda todo dia é o do `main`, que só muda no corte de release.

## Options considered (≥3, per Constitution)

### Eixo 1 — O motor

#### Option A — Evoluir o `fee-ingest` para o motor: Strategy por marketplace, Ports and Adapters para rede e disco, decisão pura no núcleo (recomendada)

- **O quê**: o pacote existente vira o motor. Cada marketplace é uma **Strategy** (`FeeCollector`) atrás de uma
  interface única; cada conferência é outra Strategy (`FeeOracle`). Rede, navegador, disco e GitHub são **adaptadores**
  (Cockburn, *Ports and Adapters*); toda decisão (parse, guardas, comparação, composição, desfecho) é função pura sob a
  catraca de 100%. Os `.mjs` só chamam funções tipadas (TP-15a).
- **Por padrão**:
  - *Strategy* (GoF): "uma família de algoritmos intercambiáveis" — o marketplace novo implementa a interface, e o resto
    (vida, conferência, PR) "vem de graça" (item 9.3 do dono). É o mesmo molde do `PaymentProvider` do TB-43b.
  - *Ports and Adapters*: o núcleo não conhece Chromium nem `fetch`; o replay offline (TP-17d) troca o adaptador de
    rede por um que lê evidência gravada, sem tocar no núcleo.
  - *Functional core, imperative shell*: a regra já praticada no pacote ("nenhuma regra de dinheiro mora num lugar
    isento", `build-amazon.mjs:14–18`).
- **Prós**: reaproveita o que está bom e medido (veredito total, fatia com exaustividade por tipo, teto por
  marketplace, ponto fixo); 273 testes viram base; nenhum runtime novo; cabe no deploy adiado.
- **Contras**: o pacote cresce (coletores, oráculos, sinais, agente); exige disciplina de fronteira para o `apps/web`
  importar só o subcaminho do esquema e nunca puxar Playwright (guarda G12).
- **Escala**: boa — marketplace novo = 1 Strategy + declarar fontes de sinal; oráculo novo = 1 Strategy.
- **Confiança: 80%.**

#### Option B — Serviço novo (Cloud Run Job + banco de tarifas), com o catálogo vindo de uma tabela

- **O quê**: um serviço separado coleta, grava tarifas numa tabela versionada e o backend serve da tabela (o "R6 = (b)"
  que o ADR-0010 deixou como variante futura).
- **Prós**: frescor sem deploy; consulta por vigência no banco; caminho natural para o caminho B (por conta).
- **Contras**: **reverte o deploy adiado** (provisionamento); reabre o portão humano (o ADR-0010 R6 avisa); perde o
  diff revisável em PR, que é como o dono aprova dinheiro hoje; reescreve o que está medido.
- **Escala**: boa em volume, ruim em governança — o "nunca sem o dono" vira processo, não estrutura.
- **Confiança: 15%.**

#### Option C — Remendo: consertar a Amazon, ligar o aviso e manter o desenho mensal

- **O quê**: só os OBRIGATÓRIOS do TP (14a/c, 05a, 16c), sem interface, sem oráculo, sem vigência.
- **Prós**: a menor mudança; a Amazon volta em uma fatia.
- **Contras**: **contraria a decisão do dono** ("corrigidos dentro do desenho, não com remendo"); uma fonte por número;
  a Shopee continua à mão; a mudança de 01/10 continua invisível.
- **Escala**: ruim — cada marketplace novo é um laço novo.
- **Confiança: 5%** (o M0a abaixo **é** este remendo, mas como primeira fatia do A, não como destino).

### Eixo 2 — A automação do legado

#### Option D — Determinístico em tudo, agente só no conserto, acordado por sinal (recomendada)

- **O quê**: detecção, classificação, conferência e composição são código determinístico. O agente só acorda quando
  há sinal (falha classificada, mudança anunciada, divergência), **reproduz offline** com a evidência guardada, propõe
  o conserto do **leitor** (nunca do número), roda o gate e entrega um patch; um job sem IA valida o patch e abre o PR.
- **Por padrão**: *Chain of Responsibility* para o sinal (detectores → classificador → agente → validador → PR), e
  separação de privilégio por job (o agente não tem token de escrita nem segredo de marketplace).
- **Prós**: custo só com sinal; o número que entra no catálogo é sempre produzido pelo motor determinístico, mesmo no
  PR do agente; a injeção de prompt pela página não alcança segredo de marketplace nem o `develop`.
- **Contras**: o agente pode propor conserto errado (o gate e o dono são as travas); mais um segredo (a chave da API).
- **Escala**: boa — o custo cresce com a frequência de mudança dos marketplaces, não com a cadência.
- **Confiança: 80%.**

#### Option E — Determinístico puro: o motor abre issue/PR com a evidência e o conserto é humano

- **Prós**: zero token, zero segredo novo, nenhuma superfície de injeção.
- **Contras**: não cumpre o item 9(b) do dono (a correção automatizada); a lição dos três meses parados mostra que o
  conserto humano espera.
- **Confiança: 20%** — é o passo 1 do D e o modo de queda dele (orçamento esgotado = cai para E).

#### Option F — Agente em tudo: o agente lê as páginas, decide e escreve o catálogo

- **Contras**: o agente leria conteúdo não confiável **com** poder de escrever dinheiro; não determinístico (o ponto
  fixo morre); custo diário; viola "quem escreve o número é o motor".
- **Confiança: 5%.**

## Decision

**Option A** para o motor e **Option D** para a automação, nas regras abaixo.

### 1. O fluxo

```mermaid
flowchart TD
    subgraph diario["Execucao diaria (schedule + workflow_dispatch)"]
        S[Coletor por marketplace<br/>FeeCollector.fetch] --> N[Normaliza o visivel<br/>e calcula a assinatura]
        N -->|assinatura igual| U[INALTERADO<br/>li, nada mudou]
        N -->|assinatura nova| P[parse puro + guardas]
        P -->|falha| X[ABORTADO + classe<br/>FORMATO/IDIOMA/REDE/CREDENCIAL/BLOQUEIO/FONTE_VAZIA]
        P -->|ok| O[Oraculo FeeOracle.quote<br/>sondas de preco]
        O --> K{Conferencia}
        K -->|CONFERIDO| C[compose: valida com o Zod unico<br/>e so entao escreve]
        K -->|DIVERGENTE| C
        K -->|SEM_CONFERENCIA| C
    end
    A[Sinais anunciados<br/>RSS SP-API, paginas por assinatura,<br/>Deprecation/Sunset] --> SIG
    X --> SIG[Classificador de sinal]
    K -->|DIVERGENTE| SIG
    U --> H[Issue fixa Saude do motor<br/>registro de vida]
    X --> H
    C -->|PR| BR[Ramo fixo do robo<br/>PR atualizado, nunca duplicado]
    SIG -->|com orcamento| AG[Job do agente<br/>sem segredo de marketplace,<br/>sem token de escrita,<br/>replay offline da evidencia]
    SIG -->|sem orcamento| H
    AG --> PATCH[patch como artefato]
    PATCH --> V[Job validador sem IA<br/>lista de caminhos + gate + replay]
    V -->|ok| PR2[PR do conserto<br/>token do GitHub App]
    V -->|reprova| H
    BR --> DONO((Dono revisa e faz o merge))
    PR2 --> DONO
    CI[Job motor-vivo no CI<br/>estado do workflow + idade do dado] -.vermelho.-> DONO
```

### 2. A interface do coletor (TypeScript)

O tipo do veredito de hoje (`verdict.ts:43–46`) é **estendido**, não substituído. A fatia (`CatalogSlice`) não muda.

```ts
/** Uma fonte de dado ou de sinal, declarada uma vez. */
export type SourceId = `${Mk}:${string}`; // "AMAZON:tabela-publica", "SHOPEE:art-26839", "SHOPEE:apify"
export interface SourceDescriptor {
    id: SourceId;
    marketplace: Mk;
    role: "PRIMARY" | "ORACLE" | "SIGNAL";
    kind: "HTML_PAGE" | "HTML_SPA" | "IMAGE_OCR" | "OFFICIAL_API" | "THIRD_PARTY_API" | "RSS";
    url: string;
    secrets: readonly SecretName[]; // [] = roda em job sem segredo (condição 1 do 014)
}

/** O que foi lido, guardado para reproduzir sem rede. */
export type Evidence = {
    sourceId: SourceId;
    fetchedAt: string;              // instante ISO da busca
    normalized: unknown;            // só o VISÍVEL: linhas da tabela, texto do artigo, hashes das imagens
    signature: string;              // sha256 do JSON canônico de `normalized`
    raw: { artifact: string; sha256: string; bytes: number }; // o bruto, no artefato da run
    headers: { deprecation?: string; sunset?: string; link?: string }; // RFC 9745/8594, se vierem
};

export type FailureClass =
    | "FORMATO" | "IDIOMA" | "REDE" | "CREDENCIAL" | "BLOQUEIO" | "FONTE_VAZIA" | "VEREDITO_MALFORMADO";

export type CrossCheck =
    | { kind: "CONFERIDO"; oracle: SourceId; probes: number; checkedAt: string }
    | { kind: "DIVERGENTE"; oracle: SourceId; divergences: readonly ProbeDivergence[] }
    | { kind: "SEM_CONFERENCIA"; reason: "ORACULO_FORA" | "ORACULO_NAO_COBRE" | "SEM_ORACULO" };

export type CollectorVerdict =
    | { kind: "LIDO"; marketplace: Mk; collectedAt: string; evidence: EvidenceRef; slice: CatalogSlice; check: CrossCheck }
    | { kind: "INALTERADO"; marketplace: Mk; collectedAt: string; evidence: EvidenceRef } // "li, nada mudou"
    | { kind: "ABORTADO"; marketplace: Mk; failure: FailureClass; reason: string; sourceUrl: string; evidence?: EvidenceRef }
    | { kind: "NAO_LIDO"; marketplace: Mk; reason: string }; // o job nem deixou veredito (resolverVereditos)

/** Strategy — um por marketplace. `fetch` é porta (adaptador); `parse` é puro e coberto. */
export interface FeeCollector {
    readonly marketplace: Mk;
    readonly primary: SourceDescriptor;
    readonly signals: readonly SourceDescriptor[];
    fetch(port: FetchPort): Promise<Evidence>;
    parse(evidence: Evidence, base: CatalogJson): ParseResult; // ParseResult = { ok: true; slice } | { ok: false; failure; reason }
}

/** Strategy — a conferência. Recebe sondas de preço, nunca dado de vendedor. */
export interface FeeOracle {
    readonly id: SourceId;
    readonly covers: Partial<Record<Mk, readonly FeeAxis[]>>; // o que ele CALCULA (não o que recebe de entrada)
    quote(probes: readonly Probe[], port: FetchPort): Promise<OracleAnswer>;
}

/** A execução de um coletor é TOTAL: nunca lança (TP-14c). */
export function collect(c: FeeCollector, deps: CollectDeps): Promise<CollectorVerdict>;
```

- `collect` envolve **toda** etapa (busca, parse, guardas, oráculo) num resultado; exceção vira `ABORTADO` com a
  classe. A classe sai de regras puras: canárias em português ausentes e nomes em inglês presentes ⇒ `IDIOMA`
  (TP-14b); 401/403 de API ⇒ `CREDENCIAL`; casca de SPA, captcha ou 429 ⇒ `BLOQUEIO`; timeout/DNS ⇒ `REDE`; célula
  irreconhecível, aridade errada, piso de linhas ⇒ `FORMATO`; zero linhas ⇒ `FONTE_VAZIA`.
- A Amazon passa a pedir português **também** por `Accept-Language: pt-BR` e o cookie de idioma da página (TP-14b);
  ensinar inglês ao parser fica como alternativa medida, não padrão.
- As guardas genéricas (`guardrails.ts`) deixam de importar tipos da Amazon (TP-13d): canárias e piso viram dados da
  Strategy.
- Os vereditos lidos do disco passam pelo esquema Zod; malformado ⇒ `ABORTADO/VEREDITO_MALFORMADO` e os outros
  marketplaces seguem (TP-15b).
- O `publicar` **falha alto** (exit ≠ 0) quando **todos** os coletores terminam em `ABORTADO`/`NAO_LIDO` (TP-05a).

### 3. A evidência: o que é guardado, e onde

- **O bruto** (HTML, JSON de API, imagens) sobe como **artefato da run** em toda execução, com retenção de 90 dias
  **[suposição: o padrão de retenção não foi conferido hoje; a página de cobrança não o diz]**. Respostas de API com
  identificador de conta (SP-API) **não** sobem brutas: só o extrato normalizado (§"Para o `seguranca`", item 5).
- **O extrato normalizado da última leitura aceita** de cada fonte fica **versionado no pacote**
  (`packages/fee-ingest/evidence/<marketplace>/<fonte>/{normalized.json,signature.txt}`; para a Shopee, as imagens
  também, porque são a fonte do OCR). Ele entra **no mesmo PR** que muda o catálogo e é o insumo do replay offline do
  TP-17d e do agente. (P8)
- A assinatura é sobre o **visível normalizado**, nunca sobre o HTML cru (que carrega nonce e carimbo de tempo e
  mudaria todo dia).

### 4. A conferência entre duas fontes

- **O que se compara**: não os números do catálogo, mas o **valor que o vendedor vê**. Para cada marketplace, uma
  grade de sondas por entrada — para cada faixa, o preço no início, no meio e logo abaixo do fim (e os limiares de
  regra, como R$ 8/R$ 9 da Shopee) — calculada pelo `pricing-core` com o catálogo candidato e pelo oráculo. Entrada
  igual ⇒ preço igual (ADR-0008): a comparação exercita a mesma fórmula que a tela usa.
- **Tolerância**: diferença absoluta **≤ R$ 0,01** por sonda, no eixo que o oráculo calcula (comissão, taxa fixa,
  frete); o eixo que o oráculo recebe como **entrada** (a comissão do ML no Apify) é `ORACULO_NAO_COBRE`, nunca
  "conferido". (P4)
- **Divergência** é qualquer sonda fora da tolerância **ou** o oráculo declarar tabela mais nova que a nossa
  (`feeTableVerifiedOn`/vigência dele posterior à nossa `effectiveDate` — é o caso de hoje na Shopee). Divergência
  **não bloqueia** o PR: o PR abre com **alerta destacado**, rótulo próprio e a tabela das sondas divergentes
  (nunca publicação automática — a decisão do dono); e vira sinal (§9).
- **Oráculo fora** (rede, mudança de formato dele, orçamento esgotado): `SEM_CONFERENCIA/ORACULO_FORA`; o PR, se houver,
  diz "conferência indisponível" e a entrada sai marcada como **uma fonte**. Três dias seguidos fora viram aviso na
  issue de saúde; o oráculo **nunca** derruba o motor.
- **Por marketplace**: Amazon = página + **SP-API** quando houver a conta (M4; até lá, uma fonte + a vigia `/precos`);
  Shopee = artigos + **Apify**; ML = API oficial + Apify só nos eixos que ele calcula (gateado, M6).

### 5. O formato: `schemaVersion` e a mudança única de formato (versão 2)

**5.1 `schemaVersion` (TB-51a)**: inteiro. O pacote do motor exporta `SCHEMA_VERSION = 2` e um arquivo de trava
`catalog.schema.lock.json` com `{ schemaVersion, shapeHash }`, onde `shapeHash` é o sha256 do JSON canônico de
`z.toJSONSchema(feeCatalogSchema)` (a função existe no Zod 4 **[verificado]**; a estabilidade da saída entre versões do
Zod não é documentada **[suposição — a guarda trava a versão do Zod junto]**). O gate recalcula: forma mudou e versão
não ⇒ vermelho; versão mudou e trava não ⇒ vermelho; `catalog.json.schemaVersion ≠ SCHEMA_VERSION` ⇒ vermelho.

**5.2 O app não adota versão maior**: o cliente lê primeiro só `{ schemaVersion: number }`. Maior que o que entende ⇒
**não adota**, mantém o catálogo que tem e expõe `needsAppUpdate: true` (o texto "atualize o app" é do
`designer-ux`). Menor (um catálogo v1 persistido no IndexedDB) ⇒ descartado; a semente (gerada, v2) responde e a busca
refaz. Hoje, sem deploy, não há cliente instalado com v1 **[medido: nenhum ambiente provisionado]**; por acaso, um
cliente v1 que recebesse o v2 recusaria pelo tipo (`z.string()` contra inteiro, `fee-catalog.ts:335`) e cairia no que
tem — o comportamento certo, mas sem dizer por quê.

**5.3 A versão 2 junta, numa mudança só** (TB-51b, "uma mudança de formato só, com o TB-30c"):
- `schemaVersion` inteiro (5.1);
- **dinheiro e percentual como texto decimal** (TB-30c, ADR-0008) — o fio fica igual ao disco;
- **sobretaxa por plano declarada uma vez** (TB-51b): `planSurcharges: [{ plan: "INDIVIDUAL", perItem: "2.00",
  source, sourceUrl, effectiveDate }]` no nível do marketplace, e as 39 entradas `INDIVIDUAL` saem; o resolvedor do
  cliente soma a sobretaxa à taxa fixa e à de cada faixa, como o gerador faz hoje (`amazon-to-catalog.ts`, R$ 2,00
  "repetido dentro de cada faixa"). O `CPF_ALTO_VOLUME` da Shopee **não** cabe nesse molde (faixas próprias, começa
  em R$ 12 — `catalog.json:1936–1961`) e continua entrada própria;
- **vigência** (§7);
- **procedência da conferência** por entrada: `crossCheck: { source, sourceUrl, checkedAt } | null` (§10).
- **Prova da mudança**: varredura de igualdade — para toda entrada × toda sonda, o `ChannelFees` projetado do v1 e do
  v2 é **igual** (texto, escala incluída). Sem bump de `PRICING_MODEL_VERSION` nem do pacote `pricing-core` **[suposição
  — o `pricing-core` recebe número; a conversão do texto mora no resolvedor do cliente; medir na M2]**. Os documentos
  congelados (ADR-0019) não mudam: guardam o valor resolvido, não a entrada do catálogo **[suposição — conferir na M2
  quais campos do catálogo o payload congelado carrega]**.

**5.4 Onde o arquivo e o esquema moram (TB-51c, TB-30a)**: juntos, no pacote do motor. O `apps/web` importa o esquema
por um **subcaminho** (`@3dprecify/fee-ingest/catalog`) que não arrasta Playwright; o backend **serve os bytes** (lidos
uma vez na subida, ETag com a forma fraca e lista, TB-30d) e perde os ~180 linhas de modelos (TB-30a/30b). Como o
contexto da imagem é `backend/` (`Dockerfile:1`), o arquivo físico tem duas saídas — P10.

### 6. Uma noção só de "o documento mudou" (TP-14a)

- **Mudou** = o diff **sem** os campos inertes (`INERT_FIELDS` — `lastReviewed`, `catalogVersion`, `generatedAt`,
  `inert-fields.ts:20` — mais `crossCheck`). Uma função, num lugar, usada pelo rótulo **e** pelo `generatedAt`.
- `catalogVersion` e `generatedAt` só avançam quando o conteúdo de dinheiro ou de forma mudou; então a regra do ADR-0029
  §2(ii) ("a data do rótulo é a de `generatedAt`") vale **sempre**, inclusive no mês sem mudança. O `generatedAt` passa a
  significar "quando este conteúdo foi gerado" (TP-15c).
- Um PR só de frescor (`lastReviewed`/`crossCheck`) não muda o rótulo; o cliente o adota porque o empate de rótulo
  adota o que chega (`use-fee-catalog.ts:64`) e o ETag muda.
- O teste que faltava (TP-17d): compõe um mês sem mudança de tarifa e passa o resultado pelas regras do app
  (`fee-catalog.artifact.test.ts`).
- Compor → **validar** pelo Zod único → só então escrever artefato e semente (TP-17c).

### 7. Vigência ("vale a partir de")

- **Padrão**: *Effectivity* (Fowler: "Add a time period to an object to show when it is effective" **[verificado]**).
  A identidade de uma entrada passa a ser **determinantes + `effectiveDate`**; podem coexistir a vigente e as futuras.
- **Regra de resolução** (`resolveEntry(catalog, mk, determinants, at)`): entre as entradas com os mesmos
  determinantes, vale a de maior `effectiveDate ≤ at`; `at` é a **data civil em `America/Sao_Paulo`**, injetada (a
  função continua pura). A herança pela cadeia de categorias (DEC-035) roda **depois** da escolha temporal, nível a
  nível.
- **No dia**: o catálogo em cache já traz a entrada futura; a troca acontece **sozinha, inclusive offline**, sem
  nova busca. O selo continua lendo a entrada escolhida.
- **Guardas do formato**: todo conjunto de determinantes tem uma entrada vigente na data da composição; duas entradas
  com a mesma chave temporal são recusadas; a composição apaga as entradas superadas (mantém só a vigente e as
  futuras).
- **Quem cria a futura**: o coletor, quando a fonte publica "a partir de"; ou o dono, por PR de dado com verbete
  FONTE datado. Em ambos os casos, por PR.
- **Efeitos que não mudam**: histórico congelado (ADR-0019) fica como está; simulação salva (ADR-0021) reprecifica no
  dia da vigência — é o comportamento "resolve vivo" já decidido.

### 8. A vida visível

- **Registro "li, nada mudou"** (TP-16c): toda execução, com ou sem mudança, atualiza uma **issue fixa** "Saúde do motor
  de tarifas" (tabela por marketplace: última execução, desfecho, classe da falha, assinatura, conferência, idade do
  dado). Escrita com o token do GitHub App (`issues: write`). Nenhum commit.
- **O aviso de idade passa a existir** (TP-05a): um job **só de CI** `motor-vivo` (não entra no `gate:all` do pre-push,
  que precisa rodar offline) reprova quando:
  - o workflow do motor não está `active` (lido pela API — o `disabled_inactivity` do TP-05a);
  - a última execução agendada concluída tem mais de 2 dias (com cadência diária);
  - a entrada mais velha do catálogo tem `lastReviewed` com mais de **35 dias** (o número que o próprio projeto
    prometeu no `fee-refresh.yml:9`). (P16)
- **O workflow não morre por inatividade e não depende de commit**: cada execução chama o "Enable a workflow" da API
  sobre si mesma (`actions: write`, passo isolado) **[suposição: que isso zere o contador — medir na M0a]**; o
  `motor-vivo` pega o desligamento se a suposição falhar; e o `workflow_dispatch` continua como escape.
- **Frescor que chega ao vendedor**: o `lastReviewed` do catálogo só avança por PR mergeado pelo dono. Nos dias
  `INALTERADO`, o motor **atualiza o PR aberto do ramo fixo** (TP-05d) e só abre/atualiza o PR de frescor quando o
  `lastReviewed` publicado tem mais de **14 dias** — um PR curto a cada duas semanas sem notícia, não um por dia. (P6)
- **O código que roda é o de `develop`**: o YAML no `main` é só porta; o job faz `checkout` de `develop` e roda o motor
  de lá (ADR-0010 §A6.1(c) já apontava o `ref` explícito). Um conserto mergeado vale na execução seguinte, sem esperar
  o corte de release. (P9)

### 9. A cadência e o pipeline sinal → agente → PR

**Cadência** (P5): diária, fora da hora cheia. A execução diária **é** o canário: busca, normaliza, compara a
assinatura e roda as canárias; só processa (parse, oráculo, composição) quando a assinatura mudou. Fontes de sinal
anunciado (RSS do SP-API, página de descontinuação, páginas de doc do ML com `last_update`, artigos da Shopee) entram na
mesma execução, por assinatura.

**O pipeline, com as travas**:
1. **Classificar** (determinístico): todo `ABORTADO` com classe, toda mudança de assinatura de fonte de sinal, todo
   `DIVERGENTE`, todo cabeçalho `Deprecation`/`Sunset` visto vira um **sinal** com a evidência anexada. `REDE` e
   `BLOQUEIO` isolados **não** acordam o agente (repetem amanhã); só depois de 3 dias seguidos.
2. **Orçamento** (determinístico): o sinal só acorda o agente se o contador do mês (na issue de saúde) estiver abaixo do
   teto (P7). Sem orçamento ⇒ cai na Option E (issue com a evidência).
3. **Job do agente** (`anthropics/claude-code-action`, fixado por SHA): `permissions: contents: read`; **sem** segredo
   de marketplace, **sem** token de escrita; recebe a evidência como **arquivo de dado**; roda com
   `--permission-mode default`, `--allowedTools` restrito a `Read`, `Edit` e os comandos exatos do replay e dos testes
   do pacote; `--max-turns` e `timeout-minutes`; sem `WebFetch`/`WebSearch`. Saída: um **patch** como artefato e um
   diagnóstico em texto.
4. **Job validador** (sem IA): aplica o patch e reprova se ele tocar **qualquer** caminho fora da lista permitida
   (`packages/fee-ingest/src/collectors/<mk>/**`, seus testes e fixtures de evidência) — em especial o `catalog.json`,
   a semente, o esquema e a trava, as guardas (canárias, teto, tolerância), `.github/**`, `package.json` e o lockfile.
   Roda o replay offline e o gate do pacote. O **catálogo** que aparece no PR é regerado pelo **motor**, não escrito
   pelo agente.
5. **PR** com o token do GitHub App (CI roda, TP-05b): evidência, diagnóstico, diff do catálogo, classe do sinal;
   rótulo `agente`; nunca `auto-merge`. O ruleset do `develop` exige o `ci-pass` (TP-03b) e a revisão do dono.
6. **Ledger**: toda execução do agente acrescenta uma linha em `docs/token-ledger.md` (estimativa antes, real depois),
   no mesmo PR ou, sem PR, na issue de saúde para o dono transcrever **[suposição: o robô escrever no ledger exigiria
   commit — por isso vai no PR]**.

**Marketplace novo** (item 9.3): implementar `FeeCollector`, declarar `primary`, `signals` e (se houver) um
`FeeOracle`; entrar em `MARKETPLACE_COVERAGE`. Vida, conferência, PR e agente vêm do motor.

### 10. O selo de confiança — só o dado

Por entrada resolvida, o cliente passa a ter: `lastReviewed` (data da última releitura da fonte primária),
`crossCheck` (`null` = uma fonte; preenchido = segunda fonte, com a data) e a fonte primária (`source`, `sourceUrl`).
Derivado: `isStale` (o de hoje) e `confidence: "DUAS_FONTES" | "UMA_FONTE"`. O texto ("conferido em {data} por duas
fontes", "dado antigo") é do `designer-ux`, verbatim da prancheta.

### 11. As guardas (cada uma com prova por mutação)

| # | Guarda | Onde mora | O que derruba | Prova por mutação |
|---|---|---|---|---|
| G1 | Forma × `schemaVersion` (TB-51a) | teste do pacote sobre `catalog.schema.lock.json` | forma mudou sem versão; versão sem trava; artefato com versão diferente | acrescentar um campo opcional ao Zod sem subir a versão → vermelho |
| G2 | App não adota versão maior | `use-fee-catalog` (teste) | catálogo v3 adotado | apagar a comparação → o teste com v3 fica vermelho |
| G3 | Uma noção de "mudou" (TP-14a) | teste composto: mês sem mudança → regras do app | rótulo e `generatedAt` divergindo | voltar o `generatedAt` a avançar por `lastReviewed` → vermelho |
| G4 | Coletor total (TP-14c) | teste por classe de falha (lança em cada etapa) | exceção escapando sem veredito | tirar o envoltório de `collect` → vermelho |
| G5 | Lista de caminhos do agente | job validador + teste do validador | patch tocando `catalog.json`, guardas, `.github/**` | patch de fixture que altera `catalog.json` → o job reprova |
| G6 | Tolerância da conferência | teste com a fixture da Shopee de outubro (R$ 4,00 × R$ 4,50) | diferença de R$ 0,50 aceita como conferida | alargar a tolerância para R$ 1,00 → vermelho |
| G7 | Vigência | teste do resolvedor + guarda do formato | entrada futura aplicada antes do dia; determinante sem entrada vigente | tirar o filtro de data → vermelho |
| G8 | `motor-vivo` | job de CI com fixtures de estado | workflow `disabled_inactivity`; dado com 36 dias | fixture `disabled_inactivity` → vermelho |
| G9 | Replay offline (TP-17d) | job de CI em todo PR, sem rede | parser que muda o catálogo gerado da evidência gravada | trocar uma linha do parser → diff vermelho |
| G10 | Assinatura estável | teste: mesmo visível, HTML com nonce diferente | "mudou" falso todo dia | assinar o HTML cru → vermelho |
| G11 | Sem byte NUL em texto (TP-13b) | `repo-audit` | NUL em qualquer arquivo de texto | reintroduzir o `\x00` literal no `slice.ts` → vermelho |
| G12 | Fronteira do pacote | `dependency-cruiser` | `apps/web` importando o pacote fora de `/catalog`; quem não é `compose` escrevendo o catálogo | importar um coletor no `apps/web` → vermelho |
| G13 | Igualdade v1 → v2 | varredura da M2 | qualquer `ChannelFees` diferente | trocar `"2.00"` por `"2.0"` sem normalizar → a varredura acusa |

## Fatias — encaixe nas trilhas aceitas

Toda fatia que toca formato, composição ou leitor que produz número é **opus**. Cada uma: um PR, gate + e2e,
CORREÇÃO DECLARADA. A Amazon e a Shopee vêm primeiro; **todas, exceto a M6, destravam sem a US6-ML**.

| Fatia | Conteúdo | Trilha (ADR-0036/0037) | Depende de | Modelo |
|---|---|---|---|---|
| **M0a — o laço volta a viver** | TP-14a (G3), TP-14b (português forçado + classe `IDIOMA`), TP-14c (G4), TP-05a (cabeçalho e `workflow-audit.test.ts` juntos — TP-17a; `publicar` falha alto; reativar o workflow; chamada de "enable"; `motor-vivo` com G8), TP-16c (issue de saúde), TP-05b (GitHub App, com o parecer do `seguranca`), TP-05d (ramo fixo), TP-05c (sai o bootstrap), P9 (checkout de `develop`) | **T**/paralela; independe das F e E | parecer do `seguranca` sobre o App | opus |
| **M0b — limpeza dentro do desenho** | TP-13a e TP-16a (dispensa e caminho do 014 saem), TP-13b + G11, TP-15a/b/c, TP-16b/e (uma `noNews`, uma identidade de entrada, JSON canônico), TP-17b/c/e, TP-14d | **T** | M0a | opus (compose) |
| **M1 — a interface** | `FeeCollector`/`FeeOracle`/`collect`, `Evidence` + assinatura (G10), Amazon migrada como primeira Strategy, guardas genéricas (TP-13d), evidência versionada (§3), replay offline em todo PR (G9), cadência diária (§9), renome do pacote se P11 | **T** | M0b | opus |
| **M2 — o formato v2** | §5 inteiro (G1, G2, G13), §6, §7 (G7), TB-51b, TB-30a–d, arquivo e esquema no pacote (P10), `needsAppUpdate`; Clarification datada na spec 005 (formato) | antes da **F3** (ADR-0036): a F3 move o catálogo para `entities/pricing` e não pode estar aberta junto; se a F3 vier antes, a M2 edita lá | M1 | **opus** |
| **M3 — Shopee no robô** | coletor dos arts. 26839/23431/3305 (Chromium + OCR do 017 US5), âncoras executáveis do FONTE-001 (cumpre o **RA4** do ADR-0029), oráculo Apify (primeiro `FeeOracle`, G6), a mudança de 01/10 entrando por PR | **T** | M2 + segredo do Apify (seguranca) | opus |
| **M4 — oráculo da Amazon** | `FeeOracle` SP-API Product Fees com ASINs representativos por categoria | **T** | P13 (conta de vendedor da casa) + seguranca | opus |
| **M5 — sinais anunciados + agente** | detectores por assinatura (RSS do SP-API, calendário de descontinuação, docs do ML, artigos da Shopee, cabeçalhos), classificador, job do agente, job validador (G5), orçamento, ledger | **T** | M1 (evidência e replay) + parecer do `seguranca` | opus no desenho; o agente roda no modelo da P14 |
| **M6 — Mercado Livre** | `FeeCollector` da `listing_prices` + Apify nos eixos que ele calcula | — | **US6-ML autorizada** (8 condições + autorização separada) | opus |
| **M7 — o selo na tela** | §10 na interface; textos do `designer-ux` | **F3** (o catálogo como consulta única) e **E4** (a Calculadora) do ADR-0037 | M2 + F3 | sonnet (UI), opus se tocar o resolvedor |

- **Trilha E (ADR-0037)**: só a M7 toca tela; entra depois da **E4** ou junto dela, nunca em paralelo no mesmo arquivo.
- **Trilha B (ADR-0036)**: a rota do catálogo (`api/fee_catalog.py`) é tocada pela M2; se a **B1** (mover para
  `app/domain`) estiver aberta, quem chegar depois rebaseia.
- **Homologação**: M0a e M3 o dono repassa no produto (o laço rodando, a Shopee nova na Calculadora); M2 pela
  varredura de igualdade e pelo "atualize o app".

## Relação com os ADRs (cada uma dita)

| ADR / documento | Relação | O quê |
|---|---|---|
| **ADR-0010** | **emenda** | Part 1: `schemaVersion: string` → inteiro comparado (§5); vigência no formato (§7). Part 2: o selo ganha a conferência (§10). Amendment 2026-07-24: §A6.1 — o agendamento roda o código de `develop` (§8); §A6.5 — o PR do robô usa token de App e o CI roda; §A15 (dispensa de revisão por frescor) — **revogada** (já decidido no TP-13a); QA5 (mensal) → diária. Adendo A14: a premissa "(2) o PR mensal é a prova de vida" passa a ser a issue de saúde + `motor-vivo`; a janela de 45 dias fica (P6). R6 = (a) (artefato commitado servido) **não muda**. A rota deixa de espelhar o Zod (TB-30a). |
| **ADR-0028** | **emenda (substitui em parte)** | §1 (job por fonte + `publicar`) fica. §2 o veredito ganha `INALTERADO`, a classe da falha e a conferência. §3 e a Emenda de exaustividade ficam. §5 "um bump por EXECUÇÃO" → "um bump por **mudança de conteúdo**" (§6). §6 fica e endurece: o `.mjs` é só porta. O status "Proposto" nunca foi virado (P15). |
| **ADR-0029** | **emenda** | §2(ii) passa a valer sempre (§6); §2(iii) "igual nos dois" → inteiro igual; §4 **RA4** ("âncoras executáveis… se a migração não acontecer na mesma fatia, esta decisão reverte") **nunca foi cumprida** desde 2026-08-07; este ADR a cumpre na M3 em vez de reverter a semente JSON. Status também "Proposto" (P15). |
| **ADR-0024** | só usa | `bandMode` atravessa o v2 sem mudar de significado; a sobretaxa por plano respeita as faixas progressivas (G13). |
| **ADR-0026** | só usa | o precedente de recusa nominal vale para os campos que o v2 tira (as entradas `INDIVIDUAL` repetidas). |
| **ADR-0027** | só usa | `fixedFeeRule PCT_OF_PRICE` e as sobretaxas por pedido ficam; a mudança da Shopee de 01/10 (R$ 9, R$ 4,50) cabe nesse modelo sem formato novo. A sobretaxa **por plano** (TB-51b) é um conceito novo, distinto das `optionalSurcharges` (por pedido, opcionais). |
| **ADR-0030** | só usa | a M3 aplica o OCR com as guardas deste ADR; o flip dele é no gate da M3. |
| **ADR-0025** | só usa (espera) | a parte ML (custo fixo por logística, §3.1–3.3) espera a M6/US6-ML. |
| **ADR-0036** | só usa (interface) | F3 recebe o catálogo como consulta única importando o esquema do pacote; `needsAppUpdate` mora lá. |
| **ADR-0037** | só usa (interface) | E4 estiliza o selo. |
| **ADR-0038** | só usa (interface) | a rota que serve bytes é um passo logado; os eventos do motor ficam no log do CI e na issue de saúde, sem dado pessoal. |
| **ADR-0039** | só usa | o catálogo continua documento referenciado pela chave natural; a vigência não cria FK. |
| **`docs/fontes-verbatim.md` (FONTE-001)** | emenda (na M3) | os verbatims viram âncoras executáveis do coletor da Shopee; a releitura de outubro entra como verbete **novo** datado (a regra de ouro do arquivo), o antigo fica marcado. |
| **`specs/017-ingestao-mensal/`** | substitui em parte | o "mensal" vira diário; PR-B/C/D (vigia `/precos`, Shopee com OCR, ML sem credencial + runbook) viram as fatias M3/M4/M5 e a vigia do ML vira fonte de sinal; US5 (OCR com guardas) e US6 (vigias do ML) **ficam** como desenho dentro das Strategies. Clarification datada na spec, na M0a. |

## Consequences

- **Positivas**:
  - o laço volta a viver e diz quando morre: registro diário, `motor-vivo` vermelho, workflow que não se desliga
    calado;
  - cada número publicado tem fonte primária, evidência guardada e, onde houver oráculo, segunda fonte com data;
  - mudança anunciada entra antes do dia e vale sozinha no dia, inclusive offline;
  - formato com versão que significa algo, e o app que não adota o que não entende;
  - o legado é percebido (classes de falha, sinais anunciados, divergência) e o conserto chega pronto em PR;
  - marketplace novo pelo mesmo molde.
- **O que fica pior, dito**:
  - **mais peças**: coletores, oráculos, sinais, um job de agente e um validador; um GitHub App; dois segredos novos
    (Apify, chave da API) e, com a M4, as credenciais do SP-API;
  - **dependência de um oráculo frágil**: o actor do Apify tem 2 usuários e um mantenedor; se sumir, a Shopee e o ML
    voltam a uma fonte (o motor não cai; o selo diz "uma fonte");
  - **mais PRs para o dono**: um de frescor a cada ~14 dias sem notícia, mais os do agente;
  - **evidência no repositório**: o extrato normalizado e as imagens da Shopee crescem o git a cada mudança de fonte
    **[suposição: dezenas a centenas de KB por mudança]**;
  - **o agente pode errar**: um conserto plausível e errado só é pego pelo replay, pelas guardas e pelo dono;
  - **uma quebra de formato para clientes antigos** (v1 → v2) — sem custo hoje (nenhum deploy), mas real depois;
  - **o caso "o PR do agente muda o leitor e a tarifa ao mesmo tempo"**: o dono revisa os dois no mesmo PR.
- **Custo mensal estimado**:

| Item | Base | Estimativa |
|---|---|---|
| GitHub Actions | repositório público: runner padrão gratuito **[verificado]**; se ficar privado, ~5 min/dia **[suposição]** ≈ 150 min/mês, dentro dos US$ 12 incluídos no plano Free **[verificado o crédito]** | US$ 0 |
| Apify | US$ 2 por 1.000 cálculos **[verificado]**; ~50–100 sondas por leitura com mudança, mais uma conferência semanal **[suposição]** ⇒ < 1.000/mês; plano gratuito com US$ 5/mês de uso **[verificado]** | US$ 0–5 |
| SP-API | taxas de 2026 canceladas **[verificado em parte]**; exige conta de vendedor **[verificado]** — o custo da conta da casa (plano) **[suposição]** | conta da casa (P13) |
| Tokens do agente | 1–3 sinais por mês **[suposição: a Amazon quebrou 2 vezes em 3 meses; a Shopee mudou 2 vezes em 2026]** × 0,3–0,8 milhão de tokens por conserto **[suposição]** no Sonnet 5.5 (US$ 2/US$ 10, cache US$ 0,10) | US$ 3–15 |

- **Seção "Onde isso vive no código"**: entra na M1/M2, quando os símbolos existirem.
- **Fora deste ADR**: o índice `docs/adr/README.md` precisa da linha do 0040 — não alterado, por instrução desta tarefa.

## 13. Interfaces com o que não é decidido aqui

- **US6-ML / 014 D1–D4**: o coletor do ML (M6) é desenhado; nada aqui o autoriza. Quando autorizado, ele obedece às 8
  condições (job com segredo sem dependências, ações por SHA, Environment, máscara, nunca em `pull_request`/
  `workflow_run`, dois jobs, runbook de revogação).
- **Caminho B (tarifa da conta do vendedor)**: o `FeeCollector` admite, no futuro, uma fonte "por conta"; o catálogo
  global continua o padrão de quem não conectar. Não decidido.
- **ARQ-08**: a **mesma conexão OAuth com o ML** serviria às tarifas e às vendas/assinaturas. A custódia dessa
  credencial é decidida **uma vez**, no ADR do ARQ-08 ou no primeiro que chegar, com o `seguranca`.
- **`product-owner`**: o que "duas fontes" significa para o vendedor; a janela do selo com cadência diária (P6).
- **`designer-ux`**: textos do selo e do "atualize o app", verbatim.
- **Deploy**: nada aqui exige runtime de servidor; R6 = (a) continua.

## Perguntas para o dono

- **P1 — O motor.** A (evoluir o `fee-ingest`, Strategy + Ports and Adapters), B (serviço novo com banco) ou C
  (remendo)? **Recomendo A (80%)**: reaproveita o que está medido e não exige provisionamento.
- **P2 — A automação.** D (determinístico em tudo, agente só no conserto), E (determinístico puro) ou F (agente em
  tudo)? **Recomendo D (80%)**; E é o modo de queda dele.
- **P3 — Onde roda o agente.** GitHub Actions com `claude-code-action` e uma chave de API própria, num workspace com
  teto de gasto; ou as tarefas agendadas do Claude Code (usam a sua assinatura e abrem PR com o seu usuário)?
  **Recomendo Actions (75%)**: identidade de robô, custo isolado e ledger por execução.
- **P4 — Tolerância de divergência.** R$ 0,01 por sonda (exato ao centavo), 0,5% do valor, ou R$ 0,10? **Recomendo
  R$ 0,01 (75%)**: a diferença de outubro na Shopee é R$ 0,50 — qualquer tolerância relativa generosa a esconderia em
  produto caro.
- **P5 — Cadência.** Diária (assinatura), semanal ou mensal? **Recomendo diária (70%)**: custo zero no repositório
  público e o canário é a própria execução.
- **P6 — Frescor ao vendedor.** PR de frescor a cada 14 dias sem notícia (você faz o merge) e a janela do selo do
  vendedor mantida em 45 dias até o `product-owner` revê-la? **Recomendo sim (65%)**; a alternativa é o selo ficar
  velho mesmo com o robô conferindo.
- **P7 — Orçamento mensal.** Apify ≤ US$ 5 (plano gratuito) e agente ≤ US$ 20 e ≤ 4 execuções por mês, com teto
  configurado no console da API? **Recomendo esses números (65%)**; passou do teto, o sinal vira issue.
- **P8 — Onde fica a evidência.** Bruto no artefato da run (90 dias) e o extrato normalizado da última leitura
  aceita versionado no pacote; ou tudo só em artefato? **Recomendo a primeira (75%)**: sem o extrato no repositório,
  o replay offline do TP-17d e o agente não têm o que reproduzir depois de 90 dias.
- **P9 — Qual código o agendamento roda.** O YAML do `main` faz `checkout` de `develop`; ou trocar o branch padrão
  para `develop`; ou esperar o corte de release? **Recomendo checkout de `develop` (70%)**: o conserto vale no dia
  seguinte ao merge, sem mexer no fluxo do ADR-0006.
- **P10 — O arquivo físico (TB-51c).** No pacote, com uma **cópia gerada e conferida byte a byte** em
  `backend/app/data/` (contexto da imagem inalterado, precedente do ADR-0029); ou mudar o contexto do `docker build`
  para a raiz e copiar do pacote? **Recomendo a cópia gerada (70%)**: não toca `ci.yml`/`deploy.yml` antes do deploy.
- **P11 — Nome do pacote.** Manter `fee-ingest` ou renomear para `fee-engine`? O renome custa 18 referências em 4
  arquivos de configuração **[medido]**. **Recomendo renomear na M1 (55%)** — é nome, decisão sua.
- **P12 — A Shopee de outubro.** Corrigir já, numa fatia de dado (R$ 4,50 e limiar R$ 9, com verbete FONTE novo lido
  num navegador real e a confirmação do valor do `CPF_ALTO_VOLUME`), ou esperar a M3? **Recomendo corrigir já (65%)**:
  é dado de dinheiro conhecido errado, e a M3 depende de M0–M2.
- **P13 — Oráculo da Amazon.** Provisionar a conta de vendedor da casa para a SP-API (M4), ou a Amazon segue com uma
  fonte + a vigia `/precos` até isso fazer sentido? **Recomendo adiar a M4 (60%)**: a página da Amazon é a fonte que
  quebrou por língua, não por número; a classe `IDIOMA` resolve o que quebrou.
- **P14 — Modelo do agente.** Sonnet para diagnóstico e conserto do leitor, com o caminho de formato e de guardas
  proibido a ele; ou opus sempre (domínio de preço)? **Recomendo Sonnet com a lista de caminhos (70%)**: o número é
  produzido pelo motor determinístico, e o dono revisa no PR.
- **P15 — ADR-0028 e ADR-0029.** Os dois seguem "Proposto" desde 2026-08-07 com o código já implementando. Virar os
  dois para Accepted, com as emendas deste, no mesmo gate do 0040? **Recomendo sim (80%)**.
- **P16 — "Dado velho derruba o gate".** O `motor-vivo` como job **só de CI**, vermelho, com 35 dias; ou aviso não
  bloqueante? **Recomendo vermelho e só no CI (75%)**: o `gate:all` precisa rodar offline no pre-push.

## Para o `seguranca` revisar

1. **O GitHub App do projeto (TP-05b)**: permissões mínimas **por job**, pedidas uma a uma no
   `create-github-app-token`: `publicar` = `contents: write` (só ramos `bot/*`) + `pull-requests: write`; issue de saúde
   = `issues: write`; reativação = `actions: write`, em passo isolado; job do agente = **nenhum** token de escrita. Token
   de 1 hora, revogado no fim **[verificado]**. Ruleset: nenhum robô empurra em `develop`/`main`; só `bot/*` e
   `claude/*`. Commits do robô assinados.
2. **Injeção de prompt pela página do marketplace**: a página é dado não confiável que chega a um agente. Travas
   propostas: o agente recebe só o extrato **visível** normalizado (sem comentário HTML, atributo escondido, texto
   invisível); o prompt o declara dado, nunca instrução; `--permission-mode default` com lista estrita (a doc da ação
   diz que o modo automático "is a review, not a boundary" **[verificado]**); sem ferramenta de rede; sem segredo de
   marketplace; sem token de escrita; patch filtrado por lista de caminhos num job sem IA (G5); `allowed_bots` vazio; o
   job nunca é disparado por comentário, issue ou PR de terceiros (repositório público). Avaliar o risco residual:
   exfiltrar a própria chave da API pela saída do job.
3. **Injeção no revisor humano**: o corpo do PR e a issue de saúde citam texto das páginas. Escapar markdown/HTML,
   truncar, nunca renderizar link vindo da página como link ativo.
4. **Segredos**: `APIFY_TOKEN`, `ANTHROPIC_API_KEY`, a chave privada do GitHub App e, na M4, as credenciais do SP-API
   (LWA). Proposta: as 8 condições do 014 estendidas a **todo** segredo do motor — job com segredo sem `pnpm install`
   (o Apify e o SP-API por `fetch` nativo **[suposição: o SP-API sem assinatura AWS — conferir]**), ações por SHA,
   GitHub Environment por segredo com regra de branch, máscara antes de log, nunca em `pull_request`/
   `pull_request_target`/`workflow_run`, separação coleta × publicação × agente. A chave da API num workspace dedicado
   com teto de gasto.
5. **Evidência pública**: o repositório é público; artefatos e logs também ficam legíveis. Páginas públicas, tudo bem;
   respostas do SP-API podem trazer identificador da conta da casa — só o extrato normalizado sobe, nunca o bruto.
6. **O oráculo de terceiro**: nada que ele devolve vira dinheiro (só compara); o que mandamos são preços sintéticos de
   sonda, nenhum dado de vendedor. Conferir os termos de uso do Apify para uso automatizado.
7. **A ação do agente**: `claude-code-action` fixada por SHA; revisar a matriz de ferramentas permitidas e o
   `--max-turns`; garantir que nenhuma versão use `auto-merge`.
8. **Reativação do workflow**: `actions: write` só no passo que chama o "enable"; conferir que esse escopo não permite
   editar workflows.

## Defasagens encontradas

Frases que ficam falsas (nenhuma foi editada aqui):

- **`.github/workflows/fee-refresh.yml:3–10`** (RA1: "o laço NÃO dispara sozinho"; "o job `loop-liveness` (`ci.yml`)
  avisa") — já registrado no TP-05a; e o `workflow-audit.test.ts:81–89` que obriga a frase (TP-17a).
- **`packages/fee-ingest/src/verdict.ts:17–19`** — o terceiro leitor ("checagem de idade do dado do `ci.yml`") não
  existe.
- **`apps/web/src/shared/fee-catalog/fee-catalog.ts:15–16`** ("bumped on a breaking catalog-shape change") e **`:18`**
  ("O laco mensal le no dia 1 de cada mes").
- **`backend/app/api/fee_catalog.py:6–7`** ("The payload shape mirrors the client Zod schema") — morre com a M2.
- **README ARQ-09, "Sinal de defasagem"**: "várias fontes de 2026 descrevem mudança da Shopee em 01/03/2026 … conferir
  se o `catalog.json` está atrasado" — a de 01/03 **está** no catálogo; a defasagem real é a de 01/10/2026
  (Inventário §2). O mesmo vale para a linha da Shopee na tabela do **TB-51d**.
- **README ARQ-09, "Caminhos a analisar (nenhum decidido)"** — com este ADR aceito, o caminho A (+ oráculo) é o
  decidido e o B fica opcional.
- **TB-30a, decisão do dono**: "o esquema Zod (em `entities`, TF-36a)" — o TB-51c, do mesmo dia e mais específico, põe o
  esquema **no pacote do motor**; este ADR segue o TB-51c, e a frase do TB-30a fica superada.
- **ADR-0010**: Part 1 `schemaVersion: string`; §A6.2 (dead-man's de 30 dias, já emendado pelo Adendo A14); §A15 (a
  dispensa, já morta pelo TP-13a); QA5 "monthly"; Adendo A14, premissa (2) ("o PR mensal é a prova de vida").
- **ADR-0028 §5** ("um bump por EXECUÇÃO"); **ADR-0028/0029 e o índice `docs/adr/README.md:37–38`**: "Proposto (flip no
  gate da PR-A do 017)" — a PR-A foi mergeada (`daade76`) e o flip não aconteceu.
- **ADR-0029 §4 (RA4)** — condição de reversão violada desde 2026-08-07; o próprio ADR-0029 já registra a pendência
  (seção "Nota de procedência", linhas 55–57).
- **`docs/fontes-verbatim.md` FONTE-001**: "Governa: os números da Shopee" com leitura de 06–07/08 — anterior à mudança
  de 01/10; a "Pendência herdada" aponta a PR-C do 017 (T026), que passa a ser a M3.
- **`specs/017-ingestao-mensal/spec.md`**: o título e o desenho "mensal"; o "Status: Draft".
- **`packages/fee-ingest/README.md`** — descreve só o 014 (TP-17e).

## Decisão do dono (2026-12-09)

Dono: "como você sugere". Status → **Accepted**.

- **P1** — **Option A**: evoluir o `fee-ingest` (Strategy + Ports and Adapters), um coletor e um oráculo por marketplace
  atrás de uma interface única.
- **P2** — **Option D**: determinístico em tudo; o agente só acorda com sinal e conserta o leitor; um job sem IA filtra o
  patch e abre o PR. A Option E (determinístico puro) é o modo de queda.
- **P3** — o agente roda no GitHub Actions com `claude-code-action`, com chave própria num workspace com teto. O PR sai
  com o bot do App, nunca com o usuário do dono.
- **P4** — divergência = diferença acima de **R$ 0,01** por sonda.
- **P5** — cadência **diária**, comparando só a assinatura.
- **P6** — um PR de frescor a cada 14 dias sem notícia (merge do dono); o selo do vendedor continua em 45 dias até o
  `product-owner` rever.
- **P7** — orçamento mensal: Apify ≤ US$ 5; agente ≤ US$ 20 e ≤ 4 execuções. Passou do teto, o sinal vira issue. O teto
  vale como **limite de prejuízo**, não como controle de abuso (`seguranca`).
- **P8** — o bruto fica no artefato da run, por 90 dias, como `.html.txt`/gzip; o extrato normalizado da última leitura
  aceita fica versionado no pacote.
- **P9** — o agendamento roda o código de `develop`, **condicionado ao ruleset (P17)**. O SHA é resolvido uma vez por
  execução. Fica escrito que o Environment amarra o segredo ao ref do YAML (`main`).
- **P10** — o catálogo mora no pacote, com cópia gerada e conferida byte a byte em `backend/app/data/`.
- **P11** — o pacote é renomeado para `fee-engine` na M1.
- **P12** — a Shopee de outubro (R$ 4,50 e limite de R$ 9) é **corrigida já**, numa fatia de dado:
  - verbete FONTE novo, lido num navegador real;
  - a confirmação do `CPF_ALTO_VOLUME`;
  - `catalogVersion` sobe.
- **P13** — a M4 (SP-API, conta de vendedor da Amazon) é **adiada**.
- **P14** — o agente usa Sonnet, com o caminho de formato e de guardas proibido a ele. Mudança de **formato** continua no
  opus.
- **P15** — o ADR-0028 e o ADR-0029 viram **Accepted** neste mesmo gate, com as emendas deste ADR (feito em 2026-12-09).
- **P16** — o `motor-vivo` é job **só de CI**, vermelho com 35 dias. O pre-push continua offline.
- **P17** (achado ALTA do `seguranca`) — um ruleset em `develop` e `main`, com revisão obrigatória do Code Owner (o dono)
  e sem bypass para robô, **antes da M0a**.
  - É configuração do repositório, feita ou autorizada pelo dono.
  - Até existir, "o merge é sempre do dono" é convenção, não trava.
- **P18** — se o bloqueio de saída de rede do job do agente não for viável, o dono aceita formalmente o risco residual
  "perda máxima = teto do mês" para a chave da Anthropic. A decisão é **revista na M5**, com a medição da viabilidade.
- **Ajustes do `seguranca` aceitos** (todos):
  - as permissões por job da tabela do parecer;
  - o App sem `workflows`;
  - um Environment por segredo, com política `main`, e nenhum job com dois segredos;
  - o `publicar` separado do cálculo, com `persist-credentials: false` e sem install;
  - a reativação num job isolado com `actions: write`;
  - o escape único no `pr-body` e no diagnóstico do agente;
  - o G5 sem `evidence/**`;
  - o filtro do patch antes de executar;
  - o validador com `{}`;
  - o agente com `contents: read`, sem `id-token`, com `--disallowedTools` e em workflow separado dos artefatos do
    `publicar`;
  - a evidência inerte e o token do Apify em cabeçalho.
  - Na ordem do "Resumo do parecer": o que vem antes de M0–M3, o que vem antes da M5 e o que pode esperar.

## Fontes

Consultadas em 2026-12-08.

- Amazon SP-API — [Product Fees API](https://developer-docs.amazon/sp-api/docs/product-fees-api) ("Sellers only"; "The
  estimated fees returned by this API are not guaranteed"; v0, três operações) · [Deprecation
  Schedule](https://developer-docs.amazon/sp-api/docs/sp-api-deprecations) (Product Fees ausente; sem menção a
  cabeçalhos ou RSS) · [RSS do changelog](https://developer-docs.amazon/sp-api/changelog.rss) (canal "Selling Partner
  API", último item 18/11/2026) · [Marketplace IDs](https://developer-docs.amazon.com/sp-api/docs/marketplace-ids)
  (Brasil `A2Q3Y263D00KWC`, grupo "North America and Brazil") — **[verificado]**. Os endereços em
  `developer-docs.amazon.com` redirecionam (301) para `developer-docs.amazon`.
- Taxas do SP-API para 2026 — [anúncio da Amazon](https://developer.amazonservices.com/sp-api-fees-update-march-2026),
  [Novadata](https://novadata.io/resources/news/amazon-sp-api-subscription-fees-2026) e
  [Fivetran](https://www.fivetran.com/blog/no-walled-gardens-amazon-reversed-its-seller-partner-api-fees) (canceladas
  em maio de 2026) — **[verificado em parte]**.
- Mercado Livre — [issue #1451 do next_erp](https://github.com/Hinten/next_erp/issues/1451) (medição de 2026-09-03:
  `devcenter/news` exige sessão; sem RSS) — **[verificado em parte]**; [comissão por
  vender](https://developers.mercadolivre.com.br/pt-br/comissao-por-vender) — **403 para o nosso leitor**.
- Shopee — [art. 26839](https://seller.shopee.com.br/edu/article/26839) e [art.
  18483](https://seller.shopee.com.br/edu/article/18483): SPA, só o título sem navegador **[medido hoje]**; mudança de
  01/10/2026 em [Roi Labs](https://roilabs.com.br/blog/taxa-shopee-tabela-comissao/), [Edson
  Saldanha](https://edsonsaldanha.com.br/como-funciona-a-politica-de-comissao-para-vendedores-da-shopee-em-2026/),
  [Central do Varejo](https://centraldovarejo.com.br/?p=46956), [Yav](https://yav.com.br/blog/shopee-comissao-fixa-faixa-de-preco/)
  — **[verificado em parte]**; Open Platform: nenhum changelog público achado.
- Apify — [actor](https://apify.com/tiagobquadros/brazil-marketplace-fee-calculator) (campos, US$ 2/1.000, 2 usuários,
  vigências declaradas) · [preços](https://apify.com/pricing) (Free com US$ 5/mês) · [pay-per-event](https://docs.apify.com/platform/actors/running/actors-in-store)
  — **[verificado]**.
- IETF — [RFC 9745](https://www.rfc-editor.org/rfc/rfc9745) (`Deprecation`) e [RFC 8594](https://rfc-editor.org/rfc/rfc8594)
  (`Sunset`) — **[verificado]**.
- Anthropic — [claude-code-action](https://github.com/anthropics/claude-code-action), [uso](https://github.com/anthropics/claude-code-action/blob/main/docs/usage.md),
  [segurança](https://github.com/anthropics/claude-code-action/blob/main/docs/security.md) · [tarefas agendadas
  (ex-routines)](https://code.claude.com/docs/en/routines) · [preços da API](https://platform.claude.com/docs/en/about-claude/pricing)
  — **[verificado]**.
- GitHub — [desligar e religar workflows](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)
  (60 dias, repositório público; "atividade" não definida) · [disparar workflow](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)
  (`GITHUB_TOKEN` não dispara; usar token de App) · [cobrança do Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
  (gratuito em repositório público; US$ 12 no Free) · [create-github-app-token](https://github.com/actions/create-github-app-token)
  (v3, 1 hora) — **[verificado]**; [gh-workflow-immortality](https://github.com/PhrozenByte/gh-workflow-immortality)
  (reativar zera o contador) — **[suposição: fonte de terceiro]**.
- Zod 4 — [JSON Schema](https://zod.dev/json-schema) (`z.toJSONSchema`) — **[verificado]**.
- Martin Fowler — [Effectivity](https://martinfowler.com/eaaDev/Effectivity.html) — **[verificado]**. GoF (*Strategy*) e
  Alistair Cockburn (*Ports and Adapters*) — referências bibliográficas, **não** conferidas na web hoje.

## Parecer do seguranca (2026-12-08)

> Inserido pelo loop principal a partir do relatório do `seguranca` (read-only + Bash + `gh api` só de leitura).
> Conferido pelo loop principal: `GET /rulesets` = `[]` e `branches/develop/protection` = 404; o job `publicar` de
> `fee-refresh.yml` tem `contents: write` + `pnpm install` + `merge-multiple`. Nenhum item RECUSADO. Confiança: 80%.

### Os itens

1. **GitHub App (TP-05b) — AJUSTA.**
   - O token com `contents: write` não fica restrito a `bot/*`. Quem restringe é o ruleset, e hoje não há ruleset nem
     proteção em `develop`/`main` [medido].
   - O App **sem** a permissão `workflows`, porque `actions: write` não edita workflow [verificado].
   - A chave do App fica num Environment, só no job que publica. O App é instalado só neste repo e fica fora da lista de
     bypass.
   - O job com o token do App não roda `pnpm install` nem código do repo: a composição é feita num job só de leitura, e o
     job que publica usa só `git`/`gh`.
   - Commit assinado = criado pela API [suposição; medir na M0a].
   - O ruleset exige a revisão do Code Owner, que é o dono.
   - O autor do PR é o bot do App, o que ratifica a P3.
2. **Injeção de prompt — AJUSTA.** `Edit` + `Bash(<teste>)` = execução arbitrária. A própria doc da ação diz que a
   lista de ferramentas "não é sandbox" [verificado]. O que confina é o conteúdo do job:
   - (i) `permissions: contents: read`, sem `id-token: write`.
   - (ii) A `ANTHROPIC_API_KEY` pode ser exfiltrada (rede livre). Mitigações:
     - workspace dedicado com teto;
     - bloqueio de saída de rede exceto `api.anthropic.com` e o registro [suposição: viabilidade];
     - rotação da chave.
     - Risco residual: perda ≤ teto.
     - A federação OIDC só entra depois que o WIF do deploy estiver restrito.
   - (iii) **O G5 tira `evidence/**` e as fixtures de evidência da lista do agente**: a evidência vem só do job sem IA.
   - (iv) O filtro de caminhos roda sobre o patch **antes** de qualquer execução (`git apply --numstat`/`--summary`). Ele
     recusa symlink, mudança de modo, binário, rename que cruze a lista, `..`, `.gitattributes` e submódulo.
   - (v) O validador roda com `permissions: {}` e sem segredo. O verde dele é indicativo; as travas duras são a lista, o
     CI e o dono.
   - (vi) O extrato "visível" ajuda, mas não é fronteira.
3. **Injeção no revisor — RATIFICA; a dívida já existe.** `pr-body.ts:164–168,188,201,205,215,238,250–251`
   interpola texto da fonte sem escape, inclusive dentro de cerca de crases que a fonte pode fechar [medido].
   - Correção: uma função única de escape, cerca de tamanho variável, URL em `code` e truncamento.
   - O diagnóstico do agente também é texto não confiável.
4. **Segredos — AJUSTA.** Hoje não há Environments nem segredos do motor [medido].
   - Um Environment por segredo, com política de branch **`main`**. O `workflow_dispatch` pode rodar contra qualquer
     branch [verificado].
   - Um segredo por job, e nenhum job com dois.
   - A SP-API dispensa SigV4 desde 02/10/2023, só LWA [verificado].
   - O token do Apify vai em cabeçalho, nunca na URL.
5. **Evidência pública — RATIFICA com ajuste.**
   - O bruto fica como `.html.txt` ou gzip.
   - No git, só o JSON normalizado e as imagens validadas por assinatura de bytes (SVG recusado), com teto de tamanho.
   - Nunca `Set-Cookie` nem URL com token.
   - Da SP-API, só o normalizado.
6. **Oráculo — RATIFICA.** Só saem sondas sintéticas, e nada do que volta vira dinheiro. Os termos de uso do Apify não
   foram conferidos [suposição].
7. **A ação do agente — RATIFICA com ajuste.**
   - SHA fixado, o que o job `action-pins` já cobra.
   - `--permission-mode default` e nunca o modo que pula permissões.
   - `--disallowedTools` com `Bash(git push:*)`, `Write`, `WebFetch` e `WebSearch`; nunca `Bash(git:*)`.
   - `allowed_bots` vazio.
   - O auto-merge só é barrado de fato pelo ruleset com Code Owner.
8. **Reativação — AJUSTA.** `actions: write` **dispara** qualquer workflow (inclusive o `deploy.yml`) e apaga
   artefatos, logs e runs [verificado]. A reativação fica num job próprio, com o `GITHUB_TOKEN` e só `actions: write`,
   sem checkout, só com `gh workflow enable`.

- **Permissões por job:**

  | Job | Permissões |
  |---|---|
  | coletores, oráculo e composição | `contents: read` |
  | publicar | `{}` + token do App (`contents`/`pull-requests: write`), sem install |
  | issue de saúde | App com `issues: write` |
  | reativação | `actions: write` |
  | agente | `contents: read` |
  | validador | `{}` |
- **P9 (código de `develop`) — AJUSTA.**
  - O ruleset (TP-03b) é **pré-requisito**.
  - O SHA de `develop` é resolvido uma vez e passado aos jobs.
  - Fica escrito que o Environment amarra o segredo ao ref do YAML (`main`), não ao código de `develop`.
- **Teto de gasto — RATIFICA como limitador de prejuízo, não como controle de abuso.**
  - O teto do workspace no Console é o que manda.
  - O contador do mês nunca vem de comentários de issue (repositório público); vem das execuções do job pela API.
  - Mais `--max-turns`, `timeout-minutes` e `concurrency`.

### Achados novos

- **ALTA**: `develop` e `main` sem ruleset nem proteção [medido]. "O merge é sempre do dono" é convenção, não estrutura.
  Bloqueia a M0a (App e P9).
- **MÉDIA**: o `publicar` de hoje junta `contents: write`, checkout com `persist-credentials` ligado, `pnpm install`,
  `fee:build` e `gate:artifact`, tudo com o token legível (`fee-refresh.yml:96–150`) [medido].
- **MÉDIA**: `pr-body.ts` sem escape (item 3).
- **MÉDIA (M5)**: o `publicar` baixa **todos** os artefatos (`merge-multiple`) e varre `*.verdict.json`. Um veredito
  forjado por um job de agente na mesma run viraria dinheiro. A saída é o agente em workflow separado, ou o download por
  nome com conferência de hash.
- **MÉDIA**: o G5 permitia ao agente editar as fixtures de evidência (item 2-iii).
- **BAIXA**:
  - `sha_pinning_required: false` e `allowed_actions: all` na configuração do repo;
  - `can_approve_pull_request_reviews: true`, a desligar quando o `auto-pr.yml` deixar de abrir PR com o
    `GITHUB_TOKEN`;
  - jobs privilegiados restaurando o cache do pnpm (envenenamento possível) [suposição].

### Resumo do parecer

- **Antes de M0–M3:**
  - o ruleset em `develop`/`main` com Code Owner e sem bypass para robô (**antes da M0a**);
  - o App sem `workflows`;
  - Environments com política `main`;
  - o `publicar` separado do cálculo, com `persist-credentials: false` e sem install;
  - a reativação isolada;
  - o SHA de `develop` resolvido uma vez;
  - o escape do `pr-body`;
  - na M3, o Apify num Environment próprio, o token em cabeçalho e as imagens validadas.
- **Antes da M5:**
  - o G5 sem `evidence/**`;
  - o filtro antes de executar;
  - o validador com `{}`;
  - o agente com `contents: read`, sem `id-token`, com `--disallowedTools` e isolado dos artefatos do `publicar`;
  - um workspace com teto e, ou bloqueio de saída de rede, ou a perda ≤ teto aceita formalmente pelo dono;
  - o escape no diagnóstico.
- **Pode esperar:**
  - commit assinado;
  - `sha_pinning_required`;
  - desligar a aprovação pelo `GITHUB_TOKEN`;
  - a M4;
  - a federação OIDC;
  - o cache.

Fontes (2026-12-08): claude-code-action `docs/security.md` e `action.yml`; GitHub Docs (gatilhos de workflow,
eventos `schedule`/`workflow_dispatch`, permissões de GitHub App, configurações do Actions); `actions/checkout`;
changelog da SP-API (fim do SigV4); central de ajuda da Anthropic (workspaces).

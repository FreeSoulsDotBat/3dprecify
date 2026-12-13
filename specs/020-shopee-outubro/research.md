# Research — 020 · A Shopee de outubro (FT-13)

**Data**: 2026-12-12 · **Autor**: arquiteto (opus, domínio de preço) · **Entrada**: `spec.md`, brief §7 (P1–P4),
evidência `docs/fontes/shopee-26839-2026-12-12/`.

> Convenção: **[medido]** = li hoje no arquivo (arquivo:linha) ou na captura; **[calculado]** = conta feita à mão
> sobre o medido, a ser PINADA pelo teste rodado (nunca o contrário); **[inferência]** = conclusão com confiança.

---

## R1 — Onde cada número mora e quem o escreve

| O quê | Onde | Medido |
|---|---|---|
| Artefato servido | `backend/app/data/catalog.json` | Shopee é a ÚLTIMA seção, `:1834–1971`; entrada catch-all `:1882–1929`; `CPF_ALTO_VOLUME` `:1930–1969` **[medido]** |
| Cabeçalho | `catalog.json:2–4` | `catalogVersion "2026-08-07.0"`, `schemaVersion "1"`, `generatedAt "2026-08-07T00:00:00.000Z"` **[medido]** |
| Semente offline | `apps/web/src/shared/fee-catalog/seed.data.json` | SAÍDA gerada, nunca editada (ADR-0029 §1; `seed.ts:4`); a seção Shopee viaja INTEIRA (não tem eixo `category` → `ehPodada` falso, `seed-projection.ts:20–23`) **[medido]** |
| Gerador da semente | `pnpm fee:build` → `packages/fee-ingest/src/build.mjs` | a semente é reconciliada SEMPRE, inclusive num run `SEM_PR` (`build.mjs:82–86`); sem vereditos em `packages/fee-ingest/artifacts/` o desfecho é `SEM_PR` e o artefato não é reescrito (`build.mjs:50–55, 70–76`) **[medido]**; o diretório está no `.gitignore:89` e **não existe** hoje (Glob vazio) **[medido]** |
| Paridade semente↔servido | `packages/fee-ingest/src/seed-projection.artifact.test.ts:32–45` | relação (i) por igualdade E byte a byte; seção Shopee comparada por `JSON.stringify` (`:64–73`) **[medido]** |
| Forma do rótulo | `apps/web/src/shared/fee-catalog/fee-catalog.artifact.test.ts:79–105` | `/^\d{4}-\d{2}-\d{2}\.\d+$/` nos dois lados; a data do rótulo = data de `generatedAt`; nenhuma literal de versão no arquivo **[medido]** |
| Próximo rótulo | `packages/fee-ingest/src/guardrails.ts:109–123` | `nextCatalogVersion(previous, collectedAt, changed)` — data da LEITURA + sequência; data nova ⇒ `.0` **[medido]** |
| Selo de idade | `fee-catalog.ts:454–459` (`isStale`, `STALENESS_DAYS = 45`, `:29`) | relógio = `lastReviewed` por entrada **[medido]** |
| O que o vendedor vê de data | `apps/web/src/features/calculator/fee-seal.tsx:117, 153, 173` | o selo da comissão mostra **só** `lastReviewed` ("atualizada em …"); `effectiveDate` só aparece no selo do `fixedFeeSource` (Amazon Individual, `:238–243`) e nas legendas de sobretaxa/subsídio **[medido]** — ver R9 |
| Política de escrita | ADR-0010 `:158–159` | "Amazon/Shopee curated values live in the same committed artifact, edited by PR" **[medido]**; ADR-0040 §7 `:396–397`: "ou o dono, por PR de dado com verbete FONTE datado" **[medido]** |

## R2 — Caminho de escrita: editar o servido × passar pelo `fee-ingest`

**Decisão: editar à mão SÓ a seção Shopee + o cabeçalho de `catalog.json`, e regenerar a semente com
`pnpm fee:build` (run `SEM_PR`, zero vereditos).** É o caminho do hotfix A2 e da PR-F do 016 (ambos editaram o
servido direto — `hotfix-a2-a3-desenho.md` §6 H1), agora com a diferença do ADR-0029: a semente deixou de ser
editada à mão e passa pelo gerador.

| Opção | Prós | Contras | Escala | Confiança |
|---|---|---|---|---|
| **A — servido à mão + `pnpm fee:build`** (recomendada) | é a política escrita (ADR-0010 `:158`; ADR-0040 §7 `:396`); precedente A2/PR-F; a semente sai do gerador, então a paridade byte a byte (`seed-projection.artifact.test.ts:36–38`) é prova e não promessa; zero código novo | o rótulo é digitado à mão (mitigado: a forma/data são assertadas pelo guarda (ii), e o VALOR segue `nextCatalogVersion` — R3) | igual à de hoje; a M3 do ADR-0040 substitui por coletor | **90%** |
| B — fabricar um veredito `LIDO` Shopee em `packages/fee-ingest/artifacts/` e deixar o `compose` escrever | o bump sai do `nextCatalogVersion` real; exercita a regra da folha lida | um veredito é DADO de COLETOR (ADR-0028 §2); escrevê-lo à mão é afirmar que um coletor leu o que nenhum coletor leu — a mesma classe de mentira que o projeto paga para evitar; não há coletor Shopee (M3); guardas do `decideRefresh` foram calibradas na Amazon | ruim: cria um caminho "veredito de mentirinha" que alguém vai reusar | 15% |
| C — esperar a M3 (coletor + vigência §7) | o dado chega pelo robô | contraria P12 ("corrigir já"); M3 depende de M0–M2 | — | 5% |
| D — editar servido E semente à mão | menos um comando | proibido pelo ADR-0029 ("nunca editada à mão"); o guarda byte a byte reprova | — | 0% |

**Pré-condição do run (medida, não assumida)**: `packages/fee-ingest/artifacts/` vazio ou ausente antes do
`pnpm fee:build`. Um `*.verdict.json` esquecido de uma execução local da Amazon faria o `compose` produzir `PR` e
**reescrever o artefato** (`build.mjs:73–76`) — a seção Amazon mudaria sem ninguém pedir. O quickstart confere isso e
confere o desfecho impresso (`fee:build — SEM PR: …` · `vereditos lidos: 0`).

## R3 — O rótulo: `catalogVersion "2026-12-12.0"`, `generatedAt "2026-12-12T00:00:00.000Z"`

`nextCatalogVersion("2026-08-07.0", "2026-12-12", true) = "2026-12-12.0"` (`guardrails.ts:119–122`): a data é a da
**leitura** da fonte (2026-12-12, `LIDO:` nos `.txt` da evidência), não a do commit — DEC-073 ("o rótulo nomeia o
DADO, não a execução"). `generatedAt` acompanha (relação (ii), `fee-catalog.artifact.test.ts:86–88`).

| Alternativa | Por que não | Confiança na rejeição |
|---|---|---|
| Data do dia da implementação | o rótulo nomeia o dado lido, não a execução (DEC-073) | 80% |
| `2026-10-01.0` (a vigência) | vigência mora em `effectiveDate`; o rótulo é ordenação de PUBLICAÇÃO — e um rótulo com data anterior a uma publicação futura quebraria `freshest` (`use-fee-catalog.ts:59–71`) | 90% |
| Manter `2026-08-07.0` | dado mudado com versão parada = bloqueio (014/PR-A); congelados gravariam "2026-08-07.0" para duas tabelas diferentes (ADR-0019) | 99% |

**Risco nomeado**: se outra fatia de dado (ex.: o ramo `017-pr-b-precos`) chegar a `develop` antes com rótulo
`2026-12-12.x` ou posterior, o merge conflita no cabeçalho — resolve-se rebasando e reaplicando `nextCatalogVersion`
sobre o rótulo de `develop` (sequência `.1`, ou a data mais nova). Nunca dois conteúdos sob o mesmo rótulo.

## R4 — As faixas cabem no modelo atual sem mudança de formato nem de `pricing-core`

- `PCT_OF_PRICE 50` já existe (ADR-0027 §3.1; `channels.ts:11–24, 108–121`) **[medido]**. "Com limite R$ 9" **não é um
  campo novo**: o limite é a borda da banda (`maxPrice: 9`), exatamente como o R$ 8 era (`catalog.json:1889`).
- Os limiares candidatos do `chooseBand` são **derivados do dado** (`b.minPrice`, `channels.ts:335–337`); não há R$ 8
  literal no motor (grep `\b8\b` em `packages/pricing-core/src` → só um comentário, `channels.ts:333`) **[medido]**.
  Mover a borda para 9 não exige uma linha de motor.
- **Continuidade em R$ 9** **[calculado]**: banda `[0,9)` com regra dá fixo 9 × 50% = 4,50 em L→9⁻; banda `[9,80)` dá
  4,50 em L = 9. Líquido nos dois lados = 9 − 1,80 − 4,50 = **2,70**. Sem degrau, como março em R$ 8 (FONTE-001 §1).
- **`CPF_ALTO_VOLUME` abaixo de R$ 12 fica IGUAL**: o "sem referência" (I9) não é um campo — é a **ausência** de banda
  abaixo de 12 (`catalog.json:1938`), lida pelo `publishedFloor` do motor (`channels.ts:344–357`, DEC-113): quando a
  conta da banda escolhida fecha abaixo do piso, o nível é `null`. Só o `fixedFee` da primeira banda muda (7 → 7,5);
  `minPrice: 12` e a ausência de `fixedFeeRule` no CPF ficam (guarda `fee-catalog.artifact.test.ts:153–159`).
- Validação de forma do cliente: `c + pct < 100` em `[0,9)` = 20 + 50 = 70 ✓ (`channels.ts:157`); faixas contíguas
  `[0,9) [9,80) …` passam `checkBandCoverage` (`catalog-artifact.artifact.test.ts:27–42`).
- **Dominância (A1-r)**: `band-dominance.artifact.test.ts:172–180` varre as tabelas PUBLICADAS lidas do artefato — a
  nova entra sozinha, sem edição do teste. [inferência 90%] passa: líquido em `[0,9)` = 0,30·L (crescente), contínuo em 9;
  o vale em R$ 80 (59,49 → 52,80) já existia em março (59,99 → 52,80) e o motor já o resolve.

**Conclusão**: zero mudança de formato (`schemaVersion "1"` fica), zero linha em `packages/pricing-core` (SC-004).
`PRICING_MODEL_VERSION` não bumpa — é o mesmo argumento do hotfix A2 (`hotfix-a2-a3-desenho.md` §2).

## R5 — Datas e procedência das duas entradas

- `effectiveDate "2026-10-01"` nas duas (P1). Procedência: `art-26839.txt:206` "Última atualização: 01 de outubro de
  2026." e data do artigo `:102` "18-09-2026"; a página **não** diz "a partir de" — FONTE-002 registra (~85%).
- `lastReviewed "2026-12-12"` nas duas (data da leitura). Efeito: o selo de idade (45 dias) some até 2027-01-26.
- `source`/`sourceUrl` **não mudam**: a URL segue sendo o art. 26839 (as duas tabelas estão nele), e o texto de
  `source` não carrega data nem número.
- **`freightSubsidyInfo` e `optionalSurcharges` não mudam — nem as datas.** O art. 23431 foi relido e os números
  conferem, mas FR-003/US3-AC2 congelam o bloco e o teste `fee-catalog.artifact.test.ts:169–179` o pina. A releitura
  fica registrada no FONTE-002 (procedência), não no dado. Alternativa considerada: avançar
  `freightSubsidyInfo.lastReviewed` para 2026-12-12 — honesta, mas fora do escopo que o dono aprovou e sem ganho
  visível (a legenda do subsídio mostra `effectiveDate`, `channel-slot.tsx:288`). Rejeitada para esta fatia (75%).

## R6 — O aviso da regressiva (US4/FR-011)

Hoje (`calculator.pt-br.ts:314–315`) o texto cita os dois pontos entre aspas e o comentário `:310–311` os atribui ao
art. 26839 — **falso hoje**: o 26839 relido não tem números na frase da regressiva (`art-26839.txt:169`); o exemplo
está no **art. 18484** (`art-18484.txt:136`, "Última atualização: 27 de novembro de 2026", `:164`) **[medido]**.

**Texto proposto (verbatim, pt-BR)** — chave `shopeeWarnings.regressiveBody`; o título `regressiveTitle` fica:

> Para vendedores CPF com mais de 450 pedidos nos últimos 90 dias, a taxa por item da Shopee é regressiva abaixo de
> R$ 12,00, e a fórmula não é publicada. O único exemplo está no artigo da Shopee sobre a comissão de vendedores CPF
> (lido em 12/12/2026): “um produto de R$10 tem uma taxa de R$6,50, enquanto um de R$8 terá taxa de R$6”. Sem a
> fórmula completa, não aplicamos nenhuma estimativa — informe a taxa manualmente se precisar calcular este preço.

Por que assim: mantém o tom e as duas frases-âncora que os testes já cobram ("R$10 tem uma taxa de R$6,50",
"R$8 terá taxa de R$6", "450 pedidos" — `shopee-warnings.test.tsx:47–54`, `shopee-profile-volumoso.spec.ts:118–120`);
usa o termo da fonte ("taxa por item … é regressiva", `art-18484.txt:136`) em vez de "taxa adicional", que o 18484 não
usa; nomeia o artigo pelo assunto (o vendedor não sabe o que é "18484" — o número fica no FONTE-002); a data no formato
que a tela já usa (dd/mm/aaaa). O `copy-honesty.test.ts:46–56` já exclui `shopeeWarnings` da guarda de "R$" (exceção
datada `:32–37`), cujo comentário passa a citar o 18484. Confiança no texto: 80% (é conteúdo — convenção permitida;
o `designer-ux` pode ajustar a redação sem tocar as âncoras).

## R7 — SC-006: a varredura e o seu escopo

**Escopo IN ("requisito vivo")**: texto de FR-/SC-/Acceptance Scenario/Independent Test em `specs/*/spec.md` de
incrementos **entregues que governam o comportamento atual**, fora de seções `## Clarifications` (registro datado).
**Escopo OUT (histórico por natureza)**: `docs/adr/**` (decisões datadas), `docs/homologacao/**`,
`docs/design/prompts/**`, `docs/product/**` (briefs), `docs/pricing-model-from-spreadsheet.md` (descreve a planilha de
terceiro), `specs/*/{tasks,research,plan,quickstart,dod-evidence,arquitetura-*}.md`, `docs/fontes-verbatim.md`
(FONTE-001 fica, marcado), `specs/020-shopee-outubro/**`, e o exemplo regressivo "R$ 8 → R$ 6" (ainda publicado,
18484 — não é o limiar).

Resultado da varredura de hoje (`rg -n "R\$ ?8\b|R\$ ?8,00|R\$ ?4,00|R\$ ?7,00|\+ R\$ ?4\b|\+ R\$ ?7\b" specs/*/spec.md`)
**[medido]** e a destinação de cada acerto:

| Acerto | Classe | Destino nesta fatia |
|---|---|---|
| `016/spec.md:615–620` FR-927 | vivo | valores riscados e substituídos no lugar + Clarification 2026-12-12 (plan Anexo B) |
| `016/spec.md:491, 496–502` US18 (Independent Test + AC1–3) | vivo (registro de entrega) | uma linha no topo da US18 com os números novos + Clarification |
| `016/spec.md:669` SC-909 ("metade-do-preço < R$ 8 CNPJ") | vivo | valor riscado e substituído no lugar + Clarification |
| `016/spec.md:476` US17-AC1 "(verbatim, art. 26839)" | atribuição, não valor | coberto pela Clarification (o exemplo hoje é do 18484) |
| `016/spec.md:41–43, 715, 736` | Clarification de 2026-08-05 / "fora de escopo" / perguntas resolvidas | OUT (registro datado) |
| `005/spec.md:161` tabela de fontes "Effective 01/03/2026" | datado na própria linha | OUT (afirma vigência de março, que é verdade) |
| `005/spec.md:319` SC-101 Channel B "R$ 4,00" | vetor de teste "*illustrative*" (`:317`) | OUT (vetor do motor, não tarifa vigente — mesmo tratamento do SC-109 `:328`) |
| `017/spec.md:198–201` US5-AC2 (âncoras pinadas "CNPJ < R$ 8") | requisito de um leitor FUTURO | ver R8 |

**A regra da edição** é a da FR-111a do 005 (`005/spec.md:287`): o valor antigo fica **riscado** (`~~R$ 8~~`) ao lado do
novo em negrito, com referência à Clarification 2026-12-12 — o que ficou falso deixa de ler como atual (Constituição
VI) sem apagar a história. A varredura de aceite reroda o `rg` acima: todo acerto IN tem de estar riscado ou sob a
linha de números novos da US18.

## R8 — As âncoras pinadas do 017 US5-AC2

O 017 US5-AC2 pina a frase de março ("CNPJ < R$ 8 … metade do preço") como âncora de um leitor OCR que **não existe**
(o coletor Shopee é a M3 do ADR-0040, que já manda reler e criar verbete novo; ADR-0040 tabela `:518–519`).

| Opção | Prós | Contras | Confiança |
|---|---|---|---|
| **A — não tocar o 017 aqui; o FONTE-002 registra que as âncoras da M3 saem DELE** (recomendada) | não mexe num spec cujo ramo vivo é `017-pr-b-precos` (CLAUDE.md: "untouched by this branch"); a M3 já é dona da releitura e o ADR-0040 já prevê Clarification datada no 017 (M0a) | o 017 fica com uma frase de março até a M0a/M3 | **75%** |
| B — nota datada de uma linha no 017 US5-AC2 agora | SC-006 literalmente zerado | conflito provável com `017-pr-b-precos`; antecipa a Clarification que o ADR-0040 atribuiu à M0a | 20% |
| C — reescrever o AC2 com as âncoras de outubro | — | é desenho de coletor (M3), não fatia de dado; viola "não reescrever" | 5% |

## R9 — "A vigência mostrada ao vendedor é 'desde 01/10/2026'" (US2-AC3) não é o que a tela faz

Medido: o selo da comissão Shopee mostra **"Comissão · {source} · atualizada em {lastReviewed}"** (`fee-seal.tsx:146–153`)
e o diálogo "Ver fonte" mostra a data de conferência (`:173`, `sourceCheckedOn`). `effectiveDate` **não é renderizado**
para entrada sem `fixedFeeSource`. A frase do brief ("o selo do app mostra 'vigente desde 01/10/2026'") estava errada.
Depois da fatia o vendedor verá **"atualizada em 12/12/2026"**; a vigência `2026-10-01` fica no DADO (e chega ao
congelado/relatório pelo caminho de sempre). Mostrar a vigência na tela é mudança de UI (prancheta 13, copy verbatim do
handoff 019) — fora de uma fatia de dado. → **Pergunta ao dono P-1** no `plan.md` (recomendação: corrigir o AC no
`/speckit-analyze` para "registrada no catálogo (`effectiveDate`)", sem UI).

## R10 — Frases falsas no código (comentários) que a fatia torna falsas

Mesma regra do hotfix A2 ("comentário falso em seam de dinheiro é a dívida que o próximo dev acredita"); edição
**no lugar**, mesmo número de linhas (a catraca de densidade `comment-density.baseline.json` só aceita descer):

- `apps/web/src/features/calculator/fee-prefill.ts:249–250` — "metade do preço abaixo de R$ 8 pelo R$ 4,00" → R$ 9 / R$ 4,50.
- `apps/web/src/features/calculator/calculator-model.ts:88` — "(Shopee "50% do preço" abaixo de R$ 8)" → R$ 9.
- `apps/web/src/shared/i18n/messages/calculator.pt-br.ts:250` — "ex.: Shopee abaixo de R$ 8" → R$ 9.
- `apps/web/src/shared/i18n/messages/calculator.pt-br.ts:310–311` — o bloco de 2 linhas que atribui os pontos ao
  26839 vira **uma** âncora: `// @doc FONTE-002 — os dois pontos são verbatim do art. 18484 (lido 2026-12-12).`
- `apps/web/src/shared/fee-catalog/seed.ts:5` — a âncora `@doc FONTE-001` (números da Shopee) passa a citar o
  FONTE-002 (ex.: `// @doc FONTE-002 — os números da Shopee vigentes desde 01/10/2026 (verbatim).`, ≤ 100 colunas).
  O FONTE-001 continua citado por `packages/pricing-core/src/channels.ts:48` (o subsídio de frete — item 4, que segue
  valendo), então não fica órfão (`doc-anchors.test.ts:146–156`) e o `pricing-core` não é tocado.
- `apps/web/src/shared/i18n/copy-honesty.test.ts:32–34` — a exceção datada atribui o exemplo ao "art. 26839" → 18484
  (mesmo número de linhas).

Fora: o teste-título sintético `fee-catalog.test.ts:92` (fixture de FORMA, não lê o artefato) e as specs de
homologação `apps/web/tests/homologacao/**` (config própria `playwright.homolog.config.ts:14`, fora do CI; o cenário
"abaixo de R$ 8" continua abaixo de R$ 9).

## R11 — Testes

Ver `plan.md` §Testes e `quickstart.md`. Princípio: valores novos são **calculados à mão aqui** e **pinados RODANDO**
(o padrão de `calculator-model.test.ts:965`, "produced by RUNNING this exact test, not guessed"); divergência de um
centavo entre o calculado e o rodado PARA e é reportada — nunca "ajustada". Arredondamento: `ROUND_HALF_UP`
(`rounding.ts:3–12`, ADR-0008) **[medido]**.

## R12 — Riscos e consequências aceitas

1. **Cache antigo vence a semente nova** (offline, app atualizado): `adoptCatalog` adota QUALQUER catálogo persistido
   sobre a semente (`use-fee-catalog.ts:126–127`, decisão 014/T054 "a semente é piso, não competidor") **[medido]**.
   Um cliente com IndexedDB em `2026-08-07.0` e sem rede vê março até buscar o servido; ao buscar, `freshest` adota
   `2026-12-12.0` (`:59–65`). É o edge case que a spec aceita. Exposição hoje: zero (sem deploy).
2. **Simulações salvas reprecificam** (ADR-0021 resolve-live) — é a correção chegando (SC-005). Documentos congelados
   **não** mudam (ADR-0019; trigger imutável). Selo "dispensado" reaparece porque a chave inclui `reviewedOn`
   (`fee-seal.tsx:117`) — correto: a fonte mudou.
3. **Catálogo (ADR-0033 §2)**: se um preço exibido na lista depender do canal Shopee, a frase "N preços mudaram"
   aparece uma vez [inferência 60% — não medi se a lista recomputa canais]. Comportamento correto do ADR-0033.
4. **Contrato/drift-guard**: nada muda — sem rota, sem modelo Pydantic, sem `schemaVersion`; `backend/tests/
   test_fee_catalog.py:40` compara com o disco (relacional) **[medido]**. ETag muda com os bytes (cliente rebusca).
5. **Conflito de rótulo** com outra fatia de dado (R3).
6. **`fee:build` com veredito esquecido** reescreve a Amazon (R2, pré-condição).
7. **Confiança da fonte**: vigência 01/10 ~85%; CPF < 450 com a metade abaixo de R$ 9 ~85% (P3); R$ 7,50 do CPF de
   alto volume ~95% (tabela-imagem em dois artigos). Contradição interna do 18484 (tabela R$ 4,50 × texto "R$4")
   decidida pela maioria das leituras (3 × 1).

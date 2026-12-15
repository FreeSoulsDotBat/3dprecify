# Famílias de defeito e backlog do desenvolvimento

- **Data**: 2026-12-09 · branch `019-polish` @ `beb7031`
- **Etapa**: fecho da etapa 2 da homologação técnica (consolidação das famílias). Depois vêm a Rodada 1 visual
  (`../PROCESSO-HOMOLOGACAO.md`) e o desenvolvimento.
- **O que este documento é**: o backlog que o Spec Kit vai consumir. **Ele não roda o Spec Kit.** Cada feature abaixo
  passa pelas nove etapas da regra do dono de 2026-12-09: `product-owner` → `/speckit-specify` → `/speckit-clarify` →
  `/speckit-plan` (com ADR quando couber) → `/speckit-checklist` → `/speckit-tasks` → `/speckit-analyze` →
  `/speckit-implement` → homologação do dono. Toda entrega sai como **CORREÇÃO DECLARADA**, e só o dono a fecha.
- **Fontes**: `frontend.md` (§Consolidação C1–C13), `backend.md` (§Fechamento, item 5), `paralelos.md` (§Fechamento,
  item 5), `README.md` (§Fase de decisão, ARQ-01..09) e as seções de fatias dos ADR-0035 a 0040.

> **Convenção.** **[medido]** = lido nas abas, nos ADRs ou no código. **[estimado]** = estimativa de custo.
> **[suposição]** = não conferido. Todo id citado existe num cabeçalho `###`/`####` das abas. Para não confundir com as
> fatias dos ADRs (`F0`–`F8` do 0036, `F1`–`F5` do 0038), as fatias são sempre escritas com o número do ADR
> (`0036/F3`, `0038/F1`, `0037/E4`, `0039/RF0`, `0040/M0a`). As famílias são `F-01`…, as features são `FT-01`….

---

## 1. As famílias de defeito

**De onde vêm** [medido]: as 13 raízes do frontend (C1–C13), as 8 famílias do backend (§Fechamento, item 5) e as 7 dos
paralelos (item 5). Foram juntadas quando tinham a mesma causa. Por exemplo, "lição aplicada a uma cópia só" aparece nas
três abas e virou uma família só. Ficaram **31 famílias**.

**Como ler a coluna "Regra que impede a volta"**:
- **ADR**: há guarda num ADR aceito;
- **PONTO**: a guarda foi decidida no próprio ponto, na etapa 1, sem ADR;
- **PARCIAL**: a regra cobre só uma parte da causa;
- **SEM REGRA**: não há guarda nenhuma;
- **PENDENTE**: a regra depende de uma decisão que ainda não foi tomada.

O que está marcado **[proposta]** é sugestão deste documento e **não está decidido**.

| # | Família | Causa-raiz (uma frase) | Pontos | Regra que impede a volta |
|---|---|---|---|---|
| F-01 | Domínio de preço preso numa feature; páginas gordas (C1) | "Feature não importa feature" sem um lugar para o domínio de preço, então cada página monta o domínio. | TF-18b, 11a, 11c, 18c, 18f, 19i, 21e, 17b, 36a, 28b, 15h, 16d, 20a · TB-02b | **ADR** — ADR-0036: G1 (componente burro), G4 (entrada pública), G5 (casts), G6 (`shared` sem domínio); no backend, G10–G13 |
| F-02 | "É premium?" decidido em muitos lugares (C2) | O `premiumGate` é incompleto e há um booleano paralelo, então cada tela recria a regra. | TF-24d, 16b, 21a, 17a, 19c, 19d, 20e, 26c, 26d, 22e, 22g, 38c · TB-29a, 36c, 48b, 58a | **ADR** — ADR-0035 G1–G6 (tabela única; toda rota cita a tabela; lint proíbe leitura crua e a prop `entitled`) |
| F-03 | Sessão expirada com cinco donos (C3) | A regra "sessão expirou" não tem uma função exportada: o `transport` limpa a marca em qualquer 2xx, e as telas a reescrevem. | TF-37a, 38e, 15c, 19f, 21b · TB-08b | **SEM REGRA** (a G2 e a G14 do ADR-0036 pegam cópia literal, não a regra reescrita). **[proposta]**: lint `no-restricted-syntax` que proíbe comparar `401`/`"unauthenticated"` e tocar a marca de sessão fora de `shared/api`; o e2e `session-expiry` afirma que o banner **continua** depois de uma rota pública responder |
| F-04 | Dado por conta e cache offline copiados (C4) | "Entity não importa entity" sem um registro, então o molde de cache e a lista de limpeza são copiados à mão. | TF-30, 31a, 31b, 13h, 22c, 33a, 35c, 25b, 13g, 02f, 38a | **ADR** — ADR-0036 G9 (registro de dados do usuário), G3, persistidor único |
| F-05 | Forma escrita à mão contra o contrato; documento congelado redigitado longe do TS (C5 + TB) | Tipo e documento sem fonte única: casts no front, leitura chave a chave no Python. | TF-32a, 32c, 24e, 20d, 25e, 34a, 15a, 16h, 18g, 19h, 13f · TB-49c, 52a, 63a, 30a, 20c, 17c · TP-13c | **ADR + PONTO** — ADR-0036 G5 (`as unknown as`), ADR-0040 G1 (forma × `schemaVersion`), TB-49c (JSON Schema gerado do TS para o Python), TF-34a (Zod na leitura) |
| F-06 | Número e data: uma gramática, regras divergentes nas pontas (C6) | O `decimal-ptbr` é a fonte (DEC-002), mas nada impede um leitor novo; datas herdam o fuso do aparelho. | TF-18f, 23c, 25c, 27b, 29a, 41e, 39d, 24a, 20c, 22f, 34b, 55c · TB-11a, 11b, 11c, 20b, 39b, 49a · TP-08b | **PARCIAL** — lint de data (TF-34b), lint de `Math.round` com dinheiro (TP-08b) e `maxLength` vindo do contrato (TB-20b). Falta o número digitado. **[proposta]**: lint que proíbe `parseFloat`/`Number(`/`parseInt` sobre entrada do usuário fora de `shared/lib/decimal-ptbr` |
| F-07 | Estilo fora do design system (C7) | Sem `@theme` e sem primitivos de texto, então os tokens entram por valor arbitrário e nasce um DS paralelo. | TF-01, 42a, 23a, 14d, 15f, 17d, 23d, 29b, 26h, 41b, 41c, 06c, 19g | **ADR** — ADR-0037 R1–R5 e S1–S9, mais o plugin do terminal |
| F-08 | Corte de tela por remontagem (C8) | Dois `<Outlet/>` em ramos diferentes: cruzar 425px remonta a árvore e apaga o estado. | TF-13a, 13b, 29d, 26g, 21d, 18d, 19a, 44a, 47b, 54b, 50c | **PARCIAL** — ADR-0037 S8 (uma lista de cortes) e TF-44a (viewport só pelo projeto). Nada impede a remontagem. **[proposta]**: e2e "girar sem perder" (formulário preenchido, filtro e seleção sobrevivem ao corte em toda rota com estado) + lint que proíbe `<Outlet/>` dentro de ramo condicional em `app/` |
| F-09 | Foco e teclado sem dono (C9) | A decisão "sem anel de foco" (exceção ao WCAG 2.4.7) não tem um lugar no código, e nada confere a operabilidade por teclado. | TF-42b, 41a, 44b, 52a, 19e | **SEM REGRA**. **[proposta]**: um DEC único, ancorado em `base.css`; lint `jsx-a11y` (`click-events-have-key-events`, `no-static-element-interactions`) e a regra `nested-interactive` do axe no e2e **[suposição: conferir os nomes na versão instalada no `/speckit-plan`]** |
| F-10 | Tema sem API (C10) | Sem `setTheme`, a Conta usa `toggle()` e os testes escrevem o formato interno do Zustand. | TF-15g, 12a, 39c, 52d | **SEM REGRA**. **[proposta]**: a store expõe `setTheme` e os testes usam o auxiliar de `tests/support`. Ver P8 |
| F-11 | Lição aplicada a uma cópia só (C11 + TB + TP) | A correção certa entra num arquivo, e os irmãos sem texto idêntico não a recebem. | TF-10b, 43a, 54c, 53a, 50d · TB-31a, 34a, 59b, 63a · TP-02a, 09d, 10a, 13b, 16b | **PARCIAL** — ADR-0036 G14 (jscpd) e fatia T; o jscpd não vê a lição que falta sem texto copiado (ex.: um `extra=` diferente). **[proposta]**: "correção de classe vira guarda que percorre todos os irmãos" (ex.: teste que exige `extra="forbid"` em todo modelo do fio), como item do `/speckit-checklist` |
| F-12 | Teste que passa sem testar | A asserção mira a moldura ou só a presença, ou transforma "não achei" em verde. | TF-44b, 45a, 46a, 46b, 46c, 47a, 47d, 48b, 49b, 51a, 53a, 53b, 53c, 54a, 55a, 55b · TB-59a, 64a, 65b, 66a · TP-12a, 17b | **PARCIAL** — decisões de ponto: TF-44b ("nenhum teste do CI transforma não achei em pulado"), TF-54a ("nenhuma verificação lê a página inteira") e TP-12a (propriedade + Stryker); a prova por mutação vale só para as guardas novas dos ADRs. **[proposta]**: lint nos testes contra `.catch(() => undefined)`, `return` antes de `expect` sem motivo, e `toContainText` no `body`; e "guarda nova anexa a prova por mutação" no checklist |
| F-13 | Guarda que passa calada sem a própria ferramenta (TP) | A ausência da ferramenta (Docker, PyYAML, ref base) vira aviso em vez de reprovar. | TP-01a, 03c, 04e, 17b · TB-54a, 54b | **PONTO** — TP-01a, TP-03c, TP-04e: no CI, a falta reprova; no local, avisa (e o push exige Docker) |
| F-14 | Lista à mão que falha calada (TB + TP) | O que devia ser derivado da fonte é uma lista mantida à mão. | TB-19a, 54c, 56a, 58a, 36b, 11c · TP-02c, 16e, 18b, 19d · TF-13h, 06a | **ADR + PONTO** — ADR-0039 R6 (tabelas com dono geradas), ADR-0036 G8/G9, ADR-0035 G2 (substitui a auditoria de rotas à mão), TP-18b e TP-19d. O TF-06a (precache do PWA) fica sem guarda. **[proposta]**: teste que compara o manifesto do `sw.js` com os assets do build |
| F-15 | NULL/NaN dentro do CHECK; trava só no código | Toda trava é escrita à mão, e o `NULL`/`NaN` passa num `CHECK` que esqueceu a presença. | TB-20a, 21a, 64a, 16a, 17a, 14a, 14c, 15e, 17b, 26a | **PARCIAL** — TB-17a/TB-21a (funções geradoras com presença e `NaN` embutidos) e ADR-0039 R1/R3. **[proposta]**: teste sobre `Base.metadata` que exige que toda `CheckConstraint` venha das funções geradoras (marca no `info`) |
| F-16 | Fixture e preparo copiados; dado de teste compartilhado | As suítes não têm módulo de apoio, e um banco serve todos os workers. | TB-54d, 60b, 65c, 56c · TF-43b, 45b, 48a, 53e, 10b, 10c, 03a, 17e, 49a · TP-03d | **ADR** — ADR-0036 fatia T + G14 sobre testes |
| F-17 | Premissa morta, código vivo; afirmação que envelheceu (C12 + TB + TP) | O comentário, a docstring ou o teste afirma uma premissa que morreu, e ninguém confere. | TF-06e, 13c, 13d, 15d, 19f, 24g, 26a, 47c, 48c, 09, 20b, 03c, 12d, 27e, 33b, 40e, 53f, 45c, 48e · TB-01b, 07e, 08e, 10c, 13a, 36a, 37a, 38b, 42a, 46c, 48a, 56b, 27a · TP-05a, 16d, 17a, 12b, 18a, 01d, 19c | **PARCIAL** — `PADRAO_DE_COMENTARIOS` + `repo-audit`, ampliado pelos TP-18a–d e TP-01d (docstring Python, YAML/`.sh`/`.mjs`). O guarda confere que a âncora existe, não que a premissa vale. **[proposta]**: o `repo-audit` confere identificadores entre crases nos comentários contra os símbolos (pegaria o TF-13c) e, quando um ADR vira Superseded, lista as âncoras que apontam para ele |
| F-18 | A mesma configuração em vários lugares (C13 + TP) | Alias, camadas, preparo do CI e escopo do typecheck repetidos sem uma fonte. | TF-04d, 06b, 07a, 02e, 03d, 04c, 02d, 37d, 07b, 18a · TP-02c, 03d, 01b · TB-02a, 02c | **PARCIAL** — ADR-0036 G8 (camadas num arquivo) e as decisões de ponto. **[proposta]**: guarda "todo arquivo versionado de código está em algum typecheck" (lista do git × `include` dos tsconfig/pyright) |
| F-19 | Teste que fixa uma decisão ainda aberta (TB) e teste que molda o produto (TF) | O teste congela um comportamento antes de o dono decidir, ou o produto se dobra ao teste. | TB-29a, 36c, 37b, 48b · TF-15b, 25d · TP-17a, 11a | **SEM REGRA**. **[proposta]**: comportamento não decidido vai para teste `xfail(strict)`/`test.fail` com âncora `@doc` para a decisão aberta (o molde já decidido no TB-65a), e o `repo-audit` cobra a âncora |
| F-20 | Laço de tarifas frágil, parado e sem conferência (TP) | Coletor sem veredito total, "mudou" com duas noções e prova de vida que não existe. | TP-05a, 14a, 14c, 16c, 17d, 13a, 16a, 15a · TB-51a, 51d, 30a | **ADR** — ADR-0040 G1–G13 + ruleset (P17) |
| F-21 | Motor de preço confia na forma, não no valor (`pricing-core`) | O motor valida o formato da regra, não os valores; um erro de forma derruba a calculadora. | TP-09a, 09b, 09c, 10a, 10b, 10c, 11a, 11b, 08a, 08b, 12a · TB-16a | **PONTO** — TP-12a (suíte por propriedade com as invariantes "nunca lança / nunca não-finito / nunca líquido negativo calado" + Stryker agendado). O TP-08a pede ADR (a escrever no `/speckit-plan` da FT-16) |
| F-22 | Deploy que sobe sem conferência | Nada liga a imagem, o ambiente, a migração e o SHA verde ao que sobe. | TB-04a, 07a, 08a, 03a, 06d, 07c · TP-04a, 04b, 04c, 04d, 04e, 06b, 06c · TF-39a | **PONTO** — TP-04a/b/d, TP-06b, TB-07a ("faltou, não sobe"; `ci-pass` do SHA; `/health` + volta; teste do `firebase.json`). **[proposta]**: ADR do pipeline de deploy no `/speckit-plan` da FT-10 (emenda ADR-0005/0006) |
| F-23 | Dado pessoal que sobrevive (LGPD) | Nenhuma classificação por coluna: o apagamento e a anonimização tiram o que alguém lembrou de listar. | TB-19a, 52a, 52b, 15d, 26b, 63a, 10e, 14e · TF-37c, 21c, 14c | **PARCIAL** — ADR-0038 G4 (canário e lista fechada em log e Sentry) e ADR-0039 R6 (tabelas com dono). Coluna nova com e-mail continua invisível (TB-52b, TB-14e). **[proposta]**: classificação de dado pessoal por coluna no modelo + teste que exige a classificação e que o `erase` trate cada coluna marcada |
| F-24 | Erro mal classificado | O código de erro não está amarrado ao status; o 500 vira "sem conexão" na ponta. | TB-06a, 09a, 09b, 09c, 09d, 09e, 08b, 08d, 22a, 28a · TF-12b, 14a, 22b | **ADR + PONTO** — TB-09d (tabela única código → status), TB-09c (todo código é lançado por alguém), ADR-0038 G5 (500 com os ids) |
| F-25 | Custo que cresce com o dado | Trabalho proporcional ao volume no caminho da requisição ou do render, sem medida. | TB-38a, 40a, 40b, 22b, 29c, 37c · TF-35a, 16g, 17c, 21e, 38d | **PARCIAL** — ADR-0039 R5 / ADR-0038 G6 (contagem de consultas por listagem). Nada mede o laço de eventos nem o render. **[proposta]**: teste de exportação concorrente com `/health` medindo a latência |
| F-26 | Texto: interpolação à mão, chave morta, estado desenhado não entregue | O texto não é tipado nem rastreável entre a tela e o código. | TF-40a, 40b, 40c, 40d, 40f, 23b, 38c · TB-09c · TP-09b, 14b | **PONTO** — TF-40a (teste falha com texto sem uso), TF-40b (`format()` tipado não compila com marcador errado), TF-40f |
| F-27 | Superfície de segurança sem dono | Dependências, chaves, cabeçalhos e campos não assinados, revistos um a um, sem rotina. | TB-05a, 06d, 08c, 07b · TP-20a, 20b, 04c, 06b, 05b · TF-54d | **PARCIAL** — TP-20a (auditoria no CI reprova crítico/alto de produção + atualização semanal). **[proposta]**: item fixo do `/speckit-checklist` "toca autenticação, rede, segredo ou cabeçalho → revisão do `seguranca`" |
| F-28 | Comentário sem acento | Comentário em pt-BR escrito sem acento. | TB-07e (e os "acentos" de várias decisões) | **SEM REGRA**. Ver P8 |
| F-29 | Valor copiado entre entidades (ARQ-07) | O mesmo valor mora em vários lugares, sem chave estrangeira. | TB-17d, 16b, 33a, 35b, 35c, 59c, 18a, 32b · TF-26e | **ADR** — ADR-0039 R2–R4 + ADR-0036 B2 (CRUD genérico) |
| F-30 | Cobrança sem modelo canônico de estados | O estado da assinatura é reinventado: eventos fora de ordem, cancelamento que não chega, pendente que tranca. | TB-15a, 15b, 43b, 44a, 46b, 47a, 47b | **PENDENTE** — o ARQ-08 espera a sessão de regras de negócio |
| F-31 | Dois mecanismos para a mesma coisa no mesmo lugar | Um padrão novo entra sem que o antigo saia. | TF-24c, 27d, 16c, 28c, 19h, 40c, 24f | **SEM REGRA** (o jscpd não vê dois mecanismos diferentes). **[proposta]**: cada padrão decidido (overlay controlado, formulário só por RHF+Zod) ganha um lint que restringe o mecanismo perdedor |

**Resumo das regras** [medido nesta tabela]:

| Estado da regra | Quantas | Famílias |
|---|---|---|
| ADR ou ADR + PONTO | 10 | F-01, 02, 04, 05, 07, 14, 16, 20, 24, 29 |
| PONTO | 4 | F-13, 21, 22, 26 |
| PARCIAL | 10 | F-06, 08, 11, 12, 15, 17, 18, 23, 25, 27 |
| **SEM REGRA** | **6** | F-03, 09, 10, 19, 28, 31 |
| PENDENTE (ARQ-08) | 1 | F-30 |

**Pontos `→ ARQUITETURA` sem número de ARQ** (o README manda trazê-los para cá). Cada um está numa família [medido pelos
cabeçalhos]:

| Família | Pontos |
|---|---|
| F-01 | TF-11a, 16d |
| F-04 | TF-02f, 13h |
| F-06 | TF-34b |
| F-07 | TF-01, 17d |
| F-08 | TF-44a |
| F-12 | TF-44b, 46a, 46b |
| F-14 | TF-06a |
| F-16 | TF-10b, 10c, 17e, 43a, 43b, 49a |
| F-17 | TF-03c, 06e, 09, 11c, 13c, 13d, 15d, 27e, 33b, 45c |
| F-18 | TF-02d, 04c, 18a · TB-02a |
| F-19 | TF-15b, 25d |
| F-25 | TF-35a |
| F-26 | TF-40a, 40b |
| F-31 | TF-24c |
| F-01 (G10) | TB-02b |

---

## 2. As features do Spec Kit

**Critério de custo** [estimado]:
- **P**: até ~8 arquivos, sem migração, sem mudança de contrato, tela pouca ou nenhuma;
- **M**: ~8–30 arquivos, **ou** uma migração, **ou** uma mudança de contrato, **ou** homologação visual de uma área;
- **G**: mais de 30 arquivos, **ou** várias fatias/PRs, **ou** contrato + tela + domínio de preço juntos.

Sobre as colunas:
- **opus** = toca o domínio de preço (`pricing-core`, catálogo de tarifas, folha de dinheiro, taxa ou percentual,
  payloads de snapshot, kit ou simulação), pela regra de escalonamento do `CLAUDE.md`;
- **Deploy** = há ponto marcado "antes do primeiro deploy" nas abas.

### 2.1 Processo, ferramental e testes

| FT | Nome | Pontos que fecha | Fatias de ADR | Depende de | opus | Deploy | Custo e razão |
|---|---|---|---|---|---|---|---|
| FT-01 | Gate e CI honestos | TP-01a, 01b, 01c, 03a, 03b, 03c, 03d, 03e · TB-54a, 54b, 54c, 54e | — | CFG-1 (só a metade "ruleset exige `ci-pass`" do TP-03b) | não | indireto (o TP-04b exige o `ci-pass`) | **P** — ~6 arquivos de CI/gate (lefthook, `package.json`, `ci.yml`, ação composta, `conftest`); sem contrato, sem tela |
| FT-02 | Ferramental: uma configuração, um lugar | TF-02d, 02e, 03d, 04a, 04b, 04c, 04d, 06b, 07a, 07b, 07d, 07e, 37d · TB-02a, 02c, 02e, 03b, 03c, 03d, 23c · TP-02a, 02d, 02e, 07a, 07c, 08c | — | — | não | não | **M** — ~20 configs (tsconfigs, vite/vitest/playwright, prettier, import-linter, `alembic.ini`); formatar `shared/api` regenera o contrato (drift-guard) |
| FT-03 | Comentários e documentos que envelheceram, e o `repo-audit` que os enxerga | TF-03c, 06e, 09, 12d, 13c, 13d, 14e, 15d, 17f, 24g, 29e, 32d, 33b, 45c, 47c, 48e · TB-01a, 01b, 01c, 01d, 07e, 08e, 12b, 13a, 20d, 27a, 37a, 38b, 56b · TP-01d, 18a, 18b, 18c, 18d | — (`PADRAO_DE_COMENTARIOS`) | — | não | não | **M** — ~60 arquivos com edição trivial; o scanner muda (docstring Python, YAML/`.sh`/`.mjs`; 81 docstrings entram na catraca); docstring de rota regenera o contrato |
| FT-04 | Dependências em dia e auditadas | TB-05a · TP-20a, 20b, 20c | — | FT-01 | não | **sim** (TP-20a) | **M** — lockfile dentro das faixas + auditoria JS/Python no CI + atualização semanal. Os MAJOR (Firebase 13, TS 7, Vitest 5, Sentry 11) saem em lotes próprios, **fora** desta estimativa |
| FT-05 | Infra de teste: apoio único e isolamento | TF-03a, 03b, 10a, 10b, 10c, 36b, 43a, 43b, 43c, 43d, 44a, 44c, 45b, 45d, 48a, 48d, 49a · TB-54d, 55b, 55c, 56c, 60b, 60c, 65c · TP-06d | 0036/T | — | não | não | **G** — ~40 arquivos de teste (3 módulos de apoio, portas, servidor reaproveitado, cobrança em paralelo nos dois projetos); o e2e inteiro roda de novo |
| FT-06 | e2e: guardas que miram o elemento real | TF-44b, 44d, 45a, 45e, 46a, 46b, 46c, 46d, 47a, 47b, 47d, 47e, 48b, 48c, 48f, 49b, 49d, 50a, 50b, 50c, 50d, 50e, 51a, 51b, 51c, 51d | — | FT-05; FT-24 (TF-51b anda com o TF-40a) | não | não | **G** — 26 pontos em ~25 specs, cada guarda com prova por mutação |
| FT-07 | Homologação automatizada migrada para o e2e | TF-05e, 52a, 52b, 52c, 52d, 53a, 53b, 53c, 53d, 53e, 53f, 54a, 54b, 54c, 54d, 54e, 54f, 55a, 55b, 55c, 55d, 55e | — | FT-05, FT-06 | não | não | **G** — migrar item a item 12 arquivos (~266 KB) para o e2e e apagar a pasta (TF-05e, opção B) |
| FT-08 | Testes do backend que só provam presença | TB-59a, 59d, 61a, 64a, 64b, 64c, 65b, 65d, 66a, 66b | — | FT-05; sessão do ARQ-08 recomendável (os TB-64–66 testam a cobrança) | não | não | **M** — ~10 arquivos de teste do backend, sem produto |

### 2.2 Antes do primeiro deploy

| FT | Nome | Pontos que fecha | Fatias de ADR | Depende de | opus | Deploy | Custo e razão |
|---|---|---|---|---|---|---|---|
| FT-09 | Logs que bloqueiam o deploy | TF-21c, 37b, 37c · TB-10e | 0038/F1 + achados 15 (`--no-access-log`) e 16 (não relançar) + canário a, b, d | — | não | **sim** | **P** — Sentry fechado nos dois lados, `hide_parameters`, 3 linhas com `uid`, flag do uvicorn, canário mínimo |
| FT-10 | Deploy que não sobe quebrado | TF-39a · TB-03a, 04a, 04b, 04c, 04d, 06d, 07a, 07b, 07c, 07d, 08a, 08c, 08g, 23a, 23b, 25a · TP-04a, 04b, 04c, 04d, 04e, 06b, 06c | — (ADR do pipeline **[proposta]** no plan) | FT-01, FT-09 (mesmo `Dockerfile`), CFG-3, `seguranca` (CSP, TP-04c) | não | **sim** | **G** — `Dockerfile`, `deploy.yml` (migração, Secret Manager, `/health` + volta), `settings` que recusa prod com config de dev, `firebase.json` com CSP; prova real só no 1º deploy |
| FT-11 | LGPD: apagamento e anonimização completos | TF-14c · TB-15d, 19b, 26b, 26c, 52a, 52b, 52c, 52d, 52e, 63a, 63b | usa ADR-0039 R6 (via FT-26) | FT-26; `seguranca`; ver P4 (TB-15d toca o checkout) | **sim** (payload do snapshot) | **sim** | **M** — uma migração (limpa `payer_ref`), `erase`, anonimização do payload, texto de privacidade (homologação visual leve) |
| FT-12 | Preço do plano declarado e conferido | TF-38b, 49c | usa ADR-0038 (evento `billing.plan.price_mismatch`) | CFG-5 para conferir o plano real (o stub serve até lá); ARQ-08 recomendável (mensal↔anual, ver P4) | não | **sim** | **M** — rota `GET /billing/plans` (contrato + Orval), conferência na subida e na reconciliação, tela da oferta |

### 2.3 Dinheiro, acesso e o que o vendedor vê

| FT | Nome | Pontos que fecha | Fatias de ADR | Depende de | opus | Deploy | Custo e razão |
|---|---|---|---|---|---|---|---|
| FT-13 | Shopee de outubro | — (nenhum ponto; é a decisão P12 do ADR-0040: "já") | 0040/P12 | — (verbete FONTE novo, lido num navegador real) | **sim** | não | **P** — fatia de dado: FONTE, `catalog.json`, `catalogVersion` |
| FT-14 | Preço do Catálogo certo e não gravado errado (cadeia 1) | TF-16a, 27a, 27c, 29a, 33a · TB-17c, 34a, 35a, 59b, 60a | usa ADR-0039 (TB-35a "independente") e ADR-0033 §2 | — (ver P2) | **sim** | não | **M** — `product-mapping.ts` (6 consumidores), fio do produto (contrato), `extra="forbid"`, invalidação, observação de preço + e2e; homologação no Catálogo |
| FT-15 | Orçamento e kit: o que vai ao cliente é verdade (cadeia 2) | TF-20a, 20b, 25a · TB-39a, 49a, 49b, 49d, 49e · TP-11a, 11b, 11d | — (MINOR do `pricing-core` pela regra do ADR-0011) | `designer-ux` (texto "1 de 2 peças"; o conjunto de marketplaces do kit) | **sim** | não | **G** — motor (`absentLines`), construtor e revisão do orçamento, servidor do histórico, PDF com geometria adversarial, texto do `designer-ux` |
| FT-16 | Motor de preço adversarial | TP-02b, 08a, 08b, 08d, 09a, 09b, 09c, 09d, 09e, 10a, 10b, 10c, 10d, 11c, 12a, 12b, 12c | **ADR novo** (TP-08a: versão da fórmula × do pacote; emenda o ADR-0011) | — | **sim** | não | **G** — validação de valor e forma, códigos de erro + tradução dos documentos antigos na tela, `fast-check` + Stryker no CI, `noUncheckedIndexedAccess` (25 casos) |
| FT-17 | Número, dinheiro e data: uma gramática | TF-20c, 22f, 23c, 24a, 25c, 27b, 34b, 39d, 41e · TB-11a, 11b, 11c, 11d, 11e, 20b, 36e, 39b | — (DEC-002) | — | **sim** (folhas de dinheiro do TB-11) | não | **M** — leitores únicos no `shared`, 2 lints, validadores do backend, `maxLength` no contrato, fuso obrigatório; mensagens nos campos |
| FT-18 | Política central de acesso Premium | TF-16b, 17a, 19c, 19d, 20e, 21a, 22e, 22g, 24d, 26c, 26d, 38c · TB-29a, 29b, 36c, 48b, 58a, 58b | 0035 inteiro (G1–G6) | FT-19 (o TF-20e usa o "Entrar de novo" único); TF-21a confirmado no navegador antes | não | não | **G** — tabela + `require_access` em 8 rotas, contrato do `GET /entitlement`, ~25 arquivos de tela, 4 testes que mudam, 6 guardas |
| FT-19 | Sessão expirada: uma regra | TF-15c, 19f, 21b, 37a, 38e | — | — | não | não | **P** — `transport` + `isSessionExpired` + um componente no lugar de três + uma asserção no e2e |
| FT-20 | Falhas e offline: o app não quebra calado | TF-06a, 06d, 12b, 14a, 14b, 22b | — | ícone maskable (asset do `designer-ux`/dono) para o TF-06d | não | não | **M** — precache do PWA (provado no manifesto do `sw.js`), limite de erro por página, falha de sessão no boot; telas de erro com homologação visual |
| FT-21 | Erros honestos de ponta a ponta | TB-06a, 06b, 06c, 06f, 08b, 08d, 08f, 09a, 09b, 09c, 09d, 09e, 09f, 10a, 10d, 10f, 10g, 22a, 23e, 28a, 29d, 57a, 57b | 0038/F2 (+G5) | FT-09 (ordem do ADR-0038) | não | não | **G** — tabela código → status, enum de erros (contrato + Orval), middleware que responde sem relançar, banco indisponível, conformidade; mensagens na tela |
| FT-22 | Teclado e foco | TF-19e, 41a, 42b | — | — | não | não | **P** — `Card` clicável por teclado, botões fora do link, um comentário; homologação no teclado |
| FT-23 | Shell: uma árvore e rotas sem sobra | TF-13a, 13e, 13f, 13i, 15a, 16h, 19a, 21d · TP-06a | — | confirmar que nada externo gera as URLs antigas (TF-13e: PDF, e-mail, `back_url` do MP) | não | não | **M** — `app-shell` com uma árvore, `pageInner` da Calculadora, rotas e redirects antigos, `validateSearch` em Zod; verificação em navegador real girando a tela |
| FT-24 | Texto: achável, formatado e entregue | TF-23b, 40a, 40b, 40c, 40d, 40e, 40f | — | — (o TF-40a confere o punch-list do `handoff-019` no navegador) | não | não | **G** — 116 `.replace` → `format()`, chaves reestruturadas em todos os arquivos de mensagens, `pnpm texto`, modo "mostrar chaves", 3 estados desenhados entregues |

### 2.4 Banco e servidor

| FT | Nome | Pontos que fecha | Fatias de ADR | Depende de | opus | Deploy | Custo e razão |
|---|---|---|---|---|---|---|---|
| FT-25 | Travas do banco: presença, `NaN` e só-acrescenta | TB-12a, 12c, 13c, 14a, 14b, 14c, 14e, 17b, 20a, 21a, 21b, 21c, 26a | usa ADR-0039 R1 como prova | FT-26 (o teste de travas é a prova) | **sim** (payload do snapshot) | não | **M** — 1–2 migrações (CHECKs, gatilhos do livro e do snapshot), funções geradoras, um teste por amarração |
| FT-26 | Modelo × banco e tabelas com dono | TB-14d, 19a, 23d, 43a, 56a, 56d | 0039/RF0 (R1, R6) | Docker no gate (FT-01) | **sim** (fatia de banco do ADR-0039) | não | **M** — `alembic check` no gate, teste das travas (inclui os enums da cobrança, TB-43a), classificação das tabelas gerada, `erase` executado em teste |
| FT-27 | Nomes únicos coerentes entre cliente e servidor | TB-31a, 31b, 31c, 37b, 38c, 50a, 50b, 50c, 50d, 62b | usa ADR-0033 §4 | — | não | não | **M** — sufixo "(2)" com uma regra, `name_norm` (emoji, visualmente idênticos), casamento nos kits, 3 buscas → 1 |
| FT-28 | Servidor que não trava: exportação, listas e histórico | TB-22b, 22c, 22d, 29c, 38a, 38d, 39c, 39d, 39e, 40a, 40b, 40c, 62a, 62c | ADR-0039 R5 / ADR-0038 G6 | — | não | não | **M** — PDF fora do laço de eventos, CSV em fluxo, pool e tempo limite, N+1 das simulações, conflito no reenvio, limite do rótulo (contrato) |

### 2.5 Trilho de estrutura (ADR-0036 e ADR-0039)

| FT | Nome | Pontos que fecha | Fatias de ADR | Depende de | opus | Deploy | Custo e razão |
|---|---|---|---|---|---|---|---|
| FT-29 | Linha de base das guardas | TF-11c, 18a · TP-02c | 0036/F0 + 0037/E0 | medir o jscpd primeiro | não | não | **M** — lint (G1–G8, G13, R1–R5, S5, S9) com supressões medidas; a regra `react-hooks` pode revelar defeitos. O TF-11c talvez já esteja em parte feito pelos commits `b3c4788`/`beb7031` **[suposição]** |
| FT-30 | O mecanismo da camada de dados | TF-02a, 02c, 13g · TB-06e | 0036/F1 | FT-29 | não | não | **M** — `operationId` (contrato regenerado, fio igual), Orval com `tags-split`, `query-policy`, persistidor desligado |
| FT-31 | Piloto: Kits | TF-02f, 13h, 31a, 31c | 0036/F2 (G9) | FT-30 | não | não | **M** — `entities/bom` no molde, registro, `bom-cache.ts` apagado |
| FT-32 | Domínio de preço desce | TF-11a, 17g, 18b, 18f, 19i, 27d, 27e, 28a, 28b, 28c, 28d, 28e, 29c, 36a, 38a, 38d, 39b | 0036/F3 | FT-31; FT-51 antes (preferência do ADR-0040); FT-14 | **sim** | não | **G** — `entities/pricing` (tarifas, plausibilidade, mapeamento), 17 `.tsx` liberados, G1 estendido, G6 |
| FT-33 | Catálogo no molde | TF-16c, 16d, 16e, 16f, 16g, 17b, 26a, 26b, 26e, 26f | 0036/F4 | FT-31; FT-16 (o TF-16e usa a comparação em centavos do TP-08b); FT-14 | não | não | **G** — o maior CRUD (10 moldes de escrita), seletor, `useProductForm` |
| FT-34 | Simulação no molde | TF-24b, 24c, 24e, 24f, 24h, 32a, 32b, 32c | 0036/F5 | FT-31, FT-32 | **sim** (documento da simulação) | não | **M** — `entities/scenario`, tipo único do documento, padrão único de overlay (homologação nas Simulações) |
| FT-35 | Histórico no molde | TF-19b, 19h, 20d, 20f, 25b, 25d, 25e, 30, 31b, 34a, 35a, 35b, 35c, 35d · TB-49c | 0036/F6 | FT-31 | **sim** (documento congelado) | não | **G** — `entities/history`, fila offline (ADR-0018), validação do congelado na leitura, JSON Schema do TS → Python, limite do "Pendente". **Fecha o TF-30 e o TF-31b**, porque é a última entidade a sair do molde copiado nesta ordem |
| FT-36 | Plano e conta no molde | TF-12a, 15b, 15e, 15g, 15h, 22a, 22c, 22d, 22i, 22j, 39c | 0036/F7 | FT-18, FT-31 | não | não | **M** — `entities/user` com assinatura e checkout, cache do plano no persistidor, link da privacidade na Conta |
| FT-37 | Compositor de kit e páginas que só compõem | TF-17c, 17e, 18c, 18d, 18e, 18g, 21e, 21f, 23e | 0036/F8 | FT-31, FT-32 | parcial (o que toca preço) | não | **G** — `useKitComposer`, rascunho em Zustand com aviso de perda, página do Kit |
| FT-38 | Backend: mover para `app/domain` | TB-02b, 13b, 28b, 36a, 36b | 0036/B1 (G10–G13) | — (paralela) | **sim** (modelos de payload) | não | **G** — 52 modelos e 4 módulos movidos; prova pela forma (`openapi.json` idêntico) |
| FT-39 | Referência, não cópia | TB-16a, 16b, 16c, 17a, 17d, 17e, 18a, 18b, 18c, 20c, 32a, 32b, 32c, 33a, 33b, 34b, 35b, 35c, 35d, 36d, 37c, 37d, 59c | 0039/RF1–RF3 (= 0036/B2) | FT-26 (**dura**, N1), FT-38, backup com restauração testada, janela de prova do dono | **sim** | não | **G** — 3 PRs com migração expandir/migrar/contrair, CRUD genérico, Objeto de Valor, fio byte a byte |
| FT-40 | O fio explícito | — (nenhum ponto) | 0039/RF4 | FT-39, FT-30, FT-31, FT-33, FT-34; `designer-ux` (diálogo de apagar, P10) | **sim** | não | **M** — `LIVE|DELETED|EMBEDDED` por domínio + aviso honesto no diálogo de apagar |

### 2.6 Trilho de estilo (ADR-0037)

| FT | Nome | Pontos | Fatia | Depende de | opus | Deploy | Custo e razão |
|---|---|---|---|---|---|---|---|
| FT-41 | Fundação de estilo | TF-01, 06c, 13b, 23a, 26g, 29b, 29d, 41b, 41c, 41d, 41f, 42a, 42c, 42d | 0037/E1 + E2 | FT-29 | não | não | **M** — tokens, `@theme`, `Text`/`cx()`/`Card`/`Plist`, lista de cortes; bordas e fonte do TF-01 medidas a 360/1024/1280 |
| FT-42 | Telas pequenas | TF-12c, 14d | 0037/E3 | FT-41 | não | não | **M** — ~10 telas neutras por valor |
| FT-43 | Calculadora | TF-17d | 0037/E4 | FT-32, FT-41 | não | não | **M** — 8 objetos de estilo; entrelinha da legenda |
| FT-44 | Catálogo | TF-26h | 0037/E5 | FT-33, FT-41 | não | não | **M** — painéis nos primitivos |
| FT-45 | Simulações, Histórico e Conta | TF-15f, 19g | 0037/E6 | FT-34, FT-35, FT-36, FT-41 | não | não | **G** — três áreas, possivelmente 3 PRs |
| FT-46 | Kits | TF-23d | 0037/E7 | FT-37, FT-41 | não | não | **M** — `features/bom`, `pages/bom`, `bom-line-editor` |
| FT-47 | Fecho do estilo | — (nenhum ponto) | 0037/E8 | FT-42 a FT-46; `designer-ux` | não | não | **M** — zeramento total, dívida zero, consolidação dos cortes |

### 2.7 Motor de tarifas (ADR-0040) e logs (ADR-0038)

| FT | Nome | Pontos | Fatia | Depende de | opus | Deploy | Custo e razão |
|---|---|---|---|---|---|---|---|
| FT-48 | O laço volta a viver | TP-05a, 05b, 05c, 05d, 05e, 14a, 14b, 14c, 16c, 17a | 0040/M0a | **CFG-1 (dura, P17)**, CFG-2 + parecer do `seguranca` | **sim** | não | **M** — Amazon de volta (idioma, veredito total, um só "mudou"), workflow reativado, `motor-vivo`, issue de saúde, token de App |
| FT-49 | Limpeza dentro do desenho | TP-13a, 13b, 14d, 15a, 15b, 15c, 16a, 16b, 16d, 16e, 17b, 17c, 17e, 19a, 19b, 19c, 19d | 0040/M0b | FT-48 | **sim** (compose) | não | **M** — dispensa e caminho do 014 saem, NUL, um `noNews`, `.mjs` → `.ts` |
| FT-50 | A interface do coletor | TP-13d, 17d | 0040/M1 | FT-49 | **sim** | não | **G** — `FeeCollector`/`FeeOracle`, evidência, replay offline, cadência diária, renome do pacote |
| FT-51 | O formato v2 | TB-30a, 30b, 30c, 30d, 51a, 51b, 51c · TP-13c | 0040/M2 | FT-50 | **sim** | não | **G** — formato v2, trava de esquema, "atualize o app", rota do catálogo, varredura de igualdade |
| FT-52 | Shopee no robô | TB-51d | 0040/M3 | FT-51; CFG-6 (Apify) + `seguranca` | **sim** | não | **G** — coletor (Chromium + OCR), âncoras executáveis do FONTE-001, oráculo Apify. O TB-51d fecha aqui, quando a segunda fonte existe |
| FT-53 | Sinais e agente | — (nenhum ponto) | 0040/M5 | FT-50; `seguranca`; CFG-6 (chave com teto); P18 revisto | **sim** no desenho | não | **G** — detectores, classificador, job do agente e validador, orçamento |
| FT-54 | O selo na tela | — (nenhum ponto) | 0040/M7 | FT-51, FT-32, FT-43 | não (opus se tocar o resolvedor) | não | **M** — selo na Calculadora, com texto do `designer-ux` |
| FT-55 | Logs por jornada | TF-37e · TB-10b, 10c | 0038/F3 + F4 + F5 | FT-21 | não | não | **G** — catálogo de eventos + geradores, ganchos de banco e `httpx`, 27 chamadas migradas, ids no front, `userRef` no `/me` (contrato), CORS, canário completo, "como ler" |

---

## 3. A ordem

### 3.1 Ações e configuração do dono (não são features)

| # | O quê | Origem | Destrava |
|---|---|---|---|
| A0 | Abrir o PR `019-polish` → `develop` para o CI rodar nos commits que nunca passaram por ele. A mudança de código (CI em todo push) fica na FT-01 | TP-03a | a base de todo o resto |
| CFG-1 | Ruleset em `develop` e `main`: revisão do Code Owner, sem bypass para robô, `ci-pass` obrigatório | ADR-0040 P17 + TP-03b | FT-48 (**dura**) — **adiado para o provisionamento** (dono, 2026-12-11): o ruleset não é pendência agora; ele é criado quando a aplicação for provisionada. Consequência mantida: a M0a (o agente que abre PR) e qualquer automação que escreva no repositório esperam o ruleset |
| CFG-2 | GitHub App do robô (sem permissão `workflows`), com parecer do `seguranca` | TP-05b | FT-48 |
| CFG-3 | Environments `uat`/`prod` com regra de branch, segredos no Secret Manager, WIF no Hosting e a chave JSON apagada | TP-04a/b/c | FT-10 |
| CFG-4 | Buckets de log (30 dias regional; `access.record` por 183 dias, IAM só do dono) + confirmação jurídica (PJ, transferência internacional) | ADR-0038 | o 1º deploy |
| CFG-5 | T002: sandbox do MP (e do Play) | README §Fase de decisão | pacote do ARQ-08, conferência real da FT-12 |
| CFG-6 | Segredo do Apify, chave da Anthropic com teto, conta de vendedor da Amazon (a M4 está adiada, P13) | ADR-0040 | FT-52, FT-53 |
| D-1 | Destino das pastas fora do escopo | TP-02e | — |
| D-2 | Prazo N da coleta | ADR-0039 P10 | não bloqueia a FT-40: o aviso no diálogo basta |
| S-1 | **Sessão de regras de negócio do ARQ-08** (dono + `product-owner`) → ADR | README ARQ-08 | os 35 subpontos da §4.2 |

### 3.2 A sequência

A regra é do menor custo para o maior. Onde o custo empata, vem primeiro o que destrava mais pontos ou tem OBRIGATÓRIA.
Uma feature barata que depende de uma cara vai **depois** dela; esses casos estão marcados com ⤷.

| # | FT | Custo | Por que aqui |
|---|---|---|---|
| 1 | ~~FT-13 Shopee de outubro~~ **ENTREGUE** (PR #69, `0c49584`, 2026-12-13; CORREÇÃO DECLARADA até a segunda passada do dono) | P | Exceção declarada ao desempate: o dono mandou "já" (ADR-0040 P12). Não tem ponto da homologação |
| 2 | FT-01 Gate e CI honestos | P | Destrava a FT-04, a FT-10 e a FT-26 (o Docker no gate); todo PR seguinte passa a ter prova |
| 3 | FT-19 Sessão expirada | P | 3 OBRIGATÓRIA (TF-15c, 19f, 37a) |
| 4 | FT-09 Logs que bloqueiam o deploy | P | 2 OBRIGATÓRIA, antes do deploy; abre o trilho do ADR-0038 |
| 5 | FT-22 Teclado e foco | P | 2 OBRIGATÓRIA (TF-19e, 41a) |
| 6 | FT-29 Linha de base das guardas | M | Destrava todo o trilho F e E (~150 pontos) |
| 7 | FT-26 Modelo × banco | M | Destrava a FT-25, a FT-11 e a FT-39 (48 pontos); OBRIGATÓRIA TB-19a |
| 8 | FT-14 Cadeia 1 | M | 7 OBRIGATÓRIA de dinheiro; ver P2 |
| 9 | FT-17 Gramática de número e data | M | 8 OBRIGATÓRIA |
| 10 | FT-03 Comentários e `repo-audit` | M | 34 pontos, a maior contagem do nível M |
| 11 | FT-02 Ferramental | M | 26 pontos, 5 OBRIGATÓRIA |
| 12 | FT-25 Travas do banco | M | 3 OBRIGATÓRIA; depois da FT-26 |
| 13 | FT-11 LGPD | M | 5 OBRIGATÓRIA, antes do deploy; depois da FT-26 |
| 14 | FT-30 Mecanismo da camada de dados | M | Depois da FT-29; destrava a FT-31 |
| 15 | FT-31 Piloto Kits | M | OBRIGATÓRIA TF-13h e 31a; destrava F3 a F8 |
| 16 | FT-48 O laço volta a viver | M | 4 OBRIGATÓRIA; **só se CFG-1 e CFG-2 estiverem feitas**, senão desliza sem bloquear as seguintes |
| 17 | FT-49 Limpeza do `fee-ingest` | M | Depois da FT-48 |
| 18 | FT-41 Fundação de estilo | M | 4 OBRIGATÓRIA (TF-01, 23a, 29b, 42a) |
| 19 | FT-23 Shell | M | 3 OBRIGATÓRIA (TF-13a, 19a, 21d) |
| 20 | FT-28 Servidor que não trava | M | 14 pontos |
| 21 | FT-27 Nomes únicos | M | 10 pontos |
| 22 | FT-20 Falhas e offline | M | 3 OBRIGATÓRIA |
| 23 | FT-04 Dependências | M | OBRIGATÓRIA antes do deploy; depois da FT-01 |
| 24 | FT-12 Preço do plano | M | OBRIGATÓRIA antes do deploy; 2 pontos |
| 25 | FT-42 Telas pequenas | M | Depois da FT-41 |
| 26 | FT-05 Infra de teste | G | 6 OBRIGATÓRIA; destrava a FT-06, a FT-07 e a FT-08 |
| 27 | ⤷ FT-08 Testes do backend | M | Depende da FT-05 (G) |
| 28 | FT-16 Motor adversarial | G | 3 OBRIGATÓRIA; destrava o TF-16e (FT-33) |
| 29 | FT-15 Cadeia 2 | G | 6 OBRIGATÓRIA de dinheiro; ver P1 |
| 30 | FT-18 Premium central | G | 5 OBRIGATÓRIA; ver P1 |
| 31 | ⤷ FT-36 Plano e conta | M | Depende da FT-18 (G) |
| 32 | FT-21 Erros honestos | G | 2 OBRIGATÓRIA; depois da FT-09 |
| 33 | FT-10 Deploy | G | 6 OBRIGATÓRIA antes do deploy; depende da CFG-3 |
| 34 | FT-24 Texto | G | 2 OBRIGATÓRIA; destrava o TF-51b |
| 35 | FT-06 e2e: guardas reais | G | 11 OBRIGATÓRIA; depende da FT-05 e da FT-24 |
| 36 | FT-07 Homologação → e2e | G | 8 OBRIGATÓRIA; depende da FT-06 |
| 37 | FT-38 Backend para `app/domain` | G | Destrava a FT-39 |
| 38 | FT-39 Referência, não cópia | G | OBRIGATÓRIA TB-17d e 16a |
| 39 | FT-50 Interface do coletor | G | O ADR-0040 pede a M2 antes da F3 |
| 40 | FT-51 Formato v2 | G | Idem; OBRIGATÓRIA TB-51a |
| 41 | FT-32 Domínio de preço desce | G | 4 OBRIGATÓRIA; depois da FT-51 e da FT-31 |
| 42 | ⤷ FT-34 Simulação | M | Depende da FT-32 (G) |
| 43 | ⤷ FT-43 Estilo da Calculadora | M | Depende da FT-32 (G) |
| 44 | ⤷ FT-54 Selo na tela | M | Depende da FT-51, da FT-32 e da FT-43 |
| 45 | FT-33 Catálogo no molde | G | Depois da FT-16 |
| 46 | ⤷ FT-44 Estilo do Catálogo | M | Depende da FT-33 (G) |
| 47 | FT-35 Histórico no molde | G | 5 OBRIGATÓRIA; fecha o TF-30 |
| 48 | FT-37 Compositor de kit | G | OBRIGATÓRIA TF-18d |
| 49 | ⤷ FT-46 Estilo dos Kits | M | Depende da FT-37 (G) |
| 50 | FT-45 Estilo de Simulações, Histórico e Conta | G | Depende da FT-34, da FT-35 e da FT-36 |
| 51 | ⤷ FT-40 O fio explícito | M | Depende da FT-39 e das F do domínio |
| 52 | FT-52 Shopee no robô | G | Depende da CFG-6 |
| 53 | FT-53 Sinais e agente | G | Depende da CFG-6 e do parecer do `seguranca` |
| 54 | FT-55 Logs por jornada | G | Sem OBRIGATÓRIA |
| 55 | ⤷ FT-47 Fecho do estilo | M | Depende de todas as E |

- **Antes do primeiro deploy** [medido pelos cabeçalhos]: FT-04, FT-09, FT-10, FT-11, FT-12, mais a FT-01 de forma
  indireta (o TP-04b exige o `ci-pass`) e as CFG-3 e CFG-4. O deploy está adiado até o v1 (decisão do dono, 2026-07-09).
  A ordem acima não força essas features para a frente; ver P1.
- **Trilhos paralelos**: a ordem é uma fila única. O ADR-0036 permite a FT-38 (B1) e a fatia T (FT-05) em paralelo com
  as F; se o dono quiser duas filas, elas podem sair antes sem violar dependência nenhuma.

---

## 4. A cobertura

### 4.1 A contagem [medido nos cabeçalhos `###`/`####` das três abas]

São 141 pontos: TF-01..55, TB-01..66 e TP-01..20. A unidade de conta é o **subponto** (`####`). Os pontos sem subponto
(TF-01, 08, 09 e 30) contam como um.

| Aba | Subpontos | PRIORIZADO | DESCARTADO | Em feature | Fora: ARQ-08/T002 | Fora: já executado |
|---|---|---|---|---|---|---|
| TF | 268 | 261 | 7 | 259 | 0 | 2 (TF-08, TF-22h) |
| TB | 238 | 236 (inclui o TB-54b, "→ aba TP", fechado pelo TP-01a) | 2 | 200 | 35 | 1 (TB-05b) |
| TP | 83 | 83 | 0 | 82 | 0 | 1 (TP-07b) |
| **Total** | **589** | **580** | **9** | **541** | **35** | **4** |

- Conferência: 541 + 35 + 4 = **580 PRIORIZADO**, e 580 + 9 DESCARTADO = 589.
- A soma das listas da §2, feita feature a feature, dá **541**: TF 259, TB 200, TP 82.
- STANDBY: **0** (o README confirma "nenhum STANDBY", e a busca nas abas também).
- Gateados pela US6-ML: **0 pontos**. A fatia 0040/M6 (Mercado Livre) não tem id de ponto. A 0040/M4 (Amazon SP-API)
  está adiada pelo dono (P13) e também não tem id.

### 4.2 As listas de fora

**DESCARTADO (9), por decisão do dono:**
- TF-02b (substituído pelo TF-02f);
- TF-05a, 05b, 05c, 05d (a suíte sai, TF-05e = B);
- TF-07c (o piso de cobertura pega o caso);
- TF-11b (regra do FSD-Lite, vai para um DEC);
- TB-02d (medido);
- TB-24a (migração aplicada não se edita).

**Já executados em 2026-12-08, aguardando a reverificação do dono (4)**: TF-08 (`.rtk-tee` apagado), TF-22h (DEC-099
ratificado), TB-05b (sobras locais apagadas), TP-07b (`orval.config.ts` de volta ao commitado). O registro está no README,
§Fase de decisão, "FEITAS em 2026-12-08". São **CORREÇÃO DECLARADA**: o dono fecha cada um repassando.

**Esperam a sessão do ARQ-08 e o T002 (35)**. O README diz que as decisões da cobrança (TB-15, TB-41 a 48, TB-53,
TB-55) ficam sujeitas ao ARQ-08: "o problema que cada uma aponta continua valendo; o mecanismo pode mudar".
- TB-15a, 15b, 15c, 15e, 15f
- TB-41a, 41b, 41c
- TB-42a, 42b
- TB-43b, 43c
- TB-44a, 44b, 44c, 44d
- TB-45a, 45b, 45c
- TB-46a, 46b, 46c, 46d
- TB-47a, 47b, 47c
- TB-48a, 48c
- TB-53a, 53b, 53c, 53d
- TB-55a, 55d
- TB-65a (confirmar no T002)

Fronteiras escolhidas aqui, que P4 pede para o dono confirmar:
- **TB-43a** foi para a FT-26: é a guarda modelo × banco, que a própria decisão põe antes do TB-15a;
- **TB-48b** foi para a FT-18: o ADR-0035 já o executa;
- **TB-15d** foi para a FT-11 (LGPD);
- **TB-55b/c** foram para a FT-05 (isolamento, com o TF-49a).

---

## 5. Para o dono decidir

**P1 — Ordem pura por custo × OBRIGATÓRIA de dinheiro.** Pela regra, a FT-15 (cadeia 2, o orçamento enviado ao cliente)
e a FT-18 (Premium de graça nos Kits) caem nas posições 29 e 30, depois de ~25 features M. A alternativa é uma exceção:
"OBRIGATÓRIA que mexe com dinheiro vai antes de qualquer M sem OBRIGATÓRIA".
- **Recomendo manter a ordem por custo.** O deploy está adiado, o T002 nem foi provisionado, e nenhum vendedor nem
  pagamento real passa pelo produto hoje.
- Confiança: **65%**.

**P2 — FT-14 antes do trilho F3/F4.** A feature corrige a perda de categoria e sobretaxa no `product-mapping.ts` e a
invalidação no `use-catalog.ts` onde estão hoje; a F3 e a F4 depois movem o código já corrigido. O ADR-0036 não manda
isso, e o ADR-0039 diz que o TB-35a é "independente".
- **Recomendo antecipar.** O retrabalho é só a mudança de lugar, e a cadeia 1 grava preço errado como verdade.
- Confiança: **75%**.

**P3 — TB-16a/17a (`NaN` nos divisores, OBRIGATÓRIA): mudar da RF3 para a FT-25?** O ADR-0039 §10 põe os dois na RF3
(posição 38) "só nas colunas que sobram". As colunas de `filaments`/`printers` sobram
**[suposição: não conferido no esquema]**, então corrigir já, nessas colunas, não gera retrabalho. Isso emenda o §10 de
um ADR aceito, por isso é decisão do dono.
- **Recomendo antecipar.**
- Confiança: **70%**.

**P4 — O pacote da cobrança (35 subpontos) espera inteiro pela sessão do ARQ-08?** E as quatro fronteiras da §4.2 ficam
como estão?
- **Recomendo esperar inteiro e manter as fronteiras.** Sem T002 e sem deploy, nenhum pagamento real passa, e o ARQ-08
  pode trocar o próprio cliente do MP (Strategy, TB-43b). A LGPD (TB-15d) e o preço declarado (TF-38b) não dependem do
  modelo de estados.
- Confiança: **65%**.

**P5 — As fatias de estilo E4–E7 viram features próprias (como está) ou o último PR da feature F correspondente?** Como
features próprias, são 4 rodadas completas do Spec Kit para 1–2 pontos cada. O ADR-0037 só exige "E depois da F, em PR
separado", o que vale também dentro de uma mesma feature.
- **Recomendo juntar como último PR da F.** São 4 rodadas a menos, e o ADR é respeitado.
- Confiança: **65%**.

**P6 — Features sem ponto da homologação** (FT-13, FT-40, FT-47, FT-53, FT-54) entram no backlog e passam pelas nove
etapas?
- **Recomendo sim.** São decisões aceitas em ADR e precisam do mesmo rito.
- Confiança: **70%**.

**P7 — Regras propostas que mudam processo** (F-11, F-12, F-17, F-19). Três itens fixos do `/speckit-checklist`:
1. "correção de uma classe de defeito entra como guarda que percorre todos os irmãos";
2. "guarda nova anexa a prova por mutação";
3. "comportamento não decidido = `xfail(strict)`/`test.fail` com âncora `@doc`".
- **Recomendo aceitar os três como checklist, sem ADR.** As guardas mecânicas propostas (lint de teste; identificadores
  entre crases no `repo-audit`) entram só se a medição dentro da FT-03 e da FT-06 mostrar custo baixo.
- Confiança: **70%**.

**P8 — Duas famílias SEM REGRA de baixo valor ficam sem guarda:**
- **F-10 (tema)**: a FT-36 cria o `setTheme`, e o resto fica com a revisão;
- **F-28 (acento)**: um verificador de acento em comentário daria falso positivo demais.
- **Recomendo aceitar as duas sem guarda.**
- Confiança: **60%**.

---

## Defasagens encontradas (não corrigidas aqui; uma linha cada)

- `backend.md` §Fechamento diz "237 subpontos"; os cabeçalhos dão 238 (236 PRIORIZADO/transferido + 2 DESCARTADO) [medido].
- `frontend.md` C3 cita o TF-19g como banner de sessão, mas o cabeçalho do TF-19g é "Os filtros contornam o design system" [medido].
- O ADR-0037 cita o TF-29d na E1 e na E4; aqui ele ficou na E1 (FT-41) [medido].
- O ADR-0039 §10 põe TB-16a/17a na RF3, mas as colunas em causa parecem sobreviver a ela (P3) [suposição sobre o esquema].
- `paralelos.md` §Fechamento diz "TP-01 a TP-18, 76 subpontos"; com as lacunas TP-19/20 são 83. É registro anterior, não erro [medido].
- README: as decisões da cobrança estão "sujeitas ao ARQ-08", mas o TB-15b diz "sem esperar o T002" e o ADR-0035 executa o TB-48b. Tensão anotada no P4 [medido].

## Decisão do dono (2026-12-09)

Dono: "como sugere". Ficou decidido:

- **A1**: a ordem segue pura por custo. FT-15 (cadeia 2) e FT-18 (Premium de graça) ficam nas posições 29 e 30.
- **A2**: a cadeia 1 (FT-14) é corrigida antes do trilho F3/F4.
- **A3**: TB-16a/17a (`NaN` nos divisores) saem da RF3 e vão para a FT-25. Isso emenda o §10 do ADR-0039; a nota foi
  posta lá.
- **A4**: o pacote da cobrança espera inteiro pelo ARQ-08, com as quatro exceções alocadas fora dele (TB-43a, TB-48b,
  TB-15d, TB-55b/c).
- **A5**: as fatias de estilo E4–E7 viram o último PR da feature F correspondente, não feature própria.
- **A6**: as 5 features sem ponto da homologação também passam pelas nove etapas do Spec Kit.
- **A7**: três itens fixos em todo `/speckit-checklist`, sem ADR:
  1. a correção de uma classe vira guarda sobre todos os irmãos;
  2. guarda nova vem com prova por mutação;
  3. comportamento não decidido vira `xfail(strict)` com âncora.
- **A8**: F-10 (tema) e F-28 (acento) ficam sem guarda automática.

**Regra de execução do dono (2026-12-09).** Cada feature passa por **todas** as etapas do Spec Kit:

`product-owner` → specify → clarify → plan → checklist → tasks → analyze → implement → homologação do dono.

A ordem vai do menor custo de desenvolvimento para o maior, e os custos P/M/G são remedidos no `/speckit-plan` de cada
feature.

---

## Achados da análise da PR #68 (2026-12-11)

A PR #68 (`019-polish` → `develop`) teve o CI verde nos 9 jobs e uma revisão focada nos commits que mudam
comportamento. Os dois primeiros achados foram conferidos no código pelo loop principal. Nenhum foi corrigido na PR:
pela regra do dono, a correção entra pela feature indicada, pelo Spec Kit.

| # | Achado | Sev. | Onde | Vai para |
|---|---|---|---|---|
| PR68-1 | **B1 mirou o lugar errado.** Um item que o motor recusa (formulário salvo que não valida) chega ao orçamento com `lines: []`; o `itemBaseTotal` devolve R$ 0,00 com `failed: false`, sem a frase `basePriceUnavailable`. O item é selecionável, aparece com subtotal R$ 0,00 na revisão e **sai do documento enviado**. No kit, a peça cujo `bomLineToInput` dá `null` é descartada (`continue`) e o kit é cotado **mais barato**, sem aviso. Correção: a falha nasce no `QuoteLineInputResult` (também por peça descartada) e bloqueia a seleção, como o `stopped` | **ALTA** | `apps/web/src/pages/history/quote-line-input.ts:42,59`; `features/history/quote-catalog-item.ts:39` | **FT-15** (cadeia 2: o que vai ao cliente é verdade). Por ser ALTA e barata isolada, pode sair antes como fatia própria: decisão do dono |
| PR68-2 | **B12 recusa percentual com mais de 2 casas.** O motor calcula o abatimento com o percentual cru (ex.: 12,345%); o documento grava o percentual arredondado (`toMoneyString` → "12.35"); o servidor refaz a conta com o arredondado, não bate (123,50 × 123,45) e devolve 422 terminal **depois** de a tela dizer "enviado". O contrato de paridade (`contracts/discount-parity.json`) não tem caso PCT com mais de 2 casas. Correção: limitar o campo a 2 casas ou calcular com o valor já arredondado, e acrescentar o caso ao contrato | MÉDIA | `apps/web/src/entities/history/frozen-payload.ts:395`; `backend/app/api/history.py` (guarda PCT) | **FT-15** |
| PR68-3 | O `Out` tipado (177b4fc2) valida o JSONB na leitura: uma linha gravada fora do formato atual (marketplace retirado do `Literal`, dinheiro acima do `CEIL_MONEY`) derruba com 500 a lista inteira do Catálogo ou dos Kits, não só o item. Sem dado de produção hoje | BAIXA | `backend/app/api/catalog_resolver.py:138`; `backend/app/api/boms.py:498` | **FT-14** |
| PR68-4 | Dois comentários dizem que o site "não passa `shouldValidate`", o que deixou de ser verdade com o B2 | BAIXA | `apps/web/src/.../bom-line-editor.tsx:90`; `product-page.tsx:151` | **FT-03** |

Já catalogado, não é achado novo: o log com `account_uid` cru, nomes digitados e `str(exc)`/parâmetros do SQL
(`grant_writer.py`, `naming.py`, `observability.py`, engine sem `hide_parameters`) → **FT-09** (ADR-0038, TB-10e).

## Pendências nominais deixadas pela FT-01 (021, 2026-12-14)

A FT-01 criou a ação composta `.github/actions/preparar-ambiente` e deixou de fora, de propósito (ADR-0042 §Consequências),
o que não é dela. Cada item tem dono:

- **FT-10 e FT-48** adotam a ação composta em `deploy.yml` (`node-version: 24`, linha 82) e em `fee-refresh.yml`
  (`node-version: 24`, linhas 62 e 108). Hoje esses dois workflows ainda digitam a versão do Node.
- **FT-10** lida com o detalhe do commit de merge: o `pull_request` testa o commit de merge (`refs/pull/N/merge`) e
  publica o status no SHA da ponta do PR. O "veredito por SHA exato" do deploy (TP-04b) precisa saber disso.
- **FT-21** cuida do `backend/.env` herdado: a fixture `client` já não herda `P3D_*` do terminal, mas o
  `Settings` ainda lê o `backend/.env` de quem roda (TB-06b, fonte única de configuração).

# Homologação técnica — aba 2: Backend (`backend/`)

**Aberta em**: 2026-12-01 · **Estado da aba**: FECHADA em 2026-12-06 (leitura completa, TB-01 a TB-66 + Fechamento) · Regras: [README](README.md)

**Medido sobre**: branch `019-polish`, HEAD `beb7031`.

**Pendências herdadas da aba Frontend** (registradas lá, conferir aqui):
- TF-02f — `operationId` legível (`list_boms` em vez de `list_boms_api_v1_boms_get`) para os nomes gerados. → **TB-06e**.
- TF-22e — o sucesso do checkout exige `source === "payment"`: o que o ledger responde com cortesia ativa? → **respondido no TB-29a**.
- TF-25a — o desconto em R$ acima do total é aceito (`app/api/history.py:180–187` só confere `amount` × `value`
  no modo %). → **confirmado aberto no modo AMOUNT (TB-39a)**.
- TF-27a — `ChannelSlotInput` sem `category`/`sellerType`/`highVolume`/`surcharges` no produto e no kit. → **metade backend no TB-35a**.
- TF-32a — o `config` do cenário é um dicionário livre no contrato (sem modelo Pydantic). → **respondido no TB-38** (proposital: validação estrutural, VR-603).
- TF-38b — o preço do plano não existe no backend (só no plano do Mercado Pago e no texto do frontend). → **confirmado como descrito** (2026-12-06: nenhum preço em `app/billing/` nem
  em `app/api/billing.py`; o preço vive no plano do MP, referenciado por `P3D_MP_PLAN_ID_*`, e no texto do front).

## Progresso da leitura

| Data | Arquivo(s) | Pontos gerados |
|---|---|---|
| 2026-12-01 | `backend/README.md` | TB-01 (comando de operador que não roda, README parado em julho, passos que já custaram CI vermelho) |
| 2026-12-01 | `backend/pyproject.toml` | TB-02 (contrato antigo do import-linter envelhecido, `api` sem contrato interno, `alembic/` e `scripts/` fora do typecheck, `reportUnusedFunction` global) + evidência no TB-01a |
| 2026-12-01 | `backend/alembic.ini` | TB-03 (URL morta e a saída `-x url` prometida que não existe, 90% de modelo, gancho de formatação desligado) |
| 2026-12-01 | `backend/Dockerfile` | TB-04 (imagem sem as migrações e deploy sem banco, sinal de desligar atrás de `sh`/`uv`, root, contexto sem ignore) |
| 2026-12-03 | `backend/uv.lock` + sobras locais (**raiz fechada**) | TB-05 (dependências paradas desde julho, pasta vazia `specs/013-audit-remediation/`) |
| 2026-12-03 | `backend/app/main.py` | TB-06 (500 inesperado sem CORS vira "precisa de conexão", lifespan ignora o `settings` recebido, aviso de cobrança otimista, `/docs` público, `operationId` do TF-02f) |
| 2026-12-03 | `backend/app/settings.py` | TB-07 (`prod` sobe com a configuração de dev, CORS como URL de retorno do pagador, variável com erro de digitação some, `region` morto) |
| 2026-12-05 | `backend/app/auth.py` | TB-08 (emulador em `prod` aceita token forjado, configuração errada vira "sessão expirada", revogação nunca conferida, docstring errada de novo, contrato sem esquema de segurança) |
| 2026-12-05 | `backend/app/errors.py` | TB-09 (400 publicado e inalcançável, todo outro erro HTTP sai `INTERNAL`, `FORBIDDEN` fantasma, código e status soltos, origem do TB-06a) |
| 2026-12-05 | `backend/app/observability.py` | TB-10 (`errorCode` só no erro não previsto, quase nenhum log com `correlationId`, doc ainda com `userUid`, sem `severity` para o Cloud Logging, mensagem de exceção no log) |
| 2026-12-05 | `backend/app/validation.py` (**núcleo do `app/` fechado**) | TB-11 (nome que parece número recusado como dinheiro, variante "positivo" copiada à mão, limites do snapshot em três cópias, escala recusa zero à direita) |
| 2026-12-05 | `backend/app/models/base.py` | TB-12 (regra de nomes só pela primeira coluna, decisão em docstring) + evidência no TB-11c |
| 2026-12-05 | `backend/app/models/__init__.py` | TB-13 (docstring "Twelve" × "Seven tables", 11 reexportações sem usuário, trava do snapshot depende de import) |
| 2026-12-05 | `backend/app/models/account.py` | TB-14 (L2-N1 só no código, livro "append-only" sem trava, pares sem `CHECK`, nada compara modelo e migração) |
| 2026-12-05 | `backend/app/models/billing.py` | TB-15 (checkout abandonado tranca a conta, chave do evento ignora o status, `grace` dito espelho, `payer_ref` com e-mail) |
| 2026-12-05 | `backend/app/models/catalog.py` | TB-16 (dois divisores do cálculo sem guarda de `NaN`, metade de cada classe é cópia) |
| 2026-12-05 | `backend/app/models/product.py` | TB-17 (35 `CHECK` à mão no mesmo molde, preço fixado sem par, JSONB sem forma, coluna de filamento em três lugares) + evidência no TB-16a |
| 2026-12-05 | `backend/app/models/kit.py` | TB-18 (`CHECK` da linha exige menos que o do produto, dois índices sobrando) + evidências no TB-16a e no TB-17d |
| 2026-12-05 | `backend/app/models/observation.py` | TB-19 (apagamento de conta LGPD deve quebrar com observação de preço; lista de tabelas à mão) |
| 2026-12-05 | `backend/app/models/scenario.py` | TB-20 (`CHECK` de versão deixa passar JSON sem versão, limite 120 em 7 lugares) + resposta no TB-16c |
| 2026-12-05 | `backend/app/models/snapshot.py` (**`models/` fechado**) | TB-21 (amarrações documento↔coluna passam sem a chave, regra de mutação em duas linguagens já divergentes, índice sobrando) + TB-13c rebaixado |
| 2026-12-05 | `backend/app/db/__init__.py` (**grupo `models/` + `db/` fechado**) | TB-22 (sem código para banco indisponível, sem tempo limite de conexão, engine nunca fechado) + evidência no TB-06a |
| 2026-12-05 | `backend/alembic/env.py` + `script.py.mako` + `README` | TB-23 (`-x url` inexistente na origem, modo offline quebra na 0008, modelo de migração fora do estilo, *autogenerate* configurado e nunca conferido) |
| 2026-12-05 | `backend/alembic/versions/0001_e2_full_schema.py` | TB-24 (marcas do gerador) + origem do TB-16a |
| 2026-12-05 | `backend/alembic/versions/0002_e3_boms.py` | sem ponto novo (decisão do dono): origem anexada ao TB-18b; já citada no TB-16a; marcas do gerador como no TB-24a |
| 2026-12-05 | `backend/alembic/versions/0003_e4_snapshots.py` | sem ponto novo (decisão do dono): gatilho por lista de proibidas anexado ao TB-21b; origens no TB-21a e no TB-21c |
| 2026-12-05 | `backend/alembic/versions/0004_e5_scenarios.py` | sem ponto novo (decisão do dono): origem no TB-20a, nome do `CHECK` no TB-20b, "espelha exatamente" no TB-14d |
| 2026-12-05 | `backend/alembic/versions/0005_e6_billing.py` | TB-25 (`downgrade` "estável" só em banco vazio) + origens no TB-14a, TB-14d, TB-15a e TB-15b |
| 2026-12-05 | `backend/alembic/versions/0006_lgpd_anonymisation.py` | TB-26 (anonimização libera o `payload` inteiro, valores inclusive; ponteiro para o `erase_account`) + reforço no TB-21b |
| 2026-12-05 | `backend/alembic/versions/0007_remove_waste.py` | TB-27 (documento de decisão citado não existe) + item "antes do primeiro deploy" no TB-04a |
| 2026-12-05 | `backend/alembic/versions/0008_price_observations_fixed_price_name_norm.py` | sem ponto novo (decisão do dono): cópia congelada do `name_norm` **medida fiel** (15 nomes difíceis, 0 divergências); origens no TB-23b e TB-19a; item de deploy no TB-04a |
| 2026-12-05 | `backend/alembic/versions/0009_snapshot_quote.py` (**`alembic/` fechado**) | sem ponto novo (decisão do dono): anexos no TB-21a, TB-21c e TB-04a. Ordem de `api/` combinada: me · entitlement · fee_catalog → naming · catalog_resolver → filaments · printers · products · price_observations → boms · scenarios → history · export → billing |
| 2026-12-05 | `backend/app/api/me.py` + `api/__init__.py` | TB-28 (contrato nunca declara o 500, `INTERNAL_ERRORS` sem uso, `CamelModel` mora em `errors.py`) + exemplo no TB-06e |
| 2026-12-05 | `backend/app/api/entitlement.py` | TB-29 (responde o TF-22e, `source` como texto livre no contrato, `GET` que escreve a cada chamada) |
| 2026-12-05 | `backend/app/api/fee_catalog.py` | TB-30 (formato do catálogo escrito à mão pela terceira vez e já comeu campo quatro vezes, modelo "mantido pelos congelados" morto, dinheiro em `float`, `_load` por requisição) |
| 2026-12-05 | `backend/app/api/naming.py` | TB-31 (sufixo cria nome de 124 que ninguém aceita salvar, `index_name` dedutível) + contagem do frontend no TB-20b |
| 2026-12-05 | `backend/app/api/catalog_resolver.py` | TB-32 (a armadilha do `or Decimal("0")` no mesmo arquivo que a resolve, `_unresolvable` em três cópias) + evidências no TB-02b e no TB-17d |
| 2026-12-05 | `backend/app/api/filaments.py` | TB-33 (72% idêntico ao `printers.py`, tamanho conferido antes do `strip`) + evidência no TB-16c |
| 2026-12-05 | `backend/app/api/printers.py` | TB-34 (o espelho divergiu na proteção contra campo desconhecido: reserva de manutenção vira 0 em silêncio) + 72% confirmado no TB-33a |
| 2026-12-05 | `backend/app/api/products.py` | TB-35 (metade backend do TF-27a: o canal perde categoria/perfil/sobretaxas, regras de filamento e impressora em três cópias, montagem repetida 4×) + evidência no TB-28b |
| 2026-12-05 | `backend/app/api/price_observations.py` | TB-36 (decisão do dono presa em docstring desde 29/08, lista de nomes à mão, vencido lê e não grava, observação de qualquer id) |
| 2026-12-05 | `backend/app/api/boms.py` | TB-37 (docstring com a regra antiga de nome igual, troca silenciosa dos valores digitados com casamento mais largo, linhas recriadas a cada salvamento) + evidência no TB-35a |
| 2026-12-05 | `backend/app/api/scenarios.py` | TB-38 (N+1 na lista que o kit já corrigiu, comentários que dizem o contrário do código, "sem nome" em duas formas) + resposta ao TF-32a |
| 2026-12-05 | `backend/app/api/history.py` | TB-39 (TF-25a aberto no desconto em R$, data do aparelho sem fuso numa linha imutável, reenvio diferente aceito calado, rótulo sem limite) |
| 2026-12-05 | `backend/app/api/export.py` | TB-40 (PDF e CSV gerados dentro do laço assíncrono travam o servidor, CSV inteiro na memória) |
| 2026-12-05 | `backend/app/api/billing.py` (**`api/` fechado**) | TB-41 (a "segunda guarda" de ambiente lê o corpo que a assinatura não cobre, estados como texto livre, Play sem o 503 declarado) |
| 2026-12-05 | `backend/app/billing/signature.py` | TB-42 (janela de 300 s "a confirmar" desde 21/07, notificação sem `data.id`) + resposta no TB-41a + exemplo no TB-10b |
| 2026-12-05 | `backend/app/billing/{__init__,events,states}.py` + `providers/__init__.py` | TB-43 ("abertos" em dois lugares sem ligação — atravessa o TB-15a, `PaymentProvider` citado e inexistente, `raw` dito "verbatim") |
| 2026-12-05 | `backend/app/billing/providers/mercadopago.py` | TB-44 (401/403/429 do MP viram "não existe" e o pagamento some, corpo ilegível vira 500, `cancelled` tratado como estorno) |
| 2026-12-05 | `backend/app/billing/checkout.py` | TB-45 ("zero estado parcial" falha na corrida e deixa pré-aprovação órfã no MP, todo erro de integridade vira 409) |
| 2026-12-05 | `backend/app/billing/grant_writer.py` | TB-46 (estorno revoga todas as concessões pagas ativas, eventos fora de ordem fazem o estado andar para trás e dão 10 dias de graça, docstring de antes da PR-C) |
| 2026-12-05 | `backend/app/billing/subscription.py` | TB-47 (cancelamento do lado do MP nunca chega ao espelho e tranca a conta, carência sobrevive ao cancelamento, `paused` morto) + evidências no TB-15a e no TB-46b |
| 2026-12-05 | `backend/app/billing/reconcile.py` + `backend/app/entitlement/__init__.py` | TB-48 (docstring congelada pela prova do SC-709, `lapsed` por estorno lê o Catálogo para sempre, todas as concessões carregadas por leitura) + anexos no TB-47a e no TB-15b; fecha `billing/` + `entitlement/` |
| 2026-12-05 | `backend/app/services/quote_render.py` | TB-49 (percentual do desconto com ponto ao lado do dinheiro com vírgula, total ausente imprime em branco enquanto base desconhecida recusa, documento relido à mão, cinco espelhos da base) + medição no TB-40a; fecha `services/` |
| 2026-12-05 | `backend/app/lib/name_norm.py` + `lib/__init__.py` | TB-50 (chave diverge do front com emoji, nomes visualmente idênticos passam como diferentes, decisão escrita duas vezes); fecha `lib/` |
| 2026-12-05 | `backend/app/data/catalog.json` | TB-51 (`schemaVersion` decorativo: "1" ao longo de 6 mudanças de forma e nunca comparado, tabela da Amazon em dobro por R$ 2) + anexo no TB-30c; fecha `data/` |
| 2026-12-05 | `backend/app/scripts/erase_account.py` | TB-52 (a limpeza do payload não tira nada do documento real, e-mail sobrevive em `payer_ref`, runbook guarda a tabela de volta, anonimiza com assinatura aberta) + anexos no TB-26b, TB-19a e TB-15d |
| 2026-12-05 | `backend/app/scripts/grant_premium.py` | TB-53 (`revoke` derruba concessão paga, `--expires` só com data termina no dia anterior às 21h, data passada aceita, e-mail com caixa diferente do `erase`) + nota no TB-46a |
| 2026-12-05 | `backend/app/scripts/reconcile_subscriptions.py` + `scripts/__init__.py` (**`scripts/` fechado**) | sem ponto novo (decisão do dono): anexo no TB-48c (contagem "healed" inclui revogações; código 1 igual para rodada parcial e para exceção). A cadência de 6 h tem fonte (`specs/012-e6-billing/research.md:89`) |
| 2026-12-05 | `backend/tests/conftest.py` + `tests/helpers.py` | TB-54 (um teste sem `@requires_db` vira ERROR sem Docker, 73% da suíte pulada localmente, lista de módulos de cobrança à mão, cópias que o `helpers` diz não existirem) + confirmação no TB-14d e no TB-23d. Ordem de `tests/` combinada: conftest/helpers → mp_stub → migrações → núcleo → entitlement → catálogo → boms/scenarios → histórico → cobrança; os três grandes por estrutura |
| 2026-12-05 | `backend/tests/mp_stub/` | TB-55 (o stub é o MP como o código imagina, docstring "ONLY by that frozen suite" e o e2e depende do fallback, lista própria de "abertos") + anexos no TB-15b, TB-44a e TB-47a |
| 2026-12-05 | `backend/tests/test_migrations.py` + `test_migration_0008.py` + `test_migration_0009.py` | TB-56 (ida e volta confere lista à mão, só tabelas, só banco vazio; docstring da 0009 com o mecanismo invertido; container próprio copiado três vezes) + anexo no TB-14d |
| 2026-12-05 | `backend/tests/{test_health,test_errors,test_me,test_conformance}.py` | TB-57 (a conformidade valida, na prática, só o 401: 43 de 45 operações) + anexo no TB-06a |
| 2026-12-05 | `backend/tests/test_entitlement_{gate,grants,route,expiry_reporting}.py` | TB-58 (a auditoria de rotas não vê `price-observations`, medido) + anexos no TB-48b, TB-53b, TB-54a, TB-54d e TB-29a |
| 2026-12-05 | `backend/tests/test_{fee_catalog,filaments,printers,name_norm,retired_waste_field_wire}.py` | TB-59 (o `_subset` olha numa direção e com `==`: fio com floats e `null` passa; a lição do `extra="ignore"` sem a impressora; o espelho filamento/impressora nos testes) + anexos no TB-30c, TB-34a, TB-33a e TB-50a |
| 2026-12-05 | `backend/tests/test_{products,products_fixed_price,price_observations,catalog_name_conflict}.py` (**catálogo fechado**) | TB-60 (dois candidatos a OBRIGATÓRIA ao lado de testes que quase os pegam; fixtures do domínio de preço em 7 arquivos) + anexos no TB-35a, TB-31a, TB-36c, TB-54d e TB-17d |
| 2026-12-05 | `backend/tests/test_{boms,scenarios}.py` (por estrutura) | TB-61 (docstring e nomes de teste defasados; `lapsed` por revogação de novo) + anexos no TB-31a, TB-37a, TB-37b e TB-38a |
| 2026-12-06 | `backend/tests/test_history.py` (por estrutura) + `test_history_basis_mirror.py` + `test_discount_parity_mirror.py` | TB-62 (dois testes de lapso, três buscas com três regras, ponteiros por linha, tamanho da fixture fixado) + anexo no TB-49c |
| 2026-12-06 | `backend/tests/test_export.py` (por estrutura) + `test_snapshot_anonymisation.py` + `test_erase_account.py` (**histórico fechado**) | TB-63 (anonimização testada contra uma terceira que ninguém roda, 4 de 11 colunas contábeis) + **TB-49a elevado a candidata a OBRIGATÓRIA** (medido: "Desconto 10.00%" em todo orçamento PCT) + anexos no TB-49c e no TB-52 |
| 2026-12-06 | `backend/tests/test_billing_{schema,settings,play_flag}.py` (billing, bloco a) | TB-64 (schema só prova presença, NOT NULL dos enums sem guarda, garantia testada três vezes, teste de valor estranho aceita o que o código recusa) + anexo no TB-52b |
| 2026-12-06 | `backend/tests/test_billing_{checkout,security,terminus,webhook_unavailable}.py` (billing, bloco b; `security` por estrutura) | TB-65 (o único vetor real da assinatura é um `skip`, atomicidade prometida no nome e não provada, fixtures do MP em 9 lugares) + anexos no TB-07a/b, TB-44a e TB-52 |
| 2026-12-06 | `backend/tests/test_billing_{cancel,grace,refund}.py` + `test_reconcile_subscriptions.py` (billing, bloco c; **billing e `tests/` fechados**) | TB-66 (a janela "crava a regra" e crava os números, ponteiro para um §6 inexistente) + anexos no TB-14b, TB-46a e TB-48b |
| 2026-12-06 | **Fechamento da aba** | 66 TB, 237 subpontos; candidatas, decisões, T002, famílias e itens para a aba TP (seção abaixo); TF-38b confirmado |

## Fechamento da leitura (2026-12-06)

**Origem**: leitura completa do `backend/` (TB-01 a TB-66, 237 subpontos), por decisão do dono. Esta seção só
aponta: o texto de cada ponto está no TB.

**1. Candidatas a OBRIGATÓRIA (17)**

| Assunto | Pontos |
|---|---|
| Antes do primeiro deploy | TB-04a (a imagem não cria o banco), TB-07a (`prod` sobe com a configuração de dev), TB-08a (uma variável a mais desliga a verificação de assinatura) |
| LGPD | TB-19a (o apagamento quebra com observação de preço), TB-52a (a limpeza do payload não tira nada), TB-52b (o e-mail sobrevive no `payer_ref`) |
| Dinheiro e assinatura | TB-14a ("Premium para sempre" barrado só no código), TB-15a (checkout abandonado tranca a conta), TB-44a (401/403/429 jogam o pagamento fora), TB-46b (eventos fora de ordem andam para trás), TB-47a (cancelamento feito no MP nunca chega) |
| O que o vendedor ou o cliente vê | TB-06a (500 vira "sem conexão"), TB-11a (nome que parece número recusado como dinheiro), TB-34a (o espelho divergiu na guarda de campo desconhecido), TB-35a (a escolha do canal some), TB-39a (desconto em R$ acima do total), TB-49a ("Desconto 10.00%" em todo orçamento) |

**2. Esperam decisão do dono (13)**: TB-29a, TB-30a, TB-36a, TB-36c, TB-37b, TB-42a, TB-46a, TB-47b, TB-48b,
TB-50b, TB-52c, TB-62b, TB-65a (o `skip` do vetor real).

**3. Confirmar no T002 (sandbox do MP)**: TB-15b, TB-44c, TB-44d (o item da reconciliação), TB-47a (a resposta do
`PUT`), TB-65a (o vetor de assinatura real). Depois do T002, cada caso confirmado entra no stub (TB-55a).

**4. Pendências herdadas da aba Frontend**: todas respondidas (lista no topo; TF-38b confirmado nesta data).

**5. Famílias (ponteiros)**

| Família | Pontos |
|---|---|
| Lista à mão que falha calada | TB-19a, TB-54c, TB-56a, TB-58a |
| Forma do documento congelado redigitada longe do TS | TB-49c, TB-52a, TB-63a |
| Teste que fixa uma decisão ainda aberta | TB-29a, TB-36c, TB-37b, TB-48b |
| Lição aplicada a uma cópia só (C11) | TB-31a (× E5-02), TB-34a, TB-59b, TB-63a |
| Teste que só prova presença | TB-59a, TB-64a, TB-66a |
| NULL dentro de `CHECK` | TB-20a, TB-21a, TB-64a |
| Fixture copiada | TB-54d, TB-60b, TB-65c |
| Comentário sem acento | TB-07e |

**6. Passam para a aba Paralelos (TP)**: deploy sem env e sem migração (TB-04a, TB-07a); `check-migrations.sh`;
auditoria de dependências (TB-05a); fee-refresh parado desde setembro; o gate local que sem Docker prova 27% da
suíte (TB-54b).

## Pontos

### TB-01 — `backend/README.md`: o README parou no E2 · PRIORIZADO

**Origem**: leitura do `backend/README.md` (34 linhas), conferido contra `docker-compose.yml`, `app/settings.py`,
`app/db/__init__.py`, `tests/conftest.py`, `package.json` da raiz e `pyproject.toml`; o comando da CLI foi
**executado** (2026-12-01).

**Como está** (para não redescobrir):
- Único commit: `16c18240` (09/07, E2 PR-A). E3, E4, E5, E6, 016 e 019 vieram depois.
- Certo e útil: "nunca calcula preço" (a regra do backend); Postgres 17 na 5433 (`docker-compose.yml`);
  `P3D_DATABASE_URL` com padrão igual ao compose (`settings.py:34–36`); loop *selector* no Windows
  (`tests/conftest.py:17–22`); testes de banco pulam **visivelmente** sem Docker (`conftest.py:51–55`);
  `pnpm gate:be` existe.
- **Elogio**: curto, e as duas armadilhas mais caras de máquina nova (porta e loop do Windows) estão certas.

#### TB-01a — O único comando de operador documentado não roda · ANALISAR · PRIORIZADO

- `uv run grant-premium --help` → `Failed to spawn: grant-premium — program not found` (medido): o
  `pyproject.toml` não declara `[project.scripts]`. O que funciona é `uv run python -m
  app.scripts.grant_premium` (a forma que o e2e usa, `apps/web/tests/e2e/history-helpers.ts:52`).
- As outras duas CLIs de operador, `app/scripts/erase_account.py` (LGPD) e
  `app/scripts/reconcile_subscriptions.py` (cobrança), não aparecem.
- Decidir: declarar as três em `[project.scripts]` (o comando do README passa a valer) ou corrigir o texto.

- **Evidência (`pyproject.toml`, 2026-12-01)**: a causa é `[tool.uv] package = false` (`:34–35`) — o
  projeto não é instalado, então um `[project.scripts]` não teria onde gerar o executável. Declarar as CLIs
  exige virar pacote (`build-system` + `package = true`); a alternativa é corrigir o README para
  `python -m app.scripts.…`.

#### TB-01b — O README descreve o backend de julho · ANALISAR · PRIORIZADO

- "Verifica tokens e serve dados de referência/catálogo": hoje o backend guarda kits, histórico imutável,
  cenários e observações de preço, gera PDF/CSV e fala com o Mercado Pago.
- "`0001` = schema completo do E2": são 9 migrações (`0001`…`0009`).
- "Só entitlement/catálogo precisam do banco": o motor é preguiçoso (`db/__init__.py:27`), mas quase todas
  as rotas precisam do banco. Quem chega acredita que o banco é opcional para quase tudo.

#### TB-01c — Faltam os passos que já custaram CI vermelho · ANALISAR · PRIORIZADO

- Regenerar o contrato depois de mexer em rota, inclusive docstring (`export_openapi` + `gen:api` **da
  raiz**): o drift-guard só roda no CI (ADR-0026 e a memória do projeto registram o vermelho depois de gate
  verde).
- As ~20 variáveis `P3D_*` do `settings.py` (Firebase, emulador, Mercado Pago, Sentry, CORS) não são
  listadas nem apontadas (`docs/environments.md` existe).
- O emulador do Firebase, necessário para logar no dev.

#### TB-01d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Dev server na 8000; o e2e usa a 8100 porque a 8000 colide nesta máquina. Sem aviso.
- O piso de cobertura de 82% do `gate:be` não está escrito.
- README em inglês, decisões recentes em pt-BR (registro, não defeito).

**Decisão do dono (2026-12-08)** — como sugerido:
- **01a · PRIORIZADO**: o README passa a usar a forma que roda (`uv run python -m app.scripts.<cli>`) e lista as três
  CLIs de operador (`grant_premium`, `erase_account`, `reconcile_subscriptions`), uma linha cada sobre quando usar; o
  backend não vira pacote só pelo nome curto. Anti-recorrência: um teste roda `--help` de cada CLI documentada.
- **01b · PRIORIZADO**: o README vira mapa atual (o que o servidor faz e onde mora cada área), sem contagens escritas
  à mão (regra do TF-27e) — aponta a pasta em vez de contar migrações.
- **01c · PRIORIZADO**: seção "antes de abrir PR" com a regeneração do contrato da raiz (inclusive após docstring de
  rota); ponteiro para `docs/environments.md` (sem copiar a lista de `P3D_*`); uma linha sobre o emulador do
  Firebase.
- **01d · PRIORIZADO (baixo)**: aviso das portas 8000 × 8100; ponteiro para onde o piso de cobertura é definido (sem
  repetir o número).


### TB-02 — `backend/pyproject.toml`: dependências, ferramentas e contratos de arquitetura · PRIORIZADO · → ARQUITETURA

**Origem**: leitura do `pyproject.toml` (150 linhas); busca dos imports entre pacotes de `app/`; basedpyright
strict **executado** em `alembic/` e `scripts/` (2026-12-01).

**Como está** (para não redescobrir):
- Python 3.12; 13 dependências de produção (`reportlab==5.0.0` fixado de propósito, lição do E4); grupo
  `dev` com pytest, cobertura, schemathesis, ruff, basedpyright, import-linter, testcontainers.
- `[tool.uv] package = false`: o backend não é instalado como pacote.
- Ruff com 9 famílias (incluindo `S`/bandit e `ASYNC`); `S101` livre só em testes, `E501` livre só nas migrações.
- basedpyright **strict** em `app` e `tests` (testes com "tipo desconhecido" relaxado).
- import-linter: 6 contratos — 3 folhas (`settings`, `lib`, `validation`) e 3 camadas (`api → entitlement →
  db`, `api → services → models`, `api → billing → models`).
- **Elogio**: os contratos explicam o porquê ("uma decisão estrutural que o gate confere vale mais que uma que
  só o comentário afirma"); strict no `app/` inteiro; regras de segurança do Ruff ligadas.

#### TB-02a — O contrato mais antigo envelheceu, e o arquivo comete o erro que critica · ANALISAR · PRIORIZADO

- "Settings é folha" (`:82–86`) proíbe 7 módulos; ficaram de fora os 5 pacotes nascidos depois: `app.api`,
  `app.services`, `app.billing`, `app.validation`, `app.lib`. Os contratos novos (`:140–150`) listam 11–12
  módulos, escritos à mão.
- Hoje `app/settings.py` não importa nada de `app` (medido): a regra vale **por sorte** — a expressão que o
  comentário de `:131` usa para condenar as cópias que o `validation` substituiu.
- O cabeçalho (`:77–78`) ainda diz "para o esqueleto, aplicamos o único invariante que importa agora"; são 6.

#### TB-02b — Nada controla os imports dentro de `app.api` · ANALISAR · PRIORIZADO · → ARQUITETURA (ARQ-03)

- Rotas importam rotas: `boms → products`, `export → history.owned_snapshot`, `scenarios → products.ProductOut`;
  o domínio compartilhado mora em `api/` (`catalog_resolver`, `naming`).
- É o primo do C1 do frontend (domínio preso numa camada de cima).

- **Evidência (`api/catalog_resolver.py`, 2026-12-05)**: os modelos do fio do produto (`ProductOut`, `ChannelSlot`,
  `FilamentValues`…) moram dentro do router `products.py`; o resolver os importa só para tipo (`:27–28`) e de novo dentro
  da função (`:80–87`) para contornar o ciclo. Modelos fora dos routers acabariam com o ciclo.

#### TB-02c — `alembic/` e `scripts/` fora do typecheck do gate · ANALISAR · PRIORIZADO (baixo)

- `include = ["app", "tests"]` (`:56`). Mesma classe do TF-02e/TF-04c.
- **Medido**: basedpyright strict em `alembic/` + `scripts/` — 12 arquivos, **0 erros**. Incluir não custa nada
  hoje. A migração `0008` carrega uma cópia congelada do `name_norm`.

#### TB-02d — `reportUnusedFunction = false` vale para o projeto inteiro · ANALISAR · DESCARTADO (medido)

- Desligado por causa dos decoradores do FastAPI (`:58–59`), desliga também a detecção de função privada
  morta em todo o `app/`. Medir quantas aparecem ao religar antes de decidir.

#### TB-02e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Restrições de versão em três estilos: 7 dependências sem piso, 5 com `>=`, uma com `==` (o `uv.lock` fixa
  tudo; é legibilidade, não risco).
- O piso de cobertura (82%) e o `--cov=app` moram no `package.json` da raiz; não há `[tool.coverage]` (sem
  `branch`, sem `omit`). Config dividida (classe do TF-07e).
- A justificativa do contrato de `validation` (`:128–133`) fica acima do contrato do `lib`, longe do seu
  (`:146`); quem lê acha que ela descreve o `lib`.
- Parágrafos de decisão em config, EN e PT misturados (classe do TF-03c, regra `@doc`).

- **Medição (2026-12-08, para o TB-02d)**: basedpyright strict sobre `app/` com `reportUnusedFunction = "error"`
  (config temporária fora do repo) → **10** ocorrências, **todas** registradas por decorador (`play_checkout`,
  `play_rtdn`, os 4 `_handle_*` de `errors.py`, `health`, `_boom`, `_forbid_snapshot_content_mutation`,
  `_log_requests`); função privada morta de verdade: **0**.

**Decisão do dono (2026-12-08)** — como sugerido:
- **02a · PRIORIZADO** (família "lista à mão que falha calada"): a regra "`settings` é folha" passa a proibir `app.*`
  por curinga (pacote novo cai nela sem editar lista), provada por mutação (import proibido → gate vermelho); o
  cabeçalho "o único invariante que importa agora" é corrigido.
- **02b · PRIORIZADO · → ARQUITETURA (ARQ-03, lado backend)**: modelos do fio e regras de domínio saem dos routers
  para um lugar de domínio; um contrato do import-linter impede rota de importar rota (acaba o import duplo do
  `catalog_resolver`). Nome/fronteira no ADR da etapa de arquitetura.
- **02c · PRIORIZADO (baixo)**: `alembic/` e `scripts/` entram no `include` do basedpyright (0 erros medidos).
- **02d · DESCARTADO (medido)**: fica desligado; a medição acima fica registrada para não reabrir sem dado novo.
- **02e · PRIORIZADO (baixo)**: um estilo de restrição de versão; config de cobertura num lugar só; cada
  justificativa colada ao seu contrato; decisão via `@doc`.


### TB-03 — `backend/alembic.ini`: o arquivo-modelo commitado como está · PRIORIZADO

**Origem**: leitura do `alembic.ini` (149 linhas), conferido contra `alembic/env.py`, `tests/conftest.py`,
`tests/test_migrations.py` e `apps/web/tests/e2e/global-setup.ts` (2026-12-01).

**Como está** (para não redescobrir):
- Gerado pelo `alembic init` e commitado uma vez (`16c18240`, E2 PR-A). 91 das 149 linhas são comentário do
  modelo; ~30 configuram algo.
- Efetivo: `script_location = %(here)s/alembic` (roda de qualquer pasta), `prepend_sys_path = .` (o `env.py`
  importa `app.models`/`app.settings`), `path_separator = os`, `sqlalchemy.url` marcador, log no terminal
  (root WARNING, alembic INFO).
- **Elogio**: nenhuma credencial; a URL real vem do `settings` (`SecretStr`), a mesma do app — app e
  migrações não apontam para bancos diferentes por engano.

#### TB-03a — A URL do `.ini` é morta, e a saída `-x url` prometida não existe · ANALISAR · PRIORIZADO · antes do primeiro deploy (com o TB-23a)

- `sqlalchemy.url = driver://user:pass@localhost/dbname` (`:89`) nunca é usado: `alembic/env.py:20` sobrescreve
  sempre com `P3D_DATABASE_URL`.
- `env.py:19` diz "o settings vence, a menos que o alembic seja chamado com `-x url=…`"; o código não lê
  `get_x_argument()`. Os testes contornam trocando a variável e limpando o cache (`tests/conftest.py:85–95`,
  `tests/test_migrations.py:79–80`).
- Risco na hora que o próprio `env.py` anuncia ("replaying these migrations IS the future Cloud SQL
  provisioning"): `alembic -x url=<cloud-sql> upgrade head` migra o banco de `P3D_DATABASE_URL` (por padrão o
  local, 5433) e o operador acredita ter provisionado.

- **Confirmado na origem (`alembic/env.py`, 2026-12-05)**: registrado de novo como **TB-23a**.

#### TB-03b — 90% do arquivo é ruído do modelo · ANALISAR · PRIORIZADO (baixo)

- Opções comentadas de `black`, fuso, subpastas por data, `sourceless`… Sem elas, ~30 linhas legíveis de uma vez.

#### TB-03c — O gancho que formataria as migrações novas está desligado · ANALISAR · PRIORIZADO (baixo)

- `post_write_hooks` com `ruff` comentado (`:103–113`). O `gate:be` roda `ruff format --check .`, que inclui
  `alembic/versions/`: toda migração gerada é formatada à mão antes do commit.

#### TB-03d — Pequeno · ANALISAR · PRIORIZADO (baixo)

- O log `INFO` imprime a descrição das migrações; a `0004` tem um travessão, e no Windows sem UTF-8 o `upgrade`
  cai no meio do log (o `global-setup` do e2e força UTF-8 por isso, TF-43). Esta config é metade da armadilha;
  a outra é o texto da migração.

**Decisão do dono (2026-12-08)** — como sugerido:
- **03a · PRIORIZADO · antes do primeiro deploy (vale também para o TB-23a)**: um caminho só para o destino das
  migrações — `P3D_DATABASE_URL`; sai a promessa do `-x url` do `env.py` e a URL morta do `.ini`; antes de migrar, o
  Alembic imprime o destino (host e banco, sem senha); o runbook de deploy define a variável explicitamente.
- **03b · PRIORIZADO (baixo)**: o `.ini` fica só com as linhas efetivas.
- **03c · PRIORIZADO (baixo)**: liga o `post_write_hooks` do `ruff` (migração gerada já sai formatada).
- **03d · PRIORIZADO (baixo)**: `PYTHONUTF8=1` em todo lugar que roda o Alembic (gate, e2e, Docker), definido num
  lugar só; sai o contorno particular do `global-setup` do e2e; os textos em pt-BR ficam.


### TB-04 — `backend/Dockerfile`: a imagem da fundação, antes do banco · PRIORIZADO

**Origem**: leitura do `Dockerfile` (19 linhas), conferido contra `.github/workflows/deploy.yml`,
`app/settings.py` e `alembic/env.py` (2026-12-01).

**Como está** (para não redescobrir):
- Escrito na fundação (`71db6c73`, 29/06) e nunca mais tocado; o banco (E2), o PDF (E4) e a cobrança (E6)
  vieram depois.
- `python:3.12-slim` + binário do `uv` (`ghcr.io/astral-sh/uv:0.11`); `uv sync --frozen --no-dev
  --no-install-project` (coerente com o `package = false`, TB-02); copia só `app/`; sobe com
  `sh -c "uv run --no-dev uvicorn … --port ${PORT:-8080}"`.
- Usado por `deploy.yml:69–74` (`gcloud run deploy --source ./backend`).
- **Elogio**: instalação reproduzível pelo lockfile; camada de dependências separada da do código; nenhuma
  credencial embutida (ADC em tempo de execução).

#### TB-04a — A imagem não consegue criar o banco que o app exige · OBRIGATÓRIA · PRIORIZADO · antes do primeiro deploy

- A linha 16 copia só `app/`: `alembic/` e `alembic.ini` não entram na imagem. O `env.py` diz que replicar as
  migrações **é** o provisionamento do Cloud SQL, e não há imagem que as rode.
- Do lado do deploy (julgar na aba TP): `deploy.yml:64–68` passa só `APP_ENV`, `REGION`, `RELEASE`,
  `FIREBASE_PROJECT_ID`, `CORS` e `SENTRY` — **sem** `P3D_DATABASE_URL`, sem as credenciais do Mercado Pago, sem
  passo de migração. Um deploy hoje sobe apontando para `localhost:5433` (padrão do `settings`), e toda rota
  com banco falha.
- O deploy está adiado até a v1 (decisão do dono), mas é exatamente o caminho que a v1 vai usar.

- **Mais um item "antes do primeiro deploy" (`alembic/versions/0007`, 2026-12-05)**: o `downgrade` da 0007 devolve
  o esquema, não os valores; a docstring (`0007:23–26`) diz que, se o deploy vier, "this point reopens" (downgrade que
  preserve dados ou "sem downgrade daqui para trás"). Hoje a condição segue verdadeira (nenhum ambiente existe).

- **E a 0008 (`alembic/versions/0008:31–37`)**: o `downgrade` destrói todas as observações de preço e todo preço
  fixado; mesma condição da 0007 ("se o adiamento for revisto, este ponto reabre").

- **E a 0009 (`alembic/versions/0009:19–25`)**: o `downgrade` falha por desenho com um `QUOTE` gravado (declarado e
  testado); mesma condição de reabrir se o deploy vier.

- **Anexo da aba TP (TP-04a, `deploy.yml`, 2026-12-06)**: confirmado no workflow; e o `--set-env-vars` (`:74`), pela
  documentação do `gcloud run deploy`, remove todas as variáveis existentes antes de gravar — configurar banco e
  segredos à mão no console é apagado pelo deploy seguinte.

#### TB-04b — Quem recebe o sinal de desligar é o `sh`, não o uvicorn · ANALISAR · PRIORIZADO (conferir com a imagem rodando)

- `CMD ["sh", "-c", "uv run …"]` põe `sh` → `uv` → `uvicorn` em cadeia. O Cloud Run manda SIGTERM ao processo 1
  e dá 10s; se o sinal não chegar ao uvicorn, requisições em curso são cortadas.
- O `uv run` também reconfere o ambiente a cada partida a frio. O usual é `exec` do uvicorn do `.venv` direto.

#### TB-04c — A imagem roda como root · ANALISAR · PRIORIZADO (baixo)

- Não há `USER`. Baixo no Cloud Run; é o endurecimento mais barato.

#### TB-04d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Sem `.dockerignore`/`.gcloudignore` em `backend/`: do CI o checkout é limpo; de uma máquina de dev, o
  `--source ./backend` envia `.venv/` (Windows), caches, `.coverage` e `firebase-debug.log`.
- O comentário diz "binário fixado", mas `uv:0.11` acompanha os patches, e `python:3.12-slim` também flutua
  (sem digest).
- O PDF usa só as fontes embutidas do reportlab (nada de `.ttf` na imagem) — julgar acentos e emoji na leitura
  de `services/`.

**Decisão do dono (2026-12-08)** — como sugerido:
- **04a · OBRIGATÓRIA · PRIORIZADO · antes do primeiro deploy** (vale também para o TP-04a): (1) a imagem inclui
  `alembic/` e `alembic.ini`; (2) as migrações rodam num passo próprio antes da nova revisão entrar (Cloud Run Job
  com a mesma imagem) — migração falhou, revisão não sobe; (3) banco e segredos do Mercado Pago pelo Secret Manager
  (`--set-secrets`), variáveis declaradas num lugar só e versionadas — nada configurado à mão no console (o
  `--set-env-vars` apaga); (4) em `prod`, banco ausente derruba a subida (com o TB-07a); (5) política de produção
  **só para frente**: nenhum `downgrade` em `prod`, desfazer = migração nova — fecha as "reaberturas" da 0007, 0008 e
  0009.
- **04b · PRIORIZADO**: o uvicorn do `.venv` sobe direto com `exec` (é ele quem recebe o SIGTERM); sai o `uv run` da
  partida; confirmar com a imagem rodando quando o Docker voltar.
- **04c · PRIORIZADO (baixo)**: `USER` sem privilégio.
- **04d · PRIORIZADO (baixo)**: `.dockerignore`/`.gcloudignore`; imagens base fixadas por digest com atualização
  automática (aba TP); fontes do PDF julgadas no TB-49.


### TB-05 — `backend/uv.lock` e as sobras locais da raiz · PRIORIZADO

**Origem**: `uv lock --check`, `uv tree --outdated --depth 1` e `git log --all` sobre as sobras. O `uv.lock` é
gerado e não foi lido linha a linha (medido em 2026-12-01, registrado em 2026-12-03).

**Como está** (para não redescobrir):
- O lock bate com o `pyproject.toml` (105 pacotes). Última mudança: `0a3296bd`, 23/07 (E6 PR-A).
- `.coverage`, `firebase-debug.log`, `.venv/` e os caches são locais e ignorados pelo git.

#### TB-05a — Dependências paradas desde julho · ANALISAR · PRIORIZADO

- 17 dependências diretas têm versão mais nova. Três pedem cuidado:
  - `sentry-sdk` 2.63.0 → 3.0.2 (versão maior);
  - `sqlalchemy` 2.0.51 → 2.1.9 (versão menor; ler o guia de migração);
  - `fastapi` 0.138.1 → 0.165.0 (antes da 1.0, versão menor pode quebrar; mexe no OpenAPI, logo no cliente do Orval).
- `reportlab` está em `==5.0.0` de propósito (E4); existe a 5.1.3. Subir exige repetir as provas de geometria do PDF.
- As demais: alembic 1.20.1, firebase-admin 7.8.0, httpx 0.29.0, psycopg 3.3.9, pydantic-settings 2.16.3,
  uvicorn 0.55.0; de desenvolvimento, basedpyright 1.40.2, import-linter 2.17, pytest 9.2.0, pytest-asyncio 1.5.0,
  ruff 0.17.6, schemathesis 4.34.4, testcontainers 4.15.0.
- **Medido em 2026-12-03**: nenhum passo do CI audita dependências (`.github/` só tem varredura de segredo,
  `gitleaks` + `trufflehog`). Vulnerabilidade conhecida segue não medida; a decisão de auditar é da aba TP.

#### TB-05b — Sobras locais · ANALISAR · PRIORIZADO (baixo; limpeza local, sem commit — execução adiada)

- `backend/specs/013-audit-remediation/`: pasta vazia de 23/07, nunca esteve no git. Apagar.
- `firebase-debug.log`: log do emulador, de julho. Pode ir junto. O `.coverage` se recria a cada gate.

**Decisão do dono (2026-12-08)** — como sugerido:
- **05a · PRIORIZADO**: (1) primeiro medir — auditoria de vulnerabilidades no CI sobre o lock, reprovando em falha
  conhecida (ferramenta decidida na aba TP); (2) depois atualizar em lotes pequenos, cada um com o gate completo: as
  triviais juntas; `sentry-sdk` 3, `sqlalchemy` 2.1 e `fastapi` cada uma na sua mudança, com o guia de migração lido
  (e, na FastAPI, o contrato regenerado); `reportlab` só junto das provas de geometria do PDF; (3) PRs automáticos de
  atualização agrupados por semana (aba TP).
- **05b · PRIORIZADO (baixo) · execução adiada para depois da fase de decisão**: apagar
  `backend/specs/013-audit-remediation/` (vazia, nunca no git) e `backend/firebase-debug.log`, junto do
  `apps/web/.rtk-tee/`; o `.coverage` fica.


### TB-06 — `backend/app/main.py`: a montagem do app · PRIORIZADO

**Origem**: leitura do `main.py` (187 linhas), conferido contra `errors.py`, `observability.py`, `settings.py`,
`api/billing.py`, `billing/providers/mercadopago.py` e `apps/web/src/shared/api/{transport,error-messages}.ts`.
O app foi **executado em memória** (`TestClient`, script fora do repositório, origem `http://localhost:4173`)
em 2026-12-03.

**Como está** (para não redescobrir):
- `lifespan`: inicia o Firebase e escreve `billing_config_status`. `_strip_phantom_422`: tira do contrato o 422
  automático do FastAPI (o 422 real é o `ErrorEnvelope`, declarado por `VALIDATION_ERRORS`). `create_app`: liga
  observabilidade, tratadores de erro, CORS, `/health`, as 13 rotas em `/api/v1`, o Play só com a flag ligada e o
  `_debug/boom` só em `dev` (em `prod` responde 404, medido).
- Middlewares, de fora para dentro (medido): `CORSMiddleware` → `CorrelationIdMiddleware` → log por requisição.
- **Elogio**: CORS com lista fechada de origens, métodos e cabeçalhos; rota do Play desligada **não existe** (em vez
  de um `if` no handler); contrato publicado só promete erros que a API devolve; a ordem `export` antes de
  `history` é necessária e está explicada (e testada: `tests/test_export.py:558`).

#### TB-06a — Um 500 inesperado chega ao vendedor como "sem conexão" · OBRIGATÓRIA · PRIORIZADO

- Medido, com a origem do frontend:

  | Resposta | `access-control-allow-origin` | `X-Correlation-Id` |
  |---|---|---|
  | 200, 401, 404, 500 por `AppError` (`_debug/boom`) | presente | presente |
  | **500 por exceção não prevista** (`RuntimeError`) | **ausente** | **ausente** |

- Causa: o tratador de `Exception` (`errors.py:159`) roda no `ServerErrorMiddleware` do Starlette, que fica **por
  fora** do CORS e do middleware de correlação. O comentário de `main.py:102` ("outermost middleware") está errado.
- Efeito (lido no código, **não visto no navegador**): sem o cabeçalho, o navegador bloqueia a resposta, o `fetch`
  falha, `transport.ts:113–124` vira `status: 0`, e `honestWriteError` mostra "Esta ação precisa de conexão."
  (`save-scenario-sheet.tsx:82` faz o mesmo). O Sentry do frontend perde o `correlationId` — justo o que o
  envelope do 500 carrega para cruzar com o log.
- Por que ninguém viu: o `_debug/boom` lança `AppError` (o caminho que funciona); nenhum teste do backend confere
  cabeçalho CORS ou provoca exceção não prevista.
- Mesma família da A3 da Rodada 1 (a falha culpava a rede) e do DEC-061 ("causa nomeada é causa medida").

- **Segunda evidência medida (`db/__init__.py`, 2026-12-05)**: com o banco inalcançável (Docker parado),
  `/api/v1/entitlement` e `/api/v1/filaments` deram 500 `INTERNAL` **sem CORS** (3,02s e 0,05s); `/health` e
  `/api/v1/fee-catalog` deram 200 com CORS. Banco fora = "Esta ação precisa de conexão." com o aparelho online.

- **Sem guarda (`tests/test_errors.py`, 2026-12-05)**: o teste do 500 chama sem `Origin`, então a falta do
  `access-control-allow-origin` no 500 passa; um `headers={"Origin": ...}` com a checagem prenderia este ponto. Ver TB-57.

#### TB-06b — A `lifespan` ignora o `settings` passado ao `create_app` · ANALISAR · PRIORIZADO

- `lifespan` chama `get_settings()` (`:42`). Medido: `create_app(Settings(app_env="prod", …cobrança…))` iniciou o
  Firebase e registrou `app_env=dev`, `billing_configured=false`.
- Mesma classe em rotas (`api/billing.py:85,210,309`), `db/__init__.py:32` e `errors.py:166`: o parâmetro do
  `create_app` vale para parte do app. Em produção os dois coincidem; o risco é teste que acha que configurou.

#### TB-06c — O aviso de cobrança pode dizer "configurada" com ela quebrada · ANALISAR · PRIORIZADO

- Não olha `mp_access_token`: sem ele, as chamadas ao Mercado Pago saem sem autenticação
  (`mercadopago.py:115–116`).
- Um plano basta para `true`; o checkout do outro período responde 503 (`api/billing.py:213–218`).
- Sai como `info` nos dois casos; o `false` não se destaca.

#### TB-06d — `/docs`, `/redoc` e `/openapi.json` públicos em produção · ANALISAR · PRIORIZADO (baixo)

- Os três responderam 200 com `app_env="prod"`. Não expõe dado; é a decisão que não está escrita.

#### TB-06e — Resolve o TF-02f · ANALISAR · PRIORIZADO (com o TF-02f)

- `FastAPI(...)` (`:97`) não define `generate_unique_id_function`; as 46 operações saem como
  `list_filaments_api_v1_filaments_get`. A correção no backend é pequena; o custo está no frontend (renomeia o
  cliente gerado e os imports).

- **Exemplo concreto (`api/me.py`, 2026-12-05)**: no frontend a chamada é `getMeApiV1MeGet`
  (`apps/web/src/entities/user/use-identity.ts:3`).

#### TB-06f — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Comentários vencidos: "Checkout/subscription routes land with T012/T013 (… not this wave)" (`:155–156`) e "PR-A
  subset — save · list · get" (`:151`).
- A montagem das rotas tem mais comentário que código, EN e PT misturados, decisões que pela regra `@doc` iriam
  para documento.
- `allow_credentials=True` (`:106`): o frontend usa `Bearer` e não envia cookie (`src/shared` sem `credentials`).
- `version="0.0.0"` (`:97`): a versão do contrato publicado nunca mudou.

**Decisão do dono (2026-12-08)** — como sugerido:
- **06a · OBRIGATÓRIA · PRIORIZADO**: a exceção não prevista é capturada DENTRO do CORS e do middleware de correlação
  (middleware interno que devolve o envelope) — todo 500 sai com `access-control-allow-origin` e `X-Correlation-Id`;
  um teste com `Origin` provoca exceção não prevista de verdade e afirma os dois cabeçalhos (TB-57); o `_debug/boom`
  passa a lançar exceção não prevista; o comentário "outermost middleware" é corrigido; banco inalcançável ganha
  código próprio (TB-22). Liga com o ARQ-05.
- **06b · PRIORIZADO**: uma fonte de configuração — o `Settings` passado ao `create_app` fica no app e tudo
  (`lifespan`, rotas, `db`, `errors`) o lê pela mesma dependência, que o teste substitui; sai o `get_settings()`
  espalhado.
- **06c · PRIORIZADO**: a subida confere o `mp_access_token` E os dois planos; em `prod`, cobrança incompleta derruba
  a subida (como o banco no TB-04a); em `dev`, aviso destacado. Encaixa com o TF-38b (preços conferidos contra o MP
  na subida).
- **06d · PRIORIZADO (baixo)**: `/docs`, `/redoc` e `/openapi.json` desligados em `prod`, ligados em `dev`; decisão
  registrada.
- **06e · PRIORIZADO (com o TF-02f)**: `generate_unique_id_function` pelo nome da rota, na mesma mudança que renomeia
  o cliente gerado no frontend.
- **06f · PRIORIZADO (baixo)**: comentários vencidos corrigidos ou levados ao `@doc`; `allow_credentials=False`; a
  versão do contrato vem da release (o `releaseSha` do ARQ-05).


### TB-07 — `backend/app/settings.py`: a configuração do app · PRIORIZADO

**Origem**: leitura do `settings.py` (94 linhas), conferido contra `.github/workflows/deploy.yml:43–77`,
`api/billing.py`, `auth.py` e `observability.py`. `Settings` **executado** com 13 combinações de ambiente (script
fora do repositório, `_env_file=None`, 2026-12-03).

**Como está** (para não redescobrir):
- `P3D_*` + `.env` opcional, `extra="ignore"`. Segredos em `SecretStr`; os quatro do Mercado Pago ausentes por padrão.
- Uma trava de `prod` (`mp_base_url` tem de ser o MP de produção). Flag do Play estrita (só `true`, qualquer caixa).
- `get_settings()` com `lru_cache`.
- **Elogio**: nenhum segredo no código e "ausente" lido como `None`; flag do Play endurecida por medição (conferido:
  `yes` → OFF, `TRUE` → ON); `app_env` inválido derruba o boot (`production` e `Prod` falham).

#### TB-07a — `prod` sobe com a configuração de desenvolvimento · OBRIGATÓRIA · PRIORIZADO · antes do primeiro deploy

- Medido: só `P3D_APP_ENV=prod` → sobe com CORS `localhost:5173/4173`, banco `localhost:5433` e Firebase `None` (todo
  login vira 401, ver `auth.py`).
- A única trava de `prod` é a do MP. O resto é protegido pelo `deploy.yml`, que admite (`:46–47`) que sem ele o
  serviço "would fall back to settings.py dev defaults".
- O banco só conecta na primeira rota que o usa (FR-313): o serviço sobe parecendo saudável.
- Liga com o TB-04a (o deploy não passa `P3D_DATABASE_URL`): uma trava aqui faria o primeiro deploy falhar na hora,
  com motivo, em vez de subir quebrado.

- **Anexo da aba TP (TP-04a, `deploy.yml`, 2026-12-06)**: confirmado no workflow; e o `--set-env-vars` (`:74`), pela
  documentação do `gcloud run deploy`, remove todas as variáveis existentes antes de gravar — configurar banco e
  segredos à mão no console é apagado pelo deploy seguinte.

#### TB-07b — A lista de CORS é também o endereço de volta do pagador · ANALISAR · PRIORIZADO

- `api/billing.py:196` usa `cors_origins[0]` como URL de retorno do checkout: uma configuração de segurança decide
  para onde o cliente volta depois de pagar, e a ordem de `SPA_ORIGINS` passa a importar.
- Formato: o valor tem de ser **JSON**. Medido: uma origem crua (`https://a.web.app`) ou uma lista com vírgulas
  **derruba o boot** (`SettingsError`). O deploy monta o JSON certo quando deriva; um `SPA_ORIGINS` escrito à mão
  depende da forma.

- **Anexo — o B7 trocou o vazio pelo padrão, e o teste congela o padrão (leitura do `test_billing_checkout.py`,
  2026-12-06)**: `test_default_cors_origins_is_never_empty` (`:241`) afirma que o padrão entregue é
  `["http://localhost:5173", "http://localhost:4173"]`. Em produção sem `P3D_CORS_ORIGINS`, a `back_url` vira
  `http://localhost:5173/conta?checkout=retorno` — o defeito do B7 (pagador mandado a uma página em branco no próprio
  celular), agora pelo padrão. A docstring do `_back_url` (`api/billing.py:185–187`) chama o caso de "inalcançável em
  operação normal". O L1 recusa URL do MP falsa em produção; não há o equivalente para o endereço de volta (liga com o
  TB-07a).

#### TB-07c — Variável com erro de digitação some em silêncio · ANALISAR · PRIORIZADO

- `extra="ignore"`: medido, `P3D_MP_WEBHOOK_SECRT=x` foi aceito e o segredo ficou `None`. O webhook falha fechado
  (seguro), mas nada diz por quê. Dá para avisar no boot sobre `P3D_*` desconhecida sem derrubar o app.

#### TB-07d — `region` é campo morto · ANALISAR · PRIORIZADO (baixo)

- O deploy passa `P3D_REGION` (`deploy.yml:64`); nada em `app/`, `scripts/` ou `tests/` lê o valor.

#### TB-07e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- O `model_validator` está no meio dos campos (`:58–66`).
- Os IDs de plano são `SecretStr` sem ser segredo (vão na URL pública do checkout do MP).
- `mp_timeout_seconds=-1` é aceito (falta `gt=0`).
- A trava de `prod` compara o texto exato: `https://api.mercadopago.com/` (com barra) derruba o boot, e a mensagem
  não diz que o motivo é a barra. Erra para o lado seguro.
- A docstring de `_play_flag_is_strict` está em português sem acentos ("NAO", "ninguem"); o arquivo mistura EN e
  PT; as 11 linhas de justificativa iriam para documento pela regra `@doc`.
- O `.env` é procurado na pasta de onde o app roda (raiz ou `backend/` leem arquivos diferentes). Hoje não há `.env`
  em `backend/`.

**Decisão do dono (2026-12-08)** — como sugerido:
- **07a · OBRIGATÓRIA · PRIORIZADO · antes do primeiro deploy**: em `prod` a subida exige banco explícito e não
  `localhost`, projeto do Firebase, origens de CORS explícitas em `https` e cobrança completa (TB-06c); faltando
  algo, cai com a lista inteira do que falta de uma vez; e faz um `SELECT 1` com tempo limite (TB-22) — banco
  inalcançável não sobe.
- **07b · PRIORIZADO**: variável própria para o endereço público do app (volta do pagador), separada do CORS;
  obrigatória em `prod`, `https` e não `localhost`; `test_default_cors_origins_is_never_empty` passa a afirmar a
  regra, não o padrão; CORS aceita lista separada por vírgula.
- **07c · PRIORIZADO**: na subida, aviso no log listando toda `P3D_*` desconhecida (sem derrubar o app).
- **07d · PRIORIZADO (baixo)**: `region` sai do `settings` e do deploy (volta só com quem a leia, p.ex. ARQ-05).
- **07e · PRIORIZADO (baixo)**: validador depois dos campos; IDs de plano como texto comum; `mp_timeout_seconds` com
  `gt=0`; trava do MP normaliza a barra final (ou diz que o motivo é ela); acentos; justificativas via `@doc`; `.env`
  num caminho fixo.


### TB-08 — `backend/app/auth.py`: quem é o usuário · PRIORIZADO

**Origem**: leitura do `auth.py` (95 linhas), conferido contra `settings.py`, `api/fee_catalog.py`, `api/billing.py`,
`entitlement/__init__.py` e `apps/web/src/shared/api/transport.ts`. **Executado** em memória com um token montado à
mão (script fora do repositório, 2026-12-03; registrado em 2026-12-05).

**Como está** (para não redescobrir):
- `Claims` (`uid`, `email`, `name`) tipado; `init_firebase` inicia uma vez (global `_app`), copia o host do emulador
  para `os.environ` e não inicia nada sem projeto nem emulador; `verify_id_token` roda o SDK em thread e mapeia
  expirado → `TOKEN_EXPIRED`, inválido → `UNAUTHENTICATED` (401); `current_claims` lê `Authorization: Bearer …`.
- **Elogio**: curto; a fronteira do Princípio IV num lugar só; SDK bloqueante fora do loop; `Claims` tipado trocou
  um dicionário solto; o log diz o motivo da recusa e nunca o token.

#### TB-08a — Uma variável a mais em produção desliga a verificação de assinatura · OBRIGATÓRIA · PRIORIZADO · antes do primeiro deploy

- Medido: `Settings(app_env="prod", firebase_auth_emulator_host="localhost:9099")` é aceito; `init_firebase` grava
  `FIREBASE_AUTH_EMULATOR_HOST` no processo; um token **forjado, sem assinatura** (`alg: none`), com o `uid` de outra
  pessoa, foi **aceito** (`uid: vitima-uid`).
- É o comportamento documentado do `firebase-admin` no modo emulador. Não está aberto hoje (o deploy não passa a
  variável), mas não há trava: o `settings` trava o endereço do MP em `prod` e não trava isto. Recusar o boot com
  emulador fora de `dev` fecha a porta.

#### TB-08b — Configuração errada aparece como "sessão expirada" · ANALISAR · PRIORIZADO

- Sem `firebase_project_id` (TB-07a), todo token dá 401 `UNAUTHENTICATED "Invalid token"` (medido). A causa real é um
  `ValueError` de "Firebase não iniciado", que o `except` largo (`:79–83`) junta com token ruim.
- No frontend, `UNAUTHENTICATED` liga o aviso "Entrar de novo" (`transport.ts:171`): o vendedor entra de novo e cai
  no mesmo 401. O log só mostra `exc_type: ValueError`.

#### TB-08c — A revogação nunca é conferida · ANALISAR · PRIORIZADO

- `RevokedIdTokenError` (`:81`) só existe com `verify_id_token(…, check_revoked=True)`, que o código não usa: o ramo é
  morto, e conta desativada ou sessão revogada vale até o token expirar (até 1h).
- Pode ser a escolha certa (cada conferência custa uma chamada ao Google); falta escrevê-la, e o `except` sugere o
  contrário.

#### TB-08d — Falha ao baixar os certificados do Google vira "sem conexão" · ANALISAR · PRIORIZADO

- `CertificateFetchError` não é capturado → 500 inesperado → sem CORS (TB-06a) → "Esta ação precisa de conexão."

#### TB-08e — A docstring corrigida está errada de novo · ANALISAR · PRIORIZADO (baixo)

- Diz que `/api/v1/fee-catalog` usa `current_claims` "diretamente"; não usa (o próprio `fee_catalog.py:4` diz que é
  público). A lista omite `price-observations` e as quatro rotas de cobrança com `current_claims`. Terceira versão
  de uma lista escrita à mão, que a própria docstring conta ter apodrecido antes.

#### TB-08f — O contrato não declara a autenticação · ANALISAR · PRIORIZADO

- Medido: não há `securitySchemes`; `authorization` aparece em cada operação como cabeçalho comum e **opcional**
  (`Header(default=None)`). O contrato não diz que a rota exige token; o Swagger não tem botão de login.

#### TB-08g — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `bearer` em minúsculas dá 401 (medido); a norma trata o nome do esquema sem diferença de maiúsculas.
- `_app` global inicia uma vez: o primeiro `Settings` vence pelo processo inteiro (classe do TB-06b).
- `init_firebase` altera `os.environ` (estado global do processo).
- A docstring de `Claims` tem 9 linhas para 3 campos.

**Decisão do dono (2026-12-08)** — como sugerido:
- **08a · OBRIGATÓRIA · PRIORIZADO · antes do primeiro deploy**: fora de `dev`, a subida recusa o emulador (pela
  configuração E pela `FIREBASE_AUTH_EMULATOR_HOST` do processo); um teste prova a recusa; o `seguranca` revisa.
- **08b · PRIORIZADO**: configuração/Firebase não iniciado deixa de virar 401: vira 503 com código próprio ("portaria
  indisponível") e log de erro; o frontend mostra "serviço indisponível", não "Entrar de novo". Crachá ruim segue 401.
- **08c · PRIORIZADO**: decisão escrita num DEC — revogação NÃO é conferida em geral (tolerância de até 1 h); é
  conferida (`check_revoked=True`) só nas ações sensíveis: pagar, cancelar assinatura e apagar a conta; o ramo morto
  sai do `except` geral.
- **08d · PRIORIZADO**: `CertificateFetchError` vira o mesmo 503 do 08b.
- **08e · PRIORIZADO (baixo)**: a lista de rotas sai da docstring; ela aponta a auditoria automática de rotas (TB-58).
- **08f · PRIORIZADO**: esquema `Bearer` declarado no contrato (sem trocar o envelope do 401), cliente regenerado na
  mesma mudança.
- **08g · PRIORIZADO (baixo)**: esquema `Bearer` sem diferença de caixa; o `_app` global e o `os.environ` resolvidos
  junto do TB-06b; docstring do `Claims` enxuta.


### TB-09 — `backend/app/errors.py`: o formato de erro da API · PRIORIZADO

**Origem**: leitura do `errors.py` (171 linhas), conferido contra `main.py`, `api/billing.py` e as chamadas de
`ErrorCode` em `app/`. **Executado** em memória (script fora do repositório, 2026-12-05).

**Como está** (para não redescobrir):
- `ErrorCode` com 8 códigos (fonte única, vira tipo TS pelo Orval); envelope `{"error": {code, message, details?,
  correlationId}}` em camelCase; constantes `AUTH/INTERNAL/ENTITLEMENT/NOT_FOUND/VALIDATION_ERRORS` por rota;
  `AppError` (código + mensagem + status, padrão 400); quatro tratadores: `AppError`, validação (422),
  `HTTPException` do Starlette, exceção inesperada (500 com log e Sentry).
- **Elogio**: um formato só para todo erro; códigos com fonte única tipada até o frontend; o 500 não vaza nada de
  dentro e o `correlationId` liga ao log; a validação devolve campo e regra, nunca o valor enviado.

#### TB-09a — O contrato promete um 400 que a API não devolve mais · ANALISAR · PRIORIZADO

- `VALIDATION_ERRORS` declara `400 "Malformed request body (unparseable)"`; os comentários de `:85–86` e `:148–149`
  dizem que JSON quebrado dá 400.
- Medido: JSON quebrado dá **422** `VALIDATION_ERROR` (`field: "body.1"`, `constraint: "JSON decode error"`) — o
  FastAPI atual trata como validação. As **19 rotas** com `VALIDATION_ERRORS` publicam um 400 inalcançável: a
  resposta fantasma que o A21 existe para tirar do contrato.

#### TB-09b — Qualquer outro erro HTTP sai com o código `INTERNAL` · ANALISAR · PRIORIZADO

- O tratador do Starlette (`:146–157`) só distingue 404 e 400. Medido: `DELETE /health` → **405** com
  `code: "INTERNAL"`. O frontend traduz pelo código: "erro interno" para um pedido mal feito (vale para 413, 415…).

#### TB-09c — `FORBIDDEN` é um código fantasma · ANALISAR · PRIORIZADO (baixo)

- Nenhum ponto de `app/` lança `ErrorCode.FORBIDDEN`; ele está no contrato, no tipo TS e no mapa de mensagens do
  frontend. O comentário do próprio enum (`:37–39`) condena códigos que "would be phantoms".

#### TB-09d — Nada amarra o código ao status · ANALISAR · PRIORIZADO

- `AppError` tem 400 como padrão para qualquer código; cada chamada escolhe os dois à mão.
- O 409 de assinatura duplicada reusa `VALIDATION_ERROR` (decisão registrada, T013); pelo código, o frontend recebe
  a mensagem de validação — só o status diferencia.

#### TB-09e — Origem do TB-06a · ANALISAR · PRIORIZADO (junto do TB-06a/b)

- `@app.exception_handler(Exception)` (`:159`) é encaixado pelo Starlette no `ServerErrorMiddleware`, por fora do
  CORS. A correção do TB-06a passa por aqui.
- No mesmo tratador, `get_settings().sentry_dsn` (`:166`) é a classe do TB-06b; e a checagem parece redundante (o
  SDK ignora `capture_exception` sem `init`). Lido, não medido: a contagem de eventos do Sentry em memória não foi
  conclusiva.

#### TB-09f — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `HTTP_422_UNPROCESSABLE_ENTITY` (`:142`) obsoleto: medido, o Starlette avisa para usar
  `HTTP_422_UNPROCESSABLE_CONTENT`.
- Os comentários do `ErrorCode` (`:37–46`) são decisões de 4–6 linhas por código, EN e PT; iriam para documento pela
  regra `@doc`.
- `message` sai em inglês no fio (hoje não dói: o frontend traduz pelo código).

**Decisão do dono (2026-12-08)** — como sugerido:
- **09a · PRIORIZADO**: o 400 "Malformed request body" sai de `VALIDATION_ERRORS` e dos comentários; um teste manda
  JSON quebrado e afirma o 422 (pega mudança futura da FastAPI); cliente regenerado.
- **09b · PRIORIZADO**: todo 4xx do Starlette vira um código de "pedido inválido"; só 5xx vira `INTERNAL`; teste de
  405 e 413.
- **09c · PRIORIZADO (baixo)**: `FORBIDDEN` sai do enum, do contrato, do tipo TS e do mapa de mensagens; um teste
  garante que todo código do enum é lançado por alguém (família do TF-40a).
- **09d · PRIORIZADO**: tabela única código → status, e o `AppError` deriva o status do código; o conflito (409)
  ganha código e mensagem próprios (com o TB-45).
- **09e · PRIORIZADO (junto do TB-06a/b)**: o tratador de `Exception` é corrigido na mudança do TB-06a; a leitura
  global de `sentry_dsn` sai com o TB-06b; a checagem do Sentry é medida e sai se for redundante.
- **09f · PRIORIZADO (baixo)**: `HTTP_422_UNPROCESSABLE_CONTENT`; decisões dos códigos via `@doc`; `message` em inglês
  fica (o frontend traduz pelo código).


### TB-10 — `backend/app/observability.py`: logs e Sentry · PRIORIZADO · → ARQUITETURA (ARQ-05)

**Origem**: leitura do `observability.py` (126 linhas), conferido contra `docs/observability.md`, `errors.py`,
`backend/Dockerfile` e as 27 chamadas de log de `app/`. Linhas de log **medidas** na execução em memória do TB-06.

**Como está** (para não redescobrir):
- structlog em JSON (`ts`, `level`, `event`, exceção formatada); Sentry só com DSN (`traces_sample_rate=0.0`);
  middleware `http` com uma linha por requisição (`correlationId`, `service`, `route` pelo padrão da rota, `status`,
  `latencyMs`, `errorCode`, `releaseSha`, `excType`, `excMessage`); `CorrelationIdMiddleware` por fora dele.
- **Elogio**: uma linha por requisição amarrada ao mesmo `correlationId` do envelope e do cabeçalho; padrão de rota
  em vez do caminho com UUID; a docstring foi corrigida quando prometia um `userUid` inexistente.

#### TB-10a — O `errorCode` da linha de log só aparece em erro não previsto · ANALISAR · PRIORIZADO · (ARQ-05)

- `docs/observability.md:17` promete "the wire `ErrorCode` when the request failed". Medido: 401, 404 e o 500 de
  `AppError` saem com `errorCode: null`; só a exceção inesperada preenche (`INTERNAL`).
- Não dá para filtrar o log por `ENTITLEMENT_REQUIRED` ou `BILLING_UNAVAILABLE` — os erros de negócio.

#### TB-10b — Quase nenhum log carrega o `correlationId` · ANALISAR · PRIORIZADO · (ARQ-05)

- `merge_contextvars` configurado, nenhum `bind_contextvars` no código. Das 27 chamadas de log de `app/`, só duas
  levam o id, com nomes diferentes (`correlationId` na linha de requisição, `correlation_id` no `unhandled_error`).
- Medido: `auth_rejected` sai sem id. As 14 linhas de `billing/signature.py` e `billing/grant_writer.py` (webhook e
  concessão) não se ligam à requisição; o passo 2 do runbook (`jsonPayload.correlationId="<id>"`) só acha a linha de
  requisição.

- **Exemplo concreto (`billing/signature.py`, 2026-12-05)**: as recusas de assinatura do webhook (evento de segurança)
  saem como `info` e sem `correlationId` — um 401 em série não se destacaria de nada.

#### TB-10c — A correção da docstring não chegou ao documento · ANALISAR · PRIORIZADO (baixo) · (ARQ-05)

- A docstring (`:8–13`) diz que ela "and docs/observability.md's example" foram corrigidos; o documento ainda mostra
  `"userUid": null` (`docs/observability.md:11`).
- **Nota (2026-12-08, ADR-0038 Accepted)**: o `docs/observability.md` ganhou um aviso de defasagem que aponta ao
  ADR-0038; a reescrita como "como ler" fica na F5 desse ADR.

#### TB-10d — No Cloud Run, todo log deve sair sem gravidade · ANALISAR · PRIORIZADO · (ARQ-05; conferir no 1º deploy)

- O JSON usa `level`; o Cloud Logging lê `severity`. Sem ele, até o `unhandled_error` deve entrar como `DEFAULT`, e
  `severity>=ERROR` não acha nada. O texto vai em `event`; o Cloud Logging procura `message`.

#### TB-10e — A mensagem da exceção vai para o log em nível `info` · OBRIGATÓRIA · PRIORIZADO · antes do primeiro deploy (LGPD)

- `excMessage=str(exc)` (`:83`) grava o texto cru; exceção de banco ou de biblioteca pode trazer parâmetros, e-mail
  ou dado de pagamento. O traceback já sai no `unhandled_error`; aqui o tipo basta.
- **Refinado (2026-12-08, ADR-0038, parecer do `seguranca` item 5, aceito pelo dono)**: nenhuma mensagem de exceção
  vai ao log **nem ao Sentry**. Vão só tipo, quadros (arquivo, linha, função), `sqlstate` e `constraintName`. O DETAIL do
  Postgres traz a linha inteira, e o `hide_parameters` não o cobre. O traceback leva os quadros, sem a linha da mensagem.

#### TB-10f — Dois formatos de log por requisição · ANALISAR · PRIORIZADO · (ARQ-05)

- O `CMD` do Dockerfile não passa `--no-access-log`; uvicorn, SQLAlchemy e Alembic escrevem pelo `logging` padrão,
  em texto. No Cloud Run: duas linhas por requisição, em formatos diferentes.
- **Elevado a LGPD (2026-12-08, ADR-0038, achado 15 do `seguranca`) · OBRIGATÓRIA antes do primeiro deploy**: o access
  log do uvicorn 0.49 grava o path **com a query** (`?q=`) e o endereço do cliente. `--no-access-log` passa a ser
  exigido por uma guarda que lê o `CMD` do Dockerfile (canário, item 13e).

#### TB-10g — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `@app.middleware("http")` usa `BaseHTTPMiddleware`, que o Starlette desaconselha (contextvars, respostas em fluxo).
- Cada sondagem do `/health` gera uma linha `info`.
- `structlog.configure` e `sentry_sdk.init` reconfiguram o processo a cada `create_app` (os testes criam dezenas;
  classe do TB-06b).
- `traces_sample_rate=0.0` fixo no código.
- 7 linhas de história na docstring ("Onda 7 correction") — papel do git.

**Decisão do dono (2026-12-08)** — como sugerido, mais a ideia do dono que virou complemento do ARQ-05 ("logar todos
os passos de toda requisição"; README §ARQ-05):
- **10a · PRIORIZADO · (ARQ-05)**: todo tratador grava o `errorCode` na linha da requisição (erros de negócio
  filtráveis).
- **10b · PRIORIZADO · (ARQ-05)**: ids (`requestId`, `sessionId`, `userRef`) presos no contexto no começo da
  requisição — toda linha os leva sem disciplina de quem escreve; um nome só; recusas de assinatura do webhook em
  `warning`.
- **10c · PRIORIZADO (baixo) · (ARQ-05 item 5)**: `docs/observability.md` reescrito como "como ler".
- **10d · PRIORIZADO · (ARQ-05 item 3)**: `severity` e `message` nos nomes que o Cloud Logging lê; conferir no 1º
  deploy.
- **10e · OBRIGATÓRIA · PRIORIZADO · antes do primeiro deploy (LGPD)**: a linha de requisição leva só o tipo da
  exceção (traceback só no log de erro); coberto pelo teste "log como contrato, sem PII" (ARQ-05 item 6); `seguranca`
  revisa.
- **10f · PRIORIZADO · (ARQ-05)**: todo log do processo (uvicorn, SQLAlchemy, Alembic) sai no mesmo JSON; o access log
  duplicado do uvicorn desligado.
- **10g · PRIORIZADO (baixo)**: middleware ASGI puro (com o TB-06a); configuração uma vez (TB-06b); taxa de tracing
  pelo ARQ-05 item 7; história da docstring sai. O `/health` **continua logado** (regra do dono: logar tudo), com marca
  de sondagem para filtrar.


### TB-11 — `backend/app/validation.py`: os validadores de dinheiro · PRIORIZADO

**Origem**: leitura do `validation.py` (156 linhas), conferido contra `models/base.py`, `models/snapshot.py` e os
routers que o importam. Os validadores foram **executados** com documentos de borda (script fora do repositório,
2026-12-05).

**Como está** (para não redescobrir):
- 7 tetos `CEIL_*`, um por tipo `Numeric` — **conferidos** contra `models/base.py:49–55`, todos batem; `CEIL_CONFIG_LEAF`
  (maior, para o `config` do cenário) e `CEIL_QUANTITY` (`int4`); `MAX_QUOTE_VALIDITY_DAYS`/`MAX_UTC_OFFSET_MINUTES`.
- `money_scale_ok` (≤ 2 casas), `finite_non_negative` (finito, ≥ 0, abaixo do teto obrigatório), `reject_bad_leaves`
  (varre o JSONB: sem `float`, sem inteiro em posição de dinheiro, texto numérico finito e abaixo do teto).
- **Elogio**: nasceu para matar cinco cópias e é folha conferida pelo import-linter; teto sem padrão (cada chamada
  nomeia a coluna); varredura genérica, que não quebra com versão nova do `pricing-core`.

#### TB-11a — Um nome que parece número é recusado como se fosse dinheiro · OBRIGATÓRIA · PRIORIZADO

- A regra de `:147–155` não distingue preço de nome: todo texto que vira `Decimal` tem de caber no teto. Medido em
  `lines[].name` do documento do histórico (`CEIL_MONEY`):

  | Nome | Resultado |
  |---|---|
  | `"Vaso"`, `"2024"` | aceito |
  | `"12345678901"` (11 dígitos) | **recusado** |
  | `"7891234567890"` (EAN-13) | **recusado** (também no `config` do cenário, `CEIL_CONFIG_LEAF`) |
  | `"NaN"`, `"Inf"`, `"1e10"` | **recusado** |

- Efeito: quem nomeia a peça pelo código de barras ou SKU numérico não grava o orçamento no histórico (422); com 13+
  dígitos, também não salva a simulação. **A conferir**: o que o outbox do frontend faz com esse 422.

#### TB-11b — As cópias voltaram, na variante que o arquivo não tem · ANALISAR · PRIORIZADO · (ARQ-02)

- "Maior que zero e abaixo do teto" está à mão em quatro lugares: `api/filaments.py:88`, `api/printers.py:61`,
  `api/products.py:173` e `:200` (`v <= 0 or v >= CEIL_*`). O mesmo "consistente por sorte" que a docstring conta
  ter corrigido, na versão estritamente positiva.

#### TB-11c — Os limites do snapshot em três cópias, e o motivo dado não vale mais · ANALISAR · PRIORIZADO · (ARQ-02)

- 3650 e 840 estão aqui, nos `CHECK` de `models/snapshot.py:79,92` e nas mensagens de `api/history.py:276,278`.
- O modelo diz manter o literal porque "a model never imports from a validation/api module"; este arquivo é folha
  sem dependências, então o modelo poderia importá-lo sem ciclo. A regra não está escrita em lugar nenhum.

- **Evidência (`models/base.py`, 2026-12-05)**: `base.py:15` já importa `app.lib.name_norm` — outra folha sem
  dependências. Os modelos já importam folha; só não importam esta.

#### TB-11d — A escala recusa zero à direita · ANALISAR · PRIORIZADO (baixo)

- Medido: `money_scale_ok(Decimal("1.500"))` → `False` (vale 1,5 e cabe na coluna). Afeta `sellerFixedPrice` e
  `observedPrice`; não conferido se o frontend envia nesse formato.

#### TB-11e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- A varredura aceita dinheiro negativo (`"-5.00"`, medido) e `finite_non_negative` recusa: faz sentido (lucro pode ser
  negativo), mas a assimetria não está explicada.
- Docstring do módulo com 22 linhas de história da auditoria; cita `models.py`, que hoje é `models/base.py`.
- Mensagens dos `ValueError` em inglês, que chegam ao fio no `constraint`.

- **Conferido (2026-12-08, o "a conferir" do 11a)**: a outbox do frontend trata o 422 como `failed`
  (`apps/web/src/entities/history/outbox.ts:163`, `syncStateForStatus`) — recusa permanente, nunca tentada de novo. Um
  orçamento registrado offline com nome numérico nunca chega ao histórico.

**Decisão do dono (2026-12-08)** — como sugerido:
- **11a · OBRIGATÓRIA · PRIORIZADO**: a varredura passa a saber quais chaves são dinheiro, pela forma declarada do
  documento (fonte única — ARQ-03; família "forma do documento redigitada"); campo de texto nunca é conferido como
  número; um teste prova que SKU, EAN-13, `"NaN"` e `"1e10"` são aceitos como nome (histórico e `config` do
  cenário); o `failed` da outbox passa a mostrar o motivo (com o TF-35a).
- **11b · PRIORIZADO · (ARQ-02)**: a variante "estritamente positiva e abaixo do teto" entra no `validation.py`; os
  quatro lugares (`filaments`, `printers`, `products` ×2) passam a usá-la.
- **11c · PRIORIZADO · (ARQ-02)**: os modelos importam 3650/840 do `validation.py` (folha), as mensagens derivam dos
  mesmos valores; a regra "modelo só importa folha" vira contrato do import-linter.
- **11d · PRIORIZADO (baixo)**: a escala conta casas significativas (`1.500` = 1,50 passa).
- **11e · PRIORIZADO (baixo)**: a assimetria do negativo (lucro pode ser negativo) vai a um DEC; docstring enxuta e
  sem a referência a `models.py`.


### TB-12 — `backend/app/models/base.py`: a base comum dos modelos · PRIORIZADO (baixo)

**Origem**: leitura do `base.py` (63 linhas). O esquema das 12 tabelas foi **compilado** para o dialeto do Postgres
(script fora do repositório, 2026-12-05); escritas de `name_norm` buscadas em `app/api/`.

**Como está** (para não redescobrir):
- `NAMING_CONVENTION` (`ix`, `uq`, `ck`, `fk`, `pk`); `name_norm_default` (o `name_norm` nasce no INSERT a partir de
  `name`); 7 tipos `Numeric`; `Base` com a convenção; `uuid7_default`.
- **Elogio** (medido): 130 restrições e índices, nenhum nome repetido, o maior com 51 caracteres (limite do Postgres:
  63); os 7 tipos batem com os tetos de `validation.py`; `name_norm` estrutural no INSERT; toda renomeação passa por
  um helper só (`api/naming.py:91`).

#### TB-12a — A regra de nomes usa só a primeira coluna · ANALISAR · PRIORIZADO (baixo)

- `uq` e `ix` usam `column_0`. Hoje as 2 restrições únicas e os 8 índices de várias colunas têm nome à mão, então não
  morde; uma nova, sem nome, viraria `uq_<tabela>_owner_uid` e a segunda colidiria, com o erro só na migração. O
  SQLAlchemy tem `column_0N_name`.

#### TB-12b — Decisão na docstring de `name_norm_default` · ANALISAR · PRIORIZADO (baixo)

- 13 linhas (por que não há `onupdate`, sufixo "(2)", SAVEPOINT) que pela regra `@doc` iriam para o ADR-0033.
- Diz "sete sítios de escrita"; contados **4** pontos que gravam `name_norm`: `api/naming.py:91`,
  `api/catalog_resolver.py:157`, `api/filaments.py:122`, `api/printers.py:106`.

#### TB-12c — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `uuid7_default` só embrulha `uuid7()`; `default=uuid7` direto basta.
- "data-model §0.1" sem dizer de qual spec (a 007).

**Decisão do dono (2026-12-08)** — como sugerido:
- **12a · PRIORIZADO (baixo)**: `uq` e `ix` da `NAMING_CONVENTION` passam a `column_0N_name` (todas as colunas).
- **12b · PRIORIZADO (baixo)**: a explicação da docstring do `name_norm_default` vai ao ADR-0033 (fica a âncora
  `@doc`); sai a contagem "sete sítios" (regra do TF-27e).
- **12c · PRIORIZADO (baixo)**: `default=uuid7` direto; "data-model §0.1" passa a dizer a spec (007).


### TB-13 — `backend/app/models/__init__.py`: a porta do pacote de modelos · PRIORIZADO (baixo)

**Origem**: leitura do `__init__.py` (88 linhas); todo `from app.models import` buscado em `app/`, `alembic/`, `tests/`
e `scripts/`; histórico do arquivo (2026-12-05).

**Como está** (para não redescobrir):
- Até 31/08 tinha 1.067 linhas com todos os modelos; a Onda 5c (`129f35d8`) separou um módulo por agregado e deixou
  aqui a porta que reexporta 24 nomes, para nenhum chamador mudar.
- **Elogio**: separação limpa (um arquivo por agregado); o comentário de `:59–61` explica a dependência invisível de
  que importar `snapshot.py` é o que registra a trava de imutabilidade.

#### TB-13a — A docstring se contradiz · ANALISAR · PRIORIZADO (baixo)

- `:5` diz "Twelve tables across six epics" (certo, medido no TB-12); `:24–32` diz "Seven tables:" e descreve só E2 e
  E3 (texto anterior ao E4). O título (`:1`) é de julho ("E2 ADR-0013 + E3 migration 0002").
- O mapa de `:9–22` repete a estrutura de pastas — a parte que apodrece; a segunda metade já apodreceu.

#### TB-13b — Quase metade das reexportações não tem usuário · ANALISAR · PRIORIZADO (baixo)

- Pelo pacote, só se importam os 12 modelos e `Base` (`alembic/env.py`). Os 7 tipos, `NAMING_CONVENTION`,
  `name_norm_default`, `uuid7_default` e `SNAPSHOT_MUTABLE_COLUMNS` (**11 nomes**) não têm quem os importe daqui: os
  modelos vão direto a `models.base`, e `SNAPSHOT_MUTABLE_COLUMNS` só é usado dentro de `snapshot.py`.
- Cada nome aparece duas vezes (`import` e `__all__`): 48 linhas de lista para 24 nomes, 22 delas sem uso.

#### TB-13c — A trava de imutabilidade depende de alguém importar o pacote · ANALISAR · PRIORIZADO (baixo)

- O listener do ADR-0019 só existe se `app.models.snapshot` for importado. Hoje sempre é (env, routers, testes), mas
  nada no gate confere que a trava está registrada. Se `snapshot.py` tiver teste disso, este ponto cai.
- **Rebaixado (`models/snapshot.py`, 2026-12-05)**: a trava não depende só do import. O banco tem o gatilho
  `trg_snapshots_immutable` (migração 0003; reforçado na 0006 com `BEFORE DELETE` e a transição de anonimização). O
  listener do ORM é camada extra.

**Decisão do dono (2026-12-08)** — como sugerido:
- **13a · PRIORIZADO (baixo)**: a docstring diz só o que o pacote é; saem o mapa de pastas e as contagens (TF-27e).
- **13b · PRIORIZADO (baixo)**: a porta exporta só o usado (os 12 modelos e a `Base`); os 11 nomes sem usuário são
  importados de onde moram.
- **13c · PRIORIZADO (baixo)**: um teste confere que o listener de imutabilidade do ORM está registrado ao importar
  `app.models` (o gatilho do banco segue sendo a trava principal).


### TB-14 — `backend/app/models/account.py`: a conta e o livro de concessões · PRIORIZADO

**Origem**: leitura do `account.py` (67 linhas), conferido contra `alembic/versions/0001` e `0005`,
`billing/grant_writer.py`, `scripts/grant_premium.py`, `scripts/erase_account.py` e `tests/` (2026-12-05).

**Como está** (para não redescobrir):
- `Account`: `account_uid` (PK, criada no primeiro acesso), `email`, `currency` (`CHECK = 'BRL'`), `created_at`,
  `updated_at`, `last_seen_at`.
- `EntitlementGrant` (ADR-0012): `source` em `beta|comp|payment`, `granted_by`, `expires_at` (nulo = sem fim),
  `revoked_at/by`, `note`, `subscription_id` (E6). Premium = concessão não revogada e não vencida; revogar = `UPDATE`;
  conceder de novo = linha nova.
- **Elogio**: o arquivo mais limpo até aqui — docstrings curtas que dizem a regra inteira; o E6 estendeu o livro sem
  mexer na regra de leitura.

#### TB-14a — A regra que impede o "Premium para sempre" só existe no código · OBRIGATÓRIA · PRIORIZADO

- L2-N1: uma concessão `payment` sem `expires_at` é lida como Premium para sempre; o `grant_writer` se recusa a
  gravá-la (`billing/grant_writer.py:83–94`). O banco não sabe: não há `CHECK (source <> 'payment' OR (expires_at IS
  NOT NULL AND subscription_id IS NOT NULL))`.
- Um script, uma migração ou um escritor novo pode gravar a linha que o projeto existe para impedir. Sinal:
  `grant_writer.py:247` ainda consulta `expires_at IS NULL` em concessões `payment`.
- Contra o padrão do próprio projeto (estrutural em vez de disciplina: trigger no snapshot, default no `name_norm`).

- **Origem (`alembic/versions/0005`, 2026-12-05)**: a 0005 alargou `source` para `payment` (`0005:148–152`) em
  21/07; a regra L2-N1 veio em 24/07 (`1212a16`) e foi só para o código — nenhuma migração a levou ao banco.

#### TB-14b — "Append-only" é só promessa · ANALISAR · PRIORIZADO

- O snapshot tem trava no banco (ADR-0019); o livro, "fonte da verdade e trilha de auditoria", não tem: qualquer
  `UPDATE` e qualquer `DELETE` passam.
- `UPDATE`s legítimos hoje: revogação (`scripts/grant_premium.py:120`) e pseudonimização do `account_uid`
  (`scripts/erase_account.py`). Uma trava pode permitir só esses e recusar o resto (como `SNAPSHOT_MUTABLE_COLUMNS`).

- **Anexo — os testes editam o ledger para simular o tempo (leitura de `test_billing_{cancel,grace,refund}.py`,
  2026-12-06)**: `UPDATE entitlement_grants SET expires_at = ...` em `cancel` (`:240`), `grace` (`_expire_all`) e
  `refund` (`:242–249`) — funciona só porque não há trava. O `grace` já tropeçou nisso (`:296–299`: "a foto é tirada
  DEPOIS de envelhecer"). A trava proposta aqui quebraria esses testes: antes dela, um relógio injetável (`now` como
  parâmetro).

#### TB-14c — Os pares que andam juntos não são conferidos · ANALISAR · PRIORIZADO (baixo)

- Sem `CHECK` para `revoked_at`/`revoked_by` (os dois ou nenhum) nem para `expires_at > granted_at`.

#### TB-14d — Nada confere que o modelo bate com o banco · ANALISAR · PRIORIZADO

- Nenhum teste compara modelos e migrações (sem `compare_metadata`, `alembic check` ou `autogenerate` em `tests/`).
  Um `CHECK` declarado no modelo e esquecido na migração passa no gate. Vale para todos os modelos.

- **Mais um lugar onde a promessa está escrita (`alembic/versions/0004:68`)**: "The ORM __table_args__ mirrors
  these exactly" — verdadeiro hoje (conferido à mão em 2026-12-05: os 5 `CHECK` batem), conferido por ninguém.

- **Outra promessa (`alembic/versions/0005:143–144`)**: "drift-guard stability" — não existe guarda de divergência
  modelo × migração.

- **Confirmado em `tests/` (2026-12-05)**: nenhum `compare_metadata`, `alembic check` ou autogenerate em toda a pasta. Ver
  TB-54.

- **Os formatos conferidos à mão (`tests/test_migration_0008.py:68–79`, 2026-12-05)**: as 10 colunas de
  `price_observations`, os nomes dos CHECKs e os tipos repetidos num `set` — mais uma cópia do modelo, o que um
  `compare_metadata` faria sozinho. Ver TB-56a.

#### TB-14e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `updated_at` com `onupdate=func.now()` só vale pelo ORM; os `UPDATE` em SQL cru dos scripts não o atualizam.
- `granted_by` é texto livre, sem formato definido.
- `Account.email` é dado pessoal (o apagamento trata, no script).

**Decisão do dono (2026-12-08)** — como sugerido:
- **14a · OBRIGATÓRIA · PRIORIZADO**: migração nova com `CHECK (source <> 'payment' OR (expires_at IS NOT NULL AND
  subscription_id IS NOT NULL))`; antes, conferir que nenhuma linha existente a viola; um teste prova que o banco
  recusa a linha proibida.
- **14b · PRIORIZADO**, em dois passos: (1) a cobrança recebe o relógio como parâmetro (`now`) e os testes de
  `cancel`/`grace`/`refund` avançam o relógio em vez de editar o livro; (2) gatilho no banco que só permite a
  revogação e a pseudonimização do `account_uid` e recusa `DELETE` (como no snapshot).
- **14c · PRIORIZADO (baixo)**: `CHECK` de `revoked_at`/`revoked_by` (os dois ou nenhum) e `expires_at > granted_at`,
  na mesma migração do 14a.
- **14d · PRIORIZADO**: no gate, `alembic check` (colunas, tipos, índices, chaves) + um teste que compara as travas
  `CHECK` do banco real com as do modelo (o `alembic check` não as compara), ambos no banco de teste (TB-54); morrem
  as promessas de `0004:68`/`0005:143–144` e as cópias à mão do TB-56a.
- **14e · PRIORIZADO (baixo)**: `updated_at` por gatilho no banco; `granted_by` com formato definido e sem e-mail;
  o e-mail da conta julgado no TB-52.


### TB-15 — `backend/app/models/billing.py`: a assinatura e a caixa de entrada de eventos · PRIORIZADO

**Origem**: leitura do `billing.py` (122 linhas), conferido contra `billing/{checkout,grant_writer,subscription,
states}.py`, `billing/providers/mercadopago.py`, `tests/mp_stub/stub.py` e `tests/test_billing_{checkout,refund}.py`
(2026-12-05).

**Como está** (para não redescobrir):
- `Subscription`: espelho do MP só com referências (`provider`, `mp_preapproval_id` único, `plan_period`, `status` em
  `pending|authorized|grace|paused|cancelled`, `payer_ref`, `current_period_end`, `deleted_at`);
  `uq_subscriptions_one_active` (parcial) = no máximo uma aberta por conta.
- `BillingEvent`: inbox exactly-once (`event_key` único + `ON CONFLICT DO NOTHING`), `kind`, `mp_status`, `raw`
  podado, `processed_at`.
- **Elogio**: as duas garantias no banco, não na disciplina; nenhuma coluna de dinheiro ou cartão; `raw` passa por
  lista fechada de campos (`mercadopago.py:72–96`) — CPF, e-mail e dígitos do cartão ficam de fora.

#### TB-15a — Um checkout abandonado tranca a conta para sempre · OBRIGATÓRIA · PRIORIZADO

- Abrir o checkout cria uma assinatura `pending` (`checkout.py:84–92`), e `pending` conta como aberta
  (`states.py:41–46`). Fechar a página do MP sem pagar → todo checkout seguinte dá **409** (confirmado por
  `test_second_checkout_while_one_is_open_returns_409`).
- A docstring (`:38`, `:83`) promete limpar `pending` velhos por `deleted_at` ("stale-pending reaping"); **nenhum
  código grava `Subscription.deleted_at`** (busca em todo `app/`).
- Saída única: "cancelar" uma assinatura que nunca pagou (`subscription.py:132` aceita `pending`). **A conferir**: se a
  Conta oferece o botão para `pending`.

- **Origem (`alembic/versions/0005`, 2026-12-05)**: `pending` entra no índice "aberta" em `0005:109`.

- **Confirmado no frontend (`apps/web/src/features/billing/plan-view.ts:62–63`, `:83–85`, 2026-12-05)**: toda conta sem
  Premium ativo vai para "gratuito" (o `pending` "cai aqui de propósito"); o vendedor vê o botão de assinar e leva 409, e
  o "cancelar" não aparece (só para ativa ou em carência). Trancado e sem saída pela tela.

#### TB-15b — A chave de "evento único" ignora o status, e os testes não conseguem ver · OBRIGATÓRIA · PRIORIZADO (sem esperar o T002)

- `event_key` = só o id do pagamento (`mercadopago.py:236`); o `kind` sai do status (aprovado → `payment`, estornado →
  `refund`, recusado → `payment_failed`).
- O stub cria **id novo** a cada estado (`tests/mp_stub/stub.py:117,130`).
- **Se** o MP real mantém o id quando o pagamento muda de estado (aprovado → estornado; recusado → aprovado na nova
  tentativa), o segundo evento bate no `ON CONFLICT DO NOTHING` e some: estorno que não revoga, ou pagamento que não
  concede. Não confirmado — é o que o T002 (sandbox) mede. Chave `id + status` fecharia os dois casos.

- **Origem (`alembic/versions/0005`, 2026-12-05)**: a chave única é só `event_key` (`0005:133`).

- **Também na reconciliação (`billing/reconcile.py`, 2026-12-05)**: o estorno que a reconciliação vê traz o mesmo id do
  pagamento original; se o TB-15b se confirmar, ele bate no `ON CONFLICT` e some também por esse caminho.

- **Por que os testes não veem (`tests/mp_stub/stub.py:124–135`, 2026-12-05)**: o `refund_payment` do stub cria um
  pagamento **novo**, com id novo — codifica a hipótese otimista. Confirmado no T002, o caso real precisa entrar no stub.
  Ver TB-55a.

#### TB-15c — `grace` é derivado por nós, e a docstring diz que é espelho · ANALISAR · PRIORIZADO (baixo)

- `:36–37` e `:72`: "mirrored from the authoritative lookup, never derived". `grace` não é status do MP; quem grava é
  `grant_writer.py:183`, depois de uma recusa.

#### TB-15d — `payer_ref` guarda o e-mail · OBRIGATÓRIA · PRIORIZADO (LGPD, com o TB-52b)

- O comentário (`:74`) diz "MP's minimum payer identifier… Never a name/CPF/address"; o checkout grava o e-mail do
  vendedor (`checkout.py:91`) — o mesmo dado de `Account.email`, num campo que diz ser outra coisa.

- **Sobrevive à anonimização (`scripts/erase_account.py:146–151`, 2026-12-05)**: o `erase` só troca o `owner_uid` da
  assinatura; o e-mail em `payer_ref` fica. Ver TB-52b.

#### TB-15e — Pares sem `CHECK` · ANALISAR · PRIORIZADO (baixo)

- Assinatura `mercadopago` sem `mp_preapproval_id` é aceita (nenhum webhook a encontraria).
- `kind = 'cancel'` aceita qualquer `mp_status`.

#### TB-15f — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Docstrings de 15 e 10 linhas com códigos de spec (SEC-204, VR-701, SC-703…); decisões que iriam para o ADR-0023.
- `updated_at` só pelo ORM (TB-14e).

**Decisão do dono (2026-12-08)** — como sugerido:
- **15a · OBRIGATÓRIA · PRIORIZADO**: um checkout novo, havendo `pending`, substitui o pendente (cancela a
  pré-aprovação antiga no MP e abre outra); a reconciliação limpa os `pending` velhos (o "stale-pending reaping"
  prometido); a Conta mostra o estado "pagamento iniciado" com a opção de recomeçar (o `pending` deixa de cair em
  "gratuito" — `plan-view.ts`); o comportamento do MP com a pré-aprovação abandonada é confirmado no T002.
- **15b · OBRIGATÓRIA · PRIORIZADO (sem esperar o T002)**: `event_key` = id + status (seguro nas duas hipóteses; um
  reenvio real segue descartado); o stub passa a reproduzir os dois comportamentos (id mantido e id novo — TB-55a); o
  T002 confirma qual é o real; a reconciliação usa a mesma chave.
- **15c · PRIORIZADO (baixo)**: as docstrings passam a dizer que `grace` é derivado por nós (gravado pelo
  `grant_writer`), não espelho do MP.
- **15d · OBRIGATÓRIA · PRIORIZADO (LGPD, com o TB-52b)**: o e-mail é usado para abrir o checkout e não é guardado;
  `payer_ref` guarda o id do pagador no MP ou nada; migração limpa o que já foi gravado.
- **15e · PRIORIZADO (baixo)**: `CHECK` de `provider = 'mercadopago'` ⇒ `mp_preapproval_id` presente; `kind =
  'cancel'` com o conjunto de `mp_status` admitido.
- **15f · PRIORIZADO (baixo)**: decisões das docstrings ao ADR-0023 (âncora `@doc`); `updated_at` pelo TB-14e.


### TB-16 — `backend/app/models/catalog.py`: filamentos e impressoras · PRIORIZADO

**Origem**: leitura do `catalog.py` (125 linhas), conferido contra `models/{__init__,kit,product}.py` e
`api/{filaments,printers}.py` (2026-12-05).

**Como está** (para não redescobrir):
- `Filament`: `name`, `name_norm`, `material`, `cost_per_roll` (`MONEY_SETTLED`), `roll_weight_kg` (`QTY_KG`), datas,
  `deleted_at`. `Printer`: `name`, `name_norm`, `machine_value`, `machine_lifetime_hours`, `avg_power_kw`,
  `maintenance_reserve_per_hour` (padrão 0), datas, `deleted_at`.
- `CHECK` de nome não vazio, valores ≥ 0 (ou > 0), índice único parcial `(owner_uid, name_norm) WHERE deleted_at IS
  NULL`.
- **Elogio**: tipos certos e `CHECK` que repetem no banco o que a API valida; índice parcial libera o nome de item
  apagado; a docstring diz por que o desperdício não volta.

#### TB-16a — Dois `CHECK` deixam passar `NaN`, justo nos divisores do cálculo · OBRIGATÓRIA · PRIORIZADO · escalada ao opus (domínio de preço)

- O projeto diz ter fechado o furo do `NaN` com `<> 'NaN'::numeric` (`models/__init__.py:29–30`), e quatro colunas
  daqui têm a guarda. `roll_weight_kg > 0` (`:39`) e `machine_lifetime_hours > 0` (`:83`) não têm: no Postgres `NaN`
  é maior que qualquer número, então `NaN > 0` é verdadeiro.
- A API barra antes (`api/filaments.py:88`, `api/printers.py:61`, `is_finite`); o banco, última defesa, não.
- São os divisores: custo por grama = custo do rolo ÷ peso; depreciação = valor ÷ vida útil.

- **Evidência (`models/product.py`, 2026-12-05)**: o furo foi copiado para a cópia que o produto guarda —
  `filament_roll_weight_kg > 0` (`product.py:110`) e `printer_machine_lifetime_hours > 0` (`:119`), sem `<> 'NaN'`.

- **Evidência (`models/kit.py`, 2026-12-05)**: terceira cópia — `bom_lines.filament_roll_weight_kg > 0`
  (`kit.py:160`) e `printer_machine_lifetime_hours > 0` (`:169`). Total: **6 colunas em 3 tabelas**.

- **Origem e forma de corrigir (`alembic/versions/0001`, 2026-12-05)**: os quatro `> 0` nasceram no *autogenerate*
  da 0001 (`:121`, `:169`, `:318`, `:327`) e a 0002 os copiou para `bom_lines`. Corrigir exige migração nova
  (`DROP` + `ADD CONSTRAINT`), e o `ADD` valida as linhas existentes: se já houver `NaN` gravado, a migração falha.

#### TB-16b — Metade de cada classe é cópia · ANALISAR · PRIORIZADO · (ARQ-02)

- `id`, `owner_uid`, `name`, `name_norm`, `created_at`, `updated_at`, `deleted_at`, o `CHECK` de nome e o índice único
  parcial se repetem igual em `Filament` e `Printer` (e, pelos imports, em `Product` e `Bom`).
- O comentário de 3 linhas do `name_norm` aparece 4 vezes (`catalog.py:58–60`, `:109–111`, `kit.py:70`,
  `product.py:160`); o do índice, 2 vezes aqui (`:40–41`, `:91–92`).
- Uma base comum ("item de catálogo da conta") deixaria cada tabela só com os campos de negócio (~25 linhas a menos
  por tabela) e uma regra nova de catálogo num lugar só.

#### TB-16c — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `material` aceita vazio ou só espaços (sem o `CHECK` de `name`).
  **E a API também (`api/filaments.py:57`, 2026-12-05)**: sem `strip` nem checagem; `"   "` é gravado e exibido.
- `name` sem tamanho máximo no banco (`name_norm` é cortado em 200); conferir o limite da API em `api/filaments.py`.
  **Respondido (2026-12-05)**: é decisão — o limite de 120 vale só nas escritas novas (`api/naming.py:38–40`, Adendo
  27/08 §3), porque um `CHECK` invalidaria nomes antigos.
- A docstring do `Filament` conta a história do campo removido; "nunca volta" é decisão do ADR-0026.
- O comentário do índice justifica decisão já registrada no ADR-0033 §4.

**Decisão do dono (2026-12-08)** — como sugerido:
- **16a · OBRIGATÓRIA · PRIORIZADO · escalada ao opus (mudança de esquema no domínio de preço, regra do projeto)**:
  migração nova refaz as 6 travas (`filaments.roll_weight_kg`, `printers.machine_lifetime_hours` e as cópias em
  `products` e `bom_lines`) com `<> 'NaN'::numeric`; antes, uma consulta confere se já há `NaN` gravado (o `ADD
  CONSTRAINT` falharia); medir no banco de teste o `NaN > 0` antes e depois. Anti-recorrência: teste genérico que,
  para TODA coluna numérica com `CHECK`, tenta gravar `NaN` e exige recusa.
- **16b · PRIORIZADO · (ARQ-02)**: base comum "item de catálogo da conta" (id, dono, `name`, `name_norm`, datas, trava
  do nome, índice único parcial) para `Filament`, `Printer`, `Product` e `Bom`; prova de que o banco não muda: o
  `alembic check` do TB-14d dá diferença zero.
- **16c · PRIORIZADO (baixo)**: `material` com `strip` e não vazio na API e no banco; docstrings de história viram
  âncora `@doc` (ADR-0026, ADR-0033 §4); o nome sem limite no banco segue a decisão registrada (Adendo 27/08 §3).


### TB-17 — `backend/app/models/product.py`: a peça · PRIORIZADO · → ARQUITETURA (ARQ-07)

**Origem**: leitura do `product.py` (225 linhas), conferido contra `api/filaments.py:214–238`,
`api/catalog_resolver.py`, `scripts/erase_account.py` e a contagem de `CHECK` em `models/` (2026-12-05).

**Como está** (para não redescobrir):
- Nenhuma coluna de preço calculado (preço recalculado no cliente); o único dinheiro é `seller_fixed_price` (declarado)
  + `seller_fixed_at` (carimbo do servidor).
- 19 restrições: nome, entradas ≥ 0 sem `NaN`, "link **ou** cópia completa" para filamento e impressora, índice único
  parcial do nome. Entradas da peça + JSONB `channels`/`other_costs`; `filament_id`/`printer_id` (FK `ON DELETE SET
  NULL`, que só dispara no apagamento da conta) + as cópias `filament_*`/`printer_*`.
- Degradação: apagar um filamento copia os valores para todo produto que o referencia e zera o link, na mesma
  transação (`api/filaments.py:225–237`).
- **Elogio**: "não guardo preço calculado" é verificável por ausência; "link ou cópia" torna impossível produto sem
  custo; o prefixo `seller_` faz o uso errado soar errado.

#### TB-17a — 35 `CHECK` à mão no mesmo molde, e fugir do molde é a causa do TB-16a · ANALISAR · PRIORIZADO · (ARQ-02)

- `col >= 0 AND col <> 'NaN'::numeric` escrito 15 vezes aqui e 35 em `models/` (`catalog` 4, `kit` 14, `product` 15,
  `observation` 1, `snapshot` 1). Os `CHECK` são 100 das 225 linhas.
- As quatro colunas furadas do TB-16a são as que fugiram do molde (`> 0` à mão). Uma função de dois casos
  (`nao_negativo(col)`, `positivo(col)`) geraria cada `CHECK` numa linha, com o `NaN` incluído.

#### TB-17b — Preço fixado e data não andam juntos no banco · ANALISAR · PRIORIZADO (baixo)

- Nada impede `seller_fixed_price` sem `seller_fixed_at` ou o contrário; o carimbo do servidor (`:215–216`) é disciplina.

#### TB-17c — `channels` e `other_costs` aceitam qualquer forma · ANALISAR · PRIORIZADO (com o TF-27a/TB-35a)

- `list[dict[str, object]]` (`:187–192`), sem `CHECK` de forma. Quem decide o que entra é o modelo Pydantic da API.

#### TB-17d — Uma coluna nova de filamento vive em três lugares · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (ARQ-07, opus)

- `Filament`, a cópia `filament_*` daqui e a lista copiada no apagamento (`api/filaments.py:231–234`); idem para a
  impressora. Nada liga os três.

- **Ampliado (`models/kit.py`, 2026-12-05)**: são pelo menos **6 lugares** — `Filament`/`Printer`; a cópia em
  `Product`; a lista do apagamento (`api/filaments.py:231–234` e a da impressora); `BomLine` (todas as entradas de
  novo, 16 `CHECK`); `api/boms.py:473–496` (16 `degraded_or`); `api/scenarios.py:312–329` (as mesmas 16). Esquecer
  um faz o campo sumir em silêncio num caminho só. Um tipo único de "entradas da peça" fecharia isso.

- **Mais dois (`api/catalog_resolver.py`)**: `apply_product` (`:174–202`) e `product_to_out` (`:89–114`) repetem os
  campos do filamento e da impressora — **8 lugares** no total.

- **Nos testes (2026-12-05)**: `PIECE` (`"printGrams": "100.000"`, …), `FILAMENT` e `PRINTER` copiados em 7 arquivos de
  `tests/` cada — um campo novo de entrada de preço exige editar todas. Ver TB-60b.

#### TB-17e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Docstring de 23 linhas PT/EN que repete o ADR-0033 §1; comentários de decisão em `:90–92` e `:133–135`.
- As 7 colunas comuns do TB-16b também estão aqui.

**Decisão do dono (2026-12-08)** — como sugerido, e o 17d elevado a regra de arquitetura (**ARQ-07**, README):
- **17a · PRIORIZADO · (ARQ-02)**: duas funções (`nao_negativo(col)`, `positivo(col)`) geram cada `CHECK` numa linha
  com o `NaN` embutido; na mesma mudança do TB-16a (opus); prova pelo teste de travas do TB-14d.
- **17b · PRIORIZADO (baixo)**: `CHECK` "os dois ou nenhum" para `seller_fixed_price`/`seller_fixed_at`.
- **17c · PRIORIZADO (com o TF-27a/TB-35a)**: forma de `channels`/`other_costs` de uma fonte só (ARQ-03); o banco confere
  só o mínimo (é lista).
- **17d · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (ARQ-07) · opus**: regra do dono — "o valor tem que estar em apenas
  um lugar e, a partir dele, os outros lugares o reutilizam, como uma chave estrangeira"; os relacionamentos entre
  entidades (catálogo, produto, kit, simulação…) precisam estar definidos. Os 8 lugares das entradas de filamento e
  impressora deixam de existir como cópias; o desenho e o que ele muda nos ADRs aceitos estão no ARQ-07.
- **17e · PRIORIZADO (baixo)**: docstring e comentários de decisão viram âncora `@doc` (ADR-0033 §1); colunas comuns
  pela base do TB-16b.


### TB-18 — `backend/app/models/kit.py`: o kit e suas linhas · PRIORIZADO · → ARQUITETURA (ARQ-07)

**Origem**: leitura do `kit.py` (248 linhas), conferido contra `models/product.py`, `api/boms.py`,
`api/scenarios.py` e `api/catalog_resolver.py:261` (2026-12-05).

**Como está** (para não redescobrir):
- `Bom`: `name`, `name_norm`, datas, `deleted_at` — sem coluna de preço (o cliente recalcula com `computeBom`).
- `BomLine`: `position`, `quantity`, `product_id` (link vivo) + cópia completa das entradas da peça e do
  filamento/impressora + `channels`/`other_costs`, 18 `CHECK`. Toda linha nasce com `product_id`; a cópia é reescrita
  do produto vivo a cada gravação do kit; produto apagado → a leitura usa a cópia (ADR-0017, D6 na leitura).
- **Elogio**: "kit não guarda preço" verificável por ausência; linha em branco irrepresentável no banco; a linha não
  tem `owner_uid` (a posse vem só do kit); `quantity >= 0` com o porquê em uma linha.

#### TB-18a — O `CHECK` da linha exige menos que o do produto · ANALISAR · PRIORIZADO · (resolvido pelo ARQ-07)

- `products.printer_link_or_snapshot` exige os 4 campos da impressora; `bom_lines.link_or_snapshot` (`:185–192`)
  exige só valor e vida útil — não exige tarifa, potência nem manutenção.
- Na leitura, o que faltar vira **zero** (`degraded_or(..., "0")`, `api/boms.py:491,496`): linha sem tarifa calcularia
  energia de graça, sem aviso. Hoje não acontece (toda gravação copia do produto, que exige os campos); o banco
  aceita o estado que o cálculo trataria em silêncio.

#### TB-18b — Dois índices sobram · ANALISAR · PRIORIZADO (baixo)

- `boms.owner_uid` (`index=True`, `:66`) é prefixo de `ix_boms_owner_uid_deleted_at` (`:50`); `bom_lines.bom_id`
  (`:201`) é prefixo de `ix_bom_lines_bom_id_position` (`:194`). Custo de escrita sem uso.

- **Origem (`alembic/versions/0002`, 2026-12-05)**: os dois nasceram na 0002 — `ix_boms_owner_uid` (`:54`) ao lado
  de `ix_boms_owner_uid_deleted_at` (`:55–57`); `ix_bom_lines_bom_id` (`:194`) ao lado de
  `ix_bom_lines_bom_id_position` (`:195–197`). Tirar é migração nova com `DROP INDEX`, sem risco para os dados.

#### TB-18c — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `position` não é única por kit (índice não `unique`): duas linhas na mesma posição deixam a ordem ambígua.
- Docstring de `BomLine` com 17 linhas que recontam o ADR-0017.
- As 7 colunas comuns do TB-16b se repetem em `Bom`.

**Decisão do dono (2026-12-08)** — como sugerido:
- **18a · PRIORIZADO · resolvido pelo ARQ-07**: a cópia das entradas em `BomLine` deixa de existir (a linha guarda só
  `product_id` + quantidade + posição), e com ela a trava mais fraca e o `degraded_or(..., "0")`. Regra registrada para
  toda leitura degradada: valor ausente nunca vira zero — falha alto (família TF-28c/35d/39d/41f).
- **18b · PRIORIZADO (baixo)**: `DROP INDEX` de `ix_boms_owner_uid` e `ix_bom_lines_bom_id` (prefixos de índices
  compostos), na migração do ARQ-07.
- **18c · PRIORIZADO (baixo)**: `(bom_id, position)` única; docstring do `BomLine` vira âncora `@doc` (ADR-0017); colunas
  comuns pela base do TB-16b.


### TB-19 — `backend/app/models/observation.py`: o "era R$ …" · PRIORIZADO · → ARQUITETURA (ARQ-07)

**Origem**: leitura do `observation.py` (79 linhas), conferido contra `scripts/erase_account.py`,
`tests/test_erase_account.py` e o histórico dos dois arquivos (2026-12-05). **Não medido no banco**: o Docker estava
parado.

**Como está** (para não redescobrir):
- O último preço que o vendedor viu, uma linha por (conta, item); contexto, nunca fonte. O cliente escreve depois de
  exibir; o servidor valida e guarda. Única `(owner_uid, subject_kind, subject_id)`; `subject_kind` em `PRODUCT|KIT`;
  preço ≥ 0 sem `NaN`; `observed_at` finito e carimbado pelo servidor; `model_version`/`catalog_version` só registro.
- **Elogio**: `subject_id` sem FK por decisão explicada; sem índice sobrando (a única serve o `GET`, ao contrário do
  TB-18b); "escreve depois de exibir" — falha de gravação repete o aviso, nunca o esconde.

#### TB-19a — O apagamento de conta (LGPD) deve quebrar para quem tem observação · OBRIGATÓRIA · PRIORIZADO (LGPD; medir com o Docker)

- `owner_uid` → `accounts` sem `ON DELETE` (`:62`). `scripts/erase_account.py` é de 03/08 (`67f2e63c`); a tabela nasceu
  em 29/08 (`6cbe1c3f`, 019 PR-D) e não está em `OWNED_TABLES` nem em `RETAINED_TABLES` (`erase_account.py:54–57`).
- O script termina em `DELETE FROM accounts WHERE account_uid = :u` (`:161`): com uma observação do titular ainda
  apontando para a conta, o Postgres recusa por FK. Basta o vendedor ter aberto o Catálogo uma vez.
- O único teste do script (`test_erase_removes_the_person_and_keeps_the_money`) não cria observação.
- **Causa**: a lista de tabelas é escrita à mão, e nada confere que toda tabela com dono foi classificada. Um teste que
  percorra `Base.metadata` e exija cada tabela com `owner_uid`/`account_uid` numa das duas listas pegaria esta e a
  próxima (família C11 do frontend).
- **Medição pendente**: conta + uma observação + `erase`, quando o Docker subir.

- **Origem (`alembic/versions/0008:157–161`)**: a FK `owner_uid` sem `ON DELETE` nasce aqui.

- **Confirmado na leitura do script (`scripts/erase_account.py:54–57`, 2026-12-05)**: `price_observations` em nenhuma
  das duas listas; o `DELETE FROM accounts` (`:161`) esbarra na FK. Ver TB-52.

#### TB-19b — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Docstring de 23 linhas de decisão (iria para o ADR-0033 §2).
- "Kits entram sem migração" (`:43`): não conferido se algum caminho grava `KIT` hoje.

- **À luz do ARQ-07 (2026-12-08)**: `subject_id` aponta para "produto OU kit" sem chave estrangeira (decisão do
  ADR-0033) — o mesmo padrão polimórfico que o ARQ-07 trocou na Simulação; hoje pode apontar para item inexistente.
- **Conferido (2026-12-08, pendência do 19b)**: nenhum caminho de produção grava `KIT` — só `PRODUCT`
  (`apps/web/src/entities/catalog/price-observations.ts:23` declara o tipo; nenhum chamador usa `"KIT"`).

**Decisão do dono (2026-12-08)** — como sugerido:
- **19a · OBRIGATÓRIA · PRIORIZADO (LGPD)**: `price_observations` entra no apagamento de conta; um teste percorre
  `Base.metadata` e exige que toda tabela com dono (`owner_uid`/`account_uid`) esteja classificada em
  `OWNED_TABLES` ou `RETAINED_TABLES` (pega esta e a próxima — família "lista à mão que falha calada"); o teste do
  `erase` cria uma linha em cada tabela com dono, gerado do modelo; medir com o Docker (conta + observação + `erase`).
- **Chave do item observado · PRIORIZADO · (ARQ-07)**: duas chaves estrangeiras (produto, kit) + trava "exatamente
  uma", como na Simulação; entra no ADR do ARQ-07, que revisa a parte correspondente do ADR-0033.
- **19b · PRIORIZADO (baixo)**: a docstring vira âncora `@doc` (ADR-0033 §2); o `KIT` não usado segue a regra do
  TB-09c (nada declarado sem uso) — a chave de kit nasce com o primeiro caminho que o gravar.


### TB-20 — `backend/app/models/scenario.py`: a simulação salva · PRIORIZADO · → ARQUITETURA (ARQ-07)

**Origem**: leitura do `scenario.py` (95 linhas), conferido contra `api/scenarios.py`, `api/naming.py` e
`api/history.py` (2026-12-05).

**Como está** (para não redescobrir):
- O oposto deliberado do snapshot: guarda intenção, é editável; sem trava de imutabilidade, sem chave de idempotência,
  sem coluna de dinheiro, sem FK de catálogo (ADR-0021).
- Nome 1–120 e nota 1–500 no banco; `config` objeto; `config_schema_version >= 1` e igual ao `schemaVersion` do JSON;
  índice parcial `(owner_uid, created_at, id) WHERE deleted_at IS NULL`.
- **Elogio**: a docstring explica o desenho pelo que falta; única tabela com limite de nome no banco; paginação por
  `created_at` (imutável), a lição do E4.

#### TB-20a — A amarração de versão deixa passar JSON sem versão · ANALISAR · PRIORIZADO

- `(config->>'schemaVersion')::int = config_schema_version` (`:59`): sem a chave, o lado esquerdo é `NULL`, e `CHECK`
  com `NULL` passa. A docstring chama de "defesa contra envelope trocado"; o envelope sem versão — o erro mais provável
  de um escritor novo — não é barrado. A API exige o campo hoje (`api/scenarios.py:105–107`). Fecha com
  `config ? 'schemaVersion' AND …`.

- **Origem (`alembic/versions/0004`, 2026-12-05)**: nasceu em `0004:84–87`.

#### TB-20b — O limite 120 em 7 lugares, "sincronizado por convenção" · ANALISAR · PRIORIZADO · (ARQ-02)

- `CHECK` (`:47`), `_NAME_MAX_CHARS` (`api/scenarios.py:77`), `NAME_MAX_CHARS` (`api/naming.py:40`), mensagens `"(120)"`
  (`api/scenarios.py:154,635`), `Query(max_length=120)` (`api/scenarios.py:522`, `api/history.py:475`). O 500 da nota em
  dois. O comentário de `:49–50` repete o argumento do TB-11c; uma constante numa folha resolveria os dois.
- `api/scenarios.py:75` diz `VARCHAR(120)` com `ck_scenarios_name_len`; a coluna é `Text` e o `CHECK` é
  `name_not_blank` (registrar na leitura de `api/scenarios.py`).

- **Nome que engana (`alembic/versions/0004`, 2026-12-05)**: `ck_scenarios_name_not_blank` (`0004:71`) também impõe
  o limite de 120 — daí o comentário de `api/scenarios.py:75` chamá-lo `ck_scenarios_name_len`, nome que não existe.

- **E no frontend (`api/naming.py`, 2026-12-05)**: `NAME_MAX` em `shared/lib/name-norm` (`products-panel.tsx:241`),
  `120` literal em três telas do histórico (`quote-item-picker.tsx:55`, `record-snapshot-sheet.tsx:165`,
  `snapshot-manage.tsx:92`) e `121` em duas das simulações (`rename-scenario-sheet.tsx:85`, `scenario-context-bar.tsx:232`);
  `save-scenario-sheet.tsx:71` declara o próprio `NAME_MAX = 120`.

#### TB-20c — `config` é dicionário livre · ANALISAR · PRIORIZADO (com o TF-32a e o ARQ-07)

- `dict[str, object]` (`:82`); quem dá forma é a API.

#### TB-20d — Pequeno · ANALISAR · PRIORIZADO (baixo)

- Docstring de 28 linhas que reconta o ADR-0021 (N1, N2, VR-602/603/611/613, Q3, Q4).

**Decisão do dono (2026-12-08)** — como sugerido:
- **20a · PRIORIZADO** (família "NULL dentro de CHECK"): `config ? 'schemaVersion' AND (config->>'schemaVersion')::int
  = config_schema_version`; um teste prova que JSON sem versão é recusado pelo banco.
- **20b · PRIORIZADO · (ARQ-02)**: uma constante do limite de nome numa folha do backend (com o TB-11c), publicada no
  contrato como `maxLength`; o frontend lê do contrato gerado (sem `120`/`121` à mão — destino do TF-24a); a trava
  ganha nome que diz o que faz (o `name_not_blank` também impõe o tamanho; o `ck_scenarios_name_len` citado não
  existe).
- **20c · PRIORIZADO (com o TF-32a e o ARQ-07)**: forma do `config` pelo TF-32a (Zod único no front, validação
  estrutural no back — VR-603); pelo ARQ-07, a base (qual produto ou kit) sai do JSON e vira referência à super-tabela
  "item precificável"; o JSON fica só com a intenção (margem, canais, outros custos).
- **20d · PRIORIZADO (baixo)**: a docstring vira âncora `@doc` (ADR-0021).


### TB-21 — `backend/app/models/snapshot.py`: o registro imutável · PRIORIZADO

**Origem**: leitura do `snapshot.py` (211 linhas), conferido contra `alembic/versions/0003`, `0006`, `0009` e
`scripts/erase_account.py` (2026-12-05).

**Como está** (para não redescobrir):
- Regra das duas prateleiras: o snapshot contém os valores (JSONB `payload`), sem FK para a origem; `device_quoted_at`
  é afirmação do aparelho. Idempotência incondicional `(owner_uid, client_snapshot_id)` — a lápide impede ressuscitar.
- Quatro amarrações documento↔coluna (`kind`, `modelVersion`, `schemaVersion`, total por `headline_basis`).
- Imutabilidade em três camadas: API sem caminho de escrita, listener do ORM (`SNAPSHOT_MUTABLE_COLUMNS`), gatilhos do
  banco (`UPDATE` e `DELETE`; transição de anonimização de mão única).
- **Elogio**: o arquivo mais bem pensado dos modelos; cada desvio do padrão da casa com a mentira que evita; o
  comentário de `:115–117` mostra o autor ciente da armadilha do `NULL` em `CHECK`.

#### TB-21a — As quatro amarrações documento↔coluna deixam passar o documento sem a chave · OBRIGATÓRIA · PRIORIZADO · opus

- `payload->>'kind' = kind` (`:98`), `payload->>'modelVersion' = model_version` (`:99`),
  `(payload->>'schemaVersion')::int = …` (`:123`) e o total (`:109–121`): chave ausente → `NULL` → o `CHECK` passa.
- `:115–117` explica esse efeito só para o `CASE` sem ramo; um payload sem `totals` grava um `headline_total` que nada
  confere. Linha imutável: o erro fica para sempre. A API valida antes (`api/history.py`). Fecha com `payload ? 'kind'
  AND …` em cada um. Classe do TB-20a.

- **Origem (`alembic/versions/0003`, 2026-12-05)**: as amarrações nasceram na 0003 (`:127–133`, `:147–161`).

- **A regra era conhecida e foi aplicada pela metade (`alembic/versions/0009`, 2026-12-05)**: a 0009 fechou e testou
  o `CASE` sem ramo ("um `CHECK` que avalia NULL PASSA", `0009:11–17`); o caso irmão — `payload` sem `totals` ou sem
  `precoOrcamento` — segue dando `NULL` e passando.

#### TB-21b — "O que pode mudar" em duas linguagens, já divergentes · ANALISAR · PRIORIZADO (alto) · opus

- Python (`SNAPSHOT_MUTABLE_COLUMNS`, `:187`) e PL/pgSQL (`snapshots_forbid_content_update`, reescrita na 0006 com a
  anonimização). O listener não conhece a anonimização; o gatilho conhece. Não morde hoje (`erase_account` usa SQL
  cru); um apagamento escrito com o ORM seria recusado pelo listener e aceito pelo banco.
- A recusa do listener é `ValueError` → 500 inesperado sem CORS (TB-06a).

- **O ponto mais grave deste item (`alembic/versions/0003`, lido, 2026-12-05)**: o gatilho lista o que é
  **proibido** — 13 colunas nomeadas (`0003:50–62`), reescritas na 0006 (`0006:73–83` e `:122–134`) para acrescentar
  `anonymized_at`. Uma coluna nova em `snapshots` nasce **mutável** até alguém reescrever a função e lembrar dela. O
  listener do ORM faz o contrário (lista só o permitido). A camada chamada de "a última" é a que falha aberta.
  Comparar a linha inteira menos as permitidas (`to_jsonb(NEW) - 'label' - 'deleted_at' - 'updated_at' IS DISTINCT
  FROM to_jsonb(OLD) - …`) congelaria qualquer coluna futura sem tocar na função.

- **Reforço (`alembic/versions/0006`, 2026-12-05)**: a V2 do gatilho mantém a lista de proibidas (11 colunas + 2
  na transição); cada coluna nova exige reescrever a função e lembrar da coluna.

#### TB-21c — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `:147` diz "The ONLY mutable field on this row" sobre `label`; o conjunto tem três, e a anonimização muda mais dois.
- `kind` e `headline_basis` não andam juntos (`alembic/versions/0009`): nada impede `SINGLE` com `PRECO_ORCAMENTO`
  (e não conferido se `QUOTE` com `PRECO_VAREJO` é legítimo) — classe do TB-14c.
- `owner_uid` com índice próprio (`:141`) é prefixo da única não parcial `(owner_uid, client_snapshot_id)` (`:66`) —
  classe do TB-18b.
- 3650 e 840 em literal (TB-11c).
- Docstring de 28 linhas que reconta o ADR-0019.
- **Origem (`0003`)**: `ix_snapshots_owner_uid` nasceu em `0003:181`. "The ONLY money column in the whole schema
  without it" (`0003:134–135`) era verdade em 13/07 e o modelo repete a frase hoje — história contada como presente.

**Decisão do dono (2026-12-08)** — como sugerido:
- **21a · OBRIGATÓRIA · PRIORIZADO · opus** (payload do snapshot = domínio de preço; família "NULL dentro de CHECK"):
  cada amarração exige a chave presente e igual (`payload ? 'kind' AND …`, idem `modelVersion`, `schemaVersion` e o
  total por `headline_basis`); uma função única gera toda trava "coluna = valor do JSON" sempre com a presença
  incluída (mesmo remédio do TB-17a); um teste por amarração prova que o JSON sem a chave é recusado.
- **21b · PRIORIZADO (alto) · opus**: o gatilho passa a comparar a linha inteira menos as colunas permitidas
  (`to_jsonb(NEW) - <permitidas> IS DISTINCT FROM to_jsonb(OLD) - <permitidas>`), mantendo a transição de
  anonimização — coluna futura nasce imutável; um teste gerado do modelo tenta alterar cada coluna fora das
  permitidas e exige recusa do banco (pega a divergência entre listener e gatilho); a recusa do listener vira erro de
  negócio com código próprio (TB-09d), não `ValueError`/500.
- **21c · PRIORIZADO (baixo)**: "The ONLY mutable field" corrigido; trava `kind` × `headline_basis` conforme as
  combinações legítimas do ADR-0034; `DROP INDEX ix_snapshots_owner_uid`; 3650/840 pela folha (TB-11c); docstring vira
  âncora `@doc` (ADR-0019), sem história contada como presente.


### TB-22 — `backend/app/db/__init__.py`: o engine e a sessão · PRIORIZADO

**Origem**: leitura do `db/__init__.py` (55 linhas). Rotas **executadas** em memória com o banco inalcançável (Docker
parado; script fora do repositório, `current_claims` sobrescrito, 2026-12-05).

**Como está** (para não redescobrir):
- Engine assíncrono preguiçoso (`pool_pre_ping=True`), fábrica com `expire_on_commit=False`, `get_session` por
  requisição, `reset_engine_for_tests`.
- Medido: `/health` e `/api/v1/fee-catalog` 200 com o banco fora (FR-313 cumprido); `/api/v1/entitlement` e
  `/api/v1/filaments` 500 `INTERNAL` sem CORS (evidência anexada ao TB-06a).
- **Elogio**: curto, faz uma coisa; o engine preguiçoso cumpre o prometido (medido); `pool_pre_ping` descarta conexão
  morta.

#### TB-22a — "Falham honestamente" não acontece: não há código para banco indisponível · OBRIGATÓRIA · PRIORIZADO

- A docstring (`:4–5`) diz que as rotas de catálogo "fail honestly" com o banco fora. Medido: 500 `INTERNAL`. Não existe
  código de erro para "serviço/banco indisponível" (um 503), então o frontend não tem como dizer "o serviço está fora,
  tente daqui a pouco". O transporte do erro é o TB-06a.

#### TB-22b — Sem tempo limite de conexão nem pool decidido · ANALISAR · PRIORIZADO (pool na aba TP)

- Sem `connect_timeout`, `pool_size`, `max_overflow`, `pool_timeout`. Aqui a porta recusou na hora (3s na primeira
  falha); com host que não responde, a espera fica com o sistema operacional e pode passar dos 15s do frontend
  (`transport.ts:54`): "tempo esgotado" antes de o servidor saber que falhou.
- O padrão do pool (5 + 10 por instância) não foi decidido contra o limite de conexões do Cloud SQL (aba TP, com o
  TB-04a).

#### TB-22c — O engine nunca é fechado · ANALISAR · PRIORIZADO (baixo)

- A `lifespan` (`main.py:40–57`) não chama `dispose()` no desligamento.
- `reset_engine_for_tests` esquece o engine sem `dispose()`: cada teste que troca a URL deixa o pool anterior aberto até
  a coleta de lixo (os testes fecham os próprios engines síncronos, ≈30 `engine.dispose()`, não este).

#### TB-22d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Função só de teste no código de produção (`reset_engine_for_tests`).
- O engine lê `get_settings()` direto (TB-06b): o `Settings` do `create_app` não chega aqui.

**Decisão do dono (2026-12-08)** — como sugerido:
- **22a · OBRIGATÓRIA · PRIORIZADO** (o código próprio prometido no TB-06a): banco inalcançável vira 503 com o código
  "serviço indisponível"; o frontend mostra "o serviço está fora do ar, tente em instantes" (nunca "precisa de
  conexão"); um teste com o banco desligado prova o status, o código e os cabeçalhos (CORS, correlação).
- **22b · PRIORIZADO**: tempo limite de conexão e de consulta abaixo dos 15 s do `transport.ts` (o servidor falha
  primeiro, com motivo); o tamanho do pool é decidido na aba TP contra o limite do Cloud SQL (com o TB-04a).
- **22c · PRIORIZADO (baixo)**: `dispose()` do engine no desligamento (`lifespan`) e na troca de engine dos testes.
- **22d · PRIORIZADO (baixo)**: `reset_engine_for_tests` sai do código de produção (substituição de dependência nos
  testes); a configuração segue o TB-06b.


### TB-23 — `backend/alembic/env.py`, `script.py.mako` e `README`: a entrada do Alembic · PRIORIZADO

**Origem**: leitura dos três arquivos (58 + 28 + 1 linhas). `alembic upgrade head --sql` **executado** (2026-12-05).
Tentativa de executar `alembic -x url=… current` com o Docker parado: ficou pendurada por mais de 3 minutos sem
conexão TCP visível e foi encerrada; causa não identificada, **não conta como evidência**.

**Como está** (para não redescobrir):
- `env.py`: URL do `settings` (a mesma do app), `target_metadata = Base.metadata`, `compare_type` e
  `compare_server_default` ligados, modos online (`NullPool`) e offline. `script.py.mako`: o modelo padrão.
  `README`: texto do `alembic init`.
- **Elogio**: uma fonte só para a URL; `NullPool` certo para processo curto; comparação de tipo e de default ligadas.

#### TB-23a — O `-x url` prometido não existe (TB-03a na origem) · ANALISAR · PRIORIZADO (coberto pelo TB-03a)

- `:19` diz "Settings win unless alembic is invoked with an explicit -x url override"; `:20` sobrescreve sempre, e
  `get_x_argument()` não é chamado em lugar nenhum. `alembic -x url=<cloud-sql> upgrade head` migraria o banco de
  `P3D_DATABASE_URL`.

#### TB-23b — O modo offline quebra na 0008 · ANALISAR · PRIORIZADO

- Medido: `alembic upgrade head --sql` gerou 504 linhas (0001–0007) e morreu na 0008 com `AttributeError: 'NoneType'
  object has no attribute 'fetchall'` (`0008…py:95` — o preenchimento de `name_norm` lê o banco).
- O `env.py` diz que replicar as migrações **é** o provisionamento do Cloud SQL; gerar o SQL para revisar antes de
  aplicar não funciona. Ou a 0008 trata `context.is_offline_mode()`, ou o ramo offline sai e fica dito que o caminho
  é só online.

- **Origem (`alembic/versions/0008:95`)**: `conn.execute(...)` devolve `None` no modo `--sql`; o `.fetchall()` cai.

#### TB-23c — O modelo de migração não segue o estilo da casa · ANALISAR · PRIORIZADO (baixo)

- `script.py.mako` gera `Union[str, Sequence[str], None]`; as migrações commitadas usam `str | Sequence[str] | None`
  (ex.: `0001:19`). Toda migração gerada é corrigida à mão, junto com a formatação (gancho do `ruff` comentado).

#### TB-23d — O *autogenerate* está configurado e nunca é conferido · ANALISAR · PRIORIZADO (coberto pelo TB-14d)

- `:3` diz "so autogenerate stays honest"; nenhum teste nem o gate roda a comparação modelo × migração (`alembic
  check`). Conferir de novo em `tests/test_migrations.py`.

- **Confirmado em `tests/` (2026-12-05)**: nada roda o autogenerate contra o banco migrado (TB-14d).

#### TB-23e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `README` é sobra do `alembic init` (classe do TB-03b).
- `fileConfig(...)` (`:17`) reconfigura o logging do processo; com migrações rodando dentro do processo dos testes,
  pode desligar loggers já criados (não medido).

**Decisão do dono (2026-12-08)** — como sugerido:
- **23a · coberto pelo TB-03a** (um caminho só para o destino, impresso antes de migrar).
- **23b · PRIORIZADO**: o ramo offline (`--sql`) sai do `env.py` e fica escrito que o caminho é só online (o passo
  próprio de migração do TB-04a, com destino impresso e teste em banco de teste antes); a 0008 não é editada.
- **23c · PRIORIZADO (baixo)**: `script.py.mako` no estilo da casa (`str | Sequence[str] | None`) e o gancho do `ruff`
  ligado (TB-03c) — migração nasce certa.
- **23d · coberto pelo TB-14d** (`alembic check` + teste das travas no gate).
- **23e · PRIORIZADO (baixo)**: o `README` do `alembic init` sai; o log do Alembic segue o formato único do ARQ-05 sem
  `fileConfig` reconfigurando o processo.


### TB-24 — `backend/alembic/versions/0001_e2_full_schema.py`: o primeiro esquema · DESCARTADO

**Origem**: leitura da `0001` (367 linhas), conferida contra os modelos e `tests/test_migrations.py`,
`test_migration_0008.py`, `test_migration_0009.py` (2026-12-05).

**Decisão do dono (2026-12-05)**: os pontos que dependem de **executar** os gatilhos e `CHECK` no banco (TB-14d,
TB-16a, TB-19a, TB-20a, TB-21a e os gatilhos PL/pgSQL das migrações seguintes) ficam **para análise** — lidos e
registrados, sem medição nesta leitura.

**Como está** (para não redescobrir):
- *Autogenerate* de 08/07 com poucos ajustes à mão: 5 tabelas do E2, 37 `CHECK`, FKs, 6 índices; `downgrade` na ordem
  inversa. As colunas de desperdício nascem aqui e morrem na 0007.
- **Elogio**: ids sequenciais e legíveis (`0001`…`0009`); todo nome por `op.f(...)`, batendo com a regra do `base.py`;
  o `downgrade` é exercido (`tests/test_migrations.py` faz ida e volta de todas; 0008 e 0009 têm testes próprios).
- Migração aplicada não se corrige: o que se acha aqui vale como origem e como forma de corrigir (ver o TB-16a).

#### TB-24a — Marcas do gerador · ANALISAR · DESCARTADO

- `# ### commands auto generated by Alembic - please adjust! ###` (`:25`, `:350`, `:355`, `:367`) e docstring "e2 full
  schema" sem o porquê; da 0003 em diante as migrações abrem com docstring de decisão. Estilo, sem efeito.

**Decisão do dono (2026-12-08)** — como sugerido:
- **24a · DESCARTADO**: migração aplicada não se edita (nem por estilo); as próximas nascem certas pelo TB-23c (molde no
  estilo da casa + `ruff` ligado) com docstring de decisão como padrão.


### TB-25 — `backend/alembic/versions/0005_e6_billing.py`: a cobrança · PRIORIZADO (baixo)

**Origem**: leitura da `0005` (190 linhas), conferida contra os modelos de `billing`/`account`, o histórico (`1212a16`)
e `tests/test_migration_0009.py` (2026-12-05).

**Como está** (para não redescobrir):
- Cria `subscriptions` (só referências) e `billing_events` (evento único), o índice parcial "uma aberta por conta";
  no livro, recria o `CHECK` de `source` com o mesmo nome aceitando `payment` e acrescenta `subscription_id` (FK).
- **Elogio**: aditiva de verdade (nenhuma linha existente muda; a regra de leitura fica idêntica); `CHECK` recriado
  com o mesmo nome; "nenhuma extensão do Postgres necessária".

#### TB-25a — O `downgrade` só é "estável" num banco vazio · ANALISAR · PRIORIZADO (baixo)

- A docstring (`:33–34`) diz "upgrade→downgrade→upgrade is byte-stable". O `downgrade` recria `source IN
  ('beta','comp')` (`:179–183`) e o `ADD CONSTRAINT` valida as linhas: com qualquer concessão `payment` gravada, falha.
  Também apaga `subscription_id`, perdendo a ligação concessão → assinatura.
- O DDL transacional do Postgres desfaz tudo (sem corrupção); o problema é a promessa. A 0009, no mesmo caso,
  **declara** a falha por desenho e a testa (`tests/test_migration_0009.py:295`).

**Decisão do dono (2026-12-08)** — como sugerido:
- **25a · PRIORIZADO (baixo)**: um teste declara a falha do `downgrade` da 0005 com concessão `payment` gravada (como o
  `tests/test_migration_0009.py:295`); o limite fica escrito na política de migrações (produção "só para frente",
  TB-04a), sem editar a migração aplicada (TB-24a).


### TB-26 — `backend/alembic/versions/0006_lgpd_anonymisation.py`: a anonimização · PRIORIZADO

**Origem**: leitura da `0006` (166 linhas; PL/pgSQL lido, não executado — decisão do dono), conferida contra
`scripts/erase_account.py:130–143` e os payloads de `tests/test_export.py:1143` e `tests/test_history.py:1253`
(2026-12-05).

**Como está** (para não redescobrir):
- Inverte o que a auditoria achou na 0003 (apagar era livre, anonimizar era proibido): `anonymized_at` de mão única;
  "fatos contábeis" (11 colunas) sempre congelados; `owner_uid` e `payload` liberados só na transição; `BEFORE DELETE`
  que sempre recusa (`ENABLE ALWAYS`); cópia literal da V1 para o `downgrade`.
- **Elogio**: a inversão bem achada e o motivo de rodar antes de haver dado real; a "consequência assumida"
  (`:34–37`: apagar registro contábil exige migração que derrube o gatilho de propósito); verificou que nenhum código
  fazia `DELETE` antes de proibir.

#### TB-26a — Na anonimização, o banco deixa reescrever o `payload` inteiro, valores inclusive · OBRIGATÓRIA · PRIORIZADO · opus

- A docstring promete "Anonimizar apaga QUEM, nunca QUANTO ou QUANDO" (`:26–27`); o gatilho libera o `payload` sem
  restrição na transição (`:91–99`). Os valores moram no `payload` (`totals`, `breakdown`, `unitPrice` por linha); só
  `headline_total` fica congelado, amarrado a **um** total do documento.
- O banco garante "uma vez"; quem garante "só tira identidade" é o script (`payload - 'origin' - 'sellerName' -
  'clientName'`, `erase_account.py:137`). O gatilho poderia exigir exatamente isso:
  `NEW.payload = OLD.payload - 'origin' - 'sellerName' - 'clientName'`.

#### TB-26b — O que o script tira pode não ser tudo · OBRIGATÓRIA · PRIORIZADO (LGPD, com o TB-52a)

- `- 'origin'` remove só a chave do topo; os testes mostram `origin: {kind, id, name}` também dentro de cada linha
  (`tests/test_export.py:1143`, `tests/test_history.py:1253`), e `lines[].name` é texto do vendedor. Não confirmado
  aqui se é dado pessoal que deveria sair.

- **Confirmado e pior (`scripts/erase_account.py`, 2026-12-05)**: no documento real **nenhuma** das três chaves que o
  script tira existe no topo — a proveniência é `provenance` (`frozen-payload.ts:181`), e `origin` só existe dentro de
  `lines[]` (`:379`). Medido nos 4 documentos congelados reais dos fixtures: o script removeria **nada**. Ver TB-52a.

#### TB-26c — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `anonymized_at` aceita qualquer data, inclusive futura (o script usa `now()`; o banco não exige).
- A cópia literal da V1 (`:117–143`) é o custo de PL/pgSQL em migração, não defeito.

**Decisão do dono (2026-12-08)** — como sugerido:
- **26a · OBRIGATÓRIA · PRIORIZADO · opus** (LGPD + dinheiro imutável; payload do snapshot): uma função única no banco
  "tirar identidade do documento" define os caminhos que saem; o gatilho exige `NEW.payload = f(OLD.payload)` na
  transição de anonimização — qualquer outra mudança é recusada; o `erase_account` usa a mesma função (os dois não
  podem divergir). Migração nova (a 0006 não é editada — TB-24a).
- **26b · OBRIGATÓRIA · PRIORIZADO (LGPD, com o TB-52a)** (família "forma do documento redigitada longe do TS"): os
  caminhos de identidade da função saem do formato REAL do documento congelado (`provenance`, `lines[].origin`, … —
  `frozen-payload.ts`), de uma fonte só (ARQ-03); um teste anonimiza os documentos reais dos fixtures e prova que
  nenhum dado de identidade sobra e que todo valor fica igual.
- **26c · PRIORIZADO (baixo)**: o gatilho carimba `anonymized_at = now()` e ignora o valor enviado; a cópia literal da
  V1 para o `downgrade` fica (custo do PL/pgSQL em migração).


### TB-27 — `backend/alembic/versions/0007_remove_waste.py`: o desperdício sai do esquema · PRIORIZADO (baixo)

**Origem**: leitura da `0007` (94 linhas); `docs/decisions/` listado e `git log --all` sobre o caminho citado
(2026-12-05).

**Como está** (para não redescobrir):
- Remove `filaments.default_waste_grams`, `products.waste_grams` e `bom_lines.waste_grams` com os `CHECK`s (016/US10,
  ADR-0026; o motor 4.0.0 recusa a chave). O `downgrade` recria esquema e `CHECK`s, não valores.
- **Elogio**: a migração mais honesta sobre o próprio limite — diz que o `downgrade` não devolve valores, por que isso
  é aceitável hoje e quando deixa de ser (condição levada ao TB-04a).

#### TB-27a — O documento de decisão citado não existe · ANALISAR · PRIORIZADO (baixo)

- A docstring (`:22`) aponta `docs/decisions/deploy-deferred-until-v1.md`; `docs/decisions/` tem só
  `audit-findings.md`, `audit-findings-r2.md` e `tech-stack-decisions.md`, e `git log --all` não acha o arquivo em
  momento nenhum. A decisão vive nas Clarifications da spec 006 e no CLAUDE.md.
- O `repo-audit` derruba âncora `@doc` morta, mas não confere caminho de arquivo citado em docstring.

**Decisão do dono (2026-12-08)** — como sugerido:
- **27a · PRIORIZADO (baixo)**: criar `docs/decisions/deploy-deferred-until-v1.md` como o registro único da decisão
  (data, motivo, "revisitável", ponteiro para as Clarifications da spec 006) — a referência da 0007 passa a ser
  verdadeira sem editar a migração (TB-24a). Anti-recorrência: o `repo-audit` passa a conferir todo caminho de arquivo
  citado em comentário/docstring (caminho inexistente derruba o gate), na linha do TF-33b.


### TB-28 — `backend/app/api/me.py`: quem sou eu · PRIORIZADO

**Origem**: leitura do `me.py` (21 linhas) e do `api/__init__.py`, conferidos contra `errors.py`, `main.py` e
`apps/web/src/entities/user/use-identity.ts` (2026-12-05).

**Como está** (para não redescobrir):
- `GET /me` devolve `uid` e `email` do token verificado; declara só o 401. Usado pela Conta (A23).
- **Elogio**: a fronteira do Princípio IV no menor tamanho possível; nasceu na US1 e continua com 21 linhas.

#### TB-28a — O contrato nunca declara o 500, e a constante feita para isso não tem uso · ANALISAR · PRIORIZADO

- `errors.py:71` define `INTERNAL_ERRORS`; nenhum arquivo o usa. Só o `/health` declara 500, à mão (`main.py:124`).
- Toda rota com banco devolve 500 quando ele cai (medido no TB-06a e no TB-22). A regra A21 ("publicar os status
  alcançáveis, e só eles") foi cumprida no sentido de **tirar** (o 422 fantasma), não no de **pôr**; o cliente gerado não
  sabe que o 500 tem envelope.

#### TB-28b — A classe-base de todo o fio mora no módulo de erros · ANALISAR · PRIORIZADO

- `CamelModel` é definida em `errors.py:50` e importada de lá (69 usos em 11 routers). Um módulo próprio (ex.:
  `app/wire.py`) deixaria claro onde mora "o formato do fio".
- Ponteiro: `CamelModel` ignora campo desconhecido (padrão do Pydantic); `extra="forbid"` é decidido modelo a modelo
  (7 modelos), e 2 redeclaram toda a configuração camelCase só para isso (`products.py:449`, `scenarios.py:621`).
  Julgar no catálogo.
- **Medido (`api/products.py`, 2026-12-05)**: no mesmo arquivo, `PieceInputs` e `ProductPatchIn` recusam campo a mais;
  `ProductIn`, `ChannelSlot`, `OtherCost`, `FilamentValues` e `PrinterValues` ignoram. Um `PUT` com `"precoVarejo"` e
  `"sellerFixedPrice"` é aceito e os dois somem, enquanto o `PATCH` (`products.py:441`) diz existir para que "um `price`
  contrabandeado seja um 422 honesto, nunca um ignorar calado". Nada gravado errado; a regra vale para uma rota e não
  para a outra.

**Decisão do dono (2026-12-08)** — como sugerido:
- **28a · PRIORIZADO**: 500 e 503 (TB-22a) declarados uma vez para todas as rotas, no registro dos routers (não rota a
  rota); `INTERNAL_ERRORS` usado ou removido; o teste de conformidade (TB-57) confere que toda operação os declara;
  cliente regenerado.
- **28b · PRIORIZADO** (regra "falhar alto"): a base do fio sai de `errors.py` para um módulo próprio (`app/wire.py`);
  todo modelo de ENTRADA recusa campo desconhecido por padrão, na base (somem os 7 `extra="forbid"` avulsos e as 2
  redeclarações); antes, e2e e contrato rodam e cada recusa encontrada é corrigida no frontend, não silenciada.


### TB-29 — `backend/app/api/entitlement.py`: o plano da conta · PRIORIZADO

**Origem**: leitura do `api/entitlement.py` (37 linhas), conferido contra `app/entitlement/__init__.py:46–80`,
`apps/web/src/shared/api/generated.ts:324–328`, `features/billing/{checkout-return.tsx,plan-panel.tsx,plan-view.ts}`
(2026-12-05).

**Como está** (para não redescobrir):
- `GET /entitlement`: `ensure_account` (cria/atualiza a conta), `read_entitlement_state`, responde `status`
  (`none|active|lapsed`), `source`, `expiresAt`, omitindo nulos. Nunca 403; nunca expõe quem concedeu.
- **Elogio**: curto, a regra mora em `app.entitlement` e a rota só traduz; "sem plano não é erro" é o certo para uma
  tela que mostra estado.

#### TB-29a — Responde o TF-22e · ANALISAR · PRIORIZADO · (ARQ-01)

- `source` vem da concessão ativa **mais recente** (`app/entitlement/__init__.py:76`). Caminho normal (cortesia antiga,
  depois o pagamento): a mais recente é o pagamento, e `checkout-return.tsx:31` (`source === "payment"`) mostra o
  sucesso. Se uma cortesia for concedida **depois** do pagamento, `source` vira `comp` e o retorno do checkout não
  reconhece o pagamento — raro (operador concedendo no meio de um checkout).

- **Preso por teste (`tests/test_entitlement_expiry_reporting.py:102`, 2026-12-05)**: `assert estado.source == "comp"`
  fixa "a origem vem da concessão mais nova" enquanto a decisão segue pendente.

#### TB-29b — `source` sai como texto livre no contrato · ANALISAR · PRIORIZADO · (ARQ-03)

- `source: str | None` (`:26`) → `source?: string | null` no cliente (`generated.ts:326`); o frontend compara com
  `"payment"`, `"beta"`, `"comp"` (`checkout-return.tsx:31`, `plan-panel.tsx:77`) e um erro de digitação compila.
  O banco já restringe a três valores; um `Literal` aqui levaria a restrição ao TypeScript.

#### TB-29c — Um `GET` que escreve a cada chamada · ANALISAR · PRIORIZADO (baixo)

- `ensure_account` faz `INSERT … ON CONFLICT UPDATE` + `commit` (`email`, `last_seen_at`) antes de ler; as duas travas
  do catálogo fazem o mesmo. Toda requisição Premium é também uma escrita; a rota não poderia ler de réplica. A decisão
  (D1, criar a conta no primeiro acesso) está registrada; o custo de escrever em **toda** requisição, não.

#### TB-29d — Pequeno · ANALISAR · PRIORIZADO (coberto pelo TB-28a)

- 500 não declarado (TB-28a).

**Decisão do dono (2026-12-08)** — como sugerido:
- **29a · PRIORIZADO · (ARQ-01)**: a tela de retorno do checkout deixa de deduzir pelo `source`; a resposta ganha um
  campo próprio "Premium pago ativo", decidido pela política central do Premium; `source` continua "a concessão ativa
  mais recente", só para exibir; o teste de `test_entitlement_expiry_reporting.py:102` passa a afirmar as duas coisas
  (deixa de fixar uma decisão aberta).
- **29b · PRIORIZADO · (ARQ-03)**: `source` como `Literal["beta","comp","payment"]` no contrato — vira união no TS e um
  erro de digitação deixa de compilar.
- **29c · PRIORIZADO (baixo)**: `ensure_account` cria a conta se não existe e só atualiza `email`/`last_seen_at` se
  mudou ou se passou um dia (leitura deixa de escrever na maioria das vezes; medido pelo resumo de passos do ARQ-05).
- **29d · coberto pelo TB-28a**.


### TB-30 — `backend/app/api/fee_catalog.py`: o catálogo de tarifas, público · PRIORIZADO · → ARQUITETURA (ARQ-03)

**Origem**: leitura do `fee_catalog.py` (236 linhas), conferido contra `app/data/catalog.json`, buscas no backend e
em `apps/web/src` (`@/shared/fee-catalog`) (2026-12-05).

**Como está** (para não redescobrir):
- Serve `app/data/catalog.json` sem calcular (FR-118), sem login, com ETag (SHA-256 dos bytes), 304 e
  `Cache-Control: public, max-age=300`. 15 modelos Pydantic descrevem o formato inteiro.
- **Elogio**: sem login e sem banco (200 com o banco fora, TB-22); ETag que muda exatamente quando o catálogo muda;
  comentários que registram as lições com o número de vezes que custaram.

#### TB-30a — O formato do catálogo escrito à mão no servidor, e o molde já comeu campo quatro vezes · ANALISAR · PRIORIZADO · (ARQ-03 · ARQ-02)

- O próprio arquivo conta: `category_spine`, `band_mode`, `fee_axes` e `optional_surcharges` sumiram da resposta porque
  o modelo de resposta é lista do que pode passar (`:149–152`, `:185–198`); `test_fee_catalog_drops_no_field_from_the_artifact`
  pega o próximo.
- O frontend **não usa** os tipos gerados desta rota: lê com o próprio Zod (`@/shared/fee-catalog`, 12+ importações); o
  `fee-ingest` escreve o arquivo com outros tipos. Três descrições do mesmo formato; a do servidor só valida um arquivo
  que o repositório gerou e gera tipos que ninguém importa.
- Servir os bytes como estão (a rota não interpreta nada) tiraria ~180 linhas e a classe do defeito; a validação iria
  para o gate (Zod lendo o arquivo).

#### TB-30b — O modelo "mantido por causa dos documentos congelados" não é usado por eles · ANALISAR · PRIORIZADO (morre com o 30a)

- `FreightBandVoucher` (`:69–84`) justifica-se pelos snapshots e simulações; o servidor nunca os valida com estes modelos
  (usa a varredura genérica do `validation.py`), o `catalog.json` não tem `BAND_VOUCHER` e nenhum outro arquivo do
  backend usa a classe. O motivo vale para o Zod do cliente; aqui `FreightBandVoucher` e `VoucherBand` são código morto.

#### TB-30c — Dinheiro como `float` no contrato · ANALISAR · PRIORIZADO · opus

- `fixed_fee`, `commission_pct`, `value` (R$ 50,00), `ceiling`, `threshold_price` são `float`; a regra da casa
  (ADR-0008) é texto decimal, e `validation.py` recusa `float` nos documentos do histórico. Risco baixo aqui (sem cálculo
  no servidor, 2 casas); a mesma grandeza com duas regras — registrar a exceção ou unificar.

- **Também no artefato (`app/data/catalog.json`, 2026-12-05)**: todo dinheiro do catálogo é número JSON (taxas, faixas, a
  sobretaxa de R$ 50, os tetos do subsídio), enquanto o resto do sistema guarda dinheiro como string decimal e o
  `validation.py` recusa inteiro na subárvore de dinheiro (DEC-033). Hoje são todos inteiros; a primeira tarifa com
  centavos (R$ 6,75, 11,5%) entra como float no JS e aqui.

- **Medido no fio (`GET /api/v1/fee-catalog` em memória, 2026-12-05)**: 314 números com ".0" no fio, 0 no disco; e o fio
  acrescenta 7 tipos de chave como `null` que o disco não tem (`bandMode` 74×, `fixedFeeSource` 41×, `fixedFeeRule` 20×,
  `categorySpine`/`optionalSurcharges`/`freightSubsidyInfo`/`minPerItem` 2× cada). O teste não vê — TB-59a.

#### TB-30d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `_load()` lê, faz o hash e valida os 68 KB a cada requisição, inclusive para responder 304.
- ETag comparado como texto exato (`:229`): `W/"…"` (proxy com compressão) ou vários valores nunca dão 304.

**Decisão do dono (2026-12-08)** — como sugerido:
- **30a · PRIORIZADO · (ARQ-03 · ARQ-02)**: a rota serve os bytes do `catalog.json` como estão (não interpreta nada;
  saem os ~180 linhas de modelos e a classe do defeito "campo comido"); o formato passa a ter UMA descrição — o
  esquema Zod (em `entities`, TF-36a) — com que o `fee-ingest` escreve, o frontend lê e o gate valida o arquivo.
- **30b · morre com o 30a** (`FreightBandVoucher`/`VoucherBand` saem com os modelos do servidor).
- **30c · PRIORIZADO · opus** (formato do catálogo = domínio de preço): dinheiro e percentual como texto decimal também
  no catálogo (ADR-0008), com aumento da versão do formato; com o 30a o fio passa a ser igual ao disco (somem os 314
  ".0" e as 7 chaves `null` acrescentadas).
- **30d · PRIORIZADO (baixo)**: bytes e ETag lidos uma vez na subida (o arquivo não muda dentro de uma versão);
  `If-None-Match` comparado como a norma (forma fraca `W/` e lista de valores).


### TB-31 — `backend/app/api/naming.py`: o nome único com sufixo "(2)" · PRIORIZADO

**Origem**: leitura do `naming.py` (115 linhas), conferido contra as 8 chamadas em `api/`, `alembic/versions/0008`,
`api/scenarios.py` e o formulário do frontend (2026-12-05).

**Como está** (para não redescobrir):
- Nome ocupado entre os vivos → o servidor grava "(2)", "(3)"… em silêncio e devolve o nome final. Tentativa dentro de
  SAVEPOINT; só a violação **daquele** índice dispara o sufixo; 50 tentativas e 422. Toda a escrita da linha vai dentro
  de `apply`.
- **Elogio**: o raciocínio mais cuidadoso até aqui — o índice decide (um `SELECT` não vê a transação vizinha); duas
  armadilhas do SQLAlchemy **medidas** e documentadas (`begin_nested()` faz `flush` antes mesmo com `no_autoflush`;
  savepoint desfeito expira os atributos); a união explícita justificada contra um `Protocol`.

#### TB-31a — O sufixo pode criar um nome que nem o cliente nem o servidor aceitam salvar depois · ANALISAR · PRIORIZADO · (ARQ-02)

- O candidato é `f"{base_name} ({attempt})"` (`:85`) sem encurtar a base: 120 caracteres colidindo viram 124. O banco
  aceita (sem `CHECK` de tamanho, de propósito); a próxima edição reenvia 124 e o `max_length=120` recusa (422); o
  formulário também limita em 120 (`products-panel.tsx:241`). O vendedor não salva a peça sem encurtar um nome que não
  escolheu.
- A 0008 encurta a base para a chave técnica (`0008:80–87`) e as simulações também (`scenarios.py:689–697`); esta
  cópia ficou para trás. Raro (dois nomes de 120 colidindo).

- **A uma linha do teste (`tests/test_catalog_name_conflict.py:205–218`, 2026-12-05)**: `test_name_over_120_chars_is_422`
  grava `"G" * 120` e para; um segundo igual gravaria o nome de 124 que depois ninguém salva por PUT. Ver TB-60a.

- **Anexo (leitura do `test_scenarios.py`, 2026-12-05)**: o mesmo problema já foi resolvido em outro lugar. O E5-02
  (`test_E5_02_duplicating_a_118_char_name_truncates_the_BASE_with_an_ellipsis`, `test_scenarios.py:1570–1596`)
  corta o nome-base com reticência para `"Cópia de " + nome` caber em 120, e testa o caso que ainda cabe. O `naming.py`
  (019/PR-D) não herdou a lição: `nome + " (2)"` grava 124. Família C11 (lição aplicada a uma cópia só); a correção já
  tem modelo dentro do repositório.

#### TB-31b — `index_name` é parâmetro que o módulo poderia deduzir · ANALISAR · PRIORIZADO (baixo)

- As 8 chamadas passam `index_name=NAME_INDEX[<classe da linha>]` (`filaments` 2, `printers` 2, `products` 2, `boms` 3).
  `NAME_INDEX[type(row)]` dentro da função tira o argumento e a chance de passar o índice errado.

#### TB-31c — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `:38` aponta "precedente `scenarios.py:84`"; a constante está em `scenarios.py:77` — ponteiro por linha, que a regra
  de comentários proíbe.
- Mensagem do 422 em inglês ("too many items share this name").

**Decisão do dono (2026-12-08)** — como sugerido:
- **31a · PRIORIZADO · (ARQ-02)** (família "lição aplicada a uma cópia só"): uma função única "nome derivado que cabe
  no limite" (corta a base com reticência antes do sufixo/prefixo), usada pelo sufixo "(2)", pela duplicação de
  simulações (E5-02) e por qualquer derivação futura; um teste com dois nomes de 120 colidindo prova que o resultado
  cabe e é salvável de novo por PUT (TB-60a).
- **31b · PRIORIZADO (baixo)**: o índice é deduzido pelo tipo da linha (`NAME_INDEX[type(row)]` dentro da função); o
  argumento `index_name` sai das 8 chamadas.
- **31c · PRIORIZADO (baixo)**: ponteiro por símbolo, não por linha; a mensagem do 422 segue o TB-09f (o frontend
  traduz pelo código).


### TB-32 — `backend/app/api/catalog_resolver.py`: o que um produto vale agora · PRIORIZADO · → ARQUITETURA (ARQ-07)

**Origem**: leitura do `catalog_resolver.py` (268 linhas); `product_to_out` e `degraded_or` **executados** em memória
com zeros gravados (script fora do repositório, 2026-12-05).

**Como está** (para não redescobrir):
- Casa pública da regra D3/D6 para produtos, kits e simulações: `live_links` (filtra pelo dono), `product_to_out`
  (link vivo vence; degradado usa as cópias), `apply_product`, `lines_of` (dono na consulta), `resolve_views` (3
  consultas, sem N+1), `degraded_or` (troca só o `NULL`).
- **Elogio**: dois achados de isolamento fechados na consulta, com o porquê ("inalcançável hoje" não é isolamento);
  N+1 trocado por 3 consultas; `degraded_or` documenta uma armadilha real (`Decimal("0.000")` é falso).

#### TB-32a — A armadilha que `degraded_or` resolve ainda está no mesmo arquivo · ANALISAR · PRIORIZADO · (resolvido pelo ARQ-07)

- `product_to_out` usa `valor or Decimal("0")` no ramo degradado (`:98–99`, `:110–113`). Medido com zeros gravados:

  | Campo | Produto degradado | Linha de kit (`degraded_or`) |
  |---|---|---|
  | `costPerRoll` | `"0"` | `"0.00"` |
  | `machineValue` | `"0"` | `"0.00"` |
  | `avgPowerKw` | `"0"` | `"0.0000"` |
  | `maintenanceReservePerHour` | `"0"` | `"0.000000"` |

- Mesmo número, texto diferente: o preço não muda (o frontend lê como número), mas a promessa "byte-identical"
  (SC-305) citada em `degraded_or` não vale para zeros, e o mesmo produto muda de texto quando o link cai.

#### TB-32b — Duplicação admitida e deixada · ANALISAR · PRIORIZADO (baixo) · (ARQ-02)

- `_unresolvable` (`:31–39`) se diz cópia "verbatim" de `products.py::_unresolvable` e `boms.py::_unresolvable`, "fora do
  escopo" — três cópias de 5 linhas; aqui serve só a dois ramos ditos inalcançáveis (`:181`, `:196`).

#### TB-32c — Pequeno · ANALISAR · PRIORIZADO (baixo)

- Docstring de `lines_of` (`:206–211`) em português sem acentos ("nao", "so"), como no TB-07e.

**Decisão do dono (2026-12-08)** — como sugerido:
- **32a · PRIORIZADO · resolvido pelo ARQ-07**: o ramo "usa a cópia" desaparece — o produto lê os valores do
  filamento/impressora pela referência, mesmo marcado como apagado. Regra que fica: nenhum `valor or Decimal("0")` em
  valor do domínio; ausente falha alto (TB-18a).
- **32b · PRIORIZADO (baixo) · (ARQ-02)**: `_unresolvable` num lugar só (ou some com os ramos que o ARQ-07 elimina).
- **32c · PRIORIZADO (baixo)**: acentos na docstring de `lines_of`.


### TB-33 — `backend/app/api/filaments.py`: o cadastro de filamentos · PRIORIZADO

**Origem**: leitura do `filaments.py` (238 linhas); comparação linha a linha com `printers.py` (script fora do
repositório: sem branco/comentário, "Filament/Printer" trocado por um nome neutro, 2026-12-05).

**Como está** (para não redescobrir):
- `FilamentIn` (`extra="forbid"`, recusa nomeada de `defaultWasteGrams`, nome não vazio, custo ≥ 0, peso > 0),
  `FilamentOut`, `_apply`, `_owned_filament` (mesmo 404 para malformado, de outro dono ou apagado), 5 rotas; o apagar
  degrada os produtos na mesma transação.
- **Elogio**: isolamento sólido (o mesmo 404 não revela existência); o campo aposentado recebe recusa que nomeia o
  motivo; apagar mantém o produto inteiro na mesma transação.

#### TB-33a — 72% deste arquivo é o `printers.py` com outro nome · ANALISAR · PRIORIZADO · (ARQ-02)

- Medido: 139 das 193 linhas de código idênticas às do `printers.py` (`In`, `Out`, `_to_out`, `_apply`, `_not_found`,
  `_owned_*`, as 5 rotas, o mesmo `_name_not_blank`).
- Um CRUD genérico de "item de catálogo da conta" (parametrizado pelo modelo e pelos campos) deixaria em cada arquivo
  só os campos e as validações próprias. Casa com o TB-16b (a mesma repetição nos modelos).

- **Repetido nos testes (`tests/test_filaments.py`, `test_printers.py`, 2026-12-05)**: `db_client`, `_premium`, `_post`
  iguais (e de novo no `test_retired_waste_field_wire`); as listas de inválidos já divergiram. Ver TB-59c.

#### TB-33b — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `max_length=120` (`:56`) vale para o texto cru; o `strip` vem depois (`:78`): 118 caracteres + 3 espaços é recusado.
- Origens: a cópia "maior que zero" do TB-11b (`:88`); a lista de colunas do apagamento (`:231–234`), um dos 8 lugares
  do TB-17d; o 500 não declarado (TB-28a).

**Decisão do dono (2026-12-08)** — como sugerido:
- **33a · PRIORIZADO · (ARQ-02)**: CRUD genérico de "item de catálogo da conta" (Template Method / repositório
  genérico, parametrizado pelo modelo e pelos campos), com a base comum dos modelos (TB-16b); cada arquivo fica só
  com os campos e validações próprias; os testes compartilham as listas de casos (TB-59c).
- **33b · PRIORIZADO (baixo)**: um validador único de nome — `strip` primeiro, tamanho depois; o resto já registrado
  (TB-11b, TB-17d/ARQ-07, TB-28a).


### TB-34 — `backend/app/api/printers.py`: o cadastro de impressoras · PRIORIZADO

**Origem**: leitura do `printers.py` (223 linhas); `FilamentIn` e `PrinterIn` **executados** em memória com o mesmo
corpo mais um campo desconhecido (script fora do repositório, 2026-12-05).

**Como está** (para não redescobrir):
- "Espelha os filamentos" (a docstring aponta o original); `machineLifetimeHours` > 0; `maintenanceReservePerHour`
  com padrão 0. 72% das linhas de código idênticas às do `filaments.py` (TB-33a).
- **Elogio**: assume ser espelho e aponta o original, sem repetir a explicação.

#### TB-34a — O espelho divergiu justo na proteção contra campo desconhecido · OBRIGATÓRIA · PRIORIZADO

- `FilamentIn` tem `extra="forbid"` e `filaments.py:42–47` explica por quê ("a mentira silenciosa que este incremento
  existe para matar"). `PrinterIn` não tem. Medido:
  - filamento com campo a mais: **recusado** (`extra_forbidden`);
  - impressora com campo a mais: **aceita**; o campo some e `maintenanceReservePerHour` sai **0** pelo padrão.
- Caso concreto: a reserva enviada com nome errado (versão antiga, digitação) → **201** e impressora com reserva zero; o
  custo da máquina entra mais baixo em todo produto que a usa, sem aviso.
- O TB-33a explica por que acontece: com 72% copiado, cada correção depende de alguém lembrar do outro arquivo.

- **Sem teste (`tests/test_retired_waste_field_wire.py`, `tests/test_printers.py`, 2026-12-05)**: o arquivo cuja docstring
  descreve esta mentira ("`extra="ignore"` [...] silently DROPPED") cobre filamento, produto e kit — não a impressora; e
  o `test_printers` não testa campo desconhecido. Ver TB-59b.

#### TB-34b — Origens já registradas · ANALISAR · PRIORIZADO (cobertos: TB-11b, TB-17d/ARQ-07, TB-33b)

- Cópia "maior que zero" (`:61–65`, TB-11b); lista de colunas no apagamento (`:214–220`, TB-17d); `_name_not_blank` com
  tamanho antes do `strip` (TB-33b).

**Decisão do dono (2026-12-08)** — como sugerido:
- **34a · OBRIGATÓRIA · PRIORIZADO** (família "lição aplicada a uma cópia só"): resolvido na estrutura pelo TB-28b (toda
  entrada recusa campo desconhecido, na base) e pelo TB-33a (CRUD genérico, sem espelho para esquecer). Entra aqui um
  teste gerado a partir da lista de rotas que manda campo desconhecido para CADA rota de escrita e exige 422 — rota nova
  nasce coberta (TB-59b).
- **34b · cobertos** pelo TB-11b, TB-17d/ARQ-07 e TB-33b.


### TB-35 — `backend/app/api/products.py`: o cadastro de produtos · PRIORIZADO · → ARQUITETURA (ARQ-03, ARQ-07)

**Origem**: leitura do `products.py` (504 linhas); `ChannelSlot` e `ProductIn` **executados** em memória (script fora do
repositório), conferidos contra o TF-27a (`docs/homologacao/tecnica/frontend.md`) (2026-12-05).

**Como está** (para não redescobrir):
- Só entradas, nunca preço calculado; link vivo vence, degradado usa as cópias; criação exige os dois links; link que
  não resolve = mesmo 422. Modelos: `ChannelSlot`, `OtherCost`, `PieceInputs` (`forbid`, recusa nomeada de `wasteGrams`,
  teto por campo), `FilamentValues`, `PrinterValues`, `ProductIn`, `ProductOut` (reusa os modelos da entrada),
  `ProductPatchIn` (só o preço fixado, `forbid`, 2 casas). 6 rotas.
- **Elogio**: não há campo para preço calculado; reusar os modelos da entrada na saída acabou com um `as unknown as` no
  frontend; o `PATCH` de um campo obrigatório com o porquê; link inválido sem oráculo de existência.

#### TB-35a — Metade backend do TF-27a: a escolha do canal some · OBRIGATÓRIA · PRIORIZADO · (ARQ-03, opus — com o TF-27a)

- `ChannelSlot` (`:76–105`) só tem `marketplace`, `modality` e as 4 taxas — sem `category`, `sellerType`, `highVolume`,
  `surcharges`. E, sendo `CamelModel` (ignora o desconhecido), descartaria calado mesmo que o frontend os enviasse.
  Medido: canal com os quatro campos é aceito e grava só marketplace, modalidade e taxas.
- Taxa em branco = "resolver pelo catálogo vivo" (docstring do `ChannelSlot`); sem a categoria gravada, uma comissão
  que depende dela (Amazon) é resolvida pela padrão ao reabrir, e o preço muda.
- Corrigir exige as duas pontas (este modelo e `product-mapping.ts`). As simulações guardam a categoria (`config` livre).

- **Vale para o kit também (`api/boms.py:91`, 2026-12-05)**: as linhas usam o mesmo `ChannelSlot`; na linha avulsa a
  escolha do canal some igual (o TF-27a já dizia "no produto e no kit").

- **Sem teste (`tests/test_products.py:54–61`, 2026-12-05)**: o `CHANNEL` de teste só tem marketplace, modalidade e as 4
  taxas; nenhum teste envia `category`/`sellerType`/`highVolume`/`surcharges`. A ida e volta de
  `test_crud_round_trip_inputs_only` pegaria o descarte se o canal os levasse. Ver TB-60a.

#### TB-35b — As regras do filamento e da impressora em três cópias · ANALISAR · PRIORIZADO · (ARQ-07)

- `FilamentValues` (`:158–175`) e `PrinterValues` (`:178–204`) repetem os validadores de `FilamentIn`/`PrinterIn`,
  inclusive a cópia "maior que zero" do TB-11b (`:173`, `:200`).

#### TB-35c — A mesma montagem 4 vezes · ANALISAR · PRIORIZADO (baixo) · (ARQ-02)

- `product_to_out(row, filaments.get(…) if … else None, printers.get(…) if … else None)` em `list_products`
  (`:357–364`), `get_product` (`:406–411`), `fix_product_price` (`:484–489`) e `catalog_resolver.resolve_views`.
- `_resolve_filament`/`_resolve_printer` (`:304–331`) são as `_owned_*` dos outros dois arquivos, trocando 404 por 422.

#### TB-35d — Pequenos · ANALISAR · PRIORIZADO (cobertos: TB-31c, TB-32b, TB-28a)

- Ponteiro por linha "Precedente: `scenarios.py:84`" (`:209`), como no TB-31c.
- `_unresolvable` é uma das três cópias do TB-32b; 500 não declarado (TB-28a).

**Decisão do dono (2026-12-08)** — como sugerido:
- **35a · OBRIGATÓRIA · PRIORIZADO · (ARQ-03, opus)**: como decidido no TF-27a — `ChannelSlot` do produto e do kit ganha
  `category`, `sellerType`, `highVolume` e `surcharges` (com migração), mapeamento num módulo único (o do
  `scenario-bridge`), confirmação no navegador antes; e um teste de ida e volta do produto COM os quatro campos,
  afirmando que voltam iguais (TB-60a).
- **35b · PRIORIZADO · (ARQ-07)**: os valores do filamento e da impressora viram um Objeto de Valor único cada
  ("valores do filamento", "valores da impressora"), com as regras dentro; a entidade os TEM e o produto avulso os
  EMBUTE — mesmo tipo, mesmas regras, num lugar só (somem as cópias de `FilamentValues`/`PrinterValues` e o "maior que
  zero" do TB-11b).
- **35c · PRIORIZADO (baixo) · (ARQ-02)**: "produto com seus vínculos" numa operação só (com o ARQ-07, a própria
  relação do modelo); `_resolve_filament`/`_resolve_printer` vêm do CRUD genérico (TB-33a).
- **35d · cobertos** pelo TB-31c, TB-32b e TB-28a.


### TB-36 — `backend/app/api/price_observations.py`: a observação de preço · PRIORIZADO

**Origem**: leitura do `price_observations.py` (212 linhas), conferido contra `models/observation.py` e
`app/entitlement` (as duas travas) (2026-12-05).

**Como está** (para não redescobrir):
- O servidor valida e guarda; o cliente escreve depois de exibir. Recusas medidas: mais de 2 casas, par repetido no
  lote, mais de 500 itens. Chave desconhecida no item é 422 por validador à mão (não `forbid`, por causa da suíte de
  conformidade). `PUT` = um `INSERT … ON CONFLICT DO UPDATE` para o lote; conta só do token; data do servidor.
- **Elogio**: lote num comando; par repetido recusado antes do banco (evita `cardinality_violation` → 500); a docstring
  de `:55–69` mede quatro combinações `maxItems` × `forbid` e mostra a que trava o gate.

#### TB-36a — Uma decisão do dono presa numa docstring desde 29/08 · ANALISAR · PRIORIZADO (fechada pelo TB-28b)

- `:67–69`: "**Ponto para o dono decidir**" — manter o validador à mão (como está) ou voltar ao `forbid` no item e tirar
  a operação da suíte de conformidade. O código seguiu com a primeira; ninguém fechou a pergunta.

#### TB-36b — A lista de nomes aceitos está à mão · ANALISAR · PRIORIZADO (morre com o 36a)

- `known` (`:84`) lista os 5 nomes camelCase à mão e soma os snake_case do modelo (`:85`). Campo novo esquecido na lista
  seria recusado em camelCase (falha segura, 422). Os aliases podem sair do próprio modelo (`field.alias`).

#### TB-36c — Quem venceu lê o Catálogo e não grava a observação · ANALISAR · PRIORIZADO · (ARQ-01)

- Leitura com `require_catalog_read` (ativo ou vencido); escrita com `require_entitlement` (só ativo). Para quem venceu,
  cada visita tenta gravar e leva 403; o "era R$ …" para na data do vencimento; pelo TF-37, todo erro de transporte vai
  ao Sentry. Não conferido se o frontend evita a chamada. A observação conta como escrita Premium?

- **Preso por teste (`tests/test_price_observations.py:150–161`, 2026-12-05)**: o 403 do `lapsed` ao gravar é fixado
  enquanto a decisão segue aberta (mesmo padrão do TB-29a).

#### TB-36d — O servidor guarda observação de qualquer id · ANALISAR · PRIORIZADO (resolvido pelo ARQ-07)

- `subject_id` não é conferido contra os itens da conta (sem FK, de propósito, TB-19): lotes de 500 ids inexistentes,
  sem limite de chamadas, crescem a tabela com linhas que nunca resolvem; não há limpeza.

#### TB-36e — Pequenos · ANALISAR · PRIORIZADO (cobertos: TB-11d, TB-19)

- Escala de 2 casas (`:16–18`) é o TB-11d, aqui "divergência consciente"; `KIT` no tipo (`:49`) é a pergunta do TB-19b.

**Decisão do dono (2026-12-08)** — como sugerido:
- **36a · PRIORIZADO (fechada pelo TB-28b)**: a pergunta "Ponto para o dono decidir" fica respondida — toda entrada
  recusa campo desconhecido na base; o validador à mão sai; a rota CONTINUA na suíte de conformidade (o tropeço
  `maxItems` × `forbid` é resolvido na configuração da suíte, TB-57); a docstring perde o "ponto para o dono".
- **36b · morre com o 36a** (a lista `known` à mão sai com o validador).
- **36c · PRIORIZADO · (ARQ-01)**: gravar a observação NÃO é escrita Premium — é parte da leitura (o app anota o que
  mostrou); segue a permissão de leitura (`require_catalog_read`: ativo ou vencido), declarada na política central;
  o teste de `test_price_observations.py:150–161` passa a afirmar o 200 para `lapsed` (deixa de fixar decisão aberta).
- **36d · resolvido pelo ARQ-07** (decisão do TB-19): a observação referencia a super-tabela "item precificável" — id
  inexistente é recusado pelo banco; a limpeza segue a vida do item.
- **36e · cobertos** pelo TB-11d e pelo TB-19.


### TB-37 — `backend/app/api/boms.py`: o kit · PRIORIZADO

**Origem**: leitura do `boms.py` (628 linhas), conferido contra `catalog_resolver.py`, `naming.py` e `products.py`
(2026-12-05).

**Como está** (para não redescobrir):
- Salvamento atômico com materialização (ADR-0017): cada linha resolve para um produto vivo; linha avulsa vira produto
  ou referencia um existente com o mesmo `name_norm`; kit e linhas gravados; um `commit`. Linhas: `productId` **ou**
  avulsa completa (`as_product_in`). Saída diz por linha se o produto foi `created` ou `referenced`. `list_boms` em 5
  consultas fixas.
- **Elogio**: atomicidade real (erro na terceira linha desfaz os produtos das duas primeiras); o mapa `minted`
  (`:368–370`) pega duas linhas iguais no mesmo salvamento; consultas fixas no `list_boms`; a resposta diz o que o
  salvamento fez com cada peça.

#### TB-37a — A docstring do módulo descreve a regra antiga de nome igual · ANALISAR · PRIORIZADO (baixo)

- `:13–14`: "an exact `btrim(name)` match … REFERENCES the existing row". Desde 27/08 a busca é por `name_norm` (sem
  caixa nem acento); a docstring de `_dedup_match` (`:281–288`) diz "Era trim + EXATO".

- **Anexo (leitura do `test_boms.py`, 2026-12-05)**: a regra antiga também vive no teste.
  `test_dedup_references_the_existing_live_product_and_supersedes_values` (`:407–440`) diz na docstring
  "btrim-exact name match" e no comentário "Same name (padded — btrim)"; o teste seguinte (`:442–464`) diz que essa
  regra "ERA trim + exato" e que agora o casamento é por `name_norm`. Dois testes seguidos contam regras diferentes.

#### TB-37b — Casamento mais largo, e o que o vendedor digitou é trocado em silêncio · ANALISAR · PRIORIZADO

- Linha avulsa que casa com produto existente: "the submitted typed values are SUPERSEDED by the live ones" (`:382`).
  Antes só nome idêntico disparava; agora "Gancho", "gancho " e "GANCHÓ" também. O vendedor recebe
  `action: "referenced"`; não conferido se a tela avisa que os valores digitados foram descartados.
- Decisão registrada (emenda do ADR-0017), mas o alcance mudou com a unicidade de nome. A troca silenciosa continua
  aceitável?

- **Anexo (leitura do `test_boms.py`, 2026-12-05)**: o mesmo teste (`:407–440`) fixa a substituição dos valores
  digitados ("superseded"). Se a decisão do dono for avisar ou preservar, esse teste muda junto; hoje ele prende o
  comportamento em aberto como se fosse requisito (família do TB-29a).

#### TB-37c — Cada salvamento recria todas as linhas · ANALISAR · PRIORIZADO (baixo)

- O `PUT` apaga e regrava todas as linhas (`:606–610`): cada linha ganha `id` novo a cada salvamento, mesmo sem mudança;
  `BomLineOut` publica esse `id`. Não conferido se o frontend o usa.

#### TB-37d — Origens já registradas · ANALISAR · PRIORIZADO (cobertos)

- Ramo degradado (`:472–499`): um dos 8 lugares do TB-17d e onde moram os zeros do TB-18a. `_unresolvable`
  (`:240–246`): TB-32b. `_owned`/`_resolve_product`: molde do TB-35c. Linha aceita campo desconhecido (TB-28b).

**Decisão do dono (2026-12-08)** — como sugerido:
- **37a · PRIORIZADO (baixo)**: a docstring do módulo e os dois testes seguidos (`test_boms.py:407–464`) passam a contar
  a regra atual (casamento por `name_norm`).
- **37b · PRIORIZADO** (regra "nunca descartar em silêncio o que o vendedor digitou"): linha avulsa que casa por
  `name_norm` com produto existente — valores iguais → referencia; valores diferentes → cria produto novo com sufixo
  "(2)" (regra de nomes do ADR-0033) e a tela avisa ("já existia um 'Gancho' com outros valores; criamos 'Gancho
  (2)'"); salvamento continua atômico; o teste `:407–440` passa a afirmar os dois caminhos (deixa de fixar a decisão
  aberta); emenda datada no ADR-0017.
- **37c · PRIORIZADO (baixo)**: a linha é composição do kit (ARQ-07, *Dependent Mapping*) — apagar e regravar fica;
  conferir se o frontend usa o `id` da linha e, se não, ele sai do `BomLineOut` (a linha é identificada pela posição).
- **37d · cobertos** (TB-17d/18a/ARQ-07, TB-32b, TB-35c, TB-28b).


### TB-38 — `backend/app/api/scenarios.py`: as simulações salvas · PRIORIZADO

**Origem**: leitura do `scenarios.py` (726 linhas), conferido contra `boms.py`, `catalog_resolver.py`,
`models/scenario.py` e o TF-32a (2026-12-05). N+1 lido, não medido (sem banco).

**Como está** (para não redescobrir):
- Guarda intenção, é editável, sem coluna de dinheiro; na leitura só `costBasis` é resolvida (D3 viva / D6 cópia com
  `degraded: true`), o resto volta como gravado. Validação estrutural (versão, `includeMarketplace`, base de custo,
  canais, custos, 256 KB, varredura de valores). Cursor `(created_at, id)`, nunca `OFFSET`. `_resnapshot_cost_basis`
  reescreve o `lastKnown` a cada salvamento (PRODUTO e KIT, E5-01). Rotas: listar (busca `ILIKE` escapada), criar, ler,
  substituir, `PATCH` nome/nota (`forbid`), duplicar ("Cópia de …" com reticências), apagar.
- **Elogio**: validação estrutural explicada ("um bump do pricing-core nunca pode fazer este backend recusar as próprias
  configs") — **responde o TF-32a**: o `config` livre é proposital; o E5-01 corrigido com o porquê; busca escapa `%`, `_`
  e `\`; nome conferido depois do `strip` (ao contrário do TB-33b).

#### TB-38a — A lista tem N+1, e o kit já tinha corrigido isso · ANALISAR · PRIORIZADO

- `list_scenarios` resolve a base de cada simulação em separado (`:546`): PRODUTO até 3 consultas, KIT 3 ou mais. Página
  de 25 ≈ 125 consultas; no `limit=100`, ≈ 500. O `list_boms` resolveu o mesmo com consultas fixas ("escalava contra o
  vendedor Premium").

- **Anexo (leitura do `test_boms.py` + `test_scenarios.py`, 2026-12-05)**: nenhum teste conta consultas. Não há
  `before_cursor_execute` nem contagem de comandos nos dois arquivos: a correção do N+1 do `list_boms` não está presa
  (uma regressão volta em silêncio), e o N+1 do `list_scenarios` não aparece em nada. Um contador de consultas na
  listagem (página de 1 × página de 25 com o mesmo número de comandos) prenderia o kit e exporia a simulação.

#### TB-38b — Dois comentários dizem o contrário do código · ANALISAR · PRIORIZADO (baixo)

- `ScenarioOut.config` (`:180`): "Echoed VERBATIM … the read-time D3/D6 resolver is T022 (PR-B), not this module" — o
  resolvedor está neste módulo (`_render_out`, `:447`) e `costBasis` não volta como gravado.
- `validate_scenario_config` (`:102–104`): "will run on INSERT now and UPDATE in PR-B" — o PR-B saiu em 20/07 e o `PUT`
  já valida. Texto de planejamento lido como estado atual.

#### TB-38c — "Sem nome" em duas formas para a mesma coisa · ANALISAR · PRIORIZADO (baixo)

- Linha de kit degradada: `piece_name: None` em `boms.py:469`, `"name": ""` aqui (`:401`), com comentário dizendo que
  "espelha" o outro.

#### TB-38d — Pequenos · ANALISAR · PRIORIZADO (cobertos)

- `_price_input_dict_from_bom_line` (`:303–330`) é a terceira lista dos 16 `degraded_or` (TB-17d);
  `_resolve_product_last_known` (`:333–358`) repete a montagem do TB-35c pela quinta vez.
- `:75–79` cita `VARCHAR(120)`, `ck_scenarios_name_len`, `ck_scenarios_note_len` — nenhum existe (TB-20b).
- Nomes que parecem número (TB-11a) batem aqui pela varredura do `config` (`:137`).

**Decisão do dono (2026-12-08)** — como sugerido:
- **38a · PRIORIZADO**: `list_scenarios` resolve todas as bases em consultas fixas (com o ARQ-07, carregamento junto
  pela referência); anti-recorrência: teste de contagem de consultas para TODA rota de listagem (página de 1 e de 25
  com o mesmo número de comandos) — prende a correção do `list_boms` e expõe esta. É o caso que o resumo de passos do
  ARQ-05 mostra sozinho.
- **38b · PRIORIZADO (baixo)**: os dois comentários de planejamento (`ScenarioOut.config`, `validate_scenario_config`)
  passam a descrever o estado atual.
- **38c · PRIORIZADO (baixo)**: com o ARQ-07 a linha degradada tem o nome do produto marcado como apagado; regra que
  fica: ausência tem uma representação só (`None`).
- **38d · cobertos** (TB-17d/ARQ-07, TB-35c, TB-20b, TB-11a).


### TB-39 — `backend/app/api/history.py`: o histórico · PRIORIZADO

**Origem**: leitura do `history.py` (589 linhas); `SnapshotIn` **executado** em memória (script fora do repositório),
conferido contra o TF-25a (`frontend.md`) (2026-12-05).

**Como está** (para não redescobrir):
- O servidor é escrivão: só o `POST` escreve campos congelados (sem `PUT`); idempotente por `clientSnapshotId`
  (`ON CONFLICT DO NOTHING` + releitura; reenvio = 200; reenvio de apagado = 404, sem ressuscitar); data do aparelho.
- Guardas na ordem do custo: profundidade 64 (iterativa), 512 KB, varredura de valores, `kind`/`modelVersion`/total
  amarrados, bloco de desconto que fecha, faixas. Lista por cursor sobre a data do aparelho; filtros com fuso
  obrigatório; `PATCH` só do rótulo, sensível a presença.
- **Elogio**: o pensamento mais rigoroso do backend — "500 vira laço infinito no outbox" aplicado em cada guarda e as
  guardas ordenadas; profundidade iterativa de propósito; o 200 do reenvio declarado no contrato; `PATCH` distingue
  omitido de `null`; `owned_snapshot` público para o `export.py` não copiar a regra de dono.

#### TB-39a — O TF-25a continua aberto no desconto em R$ · OBRIGATÓRIA · PRIORIZADO

- No modo percentual o servidor fecha: `amount == bruto × value / 100` (`:180–187`) e `value ≤ 100`. No modo **AMOUNT**
  nada confere que o abatimento é o valor digitado. Medido: `mode: AMOUNT, value: "50.00", amount: "10.00"` é **aceito**.
- O caso do TF-25a em reais (R$ 150 digitados num total de R$ 100; o frontend grava `amount: "0.00"`) passa, e o
  documento congelado e enviado declara "desconto de R$ 150" valendo zero. Falta `if mode == "AMOUNT" and amount != value`.

#### TB-39b — A data do aparelho aceita data sem fuso, numa linha imutável · OBRIGATÓRIA · PRIORIZADO

- Medido: `deviceQuotedAt: "2026-07-13T10:00:00"` (sem `Z`/offset) é aceito com `tzinfo = None` (`:198`, `datetime` e não
  `AwareDatetime`). A coluna é `timestamptz`: o Postgres lê como UTC e a data fica deslocada pelo fuso, para sempre.
- A docstring da lista (`:494–499`) conta o mesmo defeito corrigido nos filtros (E4-05), não no registro. O frontend
  provavelmente envia com `Z`; a guarda do servidor não exige.

#### TB-39c — Reenvio com conteúdo diferente é aceito em silêncio · ANALISAR · PRIORIZADO

- Mesmo `clientSnapshotId` com outro `payload` → 200 com a linha antiga; o novo orçamento some sem aviso nem log de
  divergência. A idempotência é certa; comparar o corpo ou registrar a diferença deixaria o defeito visível.

#### TB-39d — O rótulo não tem limite · ANALISAR · PRIORIZADO (baixo)

- `label` aceita qualquer tamanho no registro e no `PATCH` (medido: 5.000 caracteres); o frontend limita em 120 e o banco
  não tem `CHECK`. Único texto livre do snapshot sem teto.

#### TB-39e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `SnapshotOut.kind`/`headline_basis` como `str` no contrato (`:305`), classe do TB-29b.
- Comentários de `:81–84` e `:268` em português sem acentos.
- O mapa da base do total tem seis espelhos (dict, `Literal`, dois em `services/quote_render.py`, `CASE` da 0009, `CHECK`
  do modelo); `test_history_basis_mirror.py` mantém quatro iguais; `CASE` e `CHECK` ficam fora.
- O TB-11a nasce aqui na prática: é este `POST` que recusa o orçamento (`:243`).

**Decisão do dono (2026-12-08)** — como sugerido:
- **39a · OBRIGATÓRIA · PRIORIZADO** (parte 3 do TF-25a): no modo `AMOUNT`, o servidor exige `amount == value` e
  `value <= bruto`; um teste para cada.
- **39b · OBRIGATÓRIA · PRIORIZADO**: `deviceQuotedAt` como `AwareDatetime` — data sem fuso é recusada (422); um teste
  prova (a correção do E4-05 estendida do filtro ao registro).
- **39c · PRIORIZADO** (padrão de chave de idempotência, como o Stripe): mesmo `clientSnapshotId` com o mesmo corpo →
  200; com corpo diferente → 409 com código próprio e `warning` no log (ARQ-05).
- **39d · PRIORIZADO (baixo)**: `label` com o limite da constante única (TB-20b), na API (registro e `PATCH`) e numa
  trava no banco.
- **39e · PRIORIZADO (baixo)**: `kind`/`headline_basis` como `Literal` no contrato (TB-29b); acentos; o mapa
  tipo → base do total numa fonte só, com o `CASE`/`CHECK` do banco conferidos pelo teste de travas do TB-14d.


### TB-40 — `backend/app/api/export.py`: o PDF e o CSV · PRIORIZADO

**Origem**: leitura do `export.py` (109 linhas), conferido contra `auth.py` (`run_in_threadpool`) e o `Dockerfile`
(TB-04) (2026-12-05). Tempo de um PDF grande não medido (o renderizador é do grupo `services/`).

**Como está** (para não redescobrir):
- Duas rotas atrás de `require_entitlement` (só ativo): o servidor gera, então quem venceu ou nunca assinou não recebe
  nenhum byte. `_FILE` declara `format: binary` para o cliente tipar `Blob`. CSV com `load_only` das 6 colunas usadas; PDF
  de um registro, custos internos só se pedido, vendedor pelo token.
- **Elogio**: `load_only` tira o JSONB de cada linha com o custo explicado; a declaração do contrato medida contra o
  gerador; regra de dono por `owned_snapshot`, sem cópia.

#### TB-40a — Gerar o PDF trava o servidor inteiro enquanto dura · ANALISAR · PRIORIZADO

- `export_quote_pdf`/`export_history_csv` são `async def` e chamam `render_quote_pdf` (`:106`) e `build_history_csv`
  (`:75`) direto: CPU síncrona (reportlab) dentro do laço. Enquanto um PDF é desenhado, nenhuma outra requisição do
  processo anda (nem `/health`); o `Dockerfile` sobe um uvicorn só, sem `--workers`.
- O projeto conhece a solução: `auth.py` roda o Firebase com `run_in_threadpool`; aqui não foi aplicada.

- **Medido (`services/quote_render.py`, `render_quote_pdf` em memória, 2026-12-05)**: 1 linha 5 ms · 50 linhas 11 ms ·
  500 linhas 97 ms · 2000 linhas 461 ms (58 KiB). Nada que li no `history.py` limita o número de linhas de um QUOTE ou
  KIT; durante o render o worker não atende ninguém. Irrelevante no uso normal.

#### TB-40b — O CSV monta o histórico inteiro na memória · ANALISAR · PRIORIZADO (baixo)

- Histórico ilimitado por decisão (A29, por isso a lista é paginada); o CSV carrega todas as linhas e devolve um texto
  só. O `load_only` reduz o peso; falta a resposta em fluxo.

#### TB-40c — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Nomes de arquivo fixos (`orcamento.pdf`, `historico.csv`); o frontend já lê o `Content-Disposition` — oportunidade de
  pôr rótulo/data no nome.
- 500 não declarado (TB-28a); aqui, pelo TB-06a, chega ao vendedor como "sem conexão".

**Decisão do dono (2026-12-08)** — como sugerido:
- **40a · PRIORIZADO**: `render_quote_pdf` e `build_history_csv` rodam fora do laço (`run_in_threadpool`, como o
  `auth.py`); um limite de linhas por orçamento, decidido e escrito (o renderizador é julgado no TB-49).
- **40b · PRIORIZADO (baixo)**: CSV em fluxo (`StreamingResponse`), lendo o banco em blocos.
- **40c · PRIORIZADO (baixo)**: nome do arquivo com rótulo e data (o frontend já lê o `Content-Disposition`); 500 pelo
  TB-28a/TB-06a.


### TB-41 — `backend/app/api/billing.py`: a cobrança · PRIORIZADO

**Origem**: leitura do `api/billing.py` (384 linhas), conferido contra `billing/providers/mercadopago.py`
(`_RAW_AUDIT_FIELDS`) e `billing/states.py` (2026-12-05).

**Como está** (para não redescobrir):
- Webhook: corpo → `x-signature` (com `data.id` da query primeiro, E6-02) → `live_mode` × ambiente → consulta ao MP →
  `grant_writer`. Respostas: 200 rápido, 401, 422, 503 para pedir reenvio (015/A2). Checkout: plano pelo período (503 se
  ausente), pré-aprovação, URL do MP; 409 com assinatura aberta. Assinatura: espelho ou `null`; cancelamento no MP
  primeiro, sem parâmetro. Play: só com a flag, e mesmo assim 503 até o T036.
- **Elogio**: verificar antes de consultar, nada toca o banco antes da assinatura; o 503 honesto e útil (o MP reenvia);
  cancelamento sem como apontar para outra conta; `play_router` novo a cada chamada (com o vazamento entre testes que
  isso evitou contado na docstring).

#### TB-41a — A "segunda guarda" de ambiente confia num campo que a assinatura não cobre · ANALISAR · PRIORIZADO (segurança, baixo alcance)

- A assinatura do MP cobre `data.id`, `x-request-id` e o horário, não o corpo. A guarda de `live_mode` (`:116–121`),
  dita "independente", lê `body.get("live_mode")`: quem reenvia uma notificação capturada troca `live_mode` (e `type`).
- A proteção real segue (segredo por ambiente + consulta ao MP com o nosso token), mas a guarda não é independente. O
  recurso consultado traz o próprio `live_mode` (guardado por `_prune_raw`, `mercadopago.py:80`); conferir **ele** faria a
  guarda valer. Validade do horário da assinatura: conferir em `billing/signature.py`.

- **Respondido (`billing/signature.py`, 2026-12-05)**: o manifesto (`signature.py:36`) confirma que o corpo não é
  coberto; há janela de 300 s, e dentro dela o reenvio é inofensivo para concessões (`event_key` único).

#### TB-41b — Origens já registradas · ANALISAR · PRIORIZADO (cobertos)

- URL de volta de `cors_origins[0]` (`:196`, TB-07b); checkout abandonado → 409 (`:231–237`, TB-15a); 409 com
  `VALIDATION_ERROR` (`:235`, TB-09d); `get_settings()` direto nas três rotas (`:85`, `:210`, `:309`, TB-06b).

#### TB-41c — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `SubscriptionOut.status` e `WebhookAck.status` como `str` (`:265`, `:65`); os estados existem em `billing/states.py`
  (classe do TB-29b).
- As rotas do Play não declaram o 503 que sempre devolvem.
- Comentários em português sem acentos (`:11–12`, `:334–335`, `:341–347`, `:360–363`, `:375–377`), como no TB-07e.

**Decisão do dono (2026-12-08)** — como sugerido:
- **41a · PRIORIZADO (segurança, baixo alcance)**: a guarda de ambiente passa a conferir o `live_mode` do RECURSO
  consultado ao MP (com o nosso token; já guardado por `_prune_raw`), não o do corpo do aviso — vira independente de
  verdade; o `seguranca` revisa.
- **41b · cobertos** (TB-07b, TB-15a, TB-09d, TB-06b).
- **41c · PRIORIZADO (baixo)**: `SubscriptionOut.status`/`WebhookAck.status` como `Literal` dos estados de
  `billing/states.py` (TB-29b); as rotas do Play declaram o 503; acentos nos comentários.


### TB-42 — `backend/app/billing/signature.py`: a assinatura do Mercado Pago · PRIORIZADO

**Origem**: leitura do `signature.py` (82 linhas), conferido contra `api/billing.py` e o TB-41a (2026-12-05).

**Como está** (para não redescobrir):
- Manifesto `id:<data.id>;request-id:<x-request-id>;ts:<ts>;` (id em minúsculas), HMAC-SHA256 com o segredo do
  ambiente, `compare_digest`; janela de 300 s; recusa com o motivo no log; nunca lança exceção.
- **Elogio**: curto, recusar é devolver `False`, comparação em tempo constante; a Onda 7 pôs o motivo de cada recusa no
  log sem mudar retorno; regex estrita `ts=<dígitos>,v1=<64 hex>`.

#### TB-42a — A janela de 300 s ficou "a confirmar" na docstring desde 21/07 · ANALISAR · PRIORIZADO

- `:13–15`: "Flagged for confirmation at the seguranca PR-A review gate (T017); trivially tunable … if the owner sets a
  different value". Sem registro de confirmação; a frase segue no futuro (padrão do TB-36a). Confirmar os 300 s e tirar
  a pendência do código.

#### TB-42b — Notificação sem `data.id` é recusada de imediato · ANALISAR · PRIORIZADO (baixo)

- `:64–66`. A documentação do MP manda omitir essa parte do manifesto quando o id não vem; os dois tipos tratados hoje
  sempre trazem id. Vale para quando entrar um tipo novo.

**Decisão do dono (2026-12-08)** — como sugerido:
- **42a · PRIORIZADO**: a janela de 300 s é confirmada (padrão de mercado — 5 min, como o Stripe), registrada num DEC;
  a pendência sai da docstring; o `seguranca` ratifica. Item novo para o **T002**: medir se o reenvio do MP (depois de
  um 503) traz horário NOVO na assinatura — se trouxer o original, a janela recusaria reenvios legítimos e é revista
  antes de produção.
- **42b · PRIORIZADO (baixo)**: seguir a documentação do MP — sem `data.id`, a parte `id:` sai do manifesto (não
  recusa); um teste para o caso sem id.


### TB-43 — `billing/__init__.py`, `events.py`, `states.py`, `providers/__init__.py`: o vocabulário da cobrança · PRIORIZADO

**Origem**: leitura dos quatro arquivos (103 linhas), conferidos contra `models/billing.py`, `alembic/versions/0005`,
`checkout.py`, `api/billing.py` e `providers/mercadopago.py` (2026-12-05).

**Como está** (para não redescobrir):
- `billing/__init__`: novo escritor do livro, sem editar a regra de leitura; webhook e reconciliação chegam ao mesmo
  ponto final, consultando o provedor antes e usando `event_key`. `events.py`: `EventKind` + `VerifiedEvent` (formato
  único, agnóstico ao provedor). `states.py`: `SubscriptionStatus` (`StrEnum`) + `NON_TERMINAL_STATUSES`.
- **Elogio**: `states.py` tirou strings soltas de quatro arquivos (48 usos); `StrEnum` com o porquê; não criar
  `GrantSource` aqui é bem argumentado; `VerifiedEvent` é o funil certo.

#### TB-43a — "Abertos" em dois lugares sem ligação, e corrigir o TB-15a passa por aqui · ANALISAR · PRIORIZADO

- `NON_TERMINAL_STATUSES` (`states.py:41–46`) decide "assinatura em andamento" na aplicação (`checkout.py:65`); o índice
  `uq_subscriptions_one_active` repete a lista à mão no `WHERE` (`models/billing.py:57`, `0005:109`). Tirar `pending`
  daqui (a correção natural do TB-15a) sem mexer no índice faz a aplicação deixar passar e o banco recusar: 500 no
  checkout ("sem conexão", TB-06a).
- Idem `SubscriptionStatus` × `CHECK status_enum` e `EventKind` × `CHECK kind_enum` (`models/billing.py:46`, `:102`). A
  docstring diz que a divergência fica "fácil de ver"; não fica conferida (TB-14d).

#### TB-43b — O `PaymentProvider` que as docstrings citam não existe · ANALISAR · PRIORIZADO

- `events.py:3` e `providers/__init__.py:5` falam de "implementações de `PaymentProvider`"; não há `Protocol` nem classe
  com esse nome em `app/`. Rotas e checkout constroem `MercadoPagoProvider` direto (`api/billing.py:127, 220, 309`).
  O agnóstico vale do `VerifiedEvent` para a frente; a interface terá de nascer com o Play.

#### TB-43c — `raw` dito "verbatim" · ANALISAR · PRIORIZADO (baixo)

- `VerifiedEvent.raw` (`events.py:33`): "The looked-up resource, verbatim"; o provedor grava `_prune_raw(...)`
  (`mercadopago.py:240, 267`), lista fechada de 10 campos. A poda é a decisão certa (SC-706); o comentário diz o contrário.

**Decisão do dono (2026-12-08)** — como sugerido:
- **43a · PRIORIZADO**: o teste de travas do TB-14d passa a comparar também o predicado do índice parcial
  `uq_subscriptions_one_active` com `NON_TERMINAL_STATUSES`, e as listas de valores de `status_enum`/`kind_enum` com
  `SubscriptionStatus`/`EventKind` — divergiu, o gate quebra (necessário antes de mexer no TB-15a).
- **43b · PRIORIZADO** (POO: Strategy + Inversão de Dependência): a interface `PaymentProvider` passa a existir
  (`Protocol`); as rotas e o checkout recebem o provedor por injeção de dependência (`Depends`) em vez de construir o
  `MercadoPagoProvider` em três lugares; os testes trocam pelo simulador sem truques (TB-55); o Play (T036) nasce como
  segunda implementação sem tocar nas rotas.
- **43c · PRIORIZADO (baixo)**: o comentário de `VerifiedEvent.raw` passa a dizer "podado" (lista fechada de
  `_prune_raw`, SC-706).


### TB-44 — `backend/app/billing/providers/mercadopago.py`: o cliente do Mercado Pago · PRIORIZADO

**Origem**: leitura do `mercadopago.py` (276 linhas); `lookup_verified_event` **executado** em memória contra respostas
simuladas (`httpx.MockTransport` via `set_test_transport`, script fora do repositório, 2026-12-05).

**Como está** (para não redescobrir):
- `httpx` fino, sem SDK; todo método consulta o recurso. `ProviderUnavailable` = "não consegui perguntar" × `None` =
  "não existe" (015/A2). `_approved_kind` (approved → pagamento; refunded/cancelled → estorno; charged_back →
  chargeback; resto → recusa). `_prune_raw` com lista fechada.
- **Elogio**: "não achei" × "não consegui perguntar" é correção que salva dinheiro, com o porquê em `_get`; exceção em
  vez de um terceiro retorno ("um `None` extra seria fácil de ignorar"); a poda tira CPF, e-mail e cartão.

#### TB-44a — A 015/A2 só vale para 5xx: um token errado joga pagamentos fora em silêncio · OBRIGATÓRIA · PRIORIZADO

- Medido:

  | MP responde | Código | Webhook |
  |---|---|---|
  | 503 | `ProviderUnavailable` | 503, MP reenvia ✔ |
  | 404 | `None` | 200 "ignored" ✔ |
  | **401 / 403 / 429** | `None` | **200 "ignored"** — evento descartado |
  | 200 com HTML | `JSONDecodeError` | 500 genérico |

- `_get` só trata `>= 500` como indisponível (`:153`); todo outro não-200 vira "não existe" (`:155–156`). Com token
  vencido/ausente, sem permissão ou limitado, o webhook responde 200 e o MP para de reenviar: pagamento aprovado que
  nunca vira concessão.
- Junta com o TB-06c: sem `mp_access_token` o cliente sai sem `Authorization` (medido), toda consulta dá 401, e o log de
  boot diz `billing_configured: true`. Só 404 (talvez 400) é "não existe".

- **Nunca exercido (`tests/mp_stub/stub.py`, 2026-12-05)**: o stub só responde 200/201/400/404 — nunca 401/403/429 nem
  HTML. Ver TB-55a.

- **Anexo — o teste que protege a 015/A2 não tem este caso (leitura do `test_billing_webhook_unavailable.py`,
  2026-12-06)**: cobre 404, conexão recusada, 500 e corpo que não é objeto; nenhum 401/403/429. E `>= 500` (`:144`)
  aceita um 500 de exceção (`raise_server_exceptions=False`): o 503 honesto não se distingue de um crash.

#### TB-44b — "Corpo ilegível" não cai onde a docstring diz · ANALISAR · PRIORIZADO

- A docstring de `ProviderUnavailable` (`:30`) inclui "corpo ilegível"; um 200 não-JSON estoura `JSONDecodeError` em
  `resp.json()` (`:157`), fora do `try` → 500 genérico. No webhook o MP reenvia (sem perda); na reconciliação derruba a
  rodada, e o 500 sai sem CORS (TB-06a) e sem motivo.

#### TB-44c — Pagamento `cancelled` tratado como estorno, semântica não confirmada · ANALISAR · PRIORIZADO (confirmar no T002)

- `"cancelled": "refund"` (`:58`), e estorno revoga na hora. Se, no MP real, `cancelled` num pagamento autorizado
  significar "cobrança agendada cancelada" (ex.: o vendedor cancelou a assinatura), quem cancelou para o fim do período
  perderia o Premium já pago no ato — contra a US4 ("sair não lhe custa nada do que já pagou"). Confirmar no sandbox,
  junto com o TB-15b.

#### TB-44d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `MP_API_BASE_URL` (`:26`) sem uso; vale `settings.mp_base_url`.
- `/authorized_payments/search` lido só na primeira página; se o MP paginar, uma assinatura longa esconderia o pagamento
  mais recente da reconciliação (confirmar no T002).
- Comentário de `_REFUND_STATUSES` (`:51–54`) sem acentos.

**Decisão do dono (2026-12-08)** — como sugerido:
- **44a · OBRIGATÓRIA · PRIORIZADO**: só 404 é "não existe"; 401/403 viram `ProviderUnavailable` com log de ERRO
  (problema de configuração — ARQ-05); 429 também é `ProviderUnavailable` (o MP reenvia); o stub aprende a responder
  401, 403, 429 e HTML (TB-55a) e há um teste para cada; o teste da 015/A2 passa a distinguir o 503 honesto de um 500 de
  exceção.
- **44b · PRIORIZADO**: corpo não-JSON (ou que não é objeto) vira `ProviderUnavailable`, como a docstring promete
  (`resp.json()` dentro da proteção); teste no webhook e na reconciliação.
- **44c · PRIORIZADO (confirmar no T002)**: até a confirmação, errar a favor do cliente — `cancelled` NÃO revoga
  (gera `warning` e fica para a reconciliação); revogar na hora só com `refunded` e `charged_back`; o T002 decide o
  mapeamento final (junto do TB-15b).
- **44d · PRIORIZADO (baixo)**: `MP_API_BASE_URL` sem uso sai; `/authorized_payments/search` paginado (confirmar o
  formato no T002); acentos.


### TB-45 — `backend/app/billing/checkout.py`: o início do checkout · PRIORIZADO

**Origem**: leitura do `checkout.py` (102 linhas), conferido contra `api/naming.py` (`_violated_constraint`) e
`models/billing.py` (2026-12-05).

**Como está** (para não redescobrir):
- Login sim, Premium não; nunca grava concessão (só a assinatura `pending`). Ordem: conta → recusa se já houver aberta →
  pré-aprovação no MP → assinatura `pending` → corrida no `commit` vira conflito.
- **Elogio**: fronteira clara (o único escritor de concessão segue o `grant_writer`); corrida de dois cliques com
  checagem na aplicação + índice do banco; curto.

#### TB-45a — "Zero estado parcial" vale para a falha do MP, não para a daqui · ANALISAR · PRIORIZADO

- Se o `commit` falha (a corrida de `:96–100`, ou outro erro), a pré-aprovação já existe no MP (`:73`) e fica órfã. A
  docstring diz "no cleanup rule needed — there is nothing to clean up" (`:9`), mas o caminho que ela trata como esperado
  deixa isso. Risco baixo (o `init_point` órfão não volta a ninguém); um pagamento por ele cairia em "assinatura
  desconhecida".

#### TB-45b — Qualquer erro de integridade vira "já existe assinatura aberta" · ANALISAR · PRIORIZADO (baixo)

- `except IntegrityError` (`:96`) traduz toda violação em 409; colisão do `mp_preapproval_id` único ou de FK viraria o
  mesmo 409 enganoso. O `naming.py` confere o nome da restrição (`_violated_constraint`); aqui não.

#### TB-45c — Origens já registradas · ANALISAR · PRIORIZADO (cobertos)

- `pending` que tranca a conta (`:61–71`, `:90`): TB-15a. E-mail em `payer_ref` (`:91`): TB-15d. Lista "abertos" (`:65`):
  TB-43a.

**Decisão do dono (2026-12-08)** — como sugerido:
- **45a · PRIORIZADO**: a ordem se inverte — (1) reservar: gravar a `pending` sem o id do MP (o índice barra a corrida
  ANTES de falar com o MP); (2) chamar o MP; (3) gravar o id na reserva; se o MP falhar, a reserva é desfeita. Nunca
  existe pré-aprovação no MP sem a linha do nosso lado; encaixa com o "checkout novo substitui o pendente" do TB-15a; a
  docstring "nothing to clean up" passa a ser verdadeira.
- **45b · PRIORIZADO (baixo)**: conferir o nome da trava violada (como o `_violated_constraint` do `naming.py`): só
  `uq_subscriptions_one_active` vira 409, com código próprio de conflito (TB-09d); o resto é erro inesperado de verdade,
  logado como tal.
- **45c · cobertos** (TB-15a, TB-15d, TB-43a).


### TB-46 — `backend/app/billing/grant_writer.py`: o único escritor de concessões pagas · PRIORIZADO

**Origem**: leitura do `grant_writer.py` (267 linhas), conferido contra `models/account.py`, `models/billing.py` e
`providers/mercadopago.py` (2026-12-05). Itens lidos, não medidos.

**Como está** (para não redescobrir):
- Carência = `max(10 dias MP, 7 dias piso do dono)`. `process_verified_event`: acha a assinatura só pelo id consultado;
  recusa → `_open_grace`; estorno/chargeback → `_revoke_for_refund`; pagamento sem `period_end` não concede (L2-N1);
  evento + concessão na mesma transação, `ON CONFLICT DO NOTHING`. Carência ancorada em `current_period_end`; estorno
  revoga as concessões de pagamento ativas da assinatura, sem tocar cortesia nem vencidas.
- **Elogio**: o mais cuidadoso da cobrança — três caminhos pelo mesmo `UNIQUE`; carência ancorada no período pago (com o
  porquê); o estorno não reescreve o motivo de quem parou de renovar; L2-N1 e o "irmão" fecham o "para sempre".

#### TB-46a — Um estorno revoga todas as concessões pagas ativas, não só a do pagamento estornado · ANALISAR · PRIORIZADO · (ARQ-07)

- A busca (`:239–255`) filtra por `subscription_id`, `source='payment'`, não revogada, não vencida; a concessão não guarda
  de qual pagamento veio (o `event_key` fica no inbox, sem ligação).
- Caso: pagou janeiro, fevereiro e março; pede estorno de janeiro → a concessão de março, paga e válida, é revogada.
  A docstring diz "o grant de pagamento ATIVO" (singular). Se não deve derrubar, a concessão precisa guardar o pagamento
  de origem.

- **Também pelo operador (`scripts/grant_premium.py:104–115`, 2026-12-05)**: o `revoke` do CLI derruba toda concessão
  ativa, `payment` incluída. Ver TB-53a.

- **Anexo — invisível nos testes (leitura do `test_billing_refund.py`, 2026-12-06)**: todo teste de estorno tem um
  único grant pago. O "chargeback depois do lapso é só auditoria" (`:230`) justifica não revogar para não sobrescrever
  o motivo de quem deixou de renovar; com uma renovação no meio, o chargeback de janeiro que chega em março revoga
  março (pago e válido). Um teste com dois grants pagos mostraria.

#### TB-46b — Eventos fora de ordem fazem o estado andar para trás, e um deles dá 10 dias de graça · OBRIGATÓRIA · PRIORIZADO

- Nenhum caminho confere se o evento é mais antigo que o estado; o MP reenvia a cada 15 min, e a reconciliação processa
  na ordem em que o MP lista.
- Recusa atrasada após a aprovação: `current_period_end` já avançou para P2; `_open_grace` cria concessão até P2 + 10
  dias (**10 dias além do pago**) e põe `grace` numa conta em dia.
- Pagamento antigo após um novo: `sub.current_period_end = period_end` (`:123`) sobrescreve e a data volta; concessões
  certas, mas a Conta mostra "renova em" passado e a próxima carência se ancora nela.
- `max(atual, novo)` no período e ignorar recusa de período já pago fechariam os dois.

- **Mais um caso (`billing/subscription.py`, 2026-12-05)**: um pagamento que chega depois do cancelamento (webhook
  atrasado ou reconciliação) põe o status de volta em `authorized` (`:122`), e a Conta volta a dizer "renova em".

#### TB-46c — A docstring do módulo é de antes da PR-C · ANALISAR · PRIORIZADO (baixo)

- "`refund`/`chargeback` seguem território da PR-C e NÃO são inventados aqui" (`:7–9`), e `_revoke_for_refund` está aqui;
  o L2-N1 (`:89–91`) diz "refund/chargeback revocation is a later task".

#### TB-46d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `ProcessResult.granted` também significa "revoguei" (`:267`); o webhook responde `"ok"` pelos dois.
- A carência é `source='payment'` (`:177`): o livro não distingue "pagou" de "em carência".
- `:169–171` diz que carências empilhadas "prorrogariam o premium"; com a âncora no período pago não prorrogam — o risco
  real é o do TB-46b.
- Comentários sem acentos (`:77–78`, `:140–146`, `:199–215`, `:231–233`).

**Decisão do dono (2026-12-08)** — como sugerido:
- **46a · PRIORIZADO · (ARQ-07 — relacionamento definido)**: a concessão passa a referenciar o pagamento que a originou;
  o estorno/chargeback revoga só a concessão daquele pagamento; teste com duas concessões pagas (estorno de janeiro
  não derruba março); o `revoke` do CLI segue a mesma regra (TB-53a).
- **46b · OBRIGATÓRIA · PRIORIZADO**: o estado só anda para frente — `current_period_end = max(atual, novo)`; recusa
  de período já pago é ignorada (com log); cancelamento é terminal (pagamento atrasado não reabre `authorized`);
  testes com sequências embaralhadas de eventos provam que a ordem não muda o resultado (como a fila do hotfix A3).
- **46c · PRIORIZADO (baixo)**: a docstring do módulo e o comentário do L2-N1 passam a descrever o estado atual
  (estorno/chargeback estão aqui).
- **46d · PRIORIZADO (baixo)**: `ProcessResult` vira tipo com os casos explícitos (concedeu / revogou / carência /
  ignorou); o livro marca a carência como carência (não só `payment`); comentário do risco corrigido (o real é o 46b);
  acentos.


### TB-47 — `backend/app/billing/subscription.py`: ler e cancelar a assinatura · PRIORIZADO

**Origem**: leitura do `subscription.py` (145 linhas), conferido contra todos os escritores de `Subscription.status` em
`app/`, `grant_writer.py`, `reconcile.py` e `apps/web/src/features/billing/plan-view.ts` (2026-12-05). Lido, não medido.

**Como está** (para não redescobrir):
- Cancelar não escreve no livro nem apaga nada; o MP é chamado antes e só a confirmação espelha `cancelled`; já cancelada
  volta como está. `cancelAtPeriodEnd` = `status == cancelled` (sem relógio); `graceUntil` = maior `expires_at` não
  revogado, só em `grace`.
- **Elogio**: "dois caminhos para o mesmo desfecho é como um deles fica sem teste"; `cancelAtPeriodEnd` que não vira
  falso à meia-noite; `graceUntil` lido da própria concessão.

#### TB-47a — O cancelamento feito do lado do MP nunca chega ao espelho, e a conta fica trancada · OBRIGATÓRIA · PRIORIZADO

- Escritores de `status` em todo `app/`: checkout (`pending`), `grant_writer` (`authorized`, `grace`), este arquivo
  (`cancelled`, só pelo botão). O webhook de pré-aprovação cancelada vira `cancel` e o `grant_writer` o ignora
  (`grant_writer.py:76–80`); a reconciliação só lê pagamentos, nunca o status da pré-aprovação.
- O `grant_writer.py:32–34` registra, medido na doc do MP: "auto-cancelamento após 3 recusas". O vendedor cujo cartão
  falha três vezes fica em `grace` aqui para sempre; `grace` é "aberta" → todo checkout novo dá 409 (não assina de
  novo); a reconciliação repete a consulta dessa assinatura em toda rodada.
- Igual para quem cancela pelo site do MP. Saída única: o botão "cancelar" do app pedindo ao MP para cancelar o já
  cancelado — se o MP não responder 200/201, 503 para sempre (confirmar no T002).

- **A reconciliação não cura (`billing/reconcile.py`, 2026-12-05)**: ela só lê pagamentos, nunca o status da
  pré-aprovação, e só olha assinaturas abertas. Um estorno perdido de uma assinatura já `cancelled` também nunca é
  curado: o vendedor segue Premium até o fim do período pago.

- **Invisível ao stub (`tests/mp_stub/stub.py`, 2026-12-05)**: ele não cancela sozinho após 3 recusas nem "pelo site
  do MP". Ver TB-55a.

#### TB-47b — Quem cancela durante a carência ganha a carência inteira · ANALISAR · PRIORIZADO

- Cancelar em `grace` para as tentativas do MP e muda o status, mas a concessão de carência (período pago + 10 dias)
  segue. A carência existe "enquanto o MP tenta"; depois do cancelamento ninguém tenta. A carência sobrevive ao
  cancelamento?

#### TB-47c — `paused` é estado que nada escreve · ANALISAR · PRIORIZADO (baixo; com o 47a)

- Está no `CHECK`, no enum, em `NON_TERMINAL_STATUSES` e no índice único; nenhum código o grava. Ou é espelho de um
  status do MP que o espelho nunca recebe (TB-47a), ou é estado morto.

**Decisão do dono (2026-12-08)** — como sugerido:
- **47a · OBRIGATÓRIA · PRIORIZADO**: o aviso de pré-aprovação passa a ser tratado — consulta o estado da assinatura no
  MP e espelha (`cancelled`, `paused`…); a reconciliação passa a ler também o estado da pré-aprovação e a olhar
  assinaturas canceladas que ainda têm concessão ativa (cura o estorno perdido); o stub aprende "cancela sozinho após 3
  recusas" e "cancelado pelo site do MP" (TB-55a); o T002 confirma formatos e a resposta do `PUT` de cancelar.
- **47b · PRIORIZADO**: a carência NÃO sobrevive ao cancelamento — cancelar em `grace` encerra a carência (a concessão
  de carência é revogada com motivo "cancelado na carência"); a US4 segue valendo (carência não é período pago); a
  confirmação de cancelar, em carência, avisa antes: "ao cancelar agora, o Premium termina imediatamente".
- **47c · PRIORIZADO (baixo; com o 47a)**: `paused` fica se o 47a o espelhar do MP; se o T002 mostrar que o MP não o
  usa nesse fluxo, sai do `CHECK`, do enum, de `NON_TERMINAL_STATUSES` e do índice.


### TB-48 — `backend/app/billing/reconcile.py` + `backend/app/entitlement/__init__.py`: a rede do webhook e as travas · PRIORIZADO

**Origem**: leitura do `reconcile.py` (80 linhas) e do `entitlement/__init__.py` (120 linhas), conferidos contra
`grant_writer.py`, `subscription.py` e `scripts/reconcile_subscriptions.py` (2026-12-05). Lido, não medido.

**Como está** (para não redescobrir):
- `reconcile_all`: para cada assinatura aberta com `mp_preapproval_id`, lista os pagamentos no MP e passa cada um pelo
  mesmo `process_verified_event`; `ProviderUnavailable` conta como inalcançável e segue. O CLI sai com código 1 se houver
  inalcançável. Sem agendador antes da v1.
- `entitlement`: `ensure_account` (upsert + `commit`) a cada trava; `read_entitlement_state` → `none` / `lapsed` /
  `active` (origem da mais recente, fim = `max` das ativas, `None` se alguma é ilimitada); escrita só com `active`,
  leitura com `active` ou `lapsed`.
- **Elogio**: o contador de inalcançáveis ("um número que não distingue sucesso de falha total não é um relatório, é um
  consolo"); a regra de Premium em 10 linhas, derivada do livro a cada leitura, sem cache; o 015/A3 explica a separação
  entre fim e origem.

#### TB-48a — A prova do SC-709 congelou uma docstring falsa · ANALISAR · PRIORIZADO (baixo)

- "Grants are written **only by the operator CLI** (T013) — **no HTTP grant route exists**" (`entitlement/__init__.py:11–12`).
  Desde o E6 o webhook (rota HTTP) escreve concessões pelo `grant_writer`.
- O E6 provou o SC-709 pela forma ("`git diff develop` sobre `app/entitlement/` é zero"), e essa prova impediu justamente
  de atualizar o texto: a regra protegeu o código e deixou o comentário mentindo.

#### TB-48b — Quem toma estorno ou chargeback segue lendo o Catálogo para sempre · ANALISAR · PRIORIZADO · (ARQ-01)

- Conta cuja única concessão foi revogada fica `lapsed` (tem concessão, nenhuma ativa) e passa na trava de leitura (Q3:
  "quem já teve, segue lendo").
- A Q3 foi pensada para quem pagou e parou de renovar; aplicada a quem pegou o dinheiro de volta, dá leitura permanente de
  graça. O `lapsed` por revogação deve contar como `none`?

- **Preso pelos testes (`tests/test_entitlement_gate.py:211–220`, `test_entitlement_route.py:93–100`, 2026-12-05)**: os
  dois testes de `lapsed` semeiam `revoked=True` — prendem como regra justamente este caso; o `lapsed` por vencimento
  (o da Q3) nunca passa pela trava de leitura. Decidido o TB-48b, esses testes mudam e o caso certo fica sem teste.

- **Anexo (leitura do `test_billing_refund.py`, 2026-12-06)**: o estorno é conferido só pelo `_ativo` em SQL; nenhum
  teste pergunta ao `GET /entitlement` o que o vendedor vê depois (o `cancel` pergunta, e vê `lapsed`). A revogação é
  fixada sem nomear a consequência deste TB.

#### TB-48c — Pequenos e origens · ANALISAR · PRIORIZADO (baixo)

- Cada trava faz `ensure_account` com `commit` antes de ler (`:100`, `:115`): é a escrita por requisição do TB-29c.
- `read_entitlement_state` carrega todas as concessões da conta (`:60–63`) e filtra em Python; cresce com o histórico (uma
  por mês pago, mais as carências). Um `WHERE` no banco resolveria.
- `grants_written` (`reconcile.py:74–75`) soma também as revogações, porque `granted` significa as duas coisas (TB-46d).
- A reconciliação processa na ordem em que o MP lista (TB-46b) e lê só a primeira página (TB-44d).

- **No CLI (`scripts/reconcile_subscriptions.py`, 2026-12-05)**: imprime "healed N grant(s)" (`:43`) contando também as
  revogações; e sai com 1 tanto na rodada parcial (`:54`) quanto numa exceção não tratada (traceback do Python, ex.:
  o `JSONDecodeError` do TB-44b) — o agendador não distingue "MP fora do ar" de "o job quebrou".

**Decisão do dono (2026-12-08)** — como sugerido:
- **48a · PRIORIZADO (baixo)**: a docstring de `entitlement/__init__.py` passa a dizer que o webhook (via
  `grant_writer`) também escreve concessões — a prova do SC-709 valia para aquela PR, não congela o texto para sempre.
- **48b · PRIORIZADO · (ARQ-01)**: `lapsed` = teve e VENCEU; concessão revogada (estorno, chargeback, revogação do
  operador) não conta como "já teve" para a leitura. Quem estornou tudo vira `none`; quem estornou só um mês e tem outros
  vencidos segue `lapsed` (TB-46a). A regra mora na política central; os testes passam a cobrir os dois casos ("venceu,
  lê" e "estornou tudo, não lê") e `GET /entitlement` depois do estorno.
- **48c · PRIORIZADO (baixo)**: `read_entitlement_state` filtra no banco (não carrega todas as concessões); contadores
  separados de concedidas e revogadas (com o TB-46d); o CLI sai com códigos distintos (1 = rodada parcial, 2 = quebrou)
  e loga a exceção (ARQ-05); escrita por requisição pelo TB-29c; ordem e paginação pelo TB-46b/TB-44d.


### TB-49 — `backend/app/services/quote_render.py`: o PDF do orçamento e o CSV do Histórico · PRIORIZADO · → ARQUITETURA (ARQ-03)

**Origem**: leitura do `quote_render.py` (627 linhas); `build_quote_view`, `format_money_pt_br` e `render_quote_pdf`
**executados** em memória contra snapshots simulados (script fora do repositório, sem banco, 2026-12-05).

**Como está** (para não redescobrir):
- `_COPY` junta o texto do cliente (cópia consciente do i18n do front). `build_quote_view` escolhe as linhas por `kind`
  (QUOTE: `subtotal` por linha + bloco bruto → desconto; KIT: `totals[basis]` por peça; demais: uma linha com o
  `provenance.name` ou "Peça única"); detalhamento de custos só no opt-in. `_xml` escapa todo texto livre;
  `format_money_pt_br` só re-pontua; a data é a do aparelho. CSV: uma linha por snapshot, data no fuso do vendedor, sem
  `created_at`.
- **Elogio**: "imprime, nunca calcula" cumprido de fato; `_xml` com os perigos medidos (`<grande>` some, `<b>` dá 500,
  `&amp;` come o texto); `_int_or_zero` explica por que `or 1` mudaria a quantidade 0; `_basis_key` sem fallback (teria
  impresso o preço antes do desconto); `admin` fora do detalhamento, com o porquê.

#### TB-49a — O percentual do desconto sai com ponto, ao lado do dinheiro com vírgula · OBRIGATÓRIA · PRIORIZADO

- Medido: `mode=PCT, value="12.5"` → **"Desconto 12.5%"**, e na mesma tabela "R$ 12,86". O dinheiro passa pelo
  `format_money_pt_br`; o percentual entra cru no `.format(value=value)` (`:261`). Único texto do documento do cliente
  fora do pt-BR.

- **Anexo — medido, e muda o peso (leitura do `test_export.py`, 2026-12-06)**: não é só o "12.5%" raro. O cliente
  grava o percentual com `toMoneyString` → `toFixed(2)` (`frozen-payload.ts:27–28, :395`); a própria fixture
  compartilhada traz `wireValue` `"50.00"`, `"2.50"`. Renderizador real + `_pdf_text` do próprio teste, em memória:
  `"10"` → `Desconto 10%` · `"10.00"` → **`Desconto 10.00%`** · `"12.50"` → **`Desconto 12.50%`**. Todo orçamento
  PCT enviado ao cliente quebra o texto da prancheta 18d. `test_the_discount_block_is_DECLARED...`
  (`test_export.py:1205`) afirma `"Desconto 10%"` e passa só porque o `QUOTE_PAYLOAD` à mão traz `"value": "10"`.

#### TB-49b — Base desconhecida recusa; total ausente imprime em branco · ANALISAR · PRIORIZADO

- `_basis_key`/`_basis_caption` preferem "não imprimir nada" a adivinhar. Mas `totals[key]` ausente vira `""` pelo
  `_str_or_empty`: medido, o PDF sai com **"Total (Preço do orçamento): "** sem número, e 200. O mesmo para a célula de
  preço de uma linha cuja chave falta (sintoma que a docstring do `_quote_lines` descreve). Recusar ou deixar em branco
  é decidido caso a caso.

#### TB-49c — A forma do documento congelado é relida à mão, chave por chave · ANALISAR · PRIORIZADO (alto) · (ARQ-03)

- `_obj`/`_seq`/`cast` e nomes digitados (`subtotal`, `grossTotal`, `costFloor`, `totals`, `line.input.channels` no kit,
  `inputs.channels` na peça única). A forma real só existe no TS (`pricing-core`); uma chave errada de qualquer lado não
  quebra, vira célula vazia (TB-49b). Um modelo de leitura do documento substituiria os auxiliares e daria erro com nome.

- **Anexo (leitura do `test_history.py`, 2026-12-06)**: o teste que diz provar o documento do cliente também o
  redigita. `test_the_QUOTE_document_the_client_will_build_is_ACCEPTED` (`:1319`) usa o `QUOTE_PAYLOAD` escrito à mão
  (`:1235`) com `"value": "10"`; o cliente monta `toMoneyString(...)` → `"10.00"` (`frozen-payload.ts:395`). Não há
  fixture QUOTE real (`entities/history/__fixtures__` tem duas, nenhuma de orçamento). O remédio já existe no arquivo
  ao lado: `contracts/discount-parity.json`, uma fixture lida pelos dois lados (família C11).

- **Anexo (leitura do `test_export.py`, 2026-12-06)**: o `QUOTE_PAYLOAD` está copiado idêntico em
  `test_export.py:1133` e `test_history.py:1235`; os dois testes concordam entre si e nenhum concorda com o cliente
  (é o que esconde o TB-49a).

#### TB-49d — Cinco espelhos da base de preço · ANALISAR · PRIORIZADO (baixo)

- `_BASIS_TOTAL` e `_BASIS_CAPTION` aqui, `_BASIS_TOTAL_KEY` no `history.py`, o `Literal` da rota e o `CHECK` do banco
  (o comentário de `:395` já diz "quarto espelho"); `test_history_basis_mirror.py` mantém os quatro primeiros iguais.
  Uma tabela `basis → (chave, legenda)` tiraria dois espelhos e parte do teste.

#### TB-49e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `_CONTENT_WIDTH_MM = 174` morto ("não usada diretamente", `:103`); o comentário de `:98–105` explica que as duas
  larguras "somam o MESMO total (160mm) hoje sem nada dizer isso" — derivar de uma largura só substitui o comentário.
- `_ADHOC_ITEM = _COPY["adhoc_item"]` (`:92`) é apelido; `_quote_lines` e `_kit_lines` só diferem na origem do total;
  `[w * mm for w in ...]` três vezes; `discount_label or _COPY["discount_amount"]` (`:525`) nunca cai no `or`.
- Docstring do `_discount_block` com quebra errada ("só / reescreve / o `value`", `:249–251`).
- Nenhuma âncora `@doc`: as decisões seguem em docstrings longas (`_xml` 15 linhas, `admin`, `_basis_key`), contra o
  `PADRAO_DE_COMENTARIOS` (classe do TB-36a).

**Decisão do dono (2026-12-08)** — como sugerido:
- **49a · OBRIGATÓRIA · PRIORIZADO**: o percentual do desconto é formatado em pt-BR ("10%", "12,5%"), como o dinheiro;
  o teste passa a usar o documento como o app real o monta (`"10.00"`), pelo 49c.
- **49b · PRIORIZADO** (regra "falhar alto, nunca inventar número"): nenhuma célula de dinheiro em branco num documento
  para o cliente — valor ausente recusa a geração com código próprio ("documento ilegível"); com o TB-21a fica raro, mas
  deixa de ser silencioso.
- **49c · PRIORIZADO (alto) · (ARQ-03)** (família "forma do documento redigitada longe do TS"): o formato do documento
  congelado tem uma fonte — o TypeScript —, da qual sai um JSON Schema que gera o modelo de leitura do Python (chave
  errada dá erro com nome); os documentos de teste são gerados pelo app real (incluindo um orçamento, que hoje não
  existe) e lidos pelos dois lados, como o `contracts/discount-parity.json`; o `QUOTE_PAYLOAD` à mão sai de
  `test_export.py` e `test_history.py`.
- **49d · PRIORIZADO (baixo)**: uma tabela única `base → (chave, legenda)`, junto do TB-39e.
- **49e · PRIORIZADO (baixo)**: larguras derivadas de uma só (some a constante morta e o comentário que a explica);
  apelidos e duplicações miúdas; docstring corrigida; decisões das docstrings longas viram âncora `@doc`.


### TB-50 — `backend/app/lib/name_norm.py`: a normalização de nome de catálogo · PRIORIZADO (baixo)

**Origem**: leitura do `name_norm.py` (54 linhas) e do `lib/__init__.py`, conferidos contra o gêmeo
`apps/web/src/shared/lib/name-norm.ts`, a cópia congelada da migração 0008 e os chamadores; Python e Node **executados**
lado a lado em 9 casos-limite (sigma final, ZWSP, ZWJ, hífen invisível, emoji, hangul, ligadura, largura total, NEL),
script fora do repositório, 2026-12-05. A norma deu igual nos 9.

**Como está** (para não redescobrir):
- `lib/` é folha (import-linter). `name_norm`: NFD → remove `Mn` → `lower()` (nunca `casefold`) → trim + colapso com
  classe de espaço explícita por codepoint. `name_norm_key` = norma cortada em 200 (teto do btree), chave do índice único
  parcial `(owner_uid, name_norm)`. Usada em `models/base.py`, `filaments`, `printers`, `catalog_resolver`, `naming`,
  `boms`; no front, o gêmeo avisa do duplicado antes de salvar.
- **Elogio**: cada passo com o porquê verificável (`ß`, NEL/BOM, U+2028/2029); uma regra, duas linguagens, um fixture
  lido pelos dois testes; norma completa separada da chave cortada.

#### TB-50a — A chave diverge entre servidor e front com emoji · ANALISAR · PRIORIZADO (baixo)

- Python (e o `left()` do Postgres) corta em 200 **codepoints**; o `nameNormKey` do TS faz `.slice(0, 200)`, em
  **unidades UTF-16**. Medido: 150 emoji → chave de 150 no Python e de 100 no JS, com a norma igual.
- Efeito: o aviso de duplicado do front (`products-panel.tsx:132`, `product-page.tsx:233`) não acusa, e o servidor
  resolve em silêncio com o "(2)". Só com mais de ~80 caracteres astrais dentro do teto de 120 (raro).
- O fixture compartilhado testa só a norma, nunca a **chave**: o "concordar caso a caso" não cobre o corte.

- **Confirmado nos testes (`tests/test_name_norm.py:72–85`, 2026-12-05)**: a chave só é testada com "Á" (BMP), nunca
  com caractere astral.

#### TB-50b — Nomes visualmente idênticos passam como diferentes · ANALISAR · PRIORIZADO (baixo)

- Os dois lados concordam (não é divergência): "Vaso" × "Va\u200bso" (ZWSP), ZWJ no fim, hífen invisível (U+00AD),
  "ＶＡＳＯ" (largura total), "ﬁta" × "fita" dão chaves diferentes, e o índice único deixa os dois existirem. Origem
  provável: nome colado de planilha ou site.
- Remover os invisíveis (`Cf`)? NFKD em vez de NFD (resolve largura e ligaduras, mas muda a regra nos dois lados e a
  chave já gravada)?

#### TB-50c — A mesma decisão escrita duas vezes, em dois formatos · ANALISAR · PRIORIZADO (baixo)

- No TS virou âncora (`@doc DEC-036`, o DEC existe em `docs/decisoes-de-codigo.md`); no Python segue docstring de 20
  linhas (`:1–20`) que repete o DEC. A cópia congelada da 0008 repete o comentário do `casefold` pela terceira vez (essa
  cópia é congelada por design; o vivo é que poderia ser só a âncora).

#### TB-50d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- "120 nunca chega a 200" não vale para hangul: o NFD decompõe cada sílaba em 2–3 jamo (não `Mn`); 120 sílabas → 360
  → chave cortada em 200, e dois nomes que só diferem depois da ~67ª sílaba colidem. Limite teórico.
- O gêmeo TS aponta `backend/app/schemas` como fonte do `NAME_MAX = 120` (`name-norm.ts:11`); a pasta não existe (o
  teto vive em `app/validation.py` e nos modelos pydantic). Ponteiro morto, classe do TB-27.

**Decisão do dono (2026-12-08)** — como sugerido:
- **50a · PRIORIZADO (baixo)**: o `nameNormKey` do TS corta por codepoint (`Array.from(...).slice(0, 200)`); o fixture
  compartilhado passa a conferir também a CHAVE, com casos astrais (emoji).
- **50b · PRIORIZADO (baixo)**: NFKD em vez de NFD (unifica largura total e ligaduras) e remoção dos invisíveis de
  formatação (`Cf`), nos dois lados, com o fixture ganhando os exemplos (ZWSP, ZWJ, U+00AD, "ＶＡＳＯ", "ﬁta"); migração
  recalcula as chaves (colisões em dev resolvidas pelo "(2)") — agora é o momento mais barato (sem dado em produção);
  DEC-036 revisto.
- **50c · PRIORIZADO (baixo)**: a docstring de 20 linhas do Python vira âncora `@doc DEC-036`; a cópia congelada da 0008
  fica (TB-24a).
- **50d · PRIORIZADO (baixo)**: o limite teórico do hangul fica registrado no DEC-036; o ponteiro morto
  `backend/app/schemas` em `name-norm.ts:11` é corrigido (a conferência de caminhos do TB-27a passa a pegá-lo).


### TB-51 — `backend/app/data/catalog.json`: o catálogo de tarifas servido · PRIORIZADO · → ARQUITETURA (ARQ-09)

**Origem**: leitura por estrutura e consistência (não valor por valor: os valores vêm da ingestão e das fontes
verbatim), conferida por script em memória e contra `apps/web/src/shared/fee-catalog/{fee-catalog,use-fee-catalog}.ts`
(2026-12-05).

**Como está** (para não redescobrir):
- `catalogVersion 2026-08-07.0`, `schemaVersion "1"`. ML: 0 entradas (bloqueado na conta ML). Amazon: 78 = 39
  (38 categorias da `categorySpine` + regra geral) × 2 planos, 6 com `bandMode: PROGRESSIVE`. Shopee: regra geral + `CPF_ALTO_VOLUME`,
  mais `optionalSurcharges` e `freightSubsidyInfo` (informativo; `freight: NONE`).
- Conferido e consistente: determinantes únicos; categorias = `categorySpine`; faixas contíguas terminando sem teto.
  A `CPF_ALTO_VOLUME` começar em R$ 12 é decisão documentada (016 §9.5). A semente do front com a mesma
  `catalogVersion` e outro conteúdo (2 entradas × 80) é decisão: a semente é piso (`adoptCatalog`, 014/T054).
- **Elogio**: procedência por entrada (`source`, `sourceUrl`, `effectiveDate`, `lastReviewed`, `fixedFeeSource`); subsídio
  de frete separado do frete cobrado (o A2 aplicado ao dado); arquivo gerado, não editado.

#### TB-51a — `schemaVersion` decorativo: "1" ao longo de seis mudanças de forma, e ninguém o compara · OBRIGATÓRIA · PRIORIZADO

- Ganhou `bandMode`, `fixedFeeRule` (`PCT_OF_PRICE`), `categorySpine`, `optionalSurcharges`, `freightSubsidyInfo` e
  `fixedFeeSource` sem mudar a versão. O front só exige string não vazia (`fee-catalog.ts:335`), e o `z.object`
  descarta campo desconhecido em silêncio.
- Um bundle antigo (PWA não atualizado) que recebe o catálogo novo ignora `fixedFeeRule`: venda abaixo de R$ 8 na
  Shopee cobra a taxa fixa da faixa (R$ 0) no lugar de 50% do preço, sem aviso. A ADR-0024 cobre "cliente novo lê
  catálogo velho" (ausente = antigo); o inverso é o que uma versão comparada resolveria.
- É a string `"1"`; os outros documentos do projeto usam o inteiro `1`.

#### TB-51b — A tabela da Amazon inteira em dobro por causa de R$ 2 · ANALISAR · PRIORIZADO (baixo) · opus

- INDIVIDUAL e PROFISSIONAL diferem só em `fixedFee`, `fixedFeeSource` e, nas 3 categorias com faixas, nas faixas (+R$ 2 em
  cada). 39 entradas repetidas, metade do arquivo; a Shopee `CPF_ALTO_VOLUME` segue o mesmo padrão (+R$ 3 já somado).
- Gerado, então a cópia não é à mão; mas cada mudança de comissão vira duas linhas no diff mensal do `fee-refresh`.
  "Sobretaxa por plano" declarada uma vez mudaria o formato (`pricing-core` e `fee-ingest`).

#### TB-51c — Origens já conhecidas · ANALISAR · PRIORIZADO (baixo)

- Tarifas de agosto (`lastReviewed` 06–07/08); o `fee-refresh` falha todo dia 1º desde setembro
  (`docs/REENTRADA-2026-11.md:98–102`) — vai para a aba Paralelos (TP).
- O ML é servido com 0 entradas (decisão; registro só que o artefato serve um marketplace vazio).
- Mora dentro do pacote Python e cerca de 12 testes TS o alcançam por `../../../../../backend/app/data/catalog.json`;
  mover quebra uma dúzia de caminhos (há guarda: `catalog-artifact.artifact.test.ts`).

#### TB-51d — A busca de tarifas como um todo: frágil, parada e sem conferência · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (ARQ-09)

**Origem**: pedido do dono depois da pesquisa do ARQ-09 ("não temos opção [de API única]; vamos trazer uma solução mais
robusta, um motor de busca de taxas para todos"); conferido contra `packages/fee-ingest/src/`, `fee-refresh.yml`,
`docs/fontes-verbatim.md` (FONTE-001), `apps/web/src/shared/fee-catalog/` e os pontos TP-05, TP-13 a TP-17 da aba Paralelos.

**Como está hoje, marketplace por marketplace**:
| Marketplace | Como a tarifa chega | Estado |
|---|---|---|
| Amazon | robô (`build-amazon.mjs`, Chromium) lê a página pública de tarifas e o parser converte | **quebrado desde setembro** (TP-14a: o mês sem mudança falha por construção; TP-14b: a página veio em inglês) e o workflow foi **desligado pelo GitHub** por inatividade (TP-05a) |
| Shopee | **à mão**: artigos 26839 e 23431 da Central de Ajuda copiados como FONTE-001, lidos em 06–07/08 | sem robô; a condição RA4 do ADR-0029 (verbatims da Shopee como âncoras executáveis) nunca cumprida; fontes de 2026 citam mudança da Shopee em 01/03/2026 — conferir |
| Mercado Livre | **nada** (0 entradas) | ingestão D1–D4 bloqueada na conta da casa; US6-ML gateada (8 condições do `seguranca` + autorização separada do dono) |

**O que falta para ser confiável**:
- **Uma fonte só por número, e nenhuma conferência**: um número errado na leitura (ou uma página que mudou de forma
  sem mudar de língua) só é pego se a guarda do parser recusar.
- **Ninguém sabe que parou**: o aviso de "dado com mais de 35 dias" prometido no `ci.yml` não existe (TP-05a); o
  laço falhou 3 meses em silêncio.
- **Cadência mensal**: tarifa muda no meio do mês (a Shopee mudou num dia 1º de março; a Amazon tem tabela com faixas).
- **Mudança anunciada não é representável**: o catálogo não guarda "a partir de 01/03 passa a ser X" — só o vigente.
- **Quem usa não vê a confiança**: o vendedor vê o número; a procedência (`source`, `lastReviewed`) existe no dado e o
  selo de idade existe (014 US5), mas não "conferido em … por duas fontes".

**Proposta — o "motor de busca de tarifas"** (desenho para o ADR do ARQ-09; nada decidido além da direção):
1. **Um coletor por marketplace atrás de uma interface única** (POO — Strategy, como o `PaymentProvider` do TB-43b):
   cada coletor devolve uma **leitura** com os valores, a fonte, a data e a **evidência bruta** (HTML/JSON guardado).
   Fontes por marketplace: Amazon = página pública (com o idioma forçado, TP-14b) + **SP-API Product Fees** como
   conferência; Mercado Livre = **API oficial `listing_prices`** (quando a US6-ML for autorizada); Shopee = robô da
   Central de Ajuda (substitui a cópia à mão).
2. **Duas fontes por número publicado**: a fonte primária e uma de conferência (a SP-API para a Amazon; para ML e
   Shopee, a API paga do Apify como **oráculo**, ou uma segunda página oficial). Concordou → segue; divergiu → PR com
   alerta e revisão humana, nunca publicação automática.
3. **Vida visível**: o aviso de idade passa a existir de verdade (dado velho derruba o gate e avisa); todo rodar deixa
   um registro "li, nada mudou" (hoje impossível — TP-05a/TP-16c); o workflow é religado e não depende de commit para
   não ser desligado.
4. **Cadência curta**: leitura semanal (ou diária, barata — só compara a assinatura da página/resposta e só processa se
   mudou).
5. **Vigência**: o catálogo passa a aceitar entrada com data futura ("vale a partir de"), aplicada sozinha no dia.
6. **Confiança à vista de quem usa**: junto da tarifa, "conferido em {data}" e, se passou do prazo, o aviso de dado
   antigo (o selo do 014 US5 estendido para dizer as fontes).
7. **Os defeitos atuais do robô da Amazon** (TP-05a, TP-14a/b/c) são corrigidos dentro desse desenho, não remendados à
   parte.
8. **Depois, opcional (ARQ-09 caminho B)**: a tarifa da conta do vendedor por OAuth onde houver API.


**Decisão do dono (2026-12-08)** — como sugerido, mais um complemento:
- **51a · OBRIGATÓRIA · PRIORIZADO**: `schemaVersion` inteiro que sobe a cada mudança de formato, conferido no gate (o
  formato mudou sem subir a versão → vermelho); o app compara e NÃO adota catálogo de versão maior do que entende —
  mantém o que tem e mostra "atualize o app".
- **51b · PRIORIZADO (baixo) · opus**: a sobretaxa por plano declarada uma vez, no redesenho do formato do motor (51d),
  junto da subida de versão (uma mudança de formato só, com o TB-30c).
- **51c · PRIORIZADO (baixo)**: o arquivo e o esquema Zod (TB-30a) passam a morar juntos no pacote do motor; o backend só
  serve os bytes; acabam os caminhos `../../../../../`. O ML vazio e o `fee-refresh` parado seguem na aba TP (TP-05,
  TP-14), corrigidos dentro do 51d.
- **51d · OBRIGATÓRIA · PRIORIZADO · → ARQUITETURA (ARQ-09)**: o motor de busca de tarifas, itens 1–8 como propostos.
- **Complemento do dono (51d, item 9)**: automatizar também (a) a **identificação** de qualquer integração que fique
  legada ou depreciada quando um marketplace mudar — os três de hoje e os próximos que vierem — e (b) a **correção**
  delas a partir dessa análise; por CI/CD, por uma rede de agentes, ou por várias formas. Desenho no ADR do ARQ-09.


### TB-52 — `backend/app/scripts/erase_account.py`: o apagamento de conta pela LGPD · PRIORIZADO

**Origem**: leitura do `erase_account.py` (207 linhas), conferido contra `apps/web/src/entities/history/frozen-payload.ts`,
`tests/test_erase_account.py`, `billing/checkout.py` e `docs/runbooks/lgpd-exclusao-de-conta.md`; semântica do
`jsonb - 'chave'` aplicada em memória aos 4 documentos congelados reais de
`apps/web/src/entities/history/__fixtures__/` (script fora do repositório, sem banco, 2026-12-05).

**Como está** (para não redescobrir):
- Anonimiza em vez de apagar: conta-pseudônimo `anon-` + 32 hex; snapshots repontados com
  `payload - 'origin' - 'sellerName' - 'clientName'`, `label` NULL e `anonymized_at`; concessões e assinaturas
  repontadas; cenários, kits, produtos, impressoras e filamentos apagados; por fim a conta. Uma transação; `preview` sem
  escrita; `erase` exige `--confirm` repetindo o alvo. Sem rota HTTP.
- **Elogio**: "o que identifica o titular não é o mesmo que registra o dinheiro"; `preview` + `--confirm`; transação
  única; runbook honesto sobre o que o comando não faz (Firebase, backups, assinatura ativa).

#### TB-52a — A limpeza do payload não tira nada do documento real · OBRIGATÓRIA · PRIORIZADO (LGPD)

- `origin`, `sellerName`, `clientName` não existem no topo do documento que o app grava: a proveniência é `provenance`
  (`frozen-payload.ts:181`) e `origin` só aparece dentro de `lines[]` (`:379`). Medido nos 4 documentos reais: topo =
  `breakdown, catalogVersion, channels, inputs, kind, modelVersion, provenance, schemaVersion, totals`; o script
  removeria **nada**.
- Sobrevivem: `provenance.name`, `lines[].name`, `lines[].origin.name`, `breakdown.otherCosts[].name` (texto livre,
  ex.: "Frete do cliente João") e os rótulos das sobretaxas.
- O teste passa porque inventa a forma (`test_erase_account.py:68–69`: `sellerName` e `origin` no topo). Script e teste
  escritos para o mesmo documento imaginário — família do TB-49c.

#### TB-52b — O e-mail do titular sobrevive em `subscriptions.payer_ref` · OBRIGATÓRIA · PRIORIZADO (LGPD)

- O checkout grava o e-mail em `payer_ref` (`checkout.py:91`, TB-15d); o `erase` só troca o `owner_uid` (`:146–151`).
- Com o TB-52a, o texto que o runbook manda responder ("Seu e-mail [...] foi apagado [...] não é possível
  identificá-lo") é falso para quem já assinou.

- **Anexo (leitura do `test_billing_schema.py`, 2026-12-06)**: o VR-701 ("referências SÓ") é provado com o
  `payer_ref` dentro do conjunto decidido de colunas (`_SUBSCRIPTIONS_COLUMNS`, `:109–121`). A guarda barra cartão e
  dinheiro (tipo `numeric` + nome), mas trata como "referência" a coluna que guarda o e-mail do titular.

#### TB-52c — O runbook manda guardar a tabela de volta que o script diz não existir · ANALISAR · PRIORIZADO

- Script: "a correspondência **não é guardada em lugar nenhum** [...] não pseudonimização reversível" (`:15–16`), e
  imprime o pseudônimo (`:198`). Runbook: passo 1 guarda a identificação do titular fora do banco; passo 6 guarda "a
  saída do comando (o pseudônimo) junto ao registro do passo 1". Seguido à risca, quem tiver o arquivo reidentifica
  todos os registros mantidos.
- Não imprimir nem arquivar o pseudônimo (a evidência vira plano + contagens)? Ou assumir pseudonimização e corrigir o
  texto ao titular?

- **Anexo (leitura do `test_billing_terminus.py`, 2026-12-06)**: o `_prune_raw` mantém o `payer_id` do MP no
  `billing_events.raw` (SEC-501 o fixa, `:280`), e o `erase` retém `billing_events`. É um identificador que reidentifica
  o titular pelo MP. Pergunta para o dono (baixo).

#### TB-52d — Anonimiza quem tem assinatura aberta · ANALISAR · PRIORIZADO

- O runbook avisa ("cancele primeiro"), o código não recusa; o `preview` conta assinaturas sem distinguir as abertas. Uma
  recusa com `NON_TERMINAL_STATUSES` tornaria o aviso uma trava (e conversa com o TB-47a: cancelada no MP pode seguir
  "aberta" aqui).

#### TB-52e — Pequenos · ANALISAR · PRIORIZADO

- Três listas à mão que não concordam: `RETAINED_TABLES` "para ser lida, não configurada", mas o `build_plan` abre
  exceção para `billing_events` e o `erase` repete `("entitlement_grants", "subscriptions")` (`:146`) — a causa do TB-19a.
- `_resolve` usa `lower(email)` e `.first()` (`:68–78`); nada que li garante uma conta só por e-mail sem caixa — com
  duas, o alvo é arbitrário, e `preview` e `erase` podem escolher contas diferentes.
- Mensagens ao operador sem acento ("SERA APAGADO", "nao", "contabil") — família do TB-07e.

- **Anexo — o teste não enxerga nada do que está neste TB (leitura do `test_erase_account.py`, 2026-12-06)**:
  - a forma inventada (`:68–69`) já consta no TB-52a;
  - "o e-mail não pode sobreviver **em lugar nenhum**" (`:98–103`) confere só `accounts`; nenhuma assinatura é semeada,
    então o `payer_ref` (TB-52b) fica invisível;
  - semeia só `filaments` (1 das 5 tabelas com dono) e nenhuma `price_observation`: a FK que derruba o
    `DELETE FROM accounts` (TB-19a) não aparece;
  - um teste só: sem assinatura aberta (TB-52d), sem e-mail com maiúsculas (TB-52e), sem segunda execução.

**Decisão do dono (2026-12-08)** — como sugerido:
- **52a · OBRIGATÓRIA · PRIORIZADO (LGPD)**: a mesma função única do TB-26a/26b ("tirar identidade", do formato real);
  regra acrescentada: TODO texto livre que o vendedor digitou no documento (`provenance.name`, `lines[].name`,
  `lines[].origin.name`, `breakdown.otherCosts[].name`, rótulos) é substituído por neutro ("Item 1", "Custo 1"); nenhum
  valor muda; o teste roda sobre os documentos reais (sai a forma inventada de `test_erase_account.py:68–69`).
- **52b · OBRIGATÓRIA · PRIORIZADO (LGPD)**: pelo TB-15d o e-mail deixa de ser guardado em `payer_ref` (migração limpa o
  existente); o `erase` também zera o campo, por garantia; o VR-701 deixa de tratar `payer_ref` com e-mail como
  "referência".
- **52c · PRIORIZADO**: anonimizar de verdade (o que se promete ao titular; anonimizado sai da LGPD, pseudonimizado não)
  — o script não imprime o pseudônimo, a evidência vira plano + contagens; o runbook é corrigido (sem arquivar o
  pseudônimo); o `payer_id` do MP sai do `billing_events.raw` no apagamento; o `seguranca` revisa.
- **52d · PRIORIZADO**: o apagamento recusa com assinatura aberta (por `NON_TERMINAL_STATUSES`), e o `preview` mostra
  quais — depende do espelho certo do TB-47a.
- **52e · PRIORIZADO**: as listas de tabelas geradas do modelo (TB-19a); e-mail que resolve para mais de uma conta →
  recusa (não escolhe); acentos; o teste cobre documento real, assinatura (aberta e com `payer_ref`), todas as tabelas
  com dono, e-mail com maiúsculas e segunda execução; com o ARQ-08 o apagamento vira serviço do domínio (CLI e admin
  como portas).


### TB-53 — `backend/app/scripts/grant_premium.py`: a concessão manual de Premium · PRIORIZADO

**Origem**: leitura do `grant_premium.py` (213 linhas), conferido contra `models/account.py` e `scripts/erase_account.py`;
`_parse_expires` **executado** em memória (2026-12-05).

**Como está** (para não redescobrir):
- CLI do livro (T013 do E2): `grant` (`beta`/`comp`, `--expires`, `--note`, `--by` = "operator"), `revoke` (todas as
  ativas da conta), `list`. Só contas existentes; sem rota HTTP. `--expires` sem fuso vira UTC.
- **Elogio**: livro só de acréscimo (revogar marca, nunca apaga); usa os modelos ORM, então acompanha as colunas; a
  recusa de conta desconhecida diz ao operador o que fazer.

#### TB-53a — O `revoke` derruba também a concessão paga · ANALISAR · PRIORIZADO

- A busca (`:104–115`) pega toda concessão ativa, de qualquer `source`, inclusive `payment`; não há filtro.
- Caso: beta-tester que assinou no meio tempo; o operador encerra o beta e a concessão paga do mês cai. O vendedor paga
  e fica sem Premium, e o MP segue cobrando. `--source` (ou recusar com `payment` ativo) resolveria.

#### TB-53b — `--expires 2026-12-31` termina o Premium no dia 30 às 21h · ANALISAR · PRIORIZADO

- Medido:

  | `--expires` | Gravado | Em Brasília |
  |---|---|---|
  | `2026-12-31` | `2026-12-31T00:00Z` | **30/12 21:00** |
  | `2020-01-01` | `2020-01-01T00:00Z` | aceito e impresso "GRANTED", já vencido |
  | `2026-12-31T23:59:59-03:00` | como digitado | 31/12 23:59 |

- O exemplo da própria docstring é o caso afetado. Data no passado é aceita; nada (nem o banco) exige
  `expires_at > granted_at`.

- **Um teste depende disto (`tests/test_entitlement_grants.py:106–115`, 2026-12-05)**: `test_expired_grant_lapses` só
  funciona porque o `grant` aceita `expires_at` no passado; corrigir o TB-53b o quebra. Nenhum teste cobre o `revoke`
  derrubando concessão paga (TB-53a) nem o `_parse_expires` com data sem hora.

#### TB-53c — Os dois CLIs da pasta resolvem e-mail de jeitos diferentes · ANALISAR · PRIORIZADO (baixo) · (ARQ-02)

- Aqui `Account.email == target`, com caixa (`:54`); no `erase_account`, `lower(email) = lower(:t)`. "Fulano@x.com" é
  achado por um e recusado pelo outro; os dois pegam o primeiro sem garantir unicidade (TB-52e).

#### TB-53d — Pequenos · ANALISAR · PRIORIZADO (baixo) · (ARQ-08)

- `revoke` relê fora da transação e devolve `rows[0]`, a mais recente por `granted_at` (`:124–125`), não uma revogada:
  com uma ilimitada de janeiro e uma vencida de fevereiro, imprime "REVOKED … at=None".
- `beta`/`comp` em três lugares: `choices` (`:166`), `if source not in` (`:73`) e o `CHECK` — família do TB-29b.
- `list` imprime "active/lapsed-by-expiry" para tudo não revogado (`:197`), sem calcular com `expires_at`.
- Docstring: "a remote admin console is E6"; o E6 saiu sem console (classe do TB-48a).
- Os dois CLIs da pasta com duas caras: código de erro 1 aqui e 2 lá; inglês aqui e português sem acento lá; ORM aqui e
  SQL em texto lá; `engine.dispose()` só aqui.

**Decisão do dono (2026-12-08)** — como sugerido:
- **53a · PRIORIZADO** (família do TB-46a): o `revoke` atua só nas concessões manuais (`beta`, `comp`); a paga só cai
  pelo caminho de estorno (TB-46a) ou com opção explícita + motivo obrigatório, registrado na trilha de auditoria
  (ARQ-08).
- **53b · PRIORIZADO**: data sem hora = fim daquele dia em Brasília (23:59:59 −03:00); data no passado é recusada; a
  trava `expires_at > granted_at` no banco segue o TB-14c; `test_expired_grant_lapses` passa a usar o relógio injetável
  do TB-14b.
- **53c · PRIORIZADO (baixo) · (ARQ-02)**: uma busca única de conta por e-mail, sem diferenciar maiúsculas, que recusa
  quando há mais de uma (TB-52e), usada pelos dois CLIs e pelo admin.
- **53d · PRIORIZADO (baixo) · (ARQ-08)**: os dois CLIs viram portas finas sobre os serviços do domínio — mesmas
  mensagens (pt-BR), mesmos códigos de saída, ORM nos dois; `revoke` devolve a concessão revogada; `beta`/`comp` de uma
  fonte (TB-29b); `list` calcula ativa/vencida pela data; docstring sem a promessa do "console do E6".


### TB-54 — `backend/tests/conftest.py` + `tests/helpers.py`: a base da suíte · PRIORIZADO

**Origem**: leitura do `conftest.py` (171 linhas) e do `helpers.py` (66 linhas); suíte **executada** com o Docker parado
(`uv run pytest -q`, nada iniciado, 2026-12-05): **176 passaram, 467 pulados, 1 erro**.

**Como está** (para não redescobrir):
- Event loop seletor no Windows; `client` sobre `create_app(Settings(app_env="dev"))`; `requires_db` pula com motivo
  visível sem Docker; Postgres 17 real (testcontainers) por sessão, migrado até o `head`; `mp_stub` autouse só nos 6
  módulos listados (limpa as três tabelas de cobrança e instala o stub como transporte; pedir `mp_stub` fora da lista
  falha com o conserto escrito). `helpers`: `patch_verify` e `seed_grant`.
- **Elogio**: Postgres real e não SQLite, com o porquê; pular sem Docker é visível, nunca verde calado; a guarda do
  `mp_stub` troca um `AttributeError` sem pista por "acrescente o módulo à lista".

#### TB-54a — A guarda "pula sem Docker" é um decorador por teste, e um ficou sem · ANALISAR · PRIORIZADO

- `test_entitlement_gate.py:143` (`test_signed_out_is_401_before_any_entitlement_check`) pede `migrated_db` sem
  `@requires_db`: sem Docker não é pulado, dá **ERROR** (traceback de conexão ao Docker) e o `gate:be` local fica vermelho
  pelo motivo errado — a causa do "Docker parado = falsa falha do gate".
- Um `pytest.skip(...)` dentro do `postgres_url` cobriria todo teste que usa o banco sem depender de lembrar, e as
  dezenas de `@requires_db` deixariam de existir.

- **A causa e o conserto (`tests/test_entitlement_gate.py:143`, 2026-12-05)**: o teste pede `migrated_db`, mas o 401
  acontece antes de qualquer acesso ao banco (o `test_free_surfaces_respond_with_db_unreachable`, no mesmo arquivo,
  prova o 401 do `/me` sem banco). Tirar a fixture resolve o ERROR.

#### TB-54b — Sem Docker, o gate local prova 27% da suíte · ANALISAR · → aba TP

- 467 dos 643 testes não rodam localmente; o D4 promete o mesmo comando no pre-push e no CI — o comando é o mesmo, a
  prova não. Documentado no próprio `conftest`; registrado como medida.

#### TB-54c — `_BILLING_TEST_MODULES` à mão, e a docstring já divergiu · ANALISAR · PRIORIZADO (baixo)

- A docstring diz "the **two** billing test modules"; a lista tem 6. Outros 4 `test_billing_*` (`play_flag`, `schema`,
  `settings`, `webhook_unavailable`) ficam de fora; a guarda só pega quem pede `mp_stub` pelo nome.
- Fora da cobrança, os testes de banco compartilham o estado da sessão inteira: o isolamento é a convenção de uid único,
  nunca limpeza.

#### TB-54d — `helpers.py` promete "one source, no per-file copies", e as cópias existem · ANALISAR · PRIORIZADO · (ARQ-02)

- `_patch_verify` em `test_entitlement_gate.py:38`, `test_entitlement_route.py:22`, `test_me.py:15`; semeadores de
  concessão próprios em `test_entitlement_gate.py:105`, `test_entitlement_route.py:36`,
  `test_entitlement_expiry_reporting.py:45`; um `_grants` em cada um de 4 módulos de cobrança. Detalhe na leitura de
  cada arquivo.

- **Só no grupo `entitlement_*` (2026-12-05)**: 9 auxiliares refeitos — 2 `_patch_verify`, 3 semeadores de concessão
  com assinaturas diferentes, 2 `_mk_account`, 2 leitores assíncronos iguais (`_state`, `_read`).

- **Pasta inteira (2026-12-05)**: `def _premium` em 11 arquivos, `def db_client` em 12; o `helpers.py` não tem corpo válido
  nem o `db_client`.

#### TB-54e — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `seed_grant` usa `if expires_delta_h` (`helpers.py:60`): `0` é falso e "vence agora" vira ilimitada (a armadilha que o
  `_int_or_zero` do `quote_render` descreve); sempre grava `source='beta'`.
- Docstring do `migrated_db` diz "apply migration 0001"; o código migra até o `head`.
- O `client` herda qualquer `P3D_*` do shell do desenvolvedor, e o `migrated_db` altera `os.environ` do processo inteiro.
- Comentários do `mp_stub` sem acento (família do TB-07e).

**Decisão do dono (2026-12-08)** — como sugerido:
- **54a · PRIORIZADO**: o pulo "sem Docker" passa a viver dentro da fixture `postgres_url` (`pytest.skip`) — todo teste
  que usa o banco é pulado sem depender de decorador; os `@requires_db` saem; o
  `test_signed_out_is_401_before_any_entitlement_check` deixa de pedir `migrated_db`.
- **54b · → aba TP**: fato registrado (sem Docker, o gate local prova 27% da suíte); a decisão (pre-push exige Docker ou
  avisa em destaque) é da aba Paralelos.
- **54c · PRIORIZADO (baixo)**: os testes de cobrança vão para uma pasta própria com o `mp_stub` ligado na pasta inteira
  (sem `_BILLING_TEST_MODULES` à mão); isolamento por transação desfeita no fim de cada teste, em vez da convenção de
  uid único.
- **54d · PRIORIZADO · (ARQ-02)**: um módulo único de auxiliares de teste no backend (o equivalente do `tests/support/`
  do TF-43b: `db_client`, conta Premium, semear concessão, fábricas das entradas de preço do TB-60b); as cópias
  (`_premium` ×11, `db_client` ×12, os 9 do grupo `entitlement_*`) saem; o detector de duplicação sobre testes cobre o
  backend.
- **54e · PRIORIZADO (baixo)**: `seed_grant` com `is None` (0 = "vence agora") e `source` como parâmetro; docstring do
  `migrated_db` corrigida (migra até o `head`); cliente de teste com ambiente limpo (TB-06b); acentos.


### TB-55 — `backend/tests/mp_stub/`: o Mercado Pago de mentira · PRIORIZADO

**Origem**: leitura do `stub.py` (300 linhas), `run_standalone.py` (45) e `__init__.py`, conferidos contra
`apps/web/tests/e2e/{billing,billing-lifecycle,billing-teasers}.spec.ts` e os pontos "confirmar no T002" (2026-12-05).

**Como está** (para não redescobrir):
- API de registro em memória (`create_preapproval`, `authorize_payment`, `fail_payment`, `refund_payment`);
  `fire_webhook` assina com o manifesto real; app FastAPI com `POST/PUT/GET /preapproval`, `GET
  /authorized_payments/search` (antes do `{id}`, de propósito), `GET /authorized_payments/{id}`, `POST /_test/payments`;
  `_fallback_authorized_payment` inventa um pagamento aprovado de 30 dias para id não registrado, a partir da única
  assinatura `pending`/`authorized` sem evento no banco do app. `run_standalone` sobe o mesmo na porta 8200 para o e2e.
- **Elogio**: injeção no transporte do httpx (o ciclo webhook → provedor → `grant_writer` roda o código real, sem
  credencial); fica em `tests/`, nunca empacotado; `PUT /preapproval` existe para o teste de cancelamento não ser vácuo;
  a ordem `search` antes de `{id}` explicada.

#### TB-55a — O stub é o MP como o código imagina, e é o único MP que a suíte já viu · ANALISAR · PRIORIZADO

- Estorno: `refund_payment` cria pagamento **novo** (TB-15b supõe o mesmo id com status novo). Erros: só 200/201/400/404,
  nunca 401/403/429 nem HTML (TB-44a/b). `search` em uma página só (TB-44d). Nada de autocancelamento após 3 recusas
  nem cancelamento pelo site do MP (TB-47a).
- Não corrigir o stub antes do T002 — o sandbox é que diz o que o MP faz. Depois de cada confirmação, o caso entra
  **no stub**, senão a correção não fica presa por teste.

#### TB-55b — "ONLY by that frozen suite", e o e2e depende do fallback · ANALISAR · PRIORIZADO (com o TF-49a)

- `stub.py:24` diz que o fallback é "exercised ONLY by that frozen suite"; `run_standalone.py` e
  `apps/web/tests/e2e/billing.spec.ts:12` dizem que o e2e de cobrança se apoia nele ("the one piece that DOES work
  cross-process").
- Custo medido no próprio e2e: o arquivo inteiro roda só no Chromium (`billing.spec.ts:20–24`), e
  `billing-lifecycle.spec.ts:15` avisa que dois projetos em paralelo "poluem o candidato único". Um comportamento que o
  MP real nunca teria sustenta duas suítes; as rotas `/_test/payments` (comentário `:217–226`) já são o caminho limpo.

#### TB-55c — O fallback tem a própria lista de "abertos" · ANALISAR · PRIORIZADO (morre com o 55b)

- `s.status IN ('pending','authorized')` (`:283`) é mais uma cópia à mão, sem `grace` e `paused`.

#### TB-55d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Dois comentários colados num bloco só (`:213–226`): a nota "`search` antes de `{id}`" seguida do comentário do
  `/_test/`, com a rota `/_test/payments` no meio, longe do par que a nota explica.
- `:169–171` explica por que a ordem **não** importa ali — ruído.
- `int(body.get("periodDays") or 30)` (`:238`): `0` vira 30 (a armadilha do `seed_grant`).
- Inglês e depois português sem acento ("de proposito", "nao", "carencia") — família do TB-07e.

**Decisão do dono (2026-12-08)** — como sugerido:
- **55a · PRIORIZADO**: separar dois tipos — **modos de falha HTTP** (401, 403, 429, corpo HTML) entram no stub já (não
  dependem do MP; TB-44a); **comportamentos do MP** (id do estorno, autocancelamento após 3 recusas, cancelamento pelo
  site, paginação da busca) o stub reproduz nas DUAS hipóteses (TB-15b) e cada confirmação do T002 vira caso fixo no
  stub (senão a correção não fica presa por teste).
- **55b · PRIORIZADO (com o TF-49a)**: registro explícito pelo `/_test/payments`; o `_fallback_authorized_payment` sai;
  o e2e de cobrança volta a rodar nos dois projetos e em paralelo; a docstring "ONLY by that frozen suite" sai junto.
- **55c · morre com o 55b** (a lista `('pending','authorized')` à mão sai com o fallback).
- **55d · PRIORIZADO (baixo)**: comentários junto do código que explicam; sai o ruído de `:169–171`;
  `periodDays` com `is None` (0 não vira 30); acentos.


### TB-56 — `backend/tests/test_migrations.py`, `test_migration_0008.py`, `test_migration_0009.py`: os testes de migração · PRIORIZADO

**Origem**: leitura dos três arquivos (104 + 345 + 357 linhas), 2026-12-05. Lido, não medido (dependem do Docker).

**Como está** (para não redescobrir):
- `test_migrations`: `upgrade head` → `downgrade base` → `upgrade head` em container próprio, com `to_regclass` sobre
  `_OWNED_TABLES` (12). 0008: (a) estado pós-upgrade na fixture da sessão (formato, FK única, linhas ruins recusadas —
  enum, negativo, NaN, `infinity`, branco —, `seller_fixed_price`, índice parcial nas 4 tabelas); (b)+(c) backfill sobre
  legado colidente e downgrade com dado, em container próprio. 0009: (a) CHECKs com os valores novos, QUOTE aceito,
  divergente recusado, SINGLE/KIT intocados, UPDATE morre no gatilho; (b) **mutação** sem o ramo `PRECO_ORCAMENTO`; (c)
  0008 recusa QUOTE, downgrade conclui sem QUOTE e falha por desenho com um.
- **Elogio**: o (b) da 0009 prova o **não-vácuo** do guarda (a classe do TB-20a/21a, "NULL no CHECK passa", virada
  teste) — o melhor teste lido até aqui; backfill sobre legado adversarial (caixa, espaço, apagado, tamanho); NaN com o
  porquê; "falha por desenho" medido, não só declarado.

#### TB-56a — A ida e volta confere lista à mão, só de tabelas, só com banco vazio · ANALISAR · PRIORIZADO

- O próprio comentário (`test_migrations.py:53–54`): "uma tabela fora da lista nunca é olhada" — `price_observations`
  entrou porque alguém lembrou.
- Só a presença da tabela: função ou gatilho que o downgrade esqueça passa (o upgrade seguinte usa `CREATE OR REPLACE`);
  colunas e CHECKs não são olhados. Sem dado semeado, o "estável só com banco vazio" do TB-25 é invisível.
- Proposta: após `downgrade base`, exigir que reste **só** `alembic_version`; após `upgrade head`, comparar com
  `Base.metadata` — apaga a lista e resolve o TB-14d no mesmo teste.

#### TB-56b — A docstring da 0009 explica o desenho com o mecanismo invertido · ANALISAR · PRIORIZADO (baixo)

- Docstring (`test_migration_0009.py:24`): "o `ADD CONSTRAINT` **não valida** a linha existente". Comentário do teste
  (`:336–337`): "o `ADD CONSTRAINT` **valida** as linhas existentes". Certo é o segundo (sem `NOT VALID` o Postgres
  valida — é por isso que o downgrade falha).

#### TB-56c — O preparo do container próprio copiado três vezes · ANALISAR · PRIORIZADO (baixo) · (ARQ-02)

- "Abre container → troca `P3D_DATABASE_URL` → `cache_clear` → `reset_engine_for_tests` → … → restaura no `finally`"
  igual em `test_migrations.py:74–103`, `test_migration_0008.py:273–344`, `test_migration_0009.py:296–356` (e em parte no
  `conftest`), ~25 linhas × 3. Uma fixture `fresh_db` reduziria cada teste ao que ele prova.
- A docstring da 0008 cita o molde por linha (`test_migrations.py:63-76`), e o bloco já está em 74–103 — contra a regra
  "por símbolo, nunca por linha".

#### TB-56d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Docstring do `test_migrations` (`:1–21`) ainda narra a branch `013-audit-remediation` "parada na 0004" e o FOLLOW-UP
  como pendente; o comentário de `:38–40` diz que foi feito. 14 linhas de história morta.
- `test_migration_0008.py:136–144`: `_why` nunca usado — se um caso falhar, o pytest não diz qual; e
  `match="violates check constraint"` aceita qualquer CHECK.
- Docstring da 0009 com quebras erradas ("no MESMO ato, / roda / dentro", "devolveria NULL / e") — artefato do TB-49e;
  aponta `models:753/:755`, que não é caminho de arquivo.
- `QUOTE_PAYLOAD` (`test_migration_0009.py:52–76`) é outra cópia à mão do documento congelado; esta acerta a forma real,
  ao contrário do `test_erase_account` (TB-52a) — sem fonte única, cada teste acerta ou erra por conta própria (TB-49c).

**Decisão do dono (2026-12-08)** — como sugerido:
- **56a · PRIORIZADO** (família "lista à mão que falha calada"): depois de `downgrade base`, exigir que não reste nada
  além de `alembic_version` (tabelas, funções, gatilhos, tipos — pelos catálogos do Postgres); depois de `upgrade head`,
  comparar com `Base.metadata` (o teste de travas do TB-14d, resolvido no mesmo teste); a `_OWNED_TABLES` à mão sai; as
  voltas que falham por desenho com dado (0005, 0009) seguem testadas como declaradas (TB-25a); produção "só para
  frente" (TB-04a).
- **56b · PRIORIZADO (baixo)**: a docstring de `test_migration_0009.py` passa a dizer que o `ADD CONSTRAINT` (sem `NOT
  VALID`) VALIDA as linhas existentes — por isso o downgrade falha.
- **56c · PRIORIZADO (baixo) · (ARQ-02)**: uma fixture `fresh_db` no módulo único de auxiliares (TB-54d) substitui as três
  cópias do preparo do container; a docstring da 0008 aponta por símbolo, não por linha.
- **56d · PRIORIZADO (baixo)**: a história morta da docstring do `test_migrations` sai; os casos da 0008 com o `_why` como
  nome no relatório (`pytest.param(..., id=...)`) e conferência da trava específica pelo nome; quebras e ponteiro da
  docstring da 0009 corrigidos; o `QUOTE_PAYLOAD` vem da fonte única (TB-49c).


### TB-57 — `backend/tests/test_health.py`, `test_errors.py`, `test_me.py`, `test_conformance.py`: o núcleo · PRIORIZADO

**Origem**: leitura dos quatro arquivos; as 45 operações do OpenAPI **chamadas** em memória com o mesmo stub de token da
conformidade (script fora do repositório, sem banco, 2026-12-05): **43 → 401**, 2 → 200 (`/health` e o catálogo de
tarifas).

**Como está** (para não redescobrir):
- `health` 200; `errors`: 500 com envelope camelCase, `correlationId` no corpo e no `X-Correlation-Id`; `me`: sem token
  401, token inválido 401, válido `{uid, email}`; `conformance`: Schemathesis v4 sobre o OpenAPI do próprio app (ASGI),
  20 exemplos derandomizados, stub que torna **todo** token inválido, `unsupported_method` excluído com justificativa.
- **Elogio**: o teste de erro prende o contrato do fio, não só o status; a conformidade roda no `gate:all` (pre-push e
  CI) em vez de "quando alguém lembrar"; exclusão justificada e registrada.

#### TB-57a — A conformidade valida, na prática, só o formato do 401 · ANALISAR · PRIORIZADO

- O stub rejeita todo token e a autenticação roda antes da validação do corpo: 43 de 45 operações respondem 401. Os
  demais status declarados (200, 201, 204, 400, 403, 404, 409, 422, 503) nunca são produzidos, logo nunca conferidos —
  nenhuma resposta de sucesso de rota Premium passa pelo Schemathesis (ex.: `PUT /scenarios/{id}` declara
  `200,400,401,403,404,422`; `POST /billing/checkout` declara `200,400,401,409,422,503`; só o 401 é visto).
- A docstring ("Every operation is exercised; fails on any undocumented status code or response-shape mismatch") é
  verdade ao pé da letra, com a mesma forma conferida 43 vezes. O comentário "Our operations' only inputs are optional
  headers" (`:47`) é da época do A21.
- O TB-28a (500 nunca declarado) e desvios de formato das respostas de sucesso ficam sem guarda. Aceitar o token com uma
  concessão semeada exigiria banco (Docker); hoje a conformidade roda sem banco **porque** para no 401.

#### TB-57b — Pequenos · ANALISAR · PRIORIZADO (baixo)

- `test_me.py:15` tem a própria `_patch_verify` (TB-54d), com outra assinatura (recebe a função, não o uid).
- `/me` só testado com `email`; falta o token sem e-mail (telefone, anônimo), que o `ensure_account` grava `NULL`.

**Decisão do dono (2026-12-08)** — como sugerido:
- **57a · PRIORIZADO**: a conformidade em dois modos — (1) sem banco, como hoje (gate local, barato); (2) com banco e uma
  conta Premium semeada: o token é aceito e o Schemathesis confere as respostas de sucesso e os demais status
  declarados (incluindo o 500/503 do TB-28a); roda onde há Docker (CI e gate com Docker, TB-54b); a docstring e o
  comentário "only inputs are optional headers" (época do A21) passam a dizer o que cada modo prova.
- **57b · PRIORIZADO (baixo)**: `test_me` usa o auxiliar do módulo único (TB-54d); entra o caso de token sem e-mail
  (conta gravada com `email` NULL).


### TB-58 — `backend/tests/test_entitlement_{gate,grants,route,expiry_reporting}.py`: as travas e o livro · PRIORIZADO

**Origem**: leitura dos quatro arquivos (294 + 140 + 100 + 154 linhas); tabela de rotas **percorrida** em memória com o
próprio `_flatten_routes` (sem banco, 2026-12-05).

**Como está** (para não redescobrir):
- `_gate`: rota-sonda só de teste no app real com as duas travas (401, 403 sem Premium, "Premium forjado" é não-evento,
  ativa passa, vencida/revogada 403, `lapsed` lê e não escreve, nunca-teve não lê); auditoria da tabela de rotas (escrita
  sob os prefixos exige `require_entitlement`, leitura uma das duas); FR-313 (superfícies livres com o banco fora).
  `_grants`: mecânica do livro pelo CLI. `_route`: `GET /entitlement` sem vazar quem concedeu. `_expiry_reporting`: data
  mais distante, ilimitada vence, vencida nunca informada.
- **Elogio**: auditoria com os dois contadores (escrita e leitura > 0) e provada por mutação; `_flatten_routes`
  documenta a armadilha do `include_router` preguiçoso e admite que a auditoria antiga era vácua; a lição "as fixtures só
  alimentavam combinações coerentes"; "Premium forjado pelo cliente" é teste de segurança de verdade.

#### TB-58a — A auditoria de rotas não vê `price-observations` · OBRIGATÓRIA · PRIORIZADO (segurança)

- Só olha os prefixos de `CATALOG_PREFIXES` (`test_entitlement_gate.py:25–33`, à mão). Medido: `GET` e
  `PUT /api/v1/price-observations` têm trava e estão **fora** da lista — tirar a trava delas deixa a auditoria verde.
- As únicas rotas livres de verdade: `me`, `fee-catalog`, `entitlement`, as quatro de `billing/*` e `_debug/boom`.
- Inverter: auditar toda rota sob `/api/v1` com só as livres explícitas — rota nova nasce auditada, não invisível. Mesma
  forma do TB-56a e do TB-19a.

#### TB-58b — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Docstring do `_gate` (`:1–9`) e o título da seção (`:233`) ainda dizem "PR-A has no catalog routes yet" e "vacuous
  today".
- `_expiry_reporting` cria `sa.create_engine` em cada teste e nunca faz `dispose`.
- Anexos deste grupo: TB-48b (`lapsed` testado só por revogação), TB-53b (teste depende da data passada aceita), TB-54a
  (o teste do ERROR nem precisa do banco), TB-54d (9 auxiliares refeitos), TB-29a (`source == "comp"` preso).

**Decisão do dono (2026-12-08)** — como sugerido:
- **58a · OBRIGATÓRIA · PRIORIZADO (segurança)** (família "lista à mão que falha calada"): a auditoria passa a cobrir TODA
  rota sob `/api/v1`, com as livres numa lista explícita e curta (`me`, `fee-catalog`, `entitlement`, as de `billing/*`,
  `_debug/boom`); sai o `CATALOG_PREFIXES` à mão; prova por mutação (tirar a trava de uma rota, inclusive de
  `price-observations`, deixa o teste vermelho).
- **58b · PRIORIZADO (baixo)**: docstring do `_gate` e o título da seção (`:233`) atualizados; `dispose()` dos engines do
  `_expiry_reporting`; os anexos seguem cobertos (TB-48b, TB-53b, TB-54a, TB-54d, TB-29a).


### TB-59 — `backend/tests/test_{fee_catalog,filaments,printers,name_norm,retired_waste_field_wire}.py`: catálogo, bloco (a) · PRIORIZADO

**Origem**: leitura dos cinco arquivos (113 + 180 + 127 + 85 + 262 linhas); `GET /api/v1/fee-catalog` **chamado** em memória
e comparado com `app/data/catalog.json` (sem banco, 2026-12-05).

**Como está** (para não redescobrir):
- `fee_catalog`: pública, camelCase, passa pelo próprio schema, versão e marketplaces batem, nada do disco some no fio
  (`_subset`), ETag/304, sem preço calculado, arquivo dentro do pacote `app/`. `filaments`/`printers`: CRUD, inválidos
  dão 422 sem gravar, 400 em corpo ilegível, isolamento 404, `lapsed` lê e não escreve. `name_norm`: vetor compartilhado
  lido, 4 casos difíceis exigidos, chave cortada em 200. `retired_waste_field_wire`: campo aposentado dá 422 nomeando o
  campo, inclusive `null`, em filamento, produto e kit.
- **Elogio**: o `_subset` conta a história do 014 ("um modelo de resposta é uma lista de permissão; o que ele não
  conhece, descarta em silêncio"); a guarda do arquivo dentro do pacote fecha um 500 silencioso; exigir que a mensagem
  nomeie o campo; vetor lido, nunca copiado; "422 **e nada gravado**".

#### TB-59a — O `_subset` olha numa direção e com `==`: o fio difere do arquivo e passa · ANALISAR · PRIORIZADO

- Medido: 314 números com ".0" no fio (`4.0`, `14.0`), 0 no disco — o modelo converte inteiro em float (TB-30c) e
  `4 == 4.0` em Python. O fio acrescenta 7 tipos de chave como `null` que o disco não tem; o `_subset` só confere
  disco ⊆ fio.
- O mesmo catálogo chega ao cliente com duas formas: semente do disco (sem as chaves, inteiros) e fio do modelo
  (`null`, floats) — daí o `.nullish()` em todo o schema do front e o "ausente = SELECTION" da ADR-0024 virar "ausente
  **ou** null". A docstring promete "matches the committed artifact; DATA ONLY": bate em valor, não em forma.
- Comparar `json.loads(disk) == body` com tipos estritos (ou servir o arquivo como está, TB-30a) pegaria os dois.

#### TB-59b — A lição do `extra="ignore"` escrita num teste e aplicada em 3 de 4 modelos · ANALISAR · PRIORIZADO (coberto: TB-28b, TB-34a)

- A docstring do `test_retired_waste_field_wire.py:5–10` descreve exatamente o defeito, e o arquivo cobre filamento,
  produto e kit — não a impressora, cujo `PrinterIn` segue sem `extra="forbid"` (TB-34a). O `test_printers` não testa
  campo desconhecido.

#### TB-59c — O espelho filamento/impressora repetido nos testes, e as listas já divergiram · ANALISAR · PRIORIZADO (baixo) · (ARQ-02)

- `db_client`, `_premium`, `_post` iguais em `filaments`, `printers` e `retired_waste_field_wire`.
- Filamento testa nome `"   "`, impressora só `""` (o caso do `strip` do TB-33b nunca na impressora). Nenhum testa nome
  acima de 120 nem nome que parece número (o EAN-13 do TB-11a não tem teste que o mostre).
- `lapsed` dos dois por `UPDATE … revoked_at` — de novo só o caso do TB-48b.

#### TB-59d — Pequenos · ANALISAR · PRIORIZADO (cobertos)

- `test_fee_catalog_computes_no_price` procura só `precoVarejo` e `custoTotal`.
- `test_name_norm` confirma o TB-50a: chave só testada com caractere BMP.

**Decisão do dono (2026-12-08)** — como sugerido:
- **59a · PRIORIZADO**: resolvido pela raiz no TB-30a (o servidor serve os bytes do arquivo); o teste passa a comparar
  igualdade estrita (bytes, ou JSON com tipos) nos dois sentidos — sai o `_subset` com `==`; depois, o esquema do
  frontend pode apertar o `.nullish()` (o "ausente = SELECTION" do ADR-0024 volta a ser só "ausente").
- **59b · coberto** pelo TB-28b (recusa de campo desconhecido na base) e pelo teste gerado para toda rota de escrita
  (TB-34a).
- **59c · PRIORIZADO (baixo) · (ARQ-02)**: com o CRUD genérico (TB-33a), uma lista única de casos para todo item de
  catálogo (branco, só espaços, acima de 120, nome que parece número, EAN-13); auxiliares do módulo único (TB-54d);
  `lapsed` testado por vencimento (TB-48b).
- **59d · cobertos**: "não calcula preço" fica provado pela igualdade estrita do 59a; a chave astral do `name_norm` pelo
  TB-50a.


### TB-60 — `backend/tests/test_{products,products_fixed_price,price_observations,catalog_name_conflict}.py`: catálogo, bloco (b) · PRIORIZADO

**Origem**: leitura dos quatro arquivos (472 + 280 + 241 + 401 linhas); fixtures contadas em toda a pasta `tests/`
(2026-12-05). Lido, não medido (dependem do Docker).

**Como está** (para não redescobrir):
- `products`: CRUD só de entradas, referência viva refletida, degradação para o último valor na mesma transação, E2-03,
  13 inválidos, isolamento, `lapsed`. `products_fixed_price`: fixar/desfixar, PUT não apaga, campos do `ProductOut`
  congelados, nenhuma saída com preço calculado, preço fixado fora do kit. `price_observations`: ida e volta, idempotência,
  lote vazio, travas, 13 lotes inválidos (3 casas, `observedAt` do corpo, par repetido 422). `catalog_name_conflict`:
  "(2)"/"(3)" em silêncio nas 4 tabelas, renomear, 121 dá 422, apagar libera, corrida real e corrida dentro do kit.
- **Elogio**: a corrida espera ver o bloqueio no `pg_stat_activity` (sem `sleep`); o savepoint do kit provado por
  mutação; não-composição provada por ausência (campos congelados); 3 casas recusadas porque o `Numeric(12,2)`
  arredondaria calado, e par repetido 422 antes do `ON CONFLICT` virar 500.

#### TB-60a — Dois candidatos a OBRIGATÓRIA moram ao lado de testes que quase os pegam · ANALISAR · PRIORIZADO (coberto: TB-35a, TB-31a)

- TB-35a: o `CHANNEL` (`test_products.py:54–61`) não leva `category`/`sellerType`/`highVolume`/`surcharges`; a ida e
  volta pegaria o descarte se levasse.
- TB-31a: `test_name_over_120_chars_is_422` grava `"G" * 120` uma vez; o segundo daria o nome de 124 que ninguém salva.

#### TB-60b — As fixtures do domínio de preço copiadas em 7 arquivos · ANALISAR · PRIORIZADO (baixo) · (ARQ-02, ARQ-07)

- `PIECE`, `FILAMENT`, `PRINTER` em 7 arquivos cada; `_premium` em 11; `db_client` em 12. O `helpers.py` tem
  `patch_verify` e `seed_grant`, nenhum corpo válido nem o `db_client`.

#### TB-60c — Pequenos · ANALISAR · PRIORIZADO (cobertos)

- O `lapsed` dos quatro arquivos é por revogação direta (o caso do TB-48b); o TB-36c fica preso por
  `test_gates_write_needs_active_read_tolerates_lapsed`.
- `_keys_recursive` (`test_products.py:105`) é mais um auxiliar genérico de percorrer JSON (o `_subset` do
  `test_fee_catalog` é outro) sem lugar comum.

**Decisão do dono (2026-12-08)** — como sugerido:
- **60a · coberto**: os dois testes já decididos no TB-35a (ida e volta com `category`/`sellerType`/`highVolume`/
  `surcharges`) e no TB-31a (dois nomes de 120 colidindo, salvável de novo) moram nestes arquivos.
- **60b · PRIORIZADO (baixo) · (ARQ-02, ARQ-07)**: fábricas únicas de `PIECE`/`FILAMENT`/`PRINTER` no módulo de
  auxiliares (TB-54d), derivadas do tipo "entradas da peça" do ARQ-07 — campo novo de entrada nasce num lugar só,
  também nos testes.
- **60c · cobertos**: `lapsed` por vencimento (TB-48b); o teste que prende o 403 da observação muda com o TB-36c;
  `_keys_recursive` (e o `_subset`) vão para o módulo único (TB-54d).


### TB-61 — `backend/tests/test_boms.py` + `test_scenarios.py`: kit e simulação · PRIORIZADO (baixo)

**Origem**: leitura por estrutura do `test_boms.py` (983 linhas, 31 testes) e do `test_scenarios.py` (1596 linhas,
cerca de 60 testes), com leitura linha a linha dos trechos que tocam TB-31, TB-37, TB-38 e TB-60; grep por contagem de
consultas nos dois (nenhuma), 2026-12-05.

**Como está** (para não redescobrir):
- `boms`: travas (grátis dá 403 sem materializar; `lapsed` lê e não grava); salvamento atômico do ADR-0017
  (materialização, deduplicação por `name_norm`, produto apagado nunca casa, mesmo nome no mesmo salvamento gera um
  produto, linha que falha não materializa nada); limites (quantidade 0 honesta; teto, tarifa e `int4` dão 422, nunca
  500); degradação D3/D6 (soft delete e hard purge, CHECK mantido); reflexo vivo; update/duplicar; nova concessão.
- `scenarios`: seção A prova os CHECKs no banco contornando a API; seção B a API (VR-601..614): float em qualquer
  ponto do `config` dá 422, dinheiro não finito, teto por folha, `config` grande demais recusado, salvar não cria
  catálogo, isolamento; resolução viva do `lastKnown` (PRODUTO e KIT); `feeOverrides` verbatim; duplicar
  independente; PUT/PATCH/DELETE/busca; `lapsed`; E5-01/02/04.
- Os anexos deste par estão no TB-31a (duas políticas para o nome derivado que estoura 120), TB-37a/37b (regra antiga
  e substituição silenciosa presas no teste) e TB-38a (nenhum contador de consultas).
- **Elogio**: "float em qualquer ponto" aplicado de forma estrutural; seção A defende mesmo que a rota erre; "0% de
  efeito cruzado" medido nos dois sentidos; o E5-02 prende a correção e o caso que ainda cabe ("nunca uma reticência
  gratuita").

#### TB-61a — Pequenos · ANALISAR · PRIORIZADO (baixo)

- A docstring do `test_scenarios` (`:1–25`) ainda se apresenta como "PR-A subset", com a seção B "RED until T007"; o
  arquivo hoje cobre PR-A, PR-B, PR-C e a auditoria E5.
- Os nomes de teste misturam quatro esquemas de identificador (`VR611_`, `T011_`, `KIT_D3_`, `E5_02_`): achar "o teste
  da degradação de kit" exige conhecer o esquema de cada fatia.
- O `lapsed` dos dois arquivos é produzido por revogação, de novo (o caso do TB-48b).
- `PIECE`/`FILAMENT`/`PRINTER`/`_premium`/`db_client` copiados de novo (contagem no TB-60b).

**Decisão do dono (2026-12-08)** — como sugerido:
- **61a · PRIORIZADO (baixo)**: a docstring do `test_scenarios` passa a dizer o que o arquivo cobre hoje (PR-A/B/C +
  auditoria E5); os testes são nomeados pelo comportamento (`test_kit_line_degrades_when_product_is_deleted`), com o
  código do requisito (VR-611, E5-02…) na docstring do teste; `lapsed` pelo TB-48b; auxiliares pelo TB-60b/TB-54d.


### TB-62 — `backend/tests/test_history.py` + os dois espelhos: o histórico · PRIORIZADO (baixo)

**Origem**: leitura por estrutura do `test_history.py` (1513 linhas, cerca de 55 testes), linha a linha nos trechos de
lapso, colunas congeladas e QUOTE; leitura integral do `test_history_basis_mirror.py` e do
`test_discount_parity_mirror.py` (124 linhas cada), conferidos contra `api/history.py`, `contracts/discount-parity.json`
(13 casos) e `apps/web/src/entities/history/frozen-payload.ts`, 2026-12-06.

**Como está** (para não redescobrir):
- `history`: exatamente uma vez (reenvio devolve a mesma linha; reenvio após DELETE não ressuscita; mesma chave em
  outra conta não colide); imutabilidade em três camadas (gatilho C8 nas 13 colunas congeladas, guarda do ORM M12,
  só o `label` muda, PATCH com campo congelado dá 422, sem PUT); CHECKs por insert bruto; validação da API (float,
  inteiro em posição de dinheiro, não finito, estouro, divergências e tamanho dão 422, nunca 500); trava, isolamento,
  lapso; sem FK para o catálogo; keyset; busca com metacaracteres de ILIKE literais; ida e volta byte a byte; data do
  aparelho; profundidade patológica dá 422; QUOTE (019/T131) pela mesma porta.
- `basis_mirror`: os quatro espelhos de `headline_basis` + CHECK do modelo + CHECK do banco com o mesmo conjunto; a
  chave do total igual entre rota e PDF; nenhuma legenda crua. `discount_parity_mirror`: a fixture compartilhada com o
  motor TS + o B12 (abatimento = percentual declarado).
- O anexo deste trio está no TB-49c (o "documento que o cliente vai montar" é redigitado e já difere).
- **Elogio**: o cabeçalho lista quatro propriedades que, quebradas, produzem mentira e não erro; a tabela das 13
  colunas diz qual mutação só o gatilho pega; `_assert_refused_for_the_MONEY` evita teste vazio; o lapso de `:431` é
  produzido por expiração (o caminho real); a paridade do desconto é o modelo certo e o B12 foi achado por ela.

#### TB-62a — Dois testes de lapso no mesmo arquivo · ANALISAR · PRIORIZADO (baixo)

- `test_a_lapse_freezes_writes_but_keeps_the_ledger_readable` (`:431`) expira a concessão (caminho real);
  `test_on_lapse_reads_survive_writes_are_denied_and_NOTHING_is_deleted` (`:807`) revoga (o caso do TB-48b) e confere
  quase o mesmo. O primeiro cobre o segundo.

#### TB-62b — Três buscas por nome, três regras · ANALISAR · PRIORIZADO (baixo) · (ARQ-02)

- Histórico: sem distinção de maiúsculas, **com** distinção de acento (fixado no nome do teste
  `..._case_insensitive_and_accent_sensitive`, `:1017`). Simulações (`q`): sem distinção de maiúsculas, substring.
  Catálogo: `name_norm`, sem distinção de acento. Efeito: "joao" não acha "Cliente João" no Histórico, enquanto o
  Catálogo trataria os dois como o mesmo nome.

#### TB-62c — Pequenos · ANALISAR · PRIORIZADO (baixo)

- A docstring do espelho do desconto aponta por número de linha ("~linhas 134-176", "linha ~165/170/172"); hoje batem,
  mas o `PADRAO_DE_COMENTARIOS` manda apontar por símbolo (classe do TB-27).
- `== 13` fixa o tamanho da fixture compartilhada: um caso novo no TS deixa o Python vermelho sem motivo de paridade.
- `EXPECTED_BASIS`/`EXPECTED_KIND` são uma sexta cópia, consciente e explicada; a tabela única do TB-49d encolheria o
  teste junto.
- Quebras de reflow na docstring do `history` ("a raw `UPDATE` of a frozen⏎ column", "never⏎ replaced"); o arquivo
  mistura seções em inglês (E4) e em português (019).

**Decisão do dono (2026-12-08)** — como sugerido:
- **62a · PRIORIZADO (baixo)**: o teste de `:431` fica como "venceu, lê"; o de `:807` passa a afirmar a regra do TB-48b
  ("revogado, não lê").
- **62b · PRIORIZADO (baixo) · (ARQ-02)**: uma regra de busca por nome no app inteiro — a do nome normalizado (sem
  maiúsculas e sem acento, por trecho), com a mesma função do TB-50 — no Histórico, nas Simulações e no Catálogo; o teste
  do Histórico passa a afirmar que "joao" acha "Cliente João" (sai o `..._accent_sensitive`).
- **62c · PRIORIZADO (baixo)**: ponteiros por símbolo na docstring do espelho do desconto; a paridade percorre todos os
  casos da fixture (pelo menos um) em vez de `== 13`; `EXPECTED_BASIS`/`EXPECTED_KIND` pela tabela única do TB-49d;
  quebras de reflow corrigidas.


### TB-63 — `backend/tests/test_export.py` + `test_snapshot_anonymisation.py` + `test_erase_account.py` · PRIORIZADO

**Origem**: leitura por estrutura do `test_export.py` (1318 linhas, 61 testes), integral do
`test_snapshot_anonymisation.py` (202) e do `test_erase_account.py` (133), conferidos contra
`alembic/versions/0006_lgpd_anonymisation.py`, `scripts/erase_account.py` e `entities/history/frozen-payload.ts`;
o rótulo do desconto **medido** em memória (renderizador real, `_pdf_text` do teste), 2026-12-06.

**Como está** (para não redescobrir):
- `export`: conteúdo (custos escondidos por padrão, opt-in verbatim, kit item a item, identidade do token, base
  impressa), apresentação (data do aparelho, pt-BR, avulso nomeia o item e nunca o comprador), CSV igual às linhas,
  endpoints (assinatura ativa; lapso por **expiração** sem byte de PDF; conta alheia; apagado não volta), dados
  adversariais, geometria (`TestQuoteLayout`) e o QUOTE (019).
- `snapshot_anonymisation`: controle positivo, anonimização permitida, fatos contábeis, mão única, DELETE recusado.
  `erase_account`: "a lei" e "o fisco" na mesma execução.
- O que este trio esconde está anexado no TB-49a (elevado), TB-49c e TB-52.
- **Elogio**: a docstring do `_pdf_text` nomeia a armadilha do extrator vazio; a geometria nasceu de um defeito que
  escapou de 253 testes; o controle positivo prova que o gatilho não "permite tudo"; o `erase` afirma as duas metades
  juntas.

#### TB-63a — A anonimização é testada contra uma terceira anonimização que ninguém roda · ANALISAR · PRIORIZADO

- O teste reescreve o documento com `jsonb_build_object('custoTotal', ...)`: chave de topo que não existe no documento
  real (lá é `totals.custoTotal`). O documento semeado é `{"sellerName", "custoTotal": 100.0}`: forma inventada e com
  **float**, que a API recusaria. O script faz outra coisa (`- 'origin' - 'sellerName' - 'clientName'`, TB-52a); o
  teste usa lápide fixa compartilhada, o script um pseudônimo por titular.
- "Fatos contábeis não cedem" testa **4 das 11 colunas** que o gatilho guarda (`0006:73–83`): `headline_total`,
  `model_version`, `device_quoted_at`, `kind`. Sem teste: `headline_basis`, `quote_validity_days`,
  `device_utc_offset_minutes`, `payload_schema_version`, `client_snapshot_id`, `created_at`, `id`. A tabela das 13
  colunas do `test_history.py` é o modelo e não foi reaproveitada (família C11).

#### TB-63b — Pequenos · ANALISAR · PRIORIZADO (baixo)

- A docstring da anonimização diz "as **quatro** condutas" e lista cinco.
- O TB-49b (total ausente imprime em branco) não tem teste; só a base desconhecida tem.
- O INSERT bruto de snapshot (13–15 colunas listadas) está copiado em `history`, `export`, `erase` e
  `anonymisation` (família TB-54d).
- Comentários sem acento no `erase` e na anonimização (TB-07e).

**Decisão do dono (2026-12-08)** — como sugerido:
- **63a · PRIORIZADO** (família "forma do documento redigitada"): o teste usa a função única "tirar identidade"
  (TB-26a/52a) sobre os documentos reais (TB-49c) — sai o `jsonb_build_object('custoTotal', ...)` e o documento inventado
  com `float`; as colunas congeladas são conferidas TODAS pelo teste gerado do modelo (TB-21b), não 4 de 11.
- **63b · PRIORIZADO (baixo)**: a docstring passa a contar cinco condutas; o teste do total ausente vem do TB-49b; um
  auxiliar único para semear histórico no módulo do TB-54d (sai o INSERT bruto copiado em quatro arquivos); acentos.


### TB-64 — `backend/tests/test_billing_{schema,settings,play_flag}.py`: a fundação do billing · PRIORIZADO

**Origem**: leitura integral dos três arquivos (646 linhas, 32 testes), conferidos contra
`alembic/versions/0005_*.py` e `app/settings.py`; o parser da flag do Play **medido** em memória com 12 valores
(`true`/`TRUE`/`True`/` true`/`true ` ligam; `1`/`yes`/`ON`/`false`/vazio/`0`/`sim` não), 2026-12-06.

**Como está** (para não redescobrir):
- `schema`: `subscriptions` (colunas exatas; sem `numeric` nem nome de cartão/dinheiro; CHECKs de provider, plano e
  status; `mp_preapproval_id` UNIQUE anulável; FK; índice único parcial "uma ativa por conta"), `billing_events`
  (colunas exatas; `event_key` UNIQUE NOT NULL; CHECK de `kind`; FK NOT NULL), `entitlement_grants` (`source` aceita
  `payment`; `subscription_id` anulável com FK).
- `settings`: os quatro campos do MP `SecretStr` sob `P3D_`, `None` quando ausentes, `repr` mascarado; flag do Play
  desligada; L1 (produção recusa URL do MP que não seja a real). `play_flag`: OFF ⇒ 404 do servidor; sem configuração
  ⇒ OFF; valor estranho nunca liga; ON ⇒ o mesmo `grant_writer`; controle positivo; flag por app.
- O anexo deste bloco está no TB-52b (`payer_ref` tratado como referência).
- **Elogio**: o 404 (e não 401) com o porquê; o controle positivo contra o 404 vazio; o teste de vazamento na ordem
  que quebrava; a lista de valores estranhos nascida de incidente medido; dinheiro barrado por duas guardas
  independentes.

#### TB-64a — O schema prova presença, nunca ausência · ANALISAR · PRIORIZADO

- `"payment" in body` passa com um CHECK que só tenha `payment_failed` (substring, `test_billing_schema.py:276`); um
  CHECK alargado com valor a mais continua verde (`status`, `kind`, `source`).
- O NOT NULL de `provider`/`plan_period`/`status` não é preso (só `owner_uid`, `event_key`, `subscription_id`):
  família "NULL dentro de CHECK passa" — tornar `status` anulável deixa entrar assinatura sem status, suíte verde.
- O modelo já existe: `test_history_basis_mirror.py` faz o "e nada ALÉM" contando os literais. Lição do 014/US4.

#### TB-64b — O teste de valor estranho aceita o que o código recusa de propósito · ANALISAR · PRIORIZADO (baixo)

- `except Exception: ligada = False` (`test_billing_play_flag.py:88`) aceita um validador que lance. A docstring do
  validador (`settings.py:76–86`) diz que lançar derrubaria o app inteiro por um typo, e por isso ele nunca lança.
  Trocar para lançar deixa o teste verde e o boot frágil.

#### TB-64c — Pequenos · ANALISAR · PRIORIZADO (baixo)

- Andaime do vermelho-primeiro: a docstring do schema ainda diz "antes de a 0005 existir, toda asserção FALHA";
  `assert _table_exists(...)` repetido em 11 testes; `_columns`/`_is_nullable` não filtram o schema `public` (os outros
  dois auxiliares filtram).
- "Desligada por padrão" testada três vezes (`settings` ×2 — `is_a_bool_type` é redundante com `is False` — e
  `play_flag`); "carrega do env" duas.
- O L1 (`test_billing_settings.py:106`) não usa o `_fresh` do mesmo arquivo: `Settings(app_env="prod")` lê o ambiente
  do processo (um `P3D_MP_BASE_URL` exportado no shell o deixa vermelho) e reimporta `pytest`/`Settings` na função.
- `get_settings.cache_clear()` depois dos asserts: assert que falha vaza o cache para o próximo teste.
- O token do Play vai para a coluna `mp_preapproval_id` (o nome diz MP).
- Docstrings sem acento no `play_flag` (TB-07e).

**Decisão do dono (2026-12-08)** — como sugerido:
- **64a · PRIORIZADO** (lição do 014/US4: provar ausência): na estrutura, o teste de travas do TB-14d/TB-43a compara o
  conjunto EXATO de valores com o código; aqui, o `"payment" in body` vira igualdade de conjunto (para `status`, `kind`
  e `source`) e o NOT NULL de `provider`/`plan_period`/`status` passa a ser conferido coluna a coluna (o `alembic check`
  do TB-14d também pega).
- **64b · PRIORIZADO (baixo)**: o teste chama o leitor da flag com os 12 valores e exige que NUNCA lance (sai o `except
  Exception: ligada = False`).
- **64c · PRIORIZADO (baixo)**: sai o andaime do vermelho-primeiro e as repetições ("desligada por padrão" ×3, "carrega
  do env" ×2, `assert _table_exists` ×11); `_columns`/`_is_nullable` filtram o schema `public`; o L1 usa o `_fresh`
  (ambiente limpo); o `cache_clear` vai para uma fixture (roda mesmo com falha); a coluna `mp_preapproval_id` ganha nome
  independente de provedor (`provider_ref`) junto com o ARQ-08; acentos.


### TB-65 — `backend/tests/test_billing_{checkout,security,terminus,webhook_unavailable}.py`: a entrada do dinheiro · PRIORIZADO

**Origem**: leitura integral de `checkout` (246), `terminus` (315) e `webhook_unavailable` (149); `security` (499,
congelado) por estrutura, linha a linha no cabeçalho, E6-02, E6-01 e L2-N1; conferidos contra
`app/billing/providers/mercadopago.py` (`_get`), `app/api/billing.py` (`_back_url`) e `app/settings.py`, 2026-12-06.

**Como está** (para não redescobrir):
- `checkout`: 401 sem login; cria `pending` + `initPoint` sem concessão; `back_url` de um segmento; 409 no segundo; o
  abandonado não tem efeito; MP fora dá 503 sem linha parcial; B7 (CORS vazio dá 503).
- `security`: autenticidade antes de qualquer consulta (assinatura errada/ausente/lixo/vencida/`live_mode` dá 401);
  E6-02 (id só na query); comparação em tempo constante; E6-01 (manifesto literal, id maiúsculo); L2-N1 (`period_end`
  nulo não concede); SEC-403; idempotência, reenvio antigo, isolamento, assinatura desconhecida; sem escrita do
  cliente; Play desligado; VR-710.
- `terminus`: uma concessão + uma linha de inbox; `expires_at` verbatim do MP; 5 reenvios = 1; webhook e reconciliação
  convergem; entitlement ativo sem novo login; SEC-104; SEC-501. `webhook_unavailable`: 404 ⇒ 200 `ignored` (controle
  positivo); conexão/500/corpo estranho ⇒ 5xx, nada gravado, por delta.
- Os anexos deste bloco estão no TB-07a/b (padrão `localhost` como endereço de volta), TB-44a (sem 401/403/429) e TB-52
  (`payer_id` retido).
- **Elogio**: E6-02 manda o id só na query (o contrato real); o comentário do E6-01 nomeia a própria circularidade; o
  controle positivo do 404 e a contagem por delta com o porquê; SEC-501 com recurso realista e busca de padrão de
  cartão no gravado; checkout sem linha parcial.

#### TB-65a — O único teste que liga a assinatura à realidade do MP é um `skip` · ANALISAR · PRIORIZADO (confirmar no T002)

- `test_E6_01_golden_mp_sandbox_vector_verifies` (`test_billing_security.py:313`) é `skip`; todos os outros assinam
  com o nosso próprio assinador (a circularidade que o comentário de `:275–282` admite). O `skip` some entre os
  pulados (TB-54b) e nada o deixa vermelho quando o MP entrar no ar. Se a crença estiver errada, todo webhook real dá
  401.
- T002: capturar o vetor no sandbox. Decisão do dono: o `skip` vira algo que barra o corte (`xfail(strict)` ou
  condição no deploy)?

#### TB-65b — O nome promete uma atomicidade que o teste não prova · ANALISAR · PRIORIZADO (baixo)

- `test_verified_payment_writes_one_grant_and_one_inbox_row_same_transaction` (`test_billing_terminus.py:110`) só
  confere que as duas linhas existem no fim. "Mesma transação" (VR-702) exige uma falha injetada entre as duas
  escritas.

#### TB-65c — Fixtures do MP espalhadas · ANALISAR · PRIORIZADO (baixo) · (ARQ-02)

- O bloco de variáveis do MP (`P3D_MP_WEBHOOK_SECRET`…) é montado em 9 lugares de 8 arquivos (no `checkout` duas
  vezes, uma inline no teste B7); `WEBHOOK_SECRET`, `_mk_account` e `_mk_subscription` redefinidos por arquivo.
- Três jeitos de abrir sessão assíncrona: `get_session_factory` (`terminus`, `play_flag`) e `create_async_engine` à mão
  (L2-N1 no `security`).

#### TB-65d — Pequenos · ANALISAR · PRIORIZADO (baixo)

- A docstring do `security` ainda diz "deliberadamente VERMELHO agora… toda asserção bate numa rota AUSENTE", e
  testes avulsos dizem "RED now". O arquivo é congelado por desenho: o dono decide se o congelamento vale para as
  docstrings.
- SEC-501 (`terminus:308–310`): a mensagem diz "exatamente uma linha de inbox", a consulta lê a tabela inteira (com as
  linhas dos vizinhos).

**Decisão do dono (2026-12-08)** — como sugerido:
- **65a · PRIORIZADO (confirmar no T002)**: o T002 captura o vetor de assinatura real no sandbox; até lá, o
  `test_E6_01_golden_mp_sandbox_vector_verifies` vira condição do deploy — o passo de deploy (TB-04a) falha se ele
  estiver pulado (o primeiro deploy não sai sem a prova contra o MP real).
- **65b · PRIORIZADO (baixo)**: o teste da "mesma transação" injeta falha entre as duas escritas (a segunda lança) e
  exige zero linhas das duas (VR-702 provado, não só nomeado).
- **65c · PRIORIZADO (baixo) · (ARQ-02)**: uma fixture "MP configurado", as fábricas `_mk_account`/`_mk_subscription`, o
  `WEBHOOK_SECRET` e UM jeito de abrir sessão assíncrona, no módulo único (TB-54d) — saem as 9 montagens em 8 arquivos.
- **65d · PRIORIZADO (baixo)**: o congelamento do `test_billing_security.py` vale para as ASSERÇÕES (são a
  especificação); as docstrings passam a dizer a verdade ("escrito antes da implementação; congelado como
  especificação"), sem "RED now"; o SEC-501 filtra a consulta pela conta do teste.


### TB-66 — `backend/tests/test_billing_{cancel,grace,refund}.py` + `test_reconcile_subscriptions.py`: o ciclo reverso · PRIORIZADO (baixo)

**Origem**: `cancel` (422) e `grace` (433) por estrutura, linha a linha nos trechos de lapso, janela, recuperação
tardia e reconciliação; `refund` (275) e `reconcile` (105) integrais; conferidos contra
`app/billing/grant_writer.py` (`_revoke_for_refund`) e o `_BILLING_TEST_MODULES` do `conftest.py`, 2026-12-06.

**Como está** (para não redescobrir):
- `cancel`: 401; isolamento; VR-706 (não escreve no ledger, não apaga, `expires_at` não anda, queda só por expiração e
  visível como `lapsed`); idempotente; 404 honesto; "não renova" no `GET`; reassinar; cancela no MP;
  `currentPeriodEnd` do grant.
- `grace`: uma carência + `grace`; janela = `max`; premium além do período pago; idempotente; recuperação contínua e
  tardia (grant novo); esgotamento por expiração; falha sem `period_end` não concede; `graceUntil` derivado;
  reconciliação cura a falha perdida.
- `refund`: estorno/chargeback revogam na hora; cortesia e beta intocados; `revoked_at` não anda no reenvio;
  chargeback pós-lapso só registra; órfão não faz nada. `reconcile`: código de saída e relatório parcial.
- Os anexos deste bloco estão no TB-14b (testes editam o ledger para simular o tempo), TB-46a (um grant pago só) e
  TB-48b (estorno sem olhar o que o vendedor vê).
- **Elogio**: o `cancel` afirma ausência por censo de linhas; "a cortesia nunca é tocada"; o `refund` confessa a
  asserção morta que teve (`>= 0`); `_ativo` reimplementado de propósito; a recuperação tardia com pré-condição contra
  teste vazio.

#### TB-66a — "Crava a REGRA, não o número", e crava os dois números · ANALISAR · PRIORIZADO (baixo)

- `test_the_window_is_the_max...` (`test_billing_grace.py:180`) afirma `GRACE_FLOOR_DAYS == 7` e
  `MP_RETRY_WINDOW_DAYS == 10`: no dia legítimo em que o MP publicar outra janela, fica vermelho — o que a docstring diz
  evitar. O piso (decisão do dono) faz sentido preso; o 10 é o que o teste prometeu não prender.

#### TB-66b — Pequenos · ANALISAR · PRIORIZADO (baixo)

- O `grace` aponta duas vezes para "o teste do §6" (docstring do módulo e do teste); o arquivo tem §1–§4.
- A docstring do `grace` descreve o "auto-cancelamento após 3 recusas" do MP; nenhum teste o cobre e o stub não o faz
  (TB-55a).
- O `webhook_unavailable` instancia `MPStub()` direto, fora da `_BILLING_TEST_MODULES` (seis módulos); funciona porque
  só assina (registro para o TB-54c).
- `billing_client`/`_mk_account`/`_mk_subscription` repetidos de novo (contados no TB-65c); docstrings do `refund` sem
  acento (TB-07e).

**Decisão do dono (2026-12-08)** — como sugerido:
- **66a · PRIORIZADO (baixo)**: o teste da janela prende a REGRA com valores injetados (`max(a, b)`) e o piso de 7 dias
  (decisão do dono); o `MP_RETRY_WINDOW_DAYS == 10` sai do teste — a constante ganha âncora `@doc FONTE-…` com a citação
  literal do MP e a data (o `repo-audit` cuida do vínculo).
- **66b · PRIORIZADO (baixo)**: o ponteiro "teste do §6" corrigido; autocancelamento pelo TB-47a/TB-55a; o uso do
  `MPStub` fora da lista resolve com a pasta própria do TB-54c; repetições pelo TB-65c; acentos.

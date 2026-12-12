# Checklist de requisitos: fatia de dado de dinheiro (020 — Shopee de outubro)

**Purpose**: "testes unitários" da escrita dos requisitos da fatia — rastreabilidade da fonte, o que NÃO muda (Amazon/ML,
congelados, motor), números por faixa e por perfil, offline/semente e o texto do aviso.
**Created**: 2026-12-12
**Feature**: [spec.md](../spec.md) · [plan.md](../plan.md) · [data-model.md](../data-model.md)
**Profundidade**: padrão · **Público**: revisor da PR (o dono) e o `/speckit-analyze`

## Completude dos números

- [x] CHK001 - Os valores antes→depois estão especificados para TODAS as faixas dos dois perfis (CNPJ/CPF com menos de 450 pedidos e CPF de alto volume)? [Completeness, Spec §FR-001–FR-003, data-model]
- [x] CHK002 - O limiar da metade do preço está definido quanto a "abaixo de" × "a partir de" em R$ 9,00, e o valor exato em R$ 9,00 está fixado? [Clarity, Spec §FR-001, Edge Cases]
- [x] CHK003 - O comportamento do CPF de alto volume abaixo de R$ 12 (sem referência) está especificado, inclusive a faixa R$ 9–R$ 12? [Completeness, Spec §FR-002, US1-7]
- [x] CHK004 - O que não muda na Shopee (faixas ≥ R$ 80, percentuais, frete, sobretaxas, Pix) está listado de forma explícita, e não só implícita? [Completeness, Spec §FR-003]
- [x] CHK005 - Os valores de aceite estão expressos ao centavo, com perfil e preço, para cada cenário? [Measurability, Spec §US1]

## Rastreabilidade da fonte

- [x] CHK006 - Cada número novo está ligado a uma citação literal específica (qual frase/linha de tabela governa qual número)? [Traceability, Spec §FR-008, plan Anexo A]
- [x] CHK007 - A integridade da evidência (hash por arquivo) é requisito, e não só prática? [Completeness, Spec §FR-009]
- [x] CHK008 - A natureza inferida da vigência (a página não diz "a partir de 01/10") está declarada com a confiança? [Assumption, Spec §Assumptions]
- [x] CHK009 - A contradição interna do art. 18484 (tabela R$ 4,50 × texto "R$4") tem tratamento definido, sem virar fonte de número? [Ambiguity, Spec §US4-AC2]
- [x] CHK010 - A regra do CPF com menos de 450 pedidos tem a evidência e a confiança registradas como requisito? [Traceability, Spec §FR-012]
- [x] CHK011 - Está definido ONDE se registra o resultado da confirmação opcional com o suporte da Shopee, se o dono a fizer? [Gap, Spec §FR-012]

## O que NÃO muda

- [x] CHK012 - O escopo do "byte a byte" (Amazon e ML) está definido para o catálogo servido, e a semente fica coberta pela paridade servido = semente? [Clarity, Spec §FR-005, §FR-006]
- [x] CHK013 - Os documentos congelados abrangidos estão distinguidos dos que reprecificam ao vivo (simulações)? [Consistency, Spec §FR-007, §US1-10, §US3-3]
- [x] CHK014 - "O motor não muda" é mensurável (0 linhas, mesma versão)? [Measurability, Spec §SC-004]
- [x] CHK015 - A subida da versão do catálogo é requisito explícito, com a regra "dado mudado com versão parada é bloqueio"? [Completeness, Spec §FR-005, §US3-1]

## Offline e semente

- [x] CHK016 - O requisito de paridade servido = semente é verificável sem rede? [Measurability, Spec §US1-9, §US3-4]
- [x] CHK017 - O caso do aparelho com catálogo antigo em cache está tratado (aceito e declarado)? [Edge Case, Spec §Edge Cases, plan Riscos 1]

## Texto do aviso

- [x] CHK018 - O conteúdo obrigatório do aviso (atribuição ao artigo, data, "o app não estima") está especificado sem conflitar com o padrão de copy? [Clarity, Spec §FR-011, plan texto proposto]
- [x] CHK019 - O brief (§3 US4, "tirar os números") está marcado como superado pela decisão do dono (§7), para não haver duas versões da US4? [Conflict, brief §3 × Spec §US4]

## Consistência e medição

- [x] CHK020 - O critério do selo (US2-AC3) é consistente com o que a tela mostra, depois da Clarification P-1? [Consistency, Spec §Clarifications, §US2-AC3]
- [x] CHK021 - O escopo da varredura do SC-006 ("requisito vivo") está definido para não pegar documentos históricos? [Clarity, Spec §SC-006, research R7]
- [x] CHK022 - A prova por mutação (SC-005) tem valores antes→depois concretos? [Measurability, Spec §SC-005, plan Testes]
- [x] CHK023 - A extração dos testes (P-2) tem critério de aceite "nenhum valor esperado muda no commit de extração"? [Measurability, Spec §Clarifications, plan P-2]

## Dependências e riscos

- [x] CHK024 - A pré-condição do gerador (nenhum veredito pendente que reescreva a Amazon) está documentada? [Dependency, plan Riscos 2]
- [x] CHK025 - O conflito com outra fatia de dado concorrente (versão do catálogo) tem resolução definida? [Dependency, plan Riscos 3]

## Notes

- 25/25 passam. CHK011 e CHK019 abriram na primeira passada e foram fechados na hora (FR-012 ganhou o destino do
  resultado; o brief §3 US4 ganhou a marca de superado pela §7).

# ARQ-08 — Regras de negócio das assinaturas (roteiro da sessão com o dono)

Preparado pelo `product-owner` em 2026-12-10. Origem: README §ARQ-08 (decisões do dono de 2026-12-08). Nada aqui
está decidido: cada pergunta traz uma recomendação para o dono aceitar ou trocar.

## §0 Como usar

1. A sessão anda bloco por bloco (A → L). Os itens "confirmar em bloco" pedem só um "confirmo" ou a exceção.
2. Em cada pergunta aberta, o dono responde "como sugerido" ou escolhe outra opção (ou escreve a sua).
3. Fica fora daqui o que é técnico (§4): máquina de estados, admin SQLAdmin × React e a guarda do OAuth do ML.

**Marcas**: **[lei]** = vem de norma; **[padrão]** = vem do Play, do Stripe ou do MP; **[nosso]** = decisão já
tomada no projeto. As fontes estão no §5.

---

## §1 Glossário: os estados PROPOSTOS, em linguagem de negócio

| Estado | O que significa | Premium? | De onde vem o padrão |
|---|---|---|---|
| **Pendente** | O assinante abriu o pagamento e ainda não há pagamento confirmado. | **Não** | MP `pending` · Play `PENDING` · Stripe `incomplete` |
| **Ativa** | Pago, e renova sozinha no fim do período. | **Sim** | MP `authorized` · Play `ACTIVE` · Stripe `active` |
| **Em carência** | A renovação falhou e o provedor está tentando cobrar de novo. | **Sim** | Play `IN_GRACE_PERIOD` · Stripe `past_due`. No MP não existe esse estado: hoje **nós** o derivamos (TB-15c) |
| **Retida** *(nova)* | A carência acabou, mas a assinatura ainda pode ser cobrada e voltar sozinha. | **Não** (só leitura, como "vencida") | Play `ON_HOLD` ("retenção de conta"). No MP, a assinatura segue viva até o cancelamento automático após 3 parcelas recusadas |
| **Pausada** | Sem cobrança e sem acesso, por um prazo escolhido. | **Não** | MP `paused` · Play `PAUSED` · Stripe `paused` |
| **Cancelada (vale até o fim)** | Não renova mais; o período já pago continua valendo. | **Sim**, até a data | Play `CANCELED` · Stripe "cancelar no fim do período" · MP `cancelled` ("irreversível") |
| **Expirada** | Acabou o período: por cancelamento, por retenção esgotada ou por cancelamento automático. | **Não** (só leitura, ADR-0035 "vencido") | Play `EXPIRED` · Stripe `canceled` |
| **Estornada** | O pagamento foi devolvido ou contestado (chargeback). O período **daquele** pagamento perde o acesso. | **Não** para aquele período. Se não sobrar nada válido, a conta volta a "sem plano" e **não lê** (TB-48b) | Play `REVOKED` (chega como `EXPIRED`) · MP `refunded` / `charged_back` |

Fora da assinatura: a **cortesia** (`beta`/`comp`) é uma concessão manual, não um estado de assinatura. Ela dá
Premium enquanto vale, ao lado de qualquer estado acima.

Como isso chega à tabela de acesso do ADR-0035, que só conhece três estados de conta:

| Estado da conta (ADR-0035) | Estados de assinatura que levam a ele |
|---|---|
| `active` | Ativa · Em carência · Cancelada (ainda no período) |
| `lapsed` (vencido: lê, não grava) | Retida · Pausada · Expirada |
| `none` (sem plano) | Pendente (de quem nunca pagou) · Estornada (de quem não tem mais nada válido) |

---

## §2 Blocos de perguntas

### Bloco A — Acesso por estado

**A1 · Confirmar em bloco**
- **Pergunta**: a tabela do §1 (estado → acesso) e o mapa para os três estados de conta do ADR-0035 valem como
  regra?
- **Por que importa**: é a régua de todo o resto. Exemplo: a assinatura de um assinante fica "retida". Ele
  continua vendo o catálogo, mas não salva nada novo.
- **Opções**: (a) como está; (b) com ajustes célula a célula.
- **Recomendo**: (a). Segue o padrão do Play: a carência mantém o acesso e a retenção bloqueia [padrão]. Também
  não mexe no "vencido lê" (Q3) [nosso]. Confiança ~80%.
- **Já decidido?** Em parte: a carência com acesso (US5), a cancelada até o fim (US4) e o estornado sem leitura
  (TB-48b). **Retida** é nova. → confirmar.
- **Depende do T002?** Não.
- **Pontos que resolve**: base do TB-41c e do TB-15c (a lista de estados).

**A2 · Carência conta como "Premium pago ativo"?**
- **Pergunta**: quem está em carência (pagamento falhou, Premium ainda ligado) conta como "pago ativo"?
- **Por que importa**: o `paidActive` do ADR-0035 é "existe concessão ativa de origem pagamento". Hoje a carência
  é gravada como pagamento, e o TB-46d decidiu que o livro vai separar os dois. Exemplo: o assinante volta do
  checkout com o cartão recusado na renovação. A tela diria "pagamento confirmado"?
- **Opções**: (a) não: "pago ativo" só com pagamento confirmado, e carência é Premium **de cortesia do sistema**;
  (b) sim: carência conta como paga.
- **Recomendo**: (a). Carência não é período pago (TB-47b), e chamar a carência de paga seria uma afirmação falsa.
  Confiança ~75%.
- **Já decidido?** Não. Há **conflito** entre o ADR-0035 P6 (regra simples) e o TB-46d (livro marca carência).
- **Depende do T002?** Não.
- **Pontos que resolve**: TB-46d.

### Bloco B — Entrar e pagar

**B1 · Confirmar em bloco**
- Só assina quem está logado; não há assinatura anônima nem transferível (FR-702).
- Quem tem cortesia pode assinar, e assinar nunca revoga a cortesia (Clarification de 2026-07-20).
- Preços: R$ 15,99/mês, ou o anual em **uma cobrança de R$ 155,88**, apresentado como "equivalente a R$ 12,99/mês"
  (FR-701).
- Sem teste grátis e sem cupom (FR-713).
- O Premium só liga com pagamento **verificado no servidor**, nunca com o que o aparelho diz (FR-704).
- Quem já expirou e volta a assinar faz uma assinatura **nova**, com os dados intactos (US4.3).
- **Depende do T002?** Não. **Pontos**: — (regra-base).

**B2 · O pagamento abandonado**
- **Pergunta**: o que o assinante vê e pode fazer quando abriu o pagamento no MP e saiu sem pagar?
- **Por que importa**: hoje a conta fica **trancada**, porque todo novo "Assinar" é recusado (TB-15a). Exemplo: o
  assinante fecha a aba do MP para buscar o cartão, volta, clica em "Assinar" e não consegue.
- **Opções**: (a) um novo "Assinar" substitui o pendente em silêncio, e a Conta segue mostrando "Gratuito";
  (b) a Conta mostra "pagamento iniciado" com "recomeçar" (decisão do TB-15a); (c) o pendente expira sozinho
  depois de um tempo, sem nada na tela.
- **Recomendo**: (a) com o aviso de (b) **só na volta do checkout**, nunca como selo na Conta. Mantém a "parede"
  do ux-billing §0.3: pendente nunca vira estado quase-Premium. E destranca a conta. Confiança ~70%.
- **Já decidido?** Sim, mas com **conflito**: o TB-15a manda a Conta mostrar "pagamento iniciado", e o
  ux-billing §0.3 + US2.2 dizem que o abandonado é "indistinguível de nunca ter começado". Confirmar qual vale.
- **Depende do T002?** Sim: o que o MP faz com a pré-aprovação abandonada.
- **Pontos que resolve**: TB-15a, TB-45c (e dá a regra ao TB-45a).

**B3 · Pagamento "em análise"**
- **Pergunta**: se o MP não aprova na hora (análise antifraude), o assinante tem Premium enquanto espera?
- **Por que importa**: exemplo: a primeira cobrança fica "em processamento" por horas. O assinante volta ao app
  esperando ser Premium.
- **Opções**: (a) sem Premium até aprovar, com o aviso "pagamento em análise"; (b) Premium provisório.
- **Recomendo**: (a). Premium só com pagamento verificado (FR-704); o provisório abre uma porta de fraude.
  Confiança ~85%.
- **Já decidido?** Em parte (FR-704). O texto do aviso não.
- **Depende do T002?** Sim: quais estados intermediários o MP devolve na assinatura.
- **Pontos que resolve**: — (regra nova).

### Bloco C — Falha de pagamento: carência e retenção

**C1 · Confirmar em bloco**
- Carência = **maior entre** a janela de novas tentativas do MP (10 dias, com 4 tentativas, [padrão]) **e** o piso
  de 7 dias do dono. Conta a partir do **fim do período pago**, nunca do relógio (US5, FR-708).
- Durante a carência: Premium ligado, aviso honesto na Conta e uma faixa discreta que pode ser dispensada por
  sessão (F7).
- A carência é **nossa** (o MP não tem esse estado). Quem cancela durante a carência perde a carência na hora,
  com aviso antes (TB-47b).
- **Depende do T002?** Sim, só para conferir os 10 dias no sandbox. **Pontos**: TB-15c, TB-47b.

**C2 · Depois da carência: retenção?** *(a pergunta central do bloco)*
- **Pergunta**: acabada a carência sem pagamento, a assinatura morre ou fica "retida", sem acesso e podendo voltar
  sozinha se a cobrança passar?
- **Por que importa**: o MP só cancela sozinho **após 3 parcelas recusadas** [padrão]. No mensal, isso é perto de
  3 meses tentando cobrar alguém que já está sem Premium. Exemplo: o cartão do assinante vence em março; em junho
  o MP consegue cobrar com o cartão novo, e ele precisa ter o Premium de volta sozinho. Hoje essa conta fica em
  "carência" para sempre e não consegue assinar de novo (TB-47a).
- **Opções**: (a) **sem retenção**: no fim da carência nós cancelamos a assinatura no MP; (b) **retida até o MP
  desistir** (3 parcelas); (c) **retida por um prazo nosso, igual nas duas portas**, e depois nós cancelamos. A
  referência é o padrão do Play: **60 dias contando a carência** [padrão].
- **Recomendo**: (c), com 60 dias totais. É o mesmo prazo nas duas portas, segue o padrão de mercado e não deixa o
  MP cobrar alguém meses depois sem aviso. Ressalva: no **anual**, "3 parcelas" seriam anos, então (b) não serve
  para o anual. Confiança ~65%.
- **Já decidido?** Não.
- **Depende do T002?** Sim: se o MP mantém a assinatura `authorized` entre parcelas recusadas, e o que ele faz no
  anual.
- **Pontos que resolve**: TB-47a (o cancelamento automático do MP), parte do TB-46b.

**C3 · Como se sai da retenção, e quando começa o novo período**
- **Pergunta**: quem está retido pode (1) só trocar o cartão no MP, ou (2) também assinar de novo pelo app? E,
  quando volta a pagar, o novo período conta de quando?
- **Por que importa**: exemplo: o assinante quer resolver agora, mas trocar o cartão dentro do MP é confuso. Se o
  período contar da data antiga, ele paga por dias em que não teve acesso.
- **Opções**: (a) as duas saídas, e o período conta **da data do pagamento que recuperou**; (b) só trocar o
  cartão, mantendo a data original de cobrança.
- **Recomendo**: (a). No Play, voltar da retenção **reinicia** a data de renovação [padrão]. Assinar de novo pelo
  app substitui a assinatura retida (cancela a antiga no MP). Confiança ~60%.
- **Já decidido?** Não.
- **Depende do T002?** Sim: se o MP permite trocar o cartão de uma pré-aprovação e como ele reagenda a cobrança.
- **Pontos que resolve**: TB-47a (a saída da conta trancada).

**C4 · Pagamento que chega atrasado**
- **Pergunta**: se um pagamento aprovado chega **depois** de a assinatura estar cancelada ou expirada (aviso
  atrasado, ou uma nova tentativa do MP que passou), o assinante ganha o período pago?
- **Por que importa**: o TB-46b decidiu que "cancelada não volta a `authorized`" e a spec 012 diz que "reativa com
  honestidade". O dinheiro, porém, **saiu da conta do assinante**. Exemplo: ele cancela no dia 10, e uma cobrança
  do dia 9 é aprovada no dia 11.
- **Opções**: (a) concede o período pago, sem religar a renovação; (b) estorna automaticamente; (c) o admin decide
  caso a caso.
- **Recomendo**: (a). Quem pagou recebe. A renovação não volta, e isso respeita o TB-46b e a vontade de quem
  cancelou. Confiança ~70%.
- **Já decidido?** Em parte, e com **tensão**: o TB-46b fala do status, a spec 012 (edge case) fala da concessão.
  Confirmar que valem juntos.
- **Depende do T002?** Sim: se esse caso acontece no MP real.
- **Pontos que resolve**: TB-46b.

### Bloco D — Cancelar e arrependimento

**D1 · Confirmar em bloco**
- Cancelar vale **no fim do período pago**: o Premium continua até a data, nada é apagado, e depois vem o "só
  leitura" (US4, FR-707) [padrão: Play e Stripe fazem igual].
- No app, o único botão fica na **Conta**, com um modal de confirmação que avisa a data (F4), sem culpa e sem
  pegadinha (ux-billing §5).
- Cancelar durante a carência encerra o Premium na hora, com aviso no modal (TB-47b).
- **Depende do T002?** Não. **Pontos**: TB-47b.

**D2 · Direito de arrependimento (7 dias)**
- **Pergunta**: quem assina e desiste em até 7 dias recebe o dinheiro de volta?
- **Por que importa**: o CDC art. 49 dá 7 dias para desistir de contrato feito **fora do estabelecimento**, com
  devolução **imediata e corrigida** [lei]. A maior parte da doutrina aplica isso à internet; para assinatura
  digital, **não encontrei acórdão do STJ** que decida a questão. O Decreto 7.962/2013 exige informar o meio de
  desistir e aceitar a desistência **pela mesma ferramenta da contratação**, com confirmação imediata [lei]. A
  decisão de 2026-07-20 (Q4: "sem janela de reembolso proativa") pode **contrariar** a lei.
- **Opções**: (a) 7 dias com reembolso integral na **primeira** contratação, pelo app, e o Premium acaba na hora;
  (b) (a) e também em cada renovação do **anual**; (c) sem reembolso, só o cancelamento no fim do período (o que
  vale hoje).
- **Recomendo**: (a) agora, e levar (b) ao jurídico ou ao contador. (c) é risco legal. Confiança ~70% em (a); a
  aplicação a renovações é incerta (~40%).
- **Já decidido?** Sim, Q4 (2026-07-20) = sem janela proativa. **Reabrir**: conflito com a lei.
- **Depende do T002?** Não. Depende de parecer jurídico.
- **Pontos que resolve**: — (regra nova; afeta o admin, J2).

**D3 · Cancelamento feito fora do app**
- **Pergunta**: cancelar pelo site do MP, pela Play Store, ou o cancelamento automático do MP valem como o
  cancelamento do app?
- **Por que importa**: hoje esses cancelamentos **não chegam** ao nosso registro, e a conta fica trancada
  (TB-47a). Exemplo: o assinante cancela pelo app do Mercado Pago; nosso app continua dizendo "renova em".
- **Opções**: (a) valem igual: Premium até o fim do pago, e depois expira. No cancelamento automático por falta de
  pagamento, o pago já acabou, então expira na hora; (b) só o do app conta, e o resto é tratado à mão pelo admin.
- **Recomendo**: (a). O Play exige respeitar o cancelamento feito na loja e **proíbe** cortar acesso ainda pago
  [padrão]. Confiança ~85%.
- **Já decidido?** Sim, no mecanismo (TB-47a). A regra de acesso → confirmar.
- **Depende do T002?** Sim: formatos do aviso de cancelamento do MP.
- **Pontos que resolve**: TB-47a.

**D4 · Aviso antes de renovar o anual**
- **Pergunta**: o assinante do anual recebe um aviso antes de ser cobrado de novo?
- **Por que importa**: o PL 4734/24, aprovado na Câmara em 08/12/2026 e agora no Senado, obriga a avisar com **30
  dias** de antecedência em contrato de renovação automática de 12 meses ou mais. Ele também manda o cancelamento
  ter efeito imediato nas **cobranças futuras** e proíbe exigir outro canal para cancelar [lei em tramitação; se
  virar lei, vale 180 dias depois]. Exemplo: R$ 155,88 debitados sem aviso, um ano depois, geram estorno e
  chargeback.
- **Opções**: (a) avisar 30 dias antes já no lançamento; (b) esperar a lei; (c) só o aviso do próprio MP.
- **Recomendo**: (a). É barato, evita chargeback e já nasce em conformidade. Confiança ~75%. Ressalva técnica: o
  canal (e-mail? dentro do app?) é decisão do `arquiteto`. O projeto não tem envio de e-mail hoje **[a conferir]**.
- **Já decidido?** Não.
- **Depende do T002?** Não.
- **Pontos que resolve**: — (regra nova).

### Bloco E — Estorno e chargeback

**E1 · Confirmar em bloco**
- Estorno ou chargeback revoga **só o período daquele pagamento**. Estornar janeiro não derruba março (TB-46a).
- Quem não tem mais nada válido depois do estorno volta a "sem plano" e **não lê** os dados Premium. Os dados não
  são apagados (TB-48b, ADR-0035).
- Na dúvida, erra a favor do cliente: o status `cancelled` de um pagamento **não** revoga até o T002 dizer o que
  ele significa (TB-44c).
- Estorno nunca se perde: se o MP mantiver o mesmo id ao mudar de estado, ele ainda conta (TB-15b; o mecanismo é
  técnico).
- **Depende do T002?** Sim (TB-44c, TB-15b). **Pontos**: TB-46a, TB-44c, (TB-15b).

**E2 · Chargeback: além de revogar, mais alguma coisa?**
- **Pergunta**: quem contesta a cobrança no cartão sofre algo além de perder o período?
- **Por que importa**: o chargeback custa ao vendedor (taxa e disputa) e pode ser fraude. Exemplo: alguém assina,
  usa um mês e contesta. Assina de novo e contesta de novo.
- **Opções**: (a) só revoga; (b) revoga e **marca a conta para revisão** no admin, sem bloquear; (c) revoga e
  bloqueia nova assinatura até o admin liberar.
- **Recomendo**: (b). É proporcional e evita punir um engano. O admin pode bloquear se repetir. Confiança ~65%.
- **Já decidido?** Não (US8 deixou a política para o dono).
- **Depende do T002?** Não.
- **Pontos que resolve**: — (alimenta J2).

**E3 · Reembolso a pedido, fora dos 7 dias (inclusive parcial)**
- **Pergunta**: depois do arrependimento, quem decide reembolsar, e um reembolso **parcial** tira o Premium?
- **Por que importa**: exemplo: o assinante do anual pede o dinheiro de volta no 4º mês; o dono devolve metade
  como gesto. Hoje qualquer estorno revoga o período.
- **Opções**: (a) só o dono, pelo painel do MP, caso a caso; o **parcial não revoga** e o **total revoga**;
  (b) o parcial também revoga; (c) uma política fixa (pro-rata).
- **Recomendo**: (a). O reembolso parcial é gentileza, e tirar o acesso desfaria a gentileza. Confiança ~60%.
- **Já decidido?** Em parte: Q4 = "revisão manual".
- **Depende do T002?** Sim: como o MP informa um estorno parcial.
- **Pontos que resolve**: — (regra nova).

### Bloco F — Pausa

**F1 · Oferecer pausa?**
- **Pergunta**: o assinante pode pausar (sem pagar e sem acesso por um tempo)?
- **Por que importa**: o Play deixa a pausa **ligada por padrão** (1 a 3 meses no mensal e no anual) [padrão]. O MP
  também tem `paused`. O estado `paused` existe no nosso código e nada o grava (TB-47c). Exemplo: um vendedor
  sazonal pausa em janeiro.
- **Opções**: (a) **sem pausa** no v1: desligada no Console do Play e não oferecida no MP; se o MP mostrar
  `paused` (feito pelo dono), conta como "sem acesso, só leitura"; (b) pausa nas duas portas.
- **Recomendo**: (a). Menos estados, e quem quer parar cancela e volta com os dados intactos. Confiança ~70%.
- **Já decidido?** Não. O TB-47c espera esta resposta e o T002.
- **Depende do T002?** Não, para a regra.
- **Pontos que resolve**: TB-47c.

### Bloco G — Reassinar e trocar mensal ↔ anual

**G1 · Desfazer o cancelamento antes do fim**
- **Pergunta**: quem cancelou e muda de ideia antes do fim do período pode "desfazer"?
- **Por que importa**: o Play **exige** suportar essa volta ("restaurar") [padrão]. No MP, a assinatura cancelada
  é **irreversível** [padrão]. Exemplo: o assinante cancela no dia 5 e, no dia 20, quer continuar.
- **Opções**: (a) sim: no Play, pelo "Reassinar"; no MP, uma assinatura nova cuja **1ª cobrança é no fim do
  período já pago** (sem cobrar em dobro); (b) só depois de expirar.
- **Recomendo**: (a). Confiança ~65%.
- **Já decidido?** Não.
- **Depende do T002?** Sim: se o MP aceita data de início futura na nova assinatura.
- **Pontos que resolve**: — (regra nova).

**G2 · Trocar mensal ↔ anual**
- **Pergunta**: quando vale a troca, e como é cobrada?
- **Por que importa**: FR-713 = "sem troca no meio do ciclo, vale na renovação". No Play, a troca dentro da mesma
  assinatura só admite **"cobrar agora"** ou **"cobrar na próxima data"** [padrão]. No MP é cancelar e criar outra.
  Exemplo: o assinante mensal quer o anual no dia 10 do mês.
- **Opções**: (a) vale no fim do período pago, nas duas portas, sem proporcional; (b) imediato, cobrando cheio e
  descontando o que sobrou; (c) imediato no upgrade (mensal → anual), e no fim do período no downgrade.
- **Recomendo**: (a). É simples, igual nas duas portas, e sem cálculo de proporcional para explicar. Confiança
  ~70%.
- **Já decidido?** Sim, FR-713 (no fim do período) → confirmar e escolher o mecanismo do MP.
- **Depende do T002?** Sim (MP).
- **Pontos que resolve**: — .

**G3 · Mudança de preço para quem já assina**
- **Pergunta**: se o dono mudar o preço, quem já assina paga o novo valor? Quando?
- **Por que importa**: FR-701 diz que mudar o preço é decisão datada do dono; nada diz o que acontece com quem já
  assina. Exemplo: o preço sobe para R$ 19,99, e o assinante de R$ 15,99 é cobrado sem saber.
- **Opções**: (a) quem já assina **mantém** o preço até o dono decidir migrar, com aviso prévio; (b) o novo preço
  vale na próxima renovação de todos, com aviso; (c) só para novos, para sempre.
- **Recomendo**: (a), com o prazo do aviso decidido na hora da migração. Confiança ~60%.
- **Já decidido?** Não.
- **Depende do T002?** Não.
- **Pontos que resolve**: — .

### Bloco H — A mesma pessoa nas duas portas (MP e Play)

**H1 · Uma assinatura paga por conta, em qualquer porta**
- **Pergunta**: a regra é "no máximo uma assinatura paga viva por conta, somando MP e Play"? E se, mesmo assim,
  houver cobrança dupla?
- **Por que importa**: exemplo: o assinante assinou pelo site (MP) e, no Android, toca "Assinar" de novo. Paga duas
  vezes pela mesma coisa.
- **Opções**: (a) uma por conta: o app mostra "já assina pelo site" e **não oferece** compra na outra porta; se a
  cobrança dupla escapar, **estorna a mais nova** automaticamente; (b) idem, com o admin estornando à mão;
  (c) permitir as duas.
- **Recomendo**: (a). A identidade é a mesma conta (login Firebase) nas duas portas. Confiança ~75%.
- **Já decidido?** Em parte: uma aberta por conta **no MP** (índice). Entre portas, não.
- **Depende do T002?** Não, para a regra.
- **Pontos que resolve**: — (dá a regra ao TB-43b).

**H2 · Mesmo preço nas duas portas?**
- **Pergunta**: o preço no Play é o mesmo do site?
- **Por que importa**: a loja cobra taxa de serviço, e o MP cobra a dele. FR-701 diz "nenhum outro número". Exemplo:
  o assinante vê R$ 15,99 no site e outro valor no app.
- **Opções**: (a) mesmo preço, aceitando a margem menor no Play; (b) preço maior no Play.
- **Recomendo**: (a). A honestidade de preço é regra da casa (FR-701, SC-707). Confiança ~65%. **Nota**: a regra do
  Google sobre pagamento externo no Brasil está em mudança, e as taxas para o Brasil não foram divulgadas (§5).
  Pergunta para o `arquiteto` e o jurídico (§4).
- **Já decidido?** Não.
- **Depende do T002?** Não.
- **Pontos que resolve**: — .

### Bloco I — Cortesia, beta e concessão manual

**I1 · Confirmar em bloco**
- A cortesia convive com a assinatura paga. A Conta mostra a assinatura e acrescenta "Seu acesso de cortesia
  continua depois disso" quando a cortesia vai além (Clarification de 2026-07-20, ux-billing F1).
- Revogar uma cortesia **nunca** derruba um período pago. O pago só cai pelo estorno, ou por ação explícita do
  admin com motivo obrigatório (TB-53a).
- Data de fim sem hora = **fim daquele dia em Brasília**; data no passado é recusada (TB-53b).
- **Depende do T002?** Não. **Pontos**: TB-53a, TB-53b.

**I2 · Cortesia sem data de fim**
- **Pergunta**: pode existir cortesia ou beta "para sempre"?
- **Por que importa**: o projeto já pagou pelo "Premium para sempre" por engano (L2-N1). Exemplo: um beta-tester de
  2026 ainda é Premium em 2029 porque ninguém lembrou.
- **Opções**: (a) toda cortesia tem data de fim (renovável pelo admin); (b) "sem fim" permitido com motivo
  obrigatório e destaque no admin; (c) livre, como hoje.
- **Recomendo**: (a). Confiança ~65%.
- **Já decidido?** Não.
- **Depende do T002?** Não.
- **Pontos que resolve**: — (alimenta o TB-53d).

### Bloco J — O admin: quem, o que pode, a trilha

**J1 · Quem é admin**
- **Pergunta**: quem pode entrar no admin, e como alguém vira admin?
- **Por que importa**: o admin mexe em dinheiro e em acesso. Exemplo: um colaborador futuro que só atende
  suporte não deveria apagar contas.
- **Opções**: (a) só o dono no v1, com um papel por conta concedido por linha de comando; (b) dois papéis desde já
  ("suporte" só lê; "dono" age).
- **Recomendo**: (a), com o papel desenhado para ganhar "suporte" depois. Confiança ~70%.
- **Já decidido?** Não.
- **Depende do T002?** Não.
- **Pontos que resolve**: — .

**J2 · O que o admin pode e o que não pode**
- **Pergunta**: esta lista está certa?
  - **Pode**: ver contas, assinaturas e eventos; conceder e revogar cortesia; cancelar a assinatura de um
    assinante (no MP, com motivo); mandar reconciliar; marcar ou desmarcar uma conta para revisão (E2); apagar uma
    conta (LGPD); revogar um período pago **só com motivo** (TB-53a).
  - **Não pode**: editar ou apagar o livro de concessões; ver cartão, CPF ou e-mail além do necessário; mudar
    preço; reembolsar pelo nosso sistema (o reembolso é feito no painel do MP, e nós só reagimos).
- **Por que importa**: cada ação a mais é superfície de erro. Exemplo: "reembolsar pelo admin" exige integração e
  revisão de segurança novas.
- **Opções**: (a) a lista acima; (b) a lista com reembolso pelo admin; (c) só leitura no v1.
- **Recomendo**: (a). Confiança ~70%.
- **Já decidido?** Em parte (README ARQ-08: "nunca editar o livro direto"; TB-53a).
- **Depende do T002?** Não.
- **Pontos que resolve**: TB-53a, TB-53d (as ações que os CLIs e o admin expõem).

**J3 · A trilha de auditoria**
- **Pergunta**: toda ação do admin registra quem, o quê, em quem, quando e **um motivo obrigatório**? Quem vê, e
  por quanto tempo fica?
- **Por que importa**: exemplo: daqui a um ano, um assinante diz "vocês me tiraram o Premium". A trilha mostra quem
  fez, quando e por quê.
- **Opções**: (a) motivo obrigatório em toda ação que muda algo, trilha só-acrescenta, visível só ao admin, guardada
  pelo mesmo prazo dos registros de cobrança (K2); (b) motivo opcional.
- **Recomendo**: (a). Confiança ~80%.
- **Já decidido?** Em parte (README: tabela só-acrescenta).
- **Depende do T002?** Não.
- **Pontos que resolve**: — .

### Bloco K — LGPD e retenção dos dados de cobrança

**K1 · Confirmar em bloco**
- Guardamos só referências do provedor (id da assinatura e do pagador, status, datas do período) e eventos
  **podados**. Nunca guardamos cartão, CPF ou endereço (SC-706).
- O e-mail serve para abrir o checkout e **não é guardado** na assinatura (TB-15d).
- **Depende do T002?** Não. **Pontos**: (TB-15d foi para a FT-11).

**K2 · Conta apagada: o que acontece com a cobrança**
- **Pergunta**: quando o assinante pede para apagar a conta, os registros de pagamento e de concessão somem ou
  ficam anonimizados por um prazo?
- **Por que importa**: a LGPD (art. 16) permite **guardar para cumprir obrigação legal** [lei]. Fontes secundárias
  citam 5 anos para registros fiscais (CTN) [não conferido no texto oficial]. Ainda está aberto se o recibo do MP
  basta como documento fiscal (Q9, com o contador). Exemplo: um chargeback chega depois de a conta ter sido
  apagada.
- **Opções**: (a) anonimizar (sem e-mail, sem nome, sem uid recuperável) e guardar pelo prazo que o **contador**
  confirmar; depois, apagar; (b) apagar tudo na hora; (c) guardar sem anonimizar.
- **Recomendo**: (a), levando o prazo e a Q9 ao contador na mesma consulta. Confiança ~70%.
- **Já decidido?** Não (Q9 segue com o contador).
- **Depende do T002?** Não.
- **Pontos que resolve**: — (o TB-52b vive na FT-11).

### Bloco L — Fronteira com a unificação de vendas (Mercado Livre)

**L1 · O painel unificado é deste ARQ?**
- **Pergunta**: o painel que junta as vendas do Mercado Livre com as assinaturas entra agora, ou depois do admin
  de assinaturas?
- **Por que importa**: o dono quer unificar todas as vendas (decisão de 2026-12-08). O admin gerado (Opção 1) é
  barato e não vira esse painel; o admin React (Opção 2) vira, mas custa 2 a 3 fatias. Exemplo: o dono quer ver,
  numa tela, "vendi X no ML e recebi Y de assinaturas".
- **Opções**: (a) fora do ARQ-08: primeiro as regras e o admin de assinaturas, e o painel vira feature própria;
  (b) dentro, já como Opção 2.
- **Recomendo**: (a). A US6-ML segue gateada (8 condições do `seguranca` + autorização separada), então o painel
  não pode nascer agora de qualquer jeito. Confiança ~75%.
- **Já decidido?** Não.
- **Depende do T002?** Não.
- **Pontos que resolve**: — .

**L2 · Uma conta MP para tudo?**
- **Pergunta**: as assinaturas entram na **mesma** conta do Mercado Pago da loja do dono, ou numa separada?
- **Por que importa**: misturar a receita do SaaS com a venda de peças no mesmo caixa afeta impostos e a emissão
  de nota. Também afeta a leitura dos eventos: o webhook recebe tudo o que acontece na conta. Exemplo: um estorno
  de uma venda da loja chegando ao nosso webhook.
- **Opções**: (a) contas separadas; (b) a mesma conta; (c) decidir com o contador.
- **Recomendo**: (c), com a inclinação para (a). Confiança ~55%. É uma decisão fiscal antes de ser técnica.
- **Já decidido?** Não.
- **Depende do T002?** Sim, em parte: o T002 provisiona a conta.
- **Pontos que resolve**: — .

---

## §3 Cobertura: os 35 subpontos do pacote

| Subponto | Resolvido por | | Subponto | Resolvido por |
|---|---|---|---|---|
| TB-15a | **B2** | | TB-45a | técnico, vai para o ADR (regra em B2) |
| TB-15b | técnico, vai para o ADR (regra em E1) + T002 | | TB-45b | técnico, vai para o ADR |
| TB-15c | **A1 / C1** (a carência é nossa) | | TB-45c | **B2** |
| TB-15e | técnico, vai para o ADR | | TB-46a | **E1** |
| TB-15f | técnico, vai para o ADR | | TB-46b | **C4** (+ C2); a ordem dos eventos é técnica, vai para o ADR |
| TB-41a | técnico, vai para o ADR (`seguranca`) | | TB-46c | técnico, vai para o ADR |
| TB-41b | técnico (já coberto por outros TB) | | TB-46d | **A2** |
| TB-41c | técnico, vai para o ADR (a lista vem do §1) | | TB-47a | **C2 / C3 / D3** |
| TB-42a | técnico, vai para o ADR (`seguranca`) + T002 | | TB-47b | **C1 / D1** |
| TB-42b | técnico, vai para o ADR | | TB-47c | **F1** |
| TB-43b | técnico, vai para o ADR (regra em H1) | | TB-48a | técnico, vai para o ADR |
| TB-43c | técnico, vai para o ADR | | TB-48c | técnico, vai para o ADR |
| TB-44a | técnico, vai para o ADR | | TB-53a | **I1 / J2** |
| TB-44b | técnico, vai para o ADR | | TB-53b | **I1** |
| TB-44c | **E1** + T002 | | TB-53c | técnico, vai para o ADR (ARQ-02) |
| TB-44d | técnico, vai para o ADR + T002 | | TB-53d | **J2 / I2** (que ações existem) + técnico |
| TB-55a | técnico, vai para o ADR + T002 | | TB-55d | técnico, vai para o ADR |
| TB-65a | técnico, vai para o ADR + T002 (condição do deploy) | | | |

Resumo: **12** subpontos têm pergunta de negócio; **23** são técnicos e vão para o ADR do `arquiteto`. Nenhum fica
sem destino.

---

## §4 Fora desta sessão (não perguntar ao dono aqui)

- **`arquiteto`**:
  - a máquina de estados canônica (transições, "só anda para frente", TB-46b);
  - o mapa de cada provedor para o §1 e o `PaymentProvider` (TB-43b);
  - admin Opção 1 (SQLAdmin) × Opção 2 (React);
  - a reconciliação como caminho principal ou como rede;
  - o canal do aviso de renovação (D4).
- **`seguranca`**:
  - a sessão e o login do admin (CSRF, cookie);
  - a guarda de `live_mode` (TB-41a) e a janela de 300 s (TB-42a);
  - a guarda do OAuth do Mercado Livre (US6-ML, 8 condições).
- **T002 (sandbox)**, medições que **não** são regra de negócio:
  - se o MP reenvia o aviso não respondido;
  - o id do estorno (TB-15b);
  - a paginação (TB-44d);
  - o vetor de assinatura real (TB-65a).
- **Jurídico ou contador**:
  - o alcance do art. 49 sobre renovações (D2);
  - o prazo de guarda (K2) e a Q9;
  - a conta MP única (L2);
  - a regra do Google para pagamento fora do Play no Brasil (H2).
- **Achado técnico para o `arquiteto` + T002 (não é regra)**: a referência da API do MP grafa o status da
  assinatura cancelada como `canceled` (um "l"). O código envia e compara `cancelled`
  (`providers/mercadopago.py`, no `PUT` de cancelar e no aviso). Conferir no sandbox.
  **Retirado (2026-12-11)**: a referência oficial grafa `cancelled` (dois "l") no `PUT` e no `GET`, em pt e en
  (conferido no loop principal por leitura direta das três páginas; ver §7). O código está certo; não há defeito.

---

## §5 Fontes (consultadas em 2026-12-10)

- Ciclo de vida da assinatura no Google Play: carência, retenção (padrão "60 dias menos a carência"), pausa,
  cancelamento, revogação e restaurar —
  [developer.android.com/google/play/billing/lifecycle/subscriptions](https://developer.android.com/google/play/billing/lifecycle/subscriptions).
- Troca de plano no Google Play ("cobrar agora" × "cobrar na próxima data") —
  [developer.android.com/google/play/billing/subscriptions](https://developer.android.com/google/play/billing/subscriptions).
- Estados da pré-aprovação no MP (`pending`, `authorized`, `paused`, `cancelled` "irreversível") —
  [mercadopago.com.br/developers/pt/reference/subscriptions/_preapproval_id/put](https://www.mercadopago.com.br/developers/pt/reference/subscriptions/_preapproval_id/put).
- MP, cobrança recusada (10 dias, 4 tentativas, cancelamento automático após 3 parcelas recusadas) —
  [mercadopago.com.br/…/subscription-no-associated-plan/authorized-payments](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/integration-configuration/subscription-no-associated-plan/authorized-payments).
- MP, webhooks (espera de 22 s; nova tentativa a cada 15 min "até receber uma resposta"; **esta página não diz que
  o aviso se perde**) — [mercadopago.com.br/developers/pt/docs/your-integrations/notifications/webhooks](https://www.mercadopago.com.br/developers/pt/docs/your-integrations/notifications/webhooks).
- CDC art. 49 (texto via Senado e doutrina) —
  [legis.senado.leg.br](https://legis.senado.leg.br/sdleg-getter/documento?dm=3954425) ·
  [Conjur, opinião sobre streaming](https://www.conjur.com.br/?p=847778). Acórdão do STJ sobre assinatura digital:
  **não encontrado**.
- Decreto 7.962/2013 (art. 5º, arrependimento pela mesma ferramenta) —
  [legis.senado.leg.br/norma/413161](https://legis.senado.leg.br/norma/413161/publicacao/15762397).
- Decreto 11.034/2022 (SAC, art. 14: cancelamento com efeito imediato). O art. 1º restringe o decreto a serviços
  **regulados pelo Poder Executivo federal**; o produto **provavelmente não** está nesse grupo (inferência, ~75%) —
  [camara.leg.br, publicação original](https://www2.camara.leg.br/legin/fed/decret/2022/decreto-11034-5-abril-2022-792480-publicacaooriginal-164911-pe.html).
- PL 4734/24 (aviso de 30 dias, cancelamento simplificado), aprovado na Câmara em 08/12/2026 e enviado ao Senado —
  [camara.leg.br/noticias/1327524](https://www.camara.leg.br/noticias/1327524-camara-aprova-direito-do-consumidor-ao-cancelamento-imediato-de-contratos-com-renovacao-automatica).
- Google Play e pagamento externo (anúncio de 04/03/2026; taxas para o Brasil "ainda não divulgadas") —
  [mobiletime.com.br](https://www.mobiletime.com.br/noticias/04/03/2026/google-play-fim-monopoli/).
- LGPD art. 16 e prazos fiscais (fonte secundária) —
  [confidata.com.br](https://confidata.com.br/blog/prazo-guarda-documentos-empresa-tabela-lgpd).

---

## §6 Decisão do dono (2026-12-11)

As 31 perguntas foram respondidas de uma vez, a partir de uma versão didática do roteiro. As respostas estão abaixo
com o texto do dono condensado; **"Nota"** marca o que o loop principal acrescentou para o ADR e o que ainda depende de
pesquisa.

**Pendência central (decide C3, D3, E3, H1, K1, L1 e J1–J3)**: **dá para unificar o pagamento em um só provedor?** Estar
na Google Play é obrigatório; se der para o app Android não vender pelo Play e só reconhecer quem assinou pelo Mercado
Pago, é a opção preferida, porque duas portas deixam tudo bem mais complexo. Pesquisa disparada em 2026-12-11.

| # | Decisão |
|---|---|
| A1 | Confirmado. Ressalva: "só leitura" é de quem **teve** Premium e deixou de ter. Quem abriu o pagamento e nunca pagou é só gratuito, e não há o que ler. |
| A2 | (a). Carência **não** conta como pagamento. É preciso um estado próprio, "Premium por tolerância". |
| B1 | Confirmado (sem a linha da cortesia, que foi para o I1). Ressalva: **os preços não são fixos**. Preço e estado do Premium vivem num lugar só, lido por tudo que os consome (regra já da homologação técnica, ARQ-02/ADR-0035), para que mudar o preço não exija caçar o valor pela plataforma. |
| B2 | (a), **condicionada a pesquisa**: como o MP e outros serviços tratam o pagamento abandonado. Se fazem igual, segue; se diferente, avaliar qual é melhor. "Não reinventar a roda." |
| B3 | (a), com a mesma condição da B2. |
| C1 | Confirmado, com uma regra nova: a carência só vale **da segunda cobrança em diante**. Recusa na **primeira** cobrança = sem acesso. |
| C2 | (c), padrão do Google Play: 60 dias contando a carência. Durante a carência as tentativas de cobrança continuam. |
| C3 | Nenhuma das opções como escritas: o fluxo mais simples possível, **sem mandar a pessoa ao MP**. MP: um módulo **dentro do app** para trocar o cartão; nós avisamos o MP e ele tenta cobrar de novo. Play: botão "trocar método de pagamento" que abre o Google Play. Sujeita à pendência central. |
| C4 | (a). |
| D1 | Confirmado. |
| D2 | (a): 7 dias com reembolso total na primeira assinatura, pelo app. A (b) vai ao jurídico. Reabre a Q4 de 2026-07-20. |
| D3 | (a), sujeita à pendência central. O dono pergunta se o MP não avisa quando o cliente cancela por lá. |
| D4 | (a): avisar 30 dias antes de renovar o anual, desde o lançamento. |
| E1 | 3ª e 4ª afirmações confirmadas. 1ª: o dono entende que só existe devolução no arrependimento dos 7 dias. 2ª: **muda** — quem fica sem período pago depois de uma devolução volta a ser gratuito **com leitura** do que salvou. |
| E2 | (b): tira o período e marca a conta para revisão, sem bloquear. |
| E3 | (a). Entra no MP e no admin. O admin só faz sentido com duas portas (ver L1). |
| F1 | (a): sem pausa. |
| G1 | (a). |
| G2 | (a), com a copy obrigatória: a troca é feita quando a pessoa quiser, mas a cobrança do plano novo só acontece **no dia seguinte ao fim** do período atual. |
| G3 | (a). |
| H1 | Uma assinatura por conta, **automático** (sem devolução à mão). Uma assinatura vale para o site e o app: quem assina pelo site entra no app sem ser cobrado de novo. Sujeita à pendência central. |
| H2 | (a): mesmo preço. O problema fica para depois. |
| I1 | Confirmado. A cortesia é concedida **à mão** pelo dono (poucas pessoas), e toda cortesia tem data de fim. |
| I2 | (a). |
| J1 | (a): só o dono. |
| J2 | Nenhuma das opções: o admin **vê tudo**, porque é o dono. Restrições de leitura só com papéis novos, quando houver funcionários. |
| J3 | (a): motivo obrigatório, trilha que não se apaga nem se edita. |
| K1 | O dado de pagamento fica com os provedores (MP e/ou Play). Do nosso lado, guardamos o que a LGPD permitir. |
| K2 | (c) por ora: guardar o histórico de cobrança sem anonimizar, para defesa em caso de processo. O dono leva ao contador e pesquisa a lei. |
| L1 | Em espera até a pendência central. Com um provedor só, o admin pode nem ser necessário. |
| L2 | (c), provavelmente contas separadas; o dono alinha com o contador. |

**Notas do loop principal (para o ADR e para o dono)**:
1. **E1, 1ª afirmação — a regra continua necessária.** Há devolução fora dos 7 dias em dois casos que o próprio dono
   aprovou: o **chargeback** (E2: a pessoa contesta no cartão, sem pedir a nós) e o **reembolso total** dado pelo dono
   (E3). Nos dois, a regra "tira só o período daquele pagamento" é o que impede que contestar janeiro derrube março.
   Levar ao dono para confirmar.
2. **E1, 2ª afirmação — emenda o ADR-0035 e o TB-48b.** Lá, o estornado sem nada válido vai para `none` e **não lê**.
   Com a decisão de hoje, ele vai para `lapsed` (lê, não grava). Vale também para o chargeback (E2). O `arquiteto`
   emenda o 0035 no ADR do ARQ-08.
3. **D3 — resposta à pergunta do dono: sim, o MP avisa.** Mudança de estado da assinatura (inclusive o cancelamento
   feito pelo site do MP e o automático) gera o aviso `subscription_preapproval`. O defeito é nosso: o aviso chega,
   e o `grant_writer` o ignora (TB-47a, já decidido em 2026-12-08). (A suspeita de grafia `cancelled` ×
   `canceled` do §4 foi retirada: o MP usa `cancelled`, como o código.)
4. **C3 — trocar o cartão dentro do app** pede capturar o cartão na nossa tela (componente do próprio MP) e atualizar
   a assinatura pela API. Isso muda a superfície de segurança de pagamento (PCI): vai para o `seguranca` no ADR.
5. **J2 e K1 — "ver tudo" é ver tudo o que guardamos.** Cartão e CPF nunca passam por nós (ficam no provedor), então
   o admin vê tudo o que existe do nosso lado.
6. **K2 (c) — base legal a conferir.** A LGPD permite guardar depois do pedido de exclusão para cumprir obrigação legal
   (art. 16) e para exercício regular de direitos em processo (art. 7º, VI), limitado ao necessário. A decisão vale
   para os **registros de cobrança**, não para o catálogo e os orçamentos da pessoa, e o aviso de privacidade precisa
   dizer isso. Muda o apagamento de conta atual (TB-52, FT-11): vai para o `seguranca`.
7. **A2 e C1 — consequência**: a carência é um estado próprio no livro (TB-46d), e a primeira cobrança recusada nunca
   abre carência. Coerente com a "pendente = gratuito" da A1.

---

## §7 Pesquisa: um só provedor e as condições do dono (2026-12-11)

Feita pelo `product-owner` em 2026-12-11, só com fontes abertas lidas nesse dia. Nada aqui está decidido.
**Marcas**: **[fonte]** = está escrito na fonte (lista no fim, códigos F1…F25); **[inferência ~X%]** = conclusão
minha; **[não encontrado]** = procurei e não achei. Nenhuma página oficial do Google ou do MP mostra data de
atualização; vale a data da leitura (11/12/2026).

### §7.0 A resposta curta

**Sim, dá para ter uma porta só.** O Google permite que **qualquer** app seja "só consumo": a pessoa assina no
site (Mercado Pago), entra no app com o login e usa o Premium. O preço disso: o app Android **não pode vender nem
ter link** para a página de compra. O que **não** existe hoje no Brasil é "só Mercado Pago **dentro** do app": o
programa do Google exige o Play ao lado e ainda cobra 11%.

### §7.1 O que a Google Play permite hoje (item 1)

- **Regra geral**: app que cobra por recurso digital **dentro do app** usa o faturamento do Play [fonte F1].
  Uma ferramenta SaaS não está em nenhuma exceção (as exceções são bens físicos, serviços físicos, contas de
  consumo, P2P, leilão, doação e jogo de azar) [fonte F1] [inferência ~95% de que não nos cabe].
- **App "só consumo" é permitido**: "Google Play allows any app to be consumption-only, even if it is part of a
  paid service". O exemplo do próprio Google: a pessoa faz login e acessa o que pagou em outro lugar. "Só
  consumo" quer dizer que **nada** pode ser comprado de dentro do app [fonte F2].
- **Falar do site, sim; link, não.** O app só consumo pode dizer que a compra existe fora, "without direct
  links" (exemplo do Google: "pode ser comprado no site do desenvolvedor") [fonte F2]. Botão, link, webview ou
  qualquer chamada que leve a outro meio de pagamento é proibido, inclusive na página da loja [fonte F1].
- **Link para página de conta ou ajuda pode**, se essa página não levar a um pagamento [fonte F2]. **Fora do
  app** (e-mail etc.) a comunicação sobre preço e oferta é livre [fonte F2].

### §7.2 O que mudou no Brasil (item 2)

- **CADE**: em 03/12/2024 abriu inquérito sobre a Play Store (nº 08700.002969/2024-61), incluindo a obrigação
  de usar o pagamento do Google [fonte F8]. Decisão: **não encontrada**. O acordo Google–CADE de 10/12/2025 trata
  de Android, Busca e Chrome, **não** de pagamentos [fonte F9].
- **Anúncio de 04/03/2026** (acordo com a Epic): faturamento próprio **ao lado** do Play, link para o site, taxa
  de 10% em assinatura. Calendário: EEE/Reino Unido/EUA até 30/06/2026; Austrália até 30/09/2026; Coreia e Japão
  até 31/12/2026; **"resto do mundo" até 30/09/2027** [fonte F3, F4]. O Brasil não é citado [fonte F3, F4]; está
  no "resto do mundo" [inferência ~85%].
- **Taxa do Play no Brasil hoje**: a tabela antiga, **15%** para assinatura com renovação automática [fonte F5].
- **O que vale no Brasil hoje**: só o piloto **"faturamento por escolha do usuário"**. O Brasil está na lista; só
  vale para apps que não são jogos; o **Play precisa aparecer ao lado** do meio alternativo; a taxa ao Google é
  a padrão **menos 4 pontos** (15% → 11%); cada venda precisa ser informada ao Google em 24 h por API; exige
  PCI-DSS e um processo de contestação [fonte F6, F7].
- **Link para o site (ofertas externas / links externos)**: o programa novo lista só Austrália, Japão, Reino
  Unido, EEE e EUA [fonte F10]. No Brasil, não antes de 30/09/2027 [inferência ~80%]. Taxa para o Brasil: **não
  divulgada** [não encontrado].
- **Mercado Pago como meio alternativo dentro do app?** O Google não tem lista de processadores aprovados; exige
  PCI-DSS, contestação e informe das vendas [fonte F6]. O MP serviria [inferência ~70%]. **Mas a conta não
  fecha**: 11% ao Google + ~4–5% ao MP ≈ 15–16%, mais caro que os 15% do próprio Play [inferência ~85%; a taxa do
  MP vem de um blog do MP, F24].
- **Fonte em conflito**: a PagBrasil (30/04/2026) diz que o meio alternativo dentro do app "não está disponível
  no Brasil" [fonte F11]. As páginas do Google dizem que está, no piloto [fonte F6, F7]. Vale a do Google.

### §7.3 E o app sendo um PWA empacotado (TWA ou Capacitor)? (item 3)

- A política vale para todo app da loja. Para o app empacotado (TWA), o Google indica o Play Billing [fonte F12].
- **O ponto que muda na prática**: o app Android mostra o nosso próprio site. Se o site mostra "Assinar" com o
  MP, o app passa a vender fora do Play, e isso é violação. Quando roda dentro do app Android, **todo botão ou
  link de compra precisa sumir** (Assinar, trocar cartão, "ver planos" com botão) [inferência ~90%].
- TWA × Capacitor: o Play Billing pela web (Digital Goods API) só existe no TWA [fonte F12]; no Capacitor seria
  plugin nativo [inferência ~80%]. Na opção A isso deixa de importar.

### §7.4 As opções (item 4)

| | **A** · só MP, app "só consumo" | **B** · só MP, meio alternativo no app | **C** · duas portas (MP no site + Play no app) | **D** · A + "termine pelo e-mail" (padrão Netflix) |
|---|---|---|---|---|
| **Taxa** | MP ~4–5% em tudo; Google 0% | Google 11% + MP ~4–5% ≈ 15–16% | Site: MP ~4–5%. App: Play 15% | Igual a A |
| **Risco de rejeição na Play** | Baixo, **se** o app esconder toda compra [inferência ~80%] | Médio: inscrição, telas do Google, informe em 24 h | Baixo | Médio-alto: o botão que dispara o e-mail de compra pode ser lido como "chamada para pagamento" [inferência ~55%] |
| **Complexidade** | A menor: uma porta; H1 sai de graça | **Maior que C**: o Play é obrigatório ao lado [fonte F6]. "Só MP" não existe aqui | Alta: dois provedores, duas máquinas de estado, H1 entre portas | A + o envio de e-mail (não temos hoje) |
| **O que se perde** | Quem conhece o app só pelo Android precisa achar o site sozinho | — | Margem menor no app (mesmo preço, H2) | — |

- **D** existe de verdade: o Netflix, no app da Play, deixa começar o cadastro e manda **um e-mail com o link**
  para terminar no navegador [fonte F13]. Se isso vale para qualquer app ou só para o Netflix: **não encontrado**.

**Recomendação: A**, com reavaliação datada. Confiança ~80%. Motivos: é a única opção que deixa **uma porta
só** sem pagar ao Google; B não existe como "só MP" no Brasil; C é a complexidade que o dono quer evitar.
Condições:
1. O app Android esconde **tudo** o que compra: Assinar, troca de cartão (C3) e preço com botão. Pode dizer, em
   texto e sem link, "a assinatura é feita no site" [fonte F2].
2. Cancelar e reembolsar (D1, D2) não são compra. Deixar no app é provável que seja aceito [inferência ~70%];
   conferir com o `arquiteto` e na primeira revisão da Play.
3. **Reavaliar em 30/09/2027**, ou quando o Google publicar a taxa de "link externo" para o Brasil. Com link
   para o site, a opção A perde a sua maior perda (achar o site sozinho).

**O que A muda nas decisões do §6** [inferência ~80%]: H1 fica automático (só há uma porta). A parte Play de C3
e D3 some. O L1 (admin para duas portas) perde o motivo. O trabalho de Play Billing que está desligado (T035/T036)
pode ser arquivado: **decisão do dono**.

### §7.5 B2 e B3: pagamento abandonado e "em análise" (item 5)

| Quem | Abandonado | Em análise |
|---|---|---|
| **MP, assinatura** | `pending` = "Assinatura sem um meio de pagamento" [fonte F14]. Prazo para expirar: **não encontrado** | Não há estado de assinatura para isso [não encontrado]; a análise fica no **pagamento** [inferência ~70%] |
| **MP, pagamento** (página antiga) | Pendente por 30 dias é cancelado [fonte F15] | `in_process`: "em menos de 2 dias úteis informaremos por e-mail se foi creditado" [fonte F15] |
| **Stripe** | `incomplete` por 23 h → `incomplete_expired`. "Se o cliente retornar após 23 horas, crie uma nova assinatura" [fonte F16] | Também fica `incomplete` com o pagamento em processamento; o acesso só vem com `active` [fonte F16] |
| **Google Play** | Não pago no prazo → `SUBSCRIPTION_PENDING_PURCHASE_CANCELED` [fonte F17] | "Only grant entitlement when the purchase transitions from PENDING to PURCHASED"; o app deve avisar que falta concluir [fonte F17] |
| **Spotify (Brasil)** | — | "pode levar algumas horas ou dias para você ter acesso ao Premium" [fonte F18] |

**Veredito**: as duas regras estão **alinhadas** com o mercado.
- **B2 (a)**: alinhada. O Stripe faz igual ("crie uma nova assinatura"), e o Play cancela o pendente sozinho.
  **Diferença**: os outros têm prazo, e o MP não documenta nenhum. Então, ao criar o novo, **nós cancelamos o
  pendente antigo** no MP [inferência ~75%; técnico, para o `arquiteto` + T002].
- **B3 (a)**: alinhada com todos. O aviso tem apoio do Play ("avise o usuário"). O prazo "até 2 dias úteis" é de
  uma página antiga do MP; só vai para a copy se o T002 confirmar.

### §7.6 C3: trocar o cartão (item 6)

- **MP, troca pela API**: sim. "Envie o token do novo cartão em `card_token_id`", num `PUT /preapproval/{id}`
  [fonte F19, F14]. Coletar o cartão na nossa página é um fluxo documentado pelo MP [fonte F20], e o Card
  Payment Brick é "a integração recomendada" [fonte F21].
- **Ao trocar, o MP tenta cobrar de novo?** **Não encontrado.** O MP só diz que pode tentar de novo "até o
  vencimento da cobrança" e que "a quantidade e o intervalo das tentativas não são fixos" [fonte F22]. Para
  reativar um assinante "vencido", o ciclo vencido **não** é cobrado; cobrá-lo exige um link de cobrança
  [fonte F23]. Ou seja, "nós avisamos o MP e ele cobra de novo" **não está garantido** [inferência ~70%]. → T002.
- **PCI**: o Brick usa campos dentro de um iframe do MP. Desde 2025, o questionário mais simples (SAQ A) exige
  que a página com o iframe esteja protegida contra scripts maliciosos, por nós ou com a confirmação do provedor
  [fonte F25]. SAQ A dá para cumprir; o A-EP seria o caso de a nossa página criar os campos [inferência ~70%].
  → `seguranca`.
- **Google Play**: o link recomendado é
  `https://play.google.com/store/account/subscriptions?sku=…&package=…`, onde "the user is then able to manage
  their payment methods" [fonte F17b]. O Play também mostra sozinho um aviso de pagamento no app, uma vez por
  dia, durante a carência e a retenção [fonte F17b].
- **Com a opção A**: o módulo de troca de cartão **não pode aparecer no app Android**, porque é captura de
  pagamento dentro do app [inferência ~70%]. No site ele funciona. No app, só o texto "atualize o cartão na sua
  conta, no site", sem link.

### §7.7 D3: o MP avisa quando a assinatura é cancelada fora do app? (item 7)

- O tópico `subscription_preapproval` = "Vinculação de uma assinatura (criação - atualização)" [fonte F24b]. Se
  não respondemos, o MP tenta de novo a cada 15 min [fonte F24b].
- **Cancelado pelo próprio cliente** (no site ou app do MP): a documentação **não diz por escrito** que gera
  aviso [não encontrado]. Como é uma atualização da assinatura, deve gerar [inferência ~80%]. Botão oficial do MP
  para o comprador cancelar assinatura de terceiro: **não encontrado** (um blog do MP diz que o caminho comum é o
  site da empresa).
- **Cancelado automaticamente**: "Cobranças vencidas seguidas podem levar ao cancelamento (`status: cancelled`)"
  [fonte F22], e "Uma assinatura `paused` por 90 dias é cancelada automaticamente" [fonte F19]. Que isso gera aviso:
  mesma inferência, ~80%. → T002 confirma os dois.
- **Grafia**: **`cancelled`, com dois "l"**, na referência atual do `PUT` e do `GET` e no guia de gestão [fonte
  F14, F19]. "canceled" não aparece em nenhuma delas (conferido duas vezes). **Isso corrige a nota do §4**: o
  código (`cancelled`) bate com a referência de hoje. O sandbox continua sendo a palavra final.
- **Achado lateral (reabre parte do C1 e do F1)**: a página de cobranças do MP **não traz mais** "10 dias", "4
  tentativas" nem "3 parcelas": diz que a quantidade e o intervalo "não são fixos" [fonte F22]. Os 10 dias
  ficaram só na página de planos, com "podem variar" [fonte F23]. A leitura automática também indica que uma
  cobrança vencida pode deixar a assinatura `paused` sem o dono pausar [conferir no T002, ~60%]. Isso toca o F1
  ("sem pausa") e os 10 dias medidos do C1.

### §7.8 Fontes (lidas em 2026-12-11)

- F1 — Política de pagamentos da Play (Seções 2, 3, 4, 8, 9) —
  [support.google.com/…/answer/9858738](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en).
- F2 — "Understanding Google Play's Payments policy" (FAQ de app só consumo e de comunicação) —
  [support.google.com/…/answer/10281818](https://support.google.com/googleplay/android-developer/answer/10281818?hl=en).
- F3 — Blog Android Developers, "A new era for choice and openness", 04/03/2026 —
  [android-developers.googleblog.com/2026/03/…](https://android-developers.googleblog.com/2026/03/a-new-era-for-choice-and-openness.html).
- F4 — "Understanding Google Play's lower service fees" (calendário por mercado) —
  [support.google.com/…/answer/16954621](https://support.google.com/googleplay/android-developer/answer/16954621?hl=en).
- F5 — Taxas de serviço (15% para assinatura nos demais mercados) —
  [support.google.com/…/answer/112622](https://support.google.com/googleplay/android-developer/answer/112622?hl=pt-BR).
- F6 — Inscrição no piloto de escolha do usuário (Brasil na lista; −4%; Play ao lado; PCI; informe em 24 h) —
  [support.google.com/…/answer/12570971](https://support.google.com/googleplay/android-developer/answer/12570971?hl=en).
- F7 — "Understanding user choice billing" (Brasil; só não-jogos; −4%) —
  [support.google.com/…/answer/13821247](https://support.google.com/googleplay/android-developer/answer/13821247?hl=en) ·
  guia técnico: [developer.android.com/google/play/billing/alternative](https://developer.android.com/google/play/billing/alternative).
- F8 — Exame, 03/12/2024, inquérito do CADE sobre a Play Store —
  [exame.com](https://exame.com/tecnologia/cade-abre-inquerito-para-investigar-praticas-do-google-na-play-store-do-brasil/).
- F9 — CADE, acordo com o Google (assinado em 10/12/2025, publicado em 22/12/2025) —
  [gov.br/cade](https://www.gov.br/cade/en/matters/news/cade-signs-cease-and-desist-agreement-with-google).
- F10 — Programa de escolha de faturamento (mercados: AU, JP, UK, EEE, EUA) —
  [support.google.com/…/answer/17161464](https://support.google.com/googleplay/android-developer/answer/17161464?hl=en).
- F11 — PagBrasil, 30/04/2026 (fonte comercial, em conflito com F6/F7) —
  [pagbrasil.com](https://www.pagbrasil.com/blog/markets/gaming/google-play-alternative-billing-in-brazil-a-guide-to-d2c-monetization-on-android/).
- F12 — Chrome, Play Billing em TWA —
  [developer.chrome.com/…/play-billing](https://developer.chrome.com/docs/android/trusted-web-activity/play-billing).
- F13 — Netflix, "How to sign up" (app Android: termina por link no e-mail) —
  [help.netflix.com/node/112419](https://help.netflix.com/en/node/112419).
- F14 — MP, referência `PUT /preapproval/{id}` (`cancelled`, `card_token_id`, `pending`) —
  [pt](https://www.mercadopago.com.br/developers/pt/reference/subscriptions/_preapproval_id/put) ·
  [en](https://www.mercadopago.com.br/developers/en/reference/online-payments/subscriptions/update-preapproval/put) ·
  `GET`: [pt](https://www.mercadopago.com.br/developers/pt/reference/online-payments/subscriptions/get-preapproval/get).
- F15 — MP, resultado de pagamento (API de pagamentos; 2 dias úteis; 30 dias) —
  [mercadopago.com.br/…/query-results](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-payments/response-handling/query-results).
- F16 — Stripe, "Como funcionam as assinaturas" (23 h, `incomplete_expired`) —
  [docs.stripe.com/billing/subscriptions/overview](https://docs.stripe.com/billing/subscriptions/overview).
- F17 — Google Play, compra pendente — [developer.android.com/…/integrate](https://developer.android.com/google/play/billing/integrate) ·
  F17b — link de gestão e aviso no app — [developer.android.com/…/subscriptions](https://developer.android.com/google/play/billing/subscriptions).
- F18 — Spotify, "O Premium não está funcionando" — [support.spotify.com/br](https://support.spotify.com/br/article/premium-not-working/).
- F19 — MP, gestão de assinaturas (trocar cartão; 90 dias pausada → `cancelled`) —
  [mercadopago.com.br/…/subscription-management](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/subscription-management).
- F20 — MP, assinatura sem plano (coletar o cartão na própria página) —
  [mercadopago.com.br/…/subscription-no-associated-plan](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/integration-configuration/subscription-no-associated-plan).
- F21 — MP, cartões (Card Payment Brick recomendado) —
  [mercadopago.com.br/…/cards](https://www.mercadopago.com.br/developers/pt/docs/checkout-api-orders/payment-integration/cards).
- F22 — MP, cobranças de assinatura ("não são fixos"; vencidas → `cancelled`) —
  [mercadopago.com.br/…/authorized-payments](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/integration-configuration/subscription-no-associated-plan/authorized-payments).
- F23 — MP, gestão de planos (até 4 tentativas, "podem variar"; vencida após 10 dias) —
  [mercadopago.com.br/…/manage-subscription-plan](https://www.mercadopago.com.br/developers/pt/docs/subscription-plans/manage-subscription-plan).
- F24 — Blog do MP, taxa de recorrência (3,99% a 4,99% conforme o prazo de recebimento; fonte de marketing) —
  [mercadopago.com.br/blog](https://www.mercadopago.com.br/blog/link-pagamento-recorrencia-servicos-assinatura) ·
  F24b — MP, webhooks (`subscription_preapproval`; 15 min) —
  [mercadopago.com.br/…/webhooks](https://www.mercadopago.com.br/developers/pt/docs/your-integrations/notifications/webhooks).
- F25 — PCI SSC, FAQ do novo critério do SAQ A, 28/02/2025 —
  [blog.pcisecuritystandards.org](https://blog.pcisecuritystandards.org/faq-clarifies-new-saq-a-eligibility-criteria-for-e-commerce-merchants).

---

## §8 Decisão do dono sobre a pesquisa e os pendentes (2026-12-11)

| # | Decisão |
|---|---|
| E1, 1ª afirmação | **Mantida**: devolver um pagamento (chargeback, ou reembolso total dado pelo dono depois dos 7 dias) tira só o período daquele pagamento. |
| E1, 2ª afirmação | **Confirmada como regra geral**: quem teve Premium e deixou de ter, por qualquer motivo (fim, cancelamento, devolução), vira gratuito **com leitura** do que criou, sem salvar nada Premium. Quem nunca teve Premium é só gratuito. Emenda o ADR-0035 e o TB-48b (estornado sem nada válido: `none` → `lapsed`). |
| K2 (nota 6) | Como registrado: guardar só os registros de cobrança, com a base legal da nota 6. |
| **Uma porta só?** | **Não. Ficam as DUAS portas** (Mercado Pago no site e Google Play no app). Motivo: o dono não aceita o risco de alguém achar o app na Play e não conseguir assinar. Em troca: **um admin só**, onde se fazem todas as operações do cliente, e a comunicação das duas portas com o nosso lado "beirando a perfeição". Qualquer cancelamento ou mudança feita em qualquer lado chega sozinha e o mais rápido possível. Deve ser **programática** (observador determinístico), não IA. |
| Trabalho do Play (T035/T036) | **Mantido** (consequência das duas portas). |
| Carência | **Número nosso e fixo: 10 dias**, independente das tentativas do MP (que deixaram de ser documentadas como fixas, §7.7). Os 60 dias totais (C2) e a regra "primeira cobrança recusada = sem acesso" (C1) seguem. |

**Consequências para o ADR do ARQ-08**: H1 (uma assinatura por conta, entre as duas portas, automática, sem devolução
à mão), C3 (troca de cartão: módulo no site para o MP; botão que abre o Play no app), D3 (cancelamento por fora,
nas duas portas) e L1/J1–J3 (o admin único) voltam ao escopo pleno. O app Android **vende pelo Play**; logo, as
restrições do §7.1 sobre o MP dentro do app Android continuam valendo: no app, a compra é só pelo Play.

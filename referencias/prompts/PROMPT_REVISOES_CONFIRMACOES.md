Complemento do Painel de Revisões. **Este arquivo substitui a seção "2. PAINEL DE REVISÕES" do `PROMPT_OFFBOARDING_E_REVISOES.md`**, que usou o HTML errado. A base agora é o `prototipo_radar_jornada_revisoes_v2.html`. As seções de Offboarding e Rotina do dia continuam valendo. Mantenha o padrão do Radar (tokens, sidebar, `#ffa276`, claro e escuro) e **não copie o visual roxo do protótipo**. O protótipo traz nomes reais de empresas (Solar, Edel, Berbigier); use só dados fictícios.

## O que o protótipo define (aproveitar)
- **Etapas da jornada**: Onboarding → 1º ciclo → 2º ciclo → 3º ciclo → **Passagem de bastão**. Concluir uma etapa libera a próxima. A empresa não é recadastrada; é a mesma do começo ao fim. Passagem de bastão é o encerramento do onboarding e a entrada na carteira ativa.
- **Objetivo da revisão**: ouvir o cliente e acompanhar a qualidade das entregas (experiência com a Contplan, entregas no prazo, o que funciona, dificuldades, pendências, ações combinadas).
- **Uma revisão pode ter várias sessões.** Exemplo: DP em um horário e link, Fiscal + Contábil em outro. Cada sessão tem: nome, data, horário, áreas, contato do cliente, e-mails dos participantes, link da reunião e confirmação de cada setor.
- **Confirmação interna por setor** (Sucesso do Cliente, Departamento Pessoal, Fiscal, Contábil): "posso participar?" com 4 estados (*Aguardando confirmação, Confirmado, Indisponível, Sugeriu novo horário*), **tempo necessário para apresentar** (minutos), nova data e horário sugeridos e observação.
- **Cronograma automático** dentro da sessão: ordem fixa **Sucesso do Cliente → DP → Fiscal → Contábil**, só com as áreas vinculadas. O horário de cada setor vem do início da sessão somado aos minutos dos anteriores. Se algum setor ainda não confirmou, os horários seguintes ficam "A definir".
- **13 status**: Preciso entrar em contato · Contato realizado · Aguardando cliente · Cliente respondeu · Agendamento em andamento · Pré-agendado · Aguardando confirmação interna · Revisão agendada · Em preparação · Revisão realizada · Aguardando pendências pós-revisão · Bloqueado · Concluído.
- **Registro da revisão**: experiência do cliente, entregas dentro dos prazos, feedback e o que foi tratado, compromissos e próximos passos.
- **Telas**: visão geral (indicadores e próximas sessões), jornada, revisões, confirmações internas, agenda e cronogramas.

## O que a Maria esclareceu agora
- As confirmações acontecem **dentro do Radar**: **cada gestor de área** é avisado, confirma se pode **naquele dia e horário** e informa quanto tempo precisa **para mostrar o trabalho da empresa**.
- A revisão precisa de **45 minutos** (ver "A validar": entendi como duração total, ajustável).

## Como deve ficar (moderno)
1. **Pedido de confirmação chega ao gestor** como aviso no Radar, no mesmo componente do pop-up de ciência (Mapa de Saída e questionário de boas-vindas). Mostra: empresa, célula, data de entrada, ciclo, data e horário propostos, e as áreas e tempo já confirmados. Botões **Posso**, **Não posso** e **Sugerir outro horário**. Campo de tempo necessário (sugestão inicial de minutos por setor, editável). Cada gestor só vê e responde a sua área.
2. **Caixa "Minhas confirmações"** com contador na sidebar para o gestor, com pendentes primeiro.
3. **Contexto para o gestor se preparar**, no mesmo cartão: o que a empresa contratou, particularidades (do Cartão do Comercial), pendências abertas e o que foi tratado na revisão anterior. Depois de confirmar, o gestor marca **"material pronto"**.
4. **Barra de 45 minutos** em cada sessão, dividida por setor, cada setor com a sua cor e os minutos. Se a soma passar de 45, a barra fica em alerta e sugere ajustar os tempos. Duração padrão da revisão configurável.
5. **Status automático**: quando todos confirmam, a revisão vai para *Revisão agendada*; se alguém marca *Indisponível* ou sugere outro horário, vai para *Aguardando confirmação interna* e mostra a sugestão para o Sucesso do Cliente decidir. Gestor que não responde em N dias gera alerta.
6. **Quadro e agenda**: manter as 5 colunas (A contatar · Em andamento · Agendada · Realizada · Bloqueada) com os 13 status como subtítulo, e a agenda por dia e por área (a agenda do gestor mostra só o que é da área dele).
7. **Janela de datas pela competência**: entrada em dezembro tem 1ª revisão no fim de janeiro ou início de fevereiro. O Radar mostra "revisar entre DD/MM e DD/MM" e propõe horários dentro da janela.
8. **Convite ao cliente** só depois de todos confirmarem: link da reunião e e-mail com os participantes, como proposta (mostrar "Enviar convite" com resultado fictício; Teams ou Meet fica em "A validar").
9. **Registro e ata**: os campos do protótipo (experiência, prazos, feedback, compromissos), mais anexar a ata e o botão "Resumir ata" já descrito. O resumo grava no Diário do Cliente.
10. **Ligação com a ficha da empresa**: data, ciclo e status sincronizam com a Jornada. Concluir o 3º ciclo abre a decisão de encerrar ou estender e, se encerrar, a **Passagem de bastão**.
11. **Smart** segue fora das reuniões de revisão, com acompanhamento simples.

## Especificação para a TI (registrar)
Quem pede a confirmação (Sucesso do Cliente), quem responde (gestor da área), de onde vêm os gestores por setor (cadastro de usuários e perfis do Radar), o que dispara o aviso, o que dispara o lembrete, e se a confirmação pode ou não alterar a agenda do gestor. Marcar "pop-up de aviso" e "convite ao cliente" como mudanças propostas.

## A validar
- Os **45 minutos** são a duração total da revisão ou o tempo por setor? Usei total, configurável.
- Quem substitui o gestor quando ele não responde.
- Se a agenda pessoal (Outlook ou Teams) será consultada para sugerir horários livres.
- Se uma revisão com sessões separadas tem 45 minutos por sessão ou no total.
- Tempos iniciais sugeridos por setor (o protótipo usa 10 min para Sucesso do Cliente e 30 min para DP).

## O que fazer agora
Etapa 1, sem editar nada: (a) diga como a aba Revisões, a caixa "Minhas confirmações" e o aviso para o gestor entram na demonstração e o que muda no `state.js` (revisão, sessões, confirmações por setor, minutos, barra de 45 min); (b) como ligam com a Jornada, a ficha e o Diário; (c) o que precisa de decisão minha. Pare e espere meu OK.

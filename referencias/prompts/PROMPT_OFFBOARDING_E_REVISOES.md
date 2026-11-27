Duas telas novas para a demonstração "Jornada dos Clientes": **Offboarding (Transição de Saída)** e **Painel de Revisões**. Os dados vêm de dois HTMLs da Maria (`Fluxo_Atual_de_Offboarding.html` e `organizacao_revisoes_01-10-2026.html`). **Não copie o visual deles.** Quero uma versão moderna, com a marca da Contplan, no padrão do Radar (tokens, sidebar roxa, destaque `#ffa276`, claro e escuro) e que melhore a rotina. Use só dados fictícios; os HTMLs trazem nomes reais de empresas, não reaproveite.

---

# 1. OFFBOARDING

## Como é hoje (AS IS, feito pelo Sucesso do Cliente)
1. **Intenção de saída**: o cliente avisa; o CS negocia e tenta reter. Se mantém a saída, segue; se não, o processo encerra.
2. **Confirmação**: empresa, CNPJ, célula, serviços; se é de **grupo** (quais empresas saem), se tem **filiais** (quais saem), se é **Smart vindo do Zani** (sem contrato nos mesmos moldes).
3. **Condição de saída**: aviso prévio de **60 dias**; se sair antes, multa negociada de **1 honorário**. **Data da solicitação ≠ data de saída.**
4. **Motivo e histórico**: motivo principal (até 3 palavras) e observações (contexto). São dois campos diferentes.
5. **Planilha de Saídas** (manual): ATD, empresa, célula, datas, motivo, serviços, grupo, Zani, aviso, observações, validação com a Vanessa.
6. **ATD no Agidesk**.
7. **Validação com a Vanessa / Controladoria** antes de continuar. Não é a mesma coisa que a ciência dos gestores no Mapa de Saída.
8. **Distrato**: 3 modelos (Smart; Ágil/Out com aviso cumprido; Ágil/Out sem aviso cumprido). Hoje: copiar modelo no Word, renomear `[DATA DE SAÍDA] - [EMPRESA]`, preencher à mão (razão social, CNPJ, endereço, sócio e CPF, datas) consultando o Athenas Online ou o contrato social. **Um distrato por empresa que sai** (grupo); filiais com CNPJs corretos.
9. **Idea Signer**: confirmar o e-mail do sócio e enviar. Status: aguardando assinatura.
10. **Transição de Saída no Radar** (Documentos → Transição → Nova Transição, tipo Saída). Gera o checklist e um link, que o CS copia.
11. **Comunicação ao cliente** pelo Agidesk, com o link da transição e os prazos: Societário e Fiscal até a saída; **DP até +20 dias**; **Contábil até +60 dias**.
12. **Mapa de Saída** (Agidesk): gestores e supervisores da célula dão ciência ("estou ciente da saída e dos prazos"). Não autoriza a saída.
13. **Intranet**: registra data, empresa e filiais.
14. **Tarefa**: situação de Ativa para **Em processo de rescisão**, com data de encerramento definitivo (regra: saídas em 2026 encerram em **12/2027**; a empresa pode ter saído mas seguir em rescisão por obrigações como ECD).
15. **Athenas 3000**: registrar a data de saída. **Gargalo**: o Athenas 3000 sincroniza com o Radar e inativa a empresa. Se saiu em 31/10 e o CS registra na hora, os setores não conseguem fechar a competência de outubro (feita em novembro). Contorno manual: registrar só no fim de novembro, retroativo.
16. **Acompanhamento** das entregas da transição pelos prazos dos setores.

## Como deve ser a tela (moderna)
**Cartão de Saída** por empresa, aberto a partir da Jornada dos Clientes e da lista de Offboarding, em vez da planilha e do HTML de fluxo.
- **Cabeçalho**: empresa, grupo, célula, ATD, motivo principal (chip), data da solicitação, data de saída, **barra de progresso**, e a **próxima ação com prazo e responsável**.
- **Linha do tempo horizontal com 7 marcos** (um aberto por vez): Retenção · Confirmação · Condição e datas · Validação Vanessa · Distrato · Comunicação e transição · Baixas e acompanhamento.
- **Prazos por setor** em quatro tiles (Societário, Fiscal, DP +20d, Contábil +60d) com contagem regressiva e cor por risco.
- **Baixa em sistemas** como lista curta de status: Intranet, Tarefa, Athenas 3000, cada um com "pendente / feito" e data. Hoje são manuais; marcar "integração futura".
- **Histórico** e links para o Diário no fim.

## Melhorias a mostrar (e a registrar na Especificação para a TI)
1. **Uma única fonte**: o Cartão de Saída substitui a Planilha de Saídas. Exportar para Excel quando precisar. ATD vira campo, não ponto de partida.
2. **Pré-preenchimento** a partir do Cadastro de Clientes (Athenas): razão social, CNPJ, endereço, sócio e CPF. Sem consulta manual.
3. **Modelo de distrato escolhido pelas regras** (célula + aviso cumprido ou não + Zani). O CS só confirma.
4. **Distrato gerado do cartão**, com nome automático `[DATA DE SAÍDA] - [EMPRESA]`. Em grupo, uma lista com caixas de seleção das empresas e filiais que saem, gerando um distrato por empresa de uma vez.
5. **Transição de Saída criada automaticamente** ao avançar o marco; o link entra sozinho no texto da comunicação.
6. **Comunicação com modelo pronto**, com prazos preenchidos e botão Copiar. Se o Agidesk não tiver API, deixar como "validar com a TI".
7. **Mapa de Saída como pop-up de ciência** no Radar dos gestores (mesmo componente do pop-up do questionário de boas-vindas), no lugar do Agidesk. Mostrar quem já deu ciência. Deixar claro na tela que é ciência, não autorização.
8. **Validação da Vanessa** como etapa própria, com status e quem validou, separada da ciência dos gestores.
9. **Athenas 3000 por competência**: o cartão guarda **data de saída** e **última competência a processar**; a data só é enviada ao Athenas 3000 (e a empresa só inativa no Radar) **depois de fechada a última competência**, com lembrete agendado. Acaba o retorno manual no fim do mês. Marcar como **mudança proposta ao Radar** e levar para a TI.
10. **Regra do encerramento definitivo** (2026 → 12/2027) calculada e mostrada no cartão.
11. **Alertas de prazo** nos setores e de "distrato enviado, aguardando assinatura há N dias".
12. **Motivo padronizado**: lista de motivos com campo curto, para relatórios de churn (a aba Churn do Cadastro de Clientes pode ler daí; ver pendência abaixo).

---

# 2. PAINEL DE REVISÕES
**Não use esta seção.** O painel de Revisões, as sessões e as confirmações dos gestores estão no arquivo `PROMPT_REVISOES_CONFIRMACOES.md`, que vale no lugar dela.

---

# 3. ROTINA DO DIA (ligando tudo)
**Semáforo de saúde do onboarding** (usado aqui e no Dashboard): verde, amarelo ou vermelho por empresa, calculado por sinais simples com limites configuráveis (a calibrar com a Vanessa): prazo vencido, boas-vindas ou treinamento sem data, formulário de acessos não preenchido há N dias, documentos da transição pendentes, revisão atrasada, gestor sem responder à confirmação, reclamação aberta no Diário. Cada cor mostra os motivos.

Na tela Jornada dos Clientes, bloco **Hoje** gerado pelo estado, no lugar de listas manuais:
- Contatos para marcar revisão e retornos esperados dos clientes.
- Transições de entrada com e-mail diário à contabilidade anterior até ela informar um prazo.
- Prazos do cliente, como **distribuição de lucros até o dia 5** de cada mês.
- Saídas com prazo de setor vencendo ou distrato aguardando assinatura.
- Mapas aguardando Sallin ou gestores, e treinamentos ainda sem data.
Cada item tem empresa, o que fazer, prazo e botão para abrir a ficha. Resumo no fim do dia: o que foi feito e o que passa para amanhã (substitui "observações para amanhã").

---

## A validar (registrar na Especificação)
- Se a aba Churn do Cadastro de Clientes já recebe o motivo de saída ou se há retrabalho.
- Quem faz a validação da Vanessa quando ela não está disponível.
- Se Agidesk, Intranet e Tarefa têm API ou ficam como baixa manual.
- Regra exata de quando o Athenas 3000 pode receber a data de saída sem inativar o Radar antes da hora.
- Prazo de aprovação dos gestores no Mapa de Saída.
- Quem arquiva o distrato assinado e onde.

## O que fazer agora
Etapa 1, sem editar nada: (a) diga como cada tela será composta (blocos, componentes reaproveitados do Radar) e o que muda no `state.js`; (b) como o Offboarding e as Revisões se ligam à ficha da empresa e ao Diário; (c) o que precisa de decisão minha. Pare e espere meu OK.

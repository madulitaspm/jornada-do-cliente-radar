Revisão geral do Radar real (lida em 25/11/2026) contra o que já definimos para a Jornada. São os **módulos existentes que a Jornada precisa usar ou alimentar** e que ainda não estavam no processo. Regra: **não duplicar**; a demonstração liga a Jornada ao módulo que já existe (atalho e dado vindo dele). Dados fictícios. Padrão visual do Radar.

## 1. Skills (já existe no Radar)
`Clientes → Skills`: "robôs de processamento por cliente" (escolhe a skill, envia arquivos, recebe o resultado). 163 skills, por setor (Contábil, DP, Fiscal, Reforma Tributária), com última execução e botão Rodar.
**Ajuste:** as skills que propusemos (**Preencher saída, Gerar distrato, Resumir ata** e a que apoia o questionário/formulário) devem aparecer **cadastradas nesse módulo**, com um novo setor **Sucesso do Cliente**, mostrando última execução, erro e log. Na demonstração, o botão da skill dentro do Cartão de Saída e da Revisão abre/roda a skill do módulo, sem criar um mecanismo paralelo.

## 2. Usuários Portal Cliente
`Admin → Usuários Portal Cliente`: abas Usuários, Acessos e Auditoria; usuários por empresa (879 empresas), filtro por módulo e por célula.
**Ajuste:** o **Cadastro de Acessos** (formulário por link) deve **terminar criando os usuários aqui**, com os módulos liberados, e o evento ficar na **Auditoria**. Mostrar esse destino na demonstração e registrar na Especificação. Na saída, o Offboarding deve prever **inativar os usuários** da empresa.

## 3. Contatos (aba do Cadastro de Clientes)
Responsáveis por área em cada empresa ou grupo: 1.747 empresas, 1.561 com cadastro completo, **186 sem nenhum contato**. Sub-abas: Por empresa, Pendências, Atualização (Campanha) e **Acessos**.
**Ajuste:** o Cartão do Comercial já traz "contatos por área" (Diretoria, Financeiro, Fiscal, Contábil, Societário). Ao confirmar no Radar, esses contatos devem **alimentar a aba Contatos**, e o checklist ganha o item "contatos por área completos". O e-mail do sócio usado pela skill de distrato vem daqui.

## 4. Distribuição de Lucros
Controle mensal por matriz, com Conta Sócios, "Pendências de vínculo", "Gerar itens do checklist" e a regra do IRRF (Lei 15.270/2025). É o módulo da regra "informar a distribuição de lucros até o **dia 5**".
**Ajuste:** empresa nova deve **entrar nesse módulo** no onboarding (vincular sócios e a Conta Sócios), como item do checklist. O lembrete do dia 5 no bloco **Hoje** lê esse módulo. Na saída, encerrar o controle da empresa.

## 5. Comunicados & NPS
Central de comunicados e **Pesquisas NPS**.
**Ajuste:** usar as pesquisas NPS para a **satisfação do onboarding** (ao fim do 3º ciclo, na Passagem de bastão) e para a **pesquisa da saída**. Usar Comunicados para o envio de boas-vindas e da comunicação de saída, em vez de depender só de e-mail e Agidesk, a validar.

## 6. Processos (Base de conhecimento)
POPs e processos por agrupador (Férias, Agidesk, Radar, Athenas, Folha, etc.): 18 processos, 14 sem atualização há mais de 90 dias.
**Ajuste:** publicar o **POP de Onboarding** e o **POP de Offboarding** nesse módulo e **ligar cada etapa do checklist ao POP** correspondente (botão "Ver como fazer"). Na Especificação, indicar o dono de cada POP e a revisão periódica.

## 7. Churn (aba do Cadastro de Clientes)
"Entradas e saídas de clientes **por competência**".
**Ajuste:** confirma a regra da competência. Entrada e saída da empresa devem usar a **competência**, não só a data; o Cartão de Saída alimenta essa aba com a **última competência** e o **motivo padronizado**. A demonstração mostra a saída contando na competência correta.

## 8. Outras ligações do Cadastro de Clientes
- **Particularidades:** vazia (0 de 1.747). Preencher ao final do onboarding a partir do Cartão do Comercial.
- **Responsável IRPF:** o cartão pergunta "IRPF dos sócios pela Contplan"; se Sim, criar o registro.
- **Grupos Econômicos:** o cartão pergunta de grupo; ao confirmar, vincular ao grupo existente ou criar.
- **Tags e Complexidade:** sugerir tags (grupo, "Sem Movimento") e a complexidade inicial por área a partir do cartão (segmento, regime, funcionários).

## O que **não** consegui ler (conferir antes de fechar)
Protocolo, Responsáveis IRPF, Retenções, Sindicatos, Cérebro, Minhas ContCoins, Suporte, Meu Painel e as abas Grupos Econômicos, Complexidade, Responsável IRPF e Tags do Cadastro. **Sindicatos** e **Retenções** provavelmente importam para o DP e o Fiscal da empresa nova, e **Protocolo** talvez para a devolução de documentos na saída. Marcar como "a validar", sem assumir.

## Checklist de revisão do que já definimos (nada esquecido?)
Cartão do Comercial → Confirmar no Radar → Athenas, Tarefa e Agidesk → Mapa (Sallin, gestores, intranet) → Transição de entrada → questionário e boas-vindas → treinamento → acessos (Portal) → revisões e confirmações → Passagem de bastão → Diário (todos) → saída. **Faltavam**: Contatos, Distribuição de Lucros, Skills como módulo, Comunicados/NPS, Processos (POPs), Churn por competência, Particularidades, Responsável IRPF e Grupo. Adicione cada um como item ou atalho, sem repetir dado.

## O que fazer agora
Etapa 1, sem editar nada: (a) liste onde cada ligação acima entra na demonstração (item de checklist, atalho ou destino de dado) e o que muda no `state.js`; (b) o que fica só na Especificação; (c) o que precisa de decisão minha. Pare e espere meu OK.

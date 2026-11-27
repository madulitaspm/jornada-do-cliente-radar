Maduh, copia a mensagem abaixo e anexa o **HTML mais recente**, o **documento de especificação pra TI** e o **print escuro do Mapa de Inclusão**. O HTML mostra o que já foi construído, o documento registra as regras pra TI, e o print é a referência visual da tela que ainda precisa de ajuste.

---

# Contexto para continuar o projeto Jornada do Cliente · Contplan

Trabalho com Sucesso do Cliente na Contplan, um escritório de contabilidade. Estou criando uma **demonstração interativa em HTML para a Vanessa**, minha gestora. Quero que ela percorra a jornada de **uma mesma empresa teste**, clique nas ações, veja o que muda nas telas seguintes e valide a proposta. Depois, ela poderá apresentar o painel à TI e pedir a implementação no **Radar**, nosso sistema interno.

A Contplan tem **mais de 1.200 empresas na base** e há meses com **mais de 20 entradas**. A equipe precisa enxergar as entradas novas junto com os casos que continuam de meses anteriores. **O projeto cobre a jornada inteira**, do onboarding ao offboarding, incluindo a carteira ativa.

Já tenho um HTML que gostei. **Usa o arquivo anexado como ponto de partida e preserva o layout geral, o menu lateral e as interações que já funcionam.** Quero melhorar principalmente a fidelidade das abas que já existem no Radar. Trabalha com **dados fictícios** na demonstração.

## 1. Menu lateral e carteira

Quero um único item chamado **Jornada do Cliente** no menu lateral. A setinha abre e fecha os atalhos, e cada atalho leva direto à tela escolhida. O HTML já tem essa navegação. Preserva o destaque da aba aberta e integra as telas novas à mesma estrutura.

A **carteira** precisa mostrar **qual empresa exige ação, quem é o responsável, o que precisa fazer e até quando**. Quero busca por nome, CNPJ ou código, filtros por equipe, responsável, célula, prazo, etapa e situação das boas-vindas. Matriz e filiais podem ter andamentos próprios, mesmo vinculadas ao mesmo grupo. Implantação, Mapa de Inclusão, Transição e Acompanhamento têm status próprios.

## 2. CRM Comercial e entrada no Onboarding

O **CRM Comercial** é a origem da jornada. Eu não tenho acesso à tela interna, então **deixa essa área bloqueada na demonstração**. O que sabemos é que o Comercial preenche o **Cartão do Comercial** com as informações de entrada e anexa os **documentos iniciais**. Isso chega pra equipe de implantação no Radar.

A hierarquia é **Onboarding → Implantações → Cartão do Comercial**. Na lista, o nome da empresa abre o **Checklist de Implantação** e o ícone **ⓘ** abre o cartão. A Vanessa deve poder abrir a empresa teste, consultar os documentos fictícios e identificar os dados faltantes.

O cartão deve destacar os dados necessários para:

- **Cadastro** — razão social, CNPJ, matriz e filiais, grupo, endereço, natureza jurídica, tributação, célula, competência de início, serviços contratados, ERP e contato principal.
- **Transição** — se há contador anterior e, quando houver, contato, última competência sob responsabilidade dele e documentos já recebidos ou pendentes.
- **Boas-vindas** — situação, data e hora vindas do mesmo agendamento da ficha. Se faltar data, mostrar **A agendar** e a próxima ação de contatar o cliente.

O Comercial corrige os dados de origem. A TI precisa confirmar quais campos chegam do CRM e quem pode visualizar informações comerciais e financeiras. Na conferência do Radar, vimos exemplos de inconsistência como telefone no campo de e-mail e balancete pendente no cartão quando o checklist indicava **N/A** por falta de contador anterior.

## 3. Implantação, boas-vindas e acessos

Operações cadastra a empresa no **Athenas** e usa **Confirmar no Radar**. O Radar consulta o CNPJ, cria a implantação com o modelo indicado pelo CRM e disponibiliza a empresa no módulo do **Mapa de Inclusão**. O combinado interno é de **até dois dias para cadastro e mapa**. A forma de contar esse prazo ainda precisa ser confirmada.

Na implantação, quero preservar o que já vimos no Radar:

- **Dashboard** com indicadores e pendências por área.
- **Implantações** com busca, filtro por célula, grupo, status, data de criação e progresso.
- **Fluxo** com as atividades dos clientes e filtros por setor e status.
- **Cascata** com o progresso por empresa e etapa.
- **Etapas, Grupos e Atividades** como configuração dos modelos de checklist.
- **Ficha** com introdução, competência, data âncora, questionários e checklist por etapa ou data. As tarefas podem ter prazo, status, observações, anexos e motivo de **N/A**.

O modelo **Padrão** tem Backoffice, Boas-Vindas, Implantação CS, Implantação DP, Implantação Fiscal, Implantação Contábil e Fechamento. O modelo **Operação Outsourcing** também tem **Pré-Onboarding**, do Comercial. Parte do Backoffice ainda aparece atribuída a CS no Radar. Na proposta, **Operações** cuida dos cadastros, parâmetros, mapa, documentos, treinamento e acessos. **Nicole**, de Sucesso do Cliente, conduz as boas-vindas e faz o follow-up. **As duas equipes falam diretamente com o cliente.**

A reunião inicial se chama **reunião de boas-vindas**. No Radar ela aparece como **Reunião de onboarding**. É o mesmo agendamento. A data precisa aparecer na ficha, no cartão e na carteira. Nicole conduz a reunião, registra combinados e já agenda a **primeira revisão para depois de 30 dias da empresa na Contplan**. As áreas técnicas podem contribuir com perguntas e, depois da reunião, fica previsto o envio de ata, gravação e contatos.

Após o treinamento, Operações envia o **Checklist de Permissões**. O cliente informa usuários e permissões por plataforma e indica obrigatoriamente o **responsável pelo envio de documentos**. Operações confere o retorno, cria os acessos aplicáveis no **Athenas Online, Agidesk e Portal do Cliente** e envia as orientações. Quero distinguir **acessos criados** de **orientações enviadas**.

## 4. Mapa de Inclusão

O **Mapa de Inclusão é um módulo próprio** do Radar, vinculado à empresa. Quero que a lista e a ficha sejam reconhecíveis pra quem usa o Radar. A referência a usar é o **print escuro anexado**, especialmente a disposição dos controles e das colunas.

- **Lista** — contadores de empresas, liberadas, aguardando aceite e sem célula. Busca por empresa ou CNPJ, filtro de situação, opção **Somente confirmadas no Radar** e botão **Grupos**. Colunas de empresa com CNPJ abaixo, célula, serviços contratados, entrada do cliente, progresso em grupos aprovados e status. **Aceites** abre a janela por setor. **Revisar mapa** abre a ficha.
- **Ficha** — empresa, CNPJ, célula, data de entrada, versão, grupos aprovados, origem dos dados, salvamento de rascunho, histórico, versão enviada aos gestores e ação de publicar. O botão **Exportar PDF** no HTML atual abre a impressão do navegador.
- **Oito seções** — Cadastro, Contatos do Cliente, Tributação, Filiais, Informações do Cliente, Certidões e Situação Fiscal, Observações e Questionário do Cliente. Os dados podem vir do Athenas, do Radar, de listas, do questionário ou de preenchimento manual. Uma observação que exige providência pode virar demanda no Suporte vinculada ao cliente.
- **Roteamento** — **Smart e filiais** seguem direto na triagem inicial. **Agile e Outsourcing** enviam **documentos e mapa ao Sallin** para validação. A regra de prioridade quando uma filial também é Agile ou Outsourcing ainda precisa ser validada.
- **Aceite e divulgação** — gestores e supervisores revisam, registram considerações e dão os aceites. Essa etapa vem depois da validação do Sallin quando ela se aplica. Com os aceites concluídos, a versão aprovada fica disponível a todos os colaboradores e o Radar dispara **Chegada de empresa nova**. A demonstração deve permitir ver o progresso por setor, da revisão à publicação.

## 5. Documentos → Transição → Entrada

Quando a empresa vem de outro escritório contábil, **Operações** abre e acompanha a **Transição de Entrada**. Solicita documentos e informações, incluindo o último balanço ou balancete fechado, e acompanha a conferência por setor. Se faltar algo ou houver divergência, registra a pendência e o próximo contato. Sem contador anterior, a etapa fica como **Não se aplica**.

Na demonstração, a Vanessa precisa conseguir registrar um documento recebido e ver a situação atualizar na transição, na ficha e na carteira. Já conferimos a lista filtrada por **Entrada** no Radar. O detalhe de um processo real ainda precisa ser conferido antes de assumir todos os seus campos.

## 6. Acompanhamento, carteira ativa e Diário do Cliente

O **Acompanhamento** começa após a implantação e o cadastro do cliente nas plataformas. Costuma durar **90 dias**, com possibilidade de extensão. A primeira revisão é agendada por Nicole nas boas-vindas para depois de **30 dias**. São **três revisões** no total. A segunda e a terceira seguem o agendamento do caso. Vimos tarefas de revisão de 30 e 60 dias no Radar. A integração dessas tarefas com as três revisões precisa ser alinhada com a TI.

Em cada revisão, **cada setor relata como foi o mês de processamento**. Registrar quais documentos recebeu, como foram os acessos, dificuldades no processamento ou nas plataformas, o que está pendente, responsável e próxima ação. Também avaliar com o cliente se ele usa as plataformas, consegue enviar documentos pelo Portal, precisa de muito auxílio ou de novos treinamentos. Se o acompanhamento for estendido, registrar motivo, responsável e próxima revisão.

O **Diário do Cliente** reúne reuniões, ligações, mensagens, reclamações, evidências e tratativas. No Radar, pode ser aberto pela ficha já filtrado pelo cliente e tem abas **Registro** e **Análise**. Serve tanto para novos clientes quanto para **clientes antigos com gargalos ou pontos de atenção**. Se Nicole identifica uma dificuldade, **Operações fala diretamente com o cliente**, resolve ou orienta e registra o retorno. Nicole acompanha o resultado. O Diário continua disponível na carteira ativa e depois do fim do acompanhamento inicial.

## 7. Offboarding e Transição de Saída

Quero incluir o encerramento como parte da jornada da **mesma empresa teste**. O fluxo deve mostrar a solicitação e o motivo da saída, a formalização do distrato, a data de encerramento, a última competência de responsabilidade da Contplan e a passagem para a **Transição de Saída**.

A equipe precisa ver **o que cada área tem de entregar, o prazo aplicável, o que já foi disponibilizado e o que segue pendente**. Registrar o destinatário, seja o cliente ou a nova contabilidade, e a evidência de entrega. Os prazos devem refletir o contrato e o caso. O histórico e os motivos de saída ficam disponíveis para a gestão identificar recorrências.

## 8. O que a Vanessa precisa conseguir testar

1. Abrir a **Empresa Teste** na carteira e conferir o cartão e os documentos iniciais.
2. Simular o cadastro e **Confirmar no Radar**. Ver a empresa aparecer no Mapa de Inclusão.
3. Marcar ou remarcar as **boas-vindas** e ver a mesma data no cartão, na ficha e na carteira.
4. Avançar na transição, validar o mapa quando aplicável, simular os aceites por setor e publicar a versão aprovada.
5. Registrar treinamento, retorno do checklist, criação de acessos e envio das orientações.
6. Concluir a implantação e encontrar no Acompanhamento a **primeira revisão já agendada**. Registrar os retornos das três revisões e simular uma dificuldade tratada por Operações no Diário.
7. Simular uma saída da mesma empresa e acompanhar o distrato e as entregas por setor.

**A mesma empresa e o estado das ações precisam acompanhar a Vanessa entre as telas.** A especificação pra TI deve registrar quem pode visualizar, editar e aprovar, de onde vem cada dado, o que cada ação dispara e o que precisa ser validado. Também deve prever que repetir **Confirmar no Radar** ou publicar uma versão já liberada preserve o registro existente sem duplicar empresa, mapa ou notificação.

**Pedido ao continuar:** abre o HTML e os anexos. Confere o que já está implementado e dá continuidade a esse mesmo arquivo. Prioriza o fluxo que a Vanessa consegue testar e o ajuste visual do Mapa de Inclusão conforme o print. Depois de mexer, **abre o HTML no navegador e testa os cliques e a aparência**, especialmente a lista, a janela de Aceites e a ficha de **Revisar mapa**. Na entrega, informa quais comportamentos foram testados e quais decisões ainda dependem da Vanessa ou da TI.
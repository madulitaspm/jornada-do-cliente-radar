/* Especificação para a TI e critérios de aceite */
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-selected',String(x===b)));
 document.querySelectorAll('.tabpanel').forEach(p=>p.hidden=p.id!=='tab-'+b.dataset.tab);
});
const ACEITES=[
 'Repetir Confirmar no Radar para o mesmo caso preserva uma implantação por estabelecimento e não duplica mapa, registros ou notificações.',
 'Remarcar as boas-vindas atualiza cartão, ficha e Dashboard pelo mesmo agendamento, com histórico.',
 'Smart e filiais seguem a rota direta. Agile e Outsourcing exibem a etapa Sallin e os documentos vinculados. Antes da aprovação, o mapa fica restrito aos papéis autorizados. Após a publicação, colaboradores recebem o aviso com o link da versão aprovada.',
 'A transição de entrada mostra pendências por setor quando existe contador anterior. Sem contador anterior, o caso fica como N/A.',
 'A devolução do Checklist de Permissões gera uma tarefa de acesso para a empresa correta. O registro do envio fica vinculado à confirmação de criação dos acessos aplicáveis.',
 'Ao concluir implantação e cadastros de plataformas, o Acompanhamento exibe a primeira revisão já agendada. É possível registrar os retornos das três revisões, consultar o Diário e justificar uma extensão.',
 'O Dashboard permanece utilizável com mais de 20 entradas no mês, casos anteriores, grupos com várias empresas e busca em uma base com mais de 1.200 cadastros.'
];
function accCount(){
 const n=document.querySelectorAll('#accList input:checked').length;
 get('accCount').textContent=n+' de '+ACEITES.length+' critérios validados';
 get('accBar').style.width=(n/ACEITES.length*100)+'%';
}
get('accList').replaceChildren(...ACEITES.map((t,i)=>{
 const l=document.createElement('label');const cb=document.createElement('input');cb.type='checkbox';cb.id='acc'+i;cb.onchange=accCount;
 l.append(cb,el('span',null,t));return l;
}));
accCount();

/* ---- ajustes propostos a partir das repetições vistas no Radar real ---- */
const AJUSTES=[
 ['Etapa e grupo com o mesmo nome','"Backoffice > Backoffice" e "Implantação CS > Implantação CS" criam um nível sem informação. Proposta: um nível só quando etapa e grupo coincidem.'],
 ['Transição contábil em 3 etapas e no módulo','Aparece no Backoffice, na Implantação CS, no Fechamento e de novo na Transição contábil. Proposta: uma tarefa só, ligada ao processo, com status vindo dele.'],
 ['Boas-vindas em 3 lugares','Cartão "Reunião de onboarding", tarefa de agendamento no Backoffice e etapa Boas Vindas. Proposta: um agendamento único; as tarefas só leem a data.'],
 ['"Análise do Mapa" repetida por setor','Contábil, Fiscal e DP com a mesma tarefa. Proposta: status vindo do aceite de cada setor no próprio Mapa.'],
 ['"Liberação do Mapa de Inclusão" como tarefa manual','O Mapa já é um módulo com aceites. Proposta: o status da tarefa vem do Mapa (Liberada).'],
 ['Revisões de 30 e 60 dias como tarefas','O processo tem 3 revisões no Acompanhamento. Proposta: alinhar as tarefas com o módulo de Acompanhamento (pendência de TI).'],
 ['Fiscal com 15 itens, 11 de "Analise SPED"','Proposta: agrupar em "Análise SPED Fiscal" com subitens condicionais (ICMS, PIS-COFINS).'],
 ['Todas as tarefas com a data âncora','A data igual não diferencia prazo. Proposta: prazo por etapa (cadastros e mapa em até 2 dias; 1ª revisão aos 30 dias).'],
 ['N/A ocupando cartões e contando como 100%','Etapas aparecem 100% sem nada feito e o resumo não fecha (Total 44, Concluído 1, Pendente 27). Proposta: recolher N/A numa linha e mostrar "N/A (n)" fora do progresso.'],
 ['Mesmo documento em vários lugares','"Último balancete fechado" no Backoffice, na Implantação CS, na Nova Transição e no Cartão do Comercial. Proposta: um item de documento só, na Transição, que alimenta os demais.'],
 ['Ficha da implantação em 4 blocos (proposta)','Cabeçalho com responsável, próxima ação, prazo, quem está com a bola e semáforo; linha do tempo de 6 marcos (um aberto por vez); checklist enxuto por marco com N/A recolhido; histórico e Diário no fim. Mapeamento: Backoffice → marcos 1, 2 e parte do 4 · Boas Vindas → 3 · Implantação CS → 3, 4 e 6 · Implantação DP, Fiscal e Contábil → tarefas técnicas dentro dos marcos 4 a 6 · Fechamento → 6. O modelo do Radar continua ("Por etapas do Radar").'],
 ['Aguardando a Contplan × aguardando o cliente (proposta)','Cada empresa mostra com quem está a bola. Lado do cliente: questionário não respondido, Checklist de Permissões não preenchido, documentos com a contabilidade anterior. Filtro no Dashboard.'],
 ['3 combinados nas boas-vindas (proposta)','O que o cliente espera, quem envia os documentos e as datas das revisões. Aparecem na ficha, no Cartão do Comercial e no roteiro da empresa.'],
 ['Cartão do Comercial: contexto da venda (proposta)','Motivo da contratação, promessas feitas e decisor, com motivo e decisor obrigatórios para entrar no Radar (retorno ao Comercial do que veio incompleto).'],
 ['Critérios por ciclo (proposta)','1º ciclo: acessos funcionando e documentos pelo Portal. 2º: um ciclo de processamento fechado e dificuldades tratadas. 3º: usa as plataformas, envia documentos sem ajuda, sem pendência crítica, sem reclamação aberta (base para encerrar ou estender). As datas seguem a competência, não 30/60/90 dias corridos.'],
 ['Dashboard do Onboarding (proposta)','Acrescentar: empresas por semáforo, aguardando cliente × Contplan, tempo médio de cadastro e mapa (meta 2 dias), boas-vindas sem data e % de onboardings concluídos.'],
 ['Fluxo de Atividades sem prazo','No Radar a coluna Prazo vem vazia na maioria das linhas. Proposta: prazo por etapa preenchido (a demonstração já mostra).'],
 ['Catálogo de atividades repetido','"Treinamento das plataformas" três vezes no grupo Implantação CS, "Cadastrar Cliente no Athenas 3000" duas vezes e quase tudo com Ordem 1. Proposta: catálogo sem duplicata, ordem sequencial e "Treinamento das plataformas" ligada à data do treinamento da ficha.'],
 ['Modelo Simplificado inativo','Usar para clientes que já conhecem a Contplan (grupo com empresa nova, cliente antigo com gargalo). Ponto de decisão.'],
 ['Diário do Cliente','Status Aberta → Em tratativa (Operações assume) → Em acompanhamento (retorno visível para a Nicole) → Resolvida; vários setores por registro; categoria, prioridade, canal e humor; Lista ou Kanban; filtro por cliente quando aberto pela ficha.'],
 ['Cartão de Saída como fonte única (proposta)','Substitui a Planilha de Saídas (exportar para Excel quando precisar). ATD vira campo, não ponto de partida. Linha do tempo de 7 marcos: Retenção · Confirmação · Condição e datas · Validação Vanessa · Distrato · Comunicação e transição · Baixas e acompanhamento.'],
 ['Athenas 3000 por competência (mudança proposta ao Radar)','O cartão guarda a data de saída e a última competência; a data só vai ao Athenas 3000 (e a empresa só inativa no Radar) depois de fechada a última competência, com lembrete no último dia útil do mês em que ela é processada. Acaba o registro retroativo manual no fim do mês.'],
 ['Encerramento definitivo (proposta)','Calculado e mostrado no cartão: dezembro do ano seguinte ao da saída (saídas em 2026 → 12/2027). A empresa pode seguir em rescisão por obrigações como a ECD.'],
 ['Baixa em sistemas (proposta)','Intranet, Tareffa e Athenas 3000 como lista curta de status (pendente/feito e data). Hoje são manuais: integração futura.'],
 ['Bloco Hoje no Dashboard (proposta)','Gerado pelo estado: revisões a marcar, retornos esperados do cliente, cobrança diária da transição de entrada, distribuição de lucros até o dia 5, saídas com prazo vencendo ou distrato sem assinatura, mapas parados e treinamentos sem data. Resumo do fim do dia no lugar das "observações para amanhã".']
];
const VALIDAR=[
 ['Prazo de 2 dias para cadastro e mapa','Contar em dias úteis ou corridos. A demonstração usa dias corridos.'],
 ['Roteamento de filial Agile ou Outsourcing','Qual regra prevalece quando a filial também é Agile ou Outsourcing.'],
 ['Reaprovação do mapa após ajustes','Se uma versão publicada for alterada, quais setores aprovam de novo.'],
 ['Aceite por setor','Quantos aprovadores de cada setor bastam para o setor contar como aprovado. A demonstração conta o setor com 1 aprovação.'],
 ['Ordem entre Sallin e publicação','Na demonstração, Agile e Outsourcing só publicam a versão aos setores depois da validação do Sallin.'],
 ['Revisões e tarefas de 30/60 dias','As revisões seguem a competência de processamento (entrada em 12/2026 → 1ª revisão no fim de janeiro ou início de fevereiro de 2027). Falta alinhar com a TI como as tarefas de 30 e 60 dias do Radar passam a seguir essa regra.'],
 ['Acompanhamento Smart','Smart tem acompanhamento de adaptação e experiência, mais simples que as revisões de Agile e Outsourcing. Confirmar o formato (reunião, ligação ou mensagem) e a frequência.'],
 ['Intranet no Smart','No Agile e no Outsourcing, depois da aprovação do Sallin, o mapa é publicado na Intranet. Confirmar se o Smart também publica na Intranet.'],
 ['Ciência dos gestores','Pop-up fixo no centro do Radar de cada gestor até confirmar ciência do questionário. Confirmar se a ciência é obrigatória antes da reunião e quem cobra quem não confirmou.'],
 ['Leitura da ata da revisão','Proposta: uma skill (IA) lê a ata anexada e separa o que o cliente trouxe, o que a Operação ficou de fazer e o que a empresa se comprometeu. Na demonstração a leitura é simulada; a TI avalia a viabilidade.'],
 ['Obrigações do cliente','Quais obrigações Operações acompanha além de informar a distribuição de lucros até o dia 5, e o que acontece quando o cliente atrasa.'],
 ['Campos do CRM e visibilidade','Quais campos chegam do CRM e quem vê informações comerciais e financeiras.'],
 ['Detalhe do processo de Transição','Campos reais do detalhe de um processo (só a lista por Entrada foi conferida).'],
 ['Atribuição do Backoffice','Parte do Backoffice ainda aparece como CS no Radar.'],
 ['O que conta como "Exige atenção"','A demonstração usa: cadastro fora do prazo de 2 dias, próxima ação vencida, boas-vindas a agendar, questionário pendente, mapa em ajuste no Sallin e sem movimentação há mais de 7 dias. Confirmar os critérios e o limite de dias.'],
 ['Visibilidade da cobrança e do contrato','Mensalidade, valores, implantação e honorários aparecem no cartão só para Comercial, Financeiro e gestores? A demonstração mostra o bloco com a etiqueta "Restrito".'],
 ['Obrigatórios por tipo de cartão','Quais campos o Comercial precisa preencher em cada tipo (completa, enxuta, nova filial, colaboradora) antes de enviar ao Radar. A demonstração usa uma lista inicial.'],
 ['Constituída pela Contplan = Sim','O que muda no processo (provável: sem contador anterior e sem transição). Nos 7 cartões lidos, todos responderam "Não". A demonstração só destaca o campo.'],
 ['Equipe da reunião de boas-vindas','Quais áreas participam (a demonstração usa as dos serviços contratados), quem indica a pessoa que vai cuidar da empresa (supervisor?) e se a confirmação de presença é obrigatória antes de liberar o questionário.'],
 ['Treinamento das plataformas','Quem agenda o treinamento quando não saiu marcado na reunião. Remarcar gera link de sala novo (a demonstração gera). Texto padrão das dicas.'],
 ['Checklist de Permissões · decisões abertas','Limite de dias do link (sugestão: 30 dias sem uso); avisos ao abrir e ao enviar; nome da etapa no onboarding ("Acessos às plataformas"); conteúdo do token; retenção dos dados; endereço de publicação do formulário.'],
 ['Questionário de boas-vindas','Quem envia e quem encaminha às áreas (Operações ou Nicole), com quantos dias de antecedência da reunião, e quais gestores recebem as respostas. A demonstração envia depois do cadastro e da data confirmada e encaminha ao gestor de cada área da célula + Nicole.'],
 ['Reunião sem data no cartão','Quem contata o cliente para confirmar data e horário quando o Comercial não informou a reunião.'],
 ['Quem pode editar o Cartão do Comercial','Na demonstração, Operações pode incluir ou corrigir um campo direto no cartão (fica marcado "editado por Operações", com o valor antigo no histórico) ou pedir ao Comercial. Confirmar se a edição fica liberada, para quais campos, e se o Comercial precisa confirmar.'],
 ['Herança da nova filial','Se a nova filial herda automaticamente da empresa-mãe contatos, ERP, regime e acessos. A demonstração herda e marca "herdado".'],
 ['Prazos da Transição de Saída','O que cada área entrega e em quanto tempo, conforme contrato e caso.'],
 ['Skills do offboarding · CPF de quem assina','A Receita traz o CPF dos sócios mascarado. O completo precisa vir do Athenas ou do contrato social. Confirmar a fonte.'],
 ['Skills do offboarding · consulta à Receita','De onde o Radar consulta a Receita: serviço público, serviço contratado ou o próprio Athenas.'],
 ['Skills do offboarding · contato do sócio','Onde ficam os contatos do sócio no Radar (aba Contatos do Cadastro de Clientes) e se o e-mail do sócio que assina está identificado.'],
 ['Skills do offboarding · modelos em Word','Os textos da demonstração vêm do guia de 17/11/2026. Conferir com os modelos em Word (1 a 5) e completar o Modelo 5 (Termo aditivo).'],
 ['Skills do offboarding · Idea Signer','Se o Idea Signer tem API para envio e retorno da assinatura.'],
 ['Skills do offboarding · distrato assinado','Quem arquiva o distrato assinado e onde.'],
 ['Última competência com saída no meio do mês','Saída no último dia do mês: a última competência é o próprio mês (sai em 30/11, a Contplan faz novembro em dezembro). Saída no meio do mês: a demonstração sugere o mês anterior.'],
 ['Agile ou Outsourcing sem contrato e com inadimplência','O guia não prevê o caso. A demonstração sugere o Modelo 1 com a cláusula 4.4 e pede confirmação.'],
 ['Multa por aviso prévio não cumprido','A cláusula da multa fica no contrato de prestação de serviços e às vezes a Vanessa libera sem multa. Confirmar quem registra a decisão e se ela vai para o Financeiro.'],
 ['Texto do distrato para grupo','O plural (contratantes, Companhias) e a lista a), b), c) foram montados pela regra do guia. Conferir com um distrato de grupo real.'],
 ['Data no fim do Modelo 1','O guia mostra "Porto Alegre, [DIA] de [MÊS] de [ANO]". A demonstração usa a data de saída.'],
 ['Revisões · duração','45 minutos é a duração total de cada sessão (configurável). Com sessões separadas, vale por sessão. Tempos iniciais por setor: Sucesso do Cliente 10, DP 10, Fiscal 10, Contábil 15.'],
 ['Revisões · janela','Dos 5 últimos dias úteis do mês de processamento aos 5 primeiros do mês seguinte. Feriados não entram na conta.'],
 ['Revisões · quem confirma','O supervisor da célula de cada área. Quem substitui o gestor quando ele não responde.'],
 ['Revisões · sem resposta','Alerta depois de 2 dias úteis (configurável).'],
 ['Revisões · agenda pessoal','Se o Radar vai consultar o Outlook ou o Teams para sugerir horários livres e se a confirmação grava na agenda do gestor.'],
 ['Revisões · convite','Teams ou Meet para o link da reunião.'],
 ['Revisões · em preparação','A revisão entra em "Em preparação" quando o convite sai para o cliente.'],
 ['Revisão conjunta','Empresas do mesmo grupo econômico podem ter uma revisão só; o registro vai para o Diário de cada uma.'],
 ['Passagem de bastão','Conteúdo do resumo e quem recebe (supervisores e responsáveis das áreas).'],
 ['Comunicados','Usar o módulo Comunicados para boas-vindas e comunicação de saída em vez de só e-mail e Agidesk.'],
 ['Inativar usuários do Portal','Depois de concluídas as entregas de todos os setores, para o cliente ainda receber os documentos.'],
 ['Complexidade sugerida','Regra que liga segmento, regime e funcionários à complexidade por área.'],
 ['Donos e revisão dos POPs','POP de Onboarding (Operações) e POP de Offboarding (Sucesso do Cliente); revisão a cada 90 dias.'],
 ['Skill do questionário','"Separar o questionário por área" monta um resumo por área para cada gestor da reunião.'],
 ['Saúde dos clientes · semáforo','Sinais e pesos do semáforo do onboarding (prazo vencido 3, reclamação aberta 3, boas-vindas sem data 2, revisão atrasada 2, treinamento sem data 1,5, Checklist de Permissões sem resposta há 5 dias 1,5, documentos da transição vencidos 1,5, gestor sem responder 1,5). Nota = 10 menos os pesos. A calibrar com a Vanessa.'],
 ['Saúde dos clientes · faixas','Bom a partir de 7, Atenção de 5 a 6,9, Crítico abaixo de 5 (o "crítico" da aba Sucesso do Cliente é abaixo de 5).'],
 ['Índice SC','Como é calculado e o peso de cada componente (Risco IA, Balancete, Cronograma F/C/D, Impostos, Auditoria da Folha, Docs Athenas). Por que só 45 de 970 matrizes têm índice. De onde vem o Risco IA e se o Diário entra no cálculo.'],
 ['Alertas da aba Sucesso do Cliente','Quem trata os alertas e em quanto tempo. Registrar no Diário não muda o status do alerta.'],
 ['Diário · quem apaga','Todos consultam e registram, com autor, área e data. Quem pode apagar um registro.'],
 ['Diário · acesso hoje','Se o Diário do Radar já é aberto a todas as áreas ou tem restrição por setor.'],
 ['Tempo até o primeiro valor','Da entrada até o primeiro mês processado com documentos recebidos pelo Portal, sem retrabalho. Definir com a Vanessa e a TI.'],
 ['Marcos do onboarding','Ordem e prazos dos 6 marcos. A transição de entrada (marco 5) começa em paralelo ao Mapa (marco 2), na espera de 1 dia.'],
 ['Athenas 3000 · data exata','Quando o Athenas 3000 pode receber a data de saída sem inativar o Radar antes da hora. A demonstração usa o último dia útil do mês em que a última competência é processada.'],
 ['APIs de Agidesk, Intranet e Tareffa','Se têm API ou ficam como baixa manual.'],
 ['Validação da Vanessa','Quem valida quando a Vanessa não está disponível.'],
 ['Mapa de Saída · prazo','Prazo para os gestores darem ciência no Mapa de Saída.'],
 ['Aba Churn','Se a aba Churn do Cadastro de Clientes já recebe o motivo de saída ou se há retrabalho.']
];
const decItem=([b,s])=>{const li=document.createElement('li');const d=el('div');d.append(el('b',null,b),el('span',null,s));li.append(d);return li};
get('ajustesList').replaceChildren(...AJUSTES.map(decItem));
get('validarList').replaceChildren(...VALIDAR.map(([b,s])=>{const li=decItem([b,s]);li.querySelector('b').append(' ',el('span','av','A validar'));return li}));

/* ---- Campos do CRM ---- */
const ALIMENTA={'ERP':'Mapa (Informações do Cliente)','Expectativas':'Mapa e Acompanhamento','Terá book?':'Mapa e Acompanhamento','Prazo do book':'Acompanhamento','Sócios com acesso às plataformas':'Checklist de Permissões','Responsabilidade da DCTFWeb':'Mapa','Prazo do balancete':'Mapa','Empresa constituída pela Contplan? (criada desde o início pela Contplan)':'Mapa e particularidades','Último balancete':'Transição de entrada','Regime de apuração':'Mapa (Tributação)','Endereço':'Mapa (Cadastro)','Nº de funcionários':'Mapa'};
get('crmFieldRows').replaceChildren(...[...CRM_BLOCOS.flatMap(([b,t,fs])=>fs.map(f=>[t,f,b])),['6. Cobrança e contrato','Serviços contratados','cobranca'],['6. Cobrança e contrato','Célula de trabalho','cobranca'],['4. Questionário cadastral','Tem contador anterior (+ dados)','cadastral']].map(([t,f,b])=>{
 const tr=document.createElement('tr');
 const tipos=Object.entries(CRM_OBRIG).filter(([,l])=>l.includes(f)).map(([k])=>CRM_TIPOS[k].replace('Empresa nova ','').replace('Nova filial de cliente','nova filial').replace('Colaboradora da Contplan','colaboradora'));
 const extra={'Serviços contratados':'Mapa, Implantações (modelo)','Célula de trabalho':'Mapa (setores que aprovam), Dashboard','Tem contador anterior (+ dados)':'Transição de entrada (abre ou marca N/A)'};
 [t,f,BLOCO_LEITORES[b],'CRM Comercial',tipos.join(', ')||'—',ALIMENTA[f]||extra[f]||'—'].forEach((v,i)=>{const td=tr.insertCell();td.textContent=v;if(i===4&&v!=='—')td.append(' ',el('span','av','A validar'))});
 return tr;
}));
get('crmQualidade').replaceChildren(...[
 ['ERP como "." ou "0"','Validar o campo no CRM: lista de ERPs ou "Não usa".'],
 ['Telefone no campo de e-mail','Campos separados com validação de formato.'],
 ['"Não informado" em expectativas e observações','Tornar obrigatórios na empresa nova completa; o Radar devolve ao Comercial o que veio vazio.'],
 ['Honorários citando outra empresa do grupo','Cobrança da implantação feita na empresa-mãe: indicar no cartão da filial qual empresa paga.'],
 ['Nova filial com cartão quase vazio','Herdar da empresa-mãe contatos, ERP, regime e acessos e pedir só o que é novo.']
].map(decItem));

get('acsSeg').replaceChildren(...[
 ['Token assinado pelo Radar','A empresa vai dentro do token e vem sempre do convite: o cliente nunca digita razão social nem CNPJ.'],
 ['Validação no servidor','E-mail válido e sem repetição, ao menos uma plataforma por usuário, ao menos um responsável pelo envio de documentos, consentimento LGPD.'],
 ['Limite de tentativas e CORS','Limitar envios por token e por IP; aceitar só a origem publicada do formulário.'],
 ['LGPD','Consentimento registrado com data; dados usados só para criar e gerir acessos; retenção a definir.'],
 ['Perfis de acesso','Só Operações e gestores veem e alteram a solicitação; Sucesso do Cliente consulta a situação.']
].map(decItem));
get('acsLacunas').replaceChildren(...[
 ['A proposta do fluxo não tem','Permissões por área (DP, Contábil, Fiscal, Financeiro, Societário) e empresas de acesso em caso de grupo. A planilha tem. Entram como permissions e companies.'],
 ['A planilha não tem','Telefone e responsável pelo envio de documentos. O processo exige. O formulário final tem os dois conjuntos.']
].map(decItem));

/* ---- skills do offboarding ---- */
get('skModelos').replaceChildren(...[
 ['1. Pessoa física ou empregador doméstico','Modelo 1 Simples, versão pessoa física. Nunca o Termo Aditivo.'],
 ['2. Inadimplência + Smart (com ou sem Zani, com ou sem contrato)','Modelo 1 + cláusula 4.4 "Dos honorários em aberto". Documentos do cliente em 60 dias.'],
 ['3. Inadimplência + Agile ou Outsourcing com contrato','Modelo 4: aviso sempre renunciado, honorários em aberto, documentos em 60 dias.'],
 ['4. Smart, vinda do Zani ou não','Modelo 1 Simples. A Smart normal segue o aviso prévio do contrato para a data de saída; a vinda do Zani não tem contrato nem aviso prévio.'],
 ['5. Agile ou Outsourcing sem contrato','Modelo 1 Simples.'],
 ['6. Agile ou Outsourcing com contrato','60 dias ou mais entre solicitação e saída: Modelo 2 (aviso cumprido). Menos: Modelo 3 (aviso renunciado em comum acordo). O prazo do aviso vem do contrato. A multa fica no contrato e não entra no distrato: a decisão da Vanessa é registrada no cartão.'],
 ['7. O cliente continua e só retira um serviço','Modelo 5 Termo Aditivo. Não abre transição de saída nem conta como saída de cliente.'],
 ['Grupo econômico','Um distrato por grupo: contratantes a), b), c), plural no texto, filiais baixadas de fora, uma assinatura só quando o representante é o mesmo ("Representante legal das contratantes"). Arquivo DD.MM.AAAA - GRUPO NOME.']
].map(decItem));
get('skSeg').replaceChildren(...[
 ['A skill sugere, a pessoa confirma','O cartão só vale depois de "Confirmar cartão"; o modelo, depois de "Confirmar modelo"; o envio, depois da conferência final e da validação da Vanessa.'],
 ['Divergências resolvidas antes de gerar','Onde Radar e Receita divergem, a pessoa escolhe o valor. Se vale o da Receita, vira pendência para Operações corrigir o cadastro.'],
 ['Log de execução','Cada execução grava quem rodou, quando, com que dados e o que gerou. Cada versão do distrato fica guardada com os dados usados.'],
 ['CPF','Mascarado na tela; completo só no documento.'],
 ['Perfis','Quem pode rodar: Sucesso do Cliente. Quem valida a saída: Vanessa (em cópia em todas as rescisões).'],
 ['Registro da solicitação','Quem solicitou, por onde (e-mail, WhatsApp, reunião, telefone, carta, Agidesk), data e hora, evidência, quem registrou e quando. Vai para o histórico do cartão e para o Diário do Cliente e prova a data da solicitação, que é diferente da data de saída.']
].map(decItem));

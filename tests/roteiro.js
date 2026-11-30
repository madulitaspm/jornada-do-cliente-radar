// Roteiro da Vanessa automatizado (Playwright).
// Uso: node tests/roteiro.js [index.html] [pasta-saida] [--autoteste]
// Percorre os passos com a Empresa Teste, grava as mensagens em log.txt e tira screenshots.
// Resultado oficial: a última linha "RESULTADO: APROVADO" ou "RESULTADO: REPROVADO" e o código de saída (0 = aprovado, 1 = reprovado).
// Reprova se houver qualquer FALHA, erro de JavaScript na página, execução interrompida ou total de verificações diferente do previsto.
// --autoteste: roda duas verificações, uma feita para falhar. O roteiro precisa terminar REPROVADO (prova de que sabe reprovar).
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const args=process.argv.slice(2),AUTO=args.includes('--autoteste'),pos=args.filter(a=>!a.startsWith('--'));
const file=path.resolve(pos[0]||'index.html'),out=pos[1]||'tests/out';
const ESPERADO=AUTO?2:129;   /* total de verificações do roteiro: atualizar ao acrescentar ou retirar verificações */
fs.mkdirSync(out,{recursive:true});
const log=[],errs=[];let feitas=0,falhas=0,etapa='início',interrompido=null;
const res=ok=>{feitas++;if(!ok)falhas++;return ok?'OK   ':'FALHA'};
(async()=>{let b;try{b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:900},reducedMotion:'reduce'});
p.on('pageerror',e=>errs.push(e.message));
const txt=async s=>((await p.textContent(s))||'').trim().replace(/\s+/g,' ');
const say=async(l,s)=>log.push(l+': '+await txt(s));
const expect=async(l,s,re)=>{etapa=l;const t=await txt(s);log.push(res(re.test(t))+' '+l+': '+t.slice(0,160))};
/* verificação negativa: só passa se a mensagem de bloqueio apareceu E nada foi gravado (cond roda na página) */
const expectBloqueio=async(l,s,re,cond)=>{etapa=l;const t=await txt(s);const nada=Boolean(await p.evaluate(cond));log.push(res(re.test(t)&&nada)+' '+l+' (bloqueio esperado; nada gravado: '+(nada?'sim':'NÃO')+'): '+t.slice(0,140))};
const shot=async n=>p.screenshot({path:`${out}/${n}.png`,fullPage:true});
const menu=pg=>p.click(`#sideTabs [data-page="${pg}"]`);
await p.goto('file://'+file+'#jornada');await p.evaluate(()=>{try{localStorage.clear()}catch(e){}});await p.reload();await p.waitForTimeout(400);
if(AUTO){await expect('autoteste: verificação feita para falhar','body',/texto-que-nao-existe-na-tela-9f3a/);await expect('autoteste: verificação que deve passar','#sideTabs',/Dashboard/);return}

// 1. Cartão do Comercial e documentos iniciais
await p.click('#rows tr:first-child button.info');await expect('cartão destaca dado inconsistente','#issueBox',/Telefone ou texto no campo de e-mail/);
await expect('cartão mostra particularidades','#cardPart',/Constituída pela Contplan/);
await p.click('#cardFields .chip');await expect('documento inicial consultável','#toast',/Documento fictício/);
await p.click('#askFix');await p.click('#simFix');await expect('correção do Comercial','#issueMsg',/corrigidos/);
await expect('ERP corrigido no cartão','#cardFields',/Domínio/);await p.keyboard.press('Escape');
await p.click('#rows tr:has-text("Jardim do Vale II") button.info');await expect('nova filial herda da empresa-mãe','#cardFields',/herdado/);await p.keyboard.press('Escape');
// 2. Confirmar no Radar (idempotente) e ver no Mapa
await p.click('#rows tr:first-child button.co');await p.click('#coSheetOpen');
await expect('ficha: cabeçalho com próxima ação e quem está com a bola','#fichaResumo',/Próxima ação.*Com quem está a bola.*Saúde/);
await expect('linha do tempo de 6 marcos','#marcosBar',/Entrada e cadastro.*Mapa de Inclusão.*Boas-vindas.*Treinamento e acessos.*Transição de entrada.*Acompanhamento e encerramento/);
await expect('checklist enxuto por marco','#stageList',/1\. Entrada e cadastro.*6\. Acompanhamento e encerramento/);
await p.fill('#cadIE','096/1234567');await p.fill('#cadIM','12345-6');await p.click('#cadSaveIEIM');await expect('IE e IM registradas','#cadBody',/IE 096\/1234567/);
await p.click('#confirmRadar');await expectBloqueio('confirmar exige o Athenas','#confirmMsg',/Cadastre a empresa no Athenas/,()=>TEST.confirmed===false);
await p.click('#cadAthenas');
await p.click('#confirmRadar');await expect('confirmar','#confirmMsg',/Implantação criada.*dados sobem em 1 dia/);
await p.click('#cadTareffa');await p.click('#cadAgidesk');await expect('Tareffa e Agidesk','#cadBody',/Cadastrada em .*Os usuários/);
await p.click('#confirmRadar');await expect('confirmar 2x não duplica','#confirmMsg',/Já confirmado/);
await menu('mapa');await expect('empresa no Mapa','#mapRows tr:first-child',/EMPRESA TESTE|Empresa Teste/i);
// 3. Boas-vindas: mesma data na ficha, cartão e Dashboard
await menu('jornada');await p.click('#rows tr:first-child button.co');await p.click('#coSheetOpen');
await expect('ficha abre no marco atual (Mapa)','#mph2',/Marco 2 de 6/);await p.click('#mk_3');
await p.click('#schedule');await expect('data confirmada','#meetingText',/26\/11\/2026 às 10h/);
await p.fill('#reDate','2026-11-27');await p.fill('#reTime','14:00');await p.click('#reschedule');await expect('ficha','#meetingText',/27\/11\/2026 às 14h/);
await p.click('#sendQuest');await expect('questionário enviado por e-mail','#meetBody',/Enviado.*ana\.souza@exemplo\.com\.br/);
await p.click('#sendQuest').catch(()=>{});
await p.click('#qstClientView');await expect('e-mail do questionário como o cliente recebe','#cfBody',/Reunião de boas-vindas confirmada.*Responder o questionário/);
await p.click('#ceOpen');await expect('questionário na página do cliente','#cfBody',/Questionário de boas-vindas.*Perguntas por área/);
await p.click('#cfBody button:has-text("Preencher exemplo")');await p.click('#cqSend');await expect('cliente responde pelo link','#cfBody',/Recebemos suas respostas/);await p.click('.cf-close');
await expect('cliente respondeu','#meetBody',/Respondido/);
await p.click('#fwdQuest').catch(()=>{});await expect('sem equipe confirmada não disponibiliza','#meetBody',/Ninguém da equipe confirmou presença/);
await p.selectOption('#meetBody .sm-sel >> nth=0','Renata Dias');await p.selectOption('#meetBody .sm-sel >> nth=0','Paulo Henrique');
await p.click('#inviteTeam');await expect('convites pelo Radar','#toast',/convite\(s\) enviados pelo Radar/);
await p.click('#simTeam');await expect('equipe confirmou','#meetBody',/Confirmou/);
await p.click('#fwdQuest');await expect('disponibilizado a quem confirmou','#meetBody',/Disponibilizado em .*Ciência: 0\/.*Caio Reis.*Renata Dias/);
await p.click('#meetBody .chips .chip >> nth=0');await p.click('#ciOk');await expect('ciência do gestor pelo pop-up','#meetBody',/Ciência: 1\//);
await p.click('#notifBtn');await expect('notificações no sino','#notifList',/Para: Renata Dias.*Questionário de boas-vindas/);await p.keyboard.press('Escape');
await p.click('#openCard');await expect('cartão','#cardFields',/27\/11\/2026 às 14h/);await p.keyboard.press('Escape');
await menu('jornada');await expect('jornada','#rows tr:first-child',/27\/11\/2026 às 14h/);
// 4. Transição, Sallin, publicação e aceites
await menu('transicao');await expect('menu abre o painel com Todos','#trPainel',/Vencidos/);
await menu('jornada');await p.click('#rows tr:first-child button.co');await p.click('#coSheetOpen');await p.click('#obFicha button:has-text("Transição de entrada")');
await expect('atalho do Onboarding abre a entrada','#trKind',/Entrada • Aberto/);
await p.click('#trFormalSend');await expect('e-mail de formalização','#trFormal',/E-mail enviado em .*cobrança diária/);
{const v=await p.inputValue('#trFormalTxt');log.push(res(/a partir da competência 12\/2026/.test(v)&&/Cc: ana\.souza@exemplo\.com\.br/.test(v))+' e-mail cita a competência e copia a empresa')}
await p.fill('#trPrazo','2026-12-05');await p.click('#trPrazoSave');await expect('prazo combinado','#trFormal',/Prazo combinado: 05\/12\/2026/);
await p.click('#docBody button:has-text("Acompanhar") >> nth=0');await p.selectOption('#ddMov','Cobrança feita ao contador anterior');await p.fill('#ddMovNote','Cobrei o escritório anterior por e-mail');await p.click('#ddMovSave');
await expect('cobrança registrada no documento','#ddBody',/Cobrança feita ao contador anterior · Cobrei o escritório anterior/);await p.keyboard.press('Escape');
await p.click('#docBody button:has-text("Registrar recebimento")');await expect('documento recebido','#trSent',/1\/7 enviados/);
await menu('mapa');await p.click('#mapRows tr:first-child button:has-text("Revisar")');
await p.click('#publishMap');await expect('mapa espera 1 dia para os dados','#mapMsg',/dados ainda estão subindo/);
await p.click('#mapLoad');await p.click('#publishMap');await expect('publicar só depois do Sallin','#mapMsg',/depois da aprovação do Sallin/);
await p.click('#mapToSallin');await p.fill('#sallinNotes','Atenção ao ICMS da filial');await p.click('#sallinApprove');await expect('considerações do Sallin','#mapFlow',/Considerações do Sallin: Atenção ao ICMS/);
await p.click('#mapIntranet');await expect('publicado na Intranet','#mapPipe',/Publicado na Intranet/);
await p.click('#publishMap');await expect('publicar versão','#mapMsg',/publicada aos setores/);
await p.click('#publishMap');await expect('publicar 2x não duplica','#mapMsg',/Nada foi reenviado/);
await p.click('#mapAcceptJump');await (await p.$$('#mapAcceptList .chip'))[0].click();await expect('aceite por setor','#mapAcceptCount',/1\/7/);
await p.keyboard.press('Escape');await p.click('#acceptAreas');await expect('aceites completos liberam','#mapMsg',/liberado a todos/);
await p.click('#acceptAreas');await expect('notificação não se repete','#mapMsg',/Nenhuma notificação foi reenviada/);
await shot('mapa-ficha');
// 5. Treinamento e Checklist de Permissões
await menu('jornada');await p.click('#rows tr:first-child button.co');await p.click('#coSheetOpen');
await p.fill('#cbEspera','Receber o balancete até o dia 20');await p.click('#welcomeDone');await expect('3 combinados das boas-vindas','#meetBody',/3 combinados registrados.*balancete até o dia 20/);
await p.click('#mk_4');
await expect('acessos só depois do treinamento','#acsBody',/Libera depois do treinamento/);
await p.click('#tnSchedule');await p.fill('#tnTips','Boa conexão; teste o fone; use computador.');await p.click('#tnInvite');await expect('convite do treinamento','#trainBody',/Convite enviado em .* para ana\.souza@exemplo\.com\.br/);
await expect('data do treinamento','#trainBody',/Treinamento marcado para 28\/11\/2026 às 15h/);
await p.click('#tnDone');
await p.click('#acsSend');await expect('link do formulário enviado','#acsBody',/Enviado em .* para Ana Souza/);
await p.click('#acsOpenClient');await p.click('#cfSend');await expect('validação do formulário','#cfErr',/informe o nome/);
await p.click('text=Preencher exemplo (demonstração)');await p.click('#cfSend');await expect('protocolo gerado','#cfBody',/Protocolo ACE-2026-\d{6}/);
await p.click('.cf-close');
await menu('formularios');await expect('formulário recebido no painel','#fmRows',/Empresa Teste Ltda.*Checklist de Permissões.*Recebido/);
await p.click('#fmPrevAcs');await expect('prévia do e-mail do Checklist','#cfBody',/Checklist de Permissões · Empresa Teste Ltda/);await p.click('#ceOpen');await expect('formulário no visual do Cadastro de Acessos','#cfBody',/Vamos organizar os acessos.*Empresa identificada.*Quem utilizará as plataformas/);await p.click('.cf-close');
await p.click('#fmRows tr:has-text("Empresa Teste"):has-text("Checklist de Permissões") button:has-text("Conferir")');
await p.click('#acsCheck');await p.fill('#acsAdjust','Falta o telefone da Carla');await p.click('#acsAdjustBtn');
await p.click('#acsOpenClient');await expect('formulário reabre com o ajuste','#cfBody',/pediu um ajuste/);await p.click('#cfSend');await p.click('.cf-close');
await p.click('#acsCheck');await p.click('#acsCreated');await p.click('#acsGuided');await p.click('#acsConclude');await expect('acessos concluídos','#acsStatus',/Concluído/);
await p.click('#acsOpenClient');await expect('link encerrado depois de concluir','#cfBody',/Este link foi encerrado/);await p.click('.cf-close');

// 6. Acompanhamento e Diário
await menu('acompanhar');await expect('1ª revisão pela competência','#firstReview',/competência 12\/2026.*fim de janeiro ou início de fevereiro/);
await p.click('#saveDecision');await expect('decisão só depois do 3º ciclo','#decisionMsg',/só fica liberada/);
await expect('janela "revisar entre" pela competência','#acRevs',/revisar entre 25\/01\/2027 e 05\/02\/2027/);
await p.click('#rvProp0_1');await expect('horário proposto dentro da janela (pré-agendado)','#acRevs',/Pré-agendado/);
await expect('barra de 45 minutos por setor','#acRevs',/45 de 45 min/);
await p.click('#rvPedir_1');await expect('pedido aos gestores pelo Radar','#toast',/Caio Reis \(Contábil\)/);
await expect('status automático: aguardando confirmação interna','#acRevs',/Aguardando confirmação interna/);
await p.click('#acRevs button:has-text("Ver como o gestor vê") >> nth=0');await expect('aviso fixo para o gestor','#cienteDialog',/você pode participar\?.*Para se preparar/);await p.click('#avPosso');
await p.click('#acRevs button:has-text("Ver como o gestor vê") >> nth=1');await p.click('#avSug');await p.fill('#avHora','15:00');await p.click('#avSug');
await expect('sugestão de outro horário para o Sucesso do Cliente decidir','#acRevs',/Sugeriu .* às 15:00/);
await p.click('#rvAceitar_1_0_Fiscal');await expect('aceitar a sugestão pede de novo aos outros','#toast',/pediu a confirmação de novo/);
await menu('confirmacoes');await expect('Minhas confirmações do gestor (Caio Reis)','#confList',/aguardando sua resposta.*Empresa Teste Ltda/);
await p.click('#confList article:has-text("Empresa Teste Ltda") button:has-text("Responder")');await p.fill('#avMin','20');await p.click('#avPosso');
await expect('passou de 45 min avisa para ajustar','#confList',/50 de 45 min/);
await menu('acompanhar');await p.click('#rvMin_1_0_Contábil');await p.fill('#rvMin_1_0_Contábil','15');await p.press('#rvMin_1_0_Contábil','Tab');
await p.click('#acRevs button:has-text("Ver como o gestor vê") >> nth=0');await p.click('#avPosso');
await expect('todos confirmaram: revisão agendada','#acRevs',/Revisão agendada/);
await p.click('#rvConvite_1');await expect('convite ao cliente só depois de todos','#acRevs',/Em preparação/);
await p.click('#rvAta_1');await expect('ata resumida pela skill','#acRevs',/Ata: /);
await p.click('#rvFeita_1');await expect('revisão realizada com pendências','#acRevs',/Aguardando pendências pós-revisão/);
await p.click('#rvPendOk_1');await p.click('#rvConcluir_1');await expect('concluir o 1º ciclo libera o 2º','#toast',/2º ciclo foi liberado/);
await p.click('#rvFeita_2');await p.click('#rvConcluir_2');await p.click('#rvFeita_3');await p.click('#rvConcluir_3');await expect('3 ciclos concluídos','#toast',/registre a decisão/);
await menu('onboarding');await p.click('[data-otab=revisoes]');await expect('painel de revisões','#obRev',/Empresas em ciclo.*Etapas da jornada/);
await p.click('[data-revtab=quadro]');await expect('quadro de 5 colunas','#obRev',/A contatar.*Em andamento.*Agendada.*Realizada.*Bloqueada.*Empresa Teste Ltda/);
await p.click('[data-otab=fluxo]');await expect('Fluxo de Atividades de todos os clientes','#fichaView',/Fluxo de Atividades.*Prazo.*Atualizado em/);
await p.click('#flCampo_setor');await expect('agrupar por campo','#fichaView',/Agrupado por Setor/);
await p.click('[data-otab=cascata]');await expect('Cascata: matriz de % por etapa','#fichaView',/Visão em Cascata.*Backoffice.*Fechamento.*Empresa Teste Ltda/);
await p.click('[data-otab=etapas]');await expect('Etapas: 3 modelos, Simplificado inativo','#fichaView',/Onboarding Padrão.*Onboarding Operação Outsourcing.*Onboarding Simplificado.*Inativo/);
await p.click('[data-otab=grupos]');await expect('Grupos sem repetição','#fichaView',/Ordem.*Etapa.*Setor.*Célula/);
await p.click('[data-otab=ativ]');await expect('Treinamento ligado à data da ficha','#fichaView',/Lê a data do treinamento da ficha/);
await menu('diario');await expect('Diário com indicadores do Radar','#diaKpis',/Em aberto.*Em tratativa.*Em acompanhamento.*Resolvidas \(mês\).*Categoria top/);
await p.click('#diaNovo');await p.selectOption('#dfEmpresa','0');await p.fill('#dfTitulo','Dificuldade no Portal');await p.fill('#dfDesc','Cliente não consegue enviar notas pelo Portal.');await p.click('#diaSalvar');
await expect('novo registro entra como Aberta, com autor e área','#diaryList',/Dificuldade no Portal.*registrado por Vanessa \(demonstração\) \(Sucesso do Cliente\)/);
await p.click('#diaryList article:has-text("Dificuldade no Portal") button:has-text("Operações assume")');await expect('Operações assume: em tratativa','#diaryList',/Em tratativa/);
await p.click('#diaryList article:has-text("Dificuldade no Portal") button:has-text("Registrar retorno")');await p.click('#diaryList article:has-text("Dificuldade no Portal") button:has-text("Salvar retorno")');
await expect('retorno de Operações visível para a Nicole','#diaryList',/Retorno: Cliente orientado.*visível para a Nicole/);
await p.click('#dia_kanban');await expect('Diário em Kanban','#diaryList',/Aberta \(\d+\).*Em tratativa \(\d+\).*Em acompanhamento \(\d+\).*Resolvida/);await p.click('#dia_lista');
await menu('acompanhar');await p.click('#saveDecision');await expect('decisão registrada','#decisionMsg',/encerrado/);
await p.click('#nps_onboarding');await p.click('#npsSim_onboarding');await expect('pesquisa NPS do onboarding','#acBastao',/Nota 9/);
await p.click('#bastaoOk');await expect('passagem de bastão: carteira ativa','#toast',/carteira ativa/);
await expect('trilha da jornada completa','#acTrail',/Carteira ativa/);
// 7. Offboarding (do painel de offboarding)
await menu('offboarding');await expect('visão geral do offboarding','#offView',/Saídas registradas/);
await p.click('[data-offtab=saidas]');await p.click('#offExport');await expect('exportar saídas para Excel','#toast',/exportada/);await p.click('[data-offtab=geral]');
await p.click('[data-offtab=kanban]');await expect('kanban por status','#offView',/Em transição contábil \(1\)/);
await p.click('#offNew');await p.fill('#onCompany','12.345.678/0001-90');await p.click('#onCreate');await expect('Cartão de Saída aberto pela busca do CNPJ','#offFicha',/Cartão de Saída.*Em negociação/);
await p.fill('#srNome','Ana Souza');await p.selectOption('#srCanal','WhatsApp');await p.selectOption('#srMotivo','Custo do serviço');await p.click('#srSave');await expect('solicitação registrada (histórico e Diário)','#toast',/Diário do Cliente/);
await p.click('#sk1Run');await p.waitForSelector('#sk1Confirm');await expect('skill preenche o cartão com a origem de cada campo','#cartaoCard',/RECEITA.*ATHENAS/);
await expect('skill puxa o e-mail do sócio dos Contatos (já corrigido no cartão do Comercial)','#cartaoCard',/E-mail do sócio que assina\s*CONTATOS/);
await p.click('#sk1Confirm');await expect('cartão confirmado','#toast',/Cartão confirmado/);
await p.click('#sk1GoDist');await expect('modelo sugerido pelas regras do guia','.sug-box',/Modelo 2.*60 dias/);
await p.click('#dtModeloOk');await p.click('#dtGerar');await expect('distrato em A4 sem campo amarelo','#dpSide',/página\(s\).*Nenhum campo em amarelo/);await p.click('#dpClose');
log.push(res(await p.$eval('#dtEnviar',x=>x.disabled))+' envio bloqueado antes da conferência e da validação da Vanessa');
await p.click('#dtGestao');await p.check('#dtPaginas');await p.click('#dtEnviar');await expect('enviado para assinatura com a Vanessa em cópia','#toast',/Vanessa em cópia/);
await p.click('#dtAssinado');await expect('distrato assinado leva à transição contábil','#offFicha',/Em transição contábil/);
await p.click('[data-offsub=checklist]');await expect('checklist marcado pelas skills','#offFicha',/Preencher e confirmar o Cartão de Saída.*concluído em/);
await expect('Cartão de Saída: 7 marcos','#offFicha',/Retenção.*Confirmação.*Condição e datas.*Validação Vanessa.*Distrato.*Comunicação e transição.*Baixas e acompanhamento/);
await expect('prazos por setor com contagem','#offFicha',/Societário · até a saída.*(Faltam|Vence|Vencido).*Contábil · \+60 dias/);
await expect('baixa em sistemas e Athenas 3000 por competência','#offFicha',/Athenas 3000 · data de saída: pendente · lembrete .*integração futura/);
await expect('encerramento definitivo calculado','#offFicha',/Encerramento definitivo: 12\/20\d\d/);
await p.click('#offMk_6');
await p.click('#offFicha button:has-text("Avisar gestores pelo Radar")');await expect('aviso aos gestores pelo Radar','#toast',/Aviso enviado pelo Radar/);
await p.click('#offFicha button:has-text("Ver transição de saída")');await expect('transição de saída criada sozinha','#trKind',/Saída • Aberto/);
await p.click('#docBody button:has-text("Acompanhar") >> nth=0');
await p.selectOption('#ddMov','Cobrança feita ao setor');await p.fill('#ddMovNote','Cobrei o Fiscal');await p.click('#ddMovSave');await expect('cobrança interna','#ddSt',/Aguardando setor/);
await p.selectOption('#ddMov','Situação informada à nova contabilidade');await p.fill('#ddMovNote','Informei que sai até 30/11');await p.click('#ddMovSave');
await p.selectOption('#ddSt','Concluído');await p.click('#ddBody button:has-text("Salvar alterações")');await expect('concluir exige comprovante','#ddMsg',/comprovante/);
await p.keyboard.press('Escape');
for(let n=0;n<4;n++){await p.click('#docBody button:has-text("Acompanhar") >> nth='+n);await p.fill('#ddSent','2026-11-30');await p.fill('#ddEvidence','E-mail à nova contabilidade de 30/11');await p.selectOption('#ddSt','Concluído');await p.click('#ddBody button:has-text("Salvar alterações")');await p.keyboard.press('Escape')}
await expect('entregas concluídas','#trSent',/4\/4 enviados/);
await menu('offboarding');await p.click('[data-offtab=kanban]');await expect('saída concluída sozinha','#offView',/Concluído \(2\)/);
await p.click('#offboarding button:has-text("Transições de saída")');await expect('atalho do Offboarding filtra Saída','#trRows',/Saída/);
// Skills com grupo, filial baixada e divergência (Aurora)
await menu('offboarding');await p.evaluate(()=>{offSub='dados';openOffFicha(companies.find(c=>c.name.startsWith('Aurora')))});
await p.click('#sk1Run');await p.waitForSelector('#sk1Confirm');
log.push(res(await p.$eval('#sk1Confirm',x=>x.disabled))+' divergência Radar × Receita bloqueia a confirmação');
await p.click('#dv_end_receita');await expect('filial baixada fica de fora','#cartaoCard',/Baixada · fica de fora/);
await p.click('#sk1Confirm');await p.click('#sk1GoDist');await p.click('#dtModeloOk');await p.click('#dtGerar');await expect('um distrato para o grupo','#dpSide',/4 contratante\(s\): um distrato para o grupo/);await p.click('#dpClose');
await expect('pendência para Operações corrigir o cadastro','#offFicha',/Vai sair|Gerar nova versão/);
// Dashboard: bloco Hoje
await menu('jornada');await expect('bloco Hoje gerado pelo estado','#jdHoje',/Hoje · .*a fazer.*feitos hoje/);
await p.click('#hojeResumo');{const v=await p.inputValue('#mdBody textarea');log.push(res(/Feito hoje.*Passa para amanhã/s.test(v))+' resumo do fim do dia (feito hoje e passa para amanhã)')}await p.keyboard.press('Escape');
// Dashboard: quem está com a bola
await menu('jornada');await p.selectOption('#bolaFilter','Cliente');await expect('filtro aguardando o cliente','#rows',/aguardando o cliente/);await p.selectOption('#bolaFilter','');
// Dashboard: painel e roteiro da empresa
await menu('jornada');await p.click('.attn-row');await expect('roteiro da empresa no painel','#coSheetSteps',/Feito/);await p.keyboard.press('Escape');
// final
await menu('jornada');await say('roteiro','#rotCount');await say('jornada','#rows tr:first-child');
await p.reload();await p.waitForTimeout(300);await expect('estado guardado após recarregar','#rotCount',/9\/9/);
await shot('jornada-final');
}catch(e){interrompido=e}finally{
 log.push('erros JS: '+errs.length+(errs.length?' '+errs.join(' | '):''));
 if(interrompido)log.push('FALHA execução interrompida depois de "'+etapa+'": '+String(interrompido.message||interrompido).split('\n')[0]);
 if(feitas!==ESPERADO)log.push('FALHA total de verificações diferente do previsto: '+feitas+' feitas, '+ESPERADO+' previstas');
 const aprovado=!falhas&&!errs.length&&!interrompido&&feitas===ESPERADO;
 log.push('RESULTADO: '+(aprovado?'APROVADO':'REPROVADO')+' ('+(feitas-falhas)+' de '+ESPERADO+' verificações OK · '+falhas+' falha(s) · '+errs.length+' erro(s) de JavaScript'+(interrompido?' · execução interrompida':'')+')');
 try{fs.writeFileSync(`${out}/log.txt`,log.join('\n')+'\n')}catch(e){}
 console.log(log.join('\n'));
 if(b)await b.close().catch(()=>{});
 process.exitCode=aprovado?0:1;
}})();

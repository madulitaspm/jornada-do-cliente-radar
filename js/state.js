/* =========================================================================
   state.js · dados fictícios + estado único + regras derivadas
   Toda tela lê daqui e toda ação grava aqui. Para trocar pela API do Radar,
   substituir a geração de `companies` e as funções save/load, sem mexer nas telas.
   ========================================================================= */
const get=id=>document.getElementById(id);
const names=['Jardim do Vale','Horizonte Serviços','Vila Nova Comércio','Serra Azul','Cedro Logística','Pátio Criativo','Rio Claro','Estação Norte'];
const cells=['Smart','Agile','Outsourcing'];
const owners=['Operações','Nicole','Áreas técnicas'];
const SALLIN=['Aguardando validação do Sallin','Em ajuste','Validado pelo Sallin'];
const ACC=[
 {t:'Treinamento realizado',d:'Operações treina o cliente e envia o link do Checklist de Permissões, vinculado à empresa e ao contato autorizado.'},
 {t:'Checklist de Permissões devolvido',d:'O Radar cria a tarefa na fila de Operações. O responsável pelo envio de documentos é obrigatório.'},
 {t:'Acessos criados',d:'Operações confere usuários e permissões no Athenas Online, Agidesk e Portal do Cliente, conforme aplicável.'},
 {t:'Orientações enviadas',d:'Orientações de acesso ao contato autorizado, pelo canal oficial, com o mecanismo de primeiro acesso de cada plataforma.'}
];
/* Setores que aprovam o Mapa. cellBound = o setor é por célula (ex.: "Contábil Smart"). Aprovadores fictícios. */
const SECTORS=[
 {n:'Contábil',cellBound:true,ap:['Bruna Lima','Caio Reis']},
 {n:'Controladoria',ap:['Diego Matos','Elisa Prado']},
 {n:'DP',cellBound:true,ap:['Fábio Nunes','Gisele Rocha']},
 {n:'Financeiro',ap:['Hugo Alves','Iara Costa']},
 {n:'Fiscal',cellBound:true,ap:['João Pires','Karen Dias']},
 {n:'Societário',ap:['Lucas Melo','Marta Sá']},
 {n:'Sucesso do Cliente',ap:['Nicole','Otávio Lins']}
];
const mapAreas=SECTORS.map(s=>s.n);
/* Checklist de documentos da Transição de Entrada (itens de exemplo). req = obrigatório; due = dias após a entrada. */
const DOCS=[
 {sector:'Contábil',item:'Último balanço ou balancete fechado',req:true,due:5},
 {sector:'Contábil',item:'Razões do período corrente',req:false,due:10},
 {sector:'Fiscal',item:'Livros fiscais e apurações dos últimos 12 meses',req:true,due:10},
 {sector:'Fiscal',item:'Relatório das retenções',req:false,due:10},
 {sector:'DP',item:'Última folha de pagamento',req:true,due:5},
 {sector:'DP',item:'Fichas de registro dos funcionários',req:true,due:10},
 {sector:'Societário',item:'Contrato social e alterações',req:true,due:5}
];
const SECTOR_ABBR={'Contábil':'CTB','Fiscal':'FSC','DP':'DP','Societário':'SOC'};
const SERVICES_LABEL={'Todos':'Contábil, Fiscal e DP','Somente Fiscal':'Fiscal','Contábil e Fiscal':'Contábil e Fiscal'};
const today=()=>new Date().toLocaleDateString('pt-BR');
const nowStamp=()=>new Date().toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});

function addDays(ddmmyyyy,n){const d=parseDate(ddmmyyyy);if(!d)return '';d.setDate(d.getDate()+n);return fmt(d)}
function sortKey(d){return (d||'').split('/').reverse().join('')}
function parseDate(str){const m=/(\d{2})\/(\d{2})\/(\d{4})/.exec(str||'');return m?new Date(+m[3],+m[2]-1,+m[1]):null}
const fmt=d=>d.toLocaleDateString('pt-BR');
const toISO=s=>{const d=parseDate(s);return d?d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'):''};
const fromISO=s=>{const m=/(\d{4})-(\d{2})-(\d{2})/.exec(s||'');return m?m[3]+'/'+m[2]+'/'+m[1]:''};

const companies=Array.from({length:32},(_,i)=>{
 const cell=cells[i%3], direct=cell==='Smart';
 const done0=i%4===3, prior=i%4!==0;
 const t=['Pendente','Em conferência','Concluída'][i%3];
 const entry=i%9===5?'':(i<12?'01/12/2026':i<24?'01/11/2026':'01/10/2026');
 const c={idx:i,code:'IMP-'+String(i+1).padStart(4,'0'),nr:String(24200+i*7),
  name:names[i%8]+(i<8?'':i<16?' II':i<24?' III':' IV'),cnpj:'00.000.'+String(i+1).padStart(3,'0')+'/0001-00',
  group:i===0||i===8?'Grupo Jardim do Vale':'',cell,owner:owners[i%3],
  services:i%5===2?'Somente Fiscal':i%7===3?'Contábil e Fiscal':'Todos',
  entry,created:i<24?'1'+(i%9)+'/11/2026':'2'+(i%8)+'/10/2026',
  date:i%4===1?'':'26/11/2026 às 10h',prior,deadline:['20/11/2026','26/11/2026','02/12/2026','28/11/2026'][i%4],
  quest:i%6!==1,lastTouch:['24/11/2026','21/11/2026','20/11/2026','05/11/2026','23/11/2026'][i%5],
  confirmed:i%5!==4,failOnce:i%7===6,
  acc:done0?4:i%5>3?3:i%5, accLog:[],docOwner:i%5>=2?'Contato autorizado':'',
  welcomeDone:i%2===0&&i%4!==1, route:cell, cardIssue:'', cardOpened:false,diary:[],decisionSaved:false,
  trStatus:'Aberto',trObs:[],trHist:[],prevAcc:{name:'Escritório Anterior '+(i+1),mail:'contato@anterior'+(i+1)+'.com.br',phone:'(51) 3000-00'+String(i).padStart(2,'0')},
  taskSt:{},off:null,
  map:{sallin:direct||done0?SALLIN[2]:SALLIN[i%3],pub:false,version:1,partial:[],approvedBy:{},accept:false,notified:false,history:[]}
 };
 c.anchor=c.created;
 const m=c.map;
 if(done0){m.pub=true;m.partial=[...mapAreas];m.accept=true;m.notified=true}
 else if(c.confirmed&&m.sallin===SALLIN[2]&&i%4===2){m.pub=true;m.partial=[...mapAreas];m.accept=true;m.notified=true}
 else if(c.confirmed&&m.sallin===SALLIN[2]&&i%3!==0){m.pub=true;m.partial=mapAreas.slice(0,(i*3)%7)}
 if(m.pub){m.pubDate=c.created;m.pubBy='Operações'}
 m.partial.forEach((a,k)=>m.approvedBy[a]=SECTORS.find(s=>s.n===a).ap[k%2]);
 c.docs=DOCS.map((d,k)=>({...d,st:t==='Concluída'||done0?'Conferido':t==='Em conferência'&&k%3===0?'Recebido':'Pendente',files:[]}));
 c.docs.forEach(d=>{if(d.st!=='Pendente')d.files=['documento-'+SECTOR_ABBR[d.sector].toLowerCase()+'.pdf']});
 if(c.docs.every(d=>d.st==='Conferido')) c.trStatus='Concluído';
 c.hist=c.date?['Agendada: '+c.date]:[];
 for(let k=0;k<c.acc;k++) c.accLog.push('registro anterior');
 return c;
});
companies[27].cell='';companies[27].route='Smart';   /* um caso "sem célula", como no Radar */

/* ---- clientes antigos da carteira ativa (exemplos de saída) ---- */
const OLD_CLIENTS=[
 ['Aurora Têxtil Ltda','Smart','Todos'],['Bela Vista Alimentos Ltda','Agile','Todos'],['Cais do Porto Serviços Ltda','Outsourcing','Contábil e Fiscal'],
 ['Delta Engenharia Ltda','Smart','Todos'],['Estrela Guia Transportes Ltda','Agile','Somente Fiscal'],['Farol Norte Comércio Ltda','Smart','Todos'],
 ['Girassol Papelaria Ltda','Smart','Todos']
];
OLD_CLIENTS.forEach(([name,cell,services],k)=>{
 const i=companies.length,base=JSON.parse(JSON.stringify(companies[3]));
 Object.assign(base,{idx:i,code:'CLI-0'+(812+k*37),nr:String(18000+k*91),name,cnpj:'00.111.'+String(200+k)+'/0001-'+String(10+k),cell,route:cell,services,group:k===3?'Grupo Delta':'',
  entry:'01/0'+(3+k)+'/2025',created:'1'+k+'/0'+(2+k)+'/2025',anchor:'1'+k+'/0'+(2+k)+'/2025',prior:false,deadline:'15/12/2026',quest:true,lastTouch:'23/11/2026',
  date:'1'+k+'/0'+(3+k)+'/2025 às 10h',welcomeDone:true,owner:'Nicole',hist:[],diary:[],acc:4,trStatus:'Concluído',antigo:true,desde:String(2016+k)});
 if(k===0) base.diary.push({tipo:'Reclamação',desc:'Cliente há mais de 8 anos de Contplan, reclamando de erro na guia de ISS de outubro. Operações vai revisar e retornar.',date:'21/11/2026',back:'',autor:'Nicole',area:'Sucesso do Cliente',origem:'Manual',status:'Aberta'});
 base.docs.forEach(d=>{d.st='Conferido'});
 companies.push(base);
});

/* ---- empresas em acompanhamento (exemplos fictícios para o quadro de revisões: entradas de meses anteriores) ---- */
[['Bosque Verde Alimentos Ltda','Agile','Todos','','01/08/2026'],['Canela Fina Cosméticos Ltda','Outsourcing','Todos','','01/09/2026'],
 ['Dunas Turismo Ltda','Agile','Contábil e Fiscal','Grupo Dunas','01/07/2026'],['Dunas Receptivo Ltda','Agile','Contábil e Fiscal','Grupo Dunas','01/07/2026'],
 ['Ecoar Engenharia Ltda','Outsourcing','Todos','','01/10/2026']].forEach(([name,cell,services,group,entry],k)=>{
 const i=companies.length,base=JSON.parse(JSON.stringify(companies[3])),e=parseDate(entry),dd=n=>fmt(new Date(e.getTime()+n*864e5));
 Object.assign(base,{idx:i,code:'IMP-0'+(780+k*13),nr:String(23100+k*57),name,cnpj:'00.222.'+String(300+k)+'/0001-'+String(20+k),cell,route:cell,services,group,
  entry,created:dd(-14),anchor:dd(-14),date:dd(6)+' às 10h',prior:false,deadline:'05/12/2026',train:{date:dd(9)+' às 15h',link:'',inviteSentAt:dd(7),inviteTo:'ana.souza@exemplo.com.br',tips:'',done:true,lembretes:0,hist:[]},quest:true,welcomeDone:true,owner:'Nicole',lastTouch:'24/11/2026',acc:4,confirmed:true,
  hist:[],diary:[],antigo:false,trStatus:'Concluído',map:Object.assign(base.map,{pub:true,accept:true,version:1,partial:[...mapAreas],notified:true})});
 base.docs.forEach(d=>{d.st='Conferido'});companies.push(base);
});

/* ---- Offboarding (do painel de offboarding da Maria Eduarda, sem depender de uma pessoa: responsáveis são papéis) ---- */
const OFF_STATUS=['Em negociação','Saída confirmada','Em offboarding','Em transição contábil','Cliente retido','Concluído'];
const OFF_ATIVOS=['Em negociação','Saída confirmada','Em offboarding','Em transição contábil'];
const OFF_ASSIN=['Distrato não enviado','Aguardando assinatura','Falta assinatura do sócio','Falta assinatura da Contplan (gestão)','Concluído'];
const OFF_REASONS=['Mudança para outro escritório','Encerramento da empresa','Custo do serviço','Insatisfação com o atendimento','Incorporação ao grupo de outro cliente','Inadimplência','Outro'];
/* motivo em até 3 palavras, para o registro do motivo (guia do distrato, item 9) */
const MOTIVO_CURTO={'Mudança para outro escritório':'MUDANÇA DE ESCRITÓRIO','Encerramento da empresa':'ENCERRAMENTO DA EMPRESA','Custo do serviço':'CUSTO DO SERVIÇO','Insatisfação com o atendimento':'INSATISFAÇÃO COM ATENDIMENTO','Incorporação ao grupo de outro cliente':'INCORPORAÇÃO A GRUPO','Inadimplência':'INADIMPLÊNCIA','Outro':'OUTRO'};
const OFF_TIPOS=['Encerramento do contrato','Retirada de um serviço'];
const OFF_CANAIS=['E-mail','WhatsApp','Reunião','Telefone','Carta','Agidesk'];
/* checklist operacional: [chave, etapa, responsável (papel), fase] */
const OFF_STEPS=[
 ['tratativa','Contato, negociação e tentativa de retenção','Sucesso do Cliente','Retenção'],
 ['dados','Preencher e confirmar o Cartão de Saída (skill: cadastro, Receita, grupo e datas)','Sucesso do Cliente','Confirmação'],
 ['atd','Abrir ou confirmar o atendimento (ATD) no Agidesk','Sucesso do Cliente','Confirmação'],
 ['condicao','Condição e datas: aviso prévio, multa (decisão registrada), data de saída e última competência','Sucesso do Cliente','Condição e datas'],
 ['gestao','Validar a saída e as condições com a Vanessa (etapa própria, diferente da ciência dos gestores)','Vanessa · Gestão de Sucesso do Cliente','Validação Vanessa'],
 ['modelo','Confirmar o modelo do distrato (a skill sugere pelas regras)','Sucesso do Cliente','Distrato'],
 ['distrato','Gerar e conferir o distrato (skill; conferência final)','Sucesso do Cliente','Distrato'],
 ['envio','Enviar o distrato para assinatura (Idea Signer, Vanessa em cópia)','Sucesso do Cliente','Distrato'],
 ['assinado','Confirmar o distrato assinado','Cliente · Sucesso do Cliente','Distrato'],
 ['radar','Criar a transição de saída no Radar e copiar o link','Radar (automático)','Comunicação e transição'],
 ['comunicacao','Comunicar o cliente pelo Agidesk com o link e os prazos','Sucesso do Cliente','Comunicação e transição'],
 ['mapa','Enviar o Mapa de Saída pelo Radar (aviso fixo aos gestores, no lugar do Agidesk)','Sucesso do Cliente','Comunicação e transição'],
 ['ciencia','Ciência dos gestores e supervisores pelo aviso (ciência, não autorização)','Gestores e supervisores','Comunicação e transição'],
 ['intranet','Registrar a saída na Intranet','Sucesso do Cliente','Baixas e acompanhamento'],
 ['tarefa','Atualizar para "Em processo de rescisão" no Tareffa (com a data do encerramento definitivo)','Sucesso do Cliente','Baixas e acompanhamento'],
 ['athenas','Registrar a data de saída no Athenas 3000 depois de fechada a última competência','Sucesso do Cliente','Baixas e acompanhamento'],
 ['fiscal','Entrega Fiscal concluída (vem da Transição contábil)','Fiscal','Baixas e acompanhamento'],
 ['societario','Entrega Societário concluída (vem da Transição contábil)','Societário','Baixas e acompanhamento'],
 ['dp','Entrega DP concluída (vem da Transição contábil)','DP','Baixas e acompanhamento'],
 ['contabil','Entrega Contábil concluída (vem da Transição contábil)','Contábil','Baixas e acompanhamento'],
 ['lucros','Encerrar o controle na Distribuição de Lucros (na última competência)','Operações','Baixas e acompanhamento'],
 ['portal','Inativar os usuários do Portal Cliente (depois das entregas)','Operações','Baixas e acompanhamento'],
 ['nps','Enviar a pesquisa de saída (NPS)','Sucesso do Cliente','Baixas e acompanhamento']
];
const OFF_ENTREGA={fiscal:'Fiscal',societario:'Societário',dp:'DP',contabil:'Contábil'};
/* prazos padrão de saída, em dias corridos a partir da data de saída (critério a validar) */
const EXIT_STD=[
 {sector:'Fiscal',item:'Documentação fiscal de transição',offset:0},
 {sector:'Societário',item:'Documentação societária de transição',offset:0},
 {sector:'DP',item:'Documentação de Departamento Pessoal',offset:20},
 {sector:'Contábil',item:'Documentação contábil de transição',offset:60}
];
const MEMBER_TYPES=['Pessoa Jurídica (CNPJ)','Filial (CNPJ)','Empregador Doméstico (CPF)','Pessoa Física (CPF)','Outro'];
const USUARIO='Vanessa (demonstração)';  /* no Radar: o usuário logado */
function offBlank(){return {status:'',atd:'',solicitacao:'',saida:'',saidaObs:'',motivo:'',aviso:'',validacao:'',responsavel:'Sucesso do Cliente',assinatura:'Distrato não enviado',proxima:'',obs:'',gestaoCopia:true,etapas:{},grupo:[],hist:[],procs:null,
 tipo:'Encerramento do contrato',servRet:{servico:'',item:''},
 solicitante:{nome:'',cargo:'',contato:'',canal:'',data:'',hora:'',evidencia:'',registradoPor:'',registradoEm:''},
 cartao:null,multa:{decisao:'',em:'',por:'',obs:''},distrato:{modelo:'',porque:'',troca:'',confirmadoEm:'',versoes:[],paginas:false,envio:null},skillLog:[],pendCadastro:[]}}
function offOf(c){if(!c.off||!('etapas' in c.off))c.off=offBlank();else{const b=offBlank();Object.keys(b).forEach(k=>{if(!(k in c.off))c.off[k]=b[k]})}return c.off}
const offDone=(c,k)=>Boolean(offOf(c).etapas[k]);
function offLog(c,acao,detalhe,anexo){offOf(c).hist.unshift({em:nowStamp(),acao,detalhe:detalhe||'',por:USUARIO,anexo:anexo||''})}

/* exemplos de saída nos clientes antigos */
[
 {k:0,status:'Em negociação',motivo:'Custo do serviço',solic:'18/11/2026',saida:'',steps:['tratativa']},
 {k:1,status:'Saída confirmada',motivo:'Mudança para outro escritório',solic:'03/11/2026',saida:'30/11/2026',steps:['tratativa','dados','atd','gestao','modelo'],assin:'Distrato não enviado'},
 {k:2,status:'Em offboarding',motivo:'Inadimplência',solic:'20/10/2026',saida:'20/11/2026',steps:['tratativa','dados','atd','gestao','modelo','distrato','envio'],assin:'Falta assinatura do sócio'},
 {k:3,status:'Em transição contábil',motivo:'Encerramento da empresa',solic:'01/10/2026',saida:'31/10/2026',steps:['tratativa','dados','atd','gestao','modelo','distrato','envio','assinado','comunicacao','mapa','ciencia','intranet'],assin:'Concluído',grupo:true},
 {k:4,status:'Cliente retido',motivo:'Custo do serviço',solic:'05/11/2026',saida:'',steps:['tratativa']},
 {k:5,status:'Concluído',motivo:'Insatisfação com o atendimento',solic:'01/08/2026',saida:'31/08/2026',steps:OFF_STEPS.map(s=>s[0]),assin:'Concluído'},
 {k:6,status:'Em negociação',motivo:'Custo do serviço',solic:'20/11/2026',saida:'',steps:['tratativa']}
].forEach(e=>{
 const c=companies[32+e.k],o=offBlank();
 Object.assign(o,{status:e.status,motivo:e.motivo,solicitacao:e.solic,saida:e.saida,assinatura:e.assin||'Distrato não enviado',atd:'ATD-'+(51200+e.k*17),aviso:'',validacao:e.steps.includes('gestao')?'Validado pela gestão':''});
 e.steps.forEach(k=>o.etapas[k]={em:'—',por:'registro anterior'});
 if(e.grupo) o.grupo=[{id:'m1',tipo:'Filial (CNPJ)',nome:'Delta Engenharia Ltda · Filial Canoas',doc:'00.111.203/0002-91',obs:''},{id:'m2',tipo:'Empregador Doméstico (CPF)',nome:'Roberto Delta (empregador doméstico)',doc:'000.000.000-00',obs:'Empregadora da funcionária doméstica do sócio'}];
 o.hist=[{em:e.solic+', 09:00',acao:'Saída registrada',detalhe:'Motivo: '+e.motivo,por:'Sucesso do Cliente',anexo:''}];
 c.off=o;
});


/* empresa de teste da demonstração: começa do zero */
Object.assign(companies[0],{name:'Empresa Teste Ltda',cnpj:'12.345.678/0001-90',code:'IMP-TESTE',nr:'24275',group:'',cell:'Agile',route:'Agile',owner:'Operações',
 services:'Todos',entry:'01/12/2026',created:'24/11/2026',anchor:'24/11/2026',
 date:'',prior:true,confirmed:false,failOnce:false,acc:0,accLog:[],docOwner:'',welcomeDone:false,hist:[],cardIssue:'open',deadline:'26/11/2026',quest:false,lastTouch:'24/11/2026',
 trStatus:'Aberto',trObs:[],trHist:[],prevAcc:{name:'Escritório Exemplo Contabilidade',mail:'atendimento@exemplo-contabil.com.br',phone:'(51) 3333-0000'},
 map:{sallin:SALLIN[0],pub:false,version:1,partial:[],approvedBy:{},accept:false,notified:false,history:[]}});
companies[0].docs.forEach(d=>{d.st='Pendente';d.files=[]});
const TEST=companies[0];

/* ---- Cartão do Comercial (o que o Comercial preenche no CRM ao abrir o prospect) ----
   Célula, serviços, grupo e contador anterior ficam nos campos da empresa (c.cell, c.services, c.group, c.prior):
   são os mesmos dados que vêm do CRM, guardados uma vez só. O resto fica em c.crm, em 6 blocos. */
const CRM_TIPOS={completa:'Empresa nova completa',enxuta:'Empresa nova enxuta',filial:'Nova filial de cliente',colaboradora:'Colaboradora da Contplan'};
const CRM_BLOCOS=[
 ['empresa','1. Empresa',['Situação cadastral','Natureza jurídica','Endereço','Filiais ativas']],
 ['contato','2. Contato principal',['Nome','Cargo','E-mail','Celular']],
 ['documentos','3. Documentos',['Cliente já enviou os documentos?','Contrato social','Cartão CNPJ','Certificado digital (e-CNPJ)','Último balancete']],
 ['cadastral','4. Questionário cadastral',['IRPF dos sócios pela Contplan','Participa de licitações','Segmento','Regime de apuração','Previsão de novas filiais','CNPJ fora de Porto Alegre','Sócios com acesso às plataformas','Expectativas','Contato · Diretoria','Contato · Financeiro','Contato · Fiscal','Contato · Contábil','Contato · Societário']],
 ['interno','5. Questionário interno',['Fatos relevantes','Nº de funcionários','Observações financeiras','E-mail do financeiro','Telefone do financeiro']],
 ['operacional','5. Questionário interno · Operacional',['Fonte / origem do cliente','Grupo pertence à Contplan?','Empresa constituída pela Contplan? (criada desde o início pela Contplan)','Terá reunião técnica?','Modalidade do contrato','ERP','Prazo do balancete','Terá book?','Prazo do book','Responsabilidade da DCTFWeb','Sistema próprio']],
 ['cobranca','6. Cobrança e contrato',['Tributação','Início dos trabalhos','Mensalidade total','Valor por matriz','Valor por filial','DP por vida','Folha de doméstica','Implantação','Vencimento dos honorários','13º','Sócio que assina','Contrato assinado','Serviços extras','Observações do comercial']],
 ['venda','7. Contexto da venda',['Motivo da contratação','Promessas feitas','Decisor']]
];
/* obrigatórios por tipo de cartão (proposta para validar) */
const CRM_OBRIG={
 completa:['Natureza jurídica','Endereço','Nome','E-mail','Celular','Regime de apuração','Expectativas','Motivo da contratação','Decisor','Fatos relevantes','ERP','Responsabilidade da DCTFWeb','Implantação','Contrato assinado'],
 enxuta:['ERP','Responsabilidade da DCTFWeb','Implantação'],
 filial:['Endereço','Situação cadastral'],
 colaboradora:['ERP','Responsabilidade da DCTFWeb','Implantação']
};
function buildCrm(c,tipo){
 const trib=['Simples Nacional','Lucro Presumido','Lucro Real'][c.idx%3];
 const blank=Object.fromEntries(CRM_BLOCOS.map(([k,,fs])=>[k,Object.fromEntries(fs.map(f=>[f,'']))]));
 const crm={tipo,mae:null,honorarios:'',enviados:[],...blank};
 if(tipo==='enxuta'||tipo==='colaboradora'){
  Object.assign(crm.operacional,{'ERP':c.idx%5===1?'.':'Domínio','Responsabilidade da DCTFWeb':'Contplan'});
  Object.assign(crm.cobranca,{'Implantação':c.idx%2?'R$ 2.000,00':'Sem implantação'});
  if(tipo==='colaboradora'){Object.assign(crm.operacional,{'Fonte / origem do cliente':'Colaboradora da Contplan','Modalidade do contrato':'Sem resposta','Prazo do balancete':'Anual','ERP':'Não usa'});crm.cobranca['Implantação']='Sem implantação'}
  return crm;
 }
 if(tipo==='filial'){
  Object.assign(crm.empresa,{'Situação cadastral':'Ativa','Endereço':'Av. das Indústrias, 900 · Canoas/RS'});
  Object.assign(crm.operacional,{'Fonte / origem do cliente':'Já é cliente, nova filial'});
  Object.assign(crm.cobranca,{'Valor por filial':'R$ 450,00'});
  return crm;
 }
 Object.assign(crm.empresa,{'Situação cadastral':'Ativa','Natureza jurídica':'206-2 · Sociedade Empresária Limitada','Endereço':'Rua das Flores, '+(100+c.idx)+' · Centro · Porto Alegre/RS','Filiais ativas':c.group?'1 filial ativa':'Nenhuma'});
 Object.assign(crm.contato,{'Nome':'Ana Souza','Cargo':'Sócia-administradora','E-mail':c.idx%4===2?'(51) 99999-00'+String(c.idx).padStart(2,'0'):'ana.souza@exemplo.com.br','Celular':'(51) 99999-00'+String(c.idx).padStart(2,'0')});
 Object.assign(crm.documentos,{'Cliente já enviou os documentos?':'Sim','Contrato social':'contrato-social.pdf','Cartão CNPJ':'cartao-cnpj.pdf','Certificado digital (e-CNPJ)':'pendente','Último balancete':c.prior?'balancete-10-2026.pdf':'N/A (sem contador anterior)'});
 Object.assign(crm.cadastral,{'IRPF dos sócios pela Contplan':'Sim, 2 sócios','Participa de licitações':'Não','Segmento':['Comércio varejista','Serviços','Indústria'][c.idx%3],'Regime de apuração':trib,'Previsão de novas filiais':'Não','CNPJ fora de Porto Alegre':'Não','Sócios com acesso às plataformas':'Ana Souza, Bruno Lima','Expectativas':c.idx%3===0?'Não informado':'Fechamento mensal em dia e relatórios para o banco','Contato · Diretoria':'Ana Souza','Contato · Financeiro':'Carla Dias · financeiro@exemplo.com.br','Contato · Fiscal':'Não informado','Contato · Contábil':'Não informado','Contato · Societário':'Ana Souza'});
 Object.assign(crm.interno,{'Fatos relevantes':c.idx%2?'Não informado':'Abre uma loja nova no 1º semestre de 2027','Nº de funcionários':String(8+c.idx%9),'Observações financeiras':'Paga por boleto','E-mail do financeiro':'financeiro@exemplo.com.br','Telefone do financeiro':'(51) 3222-0000'});
 Object.assign(crm.operacional,{'Fonte / origem do cliente':'Indicação de cliente','Grupo pertence à Contplan?':c.group?'Não':'—','Empresa constituída pela Contplan? (criada desde o início pela Contplan)':'Não','Terá reunião técnica?':'Sim','Modalidade do contrato':'Mensal','ERP':c.idx%5===1?'0':'Domínio','Prazo do balancete':'Até o dia 20','Terá book?':c.idx%2?'Não':'Sim','Prazo do book':c.idx%2?'—':'Até o dia 25','Responsabilidade da DCTFWeb':'Contplan','Sistema próprio':'Não'});
 Object.assign(crm.cobranca,{'Tributação':trib,'Início dos trabalhos':c.entry?c.entry.slice(3):'','Mensalidade total':'R$ 2.450,00','Valor por matriz':'R$ 1.800,00','Valor por filial':'—','DP por vida':'R$ 65,00','Folha de doméstica':'Não','Implantação':'R$ 2.000,00','Vencimento dos honorários':'Dia 10','13º':'Sim','Sócio que assina':'Ana Souza','Contrato assinado':'Sim','Serviços extras':'—','Observações do comercial':'Cliente pediu início em '+(c.entry?c.entry.slice(3):'dezembro')});
 Object.assign(crm.venda,{'Motivo da contratação':['Insatisfação com o escritório anterior','Crescimento da empresa','Indicação de outro cliente'][c.idx%3],'Promessas feitas':c.idx%2?'Balancete até o dia 20 de cada mês':'Atendimento por WhatsApp em horário comercial','Decisor':'Ana Souza (sócia-administradora)'});
 crm.honorarios='Pelos serviços contratados, a CONTRATANTE '+c.name.toUpperCase()+' pagará à Contplan o valor mensal de R$ 2.450,00, com vencimento no dia 10 de cada mês, e o valor de R$ 2.000,00 pela implantação.';
 crm.enviados=['contrato-social.pdf','cartao-cnpj.pdf'].concat(c.prior?['balancete-10-2026.pdf']:[]);
 return crm;
}
companies.forEach(c=>{c.crm=buildCrm(c,c.idx===2||c.idx===11?'enxuta':c.idx===5?'colaboradora':c.idx===8?'filial':'completa');
 /* reunião de boas-vindas: às vezes já vem agendada pelo Comercial no cartão */
 c.crm.boasVindas=c.idx%3===0&&c.date?c.date:'';});
/* nova filial (Jardim do Vale II) do grupo de Jardim do Vale IV, que já é cliente */
companies[24].group='Grupo Jardim do Vale';companies[8].crm.mae=24;
/* honorários citando outra empresa do grupo (cobrança da implantação feita na empresa-mãe) */
companies[24].crm.honorarios+=' A implantação da filial JARDIM DO VALE II será cobrada nesta empresa.';
/* Empresa Teste: cartão completo, com os problemas vistos no Radar real */
Object.assign(TEST.crm.contato,{'E-mail':'(51) 99999-0000'});
Object.assign(TEST.crm.operacional,{'ERP':'.'});
Object.assign(TEST.crm.cadastral,{'Expectativas':'Não informado'});
Object.assign(TEST.crm.interno,{'Fatos relevantes':'Não informado'});
TEST.crm.documentos['Último balancete']='pendente';

/* valor efetivo de um campo: nova filial herda da empresa-mãe o que não preencheu,
   só nos blocos de contatos, questionários e operacional (cobrança, documentos e dados da empresa são próprios) */
const CRM_HERDA=['contato','cadastral','interno','operacional'];
function crmGet(c,bloco,campo){
 const own=(c.crm[bloco]||{})[campo];
 if(c.crm.tipo==='filial'&&!own&&c.crm.mae!=null&&CRM_HERDA.includes(bloco)){const m=companies[c.crm.mae].crm[bloco][campo];if(m)return {v:m,herdado:true}}
 return {v:own||'',herdado:false};
}
const vazio=v=>!v||v==='Não informado'||v==='—';
/* problemas do cartão: obrigatórios vazios e dados inconsistentes */
function crmProblems(c){
 const p=[],tipo=c.crm.tipo,ob=CRM_OBRIG[tipo]||[];
 CRM_BLOCOS.forEach(([b,,fs])=>fs.forEach(f=>{if(ob.includes(f)&&vazio(crmGet(c,b,f).v))p.push({campo:f,motivo:'Obrigatório vazio'})}));
 const erp=crmGet(c,'operacional','ERP').v;
 if(['.','0'].includes(erp.trim()))p.push({campo:'ERP',motivo:'ERP inválido ("'+erp+'")'});
 const mail=crmGet(c,'contato','E-mail').v;
 if(mail&&!mail.includes('@'))p.push({campo:'E-mail',motivo:'Telefone ou texto no campo de e-mail'});
 if(c.crm.honorarios&&companies.some(o=>o!==c&&o.group&&o.group===c.group&&c.crm.honorarios.includes(o.name.toUpperCase())))p.push({campo:'Honorários',motivo:'Texto dos honorários cita outra empresa do grupo'});
 if(!c.prior&&/pendente/i.test(c.crm.documentos['Último balancete']||''))p.push({campo:'Último balancete',motivo:'Balancete pendente, mas o checklist indica N/A (sem contador anterior)'});
 return p;
}
/* particularidades: o que esta empresa tem que outra não tem (topo do cartão e da ficha) */
function particularidades(c){
 const g=(b,f)=>crmGet(c,b,f).v;
 const constituida=g('operacional','Empresa constituída pela Contplan? (criada desde o início pela Contplan)');
 return [
  ['Constituída pela Contplan',constituida||'Sem resposta'],
  ['Grupo',c.group||'Sem grupo'],
  ['Contador anterior',c.prior?'Sim':'Não'],
  ['Reunião técnica',g('operacional','Terá reunião técnica?')||'Sem resposta'],
  ['Book',g('operacional','Terá book?')==='Sim'?'Sim · '+g('operacional','Prazo do book'):(g('operacional','Terá book?')||'Sem resposta')],
  ['DCTFWeb',g('operacional','Responsabilidade da DCTFWeb')||'Sem resposta'],
  ['Célula',cellOf(c)],
  ['Implantação',g('cobranca','Implantação')||'Sem resposta'],
  ['ERP',g('operacional','ERP')||'Sem resposta'],
  ['Sistema próprio',g('operacional','Sistema próprio')||'Sem resposta']
 ];
}
let selected=TEST;
/* telas registram aqui o que fazer ao serem abertas (ver nav.js) */
const onShow={};

/* ---- persistência no navegador (só conveniência da demonstração) ---- */
const STORE_KEY='jornada-estado-v6';
/* configurações da demonstração (persistidas): duração padrão da revisão, dias úteis sem resposta, pessoa vista em "Minhas confirmações" */
const REV_CFG={duracao:45,semResposta:2,persona:'Caio Reis'};
function saveState(){try{localStorage.setItem(STORE_KEY,JSON.stringify({sel:selected.idx,companies,cfg:REV_CFG}))}catch(e){}}
function loadState(){
 try{
  const raw=localStorage.getItem(STORE_KEY);if(!raw)return;
  const data=JSON.parse(raw);
  if(!Array.isArray(data.companies)||data.companies.length!==companies.length)return;
  data.companies.forEach((s,i)=>Object.assign(companies[i],s));
  if(data.cfg)Object.assign(REV_CFG,data.cfg);
  selected=companies[data.sel]||TEST;
 }catch(e){}
}
function clearState(){try{localStorage.removeItem(STORE_KEY)}catch(e){}}
loadState();

/* ---- estado derivado ---- */
const implDone=c=>accLevel(c)>=4&&Boolean(c.date);
const cellOf=c=>c.cell||'Sem célula';
const docApplies=d=>d.st!=='N/A';
function transOf(c){
 if(!c.prior) return 'Não se aplica';
 if(c.trStatus==='Cancelado') return 'Cancelada';
 const ds=c.docs.filter(docApplies);
 if(ds.every(d=>d.st==='Conferido')) return 'Concluída';
 if(ds.some(d=>['Recebido','Conferido'].includes(d.st))) return 'Em conferência';
 return 'Pendente';
}
const sentCount=docs=>docs.filter(d=>['Recebido','Conferido','Enviado · conferir','Concluído'].includes(d.st)).length;
const resp=c=>c.date?c.owner:'Nicole';
const isDirect=c=>['Smart','Filial'].includes(c.route);
const mapReady=c=>isDirect(c)||c.map.sallin===SALLIN[2];
function meeting(c){return c.date||'A agendar'}
function mapPassed(m){return m.partial||[]}
function sectorLabel(s,c){return s.cellBound?s.n+(c.cell?' '+c.cell:''):s.n}
/* Mapa no Radar: Operações prepara → (Sallin, quando Agile/Outsourcing) → publica a versão aos setores → aceites → Liberada */
function mapLabel(c){
 const m=c.map;
 if(!c.confirmed) return 'Aguardando confirmação';
 if(m.accept) return 'Liberado v'+m.version;
 if(m.loaded===false) return 'Dados subindo (até '+m.loadAt+')';
 if(m.pub) return 'Aguardando aceites '+mapPassed(m).length+'/'+mapAreas.length;
 if(!mapReady(c)) return m.sallin;
 return 'Em preparação';
}
function mapStatus(c){const m=c.map;return m.accept?'Liberada':m.pub?'Aguardando':'Rascunho'}
const acompLabel=c=>{if(!implDone(c))return 'Não iniciado';const e=etapaJornada(c),it=cicloAtual(c);return e.k>=4?e.label:e.label+(it?' · '+it.st:'')};
function stage(c){
 if(implDone(c)) return 'Acompanhamento';
 if(!c.map.accept) return 'Mapa';
 if(c.prior&&transOf(c)!=='Concluída') return 'Transição';
 return 'Implantação';
}
function action(c){
 if(inOffboarding(c)) return 'Saída: '+offNext(c);
 if(!c.date) return 'Contatar cliente para marcar as boas-vindas';
 if(!c.confirmed) return 'Confirmar no Radar';
 if(!c.welcomeDone){const q=qstOf(c).st;
  if(!confirmedParticipants(c).length) return 'Convidar a equipe da reunião de boas-vindas';
  if(q==='Não enviado') return 'Enviar o questionário de boas-vindas';
  if(q==='Enviado') return 'Aguardar a resposta do questionário';
  if(q==='Respondido') return 'Disponibilizar o questionário às áreas';}
 const t=trainOf(c),a=acsOf(c);
 if(c.welcomeDone&&!t.date) return 'Contatar o cliente para marcar o treinamento';
 if(t.date&&!t.inviteSentAt) return 'Enviar o convite do treinamento';
 if(t.done&&a.st==='Sem link') return 'Enviar o link do Checklist de Permissões';
 if(['Recebido','Em conferência'].includes(a.st)&&!(a.createdAt&&a.guidedAt)) return 'Conferir acessos';
 const s=stage(c);
 if(s==='Mapa') return c.map.loaded===false?'Aguardar os dados do mapa (1 dia) e iniciar a transição':!mapReady(c)?(c.map.sallinSentAt?'Acompanhar a aprovação do Sallin':'Baixar o mapa e enviar ao Sallin'):!c.map.pub?(isDirect(c)?'Liberar o mapa para aprovação dos gestores':'Publicar na Intranet e liberar para os gestores'):'Cobrar aceites dos gestores e supervisores';
 if(s==='Transição') return 'Conferir documentos da transição';
 if(s==='Acompanhamento')return acaoRevisao(c);
 if(['Link enviado','Link aberto','Pendente de ajuste'].includes(acsOf(c).st)) return 'Aguardar o cliente preencher';
 return c.owner==='Nicole'?'Confirmar boas-vindas':'Conferir cadastro e acessos';
}
function implStatus(c){return implDone(c)?'Concluída':c.confirmed?'Em andamento':'Não confirmada'}
function dotFor(v){
 if(v==='Concluída'||v.startsWith('Liberado')) return 'ok';
 if(v==='Não se aplica'||v==='Não iniciado'||v==='Aguardando confirmação') return 'na';
 if(v==='Em ajuste'||v==='Pendente'||v==='Aguardando validação do Sallin'||v==='Cancelada') return 'wait';
 return 'run';
}


/* ---- equipe da reunião de boas-vindas ----
   Por área contratada: o supervisor da célula e a pessoa que vai cuidar da empresa no dia a dia,
   para o cliente conhecer na reunião quem vai atendê-lo. Nomes de exemplo. */
const TEAM={
 'Contábil':{Smart:{sup:'Bruna Lima',an:['Tiago Nunes','Paula Rocha']},Agile:{sup:'Caio Reis',an:['Renata Dias','Vitor Prado']},Outsourcing:{sup:'Sílvia Matos',an:['André Luz','Carla Freitas']}},
 'Fiscal':{Smart:{sup:'Milene',an:['Bianca Alves','Rafael Costa']},Agile:{sup:'Karen Dias',an:['Paulo Henrique','Larissa Melo']},Outsourcing:{sup:'João Pires',an:['Débora Lins','Igor Santos']}},
 'DP':{Smart:{sup:'Fábio Nunes',an:['Juliana Reis','Marcos Vidal']},Agile:{sup:'Gisele Rocha',an:['Patrícia Gomes','Lucas Prado']},Outsourcing:{sup:'Helena Castro',an:['Diego Souza','Aline Martins']}}
};
/* áreas que participam: as dos serviços contratados (a validar) */
const SVC_AREAS={'Todos':['Contábil','Fiscal','DP'],'Somente Fiscal':['Fiscal'],'Contábil e Fiscal':['Contábil','Fiscal']};
function teamOf(c){
 if(!c.team){
  const cell=c.cell||'Smart';c.team={};
  (SVC_AREAS[c.services]||SVC_AREAS['Todos']).forEach((a,k)=>{
   const t=TEAM[a][cell];c.team[a]={cell,sup:t.sup,an:'',supSt:'Não convidado',anSt:'Não convidado'};
   if(c!==TEST&&(c.welcomeDone||c.quest)) Object.assign(c.team[a],{an:t.an[(c.idx+k)%2],supSt:'Confirmou',anSt:'Confirmou'});
  });
 }
 return c.team;
}
/* lista plana de participantes indicados (supervisor + responsável, por área) */
function participants(c){
 const out=[];
 Object.entries(teamOf(c)).forEach(([a,m])=>{
  out.push({area:a,key:'sup',role:'Supervisor(a) '+a+' '+m.cell,name:m.sup,st:m.supSt});
  if(m.an) out.push({area:a,key:'an',role:'Responsável pela empresa · '+a,name:m.an,st:m.anSt});
 });
 return out;
}
const confirmedParticipants=c=>participants(c).filter(p=>p.st==='Confirmou');

/* ---- notificações do Radar (simuladas: aparecem no sino do topo) ---- */
function notify(c,to,text,kind){(c.notifs=c.notifs||[]).unshift({t:Date.now()+Math.random(),at:nowStamp(),to,text,kind:kind||'info',read:false})}
function allNotifs(){return companies.flatMap(c=>(c.notifs||[]).map(n=>Object.assign({},n,{c}))).sort((a,b)=>b.t-a.t)}

/* ---- treinamento das plataformas (Operações conduz) ---- */
const TIPS_PADRAO='Para aproveitar bem o treinamento:\n• Esteja com uma boa conexão de internet.\n• Teste antes o fone de ouvido e o microfone.\n• Use um computador para acompanhar: vamos mostrar as plataformas na tela.';
const roomLink=()=>'https://reuniao.exemplo.com/treino-'+Math.random().toString(36).slice(2,8);
function trainOf(c){
 if(!c.train){
  const done=c.acc>=1;
  c.train={date:done?'27/11/2026 às 15h':'',link:done?roomLink():'',inviteSentAt:done?c.created:'',inviteTo:done?'ana.souza@exemplo.com.br':'',tips:TIPS_PADRAO,done,lembretes:0,hist:[]};
 }
 return c.train;
}

/* ---- Checklist de Permissões (formulário por link; substitui a planilha de permissões) ---- */
const ACS_FLUXO=['Link enviado','Link aberto','Recebido','Em conferência','Concluído'];
const PLATAFORMAS=[['Athenas','recebimento dos documentos'],['Agidesk','atendimento e chamados'],['Portal do Cliente','envio dos documentos']];
const PERM_AREAS=['DP','Contábil','Fiscal','Financeiro','Societário'];
function sampleUsers(c){
 return [
  {nome:'Ana Souza',cargo:'Sócia-administradora',email:'ana.souza@exemplo.com.br',tel:'(51) 99999-0000',empresas:[c.name],plat:{'Athenas':true,'Agidesk':true,'Portal do Cliente':true},perm:Object.fromEntries(PERM_AREAS.map(a=>[a,true])),docs:true,obs:''},
  {nome:'Carla Dias',cargo:'Financeiro',email:'financeiro@exemplo.com.br',tel:'(51) 3222-0000',empresas:[c.name],plat:{'Athenas':false,'Agidesk':true,'Portal do Cliente':true},perm:{'Financeiro':true},docs:false,obs:'Só acompanha boletos e guias.'}
 ];
}
const proto=()=>'ACE-2026-'+String(Math.floor(100000+Math.random()*899999));
function acsOf(c){
 if(!c.acs){
  const l=c.acc;
  c.acs={st:l>=4?'Concluído':l>=3?'Em conferência':l>=2?'Recebido':l>=1?'Link enviado':'Sem link',link:'',revogado:false,
   respondent:{name:'',email:''},sentAt:'',openedAt:'',receivedAt:'',protocol:'',filledBy:'',lgpd:false,users:[],adjust:'',
   createdAt:'',createdOn:'',guidedAt:'',guidedChannel:'',closedAt:'',hist:[],lembretes:0};
  if(l>=1){Object.assign(c.acs,{link:'https://contplan.exemplo/acessos/'+c.code.toLowerCase(),respondent:{name:'Ana Souza',email:'ana.souza@exemplo.com.br'},sentAt:c.created})}
  if(l>=2){Object.assign(c.acs,{receivedAt:c.created,protocol:'ACE-2026-'+String(400100+c.idx*37),filledBy:'Ana Souza',lgpd:true,users:sampleUsers(c)})}
  if(l>=3){Object.assign(c.acs,{createdAt:c.created,createdOn:'Athenas, Agidesk e Portal do Cliente'})}
  if(l>=4){Object.assign(c.acs,{guidedAt:c.created,guidedChannel:'E-mail',closedAt:c.created})}
 }
 return c.acs;
}
/* 0 nada · 1 treinamento realizado · 2 formulário recebido · 3 acessos criados · 4 orientações enviadas (concluído) */
function accLevel(c){const a=acsOf(c);return a.st==='Concluído'?4:a.createdAt?3:['Recebido','Em conferência'].includes(a.st)?2:trainOf(c).done?1:0}

/* ---- questionário de boas-vindas ----
   Enviado ao cliente por e-mail junto com a confirmação da reunião (depois do cadastro e da data confirmada).
   O cliente responde antes da reunião; as respostas vão às áreas que participam, para a reunião ser personalizada. */
const QST_ST=['Não enviado','Enviado','Respondido','Encaminhado às áreas'];
const QST_AREAS=['Contábil','Fiscal','DP','Financeiro','Societário'];
const QST_RESP={'Contábil':'Quer o balancete até o dia 20 para apresentar ao banco.','Fiscal':'Tem dúvida sobre o ICMS nas vendas para outros estados.','DP':'12 funcionários; vai contratar 3 em janeiro.','Financeiro':'Prefere boleto, com a cobrança enviada ao e-mail do financeiro.','Societário':'Pretende incluir um sócio em 2027.'};
function qstOf(c){
 if(!c.qst) c.qst=c.quest?{st:'Encaminhado às áreas',sentAt:c.created,answeredAt:c.created,fwdAt:c.created,answers:{...QST_RESP},fwdTo:qstRecipients(c),lembretes:0}:{st:'Não enviado',answers:{},fwdTo:[],lembretes:0};
 return c.qst;
}
const qstAnswered=c=>['Respondido','Encaminhado às áreas'].includes(qstOf(c).st);
/* quem recebe o questionário respondido: o gestor de cada área da célula que participa da reunião + Nicole */
function qstRecipients(c){return confirmedParticipants(c).map(p=>p.name+' ('+p.role+')').concat('Nicole (Sucesso do Cliente)')}

/* ---- atenção (painel do Dashboard) ----
   Limites usados na demonstração; os números são pontos a validar com a Vanessa. */
const LIMITE_SEM_MOVIMENTO=7, PRAZO_CADASTRO=2;
const TODAY0=()=>new Date(new Date().toDateString());
const daysSince=s=>{const d=parseDate(s);return d?Math.round((TODAY0()-d)/864e5):0};
function inOffboarding(c){return OFF_ATIVOS.includes(offOf(c).status)}
function phase(c){
 if(offOf(c).status==='Concluído') return 'Encerrada';
 if(inOffboarding(c)) return 'Em saída';
 if(!c.confirmed) return 'Aguardando cadastro';
 return stage(c);
}
function attention(c){
 const f=[];
 if(phase(c)==='Encerrada') return f;
 if(inOffboarding(c)){const o=offOf(c);
  if(!o.saida) f.push({t:'Saída sem data definida',k:'saida'});
  if(o.status==='Em offboarding'&&!offDone(c,'assinado')) f.push({t:'Distrato aguardando assinatura ('+o.assinatura+(o.distrato&&o.distrato.envio?', enviado há '+daysSince(o.distrato.envio.em.slice(0,10))+' dias':'')+')',k:'distrato'});
  if(o.saida) Object.entries(OFF_ENTREGA).forEach(([k,sec])=>{const d=addDays(o.saida,EXIT_OFFSET[k]);if(!offStepDone(c,k)&&parseDate(d)<TODAY0())f.push({t:'Entrega '+sec+' da saída atrasada ('+d+')',k:'entrega'})});
  return f;}
 if(!c.confirmed&&c.cardIssue!=='resolved'&&crmProblems(c).length&&c===TEST) f.push({t:'Cartão do Comercial com '+crmProblems(c).length+' problemas',k:'cartao'});
 if(!c.confirmed&&daysSince(c.created)>PRAZO_CADASTRO) f.push({t:'Cadastro fora do prazo de '+PRAZO_CADASTRO+' dias',k:'cadastro'});
 if(parseDate(c.deadline)<TODAY0()&&!implDone(c)) f.push({t:'Próxima ação vencida em '+c.deadline,k:'prazo'});
 if(!c.date) f.push({t:'Boas-vindas a agendar',k:'boas'});
 if(!c.welcomeDone&&c.confirmed&&c.date){const q=qstOf(c).st;
  if(q==='Não enviado') f.push({t:'Questionário de boas-vindas não enviado',k:'quest'});
  else if(q==='Enviado') f.push({t:'Questionário aguardando resposta do cliente',k:'quest'});
  else if(q==='Respondido') f.push({t:'Questionário a encaminhar às áreas',k:'quest'});}
 if(daysSince(c.lastTouch)>LIMITE_SEM_MOVIMENTO) f.push({t:'Sem movimentação há '+daysSince(c.lastTouch)+' dias',k:'parada'});
 if(c.map.sallin===SALLIN[1]) f.push({t:'Mapa em ajuste no Sallin',k:'sallin'});
 if(c.welcomeDone&&!trainOf(c).date&&!implDone(c)) f.push({t:'Treinamento a agendar',k:'treino'});
 if(acsOf(c).st==='Recebido') f.push({t:'Checklist de Permissões recebido, aguardando conferência',k:'acessos'});
 if(implDone(c)&&revOf(c).tipo==='revisoes'){const it=cicloAtual(c);if(it){
  confsDe(it).filter(({a,x})=>a!=='Sucesso do Cliente'&&semResposta(x)).forEach(({a,x})=>f.push({t:gestorDe(c,a)+' ('+a+') sem responder à revisão há '+uteisDesde(x.pedidoEm.slice(0,10))+' dias úteis',k:'revisao'}));
  if(!revRealizada(it)&&it.st!=='Bloqueado'&&parseDate(it.ate)<TODAY0())f.push({t:'Revisão fora da janela (até '+it.ate+')',k:'revisao'});
  if(it.st==='Bloqueado')f.push({t:'Revisão bloqueada: '+(it.motivoBloqueio||'sem motivo'),k:'revisao'})}}
 return f;
}
/* roteiro de uma empresa: o que já foi feito e o que falta, na ordem da jornada */
function journeySteps(c){
 const pr=c.prior,tr=transOf(c);
 return [
  {t:'Cartão do Comercial conferido',ok:c!==TEST||c.cardIssue==='resolved',pg:'onboarding',why:c===TEST&&c.cardIssue!=='resolved'?'Dados faltantes: devolver ao Comercial':''},
  {t:'Cadastro no Athenas e Confirmar no Radar',ok:c.confirmed,pg:'onboarding'},
  {t:'Reunião de boas-vindas agendada',ok:Boolean(c.date),pg:'onboarding',why:c.date?c.date:'A agendar'},
  {t:'Equipe da reunião confirmada (supervisores e responsáveis pela empresa)',ok:confirmedParticipants(c).length>0,pg:'onboarding'},
  {t:'Questionário de boas-vindas respondido e encaminhado às áreas',ok:qstOf(c).st==='Encaminhado às áreas',pg:'onboarding',why:qstOf(c).st},
  {t:'Mapa de Inclusão publicado aos setores',ok:c.map.pub,pg:'mapa',why:!c.map.pub&&!mapReady(c)?c.map.sallin:''},
  {t:'Aceites dos setores',ok:c.map.accept,pg:'mapa',why:c.map.pub&&!c.map.accept?mapPassed(c.map).length+'/'+mapAreas.length+' grupos':''},
  {t:'Transição de entrada concluída',ok:pr?tr==='Concluída':'na',pg:'transicao',why:pr?tr:'Não se aplica: sem contador anterior'},
  {t:'Reunião de boas-vindas realizada',ok:c.welcomeDone,pg:'onboarding'},
  {t:'Treinamento das plataformas realizado',ok:trainOf(c).done,pg:'onboarding',why:trainOf(c).date?trainOf(c).date:'A agendar'},
  {t:'Checklist de Permissões concluído (acessos criados e orientações enviadas)',ok:acsOf(c).st==='Concluído',pg:'onboarding',why:acsOf(c).st},
  {t:'Acompanhamento: 3 ciclos pela competência (Smart: acompanhamento simples)',ok:revConcluidos(c)>=3,pg:'acompanhar',why:implDone(c)?etapaJornada(c).label+(cicloAtual(c)?' · '+cicloAtual(c).st:''):'Começa depois da implantação'}
 ];
}


/* ---- regras derivadas do Offboarding ---- */
function entregaOk(c,sector){const ps=offOf(c).procs;if(!ps)return false;const ds=ps.flatMap(p=>p.docs.filter(d=>d.sector===sector&&d.st!=='N/A'));return ds.length>0&&ds.every(d=>d.st==='Concluído')}
function offStepDone(c,k){if(OFF_ENTREGA[k])return entregaOk(c,OFF_ENTREGA[k]);if(k==='radar')return Boolean(offOf(c).procs);if(k==='condicao'){const o=offOf(c);return Boolean(o.cartao&&o.cartao.confirmadoEm&&o.saida&&(!avisoInfo(c).multa||o.multa.decisao))}return offDone(c,k)}
function offProgress(c){return Math.round(OFF_STEPS.filter(s=>offStepDone(c,s[0])).length/OFF_STEPS.length*100)}
function nextOffStep(c){return OFF_STEPS.find(s=>!offStepDone(c,s[0]))||null}
const EXIT_OFFSET={fiscal:0,societario:0,dp:20,contabil:60};
function offPrazo(c){const st=nextOffStep(c),s=offOf(c).saida;if(!st||!s)return '';return addDays(s,EXIT_OFFSET[st[0]]||0)}
function offNext(c){const o=offOf(c);return o.proxima||(nextOffStep(c)||[0,'Revisar o acompanhamento'])[1]}
/* status automático (como no painel original): assinado → Em transição contábil; 4 entregas → Concluído */
function offAutoStatus(c){
 const o=offOf(c);
 if(offDone(c,'assinado')&&ensureExitProcsState(c)) offLog(c,'Transição de saída criada','Uma por empresa do grupo, com os prazos padrão a partir da data de saída');
 if(!['Saída confirmada','Em offboarding','Em transição contábil','Concluído'].includes(o.status))return;
 const before=o.status;let next=before;
 if(Object.keys(OFF_ENTREGA).every(k=>offStepDone(c,k)))next='Concluído';
 else if(offDone(c,'assinado'))next='Em transição contábil';
 else if(before==='Concluído'||before==='Em transição contábil')next='Em offboarding';
 if(next!==before){o.status=next;offLog(c,'Status atualizado automaticamente',before+' → '+next)}
}
function ensureExitProcsState(c){return typeof ensureExitProcs==='function'?ensureExitProcs(c):false}

/* ---- Cartão de Saída: fontes que as skills consultam (fictícias) e regras do distrato ----
   Regras do guia "Como fazer um distrato" (Sucesso do Cliente, 17/11/2026).
   Fontes simuladas: cadastro do Radar (dados do Athenas), Receita Federal, Athenas (representante e CPF),
   Contatos do Radar, contrato de prestação de serviços e relatório de contas a receber.
   Na Receita o CPF dos sócios vem mascarado; o completo vem do Athenas (fonte a validar). */
const CONTPLAN={razao:'CONTPLAN CONTABILIDADE SOCIEDADE SIMPLES',cnpj:'04.104.740/0001-29',rua:'Rua Cel. Lucas de Oliveira',num:'2135',bairro:'Petrópolis',cidade:'Porto Alegre',uf:'RS',cep:'90460-000',assina:'Lucas Lima',cargo:'Sócio Responsável',cpf:'000.000.000-00',controladoria:'Controladoria, Lucas Presa de Lima'};
const ORIGEM_CLS={'Radar':'p-cyan','Receita':'p-green','Athenas':'p-violet','Contatos':'p-cyan','Contrato':'p-orange','Contas a receber':'p-orange','Calculado':'p-gray','Manual':'p-gray'};
const DIST_MODELOS={m1:'Modelo 1 · Simples',m1pf:'Modelo 1 · Simples, versão pessoa física',m1i:'Modelo 1 + cláusula 4.4 (honorários em aberto)',m2:'Modelo 2 · Com cumprimento do aviso prévio',m3:'Modelo 3 · Sem cumprimento do aviso prévio',m4:'Modelo 4 · Inadimplência',m5:'Modelo 5 · Termo aditivo (retirada de um serviço)'};
const PRAZO_DOCS_CLIENTE={normal:15,inadimplencia:60};
const ENDERECO_CAMPOS=['rua','num','compl','bairro','cidade','uf','cep'];
const pontos=s=>s?s.replace(/\//g,'.'):'DD.MM.AAAA';
const cpfFict=n=>String(100+n*7).slice(-3)+'.'+String(200+n*13).slice(-3)+'.'+String(300+n*29).slice(-3)+'-'+String(10+n).slice(-2);
const mascaraCPF=cpf=>{const m=/^\d{3}\.(\d{3})\.(\d{3})-\d{2}$/.exec(cpf||'');return m?'***.'+m[1]+'.'+m[2]+'-**':(cpf?'***':'')};
const endTexto=e=>e&&e.rua?[e.rua+(e.num?', '+e.num:''),e.compl,e.bairro?'Bairro '+e.bairro:'',(e.cidade||'')+'/'+(e.uf||''),e.cep?'CEP '+e.cep:''].filter(Boolean).join(' · '):'';
const diasEntre=(a,b)=>{const x=parseDate(a),y=parseDate(b);return x&&y?Math.round((y-x)/864e5):null};
const normTxt=x=>String(x||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/\s+/g,' ').trim();
const qsaDe=rep=>[{nome:rep.nome,qual:rep.qual,cpf:mascaraCPF(rep.cpf)}];

/* exemplos para a demonstração (todos fictícios) */
const EXEMPLOS_SAIDA={
 /* grupo com filiais (uma baixada), outra empresa do grupo, empregadora doméstica e divergência de endereço */
 'Aurora Têxtil Ltda':f=>{
  const rep={nome:'Helena Aurora Martins',qual:'Sócia-Administradora',cpf:'123.456.789-09'};
  f.radar.grupo='Grupo Aurora';
  f.radar.end={rua:'Rua das Flores',num:'132',compl:'',bairro:'Centro',cidade:'Porto Alegre',uf:'RS',cep:'90010-132'};
  f.receita.end={rua:'Av. Assis Brasil',num:'3500',compl:'Sala 4',bairro:'São Sebastião',cidade:'Porto Alegre',uf:'RS',cep:'91010-007'};
  f.receita.qsa=qsaDe(rep);f.athenas={rep:rep.nome,cpf:rep.cpf};f.contatos.email='helena@auroratextil.exemplo.com.br';
  f.receita.filiais=[{nome:'Aurora Têxtil Ltda · Filial Novo Hamburgo',doc:'00.111.200/0002-91',situacao:'ATIVA',end:{rua:'Rua Primeiro de Março',num:'410',compl:'',bairro:'Centro',cidade:'Novo Hamburgo',uf:'RS',cep:'93310-000'}},
   {nome:'Aurora Têxtil Ltda · Filial Gravataí',doc:'00.111.200/0003-72',situacao:'BAIXADA',end:null}];
  f.radar.grupoMembros=[{nome:'Aurora Confecções Ltda',doc:'00.111.260/0001-40',tipo:'Pessoa Jurídica (CNPJ)',end:{rua:'Av. Assis Brasil',num:'3500',compl:'Sala 5',bairro:'São Sebastião',cidade:'Porto Alegre',uf:'RS',cep:'91010-007'}},
   {nome:'Helena Aurora Martins (empregadora doméstica)',doc:rep.cpf,tipo:'Empregador Doméstico (CPF)',end:null}];
  f.contrato={tem:true,inicio:'10/02/2025',clausula:'quinta, item 5.1',aviso:60};
 },
 /* Agile com contrato e saída com menos de 60 dias (Modelo 3); razão social diferente na Receita; sem e-mail do sócio */
 'Bela Vista Alimentos Ltda':f=>{
  const rep={nome:'Carlos Eduardo Bela',qual:'Sócio-Administrador',cpf:'234.567.890-12'};
  f.receita.razao='BELA VISTA COMÉRCIO DE ALIMENTOS LTDA';f.receita.qsa=qsaDe(rep);f.athenas={rep:rep.nome,cpf:rep.cpf};f.contatos.email='';
  f.contrato={tem:true,inicio:'01/04/2025',clausula:'sexta, item 6.1',aviso:60};
 },
 /* Outsourcing com contrato e inadimplência (Modelo 4); aviso de 30 dias no contrato */
 'Cais do Porto Serviços Ltda':f=>{
  const rep={nome:'Marcos Vinícius Porto',qual:'Sócio-Administrador',cpf:'345.678.901-23'};
  f.receita.qsa=qsaDe(rep);f.athenas={rep:rep.nome,cpf:rep.cpf};f.contatos.email='marcos@caisdoporto.exemplo.com.br';
  f.contrato={tem:true,inicio:'05/05/2025',clausula:'terceira, item 1',aviso:30};
  f.receber={apuracao:'18/11/2026',itens:[{venc:'10/09/2026',valor:1850,liq:1850},{venc:'10/10/2026',valor:1850,liq:1850},{venc:'10/11/2026',valor:1850,liq:1702.5}]};
 },
 /* grupo Smart já assinado: matriz, filial e o sócio como empregador doméstico */
 'Delta Engenharia Ltda':f=>{
  const rep={nome:'Roberto Delta',qual:'Sócio-Administrador',cpf:'456.789.012-34'};
  f.receita.qsa=qsaDe(rep);f.athenas={rep:rep.nome,cpf:rep.cpf};f.contatos.email='roberto@deltaeng.exemplo.com.br';
  f.receita.filiais=[{nome:'Delta Engenharia Ltda · Filial Canoas',doc:'00.111.203/0002-91',situacao:'ATIVA',end:{rua:'Av. Guilherme Schell',num:'5000',compl:'',bairro:'Centro',cidade:'Canoas',uf:'RS',cep:'92310-000'}}];
  f.radar.grupoMembros=[{nome:'Roberto Delta (empregador doméstico)',doc:rep.cpf,tipo:'Empregador Doméstico (CPF)',end:null}];
 },
 'Farol Norte Comércio Ltda':f=>{const rep={nome:'Patrícia Farol',qual:'Sócia-Administradora',cpf:'567.890.123-45'};f.receita.qsa=qsaDe(rep);f.athenas={rep:rep.nome,cpf:rep.cpf};f.contatos.email='patricia@farolnorte.exemplo.com.br'},
 /* Smart vinda do Zani: mesmo distrato (Modelo 1), mas sem contrato e sem aviso prévio */
 'Girassol Papelaria Ltda':f=>{
  const rep={nome:'Joana Girassol',qual:'Sócia-Administradora',cpf:'678.901.234-56'};
  f.radar.zani=true;f.receita.qsa=qsaDe(rep);f.athenas={rep:rep.nome,cpf:rep.cpf};f.contatos.email='joana@girassol.exemplo.com.br';
  f.contrato={tem:false,inicio:'',clausula:'',aviso:0};
 }
};
function fontesSaida(c){
 const n=c.idx,crm=c.crm||{},cob=crm.cobranca||{},ct=crm.contato||{};
 const end={rua:'Rua das Flores',num:String(100+n),compl:'',bairro:'Centro',cidade:'Porto Alegre',uf:'RS',cep:'90010-'+String(100+n).padStart(3,'0')};
 const nome=ct['Nome']||'Ana Souza',rep={nome,qual:/a$/i.test(nome.split(' ')[0])?'Sócia-Administradora':'Sócio-Administrador',cpf:cpfFict(n)};
 const f={
  radar:{razao:c.name,cnpj:c.cnpj,end:{...end},cell:cellOf(c),servicos:SERVICES_LABEL[c.services]||c.services,regime:cob['Tributação']||'Simples Nacional',zani:false,grupo:c.group||'',grupoMembros:[]},
  receita:{razao:c.name.toUpperCase(),situacao:'ATIVA',end:{...end},qsa:qsaDe(rep),filiais:[]},
  athenas:{rep:rep.nome,cpf:rep.cpf},
  contatos:{email:/@/.test(ct['E-mail']||'')?ct['E-mail']:''},
  contrato:{tem:true,inicio:c.created||c.entry,clausula:['terceira, item 1','quinta, item 5.1','sexta, item 6.1'][n%3],aviso:60},
  receber:null
 };
 if(EXEMPLOS_SAIDA[c.name])EXEMPLOS_SAIDA[c.name](f,c);
 return f;
}
/* campos do Cartão de Saída: [chave, rótulo, bloco, obrigatório] */
const CARTAO_CAMPOS=[
 ['razao','Razão social (como na Receita, com & e LTDA)','Empresa',true],['cnpj','CNPJ','Empresa',true],['situacao','Situação cadastral','Empresa'],
 ['celula','Célula','Empresa'],['servicos','Serviços contratados','Empresa'],['regime','Regime de tributação','Empresa'],['zani','Veio do Zani?','Empresa'],
 ['rua','Logradouro','Endereço',true],['num','Número','Endereço',true],['compl','Complemento','Endereço'],['bairro','Bairro','Endereço',true],['cidade','Cidade','Endereço',true],['uf','UF','Endereço',true],['cep','CEP','Endereço',true],
 ['rep','Nome de quem assina','Quem assina',true],['cargo','Cargo (quadro de sócios)','Quem assina',true],['cpf','CPF','Quem assina',true],['email','E-mail do sócio que assina','Quem assina',true],
 ['contrato','Tem contrato de prestação de serviços?','Contrato'],['inicio','Início do contrato','Contrato'],['clausula','Cláusula do aviso prévio (conferir no contrato)','Contrato'],['aviso','Prazo do aviso prévio (dias)','Contrato']
];
/* Skill 1 · Preencher saída: monta o cartão a partir das fontes e aponta divergências Radar × Receita */
function preencherCartao(c){
 const o=offOf(c),F=fontesSaida(c),r=F.radar,rc=F.receita,q=rc.qsa[0]||{},f={},org={};
 const set=(k,v,src)=>{f[k]=v==null?'':String(v);org[k]=src};
 set('razao',rc.razao,'Receita');set('cnpj',r.cnpj,'Radar');set('situacao',rc.situacao,'Receita');
 set('celula',r.cell,'Radar');set('servicos',r.servicos,'Radar');set('regime',r.regime,'Radar');set('zani',r.zani?'Sim':'Não','Radar');
 ENDERECO_CAMPOS.forEach(k=>set(k,rc.end[k],'Receita'));
 set('rep',F.athenas.rep||q.nome,'Athenas');set('cargo',q.qual,'Receita');set('cpf',F.athenas.cpf,'Athenas');
 set('email',F.contatos.email,F.contatos.email?'Contatos':'Manual');
 set('contrato',F.contrato.tem?'Sim':'Não','Contrato');set('inicio',F.contrato.tem?F.contrato.inicio:'','Contrato');set('clausula',F.contrato.tem?F.contrato.clausula:'','Contrato');set('aviso',F.contrato.tem?F.contrato.aviso:0,'Contrato');
 const div=[];
 if(normTxt(r.razao)!==normTxt(rc.razao)) div.push({k:'razao',label:'Razão social',radar:r.razao,receita:rc.razao,escolha:''});
 if(ENDERECO_CAMPOS.some(k=>normTxt(r.end[k])!==normTxt(rc.end[k]))) div.push({k:'end',label:'Endereço',radar:endTexto(r.end),receita:endTexto(rc.end),escolha:'',radarEnd:{...r.end},receitaEnd:{...rc.end}});
 const cand=[...rc.filiais.map(x=>({id:'f'+x.doc,nome:x.nome,doc:x.doc,tipo:'Filial (CNPJ)',end:x.end,situacao:x.situacao,baixada:x.situacao==='BAIXADA',sai:x.situacao!=='BAIXADA',origem:'Receita'})),
  ...r.grupoMembros.map(x=>({id:'g'+x.doc,nome:x.nome,doc:x.doc,tipo:x.tipo,end:x.end,situacao:'',baixada:false,sai:true,origem:'Radar'}))];
 let saidaCalc=false;
 if(!o.saida&&o.solicitacao&&Number(f.aviso)>0){o.saida=addDays(o.solicitacao,Number(f.aviso));saidaCalc=true}
 return {f,org,div,cand,grupoNome:r.grupo,receber:F.receber?JSON.parse(JSON.stringify(F.receber)):null,saidaCalc,rodadoEm:nowStamp(),rodadoPor:USUARIO,confirmadoEm:'',confirmadoPor:''};
}
const cartaoF=c=>(offOf(c).cartao||{}).f||{};
/* última competência de responsabilidade: quem sai em 30/11 tem novembro como última competência (processada em dezembro).
   Saída no meio do mês: sugere o mês anterior e fica a validar. */
function ultimaComp(saida){
 const d=parseDate(saida);if(!d)return {comp:'',proc:'',validar:false};
 const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate()===d.getDate(),m=last?d:new Date(d.getFullYear(),d.getMonth()-1,1);
 const pm=new Date(m.getFullYear(),m.getMonth()+1,1);
 return {comp:String(m.getMonth()+1).padStart(2,'0')+'/'+m.getFullYear(),proc:MES[pm.getMonth()]+' de '+pm.getFullYear(),proxima:MES[pm.getMonth()],validar:!last};
}
function avisoInfo(c){
 const o=offOf(c),f=cartaoF(c),tem=f.contrato==='Sim',aviso=Number(f.aviso)||0,dias=diasEntre(o.solicitacao,o.saida);
 const aplica=tem&&aviso>0&&o.motivo!=='Inadimplência'&&o.tipo!=='Retirada de um serviço';
 return {tem,aviso,dias,aplica,cumprido:aplica&&dias!=null&&dias>=aviso,multa:aplica&&dias!=null&&dias<aviso};
}
/* Skill 2 · escolha do modelo, na ordem do guia. Nunca por suposição: caso fora das regras vem com alerta. */
function escolherModelo(c){
 const o=offOf(c),f=cartaoF(c),cell=f.celula||cellOf(c),smart=cell==='Smart',zani=f.zani==='Sim',tem=f.contrato==='Sim',inad=o.motivo==='Inadimplência';
 const a=avisoInfo(c),sol=o.solicitacao||'[solicitação]',sai=o.saida||'[saída]';
 if(o.tipo==='Retirada de um serviço') return {k:'m5',linha:'Modelo 5: o cliente continua com a Contplan e só retira '+(o.servRet.servico||'um serviço')+'. Não serve para encerramento total.'};
 if(f.pf==='Sim') return {k:'m1pf',linha:'Modelo 1, versão pessoa física: a contratante é pessoa física ou empregador doméstico. Nunca o Termo Aditivo.'};
 if(inad&&smart) return {k:'m1i',linha:'Modelo 1 + cláusula 4.4: Smart'+(zani?' vinda do Zani':'')+' com inadimplência. Documentos do cliente em 60 dias.'};
 if(inad&&tem) return {k:'m4',linha:'Modelo 4: '+cell+' com contrato e inadimplência. Aviso prévio renunciado, honorários em aberto e documentos do cliente em 60 dias.'};
 if(inad) return {k:'m1i',linha:'Modelo 1 + cláusula 4.4: '+cell+' sem contrato e com inadimplência.',alerta:'Caso não previsto no guia ('+cell+' sem contrato e com inadimplência). Confirme o modelo antes de gerar.'};
 if(smart) return {k:'m1',linha:zani?'Modelo 1: Smart vinda do Zani. Sem contrato, então não há aviso prévio.':'Modelo 1: Smart. A data de saída segue o aviso prévio do contrato'+(a.dias!=null&&a.aviso?' ('+a.dias+' de '+a.aviso+' dias)':'')+'.'};
 if(!tem) return {k:'m1',linha:'Modelo 1: '+cell+' sem contrato de prestação de serviços.'};
 if(a.dias==null) return {k:'',linha:'Informe a data de saída para escolher entre os Modelos 2 e 3.'};
 return a.dias>=a.aviso?{k:'m2',linha:'Modelo 2: '+cell+' com contrato, '+a.dias+' dias entre '+sol+' e '+sai+', igual ou maior que os '+a.aviso+' do aviso.'}
  :{k:'m3',linha:'Modelo 3: '+cell+' com contrato, '+a.dias+' dias entre '+sol+' e '+sai+', menos que os '+a.aviso+' do aviso.'};
}
const DIA_SEMANA=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
function prazosSaida(c){
 const o=offOf(c),s=o.saida;if(!s)return [];
 const inad=o.motivo==='Inadimplência',dc=inad?PRAZO_DOCS_CLIENTE.inadimplencia:PRAZO_DOCS_CLIENTE.normal;
 return [['Societário',0,'até a data de saída'],['Fiscal',0,'até a data de saída'],['DP',20,'até 20 dias depois'],['Contábil',60,'até 60 dias depois · cobrança interna em '+addDays(s,58)],['Documentos do cliente',dc,dc+' dias depois'+(inad?' (inadimplência)':'')]]
  .map(([setor,off,obs])=>{const d=addDays(s,off),w=parseDate(d).getDay();return {setor,off,d,dia:DIA_SEMANA[w],fds:w===0||w===6,obs}});
}
function nomeArquivo(c){
 const o=offOf(c),f=cartaoF(c),razao=(f.razao||c.name).toUpperCase();
 if(!o.grupo.length) return pontos(o.saida)+' - '+razao;
 const g=((o.cartao&&o.cartao.grupoNome)||c.group||'').toUpperCase();
 return pontos(o.saida)+' - '+(g?(g.startsWith('GRUPO')?g:'GRUPO '+g):'GRUPO '+razao.replace(/ (LTDA|S\.?A\.?|EIRELI|ME)\b.*$/,''));
}
/* números e datas por extenso */
function extensoInt(n){
 const U=['zero','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete','dezoito','dezenove'];
 const D=['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'];
 const C=['','cento','duzentos','trezentos','quatrocentos','quinhentos','seiscentos','setecentos','oitocentos','novecentos'];
 const g3=x=>{if(x===100)return 'cem';const c=Math.floor(x/100),r=x%100,p=[];if(c)p.push(C[c]);if(r)p.push(r<20?U[r]:D[Math.floor(r/10)]+(r%10?' e '+U[r%10]:''));return p.join(' e ')};
 if(!n)return 'zero';
 const parts=[[Math.floor(n/1e6),v=>v===1?'um milhão':g3(v)+' milhões'],[Math.floor(n%1e6/1000),v=>v===1?'mil':g3(v)+' mil'],[n%1000,g3]].filter(([v])=>v);
 return parts.reduce((s,[v,fn],i)=>s+(i?(v<100||v%100===0?' e ':' '):'')+fn(v),'');
}
function porExtensoReais(v){const r=Math.floor(v+1e-9),ct=Math.round((v-r)*100);
 return [r?extensoInt(r)+(r===1?' real':(r%1e6===0?' de reais':' reais')):'',ct?extensoInt(ct)+(ct===1?' centavo':' centavos'):''].filter(Boolean).join(' e ')||'zero reais'}
const moeda=v=>'R$ '+Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
function dataExtenso(s,mesMaiusculo){const d=parseDate(s);if(!d)return '';const m=MES[d.getMonth()];return String(d.getDate()).padStart(2,'0')+' de '+(mesMaiusculo?m.toUpperCase():m)+' de '+d.getFullYear()}
function registroMotivo(c){const o=offOf(c);
 return (pontos(o.saida)+' - '+(cartaoF(c).razao||c.name)+'\nMOTIVO: '+(MOTIVO_CURTO[o.motivo]||o.motivo||'(até 3 palavras)')+'\nOBSERVAÇÃO: '+(o.solicitante.relato||'(pontos relatados pelo cliente)')).toUpperCase()}
/* contratantes do distrato: a empresa e as do grupo que saem (um distrato por grupo) */
function partesDistrato(c){
 const o=offOf(c),f=cartaoF(c);
 const main={nome:f.razao||c.name.toUpperCase(),doc:f.cnpj||c.cnpj,pf:false,end:Object.fromEntries(ENDERECO_CAMPOS.map(k=>[k,f[k]||''])),rep:f.rep,cpf:f.cpf,cargo:f.cargo};
 return [main,...o.grupo.map(m=>{const pf=/CPF/.test(m.tipo);return {nome:pf?m.nome.replace(/\s*\(.*\)\s*$/,''):m.nome.replace(/\s*·\s*/g,' – ').toUpperCase(),doc:m.doc,pf,end:m.end||null,rep:pf?'':f.rep,cpf:pf?m.doc:f.cpf,cargo:f.cargo}})];
}
/* o que falta para o distrato sair sem campo amarelo */
function pendenciasDistrato(c){
 const o=offOf(c),f=cartaoF(c),out=[],mod=(o.distrato.modelo||escolherModelo(c).k);
 CARTAO_CAMPOS.forEach(([k,l,,req])=>{if(req&&k!=='email'&&!String(f[k]||'').trim())out.push(l)});
 if(['m2','m3','m4'].includes(mod)){if(!f.inicio)out.push('Início do contrato');if(!f.clausula)out.push('Cláusula do aviso prévio')}
 if(!o.saida)out.push('Data de saída');if(!o.solicitacao)out.push('Data da solicitação');
 if(['m1i','m4'].includes(mod)&&!(o.cartao&&o.cartao.receber&&o.cartao.receber.itens.length))out.push('Relatório de contas a receber');
 if(mod==='m5'){if(!o.servRet.servico)out.push('Serviço retirado');if(!o.servRet.item)out.push('Item da cláusula Primeira')}
 o.grupo.forEach(m=>{if(!/CPF/.test(m.tipo)&&!(m.end&&m.end.rua))out.push('Endereço de '+m.nome);if(!m.doc)out.push('CNPJ/CPF de '+m.nome)});
 return out;
}
/* foto dos dados usados em cada versão do distrato (cada versão fica guardada) */
function snapshotDistrato(c){
 const o=offOf(c),f=cartaoF(c),rec=o.cartao&&o.cartao.receber;
 return {modelo:o.distrato.modelo,partes:partesDistrato(c),solicitacao:o.solicitacao,saida:o.saida,inicio:f.inicio,clausula:f.clausula,aviso:f.aviso,
  receber:rec?{apuracao:rec.apuracao,itens:rec.itens.map(x=>({...x}))}:null,servRet:{...o.servRet},arquivo:nomeArquivo(c),docsDias:o.motivo==='Inadimplência'?60:15,pendencias:pendenciasDistrato(c)};
}
function skillLog(c,skill,entrada,resultado){offOf(c).skillLog.unshift({skill,em:nowStamp(),por:USUARIO,entrada,resultado});skillRun(SKILL_NOME_ID[skill]||skill,c,entrada,resultado)}
/* exemplos de saída já adiantados: cartão confirmado e distrato gerado em registro anterior (uma vez só) */
function seedSaidas(){
 companies.forEach(c=>{
  const o=offOf(c);if(!o.status||o.cartao||!['Em offboarding','Em transição contábil','Concluído'].includes(o.status))return;
  const k=preencherCartao(c);k.confirmadoEm=k.rodadoEm=o.solicitacao+', 10:00';k.confirmadoPor=k.rodadoPor='registro anterior';o.cartao=k;
  o.grupo=k.cand.filter(m=>m.sai).map(m=>({id:m.id,tipo:m.tipo,nome:m.nome,doc:m.doc,obs:'',end:m.end}));
  o.solicitante=Object.assign(o.solicitante,{nome:k.f.rep,cargo:k.f.cargo,contato:k.f.email,canal:'E-mail',data:o.solicitacao,hora:'09:00',registradoPor:'Sucesso do Cliente',registradoEm:o.solicitacao+', 09:00'});
  if(o.etapas.distrato){const m=escolherModelo(c);Object.assign(o.distrato,{modelo:m.k,porque:m.linha,confirmadoEm:o.solicitacao+', 10:05',paginas:true});
   o.distrato.versoes.push({v:1,em:o.solicitacao+', 10:10',por:'registro anterior',modelo:m.k,arquivo:nomeArquivo(c),dados:snapshotDistrato(c)});
   skillLog(c,'Gerar distrato','Cartão de Saída confirmado','v1 · '+DIST_MODELOS[m.k]+' · '+nomeArquivo(c));o.distrato.versoes[0].por='registro anterior';o.skillLog[0].por='registro anterior';o.skillLog[0].em=o.solicitacao+', 10:10';c.skillRuns[0].por='registro anterior';c.skillRuns[0].em=o.solicitacao+', 10:10'}
  if(o.etapas.envio)o.distrato.envio={em:o.solicitacao+', 11:00',para:k.f.email,cc:'Vanessa',v:1};
  if(avisoInfo(c).multa)o.multa={decisao:'Liberada pela Vanessa, sem multa',em:o.solicitacao+', 10:00',por:'registro anterior',obs:''};
 });
}


/* ---- cadastro da empresa (Operações): conferir dados, buscar IE e IM, Athenas, Confirmar no Radar, Tareffa e Agidesk ---- */
function cadOf(c){
 if(!c.cad){const ok=c.confirmed&&c!==TEST;c.cad={ie:ok?'096/'+String(1000000+c.idx*7919).slice(0,7):'',im:ok?String(10000+c.idx*37)+'-'+(c.idx%9):'',athenas:ok,tareffa:ok?c.created:'',agidesk:ok?c.created:''}}
 return c.cad;
}
/* ---- módulos do Radar que a Jornada usa ou alimenta (sem duplicar dado) ----
   Skills (Clientes → Skills), Usuários Portal Cliente (Admin), Contatos, Grupos Econômicos, Responsável IRPF, Tags e Complexidade,
   Particularidades (Cadastro de Clientes), Distribuição de Lucros, Comunicados & NPS, Processos (POPs) e Churn. */
const SKILLS=[
 {id:'preencher-saida',nome:'Preencher saída',setor:'Sucesso do Cliente',desc:'Busca a empresa no Cadastro de Clientes, valida na Receita, acha grupo e filiais, o contato do sócio e calcula datas e prazos.',onde:'Offboarding › Cartão de Saída',novo:true},
 {id:'gerar-distrato',nome:'Gerar distrato',setor:'Sucesso do Cliente',desc:'Escolhe o modelo pelas regras do guia e gera o distrato em PDF a partir do Cartão de Saída.',onde:'Offboarding › Cartão de Saída › Distrato',novo:true},
 {id:'resumir-ata',nome:'Resumir ata',setor:'Sucesso do Cliente',desc:'Lê a ata da revisão e separa o que o cliente trouxe, o que a Operação ficou de fazer e o que a empresa se comprometeu. Grava no Diário.',onde:'Acompanhamento › ciclo de revisão',novo:true},
 {id:'resumir-questionario',nome:'Separar o questionário por área',setor:'Sucesso do Cliente',desc:'Lê as respostas do questionário de boas-vindas e monta um resumo por área para cada gestor da reunião.',onde:'Onboarding › reunião de boas-vindas',novo:true},
 {id:'conciliacao-ofx',nome:'Conciliação bancária (OFX)',setor:'Contábil',desc:'Lê o extrato OFX e sugere a conciliação com os lançamentos.'},
 {id:'balancete-comparativo',nome:'Balancete comparativo',setor:'Contábil',desc:'Compara dois balancetes e aponta as variações relevantes.'},
 {id:'conferencia-folha',nome:'Conferência da folha',setor:'DP',desc:'Confere a folha do mês contra a do mês anterior e aponta diferenças.'},
 {id:'xml-nfe',nome:'Leitura de XML de NF-e',setor:'Fiscal',desc:'Lê os XMLs de notas e monta o resumo de entradas e saídas.'},
 {id:'apuracao-simples',nome:'Apuração do Simples Nacional',setor:'Fiscal',desc:'Calcula a prévia do DAS a partir do faturamento.'},
 {id:'simulacao-ibs-cbs',nome:'Simulação IBS e CBS',setor:'Reforma Tributária',desc:'Simula o efeito do IBS e da CBS sobre o faturamento da empresa.'}
];
const SKILL_SETORES=['Contábil','DP','Fiscal','Reforma Tributária','Sucesso do Cliente'];
const SKILL_NOME_ID={'Preencher saída':'preencher-saida','Gerar distrato':'gerar-distrato','Gerar distrato · envio':'gerar-distrato'};
function skillRun(id,c,entrada,resultado,erro,em,por){(c.skillRuns=c.skillRuns||[]).unshift({id,em:em||nowStamp(),por:por||USUARIO,entrada,resultado:resultado||'',erro:erro||''})}
const stampKey=s=>sortKey((s||'').slice(0,10))+(s||'').slice(11);
const skillRunsDe=id=>companies.flatMap(c=>(c.skillRuns||[]).filter(r=>r.id===id).map(r=>Object.assign({c},r))).sort((a,b)=>stampKey(b.em).localeCompare(stampKey(a.em)));
function seedSkills(){
 if(companies.some(c=>(c.skillRuns||[]).length&&c.skillRuns.some(r=>r.seed)))return;
 const by=n=>companies.find(c=>c.name.startsWith(n));
 const add=(id,n,em,ent,res,err)=>{const c=by(n);if(!c)return;skillRun(id,c,ent,res,err,em,'registro anterior');c.skillRuns[0].seed=true};
 add('preencher-saida','Girassol','22/11/2026, 16:05','Busca: Girassol Papelaria Ltda','','Consulta à Receita sem resposta (tempo esgotado). Nada foi alterado no cartão; rode de novo.');
 add('resumir-ata','Canela Fina','30/10/2026, 17:20','Ata da 1ª revisão (ata-revisao-1.pdf)','3 listas separadas e gravadas no Diário');
 add('resumir-questionario','Bosque Verde','03/08/2026, 09:40','Respostas do questionário de boas-vindas','Resumo por área para 6 gestores');
 add('conciliacao-ofx','Aurora','24/11/2026, 11:02','extrato-10-2026.ofx','312 lançamentos conciliados, 4 para revisar');
 add('balancete-comparativo','Farol Norte','21/11/2026, 15:30','Balancetes 09 e 10/2026','3 variações acima de 20%');
 add('conferencia-folha','Bela Vista','23/11/2026, 10:15','Folha 10/2026','2 diferenças de adicional noturno');
 add('xml-nfe','Estrela Guia','24/11/2026, 08:50','148 XMLs de outubro','','Arquivo compactado sem XML válido.');
 add('apuracao-simples','Serra Azul','20/11/2026, 14:00','Faturamento 10/2026','Prévia do DAS gerada');
 add('simulacao-ibs-cbs','Delta Engenharia','18/11/2026, 09:30','Faturamento 2025','Efeito estimado: +1,2% sobre a carga atual');
}
/* Contatos (aba do Cadastro de Clientes): os contatos por área do Cartão do Comercial alimentam a aba ao Confirmar no Radar */
const CONTATO_AREAS=['Diretoria','Financeiro','Fiscal','Contábil','Societário'];
function contatoDoCartao(c,a){
 const v=(crmGet(c,'cadastral','Contato · '+a).v||'').trim(),pr=c.crm&&c.crm.contato||{};
 if(!v||/não informado/i.test(v))return {nome:'',email:'',tel:''};
 const [nome,email]=v.split(' · ');
 const mail=email&&email.includes('@')?email:(nome===pr['Nome']&&/@/.test(pr['E-mail']||'')?pr['E-mail']:'');
 return {nome:nome||'',email:mail||'',tel:nome===pr['Nome']?pr['Celular']||'':''};
}
function contatosOf(c){if(!c.contatos&&c.confirmed)sincronizarContatos(c);return c.contatos||null}
function sincronizarContatos(c){c.contatos=Object.fromEntries(CONTATO_AREAS.map(a=>[a,contatoDoCartao(c,a)]));if(c!==TEST&&(implDone(c)||c.antigo))CONTATO_AREAS.forEach(a=>{const k=c.contatos[a];if(!k.email)Object.assign(k,{nome:'Responsável '+a,email:a.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')+'@cliente.exemplo.com.br'})})}
const contatosCompletos=c=>{const k=contatosOf(c);return k?CONTATO_AREAS.filter(a=>k[a].email).length:0};
/* Distribuição de Lucros: controle mensal por matriz (sócios e Conta Sócios) */
function lucrosOf(c){if(!c.lucros){const ok=implDone(c)||c.antigo;c.lucros={vinculado:ok,contaSocios:ok,em:ok?c.created:'',encerrado:null}}return c.lucros}
/* Usuários Portal Cliente (Admin): o Checklist de Permissões termina criando os usuários aqui; a saída inativa */
function portalOf(c){
 if(!c.portal){c.portal={usuarios:[],auditoria:[]};const a=acsOf(c);
  if(a.st==='Concluído'||c.antigo){const us=a.users&&a.users.length?a.users:sampleUsers(c);us.forEach(u=>c.portal.usuarios.push({nome:u.nome,email:u.email,modulos:[...PLATAFORMAS.map(([p])=>p).filter(p=>u.plat[p]),...PERM_AREAS.filter(x=>u.perm[x])],ativo:true,criadoEm:a.createdAt||c.created}));c.portal.auditoria.push({em:(a.createdAt||c.created)+', 10:00',evento:'Usuários criados pelo Checklist de Permissões ('+us.length+')',por:'Operações'})}}
 return c.portal;
}
/* Comunicados & NPS */
function npsOf(c){if(!c.nps){c.nps={onboarding:null,saida:null};if(c.antigo)c.nps.onboarding={enviadoEm:c.created,nota:9,comentario:'Implantação tranquila.',respondidoEm:c.created}}return c.nps}
/* Cadastro de Clientes: grupo econômico, responsável IRPF, tags, complexidade e particularidades */
const COMPLEX_AREAS=['Contábil','Fiscal','DP'];
function sugestaoComplexidade(c){
 const reg=crmGet(c,'cobranca','Tributação').v||'',seg=crmGet(c,'cadastral','Segmento').v||'',func=Number(crmGet(c,'interno','Nº de funcionários').v)||0;
 const nivel=x=>x>=2?'Alta':x===1?'Média':'Baixa';
 return {'Contábil':nivel((/Real/.test(reg)?2:/Presumido/.test(reg)?1:0)),'Fiscal':nivel((/Real|Presumido/.test(reg)?1:0)+(/Indústria|Comércio/.test(seg)?1:0)),'DP':nivel(func>=30?2:func>=10?1:0)};
}
function sugestaoTags(c){const t=[];if(c.group)t.push(c.group);if(/Sem Movimento/i.test(crmGet(c,'interno','Fatos relevantes').v||''))t.push('Sem Movimento');t.push(cellOf(c));return t}
function cadRadarOf(c){
 if(!c.cadRadar){c.cadRadar={grupo:null,irpf:null,tags:[],complexidade:null,particularidades:null};
  if(c.confirmed&&c!==TEST){const k=c.cadRadar;if(c.group)k.grupo={nome:c.group,acao:'vinculado',em:c.created};if(/^Sim/i.test(crmGet(c,'cadastral','IRPF dos sócios pela Contplan').v||''))k.irpf={desc:crmGet(c,'cadastral','IRPF dos sócios pela Contplan').v,em:c.created};
   if(implDone(c)||c.antigo){k.tags=sugestaoTags(c);k.complexidade=sugestaoComplexidade(c)}}}
 return c.cadRadar;
}
/* ao Confirmar no Radar: contatos, grupo econômico e responsável IRPF vão para o Cadastro de Clientes (sem redigitar) */
function sincronizarCadastro(c){
 sincronizarContatos(c);const k=cadRadarOf(c);
 if(c.group&&!k.grupo){const existe=companies.some(o=>o!==c&&o.group===c.group&&o.confirmed);k.grupo={nome:c.group,acao:existe?'vinculado ao grupo existente':'grupo criado',em:today()}}
 const irpf=crmGet(c,'cadastral','IRPF dos sócios pela Contplan').v||'';if(/^Sim/i.test(irpf)&&!k.irpf)k.irpf={desc:irpf,em:today()};
}
/* na passagem de bastão: particularidades do Cartão do Comercial vão para a aba Particularidades */
function gravarParticularidades(c){const k=cadRadarOf(c);k.particularidades={itens:particularidades(c).filter(([,v])=>v&&v!=='—').map(([x,v])=>x+': '+v),em:today()};c.hist.push('Particularidades gravadas no Cadastro de Clientes')}
/* Processos (base de conhecimento): POP de Onboarding e POP de Offboarding, um trecho por etapa ("Ver como fazer") */
const POPS={
 'Pré-Onboarding':['POP de Onboarding','0. Pré-Onboarding (Outsourcing)',['O Comercial preenche o cartão e anexa os documentos iniciais.','Coleta do questionário inicial e recebimento do certificado digital.']],
 'Backoffice':['POP de Onboarding','1. Entrada e cadastro',['Conferir o Cartão do Comercial; buscar o que falta (IE, IM).','Cadastrar no Athenas e usar Confirmar no Radar (vincula a empresa e cria a implantação).','Cadastrar a empresa no Tareffa e no Agidesk; os usuários vêm depois, pelo Checklist de Permissões.','Completar os contatos por área e vincular sócios e Conta Sócios na Distribuição de Lucros.','Esperar 1 dia para os dados do Mapa subirem; nesse tempo, abrir a Transição de Entrada.','Smart: liberar o mapa aos gestores. Agile e Outsourcing: enviar ao Sallin, publicar na Intranet e liberar aos gestores.']],
 'Boas-Vindas':['POP de Onboarding','3. Boas-vindas',['Confirmar data e horário (o mesmo agendamento no cartão, na ficha e no Dashboard).','Enviar a confirmação com o questionário de boas-vindas.','Convidar o supervisor e o responsável de cada área; ao receber o questionário, disponibilizar às áreas (aviso de ciência).','Na reunião, registrar os combinados e marcar o treinamento das plataformas.']],
 'Implantação CS':['POP de Onboarding','4. Treinamento e acessos',['Realizar o treinamento das plataformas (link novo a cada treinamento).','Enviar o link do Checklist de Permissões; conferir, criar os usuários no Portal Cliente e enviar as orientações, um e-mail por usuário.','Validar com as áreas se a documentação recebida é suficiente.']],
 'Implantação DP':['POP de Onboarding','5. Implantação técnica · DP',['Receber os dados de funcionários e as folhas anteriores.','Processar a 1ª, a 2ª e a 3ª folha.']],
 'Implantação Fiscal':['POP de Onboarding','5. Implantação técnica · Fiscal',['Conferir parâmetros e procurações.','Análise SPED Fiscal (ICMS / PIS-COFINS) quando houver apuração.']],
 'Implantação Contábil':['POP de Onboarding','5. Implantação técnica · Contábil',['Implantar saldos a partir do balancete de implantação.','Fechar o 1º, o 2º e o 3º balancete.']],
 'Fechamento':['POP de Onboarding','6. Acompanhamento e passagem de bastão',['Três ciclos de revisão pela competência (Smart: acompanhamento simples).','Concluído o 3º ciclo, decidir encerrar ou estender.','Passagem de bastão: resumo, particularidades no Cadastro, pesquisa NPS e entrada na carteira ativa.']],
 'Retenção':['POP de Offboarding','1. Retenção',['Ouvir o motivo e tentar reter (Nicole).','Se a saída se mantém, registrar a solicitação: quem pediu, por onde, quando e a evidência.']],
 'Confirmação':['POP de Offboarding','2. Confirmação',['Usar a skill "Preencher saída" e conferir o Cartão de Saída: empresa, grupo, filiais, Zani.','Abrir o atendimento no Agidesk (só título e descrição).']],
 'Condição e datas':['POP de Offboarding','3. Condição e datas',['Aviso prévio do contrato (60 dias; Zani sem aviso).','Se o aviso não foi cumprido: a multa fica no contrato; registrar a decisão da Vanessa.','Data de saída, última competência e prazos dos setores.']],
 'Validação Vanessa':['POP de Offboarding','4. Validação da Vanessa',['Validar a saída e as condições com a Vanessa (etapa própria; não é a ciência dos gestores).']],
 'Negociação':['POP de Offboarding','1. Retenção e confirmação',['Tentar reter; se a saída se mantém, registrar a solicitação (quem, por onde, quando, evidência).','Usar a skill "Preencher saída" e conferir o Cartão de Saída.','Validar a saída e as condições com a Vanessa.']],
 'Distrato':['POP de Offboarding','2. Distrato',['A skill "Gerar distrato" sugere o modelo pelas regras; confirmar.','Conferir página por página; um distrato por grupo.','Enviar para assinatura com a Vanessa em cópia.']],
 'Comunicação e transição':['POP de Offboarding','6. Comunicação e transição',['Transição de saída criada sozinha com o distrato assinado; o link entra no texto da comunicação.','Comunicar o cliente com o link e os prazos.','Enviar o Mapa de Saída pelo Radar (ciência dos gestores, não autorização).']],
 'Baixas e acompanhamento':['POP de Offboarding','7. Baixas e acompanhamento',['Intranet; Tareffa em "Em processo de rescisão" com o encerramento definitivo.','Athenas 3000 só depois de fechada a última competência (lembrete agendado).','Acompanhar as entregas: Societário e Fiscal até a saída, DP +20 dias, Contábil +60 dias.','Encerrar a Distribuição de Lucros, inativar os usuários do Portal e enviar a pesquisa de saída.']],
 'Comunicação e registros':['POP de Offboarding','3. Comunicação e registros',['Transição de saída criada sozinha com o distrato assinado.','Comunicar o cliente com o link e os prazos; enviar o Mapa de Saída pelo Radar (ciência).','Intranet, Tareffa e Athenas 3000 (só depois de fechada a última competência).']],
 'Entregas':['POP de Offboarding','4. Entregas por setor',['Societário e Fiscal até a saída; DP até 20 dias; Contábil até 60 dias.','Registrar cada entrega com a evidência.']],
 'Baixas':['POP de Offboarding','5. Baixas',['Encerrar o controle na Distribuição de Lucros na última competência.','Depois das entregas, inativar os usuários do Portal Cliente.','Enviar a pesquisa de saída (NPS).']]
};

/* ---- saúde dos clientes: semáforo do onboarding (empresas novas) e Índice SC (carteira ativa), na mesma escala de 0 a 10 ----
   Semáforo: sinais simples com pesos configuráveis (a calibrar com a Vanessa). Índice SC: componentes da aba Sucesso do Cliente
   do Cadastro de Clientes (Risco IA, Balancete, Cronograma F/C/D, Impostos, Auditoria da Folha, Docs Athenas), janela de 3 meses. */
const SAUDE_CFG={pesos:{prazo:3,reclamacao:3,boas:2,treino:1.5,acessos:1.5,docs:1.5,revisao:2,gestor:1.5},acessosDias:5};
const FAIXAS=[[7,'Bom','verde'],[5,'Atenção','amarelo'],[0,'Crítico','vermelho']];
const faixaDe=n=>{const f=FAIXAS.find(([m])=>n>=m)||FAIXAS[2];return {label:f[1],cor:f[2]}};
const ehAtiva=c=>c.antigo||Boolean(revOf(c).bastao);
function saudeOnboarding(c){
 const P=SAUDE_CFG.pesos,m=[],add=(k,t)=>m.push({k,t,p:P[k]});
 if(parseDate(c.deadline)<TODAY0()&&!implDone(c))add('prazo','Prazo vencido ('+c.deadline+')');
 if((c.diary||[]).some(d=>d.tipo==='Reclamação'&&d.status!=='Resolvida'&&!d.back))add('reclamacao','Reclamação aberta no Diário');
 if(!c.date)add('boas','Boas-vindas sem data');
 if(c.welcomeDone&&!trainOf(c).date&&!implDone(c))add('treino','Treinamento sem data');
 const a=acsOf(c);if(['Link enviado','Link aberto','Pendente de ajuste'].includes(a.st)&&a.sentAt&&daysSince(a.sentAt)>SAUDE_CFG.acessosDias)add('acessos','Checklist de Permissões sem resposta há '+daysSince(a.sentAt)+' dias');
 if(c.prior&&(c.docs||[]).some(d=>d.st==='Pendente'&&d.due&&parseDate(d.due)<TODAY0()))add('docs','Documentos da transição pendentes e vencidos');
 if(implDone(c)&&revOf(c).tipo==='revisoes'){const it=cicloAtual(c);if(it){if(!revRealizada(it)&&it.st!=='Bloqueado'&&parseDate(it.ate)<TODAY0())add('revisao','Revisão atrasada (janela até '+it.ate+')');if(confsDe(it).some(({a:x,x:y})=>x!=='Sucesso do Cliente'&&semResposta(y)))add('gestor','Gestor sem responder à confirmação')}}
 const nota=Math.max(0,Math.round((10-m.reduce((t,x)=>t+x.p,0))*10)/10);
 return {tipo:'onboarding',nota,motivos:m,...faixaDe(nota)};
}
const SC_COMP=['Risco IA','Balancete','Cronograma F','Cronograma C','Cronograma D','Impostos','Auditoria da Folha','Docs Athenas'];
const SC_EXEMPLO={'Cais do Porto Serviços Ltda':[3.1,4,5.5,4.8,5,3.5,4.2,4.5],'Bela Vista Alimentos Ltda':[5.5,6,6.8,6,5.2,6.5,5,5.8],'Estrela Guia Transportes Ltda':[7,8,7.5,8,6,8,4.5,7.5]};
function indiceSC(c){
 if(!ehAtiva(c))return null;
 if(c.name==='Girassol Papelaria Ltda')return {tipo:'ativa',calculado:false,motivo:'Menos de 3 atendimentos avaliados no período'};
 const v=SC_EXEMPLO[c.name]||SC_COMP.map((x,i)=>Math.min(10,6.8+((c.idx*7+i*3)%30)/10));
 const comp=Object.fromEntries(SC_COMP.map((x,i)=>[x,v[i]]));const nota=Math.round(v.reduce((t,x)=>t+x,0)/v.length*10)/10;
 return {tipo:'ativa',calculado:true,nota,comp,...faixaDe(nota)};
}
const saudeOf=c=>ehAtiva(c)?indiceSC(c):saudeOnboarding(c);
/* alertas automáticos (aba Sucesso do Cliente › Alertas): não mudam o índice */
function alertasOf(c){
 if(!c.alertas){c.alertas=[];
  if(c.name==='Aurora Têxtil Ltda')c.alertas.push({id:'a1',tipo:'Recorrência IA',desc:'Recorrência: demora entre respostas, 3x em 90 dias (avaliações de IA com nota baixa).',data:'21/11/2026',st:'Pendente'});
  if(c.name==='Estrela Guia Transportes Ltda')c.alertas.push({id:'a2',tipo:'Auditoria Folha',desc:'Nota baixa na auditoria da folha em meses seguidos (09 e 10/2026).',data:'20/11/2026',st:'Pendente'});
  if(c.name==='Cais do Porto Serviços Ltda')c.alertas.push({id:'a3',tipo:'Recorrência IA',desc:'Recorrência: erro apontado pelo cliente em guias reemitidas, 2x em 60 dias.',data:'18/11/2026',st:'Tratado',trat:'Operações revisou o processo de emissão.'});}
 return c.alertas;
}
/* Diário do Cliente: aberto a todas as áreas; cada registro tem autor, área, data e origem */
const DIARIO_AREAS=['Sucesso do Cliente','Operações','DP','Fiscal','Contábil','Societário','Financeiro','Comercial','Direção'];
const DIARIO_ORIGENS=['Manual','Revisão','Ata resumida','Alerta','NPS'];

/* ---- saída: 7 marcos, Athenas 3000 por competência e encerramento definitivo ---- */
const OFF_MARCOS=['Retenção','Confirmação','Condição e datas','Validação Vanessa','Distrato','Comunicação e transição','Baixas e acompanhamento'];
function offMarcos(c){return OFF_MARCOS.map((m,i)=>{const st=OFF_STEPS.filter(x=>x[3]===m),done=st.filter(x=>offStepDone(c,x[0])).length;return {n:i+1,t:m,steps:st,done:done===st.length,feitos:done,total:st.length}})}
const offMarcoAtual=c=>{const ms=offMarcos(c);return (ms.find(m=>!m.done)||ms[6]).n};
/* o Athenas 3000 só recebe a data de saída depois de fechada a última competência (lembrete no último dia útil do mês em que ela é processada) */
function athenasData(c){const u=ultimaComp(offOf(c).saida);if(!u.comp)return '';const [m,y]=u.comp.split('/').map(Number);return fmt(lastWeekday(y,m))}
/* encerramento definitivo no Tareffa: dezembro do ano seguinte ao da saída (saídas em 2026 → 12/2027) */
function encerramentoDefinitivo(c){const d=parseDate(offOf(c).saida);return d?'12/'+(d.getFullYear()+1):''}
/* bloco Hoje do Dashboard: o que fazer hoje, gerado pelo estado */
function itensHoje(){
 const out=[],hoje=TODAY0(),em=n=>fmt(new Date(hoje.getTime()+n*864e5)),ate=(d,n)=>{const x=parseDate(d);return x&&x<=new Date(hoje.getTime()+n*864e5)};
 companies.forEach(c=>{
  if(phase(c)==='Encerrada')return;
  if(implDone(c)&&revOf(c).tipo==='revisoes'){const it=cicloAtual(c);if(it){
   if(it.st==='Preciso entrar em contato'&&ate(it.de,7))out.push({k:'rev'+c.idx,c,tipo:'Revisão',txt:'Contatar o cliente para marcar a '+revNome(revOf(c),it)+' (revisar entre '+it.de.slice(0,5)+' e '+it.ate.slice(0,5)+')',prazo:it.ate,abrir:'acomp'});
   if(it.st==='Aguardando cliente')out.push({k:'rc'+c.idx,c,tipo:'Retorno do cliente',txt:'Retorno esperado do cliente sobre a '+revNome(revOf(c),it),prazo:it.ate,abrir:'acomp'});
   confsDe(it).filter(({a,x})=>a!=='Sucesso do Cliente'&&semResposta(x)).forEach(({a})=>out.push({k:'gs'+c.idx+a,c,tipo:'Revisão',txt:'Cobrar '+gestorDe(c,a)+' ('+a+') sobre a confirmação',prazo:today(),abrir:'acomp'}))}}
  const a=acsOf(c);if(['Link enviado','Link aberto','Pendente de ajuste'].includes(a.st))out.push({k:'ac'+c.idx,c,tipo:'Retorno do cliente',txt:'Checklist de Permissões ainda não preenchido',prazo:a.sentAt?addDays(a.sentAt,SAUDE_CFG.acessosDias):today(),abrir:'ficha'});
  if(c.prior&&c.confirmed&&transOf(c)!=='Concluída'&&!c.trPrazo)out.push({k:'tr'+c.idx,c,tipo:'Transição de entrada',txt:'E-mail diário à contabilidade anterior até ela informar um prazo',prazo:today(),abrir:'tr'});
  if(c.confirmed&&!c.map.accept&&(c.map.sallinSentAt&&!mapReady(c)||c.map.pub))out.push({k:'mp'+c.idx,c,tipo:'Mapa',txt:!mapReady(c)?'Mapa aguardando o Sallin':'Mapa aguardando aceites dos gestores ('+mapPassed(c.map).length+'/'+mapAreas.length+')',prazo:addDays(c.created,2),abrir:'mapa'});
  if(c.welcomeDone&&!trainOf(c).date&&!implDone(c))out.push({k:'tn'+c.idx,c,tipo:'Treinamento',txt:'Treinamento ainda sem data: contatar o cliente',prazo:today(),abrir:'ficha'});
  if(inOffboarding(c)){const o=offOf(c);
   if(o.distrato.envio&&!offDone(c,'assinado'))out.push({k:'ds'+c.idx,c,tipo:'Saída',txt:'Distrato aguardando assinatura há '+daysSince(o.distrato.envio.em.slice(0,10))+' dias',prazo:today(),abrir:'off'});
   if(o.saida)Object.entries(OFF_ENTREGA).forEach(([k,sec])=>{const d=addDays(o.saida,EXIT_OFFSET[k]);if(!offStepDone(c,k)&&ate(d,7))out.push({k:'en'+c.idx+k,c,tipo:'Saída',txt:'Entrega '+sec+(parseDate(d)<hoje?' atrasada':' vence em breve'),prazo:d,abrir:'off'})});
   if(o.saida&&!offDone(c,'athenas')&&athenasData(c)===today())out.push({k:'at'+c.idx,c,tipo:'Saída',txt:'Hoje: registrar a data de saída no Athenas 3000 (última competência fechada)',prazo:today(),abrir:'off'});}
 });
 /* prazo do cliente: distribuição de lucros até o dia 5 (lê o módulo Distribuição de Lucros) */
 const dia=hoje.getDate(),prox=dia<=5?fmt(new Date(hoje.getFullYear(),hoje.getMonth(),5)):fmt(new Date(hoje.getFullYear(),hoje.getMonth()+1,5));
 const lu=companies.filter(c=>phase(c)!=='Encerrada'&&lucrosOf(c).vinculado&&(implDone(c)||c.antigo)&&!inOffboarding(c));
 if(lu.length&&ate(prox,10))out.push({k:'lucros'+prox,c:null,lista:lu,tipo:'Prazo do cliente',txt:'Distribuição de lucros até '+prox.slice(0,5)+': lembrar '+lu.length+' empresas (módulo Distribuição de Lucros)',prazo:prox,abrir:'lista'});
 return out.sort((x,y)=>sortKey(x.prazo).localeCompare(sortKey(y.prazo)));
}

/* ---- marcos do onboarding: visão por cima das etapas do Radar (o modelo não é apagado) ----
   1 Entrada e cadastro · 2 Mapa de Inclusão · 3 Boas-vindas · 4 Treinamento e acessos · 5 Transição de entrada · 6 Acompanhamento e encerramento.
   Cada marco mostra responsável, prazo, status e quem espera quem (Contplan ou cliente). */
const MARCOS=['Entrada e cadastro','Mapa de Inclusão','Boas-vindas','Treinamento e acessos','Transição de entrada','Acompanhamento e encerramento'];
const REV_CRITERIOS={1:['Acessos funcionando','Documentos chegando pelo Portal'],2:['Um ciclo de processamento fechado','Dificuldades tratadas'],3:['Usa as plataformas','Envia documentos sem ajuda','Sem pendência crítica','Sem reclamação aberta']};
function marcosOf(c){
 const k=cadOf(c),cardOk=c!==TEST||c.cardIssue==='resolved',q=qstOf(c),t=trainOf(c),a=acsOf(c),tr=transOf(c),r=revOf(c),it=cicloAtual(c);
 const mk=(n,resp,prazo,done,na,iniciado,espera,lado)=>{const st=na?'Não se aplica':done?'Concluído':parseDate(prazo)&&parseDate(prazo)<TODAY0()?'Atrasado':iniciado?'Em andamento':'Não iniciado';return {n,t:MARCOS[n-1],resp,prazo:prazo||'—',st,done,na,espera:done||na?'—':espera,lado:done||na?'':lado}};
 const cli=['Link enviado','Link aberto','Pendente de ajuste'].includes(a.st);
 const docsPend=c.prior&&(c.docs||[]).some(d=>['Pendente','Solicitado','Cobrado'].includes(d.st));
 return [
  mk(1,'Operações',addDays(c.created,2),c.confirmed&&Boolean(k.tareffa&&k.agidesk),false,true,cardOk?'Contplan · Operações cadastra':'Comercial · completar o cartão','Contplan'),
  mk(2,'Operações · Sallin · gestores',addDays(c.created,2),c.map.accept,false,c.confirmed,!c.confirmed?'Contplan · cadastro':c.map.loaded===false?'Radar · dados sobem em 1 dia':!mapReady(c)?'Sallin · aprovar o mapa':!c.map.pub?'Contplan · publicar aos gestores':'Gestores · aceites','Contplan'),
  mk(3,'Sucesso do Cliente',c.date?c.date.slice(0,10):'',c.welcomeDone,false,Boolean(c.date),!c.date?'Contplan · contatar o cliente':q.st==='Enviado'?'Cliente · responder o questionário':'Contplan · Sucesso do Cliente',q.st==='Enviado'?'Cliente':'Contplan'),
  mk(4,'Operações',t.date?t.date.slice(0,10):'',a.st==='Concluído',false,Boolean(t.date),!t.date?'Contplan · marcar o treinamento':cli?'Cliente · preencher o Checklist de Permissões':'Contplan · Operações',cli?'Cliente':'Contplan'),
  mk(5,'Operações',c.trPrazo||'',tr==='Concluída',!c.prior,tr!=='Pendente',docsPend?'Contabilidade anterior · enviar documentos':'Contplan · conferir com os setores',docsPend?'Cliente':'Contplan'),
  mk(6,'Sucesso do Cliente',it?it.ate:'',Boolean(r.bastao),false,implDone(c),it&&it.st==='Aguardando cliente'?'Cliente · responder sobre a revisão':'Contplan · Sucesso do Cliente',it&&it.st==='Aguardando cliente'?'Cliente':'Contplan')
 ];
}
const marcoAtual=c=>{const m=marcosOf(c);return m.find(x=>!x.done&&!x.na)||m[5]};
/* com quem está a bola: Contplan ou cliente (contabilidade anterior conta como lado do cliente) */
function bolaDe(c){if(inOffboarding(c))return offOf(c).distrato.envio&&!offDone(c,'assinado')?'Cliente':'Contplan';if(ehAtiva(c))return 'Contplan';return marcoAtual(c).lado||'Contplan'}
/* cada tarefa do checklist do Radar cai num marco (as etapas do modelo continuam disponíveis) */
function marcoDaTarefa(sn,t){
 if(sn==='Pré-Onboarding')return 1;
 if(/mapa/i.test(t))return 2;
 if(/transição|saldos|documentação recebida/i.test(t))return 5;
 if(/treinamento|checklist de permissões|acessos|orientações/i.test(t))return 4;
 if(sn==='Backoffice')return 1;
 if(sn==='Boas-Vindas')return 3;
 if(/revisão|bastão|balancetes|folhas|sped|conclusão/i.test(t))return 6;
 if(sn==='Implantação Fiscal')return 4;
 return 6;
}
/* tempo de cadastro e mapa (meta de 2 dias): datas fictícias para as empresas de exemplo */
function tempoCadastro(c){if(!c.confirmed)return null;if(c.confirmedAt)return Math.max(0,diasEntre(c.created,c.confirmedAt));return c.idx%4}
function tempoMapa(c){if(!c.map.accept)return null;if(c.mapAcceptedAt)return Math.max(0,diasEntre(c.created,c.mapAcceptedAt));return 1+c.idx%4}

/* ---- configuração dos modelos de onboarding (abas Etapas, Grupos e Atividades), catálogo enxuto, sem duplicata ----
   As contagens "no Radar" são as observadas em 25/11/2026; a demonstração mostra o catálogo sem repetição e com ordem sequencial. */
const CATALOGO_BASE={
 modelos:[
  {id:'padrao',nome:'Onboarding Padrão',desc:'Para clientes que ainda não conhecem a Contplan',ativo:true},
  {id:'outsourcing',nome:'Onboarding Operação Outsourcing',desc:'Para clientes onde trabalhamos com o sistema do cliente',ativo:true},
  {id:'simplificado',nome:'Onboarding Simplificado',desc:'Para clientes que já conhecem a Contplan',ativo:false}
 ],
 etapas:{
  padrao:[['Backoffice','Operações (no Radar: Sucesso do Cliente)',19],['Boas Vindas','Sucesso do Cliente',7],['Implantação CS','Sucesso do Cliente',10],['Implantação DP','DP',3],['Implantação Fiscal','Fiscal',15],['Implantação Contábil','Contabilidade',9],['Fechamento','Sucesso do Cliente',10]],
  outsourcing:[['Pré-Onboarding','Comercial',2],['Backoffice','Operações (no Radar: Sucesso do Cliente)',19],['Boas Vindas','Sucesso do Cliente',7],['Implantação CS','Sucesso do Cliente',10],['Implantação DP','DP',3],['Implantação Fiscal','Fiscal',15],['Implantação Contábil','Contabilidade',9],['Fechamento','Sucesso do Cliente',10]],
  simplificado:[['Backoffice','Operações',8],['Boas Vindas','Sucesso do Cliente',3],['Implantação CS','Sucesso do Cliente',4],['Implantação técnica','DP, Fiscal e Contábil',6],['Fechamento','Sucesso do Cliente',3]]
 },
 grupos:[
  ['Cadastros','Backoffice','Operações','Todas'],['Mapa de Inclusão','Backoffice','Operações','Todas'],['Transição contábil (status vem do processo)','Backoffice','Operações','Todas'],
  ['Pré-Onboarding','Pré-Onboarding','Comercial','Outsourcing'],
  ['Reunião de boas-vindas','Boas Vindas','Sucesso do Cliente','Todas'],['Análise do Mapa Inclusão (Contábil, Fiscal e DP)','Boas Vindas','Contábil, Fiscal e DP','Todas'],
  ['Treinamento e acessos','Implantação CS','Operações','Todas'],['Validação de processos internos','Implantação CS','Operações','Todas'],
  ['Dados de funcionários e folhas','Implantação DP','DP','Todas'],['Procurações e parâmetros','Implantação Fiscal','Fiscal','Todas'],['Análise SPED Fiscal','Implantação Fiscal','Fiscal','Todas'],
  ['Implantação de saldos','Implantação Contábil','Contábil','Todas'],['Preenchimento de rejeitados','Implantação Contábil','Contábil','Todas'],
  ['Reunião de revisão (status vem do Acompanhamento)','Fechamento','Sucesso do Cliente','Todas'],['Elaboração do Book (Contábil, Fiscal e DP)','Fechamento','Contábil, Fiscal e DP','Todas']
 ],
 atividades:[
  ['Conferir o Cartão do Comercial e buscar IE e IM','Cadastros'],['Cadastrar no Athenas 3000','Cadastros'],['Confirmar no Radar','Cadastros'],['Cadastrar no Tareffa e no Agidesk','Cadastros'],['Contatos por área e Distribuição de Lucros','Cadastros'],['Validar o responsável pelo IRPF','Cadastros'],['Certificado digital','Cadastros'],
  ['Liberação do Mapa de Inclusão (status vem do Mapa)','Mapa de Inclusão'],['Abrir a Transição de Entrada','Transição contábil (status vem do processo)'],
  ['Coleta do questionário inicial','Pré-Onboarding'],['Recebimento do certificado digital','Pré-Onboarding'],
  ['Agendar a reunião (agendamento único)','Reunião de boas-vindas'],['Questionário de boas-vindas','Reunião de boas-vindas'],['Registrar os 3 combinados','Reunião de boas-vindas'],['E-mail pós-reunião com ata, gravação e contatos','Reunião de boas-vindas'],
  ['Elaborar questionamentos para a reunião (por setor)','Análise do Mapa Inclusão (Contábil, Fiscal e DP)'],
  ['Treinamento das plataformas','Treinamento e acessos','treino'],['Checklist de Permissões (formulário por link)','Treinamento e acessos'],['Criar usuários e enviar orientações','Treinamento e acessos'],['Agenda do Tareffa','Validação de processos internos'],
  ['Dados de funcionários e históricos','Dados de funcionários e folhas'],['1ª, 2ª e 3ª folha','Dados de funcionários e folhas'],
  ['Procurações','Procurações e parâmetros'],['Análise SPED Fiscal (ICMS / PIS-COFINS, quando houver apuração)','Análise SPED Fiscal'],
  ['Implantar os saldos do balancete de implantação','Implantação de saldos'],['1º, 2º e 3º balancete','Implantação de saldos'],['Preencher rejeitados','Preenchimento de rejeitados'],
  ['1ª, 2ª e 3ª revisão pela competência','Reunião de revisão (status vem do Acompanhamento)'],['Elaborar o Book','Elaboração do Book (Contábil, Fiscal e DP)']
 ]
};
/* a edição nas telas de configuração fica salva aqui, sem recalcular as empresas em andamento */
function catalogo(){if(!REV_CFG.catalogo){const b=CATALOGO_BASE;REV_CFG.catalogo={modelos:b.modelos.map(m=>({...m})),etapas:Object.fromEntries(Object.entries(b.etapas).map(([k,v])=>[k,v.map(([nome,resp,radar])=>({nome,resp,radar,ativo:true,desc:''}))])),grupos:b.grupos.map(([nome,etapa,setor,celula])=>({nome,etapa,setor,celula,ativo:true})),atividades:b.atividades.map(([nome,grupo,liga])=>({nome,grupo,liga:liga||''}))}}return REV_CFG.catalogo}
/* Diário do Cliente no formato do Radar: tipo, título, setores, célula, categoria, prioridade, canal, humor, status e responsável */
const DIA_TIPOS=['Reclamação','Evidência','Reunião','Ligação','Mensagem','Ponto de atenção','Revisão','Solicitação de saída','Outro'];
const DIA_SETORES=['DP','Fiscal','Contábil','Sucesso do cliente','Societário','Financeiro / Limpeza','RH','TI','Comercial','Direção','Inovação','Integração','Reforma Tributária'];
const DIA_CELULAS=['Outsourcing','Ágile','Smart','Apoio'];
const DIA_CATEGORIAS=['Atendimento','Prazo','Erro','Documento','Acesso às plataformas','Cobrança','Elogio','Outro'];
const DIA_PRIORIDADES=['Baixa','Média','Alta'];
const DIA_CANAIS=['E-mail','WhatsApp','Portal','Reunião','Telefone'];
const DIA_HUMOR=['','Cliente bravo','Cliente preocupado','Cliente satisfeito'];
const DIA_STATUS=['Aberta','Em tratativa','Em acompanhamento','Resolvida'];
const celulaDia=c=>({Agile:'Ágile',Smart:'Smart',Outsourcing:'Outsourcing'})[c.cell]||'Apoio';
const setorDia=a=>({'Sucesso do Cliente':'Sucesso do cliente','Operações':'Sucesso do cliente','Financeiro':'Financeiro / Limpeza'})[a]||a;
function diaNorm(c,e){
 if(!e.titulo)e.titulo=e.desc.length>70?e.desc.slice(0,67)+'…':e.desc;
 if(!e.setores)e.setores=[setorDia(e.area||'Sucesso do Cliente')];
 if(!e.celula)e.celula=celulaDia(c);
 if(!e.categoria)e.categoria=e.tipo==='Revisão'?'Atendimento':e.tipo==='Reclamação'?'Erro':'Outro';
 if(!e.prioridade)e.prioridade=e.tipo==='Reclamação'?'Alta':'Média';
 if(!e.canal)e.canal=e.tipo==='Revisão'?'Reunião':'E-mail';
 if(e.humor==null)e.humor='';
 if(!e.status||e.status==='Aberta'&&e.back)e.status=e.back?'Em acompanhamento':['Reclamação','Ponto de atenção'].includes(e.tipo)?'Aberta':'Resolvida';
 if(!e.resp)e.resp=['Reclamação','Ponto de atenção'].includes(e.tipo)?'Operações':(e.autor||'Sucesso do Cliente');
 if(!e.autor)e.autor='Sem autor (registro anterior)';
 return e;
}
/* registros de exemplo para o Diário ter volume (fictícios) */
function seedDiario(){
 if(REV_CFG.diarioSeed)return;REV_CFG.diarioSeed=true;
 const by=n=>companies.find(c=>c.name.startsWith(n)),d=n=>addDays(today(),-n);
 const add=(n,dias,o)=>{const c=by(n);if(!c)return;(c.diary=c.diary||[]).push(Object.assign({desc:'',date:d(dias),back:'',origem:'Manual'},o))};
 add('Estrela Guia',0,{tipo:'Reclamação',titulo:'Guia do DAS com valor diferente do esperado',desc:'Cliente ligou dizendo que o DAS de outubro veio com valor maior. Pediu conferência.',autor:'Larissa Melo',area:'Fiscal',setores:['Fiscal'],categoria:'Erro',prioridade:'Alta',canal:'Telefone',humor:'Cliente bravo',status:'Aberta',resp:'Operações'});
 add('Bosque Verde',0,{tipo:'Reunião',titulo:'Alinhamento sobre o envio de notas pelo Portal',desc:'Combinado que as notas de entrada vão pelo Portal até o dia 5.',autor:'Nicole',area:'Sucesso do Cliente',setores:['Sucesso do cliente','Fiscal'],categoria:'Documento',prioridade:'Média',canal:'Reunião',status:'Resolvida',resp:'Nicole'});
 add('Canela Fina',1,{tipo:'Mensagem',titulo:'Dúvida sobre férias de dois funcionários',desc:'RH do cliente perguntou como lançar férias coletivas em dezembro.',autor:'Helena Castro',area:'DP',setores:['DP','RH'],categoria:'Atendimento',prioridade:'Média',canal:'WhatsApp',status:'Em tratativa',resp:'DP'});
 add('Aurora',1,{tipo:'Evidência',titulo:'Extrato bancário recebido com atraso',desc:'Extrato de outubro chegou dia 12, depois do prazo combinado.',autor:'Bruna Lima',area:'Contábil',setores:['Contábil'],categoria:'Prazo',prioridade:'Baixa',canal:'Portal',status:'Resolvida',resp:'Contábil'});
 add('Cais do Porto',3,{tipo:'Ligação',titulo:'Cobrança de honorários em aberto',desc:'Financeiro do cliente pediu parcelamento dos honorários de setembro a novembro.',autor:'Iara Costa',area:'Financeiro',setores:['Financeiro / Limpeza','Direção'],categoria:'Cobrança',prioridade:'Alta',canal:'Telefone',humor:'Cliente preocupado',status:'Em acompanhamento',back:'Proposta de parcelamento enviada; aguardando aceite.',resp:'Financeiro'});
 add('Dunas Turismo',5,{tipo:'Reclamação',titulo:'Acesso ao Portal bloqueado',desc:'Dois usuários não conseguiam entrar no Portal do Cliente.',autor:'Paulo Henrique',area:'Fiscal',setores:['TI','Sucesso do cliente'],categoria:'Acesso às plataformas',prioridade:'Média',canal:'E-mail',status:'Resolvida',back:'Senhas redefinidas e orientação enviada.',resp:'Operações'});
 add('Ecoar',6,{tipo:'Mensagem',titulo:'Pedido de reunião com a Contábil',desc:'Cliente quer entender o balancete de outubro antes da revisão.',autor:'Sílvia Matos',area:'Contábil',setores:['Contábil'],categoria:'Atendimento',prioridade:'Baixa',canal:'E-mail',status:'Aberta',resp:'Contábil'});
 add('Delta',8,{tipo:'Evidência',titulo:'Documentos societários entregues à nova contabilidade',desc:'Contrato social e alterações enviados por e-mail à nova contabilidade.',autor:'Marta Sá',area:'Societário',setores:['Societário'],categoria:'Documento',prioridade:'Média',canal:'E-mail',status:'Resolvida',resp:'Societário'});
}

/* ---- mapa: dados sobem no dia seguinte ao Confirmar no Radar ---- */
const mapLoaded=c=>c.map.loaded!==false&&c.confirmed;

/* ---- revisões do acompanhamento (ciclos) ----
   A Contplan trabalha por competência de processamento: a competência M é processada no mês M+1.
   A revisão da competência M acontece no fim de M+1 ou início de M+2 (ex.: entrada em 12/2026 → 1ª revisão no fim de janeiro ou início de fevereiro de 2027).
   Jornada: Onboarding → 1º ciclo → 2º ciclo → 3º ciclo → Passagem de bastão (a mesma empresa do começo ao fim; concluir um ciclo libera o próximo).
   Agile e Outsourcing: cada ciclo é uma revisão (reunião em que as áreas mostram o trabalho do mês), com uma ou mais sessões,
   confirmação interna por setor (o supervisor da célula) e cronograma automático. Smart: acompanhamento simples, sem reuniões de revisão. */
const REV_AREAS=['Contábil','Fiscal','DP'];
const PERFIL_TAGS=['Organizada','Desorganizada','Sem funcionários','Holding','Muitas filiais','Envia tudo pelo Portal','Depende de cobrança','Precisa de mais treinamento','Sócio participativo'];
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const REV_SETORES=['Sucesso do Cliente','DP','Fiscal','Contábil'];            /* ordem fixa do cronograma */
const REV_SIGLA={'Sucesso do Cliente':'SC','DP':'DP','Fiscal':'Fiscal','Contábil':'Contábil'};
const REV_COR={'Sucesso do Cliente':'#3987e5','DP':'#d95926','Fiscal':'#199e70','Contábil':'#c98500'};
const REV_MIN_PADRAO={'Sucesso do Cliente':10,'DP':10,'Fiscal':10,'Contábil':15};   /* a validar */
const REV_STATUS=['Preciso entrar em contato','Contato realizado','Aguardando cliente','Cliente respondeu','Agendamento em andamento','Pré-agendado','Aguardando confirmação interna','Revisão agendada','Em preparação','Revisão realizada','Aguardando pendências pós-revisão','Bloqueado','Concluído'];
const REV_COLUNAS=[['A contatar',['Preciso entrar em contato']],['Em andamento',['Contato realizado','Aguardando cliente','Cliente respondeu','Agendamento em andamento','Pré-agendado','Aguardando confirmação interna']],['Agendada',['Revisão agendada','Em preparação']],['Realizada',['Revisão realizada','Aguardando pendências pós-revisão','Concluído']],['Bloqueada',['Bloqueado']]];
const REV_MANUAIS=['Preciso entrar em contato','Contato realizado','Aguardando cliente','Cliente respondeu','Agendamento em andamento','Pré-agendado','Bloqueado'];
const REV_FASE_CONF=['Pré-agendado','Agendamento em andamento','Aguardando confirmação interna','Revisão agendada','Em preparação'];
const CONF_ST=['Aguardando confirmação','Confirmado','Indisponível','Sugeriu novo horário'];
const ETAPAS_JORNADA=['Onboarding','1º ciclo','2º ciclo','3º ciclo','Passagem de bastão'];
const revRealizada=it=>['Revisão realizada','Aguardando pendências pós-revisão','Concluído'].includes(it.st);
function compAdd(comp,n){const [m,y]=comp.split('/').map(Number);const d=new Date(y,m-1+n,1);return String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()}
function lastWeekday(y,m){const d=new Date(y,m+1,0);while(d.getDay()===0||d.getDay()===6)d.setDate(d.getDate()-1);return d}
const diaUtil=d=>d.getDay()!==0&&d.getDay()!==6;
function nUteisDoFim(y,m,n){const d=new Date(y,m+1,0);let k=0;while(true){if(diaUtil(d)&&++k===n)return d;d.setDate(d.getDate()-1)}}
function nUteisDoInicio(y,m,n){const d=new Date(y,m,1);let k=0;while(true){if(diaUtil(d)&&++k===n)return d;d.setDate(d.getDate()+1)}}
function uteisDesde(s){const a=parseDate(s);if(!a)return 0;const d=new Date(a),t=TODAY0();let k=0;while(d<t){d.setDate(d.getDate()+1);if(diaUtil(d))k++}return k}
/* janela: dos 5 últimos dias úteis do mês de processamento aos 5 primeiros do mês seguinte (a validar) */
function revWindow(comp){
 const [m,y]=comp.split('/').map(Number),pm=new Date(y,m,1),nm=new Date(y,m+1,1);
 return {proc:MES[pm.getMonth()]+' de '+pm.getFullYear(),janela:'fim de '+MES[pm.getMonth()]+' ou início de '+MES[nm.getMonth()],sugerida:fmt(lastWeekday(pm.getFullYear(),pm.getMonth())),
  de:fmt(nUteisDoFim(pm.getFullYear(),pm.getMonth(),5)),ate:fmt(nUteisDoInicio(nm.getFullYear(),nm.getMonth(),5))};
}
function firstComp(c){return (c.entry||c.created).slice(3)}
const gestorDe=(c,a)=>a==='Sucesso do Cliente'?'Nicole':((TEAM[a]||{})[c.cell||'Smart']||{}).sup||'Gestor '+a;
const areasRev=c=>['Sucesso do Cliente',...['DP','Fiscal','Contábil'].filter(a=>(SVC_AREAS[c.services]||SVC_AREAS['Todos']).includes(a))];
const GESTORES=[...new Set(['Contábil','Fiscal','DP'].flatMap(a=>['Agile','Outsourcing','Smart'].map(cl=>TEAM[a][cl].sup+' · '+a+' '+cl)))];
function novaConf(a,st){return {st:st||(a==='Sucesso do Cliente'?'Confirmado':'Aguardando confirmação'),min:REV_MIN_PADRAO[a],sugData:'',sugHora:'',obs:'',pedidoEm:'',respEm:'',por:a==='Sucesso do Cliente'?'Nicole':'',pronto:false,prontoEm:'',lembretes:0}}
function novaSessao(c,nome,areas,data,hora){return {id:'s'+Math.random().toString(36).slice(2,8),nome,data:data||'',hora:hora||'',areas:[...areas],contato:crmGet(c,'contato','Nome').v||'',emails:'',link:'',conf:Object.fromEntries(areas.map(a=>[a,novaConf(a)]))}}
function novoCiclo(c,n,comp,extra){const w=revWindow(comp);
 return {n,comp,extra:Boolean(extra),sugerida:w.sugerida,de:w.de,ate:w.ate,data:'',st:'Preciso entrar em contato',motivoBloqueio:'',sessoes:[],convite:null,
  registro:{experiencia:'',prazos:'',feedback:'',compromissos:''},setores:Object.fromEntries(REV_AREAS.map(a=>[a,{docs:'',acessos:'',dific:'',pend:'',resp:'',prox:''}])),
  aval:{plataformas:'',portal:'',auxilio:'',treino:''},perfil:[],perfilObs:'',ata:'',pontos:{cliente:[],operacao:[],empresa:[]},conjunta:[],hist:[],realizadaEm:'',concluidoEm:''}}
function cicloFeito(it,data){
 Object.assign(it,{st:'Concluído',data,realizadaEm:data,concluidoEm:data,perfil:it.n===1?['Organizada']:[],
  registro:{experiencia:'Boa: o cliente se sente atendido e sabe com quem falar.',prazos:'Sim, entregas no prazo.',feedback:'Revisão das entregas do mês com as áreas.',compromissos:''},
  aval:{plataformas:'Sim',portal:'Sim',auxilio:'Pouco',treino:'Não'}});
 REV_AREAS.forEach(a=>it.setores[a]={docs:'Recebidos pelo Portal',acessos:'Sem dificuldade',dific:'',pend:'',resp:'',prox:''});
}
function revLog(c,it,acao,det){(it.hist=it.hist||[]).unshift({em:nowStamp(),acao,det:det||'',por:USUARIO})}
/* cenários fictícios para o quadro de revisões ter casos em todas as colunas */
const REV_CENARIOS={
 'Bosque Verde Alimentos Ltda':(c,r)=>{cicloFeito(r.itens[0],'30/09/2026');cicloFeito(r.itens[1],'30/10/2026');const it=r.itens[2];
  const s=novaSessao(c,'Revisão completa',areasRev(c),'01/12/2026','10:00');Object.assign(it,{st:'Aguardando confirmação interna',data:'01/12/2026'});
  Object.values(s.conf).forEach(x=>{if(!x.pedidoEm)x.pedidoEm='20/11/2026, 09:00'});
  Object.assign(s.conf['DP'],{st:'Confirmado',respEm:'21/11/2026, 10:12',por:gestorDe(c,'DP')});
  Object.assign(s.conf['Fiscal'],{st:'Sugeriu novo horário',sugData:'02/12/2026',sugHora:'14:00',obs:'No dia 1º fecho a apuração do ICMS.',respEm:'21/11/2026, 16:40',por:gestorDe(c,'Fiscal')});
  it.sessoes=[s];it.hist=[{em:'20/11/2026, 09:00',acao:'Confirmação pedida aos gestores',det:'Sessão Revisão completa, 01/12/2026 às 10:00',por:'Nicole'}];
  notify(c,'Caio Reis','Confirme se pode participar da 3ª revisão de '+c.name+' em 01/12/2026 às 10:00 (Contábil) e quanto tempo precisa.','revisao')},
 'Canela Fina Cosméticos Ltda':(c,r)=>{cicloFeito(r.itens[0],'30/10/2026');const it=r.itens[1];
  const s1=novaSessao(c,'Sessão DP',['Sucesso do Cliente','DP'],'27/11/2026','14:00'),s2=novaSessao(c,'Sessão Fiscal + Contábil',['Sucesso do Cliente','Fiscal','Contábil'],'27/11/2026','15:00');
  [s1,s2].forEach(s=>Object.entries(s.conf).forEach(([a,x])=>Object.assign(x,{st:'Confirmado',pedidoEm:'18/11/2026, 11:00',respEm:'19/11/2026, 09:30',por:gestorDe(c,a)})));
  s1.conf['DP'].min=15;s1.conf['DP'].pronto=true;s1.conf['DP'].prontoEm='24/11/2026, 17:00';s2.conf['Fiscal'].min=20;s2.conf['Contábil'].min=25;
  s1.link='https://reuniao.exemplo.com/rev-canela-dp';s2.link='https://reuniao.exemplo.com/rev-canela-fc';
  Object.assign(it,{st:'Em preparação',data:'27/11/2026',sessoes:[s1,s2],convite:{em:'20/11/2026, 10:00',para:'ana.souza@exemplo.com.br'}})},
 'Dunas Turismo Ltda':(c,r)=>{['30/08/2026','30/09/2026','30/10/2026'].forEach((d,k)=>cicloFeito(r.itens[k],d));r.itens.forEach(it=>it.conjunta=['Dunas Receptivo Ltda'])},
 'Dunas Receptivo Ltda':(c,r)=>{['30/08/2026','30/09/2026','30/10/2026'].forEach((d,k)=>cicloFeito(r.itens[k],d));r.itens.forEach(it=>it.conjunta=['Dunas Turismo Ltda']);r.decisao='Encerrado'},
 'Ecoar Engenharia Ltda':(c,r)=>{const it=r.itens[0];it.st='Pré-agendado';it.data='03/12/2026';it.sessoes=[novaSessao(c,'Revisão completa',areasRev(c),'03/12/2026','10:00')]},
 'Estação Norte IV':(c,r)=>{r.itens[0].st='Contato realizado'},
 'Estação Norte III':(c,r)=>{r.itens[0].st='Bloqueado';r.itens[0].motivoBloqueio='Cliente sem retorno há duas semanas'}
};
function revOf(c){
 if(!c.rev){
  const tipo=c.cell==='Smart'?'adaptacao':'revisoes',c0=firstComp(c);
  c.rev={tipo,itens:[0,1,2].map(n=>novoCiclo(c,n+1,compAdd(c0,n))),decisao:'',ext:null,bastao:null};
  if(c.antigo){c.rev.itens.forEach(it=>cicloFeito(it,it.sugerida));c.rev.decisao='Encerrado';c.rev.bastao={em:c.rev.itens[2].sugerida,por:'registro anterior',resumo:'',para:[]}}
  else if(REV_CENARIOS[c.name]&&implDone(c))REV_CENARIOS[c.name](c,c.rev);
 }
 return c.rev;
}
const revFeitas=c=>revOf(c).itens.filter(revRealizada).length;
const revConcluidos=c=>revOf(c).itens.filter(it=>it.st==='Concluído').length;
function cicloAtual(c){const r=revOf(c);return r.itens.find(it=>it.st!=='Concluído')||null}
function nextRev(c){return cicloAtual(c)}
const cicloLiberado=(r,k)=>k===0||r.itens[k-1].st==='Concluído';
const cicloNome=it=>it.extra?'Ciclo extra':it.n+'º ciclo';
const revNome=(r,it)=>r.tipo==='revisoes'?(it.extra?'revisão extra':it.n+'ª revisão'):(it.extra?'acompanhamento extra':'acompanhamento '+it.n);
/* etapa da jornada: Onboarding → ciclos → Passagem de bastão → Carteira ativa */
function etapaJornada(c){
 if(!implDone(c))return {k:0,label:'Onboarding'};
 const r=revOf(c);
 if(r.bastao)return {k:5,label:'Carteira ativa'};
 if(r.decisao==='Encerrado')return {k:4,label:'Passagem de bastão'};
 const i=r.itens.findIndex(it=>it.st!=='Concluído');
 if(i===-1)return {k:3,label:'3º ciclo · decidir'};
 return {k:Math.min(i+1,3),label:cicloNome(r.itens[i])};
}
/* sessões: cronograma (ordem SC → DP → Fiscal → Contábil, só as áreas da sessão) e barra de 45 minutos */
function addMin(h,m){if(!h)return '';const [a,b]=h.split(':').map(Number),d=new Date(2000,0,1,a,b+Number(m||0));return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
function cronograma(s){let cur=s.hora,parou=!s.hora;return REV_SETORES.filter(a=>s.areas.includes(a)).map(a=>{const x=s.conf[a]||novaConf(a);
 if(parou||x.st!=='Confirmado'||!Number(x.min)){parou=true;return {a,ini:'A definir',fim:'A definir',min:Number(x.min)||0,st:x.st}}
 const ini=cur,fim=addMin(cur,x.min);cur=fim;return {a,ini,fim,min:Number(x.min),st:x.st}})}
function barraSessao(s){const segs=REV_SETORES.filter(a=>s.areas.includes(a)).map(a=>({a,min:Number((s.conf[a]||{}).min)||0,cor:REV_COR[a],st:(s.conf[a]||{}).st}));const total=segs.reduce((t,x)=>t+x.min,0);return {segs,total,dur:REV_CFG.duracao,passou:total>REV_CFG.duracao}}
const semResposta=x=>x.st==='Aguardando confirmação'&&x.pedidoEm&&uteisDesde(x.pedidoEm.slice(0,10))>=REV_CFG.semResposta;
const confsDe=it=>it.sessoes.flatMap(s=>s.areas.map(a=>({s,a,x:s.conf[a]})));
const todosConfirmaram=it=>it.sessoes.length>0&&confsDe(it).every(({x})=>x.st==='Confirmado');
/* status automático na fase de confirmação */
function statusAuto(c,it){
 if(!REV_FASE_CONF.includes(it.st)||!it.sessoes.length)return;
 const cs=confsDe(it).filter(({a})=>a!=='Sucesso do Cliente');if(!cs.some(({x})=>x.pedidoEm))return;
 const antes=it.st;
 it.st=cs.some(({x})=>['Indisponível','Sugeriu novo horário'].includes(x.st))||!todosConfirmaram(it)?'Aguardando confirmação interna':it.convite?'Em preparação':'Revisão agendada';
 if(antes!==it.st)revLog(c,it,'Status automático',antes+' → '+it.st);
}
/* horários propostos dentro da janela, sem chocar com outras sessões dos mesmos gestores (agenda pessoal: a validar) */
function horariosSugeridos(c,it){
 const out=[],ini=parseDate(it.de),fim=parseDate(it.ate),hoje=TODAY0(),areas=areasRev(c),gest=areas.map(a=>gestorDe(c,a));
 const ocupado=(d,h)=>companies.some(o=>o!==c&&o.rev&&o.rev.itens.some(x=>x.sessoes.some(s=>s.data===d&&s.hora===h&&s.areas.some(a=>gest.includes(gestorDe(o,a))))));
 for(const d=new Date(Math.max(ini,new Date(hoje.getTime()+864e5)));d<=fim&&out.length<3;d.setDate(d.getDate()+1)){if(!diaUtil(d))continue;for(const h of ['10:00','14:00','16:00']){if(out.length<3&&!ocupado(fmt(d),h)){out.push({d:fmt(d),h});break}}}
 return out;
}
/* caixa "Minhas confirmações": tudo que pede a resposta daquela pessoa, pendentes primeiro */
function minhasConfirmacoes(pessoa){
 const out=[];
 companies.forEach(c=>{if(!c.rev)return;c.rev.itens.forEach(it=>it.sessoes.forEach(s=>s.areas.forEach(a=>{const x=s.conf[a];if(a!=='Sucesso do Cliente'&&x.pedidoEm&&gestorDe(c,a)===pessoa)out.push({c,it,s,a,x})})))});
 const ord=x=>x.x.st==='Aguardando confirmação'?0:x.x.st==='Confirmado'&&!x.x.pronto&&!revRealizada(x.it)?1:2;
 return out.sort((p,q)=>ord(p)-ord(q)||sortKey(p.s.data||'99/99/9999').localeCompare(sortKey(q.s.data||'99/99/9999')));
}
const pendentesDe=p=>minhasConfirmacoes(p).filter(x=>x.x.st==='Aguardando confirmação').length;
/* próxima ação do acompanhamento */
function acaoRevisao(c){
 const r=revOf(c);
 if(r.bastao)return 'Carteira ativa: acompanhar no Índice SC';
 if(r.decisao==='Encerrado')return 'Fazer a passagem de bastão';
 const it=cicloAtual(c);if(!it)return 'Decidir: encerrar ou estender o acompanhamento';
 const nome=revNome(r,it);
 if(r.tipo!=='revisoes')return 'Registrar o '+nome+' (competência '+it.comp+')';
 switch(it.st){
  case 'Preciso entrar em contato':return 'Contatar o cliente para a '+nome+' (revisar entre '+it.de.slice(0,5)+' e '+it.ate.slice(0,5)+')';
  case 'Contato realizado':case 'Aguardando cliente':case 'Cliente respondeu':case 'Agendamento em andamento':return 'Combinar com o cliente o horário da '+nome;
  case 'Pré-agendado':return 'Pedir confirmação aos gestores ('+nome+')';
  case 'Aguardando confirmação interna':{const cs=confsDe(it).filter(({a})=>a!=='Sucesso do Cliente');const sug=cs.find(({x})=>['Indisponível','Sugeriu novo horário'].includes(x.st));if(sug)return 'Decidir o horário sugerido pelo '+REV_SIGLA[sug.a];
   const sr=cs.find(({x})=>semResposta(x));if(sr)return 'Cobrar '+gestorDe(c,sr.a)+' ('+sr.a+') · '+uteisDesde(sr.x.pedidoEm.slice(0,10))+' dias úteis sem resposta';return 'Aguardar a confirmação dos gestores'}
  case 'Revisão agendada':return 'Enviar o convite ao cliente';
  case 'Em preparação':return 'Realizar a '+nome+' em '+it.data+(it.sessoes[0]&&it.sessoes[0].hora?' às '+it.sessoes[0].hora:'');
  case 'Revisão realizada':return 'Concluir o '+cicloNome(it);
  case 'Aguardando pendências pós-revisão':return 'Resolver as pendências pós-revisão';
  case 'Bloqueado':return 'Desbloquear a '+nome+(it.motivoBloqueio?': '+it.motivoBloqueio:'');
 }
 return 'Acompanhar a '+nome;
}


/* ---- obrigações do cliente acompanhadas por Operações ---- */
const OBRIGACOES=[['lucros','Informar a distribuição de lucros','até o dia 5 de cada mês']];
function obrigOf(c){if(!c.obrig){c.obrig={lucros:{}};if(implDone(c)||c.antigo){c.obrig.lucros['10/2026']='No prazo';c.obrig.lucros['11/2026']=c.idx%4===0?'Atrasou':'No prazo'}}return c.obrig}

/* ---- tarefas do Checklist de Implantação (estado derivado + ajuste manual por tarefa) ----
   Cada tarefa: [título, estado] com estado true (feito), false (pendente) ou 'na' (não se aplica + motivo). */
const NA_PRIOR='Marcada como N/A automaticamente: empresa não possui contador anterior.';
function stages(c){
 const pr=v=>c.prior?v:'na';
 const tr=transOf(c);
 const S=[];
 if(c.cell==='Outsourcing') S.push({n:'Pré-Onboarding',g:'Comercial',off:0,d:'Etapa anterior ao Backoffice no modelo Operação Outsourcing.',a:[['Preencher o cartão e anexar os documentos iniciais',true]]});
 S.push({n:'Backoffice',g:'Operações',off:2,d:'Cadastros, parâmetros, Mapa de Inclusão e abertura da transição. Cadastros e mapa em até dois dias.',a:[
  ['Conferir os dados do Comercial e buscar IE e IM',Boolean(cadOf(c).ie&&cadOf(c).im)],['Cadastrar a empresa no Athenas',cadOf(c).athenas],['Confirmar no Radar (vincula a empresa)',c.confirmed],['Cadastrar a empresa no Tareffa e no Agidesk',Boolean(cadOf(c).tareffa&&cadOf(c).agidesk)],['Contatos por área completos (aba Contatos)',contatosCompletos(c)===CONTATO_AREAS.length],['Vincular sócios e Conta Sócios na Distribuição de Lucros',lucrosOf(c).vinculado],
  ['Mapa de Inclusão liberado (status vem do módulo Mapa)',c.map.accept],
  ['Abrir a Transição de Entrada (status vem do processo)',pr(tr!=='Pendente')],
  ['Enviar o convite do treinamento das plataformas',Boolean(trainOf(c).inviteSentAt)],['Realizar o treinamento',trainOf(c).done],
  ['Checklist de Permissões recebido (status vem do formulário)',['Recebido','Em conferência','Concluído'].includes(acsOf(c).st)],['Acessos criados (usuários no Portal Cliente)',Boolean(acsOf(c).createdAt)],['Orientações enviadas',Boolean(acsOf(c).guidedAt)]]});
 S.push({n:'Boas-Vindas',g:'Sucesso do Cliente',off:7,d:'Agendamento único da reunião de onboarding. As áreas analisam o mapa e preparam perguntas.',a:[
  ['Data e horário confirmados (lê o agendamento da ficha)',Boolean(c.date)],['Equipe da reunião confirmada',confirmedParticipants(c).length>0],['Questionário enviado ao cliente com a confirmação',qstOf(c).st!=='Não enviado'],['Questionário respondido e encaminhado às áreas',qstOf(c).st==='Encaminhado às áreas'],
  ['Áreas analisam o mapa (status vem dos aceites)',c.map.accept],['Realizar a reunião e registrar os combinados',c.welcomeDone],
  ['Enviar ata, gravação e contatos ao cliente',c.welcomeDone]]});
 S.push({n:'Implantação CS',g:'Sucesso do Cliente',off:30,d:'Validar com as áreas se a documentação recebida é suficiente. As revisões seguem no Acompanhamento.',a:[
  ['Validar a documentação recebida com as áreas',pr(tr==='Concluída')],['Agendar a 1ª revisão (competência '+firstComp(c)+')',c.welcomeDone]]});
 S.push({n:'Implantação DP',g:'Departamento Pessoal',off:30,d:'Acompanhar a liberação da primeira, segunda e terceira folhas de pagamento.',a:[['Liberar a 1ª, 2ª e 3ª folhas de pagamento',implDone(c)]]});
 S.push({n:'Implantação Fiscal',g:'Fiscal',off:30,d:'Particularidades, documentos, acessos e Análise SPED Fiscal (subitens condicionais agrupados).',a:[
  ['Registrar particularidades e conferir documentos',c.map.accept],['Testar acessos e revisar cadastros',accLevel(c)>=3],['Análise SPED Fiscal (ICMS / PIS-COFINS, quando houver apuração)',implDone(c)]]});
 S.push({n:'Implantação Contábil',g:'Contábil',off:45,d:'Implantar saldos e acompanhar o primeiro, segundo e terceiro balancetes.',a:[['Implantar os saldos (usa o balancete da Transição)',pr(tr==='Concluída')],['Acompanhar o 1º, 2º e 3º balancetes',implDone(c)]]});
 S.push({n:'Fechamento',g:'Sucesso do Cliente',off:60,d:'Registrar a conclusão operacional.',a:[['Registrar a conclusão operacional',implDone(c)],['Passagem de bastão: particularidades no Cadastro e pesquisa NPS (status vem do Acompanhamento)',Boolean(revOf(c).bastao)]]});
 S.forEach(s=>{
  s.a=s.a.map(([t,v],k)=>{
   const key=s.n+'|'+k, base=v==='na'?'N/A':v?'Concluído':'Pendente';
   const st=c.taskSt[key]||base;
   const due=s.n==='Boas-Vindas'&&c.date?c.date.slice(0,10):addDays(c.anchor,s.off);
   const late=st==='Pendente'&&parseDate(due)&&parseDate(due)<new Date(new Date().toDateString());
   return {t,key,st:late?'C/ Atraso':st,base,due,why:v==='na'?NA_PRIOR:''};
  });
  const live=s.a.filter(x=>x.st!=='N/A');
  s.na=s.a.length-live.length;s.tot=live.length;s.done=live.filter(x=>x.st==='Concluído').length;
  s.pct=s.tot?Math.round(s.done/s.tot*100):0;
  s.st=!s.tot?'N/A':s.done===s.tot?'Concluída':s.done||live.some(x=>x.st==='Em andamento')?'Em andamento':'A iniciar';
 });
 return S;
}
function progressOf(c){const S=stages(c);const tot=S.reduce((a,s)=>a+s.tot,0),dn=S.reduce((a,s)=>a+s.done,0);return {S,tot,dn,pct:tot?Math.round(dn/tot*100):0,na:S.reduce((a,s)=>a+s.na,0)}}

/* ---- utilidades de interface ---- */
function badge(text,cls){const s=document.createElement('span');s.className='badge '+cls;s.textContent=text;return s}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function icon(id,size){const ns='http://www.w3.org/2000/svg';const s=document.createElementNS(ns,'svg');s.setAttribute('width',size||16);s.setAttribute('height',size||16);s.setAttribute('aria-hidden','true');const u=document.createElementNS(ns,'use');u.setAttribute('href','#'+id);s.append(u);return s}
function cellPill(c){const n=cellOf(c);return el('span','pill '+(c.cell?'cell-'+c.cell.toLowerCase():'cell-none'),n)}
function toast(t){const x=get('toast');if(!x)return;x.textContent=t;clearTimeout(toast.t);toast.t=setTimeout(()=>x.textContent='',4200)}
function copyText(t,okMsg){
 const done=()=>toast(okMsg||'Link copiado.');
 try{navigator.clipboard.writeText(t).then(done,()=>toast('Não deu para copiar automaticamente. Link: '+t))}catch(e){toast('Link: '+t)}
}

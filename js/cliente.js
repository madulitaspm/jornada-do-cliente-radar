/* cliente.js · o que o cliente recebe, fora do Radar (identidade Contplan)
   1) o e-mail com o link exclusivo; 2) a página do formulário: Checklist de Permissões ou Questionário de boas-vindas.
   Visual do formulário real "Cadastro de Acessos" (referencias/formulario-acessos.html), com os campos que faltavam nele
   (quem preenche, permissões por área e empresas do grupo). Nada é enviado: tudo fica nesta demonstração. */
let cfDraft=null,cfCompany=null,cfPreview=false;
function blankUser(c){return {nome:'',cargo:'',email:'',tel:'',empresas:[c.name],plat:{},perm:{},docs:false,obs:''}}
const PLAT_LABEL={'Athenas':'Athenas Online','Agidesk':'Agidesk (chamados)','Portal do Cliente':'Portal do Cliente'};
const PLAT_GUIA=[
 ['Athenas Online',['Consultar e baixar guias, relatórios e informações dos funcionários.','Fazer admissões e lançar variáveis.','Verificar férias pendentes.','Revisar guias e consultar boletos de honorários da Contplan.']],
 ['Agidesk',['Abrir chamados para a Contplan e acompanhar atendimentos ou dúvidas técnicas que precisam de uma análise mais aprofundada.']],
 ['Portal do Cliente',['Acessar atalhos das demais plataformas e acompanhar prazos e datas.','Enviar documentos à contabilidade.','Informar distribuição de lucros.','Enviar notas fiscais com retenções.']]
];
const MAIL_CONTPLAN={acessos:'Operações Contplan <operacoes@contplan.exemplo>',quest:'Sucesso do Cliente Contplan <sucesso@contplan.exemplo>'};
const ico=(id,s)=>icon(id,s||18);
function cpOpen(){const d=get('clientForm');if(!d.open)d.showModal();d.scrollTop=0}

/* ---------- blocos visuais da página ---------- */
function cpTop(pre,em){
 const h=el('header','cp-top');const l=el('div','cp-top-left');const logo=el('span','cp-logo');logo.append(el('b',null,'contplan'),el('small',null,'CONTABILIDADE'));
 const t=el('h1');t.append(document.createTextNode(pre),el('em',null,em));l.append(logo,t);
 const s=el('span','cp-secure');s.append(ico('i-lock',15),document.createTextNode('Ambiente seguro'));h.append(l,s);return h;
}
function cpIntro(eyebrow,h2a,h2em,txt,chips,how){
 const sec=el('section','cp-intro');const hero=el('div','cp-hero');const copy=el('div','cp-hero-copy');
 const h2=el('h2');h2.append(document.createTextNode(h2a),el('em',null,h2em));copy.append(el('div','cp-eyebrow',eyebrow),h2,el('p',null,txt));
 const ch=el('div','cp-chips');chips.forEach(([i,t],k)=>{if(k)ch.append(el('span','sep'));const c=el('div','cp-chip');const b=el('i');b.append(ico(i,19));c.append(b,document.createTextNode(t));ch.append(c)});copy.append(ch);
 const art=el('div','cp-hero-art');art.setAttribute('aria-hidden','true');hero.append(copy,art);
 const aside=el('aside','cp-how');const hh=el('h2');hh.append(ico('i-info',24),document.createTextNode('Como funciona?'));const ol=el('ol');
 how.forEach((t,i)=>{const li=el('li');li.append(el('span',null,String(i+1)));const d=el('div');t.forEach(x=>d.append(typeof x==='string'?document.createTextNode(x):el('b',null,x.b)));li.append(d);ol.append(li)});aside.append(hh,ol);
 sec.append(hero,aside);return sec;
}
function cpCard(i,title,desc){const s=el('section','cp-card');const h=el('div','cp-card-head');const ic=el('span','cp-card-icon');ic.append(ico(i,24));const t=el('div');t.append(el('h3',null,title));if(desc)t.append(el('p',null,desc));h.append(ic,t);s.append(h);return s}
function cpNote(txt,warn,i){const n=el('div','cp-note'+(warn?' warn':''));n.append(ico(i||'i-info',18));const sp=el('span');if(Array.isArray(txt))txt.forEach(x=>sp.append(typeof x==='string'?document.createTextNode(x):el('strong',null,x.b)));else sp.textContent=txt;n.append(sp);return n}
function cpReadonly(label,val){const d=el('div','cp-readonly');d.append(el('span',null,label),el('strong',null,val));return d}
function cpField(label,req,input,full){const f=el('div','cp-field'+(full?' full':''));const l=el('label',null,label);if(req)l.append(el('small',null,' *'));if(input.id)l.htmlFor=input.id;f.append(l,input);return f}
function cpInput(id,val,set,type,ph){const i=document.createElement('input');i.id=id;i.type=type||'text';i.value=val||'';if(ph)i.placeholder=ph;i.oninput=()=>set(i.value);return i}
function cpChecks(label,items,obj,id,onch){const f=el('fieldset','cp-checks');f.append(el('legend',null,label));items.forEach(([k,t],j)=>{const l=el('label','cp-check');const cb=document.createElement('input');cb.type='checkbox';cb.id=id+'_'+j;cb.checked=Boolean(obj[k]);cb.onchange=()=>{obj[k]=cb.checked;if(onch)onch()};l.append(cb,document.createTextNode(t));f.append(l)});return f}
function cpBanner(t){const b=el('div','cp-demo');b.append(ico('i-eye',16),el('span',null,t));return b}
function cpFoot(t){return el('p','cp-footer',t)}
const fmtTel=v=>{const d=v.replace(/\D/g,'').slice(0,11);if(d.length<=2)return d;if(d.length<=6)return '('+d.slice(0,2)+') '+d.slice(2);const cut=d.length===11?7:6;return '('+d.slice(0,2)+') '+d.slice(2,cut)+'-'+d.slice(cut)};
const telOk=v=>/^\(\d{2}\) \d{4,5}-\d{4}$/.test(v||'');

/* ---------- 1) o e-mail que o cliente recebe ---------- */
function openClientEmail(c,tipo){
 const quest=tipo==='Questionário de boas-vindas',body=get('cfBody');body.replaceChildren();
 const a=acsOf(c),q=qstOf(c),nome=quest?(crmGet(c,'contato','Nome').v||'cliente'):((a.respondent&&a.respondent.name)||crmGet(c,'contato','Nome').v||'cliente');
 const para=quest?(q.sentTo||crmGet(c,'contato','E-mail').v||'(e-mail do contato)'):((a.respondent&&a.respondent.email)||'(e-mail de quem vai responder)');
 const enviado=quest?q.st!=='Não enviado':Boolean(a.link);
 body.append(cpSteps(1));
 if(!enviado)body.append(cpBanner(quest?'Prévia: este e-mail sai quando o Sucesso do Cliente confirmar a reunião de boas-vindas e enviar o questionário.':'Prévia: este e-mail sai quando Operações enviar o link, depois do treinamento das plataformas.'));
 const m=el('article','cp-mail');
 const hd=el('div','cp-mail-head');
 [['De',MAIL_CONTPLAN[quest?'quest':'acessos']],['Para',para],['Assunto',quest?'Reunião de boas-vindas confirmada · '+(c.date||'[data]')+' · questionário técnico':'Checklist de Permissões · '+c.name],['Data',quest?(q.sentAt||'quando for enviado'):(a.sentAt||'quando for enviado')]]
  .forEach(([k,v])=>{const r=el('div');r.append(el('span',null,k),el('b',null,v));hd.append(r)});
 m.append(hd);
 const bd=el('div','cp-mail-body');const lg=el('span','cp-logo sm');lg.append(el('b',null,'contplan'));bd.append(lg);
 const P2=t=>el('p',null,t);
 bd.append(P2('Olá, '+nome.split(' ')[0]+'!'));
 if(quest){bd.append(P2('Confirmamos a reunião de boas-vindas da '+c.name+' para '+(c.date||'[data e horário]')+'. Participam o Sucesso do Cliente e as áreas que vão atender a sua empresa.'),P2('Para aproveitarmos bem o encontro, responda antes o questionário técnico. Assim cada área já chega sabendo o que é importante para vocês. Leva cerca de 10 minutos.'))}
 else{bd.append(P2('Obrigado pela participação no treinamento das plataformas. Para criarmos os acessos da sua equipe, preencha o Checklist de Permissões pelo link exclusivo abaixo.'),P2('A empresa já vem identificada pelo link: você só informa quem vai usar cada plataforma, o que cada pessoa pode ver e quem envia os documentos.'))}
 const cta=el('button','cp-btn primary',quest?'Responder o questionário':'Preencher o Checklist de Permissões');cta.type='button';cta.id='ceOpen';cta.append(ico('i-right',18));
 cta.onclick=()=>quest?openClientQuest(c):openClientForm(c);
 const cw=el('div','cp-mail-cta');cw.append(cta);bd.append(cw);
 bd.append(el('p','cp-mail-small','O link é exclusivo da '+c.name+'. Se tiver dúvidas, é só responder este e-mail.'),P2('Equipe de '+(quest?'Sucesso do Cliente':'Operações')+' · Contplan'));
 m.append(bd);body.append(m);
 body.append(cpFoot('Prévia do e-mail que o cliente recebe. Nesta demonstração nenhum e-mail é enviado.'));
 cpOpen();
}
function cpSteps(n){const s=el('div','cp-stepper');[['i-mail','E-mail recebido'],['i-file','Formulário'],['i-check','Enviado']].forEach(([i,t],k)=>{if(k)s.append(el('span','line'+(k<n?' done':'')));const st=el('div','cp-step'+(k+1===n?' active':k+1<n?' done':''));const b=el('i');b.append(ico(k+1<n?'i-check':i,17));st.append(b,el('span',null,t));s.append(st)});return s}

/* ---------- 2a) Checklist de Permissões ---------- */
function openClientForm(c){
 const a=acsOf(c);cfCompany=c;cfPreview=!a.link;
 if(a.link&&a.st==='Link enviado'&&!a.revogado){a.st='Link aberto';a.openedAt=nowStamp();acsLog(c,'Cliente abriu o link');notify(c,'Operações','Cliente abriu o link do Checklist de Permissões de '+c.name+'.','acessos');saveState();companyView()}
 cfDraft={filler:{name:a.filledBy||(a.respondent&&a.respondent.name)||'',email:(a.respondent&&a.respondent.email)||''},users:a.users.length?JSON.parse(JSON.stringify(a.users)):[blankUser(c)],lgpd:a.lgpd};
 paintClientForm();cpOpen();
}
function paintClientForm(done){
 const c=cfCompany,a=acsOf(c),body=get('cfBody');body.replaceChildren();
 body.append(cpTop('Checklist de ','Permissões'));
 if(!cfPreview&&(a.revogado||a.st==='Concluído')){
  const x=cpCard('i-lock','Este link foi encerrado',a.st==='Concluído'?'O Checklist de Permissões da '+c.name+' já foi concluído. Se precisar de um novo acesso, fale com a Contplan.':'Este link não é mais válido. Peça um link novo à Contplan.');x.classList.add('cp-closed');body.append(x,cpFoot('Contplan • Operação do Cliente'));return;
 }
 if(done){
  body.append(cpSteps(3));
  const x=cpCard('i-check','Recebemos seus dados','Protocolo '+a.protocol+'. A Contplan vai conferir as informações, criar os acessos e enviar as orientações por e-mail para cada usuário.');x.classList.add('cp-ok');x.append(el('p','cp-tip','Você pode fechar esta página.'));body.append(x,cpFoot('Contplan • Operação do Cliente • Dados utilizados para configuração de acessos'));return;
 }
 body.append(cpSteps(2));
 if(cfPreview)body.append(cpBanner('Prévia: é assim que o cliente vê o formulário. O link ainda não foi enviado, então o envio fica desligado.'));
 body.append(cpIntro('Bem-vindo às plataformas Contplan','Vamos organizar os acessos da ','sua empresa.','Preencha os dados de quem vai usar as nossas plataformas. Seu time poderá atuar com segurança e autonomia, de acordo com as atividades de cada colaborador.',
  [['i-users','Acessos por colaborador'],['i-layers','Plataformas integradas']],
  [['Confirme a ',{b:'empresa identificada'},' automaticamente pelo link.'],['Adicione cada pessoa e escolha as ',{b:'plataformas'},' e o que ela pode ver.'],['Indique quem envia os ',{b:'documentos'},' da empresa.'],['Envie os dados para nossa equipe realizar os cadastros.']]));
 if(a.st==='Pendente de ajuste')body.append(cpNote([{b:'A Contplan pediu um ajuste: '},a.adjust],true,'i-info'));
 if(['Recebido','Em conferência'].includes(a.st))body.append(cpNote([{b:'Já recebemos seus dados em '+a.receivedAt+' (protocolo '+a.protocol+'). '},'Se enviar de novo, nada é duplicado.'],false,'i-check'));
 /* empresa */
 const emp=cpCard('i-building','Empresa identificada','A empresa é identificada automaticamente pelo link exclusivo enviado pela Contplan. Confira os dados abaixo.');
 const f=el('div','cp-fields cp-company');f.append(cpReadonly('Razão social',c.name.toUpperCase()),cpReadonly('CNPJ',c.cnpj));emp.append(f,cpNote('Esta empresa foi identificada pelo seu link exclusivo e não pode ser alterada. Confira se os dados estão corretos antes de continuar.'));body.append(emp);
 /* quem preenche */
 const who=cpCard('i-check','Quem está preenchendo','Responsável pela liberação dos acessos da empresa.');
 const wg=el('div','cp-pgrid two');wg.append(cpField('Seu nome',true,cpInput('cfFillerName',cfDraft.filler.name,v=>cfDraft.filler.name=v,'text','Nome completo')),cpField('Seu e-mail',true,cpInput('cfFillerEmail',cfDraft.filler.email,v=>cfDraft.filler.email=v,'email','voce@empresa.com.br')));who.append(wg);body.append(who);
 /* pessoas */
 const pc=cpCard('i-users','Quem utilizará as plataformas?','Preencha os dados de cada colaborador e selecione os acessos necessários. Clique em "Adicionar pessoa" para incluir outros usuários.');
 const grupo=c.group?companies.filter(o=>o.group===c.group).map(o=>o.name):[c.name];
 const people=el('div','cp-people');
 cfDraft.users.forEach((u,i)=>{
  const p=el('article','cp-person');const h=el('div','cp-person-head');h.append(el('span','cp-badge','Usuário '+(i+1)));
  if(cfDraft.users.length>1){const rm=el('button','cp-remove');rm.type='button';rm.setAttribute('aria-label','Remover usuário '+(i+1));rm.append(ico('i-x',17));rm.onclick=()=>{cfDraft.users.splice(i,1);paintClientForm()};h.append(rm)}
  p.append(h);
  const g=el('div','cp-pgrid');
  const tel=cpInput('cfTel'+i,u.tel,v=>u.tel=v,'tel','(51) 99999-9999');tel.inputMode='numeric';tel.oninput=()=>{tel.value=fmtTel(tel.value);u.tel=tel.value;help.hidden=!tel.value||telOk(tel.value)};
  const help=el('span','cp-phone-help','Telefone inválido. Use o formato (51) 99999-9999.');help.hidden=!u.tel||telOk(u.tel);
  const telF=cpField('WhatsApp / telefone',true,tel);telF.append(help);
  const own=el('div','cp-field');const ob=el('div','cp-owner');const ol=el('label');const ocb=document.createElement('input');ocb.type='checkbox';ocb.id='cfDocs'+i;ocb.checked=u.docs;ocb.onchange=()=>u.docs=ocb.checked;
  const od=el('div');od.append(document.createTextNode('Responsável pelos documentos'),el('span',null,'Extratos, fluxo financeiro, relatórios e demais documentos.'));ol.append(ocb,od);ob.append(ol);own.append(ob);
  g.append(cpField('Nome completo',true,cpInput('cfNome'+i,u.nome,v=>u.nome=v,'text','João Silva de Almeida')),cpField('E-mail para acesso',true,cpInput('cfEmail'+i,u.email,v=>u.email=v,'email','joao.almeida@empresa.com.br')),
   (()=>{const w=el('div','cp-field');w.append(cpChecks('Plataformas de acesso *',PLATAFORMAS.map(([k])=>[k,PLAT_LABEL[k]||k]),u.plat,'cfPlat'+i));return w})(),
   telF,cpField('Setor ou função',true,cpInput('cfCargo'+i,u.cargo,v=>u.cargo=v,'text','Ex.: Financeiro, Administrativo')),own);
  const perm=el('div','cp-field full');perm.append(cpChecks('Pode ver as informações de',PERM_AREAS.map(x=>[x,x]),u.perm,'cfPerm'+i));g.append(perm);
  if(grupo.length>1){const sel=Object.fromEntries(grupo.map(n=>[n,(u.empresas||[]).includes(n)]));const ge=el('div','cp-field full');ge.append(cpChecks('Empresas de acesso (em caso de grupo)',grupo.map(n=>[n,n]),sel,'cfEmp'+i,()=>{u.empresas=grupo.filter(n=>sel[n])}));g.append(ge)}
  const more=el('div','cp-field full');
  const d1=el('details','cp-more');const s1=el('summary');s1.append(ico('i-info',16),document.createTextNode('O que cada plataforma faz?'));const gd=el('div','cp-guide');
  PLAT_GUIA.forEach(([t,itens])=>{const b=el('div');b.append(el('strong',null,t));if(itens.length===1)b.append(el('p',null,itens[0]));else{const ul=el('ul');itens.forEach(x=>ul.append(el('li',null,x)));b.append(ul)}gd.append(b)});d1.append(s1,gd);
  const d2=el('details','cp-more');d2.open=Boolean(u.obs);const s2=el('summary');s2.append(ico('i-pencil',16),document.createTextNode('Observações (opcional)'));const ta=document.createElement('textarea');ta.id='cfObs'+i;ta.value=u.obs||'';ta.placeholder='Ex.: precisa somente consultar documentos; realiza o envio mensal dos extratos...';ta.oninput=()=>u.obs=ta.value;d2.append(s2,ta);
  more.append(d1,d2);g.append(more);p.append(g);people.append(p);
 });
 pc.append(people,cpNote([{b:'Importante: '},'indique pelo menos uma pessoa responsável por disponibilizar documentos da empresa, como extratos bancários, fluxo financeiro e relatórios. Os dados dela precisam estar completos.'],true,'i-info'));
 const pa=el('div','cp-actions');const add=el('button','cp-btn outline');add.type='button';add.id='cfAdd';add.append(ico('i-plus',18),document.createTextNode('Adicionar pessoa'));add.onclick=()=>{cfDraft.users.push(blankUser(c));paintClientForm()};
 pa.append(add,el('span','cp-counter',cfDraft.users.length+(cfDraft.users.length===1?' pessoa cadastrada':' pessoas cadastradas')));pc.append(pa);body.append(pc);
 /* conferência e envio */
 const fin=cpCard('i-check','Conferência e envio','Revise as informações antes de finalizar. Os acessos serão configurados pela equipe da Contplan.');
 const pr=el('label','cp-privacy');const cb=document.createElement('input');cb.type='checkbox';cb.id='cfLgpd';cb.checked=cfDraft.lgpd;cb.onchange=()=>cfDraft.lgpd=cb.checked;
 pr.append(cb,el('span',null,'Confirmo que estou autorizado(a) a informar os dados dos usuários desta empresa para a finalidade de criação e organização dos acessos às plataformas da Contplan (LGPD).'));fin.append(pr);
 const err=el('div','cp-status');err.id='cfErr';err.setAttribute('role','alert');fin.append(err);
 fin.append(el('p','cp-tip','O link exclusivo identifica a empresa; os usuários são informados acima. Nesta demonstração nada sai do navegador.'));
 const acts=el('div','cp-actions end');
 const ex=el('button','cp-btn ghost','Preencher exemplo (demonstração)');ex.type='button';ex.onclick=()=>{cfDraft.users=sampleUsers(c);cfDraft.filler={name:'Ana Souza',email:'ana.souza@exemplo.com.br'};cfDraft.lgpd=true;paintClientForm()};
 const send=el('button','cp-btn primary','Enviar para a Contplan');send.id='cfSend';send.type='button';send.append(ico('i-right',18));send.onclick=submitClientForm;
 if(cfPreview){send.disabled=true;send.title='Prévia: o envio só funciona pelo link exclusivo.'}
 acts.append(ex,send);fin.append(acts);body.append(fin,cpFoot('Contplan • Operação do Cliente • Dados utilizados para configuração de acessos'));
}
function submitClientForm(){
 const c=cfCompany,a=acsOf(c),d=cfDraft,errs=[];if(cfPreview)return;
 const okMail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e||'');
 if(!d.filler.name.trim()) errs.push('Informe seu nome.');
 if(!okMail(d.filler.email)) errs.push('Informe um e-mail válido para você.');
 const seen=new Set();
 d.users.forEach((u,i)=>{const n='Usuário '+(i+1);
  if(!u.nome.trim()) errs.push(n+': informe o nome.');
  if(!okMail(u.email)) errs.push(n+': e-mail inválido.');
  else if(seen.has(u.email.toLowerCase())) errs.push(n+': e-mail repetido.');else seen.add(u.email.toLowerCase());
  if(!telOk(u.tel)) errs.push(n+': informe o telefone no formato (51) 99999-9999.');
  if(!(u.cargo||'').trim()) errs.push(n+': informe o setor ou função.');
  if(!PLATAFORMAS.some(([p])=>u.plat[p])) errs.push(n+': marque ao menos uma plataforma.');
 });
 if(!d.users.some(u=>u.docs)) errs.push('Indique pelo menos uma pessoa responsável pelos documentos.');
 if(!d.lgpd) errs.push('É preciso confirmar a autorização para o uso dos dados (LGPD).');
 const box=get('cfErr');box.className='cp-status'+(errs.length?' error':'');box.replaceChildren(...errs.map(e=>el('div',null,e)));
 if(errs.length){box.scrollIntoView({block:'center'});return}
 if(['Recebido','Em conferência'].includes(a.st)){box.className='cp-status success';box.replaceChildren(el('div','cf-same','Já recebemos seus dados em '+a.receivedAt+' (protocolo '+a.protocol+'). Nada foi duplicado.'));return}
 const ajuste=a.st==='Pendente de ajuste';
 Object.assign(a,{users:JSON.parse(JSON.stringify(d.users)),filledBy:d.filler.name,lgpd:true,st:'Recebido',receivedAt:nowStamp(),protocol:a.protocol||proto(),adjust:''});
 acsLog(c,(ajuste?'Cliente reenviou com os ajustes':'Cliente enviou os dados')+' · protocolo '+a.protocol);
 notify(c,'Operações','Checklist de Permissões de '+c.name+' '+(ajuste?'reenviado com ajustes':'recebido')+' (protocolo '+a.protocol+'). Conferir e criar os acessos.','acessos');
 saveState();companyView();render();paintClientForm(true);get('clientForm').scrollTop=0;
}

/* ---------- 2b) Questionário de boas-vindas ---------- */
const QST_PERGUNTAS={
 'Contábil':'Como vocês usam a contabilidade no dia a dia? Prazos de balancete, bancos, investidores, relatórios que precisam receber.',
 'Fiscal':'Há particularidades fiscais que devemos conhecer? Vendas para outros estados, notas de serviço, benefícios, dúvidas sobre impostos.',
 'DP':'Quantos funcionários a empresa tem hoje? Há contratações, desligamentos ou benefícios previstos?',
 'Financeiro':'Como prefere receber a cobrança dos honorários e quem é o contato do financeiro?',
 'Societário':'Há mudanças previstas no contrato social: sócios, endereço, capital, novas filiais?'
};
let cqCompany=null,cqDraft=null;
function openClientQuest(c){cqCompany=c;const q=qstOf(c);cqDraft=Object.fromEntries(QST_AREAS.map(a=>[a,(q.answers||{})[a]||'']));paintClientQuest();cpOpen()}
function paintClientQuest(done){
 const c=cqCompany,q=qstOf(c),body=get('cfBody');body.replaceChildren();
 body.append(cpTop('Questionário de ','boas-vindas'));
 if(done){body.append(cpSteps(3));const x=cpCard('i-check','Recebemos suas respostas','Obrigado! As respostas vão para as pessoas da Contplan que participam da reunião de boas-vindas em '+(c.date||'[data]')+'.');x.classList.add('cp-ok');x.append(el('p','cp-tip','Você pode fechar esta página.'));body.append(x,cpFoot('Contplan • Sucesso do Cliente'));return}
 const respondido=qstAnswered(c),preview=q.st==='Não enviado';
 body.append(cpSteps(2));
 if(preview)body.append(cpBanner('Prévia: é assim que o cliente vê o questionário. Ele ainda não foi enviado, então o envio fica desligado.'));
 if(respondido)body.append(cpNote([{b:'Questionário já respondido em '+(q.answeredAt||'—')+'. '},'As respostas abaixo são as que o cliente enviou. Um novo envio não duplica nada.'],false,'i-check'));
 body.append(cpIntro('Bem-vindo à Contplan','Vamos preparar a sua ','reunião de boas-vindas.','Responda antes da reunião. Assim cada área da Contplan chega sabendo o que é importante para a sua empresa e a conversa rende mais.',
  [['i-cal','Reunião em '+(c.date||'data a confirmar')],['i-users',QST_AREAS.length+' áreas']],
  [['Confira a ',{b:'empresa'},' e a data da reunião.'],['Responda as perguntas de ',{b:'cada área'},'.'],['Envie: as respostas vão para ',{b:'quem participa da reunião'},'.']]));
 const emp=cpCard('i-building','Empresa identificada','A empresa e a reunião vêm do link enviado pela Contplan.');
 const f=el('div','cp-fields cp-company three');f.append(cpReadonly('Razão social',c.name.toUpperCase()),cpReadonly('CNPJ',c.cnpj),cpReadonly('Reunião de boas-vindas',c.date||'A confirmar'));emp.append(f);body.append(emp);
 const qc=cpCard('i-file','Perguntas por área','Escreva com as suas palavras. Se algo não se aplica, pode deixar em branco.');
 const g=el('div','cp-qgrid');
 QST_AREAS.forEach((a,i)=>{const w=el('div','cp-field full');const l=el('label',null,a);l.htmlFor='cqA_'+i;const p=el('p','cp-q',QST_PERGUNTAS[a]||'');const ta=document.createElement('textarea');ta.id='cqA_'+i;ta.value=cqDraft[a];ta.readOnly=respondido;ta.oninput=()=>cqDraft[a]=ta.value;w.append(l,p,ta);g.append(w)});
 qc.append(g);body.append(qc);
 const fin=cpCard('i-check','Envio','As respostas ficam com a Contplan e são usadas para preparar a reunião.');
 const err=el('div','cp-status');err.id='cqErr';err.setAttribute('role','alert');fin.append(err);
 const acts=el('div','cp-actions end');
 const ex=el('button','cp-btn ghost','Preencher exemplo (demonstração)');ex.type='button';ex.disabled=respondido;ex.onclick=()=>{cqDraft={...QST_RESP};paintClientQuest()};
 const send=el('button','cp-btn primary','Enviar respostas');send.id='cqSend';send.type='button';send.append(ico('i-right',18));send.disabled=preview||respondido;
 if(preview)send.title='Prévia: o envio só funciona depois que o questionário é enviado ao cliente.';
 send.onclick=()=>{
  if(!Object.values(cqDraft).some(v=>v.trim())){err.className='cp-status error';err.textContent='Responda ao menos uma área antes de enviar.';return}
  Object.assign(q,{st:'Respondido',answeredAt:today(),answers:{...cqDraft}});c.quest=true;c.hist.push('Cliente respondeu o questionário de boas-vindas pelo link');
  notify(c,'Sucesso do Cliente','Questionário de boas-vindas de '+c.name+' respondido. Disponibilize às áreas da reunião.','questionario');
  saveState();refresh();paintClientQuest(true);get('clientForm').scrollTop=0;
 };
 acts.append(ex,send);fin.append(acts);body.append(fin,cpFoot('Contplan • Sucesso do Cliente • Dados usados para preparar a reunião de boas-vindas'));
}

/* formularios.js · painel "Formulários recebidos", janela "Ver formulário" e sino de notificações do Radar */
function formEntries(){
 const out=[];
 companies.forEach(c=>{
  if(!c.confirmed) return;
  const q=qstOf(c),a=acsOf(c);
  if(qstAnswered(c)) out.push({c,tipo:'Questionário de boas-vindas',em:q.answeredAt,sit:q.st==='Respondido'?'Recebido · a disponibilizar':'Disponibilizado às áreas',acao:q.st==='Respondido',
   quem:q.st==='Respondido'?(confirmedParticipants(c).map(p=>p.name).join(', ')||'Ninguém confirmou presença ainda'):q.fwdTo.join(', ')});
  else if(q.st==='Enviado') out.push({c,tipo:'Questionário de boas-vindas',em:'',sit:'Aguardando o cliente',acao:false,espera:true,quem:'Enviado em '+q.sentAt+' para '+q.sentTo});
  if(a.receivedAt) out.push({c,tipo:'Checklist de Permissões',em:a.receivedAt,sit:a.st,acao:['Recebido','Em conferência'].includes(a.st),quem:'Operações (conferir, criar acessos e enviar orientações)'});
  else if(['Link enviado','Link aberto','Pendente de ajuste'].includes(a.st)) out.push({c,tipo:'Checklist de Permissões',em:'',sit:a.st==='Link aberto'?'Cliente abriu o link':'Aguardando o cliente',acao:false,espera:true,quem:'Link enviado para '+a.respondent.email});
 });
 return out.sort((x,y)=>(y.c===TEST)-(x.c===TEST)||(y.acao-x.acao));
}
onShow.formularios=()=>{
 const sel=get('fmPrevCo'),cur=sel.value||String(selected.idx);
 sel.replaceChildren(...companies.filter(c=>!c.antigo).map(c=>{const o=document.createElement('option');o.value=c.idx;o.textContent=c.name+(c===TEST?' (teste)':'');return o}));sel.value=cur;
 renderForms();
};
get('fmPrevQst').onclick=()=>openClientEmail(companies[+get('fmPrevCo').value]||TEST,'Questionário de boas-vindas');
get('fmPrevAcs').onclick=()=>openClientEmail(companies[+get('fmPrevCo').value]||TEST,'Checklist de Permissões');
function renderForms(){
 const all=formEntries(),q=get('fmSearch').value.trim().toLowerCase(),tp=get('fmType').value,st=get('fmState').value;
 const n=f=>all.filter(f).length;
 get('fmStats').replaceChildren(...[[n(e=>e.acao),'aguardando ação','red'],[n(e=>e.espera),'aguardando o cliente','wait'],[n(e=>!e.acao&&!e.espera),'concluídos','ok']].map(([v,l,d])=>{const s=el('span','counter');s.append(el('span','dot '+d),el('b',null,String(v)),document.createTextNode(' '+l));return s}));
 const list=all.filter(e=>(!q||e.c.name.toLowerCase().includes(q))&&(!tp||e.tipo===tp)&&(!st||(st==='acao'?e.acao:!e.acao&&!e.espera)));
 get('fmRows').replaceChildren(...list.map(e=>{
  const tr=document.createElement('tr');
  const n0=tr.insertCell();const co=el('div','co-cell');const ic=el('span','co-icon');ic.append(icon('i-building',19));const t=el('div');t.append(el('strong',null,e.c.name),el('span','cnpj',e.c.cnpj));co.append(ic,t);n0.append(co);
  tr.insertCell().append(el('span','pill '+(e.tipo==='Checklist de Permissões'?'p-violet':'p-cyan'),e.tipo));
  tr.insertCell().textContent=e.em||'—';
  tr.insertCell().append(el('span','pill '+(e.acao?'p-red':e.espera?'p-amber':'p-green'),e.sit));
  const w=tr.insertCell();w.className='wrap-t';w.textContent=e.quem;
  const a=tr.insertCell();const r=el('div','row-actions');
  if(!e.espera){const v=el('button','sm','Ver formulário');v.type='button';v.onclick=()=>openFormView(e.c,e.tipo);r.append(v)}
  const cv=el('button','sm','Como o cliente recebe');cv.type='button';cv.onclick=()=>openClientEmail(e.c,e.tipo);r.append(cv);
  if(e.acao&&e.tipo==='Questionário de boas-vindas'){const b=el('button','sm primary','Disponibilizar às áreas');b.type='button';b.onclick=()=>{selected=e.c;if(disponibilizarQst(e.c))refresh();renderForms()};r.append(b)}
  if(e.acao&&e.tipo==='Checklist de Permissões'){const b=el('button','sm primary','Conferir');b.type='button';b.onclick=()=>{openFicha(e.c);setTimeout(()=>get('acsCard').scrollIntoView({behavior:'smooth'}),50)};r.append(b)}
  a.append(r);return tr;
 }));
 if(!list.length){const tr=get('fmRows').insertRow();const td=tr.insertCell();td.colSpan=6;td.className='mute';td.textContent='Nenhum formulário para os filtros escolhidos.'}
}
get('fmSearch').oninput=renderForms;['fmType','fmState'].forEach(id=>get(id).onchange=renderForms);

/* ---- ver formulário ---- */
let fvState=null;
function openFormView(c,tipo){fvState={c,tipo};paintFormView();if(!get('formView').open)get('formView').showModal()}
function paintFormView(){
 const {c,tipo}=fvState,body=get('fvBody'),acts=get('fvActions');body.replaceChildren();acts.replaceChildren();get('fvMsg').textContent='';
 get('fvKind').textContent=tipo;get('fvTitle').textContent=c.name;
 if(tipo==='Questionário de boas-vindas'){
  const q=qstOf(c);
  get('fvMeta').textContent=c.cnpj+' · respondido em '+(q.answeredAt||'—')+' · reunião de boas-vindas: '+(c.date||'a agendar');
  const ex=el('section','crm-block');ex.append(el('div','crm-h'));ex.firstChild.append(el('h3',null,'Expectativas gerais do cliente'));ex.append(el('p',null,crmGet(c,'cadastral','Expectativas').v||'Não informado'));body.append(ex);
  QST_AREAS.forEach(a=>{const s=el('section','crm-block');const h=el('div','crm-h');h.append(el('h3',null,a));
   const who=participants(c).filter(p=>p.area===a&&p.st==='Confirmou').map(p=>p.name);if(who.length)h.append(el('span','pill p-green','vai à reunião: '+who.join(', ')));
   s.append(h,el('p',null,q.answers[a]||'—'));body.append(s)});
  const rc=el('section','crm-block');rc.append(el('div','crm-h'));rc.firstChild.append(el('h3',null,'Quem recebe pelo Radar'));
  const ul=el('ul','hist');participants(c).forEach(p=>ul.append(el('li',null,p.name+' · '+p.role+' · '+p.st+(q.fwdTo.includes(p.name)?' · notificado(a)':''))));ul.append(el('li',null,'Nicole · Sucesso do Cliente · conduz a reunião'+(q.fwdTo.includes('Nicole')?' · notificada':'')));rc.append(ul);body.append(rc);
  if(q.st==='Respondido'){const b=el('button','primary','Disponibilizar às áreas');b.type='button';b.onclick=()=>{selected=c;if(disponibilizarQst(c)){refresh()}paintFormView();renderForms()};acts.append(b)}
 }else{
  const a=acsOf(c);
  get('fvMeta').textContent=c.cnpj+' · protocolo '+a.protocol+' · recebido em '+a.receivedAt+' · preenchido por '+a.filledBy;
  const s=el('section','crm-block');s.append(usersTable(a.users));body.append(s);
  const b=el('button','primary','Abrir a conferência no Checklist');b.type='button';b.onclick=()=>{get('formView').close();openFicha(c);setTimeout(()=>get('acsCard').scrollIntoView({behavior:'smooth'}),50)};acts.append(b);
 }
 const o=el('button',null,'Abrir Checklist da empresa');o.type='button';o.onclick=()=>{get('formView').close();openFicha(c)};acts.append(o);
}

/* ---- sino: notificações enviadas pelo Radar ---- */
const NOTIF_KIND={revisao:['Revisão','p-cyan'],convite:['Convite','p-violet'],questionario:['Questionário','p-cyan'],acessos:['Acessos','p-orange'],reuniao:['Reunião','p-amber'],mapa:['Mapa','p-green'],saida:['Saída','p-red'],info:['Aviso','p-gray']};
get('notifBtn').onclick=()=>{
 const list=allNotifs();
 get('notifList').replaceChildren(...(list.length?list.map(n=>{
  const d=el('div','notif'+(n.read?'':' unread'));
  const top=el('div','top');const k=NOTIF_KIND[n.kind]||NOTIF_KIND.info;top.append(el('span','pill '+k[1],k[0]),el('b',null,'Para: '+n.to),el('span','mute',n.at));
  const go=el('button','sm ghost','Abrir empresa');go.type='button';go.onclick=()=>{get('notifSheet').close();openFicha(n.c)};
  const acts=el('div','actions');acts.style.margin='0';acts.append(go);
  if(n.kind==='questionario'){const v=el('button','sm','Ver o pop-up como '+n.to);v.type='button';v.onclick=()=>{get('notifSheet').close();openCiente(n.c,n.to)};acts.append(v)}
  if(n.kind==='revisao'&&n.to!=='Nicole'){const v=el('button','sm','Ver o pop-up como '+n.to);v.type='button';v.onclick=()=>{get('notifSheet').close();openAvisoPessoa(n.c,n.to)};acts.append(v)}
  if(n.kind==='saida'&&offOf(n.c).status){const v=el('button','sm','Ver o pop-up como '+n.to);v.type='button';v.onclick=()=>{get('notifSheet').close();openAvisoSaida(n.c,n.to)};acts.append(v)}
  d.append(top,el('p',null,n.text),acts);return d;
 }):[el('p','mute','Nenhuma notificação ainda. Convide a equipe da reunião ou disponibilize um questionário para ver o Radar notificando.')]));
 companies.forEach(c=>(c.notifs||[]).forEach(n=>n.read=true));saveState();updateBadges();
 get('notifSheet').showModal();
};
function updateBadges(){
 const u=allNotifs().filter(n=>!n.read).length,b=get('notifCount');b.hidden=!u;b.textContent=u>99?'99+':String(u);
 const f=formEntries().filter(e=>e.acao).length,fc=get('formCount');fc.hidden=!f;fc.textContent=String(f);
 const pc=pendentesDe(REV_CFG.persona),cc=get('confCount');cc.hidden=!pc;cc.textContent=String(pc);
 if(!get('formularios').hidden) renderForms();
}

/* ---- pop-up de ciência: no Radar de cada gestor, fixo no centro até confirmar ---- */
let ciCur=null;
function openCiente(c,name){
 const q=qstOf(c),p=participants(c).find(x=>x.name===name);ciCur={c,name};avisoReset();
 get('ciFor').textContent='Radar · aviso para '+name+(p?' · '+p.role:'')+' (simulação da tela da pessoa)';
 get('ciTitle').textContent='Questionário de boas-vindas recebido: '+c.name;
 get('ciMeta').textContent='Reunião de boas-vindas em '+(c.date||'data a confirmar')+'. Leia as expectativas antes da reunião.';
 const b=get('ciBody');b.replaceChildren();
 const dl=el('dl','fieldlist qst-ans');dl.append(el('dt',null,'Expectativas gerais'),el('dd',null,crmGet(c,'cadastral','Expectativas').v||'Não informado'));
 (p&&p.area?[p.area]:QST_AREAS).forEach(a=>dl.append(el('dt',null,a),el('dd',null,q.answers[a]||'—')));
 b.append(dl);
 if((q.ciente||{})[name]) b.append(el('p','meet-ok','Ciência confirmada em '+q.ciente[name]+'.'));
 if(!get('cienteDialog').open) get('cienteDialog').showModal();
}
get('cienteDialog').addEventListener('cancel',e=>e.preventDefault());
get('ciView').onclick=()=>{const {c}=ciCur;get('cienteDialog').close();openFormView(c,'Questionário de boas-vindas')};
get('ciOk').onclick=()=>{
 const {c,name}=ciCur,q=qstOf(c);q.ciente=q.ciente||{};
 if(!q.ciente[name]){q.ciente[name]=nowStamp();c.hist.push(name+' confirmou ciência do questionário de boas-vindas')}
 get('cienteDialog').close();refresh();toast(name+' confirmou que está ciente.');
};

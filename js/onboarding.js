/* onboarding.js · Onboarding de Clientes: abas do módulo, Implantações, Checklist de Implantação e Cartão do Comercial */
let oTab='impl',actFilter='',byDate=false,chkMode='marcos',fichaMarco=null;

/* ---------- módulo: abas ---------- */
function showOb(view){
 get('obModule').hidden=view==='ficha';get('obFicha').hidden=view!=='ficha';
}
onShow.onboarding=mode=>{showOb(mode==='detail'?'ficha':'list');if(mode!=='detail')setOTab(oTab)};
function setOTab(t){
 oTab=t;
 document.querySelectorAll('[data-otab]').forEach(x=>x.setAttribute('aria-selected',String(x.dataset.otab===t)));
 get('obDash').hidden=t!=='dash';get('obImpl').hidden=t!=='impl';get('obRev').hidden=t!=='revisoes';get('obOther').hidden=['dash','impl','revisoes'].includes(t);
 if(t==='dash') renderObDash();
 else if(t==='revisoes') renderObRev();
 else if(t==='impl') renderImpl();
 else renderFicha();
}
document.querySelectorAll('[data-otab]').forEach(b=>b.onclick=()=>setOTab(b.dataset.otab));

function renderObDash(){
 const conf=companies.filter(c=>c.confirmed);
 const all=conf.map(c=>progressOf(c));
 const tasks=all.flatMap(p=>p.S.flatMap(s=>s.a)).filter(x=>x.st!=='N/A');
 const pend=tasks.filter(x=>x.st==='Pendente'||x.st==='C/ Atraso').length,and=tasks.filter(x=>x.st==='Em andamento').length,done=tasks.filter(x=>x.st==='Concluído').length;
 const pct=tasks.length?Math.round(done/tasks.length*100):0;
 const box=get('obDash');box.replaceChildren();
 const k=el('div','grid-6');
 [['Implantações',conf.length,''],['Pendentes',pend,'k-red'],['Em andamento',and+conf.filter(c=>implStatus(c)==='Em andamento').length,'k-orange'],['Concluídas',conf.filter(c=>implDone(c)).length,'k-green']].forEach(([t,v,cls])=>{const d=el('div','card kpi '+cls);d.append(el('span',null,t),el('strong',null,String(v)));k.append(d)});
 const pg=el('div','card kpi');pg.append(el('span',null,'Progresso geral'),el('strong',null,pct+'%'));const tr=el('div','track');const i=document.createElement('i');i.style.width=pct+'%';tr.append(i);pg.append(tr);k.append(pg);
 const tc=conf.map(tempoCadastro).filter(x=>x!=null),tmp=companies.map(tempoMapa).filter(x=>x!=null),med=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length*10)/10:0;
 const tm=el('div','card kpi k-cyan');tm.append(el('span',null,'Tempo médio de cadastro e mapa (meta 2 dias)'),el('strong',null,String(med(tc)).replace('.',',')+' · '+String(med(tmp)).replace('.',',')+' dias'));k.append(tm);
 box.append(k);
 /* proposta: semáforo, aguardando cliente × Contplan, boas-vindas sem data e % concluídos */
 const onb=companies.filter(c=>c.confirmed&&!ehAtiva(c)&&phase(c)!=='Encerrada'),sem=onb.map(saudeOnboarding);
 const k2=el('div','grid-6');k2.style.marginTop='12px';k2.style.gridTemplateColumns='repeat(auto-fit,minmax(150px,1fr))';
 [['Semáforo verde',sem.filter(x=>x.cor==='verde').length,'k-green'],['Semáforo amarelo',sem.filter(x=>x.cor==='amarelo').length,'k-orange'],['Semáforo vermelho',sem.filter(x=>x.cor==='vermelho').length,'k-red'],
  ['Aguardando o cliente',onb.filter(c=>bolaDe(c)==='Cliente').length,''],['Aguardando a Contplan',onb.filter(c=>bolaDe(c)==='Contplan').length,''],['Boas-vindas sem data',companies.filter(c=>!c.date&&phase(c)!=='Encerrada'&&!c.antigo).length,'k-red'],
  ['Onboardings concluídos',Math.round(companies.filter(c=>!c.antigo&&revOf(c).bastao).length/Math.max(1,companies.filter(c=>!c.antigo).length)*100)+'%','k-green']]
  .forEach(([t,v,cls])=>{const d=el('div','card kpi '+cls);d.append(el('span',null,t),el('strong',null,String(v)));k2.append(d)});
 box.append(k2,el('p','mute','Proposta: semáforo, quem está com a bola, tempo de cadastro e mapa e % de onboardings concluídos ainda não existem no Dashboard do Radar.'));
 const g=el('div','grid');
 const areas=el('div','card');areas.append(el('span','card-title','Atividades por área'));
 const byArea={};all.forEach(p=>p.S.forEach(s=>s.a.forEach(x=>{if(x.st==='N/A')return;const a=(byArea[s.g]=byArea[s.g]||{p:0,a:0,d:0});x.st==='Concluído'?a.d++:x.st==='Em andamento'?a.a++:a.p++})));
 Object.entries(byArea).forEach(([n,v])=>{
  const r=el('div','area-row');const t=v.p+v.a+v.d;const b=el('div','bar');const f=document.createElement('i');f.style.width=(t?v.d/t*100:0)+'%';b.append(f);
  const nums=el('div','nums');nums.append(el('span','p-red',String(v.p)),el('span','p-orange',String(v.a)),el('span','p-green',String(v.d)));
  r.append(el('span',null,n),b,nums);areas.append(r);
 });
 const att=el('div','card');att.append(el('span','card-title','Empresas que precisam de atenção'));
 conf.filter(c=>!implDone(c)).map(c=>({c,p:progressOf(c).pct})).sort((a,b)=>a.p-b.p).slice(0,6).forEach(({c,p})=>{
  const r=el('div','area-row');const b=el('button','linkish',c.name);b.onclick=()=>openFicha(c);
  const bar=el('div','bar');const f=document.createElement('i');f.style.width=p+'%';bar.append(f);r.append(b,bar,el('b',null,p+'%'));att.append(r);
 });
 g.append(areas,att);box.append(g);
}

/* ---------- Implantações (lista) ---------- */
function renderImpl(){
 const q=get('implSearch').value.trim().toLowerCase(),cell=get('implCell').value,grp=get('implGroup').value,st=get('implStatus').value,dt=get('implDate').value,pg=get('implProg').value;
 const list=companies.filter(c=>{
  const p=progressOf(c).pct;
  return (c.name+' '+c.cnpj+' '+c.code).toLowerCase().includes(q)&&(!cell||c.cell===cell)&&(!grp||(grp==='sim')===Boolean(c.group))&&(!st||implStatus(c)===st)
   &&(!dt||(dt==='mes')===c.created.endsWith('11/2026'))&&(!pg||(pg==='0'?p<=30:pg==='1'?p>30&&p<=70:p>70));
 }).sort((a,b)=>(a===TEST?-1:b===TEST?1:0)||sortKey(b.created).localeCompare(sortKey(a.created)));
 get('implRows').replaceChildren(...list.map(c=>{
  const tr=document.createElement('tr');
  tr.insertCell().append(el('b','mute',c.code));
  const n=tr.insertCell();const b=el('button','co',c.name);b.onclick=()=>openFicha(c);n.append(b,el('small','mono',c.cnpj));
  tr.insertCell().textContent=c.group||'—';
  const s=implStatus(c);tr.insertCell().append(el('span','pill '+(s==='Concluída'?'p-green':s==='Em andamento'?'p-cyan':'p-amber'),s));
  tr.insertCell().textContent=c.created;
  const p=progressOf(c).pct;const pc=tr.insertCell();const w=el('div','prog');const t=el('div','track');const f=document.createElement('i');f.style.width=p+'%';t.append(f);w.append(t,el('b',null,p+'%'));pc.append(w);
  const a=tr.insertCell();const info=el('button','info');info.append(icon('i-info',16));info.setAttribute('aria-label','Cartão do Comercial de '+c.name);info.onclick=()=>{selected=c;companyView();card()};
  const del=el('button','info danger');del.append(icon('i-x',14));del.setAttribute('aria-label','Excluir implantação de '+c.name+' (desativado na demonstração)');del.onclick=()=>toast('Excluir implantação fica desativado na demonstração.');
  const wrap=el('div','row-actions');wrap.append(info,del);a.append(wrap);
  return tr;
 }));
 get('implCount').textContent=list.length+' implantações na visão';
}
get('implSearch').oninput=renderImpl;
['implCell','implGroup','implStatus','implDate','implProg'].forEach(id=>get(id).onchange=renderImpl);
get('newImpl').onclick=()=>{openFicha(TEST);toast('Na demonstração, a nova implantação é a da Empresa Teste: use Confirmar no Radar.')};
function openFicha(c){selected=c;fichaMarco=null;companyView();go('onboarding',true,'detail')}
get('fichaBack').onclick=()=>go('onboarding',true,'list');

/* abas Fluxo, Cascata, Etapas, Grupos e Atividades: js/abas.js */
/* ---------- Checklist de Implantação (página longa) ---------- */
const STATUS_OPTS=['Pendente','Em andamento','Concluído','N/A','C/ Atraso'];
function stClass(s){return {'Pendente':'p-gray','Em andamento':'p-cyan','Concluído':'p-green','N/A':'p-gray','C/ Atraso':'p-orange'}[s]||'p-gray'}
function selClass(s){return 'status-sel '+({'Pendente':'s-pend','Em andamento':'s-and','Concluído':'s-ok','N/A':'s-na','C/ Atraso':'s-late'}[s]||'s-pend')}
function taskCard(c,x){
 const d=el('div','task');
 const l=el('div');l.append(el('div','t',x.t));
 const meta=el('div','meta');const dt=el('span');dt.append(icon('i-cal',13),document.createTextNode(' '+(x.due||'sem data')));meta.append(dt);
 const ob=el('button','sm ghost','Obs');ob.onclick=()=>toast('Observações da tarefa: na demonstração, use o Diário do Cliente.');
 const an=el('button','sm ghost','Anexos');an.onclick=()=>toast('Anexos da tarefa ficam no processo de Transição.');
 meta.append(ob,an);l.append(meta);
 const sel=document.createElement('select');sel.className=selClass(x.st);sel.setAttribute('aria-label','Status de '+x.t);
 STATUS_OPTS.forEach(o=>{const op=document.createElement('option');op.textContent=o;sel.append(op)});sel.value=x.st;
 sel.onchange=()=>{if(sel.value===x.base)delete c.taskSt[x.key];else c.taskSt[x.key]=sel.value;renderChecklist();saveState()};
 d.append(l,sel);
 if(x.why) d.append(el('div','why','Obs: '+x.why));
 return d;
}
function renderChecklist(){
 const c=selected,P=progressOf(c);
 get('progPct').textContent=P.pct+'%';get('progBar').style.width=P.pct+'%';
 const all=P.S.flatMap(s=>s.a).filter(x=>x.st!=='N/A');
 const n=s=>all.filter(x=>x.st===s).length;
 get('progTotals').textContent='Total '+all.length+' · Concluído '+n('Concluído')+' · Em andamento '+n('Em andamento')+' · Pendente '+(n('Pendente')+n('C/ Atraso'))+(P.na?' · N/A ('+P.na+') fora da conta':'');
 get('byMarco').setAttribute('aria-pressed',String(chkMode==='marcos'));get('byStage').setAttribute('aria-pressed',String(chkMode==='etapas'));get('byDate').setAttribute('aria-pressed',String(chkMode==='datas'));
 const box=get('stageList');box.replaceChildren();
 if(chkMode==='marcos'){
  /* checklist enxuto por marco: N/A recolhido numa linha e fora do progresso; cada tarefa mostra de que etapa do Radar veio */
  const ms=marcosOf(c),cur=marcoAtual(c).n;
  ms.forEach(m=>{
   const tasks=P.S.flatMap(s=>s.a.map(x=>({s,x}))).filter(({s,x})=>marcoDaTarefa(s.n,x.t)===m.n);
   const live=tasks.filter(({x})=>x.st!=='N/A'),done=live.filter(({x})=>x.st==='Concluído').length,pct=live.length?Math.round(done/live.length*100):0;
   const d=document.createElement('details');d.className='stage';d.open=m.n===cur;
   const sm=document.createElement('summary');
   const dot=el('span','dot '+(m.na?'na':m.done?'ok':m.st==='Atrasado'?'red':m.st==='Em andamento'?'run':'wait'));
   const t=el('span');t.append(el('b',null,m.n+'. '+m.t),el('small','mute',' · '+m.resp+' · '+live.length+' itens'));
   const bar=el('div','st-bar');const f=document.createElement('i');f.style.width=pct+'%';bar.append(f);
   sm.append(dot,t,bar,el('b',null,m.na?'N/A':live.length?pct+'%':'—'));d.append(sm);
   const body=el('div','st-body');
   live.forEach(({s,x})=>{const tc=taskCard(c,x);tc.querySelector('.meta').prepend(el('span','pill p-gray',s.n));body.append(tc)});
   const nas=tasks.filter(({x})=>x.st==='N/A');
   if(nas.length){const nl=el('details');const su=document.createElement('summary');su.textContent='N/A ('+nas.length+')';su.style.fontSize='12.5px';nl.append(su);const nb=el('div','dbody');nas.forEach(({x})=>nb.append(taskCard(c,x)));nl.append(nb);body.append(nl)}
   if(!tasks.length)body.append(el('p','mute','Sem tarefas do checklist neste marco: o status vem do módulo próprio.'));
   d.append(body);box.append(d);
  });
 }else if(chkMode==='etapas'){
  P.S.forEach((s,i)=>{
   const d=document.createElement('details');d.className='stage';d.open=i<2&&s.st!=='Concluída';
   const sm=document.createElement('summary');
   const dot=el('span','dot '+(s.st==='Concluída'?'ok':s.st==='Em andamento'?'run':s.st==='N/A'?'na':'wait'));
   const t=el('span');t.append(el('b',null,s.n),el('small','mute',' · '+s.g+' · '+s.a.length+' itens'));
   const bar=el('div','st-bar');const f=document.createElement('i');f.style.width=s.pct+'%';bar.append(f);
   sm.append(dot,t,bar,el('b',null,s.tot?s.pct+'%':'N/A'));d.append(sm);
   const body=el('div','st-body');const dsc=el('p','mute',s.d);const vf=verComoFazer(s.n);if(vf){dsc.append(' ',vf)}body.append(dsc);
   s.a.filter(x=>x.st!=='N/A').forEach(x=>body.append(taskCard(c,x)));
   const nas=s.a.filter(x=>x.st==='N/A');
   if(nas.length){const nl=el('details');nl.className='';const su=document.createElement('summary');su.textContent='N/A ('+nas.length+')';su.style.fontSize='12.5px';nl.append(su);const nb=el('div','dbody');nas.forEach(x=>nb.append(taskCard(c,x)));nl.append(nb);body.append(nl)}
   d.append(body);box.append(d);
  });
 }else{
  const by={};P.S.forEach(s=>s.a.forEach(x=>{if(x.st!=='N/A')(by[x.due||'Sem data']=by[x.due||'Sem data']||[]).push([s,x])}));
  Object.keys(by).sort((a,b)=>sortKey(a).localeCompare(sortKey(b))).forEach(dk=>{
   const d=document.createElement('details');d.className='stage';d.open=true;
   const sm=document.createElement('summary');const done=by[dk].filter(([,x])=>x.st==='Concluído').length;
   const bar=el('div','st-bar');const f=document.createElement('i');f.style.width=(done/by[dk].length*100)+'%';bar.append(f);
   const t=el('span');t.append(icon('i-cal',14),el('b',null,' '+dk));
   sm.append(el('span','dot run'),t,bar,el('b',null,done+'/'+by[dk].length));d.append(sm);
   const body=el('div','st-body');by[dk].forEach(([s,x])=>{const tc=taskCard(c,x);tc.querySelector('.meta').prepend(el('span','pill p-gray',s.n));body.append(tc)});
   d.append(body);box.append(d);
  });
 }
}
get('byMarco').onclick=()=>{chkMode='marcos';renderChecklist()};
get('byStage').onclick=()=>{chkMode='etapas';renderChecklist()};
get('byDate').onclick=()=>{chkMode='datas';renderChecklist()};
get('collapseAll').onclick=()=>get('stageList').querySelectorAll('details.stage').forEach(d=>d.open=false);
get('anchorBtn').onclick=()=>{
 const c=selected,b=get('anchorBtn');
 if(b.querySelector('input'))return;
 const inp=document.createElement('input');inp.type='date';inp.value=toISO(c.anchor);inp.setAttribute('aria-label','Nova data âncora');
 inp.onchange=()=>{const v=fromISO(inp.value);if(v){c.anchor=v;c.hist.push('Data âncora alterada para '+v);}companyView();saveState()};
 inp.onblur=()=>companyView();
 b.replaceChildren(inp);inp.focus();
};

/* ---------- ficha: cabeçalho, reunião e acessos ---------- */
function companyView(){
 const c=selected;
 get('companyTitle').textContent=c.name;
 get('companyMeta').textContent=c.cnpj+' • Comp: '+(c.entry?c.entry.slice(3):'—')+' • '+cellOf(c)+(c.group?' • '+c.group:'');
 get('anchorText').textContent='Âncora: '+c.anchor;
 get('fichaPart').replaceChildren(...partChips(c));
 get('modelName').textContent=c.cell==='Outsourcing'?'Operação Outsourcing':'Padrão';
 get('confirmMsg').textContent='';
 get('route').value=c.route;
 get('previous').value=c.prior?'yes':'no';
 get('diaryCompany').textContent=c.name;
 saudeFicha(c); fichaView(c); cadView(); meetingView(); trainingView(); acsView(); updateBadges(); mapView(); transView(); reviewView(); diaryView(); renderChecklist(); renderRoteiro(); offView();
 if(!get('obModule').hidden){oTab==='impl'?renderImpl():oTab==='dash'?renderObDash():oTab==='revisoes'?renderObRev():renderFicha()}
}
/* ---- reunião de boas-vindas: data → questionário → encaminhar às áreas → reunião realizada ---- */
function fmtMeet(isoDate,time){const [h,m]=(time||'10:00').split(':');return fromISO(isoDate)+' às '+(+h)+'h'+(m&&m!=='00'?m:'')}
function meetToISO(s){const m=/(\d{2}\/\d{2}\/\d{4}) às (\d{1,2})h(\d{2})?/.exec(s||'');return m?[toISO(m[1]),String(m[2]).padStart(2,'0')+':'+(m[3]||'00')]:['','10:00']}
function wstep(n,title,state){const li=el('li','wstep '+state);const k=el('span','k',state==='done'?'✓':String(n));const d=el('div','wbody');d.append(el('strong',null,title));li.append(k,d);return [li,d]}
function dateTimeRow(idD,idT,iso,time,btnId,btnLabel,primary){
 const row=el('div','inline-form');row.style.margin='8px 0 0';
 const ld=el('label',null,'Data');const d=document.createElement('input');d.type='date';d.id=idD;d.value=iso;ld.append(d);
 const lt=el('label',null,'Horário');const t=document.createElement('input');t.type='time';t.id=idT;t.value=time;lt.append(t);
 ld.style.minWidth=lt.style.minWidth='0';
 const b=el('button',primary?'primary':'',btnLabel);b.id=btnId;b.type='button';row.append(ld,lt,b);return row;
}
function meetingView(){
 const c=selected,q=qstOf(c),box=get('meetBody');box.replaceChildren();
 get('meetingText').textContent='Reunião de boas-vindas: '+meeting(c);
 const conf=confirmedParticipants(c);
 /* 1. data e horário */
 const [s1,b1]=wstep(1,'Data e horário confirmados',c.date?'done':'now');
 if(c.date){
  const ok=el('div','meet-ok');ok.append(icon('i-check',15),document.createTextNode('Reunião confirmada para '+c.date+(c.welcomeDone?' · realizada':'')+(c.crm.boasVindas&&c.crm.boasVindas===c.date?' · veio agendada pelo Comercial':'')));b1.append(ok);
  if(!c.welcomeDone){const [d,t]=meetToISO(c.date);const r=dateTimeRow('reDate','reTime',d,t,'reschedule','Remarcar',false);r.prepend(el('span','mute','Remarcar: nova data e horário'));r.firstChild.style.flexBasis='100%';b1.append(r)}
 }else if(c.crm.boasVindas){
  const info=el('div','meet-ok');info.append(icon('i-cal',15),document.createTextNode('O Comercial já agendou: '+c.crm.boasVindas+'. Confirme para seguir.'));b1.append(info);
  const b=el('button','primary','Confirmar data e horário');b.id='schedule';b.type='button';b1.append(b);
 }else{
  const w=el('div','meet-warn');w.append(icon('i-clock',15),document.createTextNode('O Comercial não informou a reunião. Contate o cliente e confirme data e horário.'));b1.append(w);
  b1.append(dateTimeRow('meetDate','meetTime',toISO('26/11/2026'),'10:00','schedule','Confirmar data e horário',true));
 }
 box.append(s1);
 /* 2. equipe da reunião: supervisor + quem vai cuidar da empresa, por área */
 const parts=participants(c),pend=parts.filter(p=>p.st==='Convidado').length,nao=parts.filter(p=>p.st==='Não convidado').length;
 const [s2,b2]=wstep(2,'Equipe da reunião convidada pelo Radar',conf.length&&!pend&&!nao?'done':c.date?'now':'');
 b2.append(el('p','mute','Supervisor da área e a pessoa que vai cuidar da empresa no dia a dia, para o cliente já conhecer quem vai atendê-lo.'));
 const tbl=el('div','team');
 Object.entries(teamOf(c)).forEach(([a,m])=>{
  const row=el('div','team-row');
  row.append(el('b','team-area',a+' '+m.cell));
  const sup=el('div','team-p');sup.append(el('span','mute','Supervisor(a)'),el('strong',null,m.sup),stPill(m.supSt));
  sup.append(...memberActions(c,a,'sup',m.supSt));
  const an=el('div','team-p');an.append(el('span','mute','Responsável pela empresa'));
  if(m.an){an.append(el('strong',null,m.an),stPill(m.anSt));an.append(...memberActions(c,a,'an',m.anSt))}
  else{
   const sel=document.createElement('select');sel.setAttribute('aria-label','Quem vai cuidar da empresa em '+a);sel.className='sm-sel';
   [['','Escolher…'],...TEAM[a][m.cell].an.map(n=>[n,n])].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;sel.append(o)});
   sel.onchange=()=>{if(!sel.value)return;m.an=sel.value;m.anSt='Não convidado';c.hist.push(a+': '+m.an+' indicado(a) para cuidar da empresa');refresh()};
   an.append(sel);
  }
  row.append(sup,an);tbl.append(row);
 });
 b2.append(tbl);
 const tr=el('div','inline-form');tr.style.margin='4px 0 0';
 const inv=el('button','primary','Convidar pelo Radar'+(nao?' ('+nao+')':''));inv.id='inviteTeam';inv.type='button';inv.disabled=!c.date||!nao;
 const sim=el('button','sm','Simular confirmações');sim.id='simTeam';sim.type='button';sim.hidden=!pend;
 tr.append(inv,sim);b2.append(tr);
 if(!c.date) b2.append(el('p','mute','Convide depois de confirmar data e horário.'));
 box.append(s2);
 /* 3. questionário por e-mail */
 const mail=crmGet(c,'contato','E-mail').v,mailOk=mail&&mail.includes('@');
 const [s3,b3]=wstep(3,'Questionário de boas-vindas enviado ao cliente',q.st==='Não enviado'?(c.date&&c.confirmed?'now':''):'done');
 const st=el('div','chips');st.append(el('span','pill '+(q.st==='Não enviado'?'p-gray':q.st==='Enviado'?'p-amber':'p-green'),q.st==='Encaminhado às áreas'?'Disponibilizado às áreas':q.st));
 if(q.sentAt) st.append(el('span','mute','enviado em '+q.sentAt+' para '+(q.sentTo||mail)+(q.lembretes?' · '+q.lembretes+' lembrete(s)':'')));
 b3.append(st);
 if(q.st==='Não enviado'){
  const why=!c.confirmed?'Disponível depois do cadastro na plataforma (Confirmar no Radar).':!c.date?'Disponível depois de confirmar data e horário.':!mailOk?'O e-mail do contato no Cartão do Comercial está inválido ("'+mail+'"). Corrija no cartão ou peça ao Comercial.':'Vai para '+mail+' junto com a confirmação da reunião. O cliente responde antes das boas-vindas.';
  b3.append(el('p','mute',why));
  const b=el('button','primary','Enviar confirmação + questionário');b.id='sendQuest';b.type='button';b.disabled=!(c.confirmed&&c.date&&mailOk);b3.append(b);
  const pv=el('button','sm','Ver como o cliente recebe');pv.id='qstClientView';pv.type='button';pv.onclick=()=>openClientEmail(c,'Questionário de boas-vindas');b3.append(pv);
  if(c.confirmed&&c.date&&!mailOk){const o=el('button','sm','Abrir Cartão do Comercial');o.type='button';o.onclick=()=>card();b3.append(o)}
 }else if(q.st==='Enviado'){
  const row=el('div','inline-form');row.style.margin='8px 0 0';
  const r=el('button','sm','Reenviar lembrete ao cliente');r.id='remindQuest';r.type='button';
  const s=el('button','sm primary','Simular resposta do cliente');s.id='simQuest';s.type='button';
  const pv=el('button','sm','Abrir como cliente');pv.id='qstClientView';pv.type='button';pv.onclick=()=>openClientEmail(c,'Questionário de boas-vindas');row.append(r,pv,s);b3.append(row);
 }
 box.append(s3);
 /* 4. respostas disponibilizadas a quem confirmou presença */
 const [s4,b4]=wstep(4,'Respostas disponibilizadas às áreas da reunião',q.st==='Encaminhado às áreas'?'done':q.st==='Respondido'?'now':'');
 if(qstAnswered(c)){
  b4.append(el('p','mute','Respondido em '+(q.answeredAt||'—')+'.'));
  const vf=el('button','sm','Ver questionário respondido');vf.type='button';vf.onclick=()=>openFormView(c,'Questionário de boas-vindas');b4.append(vf);
  if(q.st==='Respondido'){
   b4.append(el('p','mute',conf.length?'O Radar notifica quem confirmou presença: '+conf.map(p=>p.name).join(', ')+' e Nicole.':'Ninguém da equipe confirmou presença ainda. Convide a equipe no passo 2.'));
   const f=el('button','primary','Disponibilizar às áreas');f.id='fwdQuest';f.type='button';f.disabled=!conf.length;b4.append(f);
  }else{
   b4.append(el('p','mute','Disponibilizado em '+q.fwdAt+'. Cada pessoa vê um aviso fixo no centro do Radar até confirmar que está ciente. Quem confirmar presença depois recebe automaticamente.'));
   const ci=q.ciente||{},n=q.fwdTo.filter(x=>ci[x]).length;
   b4.append(el('span','pill '+(n===q.fwdTo.length?'p-green':'p-amber'),'Ciência: '+n+'/'+q.fwdTo.length));
   const ul=el('div','chips');q.fwdTo.forEach(x=>{const b=el('button','chip'+(ci[x]?' ok':''));b.type='button';if(ci[x])b.append(icon('i-check',12));b.append(document.createTextNode(x));b.title=ci[x]?'Ciente em '+ci[x]:'Ver o pop-up como '+x;b.setAttribute('aria-label',(ci[x]?'Ciente: ':'Ver o pop-up de ')+x);b.onclick=()=>openCiente(c,x);ul.append(b)});
   b4.append(ul);
  }
 }else b4.append(el('p','mute','Depois que o cliente responder, o Radar notifica quem confirmou presença, com o link para ver as respostas.'));
 box.append(s4);
 /* 5. reunião realizada */
 const [s5,b5]=wstep(5,'Reunião realizada',c.welcomeDone?'done':q.st==='Encaminhado às áreas'?'now':'');
 b5.append(el('p','mute','Nicole registra os 3 combinados com o cliente, agenda a 1ª revisão e o treinamento. Depois: ata, gravação e contatos ao cliente.'));
 b5.append(combinadosBox(c));
 const wd=el('button',c.welcomeDone?'':'primary',c.welcomeDone?'Reunião registrada':'Registrar reunião realizada');wd.id='welcomeDone';wd.type='button';wd.disabled=!c.date||c.welcomeDone;
 if(c.date&&!c.welcomeDone&&q.st!=='Encaminhado às áreas') b5.append(el('p','mute','Dá para registrar mesmo sem o questionário, mas a reunião perde a personalização.'));
 b5.append(wd);box.append(s5);
 get('meetingHist').replaceChildren(...(c.hist.length?c.hist:['Sem registros.']).map(h=>el('li',null,h)));
 bindMeeting(c);
}
function stPill(st){return el('span','pill '+(st==='Confirmou'?'p-green':st==='Convidado'?'p-amber':st==='Não vai'?'p-red':'p-gray'),st)}
function memberActions(c,a,key,st){
 if(st!=='Convidado') return [];
 const m=teamOf(c)[a],name=m[key];
 const y=el('button','sm ghost','Confirmou');y.type='button';y.title='Simular a resposta de '+name;
 const n=el('button','sm ghost','Não vai');n.type='button';
 y.onclick=()=>{setMember(c,a,key,'Confirmou');refresh()};
 n.onclick=()=>{setMember(c,a,key,'Não vai');refresh()};
 return [y,n];
}
function setMember(c,a,key,st){
 const m=teamOf(c)[a],name=m[key],q=qstOf(c);
 m[key+'St']=st;c.hist.push(name+' ('+a+') '+(st==='Confirmou'?'confirmou presença':'não vai participar'));
 /* quem confirma depois que o questionário já foi disponibilizado recebe na hora */
 if(st==='Confirmou'&&q.st==='Encaminhado às áreas'){notify(c,name,'Questionário de boas-vindas de '+c.name+' respondido: veja as expectativas do cliente antes da reunião de '+c.date+'.','questionario');q.fwdTo.push(name)}
}
function bindMeeting(c){
 const q=qstOf(c),on=(id,fn)=>{const b=get(id);if(b)b.onclick=fn};
 on('schedule',()=>{
  const v=c.crm.boasVindas&&!get('meetDate')?c.crm.boasVindas:fmtMeet(get('meetDate').value,get('meetTime').value);
  if(!/\d{2}\/\d{2}\/\d{4}/.test(v)){toast('Informe data e horário.');return}
  c.date=v;c.hist.push('Data e horário confirmados: '+v+(c.crm.boasVindas&&v===c.crm.boasVindas?' (agendado pelo Comercial)':''));refresh();
 });
 on('reschedule',()=>{
  const v=fmtMeet(get('reDate').value,get('reTime').value);if(v===c.date){toast('A reunião já está nessa data e horário.');return}
  const old=c.date;c.date=v;c.hist.push('Remarcada de '+old+' para '+v);
  if(q.st!=='Não enviado'){q.lembretes=(q.lembretes||0)+1;c.hist.push('Nova confirmação enviada ao cliente com a data remarcada')}
  participants(c).filter(p=>p.st==='Confirmou'||p.st==='Convidado').forEach(p=>notify(c,p.name,'Reunião de boas-vindas de '+c.name+' remarcada para '+v+'.','reuniao'));
  refresh();
 });
 on('inviteTeam',()=>{
  const team=teamOf(c);let n=0;
  Object.entries(team).forEach(([a,m])=>['sup','an'].forEach(k=>{if(m[k]&&m[k+'St']==='Não convidado'){m[k+'St']='Convidado';n++;
   notify(c,m[k],'Convite: reunião de boas-vindas de '+c.name+' em '+c.date+'. Você participa como '+(k==='sup'?'supervisor(a) de '+a+' '+m.cell:'responsável pela empresa em '+a)+'. Confirme presença.','convite')}}));
  if(!n){toast('Todos já foram convidados. Nada foi reenviado.');return}
  const semAn=Object.entries(team).filter(([,m])=>!m.an).map(([a])=>a);
  c.hist.push(n+' convite(s) enviados pelo Radar');refresh();
  toast(n+' convite(s) enviados pelo Radar.'+(semAn.length?' Falta indicar quem cuida da empresa em: '+semAn.join(', ')+'.':''));
 });
 on('simTeam',()=>{Object.entries(teamOf(c)).forEach(([a,m])=>['sup','an'].forEach(k=>{if(m[k+'St']==='Convidado')setMember(c,a,k,'Confirmou')}));refresh()});
 on('sendQuest',()=>{
  if(q.st!=='Não enviado'){toast('O questionário já foi enviado em '+q.sentAt+'. Nada foi duplicado.');return}
  q.st='Enviado';q.sentAt=today();q.sentTo=crmGet(c,'contato','E-mail').v;c.hist.push('Confirmação da reunião + questionário enviados para '+q.sentTo);refresh();
  toast('Confirmação da reunião e questionário enviados por e-mail ao cliente.');
 });
 on('remindQuest',()=>{q.lembretes=(q.lembretes||0)+1;c.hist.push('Lembrete do questionário reenviado ao cliente');refresh();toast('Lembrete reenviado. É o mesmo questionário, sem duplicar.')});
 on('simQuest',()=>{q.st='Respondido';q.answeredAt=today();q.answers={...QST_RESP};c.quest=true;c.hist.push('Cliente respondeu o questionário de boas-vindas');refresh()});
 on('fwdQuest',()=>{disponibilizarQst(c);refresh()});
 on('welcomeDone',()=>{const cb=lerCombinados(c);if(!cb.espera||!cb.respDocs){toast('Registre o que o cliente espera e quem envia os documentos (os 3 combinados).');return}
  c.combinados=cb;c.welcomeDone=true;c.hist.push('Reunião realizada: 3 combinados registrados (expectativa, responsável pelos documentos e datas das revisões)');refresh()});
}
/* usado aqui e no painel Formulários recebidos */
function disponibilizarQst(c){
 const q=qstOf(c),conf=confirmedParticipants(c);
 if(q.st==='Encaminhado às áreas'){toast('Já disponibilizado em '+q.fwdAt+'. Nada foi reenviado.');return false}
 if(!qstAnswered(c)){toast('O cliente ainda não respondeu o questionário.');return false}
 if(!conf.length){toast('Ninguém da equipe confirmou presença. Convide a equipe da reunião primeiro.');return false}
 q.st='Encaminhado às áreas';q.fwdAt=today();q.fwdTo=conf.map(p=>p.name).concat('Nicole');
 skillRun('resumir-questionario',c,'Respostas do questionário de boas-vindas','Resumo por área para '+q.fwdTo.length+' pessoas da reunião');
 q.fwdTo.forEach(n=>notify(c,n,'Questionário de boas-vindas de '+c.name+' respondido: veja as expectativas do cliente antes da reunião de '+c.date+'.','questionario'));
 c.hist.push('Questionário disponibilizado e notificado a: '+q.fwdTo.join(', '));
 toast('O Radar notificou '+q.fwdTo.length+' pessoas com o link do questionário.');
 return true;
}
/* ---------- cadastro da empresa (Operações) ---------- */
function cadView(){
 const c=selected,k=cadOf(c),box=get('cadBody');if(!box)return;box.replaceChildren();
 const cardOk=c!==TEST||c.cardIssue==='resolved';
 const step=(n,t,done,now,fill)=>{const [li,b]=wstep(n,t,done?'done':now?'now':'');fill(b);box.append(li)};
 step(1,'Conferir os dados que o Comercial passou',cardOk,!cardOk,b=>{
  b.append(el('p','mute',cardOk?'Dados conferidos no Cartão do Comercial.':'O cartão tem pendências: corrija ou peça ao Comercial.'));
  const o=el('button','sm','Abrir Cartão do Comercial');o.type='button';o.onclick=()=>card();b.append(o)});
 step(2,'Buscar Inscrição Estadual e Inscrição Municipal',k.ie&&k.im,cardOk&&!(k.ie&&k.im),b=>{
  if(k.ie&&k.im){b.append(el('p','mono','IE '+k.ie+' · IM '+k.im));return}
  const r=el('div','inline-form');r.style.margin='0';
  const l1=el('label',null,'Inscrição Estadual');const i1=document.createElement('input');i1.id='cadIE';i1.placeholder='Ex.: 096/1234567';l1.append(i1);
  const l2=el('label',null,'Inscrição Municipal');const i2=document.createElement('input');i2.id='cadIM';i2.placeholder='Ex.: 12345-6';l2.append(i2);
  const sv=el('button','primary','Salvar');sv.id='cadSaveIEIM';sv.type='button';sv.onclick=()=>{const a=i1.value.trim(),m=i2.value.trim();if(!a||!m){toast('Informe a IE e a IM (ou "Isento").');return}k.ie=a;k.im=m;c.hist.push('IE e IM registradas');refresh()};
  r.append(l1,l2,sv);b.append(r)});
 step(3,'Cadastrar a empresa no Athenas',k.athenas,cardOk&&k.ie&&k.im&&!k.athenas,b=>{
  if(k.athenas){b.append(el('p','mute','Cadastrada no Athenas.'));return}
  const a=el('button','primary','Registrar cadastro feito no Athenas');a.id='cadAthenas';a.type='button';a.disabled=!(cardOk&&k.ie&&k.im);a.onclick=()=>{k.athenas=true;c.hist.push('Empresa cadastrada no Athenas');refresh()};b.append(a)});
 step(4,'Confirmar no Radar (vincula a empresa ao Radar)',c.confirmed,k.athenas&&!c.confirmed,b=>{
  b.append(el('p','mute',c.confirmed?'Empresa vinculada. A implantação foi criada e a empresa entrou no Mapa de Inclusão.':'O Radar consulta o CNPJ no Athenas, cria a implantação pelo modelo do CRM e coloca a empresa no Mapa.'));
  const btn=el('button',c.confirmed?'':'primary','Confirmar no Radar');btn.id='confirmRadar';btn.type='button';btn.onclick=confirmRadar;b.append(btn)});
 step(5,'Cadastrar a empresa no Tareffa',k.tareffa,c.confirmed&&!k.tareffa,b=>{
  if(k.tareffa){b.append(el('p','mute','Cadastrada em '+k.tareffa+'.'));return}
  const a=el('button',null,'Registrar cadastro no Tareffa');a.id='cadTareffa';a.type='button';a.disabled=!c.confirmed;a.onclick=()=>{k.tareffa=today();c.hist.push('Empresa cadastrada no Tareffa');refresh()};b.append(a)});
 step(6,'Cadastrar a empresa no Agidesk',k.agidesk,c.confirmed&&!k.agidesk,b=>{
  b.append(el('p','mute','Cadastro da empresa. Os usuários do cliente entram depois, pelo Checklist de Permissões.'));
  if(k.agidesk){b.append(el('p','mute','Cadastrada em '+k.agidesk+'.'));return}
  const a=el('button',null,'Registrar cadastro no Agidesk');a.id='cadAgidesk';a.type='button';a.disabled=!c.confirmed;a.onclick=()=>{k.agidesk=today();c.hist.push('Empresa cadastrada no Agidesk');refresh()};b.append(a)});
 step(7,'Cadastro de Clientes no Radar: contatos, grupo, IRPF, tags e Distribuição de Lucros',c.confirmed&&contatosCompletos(c)===CONTATO_AREAS.length&&lucrosOf(c).vinculado,c.confirmed&&!(contatosCompletos(c)===CONTATO_AREAS.length&&lucrosOf(c).vinculado),b=>cadastroRadarStep(c,b));
}
/* Cartão do Comercial: ver crm.js */
/* ---------- ações ---------- */
function confirmRadar(){
 const c=selected,m=get('confirmMsg');
 if(c.confirmed){m.textContent='Já confirmado: nenhuma implantação, mapa, registro ou notificação foi duplicado.';return}
 if(c===TEST&&c.cardIssue!=='resolved'){m.textContent='Dados insuficientes para cadastrar. Abra o Cartão do Comercial (ⓘ), peça a correção e aguarde o retorno.';return}
 if(c.failOnce){c.failOnce=false;m.textContent='Falha na consulta do CNPJ no Athenas. Nada foi criado. Tente novamente: a nova tentativa não duplica.';return}
 if(!cadOf(c).athenas){m.textContent='Cadastre a empresa no Athenas antes: o Radar consulta o CNPJ lá.';return}
 c.confirmed=true;c.confirmedAt=today();sincronizarCadastro(c);c.map.loaded=false;c.map.loadAt=addDays(today(),1);c.map.history.unshift(nowStamp()+' · Mapa criado pelo Confirmar no Radar · dados sobem até '+c.map.loadAt);refresh();
 get('confirmMsg').textContent='Implantação criada para '+c.cnpj+' no modelo '+(c.cell==='Outsourcing'?'Operação Outsourcing':'Padrão')+'. A empresa entrou no Mapa de Inclusão; os dados sobem em 1 dia ('+c.map.loadAt+'). Enquanto isso, dá para iniciar a Transição contábil.';
}


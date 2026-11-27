/* transicao.js · Transição contábil: entradas (documentos do contador anterior) e saídas (entregas à nova contabilidade ou ao cliente).
   Quem acompanha é Operações. Cada documento tem prazo, situação, cobranças e histórico:
   - Entrada: cobrar a contabilidade anterior e encaminhar ao setor para conferir.
   - Saída: cobrar a equipe interna (setor) e informar a situação à nova contabilidade, até o envio com comprovante. */
const TR_ST={Entrada:['Pendente','Solicitado','Recebido','Conferido','N/A'],'Saída':['Pendente','Em andamento','Aguardando setor','Enviado · conferir','Concluído']};
const TR_MOV={
 Entrada:['Solicitado ao contador anterior','Cobrança feita ao contador anterior','Sem retorno do contador anterior','Documento recebido','Encaminhado ao setor para conferência','Conferido pelo setor','Pendência apontada','Observação'],
 'Saída':['Solicitação recebida da nova contabilidade','Encaminhado ao setor','Cobrança feita ao setor','Sem retorno do setor','Retorno do setor recebido','Situação informada à nova contabilidade','Documento enviado','Confirmação de recebimento','Observação']
};
const TR_ST_LABEL={'Recebido':'Recebido','Pendente':'Pendente'};
let trCurrent=null, trTab='processos', trCal=null, trPick=null, trChip='todos', trTerm='';
const uidT=()=>'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const isoToday=()=>toISO(today());

/* ---------- processos ---------- */
function exitProcs(c){return offOf(c).procs||[]}
function makeExitProc(id,name,doc,kind){
 return {id,name,doc,kind,status:'Aberto',para:'Nova contabilidade',contato:'',obs:[],hist:[{t:Date.now(),at:nowStamp(),ev:'Transição de saída criada pelo Offboarding (distrato assinado)',by:'Radar'}],
  docs:EXIT_STD.map((d,k)=>({id:id+'-'+k,sector:d.sector,item:d.item,req:true,offset:d.offset,st:'Pendente',files:[],requestedBy:'Fluxo padrão de saída',requestDate:today(),responsible:'',
   lastChase:'',nextChase:'',lastInform:'',nextInform:'',sentDate:'',evidence:'',notes:'',
   logs:[{t:Date.now(),at:nowStamp(),type:'Prazo criado',note:'Prazo padrão: '+(d.offset?'+'+d.offset+' dias corridos após a saída':'até a data de saída'),by:'Radar'}]}))};
}
/* cria a transição de saída da empresa e de cada empresa do grupo (uma vez só) */
function ensureExitProcs(c){
 const o=offOf(c);let novo=false;
 if(!o.procs){o.procs=[makeExitProc('main',c.name,c.cnpj,'Matriz')];novo=true}
 o.grupo.forEach(m=>{if(!o.procs.some(p=>p.id===m.id)){o.procs.push(makeExitProc(m.id,m.nome,m.doc,m.tipo));novo=true}});
 return novo;
}
function processes(){
 const list=[];
 companies.forEach(c=>{
  if(c.prior&&c.confirmed&&!c.antigo) list.push({c,type:'Entrada',pid:'',name:c.name,doc:c.cnpj,kind:'Matriz',docs:c.docs,status:c.trStatus,date:c.entry||c.created});
  exitProcs(c).forEach(p=>list.push({c,type:'Saída',pid:p.id,name:p.name,doc:p.doc,kind:p.kind,docs:p.docs,status:p.status,date:offOf(c).saida||'—',proc:p}));
 });
 return list;
}
const procOf=(c,pid)=>exitProcs(c).find(p=>p.id===pid);
function docsOf(c,type,pid){return type==='Entrada'?c.docs:(procOf(c,pid)||{docs:[]}).docs}
function dueOf(d,c,type){
 if(d.dueDate) return d.dueDate;
 if(type==='Entrada') return addDays(c.entry||c.created,d.due||0);
 const s=offOf(c).saida;return s?addDays(s,d.offset||0):'';
}
const isClosed=(d,type)=>type==='Entrada'?['Conferido','N/A'].includes(d.st):d.st==='Concluído';
/* para prazo: na entrada, documento já recebido não está atrasado (falta só a conferência do setor) */
const dueOpen=x=>!isClosed(x.d,x.type)&&!(x.type==='Entrada'&&x.d.st==='Recebido')&&x.d.st!=='Enviado · conferir';
const dayDiff=s=>{const d=parseDate(s);return d?Math.round((d-TODAY0())/864e5):null};
function needsAction(x){
 if(!dueOpen(x)&&x.d.st!=='Aguardando setor') return false;
 const dd=dayDiff(x.due),nc=dayDiff(x.d.nextChase),ni=dayDiff(x.d.nextInform);
 return x.d.st==='Aguardando setor'||(nc!==null&&nc<=0)||(ni!==null&&ni<=0)||(dd!==null&&dd<=5)||!x.due;
}
function allDocs(){
 const ty=get('trType').value;
 return processes().filter(p=>!ty||p.type===ty).flatMap(p=>p.docs.filter(d=>d.st!=='N/A').map(d=>{if(!d.id)d.id=uidT();d.logs=d.logs||[];return {c:p.c,type:p.type,pid:p.pid,name:p.name,d,due:dueOf(d,p.c,p.type)}}));
}
function sectorTags(docs){
 const w=el('div','sec-tags');
 Object.keys(SECTOR_ABBR).forEach(s=>{
  const ds=docs.filter(d=>d.sector===s&&d.st!=='N/A');if(!ds.length)return;
  const n=sentCount(ds);w.append(el('span','sec-tag'+(n===ds.length?' full':n?' part':''),SECTOR_ABBR[s]+' '+n+'/'+ds.length));
 });
 return w;
}

/* ---------- abertura pela navegação ----------
   Pelo menu: Painel com "Todos". Pelos atalhos: Onboarding abre com "Entrada", Offboarding com "Saída". */
let trNextType=null;
onShow.transicao=mode=>{
 if(trNextType!==null){get('trType').value=trNextType;trNextType=null}
 else if(mode==='list'){get('trType').value=''}
 if(mode==='detail'&&get('trType').value!=='Saída'&&selected.prior&&selected.confirmed&&!selected.antigo){openProcess(selected,'Entrada');return}
 if(mode==='detail'&&get('trType').value==='Saída'&&exitProcs(selected).length){openProcess(selected,'Saída','main');return}
 setTrTab(mode==='list'&&!get('trType').value?'painel':'processos');
 if(mode==='detail'&&!selected.prior&&get('trType').value!=='Saída') toast(selected.name+': sem contador anterior, a transição de entrada não se aplica.');
};
function setTrTab(t){
 trTab=t;trCurrent=null;
 document.querySelectorAll('[data-trtab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.trtab===t)));
 get('trList').hidden=t!=='processos';get('trDetail').hidden=true;
 get('trPainel').hidden=t!=='painel';get('trSolic').hidden=t!=='solicitacoes';get('trAgenda').hidden=t!=='agenda';get('trHistAll').hidden=t!=='historico';
 renderTrTab();
}
function renderTrTab(){({painel:renderTrPainel,processos:renderTrList,solicitacoes:renderTrSolic,agenda:renderTrAgenda,historico:renderTrHist})[trTab]()}
document.querySelectorAll('[data-trtab]').forEach(b=>b.onclick=()=>setTrTab(b.dataset.trtab));
get('trType').onchange=()=>{if(trCurrent)setTrTab('processos');else renderTrTab()};

/* ---------- Painel ---------- */
function dueBadge(x){
 if(isClosed(x.d,x.type)) return el('span','pill p-green','Concluído');
 if(x.type==='Entrada'&&x.d.st==='Recebido') return el('span','pill p-cyan','Recebido · conferir');
 if(!x.due) return el('span','pill p-gray','Sem prazo');
 const n=dayDiff(x.due);
 if(n<0) return el('span','pill p-red',(-n)+' dia(s) atrasado');
 if(n===0) return el('span','pill p-amber','Vence hoje');
 if(n<=5) return el('span','pill p-amber','Vence em '+n+' dia(s)');
 return el('span','pill p-gray',x.due);
}
function docsTable(items){
 if(!items.length) return el('p','mute','Nenhum documento nesta seleção.');
 const w=el('div','table');const t=document.createElement('table');
 const h=t.createTHead().insertRow();['Documento · setor','Empresa','Vencimento','Situação','Última · próxima cobrança',''].forEach(x=>{const th=document.createElement('th');th.textContent=x;h.append(th)});
 const b=t.createTBody();
 items.forEach(x=>{const r=b.insertRow();
  const c1=r.insertCell();c1.append(el('strong',null,x.d.item),el('small',null,x.d.sector+' · '+x.type));
  const c2=r.insertCell();c2.append(el('b',null,x.name),el('small',null,x.d.responsible?'Responsável: '+x.d.responsible:'Responsável no setor: a definir'));
  const c3=r.insertCell();c3.append(el('b','mono',x.due||'—'),el('small',null,x.d.dueDate?'Prazo solicitado':'Prazo padrão'));
  const c4=r.insertCell();c4.append(dueBadge(x),el('small',null,x.d.st));
  const c5=r.insertCell();c5.append(el('small',null,(x.type==='Entrada'?'Contab. anterior: ':'Setor: ')+(x.d.lastChase?'cobrado '+x.d.lastChase:'sem cobrança')+(x.d.nextChase?' · próxima '+x.d.nextChase:'')));
  if(x.type==='Saída') c5.append(el('small',null,'Nova contab.: '+(x.d.lastInform?'informada '+x.d.lastInform:'ainda não informada')+(x.d.nextInform?' · próximo retorno '+x.d.nextInform:'')));
  const c6=r.insertCell();const o=el('button','sm','Acompanhar');o.type='button';o.onclick=()=>openDoc(x.c,x.type,x.pid,x.d.id);c6.append(o);
 });
 w.append(t);return w;
}
function renderTrPainel(){
 const all=allDocs(),open=all.filter(dueOpen),box=get('trPainel');box.replaceChildren();
 const m=[['Vencidos',open.filter(x=>x.due&&dayDiff(x.due)<0).length,'k-red','Documentos sem conclusão'],['Vencem hoje',open.filter(x=>x.due&&dayDiff(x.due)===0).length,'k-orange',today()],['Próximos 7 dias',open.filter(x=>x.due&&dayDiff(x.due)>0&&dayDiff(x.due)<=7).length,'k-cyan','Antecipe a cobrança'],['Ação necessária',all.filter(needsAction).length,'k-green','Cobrar, informar ou definir prazo']];
 const g=el('div','grid-6 kpis');g.style.gridTemplateColumns='repeat(auto-fit,minmax(180px,1fr))';
 m.forEach(([t,v,cls,s])=>{const d=el('div','card kpi '+cls);d.append(el('span',null,t),el('strong',null,String(v)),el('small','mute',s));g.append(d)});box.append(g);
 const pr=el('div','card');pr.append(el('span','card-title','Prioridades'),el('p','mute','Vencidos, de hoje e dos próximos 7 dias.'));
 const prio=open.filter(x=>x.due&&dayDiff(x.due)<=7).sort((a,b)=>sortKey(a.due).localeCompare(sortKey(b.due)));
 pr.append(docsTable(prio.slice(0,10)));
 if(prio.length>10){const mb=el('button','linkish','Ver todas as '+prio.length+' em Solicitações');mb.type='button';mb.style.marginTop='8px';mb.onclick=()=>{trChip='acao';setTrTab('solicitacoes')};pr.append(mb)}
 box.append(pr);
 const two=el('div','grid');
 const q=el('div','card');q.append(el('span','card-title','Próximas cobranças e retornos'));
 const acts=all.filter(needsAction).sort((a,b)=>sortKey(a.due||'99/99/9999').localeCompare(sortKey(b.due||'99/99/9999'))).slice(0,6);
 acts.forEach(x=>{const r=el('div','area-row');r.style.gridTemplateColumns='minmax(0,1fr) auto';
  const nc=dayDiff(x.d.nextChase),ni=dayDiff(x.d.nextInform),dd=dayDiff(x.due);
  const why=nc!==null&&nc<=0?(x.type==='Entrada'?'Cobrar a contabilidade anterior':'Cobrar o setor')+' (previsto '+x.d.nextChase+')':ni!==null&&ni<=0?'Informar a nova contabilidade (previsto '+x.d.nextInform+')':x.d.st==='Aguardando setor'?'Aguardando o setor: cobrar de novo':!x.due?'Definir o prazo':dd<=0?'Vencido ou vence hoje':'Antecipar a cobrança';
  const t=el('div');t.append(el('b',null,x.name),el('small',null,x.d.item+' · '+x.type),el('span','pill p-amber',why));
  const b=el('button','sm','Registrar');b.type='button';b.onclick=()=>openDoc(x.c,x.type,x.pid,x.d.id);r.append(t,b);q.append(r)});
 if(!acts.length) q.append(el('p','mute','Nenhuma cobrança sinalizada.'));
 const l=el('div','card');l.append(el('span','card-title','Últimas movimentações'));
 const logs=allLogs().slice(0,5);logs.forEach(x=>l.append(logLine(x)));if(!logs.length)l.append(el('p','mute','Sem movimentações ainda.'));
 two.append(q,l);box.append(two);
 const gd=el('div','card');gd.style.marginTop='14px';gd.append(el('span','card-title','Prazos padrão de saída'));
 const gg=el('div','grid-6');gg.style.gridTemplateColumns='repeat(auto-fit,minmax(150px,1fr))';
 [['Fiscal','Data da saída'],['Societário','Data da saída'],['DP','+20 dias'],['Contábil','+60 dias']].forEach(([a,b])=>{const d=el('div','part');d.append(el('span',null,a),el('b',null,b));gg.append(d)});
 gd.append(gg,el('p','mute','Dias corridos depois da data de saída (critério a validar). Na entrada, cada documento recebe o prazo informado, sem estimativa automática. Pedidos específicos podem ter prazo próprio.'));box.append(gd);
}
function allLogs(){
 const ty=get('trType').value;
 return processes().filter(p=>!ty||p.type===ty).flatMap(p=>p.docs.flatMap(d=>(d.logs||[]).map(l=>({...l,name:p.name,c:p.c,type:p.type,pid:p.pid,d})))).sort((a,b)=>(b.t||0)-(a.t||0));
}
function logLine(x){const d=el('div','lineitem');d.append(el('small','mute',x.at+' · '+x.type+(x.by?' · '+x.by:'')),el('b',null,x.name),el('span',null,x.d.item+' · '+x.note));return d}

/* ---------- Solicitações ---------- */
const CHIPS=[['todos','Todos'],['hoje','Vence hoje'],['atrasados','Atrasados'],['proximos','Próx. 7 dias'],['acao','Precisa de ação'],['concluidos','Concluídos']];
function renderTrSolic(){
 const box=get('trSolic');box.replaceChildren();
 const card=el('div','card');
 const top=el('div','map-filterbar');
 const s=el('div','search');s.append(icon('i-search',16));const i=document.createElement('input');i.type='search';i.placeholder='Buscar empresa, documento, responsável…';i.value=trTerm;i.setAttribute('aria-label','Buscar solicitações');s.append(i);
 const chips=el('div','chips');CHIPS.forEach(([k,l])=>{const b=el('button','chip'+(trChip===k?' ok':''),l);b.type='button';b.setAttribute('aria-pressed',String(trChip===k));b.onclick=()=>{trChip=k;renderTrSolic()};chips.append(b)});
 top.append(s,chips);card.append(top);
 const tb=el('div');tb.style.marginTop='12px';card.append(tb);box.append(card);
 const paint=()=>{
  const q=trTerm.toLowerCase();
  const items=allDocs().filter(x=>{
   if(q&&!(x.name+' '+x.d.item+' '+x.d.sector+' '+(x.d.responsible||'')).toLowerCase().includes(q))return false;
   const n=dayDiff(x.due),open=dueOpen(x);
   return trChip==='todos'||(trChip==='hoje'&&open&&n===0)||(trChip==='atrasados'&&open&&n!==null&&n<0)||(trChip==='proximos'&&open&&n!==null&&n>=0&&n<=7)||(trChip==='acao'&&needsAction(x))||(trChip==='concluidos'&&!open);
  }).sort((a,b)=>(isClosed(a.d,a.type)-isClosed(b.d,b.type))||sortKey(a.due||'99/99/9999').localeCompare(sortKey(b.due||'99/99/9999')));
  tb.replaceChildren(docsTable(items));
 };
 i.oninput=()=>{trTerm=i.value;paint()};paint();
}

/* ---------- Agenda ---------- */
function renderTrAgenda(){
 const box=get('trAgenda');box.replaceChildren();
 if(!trCal){const t=TODAY0();trCal=new Date(t.getFullYear(),t.getMonth(),1);trPick=today()}
 const y=trCal.getFullYear(),mo=trCal.getMonth(),all=allDocs();
 const two=el('div','grid');two.style.alignItems='start';
 const cal=el('div','card');
 const bar=el('div','radar-head');const pv=el('button','sm','‹');pv.type='button';pv.setAttribute('aria-label','Mês anterior');pv.onclick=()=>{trCal=new Date(y,mo-1,1);renderTrAgenda()};
 const nx=el('button','sm','›');nx.type='button';nx.setAttribute('aria-label','Próximo mês');nx.onclick=()=>{trCal=new Date(y,mo+1,1);renderTrAgenda()};
 const title=trCal.toLocaleDateString('pt-BR',{month:'long',year:'numeric'});bar.append(pv,el('b',null,title[0].toUpperCase()+title.slice(1)),nx);cal.append(bar);
 const grid=el('div','cal');['SEG','TER','QUA','QUI','SEX','SÁB','DOM'].forEach(d=>grid.append(el('span','dow',d)));
 const start=(new Date(y,mo,1).getDay()+6)%7,days=new Date(y,mo+1,0).getDate(),total=Math.ceil((start+days)/7)*7;
 for(let k=0;k<total;k++){
  const dt=new Date(y,mo,1-start+k),ds=fmt(dt),items=all.filter(x=>x.due===ds);
  const b=el('button','day'+(dt.getMonth()!==mo?' out':'')+(ds===trPick?' sel':'')+(ds===today()?' today':''));b.type='button';
  b.setAttribute('aria-label','Dia '+ds+': '+items.length+' documento(s)');b.append(el('span','dn',String(dt.getDate())));
  items.slice(0,2).forEach(x=>b.append(el('span','dl'+(isClosed(x.d,x.type)?' ok':dayDiff(x.due)<0?' late':''),x.name.split(' ')[0]+' · '+SECTOR_ABBR[x.d.sector])));
  if(items.length>2)b.append(el('span','dl','+'+(items.length-2)));
  b.onclick=()=>{trPick=ds;renderTrAgenda()};grid.append(b);
 }
 cal.append(grid);
 const side=el('div','card');side.append(el('span','card-title','Vencimentos de '+trPick));
 const sel=all.filter(x=>x.due===trPick);side.append(miniList(sel));
 side.append(el('h3','sub','Vencidos até '+trPick));
 const late=all.filter(x=>dueOpen(x)&&x.due&&sortKey(x.due)<sortKey(trPick));side.append(late.length?miniList(late.slice(0,8)):el('p','mute','Nenhum documento vencido até essa data.'));
 if(late.length>8)side.append(el('p','mute','+'+(late.length-8)+' em Solicitações.'));
 two.append(cal,side);box.append(two);
}

function miniList(items){
 if(!items.length) return el('p','mute','Nenhum documento nesta data.');
 const w=el('div');items.forEach(x=>{const r=el('div','area-row');r.style.gridTemplateColumns='minmax(0,1fr) auto';
  const t=el('div');t.append(el('b',null,x.name),el('small',null,x.d.item+' · '+x.d.sector+' · '+x.type),dueBadge(x));
  const b=el('button','sm','Abrir');b.type='button';b.onclick=()=>openDoc(x.c,x.type,x.pid,x.d.id);r.append(t,b);w.append(r)});
 return w;
}
/* ---------- Histórico geral ---------- */
/* histórico por empresa: eventos do processo + movimentações de cada documento, numa linha do tempo só */
let trHistTerm='';
function companyTimeline(c,ty){
 const out=[],push=(t,at,what,detail,by,type,pid,doc)=>out.push({t:t||0,at,what,detail,by,type,pid,doc});
 const add=(type,pid,hist,docs,label)=>{
  hist.forEach(h=>{if(String(h.ev).startsWith('"'))return;push(h.t,h.at,h.ev,label,h.by,type,pid,null)});
  docs.forEach(d=>(d.logs||[]).forEach(l=>push(l.t,l.at,l.type,d.item+(label?' · '+label:'')+(l.note&&l.note!==l.type?' · '+l.note:''),l.by,type,pid,d)));
 };
 if((!ty||ty==='Entrada')&&c.prior&&c.confirmed&&!c.antigo) add('Entrada','',c.trHist,c.docs,'');
 if(!ty||ty==='Saída') exitProcs(c).forEach(p=>add('Saída',p.id,p.hist,p.docs,p.id==='main'?'':p.name));
 return out.sort((a,b)=>b.t-a.t);
}
function timelineList(c,items,max){
 const ul=el('ul','hist');
 (max?items.slice(0,max):items).forEach(x=>{
  const li=el('li','tl');
  const txt=el('span','tl-txt');txt.append(el('strong',null,x.at+' · '+x.what),document.createTextNode(x.detail?' · '+x.detail:''),el('small',null,'por '+(x.by||'—')));
  li.append(el('span','pill '+(x.type==='Entrada'?'p-blue':'p-amber'),x.type),txt);
  if(x.doc){const b=el('button','sm ghost','Abrir documento');b.type='button';b.onclick=()=>openDoc(c,x.type,x.pid,x.doc.id);li.append(b)}
  ul.append(li);
 });
 if(!items.length) ul.append(el('li',null,'Sem movimentações registradas.'));
 return ul;
}
function renderTrHist(){
 const box=get('trHistAll');box.replaceChildren();const ty=get('trType').value;
 const top=el('div','card map-controls');
 top.append(el('p','mute','Histórico organizado por empresa: abra a empresa para ver tudo o que aconteceu com ela, da solicitação ao envio.'));
 const s=el('div','search');s.append(icon('i-search',16));const i=document.createElement('input');i.type='search';i.id='trHistSearch';i.placeholder='Buscar empresa…';i.value=trHistTerm;i.setAttribute('aria-label','Buscar empresa no histórico');s.append(i);
 top.append(s);box.append(top);
 const list=el('div');box.append(list);
 const paint=()=>{
  const q=trHistTerm.trim().toLowerCase();
  const rows=companies.map(c=>({c,tl:companyTimeline(c,ty)})).filter(x=>x.tl.length&&(!q||x.c.name.toLowerCase().includes(q)||exitProcs(x.c).some(p=>p.name.toLowerCase().includes(q))))
   .sort((a,b)=>(b.c===TEST)-(a.c===TEST)||(b.tl[0].t-a.tl[0].t));
  list.replaceChildren(...rows.map(({c,tl})=>{
   const d=document.createElement('details');d.className='card hist-co';d.open=rows.length===1||(c===TEST&&!q);
   const sm=document.createElement('summary');
   const nm=el('span','hist-co-name');nm.append(el('b',null,c.name));
   const types=[...new Set(tl.map(x=>x.type))];types.forEach(t=>nm.append(el('span','pill '+(t==='Entrada'?'p-blue':'p-amber'),t)));
   sm.append(nm,el('span','mute',tl.length+' movimentações · última em '+tl[0].at));d.append(sm);
   const body=el('div','dbody');body.append(timelineList(c,tl));
   const a=el('div','actions');types.forEach(t=>{const b=el('button','sm','Abrir processo de '+t.toLowerCase());b.type='button';b.onclick=()=>{selected=c;companyView();openProcess(c,t,t==='Saída'?'main':'')};a.append(b)});
   body.append(a);d.append(body);return d;
  }));
  if(!rows.length) list.append(el('p','mute','Nenhuma empresa com movimentações'+(q?' para essa busca.':'.')));
 };
 i.oninput=()=>{trHistTerm=i.value;paint()};paint();
}

/* ---------- Processos (lista) ---------- */
function renderTrList(){
 const mo=get('trMonth').value,q=get('trClient').value.trim().toLowerCase(),cell=get('trCell').value,sec=get('trSector').value,ty=get('trType').value,st=get('trStatus').value;
 const list=processes().filter(p=>(!mo||String(p.date).endsWith(mo))&&(!q||(p.name+' '+p.c.name+' '+p.doc).toLowerCase().includes(q))&&(!cell||p.c.cell===cell)
  &&(!sec||p.docs.some(d=>d.sector===sec))&&(!ty||p.type===ty)&&(!st||p.status===st))
  .sort((a,b)=>(a.c===TEST?-1:b.c===TEST?1:0)||sortKey(b.date).localeCompare(sortKey(a.date)));
 get('trCount').textContent=list.length+' processos'+(ty?' de '+ty.toLowerCase():' de entrada e saída');
 get('trRows').replaceChildren(...list.map(p=>{
  const tr=document.createElement('tr'),ds=p.docs.filter(d=>d.st!=='N/A');
  const n=tr.insertCell();const t=el('div','co-cell');const d=el('div');d.append(el('strong',null,p.name),el('span','cnpj',(p.type==='Saída'&&p.pid!=='main'?p.kind+' · grupo de '+p.c.name:'Matriz')+' · '+p.doc));t.append(d);n.append(t);
  tr.insertCell().append(el('b',null,(p.c.cell||'Sem célula').toUpperCase()));
  const tp=el('span','pill '+(p.type==='Entrada'?'p-blue':'p-amber'));tp.append(icon(p.type==='Entrada'?'i-down':'i-up',12),document.createTextNode(p.type));tr.insertCell().append(tp);
  tr.insertCell().append(el('span','pill '+(p.status==='Aberto'?'p-cyan':p.status==='Concluído'?'p-green':'p-gray'),p.status));
  tr.insertCell().append(sectorTags(p.docs));
  tr.insertCell().append(el('span','pill p-gray',sentCount(ds)+'/'+ds.length));
  tr.insertCell().textContent=p.date;
  const a=tr.insertCell();const w=el('div','row-actions');
  const eye=el('button','info');eye.append(icon('i-eye',16));eye.setAttribute('aria-label','Abrir processo de '+p.name);eye.onclick=()=>{selected=p.c;companyView();openProcess(p.c,p.type,p.pid)};
  const lk=el('button','info');lk.append(icon('i-link',15));lk.setAttribute('aria-label','Copiar link do processo de '+p.name);lk.onclick=()=>copyText('https://radar.exemplo/transicao/'+p.c.code+(p.pid?'/'+p.pid:''),'Link do processo copiado (endereço fictício).');
  w.append(eye,lk);a.append(w);return tr;
 }));
 if(!list.length){const tr=get('trRows').insertRow();const td=tr.insertCell();td.colSpan=8;td.className='mute';td.textContent='Nenhum processo para os filtros escolhidos.'}
}
get('trClient').oninput=renderTrList;
['trMonth','trCell','trSector','trStatus'].forEach(id=>get(id).onchange=renderTrList);

function openProcess(c,type,pid){
 if(get('transicao').hidden) go('transicao',true,'none');
 trCurrent={c,type,pid:pid||'main'};
 ['trPainel','trSolic','trAgenda','trHistAll','trList'].forEach(id=>get(id).hidden=true);get('trDetail').hidden=false;
 document.querySelectorAll('[data-trtab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.trtab==='processos')));
 transView();window.scrollTo(0,0);
}
get('trBack').onclick=()=>setTrTab('processos');

/* ---------- formalização da entrada: e-mail à contabilidade anterior + cobrança diária até ter prazo ---------- */
function nextWeekday(s){const d=parseDate(s)||TODAY0();do{d.setDate(d.getDate()+1)}while(d.getDay()===0||d.getDay()===6);return fmt(d)}
function formalEmail(c){
 const comp=firstComp(c),cc=crmGet(c,'contato','E-mail').v;
 return 'Para: '+c.prevAcc.mail+'\nCc: '+(cc.includes('@')?cc:'(e-mail do cliente)')+'\nAssunto: Transição contábil · '+c.name+' · a partir da competência '+comp+
  '\n\nPrezados,\n\nInformamos que a Contplan assumirá a contabilidade da '+c.name+' (CNPJ '+c.cnpj+') a partir da competência '+comp+'. Para darmos continuidade, solicitamos o envio dos documentos abaixo:\n'+
  c.docs.filter(d=>d.st!=='N/A').map(d=>'- '+d.item+' ('+d.sector+')').join('\n')+'\n\nPor favor, nos informem o prazo previsto para o envio.\n\nAtenciosamente,\nOperações · Contplan';
}
function renderFormal(){
 const box=get('trFormal'),{c,type}=trCurrent;box.replaceChildren();box.hidden=type!=='Entrada'||!c.prior;if(box.hidden)return;
 const f=c.trFormal||{};
 box.append(el('span','card-title','Formalização com a contabilidade anterior'));
 box.append(el('p','mute','E-mail à contabilidade anterior, com a empresa em cópia: a Contplan assume a partir da competência '+firstComp(c)+' e precisa dos documentos. Depois, a cobrança é diária até a contabilidade anterior informar um prazo.'));
 const st=el('div','chips');
 st.append(el('span','pill '+(f.at?'p-green':'p-gray'),f.at?'E-mail enviado em '+f.at:'E-mail ainda não enviado'),el('span','pill '+(c.trPrazo?'p-green':f.at?'p-amber':'p-gray'),c.trPrazo?'Prazo combinado: '+c.trPrazo:f.at?'Sem prazo: cobrança diária':'Prazo ainda não combinado'));
 box.append(st);
 const det=el('details');if(!f.at)det.open=true;const sm=document.createElement('summary');sm.textContent='E-mail de formalização';det.append(sm);
 const ta=document.createElement('textarea');ta.id='trFormalTxt';ta.readOnly=true;ta.rows=12;ta.value=formalEmail(c);ta.className='mono';ta.style.width='calc(100% - 30px)';ta.style.margin='0 15px';det.append(ta);
 const a=el('div','actions');a.style.margin='8px 15px 12px';
 const cp=el('button','sm','Copiar e-mail');cp.type='button';cp.onclick=()=>copyText(ta.value,'E-mail de formalização copiado.');
 const sd=el('button','sm primary',f.at?'Reenviar (cobrança)':'Registrar envio do e-mail');sd.id='trFormalSend';sd.type='button';
 sd.onclick=()=>{
  if(!f.at){c.trFormal={at:today()};c.docs.forEach(d=>{if(d.st==='Pendente'){d.st='Solicitado';d.requestDate=today();addLog(d,'Solicitado ao contador anterior','E-mail de formalização (competência '+firstComp(c)+'), com a empresa em cópia')}if(['Pendente','Solicitado'].includes(d.st)&&!c.trPrazo)d.nextChase=nextWeekday(today())});
   logTr(c,'Entrada','E-mail de formalização enviado à contabilidade anterior, com a empresa em cópia');toast('E-mail registrado. A próxima cobrança fica para o próximo dia útil.')}
  else{c.docs.forEach(d=>{if(['Pendente','Solicitado'].includes(d.st)){addLog(d,'Cobrança feita ao contador anterior','Cobrança diária por e-mail');d.lastChase=today();if(!c.trPrazo)d.nextChase=nextWeekday(today())}});logTr(c,'Entrada','Cobrança diária enviada à contabilidade anterior');toast('Cobrança registrada para todos os documentos em aberto.')}
  afterDoc();
 };
 a.append(cp,sd);det.append(a);box.append(det);
 if(f.at){
  const r=el('div','inline-form');
  const l=el('label',null,'Prazo informado pela contabilidade anterior');const i=document.createElement('input');i.type='date';i.id='trPrazo';i.value=toISO(c.trPrazo);l.append(i);
  const b=el('button',null,'Registrar prazo');b.id='trPrazoSave';b.type='button';b.onclick=()=>{const v=fromISO(i.value);if(!v){toast('Informe a data.');return}
   c.trPrazo=v;c.docs.forEach(d=>{if(['Pendente','Solicitado'].includes(d.st)){if(!d.dueDate)d.dueDate=v;d.nextChase=v}});logTr(c,'Entrada','Contabilidade anterior informou prazo: '+v);afterDoc();toast('Prazo registrado. A cobrança passa a seguir esse prazo.')};
  r.append(l,b);box.append(r);
 }
}
/* ---------- detalhe do processo ---------- */
function curProc(){const {c,type,pid}=trCurrent;return type==='Entrada'?{name:c.name,doc:c.cnpj,kind:'Matriz',docs:c.docs,status:c.trStatus,obs:c.trObs,hist:c.trHist}:procOf(c,pid)}
function transView(){
 if(!get('trList').hidden) renderTrList();
 if(!trCurrent||get('trDetail').hidden) return;
 const {c,type}=trCurrent,isIn=type==='Entrada',p=curProc();if(!p){setTrTab('processos');return}
 const docs=p.docs,status=p.status,applies=!isIn||c.prior;
 get('trTitle').textContent=p.name;
 get('trSub').textContent=(isIn||p.kind==='Matriz'?'Matriz':p.kind)+' · '+p.doc+(isIn?'':' · saída de '+c.name);
 get('trKind').textContent=type+' • '+status+(isIn?'':' · acompanhamento: Operações');
 get('trDateLbl').firstChild.textContent=isIn?'Data de Entrada ':'Data de saída (vem do Offboarding) ';
 get('trDate').value=toISO(isIn?c.entry:offOf(c).saida);get('trDate').disabled=!isIn;
 get('previous').parentElement.hidden=!isIn;get('previous').value=c.prior?'yes':'no';
 get('trOtherLbl').firstChild.textContent=isIn?'Contabilidade anterior ':'Nova contabilidade (quem pediu) ';
 get('trOther').value=isIn?c.prevAcc.name+' · '+c.prevAcc.mail:(p.contato||'');
 const ds=docs.filter(d=>d.st!=='N/A'),sent=sentCount(ds);
 get('trBar').style.width=(ds.length?sent/ds.length*100:0)+'%';
 get('trSent').textContent=sent+'/'+ds.length+' enviados';
 get('docWrap').hidden=!applies;
 renderFormal();
 get('transitionText').textContent=!applies?'Não se aplica: sem contador anterior, o caso fica como N/A no cartão e no checklist.':
  isIn?'Situação da transição: '+transOf(c)+'. Operações cobra a contabilidade anterior e encaminha cada documento ao setor para conferir.':
  'Operações cobra a equipe interna de cada setor e informa a situação à nova contabilidade. Para concluir um documento: data de envio e comprovante.'+(offOf(c).gestaoCopia?' Lembrete: manter a gestão em cópia nos e-mails da rescisão.':'');
 get('trConclude').disabled=get('trCancel').disabled=status!=='Aberto'||!applies;
 get('trObsList').replaceChildren(...p.obs.map(o=>{const li=el('li');li.append(el('strong',null,o.date),document.createTextNode(' · '+o.text+(o.next?' · próximo contato: '+o.next:'')));return li}));
 const q=get('trDocSearch').value.trim().toLowerCase();
 const body=get('docBody');body.replaceChildren();
 Object.keys(SECTOR_ABBR).forEach(sec=>{
  const items=docs.filter(d=>d.sector===sec&&d.item.toLowerCase().includes(q));if(!items.length)return;
  const live=items.filter(d=>d.st!=='N/A');
  const h=body.insertRow();const hc=h.insertCell();hc.colSpan=6;hc.append(el('b',null,sec+' ('+sentCount(live)+'/'+live.length+' enviados)'));hc.style.background='hsl(var(--muted))';
  items.forEach(d=>{
   if(!d.id)d.id=uidT();d.logs=d.logs||[];
   const tr=body.insertRow(),x={c,type,pid:trCurrent.pid,name:p.name,d,due:dueOf(d,c,type)};
   const n=tr.insertCell();const nb=el('button','linkish',d.item);nb.type='button';nb.onclick=()=>openDoc(c,type,trCurrent.pid,d.id);n.append(nb);if(d.req)n.append(el('span','req',' *'));
   if(d.files&&d.files.length) n.append(el('small',null,'Arquivo: '+d.files.join(', ')));
   tr.insertCell().textContent=sec;
   const v=tr.insertCell();v.append(el('span','mono',x.due||'—'),el('small',null,d.dueDate?'prazo solicitado':'prazo padrão'));
   const s=tr.insertCell();s.append(el('span','pill '+(isClosed(d,type)?'p-green':['Recebido','Enviado · conferir'].includes(d.st)?'p-cyan':d.st==='Aguardando setor'?'p-amber':'p-gray'),d.st==='Recebido'?'Enviado':d.st));
   if(dueOpen(x)&&x.due&&dayDiff(x.due)<0) s.append(el('small',null,(-dayDiff(x.due))+' dia(s) atrasado'));
   const cb=tr.insertCell();cb.append(el('small',null,(d.responsible||'Responsável a definir')),el('small',null,(isIn?'Contab. anterior: ':'Setor: ')+(d.lastChase?'cobrado '+d.lastChase:'sem cobrança')+(d.nextChase?' · próxima '+d.nextChase:'')));
   if(!isIn) cb.append(el('small',null,'Nova contab.: '+(d.lastInform?'informada '+d.lastInform:'não informada')));
   const td=tr.insertCell();const w=el('div','row-actions');w.style.justifyContent='flex-start';w.style.flexWrap='wrap';
   const act=(label,cls,fn)=>{const b=el('button','sm '+(cls||''),label);b.type='button';b.onclick=fn;w.append(b)};
   if(status!=='Aberto'){w.append(el('span','mute','Processo '+status.toLowerCase()))}
   else if(isIn){
    if(['Pendente','Solicitado'].includes(d.st)){act('Registrar recebimento','primary',()=>{move(c,type,d,'Documento recebido','Documento recebido da contabilidade anterior');afterDoc()});act('N/A','',()=>{d.st='N/A';addLog(d,'Observação','Marcado como N/A');logTr(c,type,'"'+d.item+'" marcado como N/A');afterDoc()})}
    else if(d.st==='Recebido'){act('Marcar como conferido','primary',()=>{move(c,type,d,'Conferido pelo setor','Conferido por '+sec);afterDoc()});act('Apontar o que falta','',()=>{move(c,type,d,'Pendência apontada','Setor apontou pendência');afterDoc()})}
    else if(d.st==='N/A') act('Desfazer N/A','',()=>{d.st='Pendente';afterDoc()});
    act('Acompanhar','ghost',()=>openDoc(c,type,trCurrent.pid,d.id));
   }else act('Acompanhar','primary',()=>openDoc(c,type,trCurrent.pid,d.id));
   td.append(w);
  });
 });
 const n=s=>ds.filter(d=>d.st===s).length;
 get('docTotals').textContent=isIn?'Totais: '+n('Conferido')+' conferido(s), '+n('Recebido')+' a conferir, '+(n('Pendente')+n('Solicitado'))+' pendente(s).':'Totais: '+n('Concluído')+' concluído(s), '+n('Enviado · conferir')+' enviado(s) a confirmar, '+(n('Pendente')+n('Em andamento')+n('Aguardando setor'))+' em aberto.';
 /* histórico da empresa neste processo: eventos + movimentações dos documentos */
 const tl=companyTimeline(c,type).filter(x=>type==='Entrada'||x.pid===trCurrent.pid);
 get('trHist').replaceWith(Object.assign(timelineList(c,tl),{id:'trHist'}));
}
function logTr(c,type,ev,pid){const p=type==='Entrada'?{hist:c.trHist}:procOf(c,pid||(trCurrent&&trCurrent.pid)||'main');if(p)p.hist.unshift({t:Date.now(),at:nowStamp(),ev,by:USUARIO})}
function addLog(d,type,note,at){(d.logs=d.logs||[]).push({t:Date.now(),at:at||nowStamp(),type,note,by:USUARIO})}
/* movimentação: registra no histórico do documento e ajusta a situação */
function move(c,type,d,mov,note,quando){
 const dia=quando||today();addLog(d,mov,note||mov);
 if(type==='Entrada'){
  if(mov==='Solicitado ao contador anterior'){if(d.st==='Pendente')d.st='Solicitado';d.requestDate=d.requestDate||dia}
  if(mov==='Cobrança feita ao contador anterior'){d.lastChase=dia;if(!c.trPrazo)d.nextChase=nextWeekday(dia)}
  if(mov==='Documento recebido'){d.st='Recebido';d.files=d.files&&d.files.length?d.files:['recebido-'+SECTOR_ABBR[d.sector].toLowerCase()+'.pdf']}
  if(mov==='Conferido pelo setor')d.st='Conferido';
  if(mov==='Pendência apontada'){d.st='Pendente';d.files=[]}
 }else{
  if(mov==='Encaminhado ao setor'||mov==='Sem retorno do setor')d.st='Aguardando setor';
  if(mov==='Cobrança feita ao setor'){d.lastChase=dia;d.st='Aguardando setor'}
  if(mov==='Retorno do setor recebido'&&d.st==='Aguardando setor')d.st='Em andamento';
  if(mov==='Situação informada à nova contabilidade')d.lastInform=dia;
  if(mov==='Documento enviado'){d.st='Enviado · conferir';d.sentDate=d.sentDate||dia}
  if(mov==='Confirmação de recebimento'){if(d.sentDate&&d.evidence)d.st='Concluído';else return 'Para concluir, informe a data de envio e o comprovante.'}
 }
 logTr(c,type,'"'+d.item+'": '+mov.toLowerCase());
 return '';
}
function afterDoc(){
 const c=trCurrent&&trCurrent.c;
 if(c&&trCurrent.type==='Entrada'&&c.trStatus==='Aberto'&&c.docs.filter(docApplies).every(d=>d.st==='Conferido')) toast('Todos os documentos conferidos. Use Concluir para fechar a transição.');
 if(c) offSyncEntregas(c);
 transView();renderChecklist();renderRoteiro();render();offView();saveState();if(!get('trDetail').hidden||trTab!=='processos')renderTrTab();
}
get('trDocSearch').oninput=transView;
get('previous').onchange=()=>{selected.prior=get('previous').value==='yes';refresh()};
get('trDate').onchange=()=>{const c=trCurrent.c,v=fromISO(get('trDate').value);if(!v||trCurrent.type!=='Entrada')return;c.entry=v;logTr(c,'Entrada','Data de entrada alterada para '+v);refresh()};
get('trOther').onchange=()=>{const {c,type}=trCurrent;if(type==='Saída'){curProc().contato=get('trOther').value.trim();logTr(c,type,'Contato da nova contabilidade: '+curProc().contato);saveState()}};
get('trObsAdd').onclick=()=>{
 const t=get('trObs').value.trim();if(!t){toast('Escreva a observação antes de adicionar.');return}
 curProc().obs.unshift({date:today(),text:t,next:fromISO(get('trNext').value)});logTr(trCurrent.c,trCurrent.type,'Observação adicionada');
 get('trObs').value='';get('trNext').value='';transView();saveState();
};
get('trCopy').onclick=()=>copyText('https://radar.exemplo/transicao/'+trCurrent.c.code+(trCurrent.type==='Saída'?'/'+trCurrent.pid:''),'Link do processo copiado (endereço fictício).');
function setTrStatus(s){
 const {c,type}=trCurrent;
 if(type==='Entrada')c.trStatus=s;else curProc().status=s;
 logTr(c,type,'Transição '+(s==='Concluído'?'concluída':'cancelada'));refresh();toast('Transição '+(s==='Concluído'?'concluída.':'cancelada.'));
}
get('trConclude').onclick=()=>{
 const {type}=trCurrent,docs=curProc().docs;
 const miss=docs.filter(d=>d.req&&!isClosed(d,type)&&!(type==='Entrada'&&d.st==='Recebido'));
 if(miss.length){get('trMsg').textContent='Faltam '+miss.length+' documento(s) obrigatório(s): '+miss.map(d=>d.item).join('; ')+'.';return}
 get('trMsg').textContent='';setTrStatus('Concluído');
};
get('trCancel').onclick=()=>{
 const b=get('trCancel');
 if(!b.dataset.armed){b.dataset.armed='1';b.textContent='Confirmar cancelamento';setTimeout(()=>{delete b.dataset.armed;b.textContent='Cancelar transição'},5000);return}
 delete b.dataset.armed;b.textContent='Cancelar transição';setTrStatus('Cancelado');
};
get('trAddItem').onclick=()=>{
 const {c,type}=trCurrent,p=curProc();
 const d={id:uidT(),sector:'Contábil',item:'Novo documento solicitado',req:false,due:10,offset:0,dueDate:'',st:'Pendente',files:[],requestedBy:type==='Entrada'?'Operações':'Nova contabilidade',requestDate:today(),responsible:'',lastChase:'',nextChase:'',lastInform:'',nextInform:'',sentDate:'',evidence:'',notes:'',logs:[]};
 addLog(d,type==='Entrada'?'Solicitado ao contador anterior':'Solicitação recebida da nova contabilidade','Item incluído no checklist');p.docs.push(d);logTr(c,type,'Item incluído: '+d.item);saveState();transView();openDoc(c,type,trCurrent.pid,d.id);
};

/* ---------- acompanhar documento (janela) ---------- */
let ddCur=null;
function openDoc(c,type,pid,id){ddCur={c,type,pid:pid||'main',id};paintDoc();if(!get('docDialog').open)get('docDialog').showModal()}
function paintDoc(){
 const {c,type,pid,id}=ddCur,d=docsOf(c,type,pid).find(x=>x.id===id);if(!d)return;
 const isIn=type==='Entrada',due=dueOf(d,c,type),name=type==='Entrada'?c.name:(procOf(c,pid)||{name:c.name}).name;
 get('ddKind').textContent=(isIn?'Entrada · documento a receber da contabilidade anterior':'Saída · documento a entregar à nova contabilidade ou ao cliente')+' · acompanhamento: Operações';
 get('ddTitle').textContent=d.item;get('ddMeta').textContent=name+' · '+d.sector+' · vencimento '+(due||'sem prazo')+(d.dueDate?' (prazo solicitado)':' (prazo padrão)');
 get('ddMsg').textContent='';
 const body=get('ddBody');body.replaceChildren();
 const f=el('div','dd-grid');
 const inp=(id,label,val,type,full)=>{const l=el('label',full?'full':null,label);const i=document.createElement(type==='area'?'textarea':'input');if(type&&type!=='area')i.type=type;i.id=id;i.value=val||'';l.append(i);f.append(l);return i};
 const sel=(id,label,opts,val)=>{const l=el('label',null,label);const s=document.createElement('select');s.id=id;opts.forEach(o=>{const op=document.createElement('option');op.textContent=o;s.append(op)});s.value=val;l.append(s);f.append(l);return s};
 inp('ddItem','Documento ou informação',d.item,'text',true);
 sel('ddSector','Setor',Object.keys(SECTOR_ABBR),d.sector);
 sel('ddSt','Situação',TR_ST[type],d.st);
 inp('ddReqBy','Quem solicitou',d.requestedBy||(isIn?'Operações':'Nova contabilidade'));
 inp('ddReqDate','Data da solicitação',toISO(d.requestDate),'date');
 inp('ddDue','Prazo limite',toISO(due),'date');
 const team=(TEAM[d.sector]&&TEAM[d.sector][c.cell||'Smart'])?TEAM[d.sector][c.cell||'Smart'].an:[];
 const r=inp('ddResp','Responsável no setor',d.responsible);r.setAttribute('list','ddTeam');const dl=document.createElement('datalist');dl.id='ddTeam';team.forEach(n=>{const o=document.createElement('option');o.value=n;dl.append(o)});f.append(dl);
 inp('ddLastChase',isIn?'Última cobrança à contabilidade anterior':'Última cobrança ao setor',toISO(d.lastChase),'date');
 inp('ddNextChase',isIn?'Próxima cobrança à contabilidade anterior':'Próxima cobrança ao setor',toISO(d.nextChase),'date');
 if(!isIn){
  inp('ddLastInform','Última vez que informamos a nova contabilidade',toISO(d.lastInform),'date');
  inp('ddNextInform','Próximo retorno à nova contabilidade',toISO(d.nextInform),'date');
  inp('ddSent','Data de envio efetivo',toISO(d.sentDate),'date');
  inp('ddEvidence','Comprovante do envio (protocolo, e-mail ou link)',d.evidence,'text',true);
 }
 inp('ddNotes','Anotações',d.notes,'area',true);
 body.append(f);
 const sv=el('div','actions');const b=el('button','primary','Salvar alterações');b.type='button';b.onclick=()=>saveDoc();sv.append(b);body.append(sv);
 body.append(el('p','mute',isIn?'Enviado = recebido da contabilidade anterior; Conferido = o setor conferiu.':'Enviado · conferir = já saiu, falta a confirmação. Para Concluído: data de envio e comprovante.'));
 /* movimentação */
 const mv=el('section','crm-block');mv.append(el('div','crm-h'));mv.firstChild.append(el('h3',null,'Registrar movimentação'));
 const g=el('div','dd-grid');
 const lt=el('label',null,'Tipo de ação');const st=document.createElement('select');st.id='ddMov';TR_MOV[type].forEach(o=>{const op=document.createElement('option');op.textContent=o;st.append(op)});st.value=isIn?'Cobrança feita ao contador anterior':'Cobrança feita ao setor';lt.append(st);
 const la=el('label',null,'Data');const ia=document.createElement('input');ia.type='date';ia.id='ddMovDate';ia.value=isoToday();la.append(ia);
 const ln=el('label','full','O que aconteceu?');const tn=document.createElement('textarea');tn.id='ddMovNote';tn.placeholder=isIn?'Ex.: cobrei o escritório anterior por e-mail; prometeu enviar na sexta':'Ex.: cobrei a Bianca no Fiscal; informei a nova contabilidade que sai até dia 10';ln.append(tn);
 g.append(lt,la,ln);mv.append(g);
 const mb=el('button','btn-orange','Salvar movimentação no histórico');mb.id='ddMovSave';mb.type='button';mb.onclick=()=>{
  const note=tn.value.trim();if(!note){get('ddMsg').textContent='Descreva a movimentação.';tn.focus();return}
  if(!saveDoc(true))return;
  const err=move(c,type,d,st.value,note,fromISO(ia.value));if(err){get('ddMsg').textContent=err;return}
  afterDoc();paintDoc();toast('Movimentação registrada: '+st.value+'.');
 };
 mv.append(mb);body.append(mv);
 const hs=el('section','crm-block');hs.append(el('div','crm-h'));hs.firstChild.append(el('h3',null,'Histórico deste documento ('+(d.logs||[]).length+')'));
 const ul=el('ul','hist');[...(d.logs||[])].reverse().forEach(l=>ul.append(el('li',null,l.at+' · '+l.type+' · '+l.note+(l.by?' · '+l.by:''))));if(!(d.logs||[]).length)ul.append(el('li',null,'Sem registros.'));hs.append(ul);body.append(hs);
}
function saveDoc(quiet){
 const {c,type,pid,id}=ddCur,d=docsOf(c,type,pid).find(x=>x.id===id),isIn=type==='Entrada';
 const v=k=>(get(k)?get(k).value:'').trim();
 const st=v('ddSt');
 if(!isIn&&st==='Concluído'&&(!v('ddSent')||!v('ddEvidence'))){get('ddMsg').textContent='Para marcar Concluído, informe a data de envio e o comprovante.';return false}
 const before=JSON.stringify(d);
 const due=fromISO(v('ddDue'));if(due&&due!==dueOf(d,c,type))d.dueDate=due;
 Object.assign(d,{item:v('ddItem')||d.item,sector:v('ddSector'),st,requestedBy:v('ddReqBy'),requestDate:fromISO(v('ddReqDate')),responsible:v('ddResp'),lastChase:fromISO(v('ddLastChase')),nextChase:fromISO(v('ddNextChase')),notes:v('ddNotes')});
 if(!isIn) Object.assign(d,{lastInform:fromISO(v('ddLastInform')),nextInform:fromISO(v('ddNextInform')),sentDate:fromISO(v('ddSent')),evidence:v('ddEvidence')});
 if(JSON.stringify(d)!==before){addLog(d,'Dados atualizados','Campos do documento atualizados');logTr(c,type,'"'+d.item+'" atualizado',pid)}
 if(!quiet){afterDoc();paintDoc();toast('Documento salvo.')}
 return true;
}

/* ---------- Nova Transição ---------- */
const NT_ITEMS=[...DOCS.map(d=>[d.item,d.sector]),['Balancetes mensais de todo o período corrente','Contábil'],['Relatório das retenções do período','Fiscal'],['Guias de FGTS e INSS dos últimos 3 meses','DP'],['Atas e procurações vigentes','Societário']];
get('newTransition').onclick=()=>{
 get('ntClients').replaceChildren(...companies.map(c=>{const o=document.createElement('option');o.value=c.name;return o}));
 get('ntType').value=get('trType').value==='Saída'?'Saída':'Entrada';
 get('ntClient').value=selected.name;get('ntDate').value=toISO(selected.entry||today());
 get('ntAcc').value=selected.prevAcc.name;get('ntMail').value=selected.prevAcc.mail;get('ntPhone').value=selected.prevAcc.phone;get('ntObs').value='';
 get('ntList').replaceChildren(...NT_ITEMS.map(([t,s],i)=>{const l=document.createElement('label');const cb=document.createElement('input');cb.type='checkbox';cb.id='nt'+i;cb.checked=i<DOCS.length;cb.onchange=ntCheck;const sp=el('span',null,t);sp.style.flex='1';l.append(cb,sp,el('span','pill p-gray',s));return l}));
 ntCheck();get('trDialog').showModal();
};
function ntCheck(){
 const boxes=[...get('ntList').querySelectorAll('input')];
 get('ntCount').textContent='Checklist de documentos ('+boxes.filter(b=>b.checked).length+'/'+boxes.length+')';
 get('ntCreate').disabled=!(get('ntClient').value.trim()&&get('ntDate').value&&boxes.some(b=>b.checked));
}
get('ntClient').oninput=ntCheck;get('ntDate').onchange=ntCheck;
get('ntAll').onclick=()=>{get('ntList').querySelectorAll('input').forEach(b=>b.checked=true);ntCheck()};
get('ntNone').onclick=()=>{get('ntList').querySelectorAll('input').forEach(b=>b.checked=false);ntCheck()};
get('ntCancel').onclick=()=>get('trDialog').close();
get('ntCreate').onclick=()=>{
 const c=companies.find(x=>x.name.toLowerCase()===get('ntClient').value.trim().toLowerCase());
 if(!c){toast('Cliente não encontrado. Escolha um nome da lista.');return}
 const type=get('ntType').value;
 get('trDialog').close();selected=c;
 if(type==='Saída'){
  if(exitProcs(c).length){toast('Já existe transição de saída para '+c.name+'. Nada foi duplicado.');companyView();openProcess(c,'Saída','main');return}
  if(!offDone(c,'assinado')){toast('A transição de saída nasce no Offboarding quando o distrato é assinado.');companyView();openOffFicha(c);return}
  ensureExitProcs(c);refresh();openProcess(c,'Saída','main');return;
 }
 if(c.prior&&c.trStatus==='Aberto'&&c.confirmed){toast('Já existe uma transição de entrada aberta para '+c.name+'. Nada foi duplicado.');companyView();openProcess(c,'Entrada');return}
 const chosen=[...get('ntList').querySelectorAll('input')].map((b,i)=>b.checked?NT_ITEMS[i]:null).filter(Boolean);
 c.prior=true;c.trStatus='Aberto';c.entry=fromISO(get('ntDate').value)||c.entry;
 c.prevAcc={name:get('ntAcc').value,mail:get('ntMail').value,phone:get('ntPhone').value};
 c.docs=chosen.map(([t,s])=>{const base=DOCS.find(d=>d.item===t);return {id:uidT(),sector:s,item:t,req:base?base.req:false,due:base?base.due:10,st:'Pendente',files:[],logs:[]}});
 if(get('ntObs').value.trim())c.trObs.unshift({date:today(),text:get('ntObs').value.trim(),next:''});
 logTr(c,'Entrada','Transição de entrada criada');refresh();
 if(!c.confirmed){toast('Transição criada. Ela aparece na lista depois do Confirmar no Radar.');return}
 openProcess(c,'Entrada');toast('Transição de entrada criada para '+c.name+'.');
};

/* Dashboard (lista de acompanhamento das empresas) e roteiro de teste */
/* ---- roteiro de teste ---- */
function renderRoteiro(){
 const c=TEST;
 const items=[
  ['Abrir o Cartão do Comercial pelo ⓘ',c.cardOpened,'jornada'],
  ['Pedir a correção ao Comercial e Confirmar no Radar',c.confirmed,'onboarding'],
  ['Agendar as boas-vindas e ver a mesma data no Dashboard, no cartão e na ficha',Boolean(c.date),'onboarding'],
  ['Treinamento (convite com link e dicas) e Checklist de Permissões pelo formulário, até concluir',acsOf(c).st==='Concluído','onboarding'],
  ['Mapa: validar com o Sallin, publicar a versão e registrar os aceites dos setores',c.map.accept,'mapa'],
  ['Transição: registrar o recebimento de um documento',c.docs.some(d=>d.st!=='Pendente'),'transicao'],
  ['Ver a empresa no Acompanhamento com a 1ª revisão marcada',implDone(c),'acompanhar'],
  ['Registrar no Diário, tratar com Operações e decidir o encerramento',c.diary.some(d=>d.back)&&c.decisionSaved,'diario'],
  ['Offboarding: registrar a saída, assinar o distrato e acompanhar as entregas por setor',['Em transição contábil','Concluído'].includes(offOf(c).status),'offboarding']
 ];
 const n=items.filter(x=>x[1]).length;
 get('rotCount').textContent=n+'/'+items.length;get('rotBar').style.width=(n/items.length*100)+'%';
 let nextMarked=false;
 get('rotList').replaceChildren(...items.map(([t,ok,pg],i)=>{
  const li=document.createElement('li');
  const isNext=!ok&&!nextMarked;if(isNext)nextMarked=true;
  li.className=ok?'done':isNext?'next':'';
  const k=el('span','k',ok?'✓':String(i+1));const d=el('div');d.append(el('strong',null,t));
  li.append(k,d);
  const b=el('button',null,ok?'Rever':'Ir para a tela');b.onclick=()=>{selected=TEST;companyView();go(pg,true,'detail')};li.append(b);
  return li;
 }));
}
/* ---- situação por módulo ---- */
function sit(c){
 const dl=document.createElement('dl');dl.className='sit';
 const impl=implStatus(c);
 const as=acsOf(c).st;
 const rows=[['Implantação',impl,impl==='Concluída'?'ok':impl==='Não confirmada'?'wait':'run'],['Acessos',as,as==='Concluído'?'ok':as==='Sem link'?'na':['Recebido','Em conferência'].includes(as)?'wait':'run'],['Mapa',mapLabel(c),dotFor(mapLabel(c))],['Transição',transOf(c),dotFor(transOf(c))],['Acompanhamento',acompLabel(c),dotFor(acompLabel(c))]];
 rows.forEach(([k,v,d])=>{
  const dt=document.createElement('dt');dt.textContent=k;
  const dd=document.createElement('dd');
  const s=document.createElement('span');s.className='dot '+d;
  dd.append(s,document.createTextNode(v));dl.append(dt,dd);
 });
 return dl;
}
/* ---- Dashboard: painel ---- */
const PHASES=['Aguardando cadastro','Mapa','Transição','Implantação','Acompanhamento','Em saída'];
/* cores de gráfico do Radar, em ordem fixa (validadas para daltonismo nos dois temas) */
const CHART=['#3987e5','#d95926','#199e70'];
const active=()=>companies.filter(c=>phase(c)!=='Encerrada');
function deadlineBucket(c){const d=parseDate(c.deadline),t=TODAY0();if(!d)return 'dep';if(d<t)return 'venc';return (d-t)/864e5<=7?'sem':'dep'}

function renderDash(){
 const all=active();
 const n=f=>all.filter(f).length;
 const attn=all.filter(c=>attention(c).length);
 const k=[
  ['Empresas na jornada',all.length,'','Todas as empresas ativas, da entrada à saída',null],
  ['Aguardando cadastro',n(c=>phase(c)==='Aguardando cadastro'),'k-orange','Ainda sem Confirmar no Radar','Aguardando cadastro'],
  ['Em implantação',n(c=>['Mapa','Transição','Implantação'].includes(phase(c))),'k-cyan','Mapa, transição e checklist em andamento',null],
  ['Implantadas · em acompanhamento',n(c=>phase(c)==='Acompanhamento'),'k-green','Implantação concluída, revisões em curso','Acompanhamento'],
  ['Em saída',n(c=>phase(c)==='Em saída'),'','Offboarding em andamento','Em saída'],
  ['Exigem atenção',attn.length,'k-red','Ver o quadro vermelho','__attn']
 ];
 get('jdKpis').replaceChildren(...k.map(([t,v,cls,hint,flt])=>{
  const b=el('button','card kpi '+cls);b.type='button';b.title=hint;
  b.append(el('span',null,t),el('strong',null,String(v)),el('small','mute',hint));
  b.onclick=()=>{if(flt==='__attn'){get('jdAttnCard').scrollIntoView({behavior:'smooth',block:'center'});return}
   get('attnFilter').value='';get('stageFilter').value=flt||'';render();if(flt)get('jdListTitle').scrollIntoView({behavior:'smooth'})};
  return b;
 }));
 /* quadro vermelho */
 const sorted=attn.sort((a,b)=>(b===TEST)-(a===TEST)||attention(b).length-attention(a).length||sortKey(a.deadline).localeCompare(sortKey(b.deadline)));
 const show=get('jdAttn').dataset.all?sorted:sorted.slice(0,6);
 get('jdAttnCount').textContent=attn.length+' empresas';
 get('jdAttn').replaceChildren(...show.map(c=>{
  const f=attention(c);
  const r=el('button','attn-row');r.type='button';r.setAttribute('aria-label','Ver o que falta em '+c.name);
  const top=el('div','attn-top');top.append(el('strong',null,c.name),el('span','mute',phase(c)+' · '+resp(c)));
  const chips=el('div','chips');f.forEach(x=>chips.append(el('span','pill p-red',x.t)));
  r.append(top,chips,el('span','attn-next','Próxima ação: '+action(c)));
  r.onclick=()=>openCoSheet(c);
  return r;
 }));
 if(!attn.length) get('jdAttn').append(el('p','mute','Nenhuma empresa exige atenção agora.'));
 const more=get('jdAttnMore');more.hidden=attn.length<=6;
 more.textContent=get('jdAttn').dataset.all?'Mostrar só as 6 primeiras':'Ver todas as '+attn.length;
 more.onclick=()=>{if(get('jdAttn').dataset.all)delete get('jdAttn').dataset.all;else get('jdAttn').dataset.all='1';renderDash()};
 /* empresas por etapa: barras horizontais, uma cor (é uma série só) */
 const counts=PHASES.map(p=>[p,n(c=>phase(c)===p)]),max=Math.max(1,...counts.map(x=>x[1]));
 get('jdStages').replaceChildren(...counts.map(([p,v])=>{
  const r=el('button','hbar');r.type='button';r.setAttribute('aria-label',p+': '+v+' empresas. Filtrar a lista.');
  if(get('stageFilter').value===p) r.setAttribute('aria-pressed','true');
  const tr=el('span','hb-track');const bar=el('i');bar.style.width=(v/max*100)+'%';bar.style.background=CHART[0];tr.append(bar);
  r.append(el('span','hb-label',p),tr,el('b',null,String(v)));
  r.onmousemove=r.onfocus=e=>tip(e,r,[[p,null],[v+' empresas',CHART[0]]]);r.onmouseleave=r.onblur=hideTip;
  r.onclick=()=>{get('stageFilter').value=get('stageFilter').value===p?'':p;render();renderDash()};
  return r;
 }));
 /* entradas por mês: colunas empilhadas, 3 situações */
 const SER=[['Aguardando cadastro',c=>!c.confirmed],['Em implantação',c=>c.confirmed&&!implDone(c)],['Implantadas',c=>implDone(c)]];
 get('jdLegend').replaceChildren(...SER.map(([t],i)=>{const sp=el('span');const d=el('i');d.style.background=CHART[i];d.style.borderRadius='3px';sp.append(d,document.createTextNode(t));return sp}));
 const months=[['10/2026','Out'],['11/2026','Nov'],['12/2026','Dez']];
 const data=months.map(([m,l])=>{const cs=all.filter(c=>(c.entry||c.created).endsWith(m));return {l:l+'/26',vals:SER.map(([,f])=>cs.filter(f).length),tot:cs.length}});
 const mx=Math.max(1,...data.map(d=>d.tot));
 get('jdMonths').replaceChildren(...data.map(d=>{
  const col=el('div','col');col.tabIndex=0;col.setAttribute('aria-label','Entradas '+d.l+': '+d.tot+'. '+SER.map(([t],i)=>t+' '+d.vals[i]).join(', '));
  const stack=el('div','stack');stack.style.height=(d.tot/mx*100)+'%';
  d.vals.forEach((v,i)=>{if(!v)return;const seg=el('i');seg.style.flex=String(v);seg.style.background=CHART[i];stack.append(seg)});
  col.append(el('b',null,String(d.tot)),stack,el('span','mute',d.l));
  const rows=[[d.l+' · '+d.tot+' entradas',null],...SER.map(([t],i)=>[d.vals[i]+' '+t.toLowerCase(),CHART[i]])];
  col.onmousemove=col.onfocus=e=>tip(e,col,rows);col.onmouseleave=col.onblur=hideTip;
  return col;
 }));
 renderSaude();renderHoje();
}
/* dica ao passar o mouse (os mesmos números ficam na lista e nos rótulos de acessibilidade) */
function tip(e,anchor,rows){
 let t=get('chartTip');if(!t){t=el('div','chart-tip');t.id='chartTip';t.setAttribute('role','tooltip');document.body.append(t)}
 t.replaceChildren(...rows.map(([txt,color],i)=>{const r=el('div');if(color){const k=el('i');k.style.background=color;r.append(k)}r.append(i?document.createTextNode(txt):el('strong',null,txt));return r}));
 const b=anchor.getBoundingClientRect(),x=e&&e.clientX?e.clientX:b.left+b.width/2,y=e&&e.clientY?e.clientY:b.top;
 t.hidden=false;t.style.left=Math.min(window.innerWidth-t.offsetWidth-8,x+12)+'px';t.style.top=Math.max(8,y-t.offsetHeight-10)+'px';
}
function hideTip(){const t=get('chartTip');if(t)t.hidden=true}

/* ---- roteiro de uma empresa (painel lateral) ---- */
let coSheetC=null;
function openCoSheet(c){coSheetC=c;paintCoSheet();if(!get('coSheet').open)get('coSheet').showModal()}
function paintCoSheet(){
 const c=coSheetC;if(!c)return;
 const st=journeySteps(c),live=st.filter(x=>x.ok!=='na'),done=live.filter(x=>x.ok===true).length;
 get('coSheetTitle').textContent=c.name;
 get('coSheetMeta').textContent=c.cnpj+' · '+cellOf(c)+' · '+phase(c)+' · responsável: '+resp(c);
 get('coSheetBar').style.width=(done/live.length*100)+'%';get('coSheetCount').textContent=done+'/'+live.length+' etapas';
 get('coSheetFlags').replaceChildren(saudeChip(saudeOf(c)),el('span','pill p-gray',etapaJornada(c).label),el('span','pill '+(bolaDe(c)==='Cliente'?'p-amber':'p-cyan'),bolaDe(c)==='Cliente'?'Aguardando o cliente':'Com a Contplan'),...attention(c).map(f=>el('span','pill p-red',f.t)));
 let next=false;
 get('coSheetSteps').replaceChildren(...st.map((x,i)=>{
  const li=el('li');const isNext=x.ok===false&&!next;if(isNext)next=true;
  li.className=x.ok===true?'done':isNext?'next':'';
  li.append(el('span','k',x.ok===true?'✓':x.ok==='na'?'–':String(i+1)));
  const d=el('div');d.append(el('strong',null,x.t),el('small',null,x.ok===true?'Feito':x.ok==='na'?(x.why||'Não se aplica'):(isNext?'Próximo passo':'Pendente')+(x.why?' · '+x.why:'')));li.append(d);
  if(x.ok!==true&&x.ok!=='na'){const b=el('button','sm','Abrir');b.onclick=()=>{get('coSheet').close();selected=c;companyView();go(x.pg,true,'detail')};li.append(b)}
  return li;
 }));
}
get('coSheetOpen').onclick=()=>{get('coSheet').close();openFicha(coSheetC)};
get('coSheetCard').onclick=()=>{get('coSheet').close();selected=coSheetC;companyView();card()};

/* ---- Dashboard: lista completa ---- */
function render(){
 const term=get('query').value.trim().toLowerCase();
 const q=get('queue').value,cell=get('cellFilter').value,dl=get('deadlineFilter').value,mt=get('meetingFilter').value,st=get('stageFilter').value,at=get('attnFilter').value,bo=get('bolaFilter').value;
 const items=active().filter(c=>{
  const hay=(c.name+' '+c.group+' '+c.cnpj+' '+c.code).toLowerCase();
  const text=hay.includes(term)||(/^\d+$/.test(term)&&c.cnpj.replace(/\D/g,'').includes(term));
  return text&&(!q||resp(c)===q)&&(!cell||c.cell===cell)&&(!dl||deadlineBucket(c)===dl)&&(!mt||(mt==='yes')===Boolean(c.date))&&(!st||phase(c)===st)&&(!at||(at==='sim')===(attention(c).length>0))&&(!bo||bolaDe(c)===bo);
 }).sort((a,b)=>(a===TEST?-1:b===TEST?1:0)||sortKey(a.deadline).localeCompare(sortKey(b.deadline))||a.idx-b.idx);
 get('results').textContent=items.length+' empresas na visão · ordenadas pelo prazo da próxima ação'+(st?' · etapa: '+st:'');
 get('rows').replaceChildren(...items.map(c=>{
  const row=document.createElement('tr');
  let td=row.insertCell();
  const co=el('button','co',c.name);
  co.onclick=()=>openCoSheet(c);
  td.append(co);
  td.append(el('small',null,c.code+(c.group?' · '+c.group:'')));
  if(c===TEST){const t=badge('empresa teste','p-violet');t.style.marginTop='4px';td.append(t)}
  if(c.crm&&c.crm.tipo!=='completa'){const t=badge(CRM_TIPOS[c.crm.tipo],c.crm.tipo==='filial'?'p-violet':'p-amber');t.style.marginTop='4px';td.append(document.createTextNode(' '),t)}
  if(attention(c).length){const t=badge('exige atenção','p-red');t.style.marginTop='4px';td.append(t)}
  td=row.insertCell();td.append(cellPill(c));
  row.insertCell().textContent=resp(c);
  td=row.insertCell();td.className='wrap-t';td.textContent=action(c);if(bolaDe(c)==='Cliente'){const t=badge('aguardando o cliente','p-amber');t.style.marginTop='4px';td.append(el('br'),t)}
  td=row.insertCell();td.className='mono';td.textContent=c.deadline;
  if(deadlineBucket(c)==='venc'){const t=badge('vencido','p-red');t.classList.add('tag-prev');td.append(t)}
  else if(c.idx>=24){const t=badge('mês anterior','b-pend');t.classList.add('tag-prev');td.append(t)}
  td=row.insertCell();td.append(c.date?badge(c.date,'b-ok'):badge('A agendar','b-warn'));
  {const t=trainOf(c);const tb=el('small',null,'Treinamento: '+(t.date?t.date+(t.done?' ✓':''):'a agendar'));tb.style.marginTop='4px';td.append(tb)}
  td=row.insertCell();td.append(sit(c));
  td=row.insertCell();
  const info=el('button','info');info.append(icon('i-info',16));
  info.setAttribute('aria-label','Ver Cartão do Comercial de '+c.name);
  info.onclick=()=>{selected=c;companyView();card()};
  td.append(info);
  return row;
 }));
 renderDash();
 if(get('coSheet').open) paintCoSheet();
}

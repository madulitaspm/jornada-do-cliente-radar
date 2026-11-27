/* offboarding.js · Offboarding (a partir do painel de offboarding usado pelo Sucesso do Cliente)
   Visão geral · Empresas e saídas · Kanban · Pendências e prazos · ficha da saída (Dados, Checklist, Prazos e setores, Histórico).
   Responsáveis são papéis (Sucesso do Cliente, gestão, setores), não uma pessoa. As entregas por setor vêm da Transição contábil. */
let offTab='geral',offSub='dados',offCur=null,offQuery='',offFilter='',offMarco=null;
const offList=()=>companies.filter(c=>offOf(c).status);
const offPill=s=>el('span','pill '+(/Conclu|retido/.test(s)?'p-green':/negocia|Aguardando|Falta/.test(s)?'p-amber':/transição/.test(s)?'p-violet':s==='Distrato não enviado'?'p-gray':'p-cyan'),s||'Sem saída');
const ddmm=s=>s?s.replace(/\//g,'.'):'DD.MM.AAAA';

onShow.offboarding=mode=>{
 if(mode==='detail'){openOffFicha(selected);return}
 get('offModule').hidden=false;get('offFicha').hidden=true;offCur=null;setOffTab(offTab);
};
function setOffTab(t){offTab=t;document.querySelectorAll('[data-offtab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.offtab===t)));({geral:offGeral,saidas:offSaidas,kanban:offKanban,pend:offPend})[t]()}
document.querySelectorAll('[data-offtab]').forEach(b=>b.onclick=()=>setOffTab(b.dataset.offtab));
function offView(){
 if(!get('offFicha').hidden&&offCur) paintOffFicha();
 else if(!get('offboarding').hidden) setOffTab(offTab);
}

/* ---------- Visão geral ---------- */
function offGeral(){
 const a=offList(),box=get('offView');box.replaceChildren();
 const n=f=>a.filter(f).length;
 const g=el('div','grid-6 kpis');g.style.gridTemplateColumns='repeat(auto-fit,minmax(150px,1fr))';
 [['Saídas registradas',a.length,''],['Em negociação',n(c=>offOf(c).status==='Em negociação'),'k-orange'],['Saídas confirmadas',n(c=>offOf(c).status==='Saída confirmada'),''],['Em offboarding',n(c=>offOf(c).status==='Em offboarding'),'k-cyan'],
  ['Em transição contábil',n(c=>offOf(c).status==='Em transição contábil'),''],['Clientes retidos',n(c=>offOf(c).status==='Cliente retido'),'k-green'],['Concluídos',n(c=>offOf(c).status==='Concluído'),'k-green'],
  ['Saída passada, em acompanhamento',n(c=>offOf(c).saida&&parseDate(offOf(c).saida)<TODAY0()&&offOf(c).status!=='Concluído'&&offOf(c).status!=='Cliente retido'),'k-red']]
  .forEach(([t,v,cls])=>{const d=el('div','card kpi '+cls);d.append(el('span',null,t),el('strong',null,String(v)));g.append(d)});
 box.append(g);
 const two=el('div','grid');
 const pa=el('div','card');pa.append(el('span','card-title','Próximas ações'));
 a.filter(c=>OFF_ATIVOS.includes(offOf(c).status)).forEach(c=>{const r=el('div','area-row');r.style.gridTemplateColumns='minmax(0,1fr) auto';
  const t=el('div');t.append(el('b',null,c.name),el('small',null,offNext(c)+(offPrazo(c)?' · prazo '+offPrazo(c):'')));
  const b=el('button','sm','Abrir');b.type='button';b.onclick=()=>openOffFicha(c);r.append(t,b);pa.append(r)});
 const cel=el('div','card');cel.append(el('span','card-title','Visão por célula'));
 [...new Set(a.map(c=>cellOf(c)))].forEach(k=>{const r=el('div','area-row');r.style.gridTemplateColumns='minmax(0,1fr) auto';r.append(el('span',null,k),el('b',null,String(a.filter(c=>cellOf(c)===k).length)));cel.append(r)});
 cel.append(el('p','mute','Registros vindos de saídas anteriores não significam etapas concluídas: confirme cada atividade antes de marcar.'));
 two.append(pa,cel);box.append(two);
 /* motivos de saída: histórico fictício + saídas registradas */
 const mo=el('div','card');mo.style.marginTop='14px';mo.append(el('span','card-title','Motivos de saída · visão da gestão'),el('p','mute','Saídas registradas na demonstração + histórico fictício de 12 meses, para ver recorrências.'));
 const base={'Mudança para outro escritório':7,'Encerramento da empresa':5,'Custo do serviço':4,'Insatisfação com o atendimento':3,'Incorporação ao grupo de outro cliente':1,'Outro':2};
 a.forEach(c=>{const m=offOf(c).motivo;if(m)base[m]=(base[m]||0)+1});
 const max=Math.max(...Object.values(base)),bars=el('div','bars');
 Object.entries(base).sort((x,y)=>y[1]-x[1]).forEach(([r,v])=>{const row=el('div','bar-row');const b=el('div','bar');const i=document.createElement('i');i.style.width=(v/max*100)+'%';i.style.background='hsl(var(--violet))';b.append(i);row.append(el('span',null,r),b,el('b',null,String(v)));bars.append(row)});
 mo.append(bars);box.append(mo,churnCard());
}
/* ---------- Empresas e saídas ---------- */
function offSaidas(){
 const box=get('offView');box.replaceChildren();
 const bar=el('div','card map-controls');const fb=el('div','map-filterbar');
 const s=el('div','search');s.append(icon('i-search',16));const i=document.createElement('input');i.type='search';i.id='offSearch';i.placeholder='Buscar empresa, grupo, CNPJ ou ATD';i.value=offQuery;s.append(i);
 const sel=document.createElement('select');sel.id='offStatusFilter';sel.setAttribute('aria-label','Status');[['','Todos os status'],...OFF_STATUS.map(x=>[x,x])].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;sel.append(o)});sel.value=offFilter;
 const ex=el('button','sm','Exportar para Excel (CSV)');ex.type='button';ex.id='offExport';ex.onclick=()=>exportarSaidas();
 fb.append(s,sel,ex);bar.append(fb);box.append(bar);
 const holder=el('div');box.append(holder);
 const paint=()=>{
  const q=offQuery.toLowerCase();
  const arr=offList().filter(c=>{const o=offOf(c);return (c.name+' '+o.atd+' '+c.group+' '+c.cnpj+' '+o.grupo.map(m=>m.nome+' '+m.doc).join(' ')).toLowerCase().includes(q)&&(!offFilter||o.status===offFilter)});
  const w=el('div','table');const t=document.createElement('table');
  const h=t.createTHead().insertRow();['Empresa','ATD','Célula','Solicitação','Saída','Status','Progresso','Próxima ação'].forEach(x=>{const th=document.createElement('th');th.textContent=x;h.append(th)});
  const b=t.createTBody();
  arr.forEach(c=>{const o=offOf(c),r=b.insertRow();
   const n=r.insertCell();const nb=el('button','co',c.name);nb.onclick=()=>openOffFicha(c);n.append(nb,el('small',null,c.group||'Sem grupo'));o.grupo.forEach(m=>n.append(el('small',null,'↳ '+m.nome+' · '+m.tipo.split(' (')[0])));
   r.insertCell().textContent=o.atd||'—';r.insertCell().append(cellPill(c));r.insertCell().textContent=o.solicitacao||'—';r.insertCell().textContent=o.saida||'A confirmar';
   r.insertCell().append(offPill(o.status));
   const p=offProgress(c),pc=r.insertCell(),pw=el('div','prog');const tr=el('div','track');const f=document.createElement('i');f.style.width=p+'%';tr.append(f);pw.append(tr,el('b',null,p+'%'));pc.append(pw);
   const na=r.insertCell();na.className='wrap-t';na.textContent=['Concluído','Cliente retido'].includes(o.status)?'—':offNext(c);
  });
  if(!arr.length){const r=b.insertRow();const td=r.insertCell();td.colSpan=8;td.className='mute';td.textContent='Nenhuma saída para os filtros escolhidos.'}
  w.append(t);holder.replaceChildren(el('p','mute',arr.length+' registros'),w);
 };
 i.oninput=()=>{offQuery=i.value;paint()};sel.onchange=()=>{offFilter=sel.value;paint()};paint();
}
/* ---------- Kanban ---------- */
function offKanban(){
 const box=get('offView');box.replaceChildren();
 box.append(el('p','mute','O status muda sozinho: com o distrato assinado a empresa vai para "Em transição contábil"; quando as quatro entregas (Fiscal, Societário, DP e Contábil) são concluídas na Transição contábil, vai para "Concluído".'));
 const k=el('div','kanban');
 OFF_STATUS.forEach(st=>{
  const col=el('div','kan-col');const cs=offList().filter(c=>offOf(c).status===st);col.append(el('h3',null,st+' ('+cs.length+')'));
  cs.forEach(c=>{const o=offOf(c),card=el('button','kan-item');card.type='button';card.onclick=()=>openOffFicha(c);
   card.append(el('b',null,c.name),el('small',null,(o.atd||'Sem ATD')+' · saída '+(o.saida||'a confirmar')+(o.grupo.length?' · +'+o.grupo.length+' do grupo':'')));
   const tr=el('div','track');const f=document.createElement('i');f.style.width=offProgress(c)+'%';tr.append(f);const pw=el('div','prog');pw.append(tr);card.append(pw);
   if(!['Concluído','Cliente retido'].includes(st))card.append(el('small',null,offNext(c)));col.append(card)});
  k.append(col);
 });
 box.append(k);
}
/* ---------- Pendências e prazos ---------- */
function offPend(){
 const items=[];
 offList().filter(c=>OFF_ATIVOS.includes(offOf(c).status)).forEach(c=>{
  const o=offOf(c),st=nextOffStep(c);
  if(st&&!OFF_ENTREGA[st[0]])items.push({c,txt:'Próxima etapa: '+offNext(c),dt:offPrazo(c)});
  if(o.saida)Object.entries(OFF_ENTREGA).forEach(([k,sec])=>{if(!offStepDone(c,k))items.push({c,txt:'Entrega '+sec,dt:addDays(o.saida,EXIT_OFFSET[k])})});
  if(!offDone(c,'assinado'))items.push({c,txt:'Verificar a assinatura do distrato ('+o.assinatura+')',dt:''});
  if(!o.saida)items.push({c,txt:'Confirmar a data de saída',dt:''});
  (o.pendCadastro||[]).forEach(p=>items.push({c,txt:'Operações: corrigir o cadastro ('+p.campo+' conforme a Receita)',dt:''}));
 });
 items.sort((a,b)=>sortKey(a.dt||'99/99/9999').localeCompare(sortKey(b.dt||'99/99/9999')));
 const box=get('offView');box.replaceChildren(el('p','mute','Prazos por setor calculados a partir da data de saída. São previsões de controle, não confirmações de entrega.'));
 const w=el('div','table'),t=document.createElement('table'),h=t.createTHead().insertRow();['Empresa','Pendência','Prazo','Situação',''].forEach(x=>{const th=document.createElement('th');th.textContent=x;h.append(th)});
 const b=t.createTBody();
 items.forEach(x=>{const r=b.insertRow();r.insertCell().append(el('b',null,x.c.name));r.insertCell().textContent=x.txt;r.insertCell().textContent=x.dt||'—';
  r.insertCell().append(x.dt?el('span','pill '+(parseDate(x.dt)<TODAY0()?'p-red':'p-amber'),parseDate(x.dt)<TODAY0()?'Atrasado':'Pendente'):el('span','pill p-gray','Sem prazo'));
  const a=r.insertCell();const bt=el('button','sm','Abrir');bt.type='button';bt.onclick=()=>openOffFicha(x.c);a.append(bt)});
 w.append(t);box.append(w);
}

/* ---------- ficha da saída ---------- */
function openOffFicha(c){
 selected=c;offMarco=null;
 if(get('offboarding').hidden) go('offboarding',true,'none');
 offCur=c;
 get('offModule').hidden=true;get('offFicha').hidden=false;paintOffFicha();window.scrollTo(0,0);
}
function paintOffFicha(){
 const c=offCur,o=offOf(c),box=get('offFicha');box.replaceChildren();get('offMsg').textContent='';
 const head=el('div','ficha-head');
 const back=el('button','icon-btn');back.setAttribute('aria-label','Voltar ao Offboarding');back.append(icon('i-back',20));back.onclick=()=>{get('offModule').hidden=false;get('offFicha').hidden=true;offCur=null;setOffTab(offTab)};
 const ic=el('span','co-icon');ic.append(icon('i-building',20));
 const tt=el('div');tt.append(el('p','eyebrow','Cartão de Saída'),el('h1',null,c.name),el('p','sub mono',(o.atd||'Sem ATD')+' · '+cellOf(c)+' · '+c.cnpj+(o.grupo.length?' · '+(o.grupo.length+1)+' empresas no grupo':'')));
 head.append(back,ic,tt,el('span','spacer'));
 if(o.procs){const b=el('button',null,'Ver transição de saída');b.type='button';b.onclick=()=>{trNextType='Saída';openProcess(c,'Saída','main')};head.append(b)}
 box.append(head);
 if(!o.status){
  const st=el('div','card');st.append(el('span','card-title','Esta empresa não tem saída registrada'),el('p','mute','Registre a solicitação de saída para iniciar o offboarding.'));
  const row=el('div','inline-form');
  const l1=el('label',null,'Motivo principal');const s1=document.createElement('select');s1.id='offReason';OFF_REASONS.forEach(r=>{const op=document.createElement('option');op.textContent=r;s1.append(op)});l1.append(s1);
  const l2=el('label',null,'Data da solicitação');const s2=document.createElement('input');s2.type='date';s2.id='offReqDate';s2.value=toISO(today());l2.append(s2);
  const b=el('button','primary','Registrar solicitação de saída');b.id='offStart';b.type='button';b.onclick=()=>{startOff(c,s1.value,fromISO(s2.value)||today());};
  row.append(l1,l2,b);st.append(row);box.append(st);return;
 }
 /* resumo */
 const pct=offProgress(c),sum=el('div','card');
 const pills=el('div','chips');pills.append(offPill(o.status),el('span','pill p-gray',pct+'% do checklist'),el('span','pill '+(o.assinatura==='Concluído'?'p-green':'p-amber'),'Distrato: '+o.assinatura),el('b',null,' '+OFF_STEPS.filter(s=>offStepDone(c,s[0])).length+' / '+OFF_STEPS.length+' etapas'));
 sum.append(pills);
 const tr=el('div','progress');const f=document.createElement('i');f.style.width=pct+'%';tr.append(f);sum.append(tr);
 const prox=nextOffStep(c);
 const info=el('div','chips');info.style.marginTop='8px';if(o.motivo)info.append(el('span','pill p-violet',MOTIVO_CURTO[o.motivo]||o.motivo));info.append(el('span','pill p-gray','Solicitação: '+(o.solicitacao||'—')),el('span','pill p-gray','Saída: '+(o.saida||'a definir')),el('span','pill p-gray','Última competência: '+(ultimaComp(o.saida).comp||'—')));if(o.saida)info.append(el('span','pill p-gray','Encerramento definitivo: '+encerramentoDefinitivo(c)));sum.append(info);
 sum.append(el('p',null,'Próxima ação: '+(['Concluído','Cliente retido'].includes(o.status)?'—':offNext(c))+' · Prazo: '+(offPrazo(c)||'a confirmar')+(prox&&!['Concluído','Cliente retido'].includes(o.status)?' · Responsável: '+prox[2]:'')));
 /* linha do tempo dos 7 marcos (um aberto por vez, na aba Marcos) */
 const tl=el('div','off-tl');const atual=offMarcoAtual(c);
 offMarcos(c).forEach(m=>{const b=el('button','mk '+(m.done?'done':m.n===atual?'now':''));b.type='button';b.id='offMk_'+m.n;b.append(el('span','k',m.done?'✓':String(m.n)),el('b',null,m.t),el('small',null,m.feitos+'/'+m.total+' etapas'));b.onclick=()=>{offMarco=m.n;offSub='checklist';paintOffFicha();const d=get('offMarco_'+m.n);if(d)d.scrollIntoView({block:'nearest'})};tl.append(b)});
 sum.append(tl);
 /* prazos por setor em quadros com contagem regressiva */
 if(o.saida){const pz=el('div','off-prazos');prazosSaida(c).filter(p=>p.setor!=='Documentos do cliente').forEach(p=>{const k=Object.keys(OFF_ENTREGA).find(x=>OFF_ENTREGA[x]===p.setor),ok=k&&offStepDone(c,k),dd=diasEntre(today(),p.d);
   const t=el('div','off-tile '+(ok?'ok':dd<0?'late':dd<=7?'warn':''));t.append(el('span',null,p.setor+(p.off?' · +'+p.off+' dias':' · até a saída')),el('b',null,ok?'Entregue':dd<0?'Vencido há '+(-dd)+' dias':dd===0?'Vence hoje':'Faltam '+dd+' dias'),el('small',null,p.d));pz.append(t)});sum.append(pz)}
 /* baixa em sistemas (hoje manual; integração futura) */
 const bx=el('div','off-baixas');[['intranet','Intranet'],['tarefa','Tareffa · Em processo de rescisão'],['athenas','Athenas 3000 · data de saída']].forEach(([k,l])=>{const e=o.etapas[k];const r=el('span','pill '+(e?'p-green':'p-gray'),l+': '+(e?'feito '+(e.em||''):k==='athenas'&&o.saida?'pendente · lembrete '+athenasData(c):'pendente'));bx.append(r)});
 bx.append(el('small','mute','Baixa manual hoje · integração futura (a validar com a TI)'));sum.append(bx);
 if(o.grupo.length){const g=el('div','chips');g.style.marginTop='8px';g.append(el('span','pill p-violet','Principal: '+c.name));o.grupo.forEach(m=>g.append(el('span','pill p-gray',m.nome+' · '+m.tipo.split(' (')[0])));sum.append(g)}
 else sum.append(el('p','mute','Faz parte de um grupo? A skill do Cartão de Saída procura filiais e empresas do grupo.'));
 box.append(sum);
 /* sub-abas */
 const tabs=el('div','tabs');tabs.style.marginTop='14px';tabs.setAttribute('role','tablist');
 [['dados','Dados'],['distrato','Distrato'],['checklist','Marcos'],['prazos','Prazos e setores'],['historico','Histórico']].forEach(([k,l])=>{const b=el('button',null,l);b.setAttribute('role','tab');b.dataset.offsub=k;b.setAttribute('aria-selected',String(offSub===k));b.onclick=()=>{offSub=k;paintOffFicha()};tabs.append(b)});
 box.append(tabs);
 const cont=el('div');box.append(cont);
 ({dados:cartaoSaida,distrato:distratoTab,checklist:offChecklist,prazos:offPrazos,historico:offHist})[offSub](c,cont);
}
function startOff(c,motivo,data){
 const o=offOf(c);if(o.status&&o.status!=='Cliente retido'&&o.status!=='Concluído'){toast('Esta empresa já tem saída em andamento. Nada foi duplicado.');openOffFicha(c);return}
 Object.assign(offOf(c),offBlank(),{status:'Em negociação',motivo,solicitacao:data});
 offLog(c,'Saída registrada',motivo?'Motivo: '+motivo:'Cartão de Saída aberto pela busca');refresh();openOffFicha(c);toast('Cartão de Saída aberto. Registre a solicitação e use "Preencher com a skill".');
}
/* Dados = Cartão de Saída (js/distrato.js); campos do acompanhamento da rescisão */
const OFF_FIELDS=[['atd','ATD Agidesk'],['solicitacao','Data da solicitação','date'],['saida','Data de saída','date'],['saidaObs','Observação sobre a data de saída'],['motivo','Motivo principal','motivo'],['aviso','Aviso prévio / multa'],['validacao','Validação com a gestão'],['responsavel','Responsável pelo acompanhamento','resp'],['status','Status','status'],['assinatura','Assinatura do distrato','assin'],['proxima','Próxima ação (deixe vazio para usar o checklist)'],['obs','Observações / tratativas','area']];
/* textos prontos para copiar */
function comunicacaoText(c){const o=offOf(c),pz=prazosSaida(c);return 'Olá! Confirmamos o encerramento do contrato com a Contplan em '+(o.saida||'[data de saída]')+'. A última competência sob nossa responsabilidade é '+(ultimaComp(o.saida).comp||'[competência]')+'.\nAcompanhe as entregas pelo link: '+(o.procs?'https://radar.exemplo/transicao/'+c.code+'/main':'[o link entra sozinho quando a transição de saída for criada]')+'\nPrazos: '+pz.map(p=>p.setor+' até '+p.d).join(' · ')+'.\nQualquer dúvida, é só responder este atendimento.'}
const allNames=c=>[c.name,...offOf(c).grupo.map(m=>m.nome)];
function intranetText(c){return allNames(c).map(n=>ddmm(offOf(c).saida)+' - '+n.toUpperCase()).join('\n')}
function atdText(c){const o=offOf(c),s=o.solicitante||{};return 'Título: Encerramento de contrato – saída em '+(o.saida||'DD/MM/AAAA')+'\nDescrição: Saída solicitada em '+(o.solicitacao||'DD/MM/AAAA')+(s.canal?' via '+s.canal:'')+'. Motivo: '+(o.motivo||'a definir')+'. Última competência da Contplan: '+(ultimaComp(o.saida).comp||'a definir')+'.'+(o.grupo.length?' Inclui mais '+o.grupo.length+' do grupo.':'')+' Vanessa em cópia.'}
function gestoresText(c){return allNames(c).map(n=>'SAÍDA DE CLIENTE - '+(c.cell||'CÉLULA').toUpperCase()+' - '+ddmm(offOf(c).saida)+' - '+n.toUpperCase()).join('\n')}
function copyBlock(title,text,id,extra){
 const b=el('div','copy-box');b.append(el('b',null,title));const ta=document.createElement('textarea');ta.readOnly=true;ta.id=id;ta.value=text;ta.rows=Math.max(1,text.split('\n').length);b.append(ta);
 if(!offOf(offCur).saida)b.append(el('small','warn-t','Preencha a data de saída na aba Dados para completar o texto.'));
 const a=el('div','actions');a.style.margin='4px 0 0';const cp=el('button','sm','Copiar');cp.type='button';cp.onclick=()=>copyText(ta.value,'Texto copiado.');a.append(cp);if(extra)a.append(...extra);b.append(a);return b;
}
/* Checklist */
function offChecklist(c,cont){
 const o=offOf(c),card=el('div','card');card.append(el('span','card-title','Marcos da saída'),el('p','mute','Um marco aberto por vez. Marque só etapas realmente concluídas: a condição, a transição e as entregas vêm sozinhas.'));
 if(offMarco==null)offMarco=offMarcoAtual(c);
 const ms=offMarcos(c);let box=null;
 OFF_STEPS.forEach(([k,l,resp,ph],i)=>{
  const mi=OFF_MARCOS.indexOf(ph)+1;
  if(!box||box.dataset.m!==String(mi)){const m=ms[mi-1];box=document.createElement('details');box.className='off-marco';box.dataset.m=String(mi);box.id='offMarco_'+mi;box.open=offMarco===mi;
   box.addEventListener('toggle',()=>{if(box.open){offMarco=mi;card.querySelectorAll('details.off-marco').forEach(d=>{if(d!==box)d.open=false})}});
   const sm=document.createElement('summary');sm.append(el('span','dot '+(m.done?'ok':mi===offMarcoAtual(c)?'run':'wait')),el('b',null,mi+'. '+ph),el('small','mute',' · '+m.feitos+'/'+m.total));const vf=verComoFazer(ph);if(vf)sm.append(' ',vf);box.append(sm);card.append(box)}
  const tgt=box;
  const auto=k==='radar'||k==='condicao'||OFF_ENTREGA[k],done=offStepDone(c,k);
  const row=el('label','off-step'+(done?' done':''));
  const cb=document.createElement('input');cb.type='checkbox';cb.id='offStep_'+k;cb.checked=done;const baixa=['lucros','portal','nps'].includes(k);cb.disabled=Boolean(auto)||(['Concluído','Cliente retido'].includes(o.status)&&!baixa)||(k==='portal'&&!done&&!Object.keys(OFF_ENTREGA).every(x=>offStepDone(c,x)));
  cb.onchange=()=>{if(cb.checked)o.etapas[k]={em:nowStamp(),por:USUARIO};else delete o.etapas[k];
   if(k==='assinado'&&cb.checked)o.assinatura='Concluído';
   if(k==='portal'&&cb.checked){const n=inativarPortal(c);offLog(c,'Usuários do Portal Cliente inativados',n+' usuário(s) · Auditoria registrada')}
   if(k==='lucros'&&cb.checked){lucrosOf(c).encerrado={comp:ultimaComp(o.saida).comp,em:today()};offLog(c,'Controle encerrado na Distribuição de Lucros','Última competência '+(ultimaComp(o.saida).comp||'a definir'))}
   if(k==='nps'&&cb.checked&&!npsOf(c).saida)npsOf(c).saida={enviadoEm:today(),nota:null};
   offLog(c,cb.checked?'Etapa concluída':'Etapa reaberta',l);offAutoStatus(c);refresh();paintOffFicha()};
  const d=el('div');d.append(el('b',null,(i+1)+'. '+l),el('small',null,'Responsável: '+resp+(o.etapas[k]&&o.etapas[k].em!=='—'?' · concluído em '+o.etapas[k].em+' por '+o.etapas[k].por:'')+(auto?' · automático':'')));
  row.append(cb,d);tgt.append(row);
  if(k==='atd') tgt.append(copyBlock('Chamado no Agidesk (só título e descrição; a empresa vai no campo Cliente)',atdText(c),'offAtdTxt'));
  if(k==='radar'&&o.procs){const b=el('button','sm','Abrir a transição de saída');b.type='button';b.onclick=()=>{trNextType='Saída';openProcess(c,'Saída','main')};const cp=el('button','sm','Copiar link');cp.type='button';cp.onclick=()=>copyText('https://radar.exemplo/transicao/'+c.code+'/main','Link da transição copiado (endereço fictício).');const a=el('div','actions');a.style.margin='0 0 8px 28px';a.append(b,cp);tgt.append(a)}
  if(k==='mapa'){
   const sup=supsSaida(c);
   const nb=el('button','sm','Avisar gestores pelo Radar');nb.type='button';nb.onclick=()=>{sup.forEach(n=>notify(c,n,'Mapa de Saída: '+c.name+' ('+cellOf(c)+'), saída em '+(o.saida||'data a confirmar')+'. Dê ciência da saída e dos prazos.','saida'));
    if(!o.etapas.mapa)o.etapas.mapa={em:nowStamp(),por:USUARIO};offLog(c,'Mapa de Saída enviado pelo Radar (aviso fixo aos gestores)',sup.join(', '));refresh();paintOffFicha();toast('Aviso enviado pelo Radar para '+sup.join(', ')+'.')};
   tgt.append(copyBlock('Título do aviso aos gestores',gestoresText(c),'offGestTxt',[nb]));
  }
  if(k==='ciencia')tgt.append(cienciaSaidaChips(c));
  if(k==='portal'){const a2=el('div','actions');a2.style.margin='0 0 8px 28px';const pb=el('button','sm','Ver em Usuários Portal Cliente');pb.type='button';pb.onclick=()=>portalView(c);a2.append(pb);tgt.append(a2)}
  if(k==='nps'&&npsOf(c).saida){const nb=npsBox(c,'saida');nb.style.margin='0 0 8px 28px';tgt.append(nb)}
  if(k==='intranet') tgt.append(copyBlock('Texto para a Intranet (uma linha por empresa do grupo)',intranetText(c),'offIntraTxt'));
  if(k==='comunicacao') tgt.append(copyBlock('Comunicação ao cliente pelo Agidesk (link da transição e prazos já preenchidos)',comunicacaoText(c),'offComTxt'));
  if(k==='condicao'){const a=avisoInfo(c);tgt.append(el('p','mute step-note',!o.cartao||!o.cartao.confirmadoEm?'Vem do Cartão de Saída confirmado (aba Dados).':a.multa&&!o.multa.decisao?'Falta registrar a decisão sobre a multa no Cartão de Saída.':'Saída '+o.saida+' · última competência '+(ultimaComp(o.saida).comp||'—')+(a.aplica?' · aviso '+(a.cumprido?'cumprido':'não cumprido, '+(o.multa.decisao||'')):'')))}
  if(k==='athenas') tgt.append(el('p','mute step-note','Só depois de fechada a última competência ('+(ultimaComp(o.saida).comp||'—')+'): lembrete em '+(athenasData(c)||'—')+'. Antes disso o Athenas 3000 inativaria a empresa no Radar e os setores não fechariam a competência.'));
  if(k==='tarefa') tgt.append(el('p','mute step-note','Encerramento definitivo: '+(encerramentoDefinitivo(c)||'—')+' (a empresa pode seguir em rescisão por obrigações como a ECD).'));
 });
 cont.append(card);
}
/* Prazos e setores */
function offPrazos(c,cont){
 const o=offOf(c),card=el('div','card');card.append(el('span','card-title','Prazos por setor'));
 Object.entries(OFF_ENTREGA).forEach(([k,sec])=>{
  const due=o.saida?addDays(o.saida,EXIT_OFFSET[k]):'',ok=offStepDone(c,k);
  const docs=(o.procs||[]).flatMap(p=>p.docs.filter(d=>d.sector===sec));
  const r=el('div','area-row');r.style.gridTemplateColumns='minmax(0,1fr) auto auto';
  const t=el('div');t.append(el('b',null,sec),el('small',null,'Prazo: '+(due||'preencha a data de saída')+' · '+(ok?'Entrega concluída':docs.length?docs.map(d=>d.st).join(', '):'Transição de saída ainda não criada')));
  r.append(t,due&&!ok&&parseDate(due)<TODAY0()?el('span','pill p-red','Prazo vencido'):el('span'),(()=>{const b=el('button','sm','Ver na Transição');b.type='button';b.disabled=!o.procs;b.onclick=()=>{trNextType='Saída';openProcess(c,'Saída','main')};return b})());
  card.append(r);
 });
 card.append(el('p','callout','A Contplan pode continuar processando competências depois da data de saída. Não confunda data efetiva, última competência, conclusão da transição e encerramento definitivo.'));
 cont.append(card);
}
/* Histórico */
const OFF_LOGTYPES=['Contato com cliente','Retorno interno','Alinhamento / reunião','Envio de documento','Cobrança / pendência','Observação'];
function offHist(c,cont){
 const o=offOf(c),card=el('div','card');card.append(el('span','card-title','Adicionar registro ao histórico'));
 const f=el('div','dd-grid');
 const lt=el('label',null,'Tipo de registro');const st=document.createElement('select');st.id='ohTipo';OFF_LOGTYPES.forEach(x=>{const op=document.createElement('option');op.textContent=x;st.append(op)});lt.append(st);
 const la=el('label',null,'Anexo (opcional)');const fa=document.createElement('input');fa.type='file';fa.id='ohFile';fa.accept='application/pdf,image/*,text/plain';la.append(fa);
 const ld=el('label','full','Descrição');const td=document.createElement('textarea');td.id='ohDesc';td.placeholder='O que foi feito, por quem e qual o próximo passo?';ld.append(td);
 f.append(lt,la,ld);card.append(f);
 const b=el('button','primary','Adicionar ao histórico');b.id='ohAdd';b.type='button';b.onclick=()=>{const d=td.value.trim();if(!d){toast('Descreva o registro.');td.focus();return}
  const file=fa.files&&fa.files[0]?fa.files[0].name:'';offLog(c,st.value,d,file);saveState();paintOffFicha();toast(file?'Registro salvo com o anexo '+file+' (na demonstração, só o nome fica guardado).':'Registro salvo.')};
 const a=el('div','actions');a.append(b);card.append(a);cont.append(card);
 const tl=el('div','card');tl.style.marginTop='14px';tl.append(el('span','card-title','Linha do tempo ('+o.hist.length+')'));
 const ul=el('ul','hist');o.hist.forEach(h=>{const li=el('li');li.append(el('strong',null,h.em+' · '+h.acao),document.createTextNode(' · '+(h.detalhe||'')+' · por '+(h.por||'—')+(h.anexo?' · anexo: '+h.anexo:'')));ul.append(li)});tl.append(ul);cont.append(tl);
}
/* chamado pela Transição contábil quando um documento muda */
function offSyncEntregas(c){if(offOf(c).procs){offAutoStatus(c)}}

/* ---------- Nova saída ---------- */
get('offNew').onclick=()=>{
 get('onCompanies').replaceChildren(...companies.filter(c=>!OFF_ATIVOS.includes(offOf(c).status)&&offOf(c).status!=='Concluído').map(c=>{const o=document.createElement('option');o.value=c.name;o.label=c.cnpj+' · '+cellOf(c);return o}));
 get('onCompany').value='';get('offNewDialog').showModal();get('onCompany').focus();
};
function acharEmpresa(q){q=q.trim().toLowerCase();const dig=q.replace(/\D/g,'');
 return companies.find(x=>x.name.toLowerCase()===q)||(dig.length>=8?companies.find(x=>x.cnpj.replace(/\D/g,'')===dig||x.cnpj.replace(/\D/g,'').startsWith(dig)):null)||(()=>{const m=companies.filter(x=>x.name.toLowerCase().includes(q));return q.length>2&&m.length===1?m[0]:null})()}
get('onCancel').onclick=()=>get('offNewDialog').close();
get('onCreate').onclick=()=>{
 const c=acharEmpresa(get('onCompany').value);
 if(!c){toast('Empresa não encontrada. Escolha da lista ou digite o CNPJ.');return}
 get('offNewDialog').close();offSub='dados';startOff(c,'',today());
};

/* exportar a lista de saídas (substitui a Planilha de Saídas: o Cartão de Saída é a fonte única) */
function exportarSaidas(){
 const cols=['ATD','Empresa','CNPJ','Célula','Solicitação','Saída','Última competência','Motivo','Status','Grupo','Zani','Aviso','Validação Vanessa'];
 const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
 const rows=offList().map(c=>{const o=offOf(c),f=cartaoF(c),a=avisoInfo(c);return [o.atd,c.name,c.cnpj,cellOf(c),o.solicitacao,o.saida,ultimaComp(o.saida).comp,MOTIVO_CURTO[o.motivo]||o.motivo,o.status,o.grupo.length?'Sim ('+(o.grupo.length+1)+')':'Não',f.zani||'',a.aplica?(a.cumprido?'Cumprido':'Não cumprido'):'Sem aviso',offDone(c,'gestao')?'Validado':'Pendente']});
 const csv='\ufeff'+[cols,...rows].map(r=>r.map(q).join(';')).join('\r\n');
 const nome='saidas-'+today().replace(/\//g,'-')+'.csv';
 /* publicada no claude.ai: o viewer oferece o arquivo pela capacidade downloads; no arquivo local, download direto */
 if(dlNS){dlNS.save({filename:nome,data:csv}).then(()=>toast('Lista de saídas exportada ('+rows.length+' linhas, abre no Excel).'),e=>toast(e&&e.code==='declined'?'Exportação cancelada.':'Não foi possível salvar o arquivo nesta visualização.'));return}
 try{const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=nome;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}catch(e){}
 toast('Lista de saídas exportada ('+rows.length+' linhas, abre no Excel).');
}
let dlNS=null;
try{if(window.claude&&typeof window.claude.use==='function')window.claude.use('downloads').then(n=>{dlNS=n},()=>{})}catch(e){}

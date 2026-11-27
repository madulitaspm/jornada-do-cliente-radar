/* abas.js · abas do painel Onboarding como no Radar real (lidas em 25/11/2026)
   Fluxo de Atividades: tabela global de todos os clientes, com agrupamento e prazo preenchido (ajuste proposto).
   Visão em Cascata: matriz de % por empresa e etapa do modelo.
   Etapas, Grupos e Atividades: configuração dos modelos, com catálogo enxuto (sem duplicata e com ordem sequencial). */
let flSt='',flSetor='',flQ='',flGrupo='',cascModelo='padrao',etModelo='padrao',grModelo='padrao',atGrupo='';
const FL_CAMPOS=[['cliente','Cliente'],['setor','Setor'],['celula','Célula'],['grupo','Grupo'],['atividade','Atividade'],['status','Status']];
function renderFicha(){
 const box=get('fichaView');if(!box)return;box.replaceChildren();
 get('obOtherNote').textContent='';
 ({fluxo:abaFluxo,cascata:abaCascata,etapas:abaEtapas,grupos:abaGrupos,ativ:abaAtividades})[oTab](box);
}
/* ---------- Fluxo de Atividades ---------- */
function linhasFluxo(){
 return companies.filter(c=>c.confirmed&&!c.antigo).flatMap(c=>progressOf(c).S.flatMap(s=>s.a.map(x=>({c,s,x}))));
}
function abaFluxo(box){
 box.append(el('span','card-title','Fluxo de Atividades'),el('p','mute','Acompanhe todas as atividades de implantação de todos os clientes.'));
 const bar=el('div','map-filterbar');
 const q=el('div','search');q.append(icon('i-search',16));const qi=document.createElement('input');qi.type='search';qi.id='flSearch';qi.placeholder='Buscar cliente ou atividade';qi.value=flQ;q.append(qi);
 const ss=mkSelect('flSt',[['','Todos os status'],...STATUS_OPTS.map(x=>[x,x])],flSt),se=mkSelect('flSetor',[['','Todos os setores'],...[...new Set(linhasFluxo().map(r=>r.s.g))].map(x=>[x,x])],flSetor);
 ss.setAttribute('aria-label','Status');se.setAttribute('aria-label','Setor');bar.append(q,ss,se);box.append(bar);
 /* campos para agrupar: clique ou arraste para a área de agrupamento */
 const campos=el('div','fl-campos');campos.append(el('small','mute','Campos disponíveis (clique ou arraste para agrupar): '));
 FL_CAMPOS.forEach(([k,l])=>{const b=el('button','chip'+(flGrupo===k?' ok':''),l);b.type='button';b.draggable=true;b.id='flCampo_'+k;b.setAttribute('aria-pressed',String(flGrupo===k));
  b.ondragstart=e=>e.dataTransfer.setData('text/plain',k);b.onclick=()=>{flGrupo=flGrupo===k?'':k;renderFicha()};campos.append(b)});
 const drop=el('div','fl-drop'+(flGrupo?' on':''),flGrupo?'Agrupado por '+FL_CAMPOS.find(x=>x[0]===flGrupo)[1]+' · clique para desfazer':'Arraste os campos aqui para agrupar as atividades');
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};drop.ondragleave=()=>drop.classList.remove('over');drop.ondrop=e=>{e.preventDefault();flGrupo=e.dataTransfer.getData('text/plain');renderFicha()};drop.onclick=()=>{if(flGrupo){flGrupo='';renderFicha()}};
 box.append(campos,drop);
 const holder=el('div');box.append(holder);
 const paint=()=>{
  const term=flQ.toLowerCase();
  const rows=linhasFluxo().filter(({c,s,x})=>(!flSt||x.st===flSt)&&(!flSetor||s.g===flSetor)&&(!term||(c.name+' '+x.t).toLowerCase().includes(term)));
  const val=({c,s,x},k)=>({cliente:c.name,setor:s.g,celula:cellOf(c),grupo:s.n,atividade:x.t,status:x.st})[k];
  const tabela=list=>{const w=el('div','table');w.style.boxShadow='none';const t=document.createElement('table');t.style.minWidth='980px';
   const h=t.createTHead().insertRow();['Cliente','Setor / Célula','Grupo','Atividade','Prazo','Status','Atualizado em','Log'].forEach(x=>{const th=document.createElement('th');th.textContent=x;h.append(th)});
   const b=t.createTBody();list.slice(0,120).forEach(({c,s,x})=>{const r=b.insertRow();const n=r.insertCell();n.append(btn(c.name,'co',null,()=>openFicha(c)),el('small','mono',c.cnpj));
    r.insertCell().append(el('span',null,s.g),el('small',null,cellOf(c)));r.insertCell().textContent=s.n;const at=r.insertCell();at.className='wrap-t';at.textContent=x.t;
    const pz=r.insertCell();pz.className='mono';pz.textContent=x.due||'—';if(x.st==='C/ Atraso')pz.append(el('small','warn-t',' atrasada'));
    r.insertCell().append(el('span','pill '+stClass(x.st),x.st));r.insertCell().textContent=c.lastTouch||'—';
    const lg=r.insertCell();const lb=el('button','sm ghost','Log');lb.type='button';lb.onclick=()=>{const bd=openMod('Onboarding › Fluxo · log','Log · '+c.name,x.t);const ul=el('ul','hist');[...c.hist].reverse().slice(0,8).forEach(h2=>ul.append(el('li',null,h2)));if(!c.hist.length)ul.append(el('li','mute','Sem alterações registradas.'));bd.append(ul)};lg.append(lb)});
   w.append(t);return w};
  holder.replaceChildren(el('p','mute',rows.length+' atividades'+(rows.length>120&&!flGrupo?' · mostrando 120':'')+' · prazo preenchido por etapa (no Radar a coluna Prazo vem vazia: ajuste proposto)'));
  if(!flGrupo){holder.append(tabela(rows));return}
  const grupos={};rows.forEach(r=>{const k=val(r,flGrupo);(grupos[k]=grupos[k]||[]).push(r)});
  Object.entries(grupos).sort((a,b)=>b[1].length-a[1].length).forEach(([k,list])=>{const d=document.createElement('details');d.className='fl-group';const sm=document.createElement('summary');sm.append(el('b',null,k),el('span','pill p-gray',String(list.length)));d.append(sm);d.addEventListener('toggle',()=>{if(d.open&&d.children.length===1)d.append(tabela(list))});holder.append(d)});
 };
 qi.oninput=()=>{flQ=qi.value;paint()};ss.onchange=()=>{flSt=ss.value;paint()};se.onchange=()=>{flSetor=se.value;paint()};paint();
}
/* ---------- Visão em Cascata ---------- */
function abaCascata(box){
 box.append(el('span','card-title','Visão em Cascata'),el('p','mute','Percentual de cada etapa por empresa. "-" quando a etapa não se aplica. Os números batem com a ficha da empresa.'));
 const sm=mkSelect('cascModelo',[['padrao','Onboarding Padrão'],['outsourcing','Onboarding Operação Outsourcing']],cascModelo);sm.setAttribute('aria-label','Modelo');sm.onchange=()=>{cascModelo=sm.value;renderFicha()};box.append(sm);
 const cols=(cascModelo==='outsourcing'?['Pré-Onboarding']:[]).concat(['Backoffice','Boas-Vindas','Implantação CS','Implantação DP','Implantação Fiscal','Implantação Contábil','Fechamento']);
 const resp={'Pré-Onboarding':'Comercial','Backoffice':'CS (proposta: Operações)','Boas-Vindas':'CS','Implantação CS':'CS','Implantação DP':'DP','Implantação Fiscal':'Fiscal','Implantação Contábil':'Contabilidade','Fechamento':'CS'};
 const list=companies.filter(c=>c.confirmed&&!c.antigo&&(cascModelo==='outsourcing'?c.cell==='Outsourcing':c.cell!=='Outsourcing')).sort((a,b)=>(a===TEST?-1:b===TEST?1:0)||a.idx-b.idx);
 const w=el('div','table casc');w.style.boxShadow='none';const t=document.createElement('table');t.style.minWidth=(220+cols.length*110)+'px';
 const h=t.createTHead().insertRow();const th0=document.createElement('th');th0.textContent='Empresa';h.append(th0);
 cols.forEach(n=>{const th=document.createElement('th');th.append(el('span',null,n.replace('Boas-Vindas','Boas Vindas')),el('small',null,resp[n]));h.append(th)});
 const b=t.createTBody();
 list.forEach(c=>{const S=progressOf(c).S,r=b.insertRow();if(c===TEST)r.className='casc-test';const n=r.insertCell();n.append(btn(c.name,'co',null,()=>openFicha(c)),el('small','mono',c.code));
  cols.forEach(cn=>{const s=S.find(x=>x.n===cn),td=r.insertCell();if(!s||!s.tot){td.append(el('span','casc-na','-'));return}const p=s.pct;const v=el('span','casc-v',p+'%');v.style.setProperty('--p',p);td.append(v)})});
 if(!list.length){const r=b.insertRow();const td=r.insertCell();td.colSpan=cols.length+1;td.className='mute';td.textContent='Nenhuma empresa confirmada neste modelo.'}
 w.append(t);box.append(w);
 if(!TEST.confirmed)box.append(el('p','mute','A Empresa Teste aparece aqui depois do Confirmar no Radar, e a linha dela muda conforme as ações.'));
}
/* ---------- Etapas (modelos) ---------- */
function abaEtapas(box){
 const cat=catalogo();
 const head=el('div','cfg-head');head.append(el('span','card-title','Modelos de onboarding'),btn('+ Novo Template','sm primary','etNovoModelo',()=>{const n=cat.modelos.length+1;cat.modelos.push({id:'novo'+n,nome:'Novo modelo '+n,desc:'Descreva para quem é este modelo',ativo:false});cat.etapas['novo'+n]=[];etModelo='novo'+n;saveState();renderFicha()}));box.append(head);
 const cards=el('div','grid-3 cfg-cards');
 cat.modelos.forEach(m=>{const d=el('article','card cfg-card'+(etModelo===m.id?' on':''));d.append(el('b',null,m.nome),el('p','mute',m.desc));
  const meta=el('div','chips');meta.append(el('span','pill '+(m.ativo?'p-green':'p-gray'),m.ativo?'Ativo':'Inativo'),el('span','pill p-gray',(cat.etapas[m.id]||[]).length+' etapas'));d.append(meta);
  const ac=el('div','row-actions');ac.append(btn('Editar','sm',null,()=>{etModelo=m.id;renderFicha()}),btn(m.ativo?'Desativar':'Ativar','sm',null,()=>{m.ativo=!m.ativo;saveState();renderFicha();toast(m.nome+(m.ativo?' ativado.':' desativado.'))}),btn('Excluir','sm danger',null,()=>toast('Excluir modelo fica desativado na demonstração.')));d.append(ac);cards.append(d)});
 box.append(cards);
 const m=cat.modelos.find(x=>x.id===etModelo)||cat.modelos[0],et=cat.etapas[m.id]=cat.etapas[m.id]||[];
 const ed=el('div','card');ed.style.marginTop='12px';
 const g=el('div','dd-grid');const l1=el('label',null,'Nome do modelo');const i1=mkInput('etNome',m.nome);i1.onchange=()=>{m.nome=i1.value.trim()||m.nome;saveState();renderFicha()};l1.append(i1);
 const l2=el('label',null,'Descrição');const i2=mkInput('etDesc',m.desc);i2.onchange=()=>{m.desc=i2.value.trim();saveState()};l2.append(i2);g.append(l1,l2);ed.append(g);
 const tot=et.reduce((a,x)=>a+(x.radar||0),0);
 const rows=et.map((x,i)=>{const nm=mkInput('et_'+i,x.nome);nm.className='cell-in';nm.onchange=()=>{x.nome=nm.value.trim()||x.nome;saveState()};
  const sw=el('label','sw');const cb=document.createElement('input');cb.type='checkbox';cb.checked=x.ativo;cb.setAttribute('aria-label','Etapa ativa: '+x.nome);cb.onchange=()=>{x.ativo=cb.checked;saveState()};sw.append(cb,el('span'));
  const ac=el('div','row-actions');ac.append(btn('↑','sm',null,()=>{if(i){et.splice(i-1,0,et.splice(i,1)[0]);saveState();renderFicha()}}),btn('↓','sm',null,()=>{if(i<et.length-1){et.splice(i+1,0,et.splice(i,1)[0]);saveState();renderFicha()}}),btn('Excluir','sm danger',null,()=>{et.splice(i,1);saveState();renderFicha()}));
  ac.firstChild.setAttribute('aria-label','Subir '+x.nome);ac.children[1].setAttribute('aria-label','Descer '+x.nome);
  const n=catalogo().atividades.filter(a=>catalogo().grupos.some(gr=>gr.nome===a.grupo&&gr.etapa.replace('-',' ')===x.nome.replace('-',' '))).length;
  return [String(i+1),nm,x.resp,el('span',null,(x.radar?x.radar+' no Radar · ':'')+n+' no catálogo enxuto'),sw,ac]});
 ed.append(el('p','sec-label','Etapas de '+m.nome),mtable(['Ordem','Nome','Responsável','Ativid.','Ativo',''],rows,'720px'));
 ed.append(btn('+ Nova Etapa','sm primary','etNova',()=>{et.push({nome:'Nova etapa',resp:'A definir',radar:0,ativo:true,desc:''});saveState();renderFicha()}));
 if(m.id==='padrao')ed.append(el('p','callout','No Radar o modelo Padrão soma '+tot+' atividades, mas a ficha de uma empresa mostrou 44. Provável efeito de N/A e de atividades condicionais: conferir com a TI antes de afirmar.'));
 if(m.id==='simplificado')ed.append(el('p','callout','Inativo hoje. Ponto de decisão: usar para clientes que já conhecem a Contplan (grupo com empresa nova, cliente antigo com gargalo).'));
 box.append(ed);
}
/* ---------- Grupos ---------- */
function abaGrupos(box){
 const cat=catalogo(),head=el('div','cfg-head');
 const sm=mkSelect('grModelo',cat.modelos.map(m=>[m.id,'Template: '+m.nome]),grModelo);sm.onchange=()=>{grModelo=sm.value;renderFicha()};
 head.append(el('span','card-title','Grupos'),sm,btn('+ Novo Grupo','sm primary','grNovo',()=>{cat.grupos.push({nome:'Novo grupo',etapa:'Backoffice',setor:'A definir',celula:'Todas',ativo:true});saveState();renderFicha()}));box.append(head);
 const etapas=(cat.etapas[grModelo]||[]).map(e=>e.nome.replace('Boas Vindas','Boas Vindas'));
 const list=cat.grupos.filter(g=>etapas.includes(g.etapa)||etapas.length===0);
 box.append(el('p','mute',(cat.modelos.find(m=>m.id===grModelo)||{}).nome+' · '+list.length+' grupos'));
 box.append(mtable(['Ordem','Nome','Etapa','Setor','Célula','Ativo',''],list.map((g,i)=>{const nm=mkInput('gr_'+i,g.nome);nm.className='cell-in';nm.onchange=()=>{g.nome=nm.value.trim()||g.nome;saveState()};
  const sw=el('label','sw');const cb=document.createElement('input');cb.type='checkbox';cb.checked=g.ativo;cb.setAttribute('aria-label','Grupo ativo: '+g.nome);cb.onchange=()=>{g.ativo=cb.checked;saveState()};sw.append(cb,el('span'));
  return [String(i+1),nm,g.etapa,g.setor,g.celula,sw,btn('Excluir','sm danger',null,()=>{cat.grupos.splice(cat.grupos.indexOf(g),1);saveState();renderFicha()})]}),'760px'));
 box.append(el('p','callout','Achados no Radar: o grupo Backoffice tem setor "Sucesso do cliente" (na proposta o Backoffice é de Operações), e cada etapa tem um grupo com o mesmo nome, um nível a mais sem informação. Aqui os grupos repetidos saíram e as tarefas ficam direto na etapa.'));
}
/* ---------- Atividades ---------- */
function abaAtividades(box){
 const cat=catalogo(),head=el('div','cfg-head');
 const sg=mkSelect('atGrupo',[['','Todos os grupos'],...cat.grupos.map(g=>[g.nome,g.nome])],atGrupo);sg.onchange=()=>{atGrupo=sg.value;renderFicha()};
 head.append(el('span','card-title','Atividades'),sg,btn('+ Nova Atividade','sm primary','atNova',()=>{cat.atividades.push({nome:'Nova atividade',grupo:atGrupo||cat.grupos[0].nome,liga:''});saveState();renderFicha()}));box.append(head);
 const list=cat.atividades.filter(a=>!atGrupo||a.grupo===atGrupo);
 box.append(mtable(['Ordem','Atividade','Grupo',''],list.map((a,i)=>{const nm=mkInput('at_'+i,a.nome);nm.className='cell-in';nm.onchange=()=>{a.nome=nm.value.trim()||a.nome;saveState()};
  const n=el('div');n.append(nm);if(a.liga==='treino'){const t=trainOf(TEST);n.append(el('small','mute','Lê a data do treinamento da ficha (marco 4): '+(t.date||'a agendar')+' · Empresa Teste'))}
  return [String(i+1),n,a.grupo,btn('Excluir','sm danger',null,()=>{cat.atividades.splice(cat.atividades.indexOf(a),1);saveState();renderFicha()})]}),'640px'));
 box.append(el('p','callout','Achados no Radar: a mesma atividade repetida entre modelos ("Treinamento das plataformas" três vezes no grupo Implantação CS, "Cadastrar Cliente no Athenas 3000" duas vezes) e quase tudo com Ordem 1. Aqui o catálogo não tem duplicata e a ordem é sequencial. "Treinamento das plataformas" é a atividade que já existe no Radar: a data do treinamento fica ligada a ela.'));
}

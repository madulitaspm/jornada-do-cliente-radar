/* diario.js · Diário do Cliente no formato do Radar (módulo próprio, aberto a todas as áreas)
   Registro: indicadores, filtros (período, cliente, status, mais filtros), chips de setor e célula, Lista ou Kanban, Novo registro.
   Fluxo: Aberta → Em tratativa (Operações assume) → Em acompanhamento (retorno visível para a Nicole) → Resolvida.
   Análise: contagem por mês, setor e cliente, e clientes sem contato. */
let diaPer='30',diaCli='',diaSt='',diaSetor='',diaCel='',diaModo='lista',diaTipo='',diaPri='',diaCanal='',diaMais=false,diaRetorno=null;
const DIA_ST_PILL={'Aberta':'p-red','Em tratativa':'p-amber','Em acompanhamento':'p-cyan','Resolvida':'p-green'};
const DIA_RESP=['Operações','Sucesso do Cliente','DP','Fiscal','Contábil','Societário','Financeiro','Comercial','Direção'];
onShow.diario=mode=>{diaCli=mode==='detail'&&selected?String(selected.idx):'';diaSetor='';diaCel='';renderDia()};
function diaryView(){if(get('diario')&&!get('diario').hidden)renderDia()}
const todosDia=()=>companies.flatMap(c=>(c.diary||[]).map((e,i)=>({c,e:diaNorm(c,e),i})));
const diasAtras=s=>{const d=parseDate(s);return d?Math.round((TODAY0()-d)/864e5):999};
function diaBase(){return todosDia().filter(({c,e})=>(diaPer==='todos'||diasAtras(e.date)<=Number(diaPer))&&(!diaCli||String(c.idx)===diaCli)&&(!diaSt||e.status===diaSt)&&(!diaTipo||e.tipo===diaTipo)&&(!diaPri||e.prioridade===diaPri)&&(!diaCanal||e.canal===diaCanal))}
function renderDia(){
 const base=diaBase(),list=base.filter(({e})=>(!diaSetor||e.setores.includes(diaSetor))&&(!diaCel||e.celula===diaCel));
 /* indicadores */
 const n=st=>todosDia().filter(({c,e})=>(!diaCli||String(c.idx)===diaCli)&&e.status===st).length;
 const mes=today().slice(3),resMes=todosDia().filter(({c,e})=>(!diaCli||String(c.idx)===diaCli)&&e.status==='Resolvida'&&e.date.slice(3)===mes).length;
 const cats={};base.forEach(({e})=>cats[e.categoria]=(cats[e.categoria]||0)+1);const top=Object.entries(cats).sort((a,b)=>b[1]-a[1])[0];
 get('diaKpis').replaceChildren(...[['Em aberto',n('Aberta'),'k-red'],['Em tratativa',n('Em tratativa'),'k-orange'],['Em acompanhamento',n('Em acompanhamento'),'k-cyan'],['Resolvidas (mês)',resMes,'k-green'],['Categoria top',top?top[0]:'—','',top?top[1]+' no período':'']]
  .map(([t,v,cl,sub])=>{const d=el('div','card kpi '+cl);d.append(el('span',null,t),el('strong',null,String(v)));if(sub)d.append(el('small','mute',sub));return d}));
 /* barra de controles */
 const bar=get('diaBar');bar.replaceChildren();
 const sp=mkSelect('diaPer',[['7','Últimos 7 dias'],['30','Últimos 30 dias'],['90','Últimos 90 dias'],['todos','Todo o período']],diaPer);sp.setAttribute('aria-label','Período');
 const comCli=[...new Set(todosDia().map(x=>x.c))];if(selected&&!comCli.includes(selected))comCli.push(selected);
 const sc=mkSelect('diaCli',[['','Todos os clientes'],...comCli.map(c=>[String(c.idx),c.name])],diaCli);sc.setAttribute('aria-label','Cliente');
 const ss=mkSelect('diaSt',[['','Todas as situações'],...DIA_STATUS.map(x=>[x,x])],diaSt);ss.setAttribute('aria-label','Situação');
 const fb=btn('Filtros'+(diaTipo||diaPri||diaCanal?' •':''),'sm','diaFiltros',()=>{diaMais=!diaMais;renderDia()});fb.setAttribute('aria-expanded',String(diaMais));
 const seg=el('div','seg');seg.setAttribute('role','group');seg.setAttribute('aria-label','Visualização');
 [['lista','Lista'],['kanban','Kanban']].forEach(([k,l])=>{const b=btn(l,null,'dia_'+k,()=>{diaModo=k;renderDia()});b.setAttribute('aria-pressed',String(diaModo===k));seg.append(b)});
 sp.onchange=()=>{diaPer=sp.value;renderDia()};sc.onchange=()=>{diaCli=sc.value;renderDia()};ss.onchange=()=>{diaSt=ss.value;renderDia()};
 bar.append(sp,sc,ss,fb,seg);
 if(diaMais){const t=mkSelect('diaTipo',[['','Todos os tipos'],...DIA_TIPOS.map(x=>[x,x])],diaTipo),p=mkSelect('diaPri',[['','Todas as prioridades'],...DIA_PRIORIDADES.map(x=>[x,x])],diaPri),cn=mkSelect('diaCanal',[['','Todos os canais'],...DIA_CANAIS.map(x=>[x,x])],diaCanal);
  t.onchange=()=>{diaTipo=t.value;renderDia()};p.onchange=()=>{diaPri=p.value;renderDia()};cn.onchange=()=>{diaCanal=cn.value;renderDia()};bar.append(t,p,cn)}
 /* chips de setor e célula, com contagem */
 const chips=(boxId,vals,cur,set,campo)=>{const box=get(boxId);box.replaceChildren();
  const tot=el('button','chip'+(!cur?' ok':''),'Todos · '+base.length);tot.type='button';tot.onclick=()=>{set('');renderDia()};box.append(tot);
  vals.forEach(v=>{const k=base.filter(({e})=>campo==='setores'?e.setores.includes(v):e.celula===v).length;const b=el('button','chip'+(cur===v?' ok':''),v+' · '+k);b.type='button';b.setAttribute('aria-pressed',String(cur===v));b.onclick=()=>{set(cur===v?'':v);renderDia()};box.append(b)})};
 chips('diaSetores',DIA_SETORES,diaSetor,v=>diaSetor=v,'setores');chips('diaCelulas',DIA_CELULAS,diaCel,v=>diaCel=v,'celula');
 /* lista ou kanban */
 const out=get('diaryList');out.replaceChildren();
 if(diaCli){const c=companies[+diaCli];out.append(el('p','mute','Filtrado pelo cliente: '+c.name+'. Para ver todos, escolha "Todos os clientes".'))}
 const ord=list.slice().sort((a,b)=>diasAtras(a.e.date)-diasAtras(b.e.date)||b.i-a.i);
 if(!ord.length){out.append(el('p','mute','Nenhum registro para os filtros escolhidos.'));return}
 if(diaModo==='kanban'){const k=el('div','kanban dia-kanban');DIA_STATUS.forEach(st=>{const col=el('div','kan-col');const its=ord.filter(x=>x.e.status===st);col.append(el('h3',null,st+' ('+its.length+')'));its.forEach(x=>col.append(diaItem(x,true)));k.append(col)});out.append(k);return}
 const faixa=x=>{const d=diasAtras(x.e.date);return d<=0?'HOJE':d===1?'ONTEM':d<=7?'SEMANA PASSADA':'ANTERIORES'};
 let atual='';ord.forEach(x=>{const f=faixa(x);if(f!==atual){atual=f;out.append(el('p','sec-label',f))}out.append(diaItem(x,false))});
}
function diaItem({c,e},compacto){
 const it=el('article','dia-item'+(compacto?' compact':''));
 const top=el('div','dia-top');const co=el('div');co.append(el('b',null,c.name),el('small','mono',c.cnpj));
 const dir=el('div','dia-right');dir.append(el('span','pill '+(DIA_ST_PILL[e.status]||'p-gray'),e.status),el('span','mono',e.date.slice(0,5)));
 top.append(co,dir);it.append(top,el('b','dia-tit',e.titulo));
 const meta=el('div','dia-meta');meta.append(document.createTextNode([e.tipo,e.setores.join(', '),e.categoria,e.prioridade,e.canal].join(' · ')));if(e.humor)meta.append(el('span','pill p-amber',e.humor));it.append(meta);
 if(!compacto)it.append(el('p',null,e.desc));
 if(e.back)it.append(el('p','dia-back','Retorno: '+e.back+' (visível para a Nicole)'));
 it.append(el('small','mute','Responsável: '+e.resp+' · registrado por '+e.autor+' ('+(e.area||'—')+') · origem: '+(e.origem||'Manual')));
 const ac=el('div','row-actions');const key=c.idx+'_'+(c.diary.indexOf(e));
 if(e.status==='Aberta')ac.append(btn('Operações assume','sm primary','dia_assume_'+key,()=>{e.status='Em tratativa';e.resp='Operações';c.hist.push('Diário: Operações assumiu "'+e.titulo+'"');refresh();renderDia()}));
 if(e.status==='Em tratativa'){
  if(diaRetorno===key){const i=mkInput('dia_ret_'+key,'Cliente orientado e solução registrada');i.className='cell-in';ac.append(i,btn('Salvar retorno','sm primary','dia_salvaret_'+key,()=>{e.back=i.value.trim()||'Cliente orientado';e.status='Em acompanhamento';diaRetorno=null;c.hist.push('Diário: retorno registrado em "'+e.titulo+'"');refresh();renderDia()}))}
  else ac.append(btn('Registrar retorno','sm primary','dia_ret_btn_'+key,()=>{diaRetorno=key;renderDia();const i=get('dia_ret_'+key);if(i)i.focus()}));
 }
 if(e.status==='Em acompanhamento')ac.append(btn('Encerrar','sm','dia_fim_'+key,()=>{e.status='Resolvida';c.hist.push('Diário: "'+e.titulo+'" resolvido');refresh();renderDia()}));
 if(!compacto)ac.append(btn('Abrir a ficha','sm ghost',null,()=>openFicha(c)));
 if(ac.children.length)it.append(ac);
 return it;
}
/* novo registro */
get('diaNovo').onclick=()=>{
 const f=get('diaForm');f.replaceChildren();get('diaFormMsg').textContent='';
 const sel=diaCli?companies[+diaCli]:selected||TEST;
 const lab=(l,node,full)=>{const x=el('label',full?'full':null,l);x.append(node);f.append(x);return node};
 lab('Empresa',mkSelect('dfEmpresa',companies.map(c=>[String(c.idx),c.name]),String(sel.idx)));
 lab('Tipo',mkSelect('dfTipo',DIA_TIPOS,'Reclamação'));
 lab('Título',mkInput('dfTitulo',''),true).placeholder='Ex.: dificuldade de envio pelo Portal';
 const fs=el('fieldset','cp-checks full dia-set');fs.style.gridColumn='1/-1';fs.append(el('legend',null,'Setores (pode marcar mais de um)'));DIA_SETORES.forEach((s,i)=>{const l=el('label','area-chk');const cb=document.createElement('input');cb.type='checkbox';cb.id='dfSet_'+i;cb.value=s;cb.checked=s==='Sucesso do cliente';l.append(cb,document.createTextNode(s));fs.append(l)});f.append(fs);
 lab('Categoria',mkSelect('dfCat',DIA_CATEGORIAS,'Atendimento'));lab('Prioridade',mkSelect('dfPri',DIA_PRIORIDADES,'Média'));lab('Canal',mkSelect('dfCanal',DIA_CANAIS,'E-mail'));
 lab('Humor do cliente (opcional)',mkSelect('dfHumor',DIA_HUMOR.map(h=>[h,h||'—']),''));lab('Responsável',mkSelect('dfResp',DIA_RESP,'Operações'));lab('Sua área',mkSelect('dfArea',DIARIO_AREAS,'Sucesso do Cliente'));
 const ta=document.createElement('textarea');ta.id='dfDesc';ta.rows=3;lab('Descrição',ta,true);
 const fa=document.createElement('input');fa.type='file';fa.id='dfAnexo';lab('Anexo (opcional)',fa,true);
 get('diaDialog').showModal();get('dfTitulo').focus();
};
get('diaCancel').onclick=()=>get('diaDialog').close();
get('diaSalvar').onclick=()=>{
 const v=id=>get(id).value.trim(),msg=get('diaFormMsg');
 if(!v('dfTitulo')||!v('dfDesc')){msg.textContent='Informe o título e a descrição.';return}
 const setores=[...document.querySelectorAll('#diaForm input[id^="dfSet_"]:checked')].map(x=>x.value);if(!setores.length){msg.textContent='Marque ao menos um setor.';return}
 const c=companies[+v('dfEmpresa')],fa=get('dfAnexo');
 (c.diary=c.diary||[]).push({tipo:v('dfTipo'),titulo:v('dfTitulo'),desc:v('dfDesc'),date:today(),back:'',autor:USUARIO,area:v('dfArea'),origem:'Manual',setores,celula:celulaDia(c),categoria:v('dfCat'),prioridade:v('dfPri'),canal:v('dfCanal'),humor:get('dfHumor').value,status:'Aberta',resp:v('dfResp'),anexo:fa.files&&fa.files[0]?fa.files[0].name:''});
 c.hist.push('Diário: novo registro "'+v('dfTitulo')+'" ('+v('dfTipo')+')');get('diaDialog').close();
 diaCli=String(c.idx);selected=c;refresh();renderDia();get('diaryMsg').textContent='Registro salvo como Aberta e atribuído a '+v('dfResp')+'. Registrado por '+USUARIO+' ('+v('dfArea')+') em '+today()+'.';
 renderRoteiro();
};

/* ---- abas Registro e Análise ---- */
document.querySelectorAll('[data-dtab]').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('[data-dtab]').forEach(x=>x.setAttribute('aria-selected',String(x===b)));
 get('dRegistro').hidden=b.dataset.dtab!=='registro';get('dAnalise').hidden=b.dataset.dtab!=='analise';
 if(b.dataset.dtab==='analise')diaryAnalise();
});
function barras(obj){const max=Math.max(1,...Object.values(obj)),bars=el('div','bars');Object.entries(obj).forEach(([k,v])=>{const r=el('div','bar-row');const bb=el('div','bar');const i=document.createElement('i');i.style.width=(v/max*100)+'%';bb.append(i);r.append(el('span',null,k),bb,el('b',null,String(v)));bars.append(r)});return bars}
function diaryAnalise(){
 const box=get('dAnalise');box.replaceChildren();
 const all=todosDia();
 const g=el('div','grid');
 const mes={};for(let k=5;k>=0;k--){const d=new Date(TODAY0().getFullYear(),TODAY0().getMonth()-k,1);mes[String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()]=0}
 all.forEach(({e})=>{const m=e.date.slice(3);if(m in mes)mes[m]++});
 const c1=el('div','card');c1.append(el('span','card-title','Registros por mês'),barras(mes));
 const set={};all.forEach(({e})=>e.setores.forEach(s=>set[s]=(set[s]||0)+1));
 const c2=el('div','card');c2.append(el('span','card-title','Registros por setor'),barras(Object.fromEntries(Object.entries(set).sort((a,b)=>b[1]-a[1]))));
 g.append(c1,c2);box.append(g);
 const cli={};all.forEach(({c})=>cli[c.name]=(cli[c.name]||0)+1);
 const c3=el('div','card');c3.style.marginTop='14px';c3.append(el('span','card-title','Registros por cliente (top 10)'),barras(Object.fromEntries(Object.entries(cli).sort((a,b)=>b[1]-a[1]).slice(0,10))));box.append(c3);
 const at=companies.filter(c=>(c.diary||[]).some(e=>['Reclamação','Ponto de atenção'].includes(e.tipo)&&diaNorm(c,e).status!=='Resolvida'));
 const c4=el('div','card');c4.style.marginTop='14px';c4.append(el('span','card-title','Clientes com pontos de atenção em aberto'));
 at.forEach(c=>{const r=el('div','area-row');r.style.gridTemplateColumns='minmax(0,1fr) auto';const x=el('div');const last=[...c.diary].reverse().find(e=>['Reclamação','Ponto de atenção'].includes(e.tipo));x.append(el('b',null,c.name),el('small',null,(c.antigo?'Cliente desde '+(c.desde||'—')+' · ':'')+last.tipo+': '+(last.titulo||last.desc)));r.append(x,btn('Abrir','sm',null,()=>{diaCli=String(c.idx);document.querySelector('[data-dtab=registro]').click();renderDia()}));c4.append(r)});
 if(!at.length)c4.append(el('p','mute','Nenhum ponto de atenção em aberto.'));box.append(c4);
 const s=el('div','card');s.style.marginTop='14px';s.append(el('span','card-title','Clientes sem contato há mais de 30 dias'),el('p','mute','Sem registro no Diário nem movimentação nos últimos 30 dias. Ajuda a priorizar o próximo contato.'));
 const sem=companies.filter(c=>phase(c)!=='Encerrada'&&daysSince(c.lastTouch)>30&&!(c.diary||[]).some(e=>diasAtras(e.date)<=30));
 s.append(el('p',null,sem.length?sem.map(c=>c.name).join(', '):'Nenhum.'));box.append(s);
}

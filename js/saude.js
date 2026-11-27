/* saude.js · Saúde dos clientes (Dashboard), etiqueta de saúde na ficha, alertas e Diário com autoria
   Empresas novas: semáforo do onboarding. Empresas ativas (depois da passagem de bastão): Índice SC da aba Sucesso do Cliente.
   O mesmo componente visual para os dois: nota de 0 a 10, barra curta e a mesma cor (Bom ≥ 7 · Atenção 5 a 6,9 · Crítico < 5). */
let sdCell='',sdGrupo='';
const nf=n=>String(n).replace('.',',');
function saudeChip(s){
 if(!s)return el('span','pill p-gray','—');
 if(s.tipo==='ativa'&&!s.calculado){const x=el('span','sd-chip sd-na');x.append(el('i'),el('b',null,'Sem índice'));x.title=s.motivo;return x}
 const x=el('span','sd-chip sd-'+s.cor);x.append(el('i'),el('b',null,nf(s.nota.toFixed(1))),el('span',null,s.label));
 const bar=el('span','sd-bar');const f=el('em');f.style.width=(s.nota*10)+'%';bar.append(f);x.append(bar);
 x.title=s.tipo==='onboarding'?(s.motivos.length?s.motivos.map(m=>m.t).join(' · '):'Sem sinais de atenção'):'Índice SC (últimos 3 meses)';return x;
}
const saudeDetalhe=s=>!s?'':s.tipo==='onboarding'?(s.motivos.map(m=>m.t).join(' · ')||'Sem sinais de atenção'):s.calculado?Object.entries(s.comp).map(([k,v])=>k+' '+nf(v.toFixed(1))).join(' · '):s.motivo;
function renderSaude(){
 const box=get('jdSaude');if(!box)return;box.replaceChildren();
 const head=el('div','sd-head');head.append(el('span','card-title','Saúde dos clientes'));
 const grupos=[...new Set(companies.map(c=>c.group).filter(Boolean))];
 const f1=mkSelect('sdCell',[['','Todas as células'],['Smart','Smart'],['Agile','Agile'],['Outsourcing','Outsourcing']],sdCell),f2=mkSelect('sdGrupo',[['','Todos os grupos'],...grupos.map(g=>[g,g])],sdGrupo);
 f1.setAttribute('aria-label','Célula');f2.setAttribute('aria-label','Grupo econômico');f1.onchange=()=>{sdCell=f1.value;renderSaude()};f2.onchange=()=>{sdGrupo=f2.value;renderSaude()};
 const fl=el('div','sd-filters');fl.append(f1,f2);head.append(fl);box.append(head);
 box.append(el('p','mute','Mesma escala e mesmas cores para os dois: empresas novas pelo semáforo do onboarding (sinais da jornada) e empresas ativas pelo Índice SC (aba Sucesso do Cliente do Cadastro de Clientes). Pior primeiro.'));
 const base=companies.filter(c=>phase(c)!=='Encerrada'&&(!sdCell||c.cell===sdCell)&&(!sdGrupo||c.group===sdGrupo));
 const col=(titulo,lista,sub)=>{const d=el('div','sd-col');d.append(el('h3',null,titulo),el('small','mute',sub));
  const cnt=el('div','counters');[['verde','Bom'],['amarelo','Atenção'],['vermelho','Crítico']].forEach(([k,l])=>{const s=el('span','counter');s.append(el('span','dot sd-dot-'+k),el('b',null,String(lista.filter(x=>x.s&&x.s.cor===k).length)),document.createTextNode(' '+l));cnt.append(s)});
  const na=lista.filter(x=>x.s&&x.s.tipo==='ativa'&&!x.s.calculado).length;if(na){const s=el('span','counter');s.append(el('span','dot na'),el('b',null,String(na)),document.createTextNode(' sem índice'));cnt.append(s)}
  d.append(cnt);
  const ord=lista.slice().sort((a,b)=>(a.s&&a.s.calculado===false?11:a.s.nota)-(b.s&&b.s.calculado===false?11:b.s.nota));
  ord.slice(0,7).forEach(({c,s})=>{const r=el('button','sd-row');r.type='button';r.onclick=()=>openCoSheet(c);const t=el('div');t.append(el('b',null,c.name),el('small',null,(s.tipo==='onboarding'?etapaJornada(c).label:'Carteira ativa')+' · '+saudeDetalhe(s)));
   const al=alertasOf(c).filter(a=>a.st==='Pendente').length;r.append(saudeChip(s),t);if(al)r.append(el('span','pill p-red',al+' alerta'));d.append(r)});
  if(ord.length>7)d.append(el('p','mute','+'+(ord.length-7)+' empresas'));return d};
 const g=el('div','sd-grid');
 g.append(col('Onboarding · semáforo',base.filter(c=>!ehAtiva(c)&&c.confirmed).map(c=>({c,s:saudeOnboarding(c)})),'Primeiros 90 dias: prazos, boas-vindas, treinamento, acessos, transição, revisões e Diário.'),
  col('Carteira ativa · Índice SC',base.filter(ehAtiva).map(c=>({c,s:indiceSC(c)})),'Risco IA, balancete, cronograma, impostos, auditoria da folha e documentos.'));
 box.append(g);
}
/* etiqueta da etapa e da saúde na ficha + alertas */
function saudeFicha(c){
 const box=get('saudeFicha');if(!box)return;box.replaceChildren();
 /* a nota e a etapa ficam no cabeçalho da ficha (ficha.js); aqui só os alertas */
 alertasOf(c).forEach(a=>box.append(alertaCard(c,a)));return;
 const s=saudeOf(c),e=etapaJornada(c),w=el('div','sd-ficha');
 const t=el('div');t.append(el('b',null,ehAtiva(c)?'Ativa · Índice SC':'Onboarding · '+e.label+' · semáforo'),el('small','mute',saudeDetalhe(s)+(revOf(c).bastao?' · agora acompanhada no Índice SC desde a passagem de bastão ('+revOf(c).bastao.em+')':'')));
 const d=btn('Abrir o Diário','sm',null,()=>{selected=c;go('diario',true,'detail')});
 w.append(saudeChip(s),t,d);box.append(w);
 alertasOf(c).forEach(a=>box.append(alertaCard(c,a)));
}
function alertaCard(c,a){
 const w=el('div','sd-alerta'+(a.st!=='Pendente'?' feito':''));const t=el('div');t.append(el('b',null,a.tipo+' · '+a.data),el('span',null,a.desc),el('small','mute','Alerta automático da aba Sucesso do Cliente (não muda o índice) · '+a.st+(a.trat?' · '+a.trat:'')+(a.diario?' · registrado no Diário':'')));w.append(t);
 const ac=el('div','row-actions');
 if(a.st==='Pendente'){ac.append(btn('Tratar','sm primary','alTratar_'+a.id,()=>{a.st='Tratado';a.trat='Tratado por '+USUARIO+' em '+today();c.hist.push('Alerta tratado: '+a.desc);refresh();saudeFicha(c)}),btn('Descartar','sm','alDesc_'+a.id,()=>{a.st='Descartado';c.hist.push('Alerta descartado: '+a.desc);refresh();saudeFicha(c)}))}
 if(!a.diario)ac.append(btn('Registrar no Diário','sm','alDiario_'+a.id,()=>{a.diario=today();diarioAdd(c,'Ponto de atenção',a.tipo+': '+a.desc,'Alerta','Sucesso do Cliente');refresh();saudeFicha(c);toast('Alerta registrado no Diário do Cliente.')}));
 w.append(ac);return w;
}

/* Diário do Cliente: js/diario.js */

/* ================= bloco Hoje (Dashboard): rotina do dia gerada pelo estado ================= */
let hojeTodos=false;
function hojeCfg(){if(!REV_CFG.hoje||REV_CFG.hoje.data!==today())REV_CFG.hoje={data:today(),feitos:[]};return REV_CFG.hoje}
function abrirItem(x){
 if(x.abrir==='lista'){const b=openMod('Distribuição de Lucros','Lembrete do dia 5','Empresas vinculadas no módulo Distribuição de Lucros que precisam informar até o dia 5.');const ul=el('ul','hist');x.lista.forEach(c=>ul.append(el('li',null,c.name+' · '+cellOf(c))));b.append(ul);return}
 const c=x.c;if(x.abrir==='acomp')abrirAcomp(c);else if(x.abrir==='off')openOffFicha(c);else if(x.abrir==='tr'){selected=c;trNextType='Entrada';openProcess(c,'Entrada','main')}else if(x.abrir==='mapa'){selected=c;companyView();go('mapa',true,'detail')}else openFicha(c);
}
function renderHoje(){
 const box=get('jdHoje');if(!box)return;box.replaceChildren();
 const cfg=hojeCfg(),itens=itensHoje(),feitos=itens.filter(x=>cfg.feitos.includes(x.k)),pend=itens.filter(x=>!cfg.feitos.includes(x.k));
 const head=el('div','sd-head');head.append(el('span','card-title','Hoje · '+today()));
 const cnt=el('div','counters');[[pend.length,'a fazer','wait'],[feitos.length,'feitos hoje','ok']].forEach(([v,l,d])=>{const s2=el('span','counter');s2.append(el('span','dot '+d),el('b',null,String(v)),document.createTextNode(' '+l));cnt.append(s2)});head.append(cnt);box.append(head);
 box.append(el('p','mute','Gerado pelo estado, no lugar de listas manuais: revisões a marcar, retornos esperados, cobrança diária da transição, prazos do cliente, saídas, mapas e treinamentos.'));
 const lista=el('div','hoje-list');
 (hojeTodos?pend:pend.slice(0,8)).forEach(x=>{const r=el('div','hoje-row'+(x.prazo&&parseDate(x.prazo)<TODAY0()?' late':''));
  const cb=document.createElement('input');cb.type='checkbox';cb.id='hoje_'+x.k;cb.setAttribute('aria-label','Feito: '+x.txt);cb.onchange=()=>{cfg.feitos.push(x.k);saveState();renderHoje()};
  const t=el('div');t.append(el('b',null,x.c?x.c.name:x.tipo),el('small',null,x.tipo+' · '+x.txt));
  r.append(cb,t,el('span','pill '+(x.prazo&&parseDate(x.prazo)<TODAY0()?'p-red':x.prazo===today()?'p-amber':'p-gray'),x.prazo===today()?'hoje':x.prazo||'—'),btn('Abrir','sm',null,()=>abrirItem(x)));lista.append(r)});
 if(!pend.length)lista.append(el('p','mute','Nada pendente para hoje.'));
 box.append(lista);
 const ac=el('div','actions');ac.style.margin='8px 0 0';
 if(pend.length>8)ac.append(btn(hojeTodos?'Mostrar menos':'Ver todos ('+pend.length+')','sm',null,()=>{hojeTodos=!hojeTodos;renderHoje()}));
 ac.append(btn('Resumo do fim do dia','sm','hojeResumo',()=>{const b=openMod('Dashboard › Hoje','Resumo do fim do dia · '+today(),'Substitui as "observações para amanhã".');
  const t=document.createElement('textarea');t.rows=10;t.readOnly=true;t.style.width='100%';t.value='Feito hoje ('+feitos.length+'):\n'+(feitos.map(x=>'• '+(x.c?x.c.name+': ':'')+x.txt).join('\n')||'• nada marcado')+'\n\nPassa para amanhã ('+pend.length+'):\n'+(pend.map(x=>'• '+(x.c?x.c.name+': ':'')+x.txt+' (prazo '+x.prazo+')').join('\n')||'• nada');
  b.append(t,btn('Copiar','sm',null,()=>copyText(t.value,'Resumo copiado.')))}));
 box.append(ac);
}

/* revisoes.js · painel de Revisões (Onboarding › Revisões), "Minhas confirmações" do gestor e avisos fixos do Radar
   Avisos: o mesmo pop-up da ciência do questionário de boas-vindas serve ao pedido de confirmação da revisão e à ciência do Mapa de Saída. */
let revTab='geral',revQ='',revCell='',revCiclo='',revArea='',revConfSt='';
const abrirAcomp=c=>{selected=c;companyView();go('acompanhar',true,'detail')};
get('acGoPainel').onclick=()=>{oTab='revisoes';go('onboarding',true,'list')};
const emCiclo=()=>companies.filter(c=>implDone(c)&&!c.antigo&&!revOf(c).bastao&&phase(c)!=='Encerrada');
const sessoesAbertas=()=>emCiclo().flatMap(c=>{const it=cicloAtual(c);return it&&revOf(c).tipo==='revisoes'?it.sessoes.map(s=>({c,it,s})):[]});
const foraJanela=it=>it&&!revRealizada(it)&&it.st!=='Bloqueado'&&parseDate(it.ate)<TODAY0();

/* ================= avisos fixos (pop-up no centro do Radar da pessoa) ================= */
function avisoReset(){get('ciView').hidden=false;get('ciOk').hidden=false;get('ciActs').hidden=false;get('ciActs2').hidden=true;get('ciActs2').replaceChildren()}
function avisoBotoes(...bs){get('ciActs').hidden=true;const w=get('ciActs2');w.hidden=false;w.replaceChildren(...bs)}
function avisoAbrir(){if(!get('cienteDialog').open)get('cienteDialog').showModal()}
const btn=(t,cls,id,fn)=>{const b=el('button',cls||null,t);b.type='button';if(id)b.id=id;b.onclick=fn;return b};
function contextoGestor(c,it,a){
 const r=revOf(c),k=r.itens.indexOf(it),ant=k>0?r.itens[k-1]:null,dl=el('dl','fieldlist ctx');
 const add=(t,v)=>{dl.append(el('dt',null,t),el('dd',null,v||'—'))};
 add('O que a empresa contratou',(SERVICES_LABEL[c.services]||c.services)+' · '+cellOf(c)+' · '+(crmGet(c,'cobranca','Tributação').v||'regime não informado'));
 add('Particularidades (Cartão do Comercial)',particularidades(c).filter(([,v])=>v&&v!=='—'&&v!=='Não').slice(0,4).map(([x,v])=>x+': '+v).join(' · '));
 const docs=(c.docs||[]).filter(d=>d.sector===a&&!['Recebido','Conferido','N/A'].includes(d.st)).map(d=>d.item);
 const diario=(c.diary||[]).filter(d=>['Reclamação','Ponto de atenção'].includes(d.tipo)&&d.status!=='Resolvida').map(d=>d.desc);
 add('Pendências abertas',[...docs.map(x=>'Documento: '+x),...diario].slice(0,4).join(' · ')||'Nenhuma pendência aberta');
 add('Tratado na revisão anterior',ant?[ant.registro.feedback,ant.registro.compromissos&&'Compromissos: '+ant.registro.compromissos,...ant.pontos.cliente].filter(Boolean).join(' · ')||'Sem registro':'É a 1ª revisão');
 return dl;
}
function openAvisoRevisao(c,it,s,a){
 const x=s.conf[a],g=gestorDe(c,a),r=revOf(c),cr=cronograma(s).find(y=>y.a===a)||{};
 get('ciFor').textContent='Radar · aviso para '+g+' · '+a+' '+cellOf(c)+' (simulação da tela da pessoa)';
 get('ciTitle').textContent='Revisão de '+c.name+': você pode participar?';
 get('ciMeta').textContent=cellOf(c)+' · entrada em '+(c.entry||c.created)+' · '+cicloNome(it)+' ('+revNome(r,it)+') · '+s.nome+': '+s.data+' às '+s.hora+(cr.ini&&cr.ini!=='A definir'?' · seu horário: '+cr.ini+' a '+cr.fim:'');
 const b=get('ciBody');b.replaceChildren();
 const ch=el('div','chips');ch.append(el('span','mute','Já confirmados: '));
 s.areas.filter(o=>o!==a).forEach(o=>{const y=s.conf[o];const p=el('span','pill '+(CONF_PILL[y.st]||'p-gray'),REV_SIGLA[o]+' · '+(y.st==='Confirmado'?y.min+' min':y.st));ch.append(p)});b.append(ch,barra45(s));
 b.append(el('p','sec-label','Para se preparar'),contextoGestor(c,it,a));
 const f=el('div','dd-grid');
 const lm=el('label',null,'Tempo para mostrar o trabalho (min)');const mi=mkInput('avMin',x.min,'number');mi.min='0';mi.step='5';lm.append(mi);
 const lo=el('label',null,'Observação');const oi=mkInput('avObs',x.obs);lo.append(oi);
 const ld=el('label',null,'Nova data');const di=mkInput('avData',toISO(x.sugData||s.data),'date');ld.append(di);const lh=el('label',null,'Novo horário');const hi=mkInput('avHora',x.sugHora||s.hora,'time');lh.append(hi);ld.hidden=lh.hidden=true;
 f.append(lm,lo,ld,lh);b.append(f);
 if(x.respEm)b.append(el('p','meet-ok','Sua resposta: '+x.st+' em '+x.respEm+(x.st==='Sugeriu novo horário'?' ('+x.sugData+' às '+x.sugHora+')':'')+'.'));
 const fecha=()=>{get('cienteDialog').close();if(!get('confirmacoes').hidden)renderConf()};
 const sug=btn('Sugerir outro horário',null,'avSug',()=>{if(ld.hidden){ld.hidden=lh.hidden=false;sug.textContent='Enviar sugestão';di.focus();return}
  if(!di.value||!hi.value){toast('Informe a nova data e o horário.');return}responderConf(c,it,s,a,'sugerir',{min:mi.value,obs:oi.value.trim(),data:fromISO(di.value),hora:hi.value});fecha();toast('Sugestão enviada ao Sucesso do Cliente.')});
 const bs=[btn('Responder depois','ghost','avDepois',fecha),btn('Não posso',null,'avNao',()=>{responderConf(c,it,s,a,'nao',{min:mi.value,obs:oi.value.trim()});fecha();toast('Resposta enviada: não pode participar.')}),sug,
  btn('Posso',' primary','avPosso',()=>{responderConf(c,it,s,a,'posso',{min:mi.value,obs:oi.value.trim()});fecha();toast(g+' confirmou: '+mi.value+' min.')})];
 if(x.st==='Confirmado')bs.splice(1,0,btn(x.pronto?'Material reaberto':'Material pronto',x.pronto?null:'primary','avPronto',()=>{marcarPronto(c,it,s,a,!x.pronto);fecha();toast(x.pronto?'Material pronto marcado.':'Material reaberto.')}));
 avisoBotoes(...bs);avisoAbrir();
}
function openAvisoPessoa(c,pessoa){
 const xs=minhasConfirmacoes(pessoa).filter(x=>x.c===c);if(!xs.length){toast('Nada pendente para '+pessoa+' nesta empresa.');return}
 const {it,s,a}=xs[0];openAvisoRevisao(c,it,s,a);
}
/* Mapa de Saída: ciência dos gestores e supervisores da célula (não é autorização) */
function cienciaSaida(c){const o=offOf(c);o.ciencia=o.ciencia||{};return o.ciencia}
const supsSaida=c=>[...new Set(Object.values(teamOf(c)).map(m=>m.sup))];
function openAvisoSaida(c,pessoa){
 const o=offOf(c),ci=cienciaSaida(c);
 get('ciFor').textContent='Radar · aviso para '+pessoa+' (simulação da tela da pessoa)';
 get('ciTitle').textContent='Saída de cliente: '+c.name;
 get('ciMeta').textContent=cellOf(c)+' · data de saída '+(o.saida||'a confirmar')+' · última competência da Contplan '+(ultimaComp(o.saida).comp||'a definir')+(o.grupo.length?' · +'+o.grupo.length+' do grupo':'');
 const b=get('ciBody');b.replaceChildren();
 b.append(el('p','callout','Mapa de Saída: isto é ciência da saída e dos prazos, não autorização. A saída já foi validada pela Vanessa.'));
 const dl=el('dl','fieldlist ctx');prazosSaida(c).forEach(p=>dl.append(el('dt',null,p.setor),el('dd',null,p.d+' ('+p.obs+')')));b.append(dl);
 if(ci[pessoa])b.append(el('p','meet-ok','Ciência registrada em '+ci[pessoa]+'.'));
 avisoBotoes(btn('Fechar','ghost','avFechar',()=>get('cienteDialog').close()),btn('Estou ciente da saída e dos prazos','primary','avCiente',()=>{
  if(!ci[pessoa]){ci[pessoa]=nowStamp();offLog(c,'Ciência do Mapa de Saída',pessoa)}
  const sups=supsSaida(c);if(sups.every(p=>ci[p])&&!o.etapas.ciencia){o.etapas.ciencia={em:nowStamp(),por:'Radar (ciência de todos)'};offLog(c,'Etapa concluída','Ciência de todos os gestores e supervisores')}
  get('cienteDialog').close();refresh();if(!get('offFicha').hidden)paintOffFicha();toast(pessoa+' deu ciência da saída.')}));
 avisoAbrir();
}
function cienciaSaidaChips(c){
 const ci=cienciaSaida(c),sups=supsSaida(c),w=el('div','chips');w.style.margin='0 0 8px 28px';
 w.append(el('span','mute','Ciência: '+sups.filter(p=>ci[p]).length+'/'+sups.length+' '));
 sups.forEach(p=>{const b=el('button','chip'+(ci[p]?' ok':''));b.type='button';if(ci[p])b.append(icon('i-check',12));b.append(document.createTextNode(p));b.title='Ver o aviso como '+p;b.onclick=()=>openAvisoSaida(c,p);w.append(b)});
 return w;
}

/* ================= Minhas confirmações ================= */
onShow.confirmacoes=()=>{const s=get('confPersona');s.replaceChildren(...GESTORES.map(g=>{const o=document.createElement('option');o.value=g.split(' · ')[0];o.textContent=g;return o}));s.value=REV_CFG.persona;renderConf()};
get('confPersona').onchange=()=>{REV_CFG.persona=get('confPersona').value;saveState();updateBadges();renderConf()};
function renderConf(){
 const p=REV_CFG.persona,list=minhasConfirmacoes(p),box=get('confList');box.replaceChildren();
 const pend=list.filter(x=>x.x.st==='Aguardando confirmação');
 const st=el('div','counters');[[pend.length,'aguardando sua resposta','red'],[list.filter(x=>x.x.st==='Confirmado'&&!x.x.pronto&&!revRealizada(x.it)).length,'confirmadas, preparando o material','wait'],[list.filter(x=>x.x.pronto).length,'material pronto','ok']]
  .forEach(([v,l,d])=>{const s=el('span','counter');s.append(el('span','dot '+d),el('b',null,String(v)),document.createTextNode(' '+l));st.append(s)});box.append(st);
 if(!list.length){box.append(el('p','mute','Nenhum pedido de confirmação para '+p+'. Os pedidos chegam quando o Sucesso do Cliente pede a confirmação de uma revisão da sua área.'));return}
 const g=el('div','conf-cards');
 list.forEach(({c,it,s,a,x})=>{
  const card=el('article','card conf-card'+(x.st==='Aguardando confirmação'?' pend':''));
  const h=el('div','conf-top');const t=el('div');t.append(el('b',null,c.name),el('small','mute',cellOf(c)+' · entrada '+(c.entry||c.created)+' · '+cicloNome(it)));
  h.append(t,el('span','pill '+(CONF_PILL[x.st]||'p-gray'),x.st));card.append(h);
  const cr=cronograma(s).find(y=>y.a===a)||{};
  card.append(el('p',null,s.nome+' · '+s.data+' às '+s.hora+' · '+a+(cr.ini&&cr.ini!=='A definir'?' · seu horário '+cr.ini+'–'+cr.fim:'')+(semResposta(x)?' · pedido há '+uteisDesde(x.pedidoEm.slice(0,10))+' dias úteis':'')));
  card.append(barra45(s),contextoGestor(c,it,a));
  const ac=el('div','actions');ac.style.margin='8px 0 0';
  const ab=btn(x.st==='Aguardando confirmação'?'Responder':'Abrir o aviso','sm'+(x.st==='Aguardando confirmação'?' primary':''),null,()=>openAvisoRevisao(c,it,s,a));ac.append(ab);
  if(x.st==='Confirmado'&&!revRealizada(it)){const l=el('label','cf-check');l.style.color='inherit';const cb=document.createElement('input');cb.type='checkbox';cb.checked=x.pronto;cb.onchange=()=>{marcarPronto(c,it,s,a,cb.checked);renderConf()};l.append(cb,document.createTextNode(' Material pronto'));ac.append(l)}
  ac.append(btn('Abrir a ficha','sm ghost',null,()=>abrirAcomp(c)));
  card.append(ac);g.append(card);
 });
 box.append(g);
}

/* ================= Onboarding › Revisões ================= */
function renderObRev(){
 const box=get('obRev');box.replaceChildren();
 const tabs=el('div','tabs sub-tabs');tabs.setAttribute('role','tablist');
 [['geral','Visão geral'],['quadro','Quadro'],['agenda','Agenda'],['conf','Confirmações']].forEach(([k,l])=>{const b=el('button',null,l);b.setAttribute('role','tab');b.dataset.revtab=k;b.setAttribute('aria-selected',String(revTab===k));b.onclick=()=>{revTab=k;renderObRev()};tabs.append(b)});
 box.append(tabs);
 const cont=el('div');box.append(cont);
 ({geral:revGeral,quadro:revQuadro,agenda:revAgenda,conf:revConfs})[revTab](cont);
}
function revGeral(box){
 const cs=emCiclo(),rv=cs.filter(c=>revOf(c).tipo==='revisoes'),abertos=rv.map(cicloAtual).filter(Boolean);
 const ses=sessoesAbertas(),futuras=ses.filter(x=>x.s.data&&parseDate(x.s.data)>=TODAY0());
 const confs=rv.flatMap(c=>{const it=cicloAtual(c);return it?confsDe(it).filter(({a})=>a!=='Sucesso do Cliente').map(y=>({c,...y})):[]});
 const g=el('div','grid-6 kpis');g.style.gridTemplateColumns='repeat(auto-fit,minmax(150px,1fr))';
 [['Empresas em ciclo',cs.length,''],['Revisões abertas',abertos.length,'k-cyan'],['Sessões agendadas',futuras.length,''],['Confirmações pendentes',confs.filter(y=>y.x.pedidoEm&&y.x.st==='Aguardando confirmação').length,'k-orange'],
  ['Sessões 100% confirmadas',ses.filter(x=>todosConfirmaram({sessoes:[x.s]})).length,'k-green'],['Gestores sem resposta',confs.filter(y=>semResposta(y.x)).length,'k-red'],['Fora da janela',abertos.filter(foraJanela).length,'k-red']]
  .forEach(([t,v,cl])=>{const d=el('div','card kpi '+cl);d.append(el('span',null,t),el('strong',null,String(v)));g.append(d)});
 box.append(g);
 /* etapas da jornada */
 const et=el('div','card');et.style.marginTop='14px';et.append(el('span','card-title','Etapas da jornada'),el('p','mute','A mesma empresa do começo ao fim: concluir uma etapa libera a próxima. A passagem de bastão encerra o onboarding e leva a empresa para a carteira ativa.'));
 const all=companies.filter(c=>!c.antigo&&phase(c)!=='Encerrada'),cnt=[0,0,0,0,0,0];all.forEach(c=>cnt[etapaJornada(c).k]++);
 const fl=el('div','etapas-strip');[...ETAPAS_JORNADA,'Carteira ativa'].forEach((t,i)=>{const d=el('div','et-box');d.append(el('b',null,String(cnt[i])),el('span',null,t));fl.append(d)});et.append(fl);box.append(et);
 /* configuração */
 const cf=el('div','card');cf.style.marginTop='14px';cf.append(el('span','card-title','Configuração'));
 const row=el('div','inline-form');row.style.margin='0';
 const l1=el('label',null,'Duração padrão da revisão (min por sessão)');const i1=mkInput('revDur',REV_CFG.duracao,'number');i1.min='15';i1.step='5';l1.append(i1);
 const l2=el('label',null,'Alerta de gestor sem resposta (dias úteis)');const i2=mkInput('revSemResp',REV_CFG.semResposta,'number');i2.min='1';l2.append(i2);
 i1.onchange=()=>{REV_CFG.duracao=Math.max(15,Number(i1.value)||45);saveState();renderObRev();toast('Duração padrão: '+REV_CFG.duracao+' min.')};i2.onchange=()=>{REV_CFG.semResposta=Math.max(1,Number(i2.value)||2);saveState();renderObRev()};
 row.append(l1,l2);cf.append(row,el('p','mute','Tempos iniciais por setor: Sucesso do Cliente 10, DP 10, Fiscal 10, Contábil 15 (a validar). O gestor ajusta ao confirmar.'));box.append(cf);
 /* próximas sessões */
 const ns=el('div','card');ns.style.marginTop='14px';ns.append(el('span','card-title','Próximas sessões'));
 const w=el('div','table');w.style.boxShadow='none';const t=document.createElement('table');t.style.minWidth='720px';
 const h=t.createTHead().insertRow();['Data','Hora','Empresa','Ciclo','Sessão','Áreas','Status','45 min'].forEach(x=>{const th=document.createElement('th');th.textContent=x;h.append(th)});
 const bd=t.createTBody();
 futuras.sort((x,y)=>(sortKey(x.s.data)+x.s.hora).localeCompare(sortKey(y.s.data)+y.s.hora)).slice(0,10).forEach(({c,it,s})=>{const r=bd.insertRow();r.insertCell().textContent=s.data;r.insertCell().append(el('b',null,s.hora||'—'));
  const n=r.insertCell();n.append(btn(c.name,'co',null,()=>abrirAcomp(c)));r.insertCell().textContent=cicloNome(it);r.insertCell().textContent=s.nome;r.insertCell().textContent=s.areas.map(a=>REV_SIGLA[a]).join(' + ');
  r.insertCell().append(revPill(it.st));const b=barraSessao(s);r.insertCell().append(el('span','pill '+(b.passou?'p-red':'p-gray'),b.total+'/'+b.dur))});
 if(!futuras.length){const r=bd.insertRow();const td=r.insertCell();td.colSpan=8;td.className='mute';td.textContent='Nenhuma sessão agendada.'}
 w.append(t);ns.append(w);box.append(ns);
 const sm=cs.filter(c=>revOf(c).tipo!=='revisoes');
 if(sm.length)box.append(el('p','callout','Smart (acompanhamento simples, fora das reuniões de revisão): '+sm.map(c=>c.name+' · '+etapaJornada(c).label).join(' · ')+'.'));
}
function revFiltros(box,comStatus){
 const bar=el('div','card map-controls');const fb=el('div','map-filterbar');
 const s=el('div','search');s.append(icon('i-search',16));const q=document.createElement('input');q.type='search';q.id='revSearch';q.placeholder='Buscar empresa';q.value=revQ;s.append(q);
 const sc=mkSelect('revCell',[['','Todas as células'],['Agile','Agile'],['Outsourcing','Outsourcing']],revCell);
 const sy=mkSelect('revCiclo',[['','Todos os ciclos'],['1º ciclo','1º ciclo'],['2º ciclo','2º ciclo'],['3º ciclo','3º ciclo'],['Ciclo extra','Ciclo extra']],revCiclo);
 fb.append(s,sc,sy);bar.append(fb);box.append(bar);
 const holder=el('div');box.append(holder);
 return {holder,bind:paint=>{q.oninput=()=>{revQ=q.value;paint()};sc.onchange=()=>{revCell=sc.value;paint()};sy.onchange=()=>{revCiclo=sy.value;paint()};paint()}};
}
const revFiltra=c=>{const it=cicloAtual(c);return revOf(c).tipo==='revisoes'&&(!revQ||c.name.toLowerCase().includes(revQ.toLowerCase()))&&(!revCell||c.cell===revCell)&&(!revCiclo||(it&&cicloNome(it)===revCiclo))};
function revQuadro(box){
 const f=revFiltros(box);
 f.bind(()=>{
  const k=el('div','kanban rev-kanban');
  REV_COLUNAS.forEach(([col,sts])=>{
   const cs=emCiclo().filter(revFiltra).filter(c=>{const it=cicloAtual(c);return it&&sts.includes(it.st)});
   const colEl=el('div','kan-col');colEl.append(el('h3',null,col+' ('+cs.length+')'),el('small','mute',sts.join(' · ')));
   cs.forEach(c=>{const it=cicloAtual(c),card=el('button','kan-item');card.type='button';card.onclick=()=>abrirAcomp(c);
    card.append(el('b',null,c.name),el('small',null,cicloNome(it)+' · competência '+it.comp+' · '+cellOf(c)),el('span','pill '+COL_PILL[colunaDe(it.st)],it.st),el('small',null,'revisar entre '+it.de.slice(0,5)+' e '+it.ate.slice(0,5)+(it.sessoes[0]&&it.sessoes[0].data?' · '+it.sessoes[0].data+' '+it.sessoes[0].hora:'')));
    const chips=el('div','conf-dots');REV_SETORES.forEach(a=>{const ys=it.sessoes.filter(s=>s.areas.includes(a)).map(s=>s.conf[a]);if(!ys.length)return;const y=ys.find(z=>z.st!=='Confirmado')||ys[0];const d=el('span','pill '+(y.pedidoEm||a==='Sucesso do Cliente'?CONF_PILL[y.st]:'p-gray'),REV_SIGLA[a]);d.title=a+': '+(y.pedidoEm||a==='Sucesso do Cliente'?y.st:'ainda não pedido');chips.append(d)});
    if(chips.children.length)card.append(chips);
    const al=[];if(confsDe(it).some(({a,x})=>a!=='Sucesso do Cliente'&&semResposta(x)))al.push('Gestor sem resposta');if(foraJanela(it))al.push('Fora da janela');if(it.sessoes.some(s=>barraSessao(s).passou))al.push('Passou de '+REV_CFG.duracao+' min');if(it.st==='Bloqueado'&&it.motivoBloqueio)al.push(it.motivoBloqueio);
    if(al.length)card.append(el('small','warn-t',al.join(' · ')));colEl.append(card)});
   k.append(colEl);
  });
  const dec=emCiclo().filter(c=>revOf(c).tipo==='revisoes'&&!cicloAtual(c)&&(!revQ||c.name.toLowerCase().includes(revQ.toLowerCase())));
  f.holder.replaceChildren(k);
  if(dec.length){const p=el('div','card');p.style.marginTop='14px';p.append(el('span','card-title','Ciclos concluídos: decisão e passagem de bastão'));dec.forEach(c=>{const r=el('div','area-row');r.style.gridTemplateColumns='minmax(0,1fr) auto';const t=el('div');t.append(el('b',null,c.name),el('small',null,etapaJornada(c).label+' · '+action(c)));r.append(t,btn('Abrir','sm',null,()=>abrirAcomp(c)));p.append(r)});f.holder.append(p)}
 });
}
function revAgenda(box){
 const bar=el('div','card map-controls');const fb=el('div','map-filterbar');
 const sa=mkSelect('revArea',[['','Todas as áreas'],...REV_SETORES.map(a=>[a,a])],revArea);
 const sp=mkSelect('revAgPessoa',[['','Visão do Sucesso do Cliente (tudo)'],...GESTORES.map(g=>[g.split(' · ')[0],'Agenda de '+g])],'');
 fb.append(sa,sp);bar.append(fb);box.append(bar);
 const holder=el('div','agenda-shell');box.append(holder);
 const paint=()=>{
  const pessoa=sp.value;
  const ses=sessoesAbertas().filter(({c,s})=>s.data&&parseDate(s.data)>=TODAY0()&&(!revArea||s.areas.includes(revArea))&&(!pessoa||s.areas.some(a=>a!=='Sucesso do Cliente'&&gestorDe(c,a)===pessoa)))
   .sort((x,y)=>(sortKey(x.s.data)+x.s.hora).localeCompare(sortKey(y.s.data)+y.s.hora));
  const list=el('div','card');let dia='';
  ses.forEach(({c,it,s})=>{if(s.data!==dia){dia=s.data;list.append(el('p','sec-label',DIA_SEMANA[parseDate(dia).getDay()]+', '+dia))}
   const areaP=pessoa?s.areas.find(a=>a!=='Sucesso do Cliente'&&gestorDe(c,a)===pessoa):revArea;const cr=areaP?cronograma(s).find(y=>y.a===areaP):null;
   const r=el('div','area-row ag-row');r.style.gridTemplateColumns='70px minmax(0,1fr) auto';
   const t=el('div');t.append(el('b',null,c.name),el('small',null,s.nome+' · '+s.areas.map(a=>REV_SIGLA[a]).join(' + ')+(cr?' · '+areaP+': '+cr.ini+(cr.fim!=='A definir'?'–'+cr.fim:''):'')+(s.link?' · link cadastrado':'')));
   r.append(el('b','ag-time',s.hora||'—'),t,revPill(it.st));r.onclick=()=>abrirAcomp(c);r.style.cursor='pointer';list.append(r)});
  if(!ses.length)list.append(el('p','mute','Nenhuma sessão para os filtros escolhidos.'));
  const side=el('div','card');side.append(el('span','card-title','Resumo'));
  [['Sessões',ses.length],['Revisões envolvidas',new Set(ses.map(x=>x.c.idx)).size],['Sessões 100% confirmadas',ses.filter(x=>todosConfirmaram({sessoes:[x.s]})).length],['Primeiro horário',ses[0]?ses[0].s.data.slice(0,5)+' '+ses[0].s.hora:'—']]
   .forEach(([k,v])=>{const r=el('div','area-row');r.style.gridTemplateColumns='minmax(0,1fr) auto';r.append(el('span',null,k),el('b',null,String(v)));side.append(r)});
  if(pessoa)side.append(el('p','mute','Agenda do gestor: só as sessões em que a área dele participa.'));
  holder.replaceChildren(list,side);
 };
 sa.onchange=()=>{revArea=sa.value;paint()};sp.onchange=paint;paint();
}
function revConfs(box){
 const bar=el('div','card map-controls');const fb=el('div','map-filterbar');
 const sa=mkSelect('revConfArea',[['','Todos os setores'],...REV_SETORES.filter(a=>a!=='Sucesso do Cliente').map(a=>[a,a])],revArea);
 const ss=mkSelect('revConfSt',[['','Todos os status'],...CONF_ST.map(x=>[x,x])],revConfSt);
 fb.append(sa,ss);bar.append(fb);box.append(bar);
 const holder=el('div');box.append(holder);
 const paint=()=>{
  const rows=emCiclo().flatMap(c=>{const it=cicloAtual(c);return it?confsDe(it).filter(({a,x})=>a!=='Sucesso do Cliente'&&x.pedidoEm).map(y=>({c,it,...y})):[]})
   .filter(y=>(!revArea||y.a===revArea)&&(!revConfSt||y.x.st===revConfSt)).sort((p,q)=>(q.x.st==='Aguardando confirmação')-(p.x.st==='Aguardando confirmação'));
  const w=el('div','table');const t=document.createElement('table');t.style.minWidth='900px';
  const h=t.createTHead().insertRow();['Empresa','Ciclo','Sessão','Setor','Gestor','Status','Tempo','Pedido em','Sem resposta',''].forEach(x=>{const th=document.createElement('th');th.textContent=x;h.append(th)});
  const bd=t.createTBody();
  rows.forEach(({c,it,s,a,x})=>{const r=bd.insertRow();r.insertCell().append(btn(c.name,'co',null,()=>abrirAcomp(c)));r.insertCell().textContent=cicloNome(it);r.insertCell().textContent=s.nome+' · '+s.data+' '+s.hora;
   r.insertCell().textContent=a;r.insertCell().textContent=gestorDe(c,a);r.insertCell().append(el('span','pill '+(CONF_PILL[x.st]||'p-gray'),x.st));r.insertCell().textContent=x.min+' min';r.insertCell().textContent=x.pedidoEm;
   const sr=r.insertCell();if(x.st==='Aguardando confirmação'){const d=uteisDesde(x.pedidoEm.slice(0,10));sr.append(el('span','pill '+(semResposta(x)?'p-red':'p-gray'),d+' dia(s) úteis'))}else sr.textContent='—';
   const ac=r.insertCell();const ra=el('div','row-actions');
   if(x.st==='Aguardando confirmação')ra.append(btn('Lembrar','sm',null,()=>{x.lembretes=(x.lembretes||0)+1;notify(c,gestorDe(c,a),'Lembrete: confirme a '+revNome(revOf(c),it)+' de '+c.name+' em '+s.data+' às '+s.hora+' ('+a+').','revisao');revLog(c,it,'Lembrete enviado',gestorDe(c,a));saveState();updateBadges();toast('Lembrete enviado pelo Radar para '+gestorDe(c,a)+'.')}));
   ra.append(btn('Ver o aviso','sm ghost',null,()=>openAvisoRevisao(c,it,s,a)));ac.append(ra)});
  if(!rows.length){const r=bd.insertRow();const td=r.insertCell();td.colSpan=10;td.className='mute';td.textContent='Nenhum pedido de confirmação para os filtros escolhidos.'}
  w.append(t);holder.replaceChildren(w);
 };
 sa.onchange=()=>{revArea=sa.value;paint()};ss.onchange=()=>{revConfSt=ss.value;paint()};paint();
}

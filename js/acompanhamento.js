/* acompanhamento.js · ficha de acompanhamento da empresa
   Jornada: Onboarding → 1º ciclo → 2º ciclo → 3º ciclo → Passagem de bastão (depois, carteira ativa no Índice SC).
   Regra da competência: a competência M é processada no mês M+1; a revisão dela acontece entre os 5 últimos dias úteis de M+1 e os 5 primeiros de M+2.
   Agile e Outsourcing: cada ciclo é uma revisão com uma ou mais sessões, confirmação de cada gestor de área, barra de 45 min e cronograma.
   Smart: acompanhamento simples, sem reuniões de revisão. */
const AVAL=[['plataformas','Usa as plataformas?',['Sim','Parcialmente','Não']],['portal','Envia documentos pelo Portal?',['Sim','Parcialmente','Não']],['auxilio','Precisa de auxílio?',['Pouco','Muito']],['treino','Precisa de novo treinamento?',['Não','Sim']]];
/* resumo da ata: na demonstração é simulado; no Radar, a skill "Resumir ata" (módulo Skills, setor Sucesso do Cliente) */
const ATA_PONTOS={
 cliente:['Quer receber o balancete até o dia 20 para apresentar ao banco','Dúvida sobre o envio de notas de entrada pelo Portal'],
 operacao:['Enviar ao financeiro o passo a passo do Portal','Revisar o cadastro de produtos no Athenas'],
 empresa:['Enviar o extrato bancário até o dia 5','Informar a distribuição de lucros até o dia 5 de cada mês']
};
const PONTOS_LABEL={cliente:'O que o cliente trouxe',operacao:'O que a Operação ficou de fazer',empresa:'O que a empresa se comprometeu'};
const REG_CAMPOS=[['experiencia','Como está sendo a experiência do cliente com a Contplan?'],['prazos','As entregas estão acontecendo dentro dos prazos?'],['feedback','Feedback e o que foi tratado'],['compromissos','Compromissos e próximos passos']];
const colunaDe=st=>(REV_COLUNAS.find(([,l])=>l.includes(st))||['A contatar'])[0];
const COL_PILL={'A contatar':'p-gray','Em andamento':'p-amber','Agendada':'p-cyan','Realizada':'p-green','Bloqueada':'p-red'};
const revPill=st=>el('span','pill '+COL_PILL[colunaDe(st)],st);
const CONF_PILL={'Aguardando confirmação':'p-amber','Confirmado':'p-green','Indisponível':'p-red','Sugeriu novo horário':'p-violet'};
const acOpen={};
function diarioAdd(c,tipo,desc,origem,area){(c.diary=c.diary||[]).push({tipo,desc,date:today(),back:'',autor:USUARIO,area:area||'Sucesso do Cliente',origem:origem||'Manual',status:'Aberta'})}

/* trilha das 5 etapas da jornada */
function trilhaJornada(c){
 const e=etapaJornada(c),w=el('ol','trail');w.setAttribute('aria-label','Etapa da jornada: '+e.label);
 ETAPAS_JORNADA.forEach((t,i)=>{const st=i<e.k?'done':i===e.k?'now':'';const li=el('li','tr-step '+st);li.append(el('span','k',st==='done'?'✓':String(i+1)),el('span',null,t));w.append(li)});
 const at=el('li','tr-step ativa'+(e.k===5?' done':''));at.append(el('span','k',e.k===5?'✓':'·'),el('span',null,'Carteira ativa'));w.append(at);
 return w;
}
function reviewView(){
 const c=selected,r=revOf(c),rev=r.tipo==='revisoes',box=get('acRevs');
 get('acTrail').replaceChildren(trilhaJornada(c));
 get('acompCrm').textContent='Do Cartão do Comercial · Expectativas: '+(crmGet(c,'cadastral','Expectativas').v||'não informado')+' · Book: '+(particularidades(c).find(x=>x[0]==='Book')[1])+'.';
 const r1=r.itens[0],w=revWindow(r1.comp);
 get('inFollow').textContent=implDone(c)?c.name+' · '+etapaJornada(c).label+' · '+(rev?'revisões com as áreas (Agile e Outsourcing)':'acompanhamento simples (Smart)')+'.':c.name+' ainda está em implantação. As datas dos ciclos já aparecem, calculadas pela competência de entrada.';
 const rg=get('acRegra');rg.replaceChildren();
 rg.append(el('span','card-title',rev?'3 ciclos de revisão pela competência de processamento':'Acompanhamento simples · Smart'));
 const fr=el('p','mono');fr.id='firstReview';fr.textContent='1ª revisão: competência '+r1.comp+', processada em '+w.proc+' · '+w.janela+' · revisar entre '+r1.de+' e '+r1.ate+' · sugerida para '+r1.sugerida;rg.append(fr);
 rg.append(el('p','mute',rev?'Objetivo: ouvir o cliente e acompanhar a qualidade das entregas. Cada revisão é uma reunião em que as áreas mostram o trabalho do mês. Uma revisão pode ter várias sessões (ex.: DP num horário, Fiscal e Contábil em outro). Cada gestor confirma pelo Radar se pode participar e quanto tempo precisa; a duração padrão é de '+REV_CFG.duracao+' minutos por sessão.':'O perfil Smart segue fora das reuniões de revisão: o acompanhamento olha a adaptação e a experiência do cliente, uma vez por competência.'));
 box.replaceChildren(...r.itens.map((it,k)=>cicloCard(c,r,it,k)));
 obrigView(c);
 const todos=r.itens.every(it=>it.st==='Concluído');
 const c3=r.itens[2],crit3=REV_CRITERIOS[3].filter(t=>c3.criterios&&c3.criterios[t]).length;
 get('decisionHint').textContent=(c3.st==='Concluído'&&!r.bastao&&r.decisao!=='Encerrado'?'Critérios do 3º ciclo: '+crit3+'/'+REV_CRITERIOS[3].length+(crit3===REV_CRITERIOS[3].length?' (todos atendidos: sugestão é encerrar). ':' (faltam critérios: considere estender). '):'')+(r.bastao?'Acompanhamento encerrado e passagem de bastão feita.':r.decisao==='Encerrado'?'Decisão registrada: encerrar. Falta a passagem de bastão.':todos?'Os ciclos foram concluídos: decida encerrar ou estender.':'Fica liberada depois de concluir o '+(r.itens.length>3?'ciclo extra':'3º ciclo')+' ('+revConcluidos(c)+'/'+r.itens.length+' concluídos).');
 bastaoView(c);
}
function cicloCard(c,r,it,k){
 const rev=r.tipo==='revisoes',lib=cicloLiberado(r,k),nome=revNome(r,it),key=c.idx+'_'+k;
 const card=el('details','card rev-card'+(it.st==='Concluído'?' done':''));card.open=key in acOpen?acOpen[key]:(lib&&it.st!=='Concluído'&&cicloAtual(c)===it);
 card.addEventListener('toggle',()=>acOpen[key]=card.open);
 const sm=document.createElement('summary');const h=el('span','rev-h');
 h.append(el('b',null,cicloNome(it)+' · '+nome.charAt(0).toUpperCase()+nome.slice(1)+' · competência '+it.comp),el('small','mute','revisar entre '+it.de+' e '+it.ate+' · processada em '+revWindow(it.comp).proc+(it.conjunta.length?' · conjunta com '+it.conjunta.join(', '):'')));
 sm.append(h,revPill(it.st));card.append(sm);
 const b=el('div','dbody rev-body');card.append(b);
 if(!lib){b.append(el('p','mute','Liberado quando o ciclo anterior for concluído.'));return card}
 const id=s=>'rv'+s+'_'+it.n;
 /* status (o Sucesso do Cliente escolhe na fase de contato; na confirmação ele muda sozinho) */
 const sr=el('div','inline-form');sr.style.margin='0 0 10px';
 const ls=el('label',null,'Status');const ss=mkSelect(id('St'),REV_STATUS,it.st);ls.append(ss);sr.append(ls);
 const lm=el('label',null,'Motivo do bloqueio');const mi=mkInput(id('Bloq'),it.motivoBloqueio);lm.append(mi);lm.hidden=it.st!=='Bloqueado';sr.append(lm);
 ss.onchange=()=>{lm.hidden=ss.value!=='Bloqueado';if(ss.value==='Bloqueado'&&!mi.value.trim()){mi.focus();toast('Informe o motivo do bloqueio.');return}const a=it.st;it.st=ss.value;it.motivoBloqueio=ss.value==='Bloqueado'?mi.value.trim():'';revLog(c,it,'Status alterado',a+' → '+it.st+(it.motivoBloqueio?' · '+it.motivoBloqueio:''));refresh()};
 mi.onchange=()=>{if(ss.value==='Bloqueado'){it.st='Bloqueado';it.motivoBloqueio=mi.value.trim();revLog(c,it,'Bloqueado',it.motivoBloqueio);refresh()}};
 sr.append(el('span','mute',rev?'Na fase de confirmação o status muda sozinho.':'Smart: registre o acompanhamento da competência.'));
 b.append(sr);
 if(rev)sessoesBlock(c,r,it,b,id);
 registroBlock(c,r,it,b,id,rev);
 if(it.hist&&it.hist.length){const d=el('details','rev-hist');d.append(el('summary',null,'Histórico deste ciclo ('+it.hist.length+')'));const ul=el('ul','hist');it.hist.forEach(x=>{const li=el('li');li.append(el('strong',null,x.em+' · '+x.acao),document.createTextNode(' '+(x.det||'')+' · '+x.por));ul.append(li)});d.append(ul);b.append(d)}
 return card;
}
/* ---------- sessões, confirmações, barra de 45 min e cronograma ---------- */
function sessoesBlock(c,r,it,b,id){
 b.append(el('p','sec-label','Sessões da revisão'));
 if(revRealizada(it)&&!it.sessoes.length){b.append(el('p','mute','Sem sessões registradas nesta demonstração (registro anterior).'));return}
 if(!revRealizada(it)){
  const hs=horariosSugeridos(c,it);
  if(hs.length){const w=el('div','chips');w.append(el('span','mute','Horários livres na janela: '));
   hs.forEach((x,i)=>{const bt=el('button','chip','Propor '+x.d.slice(0,5)+' às '+x.h);bt.type='button';bt.id=id('Prop'+i);
    bt.onclick=()=>{if(!it.sessoes.length)it.sessoes.push(novaSessao(c,'Revisão completa',areasRev(c),x.d,x.h));else{const s=it.sessoes[0];if(confsDe(it).some(({a,x:y})=>a!=='Sucesso do Cliente'&&y.st==='Confirmado')){toast('Já há confirmações: use "Aceitar sugestão" ou crie outra sessão.');return}s.data=x.d;s.hora=x.h}
     it.data=x.d;if(REV_MANUAIS.includes(it.st)&&it.st!=='Bloqueado')it.st='Pré-agendado';revLog(c,it,'Horário proposto',x.d+' às '+x.h);refresh()};w.append(bt)});b.append(w)}
 }
 it.sessoes.forEach((s,j)=>b.append(sessaoCard(c,r,it,s,j,id)));
 const ac=el('div','actions');
 const add=el('button',null,it.sessoes.length?'+ Adicionar sessão':'+ Criar a sessão');add.id=id('AddSess');add.type='button';add.disabled=revRealizada(it);
 add.onclick=()=>{const n=it.sessoes.length;it.sessoes.push(novaSessao(c,n?'Sessão '+(n+1):'Revisão completa',n?['Sucesso do Cliente']:areasRev(c),it.data||'',''));revLog(c,it,'Sessão criada',it.sessoes[n].nome);refresh()};
 const faltaPedir=confsDe(it).some(({a,x})=>a!=='Sucesso do Cliente'&&!x.pedidoEm);
 const pd=el('button','primary','Pedir confirmação aos gestores');pd.id=id('Pedir');pd.type='button';pd.disabled=!it.sessoes.length||!faltaPedir||revRealizada(it);
 pd.onclick=()=>{
  if(it.sessoes.some(s=>!s.data||!s.hora)){toast('Defina data e horário de todas as sessões antes de pedir a confirmação.');return}
  const quem=[];it.sessoes.forEach(s=>s.areas.forEach(a=>{const x=s.conf[a];if(a==='Sucesso do Cliente'||x.pedidoEm)return;x.pedidoEm=nowStamp();const g=gestorDe(c,a);quem.push(g+' ('+REV_SIGLA[a]+')');
   notify(c,g,'Confirme se pode participar da '+revNome(r,it)+' de '+c.name+' em '+s.data+' às '+s.hora+' ('+a+') e quanto tempo precisa para mostrar o trabalho.','revisao')}));
  if(REV_MANUAIS.includes(it.st)&&it.st!=='Bloqueado')it.st='Aguardando confirmação interna';statusAuto(c,it);
  revLog(c,it,'Confirmação pedida aos gestores',quem.join(', '));refresh();toast('Pedido enviado pelo Radar: '+quem.join(', ')+'. Cada um vê o aviso fixo na tela.');
 };
 const pend=confsDe(it).filter(({a,x})=>a!=='Sucesso do Cliente'&&x.pedidoEm&&x.st==='Aguardando confirmação');
 const lb=el('button',null,'Lembrar quem não respondeu'+(pend.length?' ('+pend.length+')':''));lb.id=id('Lembrar');lb.type='button';lb.disabled=!pend.length;
 lb.onclick=()=>{pend.forEach(({s,a,x})=>{x.lembretes=(x.lembretes||0)+1;notify(c,gestorDe(c,a),'Lembrete: confirme a '+revNome(r,it)+' de '+c.name+' em '+s.data+' às '+s.hora+' ('+a+').','revisao')});revLog(c,it,'Lembrete enviado',pend.map(({a})=>gestorDe(c,a)).join(', '));refresh();toast('Lembrete enviado pelo Radar.')};
 const cv=el('button','primary',it.convite?'Convite enviado':'Enviar convite ao cliente');cv.id=id('Convite');cv.type='button';cv.disabled=!todosConfirmaram(it)||Boolean(it.convite);
 if(!todosConfirmaram(it))cv.title='Só depois de todos os setores confirmarem.';
 cv.onclick=()=>{const para=it.sessoes.map(s=>s.emails).filter(Boolean).join(', ')||crmGet(c,'contato','E-mail').v||'(e-mail do cliente)';
  it.sessoes.forEach((s,j)=>{if(!s.link)s.link='https://reuniao.exemplo.com/rev-'+c.code.toLowerCase()+'-'+it.n+'-'+(j+1)});
  it.convite={em:nowStamp(),para};statusAuto(c,it);revLog(c,it,'Convite enviado ao cliente (simulação)',para);refresh();toast('Convite enviado ao cliente (simulação): link de cada sessão e participantes da Contplan. Teams ou Meet: a validar.')};
 ac.append(add,pd,lb,cv);if(!revRealizada(it))b.append(ac);
 if(it.convite)b.append(el('p','mute','Convite enviado em '+it.convite.em+' para '+it.convite.para+'. Material pronto: '+confsDe(it).filter(({a,x})=>a!=='Sucesso do Cliente'&&x.pronto).length+'/'+confsDe(it).filter(({a})=>a!=='Sucesso do Cliente').length+'.'));
 /* revisão conjunta (empresas do mesmo grupo) */
 const irmas=c.group?companies.filter(o=>o!==c&&o.group===c.group&&implDone(o)).map(o=>o.name):[];
 if(irmas.length){const f=cpChecks('Revisão conjunta com (mesmo grupo econômico)',irmas.map(n=>[n,n]),Object.fromEntries(irmas.map(n=>[n,it.conjunta.includes(n)])),id('Conj'),null);
  f.addEventListener('change',()=>{it.conjunta=irmas.filter((n,i)=>get(id('Conj')+'_'+i).checked);revLog(c,it,'Revisão conjunta',it.conjunta.join(', ')||'nenhuma');saveState()});f.classList.add('conj');b.append(f)}
}
function sessaoCard(c,r,it,s,j,id){
 const box=el('div','sess'),sid=k=>id(k)+'_'+j,trava=revRealizada(it);
 const top=el('div','sess-top');top.append(el('b',null,s.nome||'Sessão '+(j+1)),el('span','pill '+(todosConfirmaram({sessoes:[s]})?'p-green':'p-amber'),todosConfirmaram({sessoes:[s]})?'Todos confirmados':'Aguardando confirmações'));
 if(it.sessoes.length>1&&!trava){const rm=el('button','sm danger','Remover sessão');rm.type='button';rm.onclick=()=>{if(!rm.dataset.armed){rm.dataset.armed='1';rm.textContent='Confirmar';return}it.sessoes.splice(j,1);revLog(c,it,'Sessão removida',s.nome);refresh()};top.append(rm)}
 box.append(top);
 const g=el('div','sess-grid');
 const f=(k,l,type,val,w)=>{const lb=el('label',w?'w2':null,l);const i=mkInput(sid(k),type==='date'?toISO(val):val,type);i.disabled=trava;i.onchange=()=>{const v=type==='date'?fromISO(i.value):i.value.trim();const mud=(k==='data'||k==='hora')&&s[k]!==v;s[k]=v;if(k==='data')it.data=v;
   if(mud&&confsDe({sessoes:[s]}).some(({a,x})=>a!=='Sucesso do Cliente'&&x.pedidoEm)){s.areas.forEach(a=>{const x=s.conf[a];if(a!=='Sucesso do Cliente'&&x.pedidoEm){x.st='Aguardando confirmação';x.pedidoEm=nowStamp();notify(c,gestorDe(c,a),'O horário da '+revNome(r,it)+' de '+c.name+' mudou para '+s.data+' às '+s.hora+'. Confirme de novo.','revisao')}});statusAuto(c,it);toast('Horário mudou: o Radar pediu a confirmação de novo.')}
   revLog(c,it,'Sessão alterada',l+': '+v);refresh()};lb.append(i);g.append(lb)};
 f('Nome','Nome da sessão','text',s.nome);f('Data','Data','date',s.data);f('Hora','Horário','time',s.hora);f('Contato','Contato do cliente','text',s.contato);
 f('Emails','E-mails dos participantes do cliente','text',s.emails,true);f('Link','Link da reunião','text',s.link,true);
 box.append(g);
 /* áreas da sessão */
 const ar=el('div','chips');ar.append(el('span','mute','Áreas: '));
 REV_SETORES.forEach(a=>{const l=el('label','area-chk');const cb=document.createElement('input');cb.type='checkbox';cb.id=sid('Area')+'_'+REV_SIGLA[a];cb.checked=s.areas.includes(a);cb.disabled=a==='Sucesso do Cliente'||trava;
  cb.onchange=()=>{if(cb.checked){s.areas.push(a);s.conf[a]=novaConf(a)}else{s.areas=s.areas.filter(x=>x!==a);delete s.conf[a]}statusAuto(c,it);revLog(c,it,'Áreas da sessão',s.areas.map(x=>REV_SIGLA[x]).join(' + '));refresh()};
  const dot=el('span','dot');dot.style.background=REV_COR[a];l.append(cb,dot,document.createTextNode(a));ar.append(l)});
 box.append(ar);
 box.append(barra45(s));
 /* confirmação por setor */
 const w=el('div','table');w.style.boxShadow='none';const t=document.createElement('table');t.style.minWidth='760px';
 const h=t.createTHead().insertRow();['Setor','Gestor','Posso participar?','Tempo (min)','Sugestão / observação','Material',''].forEach(x=>{const th=document.createElement('th');th.textContent=x;h.append(th)});
 const bd=t.createTBody();
 REV_SETORES.filter(a=>s.areas.includes(a)).forEach(a=>{const x=s.conf[a],row=bd.insertRow();
  const sc=row.insertCell();const dot=el('span','dot');dot.style.background=REV_COR[a];sc.append(dot,el('b',null,' '+a));
  row.insertCell().textContent=gestorDe(c,a);
  const st=row.insertCell();st.append(el('span','pill '+(CONF_PILL[x.st]||'p-gray'),x.pedidoEm||a==='Sucesso do Cliente'?x.st:'Ainda não pedido'));if(semResposta(x))st.append(el('small','warn-t',' '+uteisDesde(x.pedidoEm.slice(0,10))+' dias úteis sem resposta'));
  const mc=row.insertCell();const mi=mkInput(sid('Min')+'_'+REV_SIGLA[a],x.min,'number');mi.min='0';mi.step='5';mi.className='cell-in';mi.style.minWidth='70px';mi.disabled=trava;mi.onchange=()=>{x.min=Number(mi.value)||0;revLog(c,it,'Tempo de '+a,x.min+' min');refresh()};mc.append(mi);
  const sg=row.insertCell();sg.className='wrap-t';sg.textContent=[x.st==='Sugeriu novo horário'?'Sugeriu '+x.sugData+' às '+x.sugHora:'',x.obs].filter(Boolean).join(' · ')||'—';
  row.insertCell().append(a==='Sucesso do Cliente'?el('span','mute','—'):x.pronto?el('span','pill p-green','Pronto'):el('span','mute',x.st==='Confirmado'?'Preparando':'—'));
  const ac=row.insertCell();const ra=el('div','row-actions');
  if(['Indisponível','Sugeriu novo horário'].includes(x.st)&&!trava){
   if(x.st==='Sugeriu novo horário'){const ok=el('button','sm primary','Aceitar sugestão');ok.type='button';ok.id=sid('Aceitar')+'_'+REV_SIGLA[a];ok.onclick=()=>aceitarSugestao(c,r,it,s,a);ra.append(ok)}
   const mt=el('button','sm','Manter horário');mt.type='button';mt.id=sid('Manter')+'_'+REV_SIGLA[a];mt.onclick=()=>{x.st='Aguardando confirmação';x.pedidoEm=nowStamp();x.obs=(x.obs?x.obs+' · ':'')+'Sucesso do Cliente manteve o horário';notify(c,gestorDe(c,a),'O horário da '+revNome(r,it)+' de '+c.name+' foi mantido ('+s.data+' às '+s.hora+'). Confirme ou indique quem vai no seu lugar.','revisao');statusAuto(c,it);revLog(c,it,'Horário mantido',a);refresh()};ra.append(mt);
  }
  if(a!=='Sucesso do Cliente'&&x.pedidoEm){const vv=el('button','sm ghost','Ver como o gestor vê');vv.type='button';vv.onclick=()=>openAvisoRevisao(c,it,s,a);ra.append(vv)}
  ac.append(ra);
 });
 w.append(t);box.append(w);
 /* cronograma */
 const cr=cronograma(s),known=cr.filter(x=>x.ini!=='A definir');
 const cw=el('div','table');cw.style.boxShadow='none';const ct=document.createElement('table');ct.style.minWidth='520px';
 const chh=ct.createTHead().insertRow();['Ordem','Setor','Início','Fim','Tempo','Confirmação'].forEach(x=>{const th=document.createElement('th');th.textContent=x;chh.append(th)});
 const cb=ct.createTBody();cr.forEach((x,i)=>{const row=cb.insertRow();row.insertCell().textContent=String(i+1);row.insertCell().append(el('b',null,x.a));row.insertCell().textContent=x.ini;row.insertCell().textContent=x.fim;row.insertCell().textContent=x.min?x.min+' min':'A definir';row.insertCell().append(el('span','pill '+(CONF_PILL[x.st]||'p-gray'),x.st))});
 cw.append(ct);box.append(el('p','sec-label','Cronograma automático'+(known.length?' · término '+known[known.length-1].fim:'')),cw);
 return box;
}
function barra45(s){
 const b=barraSessao(s),w=el('div','bar45'+(b.passou?' alert':''));
 const track=el('div','bar45-track');const escala=Math.max(b.total,b.dur);
 b.segs.forEach(x=>{if(!x.min)return;const seg=el('span','bar45-seg');seg.style.width=(x.min/escala*100)+'%';seg.style.background=x.cor;seg.title=x.a+': '+x.min+' min';seg.textContent=REV_SIGLA[x.a]+' '+x.min;track.append(seg)});
 if(b.passou){const mk=el('i','bar45-mark');mk.style.left=(b.dur/escala*100)+'%';track.append(mk)}
 w.append(track,el('small',b.passou?'warn-t':'mute',b.total+' de '+b.dur+' min'+(b.passou?': passou do tempo da revisão. Ajuste os minutos com os gestores.':b.total<b.dur?' · sobram '+(b.dur-b.total)+' min':'')));
 return w;
}
function aceitarSugestao(c,r,it,s,a){
 const x=s.conf[a];s.data=x.sugData;s.hora=x.sugHora;it.data=s.data;x.st='Confirmado';x.respEm=nowStamp();
 s.areas.forEach(o=>{const y=s.conf[o];if(o!==a&&o!=='Sucesso do Cliente'&&y.pedidoEm){y.st='Aguardando confirmação';y.pedidoEm=nowStamp();notify(c,gestorDe(c,o),'A '+revNome(r,it)+' de '+c.name+' mudou para '+s.data+' às '+s.hora+' (sugestão do '+REV_SIGLA[a]+'). Confirme de novo.','revisao')}});
 statusAuto(c,it);revLog(c,it,'Sugestão aceita',a+': '+s.data+' às '+s.hora+' · os outros gestores confirmam de novo');refresh();toast('Sugestão aceita. O Radar pediu a confirmação de novo aos outros gestores.');
}
/* resposta do gestor (pop-up e "Minhas confirmações") */
function responderConf(c,it,s,a,tipo,d){
 const x=s.conf[a],r=revOf(c);x.min=Number(d.min)||x.min;x.respEm=nowStamp();x.por=gestorDe(c,a);x.obs=d.obs||'';
 x.st=tipo==='posso'?'Confirmado':tipo==='nao'?'Indisponível':'Sugeriu novo horário';
 if(tipo==='sugerir'){x.sugData=d.data;x.sugHora=d.hora}
 revLog(c,it,'Resposta de '+x.por+' ('+a+')',x.st+(tipo==='sugerir'?': '+x.sugData+' às '+x.sugHora:'')+' · '+x.min+' min');
 notify(c,'Nicole',x.por+' ('+a+') '+(tipo==='posso'?'confirmou':tipo==='nao'?'não pode':'sugeriu '+x.sugData+' às '+x.sugHora+' para')+' a '+revNome(r,it)+' de '+c.name+'.','revisao');
 statusAuto(c,it);refresh();
}
function marcarPronto(c,it,s,a,v){const x=s.conf[a];x.pronto=v;x.prontoEm=v?nowStamp():'';revLog(c,it,v?'Material pronto':'Material reaberto',a+' · '+gestorDe(c,a));refresh()}
/* ---------- registro da revisão ---------- */
function registroBlock(c,r,it,b,id,rev){
 const trava=it.st==='Concluído';
 b.append(el('p','sec-label',rev?'Registro da revisão':'Registro do acompanhamento'));
 const rg=el('div','dd-grid');REG_CAMPOS.forEach(([k,l])=>{const lb=el('label','full',l);const ta=document.createElement('textarea');ta.rows=2;ta.id=id('Reg'+k);ta.dataset.reg=k;ta.value=it.registro[k]||'';ta.disabled=trava;lb.append(ta);rg.append(lb)});b.append(rg);
 if(rev){
  b.append(el('p','sec-label','Cada setor relata como foi o mês'));
  const t=el('div','table');t.style.boxShadow='none';const tb=document.createElement('table');tb.style.minWidth='880px';
  const hr=tb.createTHead().insertRow();['Setor','Documentos recebidos','Acessos','Dificuldades','Pendências','Responsável','Próxima ação'].forEach(x=>{const th=document.createElement('th');th.textContent=x;hr.append(th)});
  const bd=tb.createTBody();
  REV_AREAS.filter(a=>(SVC_AREAS[c.services]||REV_AREAS).includes(a)).forEach(a=>{const row=bd.insertRow();row.insertCell().append(el('b',null,a));
   ['docs','acessos','dific','pend','resp','prox'].forEach(f=>{const i=document.createElement('input');i.value=it.setores[a][f]||'';i.setAttribute('aria-label',a+' · '+f);i.className='cell-in';i.dataset.area=a;i.dataset.f=f;i.disabled=trava;row.insertCell().append(i)})});
  t.append(tb);b.append(t);
 }
 b.append(el('p','sec-label','Avaliação com o cliente'));
 const av=el('div','dd-grid');AVAL.forEach(([k2,l,opts])=>{const lb=el('label',null,l);const s=document.createElement('select');s.dataset.aval=k2;s.id=id('Aval'+k2);s.disabled=trava;[''].concat(opts).forEach(o=>{const op=document.createElement('option');op.value=o;op.textContent=o||'—';s.append(op)});s.value=it.aval[k2]||'';lb.append(s);av.append(lb)});b.append(av);
 b.append(el('p','sec-label','Perfil da empresa (o que a revisão mostrou)'));
 const tags=el('div','chips');PERFIL_TAGS.forEach(t=>{const on=it.perfil.includes(t);const bt=el('button','chip'+(on?' ok':''),t);bt.type='button';bt.disabled=trava;bt.setAttribute('aria-pressed',String(on));bt.onclick=()=>{collect();it.perfil=on?it.perfil.filter(x=>x!==t):it.perfil.concat(t);saveState();reviewView()};tags.append(bt)});b.append(tags);
 const po=el('label',null,'Observações sobre o perfil');po.style.marginTop='8px';const pt=document.createElement('textarea');pt.id=id('PerfilObs');pt.rows=2;pt.value=it.perfilObs;pt.disabled=trava;pt.placeholder='Ex.: holding sem funcionários; sócio responde rápido; documentos chegam pelo WhatsApp';po.append(pt);b.append(po);
 b.append(el('p','sec-label','Ata da '+(rev?'revisão':'conversa')));
 const ar=el('div','inline-form');ar.style.margin='0';
 const la=el('label',null,'Anexar a ata');const fa=document.createElement('input');fa.type='file';fa.id=id('AtaFile');fa.accept='application/pdf,.doc,.docx,text/plain';fa.disabled=trava;la.append(fa);
 const ex=el('button',null,'Resumir ata');ex.id=id('Ata');ex.type='button';ex.disabled=trava;ex.prepend(icon('i-file',14));
 ex.onclick=()=>{collect();it.ata=fa.files&&fa.files[0]?fa.files[0].name:(it.ata||'ata-revisao-'+it.n+'.pdf');it.pontos=JSON.parse(JSON.stringify(ATA_PONTOS));
  const res=Object.entries(PONTOS_LABEL).map(([k2,l])=>l+': '+it.pontos[k2].join('; ')).join(' | ');
  diarioAdd(c,'Revisão','Resumo da ata da '+revNome(r,it)+' (competência '+it.comp+') · '+res,'Ata resumida');
  if(typeof skillRun==='function')skillRun('resumir-ata',c,'Ata '+it.ata+' · '+revNome(r,it),'3 listas separadas e gravadas no Diário');
  revLog(c,it,'Ata resumida pela skill',it.ata);c.hist.push('Ata da '+revNome(r,it)+' resumida e gravada no Diário');saveState();reviewView();diaryView();toast('Ata resumida pela skill (simulação) e gravada no Diário. Revise os pontos.')};
 ar.append(la,ex);if(it.ata)ar.append(el('span','pill p-gray','Ata: '+it.ata));b.append(ar,skillLinha('resumir-ata',c));
 const pg=el('div','grid-3 pontos');
 Object.entries(PONTOS_LABEL).forEach(([k2,l])=>{const lb=el('label',null,l);const ta=document.createElement('textarea');ta.rows=4;ta.id=id('P'+k2);ta.dataset.pontos=k2;ta.disabled=trava;ta.placeholder='Um ponto por linha';ta.value=(it.pontos[k2]||[]).join('\n');lb.append(ta);pg.append(lb)});
 b.append(pg);
 /* critérios do ciclo (1º: acessos e Portal; 2º: um ciclo fechado; 3º: critérios para encerrar ou estender) */
 const crit=REV_CRITERIOS[Math.min(it.n,3)];
 if(crit){it.criterios=it.criterios||{};const f=el('fieldset','cp-checks crit-set');f.append(el('legend',null,'Critérios do '+cicloNome(it)+(it.n>=3?' (base para encerrar ou estender)':'')));
  crit.forEach((t,i)=>{const l=el('label','area-chk');const cb=document.createElement('input');cb.type='checkbox';cb.id=id('Crit'+i);cb.checked=Boolean(it.criterios[t]);cb.disabled=trava;cb.onchange=()=>{it.criterios[t]=cb.checked;revLog(c,it,'Critério '+(cb.checked?'atendido':'reaberto'),t);saveState()};l.append(cb,document.createTextNode(t));f.append(l)});b.append(f)}
 /* ações */
 const ac=el('div','actions');
 const sv=el('button',null,'Salvar registro');sv.id=id('Salvar');sv.type='button';sv.disabled=trava;sv.onclick=()=>{collect();revLog(c,it,'Registro salvo');saveState();toast('Registro salvo.')};
 const real=revRealizada(it);
 const fe=el('button','primary',real?(rev?'Revisão realizada':'Acompanhamento registrado'):rev?'Marcar revisão realizada':'Registrar acompanhamento');fe.id=id('Feita');fe.type='button';fe.disabled=real;
 fe.onclick=()=>{collect();const pend=Boolean(it.registro.compromissos.trim()||it.pontos.operacao.length);
  it.realizadaEm=today();it.data=it.data||it.sugerida;it.st=rev?(pend?'Aguardando pendências pós-revisão':'Revisão realizada'):'Concluído';if(!rev)it.concluidoEm=today();
  const pts=['cliente','operacao','empresa'].filter(x=>it.pontos[x].length).map(x=>PONTOS_LABEL[x]+': '+it.pontos[x].join('; ')).join(' | ');
  const desc=revNome(r,it).replace(/^./,m=>m.toUpperCase())+' (competência '+it.comp+')'+(it.registro.experiencia?' · experiência: '+it.registro.experiencia:'')+(it.perfil.length?' · perfil: '+it.perfil.join(', '):'')+(pts?' · '+pts:'')+(it.registro.compromissos?' · compromissos: '+it.registro.compromissos:'');
  [c,...companies.filter(o=>it.conjunta.includes(o.name))].forEach(o=>diarioAdd(o,'Revisão',desc+(o!==c?' (revisão conjunta com '+c.name+')':''),'Revisão'));
  revLog(c,it,rev?'Revisão realizada':'Acompanhamento registrado',pend?'com pendências pós-revisão':'');c.hist.push(revNome(r,it)+' registrada no Diário');refresh();
  toast(rev?(pend?'Revisão registrada no Diário. Ficou "Aguardando pendências pós-revisão".':'Revisão registrada no Diário.'):'Acompanhamento registrado no Diário. Ciclo concluído.')};
 ac.append(sv,fe);
 if(it.st==='Aguardando pendências pós-revisão'){const po2=el('button',null,'Pendências resolvidas');po2.id=id('PendOk');po2.type='button';po2.onclick=()=>{it.st='Revisão realizada';revLog(c,it,'Pendências pós-revisão resolvidas');refresh()};ac.append(po2)}
 if(rev&&real&&it.st!=='Concluído'){const cc=el('button','primary','Concluir o '+cicloNome(it));cc.id=id('Concluir');cc.type='button';cc.disabled=it.st==='Aguardando pendências pós-revisão';
  if(cc.disabled)cc.title='Resolva as pendências pós-revisão antes.';
  cc.onclick=()=>{it.st='Concluído';it.concluidoEm=today();revLog(c,it,'Ciclo concluído');c.hist.push(cicloNome(it)+' concluído');const k=r.itens.indexOf(it),nx=r.itens[k+1];if(nx)acOpen[c.idx+'_'+(k+1)]=true;refresh();
   toast(nx?cicloNome(it)+' concluído. O '+cicloNome(nx)+' foi liberado.':'Ciclos concluídos: registre a decisão de encerrar ou estender.')};ac.append(cc)}
 b.append(ac);
 function collect(){
  b.querySelectorAll('textarea[data-reg]').forEach(t=>{it.registro[t.dataset.reg]=t.value.trim()});
  b.querySelectorAll('input.cell-in[data-area]').forEach(i=>{it.setores[i.dataset.area][i.dataset.f]=i.value.trim()});
  b.querySelectorAll('select[data-aval]').forEach(s=>{it.aval[s.dataset.aval]=s.value});
  it.perfilObs=pt.value.trim();
  b.querySelectorAll('textarea[data-pontos]').forEach(t=>{it.pontos[t.dataset.pontos]=t.value.split('\n').map(x=>x.trim()).filter(Boolean)});
 }
}
/* obrigações do cliente: a distribuição de lucros vem do módulo Distribuição de Lucros */
function obrigView(c){
 const box=get('acObrig'),o=obrigOf(c);box.replaceChildren();
 box.append(el('span','card-title','Obrigações do cliente'),el('p','mute','Operações verifica se a empresa cumpre o combinado nos prazos. A distribuição de lucros é lida do módulo Distribuição de Lucros (controle mensal por matriz).'+(lucrosOf(c).vinculado?'':' Esta empresa ainda não está vinculada nesse módulo.')));
 const comps=[0,1,2].map(n=>compAdd(firstComp(c),n));
 const w=el('div','table');w.style.boxShadow='none';const t=document.createElement('table');t.style.minWidth='560px';
 const h=t.createTHead().insertRow();['Obrigação','Prazo',...comps.map(x=>'Competência '+x)].forEach(x=>{const th=document.createElement('th');th.textContent=x;h.append(th)});
 const bd=t.createTBody();
 OBRIGACOES.forEach(([k,l,pz])=>{const r=bd.insertRow();r.insertCell().append(el('b',null,l));r.insertCell().textContent=pz;
  comps.forEach(cp=>{const s=document.createElement('select');s.setAttribute('aria-label',l+' · '+cp);['','No prazo','Atrasou','Não informou'].forEach(x=>{const op=document.createElement('option');op.value=x;op.textContent=x||'—';s.append(op)});s.value=o[k][cp]||'';s.className='status-sel '+(s.value==='No prazo'?'s-ok':s.value?'s-late':'s-pend');
   s.onchange=()=>{o[k][cp]=s.value;c.hist.push(l+' · competência '+cp+': '+(s.value||'—'));if(s.value&&s.value!=='No prazo')diarioAdd(c,'Ponto de atenção',l+' · competência '+cp+': '+s.value,'Alerta','Operações');refresh()};r.insertCell().append(s)})});
 w.append(t);box.append(w);
}
/* ---------- decisão depois do 3º ciclo e passagem de bastão ---------- */
get('decision').onchange=()=>{const ext=get('decision').value==='ext';document.querySelectorAll('.extra').forEach(l=>l.hidden=!ext)};
get('saveDecision').onclick=()=>{
 const msg=get('decisionMsg'),c=selected,r=revOf(c);
 if(r.bastao||r.decisao==='Encerrado'){msg.textContent='A decisão já foi registrada: encerrar. Nada foi duplicado.';return}
 if(!r.itens.every(it=>it.st==='Concluído')){msg.textContent='A decisão só fica liberada depois de concluir o '+(r.itens.length>3?'ciclo extra':'3º ciclo')+' ('+revConcluidos(c)+'/'+r.itens.length+' concluídos).';return}
 if(get('decision').value==='end'){r.decisao='Encerrado';c.decisionSaved=true;c.hist.push('Acompanhamento encerrado');diarioAdd(c,'Revisão','Acompanhamento encerrado depois dos ciclos de revisão. Próximo passo: passagem de bastão.','Revisão');refresh();msg.textContent='Acompanhamento encerrado em '+today()+'. Falta a passagem de bastão.';return}
 const re=get('extReason').value.trim(),n=fromISO(get('extNext').value);
 if(!re||!n){msg.textContent='Para estender, registre o motivo, o responsável e a data da próxima revisão.';return}
 const last=r.itens[r.itens.length-1],it=novoCiclo(c,r.itens.length+1,compAdd(last.comp,1),true);it.sugerida=n;it.data=n;
 r.itens.push(it);r.decisao='';r.ext={motivo:re,resp:get('extOwner').value,prox:n};acOpen[c.idx+'_'+(r.itens.length-1)]=true;c.decisionSaved=true;c.hist.push('Acompanhamento estendido: '+re);
 diarioAdd(c,'Revisão','Acompanhamento estendido: '+re+' · responsável: '+get('extOwner').value+' · próxima revisão: '+n,'Revisão');refresh();
 msg.textContent='Ciclo extra criado (competência '+it.comp+'). Motivo: '+re+'. Responsável: '+get('extOwner').value+'. Próxima revisão: '+n+'.';
};
function resumoBastao(c){
 const r=revOf(c),perfil=[...new Set(r.itens.flatMap(it=>it.perfil))],comp=r.itens.map(it=>it.registro.compromissos).filter(Boolean),ult=r.itens[r.itens.length-1];
 return {perfil,compromissos:[...comp,...ult.pontos.empresa],pendencias:ult.pontos.operacao,particularidades:particularidades(c).filter(([,v])=>v&&v!=='—').map(([k,v])=>k+': '+v),
  para:Object.entries(teamOf(c)).flatMap(([a,m])=>[m.sup,m.an].filter(Boolean).map(n=>n+' ('+a+')'))};
}
function bastaoView(c){
 const box=get('acBastao'),r=revOf(c);box.replaceChildren();box.hidden=r.decisao!=='Encerrado'&&!r.bastao;if(box.hidden)return;
 box.append(el('span','card-title','Passagem de bastão'));
 const s=r.bastao&&r.bastao.resumo?r.bastao.resumo:resumoBastao(c);
 const dl=el('dl','fieldlist');[['Perfil da empresa',s.perfil.join(', ')||'—'],['Compromissos em aberto',s.compromissos.join(' · ')||'Nenhum'],['Pendências da operação',s.pendencias.join(' · ')||'Nenhuma'],['Particularidades (vão para o Cadastro)',s.particularidades.join(' · ')||'—'],['Vai para',s.para.join(', ')||'—']]
  .forEach(([k,v])=>dl.append(el('dt',null,k),el('dd',null,v)));box.append(dl);
 if(typeof npsBox==='function')box.append(npsBox(c,'onboarding'));
 if(r.bastao){box.append(el('p','meet-ok','Passagem de bastão feita em '+r.bastao.em+' por '+r.bastao.por+'. A empresa está na carteira ativa e agora é acompanhada no Índice SC (aba Sucesso do Cliente do Cadastro de Clientes). O Diário continua.'));return}
 const b=el('button','primary','Fazer a passagem de bastão');b.id='bastaoOk';b.type='button';
 b.onclick=()=>{r.bastao={em:nowStamp(),por:USUARIO,resumo:s,para:s.para};
  s.para.forEach(p=>notify(c,p.replace(/ \(.*\)$/,''),'Passagem de bastão: '+c.name+' saiu do onboarding e entrou na carteira ativa. Resumo, compromissos e particularidades na ficha.','info'));
  if(typeof gravarParticularidades==='function')gravarParticularidades(c);
  diarioAdd(c,'Revisão','Passagem de bastão: fim do onboarding e entrada na carteira ativa. Perfil: '+(s.perfil.join(', ')||'—')+'. Compromissos: '+(s.compromissos.join('; ')||'nenhum')+'.','Revisão');
  c.hist.push('Passagem de bastão feita: carteira ativa');refresh();toast('Passagem de bastão feita. A empresa entrou na carteira ativa e passa a ser acompanhada no Índice SC.')};
 const a=el('div','actions');a.append(b);box.append(a);
}

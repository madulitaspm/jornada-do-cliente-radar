/* ficha.js · Checklist de Implantação reorganizado em 4 blocos
   1) cabeçalho: responsável, próxima ação + prazo, quem está com a bola, semáforo, modelo e âncora
   2) linha do tempo de 6 marcos, um aberto por vez (os módulos próprios ficam dentro do marco)
   3) checklist enxuto por marco (N/A recolhido e fora do progresso)
   4) histórico e Diário da empresa */
const MARCO_PILL={'Concluído':'p-green','Em andamento':'p-cyan','Atrasado':'p-red','Não iniciado':'p-gray','Não se aplica':'p-gray'};
function fichaView(c){
 const ms=marcosOf(c),cur=marcoAtual(c);
 if(fichaMarco==null)fichaMarco=cur.n;
 /* 1. cabeçalho */
 const rs=get('fichaResumo');rs.replaceChildren();
 const s=saudeOf(c),bola=bolaDe(c),item=(k,v)=>{const d=el('div','fr-item');d.append(el('span',null,k));if(v instanceof Node)d.append(v);else d.append(el('b',null,v));return d};
 const prox=el('div');prox.append(el('b',null,action(c)),el('small','mute','Prazo: '+(cur.done?'—':cur.prazo)+' · marco '+cur.n+' · '+cur.t));
 const bl=el('span','pill '+(bola==='Cliente'?'p-amber':'p-cyan'),bola==='Cliente'?'Aguardando o cliente':'Com a Contplan');bl.title=cur.espera;
 const bw=el('div');bw.append(bl,el('small','mute',' '+(cur.espera||'')));
 const sd=el('div');sd.append(saudeChip(s));if(s&&s.tipo==='onboarding'&&s.motivos.length)sd.append(el('small','mute',' '+s.motivos.map(m=>m.t).join(' · ')));
 if(ehAtiva(c))sd.append(el('small','mute',revOf(c).bastao?' Carteira ativa · acompanhada no Índice SC desde a passagem de bastão ('+revOf(c).bastao.em+')':' Carteira ativa · Índice SC'));
 rs.append(item('Responsável atual',cur.done?resp(c):cur.resp),item('Próxima ação',prox),item('Com quem está a bola',bw),item('Saúde',sd),item('Modelo · âncora',(c.cell==='Outsourcing'?'Operação Outsourcing':'Padrão')+' · '+c.anchor));
 /* 2. linha do tempo */
 const bar=get('marcosBar');bar.replaceChildren();
 ms.forEach(m=>{const b=el('button','mk '+(m.na?'na':m.done?'done':m.st==='Atrasado'?'late':m.n===cur.n?'now':''));b.type='button';b.id='mk_'+m.n;b.setAttribute('aria-pressed',String(fichaMarco===m.n));b.setAttribute('aria-controls','mp'+m.n);
  b.append(el('span','k',m.done?'✓':m.na?'–':String(m.n)),el('b',null,m.t),el('small',null,m.st+(m.prazo&&m.prazo!=='—'&&!m.done&&!m.na?' · '+m.prazo:'')),el('small',null,m.done||m.na?m.resp:'Espera: '+m.espera));
  b.onclick=()=>{fichaMarco=m.n;fichaView(c);get('mp'+m.n).scrollIntoView({block:'nearest'})};bar.append(b)});
 ms.forEach(m=>{const p=get('mp'+m.n);p.hidden=fichaMarco!==m.n;
  const h=get('mph'+m.n);h.replaceChildren();const t=el('div');t.append(el('span','eyebrow','Marco '+m.n+' de 6'),el('h2',null,m.t));
  const meta=el('div','chips');meta.append(el('span','pill '+MARCO_PILL[m.st],m.st),el('span','pill p-gray','Responsável: '+m.resp),el('span','pill p-gray','Prazo: '+m.prazo));if(!m.done&&!m.na)meta.append(el('span','pill '+(m.lado==='Cliente'?'p-amber':'p-cyan'),'Espera: '+m.espera));
  const vf=verComoFazer({1:'Backoffice',2:'Backoffice',3:'Boas-Vindas',4:'Implantação CS',5:'Backoffice',6:'Fechamento'}[m.n]);if(vf)meta.append(vf);
  h.append(t,meta)});
 marco2(c);marco5(c);marco6(c);combinadosResumo(c);
 /* 4. histórico e Diário */
 const fh=get('fichaHist');fh.replaceChildren();fh.append(el('span','card-title','Histórico e Diário da empresa'));
 const g=el('div','grid');
 const h1=el('div');h1.append(el('p','sec-label','Histórico'));const ul=el('ul','hist');[...c.hist].reverse().slice(0,8).forEach(x=>ul.append(el('li',null,x)));if(!c.hist.length)ul.append(el('li','mute','Sem registros ainda.'));h1.append(ul);
 const h2=el('div');h2.append(el('p','sec-label','Diário do Cliente'));const ul2=el('ul','hist');[...(c.diary||[])].reverse().slice(0,4).forEach(d=>ul2.append(el('li',null,d.date+' · '+d.tipo+' · '+(d.autor||'—')+' ('+(d.area||'—')+'): '+d.desc)));if(!(c.diary||[]).length)ul2.append(el('li','mute','Nenhum registro.'));
 h2.append(ul2,btn('Abrir o Diário','sm',null,()=>{selected=c;go('diario',true,'detail')}));
 g.append(h1,h2);fh.append(g);
}
function marco2(c){
 const b=get('m2Body');b.replaceChildren();const card=el('div','card');
 card.append(el('span','card-title','Mapa de Inclusão · status do módulo'),el('p',null,mapLabel(c)+(c.map.sallinNotes?' · Considerações do Sallin: '+c.map.sallinNotes:'')));
 const rota=isDirect(c)?'Smart e filiais: dados sobem em 1 dia e o mapa vai direto para os gestores.':'Agile e Outsourcing: dados em 1 dia → e-mail ao Sallin → considerações → Intranet → gestores e supervisores aprovam.';
 card.append(el('p','mute',rota));
 if(c.prior)card.append(el('p','callout','A Transição de entrada começa em paralelo, durante a espera de 1 dia dos dados do mapa (marco 5).'));
 const a=el('div','actions');a.append(btn('Abrir o Mapa de Inclusão','primary',null,()=>go('mapa',true,'detail')));card.append(a);b.append(card);
}
function marco5(c){
 const b=get('m5Body');b.replaceChildren();const card=el('div','card');
 if(!c.prior){card.append(el('span','card-title','Transição de entrada · Não se aplica'),el('p','mute','A empresa não tem contador anterior. As tarefas de transição ficam como N/A, fora do progresso.'));b.append(card);return}
 const docs=c.docs||[],ok=docs.filter(d=>['Recebido','Conferido'].includes(d.st)).length;
 card.append(el('span','card-title','Transição de entrada · status do processo'),el('p',null,transOf(c)+' · '+ok+'/'+docs.length+' documentos recebidos'+(c.trPrazo?' · prazo combinado com a contabilidade anterior: '+c.trPrazo:' · cobrança diária até a contabilidade anterior informar um prazo')));
 card.append(el('p','mute','Começa durante a espera de 1 dia do Mapa: e-mail de formalização à contabilidade anterior, com a empresa em cópia.'));
 const a=el('div','actions');a.append(btn('Abrir a Transição contábil','primary',null,()=>{trNextType='Entrada';openProcess(c,'Entrada','main')}));card.append(a);b.append(card);
}
function marco6(c){
 const b=get('m6Body');b.replaceChildren();const card=el('div','card'),r=revOf(c),it=cicloAtual(c);
 card.append(el('span','card-title','Acompanhamento e encerramento'),trilhaJornada(c));
 if(!implDone(c))card.append(el('p','mute','Começa depois da implantação. 1ª revisão: competência '+r.itens[0].comp+', entre '+r.itens[0].de+' e '+r.itens[0].ate+'.'));
 else card.append(el('p',null,etapaJornada(c).label+(it?' · '+it.st+' · revisar entre '+it.de+' e '+it.ate:'')+' · próxima ação: '+acaoRevisao(c)));
 const crit=el('div','grid-3 crit');[1,2,3].forEach(n=>{const x=r.itens[n-1],d=el('div','crit-box'+(x&&x.st==='Concluído'?' ok':''));d.append(el('b',null,n+'º ciclo · competência '+(x?x.comp:'—')));const ul=el('ul');REV_CRITERIOS[n].forEach(t=>ul.append(el('li',(x&&x.criterios&&x.criterios[t])?'ok':'',t)));d.append(ul);crit.append(d)});
 card.append(el('p','sec-label','Critérios de cada ciclo'),crit);
 const a=el('div','actions');a.append(btn('Abrir o Acompanhamento','primary',null,()=>abrirAcomp(c)));card.append(a);b.append(card);
}
/* 3 combinados das boas-vindas: o que o cliente espera, quem envia os documentos e as datas das revisões */
function datasRevisoes(c){return revOf(c).itens.slice(0,3).map(it=>it.n+'ª: '+it.de.slice(0,5)+' a '+it.ate.slice(0,5)+'/'+it.ate.slice(6)).join(' · ')}
function combinadosBox(c){
 const cb=c.combinados,w=el('div','combinados');
 if(cb){w.append(el('p','sec-label','3 combinados registrados'),combinadosDl(cb));return w}
 w.append(el('p','sec-label','3 combinados com o cliente'));
 const g=el('div','dd-grid');
 const f=(id,l,v)=>{const lb=el('label','full',l);const i=mkInput(id,v);lb.append(i);g.append(lb)};
 f('cbEspera','O que o cliente espera',crmGet(c,'cadastral','Expectativas').v||'');
 f('cbDocs','Quem é o responsável pelo envio de documentos',(crmGet(c,'contato','Nome').v||''));
 f('cbRev','Datas das revisões (pela competência)',datasRevisoes(c));
 w.append(g);return w;
}
const lerCombinados=c=>({espera:(get('cbEspera')||{}).value?get('cbEspera').value.trim():'',respDocs:(get('cbDocs')||{}).value?get('cbDocs').value.trim():'',revisoes:(get('cbRev')||{}).value?get('cbRev').value.trim():datasRevisoes(c),em:today()});
function combinadosDl(cb){const dl=el('dl','fieldlist');[['O que o cliente espera',cb.espera],['Responsável pelo envio de documentos',cb.respDocs],['Datas das revisões',cb.revisoes]].forEach(([k,v])=>dl.append(el('dt',null,k),el('dd',null,v||'—')));return dl}
function combinadosResumo(c){}

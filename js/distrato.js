/* distrato.js · Cartão de Saída com as duas skills do offboarding (demonstração)
   Skill 1 · Preencher saída: busca no cadastro do Radar, valida na Receita, acha grupo e filiais, Zani, contato do sócio,
             marca a origem de cada campo, aponta divergências e calcula datas e prazos.
   Skill 2 · Gerar distrato: escolhe o modelo pelas regras do guia, gera um distrato por grupo, pré-visualiza em A4,
             confere, guarda cada versão e envia para assinatura (Idea Signer, proposta).
   A skill sugere e a pessoa confirma. Nada vai para assinatura sem confirmação. Tudo fica no log de execução. */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const orgPill=src=>el('span','pill org '+(ORIGEM_CLS[src]||'p-gray'),String(src||'Manual').toUpperCase());
const okIcon=ok=>{const s=el('span','ck '+(ok?'ck-ok':'ck-no'));s.append(icon(ok?'i-check':'i-x',13));return s};
function mkInput(id,val,type){const i=document.createElement('input');i.id=id;if(type)i.type=type;i.value=val||'';return i}
function mkSelect(id,opts,val){const s=document.createElement('select');s.id=id;opts.forEach(o=>{const op=document.createElement('option');if(Array.isArray(o)){op.value=o[0];op.textContent=o[1]}else op.textContent=o;s.append(op)});s.value=val||'';return s}
const fieldLab=(text,cls)=>{const l=el('label',cls);const t=el('span','lab-top');t.append(document.createTextNode(text));l.append(t);return l};

/* ================= aba Dados = Cartão de Saída ================= */
function cartaoSaida(c,cont){
 registroCard(c,cont);
 cartaoCard(c,cont);
 acompCard(c,cont);
 grupoCard(c,cont);
}

/* --- Registro da solicitação: prova a data da solicitação (diferente da data de saída) --- */
function registroCard(c,cont){
 const o=offOf(c),s=o.solicitante,card=el('div','card');
 card.append(el('span','card-title','Registro da solicitação'),el('p','mute','Quem pediu a saída, por onde e quando. Fica no histórico deste cartão e no Diário do Cliente.'));
 const g=el('div','dd-grid');
 const add=(id,l,input,cls)=>{const lab=fieldLab(l,cls);lab.append(input);g.append(lab);return input};
 add('srNome','Quem solicitou',mkInput('srNome',s.nome));
 add('srCargo','Cargo',mkInput('srCargo',s.cargo));
 add('srContato','E-mail ou telefone',mkInput('srContato',s.contato));
 add('srCanal','Por onde foi formalizado',mkSelect('srCanal',[['','Escolha…'],...OFF_CANAIS.map(x=>[x,x])],s.canal));
 add('srData','Data da solicitação',mkInput('srData',toISO(s.data||o.solicitacao),'date'));
 add('srHora','Hora',mkInput('srHora',s.hora,'time'));
 add('srMotivo','Motivo principal',mkSelect('srMotivo',[['','Escolha…'],...OFF_REASONS.map(x=>[x,x])],o.motivo));
 add('srTipo','Tipo de saída',mkSelect('srTipo',OFF_TIPOS,o.tipo));
 const ret=el('div','full dd-grid');ret.style.gridColumn='1/-1';ret.hidden=o.tipo!=='Retirada de um serviço';
 const l1=fieldLab('Serviço retirado');l1.append(mkInput('srServ',o.servRet.servico));const l2=fieldLab('Item da cláusula Primeira do contrato');l2.append(mkInput('srItem',o.servRet.item));ret.append(l1,l2);g.append(ret);
 const ev=fieldLab('Anexo ou evidência (e-mail, print, ata)');const fi=document.createElement('input');fi.type='file';fi.id='srEvid';fi.accept='application/pdf,image/*,.eml,.msg,.txt';ev.append(fi);if(s.evidencia)ev.append(el('small','mute','Anexado: '+s.evidencia));g.append(ev);
 const rl=fieldLab('O que o cliente relatou (vai para a observação do registro do motivo)','full');const ta=document.createElement('textarea');ta.id='srRelato';ta.value=s.relato||'';rl.append(ta);g.append(rl);
 card.append(g);
 g.querySelector('#srTipo').onchange=e=>{ret.hidden=e.target.value!=='Retirada de um serviço'};
 card.append(el('p','mute',s.registradoEm?'Registrado por '+s.registradoPor+' em '+s.registradoEm+' (usuário logado, automático).':'Ainda não registrado. Quem registra e quando entram sozinhos ao salvar.'));
 const sv=el('button','primary','Salvar registro');sv.id='srSave';sv.type='button';
 sv.onclick=()=>{
  const v=id=>card.querySelector('#'+id).value.trim();
  if(!v('srNome')||!v('srCanal')||!v('srData')){toast('Informe quem solicitou, por onde e a data da solicitação.');return}
  const novo=!s.registradoEm,file=fi.files&&fi.files[0]?fi.files[0].name:s.evidencia;
  const antes=JSON.stringify([s,o.motivo,o.tipo,o.solicitacao,o.servRet]);
  Object.assign(s,{nome:v('srNome'),cargo:v('srCargo'),contato:v('srContato'),canal:v('srCanal'),data:fromISO(v('srData')),hora:v('srHora'),evidencia:file,relato:v('srRelato')});
  o.solicitacao=s.data;o.motivo=v('srMotivo');o.tipo=v('srTipo');o.servRet={servico:v('srServ'),item:v('srItem')};
  if(novo){s.registradoPor=USUARIO;s.registradoEm=nowStamp()}
  if(antes===JSON.stringify([s,o.motivo,o.tipo,o.solicitacao,o.servRet])){toast('Nenhuma alteração no registro.');return}
  const det='Solicitado por '+s.nome+(s.cargo?' ('+s.cargo+')':'')+' via '+s.canal+' em '+s.data+(s.hora?' às '+s.hora:'')+(o.motivo?' · motivo: '+o.motivo:'')+(file?' · evidência: '+file:'');
  offLog(c,novo?'Solicitação de saída registrada':'Registro da solicitação atualizado',det,file);
  if(novo){c.diary=c.diary||[];c.diary.push({tipo:'Solicitação de saída',desc:det+(s.relato?'. Relato: '+s.relato:''),date:today(),back:''})}
  if(o.cartao&&o.cartao.confirmadoEm){o.cartao.confirmadoEm='';offLog(c,'Cartão de Saída volta para conferência','O registro da solicitação mudou')}
  refresh();paintOffFicha();toast(novo?'Solicitação registrada. Ficou no histórico e no Diário do Cliente.':'Registro atualizado.');
 };
 const a=el('div','actions');a.append(sv);card.append(a);
 card.append(copyBlock('Registro do motivo (para o sistema: maiúsculas, data com pontos)',registroMotivo(c),'offMotivoTxt'));
 cont.append(card);
}

/* --- Cartão de Saída: Skill 1 --- */
const SK1_PASSOS=['Buscando a empresa no cadastro do Radar (dados do Athenas)','Validando na Receita Federal: situação, razão social, endereço e quadro de sócios','Procurando grupo econômico e filiais','Conferindo se é Smart vinda do Zani','Procurando nos Contatos o e-mail do sócio que assina','Calculando datas, aviso prévio e prazos dos setores'];
function cartaoCard(c,cont){
 const o=offOf(c),k=o.cartao,card=el('div','card cartao');card.id='cartaoCard';card.style.marginTop='14px';
 const head=el('div','cartao-head');const tt=el('div');tt.append(el('span','card-title','Cartão de Saída · dados para o distrato'));
 tt.append(el('p','mute',k?(k.confirmadoEm?'Confirmado em '+k.confirmadoEm+' por '+k.confirmadoPor+'.':'Preenchido pela skill em '+k.rodadoEm+'. Confira, resolva as divergências e confirme.'):'Pesquise só a empresa: a skill busca no Radar, valida na Receita e calcula as datas. A pessoa confere e confirma.'));
 head.append(tt);
 const enviado=Boolean(o.distrato.envio);
 const run=el('button','primary',k?'Rodar a skill de novo':'Preencher com a skill');run.id='sk1Run';run.type='button';run.prepend(icon('i-refresh',15));run.disabled=enviado;
 if(enviado)run.title='O distrato já foi enviado para assinatura.';
 run.onclick=()=>{if(k&&!run.dataset.armed){run.dataset.armed='1';run.textContent='Confirmar: substituir os dados do cartão';toast('Rodar de novo substitui os dados e as edições à mão. Clique de novo para confirmar.');return}rodarSkill1(c)};
 head.append(run);card.append(head,skillLinha('preencher-saida',c));
 const steps=el('ol','sk-steps');steps.id='sk1Steps';steps.hidden=true;steps.setAttribute('aria-live','polite');card.append(steps);
 if(!k){
  const em=el('div','sk-empty');em.append(el('b',null,'O que a skill faz'),el('p','mute','1. Busca a empresa no cadastro do Radar. 2. Valida na Receita a situação, a razão social, o endereço e os sócios. 3. Acha grupo e filiais para marcar quais saem. 4. Confere se é Smart vinda do Zani. 5. Puxa o e-mail do sócio que assina. 6. Calcula datas e prazos.'));
  const man=el('button','sm','Preencher à mão');man.id='sk1Manual';man.type='button';man.onclick=()=>{o.cartao={f:Object.fromEntries(CARTAO_CAMPOS.map(([x])=>[x,''])),org:{},div:[],cand:[],grupoNome:c.group||'',receber:null,saidaOrig:'',rodadoEm:nowStamp(),rodadoPor:USUARIO+' (à mão)',confirmadoEm:'',confirmadoPor:''};o.cartao.f.contrato='Sim';o.cartao.f.zani='Não';offLog(c,'Cartão de Saída aberto para preenchimento à mão');paintOffFicha()};
  const a=el('div','actions');a.append(man);em.append(a);card.append(em);cont.append(card);return;
 }
 const f=k.f;
 /* divergências Radar × Receita */
 if(k.div.length){
  const dv=el('div','div-card');dv.append(el('b',null,'Divergência entre o Radar e a Receita ('+k.div.filter(d=>!d.escolha).length+' a resolver)'),el('p',null,'Escolha qual valor vale antes de confirmar. Se valer o da Receita, fica a pendência "corrigir o cadastro" para Operações.'));
  k.div.forEach(d=>{
   const fs=el('fieldset','div-item');fs.append(el('legend',null,d.label));
   [['radar','Radar',d.radar],['receita','Receita',d.receita]].forEach(([v,src,txt])=>{
    const l=el('label','div-opt'+(d.escolha===v?' on':''));const r=document.createElement('input');r.type='radio';r.name='dv_'+d.k;r.id='dv_'+d.k+'_'+v;r.checked=d.escolha===v;
    r.onchange=()=>escolherDivergencia(c,d,v);l.append(r,orgPill(src),el('span',null,txt||'(vazio)'));fs.append(l)});
   dv.append(fs);
  });
  card.append(dv);
 }
 /* campos, por bloco */
 let bloco='',grid=null;
 CARTAO_CAMPOS.forEach(([key,label,blk,req])=>{
  if(blk!==bloco){bloco=blk;card.append(el('p','sec-label',blk));grid=el('div','dd-grid');card.append(grid)}
  if(blk==='Contrato'&&key!=='contrato'&&f.contrato!=='Sim')return;
  const lab=fieldLab(label,req&&!String(f[key]||'').trim()?'need':null);lab.querySelector('.lab-top').append(orgPill(k.org[key]||'Manual'));
  let inp;
  if(key==='zani'||key==='contrato')inp=mkSelect('ck_'+key,['Sim','Não'],f[key]||'Não');
  else if(key==='inicio')inp=mkInput('ck_inicio',toISO(f.inicio),'date');
  else if(key==='aviso')inp=mkInput('ck_aviso',f.aviso,'number');
  else if(key==='cpf'){
   const w=el('div','cpf-row');const shown=el('span','mono',f.cpf?mascaraCPF(f.cpf):'[falta]');const b=el('button','sm','Alterar');b.type='button';b.id='ck_cpfEdit';
   b.onclick=()=>{const i=mkInput('ck_cpf',f.cpf);i.placeholder='000.000.000-00';i.onchange=()=>setCampo(c,'cpf',i.value.trim());w.replaceChildren(i);i.focus()};
   w.append(shown,b);lab.append(w,el('small','mute','Mascarado na tela; completo só no distrato.'));grid.append(lab);return;
  }
  else inp=mkInput('ck_'+key,f[key]);
  if(key==='aviso')inp.min='0';
  inp.onchange=()=>setCampo(c,key,key==='inicio'?fromISO(inp.value):inp.value.trim());
  lab.append(inp);
  if(key==='email'&&!f.email)lab.append(el('small','warn-t','Sem contato do sócio nos Contatos do Radar: digite o e-mail de quem assina.'));
  if(key==='clausula'&&f.clausula)lab.append(el('small','mute','Já apareceram 3ª item 1, 5ª item 5.1 e 6ª item 6.1: leia a cláusula real.'));
  if(key==='zani'&&f.zani==='Sim')lab.append(el('small','mute','Mesmo distrato da Smart, mas sem aviso prévio: não tem contrato.'));
  grid.append(lab);
 });
 /* datas */
 card.append(el('p','sec-label','Datas'));
 const dg=el('div','dd-grid');
 const ls=fieldLab('Data da solicitação');ls.querySelector('.lab-top').append(orgPill('Manual'));ls.append(el('b',null,o.solicitacao||'[preencha no registro da solicitação]'));dg.append(ls);
 const sd=fieldLab('Data de saída',o.saida?null:'need');sd.querySelector('.lab-top').append(orgPill(o.saida&&o.saida===k.saidaOrig?'Calculado':'Manual'));
 const si=mkInput('of_saida',toISO(o.saida),'date');si.onchange=()=>{o.saida=fromISO(si.value);offLog(c,'Data de saída alterada',o.saida||'sem data');if(k.confirmadoEm){k.confirmadoEm='';offLog(c,'Cartão de Saída volta para conferência','A data de saída mudou')}refresh();paintOffFicha()};sd.append(si);
 const a=avisoInfo(c);
 sd.append(el('small','mute',f.zani==='Sim'?'Smart vinda do Zani: sem contrato, sem aviso prévio. Informe a data combinada.':!a.tem?'Sem contrato: informe a data combinada.':o.motivo==='Inadimplência'?'Inadimplência: o aviso prévio é sempre renunciado.':'Sugerida pela skill: solicitação + '+a.aviso+' dias de aviso. Pode mudar.'));
 dg.append(sd);
 const uc=ultimaComp(o.saida),lu=fieldLab('Última competência da Contplan');lu.querySelector('.lab-top').append(orgPill('Calculado'));
 lu.append(el('b',null,uc.comp?uc.comp+' · processada em '+uc.proc:'—'));
 if(uc.comp)lu.append(el('small','mute',uc.validar?'Saída no meio do mês: confirme a última competência.':'A partir de '+uc.proxima+' a Contplan não responde mais pela empresa, mas em '+uc.proxima+' ainda faz a competência '+uc.comp+'.'));
 if(uc.validar)lu.querySelector('.lab-top').append(el('span','av','A validar'));
 dg.append(lu);card.append(dg);
 if(a.aplica&&a.dias!=null){
  const ai=el('p','callout '+(a.cumprido?'ok-t':''));ai.textContent=(a.cumprido?'Aviso prévio cumprido: ':'Aviso prévio não cumprido: ')+a.dias+' dias entre a solicitação e a saída, para '+a.aviso+' dias no contrato'+(f.clausula?' (cláusula '+f.clausula+')':'')+'.';card.append(ai);
 }
 if(a.multa)card.append(multaBox(c));
 /* grupo e filiais */
 if(k.cand.length){
  card.append(el('p','sec-label','Grupo econômico e filiais encontrados ('+k.cand.length+')'));
  const w=el('div','table');w.style.boxShadow='none';const t=document.createElement('table');t.style.minWidth='620px';
  const h=t.createTHead().insertRow();['Sai?','Tipo','Nome','CNPJ / CPF','Situação','Origem'].forEach(x=>{const th=document.createElement('th');th.textContent=x;h.append(th)});
  const b=t.createTBody();
  k.cand.forEach((m,i)=>{const r=b.insertRow();const cb=document.createElement('input');cb.type='checkbox';cb.id='cand_'+i;cb.checked=m.sai&&!m.baixada;cb.disabled=m.baixada;cb.setAttribute('aria-label','Sai: '+m.nome);
   cb.onchange=()=>{m.sai=cb.checked;if(k.confirmadoEm){k.confirmadoEm='';offLog(c,'Cartão de Saída volta para conferência','Mudou quem sai do grupo')}offLog(c,cb.checked?'Marcada para sair':'Desmarcada da saída',m.nome);paintOffFicha()};
   r.insertCell().append(cb);r.insertCell().append(el('span','pill p-gray',m.tipo.split(' (')[0]));r.insertCell().append(el('b',null,m.nome));r.insertCell().textContent=m.doc;
   r.insertCell().append(m.baixada?el('span','pill p-red','Baixada · fica de fora'):el('span','mute',m.situacao||'—'));r.insertCell().append(orgPill(m.origem))});
  w.append(t);card.append(w,el('p','mute','Um distrato por grupo: quem estiver marcado entra como contratante a), b), c). Filial baixada fica de fora.'));
 }
 /* contas a receber (inadimplência) */
 if(o.motivo==='Inadimplência')card.append(receberBox(c));
 /* prazos */
 const pz=prazosSaida(c);
 if(pz.length){
  card.append(el('p','sec-label','Prazos dos setores (a partir da saída em '+o.saida+')'));
  const w=el('div','table');w.style.boxShadow='none';const t=document.createElement('table');const h=t.createTHead().insertRow();['Setor','Prazo','Dia','Regra'].forEach(x=>{const th=document.createElement('th');th.textContent=x;h.append(th)});
  const b=t.createTBody();pz.forEach(p=>{const r=b.insertRow();r.insertCell().append(el('b',null,p.setor));r.insertCell().textContent=p.d;const dc=r.insertCell();dc.append(p.fds?el('span','pill p-amber','Cai no '+p.dia):el('span',null,p.dia));r.insertCell().textContent=p.obs});
  w.append(t);card.append(w);
  if(pz.some(p=>p.fds))card.append(el('p','warn-t','Há prazo em fim de semana: avise o cliente e os setores.'));
 }
 /* pendências e confirmação */
 const pend=[...(f.email?[]:['E-mail do sócio que assina (para enviar)']),...pendenciasDistrato(c).filter(x=>x!=='Serviço retirado'&&x!=='Item da cláusula Primeira'||o.tipo==='Retirada de um serviço')];
 if(pend.length){const pp=el('div','need-box');pp.append(el('b',null,'Faltam '+pend.length+' dados'),el('span',null,pend.join(' · ')),el('small',null,'Pode confirmar e gerar: no distrato eles saem [entre colchetes] em amarelo, e o envio para assinatura fica bloqueado até preencher.'));card.append(pp)}
 const abertas=k.div.filter(d=>!d.escolha).length;
 const cf=el('button','primary',k.confirmadoEm?'Cartão confirmado':'Confirmar cartão');cf.id='sk1Confirm';cf.type='button';cf.disabled=Boolean(abertas)||Boolean(k.confirmadoEm);
 if(abertas)cf.title='Resolva as divergências antes de confirmar.';
 cf.onclick=()=>confirmarCartao(c);
 const ac=el('div','actions');ac.append(cf);
 if(k.confirmadoEm){const g=el('button',null,'Ir para o distrato');g.id='sk1GoDist';g.type='button';g.onclick=()=>{offSub='distrato';paintOffFicha();window.scrollTo(0,0)};ac.append(g)}
 if(abertas)ac.append(el('span','warn-t',abertas+' divergência(s) sem escolha'));
 card.append(ac);
 if(o.pendCadastro.length){const pc=el('p','callout');pc.textContent='Pendência para Operações: corrigir o cadastro no Radar/Athenas · '+o.pendCadastro.map(p=>p.campo+': '+p.valor).join(' · ');card.append(pc)}
 cont.append(card);
}
async function rodarSkill1(c){
 const o=offOf(c),steps=get('sk1Steps'),btn=get('sk1Run');btn.disabled=true;steps.hidden=false;
 steps.replaceChildren(...SK1_PASSOS.map(t=>el('li','wait',t)));
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 for(const li of steps.children){li.className='run';await sleep(reduce?0:420);li.className='ok';li.prepend(icon('i-check',13))}
 const k=preencherCartao(c);k.saidaOrig=k.saidaCalc?o.saida:'';o.cartao=k;
 const cont={};Object.values(k.org).forEach(s=>cont[s]=(cont[s]||0)+1);
 const n=Object.values(k.f).filter(v=>String(v).trim()).length,baix=k.cand.filter(m=>m.baixada).length;
 const res=n+' campos preenchidos ('+Object.entries(cont).map(([s,v])=>s+' '+v).join(', ')+')'+(k.div.length?' · '+k.div.length+' divergência(s) Radar × Receita':'')+(k.cand.length?' · '+k.cand.length+' do grupo encontrados'+(baix?' ('+baix+' baixada fica de fora)':''):'')+(k.f.zani==='Sim'?' · Smart vinda do Zani':'')+(!k.f.email?' · sem e-mail do sócio nos Contatos':'')+(k.saidaCalc?' · saída sugerida '+o.saida:'');
 skillLog(c,'Preencher saída','Busca: '+c.name+' ('+c.cnpj+')',res);offLog(c,'Skill "Preencher saída" executada',res);
 refresh();paintOffFicha();toast('Skill concluída: '+res+'.');
 const card=get('cartaoCard');if(card)card.scrollIntoView({block:'start'});
}
function setCampo(c,key,val){
 const o=offOf(c),k=o.cartao;if(String(k.f[key]||'')===String(val))return;
 const antes=k.f[key];k.f[key]=val;k.org[key]='Manual';
 offLog(c,'Campo do cartão alterado à mão',(CARTAO_CAMPOS.find(x=>x[0]===key)||[0,key])[1]+': '+(key==='cpf'?mascaraCPF(antes)+' → '+mascaraCPF(val):(antes||'vazio')+' → '+(val||'vazio')));
 if(k.confirmadoEm){k.confirmadoEm='';offLog(c,'Cartão de Saída volta para conferência','Um campo mudou depois da confirmação')}
 refresh();paintOffFicha();
}
function escolherDivergencia(c,d,v){
 const o=offOf(c),k=o.cartao,src=v==='radar'?'Radar':'Receita';d.escolha=v;
 if(d.k==='razao'){k.f.razao=v==='radar'?d.radar:d.receita;k.org.razao=src}
 if(d.k==='end'){const e=v==='radar'?d.radarEnd:d.receitaEnd;ENDERECO_CAMPOS.forEach(x=>{k.f[x]=e[x]||'';k.org[x]=src})}
 o.pendCadastro=o.pendCadastro.filter(p=>p.campo!==d.label);
 if(v==='receita')o.pendCadastro.push({campo:d.label,valor:d.receita,em:nowStamp(),por:USUARIO});
 offLog(c,'Divergência resolvida',d.label+': vale o valor '+(v==='radar'?'do Radar':'da Receita')+(v==='receita'?' · pendência para Operações corrigir o cadastro':''));
 refresh();paintOffFicha();
}
function confirmarCartao(c){
 const o=offOf(c),k=o.cartao;if(k.div.some(d=>!d.escolha)){toast('Resolva as divergências antes de confirmar.');return}
 k.confirmadoEm=nowStamp();k.confirmadoPor=USUARIO;
 const manual=o.grupo.filter(m=>!k.cand.some(x=>x.id===m.id)&&!/^[fg]/.test(m.id));
 o.grupo=[...k.cand.filter(m=>m.sai&&!m.baixada).map(m=>({id:m.id,tipo:m.tipo,nome:m.nome,doc:m.doc,obs:m.origem==='Receita'?'Filial encontrada na Receita':'Do grupo no Radar',end:m.end})),...manual];
 if(o.saida&&!o.etapas.dados)o.etapas.dados={em:nowStamp(),por:USUARIO};
 offLog(c,'Cartão de Saída confirmado',(o.grupo.length?(o.grupo.length+1)+' empresas no distrato do grupo · ':'')+'saída '+(o.saida||'a definir'));
 offAutoStatus(c);refresh();paintOffFicha();toast('Cartão confirmado. A aba Distrato está liberada.'+(o.saida?'':' Falta a data de saída.'));
}
function multaBox(c){
 const o=offOf(c),a=avisoInfo(c),f=cartaoF(c),box=el('div','multa-box');
 box.append(el('b',null,'Multa por aviso prévio não cumprido'),el('p',null,'A cláusula da multa fica no contrato de prestação de serviços'+(f.clausula?' (conferir junto da cláusula '+f.clausula+')':'')+'. Às vezes a Vanessa libera a saída sem multa. O distrato não traz a multa: registre a decisão aqui.'));
 const g=el('div','dd-grid');const l1=fieldLab('Decisão');l1.append(mkSelect('mlDecisao',[['','Escolha…'],['Cobrar conforme o contrato','Cobrar conforme o contrato'],['Liberada pela Vanessa, sem multa','Liberada pela Vanessa, sem multa']],o.multa.decisao));
 const l2=fieldLab('Observação');l2.append(mkInput('mlObs',o.multa.obs));g.append(l1,l2);box.append(g);
 if(o.multa.em)box.append(el('small','mute','Registrado em '+o.multa.em+' por '+o.multa.por+'.'));
 const b=el('button','sm','Registrar decisão');b.id='mlSave';b.type='button';b.onclick=()=>{const d=box.querySelector('#mlDecisao').value;if(!d){toast('Escolha a decisão.');return}
  Object.assign(o.multa,{decisao:d,obs:box.querySelector('#mlObs').value.trim(),em:nowStamp(),por:USUARIO});offLog(c,'Decisão sobre a multa registrada',d+' · '+a.dias+' de '+a.aviso+' dias de aviso');refresh();paintOffFicha();toast('Decisão sobre a multa registrada.')};
 const ac=el('div','actions');ac.style.margin='6px 0 0';ac.append(b);box.append(ac);return box;
}
function receberBox(c){
 const o=offOf(c),k=o.cartao,r=k.receber,box=el('div','multa-box');
 box.append(el('b',null,'Honorários em aberto · relatório de contas a receber'));
 if(!r){box.append(el('p',null,'Inadimplência: o distrato leva os honorários em aberto. Anexe o relatório de contas a receber.'));
  const b=el('button','sm','Buscar o relatório (exemplo)');b.id='rcBuscar';b.type='button';b.onclick=()=>{k.receber={apuracao:today(),itens:[{venc:addDays(today(),-50),valor:1450,liq:1450},{venc:addDays(today(),-20),valor:1450,liq:1450}]};k.org.receber='Contas a receber';offLog(c,'Relatório de contas a receber anexado','2 títulos em aberto (exemplo)');paintOffFicha()};
  const ac=el('div','actions');ac.style.margin='6px 0 0';ac.append(b);box.append(ac);return box}
 const tot=r.itens.reduce((s,x)=>s+x.valor,0),w=el('div','table');w.style.boxShadow='none';const t=document.createElement('table');
 const h=t.createTHead().insertRow();['Vencimento','Valor','Líquido',''].forEach(x=>{const th=document.createElement('th');th.textContent=x;h.append(th)});
 const b=t.createTBody();r.itens.forEach(x=>{const row=b.insertRow();row.insertCell().textContent=x.venc;row.insertCell().append(el('b',null,moeda(x.valor)));row.insertCell().textContent=moeda(x.liq);
  const n=row.insertCell();if(x.valor!==x.liq)n.append(el('span','pill p-amber','Valor ≠ Líquido'));if(o.saida&&parseDate(x.venc)>parseDate(o.saida))n.append(el('span','pill p-red','Vence depois da saída'))});
 const tr=b.insertRow();tr.className='tot';tr.insertCell().append(el('b',null,'Total em aberto'));tr.insertCell().append(el('b',null,moeda(tot)));tr.insertCell();tr.insertCell();
 w.append(t);box.append(orgPill('Contas a receber'),w,el('p',null,'Por extenso: '+porExtensoReais(tot)+'. Apurado até '+r.apuracao+'. O distrato usa a coluna Valor.'));
 if(r.itens.some(x=>x.valor!==x.liq))box.append(el('p','warn-t','Valor e Líquido diferentes em algum título: avise o Sucesso do Cliente.'));
 if(o.saida&&parseDate(r.apuracao)>parseDate(o.saida))box.append(el('p','warn-t','Apuração depois da data de saída (saída retroativa): avise.'));
 return box;
}
/* --- Acompanhamento da rescisão (campos que já existiam no painel) --- */
function acompCard(c,cont){
 const o=offOf(c),card=el('div','card');card.style.marginTop='14px';card.append(el('span','card-title','Acompanhamento da rescisão'));
 const f=el('div','dd-grid');const keys=['atd','status','assinatura','responsavel','validacao','proxima','saidaObs','obs'];
 OFF_FIELDS.filter(x=>keys.includes(x[0])).forEach(([k,l,t])=>{
  const lab=el('label',t==='area'?'full':null,l);let i;
  if(['resp','status','assin'].includes(t)){i=mkSelect('of_'+k,({resp:['Sucesso do Cliente','Operações','Gestão de Sucesso do Cliente'],status:OFF_STATUS,assin:OFF_ASSIN})[t],o[k])}
  else{i=document.createElement(t==='area'?'textarea':'input');i.id='of_'+k;i.value=o[k]||''}
  lab.append(i);f.append(lab);
 });
 card.append(f,el('p','mute','A Vanessa vai em cópia em todas as rescisões.'));
 const sv=el('button','primary','Salvar alterações');sv.id='offSave';sv.type='button';sv.onclick=()=>{
  const ch=[];OFF_FIELDS.filter(x=>keys.includes(x[0])).forEach(([k,l])=>{const v=get('of_'+k).value.trim();if(String(o[k]||'')!==v){ch.push(l);o[k]=v}});
  if(o.assinatura==='Concluído'&&!o.etapas.assinado){o.etapas.assinado={em:nowStamp(),por:USUARIO};offLog(c,'Etapa concluída','Distrato assinado (assinatura marcada como Concluído)')}
  if(ch.length)offLog(c,'Dados atualizados',ch.join(', '));
  offAutoStatus(c);refresh();paintOffFicha();toast(ch.length?'Alterações salvas.':'Nenhuma alteração identificada.');
 };
 const a=el('div','actions');a.append(sv);card.append(a);cont.append(card);
}
/* --- Empresas do grupo nesta saída (lista final, que alimenta o distrato e as transições de saída) --- */
function grupoCard(c,cont){
 const o=offOf(c),gc=el('div','card');gc.style.marginTop='14px';gc.append(el('span','card-title','Empresas do grupo nesta saída ('+o.grupo.length+')'));
 if(o.grupo.length){const w=el('div','table');w.style.boxShadow='none';const t=document.createElement('table');t.style.minWidth='600px';const h=t.createTHead().insertRow();['Tipo','Nome / razão social','CNPJ / CPF','Observação',''].forEach(x=>{const th=document.createElement('th');th.textContent=x;h.append(th)});
  const b=t.createTBody();o.grupo.forEach(m=>{const r=b.insertRow();r.insertCell().append(el('span','pill p-gray',m.tipo));r.insertCell().append(el('b',null,m.nome));r.insertCell().textContent=m.doc;r.insertCell().textContent=m.obs;
   const x=r.insertCell();const rm=el('button','sm danger','Remover');rm.type='button';rm.onclick=()=>{if(!rm.dataset.armed){rm.dataset.armed='1';rm.textContent='Confirmar';return}o.grupo=o.grupo.filter(y=>y.id!==m.id);if(o.cartao)o.cartao.cand.forEach(y=>{if(y.id===m.id)y.sai=false});offLog(c,'Empresa do grupo removida',m.nome);refresh();paintOffFicha()};x.append(rm)});
  w.append(t);gc.append(w)}
 else gc.append(el('p','mute','Nenhuma outra empresa do grupo nesta saída. A skill do cartão procura filiais e empresas do grupo; o que ela não achar entra aqui.'));
 const af=el('div','dd-grid');af.style.marginTop='10px';
 const lt=el('label',null,'Tipo');const st=mkSelect('omTipo',MEMBER_TYPES);lt.append(st);
 const ln=el('label',null,'Nome / razão social');const sn=mkInput('omNome','');ln.append(sn);
 const ld=el('label',null,'CNPJ / CPF');const sd=mkInput('omDoc','');ld.append(sd);
 const lo=el('label','full','Observação');const so=mkInput('omObs','');so.placeholder='Ex.: empregadora da funcionária doméstica do sócio';lo.append(so);
 af.append(lt,ln,ld,lo);gc.append(af);
 const ab=el('button',null,'+ Adicionar ao grupo');ab.id='omAdd';ab.type='button';ab.onclick=()=>{
  const nome=sn.value.trim();if(!nome){toast('Informe o nome.');sn.focus();return}
  o.grupo.push({id:'m'+Date.now().toString(36),tipo:st.value,nome,doc:sd.value.trim(),obs:so.value.trim(),end:null});offLog(c,'Empresa do grupo adicionada',nome);
  if(o.procs&&ensureExitProcs(c))offLog(c,'Transição de saída criada para '+nome);refresh();paintOffFicha();toast('Adicionado ao grupo: '+nome);
 };
 const aa=el('div','actions');aa.append(ab);gc.append(aa);
 gc.append(el('p','callout','Um distrato por grupo: matriz, filiais e empresas do grupo entram como contratantes a), b), c), com uma assinatura só quando o representante é o mesmo. Filiais baixadas ficam de fora. Empregador doméstico: nome e CPF, sem endereço.'));
 cont.append(gc);
}

/* ================= aba Distrato = Skill 2 ================= */
function conferencia(c){
 const o=offOf(c),f=cartaoF(c),a=avisoInfo(c),last=o.distrato.versoes[0];
 const ini=parseDate(f.inicio),sol=parseDate(o.solicitacao),sai=parseDate(o.saida);
 const datasOk=Boolean(sol&&sai&&sol<sai&&(f.contrato!=='Sim'||!ini||ini<sol));
 const pend=last?last.dados.pendencias:[];
 return [
  {t:'Distrato gerado',ok:Boolean(last),det:last?'Versão '+last.v+' · '+last.arquivo+'.pdf':'Gere o distrato.'},
  {t:'Datas coerentes: início do contrato < solicitação < saída',ok:datasOk,det:[f.contrato==='Sim'?f.inicio:'',o.solicitacao,o.saida].filter(Boolean).join(' < ')||'Faltam datas.'},
  {t:'Nenhum campo amarelo sem aviso',ok:Boolean(last)&&!pend.length,det:pend.length?'Na versão '+last.v+': '+pend.join(', ')+'. Preencha no cartão e gere de novo.':''},
  {t:'E-mail do sócio que assina, para o envio',ok:Boolean(f.email),det:f.email||'Sem e-mail nos Contatos: digite no Cartão de Saída.'},
  {t:'Assinaturas e testemunhas inteiras, sem quebra de página',ok:Boolean(last),det:'A pré-visualização nunca quebra o bloco de assinaturas.'},
  {t:'Nenhum dado de outro cliente',ok:Boolean(last),det:'Gerado do modelo com os dados deste cartão; nada é copiado de distratos antigos.'},
  a.multa?{t:'Multa conferida no contrato e decisão da Vanessa registrada',ok:Boolean(o.multa.decisao),det:o.multa.decisao||('Aviso não cumprido ('+a.dias+' de '+a.aviso+' dias). Registre a decisão no cartão.')}:null,
  {t:'Saída validada com a Vanessa',ok:offDone(c,'gestao'),det:offDone(c,'gestao')?'Em '+o.etapas.gestao.em+' por '+o.etapas.gestao.por:'',act:'gestao'},
  {t:'Vi o PDF página por página',ok:Boolean(o.distrato.paginas),manual:true}
 ].filter(Boolean);
}
function distratoTab(c,cont){
 const o=offOf(c),k=o.cartao,d=o.distrato;
 if(!k||!k.confirmadoEm){const card=el('div','card');card.append(el('span','card-title','Distrato'),el('p','mute','A skill de distrato usa o Cartão de Saída preenchido e confirmado. Confirme o cartão na aba Dados.'));
  const b=el('button','primary','Ir para o Cartão de Saída');b.type='button';b.id='dtGoCartao';b.onclick=()=>{offSub='dados';paintOffFicha()};const a=el('div','actions');a.append(b);card.append(a);cont.append(card);return}
 const sug=escolherModelo(c);
 /* 1. Modelo */
 const m=el('div','card');m.append(el('span','card-title','1. Modelo do distrato'));
 const sb=el('div','sug-box');sb.append(el('small',null,'A skill sugere, pelas regras do guia'),el('b',null,sug.k?DIST_MODELOS[sug.k]:'Sem sugestão ainda'),el('p',null,sug.linha));
 if(sug.alerta)sb.append(el('p','warn-t',sug.alerta));m.append(sb);
 if(d.modelo&&sug.k&&d.modelo!==sug.k&&!d.troca)m.append(el('p','warn-t','A sugestão mudou para '+DIST_MODELOS[sug.k]+' desde a confirmação (dados do cartão mudaram). Confira o modelo.'));
 const g=el('div','dd-grid');const l=fieldLab('Modelo');const sel=mkSelect('dtModelo',Object.entries(DIST_MODELOS),d.modelo||sug.k);l.append(sel);g.append(l);
 const lt=fieldLab('Por que trocar o modelo sugerido?');const tr=mkInput('dtTroca',d.troca);lt.append(tr);lt.hidden=sel.value===sug.k;g.append(lt);
 sel.onchange=()=>{lt.hidden=sel.value===sug.k};m.append(g);
 if(d.confirmadoEm)m.append(el('p','mute','Modelo confirmado em '+d.confirmadoEm+': '+DIST_MODELOS[d.modelo]+(d.troca?' · troca: '+d.troca:'')+'.'));
 const mb=el('button','primary',d.confirmadoEm?'Confirmar de novo':'Confirmar modelo');mb.id='dtModeloOk';mb.type='button';mb.disabled=!sel.value;
 mb.onclick=()=>{const v=sel.value;if(!v){toast('Escolha o modelo.');return}const troca=v!==sug.k?tr.value.trim():'';if(v!==sug.k&&!troca){toast('Explique por que trocar o modelo sugerido.');tr.focus();return}
  Object.assign(d,{modelo:v,porque:sug.k===v?sug.linha:'Trocado pela pessoa: '+troca,troca,confirmadoEm:nowStamp()});
  if(!o.etapas.modelo)o.etapas.modelo={em:nowStamp(),por:USUARIO};
  offLog(c,'Modelo do distrato confirmado',DIST_MODELOS[v]+(troca?' (sugerido: '+DIST_MODELOS[sug.k]+'; motivo da troca: '+troca+')':''));refresh();paintOffFicha();toast('Modelo confirmado: '+DIST_MODELOS[v]+'.')};
 const ma=el('div','actions');ma.append(mb);m.append(ma);cont.append(m);
 /* 2. Gerar */
 const gcard=el('div','card');gcard.style.marginTop='14px';gcard.append(el('span','card-title','2. Gerar o distrato'));
 const pend=pendenciasDistrato(c);
 gcard.append(skillLinha('gerar-distrato',c));gcard.append(el('p','mute','Um distrato por grupo, com os dados do cartão. Arquivo: '+nomeArquivo(c)+'.pdf · A4, identidade Contplan, área de assinaturas.'));
 if(pend.length)gcard.append(el('p','warn-t','Vai sair com '+pend.length+' campo(s) [entre colchetes] em amarelo: '+pend.join(', ')+'.'));
 const gb=el('button','primary',d.versoes.length?'Gerar nova versão':'Gerar distrato');gb.id='dtGerar';gb.type='button';gb.disabled=!d.confirmadoEm;gb.prepend(icon('i-file',15));
 if(!d.confirmadoEm)gb.title='Confirme o modelo antes.';
 gb.onclick=()=>gerarDistrato(c);
 const ga=el('div','actions');ga.append(gb);gcard.append(ga);
 if(d.versoes.length){
  const ul=el('div','ver-list');
  d.versoes.forEach(v=>{const r=el('div','area-row');r.style.gridTemplateColumns='minmax(0,1fr) auto';const t=el('div');t.append(el('b',null,'v'+v.v+' · '+v.arquivo+'.pdf'),el('small',null,DIST_MODELOS[v.modelo]+' · '+v.em+' · por '+v.por+(v.dados.pendencias.length?' · '+v.dados.pendencias.length+' campo(s) em amarelo':'')+(d.envio&&d.envio.v===v.v?' · enviada para assinatura':'')));
   const b=el('button','sm','Abrir');b.type='button';b.id='dtOpen_'+v.v;b.onclick=()=>abrirPreview(c,v);r.append(t,b);ul.append(r)});
  gcard.append(el('p','sec-label','Versões guardadas ('+d.versoes.length+')'),ul);
 }
 cont.append(gcard);
 /* 3. Conferência final */
 const cc=el('div','card');cc.style.marginTop='14px';cc.append(el('span','card-title','3. Conferência final (antes de enviar)'));
 const items=conferencia(c),ul=el('ul','conf-list');
 items.forEach(it=>{const li=el('li',it.ok?'ok':'');
  if(it.manual){const cb=document.createElement('input');cb.type='checkbox';cb.id='dtPaginas';cb.checked=it.ok;cb.disabled=!d.versoes.length;cb.onchange=()=>{d.paginas=cb.checked;offLog(c,cb.checked?'Conferência: PDF visto página por página':'Conferência reaberta','Versão '+(d.versoes[0]||{}).v);autoEtapaDistrato(c);refresh();paintOffFicha()};const lb=el('label','cf-check');lb.style.color='inherit';lb.append(cb,el('b',null,it.t));li.append(lb)}
  else{li.append(okIcon(it.ok));const t=el('div');t.append(el('b',null,it.t));if(it.det)t.append(el('small',null,it.det));li.append(t);
   if(it.act==='gestao'&&!it.ok){const b=el('button','sm','Registrar validação da Vanessa');b.id='dtGestao';b.type='button';b.onclick=()=>{o.etapas.gestao={em:nowStamp(),por:USUARIO};offLog(c,'Saída validada com a Vanessa','Condições da saída e do distrato');autoEtapaDistrato(c);refresh();paintOffFicha();toast('Validação da Vanessa registrada.')};li.append(b)}}
  ul.append(li)});
 cc.append(ul,el('p','mute','Sinalize dúvidas antes de enviar: contrato assinado por outra razão social, nome possivelmente errado no Athenas, cartão CNPJ antigo ou razão social com erro de grafia.'));
 cont.append(cc);
 /* 4. Enviar para assinatura */
 const ec=el('div','card');ec.style.marginTop='14px';ec.append(el('span','card-title','4. Enviar para assinatura'));
 const f=cartaoF(c),last=d.versoes[0],falta=items.filter(x=>!x.ok).map(x=>x.t);
 const info=el('div','part-grid');[['Para',f.email||'[e-mail do sócio]'],['Cópia','Vanessa (todas as rescisões)'],['Plataforma','Idea Signer (proposta)'],['Arquivo',last?last.arquivo+'.pdf · v'+last.v:'—']].forEach(([k2,v])=>{const x=el('div','part');x.append(el('span',null,k2),el('b',null,v));info.append(x)});ec.append(info);
 if(d.envio){const dias=daysSince(d.envio.em.slice(0,10));ec.append(el('p','callout '+(o.etapas.assinado?'ok-t':''),o.etapas.assinado?'Distrato assinado. Enviado em '+d.envio.em+' (v'+d.envio.v+').':'Enviado em '+d.envio.em+' para '+d.envio.para+' (v'+d.envio.v+') · aguardando assinatura há '+dias+' dia(s).'))}
 const eb=el('button','primary',d.envio&&last&&d.envio.v!==last.v?'Reenviar a versão '+last.v:'Enviar para assinatura');eb.id='dtEnviar';eb.type='button';
 eb.disabled=Boolean(falta.length)||Boolean(d.envio&&last&&d.envio.v===last.v)||Boolean(o.etapas.assinado);
 eb.onclick=()=>{if(falta.length)return;
  d.envio={em:nowStamp(),para:f.email,cc:'Vanessa',v:last.v};o.assinatura='Aguardando assinatura';
  if(!o.etapas.envio)o.etapas.envio={em:nowStamp(),por:USUARIO};
  if(['Em negociação','Saída confirmada'].includes(o.status)){offLog(c,'Status atualizado automaticamente',o.status+' → Em offboarding');o.status='Em offboarding'}
  offLog(c,'Distrato enviado para assinatura (Idea Signer, simulação)','v'+last.v+' · '+last.arquivo+'.pdf · para '+f.email+' · Vanessa em cópia');
  skillLog(c,'Gerar distrato · envio','Versão '+last.v+' conferida','Enviado para assinatura (Idea Signer, simulação) para '+f.email+', Vanessa em cópia');
  refresh();paintOffFicha();toast('Distrato enviado para assinatura (simulação). Vanessa em cópia.')};
 const ea=el('div','actions');ea.append(eb);
 if(d.envio&&!o.etapas.assinado){const sb2=el('button',null,'Simular: distrato assinado');sb2.id='dtAssinado';sb2.type='button';sb2.onclick=()=>{o.etapas.assinado={em:nowStamp(),por:USUARIO};o.assinatura='Concluído';offLog(c,'Distrato assinado','Retorno do Idea Signer (simulação)');offAutoStatus(c);refresh();paintOffFicha();toast('Distrato assinado. A transição de saída foi criada.')};ea.append(sb2)}
 ec.append(ea);
 if(falta.length&&!o.etapas.assinado)ec.append(el('p','warn-t','Para enviar falta: '+falta.join(' · ')+'.'));
 cont.append(ec);
 /* resumo (o que o guia pede na entrega) */
 cont.append(resumoSkill(c));
 /* log */
 const lg=el('div','card');lg.style.marginTop='14px';lg.append(el('span','card-title','Log de execução das skills ('+o.skillLog.length+')'));
 if(o.skillLog.length){const w=el('div','table');w.style.boxShadow='none';const t=document.createElement('table');t.style.minWidth='640px';const h=t.createTHead().insertRow();['Quando','Quem','Skill','Com que dados','O que gerou'].forEach(x=>{const th=document.createElement('th');th.textContent=x;h.append(th)});
  const b=t.createTBody();o.skillLog.forEach(x=>{const r=b.insertRow();r.insertCell().textContent=x.em;r.insertCell().textContent=x.por;r.insertCell().append(el('b',null,x.skill));const e=r.insertCell();e.className='wrap-t';e.textContent=x.entrada;const g2=r.insertCell();g2.className='wrap-t';g2.textContent=x.resultado});w.append(t);lg.append(w)}
 else lg.append(el('p','mute','Nenhuma execução ainda.'));
 cont.append(lg);
}
function autoEtapaDistrato(c){const o=offOf(c);if(!o.etapas.distrato&&conferencia(c).every(x=>x.ok)){o.etapas.distrato={em:nowStamp(),por:USUARIO};offLog(c,'Etapa concluída','Distrato elaborado e conferido')}}
function gerarDistrato(c){
 const o=offOf(c),d=o.distrato;if(!d.confirmadoEm){toast('Confirme o modelo antes.');return}
 const v={v:(d.versoes[0]?d.versoes[0].v:0)+1,em:nowStamp(),por:USUARIO,modelo:d.modelo,arquivo:nomeArquivo(c),dados:snapshotDistrato(c)};
 d.versoes.unshift(v);d.paginas=false;
 const res='v'+v.v+' · '+DIST_MODELOS[v.modelo]+' · '+v.arquivo+'.pdf · '+v.dados.partes.length+' contratante(s)'+(v.dados.pendencias.length?' · '+v.dados.pendencias.length+' campo(s) em amarelo':'');
 skillLog(c,'Gerar distrato','Cartão confirmado em '+o.cartao.confirmadoEm+' · '+DIST_MODELOS[v.modelo],res);offLog(c,'Skill "Gerar distrato" executada',res);
 refresh();paintOffFicha();abrirPreview(c,v);
}
function resumoSkill(c){
 const o=offOf(c),k=o.cartao,d=o.distrato,f=k.f,card=el('div','card');card.style.marginTop='14px';
 card.append(el('span','card-title','Resumo da skill'),el('p','mute','O que o guia pede na entrega de cada distrato.'));
 const ol=el('ol','resumo');
 const li=(t,...x)=>{const l=el('li');l.append(el('b',null,t));x.forEach(y=>l.append(typeof y==='string'?el('span',null,y):y));ol.append(l)};
 li('Modelo e motivo',(d.modelo?DIST_MODELOS[d.modelo]:'a confirmar')+'. '+(d.porque||escolherModelo(c).linha));
 const cont={};Object.entries(k.org).forEach(([,s])=>cont[s]=(cont[s]||0)+1);
 li('O que foi preenchido e de onde veio',Object.entries(cont).map(([s,n])=>s+': '+n+' campo(s)').join(' · ')+(k.div.length?' · divergências: '+k.div.map(x=>x.label+' → '+(x.escolha==='radar'?'Radar':x.escolha==='receita'?'Receita':'sem escolha')).join(', '):''));
 const pts=[...pendenciasDistrato(c).map(x=>'Falta: '+x)];const a=avisoInfo(c),sug=escolherModelo(c);
 if(sug.alerta)pts.push(sug.alerta);if(a.multa)pts.push('Multa: '+(o.multa.decisao||'conferir no contrato e registrar a decisão da Vanessa'));
 if(o.grupo.length)pts.push('Grupo: conferir o plural no texto e se o representante é o mesmo em todas as empresas');
 if(f.zani==='Sim')pts.push('Smart vinda do Zani: sem contrato, sem aviso prévio');
 if(o.pendCadastro.length)pts.push('Operações: corrigir o cadastro ('+o.pendCadastro.map(p=>p.campo).join(', ')+')');
 pts.push('Texto do guia de 17/11/2026: conferir com o modelo em Word');
 li('Pontos para conferir antes de enviar',pts.join(' · '));
 li('Prazos por setor',prazosSaida(c).map(p=>p.setor+' '+p.d+(p.fds?' ('+p.dia+')':'')).join(' · ')||'Informe a data de saída.');
 const rm=el('pre','mono reg');rm.textContent=registroMotivo(c);li('Registro do motivo',rm);
 li('Arquivo',nomeArquivo(c)+'.pdf'+(d.versoes.length?' · versão '+d.versoes[0].v:' · ainda não gerado'));
 card.append(ol);return card;
}

/* ================= pré-visualização do distrato (A4, identidade Contplan) ================= */
let dpPend=0,dpCur=null;
const T=t=>document.createTextNode(t);
const V=(v,ph)=>{if(v!=null&&String(v).trim()!=='')return el('b',null,String(v));dpPend++;return el('span','pend','['+ph+']')};
function P(cls,...parts){const p=el('p',cls);parts.flat().forEach(x=>p.append(typeof x==='string'?T(x):x));return p}
const H1=t=>el('h1',null,t),H2=t=>el('h2',null,t);
const letra=i=>String.fromCharCode(97+i)+') ';
const endM1=e=>e&&e.rua?[', com sede na ',V(e.rua,'RUA'),', nº ',V(e.num,'NÚMERO'),...(e.compl?[', ',V(e.compl)]:[]),', Bairro ',V(e.bairro,'BAIRRO'),', ',V(e.cidade,'CIDADE'),'/',V(e.uf,'UF'),', CEP ',V(e.cep,'CEP')]:[', com sede na ',V('','ENDEREÇO COMPLETO')];
const qualPF=p=>[V(p.nome,'NOME'),', pessoa física, inscrita no CPF sob nº ',V(p.cpf,'CPF'),', neste ato representada por si'];
const qualM1=p=>p.pf?qualPF(p):[V(p.nome,'RAZÃO SOCIAL'),' CNPJ nº ',V(p.doc,'CNPJ'),...endM1(p.end),', representada por ',V(p.rep,'NOME DO REPRESENTANTE'),', CPF: ',V(p.cpf,'CPF')];
function qual234(p,k,single){
 if(p.pf)return qualPF(p);
 const e=p.end||{},den=single?', doravante denominado CONTRATANTE, ':', ';
 const end=k==='m2'?[V(e.rua?(e.rua+', '+e.num+(e.compl?', '+e.compl:'')):'','ENDEREÇO COMPLETO'),' – ',V(e.bairro,'BAIRRO'),' – ',V(e.cidade,'CIDADE'),' / ',V(e.uf,'UF')]
  :['com sede na ',V(e.rua,'ENDEREÇO'),', n° ',V(e.num,'NÚMERO'),...(e.compl?[', ',V(e.compl)]:[]),', Bairro ',V(e.bairro,'BAIRRO'),' – ',V(e.cidade,'CIDADE'),'/',V(e.uf,'UF')];
 return [V(p.nome,'RAZÃO SOCIAL'),', CNPJ n° ',V(p.doc,'CNPJ'),den,...end,' neste ato representado pelo Sr(a). ',V(p.rep,'NOME DO REPRESENTANTE'),', CPF nº ',V(p.cpf,'CPF'),k==='m2'?' neste ato representada na forma de seu contrato social por seus representantes legais':', neste ato representada na forma de seu contrato social por seus representantes legais'];
}
const contplanM1=()=>P(null,'2. CONTRATADA: '+CONTPLAN.razao+', CNPJ nº '+CONTPLAN.cnpj+', com sede na '+CONTPLAN.rua+', '+CONTPLAN.num+', Bairro '+CONTPLAN.bairro+', '+CONTPLAN.cidade+'/'+CONTPLAN.uf+', CEP '+CONTPLAN.cep+', representada por '+CONTPLAN.assina+', CPF nº '+CONTPLAN.cpf+'.');
function honorarios(s,n,pl){
 const r=s.receber,itens=r?r.itens:[],tot=itens.reduce((a,x)=>a+x.valor,0),nomes=s.partes.map(p=>p.nome).join(', ');
 const out=[P(null,el('b',null,n+'. Dos honorários em aberto.'),' '+(pl?'As CONTRATANTES, ':'A CONTRATANTE, '),V(nomes,'NOME'),(pl?', reconhecem que possuem':', reconhece que possui')+' honorários pendentes de pagamento à CONTRATADA, '+CONTPLAN.razao+', no valor total de ',V(itens.length?moeda(tot):'','TOTAL'),' (',V(itens.length?porExtensoReais(tot):'','POR EXTENSO'),'), conforme relatório de contas a receber apurado até ',V(r&&r.apuracao,'DATA'),', assim discriminados:')];
 const t=el('table','hon');const h=t.createTHead().insertRow();['Vencimento','Valor'].forEach(x=>{const th=document.createElement('th');th.textContent=x;h.append(th)});
 const b=t.createTBody();
 if(itens.length)itens.forEach(x=>{const row=b.insertRow();row.insertCell().textContent=x.venc;row.insertCell().textContent=moeda(x.valor)});
 else{const row=b.insertRow();row.insertCell().append(V('','DD/MM/AAAA'));row.insertCell().append(V('','R$ 0,00'))}
 const tr=b.insertRow();tr.className='tot';tr.insertCell().textContent='Total em aberto';tr.insertCell().append(itens.length?T(moeda(tot)):V('','R$ 0,00'));
 out.push(t,P(null,'A celebração do presente distrato não implica quitação dos honorários acima relacionados, permanecendo '+(pl?'as CONTRATANTES responsáveis':'a CONTRATANTE responsável')+' pelo respectivo pagamento até sua integral liquidação.'));
 return out;
}
function addrBlock(p){const e=p.end||{},d=el('div','addr');d.append(P(null,V(p.nome,'RAZÃO SOCIAL')),P(null,V(p.rep,'NOME DO REPRESENTANTE')),P(null,V(e.rua?e.rua+', '+e.num+(e.compl?', '+e.compl:'')+', '+e.bairro:'','RUA, NÚMERO, COMPLEMENTO, BAIRRO')),P(null,V(e.cidade,'CIDADE'),' / ',V(e.uf,'UF'),', CEP ',V(e.cep,'CEP')));return d}
function addrContplan(){const d=el('div','addr');['Para a '+CONTPLAN.razao,CONTPLAN.controladoria,CONTPLAN.rua+', '+CONTPLAN.num+' - '+CONTPLAN.bairro,CONTPLAN.cidade+'/'+CONTPLAN.uf+', CEP '+CONTPLAN.cep].forEach(t=>d.append(P(null,t)));return d}
/* assinaturas: cliente, Contplan e 2 testemunhas, num bloco que nunca quebra entre páginas */
function assinaturas(s,local,ordem,contplanPrimeiro){
 const box=el('div','sig');box.append(P('sig-local',...local));
 const grid=el('div','sig-grid');
 const bloco=(acima,linhas)=>{const d=el('div','sig-b');if(acima){const a=el('div','sig-above');a.append(acima instanceof Node?acima:T(acima));d.append(a)}const l=el('div','sig-line');linhas.forEach(x=>{const r=el('div');r.append(x instanceof Node?x:T(x));l.append(r)});d.append(l);return d};
 const pj=s.partes.filter(p=>!p.pf),pf=s.partes.filter(p=>p.pf),reps=[...new Set(pj.map(p=>p.rep||''))],pfOutros=pf.filter(p=>!reps.includes(p.nome));
 const cliente=[];
 if(s.partes.length===1&&!pj.length){const p=pf[0];const a=el('b',null,p.nome||'[NOME]');cliente.push(bloco(a,['Contratante',el('span',null,'CPF '+(p.cpf||'[CPF]'))]))}
 else if(s.partes.length===1){const p=pj[0];const linhas=ordem==='m2'?[V(p.rep,'NOME DO REPRESENTANTE'),V(p.cpf,'CPF'),V(p.cargo,'CARGO')]:[V(p.rep,'NOME DO REPRESENTANTE'),V(p.cargo,'CARGO'),V(p.cpf,'CPF')];cliente.push(bloco(V(p.nome,'RAZÃO SOCIAL'),linhas))}
 else if(reps.length===1&&!pfOutros.length){const p=pj[0];cliente.push(bloco(el('span','sig-names',s.partes.map(x=>x.nome).join(' · ')),[V(p.rep,'NOME DO REPRESENTANTE'),V(p.cpf,'CPF'),'Representante legal das contratantes']))}
 else{reps.forEach(r=>{const p=pj.find(x=>x.rep===r);cliente.push(bloco(el('span','sig-names',pj.filter(x=>x.rep===r).map(x=>x.nome).join(' · ')),[V(r,'NOME DO REPRESENTANTE'),V(p.cpf,'CPF'),V(p.cargo,'CARGO')]))});pfOutros.forEach(p=>cliente.push(bloco(el('b',null,p.nome),['Contratante','CPF '+p.cpf])))}
 const cp=bloco(CONTPLAN.razao,[contplanPrimeiro?'Lucas Presa de Lima':CONTPLAN.assina,CONTPLAN.cargo,CONTPLAN.cpf]);
 (contplanPrimeiro?[cp,...cliente]:[...cliente,cp]).forEach(x=>grid.append(x));
 grid.append(bloco('Testemunha 1:',['Nome:','CPF:']),bloco('Testemunha 2:',['Nome:','CPF:']));
 box.append(grid);return box;
}
function docBlocks(s){
 const k=s.modelo,pl=s.partes.length>1,b=[];
 if(k==='m5'){
  const p=s.partes[0];
  b.push(H1('TERMO ADITIVO AO CONTRATO DE PRESTAÇÃO DE SERVIÇO'));
  b.push(P('modelo-txt','[texto do modelo Contplan: qualificação das partes] · ',V(p.nome,'RAZÃO SOCIAL'),', CNPJ ',V(p.doc,'CNPJ'),' e '+CONTPLAN.razao+', CNPJ '+CONTPLAN.cnpj+'.'));
  b.push(P(null,'A partir de ',V(dataExtenso(s.saida),'data'),' fica rescindida a cláusula Primeira – Do objeto, item ',V(s.servRet.item,'x'),' do contrato de prestação de serviços, referente ao ',V(s.servRet.servico,'serviço'),'.'));
  b.push(P(null,'Permanecem inalteradas as demais cláusulas vigentes em nosso contrato original.'));
  b.push(P('modelo-txt','[texto do modelo Contplan: demais cláusulas, local e data]'));
  b.push(assinaturas(s,['Porto Alegre, ',V(dataExtenso(s.saida),'DATA')],'m2',true));
  return b;
 }
 if(['m1','m1i','m1pf'].includes(k)){
  const inad=k==='m1i';
  b.push(H1('TERMO DE DISTRATO E OUTRAS AVENÇAS'));
  b.push(P(null,'Pelo presente instrumento, as partes abaixo qualificadas resolvem, de comum acordo, rescindir o contrato de prestação de serviços anteriormente firmado, nos seguintes termos:'));
  if(!pl)b.push(P(null,s.partes[0].pf?'1. CONTRATANTE: ':'1. CONTRATANTE ',...qualM1(s.partes[0]),'.'));
  else{b.push(P(null,'1. CONTRATANTES:'));s.partes.forEach((p,i)=>b.push(P('item',letra(i),...qualM1(p),i<s.partes.length-1?';':'.')))}
  b.push(contplanM1());
  b.push(H2('3. DISTRATO'),P(null,'3.1. As obrigações pendentes até a data do distrato serão cumpridas conforme o estabelecido entre as partes.'));
  b.push(H2('4. DISPOSIÇÕES GERAIS'));
  b.push(P(null,inad?'4.1. As partes declaram nada mais ter a exigir ou reclamar em relação ao contrato ora rescindido, ressalvados os honorários em aberto descritos na cláusula 4.4.':'4.1. As partes declaram nada mais ter a exigir ou reclamar, renunciando a qualquer direito ou pretensão relacionada ao contrato ora rescindido.'));
  b.push(P(null,'4.2. Eventuais notificações serão realizadas por escrito e enviadas aos endereços informados.'));
  b.push(P(null,'4.3. '+(pl?'As CONTRATANTES se comprometem':'A CONTRATANTE se compromete')+' a fornecer a documentação necessária para a finalização das obrigações acessórias no prazo de '+(inad?'sessenta':'quinze')+' dias, sob pena de exoneração da CONTRATADA de tais responsabilidades.'));
  if(inad)b.push(...honorarios(s,'4.4',pl));
  b.push(P(null,(inad?'4.5':'4.4')+'. As partes elegem o foro da Comarca de Porto Alegre/RS para dirimir eventuais questões decorrentes deste distrato. Firmam o presente instrumento em duas vias de igual teor e forma.'));
  b.push(assinaturas(s,['Porto Alegre, ',V(dataExtenso(s.saida,true),'DIA de MÊS de ANO')],'m1'));
  return b;
 }
 /* Modelos 2, 3 e 4 */
 const termo=k==='m2'?(pl?'Companhias':'Companhia'):(pl?'Contratantes':'Contratante');
 b.push(H1('TERMO DE DISTRATO E OUTRAS AVENÇAS'));
 b.push(P(null,'O presente Termo de Distrato e Outras Avenças (o "Termo de Distrato") é celebrado neste dia ',V(dataExtenso(s.saida),'DATA DE SAÍDA POR EXTENSO'),' entre as seguintes partes:'));
 if(!pl)b.push(P(null,'I. ',...qual234(s.partes[0],k,true),' (doravante referida como "'+termo+'"); e'));
 else{b.push(P(null,'I. CONTRATANTES:'));s.partes.forEach((p,i)=>b.push(P('item',letra(i),...qual234(p,k,false),';')));b.push(P(null,'doravante denominadas CONTRATANTES e referidas em conjunto como "'+termo+'"; e'))}
 b.push(P(null,'II. '+CONTPLAN.razao+', com sede na '+CONTPLAN.rua+', '+CONTPLAN.num+', Bairro '+CONTPLAN.bairro+', na Cidade de Porto Alegre, Estado do Rio Grande do Sul, CEP '+CONTPLAN.cep+', inscrita no CNPJ/MF sob nº '+CONTPLAN.cnpj+', neste ato representada na forma de seu contrato social por seus representantes legais (doravante referida como "Contratada");'));
 b.push(H2('PREÂMBULO'));
 b.push(P(null,'A. CONSIDERANDO QUE as Partes celebraram, em ',V(dataExtenso(s.inicio),'DATA DE INÍCIO DO CONTRATO POR EXTENSO'),', um determinado Contrato de Prestação de Serviço, por meio do qual a'+(pl?'s ':' ')+termo+' contrat'+(pl?'aram':'ou')+' a Contratada para prestar determinados serviços de contabilidade (o "Contrato");'));
 b.push(P(null,'B. CONSIDERANDO QUE, em ',V(dataExtenso(s.solicitacao),'DATA DA COMUNICAÇÃO POR EXTENSO'),', a'+(pl?'s contratantes comunicaram':' contratante comunicou')+' à Contratada sua intenção de rescindir o Contrato, observados os termos e condições previstos no referido instrumento;'));
 if(k==='m2')b.push(P(null,'C. CONSIDERANDO QUE o prazo de aviso prévio previsto na CLÁUSULA ',V(s.clausula,'sexta, item 6.1'),' do contrato firmado, foi cumprido integralmente pelas Partes, desejam encerrar, assim, a sua relação contratual objeto do Contrato;'));
 else b.push(P(null,'C. CONSIDERANDO QUE, conforme ajustado em comum acordo entre as Partes, ambas renunciam ao cumprimento do prazo de aviso prévio previsto na CLÁUSULA ',V(s.clausula,'sexta, item 6.1'),' do contrato firmado, desejando, assim, encerrar a relação contratual objeto do Contrato;'));
 b.push(P(null,'RESOLVEM, PORTANTO, as Partes celebrar o presente Termo de Distrato, de acordo com os termos e condições a seguir dispostos.'));
 b.push(H2('1. DISTRATO'),P(null,'1.1. Por meio do presente Termo de Distrato, e na melhor forma de direito, as Partes resolvem rescindir, com efeito a partir da presente data o Contrato.'));
 b.push(H2('2. DISPOSIÇÕES GERAIS'));
 b.push(P(null,'2.1. As condições estabelecidas neste instrumento correspondem à vontade comum das partes nesta data e substituem quaisquer outras eventualmente avençadas anteriormente sobre o mesmo objeto, prevalecendo sobre qualquer outra declaração de vontade antes manifestada.'));
 b.push(P(null,'2.2. Eventuais notificações sobre descumprimento de obrigações contratuais das Partes deverão ser realizadas por escrito e remetidas através do correio com aviso de recebimento, ou outro meio eletrônico que garanta o recebimento da notificação nos endereços indicados abaixo, devendo as partes informar eventual alteração de endereço também por notificação escrita, sob pena de se considerarem válidas as notificações enviadas.'));
 b.push(P(null,'2.3. Para a entrega das obrigações contratuais pertinente, fica'+(pl?'m obrigadas as CONTRATANTES':' obrigada a CONTRATANTE')+' a fornecer toda a documentação necessária para a realização do trabalho em até '+(k==='m4'?'sessenta':'quinze')+' dias após a data do presente distrato, a fim de garantir a entrega de todas as obrigações acessórias. O não cumprimento deste prazo desobriga a CONTRATADA da entrega destas obrigações.'));
 s.partes.filter(p=>!p.pf).forEach(p=>b.push(addrBlock(p)));b.push(addrContplan());
 if(k==='m4')b.push(...honorarios(s,'2.4',pl));
 b.push(P(null,(k==='m4'?'2.5':'2.4')+'. As Partes elegem o foro da Comarca de Porto Alegre, Estado do Rio Grande do Sul, como sendo o único com competência para conhecer e julgar possíveis litígios com base neste contrato, em detrimento de qualquer outro, por mais privilegiado que se apresente.'));
 b.push(P(null,'Estando as Partes justas e acertadas, firmam o presente instrumento em 2 (duas) vias de igual teor e forma, na presença de 2 (duas) testemunhas abaixo assinadas.'));
 b.push(assinaturas(s,['Porto Alegre, ',V(dataExtenso(s.saida),'DATA DE SAÍDA POR EXTENSO')],'m2'));
 return b;
}
/* paginação: blocos inteiros, folha a folha (o bloco de assinaturas nunca quebra) */
function paginar(blocks,titulo){
 const zoom=get('dpZoom');zoom.style.zoom='';zoom.replaceChildren();
 const nova=()=>{const s=el('div','sheet');const h=el('div','sh-head');h.append(el('span','sh-logo','contplan'),el('span','sh-doc',titulo));
  const body=el('div','sh-body');const ft=el('div','sh-foot');ft.append(el('span',null,CONTPLAN.razao+' · CNPJ '+CONTPLAN.cnpj+' · '+CONTPLAN.rua+', '+CONTPLAN.num+' · '+CONTPLAN.bairro+' · '+CONTPLAN.cidade+'/'+CONTPLAN.uf+' · CEP '+CONTPLAN.cep),el('span','sh-pg'));
  s.append(h,body,ft);zoom.append(s);return body};
 let body=nova();
 blocks.forEach(bl=>{body.append(bl);if(body.scrollHeight>body.clientHeight+1&&body.children.length>1){bl.remove();body=nova();body.append(bl)}});
 const all=[...zoom.querySelectorAll('.sheet')];all.forEach((s,i)=>s.querySelector('.sh-pg').textContent='Página '+(i+1)+' de '+all.length);
 ajustarZoom();return all.length;
}
function ajustarZoom(){const z=get('dpZoom'),s=z.querySelector('.sheet');if(!s)return;z.style.zoom='';const w=s.offsetWidth,avail=get('dpPages').clientWidth-24;z.style.zoom=String(Math.min(1,Math.max(.3,avail/w)))}
window.addEventListener('resize',()=>{if(get('dtPreview').open)ajustarZoom()});
function abrirPreview(c,v){
 dpCur={c,v};const s=v.dados,titulo=s.modelo==='m5'?'Termo aditivo':'Termo de distrato';
 get('dpTitle').textContent=(s.modelo==='m5'?'Termo aditivo':'Distrato')+' · versão '+v.v;
 get('dpSub').textContent=v.arquivo+'.pdf · '+DIST_MODELOS[s.modelo];
 if(!get('dtPreview').open)get('dtPreview').showModal();
 const monta=()=>{dpPend=0;const n=paginar(docBlocks(s),titulo);lado(c,v,n);return n};
 monta();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(get('dtPreview').open&&dpCur&&dpCur.v===v)monta()});
 get('dpPages').scrollTop=0;
}
function lado(c,v,n){
 const s=v.dados,side=get('dpSide');side.replaceChildren();
 side.append(el('h3',null,'Conferência desta versão'));
 const ul=el('ul','dp-checks');
 [[true,n+' página(s) · assinaturas sem quebra'],[!dpPend,dpPend?dpPend+' campo(s) em amarelo: '+s.pendencias.join(', '):'Nenhum campo em amarelo'],[true,s.partes.length+' contratante(s)'+(s.partes.length>1?': um distrato para o grupo':'')]]
  .forEach(([ok,t])=>{const li=el('li');li.append(okIcon(ok),el('span',null,t));ul.append(li)});
 side.append(ul);
 side.append(el('h3',null,'Modelo'),el('p',null,DIST_MODELOS[s.modelo]+'. '+(offOf(c).distrato.porque||'')));
 side.append(el('h3',null,'Contratantes'));const ol=el('ol','dp-partes');s.partes.forEach(p=>ol.append(el('li',null,p.nome+' · '+p.doc+(p.pf?' (pessoa física, sem endereço)':''))));side.append(ol);
 side.append(el('h3',null,'Prazos por setor'),el('p',null,prazosSaida(c).map(p=>p.setor+': '+p.d).join(' · ')||'—'));
 side.append(el('p','dp-warn','Texto dos modelos do guia de 17/11/2026, com os ajustes conhecidos. Confira com o modelo em Word antes de usar.'));
 side.append(el('p','mute','Gerada em '+v.em+' por '+v.por+'. Cada versão fica guardada.'));
}
get('dpClose').onclick=()=>{get('dtPreview').close();dpCur=null};
get('dpPrint').onclick=()=>{
 if(!dpCur)return;const root=get('printRoot');root.replaceChildren(...[...document.querySelectorAll('#dpZoom .sheet')].map(s=>s.cloneNode(true)));
 const titulo=document.title;document.title=dpCur.v.arquivo;document.body.classList.add('printing-doc');
 try{window.print()}catch(e){}
 setTimeout(()=>{document.body.classList.remove('printing-doc');document.title=titulo;root.replaceChildren()},400);
 offLog(dpCur.c,'PDF do distrato baixado','v'+dpCur.v.v+' · '+dpCur.v.arquivo+'.pdf');saveState();
 toast('Na impressão, escolha "Salvar como PDF": o nome do arquivo já vem como '+dpCur.v.arquivo+'. Na página publicada no claude.ai a impressão pode ficar bloqueada; no arquivo local funciona.');
};

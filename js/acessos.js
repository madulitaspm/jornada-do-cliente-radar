/* acessos.js · Treinamento das plataformas + Checklist de Permissões (formulário por link) + página do cliente */

/* =================== Treinamento das plataformas =================== */
function trainingView(){
 const c=selected,t=trainOf(c),box=get('trainBody');if(!box)return;box.replaceChildren();
 const mail=crmGet(c,'contato','E-mail').v;
 /* 1. data e horário */
 const [s1,b1]=wstep(1,'Data e horário do treinamento',t.date?'done':c.welcomeDone||c.date?'now':'');
 if(t.date){
  const ok=el('div','meet-ok');ok.append(icon('i-check',15),document.createTextNode('Treinamento marcado para '+t.date+(t.done?' · realizado':'')));b1.append(ok);
  if(!t.done){const [d,h]=meetToISO(t.date);const r=dateTimeRow('tnReDate','tnReTime',d,h,'tnReschedule','Remarcar',false);r.prepend(el('span','mute','Remarcar: nova data e horário (gera um link de sala novo)'));r.firstChild.style.flexBasis='100%';b1.append(r)}
 }else{
  const w=el('div','meet-warn');w.append(icon('i-clock',15),document.createTextNode(c.welcomeDone?'A agendar · próxima ação: contatar o cliente para marcar o treinamento.':'Costuma ser marcado na reunião de boas-vindas. Se já combinou a data, registre aqui.'));b1.append(w);
  b1.append(dateTimeRow('tnDate','tnTime',toISO('28/11/2026'),'15:00','tnSchedule','Confirmar data e horário',true));
 }
 box.append(s1);
 /* 2. convite por e-mail: data, link da sala e dicas */
 const sent=Boolean(t.inviteSentAt)&&!t.needsResend;
 const [s2,b2]=wstep(2,'Convite enviado ao cliente',sent?'done':t.date?'now':'');
 if(sent){
  const ok=el('div','meet-ok');ok.append(icon('i-mail',15),document.createTextNode('Convite enviado em '+t.inviteSentAt+' para '+t.inviteTo+(t.lembretes?' · '+t.lembretes+' lembrete(s)':'')));b2.append(ok);
  const det=el('details');const sm=document.createElement('summary');sm.textContent='Ver o convite enviado';det.append(sm);det.append(invitePreview(c,t));b2.append(det);
  if(!t.done){const r=el('button','sm','Reenviar convite (lembrete)');r.id='tnRemind';r.type='button';b2.append(r)}
 }else if(t.date){
  if(t.needsResend){const w=el('div','meet-warn');w.append(icon('i-info',15),document.createTextNode('A data mudou. Envie o convite atualizado com o link novo.'));b2.append(w)}
  const f=el('div','inv-form');
  const l1=el('label',null,'Para (e-mail do cliente)');const i1=document.createElement('input');i1.id='tnTo';i1.type='email';i1.value=t.inviteTo||(mail.includes('@')?mail:'');l1.append(i1);
  const l2=el('label',null,'Link da sala do treinamento');const row=el('div','inline-form');row.style.margin='0';const i2=document.createElement('input');i2.id='tnLink';i2.value=t.link;i2.placeholder='Cole o link da sala ou gere um novo';i2.style.flex='1 1 220px';
  const g=el('button','sm','Gerar link novo');g.type='button';g.onclick=()=>{i2.value=roomLink();t.link=i2.value};row.append(i2,g);l2.append(row);
  const l3=el('label',null,'Dicas e observações (vão no convite)');const i3=document.createElement('textarea');i3.id='tnTips';i3.value=t.tips;i3.rows=4;l3.append(i3);
  f.append(l1,l2,l3);b2.append(f);
  const b=el('button','primary','Enviar convite por e-mail');b.id='tnInvite';b.type='button';b2.append(b);
 }else b2.append(el('p','mute','Disponível depois de marcar data e horário.'));
 box.append(s2);
 /* 3. realizado */
 const [s3,b3]=wstep(3,'Treinamento realizado',t.done?'done':sent?'now':'');
 b3.append(el('p','mute','Depois do treinamento, Operações envia o link do Checklist de Permissões.'));
 const d=el('button',t.done?'':'primary',t.done?'Treinamento registrado':'Registrar treinamento realizado');d.id='tnDone';d.type='button';d.disabled=!t.date||t.done;b3.append(d);
 box.append(s3);
 bindTraining(c);
}
function invitePreview(c,t){
 const p=el('div','mail-prev');
 p.append(el('p',null,'Assunto: Treinamento das plataformas Contplan · '+t.date));
 p.append(el('p',null,'Olá! Confirmamos o treinamento das plataformas da '+c.name+' em '+t.date+'.'));
 const a=el('p');a.append(document.createTextNode('Link para entrar no dia: '),el('b','mono',t.link||'—'));p.append(a);
 const tip=el('p');tip.style.whiteSpace='pre-line';tip.textContent=t.tips;p.append(tip);
 return p;
}
function bindTraining(c){
 const t=trainOf(c),on=(id,fn)=>{const b=get(id);if(b)b.onclick=fn};
 on('tnSchedule',()=>{const v=fmtMeet(get('tnDate').value,get('tnTime').value);if(!/\d{2}\/\d{2}\/\d{4}/.test(v)){toast('Informe data e horário.');return}
  t.date=v;if(!t.link)t.link=roomLink();c.hist.push('Treinamento marcado para '+v);refresh()});
 on('tnReschedule',()=>{const v=fmtMeet(get('tnReDate').value,get('tnReTime').value);if(v===t.date){toast('O treinamento já está nessa data e horário.');return}
  const old=t.date;t.date=v;t.link=roomLink();if(t.inviteSentAt)t.needsResend=true;c.hist.push('Treinamento remarcado de '+old+' para '+v+' (link de sala novo)');refresh()});
 on('tnInvite',()=>{
  const to=get('tnTo').value.trim(),link=get('tnLink').value.trim(),tips=get('tnTips').value.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)){toast('Informe um e-mail válido para o convite.');get('tnTo').focus();return}
  if(!/^https?:\/\//.test(link)){toast('Informe o link da sala do treinamento (ou gere um novo).');get('tnLink').focus();return}
  Object.assign(t,{inviteTo:to,link,tips,inviteSentAt:today(),needsResend:false});
  c.hist.push('Convite do treinamento enviado para '+to+' (data, link da sala e dicas)');refresh();toast('Convite do treinamento enviado por e-mail.');
 });
 on('tnRemind',()=>{t.lembretes=(t.lembretes||0)+1;c.hist.push('Lembrete do treinamento reenviado');refresh();toast('Lembrete reenviado com o mesmo link. Nada foi duplicado.')});
 on('tnDone',()=>{t.done=true;c.hist.push('Treinamento das plataformas realizado');refresh();toast('Treinamento registrado. O Checklist de Permissões foi liberado.')});
}

/* =================== Checklist de Permissões (visão interna) =================== */
const ACS_PILL={'Sem link':'p-gray','Link enviado':'p-amber','Link aberto':'p-amber','Recebido':'p-cyan','Em conferência':'p-cyan','Pendente de ajuste':'p-orange','Concluído':'p-green'};
function acsLog(c,t){acsOf(c).hist.unshift(nowStamp()+' · '+t)}
function acsView(){
 const c=selected,a=acsOf(c),t=trainOf(c),body=get('acsBody');if(!body)return;body.replaceChildren();get('acsMsg').textContent='';
 get('acsStatus').replaceChildren(el('span','pill '+(ACS_PILL[a.st]||'p-gray'),a.revogado?'Link revogado':a.st));
 const idx=ACS_FLUXO.indexOf(a.st==='Pendente de ajuste'?'Em conferência':a.st);
 get('acsTrack').replaceChildren(...ACS_FLUXO.map((s,i)=>{const d=el('span','acs-step'+(i<idx||a.st==='Concluído'?' done':i===idx?' now':''),a.st==='Pendente de ajuste'&&s==='Em conferência'?'Pendente de ajuste':s);return d}));
 if(!t.done){body.append(el('p','mute','Libera depois do treinamento realizado.'));return}
 /* quem vai responder + envio do link */
 const resp=a.respondent.email?a.respondent:{name:crmGet(c,'contato','Nome').v||'',email:(crmGet(c,'contato','E-mail').v||'').includes('@')?crmGet(c,'contato','E-mail').v:''};
 if(a.st==='Sem link'||a.revogado){
  const f=el('div','inv-form');
  f.append(el('p','mute','Confirme quem vai preencher o formulário (responsável pela liberação dos acessos). Sugestões do Cartão do Comercial: '+(crmGet(c,'cadastral','Sócios com acesso às plataformas').v||'—')+'.'));
  const row=el('div','grid');row.style.margin='0';
  const l1=el('label',null,'Nome');const i1=document.createElement('input');i1.id='acsName';i1.value=resp.name;l1.append(i1);
  const l2=el('label',null,'E-mail');const i2=document.createElement('input');i2.id='acsEmail';i2.type='email';i2.value=resp.email;l2.append(i2);
  row.append(l1,l2);f.append(row);body.append(f);
  const b=el('button','primary',a.revogado?'Gerar link novo e enviar':'Confirmar e enviar o link por e-mail');b.id='acsSend';b.type='button';body.append(b);
  const pv=el('button','sm','Ver como o cliente recebe');pv.id='acsPreview';pv.type='button';pv.onclick=()=>openClientEmail(c,'Checklist de Permissões');body.append(pv);
 }else{
  const box=el('div','acs-link');
  box.append(el('span','mute','Enviado em '+a.sentAt+' para '+a.respondent.name+' · '+a.respondent.email+(a.lembretes?' · '+a.lembretes+' lembrete(s)':'')));
  const ln=el('code','mono',a.link);box.append(ln);
  const acts=el('div','actions');acts.style.margin='0';
  const cp=el('button','sm','Copiar link');cp.type='button';cp.onclick=()=>copyText(a.link,'Link do formulário copiado.');
  const op=el('button','sm primary','Abrir como cliente');op.id='acsOpenClient';op.type='button';op.onclick=()=>openClientForm(c);
  const em=el('button','sm','Ver o e-mail do cliente');em.id='acsClientMail';em.type='button';em.onclick=()=>openClientEmail(c,'Checklist de Permissões');
  acts.append(cp,op,em);
  if(['Link enviado','Link aberto','Pendente de ajuste'].includes(a.st)){
   const re=el('button','sm','Reenviar e-mail (mesmo link)');re.id='acsRemind';re.type='button';
   re.onclick=()=>{a.lembretes=(a.lembretes||0)+1;acsLog(c,'Link reenviado ao cliente (mesmo link)');refresh();toast('E-mail reenviado com o mesmo link. Nada foi duplicado.')};
   const rv=el('button','sm danger','Revogar link');rv.id='acsRevoke';rv.type='button';
   rv.onclick=()=>{if(!rv.dataset.armed){rv.dataset.armed='1';rv.textContent='Confirmar revogação';setTimeout(()=>{delete rv.dataset.armed;rv.textContent='Revogar link'},5000);return}
    a.revogado=true;a.st='Sem link';acsLog(c,'Link revogado por Operações');refresh();toast('Link revogado. O cliente vê "link encerrado" se tentar abrir.')};
   acts.append(re,rv);
  }
  box.append(acts);body.append(box);
 }
 if(a.openedAt) body.append(alertBox('i-eye','Cliente abriu o link em '+a.openedAt+'.'));
 if(a.st==='Pendente de ajuste') body.append(alertBox('i-pencil','Ajuste pedido ao cliente: '+a.adjust+'. O mesmo link voltou a receber.','warn'));
 /* dados recebidos */
 if(a.receivedAt&&a.users.length){
  body.append(alertBox('i-inbox','Cliente enviou os dados em '+a.receivedAt+' · protocolo '+a.protocol+' · preenchido por '+a.filledBy+'.','ok'));
  body.append(usersTable(a.users));
  const docs=a.users.filter(u=>u.docs).map(u=>u.nome);
  body.append(el('p','mute','Responsável pelo envio de documentos: '+(docs.join(', ')||'—')+'.'));
  /* ações de Operações */
  const acts=el('div','actions');
  if(a.st==='Recebido'){const b=el('button','primary','Iniciar conferência');b.id='acsCheck';b.type='button';b.onclick=()=>{a.st='Em conferência';acsLog(c,'Operações iniciou a conferência');refresh()};acts.append(b)}
  if(a.st==='Em conferência'){
   const adj=el('div','inline-form');adj.style.width='100%';
   const la=el('label',null,'Pedir ajuste ao cliente');la.style.flex='1 1 280px';const ia=document.createElement('input');ia.id='acsAdjust';ia.placeholder='Ex.: falta o telefone da Carla; e-mail do financeiro não confere';la.append(ia);
   const ba=el('button',null,'Pedir ajuste');ba.id='acsAdjustBtn';ba.type='button';
   ba.onclick=()=>{const v=ia.value.trim();if(!v){toast('Escreva o que o cliente precisa ajustar.');ia.focus();return}
    a.st='Pendente de ajuste';a.adjust=v;acsLog(c,'Ajuste pedido ao cliente: '+v);refresh();toast('Pedido de ajuste enviado. O formulário reabriu para o cliente no mesmo link.')};
   adj.append(la,ba);acts.append(adj);
   if(!a.createdAt){const b=el('button','primary','Registrar acessos criados');b.id='acsCreated';b.type='button';
    b.onclick=()=>{a.createdAt=today();a.createdOn=PLATAFORMAS.map(p=>p[0]).filter(p=>a.users.some(u=>u.plat[p])).join(', ');acsLog(c,'Acessos criados em: '+a.createdOn);refresh()};acts.append(b)}
   else acts.append(el('span','pill p-green','Acessos criados em '+a.createdAt+' · '+a.createdOn));
   if(!a.guidedAt){
    /* orientações por e-mail, separadas para cada usuário */
    a.guidedUsers=a.guidedUsers||{};
    const done=()=>{if(a.users.every(u=>a.guidedUsers[u.email])){a.guidedAt=today();a.guidedChannel='E-mail individual para cada usuário';acsLog(c,'Orientações enviadas a todos os usuários (um e-mail por pessoa)')}};
    const box=el('div','guide-list');box.append(el('p','sec-label','Orientações de acesso · um e-mail para cada usuário'));
    a.users.forEach(u=>{const r=el('div','area-row');r.style.gridTemplateColumns='minmax(0,1fr) auto';
     const t=el('div');t.append(el('b',null,u.nome),el('small',null,u.email+' · '+PLATAFORMAS.map(p=>p[0]).filter(p=>u.plat[p]).join(', ')));
     if(a.guidedUsers[u.email])r.append(t,el('span','pill p-green','Enviado em '+a.guidedUsers[u.email]));
     else{const b=el('button','sm','Enviar orientações');b.type='button';b.disabled=!a.createdAt;b.onclick=()=>{a.guidedUsers[u.email]=today();acsLog(c,'Orientações enviadas por e-mail a '+u.nome+' ('+u.email+')');done();refresh()};r.append(t,b)}
     box.append(r)});
    const b=el('button',null,'Enviar a todos (um e-mail por usuário)');b.id='acsGuided';b.type='button';b.disabled=!a.createdAt;
    b.onclick=()=>{a.users.forEach(u=>{if(!a.guidedUsers[u.email]){a.guidedUsers[u.email]=today();acsLog(c,'Orientações enviadas por e-mail a '+u.nome+' ('+u.email+')')}});done();refresh()};
    box.append(b);acts.append(box);
   }else acts.append(el('span','pill p-green','Orientações enviadas em '+a.guidedAt+' · '+a.guidedChannel));
   const done=el('button','primary','Concluir e fechar o link');done.id='acsConclude';done.type='button';done.disabled=!(a.createdAt&&a.guidedAt);
   done.onclick=()=>{a.st='Concluído';a.closedAt=today();const n=criarUsuariosPortal(c);acsLog(c,'Checklist de Permissões concluído; link fechado'+(n?'; '+n+' usuário(s) criados no Portal Cliente':''));refresh();toast('Checklist de Permissões concluído. O link foi fechado e '+n+' usuário(s) foram criados em Usuários Portal Cliente (Auditoria registrada).')};
   acts.append(done);
  }
  if(a.st==='Concluído'){acts.append(el('span','pill p-green','Acessos criados em '+a.createdAt+' ('+a.createdOn+') · Orientações enviadas em '+a.guidedAt+' por '+a.guidedChannel+' · link fechado'));
   const pu=portalOf(c).usuarios;const pb=el('button','sm','Usuários Portal Cliente ('+pu.filter(u=>u.ativo).length+' ativos)');pb.id='acsPortal';pb.type='button';pb.onclick=()=>portalView(c);acts.append(pb)}
  body.append(acts);
 }
 if(a.hist.length){const d=el('details');const sm=document.createElement('summary');sm.textContent='Histórico do Checklist de Permissões';d.append(sm);const ul=el('ul','hist');ul.style.padding='0 15px 14px';a.hist.forEach(h=>ul.append(el('li',null,h)));d.append(ul);body.append(d)}
 const send=get('acsSend');if(send)send.onclick=()=>{
  const n=get('acsName').value.trim(),e=get('acsEmail').value.trim();
  if(!n||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)){toast('Informe nome e um e-mail válido de quem vai responder.');return}
  if(!a.link||a.revogado) a.link='https://contplan.exemplo/acessos/'+Math.random().toString(36).slice(2,12);
  Object.assign(a,{respondent:{name:n,email:e},st:'Link enviado',sentAt:today(),revogado:false});
  acsLog(c,'Link do formulário enviado para '+n+' · '+e);refresh();toast('Link do Checklist de Permissões enviado por e-mail para '+e+'.');
 };
}
function alertBox(ic,text,kind){const d=el('div',kind==='ok'?'meet-ok':kind==='warn'?'meet-warn':'meet-info');d.append(icon(ic,15),document.createTextNode(text));return d}
function usersTable(users){
 const w=el('div','table');w.style.boxShadow='none';w.style.margin='8px 0';
 const t=document.createElement('table');t.style.minWidth='820px';
 const h=t.createTHead().insertRow();['Usuário','Contato','Plataformas','Permissões por área','Empresas','Documentos'].forEach(x=>{const th=document.createElement('th');th.textContent=x;h.append(th)});
 const b=t.createTBody();
 users.forEach(u=>{const r=b.insertRow();
  const c1=r.insertCell();c1.append(el('strong',null,u.nome),el('small',null,u.cargo+(u.obs?' · '+u.obs:'')));
  const c2=r.insertCell();c2.append(el('span',null,u.email),el('small',null,u.tel));
  const c3=r.insertCell();const p=el('div','chips');PLATAFORMAS.forEach(([n])=>{if(u.plat[n])p.append(el('span','pill p-cyan',n))});c3.append(p);
  const c4=r.insertCell();const q=el('div','chips');PERM_AREAS.forEach(a=>{if(u.perm[a])q.append(el('span','pill p-gray',a))});c4.append(q);
  r.insertCell().textContent=(u.empresas||[]).join(', ');
  r.insertCell().append(u.docs?el('span','pill p-green','Responsável pelo envio'):el('span','mute','—'));
 });
 w.append(t);return w;
}

/* =================== Página do cliente (identidade Contplan) =================== */
/* página do cliente (e-mail, Checklist de Permissões e questionário): js/cliente.js */

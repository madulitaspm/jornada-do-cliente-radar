/* modulos.js · ligações da Jornada com módulos que já existem no Radar (sem duplicar dado)
   Skills (Clientes → Skills) · Usuários Portal Cliente (Admin) · Contatos · Grupos Econômicos · Responsável IRPF · Tags e Complexidade
   Particularidades · Distribuição de Lucros · Comunicados & NPS · Processos (POPs) · Churn por competência. */
function openMod(kind,title,meta){get('mdKind').textContent=kind;get('mdTitle').textContent=title;get('mdMeta').textContent=meta||'';const b=get('mdBody');b.replaceChildren();if(!get('modDialog').open)get('modDialog').showModal();return b}
const mtable=(heads,rows,minw)=>{const w=el('div','table');w.style.boxShadow='none';const t=document.createElement('table');if(minw)t.style.minWidth=minw;const h=t.createTHead().insertRow();heads.forEach(x=>{const th=document.createElement('th');th.textContent=x;h.append(th)});const b=t.createTBody();rows.forEach(r=>{const tr=b.insertRow();r.forEach(v=>{const td=tr.insertCell();if(v instanceof Node)td.append(v);else td.textContent=v==null?'—':String(v)})});if(!rows.length){const tr=b.insertRow();const td=tr.insertCell();td.colSpan=heads.length;td.className='mute';td.textContent='Nada ainda.'}w.append(t);return w};

/* ================= Skills (Clientes → Skills) ================= */
let skSetor='',skQ='';
onShow.skills=()=>renderSkills();
function abrirSkills(setor){skSetor=setor||'';go('skills',true,'list')}
function renderSkills(){
 const box=get('skView');box.replaceChildren();
 const bar=el('div','card map-controls');const ch=el('div','chips');
 [['','Todas'],...SKILL_SETORES.map(s=>[s,s])].forEach(([v,t])=>{const b=el('button','chip'+(skSetor===v?' ok':''),t+(v==='Sucesso do Cliente'?' · novo':''));b.type='button';b.setAttribute('aria-pressed',String(skSetor===v));b.onclick=()=>{skSetor=v;renderSkills()};ch.append(b)});
 const s=el('div','search');s.append(icon('i-search',16));const q=document.createElement('input');q.type='search';q.id='skSearch';q.placeholder='Buscar skill';q.value=skQ;s.append(q);q.oninput=()=>{skQ=q.value;paint()};
 const fb=el('div','map-filterbar');fb.append(s);bar.append(ch,fb);box.append(bar);
 const holder=el('div');box.append(holder);
 const paint=()=>{
  const list=SKILLS.filter(k=>(!skSetor||k.setor===skSetor)&&(!skQ||(k.nome+' '+k.desc).toLowerCase().includes(skQ.toLowerCase())));
  const rows=list.map(k=>{const runs=skillRunsDe(k.id),u=runs[0];
   const n=el('div');n.append(el('b',null,k.nome),el('small',null,k.desc+(k.onde?' · roda em: '+k.onde:'')));if(k.novo)n.prepend(el('span','pill p-violet','Proposta'),document.createTextNode(' '));
   const ult=u?el('div'):el('span','mute','Nunca rodou');if(u)ult.append(el('span',null,u.em+' · '+u.c.name),el('small',null,'por '+u.por));
   const st=u?el('span','pill '+(u.erro?'p-red':'p-green'),u.erro?'Erro':'OK'):el('span','pill p-gray','—');
   const ac=el('div','row-actions');const rb=el('button','sm primary','Rodar');rb.type='button';rb.id='skRun_'+k.id;rb.onclick=()=>rodarDoModulo(k);const lb=el('button','sm','Log ('+runs.length+')');lb.type='button';lb.id='skLog_'+k.id;lb.onclick=()=>logSkill(k);ac.append(rb,lb);
   return [n,el('span','pill p-gray',k.setor),ult,st,ac]});
  holder.replaceChildren(mtable(['Skill','Setor','Última execução','Situação',''],rows,'760px'),el('p','mute','Exemplos fictícios de outros setores. O setor Sucesso do Cliente é proposta: as skills da Jornada ficam cadastradas aqui e os botões dentro do Cartão de Saída, da revisão e do questionário rodam a skill deste módulo.'));
 };
 paint();
}
function logSkill(k){
 const b=openMod('Clientes › Skills · log de execução',k.nome,k.setor+' · '+k.desc);
 b.append(mtable(['Quando','Empresa','Quem','Com que dados','Resultado'],skillRunsDe(k.id).map(r=>[r.em,r.c.name,r.por,r.entrada,r.erro?el('span','warn-t','Erro: '+r.erro):r.resultado]),'720px'));
}
function rodarDoModulo(k){
 const b=openMod('Clientes › Skills · rodar',k.nome,k.desc);
 const l=el('label',null,'Empresa');const s=document.createElement('select');s.id='skEmpresa';
 const elig=k.id==='preencher-saida'||k.id==='gerar-distrato'?companies.filter(c=>offOf(c).status):k.id==='resumir-ata'?companies.filter(c=>implDone(c)&&revOf(c).tipo==='revisoes'&&cicloAtual(c)):k.id==='resumir-questionario'?companies.filter(c=>qstAnswered(c)):companies.filter(c=>c.confirmed);
 elig.forEach(c=>{const o=document.createElement('option');o.value=c.idx;o.textContent=c.name;s.append(o)});l.append(s);b.append(l);
 const msg=el('p','mute',k.onde?'Abre a tela onde a skill roda, com a empresa escolhida: o resultado fica lá e no log deste módulo.':'Exemplo: envia o arquivo e recebe o resultado (simulação).');b.append(msg);
 const go2=el('button','primary','Rodar');go2.type='button';go2.id='skGo';go2.onclick=()=>{const c=companies[+s.value];if(!c)return;get('modDialog').close();
  if(k.id==='preencher-saida'){offSub='dados';openOffFicha(c);setTimeout(()=>{const r=get('sk1Run');if(r&&!r.disabled){r.dataset.armed='1';r.click()}},50)}
  else if(k.id==='gerar-distrato'){offSub='distrato';openOffFicha(c)}
  else if(k.id==='resumir-ata'){const it=cicloAtual(c);abrirAcomp(c);setTimeout(()=>{const r=get('rvAta_'+it.n);if(r&&!r.disabled)r.click()},50)}
  else if(k.id==='resumir-questionario'){skillRun(k.id,c,'Respostas do questionário de boas-vindas','Resumo por área para '+(qstOf(c).fwdTo.length||confirmedParticipants(c).length)+' gestores');saveState();toast('Skill rodou: resumo por área pronto para os gestores da reunião.');renderSkills()}
  else{skillRun(k.id,c,'arquivo-exemplo','Processado (simulação)');saveState();toast('Skill "'+k.nome+'" rodou para '+c.name+' (simulação).');renderSkills()}};
 const a=el('div','actions');a.append(go2);b.append(a);
}
function skillLinha(id,c){const k=SKILLS.find(x=>x.id===id),u=(c.skillRuns||[]).find(r=>r.id===id),p=el('p','sk-line');p.append(icon('i-sliders',14),document.createTextNode(' Skill do módulo Clientes → Skills: '+k.nome+(u?' · última execução '+u.em+(u.erro?' (erro)':''):' · ainda não rodou')+' · '));
 const a=el('button','link-btn','Abrir no módulo Skills');a.type='button';a.onclick=()=>abrirSkills('Sucesso do Cliente');p.append(a);return p}

/* ================= Cadastro de Clientes: contatos, grupo, IRPF, tags, complexidade, particularidades e Distribuição de Lucros ================= */
function cadastroRadarStep(c,b){
 const k=cadRadarOf(c),ct=contatosOf(c),lu=lucrosOf(c);
 if(!c.confirmed){b.append(el('p','mute','Disponível depois do Confirmar no Radar: os dados do Cartão do Comercial vão para o Cadastro de Clientes sem redigitar.'));return}
 const ul=el('ul','mod-list');
 const li=(ok,t,det,btns)=>{const l=el('li',ok?'ok':'');l.append(okIcon(ok));const d=el('div');d.append(el('b',null,t));if(det)d.append(el('small',null,det));l.append(d);(btns||[]).forEach(x=>l.append(x));ul.append(l)};
 const nCt=contatosCompletos(c);
 li(nCt===CONTATO_AREAS.length,'Contatos por área completos (aba Contatos)',nCt+'/'+CONTATO_AREAS.length+' áreas com e-mail · vieram do Cartão do Comercial'+(nCt<CONTATO_AREAS.length?' · faltam '+CONTATO_AREAS.filter(a=>!ct[a].email).join(', '):''),[btn('Abrir Contatos','sm','cadContatos',()=>contatosView(c))]);
 li(Boolean(k.grupo)||!c.group,'Grupo econômico',c.group?(k.grupo?k.grupo.nome+' · '+k.grupo.acao:'a vincular'):'Sem grupo no cartão');
 const irpf=crmGet(c,'cadastral','IRPF dos sócios pela Contplan').v||'';
 li(Boolean(k.irpf)||!/^Sim/i.test(irpf),'Responsável IRPF',/^Sim/i.test(irpf)?(k.irpf?'Registro criado ('+k.irpf.desc+')':'a criar'):'O cartão diz que o IRPF dos sócios não é pela Contplan');
 li(lu.vinculado&&lu.contaSocios,'Distribuição de Lucros: sócios e Conta Sócios vinculados',lu.vinculado?'Vinculado em '+lu.em+' · o lembrete do dia 5 lê este módulo':'A empresa ainda não está no controle mensal',lu.vinculado?[]:[btn('Vincular sócios e Conta Sócios','sm primary','cadLucros',()=>{Object.assign(lu,{vinculado:true,contaSocios:true,em:today()});c.hist.push('Empresa vinculada na Distribuição de Lucros (sócios e Conta Sócios)');refresh();toast('Empresa vinculada na Distribuição de Lucros.')})]);
 const sug=sugestaoComplexidade(c),aplic=Boolean(k.complexidade);
 li(aplic,'Tags e complexidade (sugestão a partir do cartão)',(aplic?'Aplicadas: ':'Sugeridas: ')+'tags '+(aplic?k.tags:sugestaoTags(c)).join(', ')+' · complexidade '+COMPLEX_AREAS.map(a=>a+' '+(aplic?k.complexidade:sug)[a]).join(', '),aplic?[]:[btn('Aplicar sugestão','sm','cadTags',()=>{k.tags=sugestaoTags(c);k.complexidade=sug;c.hist.push('Tags e complexidade aplicadas no Cadastro de Clientes');refresh();toast('Tags e complexidade aplicadas (a regra da complexidade é a validar).')})]);
 li(Boolean(k.particularidades),'Particularidades',k.particularidades?'Gravadas em '+k.particularidades.em+' ('+k.particularidades.itens.length+')':'Vão para a aba Particularidades na passagem de bastão, a partir do Cartão do Comercial');
 b.append(ul);
}
function contatosView(c){
 const ct=contatosOf(c),b=openMod('Cadastro de Clientes › Contatos','Contatos por área · '+c.name,'Responsáveis por área da empresa. Vieram do Cartão do Comercial no Confirmar no Radar; a skill de saída lê o e-mail do sócio daqui.');
 const g=el('div','dd-grid');
 CONTATO_AREAS.forEach(a=>{const lb=el('label','full');lb.append(el('b',null,a));const r=el('div','inline-form');r.style.margin='0';
  [['nome','Nome'],['email','E-mail'],['tel','Telefone']].forEach(([f,l])=>{const x=el('label',null,l);const i=mkInput('ct_'+a.slice(0,3)+'_'+f,ct[a][f],f==='email'?'email':'text');i.onchange=()=>{ct[a][f]=i.value.trim();c.hist.push('Contato '+a+' atualizado na aba Contatos');saveState();cadView()};x.append(i);r.append(x)});
  if(!ct[a].email)lb.append(el('small','warn-t','Sem contato nesta área'));lb.append(r);g.append(lb)});
 b.append(g,el('p','mute','Pendências da aba Contatos: empresas sem contato completo aparecem lá para a campanha de atualização.'));
}
/* ================= Usuários Portal Cliente (Admin) ================= */
function criarUsuariosPortal(c){
 const a=acsOf(c),p=portalOf(c);if(p.usuarios.length)return 0;
 a.users.forEach(u=>p.usuarios.push({nome:u.nome,email:u.email,modulos:[...PLATAFORMAS.map(([x])=>x).filter(x=>u.plat[x]),...PERM_AREAS.filter(x=>u.perm[x])],ativo:true,criadoEm:today()}));
 p.auditoria.unshift({em:nowStamp(),evento:'Usuários criados pelo Checklist de Permissões ('+a.users.length+') · protocolo '+a.protocol,por:USUARIO});
 return a.users.length;
}
function inativarPortal(c){const p=portalOf(c);let n=0;p.usuarios.forEach(u=>{if(u.ativo){u.ativo=false;u.inativadoEm=today();n++}});if(n)p.auditoria.unshift({em:nowStamp(),evento:n+' usuário(s) inativado(s) pela saída da empresa',por:USUARIO});return n}
function portalView(c){
 const p=portalOf(c),b=openMod('Admin › Usuários Portal Cliente','Usuários · '+c.name,'Abas Usuários, Acessos e Auditoria do Radar. O Checklist de Permissões termina criando os usuários aqui.');
 b.append(el('p','sec-label','Usuários e módulos liberados'),mtable(['Nome','E-mail','Módulos','Situação','Desde'],p.usuarios.map(u=>[u.nome,u.email,u.modulos.join(', '),el('span','pill '+(u.ativo?'p-green':'p-gray'),u.ativo?'Ativo':'Inativo'),u.ativo?u.criadoEm:u.inativadoEm]),'640px'));
 b.append(el('p','sec-label','Auditoria'),mtable(['Quando','Evento','Quem'],p.auditoria.map(x=>[x.em,x.evento,x.por]),'560px'));
}
/* ================= Comunicados & NPS ================= */
function npsBox(c,tipo){
 const n=npsOf(c),r=n[tipo],box=el('div','nps-box');
 box.append(el('b',null,tipo==='onboarding'?'Pesquisa de satisfação do onboarding (Comunicados & NPS)':'Pesquisa de saída (Comunicados & NPS)'));
 if(!r){box.append(el('p','mute',tipo==='onboarding'?'Vai ao cliente na passagem de bastão, pelo módulo Pesquisas NPS.':'Vai ao cliente quando a saída fica concluída.'));
  box.append(btn('Enviar a pesquisa NPS','sm','nps_'+tipo,()=>{n[tipo]={enviadoEm:today(),nota:null};c.hist.push('Pesquisa NPS de '+(tipo==='onboarding'?'onboarding':'saída')+' enviada');refresh();if(!get('offFicha').hidden)paintOffFicha();toast('Pesquisa enviada pelo módulo Comunicados & NPS (simulação).')}));return box}
 if(r.nota==null){box.append(el('p','mute','Enviada em '+r.enviadoEm+' · aguardando resposta.'),btn('Simular resposta do cliente','sm','npsSim_'+tipo,()=>{Object.assign(r,tipo==='onboarding'?{nota:9,comentario:'Implantação organizada; a equipe respondeu rápido.'}:{nota:6,comentario:'Atendimento bom, mas o custo pesou.'});r.respondidoEm=today();diarioAdd(c,'Evidência','NPS '+(tipo==='onboarding'?'do onboarding':'da saída')+': nota '+r.nota+' · '+r.comentario,'NPS');refresh();if(!get('offFicha').hidden)paintOffFicha()}));return box}
 box.append(el('p',null,'Nota '+r.nota+' · '+r.comentario+' (respondida em '+r.respondidoEm+')'));return box;
}
/* ================= Processos (POPs): "Ver como fazer" ================= */
function verComoFazer(chave){
 const p=POPS[chave];if(!p)return null;
 const b=el('button','link-btn','Ver como fazer');b.type='button';b.onclick=e=>{e.preventDefault();e.stopPropagation();
  const body=openMod('Processos › '+p[0],p[1],'Trecho do POP ligado a esta etapa. Dono do POP e revisão periódica: ver Especificação.');
  const ol=el('ol','pop-steps');p[2].forEach(x=>ol.append(el('li',null,x)));body.append(ol,el('p','mute','Na demonstração, o texto resume o processo de Operações e o guia do distrato. No Radar, o botão abre o POP publicado no módulo Processos.'))};
 return b;
}
/* ================= Churn: entradas e saídas por competência ================= */
function churnCard(){
 const card=el('div','card');card.style.marginTop='14px';card.append(el('span','card-title','Entradas e saídas por competência (aba Churn)'),el('p','mute','Entrada conta na competência de entrada; saída conta na última competência da Contplan (quem sai em 30/11 conta em 11/2026). O motivo vem padronizado do Cartão de Saída.'));
 const comps=[];for(let k=-5;k<=2;k++){const d=new Date(TODAY0().getFullYear(),TODAY0().getMonth()+k,1);comps.push(String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear())}
 const sai=companies.filter(c=>{const o=offOf(c);return o.saida&&['Saída confirmada','Em offboarding','Em transição contábil','Concluído'].includes(o.status)&&o.tipo!=='Retirada de um serviço'});
 const rows=comps.slice().reverse().map(cp=>{const ent=companies.filter(c=>!c.antigo&&firstComp(c)===cp),out=sai.filter(c=>ultimaComp(offOf(c).saida).comp===cp);
  const quem=el('small',null,out.map(c=>c.name+' ('+(MOTIVO_CURTO[offOf(c).motivo]||'SEM MOTIVO')+(ultimaComp(offOf(c).saida).validar?', a validar':'')+')').join(' · ')||'—');
  return [el('b',null,cp),String(ent.length),String(out.length),el('span','pill '+(ent.length-out.length<0?'p-red':'p-green'),(ent.length-out.length>0?'+':'')+(ent.length-out.length)),quem]});
 card.append(mtable(['Competência','Entradas','Saídas','Saldo','Quem saiu (motivo)'],rows,'640px'));
 return card;
}

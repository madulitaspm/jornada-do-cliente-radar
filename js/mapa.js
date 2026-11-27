/* mapa.js · Mapa de Inclusão: lista, painel de Aceites (lateral) e ficha "Revisar mapa" */
const mapSectionData=[
 ['Cadastro','Código, matriz ou filial, CNPJ, inscrições, endereço, grupo, responsável pelo IRPF e cadastro no Tareffa.'],
 ['Contatos do Cliente','Contatos por área, com cargo, telefone e e-mail.'],
 ['Tributação','Regimes federal, estadual e municipal e critério de apuração.'],
 ['Filiais','Estabelecimentos vinculados à matriz.'],
 ['Informações do Cliente','Serviços contratados, ERP, funcionários, competência de início e demais parâmetros.'],
 ['Certidões e Situação Fiscal','Certidões sincronizadas e referência à situação fiscal.'],
 ['Observações','Fatos relevantes. Uma observação que exige providência vira demanda no Suporte.'],
 ['Questionário do Cliente','Respostas recebidas pelo link de onboarding.']
];
/* [campo, origem]; origem: athenas | radar | lista | quest | manual */
const fieldGroups=[
 [['Código do cliente','radar'],['Tipo de estabelecimento','athenas'],['CNPJ','athenas'],['Inscrição Estadual','athenas'],['Inscrição Municipal','athenas'],['Endereço','athenas'],['CEP','athenas'],['Cidade / UF','athenas'],['Inscrição Estadual em outros estados','manual'],['Grupo econômico','radar'],['Responsável IRPF','radar'],['Indicação','manual'],['Participantes da reunião','manual'],['Cadastrado no Tareffa','radar']],
 [['Diretoria / Sócio','radar'],['Financeiro','radar'],['Fiscal','radar'],['Contábil','radar'],['RH / Pessoal','radar'],['Societário','radar'],['Quem entra neste mapa','radar']],
 [['Federal','athenas'],['Estadual','lista'],['Municipal','lista'],['Regime de apuração','lista']],
 [['A empresa possui filiais?','lista'],['Estabelecimentos vinculados','athenas']],
 [['Serviços contratados','radar'],['ERP','quest'],['Nº de funcionários','quest'],['Tem 13º normal?','lista'],['Empresa constituída pela Contplan?','lista'],['Prazo de entrega do balancete','lista'],['Responsabilidade DCTFWeb','lista'],['Competência de início','manual'],['Terá Book?','lista'],['Expectativas do cliente','quest']],
 [['Certidões sincronizadas','athenas'],['Relatório de situação fiscal','athenas']],
 [['Observações','manual'],['Demandas para as áreas','manual']],
 [['Respostas do questionário','quest']]
];
const ORIGIN_LABEL={athenas:'Athenas',radar:'Radar',lista:'Lista',quest:'Questionário',manual:'Manual'};
const editableMapFields=new Set(['Inscrição Estadual em outros estados','Indicação','Participantes da reunião','Estadual','Municipal','Regime de apuração','A empresa possui filiais?','Empresa constituída pela Contplan?','Responsabilidade DCTFWeb','Competência de início','Terá Book?','Observações','Prazo de entrega do balancete','Tem 13º normal?']);
let mapDirty=false;

function showMapDetail(visible){get('mapIndex').hidden=visible;get('mapDetail').hidden=!visible}
onShow.mapa=mode=>{showMapDetail(mode==='detail'&&selected.confirmed);if(mode==='detail'&&!selected.confirmed)toast(selected.name+' ainda não foi confirmada no Radar, por isso não aparece no Mapa.')};

/* ---------- lista ---------- */
function mapIndex(){
 const query=get('mapSearch').value.trim().toLowerCase();
 const status=get('mapFilter').value;
 const confirmed=companies.filter(c=>c.confirmed);
 const counters=[[confirmed.length,'empresas','violet'],[confirmed.filter(c=>c.map.accept).length,'liberadas','ok'],[confirmed.filter(c=>c.map.pub&&!c.map.accept&&c.cell).length,'aguardando aceite','wait'],[confirmed.filter(c=>!c.cell).length,'sem célula','na']];
 get('mapStats').replaceChildren(...counters.map(([n,l,d])=>{const s=el('span','counter');s.append(el('span','dot '+d),el('b',null,String(n)),document.createTextNode(' '+l));return s}));
 const digits=query.replace(/\D/g,'');
 const matches=companies.filter(c=>(c.confirmed||!get('mapConfirmed').checked)
  &&(!status||(status==='Sem célula'?!c.cell:status===mapStatus(c)))
  &&(c.name.toLowerCase().includes(query)||c.cnpj.includes(query)||(digits.length>2&&c.cnpj.replace(/\D/g,'').includes(digits))))
  .sort((a,b)=>(a===TEST?-1:b===TEST?1:0)||sortKey(b.entry).localeCompare(sortKey(a.entry)));
 get('mapRows').replaceChildren(...matches.map(c=>{
  const tr=document.createElement('tr');
  const name=tr.insertCell();const co=el('div','co-cell');const ic=el('span','co-icon');ic.append(icon('i-building',19));
  const t=el('div');t.append(el('strong',null,c.name),el('span','cnpj',c.cnpj));co.append(ic,t);name.append(co);
  tr.insertCell().append(cellPill(c));
  tr.insertCell().append(el('span','pill '+(c.services==='Todos'?'p-svc':'p-amber'),c.services));
  tr.insertCell().textContent=c.entry||'-';
  const passed=mapPassed(c.map).length;
  const pc=tr.insertCell();const pw=el('div','prog');pw.setAttribute('aria-label',passed+' de '+mapAreas.length+' grupos aprovados');
  const trk=el('div','track');const f=document.createElement('i');f.style.width=(passed/mapAreas.length*100)+'%';trk.append(f);pw.append(trk,el('b',null,passed+'/'+mapAreas.length));pc.append(pw);
  const st=mapStatus(c);const sp=el('span','pill '+(st==='Liberada'?'p-green':st==='Aguardando'?'p-amber':'p-gray'));sp.append(icon(st==='Liberada'?'i-check':'i-clock',13),document.createTextNode(st==='Rascunho'?'Em preparação':st));
  if(!c.confirmed){sp.replaceChildren(document.createTextNode('Não confirmada'))}
  tr.insertCell().append(sp);
  const cell=tr.insertCell();const w=el('div','row-actions');
  const a=el('button','btn-orange','Aceites');a.disabled=!c.confirmed;a.onclick=()=>{selected=c;refresh();openMapAccept()};
  const r=el('button','pill-btn','Revisar mapa');r.append(icon('i-right',14));r.disabled=!c.confirmed;r.onclick=()=>{selected=c;mapDirty=false;refresh();showMapDetail(true);window.scrollTo(0,0);get('mapBack').focus()};
  w.append(a,r);cell.append(w);
  return tr;
 }));
 if(!matches.length){const tr=get('mapRows').insertRow();const cell=tr.insertCell();cell.colSpan=7;cell.className='mute';cell.textContent='Nenhuma empresa para os filtros escolhidos.'}
}
get('mapSearch').oninput=mapIndex;
get('mapConfirmed').onchange=mapIndex;
get('mapFilter').onchange=mapIndex;

/* ---------- painel de Aceites ---------- */
function openMapAccept(){paintMapAccept();get('mapAcceptMsg').textContent='';if(!get('mapAcceptDialog').open)get('mapAcceptDialog').showModal()}
function approveSector(c,area,who){
 const m=c.map;
 if(!m.pub){get('mapAcceptMsg').textContent=!mapReady(c)?'O aceite começa depois da validação do Sallin e da publicação da versão.':'Publique a versão do mapa antes dos aceites.';return false}
 if(m.partial.includes(area)) return false;
 m.partial=[...m.partial,area];m.approvedBy[area]=who;
 m.history.unshift(nowStamp()+' · Aceite de '+area+' por '+who);
 releaseIfComplete(c);return true;
}
function releaseIfComplete(c){
 const m=c.map;
 m.accept=m.partial.length===mapAreas.length;if(m.accept&&!c.mapAcceptedAt)c.mapAcceptedAt=today();
 if(m.accept&&!m.notified){m.notified=true;notify(c,'Todos os colaboradores','Chegada de empresa nova: '+c.name+' ('+cellOf(c)+'). O Mapa de Inclusão aprovado está disponível.','mapa');m.history.unshift(nowStamp()+' · Versão '+m.version+' liberada a todos · notificação "Chegada de empresa nova" enviada');toast('Mapa liberado. Notificação "Chegada de empresa nova" enviada uma única vez.')}
}
function paintMapAccept(){
 const c=selected,m=c.map,passed=mapPassed(m);
 get('mapAcceptTitle').textContent=c.name;
 get('mapAcceptCompany').textContent=c.cnpj+' · '+(m.pub?'Versão '+m.version+' liberada em '+m.pubDate+' por '+m.pubBy:'Versão '+m.version+' em preparação')+' · Entrada em '+(c.entry||'—');
 get('mapAcceptBar').style.width=(passed.length/mapAreas.length*100)+'%';
 get('mapAcceptCount').textContent=passed.length+'/'+mapAreas.length+' grupos';
 const cl=get('mapAcceptCell');cl.replaceChildren(document.createTextNode('Célula '),cellPill(c));
 get('mapAcceptLabel').textContent='Aceite por setor · '+passed.length+'/'+mapAreas.length;
 get('mapAcceptList').replaceChildren(...SECTORS.map(s=>{
  const ok=passed.includes(s.n);
  const box=el('div','acc-sector'+(ok?' ok':''));
  const top=el('div','top');if(ok)top.append(icon('i-check',16));
  top.append(el('strong',null,sectorLabel(s,c)));
  top.append(s.cellBound?(c.cell?el('span','pill cell-'+c.cell.toLowerCase(),c.cell):el('span','pill cell-none','Sem célula')):el('span','pill p-dark','todas as células'));
  top.append(el('span','count',(ok?1:0)+'/'+s.ap.length+' aprovaram'));
  const chips=el('div','chips');
  s.ap.forEach(name=>{
   const did=m.approvedBy[s.n]===name;
   const b=el('button','chip'+(did?' ok':''));b.type='button';
   if(did)b.append(icon('i-check',12));b.append(document.createTextNode(name));
   b.title=ok?'Setor já aprovado':'Simular aceite de '+name;b.setAttribute('aria-label',(did?'Aprovado por ':ok?'':'Simular aceite de ')+name+' · '+sectorLabel(s,c));
   b.disabled=ok;
   b.onclick=()=>{if(approveSector(c,s.n,name)){render();companyView();paintMapAccept();saveState()}else paintMapAccept()};
   chips.append(b);
  });
  box.append(top,chips);return box;
 }));
}
get('mapAcceptJump').onclick=openMapAccept;
get('mapOpenFromDialog').onclick=()=>{get('mapAcceptDialog').close();mapDirty=false;go('mapa',true,'detail');mapView();get('mapBack').focus()};

/* Grupos */
get('mapGroupsBtn').onclick=()=>{
 get('mapGroupsList').replaceChildren(...SECTORS.map(s=>{
  const b=el('div','acc-sector');const t=el('div','top');t.append(el('strong',null,s.n),s.cellBound?el('span','pill p-green','por célula'):el('span','pill p-dark','todas as células'),el('span','count',s.ap.length+' aprovadores'));
  const ch=el('div','chips');s.ap.forEach(a=>ch.append(el('span','chip',a)));b.append(t,ch);return b;
 }));
 get('mapGroupsDialog').showModal();
};

/* ---------- ficha Revisar mapa ---------- */
function setDirty(v){
 mapDirty=v;const s=get('mapSaved');s.classList.toggle('dirty',v);
 s.replaceChildren(icon(v?'i-pencil':'i-check',14),document.createTextNode(v?' Alterações não salvas':' Tudo salvo'));
 get('mapDraft').disabled=!v;
}
get('mapDraft').onclick=()=>{
 const m=selected.map;
 m.draft=Object.fromEntries([...get('mapSections').querySelectorAll('[data-map-field]')].map(input=>[input.dataset.mapField,input.value]));
 m.history.unshift(nowStamp()+' · Rascunho salvo por Operações');
 setDirty(false);mapView();get('mapMsg').textContent='Rascunho salvo.';saveState();
};
get('mapExport').onclick=()=>{try{window.print()}catch(e){}toast('Exportar PDF abre a impressão do navegador. Na página publicada no claude.ai a impressão fica bloqueada; no arquivo local funciona.')};
get('mapBack').onclick=()=>{showMapDetail(false);mapIndex();get('mapSearch').focus()};

function fieldValue(c,name){
 const m=c.map;
 if(m.draft&&name in m.draft) return m.draft[name];
 const d={'Código do cliente':c.code,'CNPJ':c.cnpj,'Tipo de estabelecimento':c.route==='Filial'?'Filial':'Matriz','Grupo econômico':c.group||'Sem grupo',
  'Competência de início':c.entry?c.entry.slice(3):'','Serviços contratados':SERVICES_LABEL[c.services]||c.services,'Certidões sincronizadas':c.confirmed?'CND federal · CND estadual':'',
  'Respostas do questionário':'Aguardando resposta do cliente','Endereço':'Rua das Flores, 100 · Centro','CEP':'90000-000','Cidade / UF':'Porto Alegre / RS',
  'Federal':['Simples Nacional','Lucro Presumido','Lucro Real'][c.idx%3],'Diretoria / Sócio':'Ana Souza · sócia · ana.souza@exemplo.com.br','Quem entra neste mapa':'Operações · '+c.owner,
  'Inscrição Estadual':'096/0000000','Inscrição Municipal':'000000-0','Cadastrado no Tareffa':c.confirmed?'Sim':'Não','Responsável IRPF':'A definir','ERP':c===TEST&&c.cardIssue!=='resolved'?'':'Domínio','Nº de funcionários':'12'};
 const fromCrm={'Empresa constituída pela Contplan?':['operacional','Empresa constituída pela Contplan? (criada desde o início pela Contplan)'],'ERP':['operacional','ERP'],'Expectativas do cliente':['cadastral','Expectativas'],
  'Terá Book?':['operacional','Terá book?'],'Prazo de entrega do balancete':['operacional','Prazo do balancete'],'Responsabilidade DCTFWeb':['operacional','Responsabilidade da DCTFWeb'],'Nº de funcionários':['interno','Nº de funcionários'],
  'Endereço':['empresa','Endereço'],'Diretoria / Sócio':['cadastral','Contato · Diretoria'],'Financeiro':['cadastral','Contato · Financeiro'],'Fiscal':['cadastral','Contato · Fiscal'],'Contábil':['cadastral','Contato · Contábil'],'Societário':['cadastral','Contato · Societário'],'Regime de apuração':['cadastral','Regime de apuração']};
 if(name==='Respostas do questionário'&&qstAnswered(c)){const q=qstOf(c);return QST_AREAS.map(a=>a+': '+q.answers[a]).join(' · ')}
 if(fromCrm[name]){const v=crmGet(c,...fromCrm[name]).v;if(v&&!vazio(v))return v}
 return d[name]??'';
}
function mapView(){
 const c=selected,m=c.map,direct=isDirect(c),passed=mapPassed(m).length;
 mapIndex();
 if(!c.confirmed) showMapDetail(false);
 get('mapCompany').textContent=c.name;
 get('mapNumber').textContent='Nº '+c.nr;
 get('mapMeta').textContent='CNPJ '+c.cnpj;
 get('mapEntry').textContent=c.entry||'—';
 get('mapCell').replaceChildren(cellPill(c));
 get('mapSvc').textContent=c.services;
 get('mapApprovalSummary').textContent=passed+'/'+mapAreas.length+' grupos';
 const pending=SECTORS.filter(s=>!m.partial.includes(s.n)).map(s=>sectorLabel(s,c));
 const band=get('mapVersion');band.className='ok-band'+(m.pub?'':' draft');band.replaceChildren();
 if(m.accept){band.append(icon('i-check',16),el('span',null,'Versão '+m.version+' liberada em '+m.pubDate+' por '+m.pubBy),el('span','r','Liberada a todos os colaboradores'))}
 else if(m.pub){band.append(icon('i-check',16),el('span',null,'Versão '+m.version+' liberada em '+m.pubDate+' por '+m.pubBy),el('span','r','Aguardando aceite dos setores ('+pending.join(', ')+')'))}
 else band.append(icon('i-clock',16),el('span',null,!mapReady(c)?'Versão '+m.version+' em preparação · '+m.sallin:'Versão '+m.version+' em preparação · pronta para publicar aos setores'));
 const pb=get('publishMap');pb.textContent=m.pub?'Versão '+m.version+' publicada':'Publicar versão '+m.version;
 const cards=mapSectionData.map(([title,text],i)=>{
  const section=el('section','card map-field');section.tabIndex=-1;section.id='mapsec-'+i;
  const sh=el('div','sh');const ic=el('span','co-icon');ic.append(icon(['i-building','i-book','i-chart','i-layers','i-info','i-file','i-pencil','i-clipboard'][i],18));
  const tt=el('div');tt.append(el('h3',null,(i+1)+'. '+title),el('p',null,text));sh.append(ic,tt);section.append(sh);
  const fields=el('div','map-fields');
  fieldGroups[i].forEach(([name,o])=>{
   const value=fieldValue(c,name);
   const f=el('div','mf'+(name==='Observações'||name==='Respostas do questionário'?' wide':''));
   const lb=el('div','lbl');lb.append(document.createTextNode(name),el('span','origin o-'+o,ORIGIN_LABEL[o]));f.append(lb);
   if(editableMapFields.has(name)){
    const input=el(name==='Observações'?'textarea':'input');input.dataset.mapField=name;input.value=value;input.setAttribute('aria-label',name);
    input.oninput=()=>setDirty(true);f.append(input);
   }else f.append(el('div','val'+(value?'':' empty'),value||'Não informado'));
   fields.append(f);
  });
  section.append(fields);
  if(i===6){const demand=el('button','sm','Gerar demanda no Suporte');demand.style.marginTop='12px';demand.onclick=()=>{
   if(m.demand){get('mapMsg').textContent='A demanda já foi aberta no Suporte. Nada foi duplicado.';return}
   m.demand=true;m.history.unshift(nowStamp()+' · Demanda aberta no Suporte a partir das Observações');
   mapView();toast('Demanda simulada aberta no Suporte, vinculada à empresa.');saveState();
  };if(m.demand)demand.textContent='Demanda aberta no Suporte';section.append(demand)}
  return section;
 });
 get('mapSections').replaceChildren(...cards);
 get('mapNav').replaceChildren(...mapSectionData.map(([title],i)=>{
  const li=el('li');const b=el('button');b.append(el('span','n',String(i+1)),document.createTextNode(title));b.onclick=()=>{cards[i].scrollIntoView({behavior:'smooth',block:'start'});cards[i].focus({preventScroll:true})};li.append(b);return li;
 }));
 get('mapHistory').replaceChildren(...(m.history.length?m.history:['Sem alterações registradas.']).map(item=>el('li',null,item)));
 get('mapPublished').textContent=m.pub?'Versão '+m.version+' enviada aos gestores em '+m.pubDate+' por '+m.pubBy+'. '+(m.accept?'Todos os setores aprovaram.':'Faltam: '+pending.join(', ')+'.'):'Nenhuma versão enviada aos gestores ainda.';
 get('sallinWrap').hidden=direct;
 get('sallinState').value=m.sallin;
 get('routeText').textContent=direct?'Smart e filiais: depois que os dados sobem (1 dia), Operações confere e libera direto para aprovação dos gestores e supervisores.':'Agile e Outsourcing: depois que os dados sobem (1 dia), Operações baixa o mapa e envia por e-mail ao Sallin, que aprova e às vezes deixa considerações. Aprovado, o mapa é publicado na Intranet e liberado para os gestores e supervisores.';
 const loaded=mapLoaded(c);
 const steps=[{t:'Mapa preparado',s:'Operações · v'+m.version,st:'done'},{t:'Dados carregados',s:loaded?'Conferidos por Operações':'Sobem até '+m.loadAt,st:loaded?'done':'now'}];
 if(!direct){steps.push({t:'Enviado ao Sallin',s:m.sallinSentAt?'E-mail em '+m.sallinSentAt:'Baixar e enviar por e-mail',st:m.sallinSentAt||mapReady(c)?'done':loaded?'now':''});
  steps.push({t:'Sallin aprovou',s:mapReady(c)?(m.sallinNotes?'Com considerações':'Sem considerações'):m.sallin,st:mapReady(c)?'done':m.sallinSentAt?'now':''});
  steps.push({t:'Publicado na Intranet',s:m.intranetAt?m.intranetAt:'Baixar e publicar',st:m.intranetAt?'done':mapReady(c)?'now':''});}
 steps.push({t:'Liberado para aprovação dos gestores',s:m.pub?m.pubDate+' · '+m.pubBy:'Publicar a versão',st:m.pub?'done':loaded&&mapReady(c)?'now':''});
 steps.push({t:'Aceite dos setores',s:passed+'/'+mapAreas.length+' grupos',st:m.accept?'done':m.pub?'now':''});
 steps.push({t:'Liberada · Chegada de empresa nova',s:m.notified?'Notificação enviada uma vez':'Aguardando',st:m.notified?'done':''});
 get('mapPipe').replaceChildren(...steps.map(s=>{const d=el('div','p '+s.st,s.t);d.append(el('small',null,s.s));return d}));
 /* ações da etapa atual */
 const fl=get('mapFlow');fl.replaceChildren();
 const btn=(id,t,cls,fn)=>{const b=el('button',cls||'',t);b.id=id;b.type='button';b.onclick=fn;fl.append(b);return b};
 if(!loaded){
  fl.append(el('p','mute','Os dados levam 1 dia para subir ao mapa (até '+m.loadAt+'). Enquanto isso, já dá para iniciar a Transição contábil de entrada.'));
  btn('mapLoad','Simular: dados carregados (dia seguinte)','primary',()=>{m.loaded=true;m.history.unshift(nowStamp()+' · Dados carregados no mapa; conferidos por Operações');refresh()});
  if(c.prior)btn('mapGoTr','Iniciar a Transição contábil (entrada)','',()=>{trNextType='Entrada';go('transicao',true,'detail')});
 }else if(!direct&&!mapReady(c)){
  if(!m.sallinSentAt)btn('mapToSallin','Baixar o mapa e enviar ao Sallin por e-mail','primary',()=>{m.sallinSentAt=today();m.sallin=SALLIN[0];m.history.unshift(nowStamp()+' · Mapa baixado e enviado ao Sallin por e-mail');refresh();toast('Mapa enviado ao Sallin por e-mail (simulação).')});
  else{
   const l=el('label',null,'Considerações do Sallin (opcional)');l.style.flex='1 1 320px';const t=document.createElement('textarea');t.id='sallinNotes';t.rows=2;t.placeholder='Ex.: atenção ao regime de ICMS da filial; confirmar o pró-labore dos sócios';l.append(t);fl.append(l);
   btn('sallinApprove','Registrar aprovação do Sallin','primary',()=>{m.sallin=SALLIN[2];m.sallinNotes=t.value.trim();m.history.unshift(nowStamp()+' · Sallin aprovou'+(m.sallinNotes?' com considerações: '+m.sallinNotes:''));refresh()});
  }
 }else if(!m.pub){
  if(!m.intranetAt)btn('mapIntranet','Baixar o mapa e publicar na Intranet',direct?'':'primary',()=>{m.intranetAt=today();m.history.unshift(nowStamp()+' · Mapa publicado na Intranet (entrada da empresa)');refresh()});
  fl.append(el('p','mute',direct?'Smart: pode liberar direto para aprovação dos gestores (botão Publicar versão, no topo). Publicar na Intranet também no Smart é ponto a validar.':'Depois da Intranet, libere para aprovação dos gestores pelo botão Publicar versão, no topo.'));
 }
 if(m.sallinNotes){const n=el('div','meet-warn');n.style.width='100%';n.append(icon('i-info',15),document.createTextNode('Considerações do Sallin: '+m.sallinNotes));fl.append(n)}
 get('mapMsg').textContent='';
 setDirty(mapDirty);
 if(get('mapAcceptDialog').open) paintMapAccept();
}

/* ---------- roteamento, publicação e aceites ---------- */
get('route').onchange=()=>{selected.route=get('route').value;refresh()};
get('sallinState').onchange=()=>{
 const m=selected.map;m.sallin=get('sallinState').value;m.history.unshift(nowStamp()+' · Sallin: '+m.sallin);
 refresh();if(m.sallin===SALLIN[1])get('mapMsg').textContent='Em ajuste: Operações recebe o apontamento e corrige o mapa. A regra de reaprovação é ponto a validar com a TI.';
};
get('publishMap').onclick=()=>{
 const c=selected,m=c.map;
 if(m.pub){get('mapMsg').textContent='A versão '+m.version+' já foi publicada em '+m.pubDate+'. Nada foi reenviado.';toast(get('mapMsg').textContent);return}
 if(!mapLoaded(c)){get('mapMsg').textContent='Os dados ainda estão subindo para o mapa (1 dia). Confira depois de '+m.loadAt+'.';toast(get('mapMsg').textContent);return}
 if(!mapReady(c)){get('mapMsg').textContent='Agile e Outsourcing: a versão só é liberada aos gestores depois da aprovação do Sallin.';toast(get('mapMsg').textContent);return}
 if(mapDirty){get('mapMsg').textContent='Salve o rascunho antes de publicar.';return}
 m.pub=true;m.pubDate=today();m.pubBy='Operações (demonstração)';m.history.unshift(nowStamp()+' · Versão '+m.version+' publicada aos setores');
 refresh();get('mapMsg').textContent='Versão '+m.version+' publicada aos setores em '+m.pubDate+'. Agora cada setor registra o aceite.';
};
get('acceptAreas').onclick=()=>{
 const c=selected,m=c.map;
 if(!m.pub){get('mapMsg').textContent=!mapReady(c)?'O aceite dos setores começa depois da validação do Sallin e da publicação da versão.':'Publique a versão antes de registrar os aceites.';return}
 if(m.accept){get('mapMsg').textContent='Todos os setores já aprovaram. Nenhuma notificação foi reenviada.';return}
 SECTORS.forEach(s=>{if(!m.partial.includes(s.n)){m.partial.push(s.n);m.approvedBy[s.n]=s.ap[0];m.history.unshift(nowStamp()+' · Aceite de '+s.n+' por '+s.ap[0])}});
 releaseIfComplete(c);refresh();get('mapMsg').textContent='Aceites registrados. Mapa liberado a todos e notificação "Chegada de empresa nova" enviada uma única vez.';
};

/* crm.js · Cartão do Comercial (janela "CRM Comercial", aberta pelo ⓘ)
   Quando falta um dado ou ele está errado, quem recebe a empresa pode:
   - pedir ao Comercial (o pedido fica registrado, com data; reenviar é só um lembrete, não duplica), ou
   - editar/incluir direto no cartão (fica marcado "editado por Operações", com o valor antigo no histórico). */
const BLOCO_LEITORES={empresa:'Operações, Sucesso do Cliente',contato:'Operações, Sucesso do Cliente',documentos:'Operações',cadastral:'Operações, Sucesso do Cliente, áreas técnicas',interno:'Operações, Sucesso do Cliente',operacional:'Operações, áreas técnicas',cobranca:'Comercial, Financeiro e gestores'};
/* respostas fictícias do Comercial, usadas em "Simular resposta do Comercial" */
const CRM_RESPOSTA={'E-mail':'ana.souza@exemplo.com.br','ERP':'Domínio','Expectativas':'Fechamento mensal em dia e relatórios para o banco','Fatos relevantes':'Sócios vão abrir uma filial em 2027','Último balancete':'balancete-10-2026.pdf','Endereço':'Rua das Flores, 100 · Centro · Porto Alegre/RS','Situação cadastral':'Ativa','Responsabilidade da DCTFWeb':'Contplan','Implantação':'Sem implantação','Natureza jurídica':'206-2 · Sociedade Empresária Limitada','Nome':'Ana Souza','Celular':'(51) 99999-0000','Regime de apuração':'Simples Nacional','Contrato assinado':'Sim'};
const QUEM='Operações (demonstração)';

function partChips(c){
 return particularidades(c).map(([k,v])=>{
  const d=el('div','part');const hot=/^Sim/.test(v)&&k!=='Contador anterior'||k==='Contador anterior'&&v==='Sim';
  d.append(el('span',null,k),el('b',hot?'hot':null,v));return d;
 });
}
function crmInit(c){const r=c.crm;r.req=r.req||[];r.edits=r.edits||{};r.hist=r.hist||[];return r}
const pendente=(c,f)=>crmInit(c).req.find(x=>x.campo===f&&x.status==='Aguardando Comercial');
function logCrm(c,t){crmInit(c).hist.unshift(nowStamp()+' · '+t)}
/* a Empresa Teste só libera o Confirmar no Radar quando o cartão não tem mais problemas */
function syncCardIssue(c){
 if(c!==TEST)return;
 const p=crmProblems(c).length,open=crmInit(c).req.some(x=>x.status==='Aguardando Comercial');
 c.cardIssue=!p?'resolved':open?'requested':'open';
}
function pedir(c,b,f,motivo){
 const r=crmInit(c),ja=pendente(c,f);
 if(ja){ja.lembretes=(ja.lembretes||0)+1;ja.ultimo=today();logCrm(c,'Lembrete reenviado ao Comercial: '+f);return false}
 r.req.push({bloco:b,campo:f,motivo:motivo||'Informação faltante',status:'Aguardando Comercial',em:today()});
 logCrm(c,'Pedido ao Comercial: '+f+(motivo?' ('+motivo+')':''));return true;
}
function salvarCampo(c,b,f,valor,quem){
 const r=crmInit(c),old=f==='Honorários'?c.crm.honorarios:(c.crm[b][f]||'');
 if(f==='Honorários'){c.crm.honorarios=valor==='Informado pelo Comercial'?c.crm.honorarios.replace(/ A implantação da filial.*$/,''):valor}
 else c.crm[b][f]=valor;
 if(quem==='Comercial'){delete r.edits[f]}else r.edits[f]={by:quem,at:today(),old};
 r.req.filter(x=>x.campo===f&&x.status==='Aguardando Comercial').forEach(x=>{x.status=quem==='Comercial'?'Respondido pelo Comercial':'Resolvido por Operações';x.fim=today()});
 logCrm(c,(quem==='Comercial'?'Comercial respondeu ':'Editado por '+quem+': ')+f+': "'+(old||'vazio')+'" → "'+valor+'"');
 if(c===TEST&&f==='Último balancete'&&/\.pdf$/.test(valor)){/* o documento chega pelo cartão; a Transição continua sendo a fonte do recebimento */}
}
function repaintCard(){const sc=get('cardFields').scrollTop;card();get('cardFields').scrollTop=sc;companyView();saveState()}

function fieldActions(c,b,f,v,prob,dd){
 const w=el('span','f-actions');
 const ed=el('button','sm ghost',vazio(v)?'Incluir':'Editar');ed.type='button';ed.prepend(icon('i-pencil',13));
 ed.setAttribute('aria-label',(vazio(v)?'Incluir ':'Editar ')+f);
 ed.onclick=()=>editInline(c,b,f,v,dd);
 w.append(ed);
 if(vazio(v)||prob){
  const p=pendente(c,f);
  const pd=el('button','sm ghost',p?'Reenviar ao Comercial':'Pedir ao Comercial');pd.type='button';pd.prepend(icon(p?'i-refresh':'i-up',13));
  pd.setAttribute('aria-label',(p?'Reenviar pedido de ':'Pedir ao Comercial: ')+f);
  pd.onclick=()=>{const novo=pedir(c,b,f,prob?prob.motivo:'');toast(novo?'Pedido enviado ao Comercial: '+f+'.':'Lembrete reenviado ao Comercial: '+f+'. O pedido de '+p.em+' continua o mesmo, sem duplicar.');syncCardIssue(c);repaintCard()};
  w.append(pd);
 }
 return w;
}
function editInline(c,b,f,v,dd){
 const long=['Fatos relevantes','Expectativas','Observações do comercial','Observações financeiras'].includes(f);
 const inp=el(long?'textarea':'input');inp.value=vazio(v)?'':v;inp.setAttribute('aria-label',f);inp.style.width='100%';
 const ok=el('button','sm primary','Salvar');ok.type='button';
 const no=el('button','sm','Cancelar');no.type='button';
 const row=el('span','f-edit');row.append(inp,ok,no);
 dd.replaceChildren(row);inp.focus();
 const save=()=>{const val=inp.value.trim();if(!val){toast('Escreva o valor antes de salvar, ou use Pedir ao Comercial.');inp.focus();return}
  if(val===v){repaintCard();return}
  salvarCampo(c,b,f,val,QUEM);syncCardIssue(c);repaintCard();toast(f+' salvo no cartão. Fica marcado como editado por Operações.');};
 ok.onclick=save;no.onclick=()=>repaintCard();
 inp.onkeydown=e=>{if(e.key==='Enter'&&!long){e.preventDefault();save()}if(e.key==='Escape'){e.preventDefault();e.stopPropagation();repaintCard()}};
}

function card(){
 const c=selected;c.cardOpened=true;const r=crmInit(c);
 const tipo=c.crm.tipo,problems=crmProblems(c);
 syncCardIssue(c);
 get('commercialTitle').textContent=(tipo==='filial'?'Cadastro de nova filial – ':'')+c.name;
 get('cardCompany').textContent=c.cnpj+' · '+cellOf(c)+' · '+(SERVICES_LABEL[c.services]||c.services);
 const tp=get('cardTipo');tp.replaceChildren(el('span','pill '+(tipo==='completa'?'p-cyan':tipo==='filial'?'p-violet':'p-amber'),CRM_TIPOS[tipo]));
 if(tipo==='filial'&&c.crm.mae!=null) tp.append(el('span','pill p-gray','Empresa-mãe: '+companies[c.crm.mae].name));
 get('cardPart').replaceChildren(...partChips(c));
 /* pendências e pedidos ao Comercial */
 const abertos=r.req.filter(x=>x.status==='Aguardando Comercial');
 const box=get('issueBox');box.hidden=!problems.length&&!r.req.length;
 const msg=box.querySelector('.msg');msg.classList.toggle('ok',!problems.length);
 get('issueMsg').textContent=!problems.length?'Cartão sem pendências: dados corrigidos. Já dá para cadastrar no Athenas e Confirmar no Radar.':
  problems.length+' pendências antes do cadastro'+(abertos.length?' · '+abertos.length+' pedidas ao Comercial, aguardando retorno':'')+':';
 get('cardProblems').replaceChildren(...problems.map(p=>{const li=el('li',null,p.campo+': '+p.motivo);const pp=pendente(c,p.campo);if(pp)li.append(el('span','pill p-amber tag-prev','pedido em '+pp.em+(pp.lembretes?' · '+pp.lembretes+' lembrete(s)':'')));return li}));
 const semPedido=problems.filter(p=>!pendente(c,p.campo));
 get('askFix').hidden=!semPedido.length;get('askFix').textContent='Pedir ao Comercial tudo o que falta ('+semPedido.length+')';
 get('simFix').hidden=!abertos.length;
 /* blocos */
 const body=get('cardFields');body.replaceChildren();
 const probByField=Object.fromEntries(problems.map(p=>[p.campo,p]));
 CRM_BLOCOS.forEach(([b,titulo,fs])=>{
  const sec=el('section','crm-block');
  const h=el('div','crm-h');h.append(el('h3',null,titulo));
  if(b==='cobranca') h.append(el('span','av','Restrito: Comercial e gestores · a validar'));
  sec.append(h);
  const dl=el('dl','fieldlist');
  fs.forEach(f=>{
   const {v,herdado}=crmGet(c,b,f),prob=probByField[f];
   dl.append(el('dt',null,f));
   const dd=el('dd');if(vazio(v))dd.className='empty';
   const val=el('span',null,vazio(v)?(v||'—'):v);dd.append(val);
   if(b==='documentos'&&f!=='Cliente já enviou os documentos?'&&v&&!vazio(v)){
    if(/\.pdf$/.test(v)){val.replaceChildren();const ch=el('button','chip',v);ch.type='button';ch.onclick=()=>toast('Documento fictício: '+v+'. No Radar, abre o anexo do CRM.');val.append(ch)}
    else if(/pendente/i.test(v)) dd.className='warn';
   }
   if(herdado) dd.append(el('span','pill p-violet tag-prev','herdado'));
   if(r.edits[f]) dd.append(el('span','pill p-cyan tag-prev','editado por Operações · '+r.edits[f].at));
   if(prob) dd.append(el('span','flag',prob.motivo));
   const pp=pendente(c,f);if(pp) dd.append(el('span','pill p-amber tag-prev','pedido ao Comercial em '+pp.em));
   dd.append(fieldActions(c,b,f,v,prob,dd));
   dl.append(dd);
  });
  if(b==='cobranca'){
   dl.append(el('dt',null,'Serviços contratados'),el('dd',null,SERVICES_LABEL[c.services]||c.services),el('dt',null,'Célula de trabalho'),el('dd',null,cellOf(c)));
  }
  if(b==='cadastral'){
   dl.append(el('dt',null,'Tem contador anterior'),el('dd',null,c.prior?'Sim · '+c.prevAcc.name+' · '+c.prevAcc.mail:'Não'));
  }
  sec.append(dl);
  if(b==='cobranca'&&c.crm.honorarios){
   const hb=el('div','honor');hb.append(el('p','sec-label','Texto dos honorários do contrato'),el('p',null,c.crm.honorarios));
   const cp=el('button','sm','Copiar');cp.type='button';cp.onclick=()=>copyText(c.crm.honorarios,'Texto dos honorários copiado.');hb.append(cp);sec.append(hb);
  }
  if(b==='cobranca'&&c.crm.enviados.length){
   const ev=el('div','chips');ev.style.marginTop='8px';c.crm.enviados.forEach(n=>{const ch=el('button','chip',n);ch.type='button';ch.onclick=()=>toast('Documento fictício enviado pelo cliente: '+n+'.');ev.append(ch)});
   sec.append(el('p','sec-label','Documentos enviados pelo cliente'),ev);
  }
  body.append(sec);
 });
 /* boas-vindas: o mesmo agendamento da ficha e do Dashboard */
 const bv=el('section','crm-block');bv.append(el('div','crm-h'));bv.firstChild.append(el('h3',null,'Boas-vindas (mesmo agendamento da ficha)'));
 const dl=el('dl','fieldlist');dl.append(el('dt',null,'Agendada pelo Comercial'),el('dd',c.crm.boasVindas?null:'empty',c.crm.boasVindas||'Não informada: Operações confirma data e horário com o cliente'),el('dt',null,'Situação'),el('dd',null,c.date?(c.welcomeDone?'Realizada':'Confirmada'):'A agendar · contatar o cliente'),el('dt',null,'Data e hora'),el('dd',null,c.date||'—'),el('dt',null,'Questionário de boas-vindas'),el('dd',null,qstOf(c).st),el('dt',null,'Equipe confirmada'),el('dd',null,confirmedParticipants(c).map(p=>p.name).join(', ')||'—'),el('dt',null,'Treinamento das plataformas'),el('dd',null,trainOf(c).date||'A agendar'));
 if(c.combinados){const cbx=el('div');cbx.append(el('p','sec-label','Combinados nas boas-vindas'),combinadosDl(c.combinados));bv.append(cbx)}
 bv.append(dl);body.append(bv);
 /* histórico do cartão: pedidos, respostas e edições */
 const hs=el('section','crm-block');hs.append(el('div','crm-h'));hs.firstChild.append(el('h3',null,'Histórico do cartão'));
 const ul=el('ul','hist');(r.hist.length?r.hist:['Sem pedidos nem edições.']).forEach(t=>ul.append(el('li',null,t)));hs.append(ul);body.append(hs);
 renderRoteiro();
 if(!get('commercial').open){get('commercial').showModal();get('cardFields').scrollTop=0}
}
/* pedir tudo de uma vez (não repete o que já foi pedido) */
get('askFix').onclick=()=>{
 const c=selected;let n=0;
 crmProblems(c).forEach(p=>{const b=(CRM_BLOCOS.find(([,,fs])=>fs.includes(p.campo))||['cobranca'])[0];if(!pendente(c,p.campo)&&pedir(c,b,p.campo,p.motivo))n++});
 if(c===TEST)c.hist.push('Cartão devolvido ao Comercial com '+n+' pedidos');
 syncCardIssue(c);repaintCard();toast(n?n+' pedidos enviados ao Comercial.':'Tudo já foi pedido ao Comercial. Nada foi reenviado.');
};
/* simular o Comercial respondendo os pedidos em aberto */
get('simFix').onclick=()=>{
 const c=selected;
 crmInit(c).req.filter(x=>x.status==='Aguardando Comercial').forEach(x=>salvarCampo(c,x.bloco,x.campo,CRM_RESPOSTA[x.campo]||'Informado pelo Comercial','Comercial'));
 syncCardIssue(c);if(c===TEST&&c.cardIssue==='resolved')c.hist.push('Comercial corrigiu o cartão');
 repaintCard();toast('Comercial respondeu os pedidos.');
};
get('crmOpenCard').onclick=()=>{selected=TEST;companyView();card()};

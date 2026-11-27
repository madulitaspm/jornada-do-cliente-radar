/* nav.js · menu lateral, roteamento por hash, tema e inicialização (carregar por último) */
const pages=['jornada','crm','onboarding','formularios','confirmacoes','skills','mapa','transicao','acompanhar','diario','offboarding','ti','fluxo'];
const PAGE_NAMES={jornada:'Dashboard',crm:'CRM Comercial',onboarding:'Onboarding',formularios:'Formulários recebidos',confirmacoes:'Minhas confirmações',skills:'Skills (Clientes)',mapa:'Mapa de Inclusão',transicao:'Transição contábil',acompanhar:'Acompanhamento',diario:'Diário do Cliente',offboarding:'Offboarding',ti:'Especificação',fluxo:'Fluxograma'};
/* Cada tela pode reagir ao ser aberta: mode 'list' (pelo menu) ou 'detail' (a partir de outra tela, com a empresa selecionada). */

function go(id,push,mode){
 if(!pages.includes(id)) id='jornada';
 document.querySelectorAll('main > .panel').forEach(panel=>panel.hidden=panel.id!==id);
 document.querySelectorAll('[data-page]').forEach(button=>{
  if(button.dataset.page===id) button.setAttribute('aria-current','page');
  else button.removeAttribute('aria-current');
 });
 if(onShow[id]) onShow[id](mode||'list');
 get('crumb').replaceChildren(el('b',null,'Jornada do Cliente'),document.createTextNode(' / '+PAGE_NAMES[id]));
 get('app').classList.remove('nav-open');get('menuBtn').setAttribute('aria-expanded','false');
 /* pushState não rola a página até a seção de mesmo id (location.hash rolaria) */
 if(push!==false){try{if(location.hash!=='#'+id) history.pushState(null,'','#'+id)}catch(e){}}
 window.scrollTo(0,0);
}
/* refresh roda depois de uma ação: a empresa selecionada teve movimentação hoje */
function refresh(){selected.lastTouch=today();render();companyView();saveState()}

/* menu */
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.page,true,'list')));
/* data-tipo: atalho para a Transição contábil já filtrada (Entrada pelo Onboarding, Saída pelo Offboarding) */
document.querySelectorAll('[data-jump]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.tipo!==undefined)trNextType=b.dataset.tipo;go(b.dataset.jump,true,b.dataset.mode||'detail')}));
get('sbToggle').onclick=()=>{const t=get('sbToggle'),open=t.getAttribute('aria-expanded')!=='true';t.setAttribute('aria-expanded',String(open));get('sideTabs').hidden=!open};
get('modSearch').oninput=()=>{
 const q=get('modSearch').value.trim().toLowerCase();
 get('sideTabs').querySelectorAll('.step').forEach(b=>b.hidden=Boolean(q)&&!b.textContent.toLowerCase().includes(q));
 if(q){get('sideTabs').hidden=false;get('sbToggle').setAttribute('aria-expanded','true')}
};
get('menuBtn').onclick=()=>{const o=get('app').classList.toggle('nav-open');get('menuBtn').setAttribute('aria-expanded',String(o))};
document.addEventListener('keydown',e=>{if(e.key==='Escape')get('app').classList.remove('nav-open')});

/* tema: claro, escuro ou do sistema; a escolha fica neste navegador */
function isDark(){const r=document.documentElement;if(r.classList.contains('dark'))return true;if(r.classList.contains('light'))return false;if(r.getAttribute('data-theme'))return r.getAttribute('data-theme')==='dark';return matchMedia('(prefers-color-scheme: dark)').matches}
function paintThemeIcon(){get('themeIcon').setAttribute('href',isDark()?'#i-sun':'#i-moon')}
get('themeBtn').onclick=()=>{
 const r=document.documentElement,next=isDark()?'light':'dark';
 r.classList.remove('dark','light');r.classList.add(next);
 try{localStorage.setItem('jornada-tema',next)}catch(e){}
 paintThemeIcon();
};
paintThemeIcon();

/* reiniciar a demonstração (pede confirmação na própria tela) */
get('resetDemo').onclick=()=>{
 const b=get('resetDemo');
 if(b.dataset.armed){clearState();location.hash='jornada';location.reload();return}
 b.dataset.armed='1';toast('Clique de novo em ↺ em até 5 segundos para apagar o andamento e começar do zero.');
 setTimeout(()=>delete b.dataset.armed,5000);
};

/* qualquer clique ou mudança grava o estado (depois que os handlers rodam) */
['click','change'].forEach(ev=>document.addEventListener(ev,()=>setTimeout(saveState,0)));

get('openCard').onclick=card;
/* a busca redesenha ao digitar; os seletores, ao mudar (redesenhar no change da busca perdia o clique na lista) */
get('query').oninput=render;
['queue','cellFilter','deadlineFilter','meetingFilter','stageFilter','attnFilter','bolaFilter'].forEach(id=>get(id).onchange=render);
const fromHash=()=>{const id=location.hash.slice(1);if(pages.includes(id)&&get(id).hidden)go(id,false);setTimeout(()=>window.scrollTo(0,0),0)};
window.addEventListener('hashchange',fromHash);
window.addEventListener('popstate',fromHash);
/* exemplos de saída: cartão e distrato em registro anterior; depois a transição de saída de quem já assinou (uma vez só) */
seedSaidas();seedSkills();seedDiario();
companies.forEach(c=>{
 const o=offOf(c);if(!['Em transição contábil','Concluído'].includes(o.status))return;
 if(!ensureExitProcs(c))return;
 const st=o.status==='Concluído'?['Concluído','Concluído','Concluído','Concluído']:['Concluído','Enviado · conferir','Aguardando setor','Pendente'];
 o.procs.forEach(p=>p.docs.forEach((d,k)=>{d.st=st[k];if(['Concluído','Enviado · conferir'].includes(d.st)){d.sentDate=o.saida;d.evidence='E-mail à nova contabilidade'}if(d.st==='Aguardando setor'){d.lastChase='18/11/2026';d.nextChase='25/11/2026';d.lastInform='19/11/2026'}}));
 if(o.status==='Concluído')o.procs.forEach(p=>p.status='Concluído');
});
/* exemplos de entrada: histórico inicial coerente com a situação de cada documento (uma vez só) */
companies.forEach(c=>{
 if(!c.prior||!c.confirmed||c.antigo||c===TEST||c.trHist.length)return;
 const base=parseDate(c.entry||c.created)||TODAY0(),t=n=>base.getTime()+n*864e5,at=n=>fmt(new Date(t(n)))+', 10:00';
 c.trHist.push({t:t(0),at:at(0),ev:'Transição de entrada criada',by:'Operações'});
 c.docs.forEach((d,k)=>{d.logs=d.logs||[];if(d.logs.length)return;
  d.logs.push({t:t(0)+k,at:at(0),type:'Solicitado ao contador anterior',note:'Pedido enviado ao escritório anterior',by:'Operações'});
  if(d.st==='Pendente'){d.logs.push({t:t(4)+k,at:at(4),type:'Cobrança feita ao contador anterior',note:'Sem retorno; nova cobrança por e-mail',by:'Operações'});d.lastChase=at(4).slice(0,10)}
  if(['Recebido','Conferido'].includes(d.st))d.logs.push({t:t(3)+k,at:at(3),type:'Documento recebido',note:'Recebido do escritório anterior',by:'Operações'});
  if(d.st==='Conferido')d.logs.push({t:t(6)+k,at:at(6),type:'Conferido pelo setor',note:'Conferido por '+d.sector,by:d.sector});
 });
});
companyView();render();
go(location.hash.slice(1)||'jornada',false);
setTimeout(()=>window.scrollTo(0,0),0);
/* o navegador rola até a seção com o mesmo id do endereço depois de carregar; voltar ao topo */
window.addEventListener('load',()=>setTimeout(()=>window.scrollTo(0,0),0));

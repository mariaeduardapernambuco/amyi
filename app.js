'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const paths={
home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
gym:'M6 4 4 6l-2 2 5 5 4-4-5-5Zm11 7-4 4 5 5 4-4-5-5ZM9 11l6 6M4 10l-2 2m10-10-2 2m4 16-2 2m10-10-2 2',
meal:'M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 3c-4 2-5 7-5 11h5m0-11v18',
history:'M3 11a9 9 0 1 1 2 7M3 4v7h6m3-4v6l3 2',
settings:'M10 2h4l.7 2.6 2.1 1.2 2.7-.6 2 3.5-1.8 2v2.6l1.8 2-2 3.5-2.7-.6-2.1 1.2L14 22h-4l-.7-2.6-2.1-1.2-2.7.6-2-3.5 1.8-2v-2.6l-1.8-2 2-3.5 2.7.6 2.1-1.2Z M15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 0 0 7 0',
calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18m-13 5h1m4 0h1m3 0h.2',
plus:'M5 12h14M12 5v14',minus:'M5 12h14',x:'M6 6l12 12M6 18 18 6',check:'m4 12 5 5L20 6',
time:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
coffee:'M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6Zm14 1h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2',
bowl:'M2 11h20a10 10 0 0 1-20 0Zm6 10h8M4 11C2 6 6 4 9 7c2-7 10-4 9 0q4 0 3 4M8 7l3 4m6-4-2 4',
apple:'M12 8C1 2 1 18 8 21l4-1 4 1C23 18 23 2 12 8Zm0 0q0-4-3-5m4 2q1-4 5-3-1 4-5 3',
moon:'M21 14a9.5 9.5 0 0 1-11-11 9.5 9.5 0 1 0 11 11Z',
drop:'M12 2C9 7 5 11 5 15a7 7 0 1 0 14 0c0-4-4-8-7-13Zm-3 13q0 2 2 3',
edit:'m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1Zm10-10 4 4',
list:'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',
play:'M6 4v16l13-8Z',swap:'M4 8h16l-4-4M20 16H4l4 4',
star:'m12 3 3 6 6 .8-4.5 4.5 1 6.4-5.5-3-5.5 3 1-6.4L3 9.8 9 9Z',
share:'M12 15V2m-4 4 4-4 4 4M6 10H4v11h16V10h-2',
offline:'M7 17a6 6 0 1 1 10-6 4 4 0 1 1 1 8M8 16l3 3 5-6'
};
paths.gym='M6 5 4 7l-2 2 4 4 4-4-4-4ZM18 11l-4 4 4 4 4-4-4-4ZM8 11l8 6M3 8 2 7m19 10 1 1';
function icon(k){
 if(k==='gym')return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g transform="rotate(-42 12 12)"><rect x="4" y="5.5" width="4" height="13" rx="1.4"/><rect x="16" y="5.5" width="4" height="13" rx="1.4"/><path d="M2 9v6m20-6v6M8 12h8"/></g></svg>';
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
}
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const btn=(label,action,cls='outline',ic='',aria='')=>`<button type="button" class="${cls}" data-do="${action}" ${aria?'aria-label="'+esc(aria)+'"':''}>${ic?icon(ic):''}${label}</button>`;
const ic=(i,a,title,c='icon')=>btn('',a,c,i,title);
const tile=(i,c='')=>'<span class="tile '+c+'">'+icon(i)+'</span>';
const key='ritmo:1', uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today=()=>iso(new Date()), date=s=>new Date(s+'T12:00:00'), fmt=(s,options={day:'numeric',month:'long',year:'numeric'})=>date(s).toLocaleDateString('pt-BR',options);
function shift(s,n){const d=date(s);d.setDate(d.getDate()+n);return iso(d)}
const meals=['Café da manhã','Almoço','Lanche','Jantar'],foodIcons=['coffee','bowl','apple','moon'];
const makeEx=(name,sets=3,reps=10,kg='')=>({name,sets,reps,kg});
const initial=()=>({v:1,name:'Visitante',social:false,game:false,plans:[{id:'a',name:'Pernas e glúteos',ex:['Agachamento livre','Leg press 45°','Elevação pélvica','Cadeira extensora','Mesa flexora','Panturrilha em pé'].map(n=>makeEx(n))}],days:{},current:'a',active:null});
let known=false,db=initial(),tab=0,day=today(),timer,storageOK=true,offline='Preparando acesso offline…',ready=false;
try{const data=localStorage.getItem(key);if(data){db=JSON.parse(data);known=true}}catch{storageOK=false}
const modal=$('#modal');
Object.assign(paths,{
 pulse:'M2 12h5l3-8 4 16 3-8h5',
 pause:'M8 5v14M16 5v14',
 people:'M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 20v-1a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v1M17 5a3.5 3.5 0 0 1 0 7m1 3q4 1 4 5',
 heart:'M12 21 3.7 13a5.8 5.8 0 1 1 8.3-8 5.8 5.8 0 1 1 8.3 8Z',
 comment:'M21 11a9 8 0 0 1-9 8q-2 0-4-.8L3 20l1.4-4.7A9 8 0 1 1 21 11Z',
 trash:'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7',
 arrow:'M5 12h14m-6-6 6 6-6 6'
});
function wave(){
 return '<span class="wave" aria-label="ritmo.">'+Array.from('ritmo.',(ch,i)=>'<i aria-hidden="true" style="--i:'+i+'">'+ch+'</i>').join('')+'</span>'
}
function shoe(){
 return `<svg class="drawing" viewBox="0 0 188 143" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
 <circle cx="108" cy="65" r="53" fill="var(--beige)" stroke="none"/>
 <g transform="rotate(-18 90 88)">
 <path d="M20 72Q17 54 25 51L35 49Q42 70 66 65L74 44Q79 39 87 50L116 81Q126 89 149 94Q169 98 169 111Q146 121 102 113L20 98Q14 95 20 72Z" fill="var(--paper)"/>
 <path d="M19 91Q29 84 42 90L99 103Q141 114 169 104Q176 108 171 116Q153 130 104 119L20 104Q14 102 19 91Z" fill="var(--paper)"/>
 <path d="M21 65Q43 68 47 89M30 97l-1 7m10-5-1 7m10-6-1 7m10-6-1 7m75 7-1 7m10-7-1 7m10-8-1 7M69 66l15-12M82 70l10-10M90 77l10-9M100 84l9-8M108 103q9-12 24-13M49 88q14-21 29-13l26 21"/>
 <path d="M56 91l12-11m0 14 11-11m1 14 9-9" stroke-width="4"/>
 <path d="M78 51C51 33 61 24 68 29Q73 31 78 51C87 16 109 38 78 51Z"/>
 </g>
 <path d="M12 108h14m-21 10h16m13 14h57m9 0h24M143 24v18m-9-9h18m6 14h10m-5-5v10" stroke="var(--gold)"/>
 </svg>`
}
function tabLabel(label,action,active,image=''){
 return `<button type="button" data-do="${action}" aria-label="${label}" ${active?'aria-current="page"':''} class="${active?'active':''}">${image?icon(image):''}<span class="tab" data-text="${label}"><span>${label}</span></span></button>`
}
function topbar(){
 const labels=['Início','Treinos','Nutrição','Histórico','Pessoas','Cardio'];
 return `<button class="logo" data-do="today" aria-label="Ritmo, voltar para hoje"><span class="wordmark">${brand}</span></button>
 <nav aria-label="Navegação principal">${[0,1,5,2,3,4].map(i=>tabLabel(labels[i],'tab:'+i,tab===i,['home','gym','meal','history','people','pulse'][i])).join('')}</nav>
 <div class="row">${btn(esc(Array.from(db.name)[0].toUpperCase()),'settings','avatar','','Perfil')}
 <button class="burger icon" data-do="menu" aria-label="Menu" aria-controls="dropdown" aria-expanded="false"><span></span><span></span><span></span></button>
 <div id="dropdown" inert>
 ${btn('Meu dia','today','itempick','home')}${btn('Montar semana','quiz','itempick','gym')}
 ${btn('Pessoas e resenhas','tab:4','itempick','people')}${btn('Curtidas','feed:2','itempick','heart')}
 ${btn('Configurações','settings','itempick','settings')}</div></div>`
}
function toggleMenu(open){
 const b=$('.burger'), box=$('#dropdown');
 if(!b||!box)return;
 b.setAttribute('aria-expanded',String(open));box.inert=!open;
 box.classList.toggle('shown',open)
}
document.addEventListener('click',e=>{if(!e.target.closest('.burger'))toggleMenu(false)},true);
document.addEventListener('focusin',e=>{if(!e.target.closest('.burger,#dropdown'))toggleMenu(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#dropdown.shown')){toggleMenu(false);$('.burger').focus()}
});
function shake(el){
 if(!el)return;
 el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')
}
document.addEventListener('invalid',e=>shake(e.target),true);
function toast(msg){
 if(/^(Informe|Inclua|Verifique|Marque|Preencha|Arquivo inválido|Link inválido|Escolha hoje)/.test(msg))shake(modal.open?modal:$('#main'));
 const t=$('#toast');
 (modal.open?modal:document.body).append(t);
 t.textContent=msg;clearTimeout(timer);
 t.classList.remove('leaving','arriving');void t.offsetWidth;t.classList.add('arriving');
 timer=setTimeout(()=>{
  t.classList.replace('arriving','leaving');
  timer=setTimeout(()=>{t.textContent='';t.classList.remove('leaving')},220)
 },3000)
}
const visibleCards='IntersectionObserver' in window?new IntersectionObserver(entries=>{
 entries.forEach(({target,isIntersecting})=>{
  if(isIntersecting){target.classList.add('revealed');visibleCards.unobserve(target)}
 })
},{threshold:0}):null;
let prevView=-1;
function decorate(){
 const main=$('#main');
 if(tab!==prevView){
  main.classList.remove('zoom');void main.offsetWidth;main.classList.add('zoom');prevView=tab
 }
 if(visibleCards){
  visibleCards.disconnect();
  $$('#main .card,#main .hero').forEach(el=>{
   if(el.getBoundingClientRect().top>=innerHeight)visibleCards.observe(el)
  })
 }
}
function fileLabel(name){
 const dot=name.lastIndexOf('.'), split=dot>0?dot:name.length;
 return '<div class="filename" title="'+esc(name)+'"><span class="name">'+esc(name.slice(0,split))+'</span><span class="ext">'+esc(name.slice(split))+'</span></div>'
}

function save(){try{localStorage.setItem(key,JSON.stringify(db));storageOK=true;return true}catch{storageOK=false;toast('Sem espaço ou acesso ao armazenamento. Exporte um backup.');return false}}
const blank=()=>({water:0,meals:[],sessions:[]}),read=(d=day)=>db.days[d]||blank(),record=()=>db.days[day]??=blank();
const plan=()=>db.plans.find(p=>p.id===read().plan)||db.plans.find(p=>p.id===plannedId(day))||db.plans.find(p=>p.id===db.current)||db.plans[0];
const isActive=()=>db.active&&db.active.date===day;
const minutes=p=>durations.includes(p.targetMin)?p.targetMin:Math.max(5,Math.round(p.ex.reduce((a,e)=>a+e.sets,0)*2.5/5)*5);
function show(title,body){
 document.body.append($('#toast'));modal.innerHTML='<div class="spread"><h2 id="dialogTitle">'+esc(title)+'</h2>'+ic('x','close','Fechar')+'</div>'+body;
 modal.setAttribute('aria-labelledby','dialogTitle');if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function dismiss(){document.body.append($('#toast'));modal.close();modal.innerHTML='';if(location.hash.startsWith('#ritmo='))queueMicrotask(incoming)}
modal.oncancel=e=>{e.preventDefault();dismiss()};
function refresh(msg){const ok=save();dismiss();render();if(msg&&ok)toast(msg)}
function goto(t){tab=+t;dismiss();render();window.scrollTo(0,0)}
function choose(d){day=d;goto(tab===2?2:0)}
const brand = 'ritmo<span>.</span>';
function welcome(){
 document.body.classList.add('intro');
 const main=$('#main');
 main.innerHTML=`<section class="welcome">
  <h1 class="wordmark">${wave()}</h1>${shoe()}
  <p>Treino, alimentação e água, no seu ritmo.</p>
  <p class="info">Seus registros ficam neste aparelho. Depois do primeiro acesso, você pode usar o app sem internet.</p>
  <button class="solid full" id="enter">Começar no aparelho</button>
 </section>`;
 $('#enter').onclick=()=>{
  main.innerHTML=`<form class="welcome" id="profile">
   <div class="wordmark">${brand}</div>
   <h1>Como podemos te chamar?</h1>
   <p>O nome aparece na saudação e pode ser alterado no perfil.</p>
   <label>Nome<input name="nickname" autocomplete="nickname" maxlength="32" placeholder="Seu nome" value=""></label>
   <button class="solid full" type="submit">Começar</button>
  </form>`;
  $('#profile').onsubmit=e=>{
   e.preventDefault();
   db.name=e.target.elements.nickname.value.trim()||db.name;
   save();render();incoming();openPreset();window.scrollTo(0,0);
  };
 };
}

function render(){
 document.body.classList.remove('intro');
 $('#top').innerHTML=topbar();
 const curr=day===today(),dow=fmt(day,{weekday:'long',day:'numeric',month:'long'});
 const monday=shift(day,-((date(day).getDay()+6)%7));
 const calendar=`<div class="title"><div><h1>${tab===2?'Nutrição':curr?'Olá, '+esc(db.name)+'!':'Meu diário'}</h1><p>${dow[0].toUpperCase()+dow.slice(1)}${date(day).getFullYear()!==new Date().getFullYear()?' de '+date(day).getFullYear():''}</p></div><div class="row">${curr?'':btn('Hoje','today','link')}${btn('<span>Calendário</span>','calendar','outline','calendar','Calendário')}</div></div>
 <div class="week">${['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map((w,i)=>{let d=shift(monday,i);return btn(w+'<b>'+date(d).getDate()+'</b>'+(read(d).sessions.length||cardioList(d).length?'<i></i>':''),'date:'+d,d===day?'picked':'','',w+' '+fmt(d))}).join('')}</div>`;
 const main=$('#main');
 main.innerHTML=(tab===0||tab===2?calendar:'')+(tab===1?training():tab===2?'<div class="narrow stack">'+macros()+waterPanel()+food()+'</div>':tab===3?historyPage():tab===4?community():tab===5?cardioPage():dashboard())+`<button class="status" data-do="settings">${icon(ready?'offline':'settings')}<span class="offline">${esc(offline)}</span></button>`;
 decorate();bindCardio();
 if(!storageOK)main.insertAdjacentHTML('afterbegin','<p class="danger">Armazenamento indisponível. Faça um backup antes de sair.</p>')
}
function hero(){
 if(isRestDay())return '<section class="hero">'+shoe()+'<div class="kicker">Seu plano</div><h2>Dia de descanso</h2><p>Recupere-se no seu ritmo.</p>'+btn('Escolher ficha','pick','start','list')+'</section>';
 const p=isActive()?db.active.plan:plan();
 if(!p)return '<div class="hero"><h2>Seu primeiro treino</h2>'+btn('Gerar treino','generate','start','plus')+'</div>';
 return `<section class="hero">${shoe()}<div class="kicker">${icon('gym')}${isActive()?'Treino em andamento':read().sessions.length?'Treinar novamente':'Treino do dia'}</div><h2 title="${esc(p.name)}">${esc(p.name)}</h2><div class="meta"><span>${icon('list')}${p.ex.length} exercício${p.ex.length>1?'s':''}</span><span>${icon('time')}~${minutes(p)} min</span></div>${day>today()?btn('Escolher ficha','pick','start','list'):btn(isActive()?'Continuar treino':'Iniciar treino','start','start','play')}</section>`
}
function exerciseList(p){
 return '<section class="card exerciseList"><div class="spread"><h2>Exercícios</h2>'+btn('Editar ficha','edit:'+p.id,'link','edit')+'</div>'+p.ex.map((e,i)=>'<div class="line">'+tile('gym')+'<div class="grow"><strong>'+esc(e.name)+'</strong><small>'+e.sets+' séries × '+e.reps+' repetições'+(e.kg!==''?' · '+e.kg+' kg':'')+'</small></div>'+ic('swap','swap:'+p.id+':'+i,'Trocar '+e.name)+'</div>').join('')+'</section>'
}
function dashboard(){
 const n=Object.values(db.days).reduce((a,d)=>a+d.sessions.length,0);
 return `<div class="columns dashboard"><div class="stack">${db.game?'<div class="card row">'+tile('star','t0')+'<div><strong>Nível '+(1+Math.floor(n/5))+' · '+n*20+' pontos</strong><small>'+ (5-n%5)+' treino(s) para subir de nível</small></div></div>':''}${hero()}<div class="spread shortcuts">${btn('Trocar ficha','pick','link','swap')}${btn(db.routine?'Minha semana':'Montar semana',db.routine?'tab:1':'quiz','link',db.routine?'calendar':'plus')}</div>${cardioTile()}${read().sessions.length?sessionList(day):''}${cardioList(day).length?'<section class="card"><h2>Cardio registrado</h2>'+cardioRows(day)+'</section>':''}${plan()&&!isRestDay()?exerciseList(plan()):''}</div><div class="stack">${waterPanel()}${food()}</div></div>`
}
function food(){
 const list=read().meals;
 return '<section class="card"><div class="spread"><h2>'+(tab===2?'Refeições do dia':'Alimentação')+'</h2>'+btn('Adicionar','meal','link','plus')+'</div>'+meals.map((m,i)=>{
 const entries=list.filter(e=>e.type===i);
 return '<div class="line">'+tile(foodIcons[i],'t'+i)+'<div class="grow"><strong>'+m+'</strong>'+(entries.length?entries.map(e=>'<button class="full" data-do="mealedit:'+e.id+'"><small>'+esc(e.time)+' · '+esc(e.text)+'</small></button>').join(''):'<small>Sem registro</small>')+'</div>'+ic('plus','meal:'+i,'Adicionar '+m,'circle')+'</div>'
 }).join('')+'</section>'
}

function training(){
 const p=plan();
 return '<div class="narrow stack"><div class="title" style="margin-bottom:0"><h1>Meus treinos</h1>'+btn('Ficha avulsa','generate','soft','plus')+'</div>'+cardioTile()+routinePanel()+(db.active?btn('Retomar '+esc(db.active.plan.name),'resume','soft','play'):'')+'<div class="card"><div class="spread"><h2>Fichas</h2>'+btn('Criar ficha','new','link','plus')+'</div>'+db.plans.map(x=>'<div class="line">'+tile('gym')+'<div class="grow"><strong>'+esc(x.name)+'</strong><small>'+x.ex.length+' exercícios · ~'+minutes(x)+' min</small></div>'+btn(x===p&&!isRestDay()?'Ativa':'Usar','use:'+x.id,x===p&&!isRestDay()?'soft':'outline')+ic('edit','edit:'+x.id,'Editar '+x.name)+'</div>').join('')+'</div>'+(p?hero()+(isRestDay()?'':exerciseList(p)):'')+'</div>'
}
function sessionList(d){
 return '<section class="card"><h3>Treinos concluídos</h3>'+read(d).sessions.map(s=>'<div class="line">'+tile('check','t1')+'<div class="grow"><strong>'+esc(s.name)+'</strong><small>'+s.ex.length+(s.ex.length===1?' exercício':' exercícios')+' · '+s.min+' min</small></div>'+btn('Ver treino','detail:'+d+':'+s.id,'link')+'</div>').join('')+'</section>'
}
function historyPage(){
 const days=Object.keys(db.days).filter(d=>{const r=read(d);return r.sessions.length||r.meals.length||r.water||cardioList(d).length}).sort().reverse();
 return '<div class="narrow stack"><div class="title" style="margin-bottom:0"><h1>Histórico</h1>'+btn('Calendário','calendar','outline','calendar')+'</div>'+(days.length?days.map(d=>{
 const r=read(d);
 return '<div class="card"><div class="spread"><h2>'+fmt(d)+'</h2>'+btn('Ver dia','date:'+d,'link')+'</div>'+cardioRows(d)+r.sessions.map(s=>'<div class="line">'+tile('gym')+'<div class="grow"><strong>'+esc(s.name)+'</strong><small>'+s.min+' min</small></div>'+btn('Detalhes','detail:'+d+':'+s.id,'link')+'</div>').join('')+r.meals.map(m=>'<div class="line">'+tile(foodIcons[m.type],'t'+m.type)+'<div class="grow"><strong>'+meals[m.type]+' · '+esc(m.time)+'</strong><small>'+esc(m.text)+'</small></div></div>').join('')+(r.water?'<div class="line">'+tile('drop')+r.water+' ml de água</div>':'')+(db.social?btn('Compartilhar resumo','shareday:'+d,'soft full pad','share'):'')+'</div>'
 }).join(''):'<div class="card empty"><h2>Seu diário começa hoje</h2><p>Treinos concluídos, cardio, refeições e água vão aparecer aqui por data.</p>'+btn('Abrir meu dia','today','solid')+'</div>')+'</div>'
}
const groups=['Corpo inteiro','Pernas e glúteos','Superiores','Costas e bíceps','Peito e tríceps','Ombros','Abdômen'];
const bank=[
 ['Agachamento livre','Afundo alternado','Elevação pélvica','Panturrilha em pé','Agachamento sumô','Passada reversa'],
 ['Remada invertida em barra fixa','Elevação em Y no solo','Elevação em W no solo','Rosca com resistência manual'],
 ['Flexão de braços','Flexão com joelhos apoiados','Flexão fechada','Flexão na parede'],
 ['Flexão pike','Toque nos ombros','Elevação de braços em T'],
 ['Abdominal curto','Abdominal bicicleta','Dead bug','Abdominal reverso','Bird dog']
],weights=[
 ['Agachamento com halter','Stiff com halteres','Afundo com halteres','Elevação pélvica com halter'],
 ['Remada unilateral','Rosca martelo','Remada curvada com halteres','Rosca alternada'],
 ['Supino com halteres no chão','Tríceps francês','Crucifixo no chão','Tríceps coice'],
 ['Elevação lateral','Desenvolvimento com halteres','Elevação frontal','Crucifixo inverso'],
 ['Abdominal com halter','Flexão lateral com halter']
],gym=[
 ['Leg press 45°','Cadeira extensora','Mesa flexora','Cadeira abdutora','Agachamento no smith'],
 ['Puxada frontal','Remada baixa','Rosca na polia','Remada articulada'],
 ['Supino máquina','Tríceps corda','Voador','Tríceps na barra'],
 ['Desenvolvimento máquina','Elevação lateral na polia','Voador inverso'],
 ['Abdominal na polia','Abdominal máquina']
];
const pools=[[0,1,2,3,4],[0],[1,2,3],[1],[2],[3],[4]];
function options(list,sel=0){return list.map((v,i)=>'<option value="'+i+'" '+(i===sel?'selected':'')+'>'+esc(v)+'</option>').join('')}
function field(l,n,v='',type='text',attrs='required'){return '<label>'+l+'<input name="'+n+'" value="'+esc(v)+'" type="'+type+'" '+attrs+'></label>'}
const submit=t=>'<button class="solid full" type="submit">'+t+'</button>';
function form(title,body,label,handler){
 show(title,'<form id="form">'+body+submit(label)+'</form>');
 $('#form').onsubmit=e=>{e.preventDefault();handler(Object.fromEntries(new FormData(e.target)))}
}
function mealEditor(type,id){
 const m=read().meals.find(x=>x.id===id);
 form(m?'Editar refeição':'Adicionar refeição','<label>Refeição<select name="type">'+options(meals,m?.type??Number(type||0))+'</select></label><div class="row">'+field('Dia','date',day,'date','required max="'+today()+'"')+field('Hora','time',m?.time||new Date().toTimeString().slice(0,5),'time')+'</div><label>Alimentos e quantidades<textarea name="text" required maxlength="1800" placeholder="Ex.: 2 ovos, cuscuz e café com leite">'+esc(m?.text)+'</textarea></label>'+(m?btn('Excluir refeição','removeMeal:'+m.id,'danger'):''),'Salvar refeição',f=>{
 if(!f.text.trim())return toast('Inclua um alimento.');
 if(m)record().meals=read().meals.filter(x=>x!==m);
 day=f.date;record().meals.push({id:id||uid(),type:+f.type,text:f.text.trim(),time:f.time});record().meals.sort((a,b)=>a.time.localeCompare(b.time));refresh('Refeição salva')
 })
}
function generator(){
 form('Gerar treino','<label>Foco<select name="focus">'+options(groups)+'</select></label><label>Equipamentos<select name="equipment">'+options(['Academia completa','Halteres e peso corporal','Só peso corporal'])+'</select></label><div class="row"><label>Duração aproximada<select name="duration">'+options(['20 minutos','30 minutos','45 minutos','60 minutos','80 minutos'],4)+'</select></label><label>Séries por exercício<select name="sets">'+options(['2 séries','3 séries','4 séries'],1)+'</select></label></div><label>Exercícios preferidos e restrições</label><small>Toque para priorizar ou excluir um exercício.</small><div id="choices" class="picklist"></div><small>A seleção é feita no aparelho. Revise a ficha e ajuste as séries e cargas com seu profissional.</small>','Montar ficha',f=>{
 const chosen=pool().filter(n=>prefs[n]!==2),priority=chosen.filter(n=>prefs[n]===1);
 if(!chosen.length)return toast('Inclua ao menos um exercício.');
 const eighty=f.duration==='4';
 const count=Math.max(1,Math.round([20,30,45,60,liftingMinutes()][f.duration]/((eighty?3:2.5)*(+f.sets+2))));
 let picked=priority.slice();
 for(const n of chosen)if(picked.length<count&&!picked.includes(n))picked.push(n);
 editor({name:groups[f.focus],targetMin:eighty?80:undefined,ex:picked.map(n=>makeEx(n,+f.sets+2))},true)
 });
 let prefs=Object.create(null);
 function pool(){
 const eq=+$('#form [name=equipment]').value;
 const a=pools[$('#form [name=focus]').value].map(i=>[...(eq===0?gym[i]:[]),...(eq<2?weights[i]:[]),...bank[i].filter(n=>!n.includes('barra fixa'))]);
 return Array.from({length:Math.max(...a.map(b=>b.length))},(_,i)=>a.map(b=>b[i])).flat().filter(Boolean)
 }
 function choices(){
 $('#choices').innerHTML=pool().map((n,i)=>'<button type="button" class="spread itempick" data-state="'+(prefs[n]||0)+'" data-choice="'+i+'">'+n+'<small>'+['Livre','Prioridade','Excluído'][prefs[n]||0]+'</small></button>').join('');
 $$('[data-choice]').forEach(b=>b.onclick=()=>{const n=pool()[b.dataset.choice];prefs[n]=((prefs[n]||0)+1)%3;b.querySelector('small').textContent=['Livre','Prioridade','Excluído'][prefs[n]];b.dataset.state=prefs[n]})
 }
 $('#form [name=focus]').onchange=$('#form [name=equipment]').onchange=choices;choices()
}
function editor(p={name:'',ex:[makeEx('')]},generated=false){
 form(generated?'Revisar treino':p.id?'Editar ficha':'Criar ficha',timing(p)+field('Nome da ficha','name',p.name,'text','required maxlength="55" placeholder="Ex.: Treino A"')+'<div class="fields" id="exs"></div>'+btn('Adicionar exercício','addEx','soft','plus')+(p.id?btn('Excluir ficha','deletePlan:'+p.id,'danger'):'')+'<small>As alterações valem para os próximos treinos. A sessão em andamento mantém a ficha original.</small>','Salvar ficha',f=>{
 const ex=$$('.editrow').map(r=>{const [n,s,rp,k]=[...r.querySelectorAll('input')].map(i=>i.value);return makeEx(n.trim(),+s,+rp,k===''?'':+k)});
 if(!f.name.trim()||!ex.length||ex.some(x=>!x.name))return toast('Preencha o nome da ficha e dos exercícios.');
 const item={name:f.name.trim(),id:p.id||uid(),ex,auto:!!p.auto,targetMin:p.targetMin};
 if(p.id)db.plans[db.plans.indexOf(p)]=item;else db.plans.push(item);
 if(!p.id||!p.auto){db.current=item.id;record().plan=item.id}refresh('Ficha salva')
 });
 p.ex.forEach(addExercise);
}
function addExercise(e=makeEx('')){
 $('#exs').insertAdjacentHTML('beforeend','<div class="editrow"><div class="row">'+field('Exercício','ex',e.name,'text','required maxlength="100"')+ic('x','removeEx','Remover exercício')+'</div><div class="row">'+field('Séries','sets',e.sets,'number','min="1" max="20" required')+field('Reps','reps',e.reps,'number','min="1" max="999" required')+field('Kg','kg',e.kg,'number','step="any" min="0" max="3000" inputmode="decimal"')+'</div></div>')
}
function swap(id,index){
 const p=db.plans.find(x=>x.id===id),e=p.ex[index];
 const names=[...bank,...weights,...gym].flat().filter(n=>!p.ex.some(x=>x.name===n));
 form('Trocar exercício','<p>Substituir '+esc(e.name)+' mantendo séries e repetições.</p><label>Novo exercício<select name="other">'+options(names.sort())+'</select></label>','Trocar',f=>{e.name=names[f.other];e.kg='';refresh('Exercício alterado')})
}
function start(){
 if(db.cardioTimer&&!db.active)return show('Cardio em andamento','<p>Salve ou descarte o cardio antes de iniciar a musculação.</p>'+btn('Abrir cardio','tab:5','solid full pad'));
 if(db.active&&db.active.date!==day)return show('Treino em andamento','<p>Você tem uma sessão de '+fmt(db.active.date)+'. Retome ou descarte essa sessão antes de iniciar outra.</p>'+btn('Retomar treino','resume','solid full pad'));
 if(!db.active){
 const p=plan();db.active={date:day,start:Date.now(),plan:JSON.parse(JSON.stringify(p)),sets:p.ex.map(e=>Array.from({length:e.sets},()=>({reps:e.reps,kg:e.kg,done:false})))};
 save();render()
 }
 session()
}
function session(){
 const a=db.active;
 show(a.plan.name,timing(a.plan)+'<p>'+fmt(day)+' · <span id="count"></span></p><small>Marque cada série realizada. Você pode fechar e retomar depois.</small><form id="work">'+a.plan.ex.map((e,i)=>'<div class="session"><h3>'+esc(e.name)+'</h3><div class="set"><small>#</small><small>Reps</small><small>Carga (kg)</small></div>'+a.sets[i].map((s,j)=>'<div class="set '+(s.done?'done':'')+'" data-i="'+i+'" data-j="'+j+'"><b>'+(j+1)+'</b><input type="number" min="1" max="999" inputmode="numeric" aria-label="Repetições" value="'+esc(s.reps)+'"><input type="number" min="0" max="3000" step="any" inputmode="decimal" placeholder="—" aria-label="Carga em kg" value="'+esc(s.kg)+'">'+ic('check','check','Marcar série '+(j+1),s.done?'solid':'outline')+'</div>').join('')+'</div>').join('')+btn('Descartar sessão','discard','danger')+'<div class="sticky">'+submit('Concluir treino')+'</div></form>');
 function count(){$('#count').textContent=a.sets.flat().filter(s=>s.done).length+' de '+a.sets.flat().length+' séries'}
 count();
 $$('.session .set[data-i]').forEach(row=>{
 const s=a.sets[row.dataset.i][row.dataset.j],[r,k]=row.querySelectorAll('input');
 row.oninput=()=>{s.reps=r.value;s.kg=k.value;save()};
 row.querySelector('button').setAttribute('aria-pressed',String(s.done));
 row.querySelector('button').onclick=()=>{if(!s.done&&(!+r.value||!r.checkValidity()||!k.checkValidity()))return toast('Verifique as repetições e a carga.');s.done=!s.done;row.querySelector('button').setAttribute('aria-pressed',String(s.done));row.classList.toggle('done',s.done);row.querySelector('button').className=s.done?'solid':'outline';save();count()}
 });
 $('#work').onsubmit=ev=>{
 ev.preventDefault();
 const ex=a.plan.ex.map((e,i)=>({name:e.name,sets:a.sets[i].filter(s=>s.done)})).filter(x=>x.sets.length);
 if(!ex.length||ex.some(e=>e.sets.some(s=>!+s.reps)))return toast('Marque as séries feitas e informe as repetições.');
 const n=ex.reduce((v,e)=>v+e.sets.length,0);
 form('Concluir treino','<p>Séries marcadas para o histórico: '+n+'.</p>'+field('Duração sem o cardio (minutos)','min',Math.min(1440,Math.max(1,Math.round((Date.now()-a.start)/60000))),'number','min="1" max="1440" required')+btn('Voltar às séries','resume','soft'),'Salvar no histórico',f=>{
 record().sessions.push({id:uid(),name:a.plan.name,min:+f.min,ex});db.active=null;tab=0;refresh(db.game?'Treino concluído! +20 pontos':'Treino salvo no histórico')
 })
 }
}
function detail(d,id,sharing=false){
 const s=read(d).sessions.find(x=>x.id===id);
 const txt=s.name+' · '+fmt(d)+' · '+s.min+' min\n\n'+s.ex.map(e=>e.name+'\n'+e.sets.map(z=>z.reps+' reps'+(z.kg!==''?' × '+z.kg+' kg':'')).join(' · ')).join('\n\n');
 if(sharing)return share(txt);
 show('Resumo do treino','<div class="log">'+esc(txt)+'</div>'+(db.social?btn('Compartilhar treino','share:'+d+':'+id,'soft full pad','share'):'')+btn('Excluir registro','deleteLog:'+d+':'+id,'danger full pad'))
}
function settings(){
 const toggles=[['game','Gamificação','20 pontos por treino concluído e um nível a cada cinco treinos.'],['social','Compartilhar com amigos','Exibe a opção de compartilhar no histórico. Você escolhe o conteúdo e o destinatário.']];
 show('Configurações','<div class="fields">'+field('Como podemos te chamar?','nickname',db.name,'text','maxlength="24" required')+'<div>'+toggles.map(([k,l,t])=>'<div class="line"><div class="grow"><strong>'+l+'</strong><small>'+t+'</small></div><button type="button" role="switch" aria-label="'+l+'" aria-checked="'+db[k]+'" class="switch" data-do="toggle:'+k+'"></button></div>').join('')+'</div><div><h3>Uso offline</h3><small class="offline">'+esc(offline)+'</small><small>Para instalar no iPhone, abra no Safari, toque em Compartilhar e em Adicionar à Tela de Início. Abra pelo ícone com internet na primeira vez.</small></div><div><h3>Seus dados</h3><small>Ficam neste navegador ou app, sem sincronização. Limpar os dados pode apagar o histórico. Guarde o backup em um lugar privado.</small></div><div class="actions">'+btn('Exportar backup','export')+btn('Importar backup','import')+'</div><input type="file" id="file" accept=".json,application/json" hidden style="display:none">'+btn('Concluir','saveSettings','solid')+'</div>');
 $('[name=nickname]').onchange=ev=>{db.name=ev.target.value.trim()||db.name;save();render()};
 $('#file').onchange=async e=>{
 try{
 const f=e.target.files[0];if(!f)return;
 const data=JSON.parse(await f.text());validate(data);verifyExtra(data);
 confirmBox('Restaurar backup?','Substitui os dados atuais por '+data.plans.length+' ficha(s) e '+Object.keys(data.days).length+' dia(s) do arquivo.',()=>{
 const prev=db;db=data;db.social=false;
 if(!save()){db=prev;return}day=today();goto(0);toast('Backup restaurado. Compartilhamento desligado.')
 },'Restaurar',f.name)
 }catch{toast('Arquivo inválido. Selecione um backup do Ritmo.')}
 }
}
function validate(b){
 const check=x=>{if(!x)throw Error('invalid')},id=x=>typeof x==='string'&&/^[a-z0-9]{1,60}$/.test(x),str=x=>typeof x==='string'&&x.trim().length>0,dayOK=x=>/^\d{4}-\d\d-\d\d$/.test(x)&&iso(date(x))===x,arr=Array.isArray,num=(x,m)=>Number.isInteger(x)&&x>0&&x<=m,kg=x=>x===''||Number.isFinite(+x)&&+x>=0&&+x<=3000;
 const validPlan=p=>id(p.id)&&str(p.name)&&arr(p.ex)&&p.ex.length&&p.ex.every(e=>str(e.name)&&num(e.reps,999)&&num(e.sets,20)&&kg(e.kg));
 check(b.v===1&&str(b.name)&&typeof b.game==='boolean'&&typeof b.social==='boolean'&&arr(b.plans)&&b.plans.every(validPlan)&&b.days&&typeof b.days==='object'&&!arr(b.days));
 for(const [key,r] of Object.entries(b.days)){
 check(dayOK(key)&&Number.isInteger(r.water)&&r.water>=0&&arr(r.meals)&&arr(r.sessions));
 for(const m of r.meals)check(id(m.id)&&str(m.text)&&str(m.time)&&num(m.type+1,4));
 for(const s of r.sessions)check(id(s.id)&&str(s.name)&&num(s.min,1440)&&arr(s.ex)&&s.ex.every(e=>str(e.name)&&arr(e.sets)&&e.sets.every(z=>kg(z.kg)&&num(+z.reps,999))))
 }
 if(b.active){let a=b.active;check(validPlan(a.plan)&&dayOK(a.date)&&Number.isFinite(a.start)&&arr(a.sets)&&a.plan.ex.every((e,i)=>arr(a.sets[i])&&a.sets[i].length===e.sets&&a.sets[i].every(z=>kg(z.kg)&&typeof z.done==='boolean'&&(z.reps===''||num(+z.reps,999)))))}
}
function confirmBox(title,msg,handler,label='Excluir',file=''){
 show(title,(file?fileLabel(file):'')+'<p>'+esc(msg)+'</p><div class="actions pad">'+btn('Cancelar','close')+btn(label,'confirm','danger')+'</div>');$('[data-do=confirm]').onclick=handler
}
function share(txt){
 if(!db.social)return;
 show('Compartilhar resumo','<p>Confira o conteúdo antes de enviar.</p><textarea id="summary" rows="7" aria-label="Resumo editável">'+esc(txt)+'</textarea><div class="actions pad">'+btn('Copiar','copy','outline')+(navigator.share?btn('Compartilhar','send','solid','share'):'')+'</div>');
 $('[data-do=copy]').onclick=async()=>{try{await navigator.clipboard.writeText($('#summary').value);toast('Resumo copiado')}catch{$('#summary').select();toast('Selecione Copiar no menu do aparelho.')}};
 if(navigator.share)$('[data-do=send]').onclick=async()=>{try{await navigator.share({text:$('#summary').value})}catch(e){if(e.name!=='AbortError')toast('Use Copiar para compartilhar.')}};
}
document.addEventListener('click',event=>{
 const b=event.target.closest('[data-do]');if(!b)return;
 const [action,arg,extra]=b.dataset.do.split(':');
 const p=db.plans.find(p=>p.id===arg);
 switch(action){
 case 'close':dismiss();break;
 case 'today':day=today();goto(tab===2&&b.className!=='logo'?2:0);break;
 case 'tab':goto(arg);break;
 case 'date':choose(arg);break;
 case 'calendar':form('Calendário',field('Ir para o dia','date',day,'date','required min="1900-01-01" max="2200-12-31"')+btn('Hoje','today','soft'),'Abrir dia',f=>choose(f.date));break;
 case 'meal':mealEditor(arg);break;
 case 'mealedit':mealEditor(null,arg);break;
 case 'removeMeal':confirmBox('Excluir refeição?','O registro será removido do diário.',()=>{record().meals=read().meals.filter(m=>m.id!==arg);refresh('Refeição excluída')});break;
 case 'menu':toggleMenu(b.getAttribute('aria-expanded')!=='true');break;
 case 'hydration':hydration();break;
 case 'water':addWater(+arg);break;
 case 'customWater':customWater();break;
 case 'nutrition':nutrition();break;
 case 'science':science();break;
 case 'quiz':routineQuiz();break;
 case 'five':fivePreset();break;
 case 'viewplan':if(p)show(p.name,timing(p)+exerciseList(p));break;
 case 'generate':generator();break;
 case 'new':editor();break;
 case 'edit':editor(p);break;
 case 'swap':swap(arg,+extra);break;
 case 'addEx':addExercise();$$('.editrow').at(-1).querySelector('input').focus();break;
 case 'removeEx':b.closest('.editrow').remove();break;
 case 'deletePlan':confirmBox('Excluir ficha?','Os treinos já concluídos continuarão no histórico.',()=>{db.plans=db.plans.filter(x=>x!==p);refresh('Ficha excluída')});break;
 case 'use':record().plan=arg;db.current=arg;refresh(isActive()?'Ficha selecionada para a próxima sessão':'Ficha selecionada');break;
 case 'pick':show('Escolher ficha','<div class="fields">'+db.plans.map(x=>btn(esc(x.name),'use:'+x.id,'outline itempick','gym')).join('')+btn('Gerar treino','generate','solid','plus')+btn('Criar ficha manual','new','soft')+'</div>');break;
 case 'start':start();break;
 case 'resume':day=db.active.date;render();session();break;
 case 'discard':confirmBox('Descartar sessão?','As séries desta sessão serão perdidas.',()=>{db.active=null;refresh('Sessão descartada')},'Descartar');break;
 case 'detail':detail(arg,extra);break;
 case 'deleteLog':confirmBox('Excluir treino?','A ficha continuará disponível.',()=>{read(arg).sessions=read(arg).sessions.filter(x=>x.id!==extra);refresh('Registro excluído')});break;
 case 'settings':settings();break;
 case 'saveSettings':db.name=$('[name=nickname]').value.trim()||db.name;refresh('Configurações salvas');break;
 case 'toggle':db[arg]=!db[arg];b.setAttribute('aria-checked',db[arg]);save();render();break;
 case 'share':detail(arg,extra,true);break;
 case 'shareday':share('Ritmo · '+fmt(arg)+'\n'+read(arg).sessions.map(s=>s.name+' · '+s.min+' min').join('\n')+'\n'+read(arg).meals.length+' registro(s) de alimentação · '+read(arg).water+' ml de água');break;
 case 'export':{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='Ritmo-'+today()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);break}
 case 'import':$('#file').click();break;
 default:if(/Cardio$|^cardioPlan$/.test(action))cardioAction(action,arg,extra);else socialAction(action,arg,extra,b)
 }
});
function statusText(txt){offline=txt;$$('.offline').forEach(s=>s.textContent=txt)}
async function setupOffline(){
 try{
 if(!('serviceWorker'in navigator)||!window.isSecureContext)throw Error();
 await navigator.serviceWorker.register('./sw.js');
 const timeout=setTimeout(()=>statusText('Acesso offline pendente. Reabra com internet.'),15000);
 const reg=await navigator.serviceWorker.ready;
 const channel=new MessageChannel();
 channel.port1.onmessage=e=>{
 clearTimeout(timeout);ready=e.data;
 statusText(ready?'Disponível offline':'Arquivos incompletos. Reconecte e abra novamente.');
 if(ready&&!document.body.classList.contains('intro')&&!modal.open&&!localStorage.getItem('ritmo-offline-ok')){toast('Pronto para usar offline');localStorage.setItem('ritmo-offline-ok','1')}
 };
 reg.active.postMessage('check',[channel.port2])
 }catch{statusText('Offline indisponível. Abra o site por HTTPS e permita o armazenamento.')}
}
let last=today();
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&last!==today()){if(day===last&&!modal.open&&!db.active)day=today();last=today();if(!document.body.classList.contains('intro'))render()}
});
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue&&!modal.open){db=JSON.parse(e.newValue);render()}});
if(known){render();incoming();openPreset()}else welcome();
setupOffline()

'use strict';
// O bloco do plano e o cronômetro de uma sessão avulsa têm durações independentes.
const cardioKinds=['Caminhada','Bicicleta','Corrida','Elíptico','Escada','Remo','Dança','Outro'];
const cardioSlots=[15,20,25,30,35,40];
const cardioMinutes=()=>db.cardioMinutes??30;
const liftingMinutes=()=>65-cardioMinutes();
const cardioSetLimit=()=>Math.max(8,Math.floor(liftingMinutes()/2.5));
const cardioList=d=>read(d).cardio||[];
const cardioTotal=d=>cardioList(d).reduce((n,x)=>n+x.seconds,0);
const clockText=sec=>[Math.floor(sec/60),sec%60].map(x=>String(x).padStart(2,'0')).join(':');
const cardioTime=sec=>sec%60?Math.floor(sec/60)+' min '+(sec%60)+' s':(sec/60)+' min';
const elapsed=t=>Math.min(t.minutes*60000,t.used+(t.start===null?0:Math.max(0,Date.now()-t.start)));
const remaining=t=>Math.ceil((t.minutes*60000-elapsed(t))/1000);
let displayTick;
function cardioTile(){
 const t=db.cardioTimer, done=cardioTotal(day);
 const planned=!isRestDay()&&plan()?.targetMin===80;
 return `<button class="card cardioTile" data-do="tab:5">${tile('pulse')}<span class="grow"><strong>Cardio${planned?' · '+cardioMinutes()+' min':''}</strong>
 <small>${t?(remaining(t)?(t.start===null?'Pausado':'Em andamento'):'Pronto para salvar'):done?cardioTime(done)+' registrados':planned?'Tempo reservado na sua ficha':'Iniciar uma sessão avulsa'}</small></span>${icon('arrow')}</button>`
}
function cardioRows(d){
 return cardioList(d).map(x=>`<div class="line">${tile('pulse')}<div class="grow"><strong>${cardioKinds[x.kind]}</strong><small>Cardio · ${cardioTime(x.seconds)}</small></div>${ic('trash','deleteCardio:'+d+':'+x.id,'Excluir registro de cardio')}</div>`).join('')
}
function cardioPage(){
 const t=db.cardioTimer,goal=cardioMinutes();
 const monday=shift(today(),-((date(today()).getDay()+6)%7));
 const days=weekdays.map((_,i)=>shift(monday,i)),total=days.reduce((n,d)=>n+cardioTotal(d),0);
 const max=Math.max(goal*60,...days.map(cardioTotal));
 const completed=t&&!remaining(t);
 const kind=t?.kind??db.cardioKind??0;
 const duration=t?.minutes??goal;
 return `<div class="narrow stack cardioPage">
 <div class="title"><h1>Cardio</h1>${btn('Ajustar plano','cardioPlan','soft','settings')}</div>
 <section class="card timerCard">
 <div class="spread"><h2>${t?cardioKinds[kind]:'Sua sessão'}</h2>${t?btn('Descartar','discardCardio','link'):btn('Já fiz','manualCardio','link','check')}</div>
 <div class="dial">
 <svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="101"/><circle class="arc" style="stroke-dashoffset:${t?1-remaining(t)/(t.minutes*60):0}" cx="110" cy="110" r="101" pathLength="1"/></svg>
 <div>${icon('pulse')}<strong id="cardioClock" role="timer" aria-label="Tempo restante">${clockText(t?remaining(t):duration*60)}</strong><small id="clockState">${!t?'Minutos e segundos':completed?'Tempo concluído':t.start===null?'Em pausa':'Tempo restante'}</small></div>
 </div>
 ${!t?`<form id="cardioSetup">
 <div class="row">${pickField('Atividade','kind',cardioKinds,kind)}${field('Minutos','minutes',goal,'number','required min="1" max="180" step="1" inputmode="numeric"')}</div>
 <small>Alterar os minutos aqui vale só para esta sessão.</small>
 <button type="submit" class="solid full">${icon('play')}Iniciar cardio</button>
 </form>`:`<div class="fields"><small>${fmt(t.date)} · ${t.minutes} min planejados</small>
 ${completed?'':btn(t.start===null?'Retomar':'Pausar','toggleCardio','solid full',t.start===null?'play':'pause')}
 ${btn(completed?'Salvar cardio':'Encerrar e salvar','finishCardio',completed?'solid full':'outline full','check')}</div>`}
 </section>
 <section class="card"><div class="spread"><h2>Esta semana</h2><strong>${cardioTime(total)}</strong></div>
 <div class="bars cardioBars">${days.map((d,i)=>`<button data-do="date:${d}" aria-label="${fmt(d)}, ${cardioTime(cardioTotal(d))}"><span>${cardioTotal(d)?amount(cardioTotal(d)/60,1):'–'}</span><i style="height:${Math.max(3,cardioTotal(d)/max*55)}px"></i>${weekdays[i]}</button>`).join('')}</div>
 <small>Minutos registrados de segunda a domingo.</small>
 ${days.slice().reverse().filter(d=>cardioList(d).length).map(d=>'<h3 class="pad">'+fmt(d,{weekday:'long',day:'numeric',month:'short'})+'</h3>'+cardioRows(d)).join('')}
 </section>
 <section class="card"><h2>Nas fichas de 80 minutos</h2>${timing({targetMin:80})}
 ${btn('Ajustar o tempo de cardio','cardioPlan','link','edit')}</section></div>`
}
function bindCardio(){
 clearInterval(displayTick);
 if(tab!==5)return;
 const f=$('#cardioSetup');
 if(f){
  f.oninput=()=>{$('#cardioClock').textContent=f.elements.minutes.validity.valid?clockText(+f.elements.minutes.value*60):'–:–'};
  f.onsubmit=e=>{
   e.preventDefault();
   if(db.active)return show('Musculação em andamento','<p>Finalize sua sessão de musculação antes de iniciar o cronômetro de cardio para registrar os tempos separadamente.</p>'+btn('Voltar à musculação','resume','solid full pad'));
   db.cardioKind=+f.elements.kind.value;
   db.cardioTimer={kind:db.cardioKind,minutes:+f.elements.minutes.value,date:today(),used:0,start:Date.now()};
   refresh()
  };
  return
 }
 const t=db.cardioTimer;
 if(t&&t.start!==null&&$('#clockState').textContent==='Tempo restante'){
  displayTick=setInterval(()=>{
   if(tab!==5||db.cardioTimer!==t){clearInterval(displayTick);return}
   const left=remaining(t);$('#cardioClock').textContent=clockText(left);$('.arc').style.strokeDashoffset=1-left/(t.minutes*60);
   if(!left){clearInterval(displayTick);render();toast('Tempo concluído. Salve seu cardio.')}
  },500)
 }
}
function configureCardio(){
 form('Cardio no plano de 80 min',pickField('Tempo exclusivo de cardio','slot',cardioSlots.map(n=>n+' minutos'),cardioSlots.indexOf(cardioMinutes()))+
 '<p id="splitInfo" aria-live="polite"></p><small>O ajuste vale para as fichas de 80 minutos. As séries já salvas serão mantidas. Para adaptar o número de séries, refaça a semana em Treinos. O cronômetro em andamento não muda.</small>','Salvar divisão',f=>{
  db.cardioMinutes=cardioSlots[+f.slot];refresh('Divisão atualizada')
 });
 const slot=$('#form [name=slot]');
 slot.onchange=()=>{const n=cardioSlots[+slot.value];$('#splitInfo').textContent='10 min de aquecimento, '+(65-n)+' min de musculação, '+n+' min de cardio e 5 min de volta à calma.'};
 slot.onchange()
}
function saveCardio(date,kind,seconds){
 const r=db.days[date]??=blank();
 (r.cardio??=[]).push({id:uid(),kind,seconds});
 db.cardioKind=kind;day=date;
 refresh('Cardio salvo no histórico')
}
function cardioAction(action,arg,extra){
 const t=db.cardioTimer;
 switch(action){
 case 'cardioPlan':configureCardio();break;
 case 'toggleCardio':
  if(!t)return;
  if(t.start===null)t.start=Date.now();else{t.used=elapsed(t);t.start=null}
  refresh();break;
 case 'discardCardio':
  confirmBox('Descartar cardio?','O tempo desta sessão será perdido.',()=>{delete db.cardioTimer;refresh('Sessão descartada')},'Descartar');break;
 case 'finishCardio':{
  if(!t)return;
  const seconds=Math.floor(elapsed(t)/1000);
  if(seconds<1)return toast('O cronômetro ainda não completou um segundo.');
  t.used=elapsed(t);t.start=null;save();render();
  show('Salvar cardio?',`<p>${cardioKinds[t.kind]} · ${cardioTime(seconds)}</p><small>${fmt(t.date)}</small><div class="actions pad">${btn('Voltar','close')}${btn('Salvar','confirmCardio','solid')}</div>`);
  $('[data-do=confirmCardio]').onclick=()=>{if(db.cardioTimer===t){delete db.cardioTimer;saveCardio(t.date,t.kind,seconds)}};
  break
 }
 case 'manualCardio':
  form('Registrar cardio',pickField('Atividade','kind',cardioKinds,db.cardioKind??0)+field('Data','date',today(),'date','required min="1900-01-01" max="'+today()+'"')+field('Duração em minutos','minutes',cardioMinutes(),'number','required min="1" max="1440" step="1"'),'Salvar no histórico',f=>saveCardio(f.date,+f.kind,+f.minutes*60));break;
 case 'deleteCardio':
  confirmBox('Excluir cardio?','Este registro será removido do histórico.',()=>{read(arg).cardio=cardioList(arg).filter(x=>x.id!==extra);refresh('Cardio excluído')});break
 }
}
function validateCardio(data,valid){
 const kind=n=>Number.isInteger(n)&&n>=0&&n<cardioKinds.length;
 if(data.cardioMinutes!==undefined)valid(cardioSlots.includes(data.cardioMinutes));
 if(data.cardioKind!==undefined)valid(kind(data.cardioKind));
 const t=data.cardioTimer;
 if(t!=null)valid(kind(t.kind)&&Number.isInteger(t.minutes)&&t.minutes>0&&t.minutes<=180&&Number.isSafeInteger(t.used)&&t.used>=0&&t.used<=t.minutes*60000&&(t.start===null||Number.isSafeInteger(t.start)&&t.start>0)&&typeof t.date==='string'&&/^\d{4}-\d\d-\d\d$/.test(t.date)&&iso(date(t.date))===t.date);
 for(const r of Object.values(data.days)){
  if(r.cardio!==undefined)valid(Array.isArray(r.cardio)&&r.cardio.every(x=>kind(x.kind)&&typeof x.id==='string'&&/^[a-z0-9]{1,60}$/.test(x.id)&&Number.isInteger(x.seconds)&&x.seconds>0&&x.seconds<=86400))
 }
}

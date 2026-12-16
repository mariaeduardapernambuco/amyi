'use strict';
// Os resultados são calculados localmente. O diário guarda a referência de cada dia registrado.
const amount=(n,precision=0)=>n.toLocaleString('pt-BR',{maximumFractionDigits:precision});
const volume=ml=>ml>=1000?amount(ml/1000,2)+' L':amount(ml)+' ml';
const waterGoal=kg=>Math.round(kg*35*.8/50)*50;
const pickField=(label,name,values,index=0)=>'<label>'+label+'<select name="'+name+'">'+options(values,index)+'</select></label>';
const weightField=kg=>field('Peso (kg)','weight',kg||'','number','required inputmode="decimal" step="0.1" min="30" max="300"');
const consent=label=>'<label class="agree"><input type="checkbox" required>'+label+'</label>';
const sources=()=>btn('Como calculamos','science','link');
function waterPanel(){
 const ml=read().water, goal=read().waterGoal||db.waterGoal, future=day>today();
 const progress=goal?Math.floor(ml/goal*100):0;
 return `<section class="card water">
 <div class="spread"><h2>${icon('drop')} Hidratação</h2>${btn(goal?'Ajustar meta':'Calcular pelo peso','hydration','link')}</div>
 <div class="spread hydration"><div><strong>${volume(ml)}</strong>${goal?' de '+volume(goal):(day===today()?' hoje':' no dia')}</div>${goal?'<b>'+progress+'%</b>':''}</div>
 ${goal?`<progress value="${Math.min(ml,goal)}" max="${goal}" aria-label="Meta de líquidos"></progress><small>${ml>=goal?'Referência atingida. Respeite a sede.':volume(goal-ml)+' para a referência do dia'} · Água e bebidas</small>`:'<small>Informe seu peso para estimar uma referência diária de líquidos.</small>'}
 ${future?'<small>O registro fica disponível na data escolhida.</small>':`<div class="drinkbuttons">${ic('minus','water:-250','Remover 250 ml','outline')}${btn('250 ml','water:250','solid','plus','Adicionar 250 ml')}${btn('500 ml','water:500','soft','plus','Adicionar 500 ml')}${btn('Outro','customWater','outline')}</div>`}
 ${weekWater()}</section>`
}
function weekWater(){
 const end=day>today()?today():day;
 const days=Array.from({length:7},(_,i)=>shift(end,i-6));
 const sum=days.reduce((a,d)=>a+read(d).water,0);
 const max=Math.max(1,...days.map(d=>read(d).water),db.waterGoal||0);
 return `<details><summary>Últimos 7 dias · ${volume(sum)} registrados</summary>
 <div class="bars">${days.map(d=>`<button data-do="date:${d}" aria-label="${fmt(d)}, ${read(d).water} ml"><span>${read(d).water?amount(read(d).water/1000,2):'–'}</span><i style="height:${Math.max(3,read(d).water/max*55)}px"></i>${fmt(d,{weekday:'short'}).slice(0,3)}</button>`).join('')}</div>
 <small>Litros por dia · média registrada de ${volume(Math.round(sum/7))} por dia. Dias sem registro contam como zero.</small></details>`
}
function hydration(){
 form('Sua meta de líquidos',weightField(db.weight)+'<div id="estimate" aria-live="polite"></div>'+
 field('Meta manual em ml (opcional)','goal',db.manualWater||'','number','min="1" max="10000" step="1" inputmode="numeric"')+
 '<small>A conta usa 35 ml/kg de água total e supõe 20% vindos da comida. É uma aproximação. Clima, suor e refeições mudam a necessidade. Distribua os líquidos ao longo do dia, sem forçar.</small>'+
 consent('Sou adulta(o) e não tenho restrição de líquidos, doença renal ou cardíaca, gestação ou amamentação. Nesses casos, a meta precisa de orientação individual.')+sources(),'Salvar meta',f=>{
  db.weight=+f.weight;db.manualWater=+f.goal||0;db.waterGoal=db.manualWater||waterGoal(db.weight);
  if(db.days[today()])db.days[today()].waterGoal=db.waterGoal;
  day=today();refresh('Meta de líquidos atualizada')
 });
 const w=$('#form [name=weight]');
 w.oninput=()=>{$('#estimate').innerHTML=w.value&&w.validity.valid?`<p>Água total estimada · ${volume(Math.round(w.value*35))}</p><strong>Água e bebidas · cerca de ${volume(waterGoal(w.value))}/dia</strong>`:''};w.oninput()
}
function addWater(ml,replace=false){
 if(day>today())return toast('Escolha hoje ou uma data passada.');
 const r=record();
 if(!r.waterGoal&&db.waterGoal)r.waterGoal=db.waterGoal;
 r.water=Math.max(0,(replace?0:r.water)+ml);
 const open=$('.water details')?.open;
 refresh();
 if(open&&$('.water details'))$('.water details').open=true
}
function customWater(){
 form('Registrar água',pickField('Ação','action',['Adicionar ao dia','Corrigir o total do dia'])+
 field('Volume em ml','ml','','number','required min="0" max="20000" inputmode="numeric"')+'<p>Total atual · '+volume(read().water)+'</p>','Salvar',f=>addWater(+f.ml,f.action==='1'))
}
// Equações EER para manutenção, DRI 2023, adultos de 19 anos ou mais.
function nutrientTarget(p){
 const {weight:w,height:h,age:a,sex,level,training}=p;
 const coeffs=[
 [[584.90,5.72,11.71],[575.77,6.60,12.14],[710.25,6.54,12.34],[511.83,9.07,12.56]],
 [[753.07,6.50,14.10],[581.47,8.30,14.94],[1004.82,6.52,15.91],[-517.88,15.61,19.11]]
 ];
 const [base,ch,cw]=coeffs[sex][level];
 const kcal=Math.round(base-(sex?10.83:7.01)*a+ch*h+cw*w);
 const protein=training?[1.4,1.6,2][training-1]*w:Math.max(.8*w,kcal*.15/4);
 const share=protein*4/kcal;
 if(!Number.isFinite(share)||share>.35||share<.10||kcal<1200)return null;
 const fats=Math.min(.30,.55-share)*kcal/9;
 const carbs=(kcal-4*protein-9*fats)/4;
 if(carbs<130)return null;
 return {kcal,values:[protein,carbs,fats].map(Math.round)}
}
function nutrition(){
 const p=db.nutrition||{};
 form('Seus macronutrientes','<p>Estimativa de manutenção para adultos a partir de 19 anos. Considere sua rotina da semana toda.</p>'+
 '<div class="row">'+field('Idade','age',p.age||'','number','required min="19" max="110"')+field('Altura (cm)','height',p.height||'','number','required min="110" max="240" step="0.1"')+'</div>'+
 '<div class="row">'+weightField(db.weight)+pickField('Equação por sexo','sex',['Feminina','Masculina'],p.sex)+'</div>'+
 pickField('Atividade diária','level',['Inativa · rotina sentada','Pouco ativa · caminhadas leves','Ativa · bastante movimento','Muito ativa · esforço prolongado'],p.level)+
 pickField('Prática e objetivo','training',['Sem treino regular','Exercício regular','Musculação e ganho de massa','Musculação intensa e frequente'],p.training)+
 consent('Não estou em gestação ou amamentação e não tenho doença renal, restrição de líquidos ou necessidade de dieta clínica. Se tiver, vou procurar orientação individual.')+
 '<small>O peso também atualiza o cálculo de água. Uma meta manual tem prioridade. Sem déficit ou superávit automático.</small>'+sources(),'Ver estimativas',f=>{
 const input=Object.fromEntries(Object.entries(f).map(([k,v])=>[k,+v]));
 if(!nutrientTarget(input))return show('Avaliação individual','<p>Os valores informados não geram uma distribuição adequada nas faixas usadas. Confira os dados e procure um nutricionista.</p>'+btn('Revisar dados','nutrition','solid full pad'));
 db.weight=input.weight;delete input.weight;db.nutrition=input;
 db.waterGoal=db.manualWater||waterGoal(db.weight);
 if(db.days[today()])db.days[today()].waterGoal=db.waterGoal;
 tab=2;day=today();refresh('Referências atualizadas');window.scrollTo(0,0)
 })
}
function macros(){
 const p=db.nutrition,target=p&&nutrientTarget({...p,weight:db.weight});
 return `<section class="card macros"><div class="spread"><h2>Macronutrientes</h2>${target?btn('Ajustar','nutrition','link','edit'):''}</div>
 ${target?`<p>Manutenção · cerca de ${amount(target.kcal)} kcal/dia</p>
 <div class="macrogrid">${target.values.map((n,i)=>`<div><strong>${n} g</strong><small>${['Proteínas','Carboidratos','Gorduras'][i]}</small></div>`).join('')}</div>
 <small>Referências por dia para ${amount(db.weight,1)} kg. ${p.training?'Proteína de '+amount([0,1.4,1.6,2][p.training],1)+' g/kg. ':''}Os registros de refeições são descritivos.</small>${sources()}`:
 '<p>Calcule seus valores diários de proteína, carboidrato e gordura.</p>'+btn('Responder questionário','nutrition','solid full pad') }
 </section>`
}
function science(){
 if(modal.open&&$('#form')){
  const existing=modal.querySelector('.refs');
  if(existing){existing.remove();return}
  const link=modal.querySelector('[data-do=science]');
  link.insertAdjacentHTML('afterend',explanation());
  link.nextElementSibling.scrollIntoView({block:'nearest'});return
 }
 show('De onde vêm os valores',explanation())
}
function explanation(){return `<div class="fields refs">
 <div><h3>Água</h3><p>Usamos 35 ml/kg como aproximação de água total. A parcela das bebidas é estimada em 80%, arredondada para 50 ml. A composição da alimentação e o suor podem mudar bastante essa divisão.</p>
 <a href="https://www.agenciabrasilia.df.gov.br/web/guest/topicos?delta=8&sort=createDate-&start=3&tag=hidrata%C3%A7%C3%A3o" target="_blank" rel="noopener">Agência Brasília</a> · <a href="https://www.nationalacademies.org/read/10925/chapter/2" target="_blank" rel="noopener">National Academies</a></div>
 <div><h3>Energia e nutrientes</h3><p>As equações de manutenção usam idade, sexo, altura, peso e atividade. Sem treino regular usamos 15% da energia para proteína, com mínimo de 0,8 g/kg. Para quem treina, usamos de 1,4 a 2 g/kg conforme a resposta. Gordura começa em 30% da energia e diminui até 20% para reservar pelo menos 45% para carboidratos. Usamos 4, 4 e 9 kcal/g para proteínas, carboidratos e gorduras.</p>
 <a href="https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/equations-estimate-energy-requirement.html" target="_blank" rel="noopener">Health Canada</a> · <a href="https://www.ncbi.nlm.nih.gov/books/NBK208874/" target="_blank" rel="noopener">Faixas de referência</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/28642676/" target="_blank" rel="noopener">Proteína no exercício</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/28698222/" target="_blank" rel="noopener">Morton et al.</a></div>
 <div><h3>Treino de força</h3><p>Priorizamos frequência, progressão e grandes grupos musculares. Para hipertrofia, cerca de dez séries semanais por grupo é uma referência para evoluir gradualmente. Uma ficha inicial pode ter menos séries. Não é preciso chegar à falha. As escolhas específicas de exercícios e horários são sugestões do app.</p>
 <a href="https://acsm.org/resistance-training-guidelines-update-2026/" target="_blank" rel="noopener"><abbr>ACSM</abbr> · Diretrizes de 2026</a></div></div>`
}

// As fichas são editáveis e o plano semanal só entra em vigor após a revisão.
const moves=[
 ['Leg press 45°','Agachamento com halter','Sentar e levantar da cadeira'],
 ['Agachamento no smith','Afundo reverso com halteres','Agachamento livre'],
 ['Mesa flexora','Levantamento romeno com halteres','Ponte de glúteos'],
 ['Elevação pélvica na máquina','Elevação pélvica com halter','Ponte de glúteos com pausa'],
 ['Supino na máquina','Supino com halteres no chão','Flexão na parede'],
 ['Supino inclinado na máquina','Flexão de braços inclinada','Flexão com joelhos apoiados'],
 ['Remada baixa','Remada unilateral com halter','Elevação em W deitada de barriga para baixo'],
 ['Puxada frontal','Remada curvada com halteres','Puxada deitada de barriga para baixo'],
 ['Desenvolvimento na máquina','Desenvolvimento com halteres','Flexão inclinada na parede'],
 ['Panturrilha em pé na máquina','Panturrilha com halteres','Panturrilha em pé'],
 ['Abdominal na polia','Abdominal reverso','Dead bug'],
 ['Rosca na polia','Rosca alternada com halteres','Rosca com resistência manual'],
 ['Tríceps na polia','Tríceps francês com halter','Flexão fechada na parede'],
 ['Cadeira extensora','Agachamento sumô com halter','Agachamento com pausa'],
 ['Voador','Crucifixo com halteres no chão','Flexão inclinada em apoio firme'],
 ['Remada articulada','Remada com dois halteres','Elevação de braços em T deitada'],
 ['Cadeira abdutora','Abdução de quadril de lado','Abdução de quadril de lado'],
 ['Elevação lateral na polia','Elevação lateral com halteres','Elevação de braços em Y deitada'],
 ['Afundo reverso com halteres','Afundo reverso com apoio','Afundo reverso com apoio'],
 ['Dead bug','Dead bug','Abdominal reverso'],
 ['Flexora sentada','Flexão de joelhos com toalha deslizante','Flexão de joelhos com toalha deslizante'],
 ['Levantamento romeno com halteres','Levantamento romeno em base alternada','Inclinação de tronco com quadril para trás'],
 ['Voador inverso','Crucifixo inverso com halteres','Elevação em W com pausa'],
 ['Agachamento no banco','Agachamento com halter até o banco','Agachamento com base ampla']
];
const scheduleDays=[[0,3],[0,2,4],[0,1,3,4],[0,1,2,3,4]];
const durations=[30,45,60,80];
const fiveDays=[
 ['Quadríceps e abdômen',[0,1,9,10,13,19]],
 ['Superiores · peito e ombros',[4,6,8,7,14,12,17]],
 ['Posteriores e glúteos',[3,2,16,21,9,10]],
 ['Superiores · costas e braços',[7,5,15,4,22,11,12]],
 ['Pernas e glúteos',[23,20,18,9,16,19]]
];
function timing(p){
 if(p.targetMin!==80)return '';
 return `<section class="timebox">
 <div class="spread"><strong>80 minutos</strong><small>Tempo planejado</small></div>
 <div class="segments" aria-hidden="true" style="grid-template-columns:10fr ${liftingMinutes()}fr ${cardioMinutes()}fr 5fr"><i></i><i></i><i></i><i></i></div>
 <div class="block"><b>10 min</b> Aquecimento leve</div>
 <div class="block"><b>${liftingMinutes()} min</b> Musculação com intervalos</div>
 <div class="block dedicated"><b>${cardioMinutes()} min</b> Cardio exclusivo</div>
 <div class="block"><b>5 min</b> Volta à calma</div>
 <small>Ajuste o ritmo à sua recuperação. Não precisa acrescentar séries para preencher o tempo.</small></section>`
}
function fivePreset(){
 const [goal,experience,,gear]=db.routine?.answers||[0,0,3,0,3];
 routineQuiz([goal,experience,3,gear,3])
}
function openPreset(){
 const here=new URL(location.href);
 if(here.searchParams.get('area')==='cardio'&&!modal.open&&!document.body.classList.contains('intro')){
  here.searchParams.delete('area');history.replaceState(null,'',here.pathname+here.search+here.hash);
  goto(5);return
 }
 if(here.searchParams.get('plano')!=='5x80'||modal.open||document.body.classList.contains('intro'))return;
 here.searchParams.delete('plano');
 history.replaceState(null,'',here.pathname+here.search+here.hash);
 goto(1);fivePreset()
}
const weekdays=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
function makeRoutine(q){
 const [goal,experience,days,equipment,duration]=q;
 const count=days+2;
 const full=[[0,6,4,2,8,10,9],[3,7,5,1,10,9,11],[1,4,6,2,8,10,12]];
 const split=[[0,2,3,9,10,13],[4,6,8,7,11,12,14],[1,3,2,9,10,13],[5,7,8,6,12,11,14]];
 const strength=goal===2&&experience>0&&equipment!==2;
 const sets=!experience||duration===0?2:3;
 const maxMoves=[4,5,7,Math.min(7,Math.max(4,Math.floor(liftingMinutes()/7)))][duration];
 const templates=count===5?fiveDays.map(([,ids])=>ids):count===4?split:full.slice(0,count);
 return templates.map((ids,i)=>{
  const label=count===5?fiveDays[i][0]:count===4?['Inferiores A','Superiores A','Inferiores B','Superiores B'][i]:'Corpo inteiro '+('ABC'[i]);
  const ex=ids.slice(0,maxMoves).map((id,j)=>{
   const priority=goal===1&&experience&&duration>=2&&j<(count===5?1:2);
   const baseReps=goal===1||id>=9?12:10;
   const workingSets=count===5&&j>=4?2:sets;
   return makeEx(moves[id][equipment],priority?4:workingSets,strength&&j<2&&![2,20].includes(id)?6:baseReps)
  });
  if(durations[duration]===80){
   // Limite por tempo, sem reduzir os intervalos ou alterar fichas já salvas.
   let excess=ex.reduce((s,x)=>s+x.sets,0)-cardioSetLimit();
   for(let pass=4;pass>2&&excess>0;pass--){
    for(let j=ex.length-1;j>=0&&excess>0;j--)if(ex[j].sets===pass){ex[j].sets--;excess--}
   }
  }
  return {id:uid(),name:label,ex,auto:true,targetMin:durations[duration]}
 })
}
function routineQuiz(previous=db.routine?.answers||[0,0,3,0,3]){
 form('Monte sua semana',`<p>Vamos adaptar os exercícios, as séries e a divisão da semana.</p>`+
 pickField('Qual é o objetivo principal?','goal',['Condicionamento geral','Ganho de massa muscular','Ganho de força'],previous[0])+
 pickField('Há quanto tempo treina com regularidade?','level',['Estou começando ou voltando','De 6 meses a 2 anos','Mais de 2 anos'],previous[1])+
 pickField('Quantos dias por semana?','days',['2 · segunda e quinta','3 · segunda, quarta e sexta','4 · seg, ter, qui e sex','5 · segunda a sexta'],previous[2])+
 pickField('Onde você treina?','gear',['Academia completa','Em casa com halteres','Em casa sem pesos'],previous[3])+
 pickField('Quanto tempo tem por sessão?','duration',durations.map(t=>t+' minutos'),previous[4])+
 pickField('Você tem alguma limitação para treinar?','health',['Selecione uma resposta','Não tenho restrições e sou adulta(o)','Dor, lesão, gestação ou restrição médica','Sou menor de 18 anos ou tenho dúvida'])+
 '<small>Evite movimentos dolorosos. Se precisar de adaptações, use uma ficha orientada por profissional de educação física.</small>','Revisar minha semana',f=>{
 if(f.health==='0'){shake($('[name=health]'));return toast('Informe se há limitações para treinar.')}
 if(f.health!=='1')return show('Treino com orientação','<p>Peça uma avaliação individual antes de iniciar. Você pode registrar a ficha que seu profissional indicar.</p>'+btn('Cadastrar ficha','new','solid full pad'));
 const q=[+f.goal,+f.level,+f.days,+f.gear,+f.duration];
 const plans=makeRoutine(q),days=scheduleDays[q[2]];
 show('Sua semana',`<div class="fields"><p>${['Condicionamento','Hipertrofia','Força'][q[0]]} · ${plans.length} dias × ${plans[0].targetMin} min</p>
 ${timing(plans[0])}
 ${plans.map((p,i)=>`<details class="preview" ${i===0?'open':''}><summary>${weekdays[days[i]]} · ${p.name}</summary>${p.ex.map(e=>`<div class="line"><div class="grow">${e.name}</div><strong>${e.sets} × ${e.reps}</strong></div>`).join('')}</details>`).join('')}
 <p>Nos outros dias, descanse da musculação ou faça atividade leve conforme sua recuperação.</p>${trainingNote(q)}
 <small>O novo plano substitui as fichas automáticas anteriores. Fichas manuais, histórico e sessão em curso permanecem.</small>
 ${btn('Ajustar respostas','revise','outline')}${btn('Usar esta semana','accept','solid full')}</div>`);
 $('[data-do=revise]').onclick=()=>routineQuiz(q);
 $('[data-do=accept]').onclick=()=>{
  db.plans=[...plans,...db.plans.filter(x=>!x.auto)];
  db.current=plans[0].id;
  db.routine={answers:q,days,ids:plans.map(x=>x.id),since:today()};
  if(db.days[today()]&&!db.active)delete db.days[today()].plan;
  day=today();tab=1;refresh('Fichas adicionadas');window.scrollTo(0,0)
 }
 })
}
function trainingNote(q){
 return `<p class="tip">Aqueça com uma série leve. Use uma carga que permita terminar com técnica estável e cerca de duas repetições de reserva. Descanse até estar pronta(o) para repetir com boa forma. Quando cumprir todas as séries com facilidade, aumente a carga aos poucos. ${q[3]===2?'Sem pesos, progrida com repetições e variações. Para as costas, a resistência disponível pode ser limitada.':''}${q[0]===2&&!q[1]?'Para iniciar, priorize a técnica antes de aumentar a carga.':''}</p>`
}
function plannedId(d){
 const r=db.routine;if(!r||d<r.since)return;
 return r.ids[r.days.indexOf((date(d).getDay()+6)%7)]
}
function isRestDay(){
 return db.routine&&day>=db.routine.since&&!plannedId(day)&&!read().plan&&!isActive()&&!read().sessions.length
}
function routinePanel(){
 const r=db.routine;
 const shortcut=r&&(r.answers[2]!==3||r.answers[4]!==3)?btn('Montar 5 dias de 80 min','five','soft full pad','calendar'):'';
 return `<section class="card routine"><div class="spread"><h2>${r?'Semana de treino':'Sua ficha semanal'}</h2>${r?btn('Refazer','quiz','link','edit'):''}</div>
 ${shortcut}
 ${r?'<p>'+r.days.length+' dias × '+durations[r.answers[4]]+' min'+(r.days.length===5?' · segunda a sexta':'')+'</p>'+r.ids.map((id,i)=>`<div class="line"><strong>${weekdays[r.days[i]]}</strong><span class="grow">${esc(db.plans.find(p=>p.id===id)?.name||'Ficha removida')}</span>${db.plans.some(p=>p.id===id)?btn('Ver ficha','viewplan:'+id,'link'):''}</div>`).join('')+(r.days.length===5?'<small>Sábado e domingo · descanso</small>':'')+'<details><summary>Organização e progressão</summary>'+timing({targetMin:durations[r.answers[4]]})+trainingNote(r.answers)+'</details>'+sources():
 '<p>Comece com 5 dias de 80 min ou ajuste os dias e a duração no questionário.</p>'+btn('Montar minha semana','quiz','solid full pad','arrow')}</section>`
}
function verifyExtra(data){
 const valid=(ok)=>{if(!ok)throw Error('backup')};
 if(data.waterGoal!=null)valid(Number.isInteger(data.waterGoal)&&data.waterGoal>0);
 if(data.manualWater!=null)valid(Number.isInteger(data.manualWater)&&data.manualWater>=0);
 if(data.weight!=null)valid(Number.isFinite(data.weight)&&data.weight>=30&&data.weight<=300);
 if(data.nutrition){
  const {age,height,level,sex,training}=data.nutrition;
  valid(data.weight&&Number.isInteger(age)&&age>=19&&age<=110&&Number.isFinite(height)&&height>=110&&height<=240&&[0,1].includes(sex)&&[0,1,2,3].includes(level)&&[0,1,2,3].includes(training))
 }
 for(const p of [...data.plans,...(data.active?[data.active.plan]:[])])valid(p.targetMin==null||durations.includes(p.targetMin));
 if(data.routine){
  const {answers,days,ids,since}=data.routine;
  valid(Array.isArray(answers)&&answers.length===5&&answers.every((a,i)=>Number.isInteger(a)&&a>=0&&a<([3,3,scheduleDays.length,3,durations.length][i])));
  valid(Array.isArray(days)&&JSON.stringify(days)===JSON.stringify(scheduleDays[answers[2]])&&Array.isArray(ids)&&ids.length===days.length&&ids.every(i=>/^[a-z0-9]{1,60}$/.test(i))&&/^\d{4}-\d\d-\d\d$/.test(since))
 }
 Object.values(data.days).forEach(r=>valid(r.waterGoal==null||Number.isInteger(r.waterGoal)&&r.waterGoal>0));
 validateCardio(data,valid);
 if(data.circle)checkCircle(data.circle)
}

'use strict';
// Toda troca é explícita. O fragmento do link contém apenas os campos revisados.
let feed=0;
function circle(){
 return db.circle??={id:uid(),people:[],posts:[],likes:[]}
}
const me=()=>({name:db.name,id:circle().id});
const cleanLabel=s=>s.replace(/"([^"]*)"/g,'“$1”').replace(/'/g,'’').trim();
function checkCircle(c){
 const valid=ok=>{if(!ok)throw Error('invalid')};
 const id=x=>typeof x==='string'&&/^[a-z0-9]{1,60}$/.test(x);
 const str=(x,n)=>typeof x==='string'&&x.trim().length&&x.length<=n;
 const who=w=>valid(w&&id(w.id)&&str(w.name,64));
 const message=m=>{valid(id(m.id)&&str(m.body,600)&&Number.isSafeInteger(m.time)&&m.time>0&&m.time<9e12);who(m.who)};
 valid(id(c.id)&&[c.people,c.posts,c.likes].every(Array.isArray)&&c.likes.every(id));
 c.people.forEach(who);c.posts.forEach(p=>{
  message(p);valid(str(p.title,90)&&Array.isArray(p.comments)&&[1,2,3,4,5].includes(p.rating));
  p.comments.forEach(message)
 })
}
function likeButton(item){
 const on=circle().likes.includes(item.id);
 return `<button class="like link" data-do="like:${item.id}" aria-pressed="${on}">${icon('heart')}<span>${on?'Curtido':'Curtir'}</span></button>`
}
function messageHead(m){
 return '<div class="row author"><span class="tile">'+esc(Array.from(m.who.name)[0].toUpperCase())+'</span><strong class="grow">'+esc(m.who.name)+'</strong><small>'+new Date(m.time).toLocaleDateString('pt-BR')+'</small></div>'
}
function renderPost(p){
 return `<article class="card post">${messageHead(p)}
 <div class="spread"><h2>${esc(p.title)}</h2><b class="rating">${icon('star')}${p.rating}/5</b></div>
 <p>${esc(p.body)}</p><div class="spread socialActions">${likeButton(p)}${btn('Comentar','reply:'+p.id,'link','comment')}${ic('share','sendpost:'+p.id,'Compartilhar resenha')}${ic('trash','removePost:'+p.id,'Remover resenha')}</div>
 ${p.comments.map(m=>`<section class="reply">${messageHead(m)}<p>${esc(m.body)}</p><div class="row">${likeButton(m)}${ic('share','sendpost:'+p.id+':'+m.id,'Compartilhar comentário e resenha')}${ic('trash','removePost:'+p.id+':'+m.id,'Remover comentário')}</div></section>`).join('')}</article>`
}
function community(){
 const c=circle();
 const posts=c.posts.filter(p=>feed!==2||c.likes.includes(p.id)||p.comments.some(m=>c.likes.includes(m.id)));
 return `<div class="stack"><div class="title"><h1>Pessoas</h1>${btn('Adicionar','addperson','solid','plus')}</div>
 <div class="filters">${['Resenhas','Contatos','Curtidas'].map((v,i)=>tabLabel(v,'feed:'+i,feed===i)).join('')}</div>
 ${feed===1?`<div class="card"><h2>Meus contatos</h2>
 ${c.people.length?c.people.map(w=>`<div class="line">${tile('people')}<strong class="grow">${esc(w.name)}</strong>${ic('trash','removePerson:'+w.id,'Remover '+w.name)}</div>`).join(''):'<p class="pad">Adicione alguém pelo nome ou abra o link de perfil que a pessoa enviou.</p>'}
 ${btn('Compartilhar meu perfil','invite','solid full pad','share')}</div>`:
 `<div class="spread"><h2>${feed===2?'Você curtiu':'Mural de treinos'}</h2>${btn('Nova resenha','review','link','plus')}</div>
 ${posts.length?posts.map(renderPost).join(''):`<div class="card empty">${icon(feed===2?'heart':'comment')}<h3>${feed===2?'Nenhuma curtida ainda':'Como foi seu treino?'}</h3><p>${feed===2?'As resenhas e os comentários que você curtir ficam aqui.':'Escreva uma resenha ou abra uma que alguém compartilhou.'}</p>${feed===2?btn('Ver resenhas','feed:0','outline'):btn('Escrever resenha','review','solid')}</div>`}`}
 <div class="card"><h3>Trocas por link</h3><small>Contatos e curtidas ficam neste aparelho. Para trocar resenhas ou respostas com outra pessoa, compartilhe o link de cada uma. Não há sincronização automática.</small>${btn('Abrir link recebido','openlink','link','arrow')}</div></div>`
}
function addPerson(){
 form('Adicionar pessoa',field('Nome','person','','text','required maxlength="48"')+'<small>O contato fica na sua lista local. Você também pode importar um perfil.</small>'+btn('Abrir link recebido','openlink','outline')+btn('Compartilhar meu perfil','invite','soft','share'),'Adicionar contato',f=>{
  const name=cleanLabel(f.person);
  if(!name||circle().people.some(w=>w.name.toLowerCase()===name.toLowerCase()))return toast('Informe um nome diferente.');
  circle().people.push({name,id:uid()});feed=1;tab=4;refresh('Contato adicionado')
 })
}
function review(post=null){
 const fields=post?'<p>'+esc(post.title)+'</p>':field('Título','title',plan()?.name||'','text','required maxlength="90"')+pickField('Sua avaliação','rating',['1 estrela','2 estrelas','3 estrelas','4 estrelas','5 estrelas'],4);
 form(post?'Comentar':'Nova resenha',fields+'<label>'+ (post?'Comentário':'O que achou do treino?')+'<textarea name="body" maxlength="600" required></textarea></label><small>Salvo no aparelho. Compartilhe quando quiser.</small>',post?'Salvar comentário':'Salvar resenha',f=>{
  const m={who:me(),id:uid(),time:Date.now(),body:cleanLabel(f.body)};
  if(!m.body||(!post&&!f.title.trim()))return toast('Preencha o texto.');
  if(post)post.comments.push(m);else circle().posts.unshift({...m,title:cleanLabel(f.title),rating:+f.rating+1,comments:[]});
  feed=0;tab=4;refresh(post?'Comentário salvo':'Resenha salva')
 })
}
function packet(person,post,reply){
 const who=w=>({name:w.name,id:w.id});
 const msg=m=>({id:m.id,who:who(m.who),time:m.time,body:m.body});
 return post?{post:{...msg(post),title:post.title,rating:post.rating,comments:reply?[msg(reply)]:[]}}:{person:who(person)}
}
function pack(data){
 const bytes=new TextEncoder().encode(JSON.stringify(data));
 return location.origin+location.pathname+'#ritmo='+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function sendPacket(post,reply){
 const data=packet(me(),post,reply);
 const preview=post?[post.who.name+' · '+post.title+' · '+post.rating+'/5',post.body,reply?reply.who.name+' · '+reply.body:''].filter(Boolean).join('\n'):db.name;
 show('Compartilhar por link','<p>Quem receber o link poderá ler o conteúdo abaixo e os identificadores do perfil. Não há verificação de identidade.</p><div class="log pad">'+esc(preview)+'</div><div class="actions pad">'+btn('Copiar link','copyLink','outline')+(navigator.share?btn('Compartilhar','nativeLink','solid','share'):'')+'</div>');
 const url=pack(data);
 $('[data-do=copyLink]').onclick=async()=>{try{await navigator.clipboard.writeText(url);toast('Link copiado')}catch{show('Copie o link','<textarea readonly aria-label="Link">'+esc(url)+'</textarea>');modal.querySelector('textarea').select()}};
 if(navigator.share)$('[data-do=nativeLink]').onclick=async()=>{try{await navigator.share({title:'Ritmo',url})}catch(e){if(e.name!=='AbortError')toast('Use Copiar link.')}}
}
function parsePacket(url){
 const raw=url.split('#ritmo=')[1];if(!raw||raw.length>18000)throw Error('link');
 const data=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw.replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0))));
 if(!!data.person===!!data.post||data.post?.comments?.length>1)throw Error('link');
 checkCircle({id:'check',people:data.person?[data.person]:[],posts:data.post?[data.post]:[],likes:[]});
 return packet(data.person,data.post,data.post?.comments[0])
}
function receive(url){
 try{
  const {person,post}=parsePacket(url),comment=post?.comments[0],author=person||comment?.who||post.who;
  show(person?'Perfil recebido':'Resenha recebida','<p>Confira a origem antes de aceitar. Perfis por link não são verificados.</p><h3 class="pad">'+esc(person?.name||post.who.name+' · '+post.title+' · '+post.rating+'/5')+'</h3>'+
  (post?'<div class="log">'+esc(post.body)+'</div>'+(comment?'<p class="pad">'+esc(comment.who.name)+' · '+esc(comment.body)+'</p>':'')+'<label class="agree pad"><input type="checkbox" id="includeContact">Adicionar '+esc(author.name)+' aos contatos</label>':'')+btn(person?'Adicionar aos contatos':'Salvar no mural','receive','solid full pad'));
  $('[data-do=receive]').onclick=()=>{
   const c=circle();
   if((person||$('#includeContact')?.checked)&&author.id!==c.id&&!c.people.some(w=>w.id===author.id))c.people.push(author);
   if(post){
    const old=c.posts.find(p=>p.id===post.id);
    if(!old)c.posts.unshift(post);
    else if(comment&&!old.comments.some(m=>m.id===comment.id)&&old.who.id===post.who.id&&old.body===post.body)old.comments.push(comment)
   }
   feed=person?1:0;tab=4;refresh('Lista atualizada');window.scrollTo(0,0)
  }
 }catch{toast('Link inválido ou incompleto.')}
}
function incoming(){
 if(!location.hash.startsWith('#ritmo=')||document.body.classList.contains('intro')||modal.open)return;
 const url=location.href;
 history.replaceState(null,'',location.pathname+location.search);receive(url)
}
window.addEventListener('hashchange',incoming);
function socialAction(action,arg,extra,b){
 if(!['feed','like','review','reply','addperson','removePerson','removePost','sendpost','invite','openlink'].includes(action))return;
 const c=circle(),post=c.posts.find(p=>p.id===arg),reply=post?.comments.find(m=>m.id===extra);
 switch(action){
 case 'feed':feed=+arg;goto(4);break;
 case 'like':{
  const on=!c.likes.includes(arg);
  c.likes=on?c.likes.concat(arg):c.likes.filter(i=>i!==arg);
  b.setAttribute('aria-pressed',String(on));b.querySelector('span').textContent=on?'Curtido':'Curtir';save();
  if(feed===2&&!on)render();break
 }
 case 'review':review();break;
 case 'reply':review(post);break;
 case 'addperson':addPerson();break;
 case 'removePerson':confirmBox('Remover contato?','As resenhas continuam no mural.',()=>{c.people=c.people.filter(w=>w.id!==arg);refresh('Contato removido')},'Remover');break;
 case 'removePost':confirmBox('Remover do aparelho?',reply?'O comentário será apagado.':'A resenha e os comentários serão apagados.',()=>{
  if(reply)post.comments=post.comments.filter(m=>m!==reply);else c.posts=c.posts.filter(p=>p!==post);
  c.likes=c.likes.filter(id=>reply?id!==extra:id!==arg&&!post.comments.some(m=>m.id===id));refresh('Removido')
 },'Remover');break;
 case 'sendpost':sendPacket(post,reply);break;
 case 'invite':sendPacket();break;
 case 'openlink':form('Abrir link recebido','<label>Link do Ritmo<textarea required name="url" maxlength="19000"></textarea></label>','Conferir',f=>receive(f.url.trim()));break
 }
}

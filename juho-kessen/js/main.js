import {lobby} from './online.js?v=d895a34';
let net=null;
function online(){
 lobby(session=>{
  net=session;summonScreen();document.body.dataset.online='1';$('leave').hidden=false;
  $('difficult').hidden=true;$('stage').textContent='オンライン ／ 召喚呪文';
  hint('接続しました。召喚呪文を入力してください。');
 });
}
$('online').onclick=online;
$('leave').onclick=()=>{if(confirm('退出して対戦を終了しますか？')){net?.finish();location.reload()}};
async function receive(kind,turn){
 const msg=await net.read();
 if(msg.kind!==kind||msg.turn!==turn||g?.used.has(msg.word))throw Error('手番が一致しません。');
 return msg.word;
}
import {animateCreatures} from './puppets.js?v=d895a34';
import {guide} from './guide.js?v=d895a34';
import {bonusNames} from './bonus.js';
import {normalize,inscription} from './hash.js?v=d895a34';
import {traits,command,types,names,curses} from './spell.js';
import {fighter} from './creature.js';
import {duel,step,duplicate} from './battle.js';
import {choose,summons} from './ai.js';
import * as fx from './effects.js?v=d895a34';
import * as audio from './sound.js?v=d895a34';
import {$,parties,settings,phase,render,ritual,dialog,history,options,lock} from './ui.js?v=d895a34';
import {result,share} from './result.js?v=d895a34';
for(const name of ['dragon','golem','fenrir','wraith','phoenix','mage']){const image=new Image();image.src='assets/'+name+'.webp';image.decode?.().catch(()=>{})}
let book;
async function loadBook(){
 const el=$('loading');
 el.textContent='術式を準備中…';
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
 try{
  const response=await fetch(new URL('../assets/repertoire.json',import.meta.url),{signal:controller.signal,cache:'no-cache'});
  if(!response.ok)throw Error();
  const data=await response.json();
  if(!Array.isArray(data)||!data.every(x=>x.word&&x.hex&&Number.isInteger(x.spell?.id))||
    ![0,1].every(id=>data.filter(x=>x.spell.id===id).length>=3))throw Error();
  book=data;
  el.hidden=true;
  for(const id of ['start','lesson','online','real'])$(id).disabled=false;
 }catch{
  el.textContent='術式を読み込めませんでした。';
  const retry=document.createElement('button');
  retry.textContent='再試行';retry.onclick=loadBook;el.append(retry);
 }finally{clearTimeout(timer)}
}
let training=false;
let g=null,busy=false,lines=[],level=0,composing=false,imeEnd=-Infinity;
const player=i=>i?'敵術師':'あなた';
function log(line){lines.push(line);$('hint').textContent=line}
function hint(txt){$('hint').textContent=txt}
const updateRigs=animateCreatures(settings);
function configure(){updateRigs();fx.configure(settings);audio.volumes(settings);if(settings.skip)fx.skip()}
configure();fx.init(settings);document.addEventListener('pointerdown',audio.unlock,{once:true});document.addEventListener('keydown',audio.unlock,{once:true});
$('word').addEventListener('focus',viewport);
$('word').addEventListener('blur',()=>requestAnimationFrame(viewport));
function viewport(){
 document.body.classList.toggle('typing',document.activeElement===$('word')&&(matchMedia('(pointer:coarse)').matches||innerWidth<700||innerHeight<520));document.documentElement.style.setProperty('--view',(window.visualViewport?.height||innerHeight)+'px')}
window.visualViewport?.addEventListener('resize',viewport);viewport();
function resetActors(){
 $('again').textContent='再戦';$('again').onclick=summonScreen;
 $('hud').querySelectorAll('article').forEach(p=>p.replaceChildren());
 $('lessonActions').hidden=true;$('form').hidden=false;delete document.body.dataset.training;training=false;
 for(const p of parties){p.className='party '+(p===parties[0]?'ally':'foe');delete p.dataset.type;p.querySelector('.word').textContent=''}
 parties[0].querySelector('.beast img').src='assets/fenrir.webp';parties[1].querySelector('.beast img').src='assets/dragon.webp';
 ritual('');$('number').textContent='';$('word').value='';lines=[];g=null;busy=false;lock(false);
}
function summonScreen(){resetActors();phase('summon');parties.forEach(p=>p.classList.add('summoning'));audio.theme('summon');hint('好きな言葉をひとつ。文字の配列が、あなたの召喚獣を決めます。')}
function title(){resetActors();phase('title');audio.theme('title')}
$('start').onclick=$('again').onclick=summonScreen;$('home').onclick=title;
$('close').onclick=()=>$('modal').close();
function lesson(){
 if(!book){$('loading').scrollIntoView({block:'nearest'});return}
 summonScreen();training=true;document.body.dataset.training='on';$('difficult').hidden=true;
 $('stage').textContent='練習 ①　召喚する';$('word').value='月の舟';
 hint('例の言葉を入れてあります。「詠唱」を押して召喚しましょう。自分の言葉に書き換えても遊べます。');
}
$('lesson').onclick=$('repeat').onclick=lesson;$('real').onclick=summonScreen;$('back').onclick=title;
$('guide').onclick=()=>guide(lesson);
$('settings').onclick=()=>options(configure);$('history').onclick=()=>history(lines);$('skip').onclick=fx.skip;$('share').onclick=()=>share(g);$('saveCard').onclick=()=>share(g,true);
$('word').addEventListener('compositionstart',()=>composing=true);$('word').addEventListener('compositionend',()=>{composing=false;imeEnd=performance.now()});
$('word').onkeydown=e=>{
 if(e.key!=='Enter'||e.isComposing||composing||e.keyCode===229)return;
 e.preventDefault();
 if(!e.repeat&&performance.now()-imeEnd>=80)castWord();
};
$('word').addEventListener('blur',()=>{composing=false});
$('cast').onclick=()=>{
 if(composing)$('word').blur();
 castWord();
};
$('word').addEventListener('input',()=>audio.sound('input'));
const rand=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
async function summon(word){
 level=$('level').selectedIndex;
 const available=summons.filter(x=>x!==word),enemy=net?await receive("summon",0):available[Math.floor(rand()*available.length)];
 const sig=await Promise.all([word,enemy].map(w=>inscription(w,'SUMMON')));
 g=duel(...sig.map(s=>fighter(traits(s.bytes),s.word)),net?net.first:training?0:rand()<.5?0:1);
 const stamp=fx.token(),ally=g.sides[0];render(g);
 parties.forEach((p,i)=>{
  p.dataset.runes=[...sig[i].hex.slice(0,18)].map(n=>'ᚠᚱᚢᚨᛞᛟᚷᛇᚾᛉᚲᛒᛖᛚᛗᛜ'[parseInt(n,16)]).join('');
  p.classList.add('chant');
 });
 document.body.classList.add('invoking');ritual(word,'召喚詠唱');audio.sound('chant');await fx.wait(480,stamp);
 await decipher(sig[0],stamp,620);
 const gates=['灰燼の火門','地底の石門','白夜の氷門','常闇の影門','再生の翠門'];
 ritual(gates[ally.type],'魔法陣形成　／　異界接続');audio.sound('seal');
 await fx.wait(420,stamp);
 await fx.burst(11,0,'summon',1,stamp,()=>parties.forEach(p=>p.classList.add('silhouette')));
 parties.forEach(p=>{p.classList.remove('silhouette','summoning','chant');p.classList.add('arrive')});
 document.body.classList.remove('invoking');audio.sound('summon');audio.roar(ally.type);fx.shake();
 ritual(types[ally.type]+'　降臨','HP '+ally.max+'　 AT '+ally.at+'　 DF '+ally.df);await fx.wait(760,stamp);
 parties.forEach(p=>p.classList.remove('arrive'));ritual('');phase('battle');audio.theme('battle');
 log('敵は「'+enemy+'」で'+types[g.sides[1].type]+'を召喚。'+player(g.first)+'が先攻。');
}
async function decipher(entry,stamp,ms){
 const box=$('ritual');box.classList.add('decipher');box.replaceChildren();
 const chars=[...entry.word].slice(0,10);
 chars.forEach((c,i)=>{
  const glyph=document.createElement('span');glyph.textContent=c;glyph.className='letter';
  glyph.style.setProperty('--delay',i*5+'ms');glyph.style.setProperty('--drift',(i-(chars.length-1)/2)*3+'px');box.append(glyph)
 });
 if(ms>500&&!settings.simple&&!settings.reduce){
  const letters=[...box.children];
  for(let i=0;i<letters.length;i++){
   await fx.wait(ms*.64/letters.length,stamp);
   letters[i].textContent='ᚠᚱᚢᚨᛞᛟᚷᛇᚾᛉᚲᛒᛖᛚᛗᛜ'[parseInt(entry.hex[i],16)];
  }
 }else await fx.wait(ms*.46,stamp);
 const runes=Array.from(entry.hex.slice(0,7),n=>'ᚠᚱᚢᚨᛞᛟᚷᛇᚾᛉᚲᛒᛖᛚᛗᛜ'[parseInt(n,16)]).join(' ');
 ritual(runes,entry.hex.slice(0,16));audio.sound('rune');await fx.wait(ms*.54,stamp);
 box.classList.remove('decipher');
}
const castingSounds=['hit','charge','pierce','multi','heal','guard','aura','chain','mirror','absorb','curse'];
function impactNumber(node,side,text,kind){
 const [x,y]=fx.point(side);const edge=Math.min(72,innerWidth*.16);
 node.style.left=Math.max(edge,Math.min(innerWidth-edge,x))+'px';node.style.top=(y-8)+'px';node.dataset.kind=kind;node.textContent=text;
 if(!settings.skip&&!settings.reduce&&!settings.simple){
  node.getAnimations().forEach(a=>a.cancel());
  node.animate([{scale:'.72',opacity:0},{scale:'1.18',opacity:1,offset:.22},{scale:'1',translate:'0 -14px'}],{duration:settings.fast?180:380,fill:'forwards'});
 }
}
async function act(entry){
 const side=g.actor,other=1-side,who=parties[side],def=parties[other],s=entry.spell,stamp=fx.token(),round=g.round;
 const strong=s.id===1||s.level==='strong'||s.level==='grand';
 const label=names[s.id]+(s.id===10?'・'+curses[s.curse]:'');
 who.classList.add('chant','prepare');ritual(entry.word,player(side)+'の詠唱');audio.sound('chant');
 await fx.wait(strong?170:70,stamp);await decipher(entry,stamp,strong?270:120);
 ritual(label,'術式確定');await fx.wait(strong?130:60,stamp);
 const power=s.id===10?'逆流':(s.id===3?s.hits+'連撃　':'')+Math.round(s.power*100)+'%';
 ritual(label,power);if(s.id!==0&&s.id!==3)audio.sound(castingSounds[s.id]);
 if(strong&&!settings.skip&&stamp===fx.token()){
  const cut=$('cutin');cut.classList.toggle('enemy',side===1);
  cut.querySelector('img').src=who.querySelector('.beast img').src;
  cut.querySelector('small').textContent=player(side)+' ／ '+types[g.sides[side].type];
  cut.querySelector('strong').textContent=label;cut.querySelector('span').textContent='術式解放　'+power;
  audio.pauseScore(true);cut.hidden=false;
  try{await fx.wait(settings.reduce?310:680,stamp)}finally{cut.hidden=true;audio.pauseScore(false)}
 }
 who.classList.remove('chant','prepare');who.classList.add('release');if(s.id===1)audio.sound('beam');
 await fx.burst(s.id,side,s.level,s.hits,stamp,()=>{
  const r=step(g,s,entry.word);render(g);
  if(r.loss){
   def.classList.add('hurt');if(s.id!==3)audio.sound(strong?'boom':'hit');fx.shake();
   impactNumber($('number'),other,'−'+r.loss,strong?'major':'damage');
  }
  if(r.self){who.classList.add('backfire');impactNumber(r.loss?$('echo'):$('number'),side,'反動 −'+r.self,'curse')}
  if(s.id===4||s.id===9){who.classList.add('renew');impactNumber(r.loss?$('echo'):$('number'),side,(s.id===9?'吸収 ':'回復 ')+'＋'+r.gain,'heal')}
  if(s.id>=5&&s.id<=8){const target=s.id===7?other:side;parties[target].classList.add(s.id===7?'hurt':'block');impactNumber($('number'),target,['防御上昇','攻撃上昇','弱体化','反射'][s.id-5],s.id===7?'curse':'guard')}
  if(s.id===10&&!r.self)impactNumber($('number'),side,curses[s.curse],'curse');
  if(strong&&r.loss&&!settings.skip&&!settings.reduce){$('world').classList.add('worldstop');setTimeout(()=>$('world').classList.remove('worldstop'),85)}
  log('第'+round+'ターン '+player(side)+'「'+entry.word+'」 → '+label+(r.loss?'　'+r.loss+'ダメージ':'')+(s.id===4||r.gain?'　'+r.gain+'回復':'')+(r.self?'　自身に'+r.self:''));
 });
 await fx.wait(strong?260:190,stamp);
 for(const party of parties)party.classList.remove('release','hurt','backfire','block','renew');
 $('number').textContent=$('echo').textContent='';ritual('');
}
async function advance(){
 while(g.winner===null){
  if(training&&g.round>1){
   const [p,e]=g.sides;$('turn').innerHTML='TURN<b>01</b><small>練習終了</small>';
   $('stage').textContent='練習完了　これで1ターン';$('form').hidden=true;$('lessonActions').hidden=false;
   hint('この1ターンであなたのHPは '+p.max+' → '+p.hp+'、敵は '+e.max+' → '+e.hp+'。次の手番は別の言葉で挑みます。');
   busy=false;return;
  }
  if(g.sides[g.actor].status.stun){log(player(g.actor)+'は拘束され、行動できない。');step(g);render(g);await fx.wait(440);continue}
  if(g.actor===0){
   if(net)$('stage').textContent='あなたの手番 ／ '+g.round+'・全20ターン';
   if(training){
    const example=book.find(x=>x.spell.id===1&&!g.used.has(x.word));$('word').value=example.word;
    $('stage').textContent='練習 ②　指示する';
    hint(types[g.sides[0].type]+'の特性は「'+bonusNames[g.sides[0].type]+'」。今度は「詠唱」で例の強力攻撃を試し、敵のHPを見てください。');
   }
   busy=false;lock(false);return
  }
  if(net){
   $('stage').textContent='相手の詠唱を待っています';
   const word=await receive('cast',2*g.round+g.half);
   const sig=await inscription(word,'COMMAND');
   await act({...sig,spell:command(sig.bytes)});continue;
  }
  const item=training?book.find(x=>x.spell.id===0&&!g.used.has(x.word)):choose(g,book,level,rand);await act(item);
 }
 if(net){
  net.finish();net=null;delete document.body.dataset.online;$('leave').hidden=true;
  $('again').textContent='オンライン対戦';$('again').onclick=()=>{title();online()};
 }
 const stamp=fx.token(),losers=g.sides.map((c,i)=>c.hp===0?i:-1).filter(i=>i>=0);
 if(!settings.skip&&!settings.reduce&&!settings.simple&&g.winner!==2){
  $('world').animate([{scale:'1'},{scale:'1.075',offset:.52},{scale:'1'}],{duration:settings.fast?700:1450,easing:'ease-out'});
 }
 if(g.winner!==2)parties[g.winner].classList.add('triumph');
 for(const i of losers){parties[i].classList.add('lost');audio.sound('fall');await fx.burst(12,i,'finish',1,stamp)}
 ritual(['勝利','敗北','引き分け'][g.winner],losers.length?'決着':'第20ターン終了');
 await fx.wait(780,stamp);
 ritual('');phase('result');result(g);audio.theme(['win','lose','draw'][g.winner]);audio.sound(['win','lose','draw'][g.winner]);busy=false;
}
async function castWord(){
 if(busy||$('cast').disabled||$('console').hidden||$('form').hidden)return;
 if(composing){hint('文字を確定してから詠唱してください。');return}
 try{
  const word=normalize($('word').value);if(g?.used.has(word))throw Error(duplicate);
  busy=true;lock(true);$('word').blur();
  if(net){
   net.send({kind:g?'cast':'summon',turn:g?2*g.round+g.half:0,word});
   if(!g)hint('相手の召喚呪文を待っています…');
  }
  if(!g)await summon(word);
  else {const sig=await inscription(word,'COMMAND');await act({...sig,spell:command(sig.bytes)})}
  $('word').value='';await advance();
 }catch(err){if(net&&busy){net.fail();return}hint(err.message);busy=false;lock(false)}
};
title();

$('guide').disabled=$('settings').disabled=false;
$('real').disabled=true;
loadBook();
$('used').onclick=()=>{
 const box=dialog('使用済みの呪文');
 for(const word of g.used){
  const row=document.createElement('p');row.textContent=word;row.style.overflowWrap='anywhere';box.append(row);
 }
};

import {guide} from './guide.js';
import {bonusNames} from './bonus.js';
import {normalize,inscription} from './hash.js';
import {traits,command,types,names,curses} from './spell.js';
import {fighter} from './creature.js';
import {duel,step,duplicate} from './battle.js';
import {choose,summons} from './ai.js';
import * as fx from './effects.js';
import * as audio from './sound.js';
import {$,parties,settings,phase,render,ritual,dialog,history,options,lock} from './ui.js';
import {result,share} from './result.js';
const book=await fetch(new URL('../assets/repertoire.json',import.meta.url)).then(r=>r.json());
let training=false;
let g=null,busy=false,lines=[],level=0,composing=false,imeEnd=-Infinity;
const player=i=>i?'敵術師':'あなた';
function log(line){lines.push(line);$('hint').textContent=line}
function hint(txt){$('hint').textContent=txt}
function configure(){fx.configure(settings);audio.volumes(settings);if(settings.skip)fx.skip()}
configure();fx.init(settings);document.addEventListener('pointerdown',audio.unlock,{once:true});document.addEventListener('keydown',audio.unlock,{once:true});
function viewport(){document.documentElement.style.setProperty('--view',(window.visualViewport?.height||innerHeight)+'px')}
window.visualViewport?.addEventListener('resize',viewport);viewport();
function resetActors(){
 $('lessonActions').hidden=true;$('form').hidden=false;delete document.body.dataset.training;training=false;
 for(const p of parties){p.classList.remove('lost','chant','strike','summoning');p.querySelector('.word').textContent=''}
 parties[0].querySelector('.beast img').src='assets/fenrir.webp';parties[1].querySelector('.beast img').src='assets/dragon.webp';
 ritual('');$('number').textContent='';$('word').value='';lines=[];g=null;busy=false;lock(false);
}
function summonScreen(){resetActors();phase('summon');parties.forEach(p=>p.classList.add('summoning'));audio.theme('summon');hint('好きな言葉をひとつ。文字の配列が、あなたの召喚獣を決めます。')}
function title(){resetActors();phase('title');audio.theme('title')}
$('start').onclick=$('again').onclick=summonScreen;$('home').onclick=title;
$('close').onclick=()=>$('modal').close();
function lesson(){
 summonScreen();training=true;document.body.dataset.training='on';$('difficult').hidden=true;
 $('stage').textContent='練習 ①　召喚する';$('word').value='月の舟';
 hint('例の言葉を入れてあります。「詠唱」を押して召喚しましょう。自分の言葉に書き換えても遊べます。');
}
$('lesson').onclick=$('repeat').onclick=lesson;$('real').onclick=summonScreen;$('back').onclick=title;
$('guide').onclick=()=>guide(lesson);
$('settings').onclick=()=>options(configure);$('history').onclick=()=>history(lines);$('skip').onclick=fx.skip;$('share').onclick=()=>share(g);
$('word').addEventListener('compositionstart',()=>composing=true);$('word').addEventListener('compositionend',()=>{composing=false;imeEnd=performance.now()});
$('word').onkeydown=e=>{if(e.key==='Enter'&&(e.isComposing||composing||e.keyCode===229||performance.now()-imeEnd<80))e.preventDefault()};
$('word').addEventListener('input',()=>audio.sound('input'));
const rand=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
async function summon(word){
 level=$('level').selectedIndex;
 const list=summons.filter(x=>x!==word),enemy=list[Math.floor(rand()*list.length)];
 const sig=await Promise.all([word,enemy].map(w=>inscription(w,'SUMMON')));
 g=duel(...sig.map(s=>fighter(traits(s.bytes),s.word)),training?0:rand()<.5?0:1);
 const stamp=fx.token();parties.forEach(p=>p.classList.add('chant'));
 ritual(word,'召喚詠唱');audio.sound('chant');await fx.wait(550,stamp);
 ritual('ᚱ ᚨ ᚷ ᚾ ᛟ',sig[0].hex.slice(0,20));audio.sound('seal');await fx.burst(11,0,'strong',1,stamp);
 render(g);parties.forEach(p=>p.classList.remove('summoning','chant'));
 ritual(types[g.sides[0].type]+' 降臨',player(g.first)+'が先攻');audio.sound('summon');fx.shake();await fx.wait(850,stamp);
 ritual('');phase('battle');audio.theme('battle');log('敵は「'+enemy+'」で'+types[g.sides[1].type]+'を召喚。'+player(g.first)+'が先攻。');
}
async function act(entry){
 const side=g.actor,who=parties[side],s=entry.spell,stamp=fx.token();
 who.classList.add('chant');ritual(entry.word,player(side)+'の詠唱');audio.sound('chant');await fx.wait(370,stamp);
 ritual('ᚷ ᛟ ᚱ ᛞ ᚠ',entry.hex.slice(0,20));audio.sound('seal');await fx.wait(330,stamp);
 let label=names[s.id]+(s.id===10?'・'+curses[s.curse]:'');
 ritual(label,s.id===10?'逆流':s.id===3?s.hits+' 連撃 ・ '+Math.round(s.power*100)+'%':Math.round(s.power*100)+'%');
 who.classList.remove('chant');who.classList.add('strike');const isAtk=[0,1,2,3,9].includes(s.id);
 audio.sound(s.id===10?'curse':s.id===4?'heal':s.id===1?'charge':isAtk?'hit':'guard');
 await fx.wait(s.level==='grand'?350:110,stamp);
 if((s.id===1||s.level==='strong'||s.level==='grand')&&!settings.skip&&stamp===fx.token()){
  const cut=$('cutin');cut.classList.toggle('enemy',side===1);
  cut.querySelector('img').src=who.querySelector('.beast img').src;
  cut.querySelector('small').textContent=player(side)+' ／ '+types[g.sides[side].type];
  cut.querySelector('strong').textContent=label;cut.querySelector('span').textContent='術式解放　'+Math.round(s.power*100)+'%';
  cut.hidden=false;try{await fx.wait(settings.reduce?330:s.level==='grand'?900:630,stamp)}finally{cut.hidden=true}
 }
 if(s.id===1)audio.sound('beam');await fx.burst(s.id,side,s.level,s.hits,stamp);
 const round=g.round,r=step(g,s,entry.word);who.classList.remove('strike');render(g);
 if(r.loss||r.self){fx.shake();audio.sound(s.id===1?'boom':'hit')}
 $('number').style.left=(r.loss?(side?26:74):(side?74:26))+'%';
 $('number').textContent=[r.loss?'−'+r.loss:'',r.gain?'＋'+r.gain:'',r.self?'反動 −'+r.self:''].filter(Boolean).join(' ');
 log('第'+round+'ターン '+player(side)+'「'+entry.word+'」 → '+label+(r.loss?'　'+r.loss+'ダメージ':'')+(s.id===4||r.gain?'　'+r.gain+'回復':'')+(r.self?'　自身に'+r.self:''));
 await fx.wait(530,stamp);$('number').textContent='';ritual('');
}
async function advance(){
 while(g.winner===null){
  if(training&&g.round>1){
   const [p,e]=g.sides;$('turn').innerHTML='TURN<b>01</b><small>練習終了</small>';
   $('stage').textContent='練習完了　これで1ターン';$('form').hidden=true;$('lessonActions').hidden=false;
   hint('あなたと敵が1回ずつ行動しました。残りHPは、あなた '+p.hp+'、敵 '+e.hp+'。本番では新しい言葉を唱え、敵のHPを0にしましょう。');
   busy=false;return;
  }
  if(g.sides[g.actor].status.stun){log(player(g.actor)+'は拘束され、行動できない。');step(g);render(g);await fx.wait(440);continue}
  if(g.actor===0){
   if(training){
    const example=book.find(x=>x.spell.id===1&&!g.used.has(x.word));$('word').value=example.word;
    $('stage').textContent='練習 ②　指示する';
    hint(types[g.sides[0].type]+'の特性は「'+bonusNames[g.sides[0].type]+'」。今度は「詠唱」で例の強力攻撃を試し、敵のHPを見てください。');
   }
   busy=false;lock(false);return
  }
  const item=training?book.find(x=>x.spell.id===0&&!g.used.has(x.word)):choose(g,book,level,rand);await act(item);
 }
 const stamp=fx.token(),losers=g.sides.map((c,i)=>c.hp===0?i:-1).filter(i=>i>=0);
 for(const i of losers){parties[i].classList.add('lost');audio.sound('fall');await fx.burst(12,i,'finish',1,stamp)}
 ritual('');phase('result');result(g);audio.theme(['win','lose','draw'][g.winner]);audio.sound(g.winner===0?'win':'lose');busy=false;
}
$('form').onsubmit=async e=>{
 e.preventDefault();if(busy||composing||$('form').hidden)return;
 try{
  const word=normalize($('word').value);if(g?.used.has(word))throw Error(duplicate);
  busy=true;lock(true);$('word').blur();
  if(!g)await summon(word);
  else {const sig=await inscription(word,'COMMAND');await act({...sig,spell:command(sig.bytes)})}
  $('word').value='';await advance();
 }catch(err){hint(err.message);busy=false;lock(false)}
};
title();

for(const key of ['start','guide','settings','lesson'])$(key).disabled=false;

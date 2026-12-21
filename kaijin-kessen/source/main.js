import {venues,destination,recordVenue} from './venues.js'
import {prepareTrack} from './impact.js'
import {tutorial} from './tutorial.js'
import {episode,sequence,prelude,captionPhase,captionMS} from './serial.js'
import {reelSound,stopEntrance} from './impact.js'
import {opening,openingMS} from './opening.js'
import {playSpecial,voiceCue,stopVoice,musicScene,fanfare,stopFanfare} from './impact.js'
import {rareParts,gear,level,limit,bonus} from './parts.js'
import {heroTrial,bossFor,grades,targets,rates,trial,fresh,restore,opponent,equip,collect,settle,owned,canTake} from './league.js'
import {titleFor} from './cutin.js';
import {movementCues,playCloth,setupMusic,playBurst,setupSound,unlock,playHit} from './impact.js';
let impact=null,cloth=[],cueIndex=0;
import {simulate,stats,damageFor} from './engine.js';
import {part,catalog,SLOTS,labels,suit,names,DIST} from './parts.js';
import {contact,timing,phase,connectSteps,stepCut} from './choreography.js';
let clock=null;
import {draw,load,thumb,showPoster} from './stage.js';
const $=id=>document.getElementById(id),field=$('field');
const specialKey='kaijin-kessen:finisher-name';
const special=$('special');
try{special.value=(localStorage.getItem(specialKey)||'').slice(0,12)}catch{}
special.oninput=()=>{try{localStorage.setItem(specialKey,special.value)}catch{}};
special.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)special.blur()};
const key='kaijin-kessen:wardrobe:1';
let fs=[suit(0),suit(1)],selected=0,slot='head',mode='edit',speed=1,queue=[],event,elapsed=0,duration=0,previous=1,hp,max,result,landed=false,loser=-1;
try{
 const save=JSON.parse(localStorage.getItem(key));
 if(Array.isArray(save)&&save.length===2&&save.every(f=>[0,1,2].includes(f.preferred)&&SLOTS.every(s=>part(f[s])?.slot===s)))fs=save;
}catch{}
const saveKey='kaijin-kessen:league:1'
let g=fresh(),ranked=true,freePair=fs,stored=true
try{g=restore(JSON.parse(localStorage.getItem(saveKey)))}catch{}
let venue=venues[g.pending?.venue]?g.pending.venue:'quarry'
const song=()=>fs[1]?.hero?'hero':venue==='quarry'?'fight':venue
for(const [id,label] of Object.entries(venues))$('venue').add(new Option(label,id))
$('venue').add(new Option('最終決戦・バッタ男','hero'))
function save(){
 try{localStorage.setItem(saveKey,JSON.stringify(g))}
 catch{stored=false;$('mission').textContent='保存できません。ページを閉じると進行が失われます。'}
}
let changing=false
function travel(destination,arrive){
 if(changing)return
 changing=true
 const layer=$('travel')
 layer.textContent=destination
 layer.hidden=false
 document.querySelector('main').inert=true
 window.scrollTo(0,0)
 setTimeout(()=>{
  arrive()
  paint(performance.now())
  setTimeout(()=>{
   layer.hidden=true
   document.querySelector('main').inert=false
   changing=false;last=performance.now()
   if(event?.kind==='episode'){musicScene(song());reelSound('wind')}
   if(mode==='edit')showIncident()
  },510)
 },235)
}
$('finale').onclose=()=>{g.ending=false;save();musicScene('lab');showIncident()}
function showIncident(){
 if(ranked&&g.ending&&!g.pending){
  draw($('skyline'),fs,null,0,performance.now(),1,1,null,0,false,-1,'roof')
  musicScene('title');$('finale').showModal();return
 }
 const ev=g.incident
 if(!ev||g.pending||!ranked||$('incident').open)return
 $('eventReason').textContent='秘密基地　／　'+ev.reason
 $('eventTitle').textContent=ev.title
 $('eventStory').textContent=ev.story
 $('eventGain').textContent=ev.gain
 $('incident').showModal()
}
$('incident').onclose=()=>{delete g.incident;save();refit()}
function pair(){
 fs=ranked?[g.player,g.pending?.enemy||opponent(g)]:freePair
}
function switchMode(value){
 if(mode!=='edit'||g.pending)return
 ranked=value;selected=0;slot='head';pair();idle()
}
function dashboard(){
 $('ranked').setAttribute('aria-pressed',ranked)
 $('free').setAttribute('aria-pressed',!ranked)
 $('venueLine').hidden=ranked; $('league').hidden=!ranked;$('sides').hidden=ranked;$('match').hidden=ranked
 if(!ranked)return
 const base=g.player.base||{}
 const count=g.wins+g.defeats+g.draws
 $('growth').textContent='基礎強化　HP ＋'+(base.hp||0)+'　攻撃 ＋'+(base.attack||0)+'　防御 ＋'+(base.def||0)+'　接近 ＋'+(base.approach||0)+'　離脱 ＋'+(base.escape||0)
 $('schedule').textContent='定期イベントまで '+(15-count%15)+' 戦　／　次の戦場　'+venues[destination(g)]
 const n=targets[g.rank],boss=trial(g)
 $('grade').textContent=grades[g.rank]+'級'
 $('goal').textContent=heroTrial(g)?'最終決戦':n?(g.rank===4?'制覇まで ':'昇格まで ')+(n-g.points)+' 勝':'最高ランク　'+g.points+'勝'
 $('gauge').max=n||1;$('gauge').value=n?g.points:1
 $('level').replaceChildren(...grades.map((title,i)=>{
  const opt=new Option(title+'級と対戦',i,false,i===g.level)
  opt.disabled=i>g.rank;return opt
 }))
 $('mission').textContent=!stored?'保存できません。進行は今回のみ有効です。':heroTrial(g)?'正義のヒーロー・バッタ男を倒せ！':boss&&g.rank===4?'SS級最終戦　機械人間を倒せ！':boss?'昇格戦　ボスを倒して'+grades[g.rank+1]+'級へ！':g.level<g.rank?'下位級でパーツ収集中　昇格までの勝ち数は変わりません':g.wins?'勝利で装備を1つ獲得　★装備率 '+rates[g.level]+'％':'初戦は「決戦開始」から。勝利でパーツ獲得！'
}
function short(p){
 if(p.rare)return p.name
 return (['left','right'].includes(p.slot)?p.name.replace('★',''):['カニ','ミミズク','カマキリ','コウモリ','トラ','蜘蛛男','蜂怪人','機械人間'][p.index])
}
function card(p,caption,pressed,fn){
 const b=document.createElement('button'),c=document.createElement('canvas'),small=document.createElement('small')
 c.width=152;c.height=112;thumb(c,p);small.textContent=caption
 b.append(c,short(p),small);b.onclick=fn;b.setAttribute('aria-pressed',pressed)
 b.setAttribute('aria-label',p.name+' '+caption)
 return b
}
const lvText=id=>'Lv.'+level(g.player,id)+(level(g.player,id)>=limit(id)?' MAX':'')
function inventory(f){
 const box=$('options');box.replaceChildren()
 const ids=[f[slot],...Object.keys(g.stock).filter(id=>g.stock[id]>0&&id!==f[slot]&&part(id).slot===slot)]
 for(const id of ids)box.append(card(part(id),(id===f[slot]?'装備中 ':'')+lvText(id),id===f[slot],()=>{
  if(equip(g,id))refit()
 }))
 if(ids.length===1){
  const tip=document.createElement('div');tip.className='hint'
  tip.textContent='勝利してこの部位のパーツを集めよう'
  box.append(tip)
 }
}
function loot(){
 const win=g.pending
 if(!win)return
 mode='result';lock(true);$('battle').hidden=true;$('loot').hidden=false
 $('victory').textContent=(win.enemy.hero?'バッタ男撃破！　':win.cleared?'SS級制覇！　':win.promoted?grades[g.rank]+'級に昇格！　':'')+'戦利品を1つ選択'
 const ids=SLOTS.map(s=>win.enemy[s])
 const available=id=>canTake(g,id)
 let current=ids.find(id=>available(id)&&!g.stock[id]&&g.player[part(id).slot]!==id)||ids.find(available)||ids[0]
 function render(){
  $('prizes').replaceChildren(...ids.map((id,i)=>{
   const caption=labels[i]+' '+(!available(id)?'MAX':owned(g,id)?'→Lv.'+(level(g.player,id)+1):'新規')
   const b=card(part(id),caption,current===id,()=>{current=id;render()});b.disabled=!available(id);return b
  }))
  const before=owned(g,current)?level(g.player,current):0
  const lv=Math.min(limit(current),before+1),p=gear(g.player,current,lv)
  const change=!available(current)?'強化上限':before?'Lv.'+before+' → Lv.'+lv+'（＋'+bonus(lv)+'％）':'新規 Lv.1'
  $('details').textContent=p.name+'　'+change+'　'+p.note+'　維持 '+p.cost
  $('claim').textContent=!available(current)?'すべて強化済み':before?'強化する':'獲得する'
  $('claim').disabled=!available(current)
 }
 function leave(id){
  if(!collect(g,id))return
  if(id)slot=part(id).slot
  save()
  travel('秘密基地　／　帰還',()=>{
  $('loot').hidden=true;$('battle').hidden=false
  pair();idle()
  if(id&&stored)$('mission').textContent=part(id).name+'　'+lvText(id)+(id===g.player[slot]?' に強化！':'　タップで装備')
  })
 }
 $('claim').onclick=()=>leave(current)
 $('skip').onclick=()=>leave(null)
 render()
}
$('ranked').onclick=()=>switchMode(true)
$('free').onclick=()=>switchMode(false)
$('level').onchange=()=>{
 if(mode!=='edit'||!ranked)return
 const n=Number($('level').value)
 if(n>=0&&n<=g.rank){g.level=n;pair();refresh()}
}
$('book').onclick=()=>{
 const all=[...Object.values(catalog).flat(),...rareParts]
 const own=p=>g.player[p.slot]===p.id||g.stock[p.id]>0
 $('stats').textContent=grades[g.rank]+'級　'+g.wins+'勝 '+g.defeats+'敗 '+g.draws+'分　収集 '+all.filter(own).length+'/'+all.length
 $('list').replaceChildren(...SLOTS.map((s,i)=>{
  const row=document.createElement('section'),b=document.createElement('b')
  b.textContent=labels[i];row.append(b)
  for(const p of all.filter(p=>p.slot===s)){
   const line=document.createElement('div')
   line.textContent=own(p)?p.name+(g.player[s]===p.id?'［装備中］':'')+'　'+lvText(p.id):(p.rare?'★':'')+'？？？'
   row.append(line)
  }
  return row
 }))
 $('records').showModal()
}
pair()

const emit=(type,detail)=>window.dispatchEvent(new CustomEvent('kessen:'+type,{detail}));
const label=i=>fs[i].name?.trim()||(ranked&&i&&trial(g)&&!g.pending?"ボス・":"")+names[part(fs[i].head).index];
function bar(){
 fs.forEach((f,i)=>{
 const el=$('p'+i),name=document.createElement('div'),count=document.createElement('span')
 count.textContent=hp[i]+'/'+max[i];name.append(label(i),count)
 const track=document.createElement('i'),fill=document.createElement('b')
 fill.style.width=100*hp[i]/max[i]+'%';track.append(fill);el.replaceChildren(name,track)
 })
}
function resetHP(){max=fs.map((f,i)=>stats(f,fs[1-i]).maxHP);hp=max.slice();bar()}
function choice(id,rows,index,fn){
 const box=$(id);box.replaceChildren();
 rows.forEach((row,i)=>{
 const b=document.createElement('button');
 if(row.id){
  const c=document.createElement('canvas');c.width=152;c.height=112;thumb(c,row);b.append(c);
  b.append(row.slot==='left'||row.slot==='right'?row.name:['カニ','ミミズク','カマキリ','コウモリ','トラ','蜘蛛男','蜂怪人','機械人間'][i]||row.name);
  b.setAttribute('aria-label',row.name)
 }else b.textContent=row;
 b.setAttribute('aria-pressed',String(i===index));b.onclick=()=>fn(i);box.append(b)
 })
}
const active=()=>fs[selected];
function solo(){
 return mode==='edit'||mode==='test'&&event?.kind==='ultimate'?selected:null
}
function display(){
 const i=solo()
 document.body.classList.toggle('single',i!==null)
 for(let j=0;j<2;j++)document.body.classList.toggle('solo'+j,j===i)
 field.setAttribute('aria-label',i===null?venues[venue]+'で左右に向き合う怪人':label(i)+'の改造画面')
}
$('alias').oninput=()=>{
 active().name=$('alias').value
 if(ranked)save()
 else try{localStorage.setItem(key,JSON.stringify(fs))}catch{}
 bar();display()
}
$('alias').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)e.target.blur()}
let fittedAt=-Infinity
function refit(){
 fittedAt=performance.now()
 reelSound('fit')
 refresh()
}
function refresh(){
 let f=active(),p=gear(f,f[slot]),s=stats(f,fs[1-selected]);
 display();$('alias').value=f.name||'';dashboard();if(ranked)save();else try{localStorage.setItem(key,JSON.stringify(fs))}catch{}
 $('sides').querySelectorAll('button').forEach((b,i)=>{if(i<2)b.setAttribute('aria-pressed',String(i===selected))});
 choice('slots',labels,SLOTS.indexOf(slot),i=>{slot=SLOTS[i];refresh()});
 if(ranked)inventory(f);else choice('options',catalog[slot],catalog[slot].findIndex(item=>item.id===p.id),i=>{if(f[slot]!==catalog[slot][i].id){f[slot]=catalog[slot][i].id;refit()}});
 choice('range',['近','中','遠'],f.preferred,i=>{f.preferred=i;refresh()});
 $('info').innerHTML='<b>'+p.name+(ranked?' '+lvText(p.id):'')+'</b>　'+p.note+'　維持 '+p.cost;
 $('take').textContent=ranked?'改造':selected?'右側':'左側';$('log').textContent='防御 '+s.def+'　接近 '+Number(s.approach.toFixed(2))+'　離脱 '+Number(s.escape.toFixed(2))+'　維持費 '+s.cost+' HP／行動';
 resetHP();emit('equipment',{side:selected,slot,id:p.id})
}
function lock(b){
 display();$('controls').toggleAttribute('inert',b);$('testL').disabled=$('testR').disabled=b;
 $('battle').disabled=mode==='test';
 document.body.classList.toggle('playing',mode==='battle'||mode==='result');
 $('speed').hidden=mode!=='battle';
 $('battle').textContent=mode==='battle'?'決着まで進む':mode==='result'?'改造に戻る':'決戦開始'
}
function idle(){
 impact=null;
 stopVoice();stopFanfare();$('notice').className='';musicScene('lab');mode='edit';previous=1;event=null;queue=[];loser=-1;$('notice').textContent='';lock(false);refresh()
}
function report(){
 const i=ranked?0:result.winner??0,won=result.winner===i
 const hits=result.events.filter(e=>e.actor===i&&['attack','finisher','critical'].includes(e.kind))
 const el=$('notice'),panel=document.createElement('article')
 el.className='report'+(result.winner===1?' reverse':'')
 const title=document.createElement('h2'),name=document.createElement('h3')
 title.textContent=result.winner===null?'引き分け':won?'勝利！':'敗北'
 name.textContent=label(i);panel.append(title,name)
 for(const [k,v] of [['決着',result.turns+'ターン'],['残りHP',hp[i]+' / '+max[i]],['与ダメージ',hits.reduce((sum,e)=>sum+e.damage,0)],['必殺技',hits.filter(e=>e.kind==='finisher').length+'回']]){
  const row=document.createElement('div'),value=document.createElement('b')
  value.textContent=v;row.append(k,value);panel.append(row)
 }
 el.replaceChildren(panel)
 if(won)fanfare()
}
function finish(){
 impact=null;
 if(mode==='test'){travel('秘密基地　／　帰還',idle);return}
 stopVoice();mode='result';event=null;queue=[];hp=result.hp;bar();
 loser=result.winner===null?-1:1-result.winner;
 report()
 $('take').textContent='決着';$('log').textContent=result.turns+'ターン　'+result.reason;lock(true);
 if(ranked){
  recordVenue(g,venue);settle(g,result.winner);if(g.pending)g.pending.venue=venue;save()
  if(g.pending)loot()
  else $('battle').textContent='次の対戦へ'
 }
 emit('result',result)
}
const spans={hero:6700,...captionMS,opening:openingMS,attack:900,evade:850,critical:1080,finisher:1120,ko:4250,move:360,start:530,ultimate:1900,missRange:120,cost:165,hold:65,block:135,turn:55};
function next(){
 const carry=event?.advance&&queue[0]?.kind!=='ko'
 if(event&&!carry)previous=event.distance;
 event=queue.shift();if(mode==='test')display();if(!event){finish();return}
 if(carry)event={...event,carry:true}
 if(prelude(event.kind)){
  if(event.kind==='episode'&&!changing){musicScene(song());reelSound('wind')}
  if(event.kind==='arrival')reelSound('steam',event.actor?.88:1)
  if(event.kind==='opening'){stopVoice();stopEntrance()}
  $('speed').hidden=true
  $('battle').textContent='開幕演出をスキップ'
 }else if(event.kind==='start'){
  $('speed').hidden=false
  $('battle').textContent='決着まで進む'
 }
 if(event.kind==='ultimate'||event.kind==='finisher'){
  const intro=event.kind==='ultimate';
  if(intro){
   impact=null;
   event.slot=event.slot||queue[0].slot
  }
  const arm=part(fs[event.actor][event.slot]);
  event.title=fs[event.actor].technique||titleFor(ranked&&event.actor===1?'':special.value,arm);
  event.text='必殺！ '+event.title+(intro?'':'　'+event.damage+' DAMAGE！')
 }
 if(event.kind==='ko'){
   impact=null;event.pop=0;event.cried=false;event.burstPlayed=false;queue=[];hp=result.hp;bar();$('battle').disabled=true;
   $('battle').textContent='決着';$('speed').hidden=true;
   event.text=result.winner===null?'相打ち！':label(1-result.winner)+'、爆散！';
 }
 last=performance.now();elapsed=0;duration=mode==='test'?(event.kind==='ultimate'?1750:1180):spans[event.kind]||420;
 if(event.advance)duration*=stepCut
 clock=null;
 if(['attack','critical','finisher','evade'].includes(event.kind)){
   const motion=part(fs[event.actor][event.slot]).motion;
   clock=timing(motion,duration,event.kind==='critical'||event.kind==='finisher',event.kind==='evade');
   if(event.kind==='finisher'){
    clock.hold=100
    clock.duration=clock.hit+clock.hold+660
    playSpecial(part(fs[event.actor][event.slot]))
   }
   duration=clock.duration
 }
 landed=false;cloth=movementCues(event.kind);if(event.advance)cloth=cloth.map(([t,v,p])=>[t/stepCut,v,p]);cueIndex=0;
 $('take').textContent=mode==='test'?'試打':(event.actor?'右':'左')+'・'+DIST[event.distance][0]+'距離';
 $('log').textContent=event.kind==='finisher'?'必殺！ '+event.title:event.damage?(event.slot==='right'?'右手':'左手')+'・'+part(fs[event.actor][event.slot]).name:event.text;
 if(prelude(event.kind))$('take').textContent=event.kind==='episode'?'第'+event.number+'話':event.kind==='arrival'?'登場':'対決'
 if(event.kind==='danger')impact=null
 if(event.kind==='ultimate')reelSound('bass')
 voiceCue(event.kind,event.actor);emit('action',event)
}
function preview(){
 if(mode!=='edit')return;
 unlock();mode='test';lock(true);
 const arm=slot==='left'?'left':'right';
 const p=gear(active(),active()[arm]),enemy=fs[1-selected]
 const distance=p.range.includes(1)?1:p.range[0]
 const raw=p.atk+(stats(active(),enemy).e.attack||0)-Math.max(0,stats(enemy,active()).def-(p.effect.pierce||0))
 const base={actor:selected,slot:arm,distance}
 queue=[{...base,kind:'ultimate'},{...base,kind:'finisher',damage:damageFor(Math.max(2,raw),true)}];
 if(innerWidth<1000)$('screen').scrollIntoView({block:'nearest'});
 next()
}
function test(s){
 if(mode!=='edit')return;mode='test';lock(true);
 unlock();
 const p=gear(active(),active()[s]),enemy=fs[1-selected];
 const attack=p.atk+(stats(active(),enemy).e.attack||0);
 const damage=damageFor(Math.max(2,attack-Math.max(0,stats(enemy,active()).def-(p.effect.pierce||0))));
 queue=[{actor:selected,slot:s,kind:'attack',damage,distance:p.range.includes(1)?1:p.range[0],text:(selected?'右側':'左側')+'の'+(s==='right'?'右手':'左手')+'　'+p.name+'　'+damage+' DAMAGE'}];next()
}
function battle(){
 if(mode==='result'){if(!g.pending)travel('秘密基地　／　帰還',()=>{pair();idle()});return}
 if(mode==='battle'){
  if(prelude(event?.kind)){
   stopEntrance();stopVoice()
   while(prelude(queue[0]?.kind))queue.shift()
   next();return
  }
  if(event?.kind==='ko')return;
  const ko=queue.find(e=>e.kind==='ko');
  if(!ko){finish();return}
  queue=[{...ko,distance:event?.distance??1}];next();return
 }
 if(mode!=='edit')return;
 if(changing)return
 venue=ranked?destination(g):$('venue').value
 if(venue==='hero'){
  venue='boss';selected=0;fs=[freePair[0],bossFor({rank:4,level:4,points:targets[4]})];resetHP()
 }
 unlock();prepareTrack(song());travel(venues[venue]+'　／　出撃',()=>{
 stopFanfare();mode='battle';speed=1;$('speed').textContent='1倍速';lock(true);
 result=simulate(...fs.map((f,i)=>({...f,name:label(i)})),Math.floor(Math.random()*4294967296));
 const versus=[label(0),label(1)]
 const number=ranked?g.wins+g.defeats+g.draws+1:1+Math.floor(Math.random()*98)
 const chapter=episode(number,versus[1],fs[1],ranked?grades[g.level]:'無差別',ranked&&trial(g))
 queue=sequence(connectSteps(result.events),versus,result.maxHP,chapter)
 if(fs[1].hero){
  chapter.text='最後の刺客！　正義のバッタ男'
  queue[2]={kind:'hero',text:'お前たちの思うようにはさせない…！！',actor:1,distance:1}
 }
 next();window.scrollTo(0,0)
 })
}
let last=performance.now(),paintTime=0;
function position(){
 if(captionMS[event?.kind])return captionPhase(event.kind,elapsed)
 return clock?phase(clock,elapsed):Math.min(1,elapsed/duration)
}
function update(){
 const now=performance.now(),dt=now-last;last=now;
 if(document.hidden||changing)return;

 if(event){
  elapsed+=dt*(mode==='battle'&&event.kind!=='ko'?(['ultimate','finisher'].includes(event.kind)?Math.min(1.6,speed):speed):1);
  const progress=position();
  if(event.kind==='hero'){
   if(!event.jump&&elapsed>=3350){event.jump=true;voiceCue('leap');reelSound('wind');$('log').textContent='トォゥ！'}
   if(!event.land&&elapsed>=4320){event.land=true;reelSound('bass');reelSound('steam');$('log').textContent='正義のヒーロー　バッタ男'}
  }
  let cue;
  while(cueIndex<cloth.length&&progress>=cloth[cueIndex][0])cue=cloth[cueIndex++];
  if(cue&&progress-cue[0]<.15)playCloth(cue,mode==='test'?1:speed,event.slot);
  if(!landed&&progress>=(event.slot?contact:.2)){
   landed=true;
   if(event.hp){hp=event.hp;bar()}
   if(event.damage)$('log').textContent=event.text;
   if(event.damage&&['attack','critical','finisher'].includes(event.kind)){
     impact={event,start:now,lifetime:mode==='test'?630:speed===1?580:400};
     playHit(part(fs[event.actor][event.slot]).motion,event.kind!=='attack',event.kind==='finisher');
     emit('impact',event);
     paintTime=now;paint(now,contact)
   }
  }
  if(event.kind==='ko'){
   // Keep the main blast visible even after a long frame.
   if(!event.burstPlayed)elapsed=Math.min(elapsed,duration*.55)
   const progress=elapsed/duration
   if(progress>=.08&&!event.cried){event.cried=true;reelSound('cry',result.winner===1?.91:1)}
   if(progress>=[.15,.26,.35][event.pop])reelSound('pop',1.65+.18*event.pop++)
  }
  if(elapsed>=duration)next()
 }
 }
function paint(now,pose=event?position():0){
 if(impact){
  impact.u=Math.max(0,(now-impact.start)/impact.lifetime);
  if(impact.u>=1)impact=null
 }
 draw(field,fs,event,pose,now,previous,loser,impact,solo(),mode==='edit'||(mode==='test'&&event?.kind==='attack'),mode==='edit'?(now-fittedAt)/930:-1,venue)
 if(event?.kind==='opening')opening(field,event.versus,elapsed)
}
let atTitle=true
function showTitle(){
 atTitle=true
 musicScene('title');unlock()
 document.body.classList.add('atTitle')
 document.querySelector('main').hidden=true
 $('titleCard').hidden=false
 const played=!!(g.started||g.wins||g.defeats||g.draws||g.player.name?.trim()||g.pending||special.value.trim()||g.player.preferred!==fresh().player.preferred)
 $('newGame').hidden=!played
 $('enter').onclick=played?enter:beginNew
 $('enter').textContent=played?'つづきから':'はじめから'
 $('saved').textContent=played? (g.pending?'未受取の戦利品があります':grades[g.rank]+'級　'+(g.player.name?.trim()||names[part(g.player.head).index])+'　'+g.wins+'勝'):''
 $('enter').disabled=false
 window.scrollTo(0,0)
}
function beginNew(){
 unlock()
 tutorial(!$('newGame').hidden,(draft,move)=>{
  g=draft;g.started=true
  special.value=move;special.oninput()
  ranked=true;selected=0;slot='head';speed=1;fittedAt=-Infinity
  $('loot').hidden=true;$('battle').hidden=false
  pair();idle();enter()
 })
}
function enter(){
 if(!atTitle)return
 atTitle=false
 document.body.classList.remove('atTitle')
 $('titleCard').hidden=true
 document.querySelector('main').hidden=false
 unlock();musicScene('lab')
 last=performance.now();paint(last)
 window.scrollTo(0,0)
 if(mode==='edit')showIncident()
 requestAnimationFrame(frame)
}
function frame(now){
 if(atTitle)return
 if(event&&clock)update();
 if(now-paintTime<(event||now-fittedAt<930?15:50)){requestAnimationFrame(frame);return}
 paintTime=now;
 if(event?.kind==='ko'){if(!event.burstPlayed&&elapsed>=duration*.479){event.burstPlayed=true;playBurst()}}
 paint(now);
 requestAnimationFrame(frame)
}
setupSound($('sound'));setupMusic($('music'),$('titleMusic'));
$('help').onclick=()=>$('helpbox').showModal();
load((n,total)=>{if(!$('retry'))$('notice').textContent='読み込み中　'+n+' / '+total}).then(()=>{
 showPoster($('poster'))
 $('newGame').onclick=beginNew
 $('home').onclick=()=>{if(mode==='edit')showTitle()}
 $('sides').querySelectorAll('button').forEach((b,i)=>{if(i<2)b.onclick=()=>{selected=i;refresh()}});
 $('match').onclick=()=>{fs[selected]={...suit(part(active()[slot]).index),name:active().name};refit()};
 $('shuffle').onclick=()=>{for(const s of SLOTS)active()[s]=catalog[s][Math.floor(Math.random()*catalog[s].length)].id;refit()};
 $('preview').onclick=()=>{venue=ranked?destination(g):$('venue').value==='hero'?'boss':$('venue').value;unlock();travel(venues[venue]+'　／　必殺演習',preview)};
 $('testL').onclick=()=>test('left');$('testR').onclick=()=>test('right');$('battle').onclick=battle;
 $('speed').onclick=()=>{speed=speed===1?2:speed===2?4:1;$('speed').textContent=speed+'倍速'};
 field.width=innerWidth<600?770:990;field.height=field.width*640/1100;
 document.addEventListener('visibilitychange',()=>{last=performance.now()});
 window.setInterval(()=>{if(!event||!clock||performance.now()-last>45)update()},25);
 idle();if(g.pending){loot();$("notice").textContent="戦利品を受け取ってください"}draw(field,fs,null,0,performance.now(),1,-1,null,solo(),mode==='edit',-1,venue);clearTimeout(window.slowTimer);document.querySelector("footer").removeAttribute("inert");showTitle()
}).catch(err=>{clearTimeout(window.slowTimer);window.bootError();console.error(err)});

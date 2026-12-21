// A dry crack followed by a pitched body thump and a short metallic tail.
let audio,master,enabled=true;
const key='kaijin-kessen:hit-sound';
try{enabled=localStorage.getItem(key)!=='off'}catch{}
const samples=new Map();
export function waveform(rate,motion,heavy){
 const metal=['drill','thrust','rake','slice','pinch'].includes(motion);
 const deep=['smash','gun'].includes(motion)||heavy;
 const wave=new Float32Array(Math.ceil(rate*(deep?.44:.31)));
 const pitch=deep?83:metal?142:113;
 let low=0,mid=0,seed=123;
 for(let i=0;i<wave.length;i++){
  const t=i/rate;
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  const n=seed/2147483648-1;
  low+=(n-low)*(1-Math.exp(-2800/rate));mid+=(n-mid)*(1-Math.exp(-16000/rate));
  const crack=(n-mid)*1.15*Math.exp(-107*t)+mid*.74*Math.exp(-36*t);
  const boom=(.69*Math.sin(6.283*(pitch*t+4.8*(1-Math.exp(-48*t))))+low*2.1)*Math.exp(-(deep?14:22)*t);
  const ring=metal?.13*(Math.sin(9877*t)+Math.sin(15731*t))*Math.exp(-28*t):0;
  wave[i]=Math.tanh(crack+boom+ring)*Math.min(1,t*1900)*Math.min(1,(wave.length-i)/180);
 }
 return wave
}
export function unlock(){
 if(!enabled&&!musicEnabled)return;
 try{
  if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=enabled?.52:0;master.connect(audio.destination)}
  startAudio();if(audio.state!=='running')audio.resume().catch(()=>{})
 }catch{}
}
let finisherHit
export function playHit(motion,heavy,finisher=false){
 if(!enabled||!master)return;
 if(finisher&&finisherHit){
  const hit=audio.createBufferSource()
  hit.buffer=finisherHit
  hit.connect(master)
  hit.start()
  return
 }
 try{
  const id=motion+heavy;
  if(!samples.has(id)){
   const wave=waveform(audio.sampleRate,motion,heavy),b=audio.createBuffer(1,wave.length,audio.sampleRate);
   b.getChannelData(0).set(wave);samples.set(id,b)
  }
  const source=audio.createBufferSource();source.buffer=samples.get(id);
  source.playbackRate.value=.97+Math.random()*.06;source.connect(master);source.start()
 }catch{}
}
export function setupSound(button){
 function sync(){
  button.textContent=enabled?'効果音 ON':'効果音 OFF';button.setAttribute('aria-pressed',String(enabled));
  if(master)master.gain.value=enabled?.52:0
 }
 button.onclick=()=>{
  enabled=!enabled;if(!enabled)stopVoice();unlock();sync();
  try{localStorage.setItem(key,enabled?'on':'off')}catch{}
 };
 sync()
}
const rand=i=>Math.abs(Math.sin(19.3*i+2)*87539)%1;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
export function paintHit(g,x,y,dir,e,u){
 if(u>=1||u<0)return;
 const heavy=e.kind!=='attack';
 g.save();
 if(!reduced&&u<.64&&e.kind!=='finisher'){
  g.save();g.translate(x,y);
  const t=u/.64,r=heavy?180:125;
  const glow=g.createRadialGradient(0,0,0,0,0,r);
  glow.addColorStop(0,'#fffee5');glow.addColorStop(.26,'#ffce50');glow.addColorStop(1,'#ff450000');
  g.globalAlpha=(1-t)**4;g.fillStyle=glow;g.fillRect(-r,-r,2*r,2*r);
  for(let i=0;i<(heavy?53:32);i++){
   const a=rand(i)*6.283,v=r*(.36+rand(i+9)*1.35),vx=Math.cos(a)*v,vy=Math.sin(a)*v;
   const s=1-(1-t)**2,tail=Math.max(0,s-.14-.27*(1-t)*rand(i+7));
   g.globalAlpha=1-t*t;g.beginPath();g.moveTo(vx*tail,vy*tail+45*t*t);
   g.lineTo(vx*(s+.18),vy*(s+.18)+45*t*t);
   g.lineCap='round';g.strokeStyle='#f65408';g.lineWidth=4.8*(1-t)+1;g.stroke();
   g.strokeStyle='#fffbc5';g.lineWidth=2.2*(1-t)+.7;g.stroke()
  }
  g.restore()
 }
 const pop=reduced?1:1+.27*Math.exp(-11*u)*Math.cos(20*u);
 g.translate(x+dir*65,110-(reduced?0:42*(1-(1-u)**3)));
 g.rotate(-.075);g.scale(pop,pop);
 g.globalAlpha=Math.min(1,(1-u)*5);
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 function ink(str,size,ty,color){
  g.font=size+'px "Dela Gothic One",sans-serif';
  g.lineWidth=13;g.strokeStyle='#1e0c06';g.strokeText(str,0,ty);
  g.fillStyle='#ab2312';g.fillText(str,0,ty+5);
  g.fillStyle=color;g.fillText(str,0,ty)
 }
 ink(String(e.damage),heavy?83:72,0,heavy?'#ffcc29':'#fff7d8');
 if(heavy)ink(e.kind==='finisher'?'必殺！':'会心！',31,67,'#ffe04c');
 g.restore()
}

const musicKey='kaijin-kessen:bgm';
let musicEnabled=true,musicBus,theme,burst,rustle,started=false;
try{musicEnabled=localStorage.getItem(musicKey)!=='off'}catch{}
function loadTrack(path){
 if(globalThis.embedded?.[path])return Promise.resolve(Uint8Array.from(atob(globalThis.embedded[path].split(",")[1]),ch=>ch.charCodeAt(0)).buffer)
 return fetch(path).then(r=>{if(!r.ok)throw Error(path);return r.arrayBuffer()}).catch(()=>null)
}
const reelFiles=['wind','steam','cry','fit','bass']
const tracks=['assets/kessen.mp3','assets/burst.mp3','assets/rustle.wav','assets/lab.mp3','assets/victory.wav','assets/title.mp3','assets/finisher.wav',...reelFiles.map(k=>'assets/fx-'+k+'.wav')].map(loadTrack);
function musicLevel(){
 if(!musicBus)return;
 musicBus.gain.setTargetAtTime(musicEnabled&&!duckTimer ? .245 : 0,audio.currentTime,.04)
}
let scene='lab'
const musicBuffers={}
const durations={hero:38.4,dam:38.4,tunnel:45,roof:40,boss:36}
let pendingTrack=null,extraTrack=null
// Hold only one additional decoded stage loop on phones.
export function prepareTrack(id){
 if(!audio||!Object.hasOwnProperty.call(durations,id)||musicBuffers[id]||pendingTrack===id)return
 pendingTrack=id
 loadTrack('assets/'+id+'.mp3').then(data=>data&&audio.decodeAudioData(data)).then(buf=>{
  if(pendingTrack!==id)return
  pendingTrack=null
  if(extraTrack)delete musicBuffers[extraTrack]
  extraTrack=id
  musicBuffers[id]=buf||musicBuffers.fight
  if(scene===id)musicScene(id)
 }).catch(()=>{if(pendingTrack===id){pendingTrack=null;if(scene===id)musicScene('fight')}})
}
export function musicScene(next){
 scene=next;musicLevel();prepareTrack(next)
 if(!audio||!musicBuffers[next]||theme?.buffer===musicBuffers[next])return
 const now=audio.currentTime
 if(theme){
  theme.volume.gain.cancelScheduledValues(now)
  theme.volume.gain.setTargetAtTime(0,now,.065)
  theme.stop(now+.36)
 }
 theme=audio.createBufferSource()
 theme.buffer=musicBuffers[next];theme.loop=true
 theme.loopEnd=Math.min(theme.buffer.duration,next==='title'?30:next==='lab'?48:(durations[next]||51.2))
 theme.volume=audio.createGain()
 theme.volume.gain.value=0
 theme.volume.gain.setTargetAtTime(next==='lab'?.76:1,now,.08)
 theme.connect(theme.volume);theme.volume.connect(musicBus);theme.start()
}
function startAudio(){
 if(started||!audio)return;
 started=true;audio.onstatechange=syncTitleMusic;syncTitleMusic();
 musicBus=audio.createGain();musicBus.gain.value=0;musicBus.connect(audio.destination);
 musicLevel();
 tracks.forEach(async(p,i)=>{
  try{
   const data=await p;if(!data)return;
   const buf=await audio.decodeAudioData(data);
   if(i>=7){reelBuffers[reelFiles[i-7]]=buf;return}
   if(i===6){finisherHit=buf;return}
   if(i===4){victory=buf;return}
   if(i===1){burst=buf;return}
   if(i===2){rustle=buf;return}
   musicBuffers[i===5?'title':i===0?'fight':'lab']=buf
   musicScene(scene)
  }catch{}
 })
}
export function playBurst(){
 if(!enabled||!audio)return;
 if(!burst){playHit('smash',true);return}
 const source=audio.createBufferSource();source.buffer=burst;
 source.connect(master);source.start()
}
let titleControl
function syncTitleMusic(){
 if(!titleControl)return
 const playing=musicEnabled&&audio?.state==='running'
 titleControl.textContent=playing?'♪ タイトル曲を消音':'▶ タイトル曲を再生'
 titleControl.setAttribute('aria-pressed',String(playing))
}
export function setupMusic(btn,titleBtn){
 titleControl=titleBtn
 const sync=()=>{
  btn.textContent=musicEnabled?'BGM ON':'BGM OFF';
  btn.setAttribute('aria-pressed',String(musicEnabled));musicLevel();syncTitleMusic()
 };
 btn.onclick=()=>{musicEnabled=!musicEnabled;sync();unlock();try{localStorage.setItem(musicKey,musicEnabled?'on':'off')}catch{}};
 sync();
 titleBtn.onclick=()=>{
  if(musicEnabled&&audio?.state!=='running'){unlock();syncTitleMusic()}
  else btn.onclick()
 }
 document.addEventListener('click',e=>{if(e.target!==titleBtn)unlock()},true);
 document.addEventListener('visibilitychange',()=>{
  if(!audio)return;
  if(document.hidden)audio.suspend().catch(()=>{});else unlock()
 })
}

// Phase, gain and pitch. Follow the two foot lifts, strike and recovery.
const clothCues={
 step:[[.07,.83,1.01],[.54,.68,1.08]],
 swing:[[.17,.94,1.04],[.66,.51,.96]],
 dodge:[[.09,.78,1.04],[.30,.93,1.14],[.67,.52,.98]]
};
export function movementCues(kind){
 if(kind==='move')return clothCues.step;
 if(kind==='evade')return clothCues.dodge;
 if(['attack','critical','finisher'].includes(kind))return clothCues.swing;
 return []
}
let lastCloth=-1;
export function playCloth(cue,speed,hand){
 if(!rustle||!enabled||!master||audio.state!=='running')return;
 const [phase,volume,pitch]=cue;
 const now=audio.currentTime;
 if(now-lastCloth<.092)return;
 const source=audio.createBufferSource(),gain=audio.createGain();
 source.buffer=rustle;
 const rate=pitch*(hand==='left'?1.035:1)*Math.min(1.33,Math.sqrt(speed));
 source.playbackRate.value=rate;
 const length=Math.min(rustle.duration/rate,(phase===.17?.128:.218)/speed);
 const level=volume*(speed>1?.78:1);
 gain.gain.setValueAtTime(level,now);
 gain.gain.setValueAtTime(level,now+length*.66);
 gain.gain.linearRampToValueAtTime(0,now+length);
 source.connect(gain);gain.connect(master);
 source.start(now);source.stop(now+length);
 lastCloth=now
}

let victory,cheer,duckTimer
export function fanfare(){
 if(!audio||!enabled||!victory)return
 cheer=audio.createBufferSource()
 cheer.buffer=victory
 const gain=audio.createGain();gain.gain.value=.52
 cheer.connect(gain);gain.connect(master);cheer.start()
 musicBus.gain.setTargetAtTime(0,audio.currentTime,.035)
 clearTimeout(duckTimer)
 duckTimer=setTimeout(()=>{duckTimer=null;musicLevel()},2460)
}
export function stopFanfare(){
 if(cheer){cheer.stop();cheer=null}
 clearTimeout(duckTimer);duckTimer=null;musicLevel()
}

// Fetch before the first gesture, then decode with the unlocked audio context.
const voiceFiles=new Map(['hero','leap','start','critical','ultimate','enemy-critical','enemy-ultimate'].map(kind=>[kind,loadTrack('assets/voice-'+kind+'.wav')]))
const voiceBuffers=new Map()
let voice=null,sequence=0
export function stopVoice(){
 sequence++
 if(voice){voice.stop();voice=null}
}
export async function voiceCue(kind,actor=0){
 if(actor===1&&(kind==='critical'||kind==='ultimate'))kind='enemy-'+kind
 if(kind==='ko'){stopVoice();return}
 if(!voiceFiles.has(kind)||!enabled||!audio)return
 const ticket=++sequence
 if(!voiceBuffers.has(kind)){
  voiceBuffers.set(kind,voiceFiles.get(kind).then(data=>data?audio.decodeAudioData(data):null).catch(()=>null))
 }
 const buffer=await voiceBuffers.get(kind)
 if(!buffer||!enabled||ticket!==sequence)return
 if(voice)voice.stop()
 const source=audio.createBufferSource()
 source.buffer=buffer
 source.connect(master)
 source.onended=()=>{if(voice===source){voice=null}}
 voice=source;source.start()
}

// Short, weapon-specific attack lead-ins. The existing hit cue lands on contact.
const tones={
 right:[[90,810,'sawtooth'],[240,36,'triangle'],[280,1540,'sine'],[960,154,'sawtooth'],[54,285,'square'],[840,116,'triangle'],[220,1860,'sine'],[115,990,'sawtooth']],
 left:[[720,92,'triangle'],[1350,360,'sine'],[220,1070,'triangle'],[390,820,'sine'],[95,46,'square'],[640,195,'sine'],[1430,290,'triangle'],[176,36,'square']]
}
export function playSpecial(p){
 if(!enabled||!audio||!master)return
 const [from,to,type]=tones[p.slot][p.hero?7:p.index]
 const time=audio.currentTime
 const n=p.slot==='left'?[2,4,1,5,3,4,3,2][p.hero?7:p.index]:[3,1,2,3,2,2,4,1][p.hero?7:p.index]
 for(let j=0;j<n;j++){
  const osc=audio.createOscillator(),gain=audio.createGain()
  const start=time+j*.048,end=start+.41-j*.026
  osc.type=type
  osc.frequency.setValueAtTime(from*(1+.16*j),start)
  osc.frequency.exponentialRampToValueAtTime(to*(1+.07*j),end)
  gain.gain.setValueAtTime(0,start)
  gain.gain.linearRampToValueAtTime((type==='square'?.065:.12)/Math.sqrt(n),start+.044)
  gain.gain.exponentialRampToValueAtTime(.0001,end+.08)
  osc.connect(gain);gain.connect(master);osc.start(start);osc.stop(end+.09)
 }
}

const reelBuffers={}
let entranceSound
export function stopEntrance(){
 if(entranceSound){entranceSound.stop();entranceSound=null}
}
export function reelSound(name,rate=1){
 if(!enabled||!audio)return
 const data=name==='pop'?burst:reelBuffers[name]
 if(!data)return
 const source=audio.createBufferSource(),gain=audio.createGain()
 source.buffer=data
 source.playbackRate.value=rate
 gain.gain.value={wind:.36,steam:.54,cry:.82,fit:.61,bass:.71,pop:.3}[name]
 source.connect(gain);gain.connect(master)
 if(name==='wind'||name==='steam'){stopEntrance();entranceSound=source}
 source.start()
 if(name==='pop')source.stop(audio.currentTime+.44)
}

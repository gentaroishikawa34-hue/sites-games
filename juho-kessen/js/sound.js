let paused=false;
let audio,music,effects,timer,index=0,phase='title',settings;
const tunes={title:[50,57,62,65,64,57,53,60],summon:[45,52,53,60,52,58,53,52],battle:[45,52,57,48,55,50,53,52],win:[50,57,62,66,69,66,62,57],lose:[50,53,52,48,46,45,41,45],draw:[48,55,60,58,55,53,50,48]};
const freq=n=>440*2**((n-69)/12);
function tone(bus,hz,len,vol,type='sine',delay=0,end=hz){
 if(!audio)return;const at=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(hz,at);o.frequency.exponentialRampToValueAtTime(Math.max(18,end),at+len);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+Math.min(.035,len/4));g.gain.exponentialRampToValueAtTime(.0001,at+len);o.connect(g);g.connect(bus);o.start(at);o.stop(at+len+.02);o.onended=()=>{o.disconnect();g.disconnect()};
}
export function volumes(s){settings=s;if(audio){music.gain.value=paused?0:s.music/100;effects.gain.value=s.effects/100}}
export function unlock(){try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();music=audio.createGain();effects=audio.createGain();music.connect(audio.destination);effects.connect(audio.destination);volumes(settings);theme(phase)}if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}}
export function theme(name){phase=name;clearInterval(timer);index=0;if(!audio)return;
 if(source){source.stop();source=null}if(name==='summon')prepare();if(name==='battle'){battleTrack();}
 const beat=()=>{if(document.hidden||paused)return;const seq=tunes[phase],n=seq[index%8];tone(music,freq(n),1.4,.12,'triangle');tone(music,freq(n+12),.75,.045,'sine',.13);
 if(index%2===0){tone(music,freq(n+7),1.25,.032,'triangle',.08);tone(music,freq(n+19),.58,.018,'sine',.34)}
 if(phase==='win'){tone(music,freq(n+7),.65,.08,'triangle',.18);tone(music,freq(n+12),.5,.06,'triangle',.38)}
 if(phase==='lose')tone(music,freq(n-12),2.2,.08,'triangle');
 if(index%4===0){tone(music,freq(seq[0]-12),2.8,.13);tone(music,freq(seq[0]+7),2.4,.05)}
 if(phase==='battle'){tone(music,95,.17,.2,'sine',0,30);tone(music,freq(n-12),.23,.11,'triangle',.31)}index++};if(name!=='battle')beat();timer=setInterval(beat,name==='battle'?530:820)}
export function sound(kind){
 if(!audio)return;
 if(kind==='win'||kind==='draw'){
  const notes=kind==='win'?[392,523,659,784,1047]:[440,523,440];
  notes.forEach((hz,i)=>{tone(effects,hz,.64,.16,'triangle',i*.125);tone(effects,hz*1.5,.72,.055,'sine',i*.125)});
  return;
 }
 if(kind==='seal'||kind==='rune')for(const mult of [1,1.51,2.07,3.12])tone(effects,660*mult,.48,.045,'sine',.04*mult);
 if(['summon','boom','hit','fall','multi','beam'].includes(kind)){
  const big=['summon','boom','fall'].includes(kind);
  tone(effects,big?108:160,big?.78:.22,.24,'sine',0,big?31:58);
  const noise=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
  noise.buffer=rumble();const t=audio.currentTime;
  filter.frequency.setValueAtTime(big?2200:4700,t);filter.frequency.exponentialRampToValueAtTime(110,t+(big?.68:.16));
  gain.gain.setValueAtTime(.28,t);gain.gain.exponentialRampToValueAtTime(.001,t+(big?.78:.2));
  noise.connect(filter).connect(gain).connect(effects);noise.start();noise.stop(t+.8);
 }
 const sounds={input:[680,920,.05],chant:[160,510,.48],seal:[540,1040,.5],summon:[100,32,.9],hit:[280,57,.21],charge:[80,530,.65],beam:[540,42,.8],boom:[95,22,.6],guard:[480,760,.45],heal:[430,920,.65],curse:[177,34,.7],fall:[160,24,1.1],win:[320,880,.8],lose:[205,75,.85],absorb:[780,180,.48],chain:[230,62,.35],mirror:[990,1490,.42],pierce:[1350,100,.24],multi:[620,150,.15],rune:[1040,1320,.12],aura:[370,740,.39]};
 const [a,b,len]=sounds[kind]||sounds.hit;tone(effects,a,len,kind==='input'?.045:.22,['curse','beam','hit'].includes(kind)?'sawtooth':'triangle',0,b);
 if(len>.3)tone(effects,a*1.5,len*.9,.08,'sine',.06,b*1.5);
}

export function pauseScore(on){
 paused=on;if(!audio)return;const now=audio.currentTime;
 music.gain.cancelScheduledValues(now);music.gain.setTargetAtTime(on?0:settings.music/100,now,.025);
}
export function roar(type){
 if(!audio)return;
 const voices=[[118,38,.53,'sawtooth'],[75,31,.63,'triangle'],[260,510,.59,'sine'],[530,149,.65,'sine'],[650,1060,.48,'triangle']];
 const [from,to,length,wave]=voices[type];
 tone(effects,from,length,.13,wave,0,to);tone(effects,from*1.48,length*.86,.065,wave,.07,to*1.2);
}

// Decode once and loop on the same mixer as the other themes.
let score,source;
function prepare(){
 if(!score)score=fetch(new URL('../assets/battle.mp3',import.meta.url))
 .then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(b=>audio.decodeAudioData(b)).catch(()=>{score=null;return null});
 return score;
}
function battleTrack(){
 prepare().then(buffer=>{
  if(!buffer||phase!=='battle'||source)return;
  clearInterval(timer);
  source=audio.createBufferSource();source.buffer=buffer;source.loop=true;
  const gain=audio.createGain();gain.gain.value=.54;
  source.connect(gain);gain.connect(music);source.onended=()=>gain.disconnect();source.start();
 });
}
let sample;
function rumble(){
 if(!sample){
  sample=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
  const data=sample.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 }
 return sample;
}

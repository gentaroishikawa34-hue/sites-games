let audio,music,effects,timer,index=0,phase='title',settings;
const tunes={title:[50,57,62,65,64,57,53,60],summon:[45,52,53,60,52,58,53,52],battle:[45,52,57,48,55,50,53,52],win:[50,57,62,66,69,66,62,57],lose:[50,53,52,48,46,45,41,45],draw:[48,55,60,58,55,53,50,48]};
const freq=n=>440*2**((n-69)/12);
function tone(bus,hz,len,vol,type='sine',delay=0,end=hz){
 if(!audio)return;const at=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(hz,at);o.frequency.exponentialRampToValueAtTime(Math.max(18,end),at+len);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+Math.min(.035,len/4));g.gain.exponentialRampToValueAtTime(.0001,at+len);o.connect(g);g.connect(bus);o.start(at);o.stop(at+len+.02);o.onended=()=>{o.disconnect();g.disconnect()};
}
export function volumes(s){settings=s;if(audio){music.gain.value=s.music/100;effects.gain.value=s.effects/100}}
export function unlock(){try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();music=audio.createGain();effects=audio.createGain();music.connect(audio.destination);effects.connect(audio.destination);volumes(settings);theme(phase)}if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}}
export function theme(name){phase=name;clearInterval(timer);index=0;if(!audio)return;
 const beat=()=>{if(document.hidden)return;const seq=tunes[phase],n=seq[index%8];tone(music,freq(n),1.4,.12,'triangle');tone(music,freq(n+12),.75,.045,'sine',.13);
 if(index%4===0){tone(music,freq(seq[0]-12),2.8,.13);tone(music,freq(seq[0]+7),2.4,.05)}
 if(phase==='battle'){tone(music,95,.17,.2,'sine',0,30);tone(music,freq(n-12),.23,.11,'triangle',.31)}index++};beat();timer=setInterval(beat,name==='battle'?530:820)}
export function sound(kind){
 if(!audio)return;
 const sounds={input:[680,920,.05],chant:[160,510,.48],seal:[540,1040,.5],summon:[100,32,.9],hit:[280,57,.21],charge:[80,530,.65],beam:[540,42,.8],boom:[95,22,.6],guard:[480,760,.45],heal:[430,920,.65],curse:[177,34,.7],fall:[160,24,1.1],win:[320,880,.8],lose:[205,75,.85]};
 const [a,b,len]=sounds[kind]||sounds.hit;tone(effects,a,len,kind==='input'?.045:.22,['curse','beam','hit'].includes(kind)?'sawtooth':'triangle',0,b);
 if(len>.3)tone(effects,a*1.5,len*.9,.08,'sine',.06,b*1.5);
}

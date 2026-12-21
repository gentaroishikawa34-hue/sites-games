import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
globalThis.matchMedia=()=>({matches:false})
const plays=[],stop=[],levels=[],lengths=[]
globalThis.fetch=async path=>({ok:true,arrayBuffer:async()=>{assert((await readFile('dist/'+path)).length>100);return path}})
globalThis.window={AudioContext:class {
 state='running';currentTime=0
 createGain(){return {gain:{setTargetAtTime(value){levels.push(value)},cancelScheduledValues(){}},connect(){}}}
 decodeAudioData(path){return {path,duration:60}}
 createBufferSource(){return {connect(){},start(){plays.push(this.buffer.path);lengths.push(this.loopEnd)},stop(){stop.push(this.buffer.path)}}}
}}
const {unlock,musicScene}=await import('../source/impact.js')
musicScene('title');unlock()
for(let i=0;i<50&&!plays.length;i++)await new Promise(r=>setTimeout(r,10))
await new Promise(r=>setTimeout(r,50))
musicScene('lab');musicScene('fight');musicScene('fight');musicScene('lab')
assert.deepEqual(plays,['assets/title.mp3','assets/lab.mp3','assets/kessen.mp3','assets/lab.mp3'])
assert.deepEqual(stop,plays.slice(0,3));assert.deepEqual(lengths,[30,48,51.2,48])
console.log(plays)
const {fanfare,stopFanfare}=await import('../source/impact.js')
fanfare()
assert.equal(plays.at(-1),'assets/victory.wav')
stopFanfare()
assert.equal(stop.at(-1),'assets/victory.wav')
console.log('Fanfare playback and cancellation passed')
const {voiceCue,stopVoice,setupSound}=await import('../source/impact.js')
const button={setAttribute(){}}
setupSound(button)
const beforeVoice=levels.length
for(const kind of ['start','attack','critical','ultimate','finisher','ko'])await voiceCue(kind)
assert.equal(levels.length,beforeVoice)
const cues=['start','critical','ultimate'].map(k=>'assets/voice-'+k+'.wav')
assert.deepEqual(plays.slice(5),cues)
assert.deepEqual(stop.slice(-3),cues)
button.onclick()
await voiceCue('start')
assert.equal(plays.length,8)
button.onclick()
const pending=voiceCue('ultimate')
stopVoice()
await pending
assert.equal(plays.length,8)
console.log('Opening, critical, cut-in, cancellation and mute passed')
const {playHit}=await import('../source/impact.js')
const beforeHits=plays.length
for(const motion of ['drill','smash','thrust','rake','gun','pinch','slice','punch'])playHit(motion,true,true)
assert.deepEqual(plays.slice(beforeHits),Array(8).fill('assets/finisher.wav'))
button.onclick()
playHit('gun',true,true)
assert.equal(plays.length,beforeHits+8)
console.log('Finisher hit sample and mute passed')
button.onclick()
const begin=plays.length
for(const actor of [1,0,1,0])for(const kind of ['critical','ultimate','finisher'])await voiceCue(kind,actor)
assert.deepEqual(plays.slice(begin),[1,0,1,0].flatMap(i=>['critical','ultimate'].map(k=>'assets/voice-'+(i?'enemy-':'')+k+'.wav')))
const wait=voiceCue('ultimate',1);stopVoice();await wait
button.onclick();await voiceCue('critical',1)
assert.equal(plays.length,begin+8)
console.log('Enemy and player critical and ultimate voices, mute and cancellation passed')
for(const [id,duration] of Object.entries({dam:38.4,tunnel:45,roof:40,boss:36})){
 musicScene(id)
 for(let i=0;i<80&&plays.at(-1)!=='assets/'+id+'.mp3';i++)await new Promise(r=>setTimeout(r,10))
 assert.equal(plays.at(-1),'assets/'+id+'.mp3')
 assert.equal(lengths.at(-1),duration)
 musicScene('lab')
 assert.equal(plays.at(-1),'assets/lab.mp3')
}
console.log('Stage songs, loop endpoints and return to lab OK')

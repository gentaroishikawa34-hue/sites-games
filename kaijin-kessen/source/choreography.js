// Keep the original animation up to the apex of the wind-up. All cues and
// hit tests use the same phase, even when playback speed changes mid-swing.
const strikeMs={punch:95,thrust:100,drill:115,pinch:120,rake:125,slice:135,smash:150,gun:135};
export const contact=.46;
export function timing(motion,base,heavy=false,miss=false){
 const wind=base*.22;
 const hit=wind+strikeMs[motion];
 const hold=miss?0:heavy?74:42;
 const recover=heavy?350:265;
 return {wind,hit,hold,duration:hit+hold+recover};
}
export function phase(clock,ms){
 const {wind,hit,hold,duration}=clock;
 if(ms<=wind)return .22*(ms/wind);
 if(ms<hit)return .22+(contact-.22)*(ms-wind)/(hit-wind);
 if(ms<=hit+hold)return contact;
 return Math.min(1,contact+(1-contact)*(ms-hit-hold)/(duration-hit-hold));
}

// Start winding up as the trailing foot comes down.
export const stepCut=.65
export function connectSteps(events){
 return events.map((e,i)=>{
  if(e.kind!=='move')return e
  const strike=events[i+1]
  if(!strike||strike.actor!==e.actor||e.movedActor!=null||!['attack','critical','evade'].includes(strike.kind))return e
  return {...e,advance:true}
 })
}
export function stepPhase(e,t){
 if(e?.kind==='move')return e.advance?t*stepCut:t
 if(e?.carry)return Math.min(1,stepCut+(1-stepCut)*t/.14)
 return 1
}

// Logical 1000-unit field. Coordinates visualize the original three-range rules.
export const GAPS=[250,450,650];
export const distanceFromPositions=(playerX,rivalX)=>Math.abs(rivalX-playerX)<350?0:Math.abs(rivalX-playerX)<550?1:2;
export function positionEvents(events){
 let x=[275,725];
 return events.map(e=>{
  const from=[...x],gap=GAPS[e.distance];
  if(distanceFromPositions(...x)!==e.distance){
   const mover=e.movedActor??e.actor;
   if(mover===0)x[0]=x[1]-gap;else x[1]=x[0]+gap;
   // Camera tracking keeps both toys inside the field without changing the gap.
   const shift=x[0]<165?165-x[0]:x[1]>835?835-x[1]:0;
   x=x.map(v=>v+shift);
  }
  return {...e,playerX:x[0],rivalX:x[1],fromX:from,distance:distanceFromPositions(...x)};
 });
}
export function eventDuration(e){return e?.kind==='ko'?1050:e?.kind==='start'?650:e?.kind==='move'?500:e?.kind==='ultimate'?1000:['critical','finisher'].includes(e?.kind)?990:['attack','evade'].includes(e?.kind)?780:e?.kind==='turn'?250:330;}

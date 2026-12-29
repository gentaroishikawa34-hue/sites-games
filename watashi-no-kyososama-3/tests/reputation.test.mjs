import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../engine.mjs';
import {recognize,restoreTypes,judge,types} from '../types.mjs';
import {drawDedicated,typeEvents} from '../type-events.mjs';
import {appearanceScene} from '../visuals.mjs';
const defaults={f:100n,m:500000n,c:12n,y:12n,s:10n,month:8};
const fixtures=[
 {month:0},{},{c:35n},{y:36n},{m:10000000n},{m:10000n},{s:40n},{f:1000n,s:7n},{f:10n,y:40n},
 {f:1000n,c:40n},{s:40n,y:45n},{m:10000n,y:40n},{m:10000000n,c:40n},{f:2n},{m:10000000n,s:40n},
 {s:7n,y:40n},{c:70n,y:70n},{f:100000n,c:40n,m:100000000000n},{y:200n},{f:10000000n,c:5n,y:5n,s:5n}
];
test('all reputations, stable thresholds and return paths',()=>{
 const state=restoreTypes(G.upgrade(G.fresh('田中')));
 for(const id of fixtures.keys()){
 const values={...defaults,...fixtures[id]};assert.equal(recognize(values),id,types[id].name);
 if(!id)continue;
 Object.assign(state,values,{month:state.month+10});assert.equal(judge(state),null);state.month++;assert.equal(judge(state)?.id,id);
 }
 assert.equal(Object.keys(state.discovered).length,20);
 const record=G.serialize(state.discovered);
 for(let n=0;n<20;n++){Object.assign(state,defaults,{month:50+n},n%2?fixtures[2]:fixtures[3]);assert.equal(judge(state),null);}
 Object.assign(state,defaults,{month:90});judge(state);state.month++;assert.deepEqual(judge(state),{id:1,first:false});assert.equal(G.serialize(state.discovered),record);
 assert.equal(recognize({...defaults,f:1000000n,m:100000000n}),1);
});
test('190 different scenes, draw rate, cooldown and original event effects',()=>{
 const s=restoreTypes(G.upgrade(G.fresh('試田')));s.month=10;
 assert.equal(typeEvents.length,19);assert.equal(new Set(typeEvents.flat().map(x=>x.name)).size,190);
 let seed=84;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let hit=0;for(let id=1;id<=19;id++){s.guruType=id;assert.equal(typeEvents[id-1].length,10);
 for(let i=0;i<1000;i++)if(drawDedicated(s,r))hit++;
 for(const event of typeEvents[id-1]){assert.ok(event.text);G.event(s,event);}
 assert.equal(drawDedicated(s,()=>0),null);s.month+=7;
 }assert.ok(hit/19000>.285&&hit/19000<.315);console.log('Dedicated draw frequency:',hit,'/ 19000');
});
test('all 200 wardrobes use the same base head, body and size',()=>{
 for(const t of types)for(const f of [10n,50n,200n,1000n,5000n,20000n,100000n,500000n,3000000n,100000000n]){
 const html=appearanceScene({...G.fresh('試'),f,guruType:t.id});
 assert.deepEqual([...html.matchAll(/<img src="assets\/evolution\/((?:heads|bodies)-\d+\.png)/g)].map(x=>x[1]),['bodies-0.png','heads-0.png']);
 const dyed=!['plain','tag','ordinary'].includes(t.prop);
 assert.equal(html.includes('class="shirt-dye"'),dyed);
 if(dyed){
   assert.ok(html.includes(`--fabric:${t.color}`));
   assert.match(html,/--body-art:url\('assets\/evolution\/bodies-0\.png[^']*'\);clip-path:polygon\(/);
 }
 assert.doesNotMatch(html,/M148 173q11 7/);
 assert.match(html,/class="costume behind"/);assert.match(html,/class="costume over"/);
 }
});
test('legacy save preserves original state and long campaigns can change reputation',()=>{
 const s=G.upgrade(G.fresh('引継'));s.month=30;s.log.push({month:2,name:'昔の記録'});s.achievements.old={name:'以前の称号',month:4};
 const old=G.deserialize(G.serialize(s));restoreTypes(s);for(const key in old)assert.deepEqual(s[key],old[key]);
 let seed=77;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const late=new Set();
 for(let i=0;i<1000;i++){const a=G.candidates(r,s);G.act(s,a[Math.floor(r()*a.length)].id,r);const e=G.drawEvent(s,r);if(e){G.event(s,e);if(e.special)G.explain(s,0);}G.income(s,r);G.evolve(s);judge(s);if(i>500)late.add(s.guruType);}
 console.log('Late campaign types:',[...late]);assert.ok(late.size>1);
});

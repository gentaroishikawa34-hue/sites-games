import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../engine.mjs';
import {visual} from '../visual-state.mjs';
const fresh=()=>G.upgrade(G.fresh('田中',()=>0));
test('each completed project issues its own paper and preserves the edition through a saved result',()=>{
 const headlines=new Set();
 for(const p of G.PROJECTS){
   const s=fresh();s.f=s.m=s.c=s.y=10n**18n;s.projectCounts[p.id]=1;
   G.beginProject(s,p.id);
   for(let month=1;month<p.turns;month++)assert.equal(G.progressProject(s),null);
   const card=G.progressProject(s);
   assert.equal(card.projectId,p.id);assert.equal(card.edition,2);
   const record=G.deserialize(G.serialize({state:s,queue:[card]}));
   assert.equal(record.state.projectCounts[p.id],record.queue[0].edition);
   assert.equal(G.progressProject(s),null);assert.ok(p.press.quote&&p.press.speaker);
   headlines.add(p.press.headline);
 }
 assert.equal(headlines.size,8);
});
test('the project confirmation quotes the actual charge, including rounding and repeat editions',()=>{
 const s=fresh();s.f=s.c=s.y=10n**18n;s.m=12345678901234567n;
 for(const p of G.PROJECTS){
   s.projectCounts[p.id]=1;
   const quote=G.projectOffer(s,p),before=s.m;
   assert.equal(quote.edition,2);assert.equal(quote.available,true);
   G.beginProject(s,p.id);assert.equal(before-s.m,quote.fee);
   for(let i=0;i<p.turns;i++)G.progressProject(s);
 }
});
test('unbounded integer growth with fractional multipliers survives serialization beyond Number range',()=>{
 const s=fresh();G.apply(s,{c:1.01});assert.equal(s.c,10n);assert.equal(s.meterFractions.c,1000n);
 for(const k of ['f','m','c','y','s'])s[k]=10n**400n;
 G.apply(s,{f:1.1,m:1.2,c:1.3,y:1.4,s:1.5});
 const copy=G.deserialize(G.serialize(s));for(const k of ['f','m','c','y','s']){assert.equal(copy[k],s[k]);assert.ok(s[k]>10n**400n);assert.doesNotThrow(()=>G.format(s[k]));}
 assert.doesNotThrow(()=>G.title(s));assert.ok(visual(s).awe>4);
});
test('super title starts at one billion and increases per decimal digit',()=>{
 const s=fresh();for(const [n,count] of [[999999999n,0],[1000000000n,1],[9999999999n,1],[10000000000n,2],[100000000000n,3]]){s.f=n;assert.equal(G.superCount(n),count);assert.equal(G.title(s).match(/^超*/)[0].length,count);}
});
test('projects are gated, exclusive, require exact turns and repeat at larger scale',()=>{
 const s=fresh();assert.throws(()=>G.beginProject(s,'cathedral'));s.f=10n**12n;s.m=10n**15n;s.c=s.y=10000n;
 for(const p of G.PROJECTS){const before=s.m,o=G.beginProject(s,p.id);assert.equal(s.m,G.mult(before,p.cost));assert.equal(o.edition,1);assert.throws(()=>G.beginProject(s,p.id));for(let i=1;i<p.turns;i++)assert.equal(G.progressProject(s),null);assert.ok(G.progressProject(s));assert.equal(s.activeProject,null);assert.equal(s.projectCounts[p.id],1);const next=G.projectOffer(s,p);assert.equal(next.edition,2);assert.equal(next.need.f,p.f*10n);assert.equal(next.need.m,p.m*10n);}
 const copy=G.deserialize(G.serialize(s));assert.deepEqual(copy.projectCounts,s.projectCounts);
});
test('new income, late unlocks, achievements and targets continue after huge growth',()=>{
 const s=fresh();for(let i=0;i<12;i++){const before=s.m;s.month++;const e=G.income(s,()=>.4);assert.equal(e.kind,'income');assert.ok(s.m>before);}
 assert.ok(G.candidates(()=>.2,s).some(a=>a.m>=1.15));const political=G.EVENTS.find(e=>e.id===134);assert.equal(G.eligible(s,political),false);s.f=100000n;s.c=200n;assert.equal(G.eligible(s,political),true);
 s.f=10n**40n;s.m=10n**42n;s.c=s.y=s.s=10n**20n;const earned=G.awards(s);assert.ok(earned.length>100);assert.equal(G.awards(s).length,0);assert.equal(G.nextMilestones(s)[0].target,10n**41n);
 const total=Object.keys(s.achievements).length;s.f=1n;G.awards(s);assert.equal(Object.keys(s.achievements).length,total);
});
test('version 2 and previously ended save migrate into ongoing game without losing identity',()=>{
 const s=fresh();Object.assign(s,{schema:2,c:100,y:93.125,s:88.9,ended:20,projectCounts:undefined,achievements:undefined});G.upgrade(s);assert.equal(s.schema,4);assert.equal(s.ended,0);assert.equal(s.y,93n);assert.equal(s.meterFractions.y,1250n);assert.equal(s.name,'田中');assert.deepEqual(s.projectCounts,{});
});
test('thousand month gameplay remains valid and obtains no ending',()=>{
 const s=fresh();let seed=43;const r=()=>((seed=(seed*1664525+1013904223)>>>0)/2**32);
 for(let i=0;i<1000;i++){G.act(s,G.candidates(r,s)[0].id,r);G.income(s,r);const e=G.drawEvent(s,r);if(e){G.event(s,e);if(e.special)G.explain(s,0);}G.progressProject(s);G.evolve(s);G.awards(s);}
 assert.equal(s.month,1000);assert.equal(s.ended,0);assert.ok(s.c>100n&&s.y>100n&&s.s>100n);assert.ok(s.m>100000n);assert.deepEqual(G.deserialize(G.serialize(s)),s);
});

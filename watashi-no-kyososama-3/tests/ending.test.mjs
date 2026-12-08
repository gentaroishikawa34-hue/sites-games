import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../engine.mjs';
test('money changes are gentler in both directions, existing balances survive migration',()=>{
 const s=G.fresh('田中');G.apply(s,{m:2});assert.equal(s.m,175000n);
 s.m=100000n;G.apply(s,{m:.5});assert.equal(s.m,62500n);
 const old={...s,schema:3};G.upgrade(old);assert.equal(old.m,62500n);assert.equal(old.ended,0);
});
test('human declaration freezes final score and remains ended after save/load',()=>{
 const s=G.fresh('石川');s.month=45;s.activeProject={id:'cathedral',progress:1};
 const before=['month','m','f','c','y','s'].map(k=>s[k]);G.declareHuman(s);
 assert.equal(s.ended,'human');assert.deepEqual(['month','m','f','c','y','s'].map(k=>s[k]),before);
 G.declareHuman(s);assert.equal(s.log.length,1);
 const copy=G.upgrade(G.deserialize(G.serialize(s)));assert.equal(copy.ended,'human');
 assert.throws(()=>G.act(copy,0));assert.throws(()=>G.income(copy));assert.throws(()=>G.beginProject(copy,'cathedral'));
 assert.equal(G.progressProject(copy),null);G.apply(copy,{m:10});assert.equal(copy.m,s.m);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../engine.mjs';
import {collectGifts,restoreGifts} from '../keepsakes.mjs';

test('each opening statement selects the matching progression and survives save/load',()=>{
  for(const [id,lines] of G.DOCTRINES.entries()){
    const s=G.fresh('田中',()=>assert.fail('an explicit choice must not be randomized'),id);
    assert.equal(G.doctrine(s),lines[0]);
    const saved=G.upgrade(G.deserialize(G.serialize(s)));saved.f=50n;G.evolve(saved);
    assert.equal(G.doctrine(saved),lines[1]);
  }
  assert.throws(()=>G.fresh('田中',Math.random,-1),RangeError);
});

test('gifts arrive once across growth, setbacks, simultaneous milestones and reloads',()=>{
  const s=G.fresh('田中');assert.deepEqual(collectGifts(s),[]);
  s.month=1;s.f=21n;assert.deepEqual(collectGifts(s),['bulletin','chair']);
  s.f=4n;assert.deepEqual(collectGifts(s),[]);
  s.month=12;s.f=1040n;s.projectCounts.tour=1;
  assert.deepEqual(collectGifts(s),['cup','cake','cushion','ribbon']);
  const copy=restoreGifts(G.deserialize(G.serialize(s)));assert.deepEqual(collectGifts(copy),[]);
  assert.deepEqual(copy.gifts,{bulletin:1,chair:1,cup:12,cake:12,cushion:12,ribbon:12});
});

test('older records recover provable gifts without inventing historical dates or extra notifications',()=>{
  const s=G.fresh('田中');s.month=15;s.f=5n;s.achievements['f-1']={name:'噂の導師',month:6};
  restoreGifts(s);assert.deepEqual(s.gifts,{bulletin:1,cake:12,chair:null,cup:null});
  assert.deepEqual(collectGifts(s),[]);
  s.f=1010n;assert.deepEqual(collectGifts(s),['cushion']);assert.equal(s.gifts.cushion,15);
});

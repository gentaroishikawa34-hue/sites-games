import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../engine.mjs';
import * as V from '../visual-state.mjs';
import {appearanceScene,appearanceChanges} from '../visuals.mjs';
const fresh=()=>G.upgrade(G.fresh('田中',()=>0));
const ev=id=>G.EVENTS.find(e=>e.id===id);
test('initial values, 40 commands, 156 events and five ten-level doctrines',()=>{
 const s=fresh();assert.deepEqual([s.f,s.m,s.c,s.y,s.s],[10n,100000n,10n,10n,10n]);
 assert.deepEqual(G.ACTIONS.map(a=>a.id),Array.from({length:40},(_,i)=>i));
 assert.deepEqual(G.EVENTS.map(a=>a.id).sort((a,b)=>a-b),Array.from({length:156},(_,i)=>i+1));
 assert.equal(G.DOCTRINES.length,5);for(const d of G.DOCTRINES)assert.equal(d.length,10);
 for(const e of [...G.ACTIONS,...G.EVENTS])for(const k of ['f','m','c','y','s'])assert.ok(e[k]>0&&Number.isFinite(e[k]));
});
test('every exact hair/clothes boundary and independence of all 100 combinations',()=>{
 for(let i=1;i<10;i++){const s=fresh();s.f=V.HAIR_LIMITS[i]-1n;assert.equal(V.hair(s),i-1);s.f++;assert.equal(V.hair(s),i);s.m=V.CLOTHES_LIMITS[i]-1n;assert.equal(V.clothes(s),i-1);s.m++;assert.equal(V.clothes(s),i);}
 for(let h=0;h<10;h++)for(let c=0;c<10;c++){const s=fresh();s.f=V.HAIR_LIMITS[h]||10n;s.m=V.CLOTHES_LIMITS[c]||100000n;const v=V.visual(s);assert.equal(v.hair,h);assert.equal(v.clothes,c);assert.match(appearanceScene(s),/heads-0\.png/);if(!v.poor&&!v.rich)assert.equal(v.facility,Math.min(h,c));}
});
test('mystery, suspicion, crowd and all special combinations',()=>{
 const s=fresh();for(const [n,t] of [[19,0],[20,1],[39,1],[40,2],[60,3],[80,4],[95,5],[99,5],[100,6]]){s.y=n;assert.equal(V.mystery(s),t);}
 for(const [n,t] of [[19,0],[20,1],[40,2],[60,3],[80,4],[99,4],[100,5]]){s.s=n;assert.equal(V.suspicion(s),t);}
 s.y=s.s=10;s.f=1000000n;s.m=999999n;assert.equal(V.facility(s),1);assert.ok(V.special(s).poor);assert.match(G.title(s),/清貧/);
 s.f=9999n;s.m=10000000000n;assert.equal(V.facility(s),8);assert.ok(V.special(s).rich);assert.match(G.title(s),/黄金の先生/);
 s.f=100000n;s.s=90;s.y=100;s.snsEvents=5;assert.ok(V.special(s).floating&&V.special(s).scandal&&V.special(s).social);
 const html=appearanceScene(s);assert.doesNotMatch(html,/class="guru-actor levitating"/);assert.match(html,/microphones/);assert.match(html,/social-phone/);assert.match(G.title(s),/浮遊する.*百万再生.*渦中の救世主/);
 s.s=100;assert.match(appearanceScene(s),/説明してください！/);
});
test('scheduled followups occur next month even when event random draw fails',()=>{
 for(const [id,next] of [[61,62],[97,98]]){const s=fresh();s.month=7;G.event(s,ev(id));assert.equal(s.scheduled[0].month,8);assert.equal(G.drawEvent(s,()=>.99),null);s.month++;assert.equal(G.drawEvent(s,()=>.99).id,next);assert.equal(s.scheduled.length,0);}
});
test('charisma determines documentary outcome and special events remain multiplicative',()=>{
 const low=fresh(),high=fresh();low.c=0;high.c=100;assert.equal(G.event(low,ev(87)).f,.8);assert.equal(G.event(high,ev(87)).f,1.6);
 for(const e of G.EVENTS){const s=fresh();s.f=10000n;s.m=100000n;s.c=s.y=s.s=30;const out=G.event(s,e);if(e.special)continue;assert.equal(s.f,G.mult(10000n,out.f));assert.equal(s.m,G.mult(100000n,1+(out.m-1)*.75));for(const k of ['c','y','s'])assert.equal(s[k]*10000n+s.meterFractions[k],G.mult(300000n,out[k]));}
});
test('command passives, unlocks, festival failure, festival yearly cooldown',()=>{
 const a=fresh(),b=fresh();a.actions.ranks=1;G.event(a,ev(49));G.event(b,ev(49));assert.ok(a.f>b.f);
 const s=fresh();s.actions.successor=1;for(const id of [72,73,74])assert.ok(G.eligible(s,ev(id)));s.actions.quotations=1;assert.ok(G.eventWeight(s,ev(47))>1);
 s.actions.stickers=1;assert.ok(G.eligible(s,ev(82)));
 const win=fresh(),loss=fresh();assert.ok(G.act(win,38,()=>0).f>=1.5);assert.equal(G.act(loss,38,()=>.99).m,.5);
 assert.throws(()=>G.act(win,38));for(let i=0;i<20;i++)assert.ok(!G.candidates(Math.random,win).some(a=>a.id===38));win.month=12;assert.doesNotThrow(()=>G.act(win,38));
 const doc=fresh();G.act(doc,20,()=>0);G.evolve(doc);assert.equal(doc.level,1);
});
test('SNS appearance requires five success events, not five SNS commands',()=>{
 const s=fresh();for(let i=0;i<5;i++)G.act(s,1,()=>.9);assert.equal(s.snsEvents,0);assert.equal(V.special(s).social,false);for(let i=0;i<5;i++)G.event(s,ev(19));assert.equal(V.special(s).social,true);
});
test('visual progression is deferred and queue survives saving; old saves migrate',()=>{
 const s=fresh(),before=V.visual(s);s.f=50n;s.m=200000n;const after=V.visual(s),cards=appearanceChanges(before,after);
 assert.equal(cards[0].name,'教団規模が進化しました！');assert.equal(cards[0].visualBefore.hair,0);assert.equal(cards[0].visualAfter.hair,1);assert.equal(s.visualShown.hair,0);
 assert.deepEqual(G.deserialize(G.serialize({s,cards})).cards,cards);assert.deepEqual(cards.at(-1).visualAfter,after);
 const old={...fresh(),schema:undefined,visualShown:undefined,level:4,f:100000n,snsEvents:undefined};old.history={19:3,32:2};G.upgrade(old);assert.equal(old.level,6);assert.equal(old.snsEvents,5);assert.equal(old.visualShown.hair,6);
});
test('long play keeps all values and doctrine valid; all referenced artwork exists',()=>{
 const s=fresh();for(let i=0;i<400;i++){const choices=G.candidates(Math.random,s);G.act(s,choices[0].id);const e=G.drawEvent(s);if(e){G.event(s,e);if(e.special)G.explain(s,0);}G.evolve(s);assert.ok(s.level>=0&&s.level<10);assert.ok(G.doctrine(s));assert.ok(s.f>=1n);for(const k of ['c','y','s'])assert.ok(s[k]>=1n);}
 for(const f of [10n,100n,1000n,10000n,100000n,1000000n,100000000n]){s.f=f;for(const n of [10,40,80,100]){s.s=s.y=n;for(const src of appearanceScene(s).matchAll(/src="([^"]+)"/g))assert.ok(fs.existsSync(new URL('../'+src[1],import.meta.url)));}}
});

import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
if(!globalThis.crypto)globalThis.crypto=webcrypto;
import {interpret,relationship} from '../js/engine.js';
import {shuffled} from '../js/shuffle.js';
const db={};for(const k of ['cards','positions','themes','lenses','combinations','attributes','interpretations'])db[k]=JSON.parse(readFileSync(new URL('../data/'+k+'.json',import.meta.url)));
assert.equal(new Set(db.interpretations.flat()).size,220);assert.equal(db.attributes.length,22);assert(db.attributes.every(r=>r.length===10&&r.every(x=>Number.isInteger(x)&&x>=0&&x<=5)));
const topics=Object.keys(db.themes);assert.equal(topics.length,12);
for(let i=0;i<22;i++)for(let j=0;j<22;j++)if(i!==j)assert(relationship(db,i,j).text);
for(const [a,b,type] of [[4,0,'対立'],[13,17,'回復'],[18,19,'回復']]){assert.equal(relationship(db,a,b).type,type);assert.notEqual(relationship(db,a,b).text,relationship(db,b,a).text);console.log(db.cards[a].name,'→',db.cards[b].name,relationship(db,a,b).text)}
let min=Infinity,max=0;
for(let i=0;i<1200;i++){const deck=shuffled();assert.equal(new Set(deck).size,22);const ids=deck.slice(0,10),topic=topics[i%12],r=interpret(db,ids,topic);assert.deepEqual(r,interpret(db,ids,topic));assert.equal(r.themes.length,3);assert.equal(r.relations.length,7);assert(!/undefined|null|NaN/.test(JSON.stringify(r)));assert(r.paragraph.join('').includes(db.themes[topic]));for(const m of r.paragraph.join('').matchAll(/(?:の|す)「([^」]+)」/g)){const c=db.cards.find(c=>c.name===m[1]);if(c)assert(ids.includes(c.id))}const n=r.paragraph.join('').length;min=Math.min(min,n);max=Math.max(max,n)}
console.log('1200 spreads, 462 ordered pairs, 220 unique role readings. Narrative length:',min,max);

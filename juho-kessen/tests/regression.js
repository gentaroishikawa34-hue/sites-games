import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {inscription} from '../js/hash.js';
import {traits,command} from '../js/spell.js';
const digest=createHash('sha256');
for(let i=0;i<1000;i++){
 const word=i===0?'月の舟':['星','ゑ','🌙',' が','wind'][i%5]+i;
 const a=await inscription(word,'SUMMON'),b=await inscription(word,'COMMAND');
 const c=traits(a.bytes);
 if(!i)assert.deepEqual(c,{type:4,max:2459,at:340,df:301});
 digest.update(JSON.stringify([a.hex,c,b.hex,command(b.bytes)]));
}
const value=digest.digest('hex');
console.log(value);
assert.equal(value,'3975468b9b3229c241b0d1db18b8440046737fa0cc4d1563d8d0be14be3eeb83');

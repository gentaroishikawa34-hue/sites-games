import {writeFileSync} from 'node:fs';
import {inscription} from '../js/hash.js';
import {command} from '../js/spell.js';
const lead=['月白','うつろ','伽羅','ささら','無音','ゆらぎ','玻璃','うすべに','斑','あさき','弦','雨夜'];
const tail=['ヰ','ねむる','の門','ラウ','七重','みぞれ','の環','ほむら'];
const rows=[];
for(const a of lead)for(const b of tail){const {word,hex,bytes}=await inscription(a+b,'COMMAND');rows.push({word,hex,spell:command(bytes)})}
writeFileSync(new URL('../assets/repertoire.json',import.meta.url),JSON.stringify(rows));

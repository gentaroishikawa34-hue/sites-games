export const elements=['炎','水','雷','土','光','闇','無'],colors=['#ff784d','#61d7ff','#ecc85a','#b3c477','#ffe6a0','#d18bff','#ccced4'];
export const chart=[[1,.75,1,1.5,1,1],[1.5,1,.75,1,1,1],[1,1.5,1,.75,1,1],[.75,1,1.5,1,1,1],[1,1,1,1,1,1.5],[1,1,1,1,1.5,1],[1,1,1,1,1,1]];
export const keys=['hp','atk','def','mat','mdf','spd'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function normalize(lines){
 return lines.normalize('NFKC').split(/\r?\n|\r/).map(s=>s.trim()).filter(s=>s&&!/会員|氏名|担当|責任|様|電話|カード|クレジット|住所|郵便|お名前|顧客|個人|レジ係|cashier|customer|tel|phone|card|member|@|〒|[*＊]{2}|(?:\d[ -]?){12,}|0\d{1,4}[-( ]\d{1,4}[) -]\d{4}|0\d{9,10}\b/i.test(s)).map(s=>s.toLowerCase().replace(/(\d{4})[年/.\-](\d{1,2})[月/.\-](\d{1,2})日?/g,(_,y,m,d)=>y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0')).replace(/(\d{1,2})[:時](\d{1,2})分?/g,(_,h,m)=>h.padStart(2,'0')+':'+m.padStart(2,'0')).replace(/[\s,￥¥円]/g,'').replace(/[^\p{L}\p{N}:.\-]/gu,'')).filter(Boolean).sort().join('\n')
}
async function digest(s){return new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))}
export async function generate(input,species){
 const norm=normalize(input);if(!norm)throw Error('店舗名・商品名・金額などを入力してください。');
 const code=Array.from(await digest('RECEIPT_V1|'+norm),n=>n.toString(16).padStart(2,'0')).join('');
 const [el,sp,sk,...seeds]=await Promise.all(['ELEMENT','SPECIES','SKILLS',...keys.map(k=>k.toUpperCase())].map(k=>digest('RECEIPT_V1_'+k+'|'+code)));
 const u=b=>new DataView(b.buffer).getUint32(0);const c=species[(u(el)%6)*10+u(sp)%10];
 const stats=Object.fromEntries(keys.map((k,i)=>[k,(i===0?130:43)+u(seeds[i])%(i===0?36:32)+(c.bias===k?10:0)]));
 let sum=Object.values(stats).reduce((a,b)=>a+b);for(let i=0;sum!==450;i++){let k=keys[(i+sp[6])%6],dir=Math.sign(450-sum),v=stats[k]+dir;if(v>=(k==='hp'?120:40)&&v<=(k==='hp'?180:90)){stats[k]=v;sum+=dir}}
 let pool=Array.from({length:180},(_,i)=>i+1),moves=[];for(let i=0;i<4;i++)moves.push(pool.splice(new DataView(sk.buffer).getUint32(i*4)%pool.length,1)[0]);
 return {...c,stats,moves,code,version:1,date:new Date().toISOString()}
}
export function fighter(c,db){return {c,hp:c.stats.hp,pp:Object.fromEntries(c.moves.map(i=>[i,db[i].pp])),stage:Object.fromEntries([...keys.slice(1),'acc','eva'].map(k=>[k,0])),status:{},wards:{},immune:0,last:0,damage:0,taken:0,healed:0,uses:{},impact:{}}}
const mult=n=>n>=0?1+n*.22:1/(1-n*.22);
const value=(f,k)=>f.c.stats[k]*mult(f.stage[k])*(k==='spd'&&f.status['麻痺']?.55:k==='atk'&&f.status['火傷']?.75:1);
export function available(f,m){return (!+m.id||f.pp[+m.id]>0)&&!(f.status['沈黙']&&m.kind===1)&&!(f.status['封印']&&f.sealed===+m.id)}
const affinity=(a,b,m)=>chart[m.e][b.c.e]*(a.c.e===m.e?1.25:1);
function power(a,b,m){
 let off=value(a,m.kind?'mat':'atk'),def=value(b,m.kind?'mdf':'def')*(m.fx==='ignore'?0:m.fx==='pierce'?.5:1);
 let d=m.fx==='slice'?b.c.stats.hp*.16:m.power*off/(def+50)*.65;
 if(m.fx==='chase'&&Object.keys(b.status).length)d*=1.5;
 if(m.fx==='desperate')d*=2-a.hp/a.c.stats.hp;
 return d*affinity(a,b,m)*(b.wards.guard?.65:1)
}
function heal(f,n){let v=Math.min(f.c.stats.hp-f.hp,Math.round(n));f.hp+=v;f.healed+=v;return v}
function hurt(a,b,n){let v=Math.min(b.hp,Math.max(0,Math.round(n)));b.hp-=v;a.damage+=v;b.taken+=v;return v}
const locks=['睡眠','凍結','混乱','麻痺'];
export const statusInfo={'毒':'最大HPの8%を失う','猛毒':'毎ターン4%ずつ増える毒','火傷':'最大HPの5%を失い、物理攻撃力が低下','麻痺':'速度低下・20%で行動不能','睡眠':'1〜3ターン眠る','混乱':'25%で自傷','凍結':'1ターン行動不能','呪い':'最大HPの9%を失う','封印':'直近または最初の固有技を封じる','沈黙':'特殊技を使用できない'};
function apply(a,b,m,r,log){
 const fx=m.fx,own=m.target==='self',t=own?a:b;
 if(fx==='status'){let s=m.status;if(b.status[s]||(locks.includes(s)&&(b.immune||locks.some(v=>b.status[v]))))return;
 if(s==='毒'&&b.status['猛毒'])return;if(s==='猛毒')delete b.status['毒'];
 b.status[s]=s==='睡眠'?1+Math.floor(r()*3):m.duration;if(b.acted&&['睡眠','凍結'].includes(s))b.status[s]++;if(s==='封印')b.sealed=b.last||b.c.moves[0];log.push(s+'を付与')}
 if(fx==='heal')log.push(heal(a,a.c.stats.hp*.3)+' HP回復');
 if(['regen','guard','block','reflect','counter'].includes(fx)){a.wards[fx]=m.duration;log.push(m.description)}
 if(fx==='buff'||fx==='debuff'){t.stage[m.stat]=clamp(t.stage[m.stat]+(own?2:-1),-3,3);log.push(m.stat.toUpperCase()+' '+(t.stage[m.stat]>=0?'+':'')+t.stage[m.stat])}
 if(fx==='purge'){if(locks.some(s=>a.status[s]))a.immune=3;a.status={};for(let k in b.stage)b.stage[k]=Math.min(b.stage[k],0);log.push('浄化')}
 if(fx==='pp'&&b.last)b.pp[b.last]=Math.max(0,b.pp[b.last]-2)
}
export function action(a,b,m,r=Math.random){
 let log=[a.c.name+' ▸ '+m.name],before=a.damage+a.healed;
 if(a.status['睡眠']||a.status['凍結']||(a.status['麻痺']&&r()<.2))return ['行動不能：'+a.c.name];
 if(a.status['混乱']&&r()<.25){hurt(a,a,a.c.stats.hp*.07);return [a.c.name+'は混乱して自傷']}
 if(!available(a,m))return [a.c.name+'の技は使用不能'];
 let id=+m.id;if(id){a.pp[id]--;a.last=id}a.uses[id]=(a.uses[id]||0)+1;
 if(r()>=Math.min(1,m.acc/100*(m.target==='self'?1:mult(a.stage.acc)/mult(b.stage.eva))))return [...log,'ミス'];
 if(m.kind<2){if(b.wards.block)return [...log,'障壁が攻撃を無効化'];
 let hits=m.fx==='multi'?2+Math.floor(r()*2):1, total=0;for(let i=0;i<hits&&b.hp;i++){let crit=r()<(m.fx==='crit'?.4:.06);total+=hurt(a,b,Math.max(1,Math.round(power(a,b,m)*(.9+r()*.2)*(crit?1.5:1))))}
 log.push((hits>1?hits+'連撃・':'')+total+' ダメージ');if(m.fx==='drain')log.push(heal(a,total*.35)+' HP吸収');if(m.fx==='recoil')hurt(a,a,total*.25);if(b.wards.reflect||b.wards.counter&&m.kind===0)hurt(b,a,total*(b.wards.counter&&m.kind===0?.7:.4))}
 if(r()*100<m.chance&&a.hp&&b.hp)apply(a,b,m,r,log);
 a.impact[id]=(a.impact[id]||0)+a.damage+a.healed-before;return log
}
function finish(a,b){if(a.immune)a.immune--;for(let [s,n] of Object.entries(a.status)){let pct=({'毒':.08,'猛毒':.04*(5-n),'火傷':.05,'呪い':.09})[s];if(pct)hurt(b,a,a.c.stats.hp*pct);if(!--a.status[s]){delete a.status[s];if(locks.includes(s))a.immune=3}}
 if(a.hp&&a.wards.regen)heal(a,a.c.stats.hp*.09);
 for(let k in a.wards)if(!--a.wards[k])delete a.wards[k]
}
export function round(a,b,m,n,r=Math.random){const first=m.priority!==n.priority?m.priority>n.priority:value(a,'spd')===value(b,'spd')?r()<.5:value(a,'spd')>value(b,'spd');
 a.acted=false;b.acted=false;let logs=[];for(let [x,y,z] of (first?[[a,b,m],[b,a,n]]:[[b,a,n],[a,b,m]])){x.acted=true;logs.push({side:x===a?0:1,m:z,lines:action(x,y,z,r),hp:[a.hp,b.hp]});if(!a.hp||!b.hp)return logs}
 finish(a,b);finish(b,a);return logs}
export function outcome(a,b,turn){if(!a.hp||!b.hp||turn>=50)return Math.sign(a.hp*b.c.stats.hp-b.hp*a.c.stats.hp);return null}
function score(a,b,m){let health=a.hp/a.c.stats.hp;if(m.kind<2)return power(a,b,m)*(m.fx==='multi'?2.5:1)*m.acc/100+(m.fx==='drain'&&health<.8?5:0)+(m.fx==='status'&&!b.status[m.status]?3:0);
 if(m.fx==='heal')return Math.min(a.c.stats.hp-a.hp,a.c.stats.hp*.3)*.86;
 if(a.wards[m.fx])return 0;
 if(m.fx==='regen')return health<.8?23:7;if(m.fx==='status')return b.status[m.status]||b.immune&&locks.includes(m.status)?0:22;
 if(m.fx==='buff')return a.stage[m.stat]<2?17:1;if(m.fx==='debuff')return b.stage[m.stat]>-2?14:1;
 if(m.fx==='purge')return Object.keys(a.status).length?27:1;return 9}
export function choose(a,b,db,difficulty=1,r=Math.random){let ms=[0,...a.c.moves].map(i=>db[i]).filter(m=>available(a,m));if(!difficulty)return ms[Math.floor(r()*ms.length)];
 const danger=Math.max(...[0,...b.c.moves].map(i=>db[i]).filter(m=>available(b,m)&&m.kind<2).map(m=>score(b,a,m)),1);
 const ranks=ms.map(m=>{let v=score(a,b,m);if(difficulty===2){
 if(m.kind<2&&v>=b.hp)v+=18+(m.priority?18:0);
 if(m.fx==='heal'&&a.hp<=danger*1.4)v*=1.35;
 if(m.fx==='buff'&&a.stage[m.stat]<2&&a.hp>danger*2&&ms.some(x=>x.kind===(m.stat==='atk'?0:m.stat==='mat'?1:9)))v+=10;
 if(m.fx==='status'&&ms.some(x=>x.fx==='chase'))v+=3;
 if(m.id!=='000'&&a.pp[+m.id]===1&&v<b.hp)v*=.94}
 return [v*(difficulty===1?.75+r()*.5:.97+r()*.06),m]});if(difficulty===2){
 // Compare candidates over two turns against a tactically chosen reply.
 for(const entry of ranks){let total=0;for(let trial=0;trial<6;trial++){
 let x=structuredClone(a),y=structuredClone(b);
 round(x,y,entry[1],choose(y,x,db,1,r),r);
 if(x.hp&&y.hp)round(x,y,choose(x,y,db,1,r),choose(y,x,db,1,r),r);
 total+=55*(x.hp/x.c.stats.hp-y.hp/y.c.stats.hp)+(y.hp===0?30:0)-(x.hp===0?30:0)
 }entry[0]=entry[0]*.4+total/6}
 }
 return ranks.sort((x,y)=>y[0]-x[0])[0][1]}

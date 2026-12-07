export const types=['ドラゴン','ゴーレム','フェンリル','レイス','フェニックス'];
export const sprites=['dragon','golem','fenrir','wraith','phoenix'];
export const names=['魔力弾','極大魔撃','穿甲の光槍','連星撃','生命還流','守護結界','闘気解放','封印の鎖','鏡面結界','吸魂撃','魔力暴走'];
export const curses=['自傷','攻撃低下','防御低下','魔力逆流','行動不能','強化消失'];
const thresholds=[30,45,50,55,65,73,80,86,89,92,100];
const ranges=[[.8,1.8],[1.8,3.5],[1,2.5],[1.2,2.8],[.9,1.6],[.4,.8],[.25,.55],[.18,.35],[.35,.65],[.8,1.8],[.4,.85]];
const unit=(b,i)=>(b[i]*256+b[i+1])/65536;
export function traits(b){
 const raw=[unit(b,2),unit(b,4),unit(b,6)],mean=raw.reduce((a,x)=>a+x)/3;
 const n=raw.map(x=>Math.max(0,Math.min(1,.5+(x-mean)*.8)));
 return {type:Math.floor(unit(b,0)*5),max:Math.round(2000+n[0]*2000),at:Math.round(200+n[1]*300),df:Math.round(100+n[2]*250)};
}
export function command(b){
 const id=thresholds.findIndex(n=>unit(b,0)*100<n);
 const [min,max]=ranges[id];
 return {id,power:Math.round((min+(max-min)*unit(b,2))*100)/100,duration:2+(b[4]%2),curse:b[5]%6,hits:2+b[6]%3,level:id===10?'curse':id===1?(b[7]>110?'grand':'strong'):b[7]>220?'strong':'normal'};
}

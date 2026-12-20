export const DIST=['近距離','中距離','遠距離'],SLOTS=['head','body','right','left','leg'],labels=['仮面','鎧','右手','左手','靴'];
export const names=['朱殻ガニ','毒羽ミミズク','斬鉄カマキリ','夜霧コウモリ','雷鳴トラ','蜘蛛男','蜂怪人','機械人間'];
// Each slot has its own independent equipment catalogue, keyed by a stable ID.
const mask=(note,effect)=>({note,effect,cost:1});
const armor=(hp,def,cost)=>({hp,def,cost,note:'体力 +'+hp+'　防御 '+def});
const boots=(move,approach,escape,hold)=>({move,approach,escape,hold,cost:1,note:'移動 '+move+'　接近 '+approach+'　離脱 '+escape});
const arm=(name,atk,range,cost,motion,effect={})=>({name,atk,range,cost,motion,effect,note:'攻撃 '+atk+'　'+range.map(i=>DIST[i][0]).join('・')+'距離'});
const rows={
 head:[mask('防御 +2',{def:2}),mask('命中率 +6%',{accuracy:.06}),mask('会心率 +8%',{crit:.08}),mask('回避率 +6%',{evade:.06}),mask('攻撃 +2',{attack:2})],
 body:[armor(32,6,4),armor(20,4,2),armor(18,5,2),armor(16,3,1),armor(28,5,3)],
 right:[arm('螺旋ドリル',21,[0,1],3,'drill',{pierce:3}),arm('鉄球',26,[0],2,'smash'),arm('突撃角',20,[0,1],2,'thrust'),arm('魔爪',23,[0,1],3,'rake'),arm('虎砲',19,[1,2],2,'gun')],
 left:[arm('大バサミ',22,[0,1],3,'pinch'),arm('猛禽爪',21,[0,1],2,'rake'),arm('大鎌',25,[0],2,'slice',{crit:.12}),arm('音波砲',20,[1,2],3,'gun'),arm('剛拳',24,[0,1],3,'punch')],
 leg:[boots(6,4,1,4),boots(9,1,4,1),boots(10,3,0,0),boots(9,0,5,2),boots(8,4,1,2)]
};
rows.head.push(mask('回避率 +5%・命中率 +3%',{evade:.05,accuracy:.03}),mask('会心率 +6%・移動 +1',{crit:.06,move:1}),mask('防御 +1・攻撃 +1',{def:1,attack:1}))
rows.body.push(armor(23,4,2),armor(16,3,1),armor(38,7,5))
rows.right.push(arm('双毒牙',22,[0,1],3,'pinch',{pierce:2}),arm('毒針槍',26,[0],2,'thrust',{crit:.07}),arm('熱線砲',21,[1,2],3,'gun',{pierce:2}))
rows.left.push(arm('粘糸砲',18,[1,2],2,'gun',{corrode:1}),arm('蜂裂爪',21,[0,1],2,'rake'),arm('鉄杭拳',27,[0],3,'punch',{pierce:3}))
rows.leg.push(boots(8,2,3,5),boots(11,4,4,0),boots(6,5,1,5))
for(const p of [...rows.right.slice(5),...rows.left.slice(5)]){
 if(p.effect.pierce)p.note+='　貫通 '+p.effect.pierce
 if(p.effect.crit)p.note+='　会心率 +7%'
 if(p.effect.corrode)p.note+='　防御低下 1'
}
export const catalog=Object.fromEntries(SLOTS.map((s,j)=>[s,rows[s].map((r,i)=>({name:names[i]+'の'+labels[j],effect:{},...r,id:s+i,slot:s,index:i}))]));
const all=Object.fromEntries(Object.values(catalog).flat().map(p=>[p.id,p]));
export const part=id=>all[id];
export const suit=i=>({...Object.fromEntries(SLOTS.map(s=>[s,s+i])),preferred:[1,1,0,1,1,1,0,1][i]});
export const rareParts=[]
for(const [id,note,effect] of [
 ['head1','命中率 +10%・攻撃 +1',{accuracy:.10,attack:1}],
 ['head2','会心率 +15%',{crit:.15}],['head4','攻撃 +4',{attack:4}],
 ['body0','毎行動 4HP 回復',{regen:4}],['body1','防御 +3',{def:3}],['body3','体力 +18',{hp:18}],
 ['leg1','維持費 −2',{costCut:2}],['leg2','回避率 +6%',{evade:.06}],
 ['right0','防御貫通 6',{pierce:6}],['right4','与ダメージの20%吸収',{drain:.2}],
 ['left2','会心率 +24%',{crit:.24}],['left4','敵の防御 −2／命中',{corrode:2}]
]){
 const b=all[id],r={...b,id:id+'R',name:'★'+b.name,rare:true,effect:{...b.effect,...effect},note:(b.slot==='head'?'':b.note+'　')+note}
 rareParts.push(r);all[r.id]=r
}

export const limit=id=>['right','left'].includes(part(id).slot)?5:Infinity
export const level=(f,id)=>Math.min(limit(id),f.levels?.[id]||1)
export const bonus=lv=>15*(lv-1)
export function gear(f,id,lv=level(f,id)){
 const base=part(id)
 if(lv===1)return base
 const scale=n=>Math.round(n*(100+bonus(lv))*10000)/1000000
 const p={...base,effect:{}}
 for(const key of ['atk','hp','def','move','hold','escape','approach'])if(key in base)p[key]=scale(base[key])
 for(const [k,v] of Object.entries(base.effect))p.effect[k]=typeof v==='number'?scale(v):v
 const names={move:'移動',def:'防御',accuracy:'命中率',crit:'会心率',evade:'回避率',attack:'攻撃',regen:'毎行動回復',hp:'体力',costCut:'維持費軽減',pierce:'貫通',drain:'吸収',corrode:'防御低下'}
 const effects=Object.entries(p.effect).map(([k,v])=>names[k]+' '+(['accuracy','crit','evade','drain'].includes(k)?+(100*v).toFixed(2)+'%':v))
 const text=p.atk?'攻撃 '+p.atk+'　'+p.range.map(i=>DIST[i][0]).join('・')+'距離':p.slot==='body'?'体力 +'+p.hp+'　防御 '+p.def:p.slot==='leg'?'移動 '+p.move+'　接近 '+p.approach+'　離脱 '+p.escape:''
 p.note=[text,...effects].filter(Boolean).join('　')
 return p
}

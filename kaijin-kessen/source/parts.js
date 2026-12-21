export const DIST=['近距離','中距離','遠距離'],SLOTS=['head','body','right','left','leg'],labels=['仮面','鎧','右手','左手','靴'];
export const names=['朱殻ガニ','毒羽ミミズク','斬鉄カマキリ','夜霧コウモリ','雷鳴トラ','蜘蛛男','蜂怪人','機械人間','バッタ男'];
// Each slot has its own independent equipment catalogue, keyed by a stable ID.
const mask=(note,effect)=>({note,effect,cost:1});
const armor=(hp,def,cost)=>({hp,def,cost,note:'体力 +'+hp+'　防御 '+def});
const boots=(approach,escape)=>({approach,escape,cost:1,note:'接近 '+approach+'　離脱 '+escape});
const arm=(name,atk,range,cost,motion,effect={})=>({name,atk,range,cost,motion,effect,note:'攻撃 '+atk+'　'+range.map(i=>DIST[i][0]).join('・')+'距離'});
const rows={
 head:[mask('防御 +2',{def:2}),mask('命中率 +6%',{accuracy:.06}),mask('会心率 +8%',{crit:.08}),mask('回避率 +6%',{evade:.06}),mask('攻撃 +2',{attack:2})],
 body:[armor(32,6,4),armor(20,4,2),armor(18,5,2),armor(16,3,1),armor(28,5,3)],
 right:[arm('螺旋ドリル',21,[0,1],3,'drill',{pierce:3}),arm('鉄球',29,[0],2,'smash',{crit:.06}),arm('突撃角',20,[0,1],2,'thrust'),arm('魔爪',23,[0,1],3,'rake'),arm('虎砲',22,[1,2],2,'gun')],
 left:[arm('大バサミ',22,[0,1],3,'pinch'),arm('猛禽爪',21,[0,1],2,'rake'),arm('大鎌',26,[0],2,'slice',{crit:.18}),arm('音波砲',23,[1,2],3,'gun'),arm('剛拳',24,[0,1],3,'punch')],
 leg:[boots(10,6),boots(6,10),boots(11,5),boots(5,11),boots(9,7)]
};
rows.head.push(mask('回避率 +5%・命中率 +3%',{evade:.05,accuracy:.03}),mask('会心率 +6%・接近・離脱 +1',{crit:.06,approach:1,escape:1}),mask('防御 +1・攻撃 +1',{def:1,attack:1}))
rows.body.push(armor(23,4,2),armor(16,3,1),armor(38,7,5))
rows.right.push(arm('双毒牙',22,[0,1],3,'pinch',{pierce:2}),arm('毒針槍',28,[0],2,'thrust',{crit:.10}),arm('熱線砲',22,[1,2],3,'gun',{pierce:2}))
rows.left.push(arm('粘糸砲',18,[1,2],2,'gun',{corrode:1}),arm('蜂裂爪',21,[0,1],2,'rake'),arm('鉄杭拳',28,[0],3,'punch',{pierce:5}))
rows.leg.push(boots(7,9),boots(8,8),boots(12,4))
export const catalog=Object.fromEntries(SLOTS.map((s,j)=>[s,rows[s].map((r,i)=>({name:names[i]+'の'+labels[j],effect:{},...r,id:s+i,slot:s,index:i}))]));
// Long-range variants share their original gun's rig, sound and finisher.
for(const [slot,index,weapon] of [
 ['right',7,arm('狙撃熱線砲',38,[2],3,'gun',{pierce:4})],
 ['left',3,arm('超音波砲',37,[2],3,'gun',{crit:.20})]
])catalog[slot].push({...weapon,slot,index,id:slot+'8'})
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
 ['left2','会心率 +30%',{crit:.30}],['left4','敵の防御 −2／命中',{corrode:2}]
]){
 const b=all[id],r={...b,id:id+'R',name:'★'+b.name,rare:true,effect:{...b.effect,...effect},note:(b.slot==='head'?'':b.note+'　')+note}
 rareParts.push(r);all[r.id]=r
}

function relic(id,slot,index,name,p,hero=false){
 const item={effect:{},...p,id,slot,index,name:'★'+name,rare:true,hero}
 rareParts.push(item);all[id]=item
}
relic('evilEye','head',5,'魔眼の仮面',mask('会心率 +20%',{crit:.20}))
relic('awake','head',6,'覚醒の仮面',mask('必殺率 +10%',{ultimate:.10}))
relic('immortal','body',0,'不死身の鎧',{...armor(34,7,3),effect:{regen:4}})
relic('alloy','body',7,'超合金の鎧',{...armor(36,8,4),effect:{guard:.20}})
relic('hell','right',3,'地獄の鉄爪',arm('',35,[0],2,'rake',{pierce:7}))
relic('ruin','left',3,'破滅の光線砲',arm('',43,[2],3,'gun',{crit:.22}))
relic('gale','leg',6,'疾風の靴',boots(13,13))
relic('heroMask','head',8,'超感覚マスク',mask('',{accuracy:.09,crit:.16}),true)
relic('heroPlate','body',8,'正義の強化装甲',{...armor(40,9,3),effect:{guard:.12}},true)
relic('heroFist','right',8,'必殺拳',arm('',30,[0,1],2,'punch',{pierce:4}),true)
relic('heroVolt','left',8,'電撃グローブ',arm('',32,[0],2,'punch',{crit:.18}),true)
relic('heroBoot','leg',8,'超跳躍ブーツ',boots(15,12),true)
export const limit=id=>['right','left'].includes(part(id).slot)?5:Infinity
export const level=(f,id)=>Math.min(limit(id),f.levels?.[id]||1)
export const bonus=lv=>15*(lv-1)
export function gear(f,id,lv=level(f,id)){
 const base=part(id)
 if(lv===1&&!base.atk&&!base.hero&&!['immortal','alloy'].includes(id))return base
 const scale=n=>Math.round(n*(100+bonus(lv))*10000)/1000000
 const p={...base,effect:{}}
 for(const key of ['atk','hp','def','escape','approach'])if(key in base)p[key]=scale(base[key])
 for(const [k,v] of Object.entries(base.effect))p.effect[k]=typeof v==='number'?scale(v):v
 const names={ultimate:'必殺率',guard:'被ダメージ軽減',approach:'接近',escape:'離脱',def:'防御',accuracy:'命中率',crit:'会心率',evade:'回避率',attack:'攻撃',regen:'毎行動回復',hp:'体力',costCut:'維持費軽減',pierce:'貫通',drain:'吸収',corrode:'防御低下'}
 const effects=Object.entries(p.effect).map(([k,v])=>names[k]+' '+(['accuracy','crit','evade','drain','guard','ultimate'].includes(k)?(v>0?'+':'')+Number((100*v).toFixed(2))+'%':v))
 const text=p.atk?'攻撃 '+p.atk+'　'+p.range.map(i=>DIST[i][0]).join('・')+'距離':p.slot==='body'?'体力 +'+p.hp+'　防御 '+p.def:p.slot==='leg'?'接近 '+p.approach+'　離脱 '+p.escape:''
 p.note=[text,...effects].filter(Boolean).join('　')
 return p
}

// Use the actual equipped effects for Lv.1, rare and upgraded descriptions alike.
for(const p of Object.values(all))if(p.atk||p.hero||!p.note||p.effect.guard||p.id==="immortal")p.note=gear({},p.id,1).note

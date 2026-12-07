// Type order matches spell.js. Multipliers apply to the resolved action, once.
export const bonusNames=['攻撃ダメージ＋2%','被攻撃ダメージ−2%','連撃ダメージ＋10%','吸収の回復量＋10%','回復呪文の回復量＋10%'];
export function attackFactor(type,id){
 if(type===0)return 1.02;
 if(type===2 && id===3)return 1.10;
 return 1;
}
export function guardFactor(type){return type===1?.98:1}
export function healingFactor(type,id){return (type===3 && id===9)||(type===4 && id===4)?1.10:1}

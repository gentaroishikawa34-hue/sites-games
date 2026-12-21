import {trial} from './league.js'
export const venues={quarry:'石切り場',dam:'ダム',tunnel:'トンネル内',roof:'ビルの屋上',boss:'秘密基地・動力室'}
export const rotation=['quarry','dam','tunnel','roof']
export function destination(g){
 if(trial(g))return 'boss'
 const count=g.regularBattles??(g.wins+g.defeats+g.draws)
 return rotation[count%rotation.length]
}
export function recordVenue(g,venue){
 if(venue!=='boss')g.regularBattles=(g.regularBattles??(g.wins+g.defeats+g.draws))+1
}

import assert from 'node:assert/strict'
import {destination,recordVenue} from '../source/venues.js'
import {fresh,targets,settle,restore,collect,opponent} from '../source/league.js'
let g=fresh(),normal=0,bosses=0
for(let i=0;i<120;i++){
 const id=destination(g)
 if(g.points===targets[g.rank]-1){
  assert.equal(id,'boss');bosses++
  opponent(g);recordVenue(g,id);settle(g,1);assert.equal(destination(g),'boss')
 }else assert.equal(id,['quarry','dam','tunnel','roof'][normal++%4])
 opponent(g);recordVenue(g,id);settle(g,0);g.pending.venue=id
 g=restore(JSON.parse(JSON.stringify(g)))
 assert.equal(g.pending.venue,id)
 collect(g,null)
}
assert.equal(bosses,5)
console.log('120 fights, 5 promotion stages + retries and save/load OK')

import assert from 'node:assert/strict';
import {E,scene,locate} from './v6-harness.mjs';
import {gatherFixture} from './v6c-gather-fixture.mjs';
const keys={tree:'wood',rock:'stone',berry:'food'};
let passed=0;
for(const seed of [15,25]){
 const s=scene(null,seed),n=s.worldMap.nodes.find(n=>n.type==='tree'&&n.x===963);
 locate(s,n.x,n.y+28);assert.notEqual(s.worldMap.nearest(s.player),n);
 for(let i=0;i<3;i++){s.player.cooldown=0;s.player.interact();}
 assert.equal(n.dead,false);passed++;
 console.log('PASS original fixed tree fixture harvests a different node at seed '+seed);
}
for(const seed of [15,25,36,82731,555365197,302183639,3384086517,7910812]){
 const s=scene(null,seed);s.npcs.arrive();
 for(const type of Object.keys(keys)){
  const n=gatherFixture(s,E,type);assert.ok(n,'dry unambiguous '+type+' at seed '+seed);
  assert.equal(s.worldMap.water(s.player.x,s.player.y),false);
  assert.equal(s.worldMap.nearest(s.player),n);
  const before=s.player.inv[keys[type]],hits=n.hp;
  for(let i=0;i<hits;i++){s.player.cooldown=0;s.player.interact();}
  assert.ok(n.dead);assert.equal(s.player.inv[keys[type]]-before,type==='tree'?5:type==='rock'?4:3);
  passed++;
 }
}
console.log('PASS dry unambiguous nodes deliver exact tree/rock/berry yields for eight seeds');
for(const seed of [555365197,302183639]){
 const s=scene(null,seed);s.npcs.arrive();
 for(const [type,x,y]of [['rock',1340,1210],['berry',1285,1130]]){
  const n=s.worldMap.nodes.find(n=>n.type===type&&n.x===x&&n.y===y);locate(s,x,y+28);
  assert.equal(s.worldMap.water(s.player.x,s.player.y),false);
  assert.ok(E.distance(s.kitchen.chest,s.player)<77);
  const hp=n.hp;s.kitchen.open=null;s.player.interact();assert.equal(n.hp,hp);assert.equal(s.kitchen.open,s.kitchen.chest);
  console.log('PASS original '+type+' landing opens chest instead of gathering at actual seed '+seed);passed++;
 }
}
console.log(`V6C GATHER ${passed}/${passed} passed (game logic; physics services doubled)`);

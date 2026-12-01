import assert from 'node:assert/strict';
import {E,scene,locate,clearNear} from './v6-harness.mjs';
import {interactionLanding,pressUntil} from './v6c-interaction-tools.mjs';
let passed=0;
for(const seed of [555365197,302183639]){
 const s=scene(null,seed);s.daynight.day=2;s.npcs.arrive();s.rogue.coins=52;let v=s.npcs.visitor;
 locate(s,v.x,v.y+10);
 if(seed===555365197){for(let i=0;i<4;i++){s.player.cooldown=0;s.player.interact();}assert.equal(s.npcs.people.length,0);assert.ok(E.distance(s.player,s.kitchen.chest)<77);console.log('PASS actual aggressive seed: repeated E at old landing keeps toggling chest');passed++;}
 assert.ok(interactionLanding(s,E,v,'visitor'));s.player.interact();assert.equal(s.npcs.people.length,1);assert.equal(s.rogue.coins,42);passed++;
}
console.log('PASS approach from outside chest range recruits actual aggressive/cautious visitors for exact 10 gold');
{
 const s=scene();s.npcs.visitor=null;const p=s.farming.create(1290,1160,{planted:true,watered:false});
 locate(s,p.x,p.y+30);s.player.interact();assert.equal(p.watered,false);assert.equal(s.kitchen.open,s.kitchen.chest);
 assert.ok(interactionLanding(s,E,p,'plot'));s.player.interact();assert.equal(p.watered,true);passed++;
 console.log('PASS plot near chest is watered from an unobstructed approach');
}
{
 const s=scene();clearNear(s,{x:1800,y:2200},180);s.npcs.visitor=null;const p=s.farming.create(1800,2200,{planted:true,watered:false});
 locate(s,p.x,p.y+10);s.flora.plants.push({x:1800,y:2210,kind:'grass',day:0,art:s.add.graphics()});
 let presses=0;const js=async expression=>expression==='ready'?p.watered:expression==='prepare'?true:(s.player.cooldown=0);
 const ok=await pressUntil({js,press:async()=>{presses++;s.player.interact();},wait:async()=>{},ready:'ready',prepare:'prepare',label:'grass then plot'});
 assert.ok(ok);assert.equal(presses,2);assert.equal(s.player.inv.fiber,2);assert.ok(p.watered);passed++;
 console.log('PASS bounded retry consumes nearer grass once, then waters plot and stops');
}
{
 let presses=0,waits=0;const ok=await pressUntil({js:async expression=>expression==='prepare',press:async()=>{presses++;},wait:async()=>{waits++;},ready:'never',prepare:'prepare',label:'blocked',max:3});
 assert.equal(ok,false);assert.equal(presses,3);assert.equal(waits,3);passed++;
 console.log('PASS blocked interaction fails after upper bound');
 const done=await pressUntil({js:async()=>true,press:async()=>{throw Error('must not press');},wait:async()=>{},ready:'done',prepare:'prepare',label:'already done'});assert.ok(done);passed++;
 console.log('PASS already completed interaction sends no additional E');
}
console.log(`V6C INTERACTION ${passed}/${passed} passed`);

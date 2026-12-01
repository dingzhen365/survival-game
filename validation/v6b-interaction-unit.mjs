import assert from 'node:assert/strict';
import {E,scene,locate,clearNear} from './v6-harness.mjs';
let passed=0;
const failures=[];
function check(name,fn){try{fn();passed++;console.log('PASS '+name);}catch(e){failures.push(name);console.log('FAIL '+name+' :: '+e.message);}}
function fixture(){let s=scene();clearNear(s,{x:1800,y:2200},180);locate(s,1800,2200);s.npcs.visitor=null;s.rogue.coins=44;return s;}
function grass(s,d){let p={x:s.player.x+d,y:s.player.y,kind:'grass',day:0,art:s.add.graphics()};s.flora.plants.push(p);return p;}
function visitor(s,d){return s.npcs.visitor=s.npcs.create('Artisan',s.player.x+d,s.player.y);}
for(let [seed,x,y]of [[3384086517,1337.1738841816687,1085.9707137243674],[7910812,1291.4316766767513,1038.5055272145944]])check('Actual playtest seed '+seed+' recruits nearer visitor instead of garden berry',()=>{
 let s=scene(null,seed);s.daynight.day=2;s.npcs.visitor=s.npcs.create('Artisan',x,y);s.rogue.coins=44;locate(s,x,y+10);
 assert.equal(E.V6.nearest(s),null,'v6 already yields to visitor');s.player.interact();assert.equal(s.npcs.people.length,1);assert.equal(s.rogue.coins,34);
});
for(let [gd,vd,recruited]of [[10,40,false],[40,10,true],[10,10,true]])check('Grass/visitor distances '+gd+'/'+vd+' choose strict nearest, native wins ties',()=>{
 let s=fixture();grass(s,gd);visitor(s,vd);s.player.interact();assert.equal(s.npcs.people.length,recruited?1:0);assert.equal(s.rogue.coins,recruited?34:44);assert.equal(s.player.inv.fiber,recruited?0:2);
});
for(let [gd,pd,harvest]of [[10,40,false],[40,10,true],[10,10,true]])check('Grass/ripe crop distances '+gd+'/'+pd+' preserve harvest and native ties',()=>{
 let s=fixture();grass(s,gd);let p=s.farming.create(1800+pd,2200,{planted:true,stage:2,crop:'berry'}),food=s.player.inv.food;s.player.interact();assert.equal(s.player.inv.food,food+(harvest?3:0));assert.equal(p.planted,!harvest);
});
for(let [gd,vd,recruited]of [[10,40,false],[40,10,true],[10,10,true]])check('Garden/visitor distances '+gd+'/'+vd+' choose strict nearest, native wins ties',()=>{
 let s=fixture(),p={x:1800+gd,y:2200,crop:'berry',day:0,art:s.add.graphics(),label:s.add.text()};s.garden.spots=[p];visitor(s,vd);s.player.interact();assert.equal(s.npcs.people.length,recruited?1:0);assert.equal(p.day,recruited?0:1);
});
check('Closer ripe crop receives E before garden forage',()=>{let s=fixture();s.garden.spots=[{x:1840,y:2200,crop:'berry',day:0,art:s.add.graphics(),label:s.add.text()}];let p=s.farming.create(1810,2200,{planted:true,stage:2,crop:'berry'}),food=s.player.inv.food;s.player.interact();assert.equal(p.planted,false);assert.equal(s.player.inv.food,food+3);});
check('Relocation can collect pending XP: real KeyE stays blocked until gift selection',()=>{
 let s=scene(null,82731,true);clearNear(s,{x:1800,y:2200},180);locate(s,1800,2200);visitor(s,10);s.rogue.coins=44;
 s.rogue.xp=s.rogue.needed-1;s.rogue.gems=[{x:1800,y:2200,value:3,sprite:s.add.star()}];s.rogue.collect(s.player,s.rogue.pickup);
 const press=code=>{s.player.cooldown=0;for(let fn of s.callbacks)fn({code,repeat:false});};
 assert.ok(s.rogue.choices.length);press('KeyE');assert.equal(s.npcs.people.length,0);
 press('Digit1');assert.equal(s.rogue.choices.length,0);press('KeyE');assert.equal(s.npcs.people.length,1);assert.equal(s.rogue.coins,34);
});
console.log(`V6B INTERACTION ${passed}/${passed+failures.length} passed`);if(failures.length)process.exitCode=1;

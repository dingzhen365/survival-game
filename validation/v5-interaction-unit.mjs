import {scene,locate} from './v4-logic.mjs';
import assert from 'node:assert/strict';

let passed=0;
function check(name,fn){fn();passed++;console.log('PASS '+name);}
function press(s){s.player.cooldown=0;for(const fn of s.callbacks)fn({code:'KeyE',repeat:false});}
function fixture(){
 const s=scene(null,true);locate(s,1800,1800);
 s.worldMap.nodes=[];s.pets.animals=[];s.npcs.people=[];s.npcs.visitor=null;
 s.garden.spots=[{...s.garden.spots[0],x:1840,y:1800,crop:'pepper',day:0}];
 return s;
}

check('Fixed tree (963,1075) receives all three KeyE hits despite nearby rock and pepper',()=>{
 const s=scene(null,true),tree=s.worldMap.nodes.find(n=>n.type==='tree'&&n.x===963);
 locate(s,963,1103);const wood=s.player.inv.wood,seeds=s.player.inv.seed_pepper||0;
 const spot=s.garden.spots.find(p=>p.crop==='pepper'&&Math.hypot(p.x-963,p.y-1103)<60);
 assert.ok(spot);assert.ok(s.worldMap.nodes.some(n=>n.type==='rock'&&Math.hypot(n.x-963,n.y-1103)<60));
 for(let i=1;i<=3;i++){press(s);assert.equal(tree.hp,3-i);assert.equal(spot.day,0);}
 assert.equal(tree.dead,true);assert.equal(s.player.inv.wood,wood+5);assert.equal(s.player.inv.seed_pepper||0,seeds);
});
for(const type of ['tree','rock','berry'])check('Closer '+type+' precedes forage through KeyE',()=>{
 const s=fixture(),n=s.worldMap.node(type,1828,1800);press(s);
 assert.equal(n.hp,n.max-1);assert.equal(s.garden.spots[0].day,0);
});
check('Closer forage wins over a farther live tree',()=>{
 const s=fixture(),n=s.worldMap.node('tree',1850,1800);press(s);
 assert.equal(n.hp,n.max);assert.equal(s.player.inv.seed_pepper,2);
});
check('Nearest eligible forage wins regardless of spot order',()=>{
 const s=fixture(),far=s.garden.spots[0],near={...far,x:1820,crop:'carrot'};s.garden.spots.push(near);
 s.worldMap.node('tree',1830,1800);press(s);
 assert.equal(far.day,0);assert.equal(near.day,1);assert.equal(s.player.inv.seed_carrot,2);
});
check('Equal distance retains resource priority',()=>{
 const s=fixture(),n=s.worldMap.node('tree',1840,1800);press(s);
 assert.equal(n.hp,2);assert.equal(s.garden.spots[0].day,0);
});
check('No live nodes: forage adds two seeds once daily and becomes available next day',()=>{
 const s=fixture(),n=s.worldMap.node('tree',1800,1800);n.dead=true;
 const gathered=s.player.gathered;press(s);press(s);
 assert.equal(s.player.inv.seed_pepper,2);assert.equal(s.player.gathered,gathered+1);
 s.daynight.day++;press(s);assert.equal(s.player.inv.seed_pepper,4);
});
check('Mushroom remains night-only and cooldown still gates KeyE',()=>{
 const s=fixture();s.garden.spots[0].crop='mushroom';press(s);assert.equal(s.player.inv.seed_mushroom||0,0);
 s.daynight.isNight=true;s.player.cooldown=1;
 for(const fn of s.callbacks)fn({code:'KeyE',repeat:false});assert.equal(s.garden.spots[0].day,0);
 press(s);press(s);assert.equal(s.player.inv.seed_mushroom,2);
});
console.log('V5 INTERACTION '+passed+'/'+passed+' passed (Node services doubled; no browser evidence)');

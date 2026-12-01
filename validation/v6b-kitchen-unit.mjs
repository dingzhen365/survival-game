import assert from 'node:assert/strict';
import {E,scene,locate,context} from './v6-harness.mjs';
const init=E.initV3,oldSearch=context.location.search;
E.initV3=function(s){s.recipeListeners=[];s.hud.root.addEventListener=(type,fn)=>s.recipeListeners.push({type,fn});return init(s);};
context.location.search='?shot=cover';
function fixture(){let s=scene(null,82731,true);locate(s,1800,2200);for(let n of s.worldMap.nodes)if(E.distance(n,s.player)<120)n.dead=true;for(let n of [...s.flora.plants,...s.flora.frogs,...s.garden.spots])if(E.distance(n,s.player)<100)n.day=s.daynight.day;s.enemies.list=[];let k=s.worldMap.addStructure('kitchen',1800,2200);Object.assign(s.player.inv,{rawWater:1,coal:1});return {s,k};}
function press(s,code){s.player.cooldown=0;for(let fn of s.callbacks)fn({code,repeat:false});}
function select(s){let b={dataset:{dish:'water'}};for(let {type,fn}of s.recipeListeners)if(type==='pointerdown')fn({target:{closest:selector=>selector.includes('[data-dish]')?b:null},preventDefault(){},stopPropagation(){}});}
try{
 let {s,k}=fixture();select(s);assert.equal(s.pantry.selected,'water');press(s,'KeyE');
 const values={dish:k.dish,cook:k.cook,rawWater:s.player.inv.rawWater,coal:s.player.inv.coal};
 assert.deepEqual(values,{dish:'water',cook:2,rawWater:0,coal:0});console.log('PASS registered pantry pointer-down + main KeyE: '+JSON.stringify(values));
 for(let i=0;i<12;i++)E.Scene.prototype.update.call(s,i*100,100);
 assert.equal(k.cook,2);console.log('PASS cover holds cook exactly at 2 across twelve frame updates');
 s.kitchen.update(2);press(s,'KeyE');assert.equal(s.player.inv.boiledWater,1);s.player.hunger=50;s.player.health=50;press(s,'KeyQ');assert.equal(s.player.hunger,75);assert.equal(s.player.health,55);console.log('PASS real registered E collect and Q drink retain exact effects');
 ({s,k}=fixture());press(s,'KeyE');assert.equal(k.dish,'meal');assert.equal(k.cook,2);assert.equal(s.player.inv.rawWater,1);assert.equal(s.player.inv.coal,0);console.log('PASS missed recipe click signature is dish=meal, cook=2, rawWater=1, coal=0 (hypothesis only; browser hit-testing unverified)');
 ({s,k}=fixture());s.rogue.offer();select(s);assert.equal(s.pantry.selected,'auto');press(s,'KeyE');assert.equal(k.cook,undefined);assert.equal(s.player.inv.rawWater,1);assert.equal(s.player.inv.coal,1);console.log('PASS pending gift blocks recipe pointer and main KeyE as intended');
 console.log('V6B KITCHEN 5/5 passed (DOM/Phaser services doubled; no browser pointer hit-test evidence)');
}finally{E.initV3=init;context.location.search=oldSearch;}

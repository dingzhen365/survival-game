import {nightSimulation} from './v4b-night-sim.mjs';
import {v4bCases} from './v4b-cases.mjs';
import {v3Cases} from './v3-cases.mjs';
import {v4Cases} from './v4-cases.mjs';
import vm from 'node:vm';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
// Actual game classes and adapters, with only browser/Phaser services replaced.
function art(x=0,y=0){
 const state={x,y,active:true,visible:true,flipX:false,body:{velocity:{x:0,y:0}},destroy(){this.active=false;this.destroyed=true;},setPosition(x,y){this.x=x;this.y=y;return proxy;},setVelocity(x,y=x){this.body.velocity={x,y};return proxy;},setVisible(v){this.visible=v;return proxy;},setTint(t){this.tint=t;return proxy;}};
 const body=new Proxy(state.body,{get(t,k){return k in t?t[k]:(...args)=>{if(k==='disableBody')state.active=false;return body;};}});state.body=body;
 const proxy=new Proxy(state,{get(t,k){return k in t?t[k]:(...args)=>proxy;}});return proxy;
}
const context={console,window:{},document:{createElement:()=>({})},localStorage:{getItem(){return null;}},Phaser:{Math:{Clamp:(n,a,b)=>Math.max(a,Math.min(b,n))}}};
// Legacy regression fixtures keep their original 82731 seed; only real new games roll.
context.Math=Object.create(Math);context.Math.random=()=>82731/2**32;
context.window=context;
vm.createContext(context);
for(let name of ['world','audio','player','enemies','crafting','daynight','hud','save','awakening','roguelike','farming','defenses','npcs','pets','v3','ranged','durability','repair','kitchen','mining','polish','feedback','cards','bosses','curses','weapons','support-cards','v4b-save','v5-continuity','v5-crops','v5-companions','v5-territories','v5-pantry','v5-balance','v5-save-format'])vm.runInContext(readFileSync('game/src/'+name+'.js','utf8'),context,{filename:name+'.js'});
const E=context.window.EW;context.EW=E;
// Load the shipped scene entry point; replace only browser/bootstrap services.
context.Phaser.Scene=class {};context.Phaser.Game=class {};
context.innerWidth=1280;context.innerHeight=720;context.addEventListener=()=>{};
context.document.getElementById=()=>({style:{}});
context.document.fonts={ready:Promise.resolve()};context.URLSearchParams=URLSearchParams;
context.location={search:''};
vm.runInContext(readFileSync('game/src/main.js','utf8'),context,{filename:'main.js'});

function scene(saved=null,entry=false){
 const callbacks=[];
 let s={paused:false,ended:false,capture:false,pendingSave:saved,add:{graphics:()=>art(),image:(x,y)=>art(x,y),ellipse:(x,y)=>art(x,y),star:(x,y)=>art(x,y),text:(x,y)=>art(x,y),circle:(x,y)=>art(x,y)},time:{delayedCall(_ms,fn){fn();}},audio:{enabled:true,play(){},unlock(){}},hud:{root:{addEventListener(){}},render(){}},floatText(){},message(t){this.lastMessage=t;},finish(won){this.ended=true;this.won=won;},input:{on(){},activePointer:{x:0,y:0},keyboard:{createCursorKeys(){return s.cursors;},addKeys(keys){return Object.fromEntries(keys.split(',').map(k=>[k,{isDown:false}]));},addCapture(){},on(type,fn){callbacks.push(fn);}}},cursors:{left:{},right:{},up:{},down:{}},cameras:{main:{getWorldPoint:(x,y)=>({x,y}),centerOn(){},shake(){},setBounds(){return this;},setZoom(){return this;},startFollow(){return this;},stopFollow(){}}}};
 const group=()=>({create:(x,y)=>art(x,y)});
 s.physics={world:{setBounds(){}},add:{staticGroup:group,group,collider(){},sprite:(x,y)=>art(x,y)}};
 if(entry){
  const original={Audio:E.Audio,HUD:E.HUD,makeTextures:E.makeTextures};
  E.Audio=class {constructor(){return s.audio;}};E.HUD=class {constructor(){return s.hud;}};E.makeTextures=()=>{};
  s.setupCapture=E.Scene.prototype.setupCapture;
  try{E.Scene.prototype.create.call(s);}finally{Object.assign(E,original);}
  s.callbacks=callbacks;return s;
 }
 s.worldMap=new E.World(s,82731,saved?.structures);s.player=new E.Player(s);s.player.built=0;s.crafting=new E.Crafting(s);s.daynight=new E.DayNight(s);s.enemies=new E.Enemies(s);E.initV3(s);s.callbacks=callbacks;
 return s;
}
const checks=[];function check(name,fn){let s=scene();fn(s);checks.push(name);console.log('PASS '+name);}
function locate(s,x,y){s.player.sprite.setPosition(x,y);s.player.cooldown=0;}
function clear(s){for(let e of s.enemies.list){e.sprite.destroy();e.shadow.destroy();}s.enemies.list=[];}
check('Capture setup preserves v4 inventory and Artisan produces numeric parts',s=>{
 for(let mode of ['cover','night','build','pack','homestead','awakening']){
  let capture=scene();capture.capture=mode;capture.input.activePointer={};
  E.Scene.prototype.setupCapture.call(capture,mode);
  for(let key of ['cooked','ore','parts'])assert.equal(capture.player.inv[key],0,mode+' '+key);
  capture.daynight.isNight=false;
  let artisan=capture.npcs.create('Artisan',1380,1030,true);
  capture.npcs.work(artisan,.1);assert.equal(capture.player.inv.parts,2,mode);
  assert.ok(Number.isFinite(capture.player.inv.parts));
 }
});
check('S overwrites old save during level-up choices and restores latest nights and coins',()=>{
 const storage=context.localStorage;let value=null,writes=0;
 context.localStorage={getItem(){return value;},setItem(key,v){value=v;writes++;}};
 try{
  let s=scene(null,true),key=()=>{for(let fn of s.callbacks)fn({code:'KeyS',repeat:false});};
  key();assert.equal(writes,1);assert.equal(JSON.parse(value).player.nights,0);
  s.player.nights=1;s.rogue.coins=37;s.daynight.time=125;s.daynight.isNight=true;
  s.rogue.xp=s.rogue.needed;s.rogue.offer();assert.equal(s.rogue.choices.length,3);
  key();assert.equal(writes,2);assert.equal(s.rogue.choices.length,3);
  let saved=E.Save.read();assert.ok(saved);assert.equal(saved.player.nights,1);assert.equal(saved.v3.rogue.coins,37);
  let fresh=scene(saved);E.Save.restore(fresh);assert.equal(fresh.player.nights,1);assert.equal(fresh.rogue.coins,37);assert.equal(fresh.daynight.time,125);
  for(let fn of s.callbacks)fn({code:'KeyS',repeat:true});assert.equal(writes,2);
  s.ended=true;key();assert.equal(writes,2);s.ended=false;s.pendingSave=saved;key();assert.equal(writes,2);
 }finally{context.localStorage=storage;}
});
check('Workbench retains weapon button nodes across renders and click crafts sling at exact cost',s=>{
 // Isolate the shipped weapon HUD adapter with DOM service doubles. No mouse evidence.
 let menuChild=null,creates=0,clickHandler;
 let menu={querySelector(){return menuChild;},appendChild(div){menuChild=div;}};
 let root={querySelector(selector){return selector==='.craft'?menu:null;},addEventListener(type,fn){if(type==='click')clickHandler=fn;}};
 let adapter={EW:{Player:class {},NPCs:class {},Roguelike:class {},Enemies:class {},HUD:class {render(){}},Save:{snapshot(){},restore(){}},initV3(){},updateV3(){}},document:{createElement(){creates++;return {dataset:{},remove(){menuChild=null;}};}}};
 vm.createContext(adapter);vm.runInContext(readFileSync('game/src/weapons.js','utf8'),adapter,{filename:'weapons.js'});
 locate(s,1100,1015);s.player.inv.wood=s.player.inv.stone=100;
 s.hud.root=root;adapter.EW.initV3(s);let hud={s,root};
 adapter.EW.HUD.prototype.render.call(hud,true);let held=menuChild;
 assert.match(held.innerHTML,/data-weapon="craft:sling"/);
 for(let i=0;i<20;i++)adapter.EW.HUD.prototype.render.call(hud);
 assert.equal(menuChild,held);assert.equal(creates,1);
 clickHandler({target:{closest(){return {dataset:{weapon:'craft:sling'}};}}});
 assert.equal(s.rogue.weapons.sling,1);assert.equal(s.player.inv.wood,94);assert.equal(s.player.inv.stone,98);
 adapter.EW.HUD.prototype.render.call(hud,true);assert.notEqual(menuChild,held);
 let updated=menuChild;adapter.EW.HUD.prototype.render.call(hud);assert.equal(menuChild,updated);
});
check('Spitters start at night 1 wave 2 and night 2 wave 1',s=>{s.daynight.isNight=true;s.rogue.spawnWave(1);assert.ok(s.enemies.list.every(e=>e.kind!=='spitter'));clear(s);s.rogue.spawnWave(2);assert.ok(s.enemies.list.some(e=>e.kind==='spitter'));clear(s);s.daynight.day=2;s.rogue.spawnWave(1);assert.ok(s.enemies.list.some(e=>e.kind==='spitter'));});
check('Timber stone and both reinforced walls block traveling spit',s=>{for(let type of ['wall','stonewall','reinforcedwall','reinforcedstone']){locate(s,1400,1000);let o=s.worldMap.addStructure(type,1250,1000);let before=s.player.health,blocked=s.ranged.blocked;s.ranged.fire({x:1100,y:1000});for(let i=0;i<50;i++)s.ranged.update(.05);assert.equal(s.player.health,before);assert.equal(s.ranged.blocked,blocked+1);o.sprite.destroy();s.worldMap.structures=s.worldMap.structures.filter(v=>v!==o);}});
check('Spitters telegraph before firing; dash dodges projectile damage',s=>{locate(s,1900,1700);s.daynight.isNight=true;let e=s.ranged.make(s.enemies.spawn(1800,1700));e.spitClock=0;s.ranged.update(.2);assert.ok(e.windup>0);assert.equal(s.ranged.fired,0);s.ranged.update(.5);assert.equal(s.ranged.fired,1);clear(s);s.ranged.shots=[];s.awakening.sync();assert.ok(s.awakening.dash());let hp=s.player.health;s.ranged.fire({x:1890,y:1700});s.ranged.update(.02);assert.equal(s.player.health,hp);s.player.hurt=0;s.ranged.fire({x:1890,y:1700});s.ranged.update(.02);assert.equal(s.player.health,hp-8);});
check('Turret attacks a spitter beyond its firing range',s=>{s.daynight.isNight=true;let o=s.worldMap.addStructure('turret',1900,1600);o.powered=true;let e=s.ranged.make(s.enemies.spawn(2180,1600));s.defenses.update(.01);assert.equal(e.hp,20);assert.ok(E.distance(o,e)>235);});
check('All placed furniture defenses floors and plots have full durability',s=>{for(let type of Object.keys(E.recipes)){if(type==='plot')continue;let o=s.worldMap.addStructure(type,1800,1600);assert.ok(o.maxHp>0,type);assert.equal(o.hp,o.maxHp,type);}let p=s.farming.create(1400,1400);assert.equal(p.hp,70);assert.equal(p.maxHp,70);});
check('Many nearby monsters chew slowly and destroyed items yield partial parts',s=>{locate(s,2200,2000);s.daynight.isNight=true;let o=s.worldMap.addStructure('wall',1900,1800);for(let i=0;i<8;i++)s.enemies.spawn(1900+i,1800);s.durability.update(10);assert.ok(o.hp>=70);assert.ok(o.hp<100);let parts=s.player.inv.parts;o.hp=.01;s.durability.update(.1);assert.ok(!s.worldMap.structures.includes(o));assert.equal(s.player.inv.parts-parts,2);assert.ok(o.block.destroyed);});
check('No night destroys more than three items and no homestead loss exists',s=>{locate(s,2400,2100);s.daynight.isNight=true;for(let i=0;i<5;i++){let o=s.worldMap.addStructure('wall',1850+i*75,1800);o.hp=.001;s.enemies.spawn(o.x,o.y);}for(let i=0;i<10;i++)s.durability.update(.1);assert.equal(s.durability.destroyed,3);assert.equal(s.ended,false);});
check('Enemies attack NPCs; low-health NPCs flee and can die',s=>{locate(s,2400,2100);s.daynight.isNight=true;let n=s.npcs.create('Warrior',1900,1800,true);n.hp=31;s.npcs.people.push(n);s.enemies.spawn(1900,1800);s.durability.update(.5);assert.ok(n.hp<31);assert.ok(n.x<1900);n.x=1900;n.y=1800;n.hp=.01;s.durability.update(.1);assert.equal(s.npcs.people.length,0);});
check('Hammer crafting requires workbench; repair restores full HP for 3 wood',s=>{s.player.inv.wood=50;s.player.inv.stone=50;locate(s,2300,2100);s.repair.craftHammer();assert.equal(s.repair.owned,false);locate(s,1100,1015);s.repair.craftHammer();assert.ok(s.repair.hammer);let o=s.worldMap.addStructure('wall',1130,1015);o.hp=19;let w=s.player.inv.wood;assert.ok(s.repair.interact());assert.equal(o.hp,100);assert.equal(w-s.player.inv.wood,3);assert.ok(3<E.recipes.wall.wood);});
check('Hammer costs real materials, switches with 7 and hits slowly for 34',s=>{locate(s,1100,1015);let w=s.player.inv.wood,stone=s.player.inv.stone;s.repair.craftHammer();assert.equal(w-s.player.inv.wood,4);assert.equal(stone-s.player.inv.stone,2);let e=s.enemies.spawn(1140,1015);s.player.attack();assert.equal(e.hp,4);assert.equal(s.awakening.attackDelay,.7);for(let fn of s.callbacks)fn({code:'Digit7'});assert.equal(s.repair.hammer,false);});
check('Workbench rebuild costs parts and less wood; both braced recipes consume parts',s=>{locate(s,1100,1015);s.player.inv={wood:100,stone:100,food:10,parts:30};let c=s.crafting;c.select('turret');c.rebuild=true;c.valid=true;c.x=1190;c.y=1015;let w=s.player.inv.wood,p=s.player.inv.parts;c.place();assert.equal(w-s.player.inv.wood,4);assert.equal(p-s.player.inv.parts,4);for(let type of ['reinforcedwall','reinforcedstone']){c.select(type);c.valid=true;c.x=1160;c.y=1100;let parts=s.player.inv.parts;c.place();assert.equal(parts-s.player.inv.parts,E.recipes[type].parts);let o=s.worldMap.structures.at(-1);assert.equal(o.hp,type==='reinforcedwall'?200:360);}});
check('Kitchen consumes food, waits four seconds, and requires collecting meal',s=>{let o=s.worldMap.addStructure('kitchen',1900,1700);locate(s,o.x,o.y+25);let food=s.player.inv.food;s.kitchen.interact();assert.equal(s.player.inv.food,food-1);s.kitchen.update(3);assert.equal(o.ready,undefined);s.kitchen.update(1);assert.ok(o.ready);assert.equal(s.player.inv.cooked,0);s.kitchen.interact();assert.equal(s.player.inv.cooked,1);s.player.hunger=10;s.player.health=50;s.player.eat();assert.equal(s.player.hunger,62);assert.equal(s.player.health,64);assert.equal(s.kitchen.buff,s.kitchen.phase);s.player.sprite.setVelocity(100,0);s.kitchen.update(0);assert.equal(s.player.sprite.body.velocity.x,110.00000000000001);s.daynight.isNight=true;s.kitchen.update(0);assert.equal(s.kitchen.buff,'');});
check('Bed heals exactly 30 once per day without skipping time',s=>{let o=s.worldMap.addStructure('bed',1900,1700);locate(s,o.x,o.y+25);s.player.health=20;let time=s.daynight.time;s.kitchen.interact();assert.equal(s.player.health,50);s.kitchen.interact();assert.equal(s.player.health,50);let second=s.worldMap.addStructure('bed',2100,1700);locate(s,second.x,second.y+25);s.kitchen.interact();assert.equal(s.player.health,50);assert.equal(s.daynight.time,time);s.daynight.day++;s.kitchen.interact();assert.equal(s.player.health,80);});
check('Chest deposits withdraws and visibly collects worker gold only on E',s=>{let o=s.worldMap.addStructure('chest',1900,1700);locate(s,o.x,o.y+25);o.coins=7;let gold=s.rogue.coins;s.kitchen.update(0);assert.equal(s.rogue.coins,gold);s.kitchen.interact();assert.equal(s.rogue.coins,gold+7);assert.equal(o.coins,0);let wood=s.player.inv.wood;s.kitchen.transfer('wood',false);assert.equal(o.storage.wood,5);assert.equal(s.player.inv.wood,wood-5);s.kitchen.transfer('wood',true);assert.equal(s.player.inv.wood,wood);});
check('Player mines ore with five E actions and exchanges 2 ore for 3 gold',s=>{let n=s.worldMap.nodes.find(o=>o.type==='ore');locate(s,n.x,n.y+25);for(let j=0;j<5;j++){s.player.cooldown=0;s.player.interact();}assert.ok(n.dead);assert.equal(s.player.inv.ore,4);locate(s,1100,1015);s.player.interact();assert.equal(s.player.inv.ore,2);assert.equal(s.rogue.coins,3);});
check('Mining yields to plots visitors and defenses while ore still beats rabbits',s=>{
 locate(s,1900,1700);let ore=s.worldMap.node('ore',1920,1700);
 // Isolate explicit competing targets, keeping the actual full interact chain.
 s.worldMap.nodes=[ore];let plot=s.farming.create(1947,1700);plot.planted=true;
 s.player.interact();assert.ok(plot.watered);assert.equal(ore.hp,5);
 s.farming.plots=[];s.player.cooldown=0;
 s.npcs.visitor=s.npcs.create('Farmer',1940,1700);s.rogue.coins=10;
 s.player.interact();assert.equal(s.npcs.people.length,1);assert.equal(s.npcs.visitor,null);assert.equal(s.rogue.coins,0);assert.equal(ore.hp,5);
 s.player.cooldown=0;let wall=s.worldMap.addStructure('wall',1930,1700);
 s.pets.create(1905,1700,99);let food=s.player.inv.food;
 s.player.interact();assert.ok(wall.stone);assert.equal(ore.hp,5);assert.equal(s.player.inv.food,food);
 s.worldMap.structures=s.worldMap.structures.filter(o=>o!==wall);s.player.cooldown=0;
 s.player.interact();assert.equal(ore.hp,4);assert.equal(s.player.inv.food,food);
 s.pets.animals=[];s.player.cooldown=0;s.player.interact();assert.equal(ore.hp,3);
});
check('Five workers yield at most 10 gold/day, less than 42 night gold; pickup is manual',s=>{let o=s.worldMap.addStructure('chest',1230,1245);s.npcs.roles.forEach(role=>s.npcs.people.push(s.npcs.create(role,1200,1120,true)));for(let j=0;j<100;j++)for(let n of s.npcs.people)s.npcs.work(n,1);assert.equal(o.coins,10);assert.equal(s.rogue.coins,0);assert.ok(o.coins<42);for(let n of s.npcs.people)s.npcs.work(n,100);assert.equal(o.coins,10);});
check('Farmer waters crops, Artisan mines and forges parts without bypassing weapon channels',s=>{let chest=s.worldMap.addStructure('chest',1230,1245),p=s.farming.create(1300,1050);p.planted=true;let farmer=s.npcs.create('Farmer',1200,1120,true),artisan=s.npcs.create('Artisan',1380,1030,true);s.npcs.work(farmer,.1);assert.ok(p.watered);for(let j=0;j<6;j++)s.npcs.work(artisan,8);assert.ok(chest.storage.ore>=2);assert.equal(s.rogue.weapons.sword,undefined);assert.equal(s.player.inv.parts,2);});
check('Combat professions advance and attack while health remains forgiving',s=>{s.daynight.isNight=true;for(let role of ['Mage','Archer','Warrior']){let n=s.npcs.create(role,1900,1700,true);n.hp=90;s.npcs.people.push(n);let e=s.enemies.spawn(2100,1700);s.npcs.update(.1);assert.ok(n.x>1900,role);n.x=2050;n.y=1700;n.clock=0;s.npcs.work(n,.1);assert.ok(e.hp<38,role);clear(s);}});
check('Dawn heals 15, melee damage is 9, and death still belongs to player HP',s=>{s.player.health=60;s.player.hurt=0;s.player.damage(12);assert.equal(s.player.health,51);s.daynight.time=159.99;s.daynight.update(.02);assert.equal(s.player.health,66);assert.equal(s.player.nights,1);s.player.hurt=0;s.player.damage(1000);assert.ok(s.ended&&!s.won);});
check('V4 save/load restores all new structures resources worker income and cooking exactly',s=>{locate(s,1900,1700);s.player.inv.parts=12;s.player.inv.ore=8;s.player.inv.cooked=2;s.repair.owned=s.repair.hammer=true;let kitchen=s.worldMap.addStructure('kitchen',1800,1500);kitchen.cook=2.5;kitchen.hp=42;let chest=s.worldMap.addStructure('chest',1900,1500);chest.storage={wood:7,ore:3};chest.coins=8;let bed=s.worldMap.addStructure('bed',2000,1500);bed.restDay=1;s.worldMap.addStructure('reinforcedwall',2100,1500);let p=s.farming.create(1900,1600);p.hp=30;let n=s.npcs.create('Mage',1900,1700,true);Object.assign(n,{hp:44,income:1,incomeDay:1,workTime:4,mineClock:3});s.npcs.people.push(n);s.kitchen.buff=s.kitchen.phase;let data=JSON.parse(JSON.stringify(E.Save.snapshot(s)));assert.ok(E.Save.valid(data));let fresh=scene(data);E.Save.restore(fresh);assert.deepEqual(JSON.parse(JSON.stringify(E.Save.snapshot(fresh))),data);});
check('V5 pending gift survives full subsystem restoration without losing crop species XP or level',s=>{
 s.hud.update=()=>{};s.accumulator=0;s.rogue.level=4;s.rogue.xp=43;s.rogue.offer();let ids=s.rogue.choices.map(c=>c.id);
 let p=s.farming.create(1216,1184,{crop:'berry',planted:true,watered:true,growth:27.9});let time=s.daynight.time;
 for(let i=0;i<90;i++)E.Scene.prototype.update.call(s,0,1000/60);
 assert.ok(s.daynight.time>time+1.4);assert.equal(p.stage,2);assert.equal(s.paused,false);
 let data=JSON.parse(JSON.stringify(E.Save.snapshot(s))),fresh=scene(data);E.Save.restore(fresh);
 assert.deepEqual(Array.from(fresh.rogue.choices,c=>c.id),Array.from(ids));assert.equal(fresh.rogue.xp,43);assert.equal(fresh.rogue.level,4);assert.equal(fresh.farming.plots[0].stage,2);assert.equal(fresh.paused,false);
 fresh.rogue.choose(0);assert.equal(fresh.rogue.level,5);assert.equal(fresh.rogue.xp,11);assert.equal(fresh.rogue.choices.length,0);
});
check('V5 full save roundtrip retains two species plots depleted seeds pantry buff and den state',s=>{
 s.player.inv.seed_wheat=3;s.player.inv.meat=6;s.player.inv.bread=2;s.player.inv.fang=1;s.garden.selected='mushroom';s.garden.spots[0].day=1;
 s.farming.create(1300,1500,{crop:'mushroom',planted:true,watered:true,stage:1,growth:12});s.pets.animals[0].tamed=true;let dog=s.pets.animals.find(a=>a.kind==='dog');dog.tamed=true;dog.clock=.7;
 s.pantry.selected='soup';s.pantry.buff={damage:.1,day:1};s.pantry.hideArmor=true;s.cards.stats.armor=1;let k=s.worldMap.addStructure('kitchen',1800,1700);k.cook=2;k.dish='soup';s.territories.hit(s.territories.units[0],100);
 let data=JSON.parse(JSON.stringify(E.Save.snapshot(s)));assert.ok(E.Save.valid(data));let fresh=scene(data);E.Save.restore(fresh);assert.deepEqual(JSON.parse(JSON.stringify(E.Save.snapshot(fresh))),data);assert.equal(fresh.pets.companions.length,2);
 let old=JSON.parse(JSON.stringify(data));delete old.v5;for(let a of old.v3.pets.animals)delete a.kind;old.v3.pets.animals=old.v3.pets.animals.slice(0,4);old.v3.pets.animals.forEach(a=>a.tamed=false);let legacy=scene(old);E.Save.restore(legacy);assert.equal(legacy.pets.animals.filter(a=>a.kind==='dog').length,1);assert.equal(legacy.territories.units.length,3);
});
check('V5 validator rejects unknown crops negative new resources third pet and forged gifts',s=>{
 const data=()=>JSON.parse(JSON.stringify(E.Save.snapshot(s)));let v=data();v.player.inv.meat=-1;assert.equal(E.Save.valid(v),false);v=data();v.v3.farming.push({x:10,y:10,crop:'unknown',stage:0,growth:0,planted:true,watered:true});assert.equal(E.Save.valid(v),false);v=data();v.v3.pets.animals.slice(0,3).forEach(a=>a.tamed=true);assert.equal(E.Save.valid(v),false);v=data();v.v5.gifts=['forged'];assert.equal(E.Save.valid(v),false);v=data();v.v5.territories[0].units[0].hp=999;assert.equal(E.Save.valid(v),false);
});
check('V5 pending injury and replacement survive save without charging gold twice',s=>{
 s.daynight.isNight=true;s.daynight.time=125;s.rogue.coins=100;s.curses.knockout();let data=JSON.parse(JSON.stringify(E.Save.snapshot(s))),fresh=scene(data);E.Save.restore(fresh);assert.equal(fresh.curses.pending,'new');assert.equal(fresh.paused,true);assert.equal(fresh.rogue.coins,90);fresh.rogue.choose(0);assert.equal(fresh.curses.pending,null);assert.equal(fresh.rogue.coins,90);
 s.curses.pending=null;s.curses.active=['damage','speed','gold'];s.rogue.choices=[];s.curses.knockout();s.rogue.choose(1);assert.equal(s.curses.pending,'swap');data=JSON.parse(JSON.stringify(E.Save.snapshot(s)));assert.ok(E.Save.valid(data));fresh=scene(data);E.Save.restore(fresh);assert.equal(fresh.curses.pending,'swap');assert.equal(fresh.rogue.choices.length,3);fresh.rogue.choose(2);assert.equal(fresh.curses.active.length,3);assert.equal(fresh.curses.pending,null);
});
v4bCases({check,scene,E,context,vm,locate,clear});
nightSimulation({check,E,locate});
for(let [name,expression]of [...v3Cases.filter(([,expression])=>!expression.includes('document.')&&!expression.includes('tintTopLeft')),...v4Cases]){context.emberwild=scene();assert.equal(vm.runInContext(expression,context),true,name);checks.push('Browser-case logic: '+name);}
writeFileSync('validation/v4-logic-results.json',JSON.stringify({passed:checks.length,checks,scope:'Actual gameplay classes with Phaser and DOM doubles; not browser/input/render evidence'},null,2)+'\n');
console.log('V4 LOGIC '+checks.length+'/'+checks.length+' passed');
export {scene,E,context,locate};

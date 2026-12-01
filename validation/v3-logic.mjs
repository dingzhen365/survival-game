import vm from 'node:vm';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
// A deterministic scene double exercises rules without a DOM or graphics driver.
// Browser-only tint, DOM choice and rendered screenshot checks remain in browser.mjs.
function art(x=0,y=0){
 const target={x,y,body:{velocity:{x:0,y:0}},destroy(){this.destroyed=true;},setPosition(x,y){this.x=x;this.y=y;return this;},setVelocity(x,y){this.body.velocity={x,y};return this;}};
 return new Proxy(target,{get(t,k){return k in t?t[k]:(...args)=>{if(k==='setTint')t.tint=args[0];return target.proxy;};}});
}
function shape(x,y){let a=art(x,y);a.proxy=a;return a;}
const context={EW:{},Phaser:{Math:{Clamp:(n,a,b)=>Math.max(a,Math.min(b,n))}}};
vm.createContext(context);
context.EW.rng=seed=>{let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};};
context.EW.distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
for(let name of ['awakening','roguelike','farming','defenses','npcs','pets'])vm.runInContext(readFileSync('game/src/'+name+'.js','utf8'),context);
const E=context.EW,checks=[];
function scene(){
 let s={paused:false,ended:false,capture:false,add:{graphics:()=>shape(),image:(x,y)=>shape(x,y),star:(x,y)=>shape(x,y),text:(x,y)=>shape(x,y),circle:(x,y)=>shape(x,y)},hud:{render(){}},message(t){this.lastMessage=t;},floatText(){},daynight:{day:1,time:24,isNight:false},worldMap:{seed:82731,water:()=>false,structures:[]}};
 s.player={x:1200,y:1135,sprite:shape(1200,1135),keys:{D:{isDown:false},A:{isDown:false},W:{isDown:false},S:{isDown:false}},inv:{wood:50,stone:30,food:20},hurt:0,health:100};
 s.enemies={list:[],spawn(x,y){let e={x,y,hp:38,sprite:shape(x,y)};this.list.push(e);return e;},nearest(p,r){return this.list.find(e=>e.hp>0&&E.distance(p,e)<r);},hit(e,n){if(e.hp<=0)return;e.hp-=n;if(e.hp<=0)s.rogue.drop(e);}};
 s.rogue=new E.Roguelike(s);
 s.awakening=new E.Awakening(s);
 s.farming=new E.Farming(s);
 s.defenses=new E.Defenses(s);
 s.npcs=new E.NPCs(s);
 s.pets=new E.Pets(s);
 return s;
}
function check(name,fn){fn(scene());checks.push(name);}
check('Three waves grow and introduce swift and brute enemies on later nights',s=>{
 s.daynight.day=3;s.daynight.isNight=true;
 let counts=[];
 for(let time of [100,122,145]){s.daynight.time=time;s.rogue.update(0);counts.push(s.enemies.list.length);}
 assert.deepEqual(counts,[9,20,33]);assert.equal(s.rogue.wave,3);
 assert.ok(s.enemies.list.some(e=>e.kind==='swift'));assert.ok(s.enemies.list.some(e=>e.kind==='brute'));
});
check('Only night kills mint currency and drop collectible XP',s=>{
 let e=s.enemies.spawn(1200,1135);s.enemies.hit(e,100);assert.equal(s.rogue.coins,0);
 s.daynight.isNight=true;e=s.enemies.spawn(1200,1135);s.enemies.hit(e,100);
 assert.equal(s.rogue.coins,2);assert.equal(s.rogue.gems.length,1);
 s.rogue.collect(s.player,40);assert.equal(s.rogue.xp,3);assert.equal(s.rogue.gems.length,0);
});
check('XP pauses for three gifts and each selection applies and resumes',s=>{
 let r=s.rogue;r.xp=8;r.offer();assert.equal(r.choices.length,3);assert.ok(s.paused);
 r.choose(0);assert.equal(r.level,2);assert.equal(r.weapons.sword,1);assert.equal(r.xp,0);assert.equal(s.paused,false);
 r.xp=r.needed;r.offer();r.choose(1);assert.equal(r.weapons.sling,1);
 r.xp=r.needed;r.offer();r.choose(0);assert.equal(r.weapons.axe,2);
 r.xp=r.needed;r.offer();r.choose(1);assert.equal(r.maxHealth,125);
});
check('Night awakening has numeric buffs and dash cooldown restores at dawn',s=>{
 let a=s.awakening;assert.equal(a.speed,145);assert.equal(a.dash(),false);
 s.daynight.isNight=true;a.update(0);assert.equal(a.active,true);assert.equal(a.speed,195);assert.equal(a.attackDelay,.2);
 assert.ok(a.dash());a.update(.01);assert.equal(Math.hypot(s.player.sprite.body.velocity.x,s.player.sprite.body.velocity.y),650);
 assert.equal(a.dash(),false);a.update(3);assert.equal(a.cooldown,0);
 s.daynight.isNight=false;a.update(0);assert.equal(a.speed,145);assert.equal(a.attackDelay,.35);
});
check('Day crops require sowing and watering, grow three stages and yield exact food',s=>{
 let f=s.farming,p=f.create(1200,1100),food=s.player.inv.food;
 f.tend(p);assert.equal(s.player.inv.food,food-1);f.update(100);assert.equal(p.stage,0);
 f.tend(p);f.update(14);assert.equal(p.stage,1);s.daynight.isNight=true;f.update(99);assert.equal(p.stage,1);
 s.daynight.isNight=false;f.update(14);assert.equal(p.stage,2);f.tend(p);assert.equal(s.player.inv.food,food+2);
 let saved=f.snapshot();assert.equal(saved[0].planted,false);
});
check('Recruitment costs 10 20 30 40 50 gold and stops at five professions',s=>{
 s.rogue.coins=200;
 for(let day=1;day<=5;day++){s.daynight.day=day;s.npcs.arrive();let n=s.npcs.visitor;s.player.x=n.x;s.player.y=n.y;assert.ok(s.npcs.interact());}
 assert.equal(s.rogue.coins,50);assert.equal(s.npcs.people.length,5);assert.equal(new Set(s.npcs.people.map(n=>n.role)).size,5);
 s.daynight.day=6;s.npcs.arrive();assert.equal(s.npcs.visitor,null);
});
check('Artisan makes daily weapon while farmer plants waters and harvests',s=>{
 let n=s.npcs,a=n.create('Artisan',1200,1120,true),f=n.create('Farmer',1200,1120,true);
 n.work(a,0);n.work(a,4);assert.equal(a.actions,1);assert.equal(s.rogue.weapons.sword,1);
 n.work(f,0);n.work(f,4);s.farming.update(28);let food=s.player.inv.food;n.work(f,4);
 assert.equal(f.actions,3);assert.equal(s.player.inv.food,food+3);
});
check('Mage area attack archer ranged shot warrior weapon strike damage enemies',s=>{
 s.daynight.isNight=true;
 for(let role of ['Mage','Archer','Warrior']){
  let n=s.npcs.create(role,1400,1400,true),e=s.enemies.spawn(1430,1400);
  s.npcs.work(n,0);assert.ok(e.hp<38);assert.equal(n.actions,1);s.enemies.hit(e,200);
 }
});
check('Turrets pay upkeep, stop when unpaid, traps hurt and walls double health',s=>{
 let turret={x:1400,y:1400,type:'turret',hp:100,sprite:shape()},trap={x:1300,y:1300,type:'spikes'},wall={x:1200,y:1135,type:'wall',hp:100,sprite:shape()};
 s.worldMap.structures.push(turret,trap,wall);s.rogue.coins=2;s.defenses.maintain();assert.ok(turret.powered);assert.equal(s.rogue.coins,0);
 s.daynight.isNight=true;let e=s.enemies.spawn(1430,1400);s.defenses.update(.01);assert.equal(e.hp,14);
 s.defenses.maintain();assert.equal(turret.powered,false);let q=s.enemies.spawn(1300,1300);s.defenses.update(.5);assert.equal(q.hp,29);
 assert.ok(s.defenses.upgrade());assert.equal(wall.hp,200);assert.equal(s.player.inv.wood,45);
});
check('Seeded feeding tames one companion, following pet collects gems',s=>{
 let p=s.pets,a=p.animals[0];s.player.x=a.x;s.player.y=a.y;s.player.inv.food=50;
 for(let i=0;i<12&&!p.pet;i++)p.interact();assert.ok(p.pet);
 let old=p.pet.x;s.player.x+=120;p.update(.3);assert.ok(p.pet.x>old);
 let g={x:p.pet.x,y:p.pet.y,value:1,sprite:shape()};s.rogue.gems.push(g);p.update(0);assert.equal(s.rogue.xp,1);
 assert.equal(p.animals.filter(a=>a.tamed).length,1);
});
check('All systems serialize restore and serialize identically',s=>{
 s.rogue.coins=44;s.rogue.level=4;s.rogue.weapons.sling=2;
 s.farming.create(1300,1100);s.npcs.arrive();s.npcs.people.push(s.npcs.create('Mage',1200,1200,true));
 let fresh=scene();
 for(let key of ['rogue','farming','npcs','pets']){
  let data=JSON.parse(JSON.stringify(s[key].snapshot()));fresh[key].restore(data);
  assert.equal(JSON.stringify(fresh[key].snapshot()),JSON.stringify(data));
 }
});
check('Dawn provides kill gold and level report without auto-winning',s=>{
 s.rogue.wave=3;s.rogue.kills=12;s.rogue.earned=24;s.rogue.update(0);
 assert.match(s.rogue.summary,/12 kills/);assert.match(s.rogue.summary,/24 gold/);assert.equal(s.ended,false);
});
// Exercise the actual v2 -> v3 save adapter as well as each system's serializer.
context.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
context.EW.makeTextures=()=>{};
for(let name of ['player','enemies','crafting','hud','save','v3'])vm.runInContext(readFileSync('game/src/'+name+'.js','utf8'),context);
check('Extended Save adapter accepts old and new versions and preserves upgraded health',s=>{
 Object.assign(s.player,{health:120,hunger:70,nights:3,gathered:8,built:4,shadow:shape()});
 Object.assign(s.player.inv,{ember:3});
 s.daynight.fuel=70;s.daynight.draw=()=>{};
 s.audio={enabled:false};s.worldMap.nodes=[];
 s.cameras={main:{centerOn(){}}};
 s.rogue.maxHealth=125;s.rogue.coins=42;s.rogue.level=3;
 s.farming.create(1300,1100);s.npcs.arrive();
 let saved=E.Save.snapshot(s);
 assert.ok(E.Save.valid(saved));
 s.pendingSave=JSON.parse(JSON.stringify(saved));s.rogue.coins=0;
 E.Save.restore(s);
 assert.equal(JSON.stringify(E.Save.snapshot(s)),JSON.stringify(saved));
 let legacy=JSON.parse(JSON.stringify(saved));delete legacy.v3;legacy.player.health=100;
 assert.ok(E.Save.valid(legacy));
});
check('Upgrade keyboard handler consumes number key and leaves building selection empty',s=>{
 let callbacks=[];
 s.input={keyboard:{on(type,fn){callbacks.push(fn);}}};
 E.initV3(s);
 s.rogue.xp=8;s.rogue.offer();
 let event={code:'Digit1'};
 callbacks[0](event);
 assert.equal(event.emberUpgrade,true);assert.equal(s.rogue.level,2);assert.equal(s.paused,false);
});
writeFileSync('validation/v3-logic-results.json',JSON.stringify({passed:checks.length,checks,scope:'Deterministic rule tests with scene doubles; not browser or visual evidence'},null,2)+'\n');
console.log(JSON.stringify({passed:checks.length,checks},null,2));

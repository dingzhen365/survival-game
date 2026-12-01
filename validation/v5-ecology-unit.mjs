import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const chain=new Proxy({}, {get:(o,k)=>k==='destroy'?()=>{}:()=>chain});
const EW={recipes:{plot:{}},rng:()=>()=>.1,distance:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),Player:class{interact(){} attack(){}},Enemies:class{update(){} hit(){}},Curses:class{choose(){}},Kitchen:class{interact(){} update(){}},Armory:class{power(){return 20;}},DayNight:class{update(){}},HUD:class{render(){}},Save:{snapshot:()=>({v5:{}}),restore(){}},initV3(){},makeTextures(){},updateV3(){}};
const ctx=vm.createContext({EW});
for(const f of ['farming','pets','v5-crops'])vm.runInContext(fs.readFileSync('game/src/'+f+'.js','utf8'),ctx);
const s={add:{graphics:()=>chain,text:()=>chain,image:()=>chain},worldMap:{water:()=>false,seed:1},daynight:{day:1,isNight:false},player:{x:0,y:0,inv:{food:5}},message(){},rogue:{coins:10,collect(){}},npcs:{people:[]}};
s.farming=new EW.Farming(s);s.garden=new EW.SeedGarden(s);
for(const [crop,c]of Object.entries(EW.Crops)){
 s.garden.selected=crop;s.player.inv['seed_'+crop]=1;let p=s.farming.create(0,0);s.farming.tend(p);s.farming.tend(p);s.daynight.isNight=!c.night;s.farming.update(c.seconds*2);assert.equal(p.stage,0,crop+' wrong phase');s.daynight.isNight=!!c.night;s.farming.update(c.seconds*2);assert.equal(p.stage,2,crop+' matures');let before=s.player.inv[c.item]||0;s.farming.tend(p);assert.equal(s.player.inv[c.item],before+c.yield);assert.equal(s.player.inv['seed_'+crop],1);
}
let p=s.farming.create(1,2,{planted:true,crop:'mushroom',growth:11,stage:1,watered:true});let saved=s.farming.snapshot();s.farming.restore(saved);assert.equal(s.farming.plots.at(-1).crop,p.crop);assert.equal(s.farming.plots.at(-1).growth,11);
s.farming.plots=[];s.daynight.isNight=false;s.garden.selected='wheat';s.npcs.people=[{role:'Farmer',x:0,y:0}];assert.ok(s.garden.trade());assert.equal(s.rogue.coins,8);assert.equal(s.player.inv.seed_wheat,3);
let spot=s.garden.spots.find(p=>p.crop==='mushroom');Object.assign(s.player,{x:spot.x,y:spot.y});assert.equal(s.garden.forage(),false);s.daynight.isNight=true;assert.equal(s.garden.forage(),true);assert.equal(s.garden.forage(),false);
console.log('PASS six crop growth phases, yields, returned seeds, plot restoration, Farmer trade and nocturnal spores');

vm.runInContext(fs.readFileSync('game/src/v5-companions.js','utf8'),ctx);
s.floatText=()=>{};s.enemies={list:[],nearest:()=>null,hit:(e,n)=>e.hp-=n};s.player.sprite={body:{velocity:{x:0,y:0}}};s.player.damage=()=>{};s.repair={hammer:false};s.pets=new EW.Pets(s);
for(const [kind,d]of Object.entries(EW.Companions)){
 s.pets.animals=[];s.pets.pet=null;let a=s.pets.create(0,0,0,{kind});Object.assign(s.player,{x:0,y:0});s.player.inv[d.cost]=d.amount;assert.ok(s.pets.interact());assert.equal(a.tamed,true,kind+' tames');assert.equal(s.player.inv[d.cost],0);
}
s.pets.animals=[];for(let kind of ['rabbit','dog','cat'])s.pets.create(0,0,s.pets.animals.length,{kind});s.player.inv.food=2;s.player.inv.meat=2;s.player.inv.cooked=1;s.pets.interact();s.pets.interact();s.pets.interact();assert.equal(s.pets.companions.length,2);assert.equal(s.player.inv.cooked,1);
let savedPets=s.pets.snapshot();s.pets.restore(savedPets);assert.equal(s.pets.companions.length,2);assert.ok(s.pets.animals.some(a=>a.kind==='crow'));let count=s.pets.animals.length;s.pets.restore(s.pets.snapshot());assert.equal(s.pets.animals.length,count);
s.pets.animals=[];let dog=s.pets.create(0,0,0,{kind:'dog',tamed:true});let enemy={x:20,y:0,hp:30};s.enemies.nearest=()=>enemy;s.pets.update(1);assert.equal(enemy.hp,22);assert.equal(enemy.petTarget,dog);
s.pets.animals=[];s.pets.create(0,0,0,{kind:'cat',tamed:true,clock:24});let coins=s.rogue.coins,parts=s.player.inv.parts||0;s.pets.update(24);assert.ok(s.rogue.coins>coins||(s.player.inv.parts||0)>parts);
s.pets.animals=[];s.pets.create(0,0,0,{kind:'deer',hp:12});let meat=s.player.inv.meat||0;s.pets.hunt();assert.equal(s.player.inv.meat,meat+6);
console.log('PASS four pet costs, two companion cap, species save migration, dog attack/taunt, cat treasure and deer meat');

vm.runInContext(fs.readFileSync('game/src/v5-territories.js','utf8'),ctx);
function sprite(x,y){return {x,y,active:true,setTexture(){return this;},setOrigin(){return this;},setPosition(x,y){this.x=x;this.y=y;return this;},setScale(){return this;},setVelocity(x,y=x){this.vx=x;this.vy=y;return this;},setFlipX(){return this;},setDepth(){return this;},setTint(){return this;},destroy(){this.active=false;}};}
s.enemies={list:[],spawn(x,y){let e={x,y,sprite:sprite(x,y),shadow:sprite(x,y)};this.list.push(e);return e;}};s.daynight={day:1,time:30,isNight:false};s.player.inv.wood=0;s.player.inv.parts=0;s.player.damage=()=>{s.bitten=true;};s.territories=new EW.Territories(s);let n=s.territories.nests[0];assert.equal(s.territories.units.length,3);
Object.assign(s.player,{x:n.x+190,y:n.y});s.territories.update(.1);assert.equal(s.territories.units[0].mode,'alert');Object.assign(s.player,{x:n.x+50,y:n.y});s.territories.update(.1);assert.ok(s.territories.units.every(e=>e.mode==='attack'));s.player.x=n.x+400;s.territories.update(.1);assert.ok(s.territories.units.every(e=>e.mode==='return'));
let oldCoins=s.rogue.coins;for(let e of s.territories.units)s.territories.hit(e,100);assert.equal(s.rogue.coins,oldCoins);assert.equal(n.emptyDay,1);s.daynight.day=2;s.territories.update(0);assert.equal(s.territories.units.filter(e=>e.hp>0).length,0);s.daynight.day=3;s.territories.update(0);assert.equal(s.territories.units.filter(e=>e.hp>0).length,1);
let terr=s.territories.snapshot();s.territories.restore(terr);assert.equal(s.territories.units.filter(e=>e.hp>0).length,1);n=s.territories.nests[0];Object.assign(s.player,{x:n.x,y:n.y});for(let j=0;j<4;j++)s.territories.dismantle();assert.equal(n.broken,true);assert.equal(s.territories.units.length,3);assert.equal(s.player.inv.wood,8);let total=s.territories.units.length;s.daynight.day=8;s.territories.update(13);s.territories.update(1);assert.equal(s.territories.units.length,total);assert.ok(s.territories.units.every(e=>e.hp<=0));
console.log('PASS wolf warning/attack/leash, no night currency, two-day regeneration, nest save and dismantling alarm/removal');

vm.runInContext(fs.readFileSync('game/src/v5-pantry.js','utf8'),ctx);
s.repair={nearBench:()=>true,afford:c=>Object.entries(c).every(([k,n])=>(s.player.inv[k]||0)>=n),pay:c=>{for(let[k,n]of Object.entries(c))s.player.inv[k]-=n;}};s.hud={render(){}};s.audio={play(){}};s.cards={stats:{armor:0,damage:0}};s.rogue.maxHealth=100;s.pantry=new EW.Pantry(s);s.player.inv={food:5,wheat:2,mushroom:2,pepper:2,meat:2};
for(let id of ['meal','bread','soup','roast','meat']){let o={};s.pantry.selected=id;let d=EW.Dishes[id];let before=Object.fromEntries(Object.keys(d.cost).map(k=>[k,s.player.inv[k]]));s.pantry.cook(o);assert.equal(o.cook,4);assert.equal(o.dish,id);for(let[k,n]of Object.entries(d.cost))assert.equal(s.player.inv[k],before[k]-n);o.ready=true;o.cook=0;let count=s.player.inv[d.item]||0;s.pantry.cook(o);assert.equal(s.player.inv[d.item],count+1);}
s.player.hunger=10;s.player.health=20;s.pantry.eat();assert.equal(s.player.hunger,55);assert.equal(s.pantry.buff.damage,.15);s.pantry.eat();assert.equal(s.pantry.buff.damage,.15);s.player.hunger=10;s.pantry.eat();assert.equal(s.player.hunger,80);assert.equal(s.player.health,40);
s.player.inv.hide=3;s.player.inv.fang=1;s.player.inv.parts=2;s.pantry.craft('armor');s.pantry.craft('armor');assert.equal(s.cards.stats.armor,1);s.pantry.craft('fang');assert.equal(s.cards.stats.damage,.05);assert.equal(s.player.inv.fang,0);
console.log('PASS ingredient cooking costs/outputs, meals and strongest nonstacking food buff, hide armor and fang honing');
vm.runInContext(fs.readFileSync('game/src/v5-balance.js','utf8'),ctx);
s.player.nights=0;s.curses={deaths:0};s.daynight.day=1;assert.equal(EW.openingWaveCount(s,1,5),4);assert.equal(EW.openingWaveCount(s,2,7),7);assert.equal(EW.openingWaveCount(s,3,9),9);s.daynight.day=2;assert.equal(EW.openingWaveCount(s,1,7),7);s.daynight.day=3;assert.equal(EW.openingWaveCount(s,1,9),9);s.daynight.day=1;s.curses.deaths=1;assert.equal(EW.openingWaveCount(s,1,5),5);
console.log('PASS first-night wave 1 is four; later waves/nights and injury replays unchanged');

s.pets.animals=[];s.pets.coins=[{x:120,y:0,value:1,taken:false}];s.player.x=0;s.player.y=0;s.enemies.nearest=()=>null;s.pets.create(0,0,0,{kind:'crow',tamed:true});let goldBefore=s.rogue.coins;s.pets.update(.01);assert.equal(s.rogue.coins,goldBefore+1);s.pets.update(.01);assert.equal(s.rogue.coins,goldBefore+1);assert.equal(s.pets.snapshot().coins[0].taken,true);
console.log('PASS crow collects distant ground gold exactly once with persistent depletion');

import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const chain=new Proxy({}, {get:(o,k)=>k==='destroy'?()=>{}:()=>chain});
const EW={recipes:{plot:{}},rng:()=>()=>.1,distance:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),Player:class{interact(){} attack(){}},Enemies:class{update(){}},DayNight:class{update(){}},HUD:class{render(){}},Save:{snapshot:()=>({v5:{}}),restore(){}},initV3(){},makeTextures(){},updateV3(){}};
const ctx=vm.createContext({EW});
for(const f of ['farming','pets','v5-crops'])vm.runInContext(fs.readFileSync('game/src/'+f+'.js','utf8'),ctx);
const s={add:{graphics:()=>chain,text:()=>chain,image:()=>chain},worldMap:{water:()=>false,seed:1},daynight:{day:1,isNight:false},player:{x:0,y:0,inv:{food:5}},message(){},rogue:{coins:10,collect(){}},npcs:{people:[]}};
s.farming=new EW.Farming(s);s.garden=new EW.SeedGarden(s);
for(const [crop,c]of Object.entries(EW.Crops)){
 s.garden.selected=crop;s.player.inv['seed_'+crop]=1;let p=s.farming.create(0,0);s.farming.tend(p);s.farming.tend(p);s.daynight.isNight=!c.night;s.farming.update(c.seconds*2);assert.equal(p.stage,0,crop+' wrong phase');s.daynight.isNight=!!c.night;s.farming.update(c.seconds*2);assert.equal(p.stage,2,crop+' matures');let before=s.player.inv[c.item]||0;s.farming.tend(p);assert.equal(s.player.inv[c.item],before+c.yield);assert.equal(s.player.inv['seed_'+crop],1);
}
let p=s.farming.create(1,2,{planted:true,crop:'mushroom',growth:11,stage:1,watered:true});let saved=s.farming.snapshot();s.farming.restore(saved);assert.equal(s.farming.plots.at(-1).crop,p.crop);assert.equal(s.farming.plots.at(-1).growth,11);
s.daynight.isNight=false;s.garden.selected='wheat';s.npcs.people=[{role:'Farmer',x:0,y:0}];assert.ok(s.garden.trade());assert.equal(s.rogue.coins,8);assert.equal(s.player.inv.seed_wheat,3);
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

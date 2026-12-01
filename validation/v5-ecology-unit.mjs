import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const chain=new Proxy({}, {get:(o,k)=>k==='destroy'?()=>{}:()=>chain});
const EW={recipes:{plot:{}},rng:()=>()=>.1,distance:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),Player:class{interact(){}},DayNight:class{update(){}},HUD:class{render(){}},Save:{snapshot:()=>({v5:{}}),restore(){}},initV3(){},makeTextures(){},updateV3(){}};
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

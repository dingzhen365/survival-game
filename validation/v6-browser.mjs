import {probeWater} from './v6b-water-probe.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {connect} from './v5-cdp.mjs';
const c=await connect(),checks=[];
async function check(name,code){assert.ok(await c.js(code),name);checks.push(name);console.log('PASS '+name);}
async function pointer(selector){
 const point=await c.js(`(()=>{let b=document.querySelector(${JSON.stringify(selector)});if(!b)return null;b.scrollIntoView({block:'center'});let r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
 assert.ok(point,selector);
 await c.call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});
 await c.call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});
}
async function pressE(){await c.js('emberwild.player.cooldown=0');await c.press('KeyE','e');}
async function fixture(code){await c.js(`(()=>{const s=emberwild;${code};s.hud.render(true);})()`);}
async function clean(x,y){await fixture(`s.player.sprite.setPosition(${x},${y});for(let n of s.worldMap.nodes)if(EW.distance(n,s.player)<120){n.dead=true;n.sprite.setVisible(false);n.block?.disableBody(true,true);}for(let n of [...s.flora.plants,...s.flora.frogs,...s.garden.spots])if(EW.distance(n,s.player)<100)n.day=s.daynight.day;s.enemies.list=[];`);}
try{
 await c.load('?shot=cover');
 await check('new world is 3840×3360, zoom 0.88 and has 59 ore / 8 crystal / 16 coal',`(()=>{let s=emberwild;return s.worldMap.width===3840&&s.worldMap.height===3360&&s.cameras.main.zoom===.88&&s.worldMap.nodes.filter(n=>n.type==='ore').length===59&&s.worldMap.nodes.filter(n=>n.type==='crystal').length===8&&s.worldMap.nodes.filter(n=>n.type==='coal').length===16;})()`);
 await check('two or three seeded lakes are actual water; birds, frogs and butterflies are present',`(()=>{let s=emberwild;return s.worldMap.lakes.length>=2&&s.worldMap.lakes.length<=3&&s.worldMap.lakes.every(l=>s.worldMap.water(l.x,l.y))&&new Set(s.flora.birds.map(b=>b.kind)).size===3&&s.flora.frogs.length>=6&&s.flora.butterflies.length>0;})()`);
 await fixture(`window.nest=s.poi.spiders[0];s.player.sprite.setPosition(nest.x,nest.y);`);
 await pressE();
 await check('real E harvests spider silk and alarms the nest','emberwild.player.inv.silk===2&&nest.hp===2&&nest.alert>0');
 await fixture(`s.player.sprite.setPosition(1100,1015);Object.assign(s.player.inv,{wood:2});`);
 await c.press('KeyJ','j');await pointer('[data-v6="rod:craft"]');
 await check('real J journal button crafts rod for 2 wood + 1 silk','emberwild.player.inv.rod===1&&emberwild.player.inv.wood===0&&emberwild.player.inv.silk===1');
 await pointer('[data-v6="close"]');
 let shore=await c.js('(()=>{let l=emberwild.worldMap.lakes[0];return {x:l.x+l.rx+20,y:l.y};})()');
 await clean(shore.x,shore.y);await fixture('s.player.hunger=50;');await pressE();
 await pointer('[data-v6="fish:drink"]');await check('shore E menu drinks raw water for ten hunger','emberwild.player.hunger===60');
 await pointer('[data-v6="fish:fill"]');await check('shore button fills raw water for kitchen','emberwild.player.inv.rawWater===1');
 await pointer('[data-v6="fish:cast"]');
 await check('real cast creates line and waiting state','!!emberwild.fishing.cast&&emberwild.fishing.cast.time===0');
 await pressE();await check('early real E does not award a fish','!!emberwild.fishing.cast');
 await fixture('s.fishing.update(s.fishing.cast.bite+.01);window.catchBefore=JSON.stringify(s.player.inv);window.coinBefore=s.rogue.coins;');
 await pressE();await check('BITE then real E reels a seeded blind-box reward','!emberwild.fishing.cast&&(JSON.stringify(emberwild.player.inv)!==catchBefore||emberwild.rogue.coins>coinBefore)');
 await c.load('?shot=cover');await clean(1800,2200);
 await fixture(`window.worker=s.npcs.create('Artisan',1820,2200,true);s.npcs.people.push(worker);s.kitchen.chest.storage={food:0};s.npcs.work(worker,60);`);
 await check('worker stops without chest food and shows hungry flag','worker.hungry&&!(emberwild.kitchen.chest.coins>0)');
 await pressE();await pointer('[data-v6="labor:fish"]');
 await check('real NPC E menu switches task independently of profession','worker.role==="Artisan"&&worker.task==="fish"');
 await pointer('[data-v6="close"]');await fixture('s.kitchen.chest.storage.food=1;s.npcs.work(worker,.1);');
 await check('worker eats exactly one food and resumes on same day','!worker.hungry&&worker.fedDay===emberwild.daynight.day&&emberwild.kitchen.chest.storage.food===0');
 await fixture('let t=s.labor.destination(worker);worker.x=t.x;worker.y=t.y;s.npcs.work(worker,30);s.npcs.work(worker,30);s.npcs.work(worker,30);');
 await check('NPC fishing delivers fish and daily gold cap to chest','emberwild.kitchen.chest.storage.food===9&&emberwild.kitchen.chest.coins===2&&worker.income===2');
 await fixture('s.daynight.day++;s.kitchen.chest.storage.food=0;s.npcs.work(worker,60);');
 await check('new day without food stops production again','worker.hungry&&worker.income===0');
 await c.load('?shot=cover');
 for(let [kind,item,amount]of [['material','wood',5],['tool','axeUpgrade',1],['gem','gem_green',1],['pet','petDog',1]]){
  await fixture(`window.m=s.town.merchants.find(m=>m.kind==='${kind}');s.player.sprite.setPosition(m.x,m.y+15);s.rogue.coins=100;window.before=s.player.inv['${item}']||0;`);
  await pressE();await pointer(`[data-v6="buy:${item}"]`);
  await check(kind+' trader purchase through real E and pointer',`(()=>{let s=emberwild;return s.rogue.coins===100-EW.Traders['${kind}'].stock['${item}'].price&&(${kind==='tool'?'s.town.axeLevel===1':kind==='pet'?'s.pets.companions.some(a=>a.kind===\'dog\')':`s.player.inv['${item}']===before+${amount}`});})()`);
  await pointer('[data-v6="close"]');
 }
 await fixture(`let m=s.town.merchants.find(m=>m.kind==='gem');s.player.sprite.setPosition(m.x,m.y+15);s.player.inv.goldFeather=1;window.gold=s.rogue.coins;`);
 await pressE();await pointer('[data-v6="sell:goldFeather"]');await check('gold feather sells for ten at gem trader','emberwild.player.inv.goldFeather===0&&emberwild.rogue.coins===gold+10');await pointer('[data-v6="close"]');
 await c.load('?shot=cover');
 for(let type of ['coal','crystal']){
  await fixture(`window.mineral=s.worldMap.nodes.find(n=>n.type==='${type}');s.player.sprite.setPosition(mineral.x,mineral.y+15);`);
  for(let i=0;i<(type==='coal'?4:6);i++)await pressE();
  await check(type+' harvested through real E',`emberwild.player.inv.${type}>0&&mineral.dead`);
 }
 await clean(1800,2200);await fixture(`window.furnace=s.worldMap.addStructure('furnace',1800,2200);Object.assign(s.player.inv,{ore:1,coal:1});`);await pressE();
 await check('real E furnace consumes ore and coal','furnace.smelting===4&&emberwild.player.inv.ore===0&&emberwild.player.inv.coal===0');
 await fixture('s.minerals.update(4);');await pressE();await check('real E collects finished gold ingot','emberwild.player.inv.ingot===1&&!furnace.readyIngot');
 await c.press('KeyJ','j');await pointer('[data-v6="forge:sell"]');await check('journal ingot exchange yields five gold','emberwild.player.inv.ingot===0&&emberwild.rogue.coins===5');await pointer('[data-v6="close"]');
 await fixture('s.player.sprite.setPosition(1100,1015);s.player.inv.gem_green=1;');await c.press('KeyJ','j');await pointer('[data-v6="enchant:axe:green"]');
 await check('real gem slot button consumes green gem and equips leech','emberwild.minerals.enchants.axe==="green"&&emberwild.player.inv.gem_green===0');await pointer('[data-v6="close"]');
 await fixture('s.player.health=40;window.target=s.enemies.spawn(1800,2200);target.hp=100;s.enemies.weaponHit(target,20,"axe");');
 await check('equipped leech changes actual hit and player health','target.hp===80&&emberwild.player.health===42');
 await c.load('?shot=cover');await clean(1800,2200);await fixture(`window.kitchen=s.worldMap.addStructure('kitchen',1800,2200);Object.assign(s.player.inv,{rawWater:1,coal:1});`);
 await probeWater(c,pointer,pressE);await check('water recipe uses coal to cook in two seconds','kitchen.dish==="water"&&kitchen.cook===2&&emberwild.player.inv.rawWater===0&&emberwild.player.inv.coal===0');
 await fixture('s.kitchen.update(2);');await pressE();await fixture('s.player.hunger=50;s.player.health=50;');await c.press('KeyQ','q');
 await check('real Q drinks boiled water for 25 hunger and five HP','emberwild.player.hunger===75&&emberwild.player.health===55');
 for(let [kind,key,count]of [['apple','food',4],['grass','fiber',2],['flower','petal',2],['mushroom','seed_mushroom',2]]){
  await c.load('?shot=cover');
  await fixture(`window.plant=s.flora.plants.find(p=>p.kind==='${kind}');s.player.sprite.setPosition(plant.x,plant.y);s.daynight.isNight=${kind==='mushroom'};window.before=s.player.inv['${key}']||0;`);
  await pressE();await check(kind+' real E harvest',`emberwild.player.inv['${key}']===before+${count}&&plant.day===emberwild.daynight.day`);
 }
 await c.load('?shot=cover');await fixture('window.frog=s.flora.frogs[0];s.player.sprite.setPosition(frog.x,frog.y);window.food=s.player.inv.food;');await pressE();
 await check('real E catches shore frog','frog.day===emberwild.daynight.day&&emberwild.player.inv.food===food+3');
 await c.load('?shot=cover');await fixture('window.poi=s.poi.points[0];s.player.sprite.setPosition(poi.x,poi.y);window.food=s.player.inv.food;');await pressE();
 await check('real E searches seeded marked camp once','poi.used&&emberwild.player.inv.food===food+6');await pressE();await check('depleted camp does not duplicate supplies','emberwild.player.inv.food===food+6');
 await c.load('?shot=cover');await clean(3300,2700);await fixture(`Object.assign(s.player.inv,{wood:100,stone:100});s.crafting.select('wall');s.cameras.main.stopFollow();s.cameras.main.centerOn(s.player.x,s.player.y);`);await c.wait(100);await fixture(`s.input.activePointer.x=720;s.input.activePointer.y=360;s.crafting.position();window.newSpot={x:s.crafting.x,y:s.crafting.y,valid:s.crafting.valid};`);
 await check('crafting validates expanded area beyond old border','newSpot.x>2560&&newSpot.valid');
 await c.call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,x:720,y:360});await c.call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,x:720,y:360});
 await check('real pointer places wall in new map area','emberwild.worldMap.structures.some(o=>o.type==="wall"&&o.x>2560)');
 await c.press('KeyS','s');await c.load();await pointer('[data-action="continue"]');
 await check('expanded-position save and structure restore','emberwild.player.x>2560&&emberwild.worldMap.width===3840&&emberwild.worldMap.structures.some(o=>o.type==="wall"&&o.x>2560)');
 await c.js('localStorage.clear()');await c.load();let seed=await c.js('emberwild.worldMap.seed');await c.js('localStorage.clear()');await c.load();
 await check('two actual fresh new games roll different seeds','emberwild.worldMap.seed!=='+seed);
 await c.load('?shot=cover');await fixture(`let v=EW.Save.snapshot(s);delete v.v6;v.player.x=1200;v.player.y=1135;v.nodes=v.nodes.filter(n=>n.x<=2560&&n.y<=2240);v.structures=v.structures.filter(n=>n.x<=2560&&n.y<=2240);v.v3.pets.animals=v.v3.pets.animals.filter(a=>a.x<=2560&&a.y<=2240);v.v4.structures=v.v4.structures.filter(a=>a.x<=2560&&a.y<=2240);v.v4.furniture=v.v4.furniture.filter(a=>a.x<=2560&&a.y<=2240);localStorage.setItem(EW.Save.key,JSON.stringify(v));`);await c.load();await pointer('[data-action="continue"]');
 await check('legacy save remains on old dimensions after Continue','emberwild.worldMap.width===2560&&emberwild.worldMap.height===2240&&emberwild.worldMap.seed===82731');
 for(let mode of ['cover','night','build','pack','homestead','awakening','lake','market','wilds','relic']){await c.load('?shot='+mode);await check('capture route '+mode+' ready','gameReady&&emberwild.worldMap.seed===82731');}
 assert.equal(c.errors.length,0,JSON.stringify(c.errors));
 assert.deepEqual(c.requests.filter(url=>/^https?:/.test(url)&&!url.startsWith('http://127.0.0.1:8080/')),[],'No external HTTP requests');
 writeFileSync('validation/v6-browser-results.json',JSON.stringify({status:'passed',passed:checks.length,total:checks.length,checks},null,2)+'\n');
 console.log('V6 BROWSER '+checks.length+'/'+checks.length+' passed');
}catch(error){writeFileSync('validation/v6-browser-results.json',JSON.stringify({status:'failed',passed:checks.length,checks,error:String(error.stack)},null,2)+'\n');throw error;}
finally{c.close();}

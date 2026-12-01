import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {connect} from './v5-cdp.mjs';
const c=await connect(),checks=[];
mkdirSync('validation/ecology-shots',{recursive:true});
async function check(name,code){assert.ok(await c.js(code),name);checks.push(name);console.log('PASS '+name);}
async function shot(name){await c.wait(80);let {data}=await c.call('Page.captureScreenshot',{format:'jpeg',quality:80,captureBeyondViewport:false});let bytes=Buffer.from(data,'base64');assert.ok(bytes.length<=262144);writeFileSync('validation/ecology-shots/'+name+'.jpg',bytes);}
async function pointer(selector){
 const point=await c.js(`(()=>{let b=document.querySelector(${JSON.stringify(selector)});if(!b)return null;b.scrollIntoView({block:'center'});let r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);assert.ok(point,selector);
 await c.call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});
 await c.call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});
}
try{
 await c.load('?shot=cover');
 await c.js(`(()=>{let s=emberwild;window.fields=[];for(let [id,d]of Object.entries(EW.Crops)){let p=s.farming.create(1100+fields.length*65,1500,{crop:id,planted:true,watered:true});fields.push(p);s.daynight.isNight=!!d.night;s.farming.update(d.seconds*2);if(p.stage!==2)throw Error(id+' failed growth');}s.daynight.isNight=false;s.player.sprite.setPosition(1260,1550);s.cameras.main.stopFollow();s.cameras.main.centerOn(1260,1500);s.hud.render(true);})()`);
 await check('six distinct species reach ripe stage with correct clock','fields.length===6&&new Set(fields.map(p=>p.crop)).size===6&&fields.every(p=>p.stage===2)');await shot('01-six-crops');
 await c.load('?shot=cover');
 await c.js('(()=>{let s=emberwild;window.crop=s.farming.create(1400,1500);s.player.sprite.setPosition(1400,1530);s.player.inv.seed_carrot=1;s.player.cooldown=0;})()');
 await c.press('KeyC','c');await c.press('KeyE','e');
 await check('real C chooses carrot and E pays one carrot seed','crop.crop==="carrot"&&crop.planted&&emberwild.player.inv.seed_carrot===0');
 await c.js('emberwild.player.cooldown=0');await c.press('KeyE','e');await c.js('emberwild.farming.update(40);emberwild.player.cooldown=0;window.food=emberwild.player.inv.food');await c.press('KeyE','e');
 await check('real E harvest returns five food and same seed','!crop.planted&&emberwild.player.inv.food===food+5&&emberwild.player.inv.seed_carrot===1');
 for(let kind of ['rabbit','dog','cat','crow']){
  await c.load('?shot=cover');await c.js(`(()=>{let s=emberwild,a=s.pets.animals.find(a=>a.kind==='${kind}'),d=EW.Companions['${kind}'];s.player.inv[d.cost]=20;s.player.sprite.setPosition(a.x,a.y+15);s.player.cooldown=0;})()`);
  for(let n=0;n<10&&!await c.js('emberwild.pets.companions.length');n++){await c.js('emberwild.player.cooldown=0');await c.press('KeyE','e');}
  await check(kind+' tames through real E',`emberwild.pets.companions.some(a=>a.kind==='${kind}')`);
 }
 await c.js('(()=>{let s=emberwild;for(let kind of ["dog","cat"]){let a=s.pets.animals.find(a=>a.kind===kind);s.player.sprite.setPosition(a.x,a.y);s.player.cooldown=0;let d=EW.Companions[kind];s.player.inv[d.cost]=10;s.pets.interact();}s.hud.render(true);})()');
 await check('two companion cap rejects third species','emberwild.pets.companions.length===2&&emberwild.pets.animals.find(a=>a.kind==="cat").tamed===false');await shot('02-companion-pair');
 await c.load('?shot=cover');await c.js('(()=>{let s=emberwild;window.oven=s.worldMap.addStructure("kitchen",1800,1800);s.player.sprite.setPosition(1800,1825);s.cameras.main.stopFollow();s.cameras.main.centerOn(1800,1800);s.player.inv.wheat=1;s.player.cooldown=0;s.hud.render(true);})()');
 await pointer('[data-dish="bread"]');await c.press('KeyE','e');
 await check('real recipe button and E start wheat bread','oven.dish==="bread"&&oven.cook===4&&emberwild.player.inv.wheat===0');
 await c.js('emberwild.kitchen.update(4);emberwild.player.cooldown=0');await c.press('KeyE','e');
 await check('real E collects bread','emberwild.player.inv.bread===1&&!oven.ready');
 await c.js('emberwild.player.hunger=10;emberwild.player.health=50');await c.press('KeyQ','q');
 await check('real Q eats bread for 70 hunger and 20 HP','emberwild.player.hunger===80&&emberwild.player.health===70');await shot('03-ingredient-kitchen');
 await c.load('?shot=cover');await c.js('(()=>{let s=emberwild;window.den=s.territories.nests[0];s.player.sprite.setPosition(den.x+190,den.y);s.territories.update(0);s.cameras.main.stopFollow();s.cameras.main.centerOn(den.x,den.y);s.hud.render(true);})()');
 await check('outer tracks warn without attacking','emberwild.territories.units.every(e=>e.mode==="alert")');await shot('04-wolf-tracks');
 await c.js('emberwild.player.sprite.setPosition(den.x+50,den.y);emberwild.territories.update(0)');await check('inner territory triggers whole pack','emberwild.territories.units.every(e=>e.mode==="attack")');
 await c.js('emberwild.player.sprite.setPosition(den.x+400,den.y);emberwild.territories.update(0)');await check('leaving territory sends whole pack home','emberwild.territories.units.every(e=>e.mode==="return")');
 await c.js('(()=>{let s=emberwild,w=s.territories.units[0];s.player.sprite.setPosition(w.x-45,w.y);s.player.cooldown=0;window.wolfHP=w.hp;window.wolf=w;})()');await c.press('Space',' ');await check('real SPACE hits wolf through weapon system','wolf.hp<wolfHP');
 await c.js('emberwild.player.sprite.setPosition(den.x,den.y);emberwild.player.cooldown=0');await c.press('KeyE','e');await check('real E dismantling calls two guards','den.hp===60&&den.provoked&&emberwild.territories.units.length===5');
 await c.js('(()=>{let s=emberwild;s.rogue.level=4;s.rogue.xp=43;s.rogue.offer();window.expected=EW.Save.snapshot(s);})()');await c.press('KeyS','s');await c.load();await pointer('[data-action="continue"]');
 await check('Continue displays same pending gift IDs and all den state',`(()=>{let s=emberwild,v=EW.Save.read();return s.rogue.choices.map(c=>c.id).join()===v.v5.gifts.join()&&s.rogue.xp===43&&s.rogue.level===4&&s.territories.nests[0].hp===60&&s.territories.units.length===5&&document.querySelectorAll('[data-upgrade]').length===3;})()`);
 await pointer('[data-upgrade="0"]');await check('moving daylight gift accepts real pointer-down','emberwild.rogue.level===5&&!emberwild.rogue.choices.length&&!emberwild.paused');
 assert.equal(c.errors.length,0,'browser exceptions');assert.ok(c.requests.every(u=>u.startsWith('http://127.0.0.1:8080/')||u.startsWith('data:')),'external requests');
}catch(error){process.exitCode=1;console.error(error);}
finally{writeFileSync('validation/v5-ecology-browser-results.json',JSON.stringify({status:process.exitCode?'failed':'passed',checks,errors:c.errors},null,2)+'\n');c.close();}

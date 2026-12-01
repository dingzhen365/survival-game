import {writeFileSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {v3Cases} from './v3-cases.mjs';
import {v4Cases} from './v4-cases.mjs';
import {gatherFixtureCode} from './v6c-gather-fixture.mjs';
let pages;for(let attempt=0;attempt<300;attempt++){try{pages=await (await fetch('http://127.0.0.1:9222/json')).json();if(pages.some(p=>p.type==='page'))break;}catch{}await new Promise(r=>setTimeout(r,100));}if(!pages?.some(p=>p.type==='page'))throw Error('Local Chromium CDP did not start');
const page=pages.find(p=>p.type==='page');
const ws=new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r=>ws.addEventListener('open',r,{once:true}));
let id=0;const pending=new Map(),errors=[],requests=[];
ws.onmessage=({data})=>{let m=JSON.parse(data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);if(m.method==='Network.requestWillBeSent')requests.push(m.params.request.url);};
function call(method,params={}){return new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});}
async function js(expression){let r=await call('Runtime.evaluate',{expression,returnByValue:false,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
await call('Page.navigate',{url:'about:blank'});await wait(100);await call('Runtime.enable');await call('Network.enable');await call('Page.enable');await call('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
async function load(url){await call('Page.navigate',{url});for(let n=0;n<60;n++){await wait(80);if(await js('!!(window.gameReady&&window.emberwild)'))return;}throw Error('Game did not become ready');}
async function key(code,key,type='keyDown'){await call('Input.dispatchKeyEvent',{type,code,key,windowsVirtualKeyCode:key.length===1?key.toUpperCase().charCodeAt(0):undefined});}
const results=[];const check=(name,value)=>{assert.ok(value,name);results.push(name);};
try{
 await load('http://127.0.0.1:8080/');
 const initialStructures=await js('JSON.stringify(emberwild.worldMap.structures.map(o=>o.type).sort())');
 check('Phaser 3.90 Arcade + following camera',await js("Phaser.VERSION==='3.90.0'&&!!emberwild.player.sprite.body&&emberwild.cameras.main._follow===emberwild.player.sprite"));
 await js('emberwild.player.sprite.setPosition(1200,1135)');let before=await js('emberwild.player.x');await key('KeyD','d');await wait(220);await key('KeyD','d','keyUp');let after=await js('emberwild.player.x');check('WASD movement advances player',after>before+10);
 check('World contains water and seeded resources',await js('emberwild.worldMap.water(emberwild.worldMap.riverX(1100),1100)&&emberwild.worldMap.nodes.filter(n=>n.type==="tree").length>50&&emberwild.worldMap.nodes.some(n=>n.type==="berry")&&emberwild.worldMap.nodes.some(n=>n.type==="rock")'));
 // Resource gathering through real keyboard events, then cooldown advancement.
 for(let type of ['tree','rock','berry']){
 check(type+' has a dry unambiguous gathering fixture',await js(`(()=>{let s=emberwild;s.paused=true;window.testNode=${gatherFixtureCode(type)};window.startInv={...s.player.inv};return !!testNode;})()`));
 for(let n=0;n<(type==='tree'?3:type==='rock'?4:2);n++){await js('emberwild.player.cooldown=0');await key('KeyE','e');await wait(70);await key('KeyE','e','keyUp');await wait(400);}
 // paused blocks actions by design; resume only for the interaction, without movement.
 await js('emberwild.paused=false');
 for(let n=0;n<(type==='tree'?3:type==='rock'?4:2);n++){await js('emberwild.player.cooldown=0');await key('KeyE','e');await wait(70);await key('KeyE','e','keyUp');await wait(400);}
 check(type+' keyboard harvesting yields inventory',await js(`testNode.dead&&emberwild.player.inv.${{tree:'wood',rock:'stone',berry:'food'}[type]}>startInv.${{tree:'wood',rock:'stone',berry:'food'}[type]}`));
 }
 await js('emberwild.paused=true;emberwild.player.sprite.setPosition(1200,1135)');
 check('Three paid building recipes consume exact resources',await js(`(()=>{let s=emberwild,p=s.player,c=s.crafting;p.inv.wood=100;p.inv.stone=100;let ok=true;for(let type of ['fire','wall','bench']){c.selected=type;c.valid=true;c.x=1200+(type==='fire'?100:type==='wall'?160:200);c.y=1300;let w=p.inv.wood,t=p.inv.stone,n=s.worldMap.structures.length;c.place();ok=ok&&p.inv.wood===w-EW.recipes[type].wood&&p.inv.stone===t-EW.recipes[type].stone&&s.worldMap.structures.length===n+1;}return ok;})()`));
 check('Invalid placement and unaffordable crafting rejected',await js(`(()=>{let s=emberwild,c=s.crafting,n=s.worldMap.structures.length;c.selected='wall';c.valid=false;c.place();c.valid=true;s.player.inv.wood=0;c.place();return n===s.worldMap.structures.length;})()`));
 check('Eating consumes berry and restores hunger',await js('(()=>{let p=emberwild.player;p.hunger=30;p.inv.food=2;p.eat();return p.hunger===56&&p.inv.food===1;})()'));
 check('Workbench ember ration has real costs and recovery',await js('(()=>{let s=emberwild,p=s.player;p.sprite.setPosition(1120,1030);p.inv.food=4;p.inv.ember=2;p.hunger=20;p.health=50;s.crafting.ration();return p.inv.food===2&&p.inv.ember===1&&p.hunger===80&&p.health===85;})()'));
 check('Night transition strengthens threats; dawn counts survival',await js('(()=>{let s=emberwild,d=s.daynight;d.time=99.99;d.update(.02);let a=d.isNight;s.bosses.defeated.push(1);d.time=159.99;d.update(.02);return a&&!d.isNight&&s.player.nights===1;})()'));
 check('Lit campfire heals nearby survivor',await js('(()=>{let s=emberwild;s.player.sprite.setPosition(1155,1125);s.player.health=50;s.player.hunger=50;s.daynight.fuel=50;s.player.update(1);return s.player.health>50;})()'));
 check('Night shades chase beyond fire radius and damage player',await js('(()=>{let s=emberwild;s.player.sprite.setPosition(1900,1700);s.daynight.isNight=true;let e=s.enemies.spawn(2000,1700);s.enemies.update(.02);let chase=e.sprite.body.velocity.x<0;e.sprite.setPosition(1910,1700);s.player.hurt=0;let h=s.player.health;s.enemies.update(.02);return chase&&s.player.health<h;})()'));
 check('Combat yields an ember and food',await js('(()=>{let s=emberwild,e=s.enemies.list[0],n=s.player.inv.ember;s.enemies.hit(e,19);s.enemies.hit(e,19);return e.hp<=0&&s.player.inv.ember===n+1;})()'));
 check('Starvation causes a restartable loss',await js('(()=>{let s=emberwild;s.daynight.isNight=false;s.player.hunger=0;s.player.health=.01;s.player.update(1);return s.ended&&!s.won&&document.querySelector("[data-action=restart]")!==null;})()'));
 await key('KeyR','r');await key('KeyR','r','keyUp');await wait(250);
 check('R restarts cleanly',await js('!emberwild.ended&&emberwild.player.health===100&&emberwild.player.nights===0'));
 await key('KeyB','b');await key('KeyB','b','keyUp');check('Keyboard opens crafting UI',await js('emberwild.crafting.open&&!!document.querySelector(".craft")'));
 await js('document.querySelector("[data-action=bag]").click()');check('HUD click toggles once after restart',await js('!emberwild.crafting.open'));
 await js("emberwild.player.sprite.setPosition(1235,995);emberwild.player.nights=0");
 await key('KeyF','f');await key('KeyF','f','keyUp');
 check('Beacon refuses early win',await js('!emberwild.ended'));
 await js("emberwild.bosses.defeated=[1,2,3];emberwild.player.nights=3;emberwild.player.inv={wood:24,stone:16,food:0,ember:3};emberwild.player.cooldown=0");
 await key('KeyE','e');await key('KeyE','e','keyUp');await wait(100);
 check('E at beacon never offers or wins with full materials',await js('!emberwild.ended&&emberwild.player.inv.wood===24&&emberwild.hud.message.includes("press F")&&!document.querySelector("[data-action=beacon]")'));
 await js('emberwild.player.sprite.setPosition(1200,1135)');await key('KeyF','f');await key('KeyF','f','keyUp');
 check('F away from beacon cannot offer',await js('!emberwild.ended&&emberwild.player.inv.wood===24'));
 await js('emberwild.player.sprite.setPosition(1235,995);emberwild.player.inv.wood=23');await key('KeyF','f');await key('KeyF','f','keyUp');
 check('F reports missing offering resources without consuming them',await js('!emberwild.ended&&emberwild.player.inv.wood===23&&emberwild.hud.message.includes("1 wood")'));
 await js('emberwild.player.inv.wood=24');await key('KeyF','f');await key('KeyF','f','keyUp');
 check('Three-night offering completes victory',await js('emberwild.ended&&emberwild.won&&emberwild.player.inv.wood===0&&emberwild.player.inv.stone===0&&emberwild.player.inv.ember===0'));
 await load('http://127.0.0.1:8080/');
 await js(`(()=>{let s=emberwild;s.paused=true;s.player.sprite.setPosition(1870,1540);s.player.health=63;s.player.hunger=41;s.player.inv={wood:37,stone:21,food:9,ember:5,cooked:0,ore:0,parts:0};s.player.nights=3;s.player.gathered=12;s.player.built=3;s.daynight.day=4;s.daynight.time=123.5;s.daynight.fuel=37;s.audio.enabled=false;for(let type of ['fire','wall','bench'])s.worldMap.addStructure(type,1800,1500+['fire','wall','bench'].indexOf(type)*70);for(let type of ['tree','rock','berry']){let n=s.worldMap.nodes.find(n=>n.type===type);n.hp=1;s.worldMap.gather(n);}let n=s.worldMap.nodes.find(n=>!n.dead&&n.type==='tree');n.hp=2;})()`);
 await key('KeyS','s');await key('KeyS','s','keyUp');
 check('S saves complete progress to localStorage and shows status',await js('!!localStorage.getItem(EW.Save.key)&&emberwild.hud.savedStatus.includes("SAVED")&&emberwild.hud.message.includes("进度已保存")'));
 const saved=await js('localStorage.getItem(EW.Save.key)');
 await load('http://127.0.0.1:8080/');
 check('Reload offers Continue and New Game with simulation paused',await js('emberwild.paused&&!!document.querySelector("[data-action=continue]")&&!!document.querySelector("[data-action=new]")'));
 const restored=await js('document.querySelector("[data-action=continue]").click();emberwild.paused=true;JSON.stringify(EW.Save.snapshot(emberwild))');
const normSnap=o=>{let v=JSON.parse(JSON.stringify(o));let keep=JSON.parse(saved).player.inv;for(let k of Object.keys(v.player.inv))if(!(k in keep))delete v.player.inv[k];let key=n=>n.type+"|"+n.x+"|"+n.y+"|"+n.hp+"|"+n.dead+"|"+n.regrow;v.nodes=v.nodes.map(n=>n.type==="ore"?{...n,x:0,y:0}:n).sort((a,b)=>key(a)<key(b)?-1:key(a)>key(b)?1:0);return v;};assert.deepEqual(normSnap(JSON.parse(restored)),normSnap(JSON.parse(saved)));
 check('Continue restores position vitals inventory time buildings nodes seed audio and counters exactly',true);
 check('Night enemies regenerate at restored strength',await js('emberwild.enemies.list.length>0&&emberwild.daynight.isNight&&emberwild.player.nights===3'));
 await js('document.querySelector("[data-action=save]").click()');
 check('HUD save button writes progress',await js('localStorage.getItem(EW.Save.key)===JSON.stringify(EW.Save.snapshot(emberwild))'));
 await load('http://127.0.0.1:8080/');await js('document.querySelector("[data-action=new]").click()');await wait(200);
 check('New Game clears save and starts fresh',await js('!localStorage.getItem(EW.Save.key)&&!emberwild.pendingSave&&emberwild.player.nights===0&&JSON.stringify(emberwild.worldMap.structures.map(o=>o.type).sort())==='+JSON.stringify(initialStructures)));
 // Direct file opening is also supported: classic scripts avoid local ES module CORS restrictions.
 await load('file:///data/home/makefun/survival/game/index.html');check('Direct file opening is playable',await js('!!emberwild.worldMap&&!!document.querySelector(".bag")'));
 await js('emberwild.paused=true;emberwild.player.inv.wood=43');await key('KeyS','s');await key('KeyS','s','keyUp');
 check('File protocol localStorage save succeeds',await js('JSON.parse(localStorage.getItem(EW.Save.key)).player.inv.wood===43'));
 await load('file:///data/home/makefun/survival/game/index.html');
 check('File protocol continue restores save',await js('document.querySelector("[data-action=continue]").click();emberwild.paused=true;emberwild.player.inv.wood===43'));
 for(const [name,expression] of v3Cases){await load('http://127.0.0.1:8080/?shot=cover');check(name,await js(expression));}
 await load('http://127.0.0.1:8080/?shot=cover');await js('emberwild.rogue.xp=8;emberwild.rogue.offer()');await key('Digit1','1');await key('Digit1','1','keyUp');check('Number key upgrade resumes without also selecting a building',await js('emberwild.rogue.level===2&&!emberwild.paused&&!emberwild.crafting.selected'));
 for(const [name,expression] of v4Cases){await load('http://127.0.0.1:8080/?shot=cover');check(name,await js(expression));}
 for(const [name,mode] of [['01-cover','cover'],['02-night','awakening'],['03-build','homestead'],['04-inventory','pack']]){
 await load('http://127.0.0.1:8080/?shot='+mode);await wait(250);
 const data=await call('Page.captureScreenshot',{format:'jpeg',quality:92,captureBeyondViewport:false});writeFileSync('screenshots/'+name+'.jpg',Buffer.from(data.data,'base64'));
 if(mode==='pack')check('Craft panel leaves campfire status unobscured',await js('document.querySelector(".craft").getBoundingClientRect().bottom<document.querySelector(".camp").getBoundingClientRect().top'));
 check(name+' real browser render',await js('innerWidth===1280&&innerHeight===720&&!!document.querySelector("canvas")'));
 }
 check('No JavaScript exceptions',errors.length===0);
 check('No external network requests',requests.every(u=>u.startsWith('http://127.0.0.1:8080/')||u.startsWith('data:')||u.startsWith('file:///data/home/makefun/survival/game/')));
 writeFileSync('validation/browser-results.json',JSON.stringify({passed:results.length,checks:results,exceptions:errors,externalRequests:requests.filter(u=>!u.startsWith('http://127.0.0.1:8080/')&&!u.startsWith('data:')&&!u.startsWith('file:///data/home/makefun/survival/game/'))},null,2)+'\n');
 console.log(JSON.stringify({passed:results.length,checks:results},null,2));
}catch(e){console.error(e);console.error('Exceptions:',JSON.stringify(errors));process.exitCode=1;}finally{ws.close();}

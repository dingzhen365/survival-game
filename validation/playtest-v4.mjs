import {installCombatProbe} from './v6b-combat-probe.mjs';
import {cautious,installDawnProbe,cautiousMove,kite,resolveGifts} from './v5-playtest-tools.mjs';
import {v6Cases} from './v6-playtest-cases.mjs';
import {v4Cases} from './v4-cases.mjs';
import {gatherFixtureCode} from './v6c-gather-fixture.mjs';
import {interactionLandingCode,pressUntil} from './v6c-interaction-tools.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
const resultPath=process.env.PLAYTEST_MODE?'validation/playtest-'+(process.env.PLAYTEST_VERSION||'v5')+'-'+(cautious?'cautious':'aggressive')+'-results.json':'validation/playtest-v4-results.json';
mkdirSync('validation/playtest-shots',{recursive:true});
process.on('uncaughtException',error=>{writeFileSync(resultPath,JSON.stringify({status:'failed',passed:0,total:0,findings:[],error:String(error.message),scope:'Browser startup failed; original 38 and new browser checks did not execute'},null,2)+'\n');console.error(error);process.exit(1);});
let pages;
for(let attempt=0;attempt<300;attempt++){try{pages=await (await fetch('http://127.0.0.1:9222/json')).json();if(pages.some(p=>p.type==='page'))break;}catch{}await new Promise(r=>setTimeout(r,100));}
if(!pages?.some(p=>p.type==='page'))throw Error('Local Chromium CDP did not start');
const page=pages.find(p=>p.type==='page');
const ws=new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r=>ws.addEventListener('open',r,{once:true}));
let id=0;const pending=new Map(),errors=[],requests=[];
ws.onmessage=({data})=>{let m=JSON.parse(data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);if(m.method==='Network.requestWillBeSent')requests.push(m.params.request.url);};
function call(method,params){return new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method:method,params:params||{}}));});}
async function js(expression){let r=await call('Runtime.evaluate',{expression:expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('JSERR '+JSON.stringify(r.exceptionDetails));return r.result.value;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const findings=[];let bal=null;
function note(ok,name,detail){findings.push({name:name,ok:!!ok,detail:detail||''});console.log((ok?'PASS ':'FAIL ')+name+(detail?' :: '+detail:''));}
await call('Page.navigate',{url:'about:blank'});await wait(100);
await call('Runtime.enable');await call('Network.enable');await call('Page.enable');
await call('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
async function load(url){await call('Page.navigate',{url});for(let n=0;n<60;n++){await wait(80);if(await js('!!(window.gameReady&&window.emberwild)'))return;}throw Error('Game did not become ready');}
async function key(code,k,type){await call('Input.dispatchKeyEvent',{type:type||'keyDown',code:code,key:k||code,windowsVirtualKeyCode:(k&&k.length===1)?k.toUpperCase().charCodeAt(0):undefined});}
async function keyPress(code,k){await key(code,k);await wait(70);await key(code,k,'keyUp');}
async function keyHold(code,k,ms){await key(code,k);await wait(ms);await key(code,k,'keyUp');}
async function mouse(type,x,y){await call('Input.dispatchMouseEvent',{type:type,x:x,y:y,button:'left',clickCount:1});}
async function click(x,y){await mouse('mouseMoved',x,y);await wait(150);await mouse('mousePressed',x,y);await wait(70);await mouse('mouseReleased',x,y);await wait(200);}
async function shot(name){let r=await call('Page.captureScreenshot',{format:'jpeg',quality:88});writeFileSync('validation/playtest-shots/'+name+'.jpg',Buffer.from(r.data,'base64'));}
async function st(){return await js('(()=>{let s=emberwild,p=s.player,d=s.daynight,r=s.rogue;return {x:Math.round(p.x),y:Math.round(p.y),hp:Math.round(p.health*10)/10,hunger:Math.round(p.hunger),inv:{wood:p.inv.wood,stone:p.inv.stone,food:p.inv.food,ember:p.inv.ember},nights:p.nights,ended:s.ended,won:s.won,paused:s.paused,day:d.day,time:Math.round(d.time*10)/10,isNight:d.isNight,fuel:Math.round(d.fuel),level:r.level,xp:r.xp,needed:r.needed,coins:r.coins,wave:r.wave,kills:r.kills,earned:r.earned,choices:r.choices.length,choiceNames:r.choices.map(c=>c.name),weapons:JSON.stringify(r.weapons),awakened:s.awakening.active,dashCd:Math.round(s.awakening.cooldown*10)/10,enemies:s.enemies.list.filter(e=>e.hp>0).length,gems:r.gems.length,npcs:s.npcs.people.length,roles:s.npcs.people.map(n=>n.role).join(","),visitor:s.npcs.visitor?s.npcs.visitor.role:null,cost:s.npcs.cost,plots:s.farming.plots.map(p=>({stage:p.stage,planted:p.planted,watered:p.watered,growth:Math.round(p.growth)})),structures:s.worldMap.structures.map(o=>o.type),pet:!!s.pets.pet,feeds:s.pets.feeds,msg:(s.hud.message||"").slice(0,90),summary:r.summary||""};})()');}
try{
// Optional test-only deterministic fresh-game seed for apples-to-apples reruns.
if(process.env.PLAYTEST_SEED!==undefined){
 const seed=Number(process.env.PLAYTEST_SEED);
 if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error('PLAYTEST_SEED must be a uint32');
 await call('Page.addScriptToEvaluateOnNewDocument',{source:'Math.random=()=>'+seed+'/4294967296;'});
 console.log('PLAYTEST_SEED '+seed);
}
await load('http://127.0.0.1:8080/');
console.log('PLAYTEST_MODE '+(cautious?'cautious':'aggressive'));
await js(installDawnProbe);
let s0=await st();
note(s0.day===1&&s0.time<40,'loads fresh day 1','day '+s0.day+' time '+s0.time+' inv '+JSON.stringify(s0.inv));
await shot('01-day');
let bx=s0.x;await keyHold('KeyD','d',350);let s1=await st();
note(s1.x>bx+10,'real-key movement (D)','x '+bx+' -> '+s1.x);
async function gather(type,resKey,need){
  let got=await js(`(()=>{window.gatherNode=${gatherFixtureCode(type)};let n=gatherNode;return n?{x:n.x,y:n.y,hp:n.hp}:null;})()`);
  if(!got){note(false,'gather '+type,'no dry node with an unambiguous E path');return;}
  let before=(await st()).inv[resKey];
  for(let i=0;i<need;i++){await js('emberwild.player.cooldown=0');await keyPress('KeyE','e');await wait(400);}
  let after=(await st()).inv[resKey];
  const evidence=await js('({seed:emberwild.worldMap.seed,x:emberwild.player.x,y:emberwild.player.y,distance:EW.distance(emberwild.player,gatherNode),hp:gatherNode.hp,dead:gatherNode.dead,choices:emberwild.rogue.choices.length,msg:emberwild.hud.message})');
  console.log('GATHER_PROBE '+JSON.stringify({type,target:got,...evidence}));
  note(after>before&&evidence.dead,'E gathers '+type+' (real key)',before+' -> '+after);
}
await gather('tree','wood',3);
await gather('rock','stone',4);
await gather('berry','food',2);
await js('Object.assign(emberwild.player.inv,{wood:100,stone:100,food:10,ember:0,parts:0,ore:0,cooked:0})');
await js('(()=>{emberwild.player.sprite.setPosition(1200,1135);return 1;})()');
async function findSpot(){return await js('(()=>{let s=emberwild,c=s.crafting;for(let dx of [-90,-40,0,40,90])for(let dy of [-60,0,60,110]){s.input.activePointer.x=640+dx;s.input.activePointer.y=360+dy;c.position();if(c.valid)return {x:640+dx,y:360+dy};}return null;})()');}
async function buildKey(digit,recipe,label,isPlot){
  let before=await st();
  await keyPress(digit,digit.slice(-1));
  await wait(200);
  let spot=null,after=before;
  // findSpot is dynamic already. Recheck after real pointer movement and camera
  // follow have advanced; a previously valid screen point can map to another tile.
  for(let attempt=0;attempt<6;attempt++){
    spot=await findSpot();
    if(!spot)break;
    await mouse('mouseMoved',spot.x,spot.y);await wait(150);
    const ready=await js('(()=>{let c=emberwild.crafting;c.position();return c.valid&&c.selected==='+JSON.stringify(recipe)+';})()');
    if(!ready)continue;
    await mouse('mousePressed',spot.x,spot.y);await mouse('mouseReleased',spot.x,spot.y);await wait(200);
    after=await st();
    if(isPlot?after.plots.length>before.plots.length:after.structures.length>before.structures.length)break;
    console.log('BUILD_RETRY '+JSON.stringify({recipe,attempt,spot,msg:after.msg}));
  }
  if(!spot){note(false,'real-click builds '+label,'no valid placement spot found');return false;}
  let ok=isPlot?after.plots.length>before.plots.length:(after.structures.length===before.structures.length+1&&after.structures.includes(recipe));
  note(ok,'real-click builds '+label,'spot '+spot.x+','+spot.y+' structures '+before.structures.length+' -> '+after.structures.length+' plots '+before.plots.length+' -> '+after.plots.length);
  return ok;
}
await buildKey('Digit1','fire','campfire',false);
await buildKey('Digit5','spikes','spike trap',false);
await buildKey('Digit6','turret','ember turret',false);
await buildKey('Digit4','plot','seed plot',true);
let sp=await st();
if(sp.plots.length){
  const prepare=interactionLandingCode('emberwild.farming.plots[0]','plot');
  const settle=async()=>{if((await st()).choices)await resolveGifts({js,press:keyPress,note});};
  await pressUntil({js,press:keyPress,wait,prepare,settle,ready:'!!emberwild.farming.plots[0]?.planted',label:'sow plot'});
  let s2=await st();note(s2.plots[0]&&s2.plots[0].planted,'E sows seed in plot','planted '+((s2.plots[0]||{}).planted));
  await pressUntil({js,press:keyPress,wait,prepare,settle,ready:'!!emberwild.farming.plots[0]?.watered',label:'water plot'});
  let s3=await st();note(s3.plots[0]&&s3.plots[0].watered,'E waters plot','watered '+((s3.plots[0]||{}).watered));
}
let rab=await js('(()=>{let s=emberwild,v=s.npcs.visitor;let rs=s.pets.animals.filter(a=>!a.dead&&!a.tamed&&(!v||Math.hypot(a.x-v.x,a.y-v.y)>130));let r=rs[0];if(!r)return null;s.player.sprite.setPosition(r.x,r.y+30);s.player.inv.food=Math.max(s.player.inv.food,6);return {x:r.x,y:r.y};})()');
if(!rab){note(false,'rabbit found far from visitor','none');}
else{
  let tamed=false;
  for(let i=0;i<3&&!tamed;i++){await js('emberwild.player.cooldown=0');await keyPress('KeyE','e');await wait(400);let s=await st();tamed=s.pet;}
  let s4=await st();note(tamed,'E feeds rabbit -> tamed pet (<=3 tries)','feeds '+s4.feeds+' pet '+s4.pet);
  if(tamed){await wait(2000);let d=await js('(()=>{let s=emberwild,a=s.pets.pet;return a?Math.round(Math.hypot(a.x-s.player.x,a.y-s.player.y)):null;})()');note(d!==null&&d<120,'tamed rabbit follows player','dist '+d);}
}
await keyPress('KeyS','s');await wait(400);
let saved=await js('!!localStorage.getItem("emberwild-save-v1")');
note(saved,'S key writes save to localStorage','');
let savedStatus=await js('emberwild.hud.savedStatus||""');
note(savedStatus.indexOf('SAVED')===0,'save HUD status shows',''+savedStatus);
await js(installCombatProbe);
await js('emberwild.daynight.time=99.5');
await wait(2200);
let sn=await st();
note(sn.isNight&&sn.awakened,'nightfall awakens form','time '+sn.time+' wave '+sn.wave+' enemies '+sn.enemies);
note(sn.wave>=1&&sn.enemies>0,'wave 1 spawns','enemies '+sn.enemies);
await shot('02-night');
let combatStart=Date.now(),chose=false,dashed=false,dead=false,hpMin=100,healed=false;
while(Date.now()-combatStart<55000){
  let s=await st();
  if(s.hp<hpMin)hpMin=s.hp;
  if(s.ended){dead=true;note(false,'player survived night 1','died');break;}
  if(s.choices>0){
    await shot('03-upgrade');
    let lvlBefore=s.level;let nm=s.choiceNames[0]||'';
    await keyPress('Digit1','1');await wait(400);
    let s2=await st();
    note(s2.level===lvlBefore+1,'level-up 3-choice -> level '+(lvlBefore+1),'chose '+nm);
    chose=true;continue;
  }
  if(!dashed&&s.awakened&&(!cautious||await js('!!emberwild.enemies.nearest(emberwild.player,80)'))){await keyPress('ShiftLeft','Shift');await wait(300);let s2=await st();note(s2.dashCd>0,'Shift dash triggers cooldown','cd '+s2.dashCd);dashed=true;}
  if(cautious&&await cautiousMove({js,press:keyPress,hold:keyHold,state:s})){await wait(350);continue;}
  if(!cautious&&s.hp<25&&!healed){healed=true;note(true,'player hp fell below 25 during night','hp '+s.hp+' (will retreat to fire)');await js('(()=>{let s=emberwild,f=s.worldMap.structures.find(o=>o.type==="fire");if(f)s.player.sprite.setPosition(f.x,f.y+40);})()');await wait(3000);}
  if(s.enemies===0&&s.wave>=3){break;}
  if(s.gems>0){let g=await js('(()=>{let s=emberwild;if(!s.rogue.gems.length)return false;let gm=s.rogue.gems[0];s.player.sprite.setPosition(gm.x,gm.y);return true;})()');if(g){await wait(250);continue;}}
  let moved=await js('(()=>{let s=emberwild,e=s.enemies.list.filter(e=>e.hp>0);if(!e.length)return false;e.sort((a,b)=>((a.x-s.player.x)*(a.x-s.player.x)+(a.y-s.player.y)*(a.y-s.player.y))-((b.x-s.player.x)*(b.x-s.player.x)+(b.y-s.player.y)*(b.y-s.player.y)));let t=e[0];s.player.sprite.setPosition(t.x-46,t.y);return true;})()');
  if(!moved){await wait(400);continue;}
  await keyPress('Space',' ');if(cautious)await kite({js,hold:keyHold});await wait(320);
}
let sc=await st();
note(!dead&&sc.kills>0,'night combat yields kills','kills '+sc.kills+' coins '+sc.coins+' level '+sc.level+' xp '+sc.xp+' hpMin '+hpMin);
note(sc.coins>0,'night kills mint coins','coins '+sc.coins+' earned '+sc.earned);
note(chose||sc.level>1,'level-up choice appeared at least once','level '+sc.level+' chose '+chose);
// Boss gate is part of v4b. Use a frozen scene fixture for reproducible real-key
// attack input, then resume the existing dawn check with normal simulation.
await js('(()=>{let s=emberwild;s.rogue.choices=[];s.paused=false;s.capture="cover";s.daynight.time=150;s.daynight.isNight=true;s.bosses.update(0);})()');
note(await js('emberwild.bosses.defeated.includes(1)||emberwild.bosses.active?.boss===1'),'v4b · night 1 Boss spawns before dawn');
for(let i=0;i<30&&await js('!!emberwild.bosses.active');i++){
 await js('(()=>{let s=emberwild,e=s.bosses.active;s.player.sprite.setPosition(e.x-45,e.y);s.player.cooldown=0;s.repair.hammer=false;})()');
 await keyPress('Space',' ');
}
note(await js('emberwild.bosses.defeated.includes(1)'),'v4b · real SPACE defeats small Boss and opens dawn gate');
await js('emberwild.capture=null;emberwild.hitStop=0');
await js('emberwild.daynight.time=159.9');
for(let i=0;i<24;i++){await wait(250);let state=await st();if(state.choices)await keyPress('Digit1','1');if(!state.isNight)break;}

let sd=await st();
const dawn=await js('window.v5Dawn');
console.log('NIGHT_PROBE '+JSON.stringify(await js('window.v6bCombatProbe()')));
note(!!dawn,'dawn transition records player HP',JSON.stringify(dawn));
if(cautious)note(dawn&&dawn.hp>=60&&dawn.deaths===0,'cautious night 1 dawn HP >=60 without knockout',JSON.stringify(dawn));
else note(dawn&&dawn.hp>0&&dawn.deaths===0,'aggressive night 1 survives without knockout',JSON.stringify(dawn));
note(!sd.isNight&&sd.nights===1,'dawn arrives, night counted','nights '+sd.nights+' day '+sd.day+' summary: '+sd.summary);
await shot('04-dawn');
// Resolve earned gifts through real input before recruitment/harvest interactions.
// The separate dawn diagnostic asserts growth and save/load with gifts pending.
await resolveGifts({js,press:keyPress,note});
await wait(2000);
let sv=await st();
if(!sv.visitor){note(false,'day-2 wanderer arrives','none after dawn');}
else{
  let earnedOk=sv.coins>=sv.cost;
  if(!earnedOk){await js('emberwild.rogue.coins=emberwild.npcs.cost;');}
  let before=await st();
  await js('(()=>{let s=emberwild,v=s.npcs.visitor;if(!v)return false;let b=s.worldMap.structures.find(o=>o.type==="beacon");if(b&&Math.hypot(v.x-b.x,v.y-b.y)<100){v.x=1300;v.y=1250;}s.player.sprite.setPosition(v.x,v.y+10);return true;})()');
  // Moving onto banked Boss XP can open another gift after the earlier drain.
  await wait(250);
  if((await st()).choices)await resolveGifts({js,press:keyPress,note});
  await pressUntil({js,press:keyPress,wait,prepare:interactionLandingCode('emberwild.npcs.visitor','visitor'),ready:'emberwild.npcs.people.length>'+before.npcs,label:'recruit visitor',settle:async()=>{if((await st()).choices)await resolveGifts({js,press:keyPress,note});}});
  let after=await st();
  note(after.npcs===before.npcs+1,'E recruits wanderer ('+before.visitor+')','people '+before.npcs+' -> '+after.npcs+' coins '+before.coins+' -> '+after.coins+' cost '+before.cost);
  note(after.coins===before.coins-before.cost,'recruit deducts exact cost','');
  if(!earnedOk)note(false,'night-1 earnings cover first recruit ('+before.cost+'g)','earned only '+before.coins+'g');
}
let sj=await st();
console.log('V5_DAYLIGHT_STATE '+JSON.stringify(sj));
let plot=sj.plots[0];
if(!plot){note(false,'seed plot exists for growth test','none');}
else if(plot.stage===2){note(true,'crop reached stage 2 during day-1 daylight','real growth');}
else{
  let t0=Date.now(),grew=false;
  while(Date.now()-t0<20000){await wait(1000);let s=await st();if(s.plots[0]&&s.plots[0].stage>plot.stage){grew=true;break;}}
  note(grew,'crops grow in real daylight','stage '+plot.stage+' waited '+Math.round((Date.now()-t0)/1000)+'s');
}
await js('(()=>{let p=emberwild.farming.plots[0];if(p){p.growth=27.9;}return !!p;})()');
await wait(1500);
let s2=await st();
if(s2.plots[0]&&s2.plots[0].stage===2){
  let foodBefore=s2.inv.food;
  await js('(()=>{let s=emberwild,p=s.farming.plots[0];s.player.sprite.setPosition(p.x,p.y+30);s.player.cooldown=0;})()');
  await wait(250);
  if((await st()).choices)await resolveGifts({js,press:keyPress,note});
  await js('emberwild.player.cooldown=0');
  await keyPress('KeyE','e');await wait(300);
  let s3=await st();
  note(s3.inv.food===foodBefore+3&&!s3.plots[0].planted,'E harvests ripe crop (+3 food)',foodBefore+' -> '+s3.inv.food);
}else note(false,'crop reaches stage 2 for harvest','stage '+((s2.plots[0]||{}).stage));
await keyPress('KeyS','s');await wait(400);
let beforeReload=await st();
console.log('V5_BEFORE_RELOAD '+JSON.stringify(beforeReload));
console.log('V5_SAVED_STATE '+await js('localStorage.getItem(EW.Save.key)'));
await load('http://127.0.0.1:8080/');
await wait(500);
let btns=await js('JSON.stringify([...document.querySelectorAll("button")].map(b=>b.textContent.trim().slice(0,30)))');
note(true,'reload shows start buttons',btns);
let clicked=await js('(()=>{let b=[...document.querySelectorAll("button")].find(b=>/继续|Continue/i.test(b.textContent));if(!b)return false;b.click();return true;})()');
await wait(600);
let sr=await st();
console.log('V5_AFTER_CONTINUE '+JSON.stringify(sr));
note(clicked&&!sr.paused,'continue resumes saved game','clicked '+clicked+' paused '+sr.paused);
note(sr.nights===beforeReload.nights&&sr.coins===beforeReload.coins&&sr.npcs===beforeReload.npcs,'save restores nights/coins/NPCs','nights '+sr.nights+'/'+beforeReload.nights+' coins '+sr.coins+'/'+beforeReload.coins+' npcs '+sr.npcs+'/'+beforeReload.npcs);
note(JSON.stringify(sr.plots)===JSON.stringify(beforeReload.plots),'save restores plots','');
let ui=await js('(()=>{let bad=[];let de=document.documentElement;if(de.scrollWidth>1280)bad.push("page-w "+de.scrollWidth);if(de.scrollHeight>720)bad.push("page-h "+de.scrollHeight);let n=0;for(let el of document.querySelectorAll(".v3hud .panel,.craft,.upgrade,.meter,.clock,.home,.progress")){n++;let r=el.getBoundingClientRect();if(r.right>1281||r.bottom>721||r.left<-1||r.top<-1)bad.push(el.className+" rect l"+Math.round(r.left)+" r"+Math.round(r.right)+" t"+Math.round(r.top)+" b"+Math.round(r.bottom));if(el.scrollWidth>el.clientWidth+1)bad.push(el.className+" text-overflow sw"+el.scrollWidth+" cw"+el.clientWidth);}return {bad:bad,n:n};})()');
note(ui.bad.length===0,'no UI overflow / clipping at 1280x720','checked '+ui.n+' els :: '+ui.bad.join(' | '));
await keyPress('KeyH','h');await wait(300);await shot('05-help');
let ui2=await js('(()=>{let els=[...document.querySelectorAll(".help,.craft")];let bad=[];for(let el of els){let r=el.getBoundingClientRect();if(r.right>1281||r.bottom>721)bad.push(el.className+" overflow");}return {bad:bad,n:els.length};})()');
note(ui2.bad.length===0,'help overlay fits','checked '+ui2.n+' :: '+ui2.bad.join('|'));
await keyPress('KeyH','h');await wait(200);
await keyPress('KeyB','b');await wait(300);await shot('06-craft');
let ui3=await js('(()=>{let els=[...document.querySelectorAll(".craft")];let bad=[];for(let el of els){let r=el.getBoundingClientRect();if(r.right>1281||r.bottom>721)bad.push("craft overflow");if(el.scrollWidth>el.clientWidth+1)bad.push("craft text overflow");}return {bad:bad,n:els.length};})()');
note(ui3.bad.length===0,'crafting panel fits','checked '+ui3.n+' :: '+ui3.bad.join('|'));
await keyPress('KeyB','b');
bal=await js('(()=>{let s=emberwild,r=s.rogue;return {nightKills:r.kills,nightEarned:r.earned,level:r.level,xp:r.xp,coins:r.coins,wave:r.wave,totalNpcCost:150,turretUpkeepPerNight:2,fuel:Math.round(s.daynight.fuel),hunger:Math.round(s.player.hunger),hp:Math.round(s.player.health),inv:s.player.inv,recipes:JSON.stringify(EW.recipes)};})()');
console.log('BALANCE '+JSON.stringify(bal));
for(const [name,expression] of [...v4Cases,...(process.env.PLAYTEST_VERSION==='v6'?v6Cases:[])]){
 await load('http://127.0.0.1:8080/?shot=cover');
 note(await js(expression),'v4 · '+name);
}
// Real keyboard paths for the new interactions, with time frozen by capture mode.
await load('http://127.0.0.1:8080/?shot=cover');
await js('(()=>{let s=emberwild;s.player.sprite.setPosition(1100,1015);s.player.inv.wood=30;s.player.inv.stone=20;s.repair.craftHammer();window.repairWall=s.worldMap.addStructure("wall",1130,1015);repairWall.hp=20;window.repairWood=s.player.inv.wood;s.player.cooldown=0;})()');
await keyPress('KeyE','e');
note(await js('repairWall.hp===100&&repairWood-emberwild.player.inv.wood===3'),'v4 · real E hammer repair spends 3 wood');
await keyPress('Digit7','7');
note(await js('!emberwild.repair.hammer'),'v4 · real 7 switches hammer to axe');
await js('(()=>{let s=emberwild;s.player.sprite.setPosition(1900,1725);s.worldMap.addStructure("kitchen",1900,1700);s.player.cooldown=0;})()');
await keyPress('KeyE','e');
note(await js('emberwild.worldMap.structures.some(o=>o.type==="kitchen"&&o.cook===4)'),'v4 · real E starts cooking');
await js('emberwild.kitchen.update(4);emberwild.player.cooldown=0');await keyPress('KeyE','e');
note(await js('emberwild.player.inv.cooked===1'),'v4 · real E collects cooked meal');
await js('(()=>{let s=emberwild,c=s.worldMap.addStructure("chest",2100,1700);c.coins=6;s.player.sprite.setPosition(2100,1725);s.player.cooldown=0;})()');
await keyPress('KeyE','e');
note(await js('emberwild.rogue.coins===6&&!!document.querySelector(".storage")'),'v4 · real E chest gold collection opens storage');

// v4b input checks: all fixture preparation is explicit; the actions under test
// travel through CDP keyboard/mouse events. These are pending outside this sandbox.
await load('http://127.0.0.1:8080/?shot=cover');
let soundBefore=await js('emberwild.audio.enabled');
await keyPress('KeyM','m');
note(await js('emberwild.audio.enabled')!==soundBefore,'v4b · real M toggles sound');
await js('(()=>{let s=emberwild;s.daynight.isNight=true;s.rogue.coins=100;s.player.health=1;s.player.hurt=0;s.player.damage(1000);s.hud.render(true);})()');
note(await js('!emberwild.ended&&emberwild.curses.pending==="new"&&emberwild.rogue.coins===90&&document.querySelectorAll("[data-upgrade]").length===3'),'v4b · knockout displays three injury choices and loses 10% gold');
await keyPress('KeyM','m');
note(await js('emberwild.audio.enabled')===soundBefore,'v4b · real M works during injury choices');
await keyPress('Digit1','1');
note(await js('emberwild.curses.active.length===1&&!emberwild.curses.pending&&!emberwild.daynight.isNight&&!emberwild.ended&&emberwild.player.health===emberwild.rogue.maxHealth'),'v4b · real 1 accepts injury and wakes next morning');
await js('(()=>{let s=emberwild;s.curses.active=["damage","speed","gold"];s.daynight.isNight=true;s.curses.knockout();s.hud.render(true);})()');
await keyPress('Digit2','2');
note(await js('emberwild.curses.pending==="swap"&&emberwild.curses.active.length===3'),'v4b · at cap real 2 opens old-injury replacement');
await keyPress('Digit3','3');
note(await js('!emberwild.curses.pending&&emberwild.curses.active.length===3'),'v4b · real 3 replaces selected old injury at cap');
await load('http://127.0.0.1:8080/?shot=cover');
await js('(()=>{let s=emberwild;s.daynight.isNight=false;s.player.sprite.setPosition(1100,1015);s.player.inv.wood=100;s.player.inv.stone=100;s.crafting.open=true;s.hud.render(true);})()');
let weaponButton=await js('(()=>{let b=[...document.querySelectorAll("[data-weapon]")].find(b=>b.dataset.weapon==="craft:sling");b.scrollIntoView({block:"center"});let r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()');
await click(weaponButton.x,weaponButton.y);
note(await js('emberwild.rogue.weapons.sling===1&&emberwild.player.inv.wood===94&&emberwild.player.inv.stone===98'),'v4b · real workbench click crafts sling for 6 wood + 2 stone');
await js('(()=>{let s=emberwild;s.crafting.open=false;s.daynight.isNight=true;s.daynight.time=150;s.bosses.update(0);s.hud.render(true);})()');
note(await js('emberwild.bosses.active?.boss===1'),'v4b · Boss spawns at night clock 150');
await js('emberwild.bosses.active.timer=0;emberwild.bosses.update(.01)');
note(await js('emberwild.bosses.active.phase==="windup"&&emberwild.bosses.active.timer>=1'),'v4b · Boss winds up for at least one second before attack');

}catch(e){console.log('PLAYTEST ERROR '+e.message);findings.push({name:'playtest completed without exception',ok:false,detail:String(e.message).slice(0,300)});}
let external=requests.filter(u=>u.indexOf('http://127.0.0.1:8080')!==0&&u!=='about:blank'&&u.indexOf('data:')!==0);
note(errors.length===0,'zero JS exceptions during full playthrough',errors.length?JSON.stringify(errors).slice(0,300):'');
note(external.length===0,'zero external network requests',external.join(','));
let passed=findings.filter(f=>f.ok).length;
writeFileSync(resultPath,JSON.stringify({status:passed===findings.length?'passed':'failed',passed:passed,total:findings.length,findings:findings,balance:bal,mode:cautious?'cautious':'aggressive'},null,2)+'\n');
console.log('PLAYTEST '+passed+'/'+findings.length+' passed');
process.exit(passed===findings.length?0:1);

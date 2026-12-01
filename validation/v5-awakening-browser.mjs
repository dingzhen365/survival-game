import {writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {connect} from './v5-cdp.mjs';
const c=await connect(), results=[];
mkdirSync('validation/awakening-shots',{recursive:true});
async function check(name,expression) {
  const detail=await c.js(expression);
  assert.ok(detail,name);
  results.push(name);console.log('PASS '+name);
}
async function shot(id,phase) {
  await c.wait(80);
  const {data}=await c.call('Page.captureScreenshot',{format:'jpeg',quality:85,captureBeyondViewport:false});
  const bytes=Buffer.from(data,'base64');
  assert.ok(bytes.length<=262144,'screenshot exceeds 256KiB');
  writeFileSync(`validation/awakening-shots/${id}-${phase}.jpg`,bytes);
}
// Fixtures freeze scene time and use the real Phaser renderer, weapon classes,
// hit code and DOM card selection. No gameplay method is replaced.
const prepare=id=>`(()=>{
 const s=emberwild;s.rogue.weapons={${id}:2};s.daynight.isNight=true;
 s.player.sprite.setPosition(1900,1700);s.cameras.main.stopFollow();s.cameras.main.centerOn(2010,1700);
 window.v5Damage=s.armory.power('${id}');
 window.v5Targets=[];
 const offsets=${JSON.stringify({axe:[80,150],sword:[80,210],sling:[280],bow:[100,160,220,280],frost:[100,160,220,280],staff:[100,200,230,260]}[id])};
 for(const dx of offsets){const e=s.enemies.spawn(1900+dx,1700);e.hp=1000;e.maxHp=1000;v5Targets.push(e);}
 window.v5Widths=[];
 const line=s.armory.art.lineStyle.bind(s.armory.art);
 s.armory.art.lineStyle=function(width,...args){v5Widths.push(width);return line(width,...args);};
 return !s.armory.cards().some(card=>card.id==='awake-${id}');
})()`;
async function fire(id) {
  if(['axe','sword'].includes(id)) {
    await c.press('Space',' ');
    await c.js('emberwild.armory.update(0)');
  } else {
    await c.js('emberwild.armory.update(0)');
    // Draw a moving projectile before stepping it through four real hitboxes.
    if(id!=='staff') await c.js('emberwild.armory.update(.05)');
  }
}
try {
 for(const id of ['axe','sling','bow','sword','frost','staff']) {
  await c.load('?shot=cover');
  await check(id+' has no awakening at Lv2',prepare(id));
  await c.js(`emberwild.rogue.weapons.${id}=3`);
  await fire(id);await shot(id,'normal');
  await c.js(`(()=>{let s=emberwild;window.v5Normal={hp:v5Targets.map(e=>e.hp),shots:s.armory.projectiles.length,left:s.armory.projectiles[0]?.left,power:s.armory.power('${id}'),canvas:document.querySelector('canvas').toDataURL()};s.armory.projectiles=[];s.armory.clocks={};for(const e of v5Targets){e.hp=1000;e.hit=0;e.sprite.clearTint();}s.player.cooldown=0;const rng=s.cards.rng;s.cards.rng=()=>.999999;try{s.rogue.xp=s.rogue.needed;s.rogue.offer();}finally{s.cards.rng=rng;}})()`);
  await check(id+' Lv3 draws visible epic AWAKEN card',`(()=>{const s=emberwild,i=s.rogue.choices.findIndex(c=>c.id==='awake-${id}'),b=document.querySelector('[data-upgrade="'+i+'"]');window.v5Card=i;return i>=0&&s.rogue.choices[i].rarity==='epic'&&b?.dataset.rarity==='epic'&&b.textContent.includes('AWAKEN')&&b.getBoundingClientRect().width>100;})()`);
  await shot(id,'card');
  // Exercise the pointer path through the actual upgrade button.
  const point=await c.js('(()=>{const r=document.querySelector(`[data-upgrade="${v5Card}"]`).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()');
  for(const type of ['mousePressed','mouseReleased'])await c.call('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount:1});
  await check(id+' selecting card applies awakening and resumes',`emberwild.armory.awakened.includes('${id}')&&!emberwild.paused&&!emberwild.rogue.choices.length&&!emberwild.armory.cards().some(c=>c.id==='awake-${id}')`);
  await fire(id);
  if(id==='axe') await check('axe increases damage by 50% and hits at 150px','v5Targets[1].hp===1000-emberwild.armory.power("axe")&&emberwild.armory.power("axe")===Math.round(v5Normal.power*1.5)&&v5Normal.hp[1]===1000');
  if(id==='sword') await check('sword flame wave reaches 210px','v5Targets[1].hp<1000&&v5Normal.hp[1]===1000');
  if(id==='sling') await check('sling fires three visible projectiles','v5Normal.shots===1&&emberwild.armory.projectiles.length===3&&v5Widths.includes(7)');
  if(['bow','frost'].includes(id)) {
   await check(id+' starts with four penetrations and thick projectile','v5Normal.left===1&&emberwild.armory.projectiles[0].left===4&&v5Widths.includes(7)');
   await c.js('for(let i=0;i<60;i++)emberwild.armory.update(.01)');
   await check(id+' actually damages four aligned targets','v5Targets.every(e=>e.hp<1000)');
   if(id==='frost')await check('frost applies 40% slow to every pierced target','v5Targets.every(e=>e.slow>0&&e.slowFactor===.6)');
  }
  if(id==='staff')await check('staff chains to three extra targets within 180px','v5Normal.hp.slice(1).every(h=>h===1000)&&v5Targets.every(e=>e.hp<1000)&&emberwild.defenses.shots.length>=4');
  await c.wait(80);
  await check(id+' renders changed canvas and visible awakening aura','v5Widths.includes(4)&&document.querySelector("canvas").toDataURL()!==v5Normal.canvas&&document.querySelector(".progress small").textContent.includes("★")');
  await shot(id,'awakened');
 }
 assert.equal(c.errors.length,0,'browser exceptions');
 assert.ok(c.requests.every(url=>url.startsWith('http://127.0.0.1:8080/')||url.startsWith('data:')),'external network request');
} catch(error) {process.exitCode=1;console.error(error);}
finally {
 writeFileSync('validation/v5-awakening-results.json',JSON.stringify({status:process.exitCode?'failed':'passed',checks:results,errors:c.errors},null,2)+'\n');
 c.close();
}

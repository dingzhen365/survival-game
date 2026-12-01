// Compare the same dawn fixture after the fix; run externally with server + CDP.
import assert from 'node:assert/strict';
import {connect} from './v5-cdp.mjs';
import {writeFileSync} from 'node:fs';
const c = await connect(), observations = [];
const inspect = label => c.js(`(()=>{const s=emberwild,v=EW.Save.snapshot(s);return {label:${JSON.stringify(label)},hp:s.player.health,day:s.daynight.day,time:s.daynight.time,night:s.daynight.isNight,paused:s.paused,choices:s.rogue.choices.map(c=>({id:c.id,name:c.name})),xp:s.rogue.xp,level:s.rogue.level,needed:s.rogue.needed,injury:s.curses.pending,plots:s.farming.snapshot(),savedRogue:v.v3.rogue,savedInjury:v.v4b.curses};})()`);
async function record(label) {const state=await inspect(label);observations.push(state);console.log(JSON.stringify(state));return state;}
try {
  await c.load('?shot=cover');
  await c.js(`(()=>{let s=emberwild;s.farming.create(1300,1200,{planted:true,watered:true});s.rogue.level=4;s.rogue.xp=31;s.daynight.time=150;s.daynight.isNight=true;let b=s.bosses.spawn(1);s.player.sprite.setPosition(b.x-45,b.y);s.enemies.hit(b,10000);s.hitStop=0;s.capture=null;s.daynight.time=159.99;})()`);
  // The scene crosses dawn before Rogue.collect sees the nearby Boss XP gems.
  await c.wait(300);
  const dawn=await record('dawn');
  await c.wait(1500);const daylight=await record('daylight after 1.5s');assert.ok(daylight.time>dawn.time+1,'daylight keeps advancing with pending gift');assert.ok(daylight.plots[0].growth>dawn.plots[0].growth,'watered crop keeps growing');
  await c.js('emberwild.farming.plots[0].growth=27.9');
  await c.wait(1500);const ripe=await record('forced growth after 1.5s');assert.equal(ripe.plots[0].stage,2,'berry reaches harvest stage while gift pending');
  await c.press('KeyS','s');
  const saved=await record('S save with pending choice');assert.equal(saved.choices.length,3);
  await c.load();
  await c.js('document.querySelector("[data-action=continue]").click()');
  await c.wait(600);const continued=await record('Continue after 600ms');assert.equal(continued.paused,false);assert.deepEqual(continued.choices,saved.choices,'same pending card IDs/names restored');assert.deepEqual(continued.plots,saved.plots,'mature plot restored exactly');assert.equal(continued.xp,saved.xp);assert.equal(continued.level,saved.level);assert.equal(await c.js('document.querySelectorAll("[data-upgrade]").length'),3,'pending choices visible after Continue');
  for(let n=0;n<12 && await c.js('emberwild.rogue.choices.length');n++) await c.press('Digit1','1');
  await c.wait(500);const selected=await record('after selecting all gifts');assert.equal(selected.paused,false);assert.equal(selected.choices.length,0);assert.ok(selected.time>continued.time,'choosing gifts immediately resumes');console.log('PASS all four dawn/Continue regression checks');
  console.log('FIXTURE_DAWN_HP '+dawn.hp);
  if(c.errors.length)throw Error('Browser exceptions: '+JSON.stringify(c.errors));
} finally {
  writeFileSync('validation/diag-v5-pause-results.json',JSON.stringify({observations,errors:c.errors},null,2)+'\n');
  c.close();
}

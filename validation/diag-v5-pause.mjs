// Run against the unmodified v4 build first; requires an external server + CDP browser.
import {connect} from './v5-cdp.mjs';
import {writeFileSync} from 'node:fs';
const c = await connect(), observations = [];
const inspect = label => c.js(`(()=>{const s=emberwild,v=EW.Save.snapshot(s);return {label:${JSON.stringify(label)},hp:s.player.health,day:s.daynight.day,time:s.daynight.time,night:s.daynight.isNight,paused:s.paused,choices:s.rogue.choices.map(c=>({id:c.id,name:c.name})),xp:s.rogue.xp,needed:s.rogue.needed,injury:s.curses.pending,plots:s.farming.snapshot(),savedRogue:v.v3.rogue,savedInjury:v.v4b.curses};})()`);
async function record(label) {const state=await inspect(label);observations.push(state);console.log(JSON.stringify(state));return state;}
try {
  await c.load('?shot=cover');
  await c.js(`(()=>{let s=emberwild;s.farming.create(1300,1200,{planted:true,watered:true});s.rogue.level=4;s.rogue.xp=31;s.daynight.time=150;s.daynight.isNight=true;let b=s.bosses.spawn(1);s.player.sprite.setPosition(b.x-45,b.y);s.enemies.hit(b,10000);s.hitStop=0;s.capture=null;s.daynight.time=159.99;})()`);
  // The scene crosses dawn before Rogue.collect sees the nearby Boss XP gems.
  await c.wait(300);
  const dawn=await record('dawn');
  await c.wait(1500);await record('daylight after 1.5s');
  await c.js('emberwild.farming.plots[0].growth=27.9');
  await c.wait(1500);await record('forced growth after 1.5s');
  await c.press('KeyS','s');
  await record('S save with pending choice');
  await c.load();
  await c.js('document.querySelector("[data-action=continue]").click()');
  await c.wait(600);await record('Continue after 600ms');
  for(let n=0;n<12 && await c.js('emberwild.rogue.choices.length');n++) await c.press('Digit1','1');
  await c.wait(500);await record('after selecting all gifts');
  console.log('FIXTURE_DAWN_HP '+dawn.hp);
  if(c.errors.length)throw Error('Browser exceptions: '+JSON.stringify(c.errors));
} finally {
  writeFileSync('validation/diag-v5-pause-results.json',JSON.stringify({observations,errors:c.errors},null,2)+'\n');
  c.close();
}

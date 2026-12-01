import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const read=name=>JSON.parse(readFileSync('validation/v6b-night-'+name+'-results.json','utf8'));
const baseline=read('760b0ba'),matched=read('matched'),expanded=read('current');
assert.equal(baseline.length,9);assert.equal(matched.length,9);
for(let i=0;i<baseline.length;i++){
 const clean=({revision,geometry,...metrics})=>metrics;
 assert.deepEqual(clean(matched[i]),clean(baseline[i]),'same geometry and controller: '+baseline[i].seed+'/'+baseline[i].style+'/'+baseline[i].cadence);
}
const summary={scope:'Node fixed-step comparison; no browser/frame-rate evidence',wiringParity:'9/9 identical complete metric records against 760b0ba with matched v5 geometry',careful:baseline.filter(x=>x.style==='careful').map(b=>{let e=expanded.find(e=>e.seed===b.seed&&e.style===b.style);return {seed:b.seed,v5HP:b.hp,v6HP:e.hp,v5Hits:b.hits,v6Hits:e.hits,v5Damage:b.damage,v6Damage:e.damage,v5FireHealing:b.fireHealing,v6FireHealing:e.fireHealing,v5EatHealing:b.eatHealing,v6EatHealing:e.eatHealing,v5DawnHealing:b.dawnHealing,v6DawnHealing:e.dawnHealing,v5Kills:b.kills,v6Kills:e.kills,v5Spawned:b.spawned,v6Spawned:e.spawned};})};
writeFileSync('validation/v6b-night-comparison.json',JSON.stringify(summary,null,2)+'\n');console.log('PASS '+summary.wiringParity);console.log(JSON.stringify(summary.careful));

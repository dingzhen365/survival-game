import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {E,scene,locate} from './v6b-night-harness.mjs';
const rows=[],fixtures={};
const matched=process.env.V6B_MATCHED==='1';
const baseline=matched?JSON.parse(readFileSync('validation/v6b-night-fixtures.json','utf8')):null;
// Same controller, time step and approximate collision integrator for both
// revisions. This measures rules, not browser rendering or real input latency.
function simulate(seed,style='careful',cadence=.44){
 const s=scene(null,seed),p=s.player,w=s.worldMap;
 if(process.env.V6B_REVISION)fixtures[seed]={nodes:w.nodes.map(n=>({type:n.type,x:n.x,y:n.y})),structures:w.structures.map(o=>({type:o.type,x:o.x,y:o.y}))};
 if(matched){
  w.structures=w.structures.filter(o=>baseline[seed].structures.some(b=>b.type===o.type&&b.x===o.x&&b.y===o.y));
  assert.equal(JSON.stringify(w.structures.map(o=>({type:o.type,x:o.x,y:o.y}))),JSON.stringify(baseline[seed].structures));
  w.width=2560;w.height=2240;w.scale=1;w.pond={x:665,y:700,r:140};w.lakes=[];
  w.nodes=[];for(let n of baseline[seed].nodes)w.node(n.type,n.x,n.y);
 }

 const m={revision:process.env.V6B_REVISION||'v6b',seed,style,cadence,geometry:matched?'v5 matched':process.env.V6B_REVISION?'v5':'expanded v6',scope:'Node fixed-step rules; approximate collisions; no rendering/real input',damage:{},hits:{},attempts:{},fireHealing:0,eatHealing:0,cardHealing:0,dawnHealing:0,eats:0,spawned:0,maxEnemies:0,fireSeconds:0,cards:[]};
 let clock=0,nextInput=0,minHP=p.health;
 const hurt=p.damage.bind(p);p.damage=n=>{const stack=new Error().stack,origin=stack.match(/src\/(enemies|ranged|bosses|v5-territories|v6-poi)\.js/)?.[1],source=({enemies:'contact',ranged:'spit',bosses:'boss charge','v5-territories':'territory','v6-poi':'spider'})[origin]||'unknown';m.attempts[source]=(m.attempts[source]||0)+1;let hp=p.health;hurt(n);if(p.health<hp){m.hits[source]=(m.hits[source]||0)+1;m.damage[source]=(m.damage[source]||0)+hp-p.health;}};
 const eat=p.eat.bind(p);p.eat=()=>{let hp=p.health,food=p.inv.food;eat();m.eatHealing+=Math.max(0,p.health-hp);if(p.inv.food<food)m.eats++;};
 const dayUpdate=s.daynight.update.bind(s.daynight);s.daynight.update=dt=>{let hp=p.health,day=s.daynight.day;dayUpdate(dt);if(s.daynight.day>day)m.dawnHealing+=Math.max(0,p.health-hp);};
 const spawn=s.enemies.spawn.bind(s.enemies);s.enemies.spawn=(...a)=>{m.spawned++;return spawn(...a);};
 const update=p.update.bind(p);p.update=dt=>{let hp=p.health,warm=s.daynight.nearFire(p)&&p.hunger>20;update(dt);if(warm){m.fireSeconds+=dt;m.fireHealing+=Math.max(0,p.health-hp);}};
 locate(s,1100,1015);if(style==='careful')assert.ok(s.armory.craft('sling'));locate(s,1240,1145);
 s.daynight.time=100;s.daynight.isNight=true;s.daynight.wasNight=true;
 function integrate(sprite,dt,radius=9){let v=sprite.body.velocity,x=sprite.x+v.x*dt,y=sprite.y+v.y*dt;
  const blocked=(x,y)=>w.water(x,y)||w.structures.some(o=>o.block&&o.hp>0&&Math.abs(x-o.x)<(o.type.includes('wall')?29:20)+radius&&Math.abs(y-(o.y-7))<14+radius)||w.nodes.some(n=>!n.dead&&n.block&&Math.abs(x-n.x)<15+radius&&Math.abs(y-n.y)<12+radius);
  if(!blocked(x,sprite.y))sprite.x=Math.max(25,Math.min((w.width||2560)-25,x));if(!blocked(sprite.x,y))sprite.y=Math.max(25,Math.min((w.height||2240)-25,y));
 }
 for(let step=0;step<60*150&&!p.nights&&!s.ended&&!s.curses.pending;step++){
  clock=step/60;
  while(s.rogue.choices.length&&!s.curses.pending){let i=style==='careful'?s.rogue.choices.findIndex(c=>['damage','up-sling','up-axe'].includes(c.id)):0;if(i<0)i=0;let hp=p.health;m.cards.push(s.rogue.choices[i].id);s.rogue.choose(i);m.cardHealing+=Math.max(0,p.health-hp);}
  let e=s.enemies.nearest(p,800);
  if(style==='careful'){
   let dx=0,dy=0;if(e){let direction=E.distance(p,e)>185?1:-1;dx=(e.x-p.x)*direction;dy=(e.y-p.y)*direction;let b=s.bosses.active;if(b?.phase==='windup'){dx=-(b.y-p.y);dy=b.x-p.x;}let len=Math.hypot(dx,dy)||1;dx/=len;dy/=len;if(p.x<1000)dx=Math.abs(dx);if(p.x>1500)dx=-Math.abs(dx);if(p.y<950)dy=Math.abs(dy);if(p.y>1400)dy=-Math.abs(dy);}
   p.keys.A.isDown=dx<-.25;p.keys.D.isDown=dx>.25;p.keys.W.isDown=dy<-.25;p.keys.S.isDown=dy>.25;
   if(e&&E.distance(p,e)<88&&p.cooldown<=0){p.attack();p.cooldown=s.awakening.attackDelay;}if(e&&E.distance(p,e)<58)s.awakening.dash();
  }else if(clock>=nextInput){
   nextInput=clock+cadence;
   if(p.health<25){let f=w.structures.find(o=>o.type==='fire');locate(s,f.x,f.y+35);}
   else if(s.rogue.gems.length){let g=s.rogue.gems[0];locate(s,g.x,g.y);}
   else if(e){locate(s,e.x-46,e.y);p.attack();p.cooldown=s.awakening.attackDelay;}
  }
  const dt=1/60;p.update(dt);w.update(dt);s.daynight.update(dt);s.enemies.update(dt);E.updateV3(s,dt);
  integrate(p.sprite,dt);for(let e of s.enemies.list)if(e.hp>0)integrate(e.sprite,dt,14);
  m.maxEnemies=Math.max(m.maxEnemies,s.enemies.list.filter(e=>e.hp>0).length);minHP=Math.min(minHP,p.health);
 }
 Object.assign(m,{hp:p.health,minHP,seconds:clock+1/60,kills:s.rogue.kills,coins:s.rogue.earned,level:s.rogue.level,bosses:[...s.bosses.defeated],nights:p.nights,deaths:s.curses.deaths,ended:s.ended});
 for(let key of ['hp','minHP','seconds','fireHealing','fireSeconds','eatHealing','cardHealing'])m[key]=Math.round(m[key]*1000)/1000;
 rows.push(m);console.log('NIGHT_DIAG '+JSON.stringify(m));return m;
}
for(let seed of [82731,3384086517,7910812]){
 simulate(seed);simulate(seed,'contact',.44);simulate(seed,'contact',.9);
}
if(process.env.V6B_REVISION)writeFileSync('validation/v6b-night-fixtures.json',JSON.stringify(fixtures)+'\n');
writeFileSync('validation/v6b-night-'+(matched?'matched':process.env.V6B_REVISION||'current')+'-results.json',JSON.stringify(rows,null,2)+'\n');

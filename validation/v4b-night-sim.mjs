import assert from 'node:assert/strict';
// Integrates the shipped fixed-step rules. Physics services are doubles: movement,
// water rejection and coarse obstacle rectangles are integrated here, not Phaser.
export function nightSimulation({check,E,locate}){
 check('Careful player night 1 simulation completes Boss and dawn at >=60 HP',s=>{
  locate(s,1100,1015);assert.ok(s.armory.craft('sling'));locate(s,1240,1145);
  s.daynight.time=100;s.daynight.isNight=true;s.daynight.wasNight=true;
  let hits=0,minHP=100,steps=0;
  const damage=s.player.damage.bind(s.player);s.player.damage=n=>{let hp=s.player.health;damage(n);if(s.player.health<hp)hits++;};
  function integrate(sprite,dt,radius=9){let v=sprite.body.velocity,x=sprite.x+v.x*dt,y=sprite.y+v.y*dt;
   const blocked=(x,y)=>s.worldMap.water(x,y)||s.worldMap.structures.some(o=>o.block&&o.hp>0&&Math.abs(x-o.x)<(o.type.includes('wall')?29:20)+radius&&Math.abs(y-(o.y-7))<14+radius)||s.worldMap.nodes.some(n=>!n.dead&&n.block&&Math.abs(x-n.x)<15+radius&&Math.abs(y-n.y)<12+radius);
   if(!blocked(x,sprite.y))sprite.x=Math.max(25,Math.min(2535,x));if(!blocked(sprite.x,y))sprite.y=Math.max(25,Math.min(2215,y));
  }
  for(;steps<60*150&&!s.player.nights;steps++){
   while(s.rogue.choices.length&&!s.curses.pending){let preferred=s.rogue.choices.findIndex(c=>c.id==='damage'||c.id==='up-sling'||c.id==='up-axe');s.rogue.choose(preferred>=0?preferred:0);}
   assert.equal(s.curses.pending,null,'careful run must not use knockout recovery');assert.equal(s.ended,false);
   let p=s.player,nearest=s.enemies.nearest(p,800),dx=0,dy=0;
   if(nearest){let distance=E.distance(p,nearest),toward=distance>185?1:-1;dx=(nearest.x-p.x)*toward;dy=(nearest.y-p.y)*toward;
    // Sidestep the telegraphed charge location; keep to the central clearing.
    let boss=s.bosses.active;if(boss?.phase==='windup'){dx=-(boss.y-p.y);dy=boss.x-p.x;}
    let length=Math.hypot(dx,dy)||1;dx/=length;dy/=length;
    if(p.x<1000)dx=Math.abs(dx);if(p.x>1500)dx=-Math.abs(dx);if(p.y<950)dy=Math.abs(dy);if(p.y>1400)dy=-Math.abs(dy);
   }
   p.keys.A.isDown=dx<-.25;p.keys.D.isDown=dx>.25;p.keys.W.isDown=dy<-.25;p.keys.S.isDown=dy>.25;
   if(nearest&&E.distance(p,nearest)<88&&p.cooldown<=0){p.attack();p.cooldown=s.awakening.attackDelay;}
   if(nearest&&E.distance(p,nearest)<58)s.awakening.dash();
   let dt=1/60;p.update(dt);s.worldMap.update(dt);s.daynight.update(dt);s.enemies.update(dt);E.updateV3(s,dt);
   integrate(p.sprite,dt);for(let e of s.enemies.list)if(e.hp>0)integrate(e.sprite,dt,14);
   minHP=Math.min(minHP,p.health);
  }
  console.log('NIGHT1 SIM '+JSON.stringify({hp:s.player.health,minHP,hits,seconds:steps/60,kills:s.rogue.kills,level:s.rogue.level,bosses:s.bosses.defeated,scope:'fixed-step class simulation with approximate collisions, not real input'}));
  assert.equal(s.player.nights,1,'night must complete, including Boss');assert.equal(s.bosses.defeated.join(','),'1');assert.ok(s.player.health>=60,'careful-player HP '+s.player.health+' must be >=60');
 });
}

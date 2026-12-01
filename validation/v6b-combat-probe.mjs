// Read-only instrumentation around actual browser services. No balance changes.
export const installCombatProbe=`(()=>{
 const s=emberwild,p=s.player,d=s.daynight,r=s.rogue;
 const m={seed:s.worldMap.seed,damage:{},hits:{},attempts:{},fireHealing:0,eatHealing:0,cardHealing:0,dawnHealing:0,eats:0,spawned:0,maxEnemies:0,simSteps:0,simSeconds:0,frames:0,frameMS:0,maxFrameMS:0,slowFrames:0,cards:[]};
 const damage=p.damage.bind(p);p.damage=function(n){let stack=new Error().stack,origin=stack.match(/src\\/(enemies|ranged|bosses|v5-territories|v6-poi)\\.js/)?.[1],source=({enemies:'contact',ranged:'spit',bosses:'boss charge','v5-territories':'territory','v6-poi':'spider'})[origin]||'unknown';m.attempts[source]=(m.attempts[source]||0)+1;let hp=this.health;let result=damage(n);if(this.health<hp){m.hits[source]=(m.hits[source]||0)+1;m.damage[source]=(m.damage[source]||0)+hp-this.health;}return result;};
 const update=p.update.bind(p);p.update=function(dt){let hp=this.health,warm=d.nearFire(this)&&this.hunger>20;let result=update(dt);if(warm)m.fireHealing+=Math.max(0,this.health-hp);m.simSteps++;m.simSeconds+=dt;m.maxEnemies=Math.max(m.maxEnemies,s.enemies.list.filter(e=>e.hp>0).length);return result;};
 const eat=p.eat.bind(p);p.eat=function(){let hp=this.health,inv=JSON.stringify(this.inv);let result=eat();m.eatHealing+=Math.max(0,this.health-hp);if(JSON.stringify(this.inv)!==inv)m.eats++;return result;};
 const choose=r.choose.bind(r);r.choose=function(i){let hp=p.health,c=this.choices[i];let result=choose(i);if(c)m.cards.push(c.id);m.cardHealing+=Math.max(0,p.health-hp);return result;};
 const dayUpdate=d.update.bind(d);d.update=function(dt){let hp=p.health,day=this.day;let result=dayUpdate(dt);if(this.day>day)m.dawnHealing+=Math.max(0,p.health-hp);return result;};
 const spawn=s.enemies.spawn.bind(s.enemies);s.enemies.spawn=function(...args){m.spawned++;return spawn(...args);};
 const frame=s.update.bind(s);s.update=function(time,delta){if(!this.capture&&!this.paused&&!r.choices.length){m.frames++;m.frameMS+=delta;m.maxFrameMS=Math.max(m.maxFrameMS,delta);if(delta>1000/30)m.slowFrames++;}return frame(time,delta);};
 window.v6bCombatProbe=()=>({...m,meanFrameMS:m.frameMS/Math.max(1,m.frames),hp:p.health,kills:r.kills,earned:r.earned,level:r.level,nights:p.nights,deaths:s.curses.deaths});
})()`;

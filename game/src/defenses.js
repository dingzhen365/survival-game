'use strict';
EW.Defenses=class {
 constructor(s){this.s=s;this.shots=[];}
 maintain(){
  for(let o of this.s.worldMap.structures.filter(o=>o.type==='turret')){
   let upkeep=Math.max(0,2-(this.s.supportCards?.stats.upkeep||0));
   o.powered=this.s.rogue.coins>=upkeep;
   if(o.powered)this.s.rogue.coins-=upkeep;
   o.sprite.setTint(o.powered?0xffffff:0x68736b);
  }
 }
 shoot(source,target,damage,color){
  let line=this.s.add.graphics().setDepth(8100);
  line.lineStyle(3,color,.9).lineBetween(source.x,source.y-25,target.x,target.y-15);
  this.shots.push({art:line,life:.12});
  this.s.enemies.hit(target,damage);
 }
 upgrade(){
  let s=this.s,o=s.worldMap.structures.find(o=>o.type==='wall'&&!o.stone&&EW.distance(o,s.player)<80);
  if(!o)return false;
  if(s.player.inv.wood<5){s.message('Stone wall upgrade · need 5 wood');return true;}
  s.player.inv.wood-=5;
  o.stone=true;
  o.hp=200;
  o.sprite.setTint(0xb1c4ca);
  s.message('Stone wall · 200 health · blocks and absorbs attacks');
  return true;
 }
 update(dt){
  let s=this.s;
  for(let shot of [...this.shots]){
   shot.life-=dt;
   if(shot.life<=0){shot.art.destroy();this.shots.splice(this.shots.indexOf(shot),1);}
  }
  for(let o of s.worldMap.structures){
   o.clock=Math.max(0,(o.clock||0)-dt);
   if(o.type==='turret'&&o.powered&&s.daynight.isNight&&o.clock===0){
    let e=s.enemies.nearest(o,310*(1+(s.supportCards?.stats.range||0)));
    if(e){this.shoot(o,e,24,0xffc767);o.clock=.85;}
   }
   if(o.type==='spikes'&&o.clock===0){
    for(let e of s.enemies.list)if(e.hp>0&&EW.distance(o,e)<44+(s.supportCards?.stats.trapRange||0))s.enemies.hit(e,9);
    o.clock=.45;
   }
   if(o.type==='wall'&&o.hp>0){
    let e=s.enemies.nearest(o,62);
    if(e&&o.clock===0){
     o.hp-=7;
     o.clock=1;
     if(o.hp<=0){o.sprite.setAlpha(.2);if(o.block)o.block.disableBody(true,true);}
    }
   }
  }
 }
 snapshot(){return this.s.worldMap.structures.filter(o=>['wall','turret'].includes(o.type)).map(o=>({x:o.x,y:o.y,hp:o.hp,stone:!!o.stone,powered:!!o.powered}));}
 restore(v){
  for(let saved of v||[]){
   let o=this.s.worldMap.structures.find(o=>o.x===saved.x&&o.y===saved.y);
   if(!o)continue;
   Object.assign(o,saved);
   if(o.stone)o.sprite.setTint(0xb1c4ca);
   if(o.hp<=0&&o.block){o.block.disableBody(true,true);o.sprite.setAlpha(.2);}
  }
 }
};

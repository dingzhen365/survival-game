'use strict';
// Spitters share the wave schedule, but their attacks travel through the world.
(()=>{
 const textures=EW.makeTextures;
 EW.makeTextures=function(s){textures(s);let g=s.make.graphics({add:false});
 g.fillStyle(0x6e397b).fillTriangle(3,36,23,2,43,36);
 g.fillStyle(0xc985b3).fillTriangle(10,30,23,6,36,30);
 g.fillStyle(0xffe698).fillRect(14,17,5,5).fillRect(28,17,5,5);
 g.fillStyle(0x422a57).fillRect(19,27,9,6);g.generateTexture('spitter',46,42);g.destroy();};
 EW.Ranged=class{
  constructor(s){this.s=s;this.shots=[];this.blocked=0;this.fired=0;this.art=s.add.graphics().setDepth(8200);}
  make(e){e.kind='spitter';e.hp=e.maxHp=44;e.spitClock=1.2;e.windup=0;e.sprite.setTexture('spitter');return e;}
  fire(e,target=this.s.player){let dx=target.x-e.x,dy=target.y-e.y,len=Math.hypot(dx,dy)||1;
   this.shots.push({x:e.x,y:e.y-8,vx:dx/len*155,vy:dy/len*155,life:3});this.fired++;}
  update(dt){let s=this.s,g=this.art;g.clear();
   for(let e of s.enemies.list){if(e.kind!=='spitter'||e.hp<=0)continue;
    e.spitClock-=dt;let d=EW.distance(e,s.player);
    if(s.daynight.isNight&&d<235){e.sprite.setVelocity(0);if(e.spitClock<=0&&!e.windup)e.windup=.65;
     if(e.windup>0){e.windup-=dt;e.sprite.setTint(0xffe6a0);g.lineStyle(2,0xf8bcdb,.7).strokeCircle(e.x,e.y-12,24+(1-e.windup/.65)*12);
      if(e.windup<=0){this.fire(e);e.windup=0;e.spitClock=2.8;}}
    }
   }
   for(let q of [...this.shots]){let steps=Math.max(1,Math.ceil(dt*155/8));
    for(let j=0;j<steps&&q.life>0;j++){q.x+=q.vx*dt/steps;q.y+=q.vy*dt/steps;
     let wall=s.worldMap.structures.find(o=>o.hp>0&&['wall','stonewall','reinforcedwall','reinforcedstone'].includes(o.type)&&Math.abs(q.x-o.x)<34&&Math.abs(q.y-(o.y-10))<26);
     if(wall){q.life=0;this.blocked++;s.floatText(wall.x,wall.y-50,'BLOCK','#b9dfc8');break;}
     if(Math.hypot(q.x-s.player.x,q.y-(s.player.y-8))<19){s.player.damage(8);q.life=0;}
    }
    q.life-=dt;if(q.life<=0)this.shots.splice(this.shots.indexOf(q),1);
    else{g.fillStyle(0xffc6e6).fillCircle(q.x,q.y,6);g.lineStyle(2,0x8c487e).strokeCircle(q.x,q.y,8);}
   }
  }
 };
 const wave=EW.Roguelike.prototype.spawnWave;
 EW.Roguelike.prototype.spawnWave=function(n){let start=this.s.enemies.list.length;wave.call(this,n);
  if(this.s.ranged&&(n>=2||this.s.daynight.day>=2))this.s.enemies.list.slice(start).forEach((e,i)=>{if(i%3===0)this.s.ranged.make(e);});};
 const update=EW.Enemies.prototype.update;
 EW.Enemies.prototype.update=function(dt){update.call(this,dt);this.s.ranged?.update(dt);};
 const init=EW.initV3;EW.initV3=function(s){init(s);s.ranged=new EW.Ranged(s);};
})();

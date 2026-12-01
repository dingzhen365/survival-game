'use strict';
(()=>{
 EW.Bosses=class{
  constructor(s){this.s=s;this.defeated=[];this.relics=[];this.active=null;this.art=s.add.graphics().setDepth(8300);this.banner=0;}
  spawn(tier){if(this.active?.hp>0||this.defeated.includes(tier)||tier>3)return;
   let s=this.s,x=Phaser.Math.Clamp(s.player.x+260,70,2490),y=Phaser.Math.Clamp(s.player.y,70,2170);
   if(s.worldMap.water(x,y)){x=s.player.x;y=s.player.y-180;}
   let e=s.enemies.spawn(x,y);Object.assign(e,{boss:tier,kind:'boss',hp:[0,180,300,460][tier]*(s.curses?.multiplier('foes')||1),maxHp:[0,180,300,460][tier]*(s.curses?.multiplier('foes')||1),phase:'rest',timer:1.8,pattern:0});this.active=e;
   s.message(['','BRAMBLE GUARDIAN · SMALL BOSS','ASH HERALD · MEDIUM BOSS','THE HOLLOW CROWN · FINAL BOSS'][tier]+' · red marks warn before attacks');return e;
  }
  killed(e){if(this.defeated.includes(e.boss))return;let s=this.s;this.defeated.push(e.boss);this.relics.push('Boss seal '+e.boss);s.cards.stats.damage+=.08;let gold=Math.round(10*e.boss*(s.curses?.multiplier('gold')||1)*100)/100;s.rogue.coins=Math.round((s.rogue.coins+gold)*100)/100;
   for(let i=0;i<12;i++){let a=i*Math.PI/6,x=e.x+Math.cos(a)*45,y=e.y+Math.sin(a)*45;this.s.rogue.gems.push({x,y,value:4,sprite:s.add.star(x,y-9,4,4,10,0xffd36b).setDepth(y+2)});}
   s.curses?.clear(0);s.armory?.bossDrop(e.boss);this.active=null;this.banner=5;s.message('BOSS '+e.boss+' DEFEATED · exclusive seal: +8% weapon damage · +48 XP gems · +'+gold+' gold · 1 injury cleared');
  }
  update(dt){if(this.s.restoring)return;let s=this.s,g=this.art;g.clear();this.banner=Math.max(0,this.banner-dt);
   let tier=s.player.nights+1;if(s.daynight.isNight&&s.daynight.time>=150&&tier<=3&&!this.defeated.includes(tier))this.spawn(tier);
   let e=this.active;if(!e||e.hp<=0)return;
   e.sprite.setScale(1.5+e.boss*.3);e.timer-=dt;
   if(e.phase==='rest'){e.sprite.setTint([0,0x9ac66e,0xd77c88,0xbc8eff][e.boss]);if(e.timer<=0){e.phase='windup';e.timer=1.1;e.target={x:s.player.x,y:s.player.y};e.pattern=(e.pattern+1)%e.boss;}}
   if(e.phase==='windup'){e.sprite.setVelocity(0).setTint(0xff665c);g.lineStyle(3,0xff5544,.9).strokeCircle(e.target.x,e.target.y,55);g.lineBetween(e.x,e.y,e.target.x,e.target.y);
    if(e.timer<=0){if(e.pattern===0){let d=EW.distance(e,e.target)||1;e.vx=(e.target.x-e.x)/d*270;e.vy=(e.target.y-e.y)/d*270;e.phase='charge';e.timer=.65;}
     else if(e.pattern===1){for(let i=0;i<10;i++){let a=i*Math.PI/5;s.ranged.shots.push({x:e.x,y:e.y-8,vx:Math.cos(a)*125,vy:Math.sin(a)*125,life:3});}e.phase='rest';e.timer=2.8;}
     else{for(let i=0;i<3;i++)s.enemies.spawn(e.x+(i-1)*55,e.y+65);e.phase='rest';e.timer=3.2;}}
   }else if(e.phase==='charge'){e.sprite.setVelocity(e.vx,e.vy);g.lineStyle(8,0xffa663,.6).lineBetween(e.x,e.y,e.x-e.vx*.18,e.y-e.vy*.18);if(EW.distance(e,s.player)<48)s.player.damage(14);if(e.timer<=0){e.phase='rest';e.timer=2.5;}}
  }
 };
 const hit=EW.Enemies.prototype.hit;EW.Enemies.prototype.hit=function(e,n){let alive=e.hp>0;hit.call(this,e,n);if(alive&&e.hp<=0&&e.boss)this.s.bosses.killed(e);};
 const update=EW.Enemies.prototype.update;EW.Enemies.prototype.update=function(dt){update.call(this,dt);this.s.bosses?.update(dt);};
 const dawn=EW.DayNight.prototype.update;EW.DayNight.prototype.update=function(dt){let b=this.s.bosses;if(b&&this.isNight&&b.defeated.length<3&&(!b.defeated.includes(this.s.player.nights+1)||b.active?.hp>0)&&this.time+dt>=160)this.time=159.9-Math.min(dt,.1);dawn.call(this,dt);};
 const light=EW.Crafting.prototype.lightBeacon;EW.Crafting.prototype.lightBeacon=function(){if(this.s.bosses&&this.s.bosses.defeated.length<3){this.s.message('Light the beacon after all 3 night Bosses fall · F offers by hand');return;}return light.call(this);};
 const init=EW.initV3;EW.initV3=function(s){init(s);s.bosses=new EW.Bosses(s);};
 const render=EW.HUD.prototype.render;EW.HUD.prototype.render=function(force){render.call(this,force);let b=this.s.bosses;if(!b)return;let e=b.active;if(e?.hp>0||b.banner>0){let div=document.createElement('div');div.className='boss-status panel';div.textContent=e?.hp>0?'BOSS '+e.boss+' · '+Math.ceil(e.hp)+'/'+Math.ceil(e.maxHp)+' HP · '+(e.phase==='windup'?'RED MARK: DODGE NOW':e.phase.toUpperCase()):'BOSS DEFEATED · EXCLUSIVE SEAL +8% DAMAGE · 48 XP';this.root.querySelector('.v3hud')?.appendChild(div);}};
 const snap=EW.Save.snapshot.bind(EW.Save);EW.Save.snapshot=function(s){let v=snap(s),b=s.bosses,e=b.active;v.v4b.bosses={defeated:[...b.defeated],relics:[...b.relics],active:e&&e.hp>0?{tier:e.boss,hp:e.hp,x:e.x,y:e.y}:null};return v;};
 const restore=EW.Save.restore.bind(EW.Save);EW.Save.restore=function(s){let v=s.pendingSave?.v4b?.bosses;restore(s);if(v){s.bosses.defeated=[...v.defeated];s.bosses.relics=[...v.relics];if(v.active){let e=s.bosses.spawn(v.active.tier);e.hp=v.active.hp;e.x=v.active.x;e.y=v.active.y;e.sprite.setPosition(e.x,e.y);}}};
})();

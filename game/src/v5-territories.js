'use strict';
(()=>{
 // Territory descriptors keep home, warning, chase and regeneration rules together.
 EW.TerritoryKinds={wolf:{radius:220,attackRadius:170,leash:270,count:3,hp:50,damage:7,respawnDays:2}};
 EW.Territories=class{
  constructor(s){this.s=s;this.nests=[];this.units=[];this.art=s.add.graphics().setDepth(5);this.effects=s.add.graphics().setDepth(8350);let x=1940,y=680;for(let j=0;j<20&&s.worldMap.water(x,y);j++)x-=24;this.addNest('wolf',x,y);}
  addNest(kind,x,y,state={}){let n={kind,x,y,hp:80,broken:false,provoked:false,emptyDay:null,...state};this.nests.push(n);if(!state.units)for(let i=0;i<EW.TerritoryKinds[kind].count;i++)this.spawn(n,i);return n;}
  spawn(n,index,state={}){
   let d=EW.TerritoryKinds[n.kind],angle=index*Math.PI*2/d.count,x=n.x+Math.cos(angle)*65,y=n.y+Math.sin(angle)*50;
   if(this.s.worldMap.water(x,y)){x=n.x;y=n.y;}
   let e=this.s.enemies.spawn(x,y);Object.assign(e,{territory:true,nest:n,kind:n.kind,hp:d.hp,maxHp:d.hp,mode:'guard',bite:0,index,...state});e.sprite.setTexture('wolf').setOrigin(.5,.83).setPosition(e.x,e.y).setScale(1);this.units.push(e);return e;
  }
  hit(e,damage){if(e.hp<=0)return;e.hp=Math.max(0,e.hp-damage);e.mode='attack';e.nest.alert=true;e.sprite.setTint(0xffc498);this.s.floatText(e.x,e.y-42,'-'+damage,'#ffd0a0');if(e.hp>0)return;e.sprite.destroy();e.shadow.destroy();let i=this.s.player.inv;i.meat=(i.meat||0)+3;i.hide=(i.hide||0)+1;let fang=(e.index+this.s.daynight.day)%3===0;if(fang)i.fang=(i.fang||0)+1;this.s.message('Wolf hunted · +3 meat / +1 hide'+(fang?' / +1 fang (bench honing)':''));if(!this.units.some(w=>w.nest===e.nest&&w.hp>0))e.nest.emptyDay=this.s.daynight.day;}
  dismantle(){let s=this.s,n=this.nests.find(n=>!n.broken&&EW.distance(n,s.player)<65);if(!n)return false;
   n.hp=Math.max(0,n.hp-20);n.alert=true;
   if(!n.provoked){n.provoked=true;this.spawn(n,3);this.spawn(n,4);s.message('DEN ALARM · dismantling calls two more wolves · retreat beyond the tracks');}
   else s.message('Wolf den dismantling · '+n.hp+'/80 · wolves surround you');
   if(!n.hp){n.broken=true;n.breakClock=12;let i=s.player.inv;i.wood+=8;i.parts=(i.parts||0)+2;s.message('Den removed · +8 wood / +2 parts · escape the remaining pack');}return true;
  }
  update(dt){let s=this.s,p=s.player,g=this.effects;g.clear();
   for(let n of this.nests){let d=EW.TerritoryKinds[n.kind],distance=EW.distance(n,p),live=this.units.filter(e=>e.nest===n&&e.hp>0);
    if(n.broken)n.breakClock=Math.max(0,(n.breakClock||0)-dt);
    if(!n.broken&&!live.length&&n.emptyDay!==null&&s.daynight.day-n.emptyDay>=d.respawnDays){this.spawn(n,this.units.filter(e=>e.nest===n).length);n.emptyDay=null;}
    if(distance>d.leash)n.alert=false;
    else if(distance<d.attackRadius)n.alert=true;
    for(let e of live){if(e.sprite.active===false){e.hp=0;n.emptyDay=s.daynight.day;continue;}e.x=e.sprite.x;e.y=e.sprite.y;e.bite=Math.max(0,e.bite-dt);let pd=EW.distance(e,p),homeDistance=EW.distance(e,n),attack=n.alert&&distance<=d.leash&&homeDistance<d.leash;
     e.mode=attack?'attack':distance<d.radius?'alert':'return';
     let angle=e.index*2.1,tx=n.x+Math.cos(angle)*55,ty=n.y+Math.sin(angle)*45,speed=55;
     if(attack){let surround=angle+s.daynight.time*.25;tx=p.x+Math.cos(surround)*25;ty=p.y+Math.sin(surround)*25;speed=s.daynight.isNight?100:95;if(pd<39&&e.bite<=0){p.damage(d.damage);e.bite=1.3;}}
     else e.hp=Math.min(d.hp,e.hp+dt*3);
     let len=Math.hypot(tx-e.x,ty-e.y)||1,nx=e.x+(tx-e.x)/len*12,ny=e.y+(ty-e.y)/len*12;
     if(s.worldMap.water(nx,ny))e.sprite.setVelocity(0);else if(len>7)e.sprite.setVelocity((tx-e.x)/len*speed,(ty-e.y)/len*speed);else e.sprite.setVelocity(0);
     e.sprite.setFlipX(tx<e.x).setDepth(e.y).setTint(attack?0xdcb6a0:0xb6bcc1);e.shadow.setPosition(e.x,e.y+3).setDepth(e.y-1);
     if(e.mode==='alert'){g.lineStyle(2,0xf3c97a).strokeCircle(e.x,e.y-38,6);}if(attack)g.fillStyle(0xff9379).fillRect(e.x-6,e.y-27,3,3).fillRect(e.x+5,e.y-27,3,3);
     g.fillStyle(0x213a35).fillRect(e.x-18,e.y-45,36,4);g.fillStyle(0xd5b89c).fillRect(e.x-18,e.y-45,36*e.hp/d.hp,3);
     if(n.broken&&!n.breakClock){e.hp=0;e.sprite.destroy();e.shadow.destroy();}
    }
   }this.draw();
  }
  draw(){let g=this.art;g.clear();for(let n of this.nests){if(n.broken)continue;let d=EW.TerritoryKinds[n.kind];g.lineStyle(2,n.alert?0xc68462:0xb6a87c,.4).strokeCircle(n.x,n.y,d.radius);for(let i=0;i<24;i++){let a=i*Math.PI/12,x=n.x+Math.cos(a)*d.radius,y=n.y+Math.sin(a)*d.radius;g.fillStyle(0x9e8d66,.55).fillEllipse(x,y,8,4).fillCircle(x-3,y-5,2).fillCircle(x+3,y-5,2);}g.fillStyle(0x6b6857).fillEllipse(n.x,n.y,90,65);g.fillStyle(0x253c34).fillEllipse(n.x,n.y+8,48,36);g.lineStyle(3,0xd0b58b).lineBetween(n.x-30,n.y+26,n.x+30,n.y+26);}}
  snapshot(){return this.nests.map(n=>({kind:n.kind,x:n.x,y:n.y,hp:n.hp,broken:n.broken,provoked:n.provoked,emptyDay:n.emptyDay,breakClock:n.breakClock||0,units:this.units.filter(e=>e.nest===n&&e.hp>0).map(e=>({x:e.x,y:e.y,hp:e.hp,index:e.index}))}));}
  restore(v){if(!v)return;for(let e of this.units)if(e.hp>0){e.sprite.destroy();e.shadow.destroy();}this.s.enemies.list=this.s.enemies.list.filter(e=>!e.territory);this.units=[];this.nests=[];for(let saved of v){let n=this.addNest(saved.kind,saved.x,saved.y,saved);for(let e of saved.units)this.spawn(n,e.index,e);}this.draw();}
 };
 const textures=EW.makeTextures;EW.makeTextures=function(s){textures(s);let g=s.make.graphics({add:false});g.fillStyle(0xa1a9ac).fillRect(10,26,35,20).fillRect(35,16,18,21).fillTriangle(35,18,39,3,44,18).fillTriangle(45,18,52,4,54,23).fillTriangle(10,28,1,16,7,39).fillRect(13,43,6,13).fillRect(36,43,6,13);g.fillStyle(0xedd8ae).fillRect(43,29,16,7);g.fillStyle(0xeaa66e).fillRect(46,20,3,3);g.generateTexture('wolf',64,64);g.destroy();};
 const enemies=EW.Enemies.prototype.update;EW.Enemies.prototype.update=function(dt){let wolves=this.list.filter(e=>e.territory);this.list=this.list.filter(e=>!e.territory);try{enemies.call(this,dt);}finally{this.list.push(...wolves.filter(e=>e.hp>0));}};
 const hit=EW.Enemies.prototype.hit;EW.Enemies.prototype.hit=function(e,n){if(e.territory)return this.s.territories.hit(e,n);return hit.call(this,e,n);};
 const init=EW.initV3;EW.initV3=function(s){init(s);s.territories=new EW.Territories(s);};
 const update=EW.updateV3;EW.updateV3=function(s,dt){update(s,dt);s.territories.update(dt);};
 const interact=EW.Player.prototype.interact;EW.Player.prototype.interact=function(){if(this.cooldown<=0&&this.s.territories?.dismantle()){this.cooldown=.6;return;}return interact.call(this);};
 const snap=EW.Save.snapshot.bind(EW.Save);EW.Save.snapshot=function(s){let v=snap(s);v.v5.territories=s.territories.snapshot();return v;};
 const restore=EW.Save.restore.bind(EW.Save);EW.Save.restore=function(s){let v=s.pendingSave?.v5?.territories;let wild=s.enemies.list.filter(e=>e.territory);s.enemies.list=s.enemies.list.filter(e=>!e.territory);restore(s);if(v)s.territories.restore(v);else s.enemies.list.push(...wild.filter(e=>e.hp>0));};
 const choose=EW.Curses.prototype.choose;EW.Curses.prototype.choose=function(i){let wild=this.s.enemies.list.filter(e=>e.territory);this.s.enemies.list=this.s.enemies.list.filter(e=>!e.territory);try{return choose.call(this,i);}finally{this.s.enemies.list.push(...wild.filter(e=>e.hp>0));}};
 const render=EW.HUD.prototype.render;EW.HUD.prototype.render=function(force){render.call(this,force);let s=this.s,n=s.territories?.nests.find(n=>!n.broken&&EW.distance(n,s.player)<EW.TerritoryKinds[n.kind].radius+40);if(!n)return;let prompt=this.root.querySelector('.interaction');if(prompt)prompt.textContent=EW.distance(n,s.player)<65?'E dismantle wolf den '+n.hp+'/80 · summons guards!':'WOLF TRACKS · inner clearing triggers pack · retreat beyond the circle';};
})();

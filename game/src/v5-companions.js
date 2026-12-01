'use strict';
(()=>{
 EW.Companions={rabbit:{name:'野兔 Rabbit',cost:'food',amount:2,chance:.65,color:0xe7dbb2,role:'XP collector'},dog:{name:'狗 Dog',cost:'meat',amount:2,chance:1,color:0xb98c58,role:'guard / distract'},cat:{name:'猫 Cat',cost:'cooked',amount:1,chance:1,color:0xe0a273,role:'gold / parts finder'},crow:{name:'乌鸦 Crow',cost:'seed_wheat',amount:2,chance:1,color:0x8698be,role:'long-range collector / Boss scout'}};
 const textures=EW.makeTextures;EW.makeTextures=function(s){textures(s);let g=s.make.graphics({add:false});
  for(let kind of ['dog','cat','crow','deer','boar']){
   g.clear();let color=EW.Companions[kind]?.color||(kind==='deer'?0xc99a6a:0x8e7166);
   g.fillStyle(color).fillRect(14,27,32,19).fillRect(37,18,17,19);g.fillStyle(0x203839).fillRect(47,23,3,3);
   if(kind==='crow'){g.fillStyle(0x344452).fillTriangle(10,33,36,14,39,42);g.fillStyle(0xdac089).fillTriangle(52,23,62,28,52,30);}
   else {g.fillStyle(color).fillRect(16,43,6,12).fillRect(39,43,6,12);if(kind==='cat')g.fillTriangle(37,20,39,8,45,20).fillTriangle(46,20,53,9,54,22);else if(kind==='dog')g.fillRect(37,16,5,16).fillRect(8,22,8,10);else if(kind==='deer'){g.fillStyle(0xe7d4a2).fillRect(39,5,3,16).fillRect(50,5,3,16).fillRect(35,8,8,3);}else g.fillStyle(0xf3dfae).fillTriangle(47,35,54,42,57,32);}
   g.generateTexture(kind,64,64);
  }g.destroy();
 };
 const create=EW.Pets.prototype.create;EW.Pets.prototype.create=function(x,y,id,state={}){let a=create.call(this,x,y,id,{kind:'rabbit',homeX:x,homeY:y,clock:0,...state});a.sprite.setTexture(a.kind).setScale(a.kind==='crow'?.8:1);return a;};
 Object.defineProperty(EW.Pets.prototype,'companions',{get(){return this.animals.filter(a=>a.tamed&&!a.dead);}});
 EW.Pets.prototype.interact=function(){let s=this.s,a=this.animals.find(a=>!a.dead&&!a.tamed&&EW.Companions[a.kind]&&EW.distance(a,s.player)<65);if(!a)return false;let d=EW.Companions[a.kind];if(this.companions.length>=2){s.message('Two companions already follow · choose your pair carefully');return true;}if((s.player.inv[d.cost]||0)<d.amount){s.message('Befriend '+d.name+' · '+d.amount+' '+d.cost);return true;}s.player.inv[d.cost]-=d.amount;this.feeds++;if(EW.rng(s.worldMap.seed+this.feeds*41)()<d.chance){a.tamed=true;this.pet=this.companions[0];a.sprite.setTint(0xffd68a);s.message(d.name+' befriended · '+d.role+' · '+this.companions.length+'/2');}else s.message('Rabbit ate berries · try again');return true;};
 EW.Pets.prototype.hunt=function(){let a=this.animals.find(a=>!a.dead&&!a.tamed&&EW.distance(a,this.s.player)<90);if(!a)return false;a.hp-=12;this.s.floatText(a.x,a.y-25,'-12','#ffcf91');if(a.hp<=0){a.dead=true;a.sprite.setVisible(false);let i=this.s.player.inv,meat=a.kind==='deer'?6:a.kind==='boar'?5:3,hide=a.kind==='deer'?2:1;i.meat=(i.meat||0)+meat;i.hide=(i.hide||0)+hide;this.s.message('Hunt · +'+meat+' meat / +'+hide+' hide');}return true;};
 EW.Pets.prototype.collectCoins=function(at,radius){for(let c of this.coins||[])if(!c.taken&&EW.distance(at,c)<radius){c.taken=true;this.s.rogue.coins+=c.value;this.s.floatText(c.x,c.y-25,'+'+c.value+' GOLD','#ffe29a');}};
 EW.Pets.prototype.update=function(dt){let s=this.s,p=s.player;this.collectCoins(p,32);let g=this.coinArt??=s.add.graphics().setDepth(15);g.clear();for(let c of this.coins||[])if(!c.taken){g.fillStyle(0xecc96c).fillCircle(c.x,c.y,5);g.fillStyle(0xffefae).fillRect(c.x-1,c.y-4,2,7);}
  for(let a of this.animals){if(a.dead)continue;a.age+=dt;a.clock=(a.clock||0)-dt;let index=this.companions.indexOf(a),tx=a.homeX+Math.sin(a.age*.4)*55,ty=a.homeY+Math.cos(a.age*.37)*35,speed=27;
   if(a.tamed){let angle=index*Math.PI+1;tx=p.x+Math.cos(angle)*40;ty=p.y+Math.sin(angle)*35;speed=180;
    if(a.kind==='crow'){let v=p.sprite.body.velocity,len=Math.hypot(v.x,v.y)||1;tx=p.x+(v.x/len)*100;ty=p.y+(v.y/len)*100-25;s.rogue.collect(a,160);this.collectCoins(a,160);}
    if(a.kind==='rabbit')s.rogue.collect(a,65);
    if(a.kind==='cat'&&a.clock<=0){a.clock=24;let parts=Math.floor(a.age/24)%2===0;if(parts)p.inv.parts=(p.inv.parts||0)+1;else s.rogue.coins++;s.floatText(a.x,a.y-45,parts?'+1 PART':'+1 GOLD','#ffe4a0');}
    if(a.kind==='dog'){let e=s.enemies.nearest(p,230);if(e){tx=e.x;ty=e.y;speed=200;if(EW.distance(a,e)<55&&a.clock<=0){a.clock=1.2;s.enemies.hit(e,8);e.petTarget=a;e.petTaunt=2;}}}
   }else if(a.kind==='deer'&&EW.distance(a,p)<175){let len=EW.distance(a,p)||1;tx=a.x+(a.x-p.x)/len*160;ty=a.y+(a.y-p.y)/len*160;speed=145;}
   else if(a.kind==='boar'&&EW.distance(a,p)<105){tx=p.x;ty=p.y;speed=125;if(EW.distance(a,p)<32&&a.clock<=0){p.damage(7);a.clock=1.6;}}
   let distance=Math.hypot(tx-a.x,ty-a.y)||1,step=Math.min(distance,dt*speed),x=a.x+(tx-a.x)/distance*step,y=a.y+(ty-a.y)/distance*step;
   if(x>40&&x<s.worldMap.width-40&&y>40&&y<s.worldMap.height-40&&!s.worldMap.water(x,y)){a.x=x;a.y=y;}a.sprite.setPosition(a.x,a.y).setDepth(a.y).setFlipX(tx<a.x);
  }
 };
 const snapshot=EW.Pets.prototype.snapshot;EW.Pets.prototype.snapshot=function(){let v=snapshot.call(this);v.coins=(this.coins||[]).map(c=>({...c}));v.animals=v.animals.map((a,i)=>{let b=this.animals[i];return {...a,kind:b.kind,homeX:b.homeX,homeY:b.homeY,clock:b.clock};});return v;};
 function populate(pets){for(let [kind,x,y]of [['dog',1460,1430],['cat',930,980],['crow',1500,940],['deer',760,1540],['deer',1860,1400],['boar',1770,1720]]){if(pets.animals.some(a=>a.kind===kind&&(kind!=='deer'||Math.abs(a.homeY-y)<1)))continue;for(let j=0;j<20&&pets.s.worldMap.water(x,y);j++)x+=20;pets.create(x,y,pets.animals.length,{kind,clock:kind==='cat'?24:0,hp:kind==='deer'?48:kind==='boar'?60:24});}}
 const restore=EW.Pets.prototype.restore;EW.Pets.prototype.restore=function(v){restore.call(this,v);populate(this);this.coins=v?.coins?.map(c=>({...c}))||wildCoins(this.s);this.pet=this.companions[0]||null;};
 function wildCoins(s){return [[680,1100],[1650,1520],[990,600],[2160,1770]].map(([x,y])=>{for(let j=0;j<20&&s.worldMap.water(x,y);j++)x-=20;return {x,y,value:1,taken:false};});}
 const init=EW.initV3;EW.initV3=function(s){init(s);populate(s.pets);s.pets.coins=wildCoins(s);};
 // The v4 armory attack bypassed the original hunting adapter.
 const attack=EW.Player.prototype.attack;EW.Player.prototype.attack=function(){if(!this.s.repair.hammer&&!this.s.enemies.nearest(this,100)&&this.s.pets.hunt()){this.swing=.2;return;}return attack.call(this);};
 const enemies=EW.Enemies.prototype.update;EW.Enemies.prototype.update=function(dt){enemies.call(this,dt);for(let e of this.list){if(e.hp<=0||!e.petTarget||e.boss||e.kind==='spitter')continue;e.petTaunt-=dt;let a=e.petTarget;if(e.petTaunt<=0||EW.distance(a,this.s.player)>260){e.petTarget=null;continue;}let len=EW.distance(a,e)||1;e.sprite.setVelocity((a.x-e.x)/len*60,(a.y-e.y)/len*60);}};
 const render=EW.HUD.prototype.render;EW.HUD.prototype.render=function(force){render.call(this,force);let s=this.s;if(!s.pets?.companions)return;let home=this.root.querySelector('.home small');if(home){home.innerHTML=home.innerHTML.replace('♥ Rabbit · gem collector','♥ Companions follow');home.innerHTML+='<br>Pets '+s.pets.companions.length+'/2 · '+(s.pets.companions.map(a=>EW.Companions[a.kind].name+' · '+EW.Companions[a.kind].role).join(' / ')||'E: rabbit 2 berries / dog 2 meat / cat 1 meal / crow 2 wheat seeds');let boss=s.bosses?.active;if(boss&&s.pets.companions.some(a=>a.kind==='crow')){let dx=boss.x-s.player.x,dy=boss.y-s.player.y;home.innerHTML+='<br>CROW: BOSS '+(Math.abs(dx)>Math.abs(dy)?dx>0?'EAST →':'WEST ←':dy>0?'SOUTH ↓':'NORTH ↑')+' '+Math.round(Math.hypot(dx,dy))+'px';}}
  let a=s.pets.animals.find(a=>!a.dead&&!a.tamed&&EW.distance(a,s.player)<65),prompt=this.root.querySelector('.interaction');if(a&&prompt){let d=EW.Companions[a.kind];prompt.textContent=d?'E befriend '+d.name+' · '+d.amount+' '+d.cost+' · '+d.role:'SPACE hunt '+a.kind+' · '+(a.kind==='deer'?6:5)+' meat';}
 };
})();

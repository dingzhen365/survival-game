'use strict';
// Small adapters keep the original survival rules in place and compose the new systems.
EW.recipes.plot={name:'Seed plot',tex:'plot',wood:2,stone:0,desc:'E sow: 1 berry · E water · harvest 3 food'};
EW.recipes.spikes={name:'Spike trap',tex:'spikes',wood:4,stone:0,desc:'Damages shades standing on it'};
EW.recipes.turret={name:'Ember turret',tex:'turret',wood:10,stone:6,desc:'Auto fire · 2 gold upkeep each night'};
const originalTextures=EW.makeTextures;
EW.makeTextures=function(s){
 originalTextures(s);
 const g=s.make.graphics({add:false});
 const rect=(color,x,y,w,h)=>g.fillStyle(color).fillRect(x,y,w,h);
 const make=(name,draw)=>{g.clear();draw();g.generateTexture(name,64,64);};
 make('plot',()=>{
  rect(0x6b4932,6,29,52,30);
  for(let i=0;i<3;i++)rect(0xb08b56,9,32+i*9,46,2);
  rect(0xa9cd78,29,16,6,26);
  rect(0xd9df8b,20,17,25,6);
 });
 make('spikes',()=>{
  rect(0x614a35,3,42,58,15);
  for(let i=0;i<4;i++)g.fillStyle(0xcad4bc).fillTriangle(6+i*14,45,12+i*14,17,19+i*14,45);
 });
 make('turret',()=>{
  rect(0x304b4d,9,45,46,16);
  rect(0x829b8c,15,22,34,30);
  rect(0xc4c7a0,18,20,28,5);
  rect(0x4a6264,30,8,28,13);
  rect(0xffca63,50,9,8,10);
  rect(0xef9c52,24,32,14,10);
 });
 make('rabbit',()=>{
  rect(0xddd4b0,19,29,28,19);
  rect(0xf5e7bf,35,20,17,20);
  rect(0xeee0b6,35,5,5,22);
  rect(0xc2af9a,44,7,5,19);
  rect(0x223d37,46,27,3,3);
  rect(0xe9dbba,14,30,8,9);
  rect(0xb3a78c,24,46,9,4);
 });
 g.destroy();
};
const originalSelect=EW.Crafting.prototype.select;
EW.Crafting.prototype.select=function(type){originalSelect.call(this,type);this.ghost.setTexture(EW.recipes[type].tex);};
const originalPlace=EW.Crafting.prototype.place;
EW.Crafting.prototype.place=function(){
 if(this.selected!=='plot')return originalPlace.call(this);
 if(!this.valid||!this.canAfford('plot')||this.s.farming.nearest(this,48)){
  this.s.message('Seed plot · 2 wood · choose empty ground');return;
 }
 this.s.player.inv.wood-=2;
 let p=this.s.farming.create(this.x,this.y);
 this.s.farming.tend(p);
 this.s.player.built++;
 this.selected=null;
 this.s.hud.render(true);
};
const originalPosition=EW.Crafting.prototype.position;
EW.Crafting.prototype.position=function(){originalPosition.call(this);if(this.s.farming?.nearest(this,48))this.valid=false;};
const originalAttack=EW.Player.prototype.attack;
EW.Player.prototype.attack=function(){
 let e=this.s.enemies.nearest(this,100);
 if(!e&&this.s.pets?.hunt()){this.swing=.2;return;}
 if(!e)return originalAttack.call(this);
 this.swing=.2;
 this.swingTarget=e;
 this.s.audio.play('chop');
 this.s.enemies.hit(e,this.s.rogue?.damage()||19);
};
const originalInteract=EW.Player.prototype.interact;
EW.Player.prototype.interact=function(){
 if(this.cooldown>0)return;
 // Preserve the manual beacon prompt even if a helper stands near the beacon.
 let beacon=this.s.worldMap.structures.find(o=>o.type==='beacon');
 if(EW.distance(this,beacon)<92)return originalInteract.call(this);
 if(this.s.npcs?.interact()||this.s.farming?.interact()||this.s.pets?.interact()||this.s.defenses?.upgrade()){
  this.cooldown=.25;return;
 }
 originalInteract.call(this);
};
const originalHit=EW.Enemies.prototype.hit;
EW.Enemies.prototype.hit=function(e,n){
 if(e.hp<=0)return;
 originalHit.call(this,e,n);
 if(e.hp<=0)this.s.rogue?.drop(e);
};
const originalEnemies=EW.Enemies.prototype.update;
EW.Enemies.prototype.update=function(dt){
 // All spawns now belong to the explicit three-wave schedule.
 this.spawnClock=1e9;
 originalEnemies.call(this,dt);
 for(let e of this.list){
  if(e.kind==='swift'){
   e.sprite.setVelocity(e.sprite.body.velocity.x*1.65,e.sprite.body.velocity.y*1.65).setTint(0xe8aaa5);
   e.sprite.setScale(.72);
  }
  if(e.kind==='brute'){
   e.sprite.setVelocity(e.sprite.body.velocity.x*.7,e.sprite.body.velocity.y*.7).setTint(0xbb8cba);
   e.sprite.setScale(1.6);
  }
 }
};
const originalSnapshot=EW.Save.snapshot.bind(EW.Save);
EW.Save.snapshot=function(s){
 let result=originalSnapshot(s);
 result.v3={rogue:s.rogue.snapshot(),farming:s.farming.snapshot(),pets:s.pets.snapshot(),npcs:s.npcs.snapshot(),defenses:s.defenses.snapshot()};
 return result;
};
const originalValid=EW.Save.valid.bind(EW.Save);
EW.Save.valid=function(v){
 if(!v)return false;
 let copy={...v,player:{...v.player,health:Math.min(100,v.player?.health)},structures:v.structures?.map(o=>({...o,type:['spikes','turret'].includes(o.type)?'fire':o.type}))};
 if(!originalValid(copy))return false;
 if(!v.v3)return true;
 let r=v.v3.rogue;
 return !!r&&Number.isFinite(r.coins)&&r.coins>=0&&Number.isFinite(r.level)&&r.level>=1&&Array.isArray(v.v3.farming)&&Array.isArray(v.v3.npcs?.people)&&Array.isArray(v.v3.pets?.animals);
};
const originalRestore=EW.Save.restore.bind(EW.Save);
EW.Save.restore=function(s){
 let extra=s.pendingSave?.v3;
 originalRestore(s);
 if(extra){
  s.rogue.restore(extra.rogue);
  s.farming.restore(extra.farming);
  s.pets.restore(extra.pets);
  s.npcs.restore(extra.npcs);
  s.defenses.restore(extra.defenses);
 }
 s.awakening.sync();
 if(s.daynight.isNight&&!s.enemies.list.length){
  let old=s.rogue.wave;
  s.rogue.spawnWave(Math.max(1,old));
  s.rogue.wave=old;
 }
 s.hud.render(true);
};
const originalIcon=EW.HUD.prototype.icon;
EW.HUD.prototype.icon=function(k,w){
 if(!this.icons[k]&&this.s.textures.exists(k))this.icons[k]=this.s.textures.getBase64(k);
 return originalIcon.call(this,k,w);
};
const originalHUD=EW.HUD.prototype.render;
EW.HUD.prototype.render=function(force){
 originalHUD.call(this,force);
 let s=this.s,r=s.rogue;
 if(!r)return;
 let root=this.root;
 let old=root.querySelector('.v3hud');
 if(old)old.remove();
 let extra=document.createElement('div');
 extra.className='v3hud';
 let roster=s.npcs.people.map((n,i)=>'<span style="color:#'+s.npcs.colors[i].toString(16)+'">♟ '+n.role+'</span>').join(' · ');
 extra.innerHTML=`<div class="progress panel"><strong>✦ LEVEL ${r.level} &nbsp; ◈ ${r.coins} GOLD</strong><div class="xpbar"><i style="width:${Math.min(100,r.xp/r.needed*100)}%"></i></div><small>${r.xp}/${r.needed} XP · ${s.daynight.isNight?'WAVE '+r.wave+'/3':'DAYTIME · GATHER & GROW'}<br>${Object.entries(r.weapons).map(([k,v])=>k+' +'+v).join(' · ')}</small></div><div class="home panel"><b>HOME · ${s.npcs.people.length}/5 COMPANIONS</b><p>${roster||'A wanderer arrives each day'}</p><small>${s.npcs.visitor?'E · Recruit '+s.npcs.visitor.role+' · '+s.npcs.cost+' gold':'Workers support your refuge'}<br>4 seeds · 5 spikes · 6 turret · E wall upgrade<br>Shift dash ${s.awakening.cooldown>0?s.awakening.cooldown.toFixed(1)+'s':'READY'} · E sow / water / harvest<br>${s.pets.pet?'♥ Rabbit · gem collector':'E feed rabbit · 2 berries'} · ${r.summary}</small></div>`;
 if(r.choices.length){
  extra.innerHTML+=`<div class="upgrade"><div class="upgrade-title"><small>THE EMBER WITHIN</small><h2>AWAKEN YOUR POTENTIAL</h2><p>Level ${r.level+1} · Choose one gift · Simulation paused</p></div><div class="gifts">${r.choices.map((c,i)=>`<button data-upgrade="${i}"><b>0${i+1}</b><span>${c.name}</span><small>${c.desc}</small><em>PRESS ${i+1} · SELECT</em></button>`).join('')}</div></div>`;
 }
 root.appendChild(extra);
 extra.onclick=e=>{
  let button=e.target.closest('[data-upgrade]');
  if(button){e.stopPropagation();r.choose(Number(button.dataset.upgrade));}
 };
 let clock=root.querySelector('.clock small');
 if(clock){clock.textContent=clock.textContent.replace(/ · (AWAKENED|SURVIVOR)/g,'')+(s.awakening.active?' · AWAKENED':' · SURVIVOR');}
 let health=root.querySelector('.meter b');
 if(health)health.textContent=Math.ceil(s.player.health)+'/'+r.maxHealth;
 let fill=root.querySelector('.meter .fill');
 if(fill)fill.style.width=Math.max(0,Math.min(100,s.player.health/r.maxHealth*100))+'%';
};
EW.initV3=function(s){
 s.rogue=new EW.Roguelike(s);
 s.awakening=new EW.Awakening(s);
 s.farming=new EW.Farming(s);
 s.defenses=new EW.Defenses(s);
 s.npcs=new EW.NPCs(s);
 s.pets=new EW.Pets(s);
 if(!s.pendingSave&&!s.capture)s.npcs.arrive();
 s.input.keyboard.on('keydown',event=>{
  let code=event.code;
  if(s.ended||s.pendingSave)return;
  if(s.rogue.choices.length&&/^Digit[123]$/.test(code)){event.emberUpgrade=true;s.rogue.choose(Number(code.slice(-1))-1);return;}
  if(s.paused)return;
  if(code==='ShiftLeft'||code==='ShiftRight')s.awakening.dash();
  if(code==='Digit4')s.crafting.select('plot');
  if(code==='Digit5')s.crafting.select('spikes');
  if(code==='Digit6')s.crafting.select('turret');
 });
};
EW.updateV3=function(s,dt){
 s.rogue.update(dt);
 s.awakening.update(dt);
 s.farming.update(dt);
 s.defenses.update(dt);
 s.npcs.update(dt);
 s.pets.update(dt);
};
EW.captureV3=function(s,mode){
 if(mode==='night'||mode==='awakening'){
  s.player.sprite.setPosition(1260,1150);
  if(!s.enemies.list.length){s.enemies.spawn(1440,1190);s.enemies.spawn(1300,1340);}
  s.daynight.time=126;
  s.daynight.isNight=true;
  s.awakening.sync();
  s.rogue.night=2;
  s.rogue.wave=2;
  s.rogue.level=4;
  s.rogue.coins=26;
  s.rogue.xp=s.rogue.needed;
  s.rogue.offer();
  s.hud.message='AWAKENED · 夜晚属于你 · Choose your next power';
 }
 if(mode==='build'||mode==='homestead'){
  s.crafting.cancel();
  s.daynight.time=110;
  s.daynight.isNight=true;
  s.awakening.sync();
  s.rogue.night=2;
  s.rogue.wave=1;
  s.rogue.coins=38;
  s.npcs.roles.forEach((role,i)=>s.npcs.people.push(s.npcs.create(role,1090+i*65,1190-i%2*80,true)));
  for(let i=0;i<3;i++){
   let p=s.farming.create(1250+i*53,1045);
   Object.assign(p,{planted:true,watered:true,stage:i,growth:i*14});
   s.farming.draw(p);
  }
  let turret=s.worldMap.addStructure('turret',1325,1220);
  turret.powered=true;
  s.worldMap.addStructure('spikes',1390,1210);
  let e=s.enemies.spawn(1410,1230);
  e.kind='brute';e.hp=115;
  s.defenses.shoot(turret,e,24,0xffd06c);
  s.hud.message='HOME HOLDS · Five callings. One shared fire.';
 }
 s.hud.render(true);
};

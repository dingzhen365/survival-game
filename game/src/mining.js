'use strict';
(()=>{
 const textures=EW.makeTextures;EW.makeTextures=function(s){textures(s);let g=s.make.graphics({add:false});g.fillStyle(0x536c70).fillTriangle(1,39,22,2,51,39);g.fillStyle(0x91a6a1).fillTriangle(1,36,22,2,22,36);for(let [x,y]of [[13,18],[28,23],[23,9]]){g.fillStyle(0xe8b86a).fillRect(x,y,7,7);g.fillStyle(0xffe3a1).fillRect(x,y,3,3);}g.generateTexture('ore',52,42);g.destroy();};
 const node=EW.World.prototype.node;EW.World.prototype.node=function(type,x,y){let o=node.call(this,type==='ore'?'rock':type,x,y);if(type==='ore'){o.type='ore';o.hp=o.max=5;o.sprite.setTexture('ore');}return o;};
 const gather=EW.World.prototype.gather;EW.World.prototype.gather=function(n){if(n?.type!=='ore')return gather.call(this,n);if(n.dead)return;n.hp--;let s=this.s;s.player.swing=.2;s.player.swingTarget=n;s.audio.play('stone');s.floatText(n.x,n.y-50,n.hp>0?'ORE '+(5-n.hp)+'/5':'+4 ORE','#ffe0a0');if(n.hp<=0){s.player.inv.ore=(s.player.inv.ore||0)+4;n.dead=true;n.regrow=90;n.sprite.setVisible(false);n.shadow.setVisible(false);n.block.disableBody(true,true);s.player.gathered++;s.message('Mined 4 ore · E at workbench: 2 ore → 3 gold');}};
 EW.Mining=class{
  constructor(s){this.s=s;}
  exchange(){let s=this.s;if(!s.worldMap.structures.some(o=>o.type==='bench'&&EW.distance(o,s.player)<75))return false;
   if((s.player.inv.ore||0)<2){s.message('Workbench · E exchanges 2 ore → 3 gold · B parts recipes');return true;}
   s.player.inv.ore-=2;s.rogue.coins+=3;s.floatText(s.player.x,s.player.y-65,'+3 MINING GOLD','#ffdf8d');s.message('Ore exchanged · -2 ore / +3 gold');return true;}
 };
 const work=EW.NPCs.prototype.work;EW.NPCs.prototype.work=function(n,dt){let s=this.s;
  // Keep the original forging/farming professions; repairs belong to the hammer now.
  let turrets=s.worldMap.structures.filter(o=>o.type==='turret').map(o=>[o,o.hp]);work.call(this,n,dt);for(let [o,hp]of turrets)o.hp=hp;
  if(s.daynight.isNight)return;
  if(n.incomeDay!==s.daynight.day){n.incomeDay=s.daynight.day;n.income=0;n.workTime=0;}n.workTime=(n.workTime||0)+dt;
  let chest=s.kitchen.chest;if(chest&&n.workTime>=35&&(n.income||0)<2){n.workTime-=35;n.income=(n.income||0)+1;chest.coins=(chest.coins||0)+1;s.floatText(chest.x,chest.y-80,'+1 WORKER COIN','#ffdd89');}
  n.mineClock=(n.mineClock||0)-dt;if(n.mineClock>0)return;n.mineClock=8;
  if(n.role==='Farmer')return;
  if(n.role==='Artisan'){let ore=s.worldMap.nodes.filter(o=>o.type==='ore'&&!o.dead).sort((a,b)=>EW.distance(a,n)-EW.distance(b,n))[0];if(ore&&EW.distance(ore,n)<500){n.x+=(ore.x-n.x)*.35;n.y+=(ore.y-n.y)*.35;ore.hp--;if(ore.hp<=0){ore.dead=true;ore.regrow=90;ore.sprite.setVisible(false);ore.shadow.setVisible(false);ore.block.disableBody(true,true);if(chest){chest.storage??={};chest.storage.ore=(chest.storage.ore||0)+2;}}}return;}
  if(chest){chest.storage??={};let key=n.role==='Mage'?'food':'wood';chest.storage[key]=(chest.storage[key]||0)+1;}
 };
 const npcUpdate=EW.NPCs.prototype.update;EW.NPCs.prototype.update=function(dt){npcUpdate.call(this,dt);if(!this.s.daynight.isNight)return;for(let n of this.people){if((n.hp??90)<32)continue;if(!['Warrior','Archer','Mage'].includes(n.role))continue;let e=this.s.enemies.nearest(n,440);if(!e)continue;let d=EW.distance(n,e)||1,desired=n.role==='Warrior'?55:180;if(d>desired){n.x+=(e.x-n.x)/d*dt*100;n.y+=(e.y-n.y)/d*dt*100;n.sprite.setPosition(n.x,n.y);n.label.setPosition(n.x,n.y-58);}}};
 const interact=EW.Player.prototype.interact;EW.Player.prototype.interact=function(){if(this.cooldown>0)return;if(!this.s.repair?.hammer&&this.s.mining?.exchange()){this.cooldown=.4;return;}// Explicit targets precede mining; ore still precedes rabbits.
 let s=this.s;
 if(!s.repair?.hammer){
  let beacon=s.worldMap.structures.find(o=>o.type==='beacon');
  if(EW.distance(this,beacon)<92)return interact.call(this);
  if(s.kitchen?.interact()){this.cooldown=.35;return;}
  if(s.npcs?.interact()||s.farming?.interact()||s.defenses?.upgrade()){this.cooldown=.25;return;}
 }
 let ore=this.s.worldMap.nearest(this,65);if(!this.s.repair?.hammer&&ore?.type==='ore'&&!this.s.enemies.nearest(this,80)){this.s.worldMap.gather(ore);this.cooldown=.34;return;}interact.call(this);};
 const init=EW.initV3;EW.initV3=function(s){init(s);s.mining=new EW.Mining(s);s.player.inv.ore??=0;let rng=EW.rng(s.worldMap.seed+401);for(let i=0;i<(s.worldMap.scale>1?580:26);i++){if(s.worldMap.scale>1&&s.worldMap.nodes.filter(n=>n.type==='ore').length>=58)break;let x=180+rng()*(s.worldMap.width-410),y=160+rng()*(s.worldMap.height-390);if(!s.worldMap.water(x,y)&&!s.worldMap.nodes.some(o=>EW.distance(o,{x,y})<65)&&!s.worldMap.structures.some(o=>EW.distance(o,{x,y})<110))s.worldMap.node('ore',x,y);}s.worldMap.node('ore',1380,1030);};
 const render=EW.HUD.prototype.render;EW.HUD.prototype.render=function(force){render.call(this,force);if(!this.s.mining)return;let home=this.root.querySelector('.home small');if(home)home.innerHTML+='<br>Ore '+(this.s.player.inv.ore||0)+' · E bench: 2 → 3 gold<br>Workers: ≤2 gold each/day · collect at chest';let prompt=this.root.querySelector('.interaction');let n=this.s.worldMap.nearest(this.s.player);if(prompt&&n?.type==='ore')prompt.innerHTML='<span class="key">E</span> Mine ore · 5 strikes → 4 ore';};
 const valid=EW.Save.valid.bind(EW.Save);EW.Save.valid=function(v){if(!v)return false;return valid({...v,nodes:v.nodes?.map(o=>({...o,type:o.type==='ore'?'rock':o.type}))});};
 const snap=EW.Save.snapshot.bind(EW.Save);EW.Save.snapshot=function(s){let v=snap(s);v.v4.workers=s.npcs.people.map(n=>({incomeDay:n.incomeDay||0,income:n.income||0,workTime:n.workTime||0,mineClock:n.mineClock||0}));return v;};
 const restore=EW.Save.restore.bind(EW.Save);EW.Save.restore=function(s){let v=s.pendingSave?.v4?.workers;restore(s);s.player.inv.ore??=0;s.npcs.people.forEach((n,i)=>Object.assign(n,v?.[i]||{}));};
})();

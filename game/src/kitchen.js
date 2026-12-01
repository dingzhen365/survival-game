'use strict';
(()=>{
 Object.assign(EW.recipes,{
  kitchen:{name:'Field kitchen',tex:'kitchen',wood:10,stone:6,desc:'E cook 1 crop · wait 4s · E take meal'},
  bed:{name:'Camp bed',tex:'bed',wood:8,stone:2,desc:'E rest · +30 HP once each day'},
  chest:{name:'Supply chest',tex:'chest',wood:8,stone:2,desc:'E storage / collect worker coins'}
 });
 const textures=EW.makeTextures;EW.makeTextures=function(s){textures(s);let g=s.make.graphics({add:false});
  g.fillStyle(0x6d4b35).fillRect(5,26,54,31);g.fillStyle(0xc9ac72).fillRect(3,23,58,6);g.fillStyle(0x364c4e).fillRect(18,10,28,17);g.fillStyle(0xb8d2c0).fillRect(17,8,30,4);g.fillStyle(0xebad55).fillRect(23,37,18,13);g.generateTexture('kitchen',64,64);g.clear();
  g.fillStyle(0x62482f).fillRect(6,16,52,43);g.fillStyle(0xc4d1ab).fillRect(9,16,46,34);g.fillStyle(0xf4dfb4).fillRect(12,16,40,10);g.fillStyle(0x7eaaa1).fillRect(10,29,44,22);g.generateTexture('bed',64,64);g.clear();
  g.fillStyle(0x9a6e3c).fillRect(6,19,52,39);g.fillStyle(0xd2ac62).fillRect(6,19,52,9);g.lineStyle(4,0x4a4a3a).strokeRect(7,20,50,36);g.fillStyle(0xeed484).fillRect(27,32,10,13);g.generateTexture('chest',64,64);g.destroy();};
 EW.Kitchen=class{
  constructor(s){this.s=s;this.open=null;this.buff='';this.restDay=0;this.art=s.add.graphics().setDepth(8500);}
  get phase(){let d=this.s.daynight;return d.day+':'+d.isNight;}
  get chest(){return this.s.worldMap.structures.find(o=>o.type==='chest');}
  interact(){let s=this.s,p=s.player,o=s.worldMap.structures.filter(o=>['kitchen','bed','chest'].includes(o.type)&&EW.distance(p,o)<77).sort((a,b)=>EW.distance(p,a)-EW.distance(p,b))[0];if(!o)return false;
   if(o.type==='bed'){if(this.restDay===s.daynight.day)s.message('Already rested today');else{this.restDay=o.restDay=s.daynight.day;p.health=Math.min(s.rogue.maxHealth,p.health+30);s.message('RESTED · +30 health · once per day');}}
   if(o.type==='kitchen'){if(o.ready){p.inv.cooked=(p.inv.cooked||0)+1;o.ready=false;s.message('Meal collected · Q eats · +52 hunger / +10% speed this phase');}
    else if(o.cook>0)s.message('Cooking · '+Math.ceil(o.cook)+' seconds remaining');
    else if(p.inv.food>0){p.inv.food--;o.cook=4;s.message('Crop cooking · return in 4 seconds');}else s.message('Kitchen needs 1 raw crop / berry');}
   if(o.type==='chest'){o.storage??={};if(o.coins>0){let amount=o.coins;s.rogue.coins+=amount;o.coins=0;s.floatText(o.x,o.y-70,'+'+amount+' WORKER GOLD','#ffdf86');s.message('Collected '+amount+' worker gold from the chest');}this.open=this.open===o?null:o;}
   return true;
  }
  transfer(key,withdraw){let o=this.open;if(!o||EW.distance(o,this.s.player)>100)return;let i=this.s.player.inv;o.storage??={};let from=withdraw?o.storage:i,to=withdraw?i:o.storage;let amount=Math.min(5,from[key]||0);from[key]=(from[key]||0)-amount;to[key]=(to[key]||0)+amount;this.s.hud.render(true);}
  update(dt){let s=this.s,g=this.art;g.clear();if(this.buff!==this.phase)this.buff='';if(this.open&&(!s.worldMap.structures.includes(this.open)||EW.distance(s.player,this.open)>110))this.open=null;
   for(let o of s.worldMap.structures){if(o.type==='kitchen'){if(o.cook>0){o.cook=Math.max(0,o.cook-dt);if(!o.cook){o.ready=true;s.floatText(o.x,o.y-70,'MEAL READY','#ffe4a0');}g.fillStyle(0x283d38).fillRect(o.x-25,o.y-76,50,5);g.fillStyle(0xf3c66c).fillRect(o.x-25,o.y-76,50*(1-o.cook/4),5);}if(o.ready)g.fillStyle(0xffd781).fillCircle(o.x,o.y-68,5);}
    if(o.type==='chest'&&o.coins>0){g.fillStyle(0xffdc79).fillCircle(o.x,o.y-70,9);g.lineStyle(2,0x9b713d).strokeCircle(o.x,o.y-70,9);}}
   if(this.buff)s.player.sprite.setVelocity(s.player.sprite.body.velocity.x*1.1,s.player.sprite.body.velocity.y*1.1);
  }
 };
 const interact=EW.Player.prototype.interact;EW.Player.prototype.interact=function(){if(this.cooldown>0)return;if(this.s.repair?.hammer&&this.s.repair.interact()){this.cooldown=.4;return;}if(this.s.kitchen?.interact()){this.cooldown=.35;return;}interact.call(this);};
 const eat=EW.Player.prototype.eat;EW.Player.prototype.eat=function(){if(!(this.inv.cooked>0)||this.hunger>=100)return eat.call(this);this.inv.cooked--;this.hunger=Math.min(100,this.hunger+52);this.health=Math.min(this.s.rogue.maxHealth,this.health+14);this.s.kitchen.buff=this.s.kitchen.phase;this.s.audio.play('eat');this.s.message('Cooked meal · +52 hunger / +14 health / +10% speed until next dusk or dawn');};
 const init=EW.initV3;EW.initV3=function(s){init(s);s.kitchen=new EW.Kitchen(s);s.player.inv.cooked??=0;
  s.hud.root.addEventListener('click',e=>{let b=e.target.closest('[data-store]');if(!b||s.paused||s.ended||s.pendingSave)return;e.stopImmediatePropagation();let [action,key]=b.dataset.store.split(':');if(action==='close')s.kitchen.open=null;else s.kitchen.transfer(key,action==='take');s.hud.render(true);},true);
 };
 const update=EW.updateV3;EW.updateV3=function(s,dt){update(s,dt);s.kitchen.update(dt);};
 const render=EW.HUD.prototype.render;EW.HUD.prototype.render=function(force){render.call(this,force);let s=this.s;if(!s.kitchen)return;this.root.querySelector('.storage')?.remove();
  let home=this.root.querySelector('.home small');if(home)home.innerHTML+='<br>Meals '+(s.player.inv.cooked||0)+' · '+(s.kitchen.buff?'SWIFT +10%':'E kitchen / bed / chest')+(s.kitchen.restDay===s.daynight.day?' · RESTED':'');
  let o=s.kitchen.open;if(o){let panel=document.createElement('div');panel.className='storage panel';panel.innerHTML='<strong>SUPPLY CHEST</strong><p>Stored / carried · transfer up to 5</p>'+['wood','stone','food','ember','parts','ore','cooked','hide'].map(k=>'<div>'+k+' '+(o.storage?.[k]||0)+' / '+(s.player.inv[k]||0)+' <button data-store="put:'+k+'">Deposit</button> <button data-store="take:'+k+'">Take</button></div>').join('')+'<button data-store="close:x">Close</button>';this.root.appendChild(panel);}
 };
 const snap=EW.Save.snapshot.bind(EW.Save);EW.Save.snapshot=function(s){let v=snap(s);v.v4.furniture=s.worldMap.structures.filter(o=>['kitchen','bed','chest'].includes(o.type)).map(o=>({x:o.x,y:o.y,cook:o.cook||0,ready:!!o.ready,restDay:o.restDay||0,storage:{...o.storage},coins:o.coins||0}));v.v4.buff=s.kitchen.buff;v.v4.restDay=s.kitchen.restDay;return v;};
 const restore=EW.Save.restore.bind(EW.Save);EW.Save.restore=function(s){let v=s.pendingSave?.v4;restore(s);s.player.inv.cooked??=0;if(v){for(let saved of v.furniture||[]){let o=s.worldMap.structures.find(o=>o.x===saved.x&&o.y===saved.y);if(o)Object.assign(o,saved);}s.kitchen.buff=v.buff||'';s.kitchen.restDay=v.restDay||0;}};
})();

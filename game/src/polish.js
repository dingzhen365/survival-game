'use strict';
(()=>{
 // A modest dawn recovery rewards completing a night without removing danger.
 const update=EW.DayNight.prototype.update;EW.DayNight.prototype.update=function(dt){let nights=this.s.player.nights;update.call(this,dt);if(this.s.player.nights>nights)this.s.player.health=Math.min(this.s.rogue?.maxHealth||100,this.s.player.health+15);};
 const damage=EW.Player.prototype.damage;EW.Player.prototype.damage=function(n){damage.call(this,n===12?9:n);};
 const setup=EW.Durability.prototype.setup;EW.Durability.prototype.setup=function(o){let fresh=o.maxHp===undefined;setup.call(this,o);if(fresh&&o.type!=='beacon')o.hp=o.maxHp;return o;};
 const render=EW.HUD.prototype.render;EW.HUD.prototype.render=function(force){render.call(this,force);let s=this.s;if(!s.kitchen)return;let prompt=this.root.querySelector('.interaction');if(prompt){let o=s.worldMap.structures.filter(o=>o.type!=='beacon'&&EW.distance(o,s.player)<77).sort((a,b)=>EW.distance(a,s.player)-EW.distance(b,s.player))[0];
   let damaged=s.repair.hammer&&s.durability.items().some(o=>o.hp<o.maxHp&&EW.distance(o,s.player)<85);
   let text=damaged?'Hammer repair · half the rebuild materials':o?.type==='chest'?'Open supply chest · collect '+(o.coins||0)+' worker gold':o?.type==='kitchen'?(o.ready?'Take cooked meal':o.cook>0?'Cooking · '+Math.ceil(o.cook)+'s':'Cook crop · 1 food → meal in 4s'):o?.type==='bed'?'Rest · +30 health once per day':o?.type==='bench'?'Workbench · E: 2 ore → 3 gold · B: parts & hammer':null;
   if(text)prompt.innerHTML='<span class="key">E</span> '+text;
  }
  let guide=this.root.querySelector('.helpgrid');if(guide&&!guide.querySelector('.v4guide')){let p=document.createElement('p');p.className='v4guide';p.textContent='7 equip hammer · E repair for half cost. B: bench recipes, furniture, walls. E kitchen: cook / take · Q eat meal (+10% speed until dusk/dawn). E bed: +30 HP/day. E chest: storage / worker gold. E ore: mine · E bench: 2 ore = 3 gold. Spitters flash before firing: dash or shelter behind walls.';guide.appendChild(p);}
 };
 const capture=EW.captureV3;EW.captureV3=function(s,mode){capture(s,mode);if(['build','homestead','night'].includes(mode)){
  let e=s.enemies.spawn(1450,1160);s.ranged.make(e);e.sprite.setTint(0xffe6a0).setDepth(e.y);s.ranged.fire(e,{x:1320,y:1160});s.ranged.update(.22);
  let wall=s.worldMap.addStructure('stonewall',1360,1160);wall.hp=48;s.worldMap.addStructure('kitchen',1170,1290);s.worldMap.addStructure('bed',1080,1250);s.worldMap.addStructure('chest',1230,1245);s.durability.update(0);s.kitchen.update(0);s.hud.render(true);
 }};
})();

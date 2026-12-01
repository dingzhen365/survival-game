'use strict';
(()=>{
 Object.assign(EW.recipes,{
  reinforcedwall:{name:'Braced timber wall',tex:'reinforcedwall',wood:5,stone:0,parts:3,station:true,desc:'Workbench · 3 parts · 200 durability'},
  reinforcedstone:{name:'Braced stone wall',tex:'reinforcedstone',wood:2,stone:6,parts:4,station:true,desc:'Workbench · 4 parts · 360 durability'}
 });
 const textures=EW.makeTextures;EW.makeTextures=function(s){textures(s);for(let [name,base] of [['reinforcedwall','wall'],['reinforcedstone','stonewall']]){let rt=s.add.renderTexture(0,0,64,64).setVisible(false);rt.draw(base,32,32);let g=s.make.graphics({add:false});g.lineStyle(5,0xe9c17b).lineBetween(7,12,57,50).lineBetween(7,50,57,12);rt.draw(g);rt.saveTexture(name);rt.destroy();g.destroy();}};
 EW.Repair=class{
  constructor(s){this.s=s;this.hammer=false;this.owned=false;}
  nearBench(){return this.s.worldMap.structures.some(o=>o.type==='bench'&&EW.distance(o,this.s.player)<145);}
  cost(type,rebuild=false){let r=EW.recipes[type];return {wood:rebuild?Math.ceil(r.wood*.4):r.wood,stone:rebuild?Math.ceil(r.stone*.4):r.stone,parts:rebuild?Math.max(1,Math.ceil((r.wood+r.stone)*.2)):(r.parts||0)};}
  afford(cost){let i=this.s.player.inv;return Object.entries(cost).every(([k,v])=>(i[k]||0)>=v);}
  pay(cost){for(let [k,v]of Object.entries(cost))this.s.player.inv[k]=(this.s.player.inv[k]||0)-v;}
  craftHammer(){if(!this.nearBench()){this.s.message('Craft the hammer beside a workbench');return;}if(this.owned){this.hammer=!this.hammer;return;}let cost={wood:4,stone:2};if(!this.afford(cost)){this.s.message('Hammer · 4 wood + 2 stone');return;}this.pay(cost);this.owned=this.hammer=true;this.s.message('Hammer equipped · 7 switches tool · E repairs · SPACE swings');}
  interact(){if(!this.hammer)return false;let p=this.s.player,o=this.s.durability.items().filter(o=>o.hp<o.maxHp&&EW.distance(p,o)<85).sort((a,b)=>EW.distance(a,p)-EW.distance(b,p))[0];if(!o)return false;
   let r=EW.recipes[o.type],cost={wood:Math.ceil(r.wood*.5),stone:Math.ceil(r.stone*.5),parts:Math.ceil((r.parts||0)*.5)};
   if(!this.afford(cost)){this.s.message('Repair needs '+Object.entries(cost).filter(([,n])=>n).map(([k,n])=>n+' '+k).join(' + '));return true;}
   this.pay(cost);o.hp=o.maxHp;this.s.audio.play('build');this.s.floatText(o.x,o.y-55,'REPAIRED','#bce5a4');this.s.message('Repaired to '+o.hp+' · spent '+Object.entries(cost).filter(([,n])=>n).map(([k,n])=>n+' '+k).join(' + '));return true;}
 };
 const add=EW.World.prototype.addStructure;EW.World.prototype.addStructure=function(type,x,y){let o=add.call(this,type,x,y);if(type.startsWith('reinforced')){o.hp=o.maxHp=type==='reinforcedwall'?200:360;o.block=this.obstacles.create(x,y-7,'stone').setVisible(false);o.block.body.setSize(57,27);}return o;};
 const select=EW.Crafting.prototype.select;EW.Crafting.prototype.select=function(type){this.rebuild=false;return select.call(this,type);};
 const afford=EW.Crafting.prototype.canAfford;EW.Crafting.prototype.canAfford=function(type){let repair=this.s.repair;if(!repair)return afford.call(this,type);return (!EW.recipes[type].station||repair.nearBench())&&(!this.rebuild||repair.nearBench())&&repair.afford(repair.cost(type,this.rebuild));};
 EW.Crafting.prototype.place=function(){if(!this.selected)return;let type=this.selected,r=EW.recipes[type],s=this.s;if(!this.valid||!this.canAfford(type)){s.message('Choose clear ground · check materials and workbench range');return;}
  s.repair.pay(s.repair.cost(type,this.rebuild));if(type==='plot'){let p=s.farming.create(this.x,this.y);s.farming.tend(p);}else s.worldMap.addStructure(type,this.x,this.y);
  if(type==='fire')s.daynight.fuel=Math.min(100,s.daynight.fuel+30);s.player.built++;s.audio.play('build');s.floatText(this.x,this.y-50,'BUILT','#ffe2a2');s.message(r.name+' built');this.selected=null;this.rebuild=false;s.hud.render(true);};
 const interact=EW.Player.prototype.interact;EW.Player.prototype.interact=function(){if(this.cooldown>0)return;if(this.s.repair?.interact()){this.cooldown=.4;return;}interact.call(this);};
 const attack=EW.Player.prototype.attack;EW.Player.prototype.attack=function(){if(!this.s.repair?.hammer)return attack.call(this);this.swing=.35;this.swingTarget=this.s.enemies.nearest(this,100);this.s.audio.play('stone');if(this.swingTarget)this.s.enemies.hit(this.swingTarget,34);};
 Object.defineProperty(EW.Awakening.prototype,'attackDelay',{get(){return this.s.repair?.hammer?.7:this.active?.2:.35;}});
 const init=EW.initV3;EW.initV3=function(s){init(s);s.repair=new EW.Repair(s);s.player.inv.parts??=0;
  s.durability.onDestroyed=o=>{let r=EW.recipes[o.type];if(!r)return;let parts=Math.max(1,Math.floor((r.wood+r.stone+(r.parts||0))*.4));s.player.inv.parts+=parts;s.floatText(o.x,o.y-70,'+'+parts+' PARTS','#ffe0a2');};
  s.input.keyboard.on('keydown',e=>{if(e.code==='Digit7'&&!s.paused&&!s.ended&&!s.pendingSave){if(s.repair.owned){s.repair.hammer=!s.repair.hammer;s.message(s.repair.hammer?'Hammer equipped · E repair / SPACE swing':'Axe equipped');}else s.message('B · craft a hammer beside the workbench');}});
  s.hud.root.addEventListener('click',e=>{let b=e.target.closest('[data-v4]');if(!b||s.paused||s.ended||s.pendingSave)return;e.stopImmediatePropagation();let a=b.dataset.v4;if(a==='hammer')s.repair.craftHammer();if(a.startsWith('rebuild:')){if(s.repair.nearBench()){s.crafting.select(a.slice(8));s.crafting.rebuild=true;}else s.message('Rebuild beside a workbench');}s.hud.render(true);},true);
 };
 const render=EW.HUD.prototype.render;EW.HUD.prototype.render=function(force){render.call(this,force);let s=this.s;if(!s.repair)return;
  let tool=this.root.querySelector('.bag .slot:last-child small');if(tool)tool.textContent=s.repair.hammer?'HAMMER · 7':'AXE · 7';
  let home=this.root.querySelector('.home small');if(home)home.innerHTML+='<br>⚒ '+(s.player.inv.parts||0)+' parts · 7 equip hammer · E repair';
  let menu=this.root.querySelector('.craft');if(menu&&!menu.querySelector('[data-v4="hammer"]')){let div=document.createElement('div');div.innerHTML='<button class="recipe" data-v4="hammer"><span><strong>Hammer · 4 wood + 2 stone</strong><small>Workbench · 7 equip · E repair for half cost</small></span></button>'+['wall','turret','fire','plot','bench','stonewall','kitchen','bed','chest'].map(type=>{let c=s.repair.cost(type,true);return '<button class="recipe" data-v4="rebuild:'+type+'"><span><strong>Rebuild '+EW.recipes[type].name+'</strong><small>Workbench · '+c.parts+' parts / '+c.wood+' wood / '+c.stone+' stone</small></span></button>';}).join('');menu.appendChild(div);}
 };
 const snap=EW.Save.snapshot.bind(EW.Save);EW.Save.snapshot=function(s){let v=snap(s);v.v4.repair={owned:s.repair.owned,hammer:s.repair.hammer};return v;};
 const restore=EW.Save.restore.bind(EW.Save);EW.Save.restore=function(s){let v=s.pendingSave?.v4?.repair;restore(s);s.player.inv.parts??=0;if(v)Object.assign(s.repair,v);};
})();

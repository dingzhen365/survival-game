'use strict';
(()=>{
 EW.Dishes={
  meal:{name:'熟食 Meal',cost:{food:1},item:'cooked',hunger:52,health:14},
  bread:{name:'面包 Bread',cost:{wheat:1},item:'bread',hunger:70,health:20},
  soup:{name:'蘑菇汤 Mushroom soup',cost:{mushroom:1},item:'soup',hunger:40,health:0,damage:.1},
  roast:{name:'辣味烤肉 Spicy roast',cost:{pepper:1,meat:1},item:'roast',hunger:45,health:0,damage:.15},
  meat:{name:'烤肉 Roast meat',cost:{meat:1},item:'cooked',hunger:52,health:14}
 };
 EW.Pantry=class{
  constructor(s){this.s=s;this.selected='auto';this.buff=null;this.hideArmor=false;}
  kitchen(){return this.s.worldMap.structures.filter(o=>o.type==='kitchen'&&EW.distance(o,this.s.player)<77).sort((a,b)=>EW.distance(a,this.s.player)-EW.distance(b,this.s.player))[0];}
  get recipe(){if(this.selected!=='auto')return this.selected;return {wheat:'bread',mushroom:'soup',pepper:'roast'}[this.s.garden.selected]||'meal';}
  cook(o){let s=this.s;
   if(o.ready){let d=EW.Dishes[o.dish||'meal'];s.player.inv[d.item]=(s.player.inv[d.item]||0)+1;o.ready=false;s.message(d.name+' collected · Q eats');return;}
   if(o.cook>0){s.message('Cooking '+EW.Dishes[o.dish||'meal'].name+' · '+Math.ceil(o.cook)+'s');return;}
   let id=this.recipe,d=EW.Dishes[id];if(!s.repair.afford(d.cost)){s.message(d.name+' needs '+Object.entries(d.cost).map(([k,v])=>v+' '+k).join(' + ')+' · choose kitchen recipe');return;}
   s.repair.pay(d.cost);o.dish=id;o.cook=4;s.message('Cooking '+d.name+' · ready in 4 seconds');
  }
  eat(){let s=this.s,p=s.player,id=['roast','soup','bread'].find(k=>p.inv[k]>0);if(!id)return false;let d=EW.Dishes[id];if(p.hunger>=100&&!d.damage){s.message('Already full');return true;}p.inv[id]--;p.hunger=Math.min(100,p.hunger+d.hunger);p.health=Math.min(s.rogue.maxHealth,p.health+d.health);if(d.damage)this.buff={damage:Math.max(d.damage,this.buff?.damage||0),day:s.daynight.day};s.audio.play('eat');s.message(d.name+' · +'+d.hunger+' hunger'+(d.health?' / +'+d.health+' HP':' / damage +'+Math.round(d.damage*100)+'% until dawn'));return true;}
  craft(kind){let s=this.s;if(!s.repair.nearBench()||s.daynight.isNight)return;let cost=kind==='armor'?{hide:3}:{fang:1,parts:2};if(kind==='armor'&&this.hideArmor){s.message('Hide armor already equipped');return;}if(!s.repair.afford(cost)){s.message(kind==='armor'?'Hide armor · need 3 hide':'Fang honing · need 1 fang / 2 parts');return;}s.repair.pay(cost);if(kind==='armor'){this.hideArmor=true;s.cards.stats.armor++;s.message('Hide armor equipped · +1 armor');}else {s.cards.stats.damage+=.05;s.message('Fang honing · weapon damage +5%');}s.hud.render(true);}
 };
 const init=EW.initV3;EW.initV3=function(s){init(s);s.pantry=new EW.Pantry(s);const act=e=>{let b=e.target.closest('[data-dish],[data-supply]');if(!b||s.paused||s.ended||s.pendingSave||s.rogue.choices.length)return;e.preventDefault();if(b.dataset.dish&&s.pantry.kitchen())s.pantry.selected=b.dataset.dish;if(b.dataset.supply)s.pantry.craft(b.dataset.supply);s.hud.render(true);};s.hud.root.addEventListener('pointerdown',act);s.hud.root.addEventListener('click',e=>{if(e.detail===0)act(e);});};
 const interact=EW.Kitchen.prototype.interact;EW.Kitchen.prototype.interact=function(){let o=this.s.pantry?.kitchen();if(!o)return interact.call(this);this.s.pantry.cook(o);return true;};
 const eat=EW.Player.prototype.eat;EW.Player.prototype.eat=function(){if(!this.s.pantry?.eat())return eat.call(this);};
 const power=EW.Armory.prototype.power;EW.Armory.prototype.power=function(id){return Math.round(power.call(this,id)*(1+(this.s.pantry?.buff?.damage||0)));};
 const dawn=EW.DayNight.prototype.update;EW.DayNight.prototype.update=function(dt){let day=this.day;dawn.call(this,dt);if(this.day!==day&&this.s.pantry)this.s.pantry.buff=null;};
 const update=EW.Kitchen.prototype.update;EW.Kitchen.prototype.update=function(dt){update.call(this,dt);let g=this.art;for(let o of this.s.worldMap.structures)if(o.type==='kitchen'&&(o.cook>0||o.ready)){let id=o.dish||'meal',color={meal:0xf6d38a,bread:0xe6ac60,soup:0xa6bfff,roast:0xf17b53,meat:0xbb885f}[id];g.fillStyle(color).fillRect(o.x-12,o.y-91,24,9);}};
 const snap=EW.Save.snapshot.bind(EW.Save);EW.Save.snapshot=function(s){let v=snap(s);v.v5.pantry={selected:s.pantry.selected,buff:s.pantry.buff,hideArmor:s.pantry.hideArmor,kitchens:s.worldMap.structures.filter(o=>o.type==='kitchen').map(o=>({x:o.x,y:o.y,dish:o.dish||'meal'}))};return v;};
 const restore=EW.Save.restore.bind(EW.Save);EW.Save.restore=function(s){let v=s.pendingSave?.v5?.pantry;restore(s);if(v){s.pantry.selected=v.selected;s.pantry.buff=v.buff;s.pantry.hideArmor=v.hideArmor;for(let saved of v.kitchens){let o=s.worldMap.structures.find(o=>o.type==='kitchen'&&o.x===saved.x&&o.y===saved.y);if(o)o.dish=saved.dish;}}};
 const render=EW.HUD.prototype.render;EW.HUD.prototype.render=function(force){render.call(this,force);let s=this.s,a=s.pantry;if(!a)return;let home=this.root.querySelector('.home small');if(home){home.innerHTML+='<br>Ingredients: meat '+(s.player.inv.meat||0)+' · wheat '+(s.player.inv.wheat||0)+' · mushroom '+(s.player.inv.mushroom||0)+' · pepper '+(s.player.inv.pepper||0)+'<br>Meals: bread '+(s.player.inv.bread||0)+' · soup '+(s.player.inv.soup||0)+' · roast '+(s.player.inv.roast||0)+(a.buff?' · damage +'+Math.round(a.buff.damage*100)+'% until dawn':'');
   let o=a.kitchen();if(o)home.innerHTML+='<br>KITCHEN · '+EW.Dishes[o.cook>0||o.ready?o.dish||'meal':a.recipe].name+' · '+(o.ready?'E collect':o.cook>0?Math.ceil(o.cook)+'s':'E cook')+'<br>'+Object.entries(EW.Dishes).map(([id,d])=>'<button data-dish="'+id+'">'+d.name+' · '+Object.keys(d.cost).join('+')+'</button>').join('');
   if(s.repair.nearBench())home.innerHTML+='<br>Hide '+(s.player.inv.hide||0)+' · Fang '+(s.player.inv.fang||0)+'<br><button data-supply="armor">Hide armor · 3 hide '+(a.hideArmor?'✓':'')+'</button><button data-supply="fang">Hone +5% · 1 fang + 2 parts</button>';
  }
  let o=a.kitchen(),prompt=this.root.querySelector('.interaction');if(o&&prompt)prompt.textContent='E · '+(o.ready?'Collect ':o.cook>0?'Cooking ':'Cook ')+EW.Dishes[o.dish&&o.cook>0||o.ready?o.dish||'meal':a.recipe].name+' · choose ingredients in HOME';
 };
})();

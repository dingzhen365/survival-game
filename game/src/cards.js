'use strict';
(()=>{
 EW.CardPool=class{
  static weights={common:65,uncommon:25,rare:9,epic:1};
  constructor(s){this.s=s;this.rng=EW.rng(s.worldMap.seed+712);this.relics=[];this.stats={damage:0,haste:0,armor:0};}
  numeric(){return [
   {id:'damage',name:'Keen edge',desc:'Your weapon damage +15%',apply:()=>this.stats.damage+=.15},
   {id:'haste',name:'Quick hands',desc:'Your attack speed +15%',apply:()=>this.stats.haste+=.15},
   {id:'speed',name:'Windstep',desc:'Your movement speed +15 pixels/s',apply:()=>this.s.rogue.speed+=15},
   {id:'health',name:'Heartwood',desc:'Your maximum HP +20; heal 20 HP',apply:()=>{this.s.rogue.maxHealth+=20;this.s.player.health=Math.min(this.s.rogue.maxHealth,this.s.player.health+20);}},
   {id:'pickup',name:'Gem magnet',desc:'Your XP pickup radius +28 pixels',apply:()=>this.s.rogue.pickup+=28},
   {id:'armor',name:'Bark skin',desc:'Your armor +1; each hit deals 1 less damage (minimum 1)',apply:()=>this.stats.armor++}
  ].map(c=>({...c,pool:'A',rarity:'common'}));}
  eligible(){let relics=[
   {id:'ruby',name:'Card relic · Ruby tooth',desc:'Your weapon damage +25%',apply:()=>this.stats.damage+=.25},
   {id:'seed',name:'Card relic · Living seed',desc:'Your maximum HP +35; heal 35 HP',apply:()=>{this.s.rogue.maxHealth+=35;this.s.player.health=Math.min(this.s.rogue.maxHealth,this.s.player.health+35);}},
   {id:'lens',name:'Card relic · Moon lens',desc:'Your XP pickup radius +65 pixels',apply:()=>this.s.rogue.pickup+=65}
  ].filter(c=>!this.relics.includes(c.id)).map(c=>({...c,pool:'C',rarity:'rare',apply:()=>{c.apply();this.relics.push(c.id);}}));
   return [...this.numeric(),...(this.s.armory?.cards()||[]),...relics,...(this.s.supportCards?.eligible()||[])];}
  draw(){let candidates=this.eligible(),out=[];
   for(let slot=0;slot<3;slot++){
    let allowed=candidates.filter(c=>!out.some(x=>x.id===c.id)&&(!(slot<2)?(!out.some(x=>x.pool==='D')||c.pool!=='D'):['A','B'].includes(c.pool)));
    let rarities=Object.keys(EW.CardPool.weights).filter(r=>allowed.some(c=>c.rarity===r));
    let total=rarities.reduce((n,r)=>n+EW.CardPool.weights[r],0),roll=this.rng()*total;
    let rarity=rarities.find(r=>(roll-=EW.CardPool.weights[r])<0)||rarities[0];
    let pool=allowed.filter(c=>c.rarity===rarity);out.push(pool[Math.floor(this.rng()*pool.length)]);
   }return out;}
 };
 EW.Roguelike.prototype.offer=function(){this.choices=this.s.cards.draw();this.s.paused=true;this.s.hud.render(true);};
 EW.Roguelike.prototype.choose=function(i){let c=this.choices[i];if(!c)return;this.xp-=this.needed;this.level++;c.apply();this.choices=[];this.s.paused=false;this.s.audio.play('level');this.s.message('LEVEL '+this.level+' · '+c.name);if(this.xp>=this.needed)this.offer();this.s.hud.render(true);};
 const damage=EW.Roguelike.prototype.damage;EW.Roguelike.prototype.damage=function(){return Math.round(damage.call(this)*(1+(this.s.cards?.stats.damage||0)));};
 const hurt=EW.Player.prototype.damage;EW.Player.prototype.damage=function(n){hurt.call(this,Math.max(1,(n===12?9:n)-(this.s.cards?.stats.armor||0)));};
 const update=EW.updateV3;EW.updateV3=function(s,dt){update(s,dt);if(s.cards)s.player.cooldown=Math.max(0,s.player.cooldown-dt*s.cards.stats.haste);};
 const init=EW.initV3;EW.initV3=function(s){init(s);s.cards=new EW.CardPool(s);};
 const render=EW.HUD.prototype.render;EW.HUD.prototype.render=function(force){render.call(this,force);if(!this.s.cards)return;this.root.querySelectorAll('[data-upgrade]').forEach((b,i)=>{let c=this.s.rogue.choices[i];if(c){b.dataset.rarity=c.rarity;b.querySelector('b').textContent=(i+1)+' · '+c.rarity.toUpperCase()+' · '+c.pool;}});};
 const snap=EW.Save.snapshot.bind(EW.Save);EW.Save.snapshot=function(s){let v=snap(s);v.v4b={cards:{stats:{...s.cards.stats},relics:[...s.cards.relics]}};return v;};
 const restore=EW.Save.restore.bind(EW.Save);EW.Save.restore=function(s){let v=s.pendingSave?.v4b?.cards;restore(s);if(v){Object.assign(s.cards.stats,v.stats);s.cards.relics=[...v.relics];}};
})();

'use strict';
(()=>{
 // A gift stops combat. Daylight and watered fields still advance while choosing.
 EW.waitForGift=function(s,delta){
  if(!s.rogue.choices.length||s.pendingSave||s.ended||s.curses.pending||s.hud.help)return;
  s.paused=s.daynight.isNight;
  if(s.daynight.isNight)return;
  s.accumulator+=Math.min(delta,100)/1000;
  while(s.accumulator>=1/60){
   s.daynight.update(1/60);
   s.farming.update(1/60);
   s.hud.update(1/60);
   s.accumulator-=1/60;
   if(s.daynight.isNight){s.paused=true;s.accumulator=0;break;}
  }
 };
 const offer=EW.Roguelike.prototype.offer;
 EW.Roguelike.prototype.offer=function(){offer.call(this);this.s.paused=this.s.daynight.isNight;this.s.hud.render(true);};
 const snap=EW.Save.snapshot.bind(EW.Save);
 EW.Save.snapshot=function(s){let v=snap(s);v.v5={gifts:s.rogue.choices.map(c=>c.id),injury:s.curses.pending,swap:s.curses.swap};return v;};
 const restore=EW.Save.restore.bind(EW.Save);
 EW.Save.restore=function(s){
  let v=s.pendingSave?.v5;
  restore(s);
  // Rebuild callbacks only after all weapon, relic and injury state is restored.
  s.rogue.choices=[];
  if(v?.injury){
   s.curses.pending=v.injury;s.curses.swap=v.swap;
   s.rogue.choices=v.injury==='swap'?s.curses.active.map((id,slot)=>({name:'Replace '+EW.Curses.definitions.find(c=>c.id===id).name,desc:'Replace this injury',pool:'SWAP',rarity:'curse',slot})):s.curses.choices();
  }else if(v?.gifts?.length){
   let eligible=s.cards.eligible();
   s.rogue.choices=v.gifts.map(id=>eligible.find(c=>c.id===id)).filter(Boolean);
  }
  // Legacy saves did not store card IDs; retain their XP and offer once.
  if(!s.rogue.choices.length&&s.rogue.xp>=s.rogue.needed)s.rogue.offer();
  s.paused=!!s.curses.pending||(s.daynight.isNight&&s.rogue.choices.length>0);
  s.hud.render(true);
 };
 const render=EW.HUD.prototype.render;
 EW.HUD.prototype.render=function(force){render.call(this,force);if(this.s.rogue?.choices.length&&!this.s.curses?.pending){let p=this.root.querySelector('.upgrade-title p');if(p)p.textContent='Level '+(this.s.rogue.level+1)+' · Choose one gift · '+(this.s.daynight.isNight?'Combat paused':'Daylight & crops continue · combat paused');}};
})();

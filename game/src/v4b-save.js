'use strict';
(()=>{
 const valid=EW.Save.valid.bind(EW.Save);EW.Save.valid=function(v){
  if(!valid(v))return false;if(!v.v4b)return true;
  const b=v.v4b,r=v.v3?.rogue,num=n=>Number.isFinite(n)&&n>=0,ids=Object.keys(EW.Armory.catalog),curseIds=EW.Curses.definitions.map(c=>c.id),list=(a,allowed,max)=>Array.isArray(a)&&a.length<=max&&a.every(x=>allowed.includes(x));
  return !!r&&num(r.maxHealth)&&r.maxHealth>0&&num(v.player.health)&&v.player.health<=r.maxHealth&&r.weapons&&Object.keys(r.weapons).length<=3&&Object.entries(r.weapons).every(([id,l])=>ids.includes(id)&&Number.isInteger(l)&&l>=1&&l<=3)
   &&b.cards&&Object.values(b.cards.stats||{}).every(num)&&list(b.cards.relics,['ruby','seed','lens'],3)
   &&b.curses&&list(b.curses.active,curseIds,3)&&num(b.curses.deaths)
   &&b.armory&&list(b.armory.awakened,ids,3)&&b.armory.awakened.every(id=>r.weapons[id]===3)&&list(b.armory.pending,ids,100)
   &&b.support&&Object.values(b.support).every(num)
   &&b.bosses&&list(b.bosses.defeated,[1,2,3],3)&&new Set(b.bosses.defeated).size===b.bosses.defeated.length&&Array.isArray(b.bosses.relics)&&b.bosses.relics.length<=3
   &&(!b.bosses.active||([1,2,3].includes(b.bosses.active.tier)&&!b.bosses.defeated.includes(b.bosses.active.tier)&&['hp','x','y'].every(k=>num(b.bosses.active[k]))&&b.bosses.active.hp>0&&b.bosses.active.x<=(EW.mapSize?.({pendingSave:v})||{width:2560}).width&&b.bosses.active.y<=(EW.mapSize?.({pendingSave:v})||{height:2240}).height));
 };
 const restore=EW.Save.restore.bind(EW.Save);EW.Save.restore=function(s){s.restoring=true;try{return restore(s);}finally{s.restoring=false;s.hud.render(true);}};
})();

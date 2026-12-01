'use strict';
(()=>{
 const valid=EW.Save.valid.bind(EW.Save);
 EW.Save.valid=function(v){
  if(!valid(v))return false;
  if(!v.v5)return true;
  let b=v.v5,num=n=>Number.isFinite(n)&&n>=0,int=n=>Number.isInteger(n)&&n>=0,point=p=>p&&num(p.x)&&num(p.y)&&p.x<=(EW.mapSize?.({pendingSave:v})||{width:2560}).width&&p.y<=(EW.mapSize?.({pendingSave:v})||{height:2240}).height,ids=Object.keys(EW.Crops),pets=Object.keys(EW.Companions),dishes=Object.keys(EW.Dishes),gifts=['damage','haste','speed','health','pickup','armor','ruby','seed','lens',...Object.keys(EW.Armory.catalog).flatMap(id=>['new-'+id,'up-'+id,'awake-'+id]),...['warrior','npc','farmer','turret','range','upkeep','trap','trapRange','wall'].map(id=>'support-'+id)];
  if(!Object.values(v.player.inv).every(num)||!num(v.v3.rogue.xp)||!int(v.v3.rogue.level))return false;
  if(!Array.isArray(b.gifts)||b.gifts.length>3||![null,'new','swap'].includes(b.injury))return false;
  if(!b.injury&&(!b.gifts.every(id=>gifts.includes(id))||new Set(b.gifts).size!==b.gifts.length))return false;
  if(b.injury==='swap'&&!EW.Curses.definitions.some(c=>c.id===b.swap))return false;
  if(!v.v3.farming.every(p=>point(p)&&ids.includes(p.crop||'berry')&&int(p.stage)&&p.stage<=2&&num(p.growth)&&typeof p.planted==='boolean'&&typeof p.watered==='boolean'))return false;
  if(!v.v3.pets.animals.every(a=>point(a)&&[...pets,'deer','boar'].includes(a.kind||'rabbit')&&num(a.hp)&&num(a.age)&&typeof a.dead==='boolean'&&typeof a.tamed==='boolean')||v.v3.pets.animals.filter(a=>a.tamed&&!a.dead).length>2)return false;
  if(v.v3.pets.coins&&(!Array.isArray(v.v3.pets.coins)||v.v3.pets.coins.length>100||!v.v3.pets.coins.every(c=>point(c)&&num(c.value)&&c.value<=10&&typeof c.taken==='boolean')))return false;
  if(b.garden&&(!ids.includes(b.garden.selected)||!Array.isArray(b.garden.days)||b.garden.days.length!==12||!b.garden.days.every(int)))return false;
  if(b.territories&&(!Array.isArray(b.territories)||b.territories.length>20||!b.territories.every(n=>point(n)&&!!EW.TerritoryKinds[n.kind]&&num(n.hp)&&typeof n.broken==='boolean'&&typeof n.provoked==='boolean'&&(n.emptyDay===null||int(n.emptyDay))&&num(n.breakClock)&&Array.isArray(n.units)&&n.units.length<=10&&n.units.every(e=>point(e)&&num(e.hp)&&e.hp>0&&e.hp<=EW.TerritoryKinds[n.kind].hp&&int(e.index)))))return false;
  let p=b.pantry;if(p&&(!['auto',...dishes].includes(p.selected)||typeof p.hideArmor!=='boolean'||p.buff&&(![.1,.15].includes(p.buff.damage)||!int(p.buff.day))||!Array.isArray(p.kitchens)||!p.kitchens.every(k=>point(k)&&dishes.includes(k.dish))))return false;
  return true;
 };
 // Pointer-down selection survives the moving daylight HUD rebuilding its nodes.
 const init=EW.initV3;EW.initV3=function(s){init(s);let picked=false;
  s.hud.root.addEventListener('pointerdown',e=>{picked=false;if(!s.rogue.choices.length||s.pendingSave)return;let b=e.target.closest('[data-upgrade]');if(b){picked=true;e.preventDefault();e.stopImmediatePropagation();s.rogue.choose(Number(b.dataset.upgrade));}},true);
  s.hud.root.addEventListener('click',e=>{if(picked){picked=false;e.preventDefault();e.stopImmediatePropagation();return;}if(s.rogue.choices.length&&!s.pendingSave&&e.target.closest('[data-action]')&&!e.target.closest('[data-action="save"],[data-action="audio"]')){e.preventDefault();e.stopImmediatePropagation();}},true);
 };
})();

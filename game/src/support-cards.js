'use strict';
(()=>{
 EW.SupportCards=class{
  constructor(s){this.s=s;this.stats={warrior:0,npc:0,farmer:0,turret:0,range:0,upkeep:0,trap:0,trapRange:0,wall:0};this.actor=null;this.defending=false;}
  eligible(){let s=this.s,has=role=>s.npcs.people.some(n=>!role||n.role===role),placed=types=>s.worldMap.structures.some(o=>types.includes(o.type)&&o.hp>0),out=[];
   const add=(id,name,desc,apply)=>out.push({id:'support-'+id,name,desc,apply,pool:'D',rarity:'uncommon'});
   if(has('Warrior'))add('warrior','Warrior training','Your Warrior NPCs deal +20% damage',()=>this.stats.warrior+=.2);
   if(has('Farmer'))add('farmer','Farmer rhythm','Your Farmer NPC work speed +50%',()=>this.stats.farmer+=.5);
   if(has())add('npc','Companion drill','All your NPCs deal +15% damage',()=>this.stats.npc+=.15);
   if(placed(['turret'])){add('turret','Ember payload','Your turrets deal +25% damage',()=>this.stats.turret+=.25);add('range','Long barrels','Your turret range +20% (+62 pixels)',()=>this.stats.range+=.2);if(this.stats.upkeep<2)add('upkeep','Efficient embers','Your turret upkeep -1 gold per night (minimum 0)',()=>this.stats.upkeep++);}
   if(placed(['spikes'])){add('trap','Sharp spikes','Your spike traps deal +30% damage',()=>this.stats.trap+=.3);add('trapRange','Wide spikes','Your trap range +1 tile (+60 pixels)',()=>this.stats.trapRange+=60);}
   if(placed(['wall','stonewall','reinforcedwall','reinforcedstone']))add('wall','Wall braces','Your walls gain +50% maximum and current durability',()=>{this.stats.wall++;for(let o of s.worldMap.structures)if(o.type.includes('wall')||o.type==='reinforcedstone'){o.hp*=1.5;o.maxHp*=1.5;}});
   return out;
  }
 };
 const work=EW.NPCs.prototype.work;EW.NPCs.prototype.work=function(n,dt){let c=this.s.supportCards;if(!c)return work.call(this,n,dt);c.actor=n;try{return work.call(this,n,dt*(n.role==='Farmer'?1+c.stats.farmer:1));}finally{c.actor=null;}};
 const shoot=EW.Defenses.prototype.shoot;EW.Defenses.prototype.shoot=function(source,target,damage,color){if(source.type==='turret')damage*=1+(this.s.supportCards?.stats.turret||0);return shoot.call(this,source,target,damage,color);};
 const hit=EW.Enemies.prototype.hit;EW.Enemies.prototype.hit=function(e,n){let c=this.s.supportCards;if(c?.actor)n*=1+c.stats.npc+(c.actor.role==='Warrior'?c.stats.warrior:0);else if(c?.defending&&n===9)n*=1+c.stats.trap;return hit.call(this,e,Math.round(n*100)/100);};
 const defense=EW.Defenses.prototype.update;EW.Defenses.prototype.update=function(dt){let c=this.s.supportCards;if(!c)return defense.call(this,dt);c.defending=true;try{return defense.call(this,dt);}finally{c.defending=false;}};
 const max=EW.Durability.prototype.max;EW.Durability.prototype.max=function(o){let base=max.call(this,o);return (o.type.includes('wall')||o.type==='reinforcedstone')?base*Math.pow(1.5,this.s.supportCards?.stats.wall||0):base;};
 const add=EW.World.prototype.addStructure;EW.World.prototype.addStructure=function(type,x,y){let o=add.call(this,type,x,y);if(type.startsWith('reinforced')&&this.s.supportCards){let factor=Math.pow(1.5,this.s.supportCards.stats.wall);o.hp=o.maxHp=(type==='reinforcedwall'?200:360)*factor;}return o;};
 const upgrade=EW.Defenses.prototype.upgrade;EW.Defenses.prototype.upgrade=function(){let walls=this.s.worldMap.structures.filter(o=>o.type==='wall'&&!o.stone),result=upgrade.call(this);for(let o of walls)if(o.stone){let factor=Math.pow(1.5,this.s.supportCards?.stats.wall||0);o.hp=o.maxHp=200*factor;}return result;};
 const init=EW.initV3;EW.initV3=function(s){init(s);s.supportCards=new EW.SupportCards(s);};
 const snap=EW.Save.snapshot.bind(EW.Save);EW.Save.snapshot=function(s){let v=snap(s);v.v4b.support={...s.supportCards.stats};return v;};
 const restore=EW.Save.restore.bind(EW.Save);EW.Save.restore=function(s){let v=s.pendingSave?.v4b?.support;restore(s);if(v)Object.assign(s.supportCards.stats,v);s.hud.render(true);};
})();

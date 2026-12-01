'use strict';
(()=>{
 EW.Curses=class{
  static definitions=[
   {id:'damage',icon:'⚔',name:'Bruised arm',desc:'Your weapon damage -10%'},
   {id:'speed',icon:'↘',name:'Sore ankle',desc:'Your movement speed -10%'},
   {id:'health',icon:'♥',name:'Lingering fatigue',desc:'Your maximum HP -15%'},
   {id:'gold',icon:'◈',name:'Torn purse',desc:'Your monster gold gain -15%'},
   {id:'foes',icon:'◆',name:'Restless shades',desc:'New monster HP +10%'}
  ];
  constructor(s){this.s=s;this.active=[];this.pending=null;this.swap=null;this.deaths=0;}
  multiplier(id){return Math.pow(id==='foes'?1.1:id==='health'||id==='gold'?.85:.9,this.active.filter(c=>c===id).length);}
  choices(){let n=this.deaths%5;return [0,1,2].map(i=>({...EW.Curses.definitions[(n+i)%5],pool:'INJURY',rarity:'curse'}));}
  knockout(){let s=this.s;if(this.pending)return;this.deaths++;s.rogue.coins=Math.round(s.rogue.coins*.9*100)/100;s.rogue.choices=this.choices();this.pending='new';s.paused=true;s.player.health=1;s.player.sprite.setVelocity(0);s.message('Knocked out · villagers carry you home · lose 10% gold · choose a lingering injury');}
  adjust(id,remove=false){if(id==='health'){this.s.rogue.maxHealth=remove?this.s.rogue.maxHealth/.85:this.s.rogue.maxHealth*.85;this.s.player.health=Math.min(this.s.player.health,this.s.rogue.maxHealth);}}
  choose(i){let s=this.s,c=s.rogue.choices[i];if(!c)return;
   if(this.pending==='new'&&this.active.length>=3){this.swap=c.id;this.pending='swap';s.rogue.choices=this.active.map((id,j)=>({name:'Replace '+EW.Curses.definitions.find(c=>c.id===id).name,desc:'Remove: '+EW.Curses.definitions.find(c=>c.id===id).desc+' · Add: '+c.desc,pool:'SWAP',rarity:'curse',slot:j}));s.hud.render(true);return;}
   if(this.pending==='swap'){this.clear(c.slot);this.active.push(this.swap);this.adjust(this.swap);}else{this.active.push(c.id);this.adjust(c.id);}
   this.pending=null;this.swap=null;s.rogue.choices=[];
   for(let e of s.enemies.list){e.sprite.destroy();e.shadow.destroy();}s.enemies.list=[];s.ranged.shots=[];s.bosses.active=null;s.bosses.art.clear();
   s.daynight.time=24;s.daynight.day++;s.daynight.isNight=false;s.daynight.wasNight=false;s.rogue.wave=0;
   s.player.sprite.setPosition(1200,1135);s.player.health=s.rogue.maxHealth;s.player.hunger=Math.max(60,s.player.hunger);s.player.hurt=2;s.paused=false;s.accumulator=0;s.awakening.sync();s.message('Villagers carried you home · morning '+s.daynight.day+' · build and belongings preserved');s.hud.render(true);
  }
  clear(i=0){if(i<0||i>=this.active.length)return false;let [id]=this.active.splice(i,1);this.adjust(id,true);return true;}
  cleanse(i){let s=this.s,b=s.worldMap.structures.find(o=>o.type==='beacon');if(EW.distance(s.player,b)>=92||s.daynight.isNight||s.rogue.coins<20||!this.active[i])return false;s.rogue.coins-=20;this.clear(i);s.message('Beacon healed an injury · -20 gold');s.hud.render(true);return true;}
 };
 const choose=EW.Roguelike.prototype.choose;EW.Roguelike.prototype.choose=function(i){if(this.s.curses?.pending)return this.s.curses.choose(i);return choose.call(this,i);};
 const damage=EW.Roguelike.prototype.damage;EW.Roguelike.prototype.damage=function(){return Math.max(1,Math.round(damage.call(this)*(this.s.curses?.multiplier('damage')||1)));};
 const spawn=EW.Enemies.prototype.spawn;EW.Enemies.prototype.spawn=function(x,y){let e=spawn.call(this,x,y);e.hp*=this.s.curses?.multiplier('foes')||1;e.maxHp=e.hp;return e;};
 const wave=EW.Roguelike.prototype.spawnWave;EW.Roguelike.prototype.spawnWave=function(n){let start=this.s.enemies.list.length,day=this.s.daynight.day;this.s.daynight.day=Math.max(1,Math.min(3,day-(this.s.curses?.deaths||0)));try{wave.call(this,n);}finally{this.s.daynight.day=day;}let m=this.s.curses?.multiplier('foes')||1;for(let e of this.s.enemies.list.slice(start)){e.hp=Math.round(e.hp*m);e.maxHp=e.hp;}};
 const drop=EW.Roguelike.prototype.drop;EW.Roguelike.prototype.drop=function(e){let coins=this.coins,earned=this.earned;drop.call(this,e);let delta=this.coins-coins,m=this.s.curses?.multiplier('gold')||1;this.coins=Math.round((coins+delta*m)*100)/100;this.earned=Math.round((earned+(this.earned-earned)*m)*100)/100;if(delta&&m!==1)this.s.message('Shade defeated · +'+Math.round(delta*m*100)/100+' gold after injuries');};
 const update=EW.updateV3;EW.updateV3=function(s,dt){update(s,dt);let m=s.curses?.multiplier('speed')||1;if(m!==1){let v=s.player.sprite.body.velocity;s.player.sprite.setVelocity(v.x*m,v.y*m);}};
 const init=EW.initV3;EW.initV3=function(s){init(s);s.curses=new EW.Curses(s);let finish=s.finish.bind(s);s.finish=function(won){if(!won&&s.daynight.isNight)return s.curses.knockout();return finish(won);};
  s.hud.root.addEventListener('click',e=>{let b=e.target.closest('[data-cleanse]');if(b&&!s.paused)s.curses.cleanse(Number(b.dataset.cleanse));});
 };
 const render=EW.HUD.prototype.render;EW.HUD.prototype.render=function(force){render.call(this,force);let s=this.s,c=s.curses;if(!c)return;let status=document.createElement('div');status.className='injurybar panel';status.innerHTML='<b>INJURIES '+c.active.length+'/3</b>'+c.active.map((id,i)=>{let d=EW.Curses.definitions.find(c=>c.id===id);return '<button data-cleanse="'+i+'" title="'+d.desc+'">'+d.icon+' '+d.desc+' · heal 20g</button>';}).join('')+'<small>Click an injury at the beacon by day</small>';this.root.querySelector('.v3hud')?.appendChild(status);
  if(c.pending){let title=this.root.querySelector('.upgrade-title');if(title)title.innerHTML='<small>THE VILLAGERS BROUGHT YOU HOME</small><h2>'+(c.pending==='swap'?'CHOOSE AN OLD INJURY TO REPLACE':'CHOOSE ONE LINGERING INJURY')+'</h2><p>10% gold lost · all equipment preserved · '+(c.pending==='swap'?'3/3 cap · choose replacement':'wake next morning after choosing')+'</p>';}
 };
 const snap=EW.Save.snapshot.bind(EW.Save);EW.Save.snapshot=function(s){let v=snap(s);v.v4b.curses={active:[...s.curses.active],deaths:s.curses.deaths};return v;};
 const restore=EW.Save.restore.bind(EW.Save);EW.Save.restore=function(s){let v=s.pendingSave?.v4b?.curses;restore(s);if(v){s.curses.active=[...v.active];s.curses.deaths=v.deaths;}};
})();

'use strict';
(()=>{
 EW.Enemies.prototype.weaponHit=function(e,n){return this.hit(e,n);};
 EW.Armory=class{
  static catalog={
   axe:{name:'Stone axe',type:'melee',basic:true,wood:4,stone:4,damage:19,color:0xe0d4ac,awaken:'Your axe arc radius +70 pixels; damage +50%'},
   sling:{name:'Wood slingshot',type:'ranged',basic:true,wood:6,stone:2,damage:12,color:0xffdf8b,awaken:'Your slingshot fires 3 shots per volley (+2 shots)'},
   bow:{name:'Wood bow',type:'ranged',basic:true,wood:10,stone:2,damage:18,color:0xb5ef9e,awaken:'Your arrows pierce up to 4 enemies (+3 targets)'},
   sword:{name:'Ember sword',type:'melee',damage:25,color:0xff8b3d,awaken:'Your sword releases a flame wave: +140 pixels range'},
   frost:{name:'Frost bow',type:'ranged',damage:20,color:0x83e4ff,awaken:'Your frost arrows pierce 4 enemies; slow +20% (40% total)'},
   staff:{name:'Thunder staff',type:'magic',damage:22,color:0xc29bff,awaken:'Your staff chains lightning to 3 extra enemies within 180 pixels'}
  };
  constructor(s){this.s=s;this.awakened=[];this.clocks={};this.projectiles=[];this.pending=[];this.art=s.add.graphics().setDepth(8400);}
  get owned(){return this.s.rogue.weapons;}
  acquire(id,channel){let d=EW.Armory.catalog[id];if(!d||!['craft','card','boss'].includes(channel)||(channel==='craft'&&!d.basic))return false;if(this.owned[id])return this.upgrade(id);if(Object.keys(this.owned).length>=3)return false;this.owned[id]=1;return true;}
  upgrade(id){if(!this.owned[id]||this.owned[id]>=3)return false;this.owned[id]++;return true;}
  awaken(id){if(this.owned[id]!==3||this.awakened.includes(id))return false;this.awakened.push(id);return true;}
  craft(id){let s=this.s,d=EW.Armory.catalog[id];if(!d?.basic||s.daynight.isNight||!s.repair.nearBench()){s.message('Craft basic weapons by day beside a workbench');return false;}
   if(this.owned[id])return this.partsUpgrade(id);
   let cost={wood:d.wood,stone:d.stone};if(Object.keys(this.owned).length>=3||!s.repair.afford(cost)){s.message('Weapon slots 3 maximum · check materials');return false;}s.repair.pay(cost);this.acquire(id,'craft');s.message(d.name+' Lv1 crafted');return true;
  }
  partsUpgrade(id){let s=this.s,level=this.owned[id],cost={parts:4*(level||1)};if(!level||level>=3||s.daynight.isNight||!s.repair.nearBench()||!s.repair.afford(cost))return false;s.repair.pay(cost);return this.upgrade(id);}
  bossDrop(tier){let id=['','sword','frost','staff'][tier];if(this.owned[id]>=3){this.s.player.inv.parts+=4;return;}if(!this.acquire(id,'boss'))this.pending.push(id);this.s.message('Boss weapon drop · '+EW.Armory.catalog[id].name+(this.pending.length?' · choose a slot in the weapon panel':''));}
  replace(index,old){let id=this.pending[index];if(!id||!this.owned[old]||this.owned[id])return false;delete this.owned[old];this.awakened=this.awakened.filter(k=>k!==old);this.pending.splice(index,1);return this.acquire(id,'boss');}
  cards(){let cards=[];for(let [id,d]of Object.entries(EW.Armory.catalog)){let level=this.owned[id];if(!level&&Object.keys(this.owned).length<3)cards.push({id:'new-'+id,name:d.name+' Lv1',desc:'Gain 1 '+d.type+' weapon · '+d.damage+' base damage · uses 1 of 3 slots',pool:'B',rarity:d.basic?'uncommon':'rare',apply:()=>this.acquire(id,'card')});
    if(level&&level<3)cards.push({id:'up-'+id,name:d.name+' Lv'+(level+1),desc:'Your '+d.name+' +1 level; base damage +8',pool:'B',rarity:'uncommon',apply:()=>this.upgrade(id)});
    if(level===3&&!this.awakened.includes(id))cards.push({id:'awake-'+id,name:'AWAKEN '+d.name,desc:d.awaken,pool:'B',rarity:'epic',apply:()=>this.awaken(id)});
   }return cards;}
  power(id){let d=EW.Armory.catalog[id],base=d.damage+8*(this.owned[id]-1);return Math.round(base*(1+this.s.cards.stats.damage)*this.s.curses.multiplier('damage')*(id==='axe'&&this.awakened.includes(id)?1.5:1));}
  melee(){let s=this.s,p=s.player,targets=s.enemies.list.filter(e=>e.hp>0);p.swing=.22;p.swingTarget=s.enemies.nearest(p,250);s.audio.play('chop');
   for(let id of Object.keys(this.owned).filter(id=>EW.Armory.catalog[id]?.type==='melee')){let awakened=this.awakened.includes(id),radius=id==='sword'?(awakened?240:100):(awakened?170:100);let target=p.swingTarget,angle=target?Math.atan2(target.y-p.y,target.x-p.x):p.sprite.flipX?Math.PI:0;
    for(let e of targets){let a=Math.atan2(e.y-p.y,e.x-p.x)-angle;a=Math.atan2(Math.sin(a),Math.cos(a));if(e.hp>0&&EW.distance(p,e)<radius&&Math.abs(a)<1.3)s.enemies.weaponHit(e,this.power(id),id);}
    let g=s.add.graphics().setDepth(8450);g.lineStyle(awakened?13:5,EW.Armory.catalog[id].color,.85).beginPath().arc(p.x,p.y-15,radius*.8,angle-1.2,angle+1.2).strokePath();s.defenses.shots.push({art:g,life:awakened?.3:.15});
   }
  }
  update(dt){let s=this.s,p=s.player,g=this.art;g.clear();let haste=1+s.cards.stats.haste;
   for(let [id,level]of Object.entries(this.owned)){let d=EW.Armory.catalog[id];if(!d||d.type==='melee')continue;this.clocks[id]=(this.clocks[id]||0)-dt*haste;if(this.clocks[id]>0)continue;let e=s.enemies.nearest(p,340);if(!e)continue;this.clocks[id]=d.type==='magic'?1.3:.9;let awake=this.awakened.includes(id);
    if(d.type==='magic'){let ring=s.add.circle(e.x,e.y-10,awake?115:75,d.color,.3).setDepth(8450);s.defenses.shots.push({art:ring,life:.3});let targets=s.enemies.list.filter(t=>t.hp>0&&EW.distance(t,e)<75);if(awake)targets=[e,...s.enemies.list.filter(t=>t!==e&&t.hp>0&&EW.distance(t,e)<180).slice(0,3)];let source=p;for(let t of targets){(s.minerals||s.defenses).shoot(source,t,this.power(id),d.color,id);if(awake)source=t;}}
    else{let a=Math.atan2(e.y-p.y,e.x-p.x),angles=id==='sling'&&awake?[-.2,0,.2]:[0];for(let offset of angles)this.projectiles.push({x:p.x,y:p.y-12,vx:Math.cos(a+offset)*360,vy:Math.sin(a+offset)*360,life:1.3,id,damage:this.power(id),left:awake&&['bow','frost'].includes(id)?4:1,hit:new Set()});}
   }
   for(let q of [...this.projectiles]){let d=EW.Armory.catalog[q.id],awake=this.awakened.includes(q.id);q.life-=dt;
    for(let step=0;step<3;step++){q.x+=q.vx*dt/3;q.y+=q.vy*dt/3;for(let e of s.enemies.list)if(e.hp>0&&!q.hit.has(e)&&Math.hypot(e.x-q.x,e.y-12-q.y)<24&&q.left>0){q.hit.add(e);q.left--;s.enemies.weaponHit(e,q.damage,q.id);if(q.id==='frost'){e.slow=2;e.slowFactor=awake?.6:.8;}}}
    if(q.life<=0||q.left<=0)this.projectiles.splice(this.projectiles.indexOf(q),1);else{g.lineStyle(awake?7:3,d.color,.9).lineBetween(q.x,q.y,q.x-q.vx*(awake?.1:.04),q.y-q.vy*(awake?.1:.04));g.fillStyle(0xffffff).fillCircle(q.x,q.y,awake?5:2);}
   }
   this.awakened.forEach((id,i)=>{let a=s.daynight.time*2+i*2;g.lineStyle(4,EW.Armory.catalog[id].color,.8).strokeCircle(p.x+Math.cos(a)*32,p.y-18+Math.sin(a)*22,9);});
  }
 };
 const attack=EW.Player.prototype.attack;EW.Player.prototype.attack=function(){if(!this.s.armory)return attack.call(this);if(this.s.repair.hammer){this.swing=.35;this.swingTarget=this.s.enemies.nearest(this,100);this.s.audio.play('stone');if(this.swingTarget)this.s.enemies.hit(this.swingTarget,Math.round(34*(1+this.s.cards.stats.damage)*this.s.curses.multiplier('damage')));return;}this.s.armory.melee();};
 const damage=EW.Roguelike.prototype.damage;EW.Roguelike.prototype.damage=function(){if(!this.s.armory)return damage.call(this);return Math.max(1,...Object.keys(this.weapons).filter(id=>EW.Armory.catalog[id]?.type==='melee').map(id=>this.s.armory.power(id)));};
 const rogueUpdate=EW.Roguelike.prototype.update;EW.Roguelike.prototype.update=function(dt){let sling=this.weapons.sling;if(sling)this.weapons.sling=0;rogueUpdate.call(this,dt);if(sling)this.weapons.sling=sling;};
 const enemyUpdate=EW.Enemies.prototype.update;EW.Enemies.prototype.update=function(dt){enemyUpdate.call(this,dt);for(let e of this.list)if(e.slow>0){e.slow-=dt;let v=e.sprite.body.velocity;e.sprite.setVelocity(v.x*e.slowFactor,v.y*e.slowFactor);}for(let e of this.list)if(e.hp>0&&e.hit>0)e.sprite.setTint(0xffffff);};
 // Artisan now contributes parts, preserving mining and coin production without bypassing weapon channels.
 const work=EW.NPCs.prototype.work;EW.NPCs.prototype.work=function(n,dt){if(n.role==='Artisan'&&!this.s.daynight.isNight&&n.workDay!==this.s.daynight.day){n.workDay=this.s.daynight.day;this.s.player.inv.parts+=2;this.s.message('Artisan forged +2 parts · choose weapons at your workbench');}return work.call(this,n,dt);};
 const update=EW.updateV3;EW.updateV3=function(s,dt){update(s,dt);s.armory?.update(dt);};
 const init=EW.initV3;EW.initV3=function(s){init(s);s.armory=new EW.Armory(s);s.hud.root.addEventListener('click',e=>{let b=e.target.closest('[data-weapon]');if(!b||s.paused||s.ended||s.pendingSave)return;let [action,id]=b.dataset.weapon.split(':');if(action==='craft')s.armory.craft(id);if(action==='upgrade')s.armory.partsUpgrade(id);if(action==='replace')s.armory.replace(0,id);s.hud.render(true);});};
 const render=EW.HUD.prototype.render;EW.HUD.prototype.render=function(force){render.call(this,force);let s=this.s,a=s.armory;if(!a)return;let text=Object.entries(a.owned).map(([id,l])=>(a.awakened.includes(id)?'★ ':'')+(EW.Armory.catalog[id]?.name||id)+' Lv'+l).join(' · ');let progress=this.root.querySelector('.progress small');if(progress)progress.textContent=s.rogue.xp+'/'+s.rogue.needed+' XP · '+text;
  let menu=this.root.querySelector('.craft'),menuState=JSON.stringify(a.owned);if(menu&&menu.querySelector('.weapon-craft')?.dataset.weapons!==menuState){menu.querySelector('.weapon-craft')?.remove();let div=document.createElement('div');div.className='weapon-craft';div.dataset.weapons=menuState;div.innerHTML='<b>DAY WORKBENCH · '+Object.keys(a.owned).length+'/3 WEAPONS</b>'+Object.entries(EW.Armory.catalog).filter(([,d])=>d.basic).map(([id,d])=>'<button class="recipe" data-weapon="craft:'+id+'"><span><strong>'+d.name+'</strong><small>'+d.wood+' wood + '+d.stone+' stone · owned: upgrade with parts</small></span></button>').join('')+Object.entries(a.owned).filter(([,l])=>l<3).map(([id,l])=>'<button class="recipe" data-weapon="upgrade:'+id+'">'+EW.Armory.catalog[id]?.name+' +1 level · '+(4*l)+' parts</button>').join('');menu.appendChild(div);}
  let relicHome=this.root.querySelector('.home small');if(relicHome)relicHome.innerHTML+='<br>Relics: '+[...s.cards.relics,...s.bosses.relics].join(' · ');
  if(a.pending.length){let home=this.root.querySelector('.home small');if(home)home.innerHTML+='<br>BOSS DROP '+EW.Armory.catalog[a.pending[0]].name+': '+Object.keys(a.owned).map(id=>'<button data-weapon="replace:'+id+'">Replace '+EW.Armory.catalog[id]?.name+'</button>').join(' ');}
 };
 const snap=EW.Save.snapshot.bind(EW.Save);EW.Save.snapshot=function(s){let v=snap(s);v.v4b.armory={awakened:[...s.armory.awakened],pending:[...s.armory.pending]};return v;};
 const restore=EW.Save.restore.bind(EW.Save);EW.Save.restore=function(s){let v=s.pendingSave?.v4b?.armory;restore(s);if(v){s.armory.awakened=[...v.awakened];s.armory.pending=[...v.pending];}let entries=Object.entries(s.rogue.weapons).filter(([id])=>EW.Armory.catalog[id]).slice(0,3);s.rogue.weapons=Object.fromEntries(entries.map(([id,l])=>[id,Math.max(1,Math.min(3,l))]));};
})();

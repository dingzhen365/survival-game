'use strict';
(()=>{
 EW.Crops={
  berry:{name:'浆果 Berry',seconds:14,yield:3,item:'food',color:0xd9636c,use:'raw food / meal'},
  carrot:{name:'胡萝卜 Carrot',seconds:20,yield:5,item:'food',color:0xf3a255,use:'raw food / meal'},
  wheat:{name:'小麦 Wheat',seconds:25,yield:2,item:'wheat',color:0xe4ca72,use:'bread / crow seeds'},
  pumpkin:{name:'南瓜 Pumpkin',seconds:35,yield:8,item:'food',color:0xe58b38,use:'large raw harvest / meal'},
  mushroom:{name:'蘑菇 Mushroom',seconds:10,yield:2,item:'mushroom',color:0xa9c8ff,use:'night growth / soup',night:true},
  pepper:{name:'辣椒 Pepper',seconds:20,yield:2,item:'pepper',color:0xf05b3e,use:'meat + pepper → spicy roast'}
 };
 EW.SeedGarden=class{
  constructor(s){
   this.s=s;this.selected='berry';this.spots=[];
   let ids=Object.keys(EW.Crops);
   for(let i=0;i<12;i++){
    let x=700+(i%4)*290,y=700+Math.floor(i/4)*390;
    for(let j=0;j<20&&s.worldMap.water(x,y);j++)x+=24;
    let crop=ids[i%6],art=s.add.graphics().setDepth(y),label=s.add.text(x,y-34,EW.Crops[crop].name,{fontSize:'10px',color:'#fff0c0',backgroundColor:'#173b36'}).setOrigin(.5).setDepth(y+1);
    this.spots.push({x,y,crop,day:0,art,label});
   }
   this.draw();
  }
  cycle(){let ids=Object.keys(EW.Crops);this.selected=ids[(ids.indexOf(this.selected)+1)%ids.length];this.s.message('Selected '+EW.Crops[this.selected].name+' · C next seed · E sow / Farmer trade (2 gold)');}
  draw(){for(let p of this.spots){let c=EW.Crops[p.crop],available=p.day!==this.s.daynight.day&&(!c.night||this.s.daynight.isNight);p.art.clear();p.label.setVisible(available);if(!available)continue;p.art.fillStyle(0x366741).fillEllipse(p.x,p.y,36,14);p.art.fillStyle(c.color).fillCircle(p.x-8,p.y-12,6).fillCircle(p.x+6,p.y-17,7);if(c.night)p.art.lineStyle(2,0xc5e9ff,.6).strokeCircle(p.x,p.y-12,22);}}
  forage(){
   let s=this.s,p=null,d=60;
   for(let spot of this.spots){let v=EW.distance(spot,s.player);if(v<d&&spot.day!==s.daynight.day&&(!EW.Crops[spot.crop].night||s.daynight.isNight)){p=spot;d=v;}}
   if(!p)return false;
   // Let an equally close or closer live resource keep the original E interaction.
   let node=s.worldMap.nearest?.(s.player);if(node&&EW.distance(node,s.player)<=d)return false;
   p.day=s.daynight.day;let k='seed_'+p.crop;s.player.inv[k]=(s.player.inv[k]||0)+2;s.player.gathered++;s.message('Foraged '+EW.Crops[p.crop].name+' · +2 seeds · harvest returns 1');this.draw();return true;}
  trade(){let s=this.s;if(s.farming.nearest(s.player)||s.worldMap.nodes?.some(n=>!n.dead&&n.type==='ore'&&EW.distance(n,s.player)<80)||s.worldMap.structures?.some(o=>['wall','stonewall','reinforcedwall','reinforcedstone','kitchen','bed','chest','beacon'].includes(o.type)&&EW.distance(o,s.player)<85)||s.npcs.visitor&&EW.distance(s.npcs.visitor,s.player)<75)return false;if(s.daynight.isNight||!s.npcs.people.some(n=>n.role==='Farmer'&&EW.distance(n,s.player)<70))return false;if(s.rogue.coins<2){s.message('Farmer seed trade · need 2 gold · C changes seed');return true;}s.rogue.coins-=2;let k='seed_'+this.selected;s.player.inv[k]=(s.player.inv[k]||0)+2;s.message('Farmer · +2 '+EW.Crops[this.selected].name+' seeds · -2 gold');return true;}
 };
 const create=EW.Farming.prototype.create;EW.Farming.prototype.create=function(x,y,state={}){return create.call(this,x,y,{crop:'berry',...state});};
 const draw=EW.Farming.prototype.draw;EW.Farming.prototype.draw=function(p){draw.call(this,p);if(!p.planted)return;let c=EW.Crops[p.crop]||EW.Crops.berry,g=p.art;for(let i=0;i<3;i++){let x=p.x-13+i*13,y=p.y-7-p.stage*5;g.fillStyle(c.color);if(p.crop==='wheat'){g.fillRect(x,y-5,3,16);g.fillRect(x-3,y-3,9,5);}else if(p.crop==='mushroom'){g.fillRect(x,y,3,9);g.fillEllipse(x+1,y,12,7);}else if(p.crop==='carrot')g.fillTriangle(x-4,y,x+5,y,x,y+12);else if(p.crop==='pepper')g.fillEllipse(x,y+3,5,13);else g.fillCircle(x,y+4,p.crop==='pumpkin'?5+p.stage:3+p.stage);}if(p.stage===2)g.lineStyle(1,0xffedac).strokeRect(p.x-20,p.y-22,40,35);};
 EW.Farming.prototype.tend=function(p,free=false){
  let s=this.s,i=s.player.inv;
  if(!p.planted){let crop=s.garden?.selected||'berry',k='seed_'+crop;if(!(i[k]>0)&&free)crop='berry';k='seed_'+crop;if(i[k]>0)i[k]--;else if(crop==='berry'&&i.food>0)i.food--;else {s.message('Need '+EW.Crops[crop].name+' seeds · forage / E Farmer · C changes crop');return;}
   Object.assign(p,{crop,planted:true,stage:0,growth:0,watered:false});s.message(EW.Crops[crop].name+' planted · E water');
  }else if(p.stage===2){let c=EW.Crops[p.crop]||EW.Crops.berry,k='seed_'+(p.crop||'berry');i[c.item]=(i[c.item]||0)+c.yield;i[k]=(i[k]||0)+1;Object.assign(p,{planted:false,watered:false,stage:0,growth:0});s.message('Harvest '+c.name+' · +'+c.yield+' '+c.item+' / +1 seed');
  }else {p.watered=true;s.message('Watered · '+(EW.Crops[p.crop]?.night?'grows at night':'grows in daylight'));}this.draw(p);
 };
 EW.Farming.prototype.update=function(dt){for(let p of this.plots){let c=EW.Crops[p.crop]||EW.Crops.berry;if(!p.planted||!p.watered||p.stage===2||!!c.night!==this.s.daynight.isNight)continue;p.growth+=dt;p.stage=Math.min(2,Math.floor((p.growth+1e-8)/c.seconds));this.draw(p);}};
 const snapshot=EW.Farming.prototype.snapshot;EW.Farming.prototype.snapshot=function(){return snapshot.call(this).map((p,i)=>({...p,crop:this.plots[i].crop||'berry'}));};
 const init=EW.initV3;EW.initV3=function(s){init(s);s.garden=new EW.SeedGarden(s);s.input.keyboard.on('keydown',e=>{if(e.code==='KeyC'&&!e.repeat&&!s.paused&&!s.ended&&!s.pendingSave&&!s.rogue.choices.length){s.garden.cycle();s.hud.render(true);}});};
 const interact=EW.Player.prototype.interact;EW.Player.prototype.interact=function(){if(this.cooldown<=0&&(this.s.garden?.forage()||this.s.garden?.trade())){this.cooldown=.3;return;}return interact.call(this);};
 const update=EW.DayNight.prototype.update;EW.DayNight.prototype.update=function(dt){let phase=this.day+':'+this.isNight;update.call(this,dt);if(phase!==this.day+':'+this.isNight)this.s.garden?.draw();};
 const snap=EW.Save.snapshot.bind(EW.Save);EW.Save.snapshot=function(s){let v=snap(s);v.v5.garden={selected:s.garden.selected,days:s.garden.spots.map(p=>p.day)};return v;};
 const restore=EW.Save.restore.bind(EW.Save);EW.Save.restore=function(s){let v=s.pendingSave?.v5?.garden;restore(s);if(v){s.garden.selected=EW.Crops[v.selected]?v.selected:'berry';s.garden.spots.forEach((p,i)=>p.day=v.days[i]||0);}s.garden.draw();};
 const render=EW.HUD.prototype.render;EW.HUD.prototype.render=function(force){render.call(this,force);let s=this.s;if(!s.garden)return;let c=EW.Crops[s.garden.selected],home=this.root.querySelector('.home small');if(home)home.innerHTML+='<br>C seed: '+c.name+' ×'+(s.player.inv['seed_'+s.garden.selected]||0)+' · '+c.seconds+'s/stage · '+c.use;let p=s.farming.nearest(s.player);if(p){let prompt=this.root.querySelector('.interaction');if(prompt)prompt.textContent='E · '+(p.planted?EW.Crops[p.crop||'berry'].name+' · '+(p.stage===2?'HARVEST':p.watered?'growing '+Math.floor(p.growth)+'s':'WATER'):'SOW '+c.name+' · C change seed');}};
 EW.recipes.plot.desc='C choose 6 crops · E sow / water / harvest · harvest returns seed';
})();

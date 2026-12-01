'use strict';
EW.Farming=class {
 constructor(s){this.s=s;this.plots=[];}
 create(x,y,state={}){
  let plot={x,y,stage:0,growth:0,watered:false,planted:false,...state};
  plot.art=this.s.add.graphics().setDepth(y-1);
  this.plots.push(plot);
  this.draw(plot);
  return plot;
 }
 draw(p){
  let g=p.art;
  g.clear().fillStyle(0x684832).fillRect(p.x-22,p.y-16,44,32);
  g.lineStyle(2,p.watered?0x8db9c0:0xb18655).strokeRect(p.x-22,p.y-16,44,32);
  for(let i=0;i<3;i++){
   g.lineStyle(1,0x3b3026).lineBetween(p.x-17,p.y-10+i*10,p.x+17,p.y-10+i*10);
   if(p.planted){
    let x=p.x-12+i*12;
    g.fillStyle(p.stage===2?0xf4cb61:0x8ab85e).fillRect(x,p.y-7-p.stage*5,5,8+p.stage*5);
    if(p.stage>0)g.fillStyle(0xbed26e).fillRect(x-3,p.y-10,11,3);
   }
  }
 }
 nearest(at,r=65){return this.plots.find(p=>EW.distance(p,at)<r);}
 tend(p,free=false){
  let s=this.s,i=s.player.inv;
  if(!p.planted){
   if(!free&&i.food<1){s.message('Sow seeds · need 1 berry');return;}
   if(!free)i.food--;
   p.planted=true;
   p.stage=0;
   p.growth=0;
   s.message('Seed planted · E to water');
  }else if(p.stage===2){
   i.food+=3;
   p.planted=false;
   p.watered=false;
   p.stage=0;
   p.growth=0;
   s.message('Harvest · +3 food');
  }else{
   p.watered=true;
   s.message('Watered · crops grow during daylight');
  }
  this.draw(p);
 }
 interact(){let p=this.nearest(this.s.player);if(!p)return false;this.tend(p);return true;}
 update(dt){
  if(this.s.daynight.isNight)return;
  for(let p of this.plots){
   if(!p.planted||!p.watered||p.stage===2)continue;
   p.growth+=dt;
   p.stage=Math.min(2,Math.floor(p.growth/14));
   this.draw(p);
  }
 }
 snapshot(){return this.plots.map(({x,y,stage,growth,watered,planted})=>({x,y,stage,growth,watered,planted}));}
 restore(v){
  for(let p of this.plots)p.art.destroy();
  this.plots=[];
  for(let p of v||[])this.create(p.x,p.y,p);
 }
};

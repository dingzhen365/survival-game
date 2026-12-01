'use strict';
EW.Pets=class {
 constructor(s){
  this.s=s;
  this.animals=[];
  this.pet=null;
  this.feeds=0;
  for(let i=0;i<4;i++)this.create(1020+i*105,1320+i%2*65,i);
 }
 create(x,y,id,state={}){
  let sprite=this.s.add.image(x,y,'rabbit').setDepth(y);
  let a={x,y,id,hp:24,tamed:false,dead:false,age:id*3,...state,sprite};
  sprite.setVisible(!a.dead);
  this.animals.push(a);
  if(a.tamed)this.pet=a;
  return a;
 }
 interact(){
  let s=this.s,a=this.animals.find(a=>!a.dead&&!a.tamed&&EW.distance(a,s.player)<65);
  if(!a)return false;
  if(this.pet){s.message('One companion already follows you');return true;}
  if(s.player.inv.food<2){s.message('Feed rabbit · need 2 berries');return true;}
  s.player.inv.food-=2;
  this.feeds++;
  // Each attempt is seeded from persisted attempt count, so reload cannot reroll it.
  if(EW.rng(s.worldMap.seed+this.feeds*41)()<.65){
   a.tamed=true;
   this.pet=a;
   a.sprite.setTint(0xffd68a);
   s.message('Rabbit befriended · follows you and collects gems');
  }else s.message('Rabbit ate the berries · try again');
  return true;
 }
 hunt(){
  let a=this.animals.find(a=>!a.dead&&!a.tamed&&EW.distance(a,this.s.player)<90);
  if(!a)return false;
  a.hp-=12;
  this.s.floatText(a.x,a.y-25,'-12','#ffcf91');
  if(a.hp<=0){
   a.dead=true;
   a.sprite.setVisible(false);
   this.s.player.inv.food+=3;
   this.s.player.inv.hide=(this.s.player.inv.hide||0)+1;
   this.s.message('Hunt · +3 meat / +1 hide');
  }
  return true;
 }
 update(dt){
  for(let a of this.animals){
   if(a.dead)continue;
   a.age+=dt;
   let tx=a.tamed?this.s.player.x-28:1020+a.id*105+Math.sin(a.age*.4)*65;
   let ty=a.tamed?this.s.player.y+28:1330+(a.id%2)*65+Math.cos(a.age*.37)*45;
   let distance=Math.hypot(tx-a.x,ty-a.y)||1,step=Math.min(distance,dt*(a.tamed?180:27));
   let x=a.x+(tx-a.x)/distance*step,y=a.y+(ty-a.y)/distance*step;
   if(!this.s.worldMap.water(x,y)){a.x=x;a.y=y;}
   a.sprite.setPosition(a.x,a.y).setDepth(a.y).setFlipX(tx<a.x);
   if(a.tamed)this.s.rogue.collect(a,65);
  }
 }
 snapshot(){return {feeds:this.feeds,animals:this.animals.map(({x,y,id,hp,tamed,dead,age})=>({x,y,id,hp,tamed,dead,age}))};}
 restore(v){
  if(!v)return;
  for(let a of this.animals)a.sprite.destroy();
  this.animals=[];
  this.pet=null;
  this.feeds=v.feeds;
  for(let a of v.animals)this.create(a.x,a.y,a.id,a);
 }
};

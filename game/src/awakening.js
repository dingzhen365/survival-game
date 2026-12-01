'use strict';
// Night form owns its numeric bonuses as well as its visible silhouette.
EW.Awakening=class {
 constructor(s){
  this.s=s;
  this.active=false;
  this.cooldown=0;
  this.dashing=0;
  this.direction={x:1,y:0};
  this.aura=s.add.graphics().setDepth(7999);
 }
 get speed(){return (this.active?195:145)+(this.s.rogue?.speed||0);}
 get attackDelay(){return this.active?.2:.35;}
 sync(){
  const next=this.s.daynight.isNight;
  if(next!==this.active){
   this.active=next;
   if(!next)this.dashing=0;
   this.s.message(next?'AWAKENED · 夜晚属于你！ Shift to dash.':'DAWN · Survivor form restored.');
  }
  this.draw();
 }
 dash(){
  if(!this.active||this.cooldown>0||this.s.paused)return false;
  let p=this.s.player,k=p.keys;
  let x=Number(k.D.isDown)-Number(k.A.isDown),y=Number(k.S.isDown)-Number(k.W.isDown);
  if(!x&&!y)x=p.sprite.flipX?-1:1;
  let n=Math.hypot(x,y);
  this.direction={x:x/n,y:y/n};
  this.cooldown=3;
  this.dashing=.16;
  p.hurt=Math.max(p.hurt,.22);
  return true;
 }
 update(dt){
  this.sync();
  this.cooldown=Math.max(0,this.cooldown-dt);
  this.dashing=Math.max(0,this.dashing-dt);
  let p=this.s.player,v=p.sprite.body.velocity;
  if(this.dashing>0){
   let x=p.x+this.direction.x*16,y=p.y+this.direction.y*16;
   if(!this.s.worldMap.water(x,y))p.sprite.setVelocity(this.direction.x*650,this.direction.y*650);
  }else p.sprite.setVelocity(v.x*this.speed/145,v.y*this.speed/145);
  if(this.active)p.sprite.setTint(0xffcf63);
  this.draw();
 }
 draw(){
  let p=this.s.player;
  this.aura.clear();
  if(!this.active)return;
  this.aura.fillStyle(0xffb52d,.12).fillCircle(p.x,p.y-15,53);
  this.aura.lineStyle(3,0xffdc75,.85).strokeEllipse(p.x,p.y+1,62,24);
  this.aura.lineStyle(2,0xff9d37,.9).strokeCircle(p.x,p.y-19,31);
  for(let i=0;i<6;i++){
   let a=i*Math.PI/3+this.s.daynight.time*2;
   this.aura.fillStyle(0xffe7a0).fillRect(p.x+Math.cos(a)*38,p.y-18+Math.sin(a)*38,3,5);
  }
 }
};

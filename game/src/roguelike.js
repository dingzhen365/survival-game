'use strict';
EW.Roguelike=class {
 constructor(s){
  this.s=s;
  this.level=1;
  this.xp=0;
  this.coins=0;
  this.weapons={axe:1};
  this.speed=0;
  this.maxHealth=100;
  this.pickup=34;
  this.wave=0;
  this.night=0;
  this.kills=0;
  this.earned=0;
  this.summary='';
  this.gems=[];
  this.choices=[];
  this.attackClock=0;
  this.warned=0;
 }
 get needed(){return this.level*8;}
 damage(){return 19+(this.weapons.axe-1)*7+(this.weapons.sword||0)*8;}
 drop(e){
  // Currency is minted exclusively by a night kill, never by daytime hunting.
  if(!this.s.daynight.isNight)return;
  this.kills++;
  let value=e.kind==='brute'?5:2;
  this.coins+=value;
  this.earned+=value;
  this.s.message('Shade defeated · +'+value+' gold · collect the XP gem');
  let sprite=this.s.add.star(e.x,e.y-9,4,4,9,0x93f7dc).setDepth(e.y+2);
  this.gems.push({x:e.x,y:e.y,value:e.kind==='brute'?5:3,sprite});
 }
 collect(at,radius){
  for(let g of [...this.gems]){
   if(EW.distance(g,at)>radius)continue;
   this.xp+=g.value;
   g.sprite.destroy();
   this.gems.splice(this.gems.indexOf(g),1);
  }
  if(this.xp>=this.needed&&!this.choices.length)this.offer();
 }
 offer(){
  this.choices=[
   {kind:this.weapons.sword?'damage':'sword',name:this.weapons.sword?'Temper weapons':'Ember sword',desc:this.weapons.sword?'+7 axe damage / +8 sword damage':'A burning blade · stronger melee strikes'},
   {kind:this.weapons.sling?'health':'sling',name:this.weapons.sling?'Heart of the wild':'Slingshot',desc:this.weapons.sling?'+25 maximum health and heal':'Automatically fire at nearby shades'},
   {kind:this.level%2?'speed':'pickup',name:this.level%2?'Windstep':'Gem magnet',desc:this.level%2?'+15 movement speed':'+28 gem pickup radius'}
  ];
  this.s.paused=true;
  this.s.hud.render(true);
 }
 choose(index){
  let c=this.choices[index];
  if(!c)return;
  this.xp-=this.needed;
  this.level++;
  if(c.kind==='sword'||c.kind==='sling')this.weapons[c.kind]=1;
  if(c.kind==='damage'){
   this.weapons.axe++;
   if(this.weapons.sword)this.weapons.sword++;
  }
  if(c.kind==='health'){
   this.maxHealth+=25;
   this.s.player.health=Math.min(this.maxHealth,this.s.player.health+25);
  }
  if(c.kind==='speed')this.speed+=15;
  if(c.kind==='pickup')this.pickup+=28;
  this.choices=[];
  this.s.paused=false;
  this.s.message('LEVEL '+this.level+' · '+c.name);
  if(this.xp>=this.needed)this.offer();
  this.s.hud.render(true);
 }
 spawnWave(wave){
  this.wave=wave;
  let s=this.s,day=s.daynight.day,count=EW.openingWaveCount(s,wave,3+wave*2+(day-1)*2);
  for(let i=0;i<count;i++){
   let angle=(i/count+wave*.17)*Math.PI*2;
   let x=Phaser.Math.Clamp(s.player.x+Math.cos(angle)*340,60,s.worldMap.width-60);
   let y=Phaser.Math.Clamp(s.player.y+Math.sin(angle)*270,60,s.worldMap.height-60);
   if(s.worldMap.water(x,y))x-=220;
   let e=s.enemies.spawn(x,y);
   e.kind=day>=3&&i%4===0?'brute':day>=2&&i%2===0?'swift':'shade';
   e.hp=e.kind==='brute'?115:e.kind==='swift'?27:38;
   e.maxHp=e.hp;
  }
  s.message('NIGHT '+day+' · WAVE '+wave+'/3 · '+count+' shades');
 }
 update(dt){
  let s=this.s,d=s.daynight;
  if(d.isNight){
   if(this.night!==d.day){
    this.night=d.day;
    this.wave=0;
    this.kills=0;
    this.earned=0;
    this.warned=0;
    s.defenses.maintain();
   }
   let wanted=d.time>=145?3:d.time>=122?2:1;
   while(this.wave<wanted)this.spawnWave(this.wave+1);
   if((d.time>=117&&this.wave===1)||(d.time>=140&&this.wave===2)){
    if(this.warned!==this.wave){
     this.warned=this.wave;
     s.message('Catch your breath · next wave in 5 seconds');
    }
   }
  }else if(this.wave){
   this.summary='DAWN REPORT · '+this.kills+' kills · +'+this.earned+' gold · LEVEL '+this.level;
   s.message(this.summary);
   this.wave=0;
  }
  this.collect(s.player,this.pickup);
  this.attackClock-=dt;
  if(this.weapons.sling&&this.attackClock<=0){
   let target=s.enemies.nearest(s.player,280);
   if(target){s.defenses.shoot(s.player,target,12*this.weapons.sling,0xffe2a0);this.attackClock=.9;}
  }
 }
 snapshot(){
  return {level:this.level,xp:this.xp,coins:this.coins,weapons:{...this.weapons},speed:this.speed,maxHealth:this.maxHealth,pickup:this.pickup,wave:this.wave,night:this.night,kills:this.kills,earned:this.earned,summary:this.summary,gems:this.gems.map(({x,y,value})=>({x,y,value}))};
 }
 restore(v){
  if(!v)return;
  for(let g of this.gems)g.sprite.destroy();
  this.gems=[];
  let {gems,...state}=v;
  Object.assign(this,state);
  for(let g of gems||[]){
   this.gems.push({...g,sprite:this.s.add.star(g.x,g.y-9,4,4,9,0x93f7dc).setDepth(g.y+2)});
  }
 }
};

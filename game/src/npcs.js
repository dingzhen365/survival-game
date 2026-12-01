'use strict';
EW.NPCs=class {
 constructor(s){
  this.s=s;
  this.people=[];
  this.visitor=null;
  this.visitDay=0;
  this.roles=['Artisan','Farmer','Mage','Archer','Warrior'];
  this.colors=[0xe7b975,0xa8d581,0xbca0ff,0x9bdfd4,0xffa077];
 }
 get cost(){return (this.people.length+1)*10;}
 create(role,x,y,recruited=false,state={}){
  let index=this.roles.indexOf(role);
  let sprite=this.s.add.image(x,y,'player').setOrigin(.5,.83).setTint(this.colors[index]).setDepth(y);
  let label=this.s.add.text(x,y-60,role,{fontSize:'10px',color:'#fff1c0',backgroundColor:'#173b36',padding:{x:4,y:3}}).setOrigin(.5).setDepth(y+1);
  return {role,x,y,recruited,clock:0,workDay:0,actions:0,...state,sprite,label};
 }
 arrive(){
  let d=this.s.daynight.day;
  if(this.visitDay===d)return;
  this.visitDay=d;
  if(this.visitor){this.visitor.sprite.destroy();this.visitor.label.destroy();this.visitor=null;}
  if(this.people.length>=5)return;
  let role=this.roles[this.people.length];
  let angle=EW.rng(this.s.worldMap.seed+d*991)()*Math.PI*2;
  this.visitor=this.create(role,1200+Math.cos(angle)*145,1120+Math.sin(angle)*105);
  this.s.message('Wanderer '+role+' arrived · E to recruit · '+this.cost+' gold');
 }
 interact(){
  let n=this.visitor,s=this.s;
  if(!n||EW.distance(n,s.player)>75)return false;
  if(s.daynight.isNight){s.message('Recruit wanderers in daylight');return true;}
  if(s.rogue.coins<this.cost){s.message(n.role+' recruitment · need '+this.cost+' gold');return true;}
  s.rogue.coins-=this.cost;
  n.recruited=true;
  this.people.push(n);
  this.visitor=null;
  s.message(n.role+' joined your home · '+this.people.length+'/5');
  return true;
 }
 work(n,dt){
  let s=this.s;
  n.clock-=dt;
  if(n.clock>0)return;
  n.clock=3;
  if(!s.daynight.isNight){
   if(n.role==='Artisan'&&n.workDay!==s.daynight.day){
    n.workDay=s.daynight.day;
    let type=n.workDay%2?'sword':'sling';
    s.rogue.weapons[type]=(s.rogue.weapons[type]||0)+1;
    for(let o of s.worldMap.structures)if(o.type==='turret')o.hp=100;
    n.actions++;
    s.message('Artisan forged '+type+' · added to your weapons');
   }
   if(n.role==='Farmer'){
    let p=s.farming.plots.find(p=>!p.planted||!p.watered||p.stage===2);
    if(!p&&s.farming.plots.length<4)p=s.farming.create(1260+s.farming.plots.length*50,1050);
    if(p){s.farming.tend(p,true);n.actions++;}
   }
   return;
  }
  let range=n.role==='Mage'?260:n.role==='Archer'?330:n.role==='Warrior'?95:0;
  let e=s.enemies.nearest(n,range);
  if(!e)return;
  n.actions++;
  if(n.role==='Mage'){
   let ring=s.add.circle(e.x,e.y-10,70,0xbfa0ff,.2).setDepth(8100);
   s.defenses.shots.push({art:ring,life:.35});
   for(let target of [...s.enemies.list])if(target.hp>0&&EW.distance(target,e)<90)s.enemies.hit(target,23);
  }else s.defenses.shoot(n,e,n.role==='Warrior'?24+8*(s.rogue.weapons.sword||0):18,0xc5e1a6);
 }
 update(dt){
  let s=this.s;
  if(!s.daynight.isNight)this.arrive();
  this.people.forEach((n,i)=>{
   let tx=1110+i*52,ty=1190;
   if(!s.daynight.isNight){tx=1160+Math.sin(s.daynight.time*.12+i)*110;ty=1100+Math.cos(s.daynight.time*.1+i)*65;}
   if(s.daynight.isNight&&n.role==='Warrior'){
    let e=s.enemies.nearest(n,450);
    if(e){tx=e.x;ty=e.y;}
   }
   if(s.daynight.isNight&&n.role==='Archer'){
    let wall=s.worldMap.structures.find(o=>o.type==='wall'&&o.hp>0);
    if(wall){tx=wall.x+30;ty=wall.y-25;}
   }
   let distance=Math.hypot(tx-n.x,ty-n.y)||1,step=Math.min(distance,dt*68);
   n.x+=(tx-n.x)/distance*step;
   n.y+=(ty-n.y)/distance*step;
   n.sprite.setPosition(n.x,n.y).setDepth(n.y);
   n.label.setPosition(n.x,n.y-58).setDepth(n.y+1);
   this.work(n,dt);
  });
 }
 snapshot(){
  let clean=n=>{let {role,x,y,recruited,clock,workDay,actions}=n;return {role,x,y,recruited,clock,workDay,actions};};
  return {visitDay:this.visitDay,people:this.people.map(clean),visitor:this.visitor?clean(this.visitor):null};
 }
 restore(v){
  if(!v)return;
  if(this.visitor){this.visitor.sprite.destroy();this.visitor.label.destroy();}
  for(let n of this.people){n.sprite.destroy();n.label.destroy();}
  this.people=[];
  this.visitDay=v.visitDay;
  this.people=v.people.map(n=>this.create(n.role,n.x,n.y,true,n));
  this.visitor=v.visitor?this.create(v.visitor.role,v.visitor.x,v.visitor.y,false,v.visitor):null;
 }
};

'use strict';
EW.Enemies=class{
 constructor(s){this.s=s;this.list=[];this.spawnClock=0;this.rng=EW.rng(442);this.group=s.physics.add.group();s.physics.add.collider(this.group,s.worldMap.obstacles,(sp,block)=>{let e=this.list.find(e=>e.sprite===sp);if(e){e.blocked=.45;e.turn*=-1;}});s.physics.add.collider(this.group,this.group);}
 spawn(x,y){let s=this.s,sp=this.group.create(x,y,'slime').setOrigin(.5,.85);sp.body.setSize(28,19).setOffset(8,13);sp.setCollideWorldBounds(true);let e={x,y,sprite:sp,shadow:s.worldMap.shadow(x,y,34),hp:38,hit:0,attack:0,age:0,blocked:0,turn:this.rng()>.5?1:-1};this.list.push(e);return e;}
 nearest(p,r){let best=null;for(let e of this.list)if(e.hp>0&&EW.distance(e,p)<r){best=e;r=EW.distance(e,p);}return best;}
 hit(e,n){e.hp-=n;e.hit=.2;e.sprite.setTint(0xffd098);this.s.floatText(e.x,e.y-40,'-'+n,'#ffd486');if(e.hp<=0){e.sprite.destroy();e.shadow.destroy();this.s.player.inv.ember++;this.s.player.inv.food++;this.s.audio.play('stone');this.s.message('Shade dissolved · +1 ember / +1 berry');}}
 update(dt){let s=this.s,night=s.daynight.isNight;this.spawnClock-=dt;if(night&&this.spawnClock<=0&&this.list.filter(e=>e.hp>0).length<7){this.spawnClock=7;let a=this.rng()*Math.PI*2;let x=s.player.x+Math.cos(a)*420,y=s.player.y+Math.sin(a)*300;x=Phaser.Math.Clamp(x,50,s.worldMap.width-50);y=Phaser.Math.Clamp(y,50,s.worldMap.height-50);if(!s.worldMap.water(x,y))this.spawn(x,y);}
 for(let e of this.list){if(e.hp<=0)continue;e.age+=dt;e.hit=Math.max(0,e.hit-dt);e.attack-=dt;e.blocked=Math.max(0,e.blocked-dt);e.x=e.sprite.x;e.y=e.sprite.y;let dx=s.player.x-e.x,dy=s.player.y-e.y,len=Math.hypot(dx,dy)||1;let warm=s.daynight.nearFire(e);let speed=night?66+s.player.nights*7:23;if(!night){dx=-dx;dy=-dy;if(e.age>15){e.hp=0;e.sprite.destroy();e.shadow.destroy();continue;}}
 if(warm){dx=-dx;dy=-dy;speed=48;}if(e.blocked>0){let t=dx;dx=-dy*e.turn;dy=t*e.turn;}
 let nx=e.x+dx/len*10,ny=e.y+dy/len*10;if(s.worldMap.water(nx,ny)){let t=dx;dx=dy;dy=-t;}
 e.sprite.setVelocity(dx/len*speed,dy/len*speed);e.sprite.setDepth(e.y).setScale(1+Math.sin(e.age*7)*.035,1-Math.sin(e.age*7)*.06);if(e.hit===0)e.sprite.clearTint();e.shadow.setPosition(e.x,e.y+3).setDepth(e.y-1);if(len<37&&e.attack<=0){s.player.damage(night?12:5);e.attack=1.2;}}
 this.list=this.list.filter(e=>e.hp>0);
 }
};

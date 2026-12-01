'use strict';
EW.DayNight=class{
 constructor(s){this.s=s;this.time=24;this.day=1;this.isNight=false;this.fuel=82;this.overlay=s.add.graphics().setScrollFactor(0).setDepth(10000);this.effects=s.add.graphics().setDepth(8000);this.wasNight=false;}
 nearFire(p){return this.fuel>0&&this.s.worldMap.structures.some(o=>o.type==='fire'&&EW.distance(o,p)<145);}
 update(dt){this.time+=dt;if(this.time>=160){this.time-=160;this.day++;this.s.player.nights++;this.s.audio.play('win');this.s.message('Dawn · night '+this.s.player.nights+' survived. The wild grows stronger.');}this.isNight=this.time>=100;this.fuel=Math.max(0,this.fuel-dt*(this.isNight?.24:.08));if(this.isNight&&!this.wasNight){this.s.audio.play('night');this.s.message('Nightfall · shades hunt. Stay near fire or fight for embers.');this.s.enemies.spawnClock=0;}this.wasNight=this.isNight;this.draw();}
 draw(){let s=this.s,night=this.isNight;let darkness=night?.56:this.time>85?(this.time-85)/15*.3:.035;let camera=s.cameras.main;let cx=s.player.x-camera.scrollX,cy=s.player.y-camera.scrollY;
 this.overlay.clear();this.overlay.fillStyle(0x07162e,darkness).fillRect(0,0,1280,720);
 // Erase a soft, stepped light well around each lit fire. Same renderer in play and captures.
 if(night&&this.fuel>0){for(let f of s.worldMap.structures.filter(o=>o.type==='fire')){let x=f.x-camera.scrollX,y=f.y-camera.scrollY-15;for(let r=180;r>0;r-=18){this.overlay.fillStyle(0xf1b75f,.014+(180-r)/8000).fillCircle(x,y,r);}}}
 if(night){for(let e of s.enemies.list){if(e.hp<=0)continue;let x=e.sprite.x-camera.scrollX,y=e.sprite.y-camera.scrollY;this.overlay.fillStyle(0x061e2a,.9).fillRect(x-19,y-39,38,4);this.overlay.fillStyle(0x8ecbd0,.9).fillRect(x-18,y-38,36*e.hp/(e.maxHp||38),2);this.overlay.fillStyle(0xf6df9d,.8).fillRect(x-7,y-10,2,2).fillRect(x+9,y-10,2,2);}}
 this.effects.clear();for(let f of s.worldMap.structures.filter(o=>o.type==='fire')){if(this.fuel<=0){f.sprite.setTint(0x5a6150);continue;}f.sprite.clearTint();let pulse=Math.sin(this.time*8)*3;this.effects.fillStyle(0xffcc6f,night?.065:.035).fillCircle(f.x,f.y-12,80+pulse);for(let j=0;j<4;j++){let t=(this.time*(12+j*2)+j*17)%48;this.effects.fillStyle(0xffdb79,1-t/60).fillRect(f.x+Math.sin(t*.13+j)*13,f.y-35-t,2,3);}}
 if(s.player.swing>0){let p=s.player,t=s.player.swingTarget;let a=t?Math.atan2(t.y-p.y,t.x-p.x):p.sprite.flipX?Math.PI:0;this.effects.lineStyle(4,0xffe4a0,.9).beginPath().arc(p.x,p.y-15,42,a-.8,a+.8).strokePath();}
 }
};

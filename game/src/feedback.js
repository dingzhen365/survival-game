'use strict';
(()=>{
 const play=EW.Audio.prototype.play;
 EW.Audio.prototype.play=function(kind){
  if(!['kill','level','boss'].includes(kind))return play.call(this,kind);
  if(!this.enabled||!this.ctx)return;
  const c=this.ctx,t=c.currentTime;
  const tone=(frequency,end,start,duration,type,gain)=>{let o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(frequency,t+start);o.frequency.exponentialRampToValueAtTime(end,t+start+duration);g.gain.setValueAtTime(gain,t+start);g.gain.exponentialRampToValueAtTime(.001,t+start+duration);o.connect(g).connect(c.destination);o.start(t+start);o.stop(t+start+duration);};
  if(kind==='level')[440,554,659,880].forEach((n,i)=>tone(n,n,i*.085,.17,'triangle',.055));
  if(kind==='boss'){tone(95,25,0,.8,'sine',.14);tone(160,35,0,.45,'sawtooth',.035);}
  if(kind==='kill'){tone(1800,140,0,.07,'sawtooth',.045);tone(280,55,0,.11,'triangle',.06);}
 };
 const hit=EW.Enemies.prototype.hit;EW.Enemies.prototype.hit=function(e,n){if(e.hp<=0)return;hit.call(this,e,n);if(e.hp>0)e.sprite.setTint(0xffffff);this.s.hitStop=.025;if(e.hp<=0)this.s.audio.play(e.boss?'boss':'kill');};
 const update=EW.Enemies.prototype.update;EW.Enemies.prototype.update=function(dt){update.call(this,dt);for(let e of this.list)if(e.hp>0&&e.hit>0)e.sprite.setTint(0xffffff);};
 const choose=EW.Roguelike.prototype.choose;EW.Roguelike.prototype.choose=function(i){if(this.choices[i])this.s.audio.play('level');return choose.call(this,i);};
})();

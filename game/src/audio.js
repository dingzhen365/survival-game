'use strict';
EW.Audio=class{
 constructor(){this.enabled=true;this.ctx=null;}
 unlock(){if(!this.ctx){const C=window.AudioContext||window.webkitAudioContext;if(C)this.ctx=new C();}if(this.ctx?.state==='suspended')this.ctx.resume();}
 play(kind){if(!this.enabled||!this.ctx)return;const notes={chop:[160,70,.09],stone:[600,210,.08],build:[240,630,.24],eat:[520,800,.13],hit:[110,45,.13],night:[300,120,.5],win:[480,960,.5]};let [a,b,d]=notes[kind]||notes.chop;let o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=kind==='stone'?'triangle':'square';o.frequency.setValueAtTime(a,this.ctx.currentTime);o.frequency.exponentialRampToValueAtTime(b,this.ctx.currentTime+d);g.gain.setValueAtTime(.035,this.ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,this.ctx.currentTime+d);o.connect(g).connect(this.ctx.destination);o.start();o.stop(this.ctx.currentTime+d);}
};

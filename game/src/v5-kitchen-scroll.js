'use strict';
(()=>{
 const render=EW.HUD.prototype.render;
 EW.HUD.prototype.render=function(force){
  // HOME is rebuilt every frame, including between scrolling to a recipe and
  // pointer-down. Keep that recipe in view when the replacement ledger arrives.
  let kitchen=this.s.pantry?.kitchen(),top=kitchen?this.root.querySelector('.home small')?.scrollTop:undefined;
  render.call(this,force);
  if(top!==undefined){let ledger=this.root.querySelector('.home small');if(ledger)ledger.scrollTop=top;}
 };
})();

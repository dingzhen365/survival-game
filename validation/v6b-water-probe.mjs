// Browser-only evidence collection. Keeps the frozen capture's exact 2s rule.
export async function probeWater(c,pointer,pressE){
 await c.js(`(()=>{const s=emberwild;window.waterProbe={pointer:[],cook:[]};
 s.hud.root.addEventListener('pointerdown',e=>{let b=e.target.closest('[data-dish],[data-v6]');waterProbe.pointer.push({dish:b?.dataset.dish,v6:b?.dataset.v6,x:e.clientX,y:e.clientY});},true);
 const cook=s.pantry.cook;s.pantry.cook=function(o){let before={selected:this.selected,recipe:this.recipe,rawWater:s.player.inv.rawWater,coal:s.player.inv.coal};let result=cook.call(this,o);waterProbe.cook.push({before,after:{dish:o.dish,cook:o.cook,rawWater:s.player.inv.rawWater,coal:s.player.inv.coal}});return result;};
 })()`);
 const state=async label=>{
  const v=await c.js(`(()=>{let s=emberwild,k=kitchen,b=document.querySelector('[data-dish="water"]'),r=b?.getBoundingClientRect();return {capture:s.capture,paused:s.paused,choices:s.rogue.choices.length,selected:s.pantry.selected,dish:k.dish,cook:k.cook,rawWater:s.player.inv.rawWater,coal:s.player.inv.coal,nearestV6:EW.V6.nearest(s)?.label,nativeType:EW.V6.native(s)?.type,rect:r?{x:r.x,y:r.y,w:r.width,h:r.height}:null,scroll:s.hud.root.querySelector('.home small')?.scrollTop,trace:waterProbe};})()`);
  console.log('WATER_PROBE '+JSON.stringify({label,...v}));return v;
 };
 await state('before recipe click');
 await pointer('[data-dish="water"]');await state('after recipe click');
 await pressE();return state('after E: all four assertion operands');
}

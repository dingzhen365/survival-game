import assert from 'node:assert/strict';

// HOME replaces its DOM while rendering. Never retain the pre-scroll element
// or rectangle across an asynchronous CDP round trip.
export async function stablePointer(c,selector){
 const quoted=JSON.stringify(selector);
 await c.js(`document.querySelector(${quoted})?.scrollIntoView({block:'center',behavior:'instant'})`);
 let previous;
 for(let attempt=0;attempt<12;attempt++){
  await c.wait(50);
  const rect=await c.js(`(()=>{let b=document.querySelector(${quoted});if(!b)return null;let r=b.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};})()`);
  assert.ok(rect,'Missing pointer target: '+selector);
  if(previous&&['x','y','w','h'].every(k=>Math.abs(rect[k]-previous[k])<.5)){
   const point={x:rect.x+rect.w/2,y:rect.y+rect.h/2};
   assert.ok(rect.w>0&&rect.h>0&&point.x>=0&&point.x<1280&&point.y>=0&&point.y<720,'Pointer target outside viewport: '+selector);
   await c.call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});
   await c.call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});
   return;
  }
  previous=rect;
 }
 throw Error('Pointer target did not settle: '+selector);
}

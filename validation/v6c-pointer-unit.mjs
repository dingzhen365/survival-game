import assert from 'node:assert/strict';
import vm from 'node:vm';
import {stablePointer} from './v6c-pointer.mjs';

// Reproduce scroll 0 -> 300 and a subsequent 32px layout shift. The target
// object is replaced on each query just as HUD.render replaces HOME.
let queries=0,scrolled=false;
const clicks=[];
const c={
 js:async expression=>vm.runInNewContext(expression,{document:{querySelector(){
  return {scrollIntoView(options){assert.equal(options.behavior,'instant');scrolled=true;},getBoundingClientRect(){
   queries++;return {x:43,y:!scrolled?780.89:queries===1?448.89:480.89,width:151.41,height:24};
  }};
 }}}),
 wait:async()=>{},call:async(method,event)=>{clicks.push(event);}
};
await stablePointer(c,'[data-dish="water"]');
assert.equal(queries,3);
assert.equal(clicks.length,2);
for(const event of clicks){assert.equal(event.x,118.705);assert.equal(event.y,492.89);}
console.log('PASS pointer waits through scroll/layout change and clicks current rectangle center');
await assert.rejects(stablePointer({...c,js:async()=>null},'missing'),/Missing pointer target/);
console.log('PASS missing target fails before dispatch');
let reads=0;
await assert.rejects(stablePointer({...c,js:async()=>({x:43,y:400+reads++,w:150,h:24})},'moving'),/did not settle/);
console.log('PASS unstable target fails after bounded retries');
await assert.rejects(stablePointer({...c,js:async()=>({x:43,y:780,w:150,h:24})},'offscreen'),/outside viewport/);
console.log('PASS offscreen target fails before dispatch');
console.log('V6C POINTER 4/4 passed (DOM double, no browser hit-testing)');

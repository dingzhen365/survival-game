import {scene,E,context,locate} from './v4-logic.mjs';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// Exercise the shipped render wrappers with DOM services doubled. Replacing
// .v3hud creates a fresh ledger, just as replacing that subtree does in the DOM.
const listeners=new Map();
let ledger,extra;
const root={
 querySelectorAll(){return [];},
 addEventListener(type,fn){let list=listeners.get(type)||[];list.push(fn);listeners.set(type,list);},
 querySelector(selector){return selector==='.home small'?ledger:selector==='.v3hud'?extra:null;},
 appendChild(node){extra=node;ledger={innerHTML:'',scrollTop:0};},
 set innerHTML(value){extra=null;ledger=null;}
};
context.document.createElement=()=>({appendChild(){},remove(){extra=null;ledger=null;},innerHTML:''});
const s=scene(null,true);s.hud.root=root;E.initV3(s);
s.capture='cover';E.Scene.prototype.setupCapture.call(s,'cover');E.captureV3(s,'cover');
const oven=s.worldMap.addStructure('kitchen',1800,1800);
locate(s,1800,1825);s.player.inv.wheat=1;
const hud=Object.create(E.HUD.prototype);
Object.assign(hud,{s,root,icons:{},icon:()=>'',message:'',messageFor:0,help:false});
s.hud=hud;
hud.render(true);
assert.ok(ledger.innerHTML.includes('data-dish="bread"'));
ledger.scrollTop=180;
hud.render();
assert.equal(ledger.scrollTop,0,'original per-frame render loses recipe scroll before pointer-down');
console.log('REPRO original HUD resets scrolled kitchen ledger to zero');

vm.runInContext(readFileSync('game/src/v5-kitchen-scroll.js','utf8'),context);
for(const force of [false,true]){
 ledger.scrollTop=180;
 hud.render(force);
 assert.equal(ledger.scrollTop,180,'kitchen ledger keeps scroll across HUD replacement');
}
const button={dataset:{dish:'bread'}};
for(const fn of listeners.get('pointerdown')||[])fn({target:{closest:selector=>selector.includes('data-dish')?button:null},preventDefault(){}});
assert.equal(s.pantry.selected,'bread','real registered pointer-down handler selects bread');
for(const fn of s.callbacks)fn({code:'KeyE',repeat:false});
assert.equal(oven.dish,'bread');assert.equal(oven.cook,4);assert.equal(s.player.inv.wheat,0);
assert.equal(s.player.inv.food,8,'bread consumes wheat');
s.kitchen.update(4);s.player.cooldown=0;for(const fn of s.callbacks)fn({code:'KeyE',repeat:false});
assert.equal(s.player.inv.bread,1);assert.equal(oven.ready,false);
console.log('PASS kitchen scroll survives ordinary/forced render; registered pointer-down + main KeyE dispatch cooks and collects wheat bread');

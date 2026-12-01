import {scene,E,context} from './v4-logic.mjs';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// Use the shipped init/message/render chain; double only DOM/Phaser services.
function fixture(capture=false,pendingSave=null){
 const s=scene();
 for(const key of ['rogue','awakening','farming','defenses','npcs','pets','ranged','durability','repair','kitchen','mining','cards','bosses','curses','armory','supportCards','garden','territories','pantry'])delete s[key];
 let ledger,extra;
 const root={querySelectorAll(){return [];},addEventListener(){},
  querySelector(selector){return selector==='.home small'?ledger:selector==='.v3hud'?extra:null;},
  appendChild(node){extra=node;ledger={innerHTML:'',scrollTop:0};},
  set innerHTML(value){extra=null;ledger=null;}};
 context.document.createElement=()=>({appendChild(){},remove(){extra=null;ledger=null;},innerHTML:''});
 const hud=Object.create(E.HUD.prototype);
 Object.assign(hud,{s,root,icons:{},icon:()=>'',message:'',messageFor:0,help:false});
 s.hud=hud;s.message=E.Scene.prototype.message;s.capture=capture;s.pendingSave=pendingSave;
 return {s,hud,ledger:()=>ledger};
}
const repro=process.argv.includes('--repro');
const baseRender=E.HUD.prototype.render;
for(const kitchenScroll of [false,true]){
 E.HUD.prototype.render=baseRender;
 if(kitchenScroll)vm.runInContext(readFileSync('game/src/v5-kitchen-scroll.js','utf8'),context,{filename:'v5-kitchen-scroll.js'});
 const f=fixture();let early=0,snapshots=0;
 const snapshot=E.Save.snapshot;
 E.Save.snapshot=function(s){snapshots++;return snapshot.call(this,s);};
 const render=E.HUD.prototype.render;
 f.hud.render=function(force){
  if(this.s.pets&&!this.s.bosses){early++;assert.match(new Error().stack,/arrive/);}
  return render.call(this,force);
 };
 try{
  if(repro){
   assert.throws(()=>E.initV3(f.s),e=>e.name==='TypeError'&&/active/.test(e.message)&&/v5-companions.js/.test(e.stack)&&/arrive/.test(e.stack));
   assert.equal(f.s.bosses,undefined);
  }else{
   E.initV3(f.s);assert.ok(f.s.bosses);assert.ok(f.s.pantry);
   assert.match(f.hud.message,/Wanderer Artisan arrived/);
   f.hud.render(true);assert.match(f.ledger().innerHTML,/Pets 0\/2/);
   // The guard must preserve the established crow Boss scout once initialized.
   const crow=f.s.pets.animals.find(a=>a.kind==='crow');crow.tamed=true;
   f.s.bosses.active={x:f.s.player.x+300,y:f.s.player.y};
   f.hud.render(true);assert.match(f.ledger().innerHTML,/CROW: BOSS EAST → 300px/);
   f.s.bosses.active=null;
   assert.ok(E.Save.valid(E.Save.snapshot(f.s)),'post-init snapshot remains valid');
  }
  assert.equal(early,1,'one synchronous arrival render in the pets/bosses window');
  assert.equal(snapshots,repro?0:1,'no snapshot invoked during initialization/render');
 }finally{E.Save.snapshot=snapshot;}
 console.log((repro?'REPRO':'PASS')+' ordinary init → NPC arrive → Scene.message → HUD.render; kitchen scroll '+(kitchenScroll?'loaded':'absent'));
}
if(!repro){
 for(const [capture,pendingSave] of [['cover',null],[false,{seed:82731}]]){
  const f=fixture(capture,pendingSave);let early=0;
  const render=f.hud.render;f.hud.render=function(force){if(this.s.pets&&!this.s.bosses)early++;return render.call(this,force);};
  E.initV3(f.s);assert.equal(early,0);assert.ok(f.s.bosses);
 }
 console.log('PASS cover/saved init skip arrival; initialized scout and save snapshot preserved');
}
E.HUD.prototype.render=baseRender;

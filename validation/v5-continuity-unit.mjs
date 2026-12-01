import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const EW={};
class Rogue {offer(){this.choices=[{id:'armor',apply(){}}];this.s.paused=true;}}
class HUD {render(){} }
EW.Roguelike=Rogue;EW.HUD=HUD;
EW.Save={snapshot:s=>({xp:s.rogue.xp,level:s.rogue.level,plots:s.farming.snapshot()}),restore(s){let v=s.pendingSave;s.rogue.xp=v.xp;s.rogue.level=v.level;s.farming.restore(v.plots);s.pendingSave=null;}};
const context=vm.createContext({EW});
vm.runInContext(fs.readFileSync('game/src/farming.js','utf8'),context);
vm.runInContext(fs.readFileSync('game/src/v5-continuity.js','utf8'),context);
const art={setDepth(){return this;},clear(){return this;},fillStyle(){return this;},fillRect(){return this;},lineStyle(){return this;},strokeRect(){return this;},lineBetween(){return this;},destroy(){}};
const s={add:{graphics:()=>Object.create(art)},accumulator:0,paused:false,curses:{pending:null},hud:{help:false,update(){},render(){}},daynight:{time:0,isNight:false,update(dt){this.time+=dt;this.isNight=this.time>=100;}},cards:{eligible:()=>[{id:'armor',apply(){s.applied=true;}}]}};
s.rogue=new Rogue();s.rogue.s=s;Object.assign(s.rogue,{xp:43,needed:32,level:4,choices:[]});s.farming=new EW.Farming(s);s.farming.create(100,100,{planted:true,watered:true,growth:27.9});s.rogue.offer();
for(let i=0;i<90;i++)EW.waitForGift(s,1000/60);
assert.equal(s.paused,false);assert.ok(s.daynight.time>1.4);assert.equal(s.farming.plots[0].stage,2);
const saved=EW.Save.snapshot(s);s.pendingSave=structuredClone(saved);s.rogue.choices=[];EW.Save.restore(s);
assert.equal(s.rogue.xp,43);assert.equal(s.rogue.level,4);assert.equal(s.rogue.choices[0].id,'armor');assert.equal(s.farming.plots[0].stage,2);assert.equal(s.paused,false);s.rogue.choices[0].apply();assert.equal(s.applied,true);
s.daynight.isNight=true;let time=s.daynight.time;EW.waitForGift(s,100);assert.equal(s.daynight.time,time);assert.equal(s.paused,true);
console.log('PASS daylight gift progression, mature plots, pending card/XP/level roundtrip, night combat pause');

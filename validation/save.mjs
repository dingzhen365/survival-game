import {readFileSync,writeFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const storage=new Map(),context={EW:{distance:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}};
vm.createContext(context);for(const file of ['save','crafting'])vm.runInContext(readFileSync('game/src/'+file+'.js','utf8'),context);
const {Save}=context.EW,checks=[];
function check(name,fn){fn();checks.push(name);}
const sprite={setPosition(x,y){this.x=x;this.y=y;return this;},setVisible(v){this.visible=v;}};
const node=(type,x,y,dead)=>({type,x,y,hp:dead?0:2,dead,regrow:dead?21:-.01,sprite:{...sprite},shadow:{...sprite},block:{disableBody(){this.disabled=true;}}});
const s={pendingSave:null,ended:false,paused:true,player:{x:1870,y:1540,health:63,hunger:41,inv:{wood:37,stone:21,food:9,ember:5},nights:3,gathered:12,built:3,sprite:{...sprite},shadow:{...sprite}},daynight:{day:4,time:123.5,fuel:37,draw(){}},worldMap:{seed:82731,structures:[{type:'fire',x:1800,y:1500},{type:'wall',x:1800,y:1570},{type:'bench',x:1800,y:1640},{type:'beacon',x:1235,y:935}],nodes:[node('tree',200,300,true),node('rock',400,500,true),node('berry',600,700,true),node('tree',800,900,false)]},audio:{enabled:false},hud:{},message(t){this.lastMessage=t;},cameras:{main:{centerOn(){}}},enemies:{update(){this.regenerated=true;}}};
let saved;
check('Save includes all required fields, depleted nodes and regrowth timers',()=>{Save.write(s);saved=Save.read();assert.ok(saved);assert.equal(saved.nodes.length,4);assert.equal(saved.structures.length,3);assert.match(s.hud.savedStatus,/SAVED/);});
check('Restore recovers full serialized state and regenerates night enemies',()=>{s.pendingSave=saved;s.player.inv={};s.player.health=1;s.daynight.time=2;s.audio.enabled=true;Save.restore(s);assert.equal(s.player.sprite.x,saved.player.x);assert.equal(s.player.sprite.y,saved.player.y);s.player.x=s.player.sprite.x;s.player.y=s.player.sprite.y;assert.equal(JSON.stringify(Save.snapshot(s)),JSON.stringify(saved));assert.ok(s.enemies.regenerated);assert.equal(s.worldMap.nodes[0].sprite.visible,false);assert.equal(s.worldMap.nodes[0].block.disabled,true);});
check('Malformed saves are ignored',()=>{storage.set(Save.key,'{');assert.equal(Save.read(),null);storage.set(Save.key,'{}');assert.equal(Save.read(),null);});
check('Storage errors produce in-game messages',()=>{const set=context.localStorage.setItem;context.localStorage.setItem=()=>{throw Error('quota');};Save.write(s);assert.match(s.lastMessage,/unavailable/);context.localStorage.setItem=set;});
check('New Game clears storage',()=>{Save.write(s);assert.equal(Save.clear(s),true);assert.equal(Save.read(),null);});
check('Beacon rejects distance 92 and accepts only inside radius',()=>{s.paused=false;s.player.x=1235;s.player.y=1027;context.EW.Crafting.prototype.lightBeacon.call({s});assert.equal(s.ended,false);s.player.y=995;s.player.nights=2;context.EW.Crafting.prototype.lightBeacon.call({s});assert.match(s.lastMessage,/three nights/);});
check('Beacon lists missing costs then deducts exact offering on victory',()=>{s.player.nights=3;s.player.inv={wood:23,stone:14,ember:1,food:9};context.EW.Crafting.prototype.lightBeacon.call({s});assert.match(s.lastMessage,/1 wood \+ 2 stone \+ 2 embers/);s.player.inv={wood:24,stone:16,ember:3,food:9};s.finish=won=>{s.ended=true;s.won=won;};context.EW.Crafting.prototype.lightBeacon.call({s});assert.ok(s.won);assert.equal(s.player.inv.wood+s.player.inv.stone+s.player.inv.ember,0);assert.equal(s.player.inv.food,9);});
writeFileSync('validation/save-results.json',JSON.stringify({passed:checks.length,checks},null,2)+'\n');console.log(JSON.stringify({passed:checks.length,checks},null,2));

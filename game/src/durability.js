'use strict';
(()=>{
 Object.assign(EW.recipes,{
  floor:{name:'Timber floor',tex:'floor',wood:2,stone:0,desc:'A grid tile for your refuge · 80 durability'},
  stonewall:{name:'Stone wall',tex:'stonewall',wood:2,stone:8,desc:'Blocks monsters and spit · 200 durability'}
 });
 const textures=EW.makeTextures;EW.makeTextures=function(s){textures(s);let g=s.make.graphics({add:false});
  g.fillStyle(0x8d6949).fillRect(1,32,62,30);for(let i=0;i<4;i++)g.lineStyle(2,0x493d32).lineBetween(2,33+i*9,62,33+i*9);g.generateTexture('floor',64,64);g.clear();
  for(let row=0;row<4;row++)for(let col=0;col<3;col++){g.fillStyle((row+col)%2?0x839b98:0xa5b6a8).fillRect(col*22+(row%2?-10:0),8+row*13,20,11);}g.generateTexture('stonewall',64,64);g.destroy();};
 EW.Durability=class{
  constructor(s){this.s=s;this.art=s.add.graphics().setDepth(8400);this.night=0;this.destroyed=0;}
  max(o){return o.stone?200:({wall:100,stonewall:200,floor:80,turret:140,spikes:90,plot:70,fire:120,bench:150,bed:100,chest:150,kitchen:140,reinforcedwall:200,reinforcedstone:360}[o.type]||100);}
  setup(o){if(o.type==='beacon')return o;o.maxHp??=this.max(o);o.hp??=o.maxHp;return o;}
  items(){return [...this.s.worldMap.structures.filter(o=>o.type!=='beacon'),...this.s.farming.plots];}
  destroy(o){let s=this.s;if(o.hp>0||o.destroyed)return;o.destroyed=true;this.destroyed++;
   if(o.block)o.block.destroy();(o.sprite||o.art)?.destroy();o.shadow?.destroy();
   let list=o.type==='plot'?s.farming.plots:s.worldMap.structures;let index=list.indexOf(o);if(index>=0)list.splice(index,1);
   this.onDestroyed?.(o);s.floatText(o.x,o.y-35,'BROKEN · PARTS','#f6b88c');s.message('A '+(EW.recipes[o.type]?.name||o.type)+' broke · rebuild or repair your refuge');}
  update(dt){let s=this.s,g=this.art;g.clear();if(this.night!==s.daynight.day){this.night=s.daynight.day;this.destroyed=0;}
   let items=this.items();for(let o of items){this.setup(o);o.chewed=0;}
   if(s.daynight.isNight)for(let e of s.enemies.list){if(e.hp<=0||e.boss||e.territory)continue;
    let target=s.player,range=EW.distance(e,target);
    for(let n of s.npcs.people){n.hp??=90;if(n.hp>0&&EW.distance(e,n)<range){target=n;range=EW.distance(e,n);}}
    if(e.spentNight!==s.daynight.day&&this.destroyed<3)for(let o of items)if(o.hp>0&&EW.distance(e,o)<range){target=o;range=EW.distance(e,o);}
    if(target===s.player)continue;
    let structure=items.includes(target),reach=structure?64:35;
    if(range>reach){let speed=58;e.sprite.setVelocity((target.x-e.x)/range*speed,(target.y-e.y)/range*speed);}
    else{e.sprite.setVelocity(0);g.lineStyle(1,0xffaa85,.7).lineBetween(e.x,e.y-18,target.x,target.y-18);g.lineStyle(2,0xffc28e).strokeCircle(target.x,target.y-12,9);
     e.chewClock=(e.chewClock||0)-dt;if(e.chewClock<=0){e.chewClock=.8;e.sprite.setAngle(e.turn*9);s.time.delayedCall(140,()=>{if(e.hp>0)e.sprite.setAngle(0);});}
     if(structure){let damage=Math.min(dt*2.5,Math.max(0,dt*3-target.chewed));target.hp-=damage;target.chewed+=damage;if(target.hp<=0){this.destroy(target);e.spentNight=s.daynight.day;}}
     else{target.hp-=dt*3;if(target.hp<=0){target.sprite.destroy();target.label.destroy();s.npcs.people=s.npcs.people.filter(n=>n!==target);s.message(target.role+' fell defending the refuge');}}
    }
   }
   let pointer=s.cameras.main.getWorldPoint(s.input.activePointer.x,s.input.activePointer.y);
   for(let o of this.items()){let ratio=Math.max(0,o.hp/o.maxHp);if(EW.distance(s.player,o)<170||EW.distance(pointer,o)<36){g.fillStyle(0x122d2b).fillRect(o.x-25,o.y-65,50,6);g.fillStyle(ratio<.3?0xef9276:0xafd7a1).fillRect(o.x-24,o.y-64,48*ratio,4);}
    if(ratio<.3){g.lineStyle(3,0x302b35,.9).beginPath().moveTo(o.x-9,o.y-38).lineTo(o.x+2,o.y-27).lineTo(o.x-5,o.y-17).lineTo(o.x+8,o.y-8).strokePath();}}
   for(let n of s.npcs.people){n.hp??=90;if(n.hp<32){let to=s.worldMap.structures.find(o=>o.type==='fire')||s.player,dist=EW.distance(n,to)||1;n.x+=(to.x-n.x)/dist*dt*130;n.y+=(to.y-n.y)/dist*dt*130;n.sprite.setPosition(n.x,n.y);n.label.setPosition(n.x,n.y-58);}
    if(!s.daynight.isNight)n.hp=Math.min(90,n.hp+dt*2);g.fillStyle(0x99c99a).fillRect(n.x-15,n.y-48,30*n.hp/90,3);}
  }
 };
 const add=EW.World.prototype.addStructure;EW.World.prototype.addStructure=function(type,x,y){let o=add.call(this,type,x,y);if(type==='stonewall'){o.hp=200;if(!o.block){o.block=this.obstacles.create(x,y-7,'stone').setVisible(false);o.block.body.setSize(57,27);}}this.s.durability?.setup(o);return o;};
 const plot=EW.Farming.prototype.create;EW.Farming.prototype.create=function(x,y,state={}){let p=plot.call(this,x,y,state);p.type='plot';p.maxHp??=70;p.hp??=70;return p;};
 // The shared durability system owns chewing; retain turret and trap behavior.
 const defense=EW.Defenses.prototype.update;EW.Defenses.prototype.update=function(dt){let walls=this.s.worldMap.structures.filter(o=>o.type==='wall');let clocks=walls.map(o=>o.clock);walls.forEach(o=>o.clock=Infinity);defense.call(this,dt);walls.forEach((o,i)=>o.clock=Math.max(0,(clocks[i]||0)-dt));};
 const upgrade=EW.Defenses.prototype.upgrade;EW.Defenses.prototype.upgrade=function(){let result=upgrade.call(this);for(let o of this.s.worldMap.structures)if(o.stone)o.maxHp=200;return result;};
 const init=EW.initV3;EW.initV3=function(s){init(s);s.durability=new EW.Durability(s);s.worldMap.structures.forEach(o=>s.durability.setup(o));};
 const update=EW.updateV3;EW.updateV3=function(s,dt){update(s,dt);s.durability.update(dt);};
 const snapshot=EW.Save.snapshot.bind(EW.Save);EW.Save.snapshot=function(s){let v=snapshot(s);v.v4={structures:s.worldMap.structures.filter(o=>o.type!=='beacon').map(o=>({x:o.x,y:o.y,hp:o.hp,maxHp:o.maxHp,stone:!!o.stone})),plots:s.farming.plots.map(o=>({x:o.x,y:o.y,hp:o.hp})),npcHp:s.npcs.people.map(n=>n.hp??90)};return v;};
 const valid=EW.Save.valid.bind(EW.Save);EW.Save.valid=function(v){if(!v)return false;return valid({...v,structures:v.structures?.map(o=>({...o,type:Object.hasOwn(EW.recipes,o.type)?'fire':o.type}))});};
 const restore=EW.Save.restore.bind(EW.Save);EW.Save.restore=function(s){let extra=s.pendingSave?.v4;restore(s);if(extra){for(let saved of extra.structures||[]){let o=s.worldMap.structures.find(o=>o.x===saved.x&&o.y===saved.y);if(o)Object.assign(o,saved);}for(let saved of extra.plots||[]){let o=s.farming.plots.find(o=>o.x===saved.x&&o.y===saved.y);if(o)o.hp=saved.hp;}s.npcs.people.forEach((n,i)=>n.hp=extra.npcHp?.[i]??90);}};
})();

'use strict';
window.EW = {};
EW.rng = function(seed) { let n=seed>>>0; return () => { n=(Math.imul(n,1664525)+1013904223)>>>0; return n/4294967296; }; };
EW.distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
EW.makeTextures=function(s){
 const g=s.make.graphics({x:0,y:0,add:false});
 const rect=(c,x,y,w,h)=>g.fillStyle(c,1).fillRect(x,y,w,h);
 const poly=(c,pts)=>g.fillStyle(c,1).fillPoints(pts.map(p=>({x:p[0],y:p[1]})),true);
 const tex=(name,w,h,fn)=>{g.clear();fn();g.generateTexture(name,w,h);};
 tex('tree',80,104,()=>{
  rect(0x183b30,30,77,15,25);rect(0x76533b,34,63,10,32);rect(0xab7b48,36,69,3,22);
  poly(0x153c36,[[6,71],[22,48],[14,47],[32,22],[29,22],[40,2],[52,24],[48,24],[68,48],[59,48],[77,73],[64,83],[17,83]]);
  poly(0x235b43,[[8,68],[29,42],[20,44],[40,6],[54,35],[49,34],[69,65],[57,63],[67,75],[22,77]]);
  poly(0x347750,[[15,59],[31,39],[25,40],[40,11],[47,28],[37,25],[33,47],[44,43],[38,57],[57,55],[66,67],[28,66]]);
  rect(0x55925b,37,21,4,8);rect(0x55925b,28,48,10,4);rect(0x7da766,19,62,11,3);rect(0x478754,49,64,12,4);rect(0x153e36,45,75,15,6);
 });
 tex('rock',52,42,()=>{poly(0x193e36,[[2,33],[8,18],[24,4],[43,9],[51,31],[39,39],[12,39]]);poly(0x647a74,[[5,29],[11,14],[25,3],[41,8],[46,28],[35,34],[12,34]]);poly(0x9aa799,[[11,14],[25,3],[39,9],[31,14],[17,17],[13,28],[6,29]]);poly(0x475f61,[[31,14],[39,9],[46,28],[35,34],[26,29]]);rect(0xbed0b3,20,8,7,3);rect(0x435e60,19,22,7,3);});
 tex('berry',48,42,()=>{rect(0x604932,23,23,5,18);rect(0x204e37,5,16,39,18);rect(0x386e43,10,9,27,24);rect(0x508b4d,15,5,17,19);for(const [x,y] of [[11,20],[25,12],[32,25],[19,30]]){rect(0x762d48,x,y,7,7);rect(0xe38a7e,x+1,y,3,2);}});
 tex('player',32,48,()=>{rect(0x183532,6,38,9,8);rect(0x183532,19,38,8,8);rect(0xc1a16c,5,43,9,4);rect(0xc1a16c,20,43,9,4);rect(0x633e35,6,22,23,18);rect(0xe1a35e,10,23,14,17);rect(0xf6ce80,11,24,3,10);rect(0xb7c9a7,0,23,7,13);rect(0xe9b88a,1,32,6,7);rect(0xf0c393,10,8,17,16);rect(0xa65b3d,9,8,19,8);rect(0xe7b864,5,8,24,6);rect(0xe7b864,9,1,16,10);rect(0xffdc91,10,1,12,3);rect(0x253d3d,22,17,3,3);rect(0xa97153,10,20,8,3);rect(0x8e6541,27,26,3,19);rect(0xadc0ad,25,23,7,6);});
 tex('slime',44,34,()=>{rect(0x193e38,4,27,36,6);poly(0x426b8c,[[2,25],[6,12],[14,4],[30,3],[39,12],[43,25],[36,30],[9,30]]);poly(0x78acb3,[[6,22],[10,11],[18,5],[29,5],[36,12],[38,22],[30,27],[12,27]]);rect(0xb5d8bd,13,10,8,4);rect(0x17323f,13,18,5,6);rect(0x17323f,29,18,5,6);rect(0xf4de99,14,18,2,2);rect(0xf4de99,30,18,2,2);rect(0x456b83,20,27,9,4);});
 tex('fire',64,64,()=>{rect(0x394a44,7,48,49,11);for(let i=0;i<5;i++){rect(0x879082,7+i*10,45+(i%2)*7,9,9);rect(0xb0b29a,8+i*10,45+(i%2)*7,6,2);}poly(0x71482c,[[15,41],[22,35],[50,49],[44,55]]);poly(0xa37541,[[13,49],[43,35],[48,42],[20,56]]);poly(0xda6a37,[[20,42],[17,28],[29,31],[34,6],[45,28],[43,43],[31,48]]);poly(0xffb94e,[[24,40],[25,28],[31,31],[35,15],[39,33],[37,43]]);rect(0xffe59b,29,32,6,12);rect(0xf4c65c,17,12,3,5);rect(0xf4c65c,47,21,3,4);});
 tex('wall',64,64,()=>{rect(0x273d31,1,51,62,10);for(let i=0;i<4;i++){poly(0x805938,[[3+i*15,12],[10+i*15,4],[17+i*15,12],[17+i*15,53],[3+i*15,53]]);rect(0xbd9456,5+i*15,14,4,37);rect(0x4e3b2c,14+i*15,18,3,36);}rect(0x55402e,0,26,64,6);rect(0xc09759,0,26,64,2);rect(0x55402e,0,44,64,5);});
 tex('bench',72,58,()=>{rect(0x4b3a2e,9,24,7,31);rect(0x4b3a2e,54,24,7,31);rect(0x997749,11,29,4,23);rect(0x997749,56,29,4,23);rect(0x67482f,3,17,66,17);rect(0xbf9658,3,13,66,15);rect(0xe1b775,5,13,62,3);rect(0x87613e,9,24,53,3);rect(0x3f5a55,14,6,22,12);rect(0xaab8a1,17,5,17,5);rect(0xaac5b3,45,8,6,14);rect(0x715136,48,15,14,4);});
 tex('beacon',76,116,()=>{rect(0x364d47,3,99,69,14);rect(0x728579,11,88,53,15);rect(0x9caa95,19,43,37,48);rect(0x526c69,45,43,11,48);rect(0xb2b89a,15,37,46,12);rect(0x304f51,25,12,26,27);poly(0x6bb0b1,[[38,1],[49,17],[38,34],[27,17]]);poly(0xd5e9c7,[[38,4],[39,19],[30,17]]);rect(0x5c7770,29,60,14,3);rect(0x5c7770,29,70,14,3);});
 tex('wood',32,32,()=>{rect(0x503b2b,3,10,24,17);rect(0xa87843,4,7,23,17);rect(0xd5aa65,5,7,8,17);rect(0x825332,7,10,4,11);rect(0xd5aa65,16,9,10,3);});
 tex('stone',32,32,()=>{poly(0x94aaa0,[[3,23],[7,9],[19,4],[29,14],[25,27],[10,28]]);poly(0x516c69,[[19,4],[29,14],[25,27],[17,22]]);rect(0xd2d7b7,9,12,7,3);});
 tex('food',32,32,()=>{rect(0x6e984e,16,3,5,9);rect(0x92ae5c,20,3,7,4);rect(0xa54c56,5,13,22,14);rect(0xde8176,6,11,13,12);rect(0xf2b392,9,13,4,4);});
 tex('ember',32,32,()=>{poly(0xed8a4d,[[4,22],[11,13],[10,5],[23,12],[28,24],[20,29],[10,28]]);poly(0xffd983,[[11,23],[17,13],[22,24],[18,28]]);});
 g.destroy();
};
EW.World=class{
 constructor(s,seed=82731,structures=null){this.s=s;this.seed=seed>>>0;this.width=(EW.mapSize?.(s)||{width:2560}).width;this.height=(EW.mapSize?.(s)||{height:2240}).height;this.scale=this.width/2560;this.pond=EW.pondForMap?.(this.scale)||{x:665,y:700,r:140};this.nodes=[];this.structures=[];this.rng=EW.rng(seed);s.physics.world.setBounds(0,0,this.width,this.height);this.ground(s);this.obstacles=s.physics.add.staticGroup();
 // A hand-cleared camp within a seeded, procedural wilderness.
 if(this.scale>1)EW.seedWilderness(this);else for(let i=0;i<260;i++){let x=60+this.rng()*(this.width-120),y=70+this.rng()*(this.height-140);if(this.water(x,y)||(this.scale>1&&Math.abs(y-1204)<50&&Math.abs(x-this.riverX(y))<170)||Math.hypot(x-1200,y-1120)<240)continue;this.node(i%7===0?'rock':i%9===0?'berry':'tree',x,y);}
 for(const [t,x,y] of [['tree',963,1075],['tree',1045,930],['tree',868,1150],['rock',1340,1210],['rock',1000,1260],['berry',1285,1130],['berry',945,1202],['tree',1408,925],['tree',1020,1380]])this.node(t,x,y);
 if(structures){for(let o of structures)this.addStructure(o.type,o.x,o.y);this.addStructure('beacon',1235,935);return;}
 this.addStructure('fire',1155,1125);this.addStructure('bench',1100,1015);this.addStructure('wall',1050,1080);this.addStructure('wall',1050,1140);this.addStructure('beacon',1235,935);
 }
 riverX(y){return 1580*this.scale+Math.sin(y/(230*this.scale))*95*this.scale;}
 water(x,y){return Math.abs(x-this.riverX(y))<83 || Math.hypot(x-this.pond.x,y-this.pond.y)<this.pond.r;}
 ground(s){let g=s.add.graphics().setDepth(-10);g.fillStyle(0x42684b).fillRect(0,0,this.width,this.height);
 for(let y=0;y<this.height;y+=32)for(let x=0;x<this.width;x+=32){let r=this.rng();g.fillStyle([0x436b4c,0x466e4e,0x486f4e,0x3e6449][Math.floor(r*4)]).fillRect(x,y,32,32);if(r>.5){g.fillStyle(0x65844f).fillRect(x+8,y+12,2,5).fillRect(x+12,y+9,2,7);}if(r>.92){g.fillStyle(0xadba70).fillRect(x+19,y+20,3,3);}}
 // ochre path through the clearing
 for(let y=0;y<this.height;y+=8){let x=1175+Math.sin(y/170)*48;g.fillStyle(0x5c7850).fillRect(x-40,y,80,8);g.fillStyle(0x8c8d5c).fillRect(x-24,y,48,8);if(y%24===0)g.fillStyle(0xb0a976).fillRect(x-15,y,8,3);}
 for(let y=0;y<this.height;y+=8){let x=this.riverX(y);g.fillStyle(0x87986b).fillRect(x-98,y,196,8);g.fillStyle(0x356d70).fillRect(x-84,y,168,8);g.fillStyle(0x3d8586).fillRect(x-70,y,140,8);if(y%32===0){g.fillStyle(0x74b2a4).fillRect(x-60,y,28,3).fillRect(x+18,y+10,34,2);}}
 g.fillStyle(0x85956b).fillCircle(this.pond.x,this.pond.y,this.pond.r+15*this.scale);g.fillStyle(0x346f74).fillCircle(this.pond.x,this.pond.y,this.pond.r);g.fillStyle(0x438b89).fillCircle(this.pond.x-6*this.scale,this.pond.y-6*this.scale,116*this.scale);
 // stepping-stone crossing
 for(let x=this.scale>1?this.riverX(1200)-105:1450;x<(this.scale>1?this.riverX(1200)+105:1660);x+=30){g.fillStyle(0x344f49).fillRect(x,1194,25,22);g.fillStyle(0xa4a587).fillRect(x,1190,24,19);g.fillStyle(0xc2bc95).fillRect(x+3,1190,15,3);}
 for(let i=0;i<Math.round(330*this.scale*this.scale);i++){let x=this.rng()*this.width,y=this.rng()*this.height;if(this.water(x,y))continue;let c=[0x789756,0xbcc37d,0xd8bb79][i%3];g.fillStyle(c).fillRect(x,y,3,3);if(i%3===0)g.fillStyle(0x2b593f).fillRect(x+1,y+3,1,5);}
 g.fillStyle(0x3d5a41).fillEllipse(1165,1125,280,180);
 for(let i=0;i<40;i++){let a=this.rng()*6.28,r=30+this.rng()*100;g.fillStyle(0x526b46).fillRect(1165+Math.cos(a)*r,1125+Math.sin(a)*r*.65,7,4);}
 }
 shadow(x,y,w){return this.s.add.ellipse(x,y+4,w,w*.32,0x102d2b,.29).setDepth(y-2);}
 node(type,x,y){let sprite=this.s.add.image(x,y,type).setOrigin(.5,.86).setDepth(y);let shadow=this.shadow(x,y,type==='tree'?62:40);let o={type,x,y,sprite,shadow,hp:type==='tree'?3:type==='rock'?4:2,max:type==='tree'?3:type==='rock'?4:2,dead:false,regrow:0};this.nodes.push(o);if(type!=='berry'){let b=this.obstacles.create(x,y-4,'stone').setVisible(false);b.refreshBody();b.body.setSize(type==='tree'?24:34,18);o.block=b;}return o;}
 addStructure(type,x,y){let sprite=this.s.add.image(x,y,type).setOrigin(.5,.85).setDepth(y);let shadow=this.shadow(x,y,55);let o={type,x,y,sprite,shadow,hp:100};this.structures.push(o);if(type==='wall'||type==='bench'||type==='beacon'){let b=this.obstacles.create(x,y-7,'stone').setVisible(false);b.refreshBody();b.body.setSize(type==='wall'?57:40,type==='wall'?27:24);o.block=b;}return o;}
 nearest(p,range=88){let best=null,d=range;for(let n of this.nodes){let v=EW.distance(n,p);if(!n.dead&&v<d){best=n;d=v;}}return best;}
 gather(n){let s=this.s;if(!n||n.dead)return; n.hp--;s.audio.play(n.type==='rock'?'stone':'chop');s.player.swing=.18;s.player.swingTarget=n;s.floatText(n.x,n.y-50,n.hp>0?'HIT '+(n.max-n.hp)+'/'+n.max:'+'+(n.type==='tree'?5:n.type==='rock'?4:3)+' '+({tree:'WOOD',rock:'STONE',berry:'BERRIES'}[n.type]),'#ffe2a2');
 if(n.hp<=0){let k={tree:'wood',rock:'stone',berry:'food'}[n.type];s.player.inv[k]+=n.type==='tree'?5:n.type==='rock'?4:3;n.dead=true;n.sprite.setVisible(false);n.shadow.setVisible(false);if(n.block)n.block.disableBody(true,true);n.regrow=45;s.player.gathered++;s.message('Collected '+k+' · supplies secured');}else {n.sprite.setTint(0xffd99b);s.time.delayedCall(110,()=>n.sprite.clearTint());}}
 update(dt){for(let n of this.nodes)if(n.dead){n.regrow-=dt;if(n.regrow<=0){n.dead=false;n.hp=n.max;n.sprite.setVisible(true);n.shadow.setVisible(true);if(n.block)n.block.enableBody(false,0,0,true,false);}}}
};

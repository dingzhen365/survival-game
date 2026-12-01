import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const revision=process.env.V6B_REVISION;
if(revision&&revision!=='760b0ba')throw Error('Unsupported comparison revision');
if(revision&&!process.env.V6B_SOURCE_DIR)throw Error('Use bash validation/run-v6b-night.sh for baseline source');
const source=path=>readFileSync((revision?process.env.V6B_SOURCE_DIR+'/':'')+path,'utf8');
export function art(x=0,y=0){
 const state={x,y,active:true,visible:true,flipX:false,text:'',body:{velocity:{x:0,y:0}},destroy(){this.active=false;this.destroyed=true;},setText(t){this.text=t;return proxy;},setPosition(x,y){this.x=x;this.y=y;return proxy;},setVelocity(x,y=x){this.body.velocity={x,y};return proxy;},setVisible(v){this.visible=v;return proxy;},setTint(t){this.tint=t;return proxy;},setZoom(v){this.zoom=v;return proxy;},disableBody(){this.active=false;return proxy;},enableBody(){this.active=true;return proxy;}};
 const body=new Proxy(state.body,{get(t,k){return k in t?t[k]:()=>body;}});state.body=body;
 const proxy=new Proxy(state,{get(t,k){return k in t?t[k]:(...args)=>proxy;}});return proxy;
}
const element=()=>({style:{},hidden:false,innerHTML:'',appendChild(){},addEventListener(){},querySelector(){return null;},remove(){}});
export const context={console,window:{},document:{createElement:element,getElementById:element,fonts:{ready:Promise.resolve()}},localStorage:{getItem(){return null;},setItem(){}},Phaser:{Math:{Clamp:(n,a,b)=>Math.max(a,Math.min(b,n))},Scene:class{},Game:class{}},innerWidth:1280,innerHeight:720,addEventListener(){},URLSearchParams,location:{search:''}};
context.window=context;vm.createContext(context);
for(let path of [...source('game/index.html').matchAll(/<script src="(src\/[^\"]+\.js)">/g)].map(m=>m[1]))vm.runInContext(source('game/'+path),context,{filename:path});
export const E=context.EW;
export function scene(saved=null,seed=82731,entry=false){
 const callbacks=[];
 let s={paused:false,ended:false,capture:false,pendingSave:saved,events:{once(){}},add:{graphics:()=>art(),image:(x,y)=>art(x,y),ellipse:(x,y)=>art(x,y),star:(x,y)=>art(x,y),text:(x,y)=>art(x,y),circle:(x,y)=>art(x,y)},make:{graphics:()=>art()},time:{delayedCall(_ms,fn){fn();}},tweens:{add(){}},audio:{enabled:true,play(){},unlock(){}},hud:{root:element(),render(){},update(){},help:false},floatText(){},message(t){this.lastMessage=t;},finish(won){this.ended=true;this.won=won;},input:{on(){},activePointer:{x:0,y:0},keyboard:{createCursorKeys(){return s.cursors;},addKeys(keys){return Object.fromEntries(keys.split(',').map(k=>[k,{isDown:false}]));},addCapture(){},on(type,fn){callbacks.push(fn);}}},cursors:{left:{},right:{},up:{},down:{}},cameras:{main:art()},textures:{exists:()=>true}};
 s.cameras.main.getWorldPoint=(x,y)=>({x,y});
 const group=()=>({create:(x,y)=>art(x,y)});
 s.physics={world:{setBounds(x,y,w,h){s.physics.bounds={x,y,w,h};}},add:{staticGroup:group,group,collider(){},sprite:(x,y)=>art(x,y)}};
 if(entry){let original={Audio:E.Audio,HUD:E.HUD,makeTextures:E.makeTextures};E.Audio=class{constructor(){return s.audio;}};E.HUD=class{constructor(){return s.hud;}};E.makeTextures=()=>{};s.setupCapture=E.Scene.prototype.setupCapture;try{E.Scene.prototype.create.call(s);}finally{Object.assign(E,original);}s.callbacks=callbacks;return s;}
 s.worldMap=new E.World(s,saved?.seed??seed,saved?.structures);s.player=new E.Player(s);s.player.built=0;s.crafting=new E.Crafting(s);s.daynight=new E.DayNight(s);s.enemies=new E.Enemies(s);E.initV3(s);s.callbacks=callbacks;return s;
}
export function locate(s,x,y){s.player.sprite.setPosition(x,y);s.player.cooldown=0;}
export function clearNear(s,p,r=100){for(let n of s.worldMap.nodes)if(E.distance(n,p)<r){n.dead=true;n.block?.disableBody(true,true);}s.flora.plants=s.flora.plants.filter(n=>E.distance(n,p)>=r);s.poi.points=s.poi.points.filter(n=>E.distance(n,p)>=r);s.poi.spiders=s.poi.spiders.filter(n=>E.distance(n,p)>=r);s.pets.animals=s.pets.animals.filter(n=>E.distance(n,p)>=r);s.garden.spots=s.garden.spots.filter(n=>E.distance(n,p)>=r);s.enemies.list=[];}

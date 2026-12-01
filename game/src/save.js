'use strict';
// Storage is local to the current browser and origin, including direct file opening.
EW.Save={
 key:'emberwild-save-v1',
 valid(v){let num=n=>Number.isFinite(n)&&n>=0,point=o=>o&&num(o.x)&&num(o.y)&&o.x<=(EW.mapSize?.({pendingSave:v})||{width:2560}).width&&o.y<=(EW.mapSize?.({pendingSave:v})||{height:2240}).height;
 return v&&v.version===1&&Number.isInteger(v.seed)&&v.seed>=0&&v.seed<=4294967295&&point(v.player)&&['health','hunger','nights','gathered','built'].every(k=>num(v.player[k]))&&v.player.health<=100&&v.player.hunger<=100&&v.player.inv&&['wood','stone','food','ember'].every(k=>num(v.player.inv[k]))&&v.daynight&&['day','time','fuel'].every(k=>num(v.daynight[k]))&&v.daynight.time<160&&v.daynight.fuel<=100&&typeof v.audio==='boolean'&&Array.isArray(v.structures)&&v.structures.length<10000&&v.structures.every(o=>point(o)&&['fire','wall','bench'].includes(o.type))&&Array.isArray(v.nodes)&&v.nodes.length<1000&&v.nodes.every(n=>point(n)&&['tree','rock','berry'].includes(n.type)&&num(n.hp)&&Number.isFinite(n.regrow)&&typeof n.dead==='boolean');
 },
 read(){try{let v=JSON.parse(localStorage.getItem(this.key));return this.valid(v)?v:null;}catch{return null;}},
 snapshot(s){let p=s.player,d=s.daynight;return {version:1,seed:s.worldMap.seed,player:{x:p.x,y:p.y,health:p.health,hunger:p.hunger,inv:{...p.inv},nights:p.nights,gathered:p.gathered,built:p.built},daynight:{day:d.day,time:d.time,fuel:d.fuel},structures:s.worldMap.structures.filter(o=>o.type!=='beacon').map(({type,x,y})=>({type,x,y})),nodes:s.worldMap.nodes.map(({type,x,y,hp,dead,regrow})=>({type,x,y,hp,dead,regrow})),audio:s.audio.enabled};},
 write(s){if(s.pendingSave||s.ended)return;try{localStorage.setItem(this.key,JSON.stringify(this.snapshot(s)));let d=s.daynight;s.hud.savedStatus='SAVED · DAY '+d.day+' '+Math.floor(d.time/60)+':'+String(Math.floor(d.time%60)).padStart(2,'0');s.message('Progress saved · 进度已保存');}catch{s.message('Save unavailable · browser storage could not be written');}},
 clear(s){try{localStorage.removeItem(this.key);return true;}catch{s.message('Save unavailable · browser storage could not be cleared');return false;}},
 restore(s){let v=s.pendingSave;if(!v)return;let p=s.player,d=s.daynight;p.sprite.setPosition(v.player.x,v.player.y);for(let k of ['health','hunger','nights','gathered','built'])p[k]=v.player[k];p.inv={...v.player.inv};Object.assign(d,v.daynight);d.isNight=d.time>=100;d.wasNight=d.isNight;s.audio.enabled=v.audio;
 for(let saved of v.nodes){let n=s.worldMap.nodes.find(n=>n.type===saved.type&&n.x===saved.x&&n.y===saved.y);if(!n)continue;Object.assign(n,{hp:saved.hp,dead:saved.dead,regrow:saved.regrow});n.sprite.setVisible(!n.dead);n.shadow.setVisible(!n.dead);if(n.dead&&n.block)n.block.disableBody(true,true);}
 s.pendingSave=null;s.paused=false;s.accumulator=0;s.cameras.main.centerOn(p.x,p.y);p.shadow.setPosition(p.x,p.y+3);if(d.isNight)s.enemies.update(0);d.draw();s.hud.savedStatus='SAVED PROGRESS RESTORED';s.message('Expedition restored · 进度已恢复');
 }
};

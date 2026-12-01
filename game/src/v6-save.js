'use strict';
(()=>{
  // Validate extensions before any restore mutates the live scene.
  const valid=EW.Save.valid.bind(EW.Save);
  EW.Save.valid=function(v){
    if(!valid(v))return false;
    let b=v.v6;
    if(!b)return true;
    const num=n=>Number.isFinite(n)&&n>=0;
    const int=n=>Number.isInteger(n)&&n>=0;
    const bool=n=>typeof n==='boolean';
    const point=p=>p&&num(p.x)&&num(p.y)&&p.x<=b.width&&p.y<=b.height;
    const list=(a,min,max,fn)=>Array.isArray(a)&&a.length>=min&&a.length<=max&&a.every(fn);
    if(![2560,EW.WIDTH].includes(b.width)||b.height!==(b.width===2560?2240:EW.HEIGHT))return false;
    if(b.fishing&&!int(b.fishing.attempts))return false;
    if(b.town&&(!int(b.town.axeLevel)||b.town.axeLevel>2))return false;
    if(b.town?.rodLevel!==undefined&&(!int(b.town.rodLevel)||b.town.rodLevel>1))return false;
    if(b.labor&&!list(b.labor,0,5,n=>n&&['mine','farm','fish','guard'].includes(n.task)&&int(n.fedDay)&&int(n.incomeDay)&&int(n.income)&&n.income<=2&&num(n.workTime)))return false;
    if(b.flora&&(!list(b.flora.days,106,106,int)||!list(b.flora.frogs,3,12,int)||!bool(b.flora.goldenTaken)))return false;
    if(b.poi&&(!int(b.poi.wishes)||!list(b.poi.points,2,4,p=>point(p)&&['camp','relic','well','cabin'].includes(p.kind)&&bool(p.used))||!list(b.poi.spiders,3,3,p=>point(p)&&int(p.hp)&&p.hp<=3&&bool(p.broken)&&num(p.alert)&&Number.isFinite(p.clock))))return false;
    if(b.minerals&&(!int(b.minerals.strikes)||!b.minerals.enchants||!Object.entries(b.minerals.enchants).every(([id,c])=>EW.Armory.catalog[id]&&['red','blue','green','yellow'].includes(c))||!list(b.minerals.furnaces,0,1000,p=>point(p)&&num(p.smelting)&&p.smelting<=4&&bool(p.readyIngot))))return false;
    return true;
  };
})();

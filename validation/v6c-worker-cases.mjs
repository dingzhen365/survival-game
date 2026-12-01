// Shared expressions run against both the legacy v4 VM and the full v6 scene.
// V6 workers need food, an assigned productive task and time at the work site.
export const workerIncomeCase=`(${function(){
 const s=emberwild,c=s.kitchen.chest||s.worldMap.addStructure('chest',1230,1245);
 if(s.labor){c.storage??={};c.storage.food=5;}
 s.npcs.roles.forEach(role=>{
  const n=s.npcs.create(role,1200,1120,true);
  if(s.labor){n.task='fish';const t=s.labor.destination(n);if(t){n.x=t.x;n.y=t.y;}}
  s.npcs.people.push(n);
 });
 for(let i=0;i<100;i++)for(const n of s.npcs.people)s.npcs.work(n,1);
 const result={coins:c.coins,playerGold:s.rogue.coins,workers:s.npcs.people.map(n=>({role:n.role,task:n.task,hungry:n.hungry,income:n.income,fedDay:n.fedDay})),food:c.storage?.food};
 console.log('WORKER_INCOME_PROBE '+JSON.stringify(result));
 return c.coins===10&&c.coins<42&&s.rogue.coins===0&&(!s.labor||s.npcs.people.every(n=>!n.hungry&&n.fedDay===s.daynight.day&&n.income===2));
}.toString()})()`;

export const workerProductionCase=`(${function(){
 const s=emberwild,c=s.kitchen.chest||s.worldMap.addStructure('chest',1230,1245),p=s.farming.create(1300,1050);
 const startingParts=s.player.inv.parts;
 p.planted=true;
 const f=s.npcs.create('Farmer',1200,1120,true),a=s.npcs.create('Artisan',1380,1030,true);
 if(s.labor){
  c.storage??={};c.storage.food=2;
  f.task='farm';f.x=p.x;f.y=p.y;
  a.task='mine';const ore=s.worldMap.nodes.find(n=>!n.dead&&n.type==='ore');
  if(!ore)return false;
  a.x=ore.x;a.y=ore.y;
 }
 s.npcs.work(f,1);
 if(s.labor)for(let i=0;i<19;i++)s.npcs.work(f,1);
 for(let i=0;i<6;i++)s.npcs.work(a,8);
 const result={watered:p.watered,ore:c.storage?.ore,sword:s.rogue.weapons.sword,parts:s.player.inv.parts,food:c.storage?.food,farmerFed:f.fedDay,artisanFed:a.fedDay};
 console.log('WORKER_PRODUCTION_PROBE '+JSON.stringify(result));
 return p.watered&&c.storage.ore>=2&&!s.rogue.weapons.sword&&s.player.inv.parts===(s.labor?startingParts:2)&&(!s.labor||f.fedDay===s.daynight.day&&a.fedDay===s.daynight.day&&c.storage.food===0);
}.toString()})()`;

export const workerCycleCase=`(${function(){
 const s=emberwild,c=s.kitchen.chest,p=s.farming.create(1300,1050),parts=s.player.inv.parts;
 c.storage??={};c.storage.food=2;
 const a=s.npcs.create('Artisan',1200,1120,true),f=s.npcs.create('Farmer',p.x,p.y,true);
 a.task='mine';f.task='farm';
 const ore=s.worldMap.nodes.find(n=>!n.dead&&n.type==='ore');if(!ore)return false;
 a.x=ore.x;a.y=ore.y;
 for(let i=0;i<6;i++)s.npcs.work(a,8);
 s.npcs.work(f,20);
 if(!p.planted||!p.watered)return false;
 s.farming.update(28);
 if(p.stage!==2)return false;
 const food=c.storage.food,playerFood=s.player.inv.food;
 s.npcs.work(f,20);
 return c.storage.ore>=2&&s.rogue.weapons.sword===undefined&&s.player.inv.parts===parts&&f.actions===2&&c.storage.food===food+3&&s.player.inv.food===playerFood&&!p.planted;
}.toString()})()`;

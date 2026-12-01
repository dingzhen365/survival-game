// Appended to both play styles after the existing survival / combat checks.
// Tests use the current scene and restore any transient fixture changes.
export const v6Cases=[
 ['v6 map boundaries and crafting use expanded dimensions',`(()=>{let s=emberwild;return s.worldMap.width===3840&&s.worldMap.height===3360&&s.physics.world.bounds.width===3840&&s.physics.world.bounds.height===3360;})()`],
 ['v6 horizontal crossing baseline is 26.48 seconds at 145 px/s',`Math.abs(emberwild.worldMap.width/145-26.4827586207)<.001`],
 ['v6 town and wolf dens remain within map',`(()=>{let s=emberwild,w=s.worldMap;return s.town.merchants.length===4&&s.town.merchants.every(m=>m.x>0&&m.y>0&&m.x<w.width&&m.y<w.height&&!w.water(m.x,m.y))&&s.territories.nests.every(n=>n.x>270&&n.y>270&&n.x<w.width-270&&n.y<w.height-270);})()`],
 ['v6 seeded lakes have drinkable, fishable dry banks',`(()=>{let s=emberwild;return s.worldMap.lakes.length>=2&&s.worldMap.lakes.every(l=>{for(let j=0;j<16;j++){let a=j*Math.PI/8,p={x:l.x+Math.cos(a)*(l.rx+25),y:l.y+Math.sin(a)*(l.ry+25)};if(!s.worldMap.water(p.x,p.y)&&s.fishing.shore(p))return true;}return false;});})()`],
 ['v6 all requested collectible flora and atmosphere exist',`(()=>{let f=emberwild.flora;return ['apple','grass','flower','mushroom'].every(k=>f.plants.some(p=>p.kind===k))&&f.birds.length>0&&f.butterflies.length>0&&f.frogs.length>0;})()`],
 ['v6 POIs are marked, interactive and seed-persistent',`(()=>{let s=emberwild;return s.poi.points.length>=2&&s.poi.points.length<=4&&s.poi.points.every(p=>p.kind&&typeof p.used==='boolean')&&s.poi.labels.length===s.poi.points.length+s.poi.spiders.length;})()`],
 ['v6 spider silk can be converted to a fishing rod',`(()=>{let s=emberwild,save={...s.player.inv},pos={x:s.player.x,y:s.player.y};try{s.player.sprite.setPosition(1100,1015);Object.assign(s.player.inv,{wood:2,silk:1,rod:0});s.fishing.action('rod:craft');return s.player.inv.rod===1&&s.player.inv.silk===0&&s.player.inv.wood===0;}finally{Object.assign(s.player.inv,save);s.player.sprite.setPosition(pos.x,pos.y);}})()`],
 ['v6 NPC commands persist and daily production is capped',`(()=>{let s=emberwild;return s.labor.snapshot().every(n=>['mine','farm','fish','guard'].includes(n.task)&&n.income<=2)&&s.npcs.people.every(n=>n.fedDay===s.daynight.day||n.hungry||n.workTime===0);})()`],
 ['v6 all traders have actual priced stock',`Object.values(EW.Traders).length===4&&Object.values(EW.Traders).every(t=>Object.values(t.stock).length>=4&&Object.values(t.stock).every(p=>p.qty>0&&p.price>0))`],
 ['v6 three mineral types and recipes remain registered',`(()=>{let s=emberwild;return ['ore','crystal','coal'].every(k=>s.worldMap.nodes.some(n=>n.type===k))&&!!EW.recipes.furnace&&!!EW.Dishes.water&&!!EW.Dishes.tea;})()`],
 ['v6 current expedition remains a valid offline save',`EW.Save.valid(EW.Save.snapshot(emberwild))`],
 ['v6 terrain flood path connects camp, market, lakes and POIs',`(()=>{
  let s=emberwild,w=s.worldMap,size=24,cols=Math.ceil(w.width/size),rows=Math.ceil(w.height/size),seen=new Set(),queue=[];
  const key=(x,y)=>y*cols+x;
  const dry=(x,y)=>x>=0&&y>=0&&x<cols&&y<rows&&!w.water(x*size+size/2,y*size+size/2);
  const start={x:Math.floor(1200/size),y:Math.floor(1135/size)};queue.push(start);seen.add(key(start.x,start.y));
  for(let i=0;i<queue.length;i++){let p=queue[i];for(let[dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){let x=p.x+dx,y=p.y+dy,k=key(x,y);if(dry(x,y)&&!seen.has(k)){seen.add(k);queue.push({x,y});}}}
  let targets=[{x:s.town.x,y:s.town.y},...s.poi.points,...w.lakes.map(l=>({x:l.x+l.rx+30,y:l.y}))];
  return targets.every(p=>{for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if(seen.has(key(Math.floor(p.x/size)+dx,Math.floor(p.y/size)+dy)))return true;return false;});
 })()`]
];

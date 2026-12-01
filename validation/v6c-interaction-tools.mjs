// Pick an approach side rather than moving the visitor/plot or removing nearby
// objects. Kitchen/bench adapters precede recruitment/farming in the E chain.
export function interactionLanding(s,E,target,kind){
 if(!target)return false;
 const points=[{x:target.x,y:target.y+10}];
 for(const radius of [35,60])for(let i=0;i<16;i++)points.push({x:target.x+Math.cos(i*Math.PI/8)*radius,y:target.y+Math.sin(i*Math.PI/8)*radius});
 for(const at of points){
  if(s.worldMap.water(at.x,at.y)||at.x<35||at.y<35||at.x>s.worldMap.width-35||at.y>s.worldMap.height-35)continue;
  if(s.worldMap.structures.some(o=>E.distance(o,at)<(o.type==='beacon'?100:['bench','chest','bed','kitchen'].includes(o.type)?85:0)))continue;
  if(s.worldMap.nodes.some(n=>!n.dead&&n.block&&E.distance(n,at)<28))continue;
  if(kind==='plot'&&(s.npcs.visitor&&E.distance(s.npcs.visitor,at)<80||s.farming.nearest(at)!==target))continue;
  if(s.territories?.nests.some(n=>!n.broken&&E.distance(n,at)<70))continue;
  if(E.V6?.systems.flatMap(k=>s[k]?.targets?.()||[]).some(t=>E.distance(t.o,at)<t.range&&E.distance(t.o,at)<E.distance(target,at)))continue;
  s.player.sprite.setPosition(at.x,at.y);s.player.sprite.setVelocity(0,0);s.player.cooldown=0;
  return true;
 }
 return false;
}

export const interactionLandingCode=(target,kind)=>`(${interactionLanding.toString()})(emberwild,EW,${target},${JSON.stringify(kind)})`;

// State is checked before every key: a completed recruit must never consume a
// second recruitment price, and a watered plot must not be harvested by retries.
export async function pressUntil({js,press,wait,ready,prepare,settle=async()=>{},label,max=8}){
 for(let attempt=0;attempt<max;attempt++){
  if(await js(ready))return true;
  if(!await js(prepare))return false;
  await settle();
  if(await js(ready))return true;
  await js('emberwild.player.cooldown=0');
  await press('KeyE','e');await wait(400);
  const done=await js(ready);
  const evidence=await js('({x:emberwild.player.x,y:emberwild.player.y,choices:emberwild.rogue.choices.length,msg:emberwild.hud.message})');
  console.log('INTERACTION_PROBE '+JSON.stringify({label,attempt:attempt+1,done,...evidence}));
  if(done)return true;
 }
 return false;
}

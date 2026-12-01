// Runs in either the browser scene or the Node scene harness. Relocation is
// already a playtest convention; choose dry ground with an unambiguous E path.
export function gatherFixture(s,E,type){
 const distance=(a,b)=>E.distance(a,b);
 const candidates=s.worldMap.nodes.filter(n=>n.type===type&&!n.dead)
  .sort((a,b)=>distance(a,s.player)-distance(b,s.player));
 for(const n of candidates){
  const at={x:n.x,y:n.y+28};
  if(s.worldMap.water(at.x,at.y)||at.x<35||at.y<35||at.x>s.worldMap.width-35||at.y>s.worldMap.height-35)continue;
  if(s.worldMap.nearest(at)!==n)continue;
  // These legacy adapters run before ordinary World.gather, even when their
  // target is farther away than the node (notably the initial home chest).
  if(s.worldMap.structures.some(o=>distance(o,at)<(o.type==='beacon'?100:['kitchen','bed','chest','bench','wall'].includes(o.type)?85:0)))continue;
  if(s.npcs.visitor&&distance(s.npcs.visitor,at)<120)continue;
  if(s.farming.plots.some(p=>distance(p,at)<75))continue;
  if(s.pets.animals.some(a=>!a.dead&&!a.tamed&&distance(a,at)<100))continue;
  if(s.territories?.nests.some(o=>!o.broken&&distance(o,at)<75))continue;
  if(s.enemies.nearest(at,120))continue;
  if(s.garden?.spots.some(o=>o.day!==s.daynight.day&&(!E.Crops[o.crop].night||s.daynight.isNight)&&distance(o,at)<distance(n,at)))continue;
  if(E.V6?.systems.flatMap(k=>s[k]?.targets?.()||[]).some(t=>distance(t.o,at)<t.range&&distance(t.o,at)<distance(n,at)+10))continue;
  s.player.sprite.setPosition(at.x,at.y);
  s.player.sprite.setVelocity(0,0);
  s.player.cooldown=0;
  return n;
 }
 return null;
}

export const gatherFixtureCode=type=>`(${gatherFixture.toString()})(emberwild,EW,${JSON.stringify(type)})`;

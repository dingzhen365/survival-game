export const cautious = process.env.PLAYTEST_MODE === 'cautious' || process.argv.includes('--cautious');
if (process.env.PLAYTEST_MODE && !['aggressive','cautious'].includes(process.env.PLAYTEST_MODE)) throw Error('PLAYTEST_MODE must be aggressive or cautious');

// Sample inside the transition, before subsequent waiting, healing or fixture input.
export const installDawnProbe = `(()=>{const s=emberwild,d=s.daynight,update=d.update.bind(d);window.v5Dawn=null;d.update=function(dt){const night=this.isNight;update(dt);if(night&&!this.isNight&&!window.v5Dawn)window.v5Dawn={hp:s.player.health,day:this.day,time:this.time,deaths:s.curses.deaths,level:s.rogue.level};};})()`;

export async function cautiousMove({js,press,hold,state}) {
  if (state.dashCd === 0 && state.awakened && await js('!!emberwild.enemies.nearest(emberwild.player,80)')) await press('ShiftLeft','Shift');
  if (state.hp >= 50) return false;
  // Use the existing playtest's relocation convention to reach the defensive line.
  await js(`(()=>{const s=emberwild,f=s.worldMap.structures.find(o=>o.type==='fire');if(f)s.player.sprite.setPosition(f.x,f.y+35);})()`);
  await press('Space',' ');
  await kite({js,hold});
  return true;
}

export async function kite({js,hold}) {
  const direction = await js(`(()=>{const s=emberwild,e=s.enemies.nearest(s.player,180);if(!e)return null;const dx=s.player.x-e.x,dy=s.player.y-e.y;return Math.abs(dx)>Math.abs(dy)?(dx>=0?'D':'A'):(dy>=0?'S':'W');})()`);
  // S is also the game's save shortcut, so use the down arrow for southward kiting.
  if(direction) await hold(direction==='S'?'ArrowDown':'Key'+direction,direction==='S'?'ArrowDown':direction.toLowerCase(),140);
}

// A successful Continue may legitimately reopen an earned level-up. Exercise the
// actual selection UI before asserting that simulation resumes.
export async function resolveGifts({js,press,note}) {
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  // A dawn offer can land a few ticks after the daylight flag flips (XP banked
  // at the Boss kill, offer evaluated at the phase boundary). Do not return on
  // an empty queue until it has stayed empty through a settle wait.
  const drain=async()=>{
    for(let attempt=0;attempt<16;attempt++) {
      const before=await js('({count:emberwild.rogue.choices.length,level:emberwild.rogue.level,injury:emberwild.curses.pending})');
      if(!before.count)return true;
      if(before.injury)throw Error('Unexpected injury during daylight / Continue: '+before.injury);
      await press('Digit1','1');
      const after=await js('emberwild.rogue.level');
      note(after===before.level+1,'pending daylight gift resolves via real key','level '+before.level+' -> '+after);
    }
    throw Error('Gift queue did not drain');
  };
  for(let i=0;i<20;i++){
    if((await js('emberwild.rogue.choices.length'))>0)break;
    await sleep(250);
  }
  await drain();
  await sleep(2000);
  await drain();
}

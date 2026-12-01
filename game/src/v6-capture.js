'use strict';
(()=>{
  const capture=EW.captureV3;
  EW.captureV3=function(s,mode){
    capture(s,mode);
    if(mode==='lake'){
      let l=s.worldMap.lakes[0];
      if(l){
        s.player.sprite.setPosition(l.x+l.rx+25,l.y);
        s.player.inv.rod=Math.max(1,s.player.inv.rod);
        s.fishing.start();
        if(s.fishing.cast)s.fishing.update(s.fishing.cast.bite+.01);
        s.message('MIRRORWATER · Wait for the ripple. Bring home a surprise.');
      }
    }
    if(mode==='market'){
      s.player.sprite.setPosition(s.town.x,s.town.y+65);
      s.rogue.coins=45;
      s.message('WILLOW MARKET · Four traders. A reason to carry gold home.');
    }
    if(mode==='wilds'){
      let p=s.flora.plants.find(p=>p.kind==='apple');
      s.player.sprite.setPosition(p.x+50,p.y+40);
      s.message('THE LIVING WILD · Fruit, fiber and flowers. Every path offers something.');
    }
    if(mode==='relic'){
      let p=s.poi.points.find(p=>p.kind==='relic')||s.poi.points[0];
      s.player.sprite.setPosition(p.x+50,p.y+45);
      s.message('A SIGNAL IN THE TREES · Some fires were left for those who follow.');
    }
    // Capture mode holds simulation still; draw ambient creatures at a fixed phase.
    for(let k of EW.V6.systems)s[k]?.update?.(0);
    s.hud.render(true);
  };
})();

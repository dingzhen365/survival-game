'use strict';
(()=>{
  // V6 already compares distances before entering the legacy E chain. The
  // legacy seed-forage wrapper must also yield to nearer native interactions.
  const forage=EW.SeedGarden.prototype.forage;
  EW.SeedGarden.prototype.forage=function(){
    const s=this.s,p=s.player;
    const spot=this.spots.filter(o=>o.day!==s.daynight.day&&(!EW.Crops[o.crop].night||s.daynight.isNight)&&EW.distance(o,p)<60)
      .sort((a,b)=>EW.distance(a,p)-EW.distance(b,p))[0];
    const native=spot&&EW.V6.native(s);
    if(native&&!this.spots.includes(native)&&EW.distance(native,p)<=EW.distance(spot,p))return false;
    return forage.call(this);
  };
})();

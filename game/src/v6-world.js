'use strict';
// Saves without v6 retain their exact terrain, RNG sequence and boundaries.
EW.WIDTH=3840;
EW.HEIGHT=3360;
// The camp stays at its established coordinates. Northward pond clearance keeps
// the scaled old landmark from covering the camp's bench, fire and starter trees.
EW.pondForMap=scale=>({x:665*scale,y:700*scale-(scale>1?400:0),r:140*scale});
// Count accepted resources rather than losing density to lake/river rejection.
EW.seedWilderness=function(w){
  let count=0;
  for(let attempt=0;attempt<5000&&count<580;attempt++){
    let x=60+w.rng()*(w.width-120),y=70+w.rng()*(w.height-140);
    let crossing=Math.abs(y-1204)<50&&Math.abs(x-w.riverX(y))<170;
    if(w.water(x,y)||crossing||Math.hypot(x-1200,y-1120)<240)continue;
    w.node(count%7===0?'rock':count%9===0?'berry':'tree',x,y);
    count++;
  }
};
EW.mapSize=s=>s.pendingSave&&!s.pendingSave.v6?{
  width:2560,height:2240
}:{
  width:EW.WIDTH,height:EW.HEIGHT
};
(()=>{
  const snap=EW.Save.snapshot.bind(EW.Save);
  EW.Save.snapshot=function(s){
    let v=snap(s);
    v.v6={
      ...(v.v6||{}),width:s.worldMap.width,height:s.worldMap.height
    };
    return v;
  };
  // Legacy dimensions are themselves persistent after the first v6 save.
  const size=EW.mapSize;
  EW.mapSize=s=>s.pendingSave?.v6?.width===2560?{
    width:2560,height:2240
  }:size(s);
})();

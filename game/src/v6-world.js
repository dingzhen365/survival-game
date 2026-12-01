'use strict';
// Saves without v6 retain their exact terrain, RNG sequence and boundaries.
EW.WIDTH=3840;
EW.HEIGHT=3360;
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
      ...(v.v6||{
      }),width:s.worldMap.width,height:s.worldMap.height
    };
    return v;
  };
  // Legacy dimensions are themselves persistent after the first v6 save.
  const size=EW.mapSize;
  EW.mapSize=s=>s.pendingSave?.v6?.width===2560?{
    width:2560,height:2240
  }:size(s);
})();

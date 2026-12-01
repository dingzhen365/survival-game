'use strict';
(()=>{
  // Independent RNG stream: water layout never changes the old terrain stream.
  EW.lakeLayout=function(seed,w,h){
    let r=EW.rng(seed+606),a=[],count=2+Math.floor(r()*2);
    for(let j=0;
    j<500&&a.length<count;
    j++){
      let rx=115+r()*65,ry=85+r()*55,x=240+r()*(w-480),y=260+r()*(h-520);
      if(Math.hypot(x-1200,y-1120)<520||Math.abs(x-(1580*w/2560+Math.sin(y/(230*w/2560))*95*w/2560))<rx+190||Math.hypot(x-665*w/2560,y-700*w/2560)<rx+250||a.some(b=>Math.hypot(x-b.x,y-b.y)<rx+b.rx+170)||x<950&&y>h-950)continue;
      a.push({
        x,y,rx,ry
      });
    }
    return a;
  };
  const ground=EW.World.prototype.ground;
  EW.World.prototype.ground=function(s){
    this.lakes=this.width>2560?EW.lakeLayout(this.seed,this.width,this.height):[];
    ground.call(this,s);
    let g=s.add.graphics().setDepth(-8);
    for(let l of this.lakes){
      g.fillStyle(0x92a476).fillEllipse(l.x,l.y,l.rx*2+24,l.ry*2+24);
      g.fillStyle(0x285c70).fillEllipse(l.x,l.y,l.rx*2,l.ry*2);
      g.fillStyle(0x3c8e98).fillEllipse(l.x-8,l.y-8,l.rx*1.75,l.ry*1.7);
      for(let i=0;
      i<6;
      i++)g.fillStyle(0x98d7c1,.65).fillRect(l.x-l.rx*.55+i*22,l.y+Math.sin(i)*l.ry*.55,24,3);
      s.add.text(l.x,l.y-12,'MIRROR LAKE',{
        fontSize:'13px',color:'#b7e3d3'
      }).setOrigin(.5).setDepth(-7);
    }
  };
  const water=EW.World.prototype.water;
  EW.World.prototype.water=function(x,y){
    if(this.lakes?.some(l=>((x-l.x)/l.rx)**2+((y-l.y)/l.ry)**2<1))return true;
    if(this.scale>1&&y>=1188&&y<=1220&&Math.abs(x-this.riverX(y))<110)return false;
    return water.call(this,x,y);
  };
  EW.fishLoot=function(r){
    let n=r();
    if(n<.60)return {
      name:'River fish',items:{
        food:4
      }
    };
    if(n<.85)return {
      name:'Fresh shrimp',items:{
        food:3
      }
    };
    if(n<.97)return {
      name:'Turtle',items:{
        food:8,hide:1
      }
    };
    let special=Math.floor(r()*4);
    return [{
      name:'Golden fish',coins:10
    },{
      name:'Sunken treasure',items:{
        crystal:2
      },gem:true
    },{
      name:'Old boot',items:{
        parts:1
      }
    },{
      name:'Driftwood salvage',items:{
        wood:2,ore:1
      }
    }][special];
  };
  EW.Fishing=class{
    constructor(s){
      this.s=s;
      this.attempts=0;
      this.cast=null;
      this.art=s.add.graphics().setDepth(8200);
    }
    shore(p=this.s.player){
      let w=this.s.worldMap;
      if(w.water(p.x,p.y))return null;
      let best=null,d=60;
      for(let i=0;
      i<24;
      i++){
        let a=i*Math.PI/12;
        for(let r=12;
        r<=60;
        r+=12){
          let q={
            x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r
          };
          if(w.water(q.x,q.y)&&r<d){
            best=q;
            d=r;
          }
        }
      }
      return best;
    }
    targets(){
      let q=this.shore();
      return q?[EW.V6.target(q,'湖岸 Shore · fish / drink / fill water',()=>this.menu(q),65)]:[];
    }
    menu(q){
      let s=this.s;
      EW.V6.panel(s,'Mirrorwater shore','<p>水面不可通行。Bring a rod; wait for BITE, then press E. Moving away cancels.</p>'+EW.V6.button('fish:cast','抛竿 Cast · 2–5 seconds')+EW.V6.button('fish:drink','喝生水 Drink · +10 hunger')+EW.V6.button('fish:fill','装生水 Fill · +1 raw water for kitchen'),{
        x:s.player.x,y:s.player.y
      });
    }
    start(){
      let s=this.s,q=this.shore();
      if(!q){
        s.message('Stand on dry land beside water');
        return false;
      }
      if(!(s.player.inv.rod>0)){
        s.message('Workbench: craft a rod · 2 wood + 1 silk · silk from spider nests');
        return false;
      }
      let r=EW.rng(s.worldMap.seed+(++this.attempts)*719);
      this.cast={
        x:s.player.x,y:s.player.y,q,time:0,bite:(2+r()*3)/(s.player.inv.rod>=2?1.5:1)
      };
      EW.V6.close(s);
      s.message('CAST · wait for BITE, then press E to reel');
      return true;
    }
    reel(){
      let c=this.cast,s=this.s;
      if(!c)return false;
      if(c.time<c.bite){
        s.message('Too early · wait for BITE!');
        return true;
      }
      if(c.time>c.bite+3){
        this.cast=null;
        s.message('The fish escaped');
        return true;
      }
      let loot=EW.fishLoot(EW.rng(s.worldMap.seed+this.attempts*3571));
      for(let[k,n]of Object.entries(loot.items||{
      }))EW.V6.add(s.player.inv,k,n);
      s.rogue.coins+=loot.coins||0;
      if(loot.gem)EW.V6.add(s.player.inv,'gem_red');
      this.cast=null;
      s.floatText(s.player.x,s.player.y-70,loot.name,'#a4f2df');
      s.message('Catch: '+loot.name+' · '+Object.entries(loot.items||{
      }).map(([k,n])=>'+'+n+' '+k).join(' / ')+(loot.coins?' +10 gold':''));
      return true;
    }
    journal(){
      return '<p>ANGLING · 丝来自蜘蛛巢 / Silk comes from spider nests.</p>'+EW.V6.button('rod:craft','工作台钓竿 Rod · 2 wood + 1 silk');
    }
    action(id){
      let s=this.s;
      if(id==='rod:craft'){
        if(!s.repair.nearBench())s.message('Craft beside a workbench');
        else if(EW.V6.pay(s,{
          wood:2,silk:1
        })){
          EW.V6.add(s.player.inv,'rod');
          s.message('Fishing rod crafted · E at the shore');
        }
        return true;
      }
      if(!id.startsWith('fish:'))return false;
      if(!this.shore()){
        EW.V6.close(s);
        return true;
      }
      if(id==='fish:cast')this.start();
      if(id==='fish:drink'){
        s.player.hunger=Math.min(100,s.player.hunger+10);
        s.message('Fresh water · +10 hunger');
      }
      if(id==='fish:fill'){
        EW.V6.add(s.player.inv,'rawWater');
        s.message('Filled 1 raw water · kitchen makes boiled water');
      }
      return true;
    }
    update(dt){
      let c=this.cast,g=this.art;
      g.clear();
      if(!c)return;
      let s=this.s;
      if(EW.distance(c,s.player)>38){
        this.cast=null;
        s.message('Fishing cancelled · stay on the bank');
        return;
      }
      let before=c.time;
      c.time+=dt;
      if(before<c.bite&&c.time>=c.bite){
        s.message('BITE! 鱼咬钩了 · E REEL NOW');
        s.floatText(c.q.x,c.q.y-22,'BITE! E','#ffea99');
      }
      if(c.time>c.bite+3){
        this.cast=null;
        s.message('The fish escaped · cast again');
        return;
      }
      g.lineStyle(1,0xf3d7a0).lineBetween(s.player.x+12,s.player.y-25,c.q.x,c.q.y);
      g.fillStyle(c.time>=c.bite?0xffca65:0xe9f3e0).fillCircle(c.q.x,c.q.y+Math.sin(c.time*8)*2,4);
      g.lineStyle(1,0xb6e9dd,.6).strokeCircle(c.q.x,c.q.y,9+Math.sin(c.time*5)*3);
    }
    snapshot(){
      return {
        attempts:this.attempts
      };
    }
    restore(v){
      this.attempts=v?.attempts||0;
      this.cast=null;
    }
  };
  EW.V6.systems.push('fishing');
})();

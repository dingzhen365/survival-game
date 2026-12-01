'use strict';
(()=>{
  const textures=EW.makeTextures;
  EW.makeTextures=function(s){
    textures(s);
    let g=s.make.graphics({
      add:false
    });
    g.fillStyle(0x64472f).fillRect(34,58,13,43);
    g.fillStyle(0x1e4938).fillCircle(40,39,35).fillCircle(20,51,20).fillCircle(62,48,20);
    g.fillStyle(0x477a48).fillCircle(30,29,23).fillCircle(51,33,24);
    g.fillStyle(0x77a45f).fillRect(20,20,15,5).fillRect(50,23,14,4);
    g.generateTexture('oak',80,104);
    g.destroy();
  };
  const node=EW.World.prototype.node;
  EW.World.prototype.node=function(type,x,y){
    let o=node.call(this,type,x,y);
    if(type==='tree'&&((Math.floor(x)+Math.floor(y))%2===0))o.sprite.setTexture('oak');
    return o;
  };
  EW.Flora=class{
    constructor(s){
      this.s=s;
      this.plants=[];
      this.birds=[];
      this.frogs=[];
      this.butterflies=[];
      this.goldenTaken=false;
      this.time=0;
      this.art=s.add.graphics().setDepth(6);
      this.sky=s.add.graphics().setDepth(8300);
      let r=EW.rng(s.worldMap.seed+7123);
      for(let[k,count]of [['apple',15],['grass',45],['flower',28],['mushroom',18]])for(let j=0; j<count; j++){
        let p=EW.V6.point(s,r,100,p=>this.open(p));
        let art=s.add.graphics().setDepth(p.y);
        let label=k==='apple'?s.add.text(p.x,p.y-100,'APPLE TREE',{
          fontSize:'10px',color:'#ffd5a0',stroke:'#244a39',strokeThickness:3
        }).setOrigin(.5).setDepth(p.y+1):null;
        this.plants.push({
          ...p,kind:k,day:0,art,label
        });
      }
      for(let j=0; j<17; j++){
        let p=EW.V6.point(s,r,120),kind=j===0?'gold':j%3===0?'crow':'sparrow';
        this.birds.push({
          ...p,homeX:p.x,homeY:p.y,kind,phase:r()*6.28
        });
      }
      for(let p of this.plants.filter(p=>p.kind==='flower'))this.butterflies.push({
        x:p.x,y:p.y,phase:r()*6.28
      });
      let w=s.worldMap,lakes=[...(w.lakes||[]),{
        x:w.pond.x,y:w.pond.y,rx:w.pond.r,ry:w.pond.r
      }];
      for(let l of lakes)for(let j=0; j<3; j++){
        for(let i=0; i<20; i++){
          let a=r()*6.28,p={
            x:l.x+Math.cos(a)*(l.rx+26),y:l.y+Math.sin(a)*(l.ry+26)
          };
          if(!w.water(p.x,p.y)){
            this.frogs.push({
              ...p,day:0,phase:r()*6.28
            });
            break;
          }
        }
      }
      this.draw();
    }
    open(p){
      return !this.plants.some(b=>EW.distance(p,b)<70)&&!this.s.poi.points.some(b=>EW.distance(p,b)<120)&&!this.s.poi.spiders.some(b=>EW.distance(p,b)<110);
    }
    available(p){
      return p.day!==this.s.daynight.day&&(p.kind!=='mushroom'||this.s.daynight.isNight);
    }
    draw(){
      let s=this.s;
      for(let p of this.plants){
        let g=p.art;
        g.clear();
        let full=this.available(p);
        if(p.kind==='apple'){
          g.fillStyle(0x263d30,.3).fillEllipse(p.x,p.y+5,72,24);
          g.fillStyle(0x8f603b).fillRect(p.x-6,p.y-58,13,59);
          g.fillStyle(0x346948).fillCircle(p.x,p.y-65,34).fillCircle(p.x-24,p.y-49,23).fillCircle(p.x+25,p.y-48,23);
          g.fillStyle(0x659753).fillCircle(p.x-8,p.y-72,23);
          if(full)for(let[x,y]of [[-18,-61],[12,-74],[26,-46],[-4,-42]]){
            g.fillStyle(0xdf7462).fillCircle(p.x+x,p.y+y,5);
            g.fillStyle(0xffc285).fillRect(p.x+x-2,p.y+y-3,2,2);
          }
          continue;
        }
        if(!full){
          g.fillStyle(0x456e45).fillRect(p.x-7,p.y-1,14,3);
          continue;
        }
        if(p.kind==='grass'){
          for(let j=-2; j<=2; j++)g.lineStyle(3,j%2?0x95af66:0x6a9b54).lineBetween(p.x+j*4,p.y,p.x+j*7,p.y-15-Math.abs(j)*3);
        }
        if(p.kind==='flower'){
          g.fillStyle(0x50824c).fillRect(p.x-2,p.y-19,3,20);
          for(let j=0; j<5; j++){
            let a=j*1.256;
            g.fillStyle((Math.floor(p.x)%2)?0xe7b5ca:0xf2d6a0).fillCircle(p.x+Math.cos(a)*7,p.y-20+Math.sin(a)*6,5);
          }
          g.fillStyle(0xf5cd68).fillCircle(p.x,p.y-20,4);
        }
        if(p.kind==='mushroom'){
          g.fillStyle(0xd0d9bb).fillRect(p.x-2,p.y-14,5,15);
          g.fillStyle(0xaaa5e8).fillEllipse(p.x,p.y-16,23,13);
          g.fillStyle(0xe4eddf).fillCircle(p.x-5,p.y-18,2).fillCircle(p.x+4,p.y-20,2);
        }
      }
    }
    targets(){
      let names={
        apple:'摘苹果 Pick apples · +4 food · regrows tomorrow',grass:'割草 Cut grass · +2 fiber',flower:'采花 Gather flowers · +2 petals · kitchen tea',mushroom:'夜生蘑菇 Gather mushroom spores'
      };
      return [...this.plants.filter(p=>this.available(p)).map(p=>EW.V6.target(p,names[p.kind],()=>this.harvest(p),65)),...this.frogs.filter(p=>p.day!==this.s.daynight.day).map(p=>EW.V6.target(p,'抓青蛙 Catch frog · +3 food',()=>{
        p.day=this.s.daynight.day;
        EW.V6.add(this.s.player.inv,'food',3);
        this.s.message('Caught frog · +3 food');
      },52))];
    }
    harvest(p){
      if(!this.available(p))return;
      let[k,n]={
        apple:['food',4],grass:['fiber',2],flower:['petal',2],mushroom:['seed_mushroom',2]
      }
      [p.kind];
      EW.V6.add(this.s.player.inv,k,n);
      p.day=this.s.daynight.day;
      this.s.player.gathered++;
      this.s.message('Gathered '+p.kind+' · +'+n+' '+k+' · regrows next day');
      this.s.floatText(p.x,p.y-40,'+'+n+' '+k,'#e6dfaa');
      this.draw();
    }
    update(dt){
      let s=this.s,g=this.sky;
      this.time+=dt;
      let phase=s.daynight.day+':'+s.daynight.isNight;
      if(phase!==this.phase){
        this.phase=phase;
        this.draw();
      }
      g.clear();
      for(let b of this.birds){
        if(b.kind==='gold'&&this.goldenTaken)continue;
        let d=EW.distance(b,s.player),a=this.time*2+b.phase;
        if(b.kind==='gold'&&d<65){
          this.goldenTaken=true;
          EW.V6.add(s.player.inv,'goldFeather');
          s.message('A golden visitor · +1 golden feather · gem merchant pays 10 gold');
          continue;
        }
        let tx=b.homeX+Math.cos(a*.3)*70,ty=b.homeY+Math.sin(a*.4)*45;
        if(d<100){
          let v=d||1;
          tx=b.x+(b.x-s.player.x)/v*90;
          ty=b.y+(b.y-s.player.y)/v*90;
        }
        const companion=s.pets.companions.find(p=>p.kind==='crow');
        if(b.kind==='crow'&&companion&&EW.distance(b,companion)<260){
          tx=companion.x+Math.cos(a)*70;
          ty=companion.y-35+Math.sin(a)*40;
        }
        let step=Math.min(1,dt*(d<100?2:.5));
        b.x=Math.max(20,Math.min(s.worldMap.width-20,b.x+(tx-b.x)*step));
        b.y=Math.max(20,Math.min(s.worldMap.height-20,b.y+(ty-b.y)*step));
        let color=b.kind==='gold'?0xffd477:b.kind==='crow'?0x293747:0xb9986d;
        g.fillStyle(color).fillEllipse(b.x,b.y-18,11,7);
        g.lineStyle(3,color).lineBetween(b.x-13,b.y-24+Math.sin(a*5)*6,b.x,b.y-18).lineBetween(b.x,b.y-18,b.x+13,b.y-24+Math.sin(a*5)*6);
        g.fillStyle(0xf6d8a2).fillTriangle(b.x+5,b.y-21,b.x+11,b.y-18,b.x+5,b.y-16);
      }
      for(let b of this.butterflies){
        let a=this.time*2+b.phase,x=b.x+Math.cos(a)*21,y=b.y-28+Math.sin(a*.8)*14;
        g.fillStyle(0xe9c4ed,.85).fillEllipse(x-3,y,4+Math.abs(Math.sin(a*3))*5,9).fillEllipse(x+3,y,4+Math.abs(Math.sin(a*3))*5,9);
        g.fillStyle(0x493d55).fillRect(x,y-4,1,8);
      }
      for(let f of this.frogs){
        if(f.day===s.daynight.day)continue;
        let hop=Math.max(0,Math.sin(this.time*2+f.phase))*5;
        g.fillStyle(0x9acb6d).fillEllipse(f.x,f.y-hop,16,10);
        g.fillStyle(0xcde799).fillCircle(f.x-5,f.y-5-hop,3).fillCircle(f.x+5,f.y-5-hop,3);
        g.fillStyle(0x283d36).fillCircle(f.x-5,f.y-5-hop,1).fillCircle(f.x+5,f.y-5-hop,1);
      }
    }
    snapshot(){
      return {
        days:this.plants.map(p=>p.day),frogs:this.frogs.map(p=>p.day),goldenTaken:this.goldenTaken
      };
    }
    restore(v){
      if(!v)return;
      this.plants.forEach((p,j)=>p.day=v.days?.[j]||0);
      this.frogs.forEach((p,j)=>p.day=v.frogs?.[j]||0);
      this.goldenTaken=!!v.goldenTaken;
      this.draw();
    }
  };
  EW.V6.systems.push('flora');
})();

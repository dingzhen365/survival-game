'use strict';
(()=>{
  EW.POI=class{
    constructor(s){
      this.s=s;
      this.points=[];
      this.spiders=[];
      this.wishes=0;
      this.art=s.add.graphics().setDepth(4);
      this.effects=s.add.graphics().setDepth(8250);
      let r=EW.rng(s.worldMap.seed+6881),count=2+Math.floor(r()*3),kinds=['camp','relic','well','cabin'];
      for(let i=0;
      i<count;
      i++){
        let p=EW.V6.point(s,r,180,p=>!this.points.some(b=>EW.distance(p,b)<450));
        this.points.push({
          ...p,kind:kinds[i],used:false
        });
      }
      for(let i=0;
      i<3;
      i++){
        let p=EW.V6.point(s,r,200,p=>Math.hypot(p.x-1200,p.y-1120)>650&&!this.points.some(b=>EW.distance(p,b)<180));
        this.spiders.push({
          ...p,hp:3,broken:false,alert:0,clock:0
        });
      }
      this.labels=[];
      for(let p of [...this.points,...this.spiders]){
        let spider=p.kind===undefined;
        this.labels.push(s.add.text(p.x,p.y-86,spider?'蛛巢 · SILK NEST':({
          camp:'LOST CAMP',relic:'ANCIENT RELIC',well:'WISHING WELL',cabin:'HUNTER CABIN'
        }
        [p.kind]),{
          fontSize:'12px',color:spider?'#e6ccd7':'#ffdfa3',backgroundColor:'#183d36'
        }).setOrigin(.5).setDepth(p.y+1));
      }
      this.draw();
    }
    draw(){
      let g=this.art;
      g.clear();
      for(let p of this.points){
        g.fillStyle(0x253f39,.4).fillEllipse(p.x,p.y+8,90,30);
        if(p.kind==='camp'){
          g.fillStyle(0x997e68).fillTriangle(p.x-44,p.y,p.x-4,p.y-65,p.x+30,p.y);
          g.fillStyle(0x413f37).fillTriangle(p.x-9,p.y,p.x+3,p.y-40,p.x+20,p.y);
          g.fillStyle(0x8a6746).fillRect(p.x+25,p.y-8,27,20);
        }
        if(p.kind==='relic'){
          g.fillStyle(0x7f9e9c).fillRect(p.x-23,p.y-66,46,70);
          g.lineStyle(3,0x9ee9e2).strokeTriangle(p.x,p.y-54,p.x-10,p.y-26,p.x+10,p.y-26);
        }
        if(p.kind==='well'){
          g.fillStyle(0x98a69a).fillEllipse(p.x,p.y,75,46);
          g.fillStyle(0x223c46).fillEllipse(p.x,p.y-5,52,28);
          g.lineStyle(4,0xb29866).lineBetween(p.x-35,p.y-40,p.x+35,p.y-40);
        }
        if(p.kind==='cabin'){
          g.fillStyle(0x92704b).fillRect(p.x-47,p.y-54,94,61);
          g.fillStyle(0x584f45).fillTriangle(p.x-60,p.y-50,p.x,p.y-93,p.x+60,p.y-50);
          g.fillStyle(0xe7bb75).fillRect(p.x+18,p.y-36,17,19);
          g.fillStyle(0x35473b).fillRect(p.x-12,p.y-28,23,36);
        }
        if(!p.used){
          g.lineStyle(3,0xffd78c,.45).lineBetween(p.x,p.y-90,p.x,p.y-330);
          g.fillStyle(0xffde9c,.2).fillCircle(p.x,p.y-165,19);
        }
      }
      for(let n of this.spiders){
        if(n.broken)continue;
        g.fillStyle(0x403845).fillEllipse(n.x,n.y,90,48);
        for(let i=0;
        i<8;
        i++){
          let a=i*Math.PI/4;
          g.lineStyle(1,0xe0d8c5,.85).lineBetween(n.x,n.y-14,n.x+Math.cos(a)*48,n.y-14+Math.sin(a)*34);
        }
        g.lineStyle(1,0xe0d8c5,.8).strokeEllipse(n.x,n.y-14,60,37).strokeEllipse(n.x,n.y-14,33,22);
        g.fillStyle(0xdbc5a0).fillCircle(n.x,n.y-16,12);
      }
    }
    targets(){
      return [...this.points.filter(p=>!p.used||p.kind==='well').map(p=>EW.V6.target(p,({
        camp:'Search abandoned camp',relic:'Read ancient stone · permanent +5 HP',well:'Drink / wish at the well',cabin:'Search hunter supplies / workbench'
      }
      [p.kind]),()=>this.interact(p))),...this.spiders.filter(p=>!p.broken).map(p=>EW.V6.target(p,'蛛巢 Spider nest · harvest silk · disturbs spiders!',()=>this.harvest(p),70))];
    }
    harvest(n){
      let s=this.s;
      n.hp--;
      n.alert=10;
      n.clock=0;
      EW.V6.add(s.player.inv,'silk',2);
      s.message('Spider silk +2 · swarm stirred! Retreat beyond 160px');
      s.floatText(n.x,n.y-65,'+2 SILK','#efe1b7');
      if(n.hp<=0){
        n.broken=true;
        n.alert=0;
        EW.V6.add(s.player.inv,'silk',2);
        s.message('Nest dismantled · +4 silk · no more swarm');
      }
      this.draw();
    }
    interact(p){
      let s=this.s,i=s.player.inv;
      if(p.kind==='well'){
        EW.V6.panel(s,'The wishing well',EW.V6.button('poi:drink','Drink · +10 hunger')+EW.V6.button('poi:wish','Wish · 1 gold · maybe luck will answer'),p);
        return;
      }
      if(p.used)return;
      p.used=true;
      if(p.kind==='relic'){
        s.rogue.maxHealth+=5;
        s.player.health=Math.min(s.rogue.maxHealth,s.player.health+5);
        s.message('Relic · Max HP +5 forever. “We kept a light for those who would return.”');
      }
      else {
        EW.V6.add(i,'wood',p.kind==='cabin'?10:6);
        EW.V6.add(i,'food',6);
        EW.V6.add(i,'parts',2);
        if(p.kind==='cabin')s.worldMap.addStructure('bench',p.x+90,p.y+45);
        s.message('Found supplies · +6 food / +2 parts / timber'+(p.kind==='cabin'?' · hunter workbench restored':''));
      }
      this.draw();
    }
    action(id){
      if(!id.startsWith('poi:'))return false;
      let s=this.s,p=s.v6.menu?.at;
      if(!p||p.kind!=='well'||EW.distance(s.player,p)>100)return true;
      if(id==='poi:drink'){
        s.player.hunger=Math.min(100,s.player.hunger+10);
        s.message('Well water · +10 hunger');
      }
      else if(s.rogue.coins<1)s.message('A wish costs 1 gold');
      else{
        s.rogue.coins--;
        let r=EW.rng(s.worldMap.seed+(++this.wishes)*9911)();
        if(r<.4){
          s.player.health=Math.min(s.rogue.maxHealth,s.player.health+10);
          s.message('A warm answer · +10 HP');
        }
        else if(r<.6){
          s.rogue.coins+=5;
          s.message('A glimmer below · +5 gold');
        }
        else s.message('Only an echo answers');
      }
      return true;
    }
    update(dt){
      let g=this.effects,s=this.s;
      g.clear();
      for(let n of this.spiders)if(!n.broken&&n.alert>0){
        n.alert=Math.max(0,n.alert-dt);
        n.clock-=dt;
        for(let j=0;
        j<5;
        j++){
          let a=n.alert*2+j*1.25,x=n.x+Math.cos(a)*55,y=n.y+Math.sin(a)*36;
          g.fillStyle(0x322e3e).fillCircle(x,y,5);
          g.lineStyle(1,0xd9adb3).lineBetween(x-9,y-5,x+9,y+5).lineBetween(x-9,y+5,x+9,y-5);
        }
        if(EW.distance(n,s.player)<110&&n.clock<=0){
          n.clock=1.5;
          s.player.damage(3);
        }
      }
    }
    snapshot(){
      return {
        points:this.points.map(p=>({
          ...p
        })),spiders:this.spiders.map(p=>({
          ...p,alert:0
        })),wishes:this.wishes
      };
    }
    restore(v){
      if(!v)return;
      this.points.forEach((p,j)=>Object.assign(p,v.points?.[j]||{
      }));
      this.spiders.forEach((p,j)=>Object.assign(p,v.spiders?.[j]||{
      }));
      this.wishes=v.wishes||0;
      this.labels.forEach((l,j)=>{
        let p=[...this.points,...this.spiders][j];
        if(p)l.setPosition(p.x,p.y-86);
      });
      this.draw();
    }
  };
  EW.V6.systems.push('poi');
})();

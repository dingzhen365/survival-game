'use strict';
(()=>{
  const combatWork=EW.NPCs.prototype.work;
  const nightUpdate=EW.NPCs.prototype.update;
  EW.Labor=class{
    constructor(s){
      this.s=s;
      this.selected=null;
      this.art=s.add.graphics().setDepth(8200);
      if(!s.kitchen.chest&&!s.pendingSave)s.worldMap.addStructure('chest',1275,1230);
    }
    defaultTask(n){
      return n.role==='Artisan'?'mine':n.role==='Farmer'?'farm':'guard';
    }
    feed(n){
      let s=this.s,day=s.daynight.day;
      n.task??=this.defaultTask(n);
      if(n.incomeDay!==day){
        n.incomeDay=day;
        n.income=0;
        n.workTime=0;
      }
      if(n.fedDay===day)return true;
      let chest=s.kitchen.chest;
      if(!chest){
        n.hungry=true;
        return false;
      }
      let store=chest.storage??={
      };
      let key=['food','cooked','bread','roast','soup','meat'].find(k=>store[k]>0);
      if(!key){
        n.hungry=true;
        return false;
      }
      store[key]--;
      n.fedDay=day;
      n.hungry=false;
      s.floatText(n.x,n.y-70,'FED · '+n.task,'#bee8a5');
      return true;
    }
    targets(){
      return this.s.npcs.people.map(n=>EW.V6.target(n,'指挥 '+n.role+' · '+(n.hungry?'饿 / deposit food':n.task||this.defaultTask(n)),()=>this.menu(n),72));
    }
    menu(n){
      this.selected=n;
      EW.V6.panel(this.s,'Command · '+n.role,'<p>每天吃箱中 1 份食物。Fed workers earn at most 2 gold each per day. Combat professions return at night.</p>'+Object.entries({
        mine:'挖矿 Mine',farm:'种田浇水 Farm & water',fish:'钓鱼 Fish',guard:'守家 Guard home'
      }).map(([id,label])=>EW.V6.button('labor:'+id,label+(n.task===id?' ✓':''))).join(''),n);
    }
    journal(){
      let s=this.s;
      return '<p>WORKERS · '+s.npcs.people.filter(n=>n.fedDay===s.daynight.day).length+'/'+s.npcs.people.length+' fed. Deposit food in the home chest.</p>'+EW.V6.button('labor:deposit','喂食 Deposit 5 food into nearby chest');
    }
    action(id){
      if(!id.startsWith('labor:'))return false;
      let task=id.slice(6),s=this.s;
      if(task==='deposit'){
        let c=s.kitchen.chest;
        if(!c||EW.distance(c,s.player)>150){
          s.message('Stand beside the home chest');
          return true;
        }
        let n=Math.min(5,s.player.inv.food);
        if(n<=0){
          s.message('Gather / fish / farm food first');
          return true;
        }
        s.player.inv.food-=n;
        EW.V6.add(c.storage??={
        },'food',n);
        s.message('Deposited '+n+' food · workers automatically eat once a day');
        for(let n of s.npcs.people)this.feed(n);
        return true;
      }
      if(this.selected&&s.npcs.people.includes(this.selected)&&['mine','farm','fish','guard'].includes(task)){
        this.selected.task=task;
        this.selected.workTime=0;
        this.selected.destination=null;
        this.menu(this.selected);
        s.message(this.selected.role+' assigned: '+task);
      }
      return true;
    }
    destination(n){
      let s=this.s,p=n.task;
      if(p==='mine')return s.worldMap.nodes.filter(o=>!o.dead&&['ore','coal','crystal'].includes(o.type)).sort((a,b)=>EW.distance(a,n)-EW.distance(b,n))[0];
      if(p==='farm'){
        let plots=s.farming.plots;
        if(!plots.length)s.farming.create(1300,1050);
        return plots.find(p=>!p.planted||!p.watered||p.stage===2)||plots[0];
      }
      if(p==='fish'){
        let w=s.worldMap,lakes=[...(w.lakes||[]),{
          x:665*w.scale,y:700*w.scale,rx:140*w.scale,ry:140*w.scale
        }],spots=[];
        for(let l of lakes)for(let j=0;
        j<16;
        j++){
          let a=j*Math.PI/8,q={
            x:l.x+Math.cos(a)*(l.rx+28),y:l.y+Math.sin(a)*(l.ry+28)
          };
          if(!w.water(q.x,q.y))spots.push(q);
        }
        return spots.sort((a,b)=>EW.distance(a,n)-EW.distance(b,n))[0];
      }
      return {
        x:1110+this.s.npcs.people.indexOf(n)*50,y:1190
      };
    }
    move(n,t,dt){
      if(!t)return false;
      let s=this.s,d=EW.distance(n,t);
      if(d<65)return true;
      let step=Math.min(d-55,dt*85),a=Math.atan2(t.y-n.y,t.x-n.x);
      for(let turn of [0,.65,-.65,1.3,-1.3,2,-2]){
        let x=n.x+Math.cos(a+turn)*step,y=n.y+Math.sin(a+turn)*step;
        if(x>35&&y>35&&x<s.worldMap.width-35&&y<s.worldMap.height-35&&!s.worldMap.water(x,y)&&!s.worldMap.nodes.some(o=>!o.dead&&o.block&&o!==t&&Math.hypot(o.x-x,o.y-y)<22)){
          n.x=x;
          n.y=y;
          break;
        }
      }
      return false;
    }
    work(n,dt){
      let s=this.s;
      if(!this.feed(n))return;
      if(s.daynight.isNight)return combatWork.call(s.npcs,n,dt);
      let t=this.destination(n);
      n.currentTarget=t;
      if(!this.move(n,t,dt)||n.task==='guard'||!t)return;
      let bonus=n.task==='mine'&&n.role==='Artisan'?1.5:n.task==='farm'&&n.role==='Farmer'?1.5:1;
      n.workTime=(n.workTime||0)+dt*bonus*(n.task==='farm'?1+(s.supportCards?.stats.farmer||0):1);
      let duration=n.task==='mine'?25:n.task==='fish'?30:28;
      if(n.workTime<duration)return;
      n.workTime-=duration;
      let chest=s.kitchen.chest;
      if(!chest)return;
      let store=chest.storage??={
      };
      n.actions++;
      if(n.task==='mine'){
        EW.V6.add(store,t.type,2);
        t.hp=Math.max(0,t.hp-1);
        if(!t.hp){
          t.dead=true;
          t.regrow=90;
          t.sprite.setVisible(false);
          t.shadow.setVisible(false);
          t.block?.disableBody(true,true);
        }
      }
      if(n.task==='fish')EW.V6.add(store,'food',n.role==='Farmer'?4:3);
      if(n.task==='farm'){
        if(t.stage===2){
          let crop=EW.Crops[t.crop||'berry'];
          EW.V6.add(store,crop.item,crop.yield);
          Object.assign(t,{
            planted:false,watered:false,stage:0,growth:0
          });
        }
        else if(!t.planted)Object.assign(t,{
          crop:'berry',planted:true,watered:true,stage:0,growth:0
        });
        else t.watered=true;
        s.farming.draw(t);
      }
      if((n.income||0)<2){
        n.income=(n.income||0)+1;
        chest.coins=(chest.coins||0)+1;
        s.floatText(chest.x,chest.y-75,'+1 WORKER GOLD','#ffdb7f');
      }
    }
    update(){
      let g=this.art;
      g.clear();
      for(let n of this.s.npcs.people){
        if(!n.hungry&&!this.s.daynight.isNight&&n.task==='fish'&&n.currentTarget&&EW.distance(n,n.currentTarget)<70){
          let q=this.s.fishing.shore(n.currentTarget);
          if(q)g.lineStyle(1,0xf1d3a0).lineBetween(n.x+9,n.y-24,q.x,q.y).fillStyle(0xffd580).fillCircle(q.x,q.y,3);
        }
        n.label.setText(n.role+' · '+(n.hungry?'饿 HUNGRY':this.s.daynight.isNight?'HOME':n.task||this.defaultTask(n)));
      }
    }
    snapshot(){
      return this.s.npcs.people.map(n=>({
        task:n.task||this.defaultTask(n),fedDay:n.fedDay||0,incomeDay:n.incomeDay||0,income:n.income||0,workTime:n.workTime||0
      }));
    }
    restore(v){
      this.s.npcs.people.forEach((n,i)=>Object.assign(n,v?.[i]||{
        task:this.defaultTask(n),fedDay:0
      }));
    }
  };
  EW.NPCs.prototype.work=function(n,dt){
    if(!this.s.labor)return combatWork.call(this,n,dt);
    return this.s.labor.work(n,dt);
  };
  EW.NPCs.prototype.update=function(dt){
    let s=this.s;
    if(!s.labor||s.daynight.isNight)return nightUpdate.call(this,dt);
    this.arrive();
    for(let n of this.people){
      this.work(n,dt);
      n.sprite.setPosition(n.x,n.y).setDepth(n.y);
      n.label.setPosition(n.x,n.y-58).setDepth(n.y+1);
    }
  };
  EW.V6.systems.push('labor');
})();

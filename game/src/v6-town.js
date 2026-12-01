'use strict';
(()=>{
  EW.Traders={
    material:{
      name:'材料商人 · Moss & Timber',color:0xb5cf82,stock:{
        wood:{
          qty:5,price:6
        },stone:{
          qty:5,price:6
        },ore:{
          qty:2,price:3
        },parts:{
          qty:1,price:5
        },seed_berry:{
          qty:2,price:2
        },seed_wheat:{
          qty:2,price:2
        }
      },sell:{
        wood:1,stone:1,ore:1,parts:2,food:1
      }
    },
    tool:{
      name:'工具商人 · Iron & Thread',color:0xe4b476,stock:{
        axeUpgrade:{
          qty:1,price:18
        },hammer:{
          qty:1,price:10
        },rod:{
          qty:1,price:8
        },rodUpgrade:{
          qty:1,price:12
        }
      },sell:{}
    },
    gem:{
      name:'宝石商人 · The Star Counter',color:0xacbaff,stock:{
        gem_red:{
          qty:1,price:15
        },gem_blue:{
          qty:1,price:15
        },gem_green:{
          qty:1,price:15
        },gem_yellow:{
          qty:1,price:18
        }
      },sell:{
        crystal:4,goldFeather:10
      }
    },
    pet:{
      name:'宠物商人 · Willow Whistle',color:0xefa3ad,stock:{
        petFood:{
          qty:1,price:4
        },collar:{
          qty:1,price:12
        },petDog:{
          qty:1,price:25
        },petCrow:{
          qty:1,price:25
        }
      },sell:{}
    }
  };
  EW.Town=class{
    constructor(s){
      this.s=s;
      let r=EW.rng(s.worldMap.seed+6993);
      this.x=340+r()*65;
      this.y=s.worldMap.height-430+r()*80;
      this.merchants=[];
      this.selected=null;
      this.axeLevel=0;
      this.rodLevel=0;
      let g=s.add.graphics().setDepth(3);
      g.fillStyle(0x9a9164).fillRoundedRect(this.x-260,this.y-170,520,330,24);
      g.fillStyle(0x7b8156).fillRoundedRect(this.x-245,this.y-155,490,300,20);
      for(let o of s.worldMap.nodes)if(Math.abs(o.x-this.x)<285&&Math.abs(o.y-this.y)<205){
        o.dead=true;
        o.regrow=1e9;
        o.sprite.setVisible(false);
        o.shadow.setVisible(false);
        o.block?.disableBody(true,true);
      }
      for(let i=-5; i<=5; i++){
        let x=this.x+i*47;
        g.fillStyle(0xb39a62).fillRect(x,this.y-170,8,35).fillRect(x,this.y+140,8,35);
        g.fillStyle(0x695439).fillRect(x-18,this.y-158,47,7);
        if(Math.abs(i)>4)g.fillRect(x-18,this.y+153,47,7);
      }
      s.add.text(this.x,this.y-214,'WILLOW MARKET · 柳湾小镇',{
        fontSize:'20px',color:'#ffdfa0',stroke:'#26473a',strokeThickness:5
      }).setOrigin(.5).setDepth(this.y+1);
      Object.entries(EW.Traders).forEach(([kind,d],i)=>{
        let x=this.x-180+i*120,y=this.y-55;
        g.fillStyle(0x674a33).fillRect(x-43,y-13,86,45);
        g.fillStyle(d.color).fillTriangle(x-52,y-42,x,y-77,x+52,y-42);
        g.fillStyle(0xe5cc91).fillRect(x-43,y-17,86,8);
        let sprite=s.add.image(x,y,'player').setOrigin(.5,.85).setTint(d.color).setDepth(y);
        s.add.text(x,y+43,['MATERIALS','TOOLS','GEMS','PETS'][i],{
          fontSize:'11px',color:'#ffe4aa',backgroundColor:'#244638'
        }).setOrigin(.5).setDepth(y+1);
        this.merchants.push({
          x,y,kind,sprite
        });
      });
      g.lineStyle(3,0xffd58b,.5).lineBetween(this.x,this.y-220,this.x,this.y-520);
      s.add.text(this.x,this.y+100,'An open gate. A warm welcome.',{
        fontSize:'12px',color:'#e8d5a2'
      }).setOrigin(.5).setDepth(this.y+1);
    }
    targets(){
      return this.merchants.map(m=>EW.V6.target(m,EW.Traders[m.kind].name+' · 买卖 Trade',()=>this.menu(m),78));
    }
    menu(m){
      this.selected=m;
      let d=EW.Traders[m.kind],s=this.s;
      EW.V6.panel(s,d.name,'<p>Gold ◈ '+s.rogue.coins+' · buy bundles / sell single items.</p>'+Object.entries(d.stock).map(([id,p])=>EW.V6.button('buy:'+id,'买 Buy '+p.qty+' '+id+' · '+p.price+' gold')).join('')+Object.entries(d.sell).map(([id,price])=>EW.V6.button('sell:'+id,'卖 Sell 1 '+id+' · +'+price+' gold · carried '+(s.player.inv[id]||0))).join(''),m);
    }
    action(id){
      if(!id.startsWith('buy:')&&!id.startsWith('sell:'))return false;
      let m=this.selected,s=this.s;
      if(!m||EW.distance(m,s.player)>120){
        EW.V6.close(s);
        return true;
      }
      let d=EW.Traders[m.kind],[mode,key]=id.split(':');
      if(mode==='sell'){
        let price=d.sell[key];
        if(!price||!(s.player.inv[key]>0)){
          s.message('Nothing to sell');
          return true;
        }
        s.player.inv[key]--;
        s.rogue.coins+=price;
        s.message('Sold '+key+' · +'+price+' gold');
        this.menu(m);
        return true;
      }
      let p=d.stock[key];
      if(!p||s.rogue.coins<p.price){
        s.message('Not enough gold');
        return true;
      }
      if(key==='axeUpgrade'&&this.axeLevel>=2){
        s.message('Axe already upgraded twice');
        return true;
      }
      if(key==='hammer'&&s.repair.owned){
        s.message('Hammer already owned');
        return true;
      }
      if(key==='rodUpgrade'&&s.player.inv.rod<1){
        s.message('Buy or craft a rod first');
        return true;
      }
      if(key==='rodUpgrade'&&this.rodLevel>=1){
        s.message('Rod already upgraded');
        return true;
      }
      if(key.startsWith('pet')&&['petDog','petCrow'].includes(key)&&s.pets.companions.length>=2){
        s.message('Two companion limit');
        return true;
      }
      if(key==='collar'&&s.player.inv.collar>0){
        s.message('Collar already equipped');
        return true;
      }
      s.rogue.coins-=p.price;
      if(key==='axeUpgrade')this.axeLevel++;
      else if(key==='hammer')s.repair.owned=true;
      else if(key==='rodUpgrade')this.rodLevel=1;
      else if(['petDog','petCrow'].includes(key)){
        let kind=key==='petDog'?'dog':'crow';
        s.pets.create(s.player.x+25,s.player.y+30,s.pets.animals.length,{
          kind,tamed:true
        });
        s.pets.pet=s.pets.companions[0];
      }
      else EW.V6.add(s.player.inv,key,p.qty);
      s.message('Purchased '+key+' · -'+p.price+' gold');
      this.menu(m);
      return true;
    }
    snapshot(){
      return {
        axeLevel:this.axeLevel,rodLevel:this.rodLevel
      };
    }
    restore(v){
      this.axeLevel=v?.axeLevel||0;
      this.rodLevel=v?.rodLevel||0;
    }
  };
  const gather=EW.World.prototype.gather;
  EW.World.prototype.gather=function(n){
    let level=this.s.town?.axeLevel||0;
    if(n&&!n.dead&&level&&['tree','rock','ore','coal','crystal'].includes(n.type))n.hp=Math.max(1,n.hp-level);
    return gather.call(this,n);
  };
  const pet=EW.Pets.prototype.interact;
  EW.Pets.prototype.interact=function(){
    let s=this.s,a=this.animals.find(a=>!a.dead&&!a.tamed&&EW.Companions[a.kind]&&EW.distance(a,s.player)<65);
    if(a&&s.player.inv.petFood>0&&this.companions.length<2){
      s.player.inv.petFood--;
      a.tamed=true;
      this.pet=this.companions[0];
      s.message('Pet food · companion befriended with certainty');
      return true;
    }
    return pet.call(this);
  };
  const hit=EW.Enemies.prototype.hit;
  EW.Enemies.prototype.hit=function(e,n){
    if(n===8&&this.s.player.inv.collar>0&&this.s.pets.companions.some(a=>a.kind==='dog'&&EW.distance(a,e)<70))n=12;
    return hit.call(this,e,n);
  };
  EW.V6.systems.push('town');
})();

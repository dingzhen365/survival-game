'use strict';
(()=>{
  EW.recipes.furnace={
    name:'Coal furnace · 熔炉',tex:'furnace',wood:8,stone:12,parts:2,desc:'1 ore + 1 coal → gold ingot · sell for 5 gold'
  };
  Object.assign(EW.Dishes,{
    water:{
      name:'开水 Boiled water',cost:{
        rawWater:1
      },item:'boiledWater',hunger:25,health:5
    },tea:{
      name:'花茶 Flower tea',cost:{
        petal:2
      },item:'tea',hunger:0,health:10
    }
  });
  const textures=EW.makeTextures;
  EW.makeTextures=function(s){
    textures(s);
    let g=s.make.graphics({
      add:false
    });
    for(let[k,c]of [['crystal',0xa2e7ff],['coal',0x424b5b]]){
      g.clear();
      g.fillStyle(0x566b70).fillTriangle(2,39,24,4,51,39);
      g.fillStyle(c).fillTriangle(11,33,22,0,31,33).fillTriangle(26,34,37,10,46,34);
      g.lineStyle(2,0xc8e6cc,.65).lineBetween(22,4,24,30);
      g.generateTexture(k,52,42);
    }
    g.clear();
    g.fillStyle(0x536a68).fillRect(7,20,50,40).fillRect(20,3,24,25);
    g.fillStyle(0x97a49a).fillRect(10,20,44,7);
    g.fillStyle(0x263c3c).fillRect(19,35,28,23);
    g.fillStyle(0xf4b45d).fillTriangle(24,55,31,37,41,55);
    g.generateTexture('furnace',64,64);
    g.destroy();
  };
  const node=EW.World.prototype.node;
  EW.World.prototype.node=function(type,x,y){
    let special=['crystal','coal'].includes(type),o=node.call(this,special?'ore':type,x,y);
    if(special){
      o.type=type;
      o.sprite.setTexture(type);
      o.hp=o.max=type==='crystal'?6:4;
    }
    return o;
  };
  const gather=EW.World.prototype.gather;
  EW.World.prototype.gather=function(n){
    if(!n||!['crystal','coal'].includes(n.type))return gather.call(this,n);
    if(n.dead)return;
    let s=this.s;
    n.hp=Math.max(0,n.hp-1-(s.town?.axeLevel||0));
    s.audio.play('stone');
    s.player.swing=.2;
    s.player.swingTarget=n;
    s.floatText(n.x,n.y-55,n.hp>0?n.type.toUpperCase()+' '+n.hp:'+'+(n.type==='coal'?3:2)+' '+n.type,'#bce8f4');
    if(n.hp<=0){
      EW.V6.add(s.player.inv,n.type,n.type==='coal'?3:2);
      n.dead=true;
      n.regrow=120;
      n.sprite.setVisible(false);
      n.shadow.setVisible(false);
      n.block.disableBody(true,true);
      s.player.gathered++;
      s.message('Mined '+n.type+' · J crafting / enchantment journal');
    }
  };
  EW.Minerals=class{
    constructor(s){
      this.s=s;
      this.enchants={
      };
      this.strikes=0;
      this.activeId=null;
      let r=EW.rng(s.worldMap.seed+6117);
      for(let kind of ['crystal','coal'])for(let j=0;
      j<(kind==='crystal'?8:16);
      j++){
        let p=EW.V6.point(s,r,140,p=>!s.town||Math.abs(p.x-s.town.x)>300||Math.abs(p.y-s.town.y)>230);
        s.worldMap.node(kind,p.x,p.y);
      }
    }
    targets(){
      return this.s.worldMap.structures.filter(o=>o.type==='furnace').map(o=>EW.V6.target(o,o.readyIngot?'Collect gold ingot · +1':'熔炉 Furnace · 1 ore + 1 coal',()=>this.smelt(o),76));
    }
    smelt(o){
      let s=this.s;
      if(o.readyIngot){
        EW.V6.add(s.player.inv,'ingot');
        o.readyIngot=false;
        s.message('Gold ingot collected · J exchange for 5 gold');
        return;
      }
      if(o.smelting>0){
        s.message('Smelting · '+Math.ceil(o.smelting)+' seconds');
        return;
      }
      if(EW.V6.pay(s,{
        ore:1,coal:1
      })){
        o.smelting=4;
        s.message('Furnace lit · 4 seconds until ingot');
      }
    }
    journal(){
      let s=this.s;
      return '<p>WORKBENCH · 熔炉 / 绳索 / 宝石。Each weapon has one replaceable gem slot. Old gems are consumed when replaced.</p>'+EW.V6.button('forge:build','Build furnace · 8 wood + 12 stone + 2 parts')+EW.V6.button('forge:sell','Sell 1 gold ingot · +5 gold · beside furnace')+EW.V6.button('forge:rope','Rope · 3 fiber or 2 silk')+['red','blue','green','yellow'].map(c=>EW.V6.button('forge:gem_'+c,'Crystal-cut '+c+' gem · 3 crystal')).join('')+'<p>镶嵌 Enchant · red fire / blue slow / green leech / yellow critical</p>'+Object.keys(s.rogue.weapons).map(id=>'<p>'+EW.Armory.catalog[id].name+' · '+(this.enchants[id]||'empty')+'</p>'+['red','blue','green','yellow'].map(c=>EW.V6.button('enchant:'+id+':'+c,c+' gem ('+(s.player.inv['gem_'+c]||0)+') → '+id)).join('')).join('');
    }
    action(id){
      let s=this.s;
      if(id.startsWith('forge:')){
        let a=id.slice(6);
        if(a==='sell'){
          if(!s.worldMap.structures.some(o=>o.type==='furnace'&&EW.distance(o,s.player)<145)){
            s.message('Sell ingots beside a furnace');
            return true;
          }
          if(EW.V6.pay(s,{
            ingot:1
          })){
            s.rogue.coins+=5;
            s.message('Gold ingot sold · +5 gold');
          }
          return true;
        }
        if(!s.repair.nearBench()){
          s.message('Use a workbench');
          return true;
        }
        if(a==='build'){
          s.crafting.select('furnace');
          EW.V6.close(s);
        }
        if(a==='rope'){
          let cost=s.player.inv.fiber>=3?{
            fiber:3
          }:{
            silk:2
          };
          if(EW.V6.pay(s,cost)){
            EW.V6.add(s.player.inv,'rope');
            s.message('Rope crafted');
          }
        }
        if(a.startsWith('gem_')&&EW.V6.pay(s,{
          crystal:3
        })){
          EW.V6.add(s.player.inv,a);
          s.message('Crystal-cut '+a);
        }
        return true;
      }
      if(id.startsWith('enchant:')){
        let[,weapon,color]=id.split(':');
        if(!s.repair.nearBench()){
          s.message('Enchant beside a workbench');
          return true;
        }
        if(!s.rogue.weapons[weapon]||!['red','blue','green','yellow'].includes(color))return true;
        if(EW.V6.pay(s,{
          ['gem_'+color]:1
        })){
          this.enchants[weapon]=color;
          s.message(weapon+' enchanted: '+color+' · one gem slot');
        }
        return true;
      }
      return false;
    }
    shoot(source,e,n,color,id){
      this.activeId=id;
      try{
        return this.s.defenses.shoot(source,e,n,color);
      }
      finally{
        this.activeId=null;
      }
    }
    update(dt){
      let s=this.s;
      for(let o of s.worldMap.structures)if(o.type==='furnace'&&o.smelting>0){
        o.smelting=Math.max(0,o.smelting-dt);
        if(!o.smelting){
          o.readyIngot=true;
          s.floatText(o.x,o.y-80,'INGOT READY','#ffdc86');
        }
      }
      for(let e of s.enemies.list)if(e.hp>0&&e.v6Burn>0){
        e.v6Burn-=dt;
        e.v6BurnTick=(e.v6BurnTick||0)+dt;
        if(e.v6BurnTick>=1){
          e.v6BurnTick-=1;
          s.enemies.hit(e,3);
        }
      }
    }
    snapshot(){
      return {
        enchants:{
          ...this.enchants
        },strikes:this.strikes,furnaces:this.s.worldMap.structures.filter(o=>o.type==='furnace').map(o=>({
          x:o.x,y:o.y,smelting:o.smelting||0,readyIngot:!!o.readyIngot
        }))
      };
    }
    restore(v){
      this.enchants=v?.enchants||{
      };
      this.strikes=v?.strikes||0;
      for(let p of v?.furnaces||[]){
        let o=this.s.worldMap.structures.find(o=>o.type==='furnace'&&o.x===p.x&&o.y===p.y);
        if(o)Object.assign(o,p);
      }
    }
  };
  const hit=EW.Enemies.prototype.hit;
  EW.Enemies.prototype.hit=function(e,n,id){
    let m=this.s.minerals,c=m?.enchants[id||m?.activeId],hp=e.hp;
    if(c==='yellow'&&EW.rng(this.s.worldMap.seed+(++m.strikes)*73)()<.25){
      n*=2;
      this.s.floatText(e.x,e.y-70,'CRITICAL','#ffe88e');
    }
    let result=hit.call(this,e,n);
    if(c==='blue'&&e.hp>0){
      e.slow=2;
      e.slowFactor=.6;
    }
    if(c==='red'&&e.hp>0){
      e.v6Burn=2.1;
      e.v6BurnTick=0;
    }
    if(c==='green'&&hp>e.hp)this.s.player.health=Math.min(this.s.rogue.maxHealth,this.s.player.health+Math.min(hp,n)*.1);
    return result;
  };
  EW.Enemies.prototype.weaponHit=function(e,n,id){
    return this.hit(e,n,id);
  };
  const cook=EW.Pantry.prototype.cook;
  EW.Pantry.prototype.cook=function(o){
    let started=!(o.cook>0)&&!o.ready;
    cook.call(this,o);
    if(started&&o.cook>0&&this.s.player.inv.coal>0){
      this.s.player.inv.coal--;
      o.cook=2;
      this.s.message('Coal-fired cooking · ready in 2 seconds');
    }
  };
  const eat=EW.Player.prototype.eat;
  EW.Player.prototype.eat=function(){
    let key=this.health<this.s.rogue.maxHealth&&this.inv.tea>0?'tea':this.hunger<100&&this.inv.boiledWater>0?'water':null;
    if(!key)return eat.call(this);
    let d=EW.Dishes[key];
    this.inv[d.item]--;
    this.hunger=Math.min(100,this.hunger+d.hunger);
    this.health=Math.min(this.s.rogue.maxHealth,this.health+d.health);
    this.s.message(d.name+' · +'+d.hunger+' hunger / +'+d.health+' HP');
  };
  const valid=EW.Save.valid.bind(EW.Save);
  EW.Save.valid=function(v){
    return !!v&&valid({
      ...v,nodes:v.nodes?.map(n=>({
        ...n,type:['coal','crystal'].includes(n.type)?'ore':n.type
      })),structures:v.structures?.map(o=>({
        ...o,type:o.type==='furnace'?'kitchen':o.type
      }))
    });
  };
  EW.V6.systems.push('minerals');
})();

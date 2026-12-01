'use strict';
(()=>{
  EW.V6={
    systems:[],items:['silk','rod','rawWater','boiledWater','fiber','rope','petal','tea','crystal','coal','ingot','goldFeather','petFood','collar','seed_mushroom','gem_red','gem_blue','gem_green','gem_yellow'],
    add(inv,key,n=1){
      inv[key]=(inv[key]||0)+n;
    },
    pay(s,cost){
      if(!Object.entries(cost).every(([k,n])=>(s.player.inv[k]||0)>=n)){
        s.message('Need '+Object.entries(cost).map(([k,n])=>n+' '+k).join(' + '));
        return false;
      }
      for(let[k,n]of Object.entries(cost))s.player.inv[k]-=n; return true; },
    point(s,rng,margin=120,extra=()=>true){
      let w=s.worldMap;
      for(let j=0; j<1500; j++){
        let p={
          x:margin+rng()*(w.width-2*margin),y:margin+rng()*(w.height-2*margin)
        };
        if(!(p.x<950&&p.y>w.height-950)&&!w.water(p.x,p.y)&&Math.hypot(p.x-1200,p.y-1120)>310&&!w.nodes.some(n=>!n.dead&&EW.distance(n,p)<55)&&!w.structures.some(n=>EW.distance(n,p)<100)&&extra(p))return p;
      }
      return {
        x:300,y:w.height-300
      };
    },
    target(o,label,act,range=70){
      return {
        o,label,act,range
      };
    },
    native(s){
      let p=s.player,all=[];
      const add=(o,r)=>{
        if(o&&EW.distance(o,p)<r)all.push(o);
      };
      for(let o of s.worldMap.nodes)if(!o.dead)add(o,88); for(let o of s.worldMap.structures)if(o.type!=='furnace')add(o,o.type==='beacon'?92:77); for(let o of s.farming.plots)add(o,65);
      add(s.npcs.visitor,75);
      for(let o of s.pets.animals)if(!o.dead&&!o.tamed)add(o,65); for(let o of s.garden?.spots||[])if(o.day!==s.daynight.day&&(!EW.Crops[o.crop].night||s.daynight.isNight))add(o,60); for(let o of s.territories?.nests||[])if(!o.broken)add(o,65);
      let e=s.enemies.nearest(p,100);
      add(e,100);
      return all.sort((a,b)=>EW.distance(a,p)-EW.distance(b,p))[0];
    },
    nearest(s){
      let targets=EW.V6.systems.flatMap(k=>s[k]?.targets?.()||[]).filter(t=>EW.distance(t.o,s.player)<t.range);
      targets.sort((a,b)=>EW.distance(a.o,s.player)-EW.distance(b.o,s.player));
      let t=targets[0],old=EW.V6.native(s);
      return t&&(!old||EW.distance(t.o,s.player)<EW.distance(old,s.player))?t:null;
    },
    button(id,label){
      return '<button data-v6="'+id+'">'+label+'</button>';
    },
    panel(s,title,body,at){
      s.v6.menu={
        title,body,at
      };
      let p=s.v6.panel;
      p.innerHTML='<small>FIELD JOURNAL / EMBERWILD</small><h2>'+title+'</h2>'+body+EW.V6.button('close','Close · Esc');
      p.hidden=false;
    },
    close(s){
      s.v6.menu=null;
      s.v6.panel.hidden=true;
    },
    active(s){
      return !s.pendingSave&&!s.ended&&!s.paused&&!s.rogue.choices.length;
    }
  };
  const init=EW.initV3;
  EW.initV3=function(s){
    init(s);
    let panel=document.createElement('section');
    panel.className='v6-panel panel';
    panel.hidden=true;
    document.getElementById('stage').appendChild(panel);
    s.v6={
      panel,menu:null
    };
    for(let k of EW.V6.items)s.player.inv[k]??=0;
    for(let k of EW.V6.systems){
      let C=EW[{
        'fishing':'Fishing','labor':'Labor','town':'Town','minerals':'Minerals','flora':'Flora','poi':'POI'
      }
      [k]];
      s[k]=new C(s);
    }
    panel.addEventListener('pointerdown',e=>{
      e.stopPropagation();
      let b=e.target.closest('[data-v6]');
      if(!b)return;
      e.preventDefault();
      let id=b.dataset.v6;
      if(id==='close'){
        EW.V6.close(s);
        return;
      }
      if(!EW.V6.active(s))return;
      if(s.v6.menu?.at&&EW.distance(s.player,s.v6.menu.at)>150){
        EW.V6.close(s);
        return;
      }
      for(let k of EW.V6.systems)if(s[k]?.action?.(id))break; s.hud.render(true); });
    const journal=()=>{
      if(EW.V6.active(s))EW.V6.panel(s,'Field journal · 野外手册',EW.V6.systems.map(k=>s[k]?.journal?.()||'').join(''),{
        x:s.player.x,y:s.player.y
      });
    };
    s.hud.root.addEventListener('pointerdown',e=>{
      if(e.target.closest('[data-v6-journal]')){
        e.preventDefault();
        e.stopPropagation();
        journal();
      }
    });
    s.input.keyboard.on('keydown',e=>{
      if(e.code==='KeyJ'&&!e.repeat)journal();
      if(e.code==='Escape'&&s.v6.menu)EW.V6.close(s);
    });
    s.events.once('shutdown',()=>panel.remove());
  };
  const interact=EW.Player.prototype.interact;
  EW.Player.prototype.interact=function(){
    if(this.cooldown>0)return;
    let s=this.s;
    if(s.repair?.hammer)return interact.call(this);
    if(s.fishing?.cast){
      s.fishing.reel();
      this.cooldown=.3;
      return;
    }
    let t=EW.V6.nearest(s);
    if(!t)return interact.call(this);
    t.act();
    this.cooldown=.3;
  };
  const update=EW.updateV3;
  EW.updateV3=function(s,dt){
    update(s,dt);
    for(let k of EW.V6.systems)s[k]?.update?.(dt); if(s.v6?.menu?.at&&EW.distance(s.player,s.v6.menu.at)>150)EW.V6.close(s); };
  const gift=EW.waitForGift;
  EW.waitForGift=function(s,delta){
    let before=s.daynight?.time;
    gift(s,delta);
    if(EW.V6.active(s)||s.pendingSave||s.ended||s.daynight.isNight||s.hud.help||s.curses.pending)return;
    let dt=s.daynight.time-before;
    if(dt>0&&dt<1){
      // Only daytime services advance here: combat remains held by the gift.
      s.npcs.update(dt);
      s.kitchen.update(dt);
      for(let k of EW.V6.systems)s[k]?.update?.(dt);
    }
  };
  const render=EW.HUD.prototype.render;
  EW.HUD.prototype.render=function(force){
    render.call(this,force);
    let s=this.s;
    if(!s.v6)return;
    let t=EW.V6.nearest(s),prompt=this.root.querySelector('.interaction');
    if(prompt&&t)prompt.textContent='E · '+t.label;
    let location=this.root.querySelector('.location small');
    if(location)location.textContent+=' · J JOURNAL';
    let home=this.root.querySelector('.home small');
    if(home)home.innerHTML+='<br><button data-v6-journal>J · Field journal / 制作手册</button><br>EXPLORATION · '+s.worldMap.width+' × '+s.worldMap.height+'<br>Town: '+(s.town?Math.round(s.town.x)+', '+Math.round(s.town.y):'—')+' · look for amber banners<br>Silk '+s.player.inv.silk+' · rod '+s.player.inv.rod+' · crystals '+s.player.inv.crystal+' · coal '+s.player.inv.coal;
  };
  const snap=EW.Save.snapshot.bind(EW.Save);
  EW.Save.snapshot=function(s){
    let v=snap(s);
    for(let k of EW.V6.systems)if(s[k]?.snapshot)v.v6[k]=s[k].snapshot(); return v; };
  const restore=EW.Save.restore.bind(EW.Save);
  EW.Save.restore=function(s){
    let v=s.pendingSave?.v6;
    restore(s);
    for(let k of EW.V6.items)s.player.inv[k]??=0; for(let k of EW.V6.systems)s[k]?.restore?.(v?.[k]); s.hud.render(true);
  };
})();

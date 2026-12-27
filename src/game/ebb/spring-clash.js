// The attack has already been consumed when a parry reaches the renderer.
// Sample the posed weapons once, then let the spark stay in world space.
export function bindClash(sample,edge){
  const anchors=new WeakMap();
  return (s,e,blade,staff)=>{
    if(!s.spring||s.id!=='Aurora'||!s.run||!s.fight||s.fight.waiting||s.cut||s.death||s.ending||
       e.model!=='Orchardist'||s.p.who!==e.id||!e.hp)return null;
    const mark=s.fx.findLast(f=>f.kind==='parry'&&f.hookOwner===e.id&&f.t>=0&&f.t<f.time);
    if(!mark)return null;
    if(!anchors.has(mark)){
      // Don't seek backwards from an entirely different pose after a slow frame.
      const live=mark.t<.06&&s.p.parryGlow>.36&&blade&&staff;
      const pair=live?sample(blade,staff):null;
      const site=pair??(live?edge?.(blade):null);
      const valid=site&&[site.x,site.y,site.height].every(Number.isFinite)&&
        (!pair||pair.gap>=0&&pair.gap<.2)&&Math.hypot(site.x-mark.x,site.y-mark.y)<2.25;
      anchors.set(mark,valid?{x:site.x,y:site.y,height:site.height,edgeOnly:!pair}:null);
    }
    const pin=anchors.get(mark);
    if(!pin)return null;
    const pose={...mark,...pin};
    // Only the visual contact for this exact riposte is redundant. Leave
    // its damage, stagger words, other hits and the simulation records intact.
    const fx=[];
    for(const f of s.fx){
      if((f.kind==='contact'||f.kind==='shards')&&f.guardSerial===mark.serial&&mark.serial!=null)continue;
      fx.push(f===mark?pose:f);
    }
    return {mark,pose,fx};
  };
}

// Small enamel flecks follow the blade direction. A perfect catch has a
// second brass ray, so it also reads without relying on hue or motion.
export function drawClash(d,f,x,y,px,u,opts){
  const guard=f.kind==='parry',perfect=f.response==='perfect';
  const split=perfect||f.response==='break';
  const weight=f.response==='weight'||split;
  const tint=guard?'#90f3df':f.response==='cast'?'#68e8db':weight?'#f3b459':'#ffe4a4';
  const t=Math.min(1,Math.max(0,u)*(guard?1.61:1.17));
  const still=opts.reduced;
  const span=Math.min(28,Math.max(9,px*(guard?.42:weight?.33:.26)))*(opts.tell?.73:1)*(f.edgeOnly?.76:1);
  const l=span*(still?1:.94+.39*t),w=Math.max(1.2,span*.087);
  const shift=still?0:l*t*t*.44;
  if(t>=1)return;
  const fleck=(a,length,color,thick=1)=>{
    d.group(()=>{
      d.shape([[shift-w,0],[shift+.23*l,-thick*w],[shift+length*l,0],[shift+.19*l,thick*w]],color);
    },0,0,a);
  };
  d.group(()=>{
    if(!still&&!opts.tell)d.glow(0,0,l*1.16,guard?'#81ffe950':'#ffb3514e');
    fleck(-.31,1.18,tint);
    fleck(2.79,.76,tint,.71);
    if(guard||weight)fleck(-1.13,.67,'#fff5db',.77);
    if(split){
      fleck(.65,.96,'#ffbf52',.96);
      fleck(-2.36,.6,'#ffe990',.75);
    }
    d.circle(0,0,w*1.27,'#fffbea');
  },x,y,(f.a||0)+(opts.yaw||0),Math.min(1,2.15*(1-t))*(opts.tell?.74:.96));
}

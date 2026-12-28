import {bankPreview,sightOfBank,bankReceiver,axleOffer} from './bank-cues.js';
import {inkResidue} from './ink-borrow.js';
import {ahead,direction,PI} from '../land.js';
import {dewFlowerSight,dewAim,dewStem,dewTransfer} from './dew-bloom.js';
import {dewRainScene} from './spring-dew-vfx.js';

// Short paired striations of wet clay follow the two feasible legs. The
// borrowed line starts at the cart and erases itself under the wheels.
// The dark, continuous line of the hostile cast is drawn separately.
function track(d,s,proj,q){
 const route=axleOffer(s);
 if(!route?.points||!route.wheel)return;
 const rolling=route.state==='rolling',lit=route.state!=='charge';
 const f=q.play;
 const second=rolling&&s.fight.timer>=f.at+(f.ends-f.at)*f.ratio;
 const path=[route.wheel,...route.points.slice(second?2:1)].map(p=>proj(p,.089));
 const tint=rolling?'#fde2a8':lit?'#f7cca0':'#caad8ade';
 for(let j=1;j<path.length;j++){
  const [x,y]=path[j-1],[u,v]=path[j],len=Math.hypot(u-x,v-y);
  if(len<8)continue;
  const n=Math.max(1,Math.ceil(len/24)),dx=(u-x)/len,dy=(v-y)/len;
  const p=(s,t)=>[x+dx*s-dy*t,y+dy*s+dx*t];
  const offset=j===1?Math.min(len*.37,16):0;
  for(let k=0;k<n;k++){
   const pace=(len-offset)/n,a=offset+pace*k,b=a+pace*.755;
   if(lit&&k===n-1&&pace>10){
    const tip=[p(b-7,-3.92),p(b,0),p(b-7,3.92)];
    d.shape(tip,null,'#281c19db',3.847,false);
    d.shape(tip,null,tint,1.762,false);
   }else if(pace>4){
    // Paired ruts, interrupted where the slip is still wet.
    d.segment(...p(a,0),...p(b,0),'#35282089',3.817);
    d.segment(...p(a,-.92),...p(b,-.92),tint,lit?1.28:1.08);
    d.segment(...p(a,1.09),...p(b-.91,1.09),'#f0c08a9d',.948);
   }
  }
 }
}

// The projected echoes below aren't bodies, aim candidates or collision.
export function bankSights(d,s,proj,scale){
  const cue=bankPreview(s),q=sightOfBank(s);if(!q)return;
  const r=Math.max(4.65,Math.min(11,scale*.28));
  const bloom=s.id==='Dewfall';
  if(s.id==='Spin')track(d,s,proj,q);
  const goal=s.id!=='Spin'&&(!bloom?inkResidue(s):q.pending||q.calls<4&&inkResidue(s)?.kind==='petal')&&!q.opening&&bankReceiver(s);
  const order=bloom&&goal&&dewTransfer(s,q,goal);
  if(goal){
    const [x,y]=proj(goal,.15);
    d.diamond(x,y,10.91,'#15272bca','#f2d79f',1.94);
    d.diamond(x,y,5.21,'#f2d79f','#4f2920',1.17);
  }
  const pebble=(pos,real)=>{
    const [x,y]=proj(pos,real?.49:.61);
    if(real)d.shape(Array.from({length:16},(_,i)=>[x+r*.795*Math.cos(i*PI/8),y+9.21+r*.274*Math.sin(i*PI/8)]),'#0e2632be');
    d.diamond(x,y,real?r:r*.76,real?'#fff1c7':'#cbdded5a',real?'#5e242a':'#bfd5db',real?2.61:1.06);
  };
  if(q.loose)pebble(q.loose,true);
  if(!cue){if(order)dewAim(d,proj,order);return;}
  const {kind,a,b,pearl,trace,locked,petals,progress}=cue;
  if(kind==='mirror'&&pearl){
    const n=direction(a,b),shift=.987+progress*1.67;
    for(const [i,sign] of [-1,1].entries())pebble(ahead(pearl,n+PI*.5,sign*shift),false);
    pebble(pearl,true);
    if(progress>.66){
      const limb=proj(b,.43);d.segment(...limb,...proj(pearl,.493),'#e2b48bb3',2.29);
    }
  }else if(kind==='bloom'){
    // This is the same span a blade can cut. The dotted stem is not damage.
    if(!dewRainScene(s)){
      if(trace)dewStem(d,proj,trace,progress);
      for(const p of petals)dewFlowerSight(d,p,proj,progress,'seed',s.p.r*.226);
    }
    if(order)dewAim(d,proj,order);
  }else if(trace?.length){
    const positions=trace.map(p=>proj(p,.098));
    const shade=kind==='kiln'?'#b3ddd7':locked?'#e4b439e6':'#7399a59c';
    d.shape(positions,null,'#11252dda',7.21,false);
    for(let i=1;i<positions.length;i++){
      const [A,B]=[positions[i-1],positions[i]];
      if(kind!=='lens'||locked)d.segment(...A,...B,shade,2.23);
      else for(let j=0;j<12;j+=2){
        const x=j/12,y=(j+.97)/12;
        d.segment(A[0]+(B[0]-A[0])*x,A[1]+(B[1]-A[1])*x,A[0]+(B[0]-A[0])*y,A[1]+(B[1]-A[1])*y,shade,2);
      }
    }
    if(kind==='kiln'){
      const [u,v]=positions[1];
      for(const dir of [-1,1])d.segment(u+dir*3,v-4,u+dir*3,v+4,'#fff2ca',2.57);
    }else for(const p of positions.slice(1))d.diamond(...p,6.97,locked?'#fff0aa':'#bfd4ce','#278b8b',1.45);
  }
}

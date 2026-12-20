import {bankPreview,sightOfBank,bankReceiver} from './bank-cues.js';
import {inkResidue} from './ink-borrow.js';
import {ahead,direction,PI} from '../land.js';
import {dewFlowerSight} from './dew-bloom.js';

// The projected echoes below aren't bodies, aim candidates or collision.
export function bankSights(d,s,proj,scale){
  const cue=bankPreview(s),q=sightOfBank(s);if(!q)return;
  const r=Math.max(4.65,Math.min(11,scale*.28));
  const goal=inkResidue(s)&&!q.opening&&bankReceiver(s);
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
  if(!cue)return;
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
    if(trace){
      const start=trace[0],end=trace[1];
      for(let i=0;i<8;i+=2){
        const t=i/8,u=(i+1)/8;
        const from={x:start.x+(end.x-start.x)*t,y:start.y+(end.y-start.y)*t};
        const to={x:start.x+(end.x-start.x)*u,y:start.y+(end.y-start.y)*u};
        d.segment(...proj(from,.103),...proj(to,.103),'#cfddabce',1.7);
      }
    }
    for(const p of petals)dewFlowerSight(d,p,proj,progress,'seed');
  }else if(trace?.length){
    const positions=trace.map(p=>proj(p,.098));
    const shade=kind==='kiln'?'#62442ebd':locked?'#e4b439e6':'#7399a59c';
    d.shape(positions,null,'#11252dda',7.21,false);
    for(let i=1;i<positions.length;i++){
      const [A,B]=[positions[i-1],positions[i]];
      if(kind!=='lens'||locked)d.segment(...A,...B,shade,2.23);
      else for(let j=0;j<12;j+=2){
        const x=j/12,y=(j+.97)/12;
        d.segment(A[0]+(B[0]-A[0])*x,A[1]+(B[1]-A[1])*x,A[0]+(B[0]-A[0])*y,A[1]+(B[1]-A[1])*y,shade,2);
      }
    }
    for(const p of positions.slice(1))d.diamond(...p,6.97,locked?'#fff0aa':'#bfd4ce','#278b8b',1.45);
  }
}

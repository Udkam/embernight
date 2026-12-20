import {fanCue} from './ink-formation.js';
import {strokePadding} from './strokes.js';
import {residualWing} from './ink-quay-read.js';
import {inkResidue,inkLanding,ferryBeat} from './ink-borrow.js';
import {ahead,direction,dist,PI} from '../land.js';

const at=(q,a,x,y)=>ahead(ahead(q,a,x),a+PI/2,y);
export function drawInkWitness(d,s,project,scale,opts){
  const f=fanCue(s);
  const {shape,segment,circle,diamond}=d;
  if(f?.stamp){
    const w=f.r+strokePadding(s.p),a=f.locked?f.angle:direction(f.stamp,f.point)+.235;
    for(const e of f.wings){
      const ang=direction(e,f.point),len=dist(e,f.point),span=(f.locked?1.1:1.76)*(.45+.55*f.progress);
      const paper=[at(e,ang,-.22,-span),at(e,ang,len*.68,-span*.72),at(e,ang,len,0),
        at(e,ang,len*.68,span*.72),at(e,ang,-.22,span)];
      shape(paper.map(q=>project(q,.105)),f.locked?'#853a1d2b':'#e4d5a831','#805a38',1.41);
      for(const side of [-1,1])segment(...project(at(e,ang,0,side*span),.114),
        ...project(f.point,.112),f.locked?'#ffc7a1':'#f8dfae',side===1?1.75:1.1);
    }
    if(f.locked){
      const corners=[[-w,-w],[w,-w],[w,w],[-w,w]].map(([x,y])=>project(at(f.point,a,x,y),.122));
      shape(corners,'#741e1735','#461b16',4.63);
      shape(corners,null,'#ffe9ba',2.37);
      // Keep the boot visible. Corner stitches close on the existing
      // boundary as the impression approaches without growing its area.
      for(const x of [-1,1])for(const y of [-1,1]){
        const t=w*(opts.reduced?.79:.91-.275*f.progress);
        const edge=[[x*w,y*t],[x*w,y*w],[x*t,y*w]].map(([u,v])=>project(at(f.point,a,u,v),.123));
        shape(edge,null,'#ff9563',3.14,false);
      }
    }
  }
  const retained=ferryBeat(s);
  if(retained?.stage==='held'){
    // The slip stays where the heavy strike put it, and vanishes only when
    // the real ink director makes the bridge. No world arrow or extra HUD.
    const {point:q}=retained,a=q.a,alpha=opts.reduced?.62:.62+.28*Math.exp(-2.6*(s.fight.timer-q.at));
    const fold=(x,y,h=.111)=>project(at(q,a,x,y),h);
    const kite=[fold(-.971,-.349),fold(.726,-.303),fold(1.126,.113),fold(.294,.481),fold(-.814,.365)];
    shape(kite,'#ece0b2'+Math.round(alpha*255).toString(16).padStart(2,'0'),'#263f42',2.396);
    shape([fold(-.187,-.328),fold(.726,-.303),fold(1.126,.113),fold(.625,.222,.126)],'#8e8263b8','#564b3b',1.34);
    segment(...fold(-.743,-.167,.124),...fold(.386,.114,.138),'#fff3cfcc',1.74);
    const [x,y]=fold(-.201,-.206,.149);
    diamond(x,y,Math.max(3.2,Math.min(6.2,scale*.15)),'#d09072','#4e3027',1.26);
  }
  const m=inkResidue(s);
  if(m){
    const hard=m.kind==='stamp',a=m.a,n=hard?4:11;
    const tone=hard?'#a64226':m.kind==='bridge'?'#315452':'#102325';
    const wet=Math.min(1,(m.ends-s.fight.timer)*2.21);
    const rim=Array.from({length:n},(_,i)=>{
      const theta=i*PI*2/n;
      return project(at(m,a,(1.38+.15*Math.cos(i*4.91))*Math.cos(theta),
        (.66+.12*Math.sin(i*5.7))*Math.sin(theta)),.072);
    });
    shape(rim,'#f0d4a0c2','#1a2d2f',3.886);
    shape(rim,tone+'9b','#fff1d4',1.62);
    for(let j=0;j<(opts.reduced?3:6);j++){
      const x=(j-2.8)*.247;
      segment(...project(at(m,a,x,-.24),.092),...project(at(m,a,x+.341,.35),.097),'#f8edd594',1.15);
    }
    const wing=hard&&residualWing(s);
    if(wing?.bird){
      const angle=direction(m,wing.bird);
      const point=(u,v)=>project(at(m,angle,u,v),.116);
      shape([point(.65,-.26),point(1.15,0),point(.65,.26)],null,'#18312b',4.63,false);
      shape([point(.65,-.26),point(1.15,0),point(.65,.26)],null,wing.release?'#ffde90':'#a8ffe7',2.41,false);
    }else if(!wing){
      const [x,y]=project(m,.177);
      diamond(x,y-Math.min(18,scale*.67),Math.min(9.3,Math.max(4,scale*.28))*wet,'#edfce0','#14252b',1.71);
    }
  }
}
export function drawInkBoat(d,s,project){
  const q=inkLanding(s);
  if(!q)return;
  const a=-1.08,outline=[[-1.79,0],[-.74,.57],[.93,.42],[1.72,0],[.97,-.52],[-.88,-.61]]
    .map(([x,y])=>project(at(q,a,x,y),.14));
  d.shape(outline,'#eddbadb8','#172d30',3.41);
  d.segment(...project(at(q,a,-1.52,0),.15),...project(at(q,a,1.41,0),.15),'#fff5c7',2.49);
  const [x,y]=project(q,.48);
  d.diamond(x,y,6,'#f8efc8','#355351',1.66);
}

// Textile pleats and furnace porcelain. No second collision state: the
// only inputs are the actual lines, holder, lock and charge from duet.js.
import {ahead,TAU,PI,sin,clamp} from '../land.js';
import {hearthHit} from './duet.js';

const tie='#96ffe6',ivory='#fff3cf',edge='#29171a';

function knot(d,x,y,u,open){
  const {shape,circle,segment}=d;
  d.group(()=>{
    shape([[-17,-7],[-6,-8],[-1,-3],[0,2],[-3,6],[-16,9],[-11,0]],'#b43b30',edge,1.3);
    shape([[17,-7],[6,-8],[1,-3],[0,2],[3,6],[16,9],[11,0]],'#b43b30',edge,1.3);
    circle(0,0,10.4,open?'#6e241f':'#15352e',open?ivory:tie,1.557);
    segment(-5,u===1?0:-2.5,5,u===1?0:-2.5,ivory,2.48);
    if(u===2)segment(-5,2.5,5,2.5,ivory,2.48);
  },x,y);
}

export function revealStage(d,z,point,t,ready,thick){
  const {shape,segment,diamond}=d,len=z.reach,h=z.r;
  if(z.kind==='curtain'){
    const side=z.side;
    const dark=ready?'#c72a245c':'#c33c3137';
    const colour=ready?'#fff09d':t>.782?'#ffd0a3':'#f47655';
    const edgeAt=(u,x)=>point(x*len,side*u*h);
    const outer=x=>edgeAt(1,x),inner=x=>edgeAt(-1,x);
    shape([inner(0),inner(1),outer(1),outer(0)],dark,colour,thick+.363);
    const drop=t*t*1.747;
    for(let j=0;j<14;j++){
      const x=j/14,y=(j+1)/14,at=(x+y)/2;
      const lip=1-drop-.094*sin(j*.911+t*3.16);
      const l=outer(x),r=outer(y),end=edgeAt(lip,at);
      shape([l,r,edgeAt(lip+.061,y),end,edgeAt(lip+.061,x)],
        j%2?'#b9292e62':'#7431445d',null);
      segment(...l,...edgeAt(lip+.061,x),'#f9c5799a',1.12);
      if(!(j%2))diamond(...end,3.22,ivory,edge,.674);
    }
    const little=ready?'#ffffff':'#ffc986';
    for(let j=0;j<5;j++){
      const x=(j+.5)/5;
      segment(...edgeAt(-.752,x-.016),...edgeAt(-.883,x),little,1.59);
      segment(...edgeAt(-.752,x+.016),...edgeAt(-.883,x),little,1.59);
    }
    for(const x of [.264,.736])knot(d,...outer(x),z.beat,ready);
    return true;
  }
  if(z.kind==='shuttle'||z.kind==='firing'){
    const kiln=z.kind==='firing',colour=ready?'#fff3ac':kiln?'#ff9450':'#ff6265';
    shape([point(0,-h),point(len,-h),point(len,h),point(0,h)],ready?'#d7463387':'#cb3d3134',colour,thick);
    const teeth=Math.max(3,Math.floor(len/(kiln?.827:1.25)));
    for(let j=0;j<teeth;j++){
      const x=(j+.5)*len/teeth,lift=(j%2?1:-1);
      shape([point(x-.213,lift*h*.342),point(x+.21,lift*h*.342),point(x+.22*t,-lift*h*.893*t)],
        ready?'#fee090a6':kiln?'#e4643db7':'#de344bb3',colour,1.11);
    }
    segment(...point(0,0),...point(t*len,0),ivory,2.483);
    return true;
  }
  return false;
}

export function kilnMouth(d,s,project,scale){
  const b=s.fight,q=b.furnace;
  if(!q)return;
  const bull=s.enemies.find(e=>e.hp&&e.model==='KilnOx'),a=bull?.attack;
  if(!a||a.id!=='oxrun')return;
  const r=q.r||1.279;
  const edgeAt=(t,k=1)=>project(ahead(q,t,r*k));
  const ring=k=>Array.from({length:33},(_,i)=>edgeAt(TAU*i/32,k));
  const aimed=a.locked?!!a.caught:hearthHit(bull,a.a,a.reach||14.45,q)!=null;
  const locked=aimed&&a.locked,ink=locked?ivory:aimed?tie:'#ffbe64';
  const [x,y]=project(q),size=clamp(scale*.033,.691,1.383);
  const [px,py]=project(s.p,(s.p.z||0)+1.19);
  const covered=Math.hypot(px-x,py-y)<1.191*scale;
  const xx=covered?x+((x<px?-1:1)*scale*1.781):x;
  if(covered)d.segment(x,y,xx,y,ink,2.116);
  if(q.mouth==null)d.shape(ring(1),'#271719cc','#100f17',6.631);
  d.shape(ring(1),null,ink,q.mouth==null?2.266:1.58);
  for(let i=0;q.mouth==null&&i<12;i++){
    const t=i*TAU/12;
    d.shape([edgeAt(t,.932),edgeAt(t+.466,.932),edgeAt(t+.424,.584),edgeAt(t,.588)],
      i%2?'#c68754':'#c16238',ink,.611);
  }
  d.glow(x,y,(q.mouth==null?29:18)*size,locked?'#fef79b9f':'#ef6a364f');
  d.group(()=>{
    for(const side of [-1,1]){
      d.shape([[side*2,1],[side*11,-4],[side*13,-15],[side*7,-8],[side*1,-6]],
        locked?'#fff':aimed?tie:'#b46942',edge,1.539);
      d.segment(side*3,3,side*7,6,ink,1.71);
    }
    d.shape([[-7,-4],[-2,-6],[6,-4],[4,5],[0,10],[-4,5]],'#382d33',ink,1.51);
  },xx,y,0,1,size);
  if(locked){
    const p=project(ahead(a.origin,a.a,a.reach*.662));
    for(const side of [-1,1]){
      const end=project(ahead(ahead(a.origin,a.a,a.reach*.662),a.a+side*PI/2,2.31));
      const dx=end[0]-p[0],dy=end[1]-p[1];
      d.segment(p[0]+.61*dx,p[1]+.61*dy,...end,ivory,2.171);
      for(const i of [-1,1])d.segment(...end,end[0]-.117*dx+i*.1*dy,end[1]-.117*dy-i*.1*dx,ivory,2);
    }
  }
}

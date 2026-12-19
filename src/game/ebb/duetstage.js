// Textile pleats and furnace porcelain. No second collision state: the
// only inputs are the actual lines, holder, lock and charge from duet.js.
import {ahead,TAU,PI,clamp} from '../land.js';
import {hearthHit} from './duet.js';

const tie='#96ffe6',ivory='#fff3cf',edge='#29171a';

// The cloth is already three-dimensional. Draw only its contact hem
// on the floor: a soft outline for the following beat, a solid hem for
// the imminent one. The shuttle closes across the entire seam at once.
export function apronLive(z){
  return ['stageWeight','curtain','wire','shuttle'].includes(z.kind)&&
   !z.cut&&!z.hit&&z.t>=z.wind&&z.t<z.life&&(!z.verbBeat||!!z.verbThrown);
}
function laneFrame(z,point,pad){
  const lo=-pad,hi=z.reach+pad,w=z.r+pad;
  return [point(lo,-w),point(hi,-w),point(hi,w),point(lo,w)];
}
export function paintStageWire(d,z,point,pad){
  if(z.cut||z.t>=z.life)return;
  const cut=z.cuttable&&z.t<z.wind+.159;
  const live=apronLive(z),tone=cut?'#95ead7':'#ffc68c';
  // An evaded wire can still be crossed to pull a panel until .159 s.
  // The reverse also occurs: a spent dash window on a still-live wire.
  if(!z.hit){
    const frame=laneFrame(z,point,pad);
    d.shape(frame,live?'#d4824754':null,live?'#ffe7ab':'#78624f',live?2.15:1.11);
  }
  if(!cut)return;
  const a=point(0,0),b=point(z.reach,0);
  d.segment(...a,...b,'#152d30',4.31);
  d.segment(...a,...b,tone,2.18);
  for(const x of [.2,.8])d.diamond(...point(z.reach*x,0),3.81,'#182f32',tone,1.38);
}

export function revealStage(d,z,point,t,ready,thick,pad=0){
  const {shape,segment}=d,len=z.reach,h=z.r;
  if(z.kind==='curtain'||z.kind==='shuttle'){
    if(z.hit||z.cut||z.t>=z.life)return true;
    const frame=laneFrame(z,point,pad),live=apronLive(z),near=z.wind-z.t<.51;
    const rim=live?'#fff0b7':near?'#ffc78a':'#ba8b65';
    const width=live?2.51:near?1.87:1.12;
    if(near)shape(frame,null,'#291d2b',width+1.95);
    shape(frame,live?'#e8864847':near?'#cc8a5020':null,rim,width);
    if(z.kind==='curtain'){
      const hem=(z.side<0?-1:1)*(h+pad);
      // The same one/two teeth as the left and right mechanical brakes.
      for(const x of [.18,.82])for(const n of z.beat===2?[-.15,.15]:[0]){
        const q=x*len+n;
        segment(...point(q,hem),...point(q,hem*.86),rim,near?3.2:2.13);
      }
    }else{
      const half=(h+pad)*(near?.84:.41);
      for(const x of [.18,.34,.5,.66,.82]){
        segment(...point(x*len-.29,-half),...point(x*len+.29,half),rim,width);
        segment(...point(x*len-.29,half),...point(x*len+.29,-half),rim,width);
      }
    }
    return true;
  }
  if(z.kind==='firing'){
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

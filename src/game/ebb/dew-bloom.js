import {areas,dist,direction,ahead,nearestSafe,PI,TAU} from '../land.js';

// One stable plan: both centers painted during the duet are the centers that
// damage. Paired gestures are not exposures and never become lock targets.
const primary={step:1,r:1.51,wind:.522,hold:1.598,power:21};
const later={step:2,r:1.11,wind:.938,hold:.723,power:16};
const firstBud=(s,p)=>nearestSafe(s.id,p,.75);
const gate=2.18;
export const acceptsDew=(goal,bud)=>dist(goal,bud)<gate;

// A redirected bud can be queued while the previous pair is already
// fixed. Preview the future receiver without moving those locked flowers.
export function dewTransfer(s,q,goal){
 if(!q?.pending||q.opening||!goal)return null;
 const first=firstBud(s,q.pending);
 return {first,goal,r:gate,inside:acceptsDew(goal,first),
  queued:!!q.scene?.front&&dist(q.scene.front,q.pending)>=1e-6};
}

export function dewPair(s,cast,borrowed){
  const first=firstBud(s,cast.front||borrowed||cast.foot);
  const angle=direction(cast.source,first);
  const second=nearestSafe(s.id,ahead(first,angle+PI*.5,cast.at%2<1?3.49:-3.49),.71);
  const petals=[{...first,...primary,a:angle}];
  if(dist(first,second)>2.99&&dist(areas[s.id],second)<8.5)petals.push({...second,...later,a:angle});
  return petals;
}

export function dewFlowerSight(d,p,proj,t,phase,pad=0){
  if(p.cut||p.hit||p.t>=p.life)return;
  const future=phase==='seed',hot=phase==='open',step=p.step??(p.wind<.8?1:2);
  const mark=(a,r,h=.079)=>proj(ahead(p,a,r),h);
  const rim=Array.from({length:40},(_,i)=>mark(i*TAU/40,p.r+pad));
  const outline=hot?'#fff0ac':future?'#e9e5c3':'#ffd6a2';
  d.shape(rim,hot?'#b64e4c85':future?'#22576032':'#b6716037','#242a38d7',hot?5:3.4);
  if(step===1||hot)d.shape(rim,null,outline,hot?2.6:1.7);
  else for(let i=0;i<40;i+=5)d.shape(rim.slice(i,i+4),null,outline,1.79,false);
  // A clean perimeter is the danger; stamped leaves stay comfortably inside
  // it. The later seed has two veins rather than relying on purple vs orange.
  const open=hot?.919:future?.356+.242*t:.598+.321*t;
  for(let i=0;i<5;i++){
    const a=p.a+i*TAU/5;
    const r=open*p.r;
    const petals=[mark(a,.194*p.r),mark(a-.33,r*.617),mark(a-.298,r*.829),mark(a-.123,r),
      mark(a,r*.92),mark(a+.124,r),mark(a+.369,r*.794),mark(a+.427,r*.542)];
    d.shape(petals,hot?'#db827ba3':future?'#c1d6a65e':'#d3ab887a',hot?'#fff5c9c7':'#f7e7b8ad',1.08);
    if(!future)d.segment(...mark(a,.20*p.r),...mark(a+.056,r*.827),hot?'#fff3aaaf':'#f6d68aba',1.08);
  }
  const a=p.a+PI/2;
  for(let k=0;k<step;k++){
    const q=step===1?p:ahead(p,a,(k-.5)*p.r*.43);
    d.diamond(...proj(q,.102),hot?3.6:3.0,'#f7edc8','#542940',1.32);
  }
  if(!future&&!hot)d.shape(Array.from({length:1+Math.ceil(t*22)},(_,i)=>
    mark(p.a+TAU*i/22,p.r*.92)),null,'#ffebc9',1.24,false);
}

// Mark the part of the catch radius facing the first bud. A notch behind
// the shutter would read as a stray stroke below the whole confrontation.
export function dewAim(d,proj,reply){
 const {goal,first,r,inside}=reply;
 const angle=direction(goal,first);
 const ink=inside?'#ffe2a6':'#efe0ca';
 const arc=Array.from({length:11},(_,i)=>proj(ahead(goal,angle+(i-5)*.053,r),.113));
 d.shape(arc,null,'#192826ed',4.35,false);
 d.shape(arc,null,ink,1.78,false);
 const [x,y]=proj(first,.158);
 if(inside)d.diamond(x,y,7.81,ink,'#261a15',2.04);
 else{
  for(const k of [-1,1]){
   d.segment(x-5.98,y+k*5.98,x+5.98,y-k*5.98,'#22252d',4.99);
   d.segment(x-5.98,y+k*5.98,x+5.98,y-k*5.98,ink,2.23);
  }
 }
}

export function dewStem(d,proj,trace,progress){
 const [from,to]=trace,n=direction(from,to),r=dist(from,to);
 if(r<.01)return;
 const lens=(u,v=0)=>proj(ahead(ahead(from,n,u*r),n+PI*.5,v),.104);
 const pieces=Math.max(5,Math.ceil(r/.52));
 for(let k=0;k<pieces;k++){
  const a=k/pieces,b=(k+.864)/pieces,t=(a+b)*.5;
  const stem=[lens(a),lens(b)];
  d.shape(stem,null,'#16332fc9',4.84,false);
  d.shape(stem,null,t<progress?'#ddffd9':'#83c6a9',1.84,false);
  if(k%3!==1)continue;
  const side=k%2?1:-1;
  d.shape([lens(a),lens(t,.18*side),lens(b,.249*side),lens(t,.013*side)],
   '#93c49f','#ddefbb',.784);
 }
}

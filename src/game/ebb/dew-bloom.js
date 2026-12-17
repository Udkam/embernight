import {areas,dist,direction,ahead,nearestSafe,PI,TAU} from '../land.js';

// One stable plan: both centers painted during the duet are the centers that
// damage. Paired gestures are not exposures and never become lock targets.
const primary={step:1,r:1.51,wind:.522,hold:1.598,power:21};
const later={step:2,r:1.11,wind:.938,hold:.723,power:16};

export function dewPair(s,cast,borrowed){
  const first=nearestSafe(s.id,cast.front||borrowed||cast.foot,.75);
  const angle=direction(cast.source,first);
  const second=nearestSafe(s.id,ahead(first,angle+PI*.5,cast.at%2<1?3.49:-3.49),.71);
  const petals=[{...first,...primary,a:angle}];
  if(dist(first,second)>2.99&&dist(areas[s.id],second)<8.5)petals.push({...second,...later,a:angle});
  return petals;
}

export function dewFlowerSight(d,p,proj,t,phase){
  const future=phase==='seed',hot=phase==='open',step=p.step??(p.wind<.8?1:2);
  const mark=(a,r,h=.079)=>proj(ahead(p,a,r),h);
  const rim=Array.from({length:40},(_,i)=>mark(i*TAU/40,p.r));
  const outline=hot?'#fff0ac':future?'#e9e5c3':'#ffd6a2';
  d.shape(rim,hot?'#b64e4c85':future?'#22576032':'#b6716037','#242a38d7',hot?5:3.4);
  if(step===1||hot)d.shape(rim,null,outline,hot?2.6:1.7);
  else for(let i=0;i<40;i+=5)d.shape(rim.slice(i,i+4),null,outline,1.79,false);
  // A clean perimeter is the danger; stamped leaves stay comfortably inside
  // it. The later seed has two veins rather than relying on purple vs orange.
  const open=hot?.94:future?.44+.19*t:.47+.39*t;
  for(let i=0;i<5;i++){
    const a=p.a+i*TAU/5;
    const petals=[mark(a,.23*p.r),mark(a-.31,open*.73*p.r),mark(a,open*p.r),mark(a+.31,open*.73*p.r)];
    d.shape(petals,hot?'#db827b97':future?'#c1d6a65e':'#d3ab887a',hot?'#fff5c997':'#f7e7b8a0',1.08);
  }
  const a=p.a+PI/2;
  for(let k=0;k<step;k++){
    const q=step===1?p:ahead(p,a,(k-.5)*p.r*.43);
    d.diamond(...proj(q,.102),hot?3.6:3.0,'#f7edc8','#542940',1.32);
  }
  if(!future&&!hot)d.shape(Array.from({length:1+Math.ceil(t*22)},(_,i)=>
    mark(p.a+TAU*i/22,p.r*.92)),null,'#ffebc9',1.24,false);
}

import {TAU,cos,sin} from '../land.js';

export function foremostSteam(layers){
 let first=null;
 for(const z of layers){
  if(z.kind!=='steam'||z.shape!=='saucer'||z.cut||z.hit||z.t>=z.life||z.t<z.veiled)continue;
  if(!first||z.wind-z.t<first.wind-first.t)first=z;
 }
 return first;
}

// The kettle stamp washes the whole court outside the existing safe circles.
// The paper remains readable: hatching stays faint, and the leaf silhouette
// never changes which side of the true circular rim will take damage.
export function drawWellSteam(d,z,at,hull,lead,ready,t){
 if(z.kind!=='steam'||z.shape!=='saucer')return false;
 if(z.hit)return true;
 const {c,shape,segment,text}=d;
 function trace(points){
  c.moveTo(...points[0]);for(const q of points.slice(1))c.lineTo(...q);c.closePath();
 }
 const leaf=({u,v,r},k=1)=>Array.from({length:48},(_,j)=>{
  const a=j*TAU/48;return at(u+k*r*cos(a),v+k*r*sin(a));
 });
 if(lead){
  c.save();c.beginPath();trace(hull);c.clip();
  for(const q of z.leaves){
   // Clip each hole separately. Overlapping safe leaves are a union, not
   // an even-odd parity patch that accidentally paints their overlap hot.
   c.beginPath();trace(hull);trace(leaf(q));c.clip('evenodd');
  }
  shape(hull,ready?'#bf624336':'#934c321f',null);
  c.beginPath();
  for(let y=-18;y<=18;y+=2.35)for(let x=-18;x<=18;x+=2.7){
   const u=x+(Math.round(y*1.7)&1)*.925;
   c.moveTo(...at(u-.48,y+.45));c.lineTo(...at(u-.17,y+.11));
   c.lineTo(...at(u+.14,y+.16));c.lineTo(...at(u+.60,y-.25));
  }
  c.strokeStyle=ready?'#efb17b80':'#e6a98049';c.lineWidth=ready?1.80:1.08;c.lineCap='round';c.stroke();
  c.restore();
 }
 for(const q of z.leaves){
  const {u,v,r}=q,rim=leaf(q),centre=at(u,v);
  const mark=(a,b)=>at(u+a*r,v+b*r);
  if(!lead){
   // The next beat can be seen without mistaking it for today's shelter.
   for(let j=0;j<48;j+=6)shape(rim.slice(j,j+4),null,'#e4cd9cbd',2.18,false);
   text('候叶',...centre,13.1,'#e5cd9f','center','serif',680,54,2.26);
   continue;
  }
  shape(rim,'#276e5e22','#192b2d',5.73);
  shape(rim,null,ready?'#d8f7be':'#bfe7c2',ready?3.45:2.59);
  const vein=(i,k)=>{
   const t=i/18,bulge=.35*sin(t*Math.PI)**.86*(1.07-.18*t);
   return mark(-.56+1.19*t,.23-.41*t+k*bulge);
  };
  const shoot=[...Array.from({length:19},(_,i)=>vein(i,-1)),...Array.from({length:19},(_,i)=>vein(18-i,1))];
  shape(shoot,'#243d2d63','#e1f0b9',ready?2.17:1.81);
  segment(...mark(-.67,.35),...mark(.48,-.22),'#f2f6d5',2.15);
  for(const [x,y] of [[-.31,-.23],[.02,-.28],[.25,.21]])
   segment(...mark(x,y),...mark(x*.64,-x*.43+.04),'#c7e2a9b4',1.49);
  if(t>.79)shape(leaf(q,.936),null,'#ecfac6a7',1.22);
 }
 return true;
}

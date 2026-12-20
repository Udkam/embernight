import {carpentry,frame,interp} from './festival-joinery.js';
import {windows} from './floe-street.js';

const {hypot,sin,cos}=Math;
const inlets=[[0,0,.214],[0,.812,1],[1,0,1],[2,0,.136],[2,.836,1],[3,0,1],[4,0,.279],
 [6,.339,1],[7,.422,1],[8,0,1]];

// The ice breaks across the old survey. Its small tongues continue a
// little way over the flat cover, while the standing faces stay outside
// the walk. Each empty span is the full opening of one road or ferry.
export function pressureRidges(b,o){
 const {face}=carpentry(b);
 for(const [i,from,to] of inlets){
  const a=o.edge[i],d=o.edge[(i+1)%o.edge.length];
  const length=hypot(d[0]-a[0],d[1]-a[1]);
  const nx=(d[1]-a[1])/length,nz=(a[0]-d[0])/length;
  const n=Math.max(2,Math.ceil((to-from)*length/1.819));
  const layer=k=>{
   const t=from+(to-from)*k/n,p=interp(a,d,t);
   const flank=(w,y,tangent=0)=>[p[0]+nx*w-nz*tangent,y,p[1]+nz*w+nx*tangent];
   const tooth=.5+.5*cos(4.728*k+.41*i),cut=.5+.5*sin(1.61*k-.87*i);
   const outer=i===7||i===8||i===6;
   const lip=.28+.78*cut+tooth*.55;
   const end=k===n||!k;
   const h=end?-.063:outer?.171*cut:.128+.391*cut;
   return [flank(end?-.109:-.14-1.56*tooth,.006+.004*tooth),
    flank(.023,-.008),flank(.322+.213*cut,h-.237),flank(lip,h),
    flank(lip+.49+.377*cut,h-.088,.241*tooth),flank(lip+.923,-.789+tooth*.432,.417),
    flank(lip+1.706+cut*.887,-.921+.238*cut),flank(lip+3.24,-1.378)];
  };
  let p=layer(0);
  for(let k=1;k<=n;k++){
   const q=layer(k);
   for(let j=0;j<7;j++){
    const shade=.938+.115*sin(k*7+i);
    const tone=['3d595c','385757','5b7777','748b88','3b5455','29434a','182e33'][j];
    face([p[j],q[j],q[j+1],p[j+1]],tone,0,shade);
   }
   if(k===2||k===n-1){
    const start=interp(p[0],p[1],.446),point=interp(q[0],q[1],.81);
    start[1]=point[1]=.011;
    face([start,point,interp(q[1],p[1],.63)],'758786');
   }
   p=q;
  }
 }
}

// The first roof in the sunken street rises out of the northern fracture.
// The cap, two courses of broken tiles and the hanging rafters share the
// submerged eave's axis. No detached lamp or post stands on the crest.
export function upperGable(b){
 const {face,beam}=carpentry(b);
 const [u,v,a]=windows[1];
 const p=frame(u,0,v,a),wood='50362a',copper='91633a';
 const roof=(x,s)=>{
  const h=.48+(x-4.48)*.57+.071*(x-6.81)**2;
  return p(x,h+(1-Math.abs(s))*1.324,-3.837+s*2.114);
 };
 for(let i=0;i<12;i++){
  const x=4.51+i*.411,u=x+.411;
  for(const side of [-1,1]){
   const drop=side*(i===2?.54:i===0?.673:i===11?.796:1);
   const a=roof(x,0),d=roof(u,0),e=roof(u,drop),f=roof(x,drop);
   face([a,d,e,f],side>0?'2b4344':'3e5153');
   beam(a,f,.083,.106,i%3===0?'556c69':'515d56');
   beam(f,e,.193,.263,wood);
   if(side<0||i===7||i===8||i===4||i===1) {
    const snow=(r,t)=>{const q=interp(r,t,.839);q[1]+=.072;return q;};
    face([snow(f,a),snow(e,d),snow(d,e),snow(a,f)],side<0?'73908e':'5e7872');
   }
   if(side>0){
    const low=(q,h)=>[q[0],q[1]-h,q[2]];
    face([low(f,.019),low(e,.019),low(e,4.11),low(f,4.11)],'242f2e');
    beam(low(f,.137),low(e,.137),.251,.138,copper);
   }
  }
 }
 for(const [a,d] of [[4.15,5.217],[5.549,8.377],[8.377,9.82]])beam(roof(a,0),roof(d,0),.363,.249,'765438');
 const end=9.39;
 face([roof(end,0),roof(end,-1),p(end,-.89,-5.83),p(end,-.89,-1.78),roof(end,1)],'333631');
 beam(p(5.687,-.54,-1.579),p(8.932,2.39,-1.642),.173,.321,'785338');
 beam(p(6.26,.383,-1.593),p(9.421,1.227,-1.57),.158,.25,'6d503b');
 beam(p(8.718,2.41,-1.576),p(9.421,-.657,-1.57),.258,.29,'493a2b');
 beam(p(4.189,-.341,-2.642),p(5.359,1.212,-3.487),.29,.234,'68482c');
 beam(p(4.16,.42,-2.874),p(4.812,.653,-2.811),.23,.127,'a0744e');
}

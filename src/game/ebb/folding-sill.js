import {areas,inside} from '../land.js';
import {carpentry} from './festival-joinery.js';

const {sin,cos,hypot,ceil}=Math;
const named={ArcadeToEpicycle:'spring',ClappersToUmbra:'keys'};
export const hingedSill=way=>named[way.slug];
const meters=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]);

// Walks enter each bank by several metres. A post belongs on the
// exposed span only. At a turn the course fans out at the true join.
export function exposedFlight(way){
 const [a,h,b]=way.points;
 const width=way.width*.5,total=meters(a,h)+meters(h,b),bend=meters(a,h);
 const arm=(p,q,d)=>[(q[0]-p[0])/d,(q[1]-p[1])/d];
 const [u,v]=arm(a,h,bend),[j,k]=arm(h,b,total-bend);
 const low=areas[way.street],high=areas[way.end];
 // The two parallel offsets meet on the angle bisector. Spread that
 // correction over several treads so neither inside edge doubles back.
 const tangent=(u*k-v*j)/(1+u*j+v*k);
 const at=(r,side)=>{
  const d=r-bend,c=d<0?u:j,s=d<0?v:k;
  // The collision sweep has a round outer corner, not the spike
  // made by extending both straight sides. Pull in the outer toe.
  if(side*tangent<0)side*=1-(1-1/hypot(1,tangent))*Math.max(0,1-Math.abs(d)/.853);
  const reach=d+(d<0?-1:1)*side*tangent*Math.max(0,1-Math.abs(d)/2.13);
  return [h[0]+reach*c-s*side,h[1]+reach*s+c*side];
 };
 const free=([x,y])=>!inside(low,{x,y})&&!inside(high,{x,y});
 const rungs=[];
 const n=ceil(total/.109);
 for(let i=0;i<=n;i++){
  const r=i*total/n;
  if([-1,-.5,0,.5,1].some(s=>free(at(r,s*width))))rungs.push(r);
 }
 return {at,bend,width,free,lo:Math.max(0,rungs[0]-.39),hi:Math.min(total,rungs.at(-1)+.39)};
}

export function springSill(way,batch,light){
 const type=hingedSill(way),key=type==='keys';
 const b=batch(),m=light.material();
 m.uniforms.printGain={value:0};m.uniforms.bakedClay={value:.21};
 const {at,bend,width:w,free,lo,hi}=exposedFlight(way);
 const {face,beam}=carpentry(b);
 const oak=key?['875739','935f46','85604b','765443']:['4b545b','444954','595851','4f514f'];
 // Exposed endgrain and brass straps for the concertina joint. Both
 // landings bear on an uninterrupted dark board below the key slots.
 const p=(u,v,h)=>{const [x,z]=at(u,v);return [x,h,z];};
 const lane=(a,z,c,d,y,ink)=>face([p(a,c,y),p(a,d,y),p(z,d,y),p(z,c,y)],ink);
 const walks=[lo,...(bend>lo&&bend<hi?[bend]:[]),hi];
 for(let leg=1;leg<walks.length;leg++){
  const a=walks[leg-1],z=walks[leg];
  const n=ceil((z-a)/(key?.497:.781));
  lane(a,z,-w,w,-.164,'282330');
  for(let i=0;i<n;i++){
   const begin=a+i*(z-a)/n,end=a+(i+1)*(z-a)/n-.031;
   const g=i+leg*19;
   const tone=oak[g%4];
   lane(begin,end,-w,w,-.039,tone);
   lane(begin,begin+.046,-w,w,-.024,key?'a57351':'867053');
   if(key){
    for(const s of [-1,1]){
     lane(begin+.051,end-.051,.726*s,.83*s,-.029,i%2?'a66c42':'aa815a');
     lane(begin+.066,end-.041,1.53*s,1.671*s,-.024,'4a3831');
    }
   }else{
    const u=(begin+end)/2;
    for(let j=0;j<5;j++){
     const z=-1.611+j*.673;
     lane(u+.172*sin(g+j),u+.172*sin(g+j)+.026,z,z+.303+.154*cos(g+j),-.023,'383739');
    }
   }
  }
  for(const s of [-1,1]){
   const border=s*w;
   const span=(u,v,h)=>p(u,border+v*s,h);
   face([span(a,0,-.049),span(z,0,-.049),span(z,0,-1.57),span(a,0,-1.57)],key?'54382f':'353b40');
   beam(span(a,-.071,-.121),span(z,-.071,-.121),.186,.214,'886441');
   beam(span(a,-.291,-.028),span(z,-.291,-.028),.052,.033,'bc8c54');
   // End the raised work one palm before the bank. Nothing bright
   // projects through the lacquer, shutters or the drowned street.
   const n=ceil((z-a)/.652);
   for(let i=0;i<n;i++){
    const u=a+i*(z-a)/n,v=a+(i+1)*(z-a)/n;
    if(![u,(u+v)/2,v].every(t=>free(at(t,border))&&free(at(t,border-.187*s))))continue;
    const upper=key?.183:s<0?.213:.427;
    beam(span(u,0,upper),span(v,0,upper),.156,.103,'90623f');
    if(i%3===1||i===0||i===n-1)
      beam(span(u,0,upper),span(v,.011,-.316),.093,.117,'b07849');
    beam(span(u,.046,-.387),span(v,.031,-.38),.096,.097,'6b5740');
   }
  }
 }
 const obj=b.bake(m);obj.name=key?'KeyboardSill':'WingSill';return obj;
}

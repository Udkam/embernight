import {mark} from './morning-vale-relief.js';
import {carpentry,frame} from './festival-joinery.js';
import {ebbEstuarySurface as water} from './depth.js';

const {sin,cos,round}=Math;
const slate=['21435c','255066','32596d','244a61','2c5068','214456','335267'];

// Tile pans, their raised seams and the short round ends all follow the
// same concave slope. The four hips and the ridge turn up independently.
function tiledRoof(b,at,width,depth,h,rise,hip){
 const {face,beam}=carpentry(b);
 const tiles=round(width*2/.245),ridge=width-hip;
 const level=(u,t)=>h+rise*(1-t)**1.91+.074*u*u+
  (.143+.239*t)*u**8+.126*t**7;
 const edge=(u,t,side,lift=0)=>at((ridge+hip*t)*u,level(u,t)+lift,side*depth*t);
 const strips=[0,.22,.51,.808,1];
 for(const sign of [-1,1]){
  // The hidden back plane needs only enough seams to preserve its outline.
  const bays=sign>0?tiles:round(tiles*.543);
  for(let k=0;k<bays;k++){
   const u=k*2/bays-1,v=(k+1)*2/bays-1;
   const glazed=slate[(3*k+(sign<0?2:0))%7];
   const tile=(x,t,lift)=>edge(x,t,sign,lift);
   const pan=(x,t)=>mark(b,tile(x,t),4,(x+1)*bays*.5,t*(width>3.5?9.17:7.17),width);
   for(let i=1;i<strips.length;i++){
    const a=strips[i-1],c=strips[i];
    face([pan(u,a),pan(v,a),pan(v,c),pan(u,c)],glazed,0,.824+.026*i+.089*cos(k*3.18+i*2.17));
    // A cylindrical roll lights up on one side and shadows its neighbour.
    if(sign>0){
     const lip=(x,t)=>tile(x,t,.008),peak=t=>tile(u+.014/width,t,.042+.009*sin(22*t+k*2.1));
     face([lip(u-.022/width,a),lip(u-.022/width,c),peak(c),peak(a)],i%2?'49717a':'4a6d76');
     face([peak(a),peak(c),lip(u+.052/width,c),lip(u+.052/width,a)],'192e3f');
     if(i===4){
      const corner=(f,z)=>at(width*(u+(v-u)*f),level(u+(v-u)*f,1)+z,depth+.034);
      face([corner(.162,-.042),corner(.473,-.136),corner(.834,-.048),corner(.474,-.082)],k%4?'99845c':'bc9b5d');
      face([corner(.164,-.039),corner(.472,-.091),corner(.833,-.045),corner(.485,-.028)],'384652');
     }
    }
   }
   face([tile(u,1,-.146),tile(v,1,-.146),tile(v,1),tile(u,1)],'263842');
   if(sign<0)continue;
   const end=(x,y,z=.018)=>at(width*u+x,level(u,1)+y,depth+z);
   face([end(-.07,0),end(0,.066),end(.077,0),end(.046,-.079),end(-.048,-.069)],k%3?'8c865c':'b79657');
   face([end(-.039,-.018,.021),end(.011,.028,.021),end(.041,-.039,.021),end(-.01,-.055,.021)],'294351');
   face([tile(u,1,-.172),tile(v,1,-.172),tile(v,1,-.14),tile(u,1,-.14)],'ca9351');
  }
  // Sloping hip faces meet the end of the ridge. On the small pavilion
  // the hip is long enough to see an entire second fan of tiles.
  for(let i=1;i<strips.length;i++){
   const a=strips[i-1],c=strips[i];
   const wing=(v,t,lift=0)=>at(sign*(ridge+hip*t),level(1,t)-.374*(1-v*v)*t+lift,v*depth*t);
   for(let j=0;j<8;j++){
    const l=j/4-1,r=l+.25;
    const plate=(u,t)=>mark(b,wing(u,t),4,(u+1)*5,t*7.37,width);
    const far=plate(l,a);
    face(i===1?[far,plate(l,c),plate(r,c)]:[far,plate(l,c),plate(r,c),plate(r,a)],slate[(j+1)%7]);
    if(i>1&&j>0)face([wing(l,a,.012),wing(l,c,.012),wing(l+.031,c,.047),wing(l+.031,a,.047)],'507678');
   }
   for(const side of [-1,1]){
    const rib=(t,y=0)=>edge(sign,t,side,y);
    const ledge=(t,y)=>{const p=rib(t,y);p[0]+=.081*sign;return p;};
    face([rib(a,-.21),rib(c,-.21),rib(c),rib(a)],'633c2a');
    face([rib(a),rib(c),ledge(c,.117),ledge(a,.117)],'527679');
    face([ledge(a,-.017),ledge(c,-.017),ledge(c,.117),ledge(a,.117)],'2a4248');
   }
  }
  const horn=(t,y)=>at(sign*ridge*(1+.047*t),level(1,0)+y,0);
  beam(horn(0,-.017),horn(1,.251),.121,.074,'907340');
 }
 for(let i=0;i<8;i++){
  const a=i/4-1,c=a+.25;
  const ridgeAt=(u,y,v)=>at(u*ridge,level(u,0)+y,v);
  face([ridgeAt(a,0,.153),ridgeAt(c,0,.153),ridgeAt(c,.178,.089),ridgeAt(a,.178,.089)],'25414e');
  face([ridgeAt(a,.178,.089),ridgeAt(c,.178,.089),ridgeAt(c,.178,-.091),ridgeAt(a,.178,-.091)],'819381');
  face([ridgeAt(a,.107,.119),ridgeAt(c,.107,.119),ridgeAt(c,.14,.111),ridgeAt(a,.14,.111)],'d3a558');
 }
}

function grains(b,at,x,z,y,count){
 const {face}=carpentry(b);
 for(let i=0;i<count;i++){
  const u=x+i*.304,v=z-.04*sin(i),length=.53+.34*sin(i*2.34)**2;
  const peg=at(u,y,v-.021),tie=at(u+.056,y-.28,v);
  face([peg,at(u+.044,y,v),tie],'b38144');
  for(let k=-3;k<=3;k++){
   const a=u+.049*k+.033,l=y-length+.073*cos(i+k),drift=.092*sin(k*1.71);
   face([tie,at(a-.073,l+.092,v+drift),at(a,l-.124,v+drift),at(a+.039,l+.108,v+drift)],
    ['b97b30','deb153','9f6035','edbd69'][Math.abs(k)]);
  }
  face([at(u-.073,y-.37,v+.046),at(u+.136,y-.37,v+.046),
   at(u+.089,y-.313,v+.048),at(u-.049,y-.313,v+.048)],'733628');
 }
}
function tray(b,at,r){
 const {face,lathe}=carpentry(b);
 lathe(at,[[0,r*.83],[.12,r,'92603e'],[.164,r,'cea967'],[.172,r*.91,'734323']],10);
 for(let i=0;i<16;i++){
  const a=i*2.4,u=cos(a)*r*.19*Math.sqrt(i),v=sin(a)*r*.19*Math.sqrt(i);
  face([at(u-.049,.175,v),at(u,.237,v+.125),at(u+.09,.179,v),at(u,.17,v-.095)],i%3?'b14921':'de9841');
 }
}

// Three plans, from the enclosed upper storehouse to a water pavilion.
// Use solid posts at the silhouettes and small boards for interior joinery.
export function shed(b,high,loft=false){
 const {face,beam}=carpentry(b);
 const base=loft?2.24:high?1.38:.24;
 const at=loft?frame(214.37,base,-139.47,-.376):
  high?frame(220.54,base,-103.97,-.188):frame(244.95,base,-100.82,.191);
 const e=loft?3.77:high?1.948:2.47,d=loft?1.47:high?1.06:1.43,h=loft?2.782:high?2.41:2.23;
 const floor=water-base-.28;
 const panel=(l,r,a,c,v,tone)=>face([at(l,a,v),at(r,a,v),at(r,c,v),at(l,c,v)],tone);
 const rail=(l,r,y,v,w,tone)=>{
  panel(l,r,y-w,y,v+w*.42,tone);
  face([at(l,y,v-w*.5),at(r,y,v-w*.5),at(r,y,v+w*.42),at(l,y,v+w*.42)],tone,0,1.29);
 };
 const post=(x,v,low,top,w,tone)=>{
  panel(x-w,x+w,low,top,v+w,tone);
  for(const s of [-1,1]){
   const u=x+s*w;
   face([at(u,low,v-w),at(u,top,v-w),at(u,top,v+w),at(u,low,v+w)],tone,0,.71);
  }
 };
 const roofWidth=e+(high?.614:.769),roofDepth=d+(high?.62:.751);
 tiledRoof(b,at,roofWidth,roofDepth,h,loft?1.46:high?1.174:1.397,loft?.77:high?.477:1.818);
 for(const sign of [-1,1]){
  const v=sign*d;
  rail(-e-.351,e+.351,h-.129,v,.218,'583328');
  rail(-e-.247,e+.247,h-.232,v+.053,.048,'a26032');
  rail(-e-.248,e+.248,.003,v+.18,.21,'634432');
  for(const x of loft?[-e,-1.963,-.472,1.97,e]:high?[-e,.13,e]:[-e,e]){
   post(x,v,floor,h+.049,.095,'833e2a');
   post(x,v,-.039,.226,.128,'544738');
   post(x,v,.236,.287,.113,'b1864e');
   post(x,v,h-.513,h-.358,.147,'a96634');
   for(const side of [-1,1]){
    const u=x+side*.337;
    const reach=x+side*.146;
    face([at(x,h-.761,v+.043),at(reach,h-.53,v+.043),at(u,h-.392,v+.043),
      at(u,h-.3,v+.045),at(x,h-.32,v+.045)],side<0?'783728':'a85b31');
   }
   const end=at(x,h-.18,v+sign*.524);
   beam(at(x,h-.18,v),end,.13,.136,'74452a');
   if(sign>0)panel(x-.074,x+.074,h-.255,h-.112,v+.534,'c28d48');
  }
  beam(at(sign*e,-.13,-d-.241),at(sign*e,-.13,d+.25),.187,.248,'654131');
  beam(at(sign*e,h-.136,-d-.41),at(sign*e,h-.136,d+.41),.221,.231,'70412a');
 }
 // Short exposed rafters emerge under the eaves. Three different lengths
 // follow the turning corner rather than extending through the ridge.
 const rafters=round(e*4.5);
 for(let i=0;i<=rafters;i++){
  const u=(i/rafters*2-1)*e,drop=h-.061+.16*(u/e)**6;
  const left=at(u-.045,drop-.067,d+.521);
  face([at(u-.045,h-.063,d+.103),at(u+.043,h-.063,d+.103),
   at(u+.043,drop,d+.518),at(u-.045,drop,d+.518)],'53342c');
  face([left,at(u+.043,drop-.067,d+.521),at(u+.043,drop,d+.519),at(u-.045,drop,d+.519)],'b77f45');
 }
 const lip=d+.32;
 for(let i=0;i<12;i++){
  const z=-d-.24+(2*d+.56)*i/12,v=z+(2*d+.56)/12-.015;
  face([at(-e-.24,0,z),at(e+.24,0,z),at(e+.24,0,v),at(-e-.24,0,v)],i%4?'aa7545':'875137');
 }
 rail(-e-.26,e+.26,0,lip,.121,'9e7042');
 // Uneven stone courses make a retaining wall at the upper terraces.
 if(high){
  const blocks=loft?11:6;
  for(let i=0;i<blocks;i++){
   const l=(i*2/blocks-1)*e,r=l+e*2/blocks-.013,v=d+.021+.079*cos(i);
   panel(l,r,floor,-.07,v,i%2?'435c54':'50645a');
   for(let j=1;j<5;j++){
    const y=-.13-j*.369+.041*cos(i+j);
    panel(l+.02,r-.02,y,y+.052,v+.011,j%3?'2c4e4e':'7c8959');
   }
   if(i%3===1)beam(at(l+.04,-.13,v+.133),at(l+.04,floor,v+.186),.178,.207,'614535');
  }
  panel(-e,e,.01,h-.28,-d+.06,'332726');
  for(const s of [-1,1]){
   const x=e*s;
   face([at(x,0,-d),at(x,h,-d),at(x,h,d-.42),at(x,0,d-.42)],'633c30');
   const l=s<0?-e:.51*e,r=s<0?-.54*e:e,v=d-.55;
   panel(l,r,.015,h-.242,v-.02,'352723');
   for(let i=0;i<6;i++){
    const x=l+(r-l)*i/6;
    panel(x,x+(r-l)*.136,.076,.794,v,i%2?'78422e':'895337');
    panel(x+.024,x+.074,.799,h-.3,v+.017,'b07a43');
   }
   for(let i=0;i<5;i++)rail(l,r,.854+i*.283,v+.061,.048,'96613e');
  }
  const beamZ=d-.026;
  rail(-e,e,h-.407,beamZ,.086,'54322a');
  grains(b,at,-e+.227,beamZ+.133,h-.398,loft?6:4);
  grains(b,at,e-.824,beamZ+.14,h-.398,loft?3:2);
  if(loft){
   // A partly lifted bamboo blind marks the west store. Leave the central
   // drying bay in deep shadow, with the rice catching light at its edge.
   for(let j=0;j<13;j++)panel(.062,1.82,.55+j*.107,.641+j*.107,d-.196,j%2?'bb9658':'aa7343');
   for(const x of [.16,1.56])panel(x,x+.048,.55,2.021,d-.173,'593927');
   rail(-1.872,-.564,.478,d-.209,.081,'9b6139');
   tray(b,frame(...at(-1.25,.48,d-.21)),.527);
   return;
  }
  const z=d-.14;
  rail(-1.734,-.24,.616,z,.114,'8d5734');
  for(const x of [-1.55,-.462])post(x,z,.02,.539,.067,'78452c');
  tray(b,frame(...at(-.939,.625,z)),.514);
  return at(1.454,.035,d-.028);
 }
 // Low water pavilion. The far side is visible through the three empty
 // bays. A folded reed mat and a lone jar take the place of drying racks.
 for(const v of [-d,d]){
  const side=v<0?1:-1;
  const l=side>0?-e:-.73,r=e;
  for(let i=0;i<=10;i++){
   const x=l+(r-l)*i/10;
   post(x,v,0,.698,.037,'82442d');
  }
  rail(l,r,.707,v,.102,'ac6740');
  rail(l,r,.303,v,.064,'6c3d29');
 }
 for(const side of [-1,1]){
  const x=e*side;
  for(const y of [.342,.701])beam(at(x,y,-d),at(x,y,d),.129,.082,'8d492c');
  const u=side*(e-1.18);
  beam(at(x,-1.18,d),at(u,-.22,d),.117,.133,'634534');
 }
 const x=-.971;
 for(let k=0;k<11;k++){
  const z=-.816+k*.108;
  face([at(x,.017,z),at(x+1.65,.017,z),at(x+1.65,.017,z+.102),at(x,.017,z+.102)],k%2?'9c7639':'c39448');
 }
 return at(-1.796,.028,.612);
}

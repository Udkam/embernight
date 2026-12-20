import {carpentry} from './festival-joinery.js';

const {max,min,cos,sin,PI}=Math;
const clamp=t=>min(1,max(0,t));
const smooth=t=>{const u=clamp(t);return u*u*(3-2*u);};

// The rig hangs on the seaward side of the old sill. A wide wound in
// the centre leaves the binding and both empty places visible behind it.
function weave(b){
 const {beam,cord,face}=carpentry(b);
 const point=(u,v,depth=0)=>{
  const flap=.173*cos(u*20.8+v*.81)*(.4+.6*v);
  const hem=.413*sin((u-.17)*5)+.316*cos(9.14*u+.64);
  const edge=2.274+1.91*v-.357*sin(PI*v);
  return [u*edge-.442+.516*v,5.947-.31*u*u-v*(4.493+hem)-.315*v*u,
    -16.21+1.027*v+.248*sin(2.64*v)-.35*u*u+flap+depth];
 };
 const cols=16,rows=10;
 const grid=(x,y,depth=0)=>point(2*x/cols-1,y/rows,depth);
 const torn=(i,j)=>j>4&&i>=7-Math.floor((j-5)/2)&&i<=7+Math.floor((j-4)/2);
 const weavePaint=['abbeba','96acae','a3b9ba','b9c4bf','b4c3bf','cad0c4'];
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  if(torn(i,j))continue;
  const a=grid(i,j),c=grid(i+1,j),d=grid(i+1,j+1),e=grid(i,j+1);
  const paper=j<2||i<2||i>13||i===4&&j<6||i>=10&&i<=12&&j<4||j===2&&i<7;
  if(paper){
   const k=(i+(j>3?2:0))%weavePaint.length;
   face([a,c,d,e],weavePaint[k],.017,.84+.127*cos(i*4.68+j*.24));
  }
  if((i+j)%2)beam(a,d,.03,.038,paper?'c3cbbc':'bdc5b5');
  else beam(c,e,.033,.036,paper?'a8b4a6':'babca6');
  if((i===5||i===11)&&j<8)beam(a,e,.081,.077,'c2b799');
  if(j===1||j===rows-1)beam(e,d,.082,.056,'a19b7e');
 }
 for(const side of [-1,1]){
  // Split bone spines run down both pockets of the net. A few ragged
  // ribbons hang across them, still sewn to the old header.
  let from=point(side*.951,0,.072);
  for(let j=0;j<rows;j++){
   const v=(j+1)/rows;
   const a=point(side*(.951-.071*sin(v*PI)),v,.088);
   beam(from,a,.13,.093,j===6?'9f654b':'bdae8c');
   if(j===2||j===6||j===8){
    const tip=point(side*(.681+.071*cos(j*1.2+side)),v+.086,.139);
    const bend=point(side*.773,v+.036,.191);
    beam(from,bend,.074,.067,'b6ac92');
    beam(bend,tip,.054,.049,'c9bda5');
   }
   from=a;
  }
  const panel=(u,v,start,end,width,tone)=>{
   const rim=(i,s)=>{
    const t=i/8;
    return point(side*(u+(v-u)*t+.091*sin(t*3.52)+s*width*(1-.36*t)),
     start+(end-start)*t-.036*t*s,.113+.067*cos(i*.723)+.051*s);
   };
   for(let i=0;i<8;i++){
    face([rim(i,-1),rim(i,1),rim(i+1,1),rim(i+1,-1)],tone,0,.89+.143*cos(i*1.74));
    beam(rim(i,1),rim(i+1,1),.032,.046,'b89c73');
   }
  };
  panel(.136,.61,.064,side<0?.76:.552,.087,'884f42');
  panel(.584,.799,.018,side<0?.373:.869,.082,'cebc94');
  for(const u of [.39,.51,.63,.88]){
   const a=point(u*side,.999);
   const length=.258+.468*(.5+.5*sin(31*u+side));
   const z=[a[0]-.039,a[1]-length,a[2]+.014];
   beam(a,z,.034,.038,'8f8972');
   beam(z,[z[0]+side*.04,z[1]-.136,z[2]],.054,.063,'d9c69d');
  }
 }
 const centre=point(.03,.126,.246);
 for(const s of [-1,1]){
  const a=point(s*.37,.021,.139),z=point(s*.241,.238,.18);
  cord(centre,a,.037,.162,'804638',4);
  cord(a,z,-.051,.183,'925840',4);
  cord(z,centre,.074,.176,'885344',4);
 }
 beam(point(-.053,.151,.254),point(.069,.087,.311),.253,.21,'a47850');
 const loops=[-.94,-.49,.11,.73,.98];
 for(const u of loops)cord([u*2.27-.44,6.093,-16.42],point(u,0),.014,.068,'9e7951',3);
 for(const side of [-1,1]){
  const a=point(side*.968,.246),c=point(side*.856,.727);
  cord(a,c,.29,.064,'936450',7);
  beam(a,[a[0]+.392*side,a[1]-.114,a[2]+.067],.064,.118,'a66a50');
 }
 // This is woven paper, not a solid white curtain. Keep the centre
 // dark even as one side of the torn net returns to the floor.
 const tie=(u,v)=>point(u,v,.104);
 for(let i=0;i<14;i++){
  const u=-.97+i*.134;
  beam(tie(u,.114),tie(u+.134,.114),.123,.081,'88584a');
 }
}
export function netTension(e){
 const a=e?.attack;
 if(!a||e.stun>0||!e.hp)return 0;
 const strength=a.id==='snowNet'?1:a.id==='snowLace'?.557:a.id==='snowfall'?.285:0;
 const t=a.stage==='wind'?smooth(1-a.left/a.wind):a.stage==='live'?1:
  a.stage==='recover'?smooth(a.left/a.recovery):0;
 return t*strength;
}
export function mountVeil(group,batch,mat){
 const b=batch();weave(b);
 const veil=b.bake(mat);veil.name='ChapelEmptyNet';
 veil.frustumCulled=false;
 group.add(veil);
 const attr=veil.geometry.attributes.position,rest=attr.array.slice();
 let oldPull=-1,oldFall=-1;
 return (pull,fall)=>{
  if(oldPull===pull&&oldFall===fall)return;
  oldPull=pull;oldFall=fall;
  const live=attr.array;
  for(let i=0;i<rest.length;i+=3){
   const x=rest[i],h=rest[i+1],z=rest[i+2];
   const edge=smooth((5.91-h)/4.86),loose=smooth((3.13-x)/6.34);
   const hook=smooth((x-.347)/1.247)*smooth((h-4.722)/.897);
   const sweep=edge*pull,slip=fall*(.154+.839*loose)*(1-hook);
   const knot=smooth((z+15.67)/.826);
   live[i]=x-(x+.32)*.317*sweep+(.38-.18*x)*slip;
   live[i+1]=max(.289+.393*knot,h+1.644*sweep-(h-.501)*slip+.114*slip*cos(4.67*x));
   live[i+2]=z-.381*sweep+(.211+.181*sin(x*2.913+1.46*h))*slip;
  }
  attr.needsUpdate=true;
  veil.geometry.computeVertexNormals?.();
 };
}

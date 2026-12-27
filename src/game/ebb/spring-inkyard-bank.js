import {carpentry,frame,interp} from './festival-joinery.js';
import {ebbEstuarySurface} from './depth.js';

const {cos,sin,hypot,ceil,PI}=Math;
const ripple=ebbEstuarySurface;
const bed=ripple-.53;

// The inside arris follows all twelve surveyed edges verbatim. Outside
// it the masonry splits into a wet ledge and a broken basalt toe. No cap
// of this bank rises above the level of an incoming board.
function quay({face},o){
 const path=[];
 for(let i=0;i<o.edge.length;i++){
  const a=o.edge[i],b=o.edge[(i+1)%o.edge.length];
  const n=ceil(hypot(a[0]-b[0],a[1]-b[1])/1.26);
  for(let j=0;j<n;j++)path.push(interp(a,b,(j+.161*sin(j*3.7+i)*!!j)/n));
 }
 const rows=path.map(([x,z],i)=>{
  const l=path[(i+path.length-1)%path.length],r=path[(i+1)%path.length];
  const dx=r[1]-l[1],dz=l[0]-r[0],d=hypot(dx,dz);
  const at=(w,y,shear=0)=>[x+(w*dx-shear*dz)/d,y,z+(w*dz+shear*dx)/d];
  const offset=.048*sin(i*1.54)+.035*cos(i*.621),chisel=.069*cos(2.29*i);
  const shoal=.57+.26*sin(i*.67)+.095*sin(2.73*i);
  return [at(0,.004),at(.082+offset,-.028),at(.122+offset,-.118+chisel*.43),
   at(.105,-.282+offset),at(.147,-.316+offset),at(.125,-.39+offset),
   at(.176+chisel,-.665+offset,-.051),at(.19+shoal*.4,-.701+offset,.091),
   at(.18+shoal*.44,-.78+offset,.119),at(.24+shoal,-.976+chisel,.027),
   at(.168+shoal*1.13,ripple+.05+chisel),at(.29+shoal*1.08,bed)];
 });
 const stone=['978f77','6a756d','4d5b54','2b4142','49534c','474940','5a6d5c',
  '465e58','3e5756','426967','233d43'];
 for(let i=0;i<rows.length;i++){
  const p=rows[i],q=rows[(i+1)%rows.length];
  const ochre=.927+.073*cos(.735*i)+.046*sin(3.13*i);
  for(let j=0;j<stone.length;j++){
   face([p[j],p[j+1],q[j+1],q[j]],stone[j],0,ochre+.038*sin(j*1.7+i));
  }
  if(i%5===2||i%7===4){
   const along=(t,depth)=>interp(interp(p[0],p[1],depth),interp(q[0],q[1],depth),t);
   const scuff=(t,d)=>{const v=along(t,d);v[1]+=.008;return v;};
   face([scuff(.011,.3),scuff(.38,.112),scuff(.874,.646),scuff(.31,.597)],'c1a97b');
  }
 }
}

// A long soaking runnel. Its broken sill is set lower than the flags so
// the blue surface can fall through the gap into the actual estuary.
function trough(kit,water){
 const {face,beam}=kit,at=frame(-16.26,-.377,-7.47,-.051);
 const sections=[-4.81,-4.09,-3.12,-1.26,.67,1.53,2.61,3.77,4.39];
 const sides=sections.map((z,i)=>{
  const left=1.01+.334*sin(z*.717)+.089*cos(3.1*i);
  const right=.95+.071*sin(2.7*i);
  return [-left,right].map((u,k)=>{
   const sign=k?1:-1,lift=.147+.072*cos(i*2.46+k)+.038*sin(z);
   return [at(u-.014*sign,-.332,z),at(u,.036,z),at(u+.047*sign,lift,z),
    at(u+.136*sign,lift+.029,z),at(u+.249*sign,lift-.027,z),
    at(u+.257*sign,-.193,z),at(u+.302*sign,-.242,z),
    at(u+.339*sign,-.453,z),at(u+.48*sign,bed,z)];
  });
 });
 for(let j=1;j<sections.length;j++){
  const a=sides[j-1],b=sides[j];
  for(const side of [0,1]){
   const colours=['244547','4c6b62','928764','697562','5f5446','473e34','3d4e47','273e3f'];
   for(let k=0;k<colours.length;k++){
    face([a[side][k],a[side][k+1],b[side][k+1],b[side][k]],colours[k],0,.91+.108*cos(j+k*.29));
   }
  }
  const level=p=>[p[0],-.402,p[2]];
  water.face([level(a[0][1]),level(a[1][1]),level(b[1][1]),level(b[0][1])],'396965');
 }
 for(const end of [-4.81,4.39]){
  const ends=end<0?[[ -1.19,1.23 ]]:[[-1.39,-.23],[.31,1.24]];
  for(const [a,b] of ends){
   beam(at(a,-.341,end),at(b,-.341,end),.298,.911,'40584d');
   beam(at(a,.151,end-.019),at(b,.151,end-.019),.351,.119,'795b42');
  }
 }
 for(const t of [-3.97,-.117,2.16]){
  const u=-1.278-.334*sin(t*.717);
  beam(at(u-.253,-1.214,t),at(u-.145,.27,t+.082),.23,.246,'604635');
  beam(at(u-.146,.05,t+.073),at(u-.13,.143,t+.075),.262,.271,'375754');
 }
 const out=(t,u)=>at(.036+u*(.263-.083*t),-.026-.044*t-.742*t*t,4.32+.68*t);
 for(let j=0;j<7;j++){
  const a=j/7,b=(j+1)/7;
  for(const [u,v,c] of [[-1,-.61,'abc6b1'],[-.61,.89,'6d9d97'],[.89,1,'aed3c5']]){
   face([out(a,u),out(b,u),out(b,v),out(a,v)],c);
  }
 }
 // Two worn carrying staves support the tilted screen over half the
 // channel. A layer of pale pulp clings to the lower corner of the mesh.
 const petal=(x,z,raise=0)=>at(.022+x,.239-.114*z+.103*x+raise,-2.334+z+.157*x);
 for(const z of [-1.16,1.16]){
  beam(petal(-1.58,z),petal(1.47,z),.138,.114,'74523b');
 }
 for(const x of [-.767,.767])beam(petal(x,-1.354,.081),petal(x,1.354,.081),.094,.128,'947047');
 for(const z of [-1.272,1.272])beam(petal(-.771,z,.083),petal(.771,z,.083),.111,.125,'976a44');
 for(let i=0;i<18;i++){
  const z=i*.1354-1.218;
  face([petal(-.746,z,.072),petal(.746,z,.072),petal(.746,z+.135,.072),
   petal(-.746,z+.135,.072)],i%2?'9b895f':'ad9a70');
 }
 const wash=(u,v)=>petal(u,v,.09+.023*cos(u*5.4)+.037*sin(v*2.4));
 for(let i=0;i<10;i++){
  const a=i*.131-.691,d=a+.131;
  const veil=x=>-.63+.32*sin(x*3.91)+.117*sin(x*7.2);
  face([wash(a,veil(a)),wash(d,veil(d)),wash(d,1.16),wash(a,1.16)],'bcbda2');
 }
}

// The clumps grow out of the horizontal joints, not the walking plane.
// Each tapered blade folds down the midrib and droops with distance.
function rush({face},root,height,turn){
 const [x,y,z]=root;
 for(let i=0;i<11;i++){
  const a=i*2.384+turn,s=height*(.64+.29*cos(i*4.3+turn)+.133*sin(i));
  const lean=.47+.318*sin(i*1.941);
  const at=(t,d)=>{
   const f=s*(.035+t*t*lean),w=s*d*(.047+.023*sin(i))*(.21+.79*sin(PI*t));
   return [x+f*cos(a)-w*sin(a),y+s*t*(1.392-t*(.417+lean*.62))+w*.71,z+f*sin(a)+w*cos(a)];
  };
  const c=['506952','687a59','455c54','8a8d61'][i%4];
  let prev;
  for(const t of [0,.396,.714,.929]){
   const pair=[at(t,-1),at(t,.87)];
   if(prev)face([prev[0],pair[0],pair[1],prev[1]],c,0,.72+.31*t);
   prev=pair;
  }
  face([prev[0],at(1,0),prev[1]],c);
 }
}

export function inkShore(b,water,o){
 const kit=carpentry(b);
 quay(kit,o);
 trough(kit,carpentry(water));
 for(const [root,h,a] of [
  [[-16.95,-.342,-11.96],.93,.52],[[-17.63,-.46,-8.33],1.41,.31],
  [[-17.81,-.42,-7.79],.962,.69],[[-15.39,-.562,-3.83],.93,1.78],
  [[-12.77,-.801,-13.32],1.156,.28],[[-11.89,-.79,-13.33],.79,.54],
  [[15.48,-.76,-8.18],1.176,2.31],[[15.86,-.8,7.71],1.28,1.61],
  [[-10.16,-.69,13.184],.95,.47],[[9.83,-.79,13.28],.84,.47]
 ])rush(kit,root,h,a);
}

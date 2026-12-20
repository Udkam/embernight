import {stain,interp,carpentry} from './festival-joinery.js';
import {ebbEstuarySurface} from './depth.js';

const {sin,cos,PI}=Math;

// A single turned horn. Each section gives the inside edge of the broken
// rim, an outward vector, and the surviving height of the curved sounding
// board. The broken south end is level with the tide by the old toll road.
const neck=[
 [-14.92,4.62,-.93,-.16,.12],
 [-15.09,2.19,-1.93,-.09,.48],
 [-15.12,1.54,-2.23,-.21,.56],
 [-14.92,-1.11,-2.91,-.42,1.34],
 [-14.71,-3.43,-3.14,-.65,2.27],
 [-14.56,-5.54,-3.47,-1.09,3.18],
 [-14.45,-6.90,-3.12,-1.93,3.83],
 [-12.96,-8.17,-2.84,-2.36,4.83],
 [-11.55,-9.33,-2.24,-2.68,5.23],
 [-10.92,-9.89,-2.01,-2.84,5.15],
 [-10.60,-10.17,-1.85,-2.79,4.59],
 [-10.32,-10.42,-1.72,-2.67,4.91],
 [-9.37,-11.24,-1.32,-2.42,4.52],
 [-8.01,-12.38,-.69,-2.43,3.69],
 [-6.68,-12.53,-.36,-1.88,2.09],
 [-5.52,-12.64,-.21,-1.54,1.01],
 [-4.58,-12.69,-.09,-.98,.21],
];
const shade='201d21',bronze='956539',oil='533528',amber='cb9254';
function join(b,p,q,key,c,up=false,lit=0){
 b.facet([p[key],p[key+1],q[key+1],q[key]],stain(c),up,lit);
}
function shoulder(b){
 const {beam,face}=carpentry(b);
 const rows=neck.map(([x,y,u,v,h])=>{
  const at=(k,level)=>[x+k*u,level,y+k*v];
  return [
   at(.08,-1.94),at(.008,-.065),at(.03,.13*h),at(.17,.23*h),
   at(.37,.242*h),at(.61,.49*h),at(.59,.84*h),at(.465,.84*h),
   at(.51,.91*h),at(.542,h),at(.59,h+.035),at(.98,h*.868),
   at(1.09,h*.47),at(.983,-1.94)
  ];
 });
 // The recess goes all the way behind the lip. Copper and dark wood
 // share its sweep. Only two straps interrupt the open throat.
 const tones=['33272a',oil,'6e4126',bronze,'342222','211c1d','342526',
  '4c3025','805035',amber,'58392a','352529','2a2424'];
 for(let i=1;i<rows.length;i++){
  const p=rows[i-1],q=rows[i];
  for(let j=0;j<tones.length;j++)join(b,p,q,j,tones[j],j===10||j===3);
  if(i===4||i===14){
   for(let k=0;k<12;k++)
    beam(p[k],p[k+1],.23,.104,k===9?'ba9659':'50412c');
  }
  // An irregular split in the upper leaf admits a little borrowed
  // light. The broad void below it is black lacquer, not a doorway.
  const slit=(r,t)=>interp(interp(r[5],r[6],t),r[3],.04);
  const point=(r,n)=>slit(r,.29+.07*sin(n*.81));
  if(i>=5&&i<=13)face([slit(p,.22),slit(q,.22),point(q,i),point(p,i-1)],'673618',.058);
 }
 for(const end of [rows[0],rows.at(-1)]){
  // Cap the real stepped section, including the recess under the reed.
  face([end[12],end[13],...end.slice(0,7),end[11]],oil);
  face([end[11],...end.slice(6,11)],bronze);
 }
}

// The large witness leaf shares the binding of the three seats. It
// moves about its heel, leaving a real slit below the free end, and
// answers only when the returning edge actually reaches a mouth.
export function returnLeaf(group,batch,mat){
 const b=batch(),{beam,face}=carpentry(b);
 const pivot=[-15.41,.39,-1.18];
 const relative=p=>p.map((v,i)=>v-pivot[i]);
 let prev;
 for(let i=3;i<=14;i++){
  const [x,z,u,v,h]=neck[i];
  const at=(a,r)=>relative([x+u*a,h*r,z+v*a]);
  const row=[at(.152,.261),at(.197,.38),at(.22,i===14?.378:.517),
   at(.293,i===14?.42:.598),at(.307,i===14?.439:.656)];
  if(i===3)beam(row[0],row[4],.127,.143,'c38b4a');
  if(prev){
   for(const [k,tint] of ['7c512b','573820','9a632d','d59856'].entries()){
    face([prev[k],row[k],row[k+1],prev[k+1]],tint,k===3?.121:.028);
   }
   if(i===8||i===12)beam(row[0],row[4],.099,.116,'a56932');
  }
  prev=row;
 }
 const leaf=b.bake(mat);leaf.name='ListeningLeaf';
 leaf.position.set(...pivot);group.add(leaf);
 return (tone,won,now,reduced)=>{
  const tremble=reduced?0:won?.004*sin(now*2.17):.007*(tone?.rattle||0);
  leaf.rotation.x=tremble+(tone?.lift||0)*(tone?.answer?-.011:.024);
 };
}

// Both stacks grow from the *same points* as the floor. Flat regions are
// under water, while the exposed steps form sloping sound lips.
function overhang(b,edge){
 const {beam,face}=carpentry(b);
 const wing=(stations,side)=>{
  const rows=stations.map(([i,t,sway,width])=>{
   const [x,y]=interp(edge[i],edge[(i+1)%edge.length],t);
   const at=(d,h)=>[x+sway*d,h,y+width*d],sea=ebbEstuarySurface;
   return [at(0,-.012),at(.051,-.091),at(.104,-.23),at(.16,-.40),
    at(.27,-.421),at(.325,-.676),at(.471,-.744),at(.533,-.88),
    at(.687,sea+.128),at(.795,sea-.256),at(1,sea-.46),at(1,sea-.96)];
  });
  const tones=['9f7441','60402c','312527','7f5235','392b2a','935e35',
   '4f372b','75523e','5f4631','49342b','2e2828'];
  for(let i=1;i<rows.length;i++){
   const p=rows[i-1],q=rows[i];
   for(let k=0;k<tones.length;k++)join(b,p,q,k,tones[k],true);
   if(i>1&&i<rows.length-1){
    const a=p[1],z=p[9];
    beam(a,z,.173,.091,i===2?bronze:'322628');
    // A dark respiratory slit with a narrow weathered upper edge.
    const slot=(v,g)=>interp(interp(p[3],q[3],v),interp(p[6],q[6],v),g);
    face([slot(.135,.14),slot(.74,.14),slot(.81,.58),slot(.22,.58)],shade);
   }
  }
  for(const row of [rows[0],rows.at(-1)]){
   for(let k=0;k<row.length-1;k++){
    const p=row[k],q=row[k+1],bottom=([x,,y])=>[x,-2.1,y];
    face([p,q,bottom(q),bottom(p)],side);
   }
  }
 };
 // The tongue on each side of the road follows the tangent of the
 // first Rulewalk span. The cut leaves the full old step clear.
 wing([[10,.77,-.43,1.13],[10,.53,-.61,1.96],[10,.232,-.86,2.85],
  [10,0,-1.19,3.86],[9,.852,-.805,4.30],[9,.694,-.445,3.61],
  [9,.612,-.15,2.02],[9,.558,.175,1.39]],'41352f');
 wing([[9,.096,.19,1.468],[9,0,.294,1.60],[8,.909,.56,1.84],[8,.636,1.07,3.33],[8,.352,1.18,3.41],
  [8,0,1.25,2.98],[7,.882,1.28,1.89],[7,.791,1.051,.98]],'332526');
}

// A sharp end to the chest on the north, with no raised bar across
// the fire lane, the organ gallery or the old post road.
export function reedShell(b,edge){
 shoulder(b);
 overhang(b,edge);
}

// The two halves of the soundboard were once pinned to the same neck.
// Their curved lips read as cuts in the wood. No circle on the floor
// competes with the tuning circle projected by the actual encounter.
export function soundCuts(b){
 const {face}=carpentry(b);
 function split(curve,at){
  const sample=t=>{
   const row=curve.slice();
   for(let n=row.length-1;n>0;n--)for(let i=0;i<n;i++)row[i]=interp(row[i],row[i+1],t);
   return row[0];
  };
  let prev;
  for(let i=0;i<=32;i++){
   const t=i/32,[x,y]=sample(t),[u,v]=sample(t+.0001);
   const length=Math.hypot(v-y,u-x),width=at*Math.pow(Math.max(0,sin(PI*t)),.81);
   const place=(d,h)=>[x-(v-y)*width*d/length,h,y+(u-x)*width*d/length];
   const row=[place(-1,.007),place(.62,.007),place(1,.008)];
   if(prev){
    face([prev[0],row[0],row[1],prev[1]],'241c1a');
    face([prev[1],row[1],row[2],prev[2]],'845038');
   }
   prev=row;
  }
 }
 split([[-14.92,1.53],[-12.28,1.42],[-12.95,-2.67],[-8.72,-1.37]],.47);
 split([[-8.83,-1.23],[-6.89,-8.81],[-4.85,-10.58],[-2.41,-12.55]],.24);
 split([[2.37,-8.08],[4.69,-5.1],[8.43,-6.31],[12.66,-7.97]],.286);
 split([[4.23,7.21],[7.25,5.21],[13.18,9.16],[14.81,-1.53]],.276);
 split([[4.23,7.05],[3.71,9.31],[7.03,11.91],[7.56,12.33]],.317);
 split([[-11.72,8.88],[-8.45,8.5],[-8.31,5.42],[-8.46,3.77]],.194);
}

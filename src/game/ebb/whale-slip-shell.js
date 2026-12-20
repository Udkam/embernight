import {carpentry,stain,interp} from './festival-joinery.js';
import {ebbEstuarySurface as sea} from './depth.js';

const iron='302826',copper='925f37',black='202126',oak='4c352a',patina='426058';
const {cos,sin}=Math;

// In each survey station X, Z is the inner lip. The vector leans away
// from the line of travel into the repair chamber. The sheer rises at
// the bow and falls away to nothing at the two working ends.
const keel=[
 [-10.31,10.37,-1.87,1.92,.14],
 [-12.17,8.84,-2.84,1.27,.28],
 [-13.72,6.06,-3.03,1.17,.73],
 [-14.48,2.42,-3.62,.47,1.46],
 [-14.61,-.46,-3.98,-.44,2.24],
 [-14.48,-2.37,-4.15,-.71,2.93],
 [-14.34,-4.22,-4.25,-1.34,3.85],
 [-13.85,-6.18,-3.75,-1.86,5.09],
 [-13.33,-7.49,-3.72,-2.51,5.72],
 [-12.81,-8.11,-3.39,-2.98,5.41],
 [-11.58,-9.31,-2.68,-3.58,5.68],
 [-10.31,-10.37,-1.47,-4.35,4.49],
 [-8.33,-11.84,-.93,-3.64,3.02],
 [-6.88,-12.23,-.85,-3.29,2.17],
 [-4.89,-12.55,-.24,-2.89,.73],
 [-3.94,-12.68,-.61,-2.44,.28]
];
const cutaway=[
 [3.52,-12.66,.76,-2.88,.23],
 [5.71,-12.31,1.06,-3.13,1.62],
 [7.83,-11.96,1.66,-3.28,2.54],
 [9.78,-11.11,1.98,-3.68,3.71],
 [11.84,-9.91,2.77,-3.27,4.58],
 [12.64,-9.18,3.58,-2.62,4.21],
 [12.91,-8.24,4.45,-1.98,2.83],
 [13.61,-6.63,4.36,-1.67,2.14],
 [14.14,-4.92,3.68,-1.13,.95],
 [14.36,-3.28,2.94,-.93,.47]
];

function barque(b,path,exposed){
 const {face,beam}=carpentry(b);
 // A continuous mould strakes through the tide. The right half has
 // been planed out; the other has a deep recess for a replacement skin.
 const at=path.map(([x,z,u,v,h])=>(t,k)=>[x+t*u,k<0?k:h*k,z+t*v]);
 const ribs=at.map(p=>[
  p(.04,sea-1.19),p(.02,-.14),p(0,.046),p(.12,.102),p(.22,.098),
  p(.435,.294),p(.62,.473),p(.697,.602),p(.825,.879),
  p(.856,.943),p(.81,.964),p(.808,1),p(.894,1.012),
  p(1,.816),p(.879,.34),p(.73,sea-1.19)
 ]);
 const palette=['313336','453127','775231','5b4638',iron,
  exposed?'805236':'2c2423',exposed?'88613b':'382d29',exposed?'544637':'211c1c',
  '433029','35211b','714426','a36637','572f20',iron,black];
 for(const [i,q] of ribs.entries()){
  if(i===0||i===ribs.length-1)face(q,oak);
  if(!i)continue;
  const prev=ribs[i-1];
  // A torn strake and the missing skin behind it reveal the water.
  // Turn the cut faces back into the remaining mould, with end grain
  // exposed on the two heavy shoulders and daylight between them.
  const opening=exposed&&i>2&&i<=6;
  if(opening){
   for(const [k,j] of [[5,14],[9,13]]){
    face([prev[k],q[k],q[j],prev[j]],k===5?'654a35':'291e19');
    beam(prev[k],q[k],.185,.147,k===5?'93693b':'825539');
   }
   if(i===3||i===6){
    const end=i===3?prev:q;
    face([end[5],end[14],end[13],end[9]],'66422e');
   }
  }
  for(const [j,c] of palette.entries()){
   if(opening&&(j>=5&&j<9||j===13))continue;
   const wood=exposed&&j>3&&j<9;
   face([prev[j],prev[j+1],q[j+1],q[j]],c,0,.92+.113*cos(i*2.44+j));
   if(wood&&i>1&&i<8&&j%2===0){
    beam(prev[j],q[j],.073,.078,j===6?'9b6f42':'5c4226');
   }
  }
 }
 // Deep, nonuniform shores. Only the two load-bearing joints reach
 // the highest lip. The visible end grain cuts across the outer planks.
 for(const i of exposed?[2,6]:[3,6,10,13]){
  const p=at[i],q=at[i-1];
  const span=exposed?.175:i===6?.264:.22;
  const band=(t,k)=>[p(t,k),interp(p(t,k),q(t,k),span)];
  const arc=[band(-.017,sea-.23),band(-.02,.112),band(.142,.179),
   band(.358,.32),band(.569,.523),band(.773,1.024),band(.938,1.034),band(1.04,.831),
   band(.888,.282),band(.777,sea-.32)];
  for(let j=0;j<arc.length-1;j++){
   const [a,c]=arc[j],[u,v]=arc[j+1];
   face([a,u,v,c],j===0?patina:j===5?'bb8757':exposed?'543929':'805135');
   beam(a,u,.11,.108,j===5?'d9a367':iron);
   beam(c,v,.092,.091,j===0?patina:oak);
  }
 }
 return at;
}

// The flexible patch is laced between two rigid shoulders. Animation
// changes the crown only. Its entire hem remains on the real caulking.
function hide(batch,b,mat,group,at){
 const skin=batch(),{face}=carpentry(skin),{beam,cord}=carpentry(b);
 const seam=[],panels=[],cuts=[.06,.22,.36,.61,.83,.917];
 for(let k=6;k<=10;k++){
  const p=at[k],row=[];
  for(const [j,t] of cuts.entries()){
   const h=.19+.743*t,full=.198+.636*t;
   const billow=sin((k-6)*.25*Math.PI)*sin(j*Math.PI/(cuts.length-1));
   const point=p(full-.117*billow-.048,h);
   row.push(point);
   if(k===6||k===10||j===0||j===cuts.length-1){
    const tie=p(full+.028,h-.036);
    beam(point,tie,.109,.063,'bb915e');
    if(j&&(k===6||k===10)){
     beam(row[j-1],point,.083,.073,'936139');
     const eye=interp(row[j-1],point,.26),latch=p(full-.171,h-.06);
     const corner=p(full-.094,h-.025);
     cord(eye,latch,.039,.071,'d2a368',3);
     beam(latch,corner,.084,.078,'b99562');
     beam(corner,tie,.078,.071,'967242');
    }
    if(k>6&&(j===0||j===cuts.length-1))beam(panels.at(-1)[j],point,.077,.062,'966238');
   }
   seam.push([point,billow]);
  }
  if(panels.length){
   const last=panels.at(-1);
   for(let j=1;j<row.length;j++)face([last[j-1],last[j],row[j],row[j-1]],
    j===3?'966445':'805239',0,.87+.068*sin(j*4.3+k));
  }
  panels.push(row);
 }
 const mesh=skin.bake(mat);mesh.name='BreathingPatch';group.add(mesh);
 const pos=mesh.geometry.attributes.position,orig=pos.array.slice();
 const weights=Array.from({length:pos.count},(_,i)=>{
  const row=seam.find(([[x,y,z]])=>Math.hypot(x-pos.getX(i),y-pos.getY(i),z-pos.getZ(i))<.0001);
  return row[1];
 });
 let before=0;
 return rise=>{
  if(before===rise)return;
  for(let i=0;i<pos.count;i++){
   const w=weights[i]*rise;
   pos.setXYZ(i,orig[i*3]+.386*w,orig[i*3+1]-.114*w,orig[i*3+2]+.216*w);
  }
  pos.needsUpdate=true;mesh.geometry.computeVertexNormals();
  before=rise;
 };
}

// One old repair has opened at the head of the iron trough. Its lower
// leaf is still sewn to the curved bearing while two deep folds hang
// down and clear the pit. The back of the split must stay transparent.
function fold(b,at){
 const {face,beam,cord}=carpentry(b);
 const runs=[[.18,.21,.319,.89],[.31,.41,.411,.783],[.26,.54,.535,.644],
  [.17,.53,.538,.621],[.13,.43,.422,.539],[.07,.36,.27,.394]];
 const leaves=[];
 for(const [j,[a,h,k,t]] of runs.entries()){
  const first=j===0;
  const row=[at[3](.453-a*.76,h),at[4](.412-a,k),
   at[5](.438-a*.89,k*.89),at[6](.505-a*.63,t*.88)];
  if(!first){
   const prev=leaves.at(-1);
   for(let i=0;i<row.length-1;i++)face([prev[i],prev[i+1],row[i+1],row[i]],
    ['4b3b31','86745c','ad8555','735a42','433a2d'][j-1],0,1-.081*i);
  }
  leaves.push(row);
 }
 const upper=leaves.at(-1);
 for(let k=0;k<3;k++){
  beam(leaves[2][k],leaves[2][k+1],.11,.087,'ba945b');
  beam(upper[k],upper[k+1],.139,.084,'9b693d');
  const loop=at[k+3](.429,.311);
  cord(loop,leaves[0][k],.123,.091,'614328',5);
 }
 cord(at[6](.81,.937),leaves[0][3],.337,.061,'876a3f');
}

// The two broken leaves descend into the estuary. Leave a pair of real
// rectangular mortises on only one leaf, where the boatwright took the
// hinge. There is neither a third path nor a bright line across the sill.
function gate(b,side){
 const {face,beam}=carpentry(b),empty=side>0;
 const point=(x,t)=>{
  const front=11.95-.123*x-.011*x*x;
  return [side*(x+t*(1.27+x*.078))+.21, -.072-t*(empty?1.78:2.42)-.003*x,
   front+t*(empty?3.84:2.71)+x*.19];
 };
 const bilge=(x,t)=>{const q=point(x,t);q[1]-=.42;return q;};
 const panel=(x,u,a,v,colour)=>{
  const X=point(x,a),U=point(u,a),Z=point(u,v),Y=point(x,v);
  face([X,U,Z,Y],colour);
  face([X,U,bilge(u,a),bilge(x,a)],iron);
  face([X,Y,bilge(x,v),bilge(x,a)],oak);
  face([Z,U,bilge(u,a),bilge(u,v)],oak);
 };
 // The central gap is as low and as dark as the water beneath the gate.
 for(const [x,u,c] of [[.44,1.34,'644435'],[1.35,2.43,'704f39'],[2.44,3.71,'5e3b2b'],
  [3.72,5.19,'66422b'],[5.2,6.62,'573526'],[6.63,7.78,'433328'],[7.79,8.6,'604b3f']]){
  if(empty&&x<.5){
   panel(x,u,0,.094,c);panel(x+.641,u,.094,.218,c);
   panel(x,u,.218,.343,c);panel(x+.641,u,.343,.473,c);panel(x,u,.473,1,c);
   for(const h of [.094,.343]){
    const a=point(x,h),z=point(x+.641,h),q=point(x+.641,h+.124);
    beam(a,z,.065,.031,'aa895f');beam(z,q,.049,.046,'956842');
    beam(q,point(x,h+.124),.055,.034,'88603d');
   }
  }else panel(x,u,0,1,c);
 }
 for(const h of [.164,.528]){
  let last=point(empty?1.34:.46,h);
  for(const u of [2.42,5.17,7.74,8.62]){
   const end=point(u,h-.05*u/8.62);
   beam(last,end,.34,.112,empty?'423733':'725037');last=end;
  }
 }
 // One surviving strap under the cracked gate, dark and pitted where
 // it sinks into the water. The locking pin is still held in its cheek.
 if(!empty){
  const a=point(.51,.071),z=point(.51,.49);
  beam(a,z,.305,.237,copper);
  for(const u of [.28,.774])beam(interp(a,z,u-.09),interp(a,z,u+.09),.396,.313,'c69c5b');
 }
}

// Fold the bottom of the shell back into the caulked seam. The deck
// overlaps this lip, so water cannot be seen through the joint when
// the camera is low. Leave the mouths of both approaches clear.
function bilge(b,points){
 let last;
 const {face}=carpentry(b);
 for(const [x,z,u,v] of points){
  const scale=Math.hypot(u,v);
  const p=(t,h)=>[x+t*u/scale,h,z+t*v/scale];
  const row=[p(-1.52,-.094),p(-.61,-.072),p(-.173,-.054),p(.14,.167),p(.353,.178)];
  if(last)for(const [i,c] of ['433831','654831','4d3b2f','855535'].entries()){
   face([last[i],row[i],row[i+1],last[i+1]],c);
  }
  last=row;
 }
}

export function slipWalls(b,o,group,batch,mat){
 // A dark submerged foundation carries the whole survey right out
 // to both junctions. Only the two mouths receive fitted slipways.
 for(const [i,p] of o.edge.entries())b.side(p,o.edge[(i+1)%o.edge.length],sea-1.1,.001,stain('40352f'));
 bilge(b,keel);bilge(b,cutaway);
 const west=barque(b,keel,false);
 fold(b,barque(b,cutaway,true));
 gate(b,-1);gate(b,1);
 const {beam}=carpentry(b);
 // The low right cheek bears the broken door, leaving the east trough
 // visible between the tail of this runner and the planed bow above it.
 const tail=[[13.61,.12,4.85],[13.28,.55,7.56],[11.12,.72,9.81],[8.01,.17,11.98],[6.82,-.78,13.76]];
 let last;
 for(const [i,[x,h,z]] of tail.entries()){
  const out=1.21+.51*sin(i*.95);
  const row=[[x,-1.9,z],[x,h*.31-.146,z],[x+out*.56,h,z+out*.42],
   [x+out,h-.231,z+out*.63],[x+out*.94,-1.98,z+out*.63]];
  if(last)for(const [k,c] of [iron,'583726',copper,'342722'].entries()){
   b.facet([last[k],last[k+1],row[k+1],row[k]],stain(c),true);
   if(k===2)beam(last[k],row[k],.153,.124,'87613f');
  }
  if(!i||i===tail.length-1)b.facet(row,stain(oak),false);
  last=row;
 }
 return hide(batch,b,mat,group,west);
}

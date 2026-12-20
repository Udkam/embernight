import {carpentry,frame,interp} from './festival-joinery.js';
import {companyTimber,silkFinish} from './wick-screen.js';
import {rinseFloor,soakingLoft} from './wick-trough.js';

const {cos,sin,PI}=Math;
// A deep, raked drying loft. Its long side abuts the back of the screen,
// its stubby end runs into the western shoulder of the fly walk. The old
// roof and the new roof cover different cuts of the same working shed.
export function rakingLoft(b){
 const {face,beam,cord}=carpentry(b);
 const cross=[
  [353.183,-34.337,1.566],[353.769,-37.613,2.547],[355.132,-41.538,3.914],
  [361.404,-42.977,3.687],[362.186,-40.673,3.409],[362.408,-38.427,3.114],
  [361.079,-36.293,2.463],[358.733,-33.966,1.789],[356.729,-32.536,1.455],
 ];
 const point=(i,h,d=0)=>{
  const [x,z]=cross[i];return [x+d,h,z];
 };
 // An angled stone foot, black below the splash line. The upper battered
 // boards show the old high-water mark under the split cane rails.
 for(let i=0;i<cross.length;i++){
  const j=(i+1)%cross.length;
  const a=t=>interp(point(i,t,-.173),point(j,t,-.173),.5);
  const cap=(k,h)=>point(k,h,h<-.39?.069:-.009);
  for(const [lo,hi,col] of [[-1.726,-.741,'352f2a'],[-.741,-.605,'5a5040'],
   [-.605,.243,'453629'],[.243,.42,'795033']])
   face([cap(i,lo),cap(j,lo),cap(j,hi),cap(i,hi)],col);
  if(i>2&&i<8){
   const leg=a(-.832),heel=point(j,.148);
   beam([leg[0]+.268,leg[1],leg[2]],heel,.276,.344,'56422f');
  }
 }
 const deck=cross.map((_,i)=>point(i,.39));
 for(let i=0;i<cross.length;i++)face([deck[i],deck[(i+1)%cross.length],[357.65,.39,-38.687]],'5e3828');
 // The wedge is closed on the back and open on the bank side. Split a
 // narrow pale strip of sky through the ridge as ventilation for the silk.
 for(const i of [0,1,2,3]){
  const j=i+1;
  face([point(i,.285),point(j,.285),point(j,cross[j][2]),point(i,cross[i][2])],i===2?'743c29':'513426');
 }
 const rib=(u,i,d=0)=>{
  const lo=[[352.895,2.163,-35.911],[353.43,2.83,-38.476],[354.649,4.493,-41.998],[355.28,4.13,-42.586]][i];
  const hi=[[360.688,2.544,-35.472],[362.146,3.018,-38.228],[361.696,4.127,-42.971],[361.354,3.79,-43.609]][i];
  const p=interp(lo,hi,u);
  p[1]+=d+.216*(2*u-1)**4-.309*u*(1-u);
  return p;
 };
 for(const t of [.042,.717,.942]){
  const a=rib(t,0),d=rib(t,2);
  beam([a[0],.179,a[2]],a,.247,.252,'623d28');
  beam([d[0],.193,d[2]],d,.257,.291,'593a29');
  beam([a[0],1.48,a[2]],interp(a,d,.594),.217,.18,'8a5132');
  beam(a,d,.201,.224,'674435');
 }
 for(let i=0;i<21;i++){
  const u=i/21,v=(i+1)/21;
  for(let k=0;k<3;k++){
   face([rib(u,k),rib(v,k),rib(v,k+1),rib(u,k+1)],k>1?'37332d':i%3?'494640':'544b3c');
   beam(rib(u,k),rib(u,k+1),.059,.064,'584637');
  }
  beam(rib(u,2),rib(v,2),.201,.174,'543930');
  beam(rib(u,0,-.065),rib(v,0,-.065),.151,.175,'755336');
 }
 // A single length of undyed cloth runs back and forth on two pitches.
 const a=rib(.071,0,-.314),d=rib(.694,0,-.303);
 const line=cord(a,d,.114,.037,'c39861');
 const fabric=(t,f)=>{
  const start=line(t),v=sin(29*t)+.352*cos(17*t);
  return [start[0]+.327*f,start[1]*(1-f)+(.297+.1*v)*f,start[2]+f*(1.761+.167*v)+.134*sin(f*PI)];
 };
 for(let i=0;i<29;i++){
  for(const [k,u] of [[0,.33],[.33,.72],[.72,.8],[.8,1]]){
   face([fabric(i/29,k),fabric((i+1)/29,k),fabric((i+1)/29,u),fabric(i/29,u)],
    k===.72?'996033':i<2||i>26?'694535':'a8895e',silkFinish,.91+.086*cos(1.791*i));
  }
 }
 // The nose of the loft wedges under the existing stage fascia.
 beam([356.719,-.625,-32.523],[357.234,-.269,-30.104],.453,.487,'4b382b');
 beam([356.727,-1.317,-32.497],[357.241,-.154,-30.116],.235,.275,'705039');
}

// The exposed southern edge of the side stage bears the wash beam.
// The two angled bracketing walls keep the middle open for the load.
export function wickKnees(b){
 const {face,beam}=carpentry(b);
 const courses=[[370.992,-37.764],[375.263,-37.752],[380.822,-37.878],[382.087,-41.405]];
 for(let i=1;i<courses.length;i++){
  const [x,z]=courses[i-1],[u,v]=courses[i];
  const at=(t,h,d)=>[x+(u-x)*t+(i===3?d:0),h,z+(v-z)*t+(i===3?0:d)];
  beam(at(0,-.282,.063),at(1,-.282,.063),.284,.303,'6d492e');
  beam(at(0,-.606,.134),at(1,-.606,.134),.137,.179,'503525');
  if(i>1){
   const foot=at(.994,-1.418,.406);
   beam(at(.756,-.381,.04),foot,.242,.279,'63452c');
   beam(foot,at(.971,-.269,.281),.291,.328,'463226');
  }
 }
 const bearing=[[381.429,-37.393],[381.15,-35.871],[384.957,-35.72],[387.62,-37.367],[386.132,-38.81],[383.168,-40.128]];
 const at=(i,k)=>[bearing[i][0],k,bearing[i][1]];
 const sill=i=>at(i,[.086,.177,.696,1.937,1.446,.436][i]);
 for(let j=0;j<bearing.length;j++){
  const i=(j+1)%bearing.length;
  face([at(j,-1.514),at(i,-1.514),sill(i),sill(j)],'494134');
  face([sill(j),sill(i),[383.615,.294,-37.53]],j%2?'714531':'66452b');
  beam(sill(j),sill(i),.325,.203,'72482c');
 }
 const wet=frame(383.553,0,-36.864,-.173);
 for(let i=0;i<8;i++){
  const end=wet(1.194,.279+.243*i,-.257);
  const start=wet(-1.799,.59+.071*i,.341);
  beam(start,end,.237,.071,'986b40');
  if(i===7){
   for(const p of [start,end])beam([p[0],-.715,p[2]],p,.196,.179,'593521');
  }
 }
}

// An upright section of the folded floor fills each broken sill until
// the real rear curtain is released. Its saturated underside faces out.
export function foldedTreads(b){
 const {beam,face}=carpentry(b);
 for(const [x,z,w,yaw,reach] of [[373.839,-25.516,3.287,-.116,1.089],[369.841,-36.877,2.117,.052,.868]]){
  const at=frame(x,-.101,z,yaw);
  const palm=(u,t)=>at(w*u,(1-t)*reach-.056*t,t*.301-.261);
  for(let i=0;i<5;i++){
   const a=i/5,k=(i+1)/5;
   face([palm(-.5,a),palm(.5,a),palm(.5,k),palm(-.5,k)],i%2?'613627':'824d28');
   beam(palm(-.5,a),palm(.5,a),.13,.058,i?'66412c':'bb8e4b');
  }
  for(const side of [-.414,.414]){
   beam(palm(side,-.07),palm(side,1),.179,.153,'886443');
   beam(palm(side,.893),at(side*w,-1.359,.076),.234,.246,'45392e');
  }
  face([at(-w*.5,-1.412,.017),at(w*.5,-1.412,.017),palm(.5,.995),palm(-.5,.995)],'493728');
 }
}

export function downTreads(b){
 const {beam,face}=carpentry(b);
 const strip=(x,z,h)=>[x,rinseFloor(z,x)+h,z];
 // Each folded leaf has broad, solid treads. The dry shoulders retain
 // their stain. A shallow bevel catches light on the worn side of each
 // board, well below a boot and well above the joint in the old deck.
 for(const [p,q,z,d,n] of [[372.518,375.436,-25.795,-28.724,6],[368.56,370.641,-37.536,-34.985,5]]){
  const point=(i,k,h)=>strip(k,z+(d-z)*i/n,h);
  for(let i=0;i<n;i++){
   const lo=i+.012,hi=i+.986;
   const board=(u,v,colour,y,r=y)=>{
    face([point(u,p,y),point(u,q,y),point(v,q,r),point(v,p,r)],colour);
   };
   const shade=['996638','906139','80593a','7b5535','715032','694a32'][i];
   board(lo,i+.127,shade,-.019,-.003);
   board(i+.127,hi,shade,-.003,.023);
   board(hi,i+.999,'554032',.023,-.035);
   for(const end of [p+.151,q-.163]){
    beam(point(i+.42,end,.012),point(i+.54,end,.014),.114,.023,'553d2b');
   }
  }
 }
 const rim=soakingLoft.outline;
 for(const j of [2,3,4,12,13,14,15,16,17,18]){
  const a=rim[j],d=rim[j+1],n=Math.ceil(Math.hypot(d[0]-a[0],d[1]-a[1])/.152);
  const pt=k=>strip(...interp(a,d,k/n),.006);
  for(let i=0;i<n;i++)beam(pt(i),pt(i+1),.138,.089,'85603e');
 }
}

export function mountRinse(group,batch,light){
 const fixed=batch(),gate=batch(),treads=batch();
 rakingLoft(fixed);wickKnees(fixed);
 foldedTreads(gate);downTreads(treads);
 const mat=companyTimber(light);
 const upper=gate.bake(mat),lower=treads.bake(mat),shed=fixed.bake(mat);
 upper.name='泡纱阶 · 折起';lower.name='泡纱阶 · 落板';shed.name='泡纱阶 · 晾架';
 group.add(shed,upper,lower);
 return s=>{
  const open=!!(s.p.openRoutes&soakingLoft.gate);
  upper.visible=!open;lower.visible=open;
  return [];
 };
}

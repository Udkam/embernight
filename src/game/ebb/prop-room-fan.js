// The prop painted in the '散戏' letter is wood, pale cotton and a single
// darker arc. The other frames in the warehouse carry only the bare ribs.
import {frame,carpentry,stain} from './festival-joinery.js';
import {silkFinish} from './wick-screen.js';

const {sin,cos,acos}=Math;
export const pivot=[2.746,1.031,-13.192];
const tip=2.616,folds=16,limit=1.254;
export const openings=[.157,.426,.792,1.138];

// Keep the length of each rib and both edges of the cotton fixed. As
// alternate pleats tip forward their neighbours turn about the ferrule.
export function pleat(i,r,angle,hem=0){
 const a=(i*2/folds-1)*angle;
 const tilt=Math.round(i)%2?acos(cos(2*limit/folds)/cos(2*angle/folds)):0;
 return [r*cos(tilt)*sin(a),r*cos(tilt)*cos(a),r*sin(tilt)+hem];
}

export function hangFan(group,batch,mat){
 const b=batch();
 // Each triangle keeps its material and vertex order. Only the folded
 // positions change while a real step is settling (no mesh replacement).
 const layout=[];
 function sheet(v,col,lit){
  for(let i=1;i<v.length-1;i++){
   const row=[v[0],v[i],v[i+1]];
   const vertices=row.map(([j,r,h])=>pleat(j,r,openings[3],h));
   // A vertical cloth can turn through y=0. Keep its winding, including
   // at the hinge where a pleat points towards rather than away from us.
   layout.push(...row);
   b.facet(vertices,stain(col),false,lit);
  }
 }
 for(let i=0;i<folds;i++){
  const band=(lo,hi,c,g=silkFinish)=>sheet([[i,lo,0],[i+1,lo,0],[i+1,hi,0],[i,hi,0]],c,g);
  const dark=i%2;
  band(.806,1.104,dark?'8b5738':'ad8051');
  band(1.104,1.893,dark?'d2a06b':'ffe0aa');
  band(1.893,2.102,dark?'7a382a':'b45b37');
  band(2.102,2.459,dark?'cf9561':'f7d79f');
  band(2.459,2.517,dark?'7b472a':'af683a');
  band(2.517,tip,dark?'ceb58b':'fae4bd');
  if(i%2===0){
   // A narrow wooden tongue lies against each rear crease.
   sheet([[i-.112,.139,.021],[i+.112,.139,.021],[i+.045,1.711,.021],[i-.045,1.711,.021]],'81512e',.017);
  }
 }
 sheet([[15.87,.128,.024],[16,.128,.024],[16,tip,.024],[15.919,tip,.024]],'623823',.019);
 const mesh=b.bake(mat);mesh.name='Props · 棉扇';
 mesh.position.set(...pivot);group.add(mesh);
 const geo=mesh.geometry,attr=geo.getAttribute('position');
 if(attr.count!==layout.length)throw Error('prop-room cloth lost a facet');
 let angle=openings[3];
 return a=>{
  if(a===angle)return;
  angle=a;
  for(let n=0;n<layout.length;n++){
   const [i,r,z]=layout[n],v=pleat(i,r,angle,z);
   attr.setXYZ(n,v[0],v[1],v[2]);
  }
  attr.needsUpdate=true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
 };
}

// Driver follows the authoritative saved step. A resumed scene, a fresh
// instance, an encore or reduced motion always starts in the final pose.
export function cottonMotion(apply){
 let owner,goal,from,value,start,last;
 return (s,k,moving)=>{
  const next=openings[k],t=s.now;
  if(!moving||owner!==s||!Number.isFinite(t)||t<last||t-last>.32){
   value=from=goal=next;start=t;
  }else if(goal!==next){
   from=value;goal=next;start=t;
  }
  owner=s;last=t;
  if(value!==goal){
   const u=Math.min(1,(t-start)/.596);
   value=u===1?goal:from+(goal-from)*u*u*(3-2*u);
  }
  apply(value);
 };
}

export function fanCradle(b){
 const {beam,face,lathe}=carpentry(b);
 const at=frame(...pivot);
 // A dry pocket between the two operating doorways. The base projects
 // behind the stage; its narrow end follows the transverse deck seam.
 const apron=[[-1.81,1.356],[1.616,1.066],[2.463,-.121],[2.562,-2.034],[-2.175,-2.268],[-2.204,.092]];
 const plate=(i,h)=>at(apron[i][0],h,apron[i][1]);
 for(let i=0;i<apron.length;i++){
  const j=(i+1)%apron.length;
  face([plate(i,-.768),plate(j,-.768),plate(j,-2.849),plate(i,-2.849)],'3f3531');
  beam(plate(i,-.861),plate(j,-.861),.135,.193,'674732');
 }
 face(apron.map((_,i)=>plate(i,-.788)),'594132');
 for(const k of [-1,1]){
  beam(at(1.267*k,-.784,.021),at(.194*k,.074,-.125),.188,.211,'704124');
  beam(at(1.737*k,-.751,-1.543),at(.393*k,.474,-.632),.234,.211,'724023');
 }
 beam(at(-1.72,-.472,-.163),at(1.82,-.472,-.163),.351,.177,'98613c');
 beam(at(0,-.551,-.192),at(0,.546,-.192),.683,.38,'412923');
 lathe((x,h,z)=>at(x,z,h),[[-.331,.263],[.257,.246,'664529'],[.426,.193,'d5ab6b'],[.463,.087,'674634']],12);
}

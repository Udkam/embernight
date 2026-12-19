import * as T from '../../vendor/three.min.js';
import {clamp,lineDist} from '../land.js';
import {carpentry,frame,stain} from './festival-joinery.js';
import {troughs,beadPair,glassRoom} from './glass-runnel.js';

const {cos,sin,hypot,PI}=Math;
const mix=(p,q,t)=>p.map((a,i)=>a+t*(q[i]-a));
const nearRoad=(o,lanes,p)=>{
 const at={x:o.x+p[0],y:o.y+p[1]};
 return lanes.some(({path})=>path.points.slice(1).some(([x,y],i)=>{
  const [a,b]=path.points[i];
  return lineDist(at,{x:a,y:b},{x,y})<path.width/2+.51;
 }));
};

// The bench was laid across the old shed, not along a radial arena.
// Warm broad slabs at the melting end give way to cold wet slate.
function tileFloor(o,b,clip,lanes){
 const colors=['645b51','655d56','645954','5b554e','5e5958','595253','575452','555456'];
 const c=cos(.206),s=sin(.206);
 const project=([x,y])=>[c*x+s*y,c*y-s*x];
 const back=([x,y])=>[c*x-s*y,c*y+s*x];
 const edge=o.edge.map(project);
 b.cap(o.edge,-.042,stain('302a2a'));
 for(let j=-7;j<7;j++){
  const v=j*1.862,slice=clip(edge,1,v+.011,v+1.851);
  for(let i=-4;i<4;i++){
   const u=i*4.051+(j%2?1.509:.015);
   const pieces=clip(slice,0,u+.012,u+4.037);
   if(pieces.length<3)continue;
   const tone=colors[(31+i*3+j*2)%8];
   b.cap(pieces.map(back),-.002,stain(tone),0,(j<0?1:.867)+.072*sin(i*9+j));
  }
 }
 for(let i=0;i<o.edge.length;i++){
  const a=o.edge[i],q=o.edge[(i+1)%o.edge.length];
  // The platform stops exactly at the collision edge. The ledges
  // below it and the diagonal retaining struts are outside play.
  const n=Math.ceil(hypot(q[0]-a[0],q[1]-a[1])/1.65);
  for(let k=0;k<n;k++){
   const p=mix(a,q,k/n),r=mix(a,q,(k+1)/n),mid=mix(p,r,.5);
   b.side(p,r,-2.6,-.147,stain(k%2?'292327':'332a2a'));
   b.side(p,r,-.147,.003,stain('795b42'));
   if(nearRoad(o,lanes,mid)){
    b.line(p,r,.151,.014,stain('92754d'));
    continue;
   }
   const inset=pt=>pt.map(t=>t*.961);
   b.cap([p,r,inset(r),inset(p)],.012,stain(k%2?'413734':'51433a'));
   b.line(inset(p),inset(r),.038,.018,stain('926f48'));
   if(k%3===1){
    const {beam}=carpentry(b);
    beam([p[0]*1.01,-1.84,p[1]*1.01],[r[0]*1.014,-.148,r[1]*1.014],.171,.141,'654230');
   }
  }
 }
}

function wear(b,q){
 // Carbon on the stone follows the arc of a worker swinging the pipe
 // into the tank. The two cold cuts are the width of its old rest.
 const {at}=q;
 const to=(t,w)=>at(.03+3.21*t,(-.281-1.81*t-1.1*t*t)+w);
 for(const [width,color,h]of [[1.107,'4d4340',.003],[.747,'423839',.005],[.316,'392f32',.007]]){
  for(let i=0;i<9;i++){
   const a=i/9,e=(i+1)/9,cut=t=>width*(1-t*.67);
   b.cap([to(a,-cut(a)),to(e,-cut(e)),to(e,cut(e)),to(a,cut(a))],h,stain(color));
  }
 }
 for(const k of [-1,1])for(let i=0;i<6;i++){
  const u=i*.149;
  b.line(to(u,-.18*k),to(u+.141,-.18*k),.033,.013,stain('766351'));
 }
}

function basin(b,q){
 const {at,shape,start,end,half}=q;
 b.cap(shape(.172),.018,stain('2a2927'));
 b.cap(shape(.129),.022,stain('7b5a38'));
 b.cap(shape(.063),.027,stain('bd955d'));
 b.cap(shape(),.031,stain('163e43'));
 b.cap(shape(-.073),.032,stain('266468'));
 const w=half-.178;
 for(let i=0;i<6;i++){
  const t=start+.47+i*.34;
  const a=i%2?-.325:-w,c=i%2?w:.297;
  b.cap([at(t,a),at(t+.13,c),at(t+.18,c),at(t+.046,a)],.036,
   stain(i%2?'427e7c':'327574'),.027);
 }
 for(const k of [-1,1]){
  b.line(at(start+.35,half*k),at(end-.35,half*k),.04,.039,stain('d1b278'));
  for(const d of [start+.48,end-.48])
   b.line(at(d,k*(half+.178)),at(d,k*(half-.043)),.115,.044,stain('5a4235'));
 }
}

// Blown bulbs are slightly flat, with an uneven lip and a wrapped
// thread of coloured glass along one side, as in the letter in this room.
function bulb(b,at,size,cold){
 const {lathe,face}=carpentry(b),f=(x,y,z)=>at(x*size,y*size,.769*z*size);
 const glass=cold?['29626a','4e9390','347477','286565']:['88421d','bf732f','df9e43','c4782e'];
 lathe(f,[[-.405,.083],[-.342,.302,glass,.047],[-.095,.462,glass,.097],
  [.157,.411,glass,.126],[.336,.23,glass,.088],[.397,.095,'775a38'],[.548,.083,'9b743d']],11);
 face([f(-.31,.126,.298),f(-.17,-.114,.444),f(-.231,.14,.391),f(-.286,.197,.299)],
  cold?'b0dacc':'fce6aa',.16);
}

function dryingBay(o,b){
 // Hang the raw, uneven test pieces over the water on the northwest
 // side. Leave the landing from Apron and the path to the well open.
 const [x,y]=o.edge[6],[qx,qy]=o.edge[7];
 const at=frame(x,0,y,Math.atan2(qy-y,qx-x)),length=hypot(qx-x,qy-y);
 const {beam,face}=carpentry(b);
 for(const u of [.28,length-.28]){
  beam(at(u,-2.91,-.38),at(u,3.089,-.38),.21,.198,'4a3025');
  beam(at(u,-2.1,-.38),at(u,-.31,-1.752),.159,.147,'745335');
  beam(at(u,1.685,-.387),at(u,2.945,-1.467),.126,.152,'785138');
  beam(at(u,2.54,-.107),at(u,3.611,-2.06),.156,.149,'83603d');
  beam(at(u,.046,-.38),at(u,.17,-.38),.24,.237,'a57943');
 }
 beam(at(-.15,2.634,-.327),at(length+.15,2.634,-.327),.146,.137,'906340');
 beam(at(-.15,2.498,-.283),at(length+.15,2.498,-.283),.069,.065,'593727');
 beam(at(0,-.143,-.966),at(length,-.143,-.966),1.643,.241,'533b2a');
 for(let i=0;i<10;i++){
  const a=-.183+(length+.366)*i/10,c=a+(length+.366)/10-.028;
  face([at(a,2.645,-.22),at(c,2.645,-.22),at(c,3.742,-2.193),at(a,3.742,-2.193)],
    i%3?'433c35':'584a3b');
  beam(at(a,2.616,-.226),at(a,3.773,-2.19),.078,.114,'68503a');
 }
 const pins=[[.828,.618,.793],[1.855,.943,.626],[2.443,.331,.482],
  [3.222,.699,.758],[4.325,.987,.597]];
 for(const [i,[u,h,r]]of pins.entries()){
  const v=i%2?-.792:-.486;
  beam(at(u,2.533,-.325),at(u,h+r*.42,v),.032,.026,'b39862');
  bulb(b,(dx,dy,dz)=>at(u+dx,h+dy*(i%2?.866:1.216),v+dz),r,i%3!==0);
 }
}

function wingInlay(b,x,y,angle){
 const at=frame(x,0,y,angle),{face}=carpentry(b);
 for(const k of [-1,1]){
  face([at(0,.023,.086),at(.63*k,.023,-.438),at(.527*k,.023,.02),
   at(.278*k,.023,.123)],k===1?'537873':'647768');
  face([at(.091*k,.023,.119),at(.366*k,.023,.15),at(.429*k,.023,.437)],
   k===1?'945d32':'966b37');
  face([at(.102*k,.024,.032),at(.379*k,.024,-.168),at(.309*k,.024,-.065)],'996b40');
 }
}

function bench(q,batch,mat,group){
 const b=batch(),{beam,lathe}=carpentry(b);
 const seat=new T.Group();
 seat.name=q.east?'EastGlassLathe':'WestGlassLathe';
 seat.position.set(q.x,0,q.y);seat.rotation.y=-Math.atan2(q.v,q.u);
 lathe(frame(0,0,0),[[.012,.776],[.17,.774,'422e23'],[.238,.692,'987344'],
  [.424,.652,'5f4230'],[.467,.684,'b48244'],[.538,.578,'67432b']],12);
 lathe(frame(-.31,.521,0),[[.01,.368],[.31,.375,'53382b'],[.384,.26,'b17a3d'],
  [.398,.219,'412821'],[.405,.17,'de7e36',.144]],10);
 for(const k of [-1,1]){
  beam([-.326,.48,.429*k],[.441,.58,.418*k],.111,.104,'352524');
  beam([.041,.455,k*.352],[.041,1.126,k*.314],.108,.096,'8f572f');
  beam([.041,1.09,k*.327],[.041,1.149,k*.065],.085,.068,'c78e4a');
  beam([-.41,.486,k*.286],[.041,.934,k*.312],.082,.067,'5e3a26');
 }
 const lip=(q.east?1:-1)*.407;
 beam([-.211,.568,lip],[.431,.568,lip],.132,.118,'493127');
 beam([-.241,.652,lip],[.475,.652,lip],.201,.062,'956535');
 const tool=batch(),hand=carpentry(tool);
 hand.beam([-.644,0,0],[.354,0,0],.061,.061,'665544');
 hand.beam([-.661,0,0],[-.311,0,0],.101,.108,'ad7b39');
 bulb(tool,(x,y,z)=>[.439+y,z,x],.497,q.east);
 const pipe=tool.bake(mat);pipe.name='Blowpipe';pipe.position.set(.042,1.153,0);
 seat.add(b.bake(mat),pipe);group.add(seat);
 // The finished off-round beads lie flat on the same wooden rest.
 // The old letter explains why the children chose the misshapen ones.
 const work=batch();
 for(let i=0;i<3;i++){
  const u=-.125+i*.244;
  bulb(work,(x,y,z)=>[u+x,.717+y*.43,lip+z],.219,(i===1)!==q.east);
 }
 const beads=work.bake(mat);beads.name='FlatBeads';beads.visible=false;seat.add(beads);
 const ripples=batch();
 for(let k=0;k<3;k++){
  const d=.31+k*.744;
  ripples.line(q.at(q.start+d,-.429),q.at(q.start+d+.196,.484),.064,.047,stain('92d4c4'),.148);
 }
 const flash=ripples.bake(mat);flash.visible=false;group.add(flash);
 return (wet,reduced,settled)=>{
  const drive=wet&&wet.east===q.east;
  const press=drive?(reduced?.73:clamp(wet.progress)):0;
  beads.visible=settled;
  pipe.rotation.z=settled?-.314:-.067-.882*press;
  pipe.rotation.x=press*2.642;
  flash.visible=!!drive;
  const travel=(press-.5)*.322;
  flash.position.set(q.u*travel,0,q.v*travel);
 };
}

export function mountGlasshouse(o,batch,mat,group,clip,lanes){
 if(o.id!==glassRoom)return null;
 const b=batch(),stations=troughs(o);
 tileFloor(o,b,clip,lanes);
 dryingBay(o,b);
 wingInlay(b,-7.053,-7.023,-.614);
 wingInlay(b,6.03,4.03,.446);
 for(const q of stations){wear(b,q);basin(b,q);}
 const stone=b.bake(mat);stone.name='GlasshouseFloor';group.add(stone);
 const tools=stations.map(q=>bench(q,batch,mat,group));
 return (s,t,f)=>{
  const z=s.id===glassRoom&&s.fight?.strokes?.find(q=>q.kind==='bead'&&!q.cut&&!q.hit&&q.t<q.life);
  const basin=z&&beadPair(s,z)?.quenched;
  const wet=basin&&{east:basin.east,progress:clamp(z.t/z.wind)*clamp((z.life-z.t)/.259)};
  const settled=!!s.done[glassRoom]&&!(s.id===glassRoom&&s.fight);
  for(const tool of tools)tool(wet,f.reduced,settled);
 };
}

const workshopLinks=new Set(['PropsToGlassShed','ApronToGlassShed','GlassShedToLightwell','GlassShedToFrit']);
// Dress only the four old level treads. In particular the lifted return
// from Manyfaces still owns its own surface, grade and gate.
export function glassLanding(way,batch,light){
 if(!workshopLinks.has(way.slug))return null;
 const mat=light.material();
 mat.uniforms.printGain={value:0};
 mat.uniforms.bakedClay={value:.249};
 mat.uniforms.quay={value:.71};
 const b=batch(),near=way.street===glassRoom;
 const points=near?way.points:way.points.toReversed(),w=way.width*.5;
 const normals=points.slice(1).map(([x,y],i)=>{
  const a=points[i],dx=x-a[0],dy=y-a[1],d=hypot(dx,dy);
  return [-dy/d,dx/d];
 });
 const corners=points.map((p,i)=>{
  const left=normals[i-1]||normals[i],right=normals[i]||left;
  const s=1+left[0]*right[0]+left[1]*right[1];
  const normal=left.map((u,j)=>(u+right[j])/s);
  return offset=>p.map((v,j)=>v+normal[j]*offset);
 });
 const mirror=way.end==='Lightwell',dry=way.street==='Apron'||way.street==='Props';
 for(let i=0;i<points.length-1;i++){
  const [x,y]=points[i],[u,v]=points[i+1],len=hypot(u-x,v-y);
  const at=(t,off)=>mix(corners[i](off),corners[i+1](off),t);
  const block=(t0,t1,a,c)=>[at(t0,a),at(t1,a),at(t1,c),at(t0,c)];
  b.cap(block(0,1,-w,w),-.244,stain('322e2b'));
  const count=Math.ceil(len/(dry?1.08:1.512));
  const course=i===0?['615a51','5e5651','5f5b56']:
    dry?['785338','68442f','77573e']:mirror?['466568','4b6662','42615e']:['634c4f','5c4950','665255'];
  for(let j=0;j<count;j++){
   const a=j/count,c=(j+1)/count-.021/len;
   const seam=sin(j*1.634)*w*.54;
   b.cap(block(a,c,-w,seam-.014),-.076,stain(course[j%3]));
   b.cap(block(a,c,seam,w),-.076,stain(course[(j+2)%3]));
  }
  for(const k of [-1,1]){
   const a=at(0,k*w),c=at(1,k*w);
   b.side(k>0?c:a,k>0?a:c,-1.913,-.056,stain('453529'));
   // One flush cut on the open side. Nothing rises over the turning
   // traveller or forms repeating posts against the water.
   b.line(at(0,k*(w-.088)),at(1,k*(w-.088)),.124,-.055,stain('977251'));
  }
  if(i===0){
   const k=mirror||way.street==='Props'?1:-1;
   for(let m=0;m<5;m++){
    const a=.152+m*.148,c=a+.148;
    const soot=(t,d)=>at(t,k*w*(.483-.432*t)+d*(.401-.36*t));
    b.cap([soot(a,-1),soot(c,-1),soot(c,1),soot(a,1)],-.062,stain(m<3?'453a35':'574844'));
   }
   const [px,py]=at(.782,-k*(w-.981));
   // These small chips survive near the original coloured glass,
   // away from the quench mouth and the hero's feet.
   const chip=frame(px,-.054,py,Math.atan2(v-y,u-x));
   const {face}=carpentry(b);
   for(const d of [-1,1]){
    face([chip(0,0,0),chip(.392,0,.421*d),chip(-.063,0,.279*d)],mirror?'559189':'998158');
    face([chip(-.064,0,.054*d),chip(-.081,0,.306*d),chip(-.328,0,.21*d)],'60837e');
   }
  }
 }
 const mesh=b.bake(mat);mesh.name='GlassTread_'+way.slug;
 return mesh;
}

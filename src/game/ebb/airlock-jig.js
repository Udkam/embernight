import {airPull,airCell,airDock,airGoal,airStops,airSpacing} from './airlock-layout.js';
import {guideLip} from './airlock-haul.js';
import {carpentry,frame} from './festival-joinery.js';

const {PI}=Math;
// Four fixed picker drums draw the traveller along the pool rim.
// Only the selected line rides above the water. The others are paid
// back into the little troughs at the foot of the timber.
function rails(b){
 const {beam,lathe}=carpentry(b);
 for(const [dx,dz] of airPull){
  const at=(u,h,v)=>[dx*v-dz*u,h,dz*v+dx*u];
  const centre=(u,h,v)=>at(u,h,guideLip+v);
  const cleat=(u,h,v)=>at(u,h,airDock+v);
  beam(centre(-3.816,.058,0),centre(3.816,.058,0),.236,.093,'463324');
  for(const side of [-1,1]){
   beam(centre(-3.89,.098,.087*side),centre(3.89,.098,.087*side),.052,.05,'93673b');
   beam(cleat(.26*side,.079,-.153),centre(.26*side,.079,0),.257,.113,'4f3824');
   beam(cleat(.333*side,.149,-.35),centre(.333*side,.149,.172),.038,.053,'b48249');
   beam(cleat(.483*side,.126,-.548),cleat(.483*side,.123,.211),.193,.243,'7b502f');
   beam(cleat(.431*side,.249,.063),cleat(.568*side,.31,.063),.264,.219,'b77839');
  }
  lathe(centre,[[.064,.386],[.165,.358,'54412e'],[.203,.277,'94652e'],[.263,.286,'4a3425'],
   [.294,.317,'c2945a'],[.329,.171,'8e5f38'],[.368,.125,'b79e72']],10);
  const drum=(u,h,v)=>cleat(h,.245+v,u-.48);
  lathe(drum,[[-.435,.227],[-.29,.248,'81512d'],[-.28,.162,'432818'],[.28,.164,'a37c46'],
   [.323,.238,'67472c'],[.419,.217,'b68145']],12);
  for(let i=0;i<4;i++){
   const x=airCell(i).x;
   beam(centre(x,.119,-.233),centre(x,.119,.101),.111,.059,'d7af6c');
  }
 }
}
function ribTops(b){
 const {beam,lathe}=carpentry(b);
 for(const [i,slot] of airStops.entries()){
  const p=airCell(slot),at=frame(p.x,0,p.y);
  const arc=(x,v)=>at(x,.604-.365*x*x,v);
  for(const k of [-1,1]){
   for(let n=0;n<4;n++){
    const u=-.78+n*.39;
    beam(arc(u,k*.316),arc(u+.39,k*.316),.318,.178,i===2?'674022':'754425');
   }
   beam(at(.524*k,.12,-.649),at(.524*k,.12,.649),.31,.199,'64381e');
   beam(at(.52*k,.469,-.562),at(.52*k,.469,.562),.167,.188,'b48543');
   // A low rubbered face on each shoulder is broad enough to hold
   // the copper box, without painting a false full-length wall.
   beam(at(-.581,.258,k*.693),at(.581,.258,k*.693),.203,.32,'563522');
  }
  lathe(at,[[.254,.337],[.569,.302,'67452c'],[.703,.29,'be8d50'],[.771,.214,'6a5136']],10);
 }
}
function joiningShoe(b){
 const {beam}=carpentry(b),at=frame(0,0,0);
 for(const k of [-1,1]){
  const edge=airSpacing*.5*k;
  beam(at(-.828,.103,edge),at(.828,.103,edge),.196,.156,'8c6835');
  for(const d of [-1,1]){
   beam(at(.818*d,.168,edge),at(.431*d,.168,edge),.167,.107,'f2d598',.227);
   beam(at(.766*d,.166,edge),at(.766*d,.166,.882*k),.144,.132,'d3ad6e',.128);
  }
 }
}
function boxHoops(b){
 const {beam,lathe}=carpentry(b);
 const at=frame(0,0,0);
 for(const s of [-1,1]){
  beam([-.556,.41,.463*s],[.556,.41,.463*s],.124,.095,'bd8340');
  for(const d of [-1,1])
   beam([.541*d,.416,.462*s],[.707*d,.172,.462*s],.145,.108,'e5b563');
  beam([.481*s,.402,-.606],[.481*s,.402,.606],.069,.103,'ca9553');
 }
 lathe(at,[[.392,.237],[.46,.259,'d09045'],[.476,.139,'d5a45b']],10);
}
function traveller(b){
 const {lathe,beam}=carpentry(b),at=frame(0,0,0);
 beam([-.382,.12,0],[.382,.12,0],.293,.178,'7e5b38');
 lathe(at,[[.113,.236],[.223,.259,'a3733f'],[.258,.169,'603d25'],[.326,.166,'b29551'],
  [.396,.23,'d9a65e'],[.436,.129,'7c5128']],10);
}
function bite(b,shut){
 const {beam}=carpentry(b);
 const core=shut?'724426':'b38a48',edge=shut?'e79b51':'ffe2a6';
 // Upturned ends touch the arriving hull, never outline an empty cell.
 for(const s of [-1,1]){
  beam([.053*s,.094,0],[.68*s,.133,0],.197,.119,core);
  beam([.337*s,.172,0],[.671*s,.195,0],.138,.116,edge,.293);
  beam([.685*s,.197,0],[.756*s,.291,.249],.154,.093,edge,.36);
 }
 if(shut)beam([-.507,.321,.009],[.507,.321,.009],.141,.176,'cf803c',.201);
}
function jaw(b){
 const {beam}=carpentry(b);
 beam([0,0,0],[0,.417,0],.181,.258,'88653d');
 beam([0,.428,0],[.28,.428,0],.243,.166,'c78a43');
 beam([.254,.404,0],[.32,.363,0],.131,.125,'f0c781');
}
function recoil(b){
 const {beam,lathe}=carpentry(b);
 const at=frame(0,0,0);
 lathe(at,[[.021,.681],[.124,.681,'513824'],[.147,.536,'916333'],[.156,.472,'3f3729']],11);
 const spool=(x,h,v)=>[h,x+.298,v];
 lathe(spool,[[-.423,.18],[-.339,.246,'71522b'],[-.292,.146,'684524'],[.306,.136,'ba8947'],
   [.36,.248,'b38341'],[.431,.225,'735333']],10);
 beam([.416,.287,.019],[.448,.544,.224],.123,.109,'c2934e');
}
export function mountAirJig(group,batch,light,buoy){
 if(!group||!batch||!light)return null;
 const mat=light.material();
 mat.uniforms.printGain={value:0};
 const make=(name,build,parent=group)=>{
  const b=batch();build(b);
  const m=b.bake(mat);m.name=name;parent.add(m);return m;
 };
 make('AirlockRaces',b=>{rails(b);ribTops(b);});
 const p=airCell(airGoal),mouth=make('AirlockMouth',joiningShoe);
 mouth.position.set(p.x,0,p.y);
 make('AirlockHoops',boxHoops,buoy);
 const shoe=make('AirlockTraveller',traveller);
 const stop=make('AirlockStopFace',b=>bite(b,false));
 const full=make('AirlockBearingFace',b=>bite(b,true));
 const release=make('AirlockRecovery',recoil);
 release.position.set(0,0,8.426);
 const clamps=[-1,1].map(side=>{
  const m=make('AirlockClasp'+side,jaw,mouth);
  m.position.set(0,.147,airSpacing*.5*side);
  m.rotation.order='YXZ';return m;
 });
 return (q,reset)=>{
  const line=q?.line;
  shoe.visible=!!line;
  full.visible=!!line?.blocked;stop.visible=!!line&&!line.blocked;
  if(line){
   const yaw=Math.atan2(-line.dx,-line.dz);
   shoe.position.set(line.carriage[0],q.strain*.054,line.carriage[1]);
   shoe.rotation.y=yaw;
   const plate=line.blocked?full:stop;
   const h=line.blocked?.125:.114;
   const sink=q.push*.082;
   plate.position.set(line.socket[0]+line.dx*sink,h-sink,line.socket[1]+line.dz*sink);
   plate.rotation.order='YXZ';plate.rotation.set(-.064+q.push*.487,yaw,0);
  }
  // Park lengthwise on the two jaws of the joint, swing upright
  // before turning inward. No cantilever crosses an oncoming bow.
  const c=q?.clamp||0;
  mouth.position.y=-.64*(q?.recess||0);
  for(const clamp of clamps){
   clamp.position.y=.147+.031*4*c*(1-c);
   clamp.rotation.z=Math.max(0,1-2*c)*1.302;
   clamp.rotation.y=(clamp.position.z<0?PI:0)+Math.max(0,c-.5)*PI;
  }
  release.visible=!!q?.showsReset;
  release.rotation.x=q?.reset?-.376:reset?-.159:0;
 };
}

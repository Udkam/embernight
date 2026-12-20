import {turnToThree} from '../swordsman.js';
import {petalRoom,petalAngle,petalDocks,petalState,petalMove,petalPose,petalBright,petalDews,petalDewTime,petalLanding} from './petal-workbench.js';

export function mountPetalWorkshop(site,put,group,batch,material,leaves=null){
 if(site.id!==petalRoom)return ()=>{};
 const basin=put('PetalCollector88',0,0,1,.118,.022);
 const trellis=petalDocks.map((p,i)=>{
  const root=put('PetalFrame88',p.x,p.y,1,turnToThree(petalAngle(i)),.014);
  const joint=root.getObjectByName('PetalTurnLeaf88'),pin=root.getObjectByName('PetalIndexLever88');
  const knot=i===6?put('PetalLastThread88',p.x,p.y,1,turnToThree(petalAngle(i)),.014):null;
  return {root,joint,pin,knot,fold:leaves?.(root,joint,pin,knot,i)};
 });
 const cup=basin.getObjectByName('PetalCollectorSeed88');
 if(leaves)cup.scale.multiplyScalar(1.517);
 const core=batch(),r=.152;
 const rim=[[r,0],[.084,-.113],[-.083,-.117],[-r,0],[-.079,.116],[.084,.12]];
 for(let i=0;i<rim.length;i++){
  const a=rim[i],b=rim[(i+1)%rim.length],f=[a[0],0,a[1]],q=[b[0],0,b[1]];
  const lip=([x,z])=>[x*.68,.092,z*.68];
  core.facet([f,q,lip(b),lip(a)],i%2?'7aa4ad':'68b9ac',true,.183);
  core.facet([lip(a),lip(b),[-.029,.141,.027]],i%3?'d3f5e6':'ffe4a2',true,.333);
  core.facet([q,f,[0,-.037,0]],i%2?'53757c':'669596',false,.045);
 }
 const gem=core.bake(material);
 const dews=petalDocks.map((_,i)=>{
  const mesh=i?gem.clone():gem;
  mesh.name='PetalDew208_'+i;mesh.visible=false;group.add(mesh);
  return mesh;
 });
 let before=null,move=null,run=null,prior=-Infinity;
 return (s,frame)=>{
  const state=petalState(s);
  if(!state)return;
  const here=s.id===site.id;
  if(run!==s||!here||s.now<prior){move=null;before=null;run=s;}
  prior=s.now;
  move=petalMove(before,state,s.now,move);
  const settle=here&&state.done?petalLanding(s):null;
  before=here?state:null;
  const q=petalPose(state,move,s.now,frame.reduced);
  if(move&&s.now>=move.at+move.duration)move=null;
  const age=settle?s.now-settle.at:petalDewTime;
  const opened=state.done&&(frame.reduced||age>=petalDewTime);
  cup.visible=opened;
  const drops=settle&&!opened?petalDews(age,settle.key,frame.reduced):null;
  for(const [i,mesh] of dews.entries()){
   const v=drops?.[i];mesh.visible=!!v?.visible;
   if(v?.visible){mesh.position.set(v.x,v.y,v.z);mesh.rotation.y=petalAngle(i)+v.u*Math.PI*1.6;
    mesh.scale.setScalar(1.086-.47*v.u**4);}
  }
  for(const [i,leaf] of trellis.entries()){
   leaf.joint.rotation.z=q[i].angle;
   leaf.pin.rotation.x=-(q[i].angle/Math.PI)*.526+q[i].pulse*.113;
   leaf.fold?.(q[i],opened,drops?.[i]);
   if(leaf.knot)leaf.knot.visible=state.done||!petalBright(state.bits,i);
  }
 };
}

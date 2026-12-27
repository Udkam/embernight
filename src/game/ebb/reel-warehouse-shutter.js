import {carpentry,frame,stain} from './festival-joinery.js';
import {crossings,roadAllowed} from './delta.js';
import {curtainPoint} from './cinema.js';

// A flyscreen on the bank, made of hinged leaves. Its two leading edges
// pull away from the aisle. No crossbar remains above the low return.
const {cos,sin,PI,sqrt,acos,min,max}=Math;
export const shutter={x:474.935,z:-95.154,half:3.79,count:6,angle:.156,duration:.91};
const width=shutter.half/shutter.count/cos(shutter.angle);
const clip=x=>min(1,max(0,x));
export function releaseClock(){
 let owner,known,t0;
 return (s,reduced=false)=>{
  const open=roadAllowed(s,crossings.UnrolledCinema);
  const wake=s===owner&&known===false&&open;
  if(owner!==s||!open)t0=null;
  owner=s;known=open;
  if(!open)return 0;
  if(wake)t0=s.now;
  if(!s.run||reduced||s.id!=='ReelFoyer'||s.fight||s.cut||s.panel||s.death||
     s.p.y<shutter.z+2.35||t0==null||s.now<t0||s.now>=t0+shutter.duration)t0=null;
  if(t0==null)return 1;
  const t=clip((s.now-t0)/shutter.duration);
  return t*t*(3-2*t);
 };
}
export function leafPose(side,i,opened){
 const c=cos(shutter.angle)*(1-.894*opened);
 const x=shutter.x+side*(shutter.half-i*width*c);
 const z=shutter.z-(i%2?width*sqrt(1-c*c):0);
 const angle=(side<0?0:PI)+(i%2?-1:1)*acos(c)*-side;
 return {x,z,angle};
}

function paintLeaf(b,side,i){
 const {face}=carpentry(b),sign=-side;
 const rect=(a,h,v,k,d,c,e=0)=>face([[a,h,d],[v,h,d],[v,k,d],[a,k,d]],c,e);
 const w=width;
 rect(0,-.51,w,4.431,0,'381f1e');
 rect(.013,.123,w-.013,4.288,.012*sign,i%2?'a0653c':'a97244',.163);
 const v=(i,t)=>side*(shutter.half-(i*width+t)*cos(shutter.angle));
 // An ochre moon over one continuous ink estuary. Work in coordinates
 // across the closed panel so the image breaks at real wooden hinges.
 const range=x=>.922+.132*x+.288*sin(x*1.82)+.125*sin(x*3.25);
 for(let j=0;j<5;j++){
  const a=w*j/5,k=w*(j+1)/5;
  const l=v(i,a),r=v(i,k);
  const band=(f,g,c,d,e=0)=>face([[a,f(l),d*sign],[k,f(r),d*sign],
   [k,g(r),d*sign],[a,g(l),d*sign]],c,e);
  const halo=x=>sqrt(max(0,1.262**2-(x+.61)**2));
  if(halo(l)||halo(r))band(x=>2.467-halo(x),x=>2.467+halo(x),'d49f61',.021,.266);
  band(()=>.147,x=>1.53+.297*sin(x*1.64+.55)+.139*cos(x*3.88),'825032',.025,.132);
  band(()=>.146,range,'412c27',.031);
  band(()=>.142,x=>.377+.086*cos(x*2.26),'222729',.035);
 }
 for(const h of [.087,.17,3.81,4.136,4.285])
  rect(0,h,w,h+.036,.039*sign,'562f20');
 for(const h of [3.898, .217]){
  rect(.101,h,w-.101,h+.156,.041*sign,'50331e');
  rect(.143,h+.019,w-.124,h+.112,.044*sign,'e0aa69',.197);
 }
 rect(-.007,-.045,.031,4.421,.041*sign,'391e15');
 if(i===shutter.count-1)rect(w-.051,-.056,w,4.427,.046*sign,'482116');
}

// The handle is inset at the real interaction point. Its grip folds
// into the floor, including when the player stands over it on an old save.
function handle(b,r){
 const {face,beam,lathe}=carpentry(b),at=frame(0,0,0);
 lathe(at,[[0,.886],[.019,.861,'33231d'],[.024,.818,'995730'],
  [.025,.779,'311e1a'],[.027,.608,'201c1c']],24);
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  b.ring([0,0],.737,.047,.031,stain('c68c4f'),4,.112,a,a+.293);
 }
 // A slotted brass wheel, with the same single square perforation
 // stamped into the two ends of the receiving ticket.
 const w=carpentry(r);
 for(const k of [-1,1]){
  w.beam([k*.132,.014,0],[k*.737,.014,0],.127,.063,'d59553',.119);
  w.beam([k*.538,.029,-.183],[k*.538,.029,.18],.158,.055,'b57034',.09);
 }
 w.lathe(at,[[.024,.22],[.049,.194,'693a20'],[.066,.152,'cd984f',.18]],12);
 r.cap([[-.067,-.067],[.067,-.067],[.067,.067],[-.067,.067]],.07,stain('481f0c'));
 for(const k of [-1,1]){
  const x=k*.193;
  beam([x,.001,-.78],[x,.001,-6.409],.089,.032,'2c1e1c');
  beam([x,.011,-.786],[x,.011,-6.409],.031,.032,'b98450');
 }
 face([[-.521,.021,-1.264],[.521,.021,-1.264],[.476,.021,-1.069],[-.44,.021,-1.069]],'68402c');
}

const axle=[481.011,4.533,-96.454];
function windlass(head,body,drum){
 const [x,h,z]=axle;
 const a=carpentry(head),b=carpentry(body),d=carpentry(drum);
 // Timber forks tied into the rear masonry. A flat box of river stones
 // pays out at the right rim as the shutter folds to the sides.
 for(const k of [-1,1]){
  const u=x+k*1.464;
  a.beam([u,-1.53,z-.44],[u,5.481,z-.44],.358,.464,'3f2920');
  a.beam([u,1.866,z-.348],[u,5.239,z+.613],.177,.239,'8b5333');
  a.beam([u-.183,h-.22,z-.83],[u+.169,h+.246,z+.193],.343,.295,'ab6c35');
 }
 a.beam([x-1.796,5.67,z-.36],[x+1.821,5.67,z-.36],.752,.273,'4d311f');
 a.beam([x+1.541,3.69,z-.473],[x+2.657,4.393,z-.158],.267,.22,'42271c');
 a.beam([x+1.259,4.542,z-.11],[x+2.847,4.542,z-.11],.38,.297,'895732');
 for(let i=0;i<16;i++){
  const u=PI*i/8,p=v=>[cos(u)*v,sin(u)*v,.486];
  const q=u+PI/8;
  d.face([p(.962),[cos(q)*.962,sin(q)*.962,.486],
   [cos(q)*.962,sin(q)*.962,-.354],[cos(u)*.962,sin(u)*.962,-.354]],i%3?'785033':'a17c53');
  d.face([p(1.081),[cos(q)*1.081,sin(q)*1.081,.486],[cos(q)*.931,sin(q)*.931,.486],p(.931)],'b78343',.079);
  if(i%2===0)d.beam(p(.189),p(.951),.132,.142,'995c2e');
 }
 d.beam([0,0,-.81],[0,0,.687],.413,.418,'c19c6d');
 const at=frame(0,0,0);
 b.lathe(at,[[-.48,.524],[.375,.547,'655244'],[.427,.47,'a37044'],[.519,.361,'604436']],6);
 for(const k of [-1,1])b.beam(at(k*.344,-.445,.18),at(k*.344,.584,.18),.093,.701,'443223');
 b.beam(at(-.396,.54,0),at(.38,.54,0),.182,.122,'302422');
}

export function mountShutter(group,batch,mat){
 const append=(b,name,at)=>{
  const mesh=b.bake(mat);mesh.name=name;mesh.position.set(...at);group.add(mesh);return mesh;
 };
 const leaves=[];
 for(const side of [-1,1])for(let i=0;i<shutter.count;i++){
  const leaf=batch();paintLeaf(leaf,side,i);
  leaves.push({side,i,mesh:append(leaf,'ReelHingedLeaf'+side+'-'+i,[0,0,0])});
 }
 const q=curtainPoint({id:'ReelFoyer'}),grip=batch(),well=batch();
 handle(well,grip);
 append(well,'ReelHandleSlot',[q.x,0,q.y]);
 const lever=append(grip,'ReelHandle',[q.x,0,q.y]);
 const head=batch(),body=batch(),drum=batch();
 windlass(head,body,drum);
 append(head,'ReelDriveForks',[0,0,0]);
 const wheel=append(drum,'ReelDrum',axle);
 const hook=[axle[0]+2.119,4.616,axle[2]-.113];
 const weight=append(body,'ReelBalance',hook),thread=batch();
 const {beam}=carpentry(thread);
 beam([0,0,0],[0,-1,0],.054,.062,'b99a66');
 const rope=append(thread,'ReelPayOut',hook);
 const time=releaseClock();
 let last=-1;
 return (s,f)=>{
  const u=time(s,f.reduced);
  if(last===u)return;
  last=u;
  for(const {side,i,mesh} of leaves){
   const pose=leafPose(side,i,u);
   mesh.position.set(pose.x,0,pose.z);mesh.rotation.y=pose.angle;
  }
  const drop=clip(u*1.106-.053)*2.693;
  lever.rotation.y=-.367+u*PI*1.574;
  wheel.rotation.z=-drop/.962;
  weight.position.y=hook[1]-1.206-drop;
  rope.scale.y=hook[1]-weight.position.y-.522;
 };
}

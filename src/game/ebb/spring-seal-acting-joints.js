import {Quaternion,Vector3} from '../../vendor/three.min.js';
import {bendSurface} from './spring-critters-skin.js';

const {min,max}=Math;
const limbs=new WeakMap(),crowns=new WeakMap();
const ramp=x=>{x=min(1,max(0,x));return x*x*(3-2*x);};
const socket=new Vector3(),elbow=new Vector3(),inverse=new Quaternion();
const oldAxis=new Vector3(),bent=new Vector3(),rotation=new Quaternion();

// The seal and the fingers belong to the hand. Skin back from this
// rigid end to the shoulder, including when both hands close on A-Que.
// These are the first two sweeps in spring-seal-model.arm. The knuckles,
// loop, relief and every point of the contact square keep their bind pose.
function sleeve(arm,sign){
 const skin=bendSurface(arm,1.75);
 const hinge=skin.joint('Elbow',sign*.253,-.075,.26);
 const shoulder=skin.joint('Shoulder',0,0,0,hinge);
 const wrist=new Vector3(sign*.446,.061,.511);
 function bind(start,rows,around,centre){
  for(let j=0;j<rows;j++){
   const first=j<centre,weight=first?ramp(1-j/centre):ramp(1-(j-centre)/(rows-1-centre));
   if(!weight)continue;
   for(let k=0;k<around;k++)skin.bind(first?shoulder:hinge,start+j*around+k,weight);
  }
 }
 bind(0,13,14,8);
 bind(13*14,15,28,8);
 return {hinge,shoulder,wrist,update:skin.update};
}

function align(q,a,b){
 if(b.lengthSq()<1e-7)return q.identity();
 q.setFromUnitVectors(a.normalize(),b.normalize());
 // A captive arm can fold almost back onto itself. Do not turn the
 // sleeve inside out when the wrist passes close to the shoulder.
 if(q.w<.924){
  rotation.copy(q);
  q.identity().slerp(rotation,.39/Math.acos(rotation.w));
 }
 return q;
}

export function sealSleeve(arm,sign,raise,brace,drag){
 let rig=limbs.get(arm);
 if(!rig){rig=sleeve(arm,sign);limbs.set(arm,rig);}
 const {hinge,shoulder,wrist}=rig;
 inverse.copy(arm.quaternion).invert();
 socket.set(sign*(.567+.024*brace),.251+.081*raise,.066+.055*drag)
  .sub(arm.position).applyQuaternion(inverse);
 // The elbow takes up the slack outside the jacket, never inside it.
 elbow.copy(hinge.origin).addScaledVector(socket,.49);
 elbow.add(bent.set(sign*(.033+.075*brace),-.057-.069*drag,-.064*raise).applyQuaternion(inverse));
 hinge.node.position.copy(elbow);
 align(hinge.node.quaternion,oldAxis.subVectors(hinge.origin,wrist),bent.subVectors(elbow,wrist));
 inverse.copy(hinge.node.quaternion).invert();
 shoulder.node.position.subVectors(socket,elbow).applyQuaternion(inverse);
 align(shoulder.node.quaternion,oldAxis.copy(hinge.origin).negate(),
   bent.subVectors(socket,elbow)).premultiply(inverse);
 rig.update();
}

// The two thin brass fins lag the visor. The bent paper tally at the
// back has a second, lighter hinge above the two retaining jaws.
function hat(head){
 const skin=bendSurface(head,.36),p=skin.points;
 const left=skin.joint('FinL',-.31,.55,.03),right=skin.joint('FinR',.31,.55,.03);
 const tab=skin.joint('Tally',0,.96,-.217);
 const tip=skin.joint('TallyEnd',0,1.072,-.274,tab);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i);
  if(i>=p.count-13*10){
   if(y>1.072)skin.bind(tip,i,ramp((y-1.072)/.08));
   else if(y>.96)skin.bind(tab,i,ramp((y-.96)/.066));
  }else if(y>.45&&Math.abs(x)>.45)skin.bind(x<0?left:right,i,ramp((Math.abs(x)-.45)/.17));
 }
 return {left,right,tab,tip,update:skin.update};
}

export function sealTally(head,tilt,bend,trail){
 let rig=crowns.get(head);
 if(!rig){rig=hat(head);crowns.set(head,rig);}
 rig.left.rotation.z=tilt-.084*bend;
 rig.right.rotation.z=tilt+.084*bend;
 rig.tab.rotation.set(.28*bend,-.56*tilt,1.3*tilt);
 rig.tip.rotation.set(.44*trail,.35*tilt,tilt);
 rig.update();
}

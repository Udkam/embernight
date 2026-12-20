import * as T from '../../vendor/three.min.js';
import {carpentry,frame,interp} from '../ebb/festival-joinery.js';
import {hullPoint} from './keel-yard-hull.js';
import {benchEye,dryFitReturn,fitState} from './keel-fit.js';

const {sin,cos,min,max}=Math;
const up=new T.Vector3(0,1,0),axis=new T.Vector3(),origin=new T.Vector3(),aim=new T.Quaternion();
const pin=new T.Vector3(-.101,-.343+.074*cos(.54),.34+.074*sin(.54));
const local=pin.clone().normalize(),samples=new WeakMap();
const ease=x=>{const t=min(1,max(0,x));return t*t*(3-2*t);};
const eye=[benchEye.x,benchEye.z,benchEye.y];
const weight=(state,reduced)=>!state.seated?reduced?1:.64+.36*ease(state.elapsed/.133):
 reduced?0:1-ease(state.elapsed/.291);

// Keep the boots on the ordinary backing-up gait. The player's saved aim,
// attack direction and movement vector still belong to the input handler.
export function braced(s,p,f){
 const state=fitState(s);
 if(!state||p!==s.p||f.mode!=='play'||f.hide||f.wardrobe||f.river||f.home)return;
 const k=weight(state,f.reduced);
 if(!k)return;
 const front=-Math.PI*.5+.137;
 const delta=Math.atan2(sin(front-p.a),cos(front-p.a));
 return {...p,a:state.seated?p.a+delta*k:front};
}

// The painter sees the posed copper palm stud in world metres, after
// foot planting. Nothing here changes collision, facing or control input.
export function steady(s,hero,f,place){
 const state=fitState(s);
 samples.delete(s);
 if(!state||!hero.root.visible||f.mode!=='play'||f.wardrobe||f.river||f.home)return;
 const m=hero.parts,arm=m.ArmL;
 const k=weight(state,f.reduced);
 if(!k)return;
 const draw=state.draw;
 // Set the grip outside the cheek and lean into the opposite heel.
 // The right hand carries the blade low, clear of the moving return.
 function pull(part,x,y,z){
  const r=part.rotation;
  r.set(r.x+(x-r.x)*k,r.y+(y-r.y)*k,r.z+(z-r.z)*k,r.order);
 }
 pull(m.Mantle,-.075-.131*draw,.103+.094*draw,-.264);
 pull(m.Visor,.142+.097*draw,-.156,.133);
 pull(m.ArmR,-.151,.124,.157);
 pull(m.Moonblade,.038,1.996,-.071);
 arm.parent.updateWorldMatrix(true,false);
 axis.set(.421,.128+.043*draw,-.221+.148*draw);
 arm.parent.worldToLocal(axis.add(arm.parent.getWorldPosition(origin))).normalize();
 aim.setFromUnitVectors(local,axis);
 arm.quaternion.slerp(aim,k);
 if(state.seated)return;
 arm.updateWorldMatrix(true,false);
 const palm=place(arm,pin.x,pin.y,pin.z);
 samples.set(s,{palm,body:s.p,at:s.now});
}
export function tether(s){
 const sample=samples.get(s);
 return sample&&sample.at===s.now&&sample.body===s.p&&fitState(s)?.seated===false?sample.palm:null;
}

// Plane the steamed end of the timber on the bench. A leather shoe keeps
// the two ends aligned while the longer half turns into the bow socket.
export const timberHeel=Object.freeze([-30.08,2.407,34.23]);
const bow=hullPoint(.987,.327,1);
export const timberSeat=Object.freeze([bow[0]+.208,bow[1],bow[2]+.131]);
const roller=[timberSeat[0],timberSeat[1]-.437,timberSeat[2]+.166];
const tie=[timberSeat[0],timberSeat[1],timberSeat[2]+.131];
const layoff=-.201;
const moving=(end,a)=>{
 const [x,h,y]=timberHeel,u=end[0]-x,v=end[1]-h;
 return [x+u*cos(a)-v*sin(a),h+v*cos(a)+u*sin(a),end[2]];
};
export function fittings(b){
 const {beam,lathe,cord}=carpentry(b);
 const [x,h,y]=timberSeat;
 beam([x-.335,h-.204,y],[x+.211,h-.204,y],.51,.192,'835936');
 beam([x-.256,h-.196,y-.203],[x-.256,h+.197,y-.203],.14,.167,'b08344');
 beam([x-.343,h-.433,y-.013],roller,.168,.166,'4e3629');
 // Return under the bench. Two bearing cheeks hold the line away from
 // the open door and carry the same downward pull as the actual wrist.
 const guide=[-32.582,2.171,34.792];
 for(const c of [eye,guide,roller]){
  const at=frame(...c);
  lathe((x,z,y)=>at(x,y,z),[[-.153,.149],[.009,.158,'62422a'],[.078,.134,'bc8441'],[.124,.061,'eaba60',.128]],10);
 }
 cord(eye,guide,.044,.043,'c79c61');
 cord(guide,roller,.031,.043,'c79c61');
 beam([-30.127,2.265,34.238],[-30.127,2.265,34.697],.175,.136,'815336');
}
export function testRib(b){
 const {beam}=carpentry(b);
 const shape=[timberHeel,[-30.759,2.365,34.356],[-31.523,2.312,34.459],
  [-32.185,2.347,34.56],[-32.506,2.425,34.698],[-32.653,2.506,34.91],
  [-32.819,2.567,35.374],[-33.013,2.63,35.673],timberSeat];
 for(let i=1;i<shape.length;i++){
  const a=shape[i-1],d=shape[i];
  beam(interp(a,d,-.032),interp(a,d,1.032),.234,.196,i<3?'c48a4d':'dca359');
 }
 beam(shape.at(-2),timberSeat,.254,.211,'d09643',.113);
 beam(timberSeat,tie,.126,.127,'694931');
}

// Orient a unit span between the two hardware centres. The y-axis of
// the mesh is its length. No new geometry is allocated as the arm moves.
function span(mesh,a,z){
 mesh.position.set(...a);
 axis.set(...z).sub(mesh.position);
 const length=axis.length();
 if(length<.001){mesh.visible=false;return;}
 mesh.scale.y=length;
 mesh.quaternion.setFromUnitVectors(up,axis.normalize());
}

export function mountFit(add,shaving){
 const rib=add('KeelTrialRib',testRib);
 rib.geometry.translate(...timberHeel.map(x=>-x));rib.position.set(...timberHeel);
 const wire=b=>carpentry(b).beam([0,0,0],[0,1,0],.059,.057,'eeae5a',.164);
 const line=add('KeelHandLine',wire),stop=add('KeelBowLine',wire);
 const strip=add('KeelTestStrip',shaving),attr=strip.geometry.attributes.position,rest=attr.array.slice();
 let fold=-1,turn=1;
 return (s,f,visible)=>{
  strip.visible=stop.visible=rib.visible=visible;
  line.visible=false;
  if(!visible)return null;
  const state=fitState(s),p=state&&tether(s),t=state?.elapsed??0;
  const lift=state?.seated?1-ease((t-dryFitReturn+.52)/.52):state?.draw||0;
  const theta=layoff*(1-lift);
  if(theta!==turn){
   rib.rotation.z=theta;turn=theta;
   span(stop,roller,moving(tie,theta));
  }
  if(p){
   line.visible=true;
   span(line,eye,[p.x,p.z,p.y]);
  }
  // The loose end of the shaving already rests on the sill. The top
  // buckles and falls as the load comes off the shoe.
  const fall=state?.seated?(f.reduced?1:ease(t/.381))*lift:0;
  if(fold!==fall){
   for(let i=0;i<rest.length;i+=3){
    const h=rest[i+1]-1.48,a=max(0,min(1,h/.794));
    attr.array[i]=rest[i]-.371*fall*a;
    attr.array[i+1]=rest[i+1]+(.009+.013*a-h)*fall;
    attr.array[i+2]=rest[i+2]+.868*a*fall;
   }
   fold=fall;attr.needsUpdate=true;
  }
  if(!state)return null;
  const ask=state.seated?1:f.reduced?1:ease(t/.166);
  const release=state.seated?f.reduced?1:ease((t-.107)/.453):0;
  return {load:lift,press:(.42*ask+.58*lift)*(1-release),look:lift*release};
 };
}

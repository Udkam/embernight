import {Vector3,Quaternion,Euler} from '../../vendor/three.min.js';
import {martenSlope,slopePad,slopeHock,slopeLift,downhillReach} from './spring-marten-slope.js';
import {launchStep} from './spring-marten-forms.js';

const {min,max,sin,cos,hypot,sqrt}=Math;
const sides=[['L',-1,{rotation:new Quaternion()}],['R',1,{rotation:new Quaternion()}]];
const direction=new Vector3(),pole=new Vector3(),knee=new Vector3();
const rest=new Vector3(),ankle=new Vector3(),hock=new Vector3();
const shinWorld=new Quaternion(),angles=new Euler();
const mix=(x,y,w)=>x+(y-x)*w;
// The cue arrives at one. Let the weight settle over its first quarter
// instead of dropping the whole pelvis on the first tick of a command.
const transfer=remaining=>remaining*min(1,4*(1-remaining));

// The ankle is behind the toes, not directly above the middle of a boot.
// Yaw does not affect height. Pitch rolls over the rear lip, central rear
// pad, side toes and finally the front lip of the middle toe (metres).
function sole(tilt){
  const c=cos(tilt),s=sin(tilt);
  return max(.07076*c-.04483*s,.081*c+.00857*s,.081*c+.06943*s,
    .079*c+.124*s,.079*c+.136*s,.079*c+.165*s,.07863*c+.19192*s);
}

// Solve in Pilgrim space. Rest vectors include the actual outward splay
// and the small forward bend of the shin. Never resize or move a bone.
function solve(hip,shin,heel,side,x,y,z,footWorld,slope){
  const a=shin.position,b=heel.position,l=a.length(),r=b.length();
  ankle.set(x,y,z).sub(hip.position);
  const radius=max(.09,min(l+r-.002,ankle.length()));
  const along=(radius*radius+l*l-r*r)/(2*radius);
  direction.copy(ankle).normalize();
  pole.set(side*.11,0,1);
  pole.addScaledVector(direction,-pole.dot(direction)).normalize();
  knee.copy(direction).multiplyScalar(along).addScaledVector(pole,sqrt(max(0,l*l-along*along)));
  ankle.copy(direction).multiplyScalar(radius).sub(knee).normalize();
  shinWorld.setFromUnitVectors(rest.copy(b).normalize(),ankle);
  // Hock belongs to the shin, so it cannot use the heel's toe-roll angle.
  const lip=-hock.set(side*.02981,-.27977,-.03773).applyQuaternion(shinWorld).y;
  const low=hip.position.y+knee.y-(slope?
    slopeHock(slope,hip.position.x+knee.x,hip.position.z+knee.z,side,shinWorld):lip);
  hip.quaternion.setFromUnitVectors(rest.copy(a).normalize(),knee.normalize());
  shin.quaternion.copy(hip.quaternion).invert().multiply(shinWorld);
  heel.quaternion.copy(shinWorld).invert().multiply(footWorld);
  return low;
}

// Called identically for the live mesh and the meshless historical grip.
// Only the vertical presentation offset and the two leg chains are owned here.
export function poseMartenPaws(actor,p,now,pose){
  const {parts:m,root}=actor;
  const {roll=0,strike=0,parry=0,charge=0,ouch=0,end=0,hip,bank=0,skim=0}=pose;
  const brace=max(.039*strike,.029*charge,.032*parry,.022*ouch);
  const flight=min(now.liftL,now.liftR);
  const weight=max(transfer(now.start),transfer(now.brake),transfer(now.pivot),Math.abs(now.turn));
  const down=.011+.028*now.run+.013*weight+.043*now.land+brace+(pose.crouch||0);
  // The recorded pelvis is high at walking midstance, low at running
  // midstance. Only add the marten's short flight arc as it starts bounding.
  const gait=Number.isFinite(hip)&&now.run>0&&!p.swing&&!p.dodge;
  const bound=gait?.224*min(1,max(0,(now.run-.56)/.4)):.46;
  let offset=-.005-down+bound*flight+(gait?hip:0);
  for(const [key] of sides){
    // At full extension the 429 mm leg has little horizontal travel left.
    // Yield at the hip to keep a loaded ankle within reach on a tight turn.
    if(!now['load'+key])continue;
    const origin=m['Thigh'+key].position;
    const d=hypot(now['x'+key]-origin.x,now['z'+key]-origin.z);
    const length=m['Shin'+key].position.length()+m['Heel'+key].position.length()-.003;
    offset=min(offset,.083-origin.y+sqrt(max(0,length*length-d*d)));
  }
  const slope=martenSlope(root,p,pose,offset);
  const base=offset;
  if(slope)offset-=slope.bend;
  for(const [key,side,foot] of sides){
    // The near hock folds beneath the body while the other paw sweeps
    // behind it. Both cues end in flight; planted pads keep their anchors.
    const tuck=max(0,side*bank),trail=max(0,-side*bank);
    foot.x=mix(now['x'+key],side*.154,roll)+side*(.084*trail+.061*tuck);
    foot.z=mix(now['z'+key],side*.155-.055,roll)+.11*tuck-.17*trail+side*.074*skim;
    foot.tilt=mix(now['tilt'+key],.49-side*.343,roll)+.63*trail+.29*tuck-.202*side*skim;
    foot.lift=mix(now['lift'+key]-.34*flight,.086-.034*side,roll)+.117*tuck+.035*trail+
      (side<0?.051:-.026)*skim;
    foot.toe=now['toe'+key];
    if(now.launch&&!pose.story&&!pose.inspect&&!end)launchStep(now,side,foot,pose.reduced?.47:1);
    const {toe,tilt,lift}=foot;
    foot.rotation.setFromEuler(angles.set(tilt,toe,0,'YXZ'));
    foot.flat=sole(tilt);
    if(slope){
      if(!now['load'+key]&&!p.dodge&&!p.swing){
        // Shorten the uphill part of the free step. Bring the toe up
        // under the chest before reaching past the hanging lantern.
        const grade=min(1,max(0,(slope.dz-.18)/.21));
        const up=min(1,max(0,lift/.07));
        foot.z-=.37*max(0,foot.z-.08)*grade*up*now.run;
        downhillReach(slope,foot,side);
      }
      const {x,z}=foot;
      foot.sole=slopePad(slope,x,z,side,toe,lift,foot.rotation);
      const origin=m['Thigh'+key].position;
      const length=m['Shin'+key].position.length()+m['Heel'+key].position.length()-.003;
      const d2=(x-origin.x)**2+(z-origin.z)**2;
      const limit=foot.sole+lift+slope.air+.002-origin.y+sqrt(max(0,length*length-d2));
      const planted=max(0,1-(lift+slope.air)/.057);
      const neutral=base-slope.bend;
      offset=min(offset,neutral-min(.036,max(0,neutral-limit))*planted);
    }
  }
  root.position.y=mix((p.floor||0)+(p.z||0)+offset*root.scale.y,root.position.y,end);
  for(const [key,side,foot] of sides){
    const hip=m['Thigh'+key],shin=m['Shin'+key],heel=m['Heel'+key];
    const {x,z,lift,rotation}=foot;
    const bottom=(slope?min(lift,.015)-slope.air:lift)-offset+.002;
    const y=slope?slopeLift(slope,lift,foot.sole,foot.flat,offset-base)-offset+.002:bottom+foot.flat;
    const low=solve(hip,shin,heel,side,x,y,z,rotation,slope);
    if(low<bottom)solve(hip,shin,heel,side,x,y+bottom-low,z,rotation,slope);
  }
}

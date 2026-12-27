import {Euler,Quaternion,Vector3} from '../../vendor/three.min.js';
import {sealSole} from './spring-seal-model.js';
import {martenMotion} from './marten-motion.js';
import {poseMartenPaws} from './marten-paws.js';

const {sin,cos,min,max,abs}=Math;
const clamp=x=>min(1,max(0,x));
const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
const angles=new Euler(),rot=new Quaternion(),pos=new Vector3(),sole=new Vector3();

// The hit test owns x and y. Lift, tuck and the return to a planted pose
// share the same clock as the hands, even when the enemy is slowed.
export function gripLift(g,reduced=false){
  if(!g?.land)return 0;
  const h=reduced?.12:.723;
  if(g.stage==='clasp')return h*.32*clamp(g.stageTime/g.clasp)**4;
  if(g.stage!=='throw')return 0;
  const u=clamp(g.stageTime/g.throwTime);
  return h*(.32*(1-u)+.83*4*u*(1-u));
}
export function rideSeal(root,g,reduced,m,p){
  if(!g)return;
  const land=g.stage==='recover',pre=g.stage==='wind';
  if(land&&(!g.land||g.stageTime>=.088))return;
  const h=gripLift(g,reduced);
  if(!m||!p){root.position.y+=h;return;}
  if((land||pre)&&(p.dodge||p.swing||p.guard||p.charge))return;
  const c=pre?0:g.stage==='clasp'?clamp(g.stageTime/g.clasp):1;
  const t=land?1:g.stage==='throw'?clamp(g.stageTime/g.throwTime):0;
  let w=land?1-ease(.016,.088,g.stageTime):1;
  if(pre){
    // Clear the hook and white plume before the blocks cross them.
    // A sidestep or an ongoing attack must retain its own performance.
    const dx=p.x-g.x,dz=p.y-g.y,r=Math.hypot(dx,dz);
    const a=Math.atan2(abs(dx*sin(g.a)-dz*cos(g.a)),dx*cos(g.a)+dz*sin(g.a));
    w=ease(-.231,-.082,g.age-g.wind)*(1-ease(.21,g.half,a))*
      (1-ease(g.reach-.31,g.reach,r))*ease(g.near,g.near+.27,r);
  }
  if(!w)return;
  const soft=reduced?.36:1;
  const catchArm=1-ease(.02,.48,t),load=ease(.04,.43,c)*(1-ease(.53,1,c));
  const air=ease(.56,1,c)*(1-ease(.53,.98,t)),sink=ease(.69,1,t);
  const lag=ease(.04,.53,t)*(1-ease(.73,1.12,t));
  // Keep the pelvis above the accepted path. The back paw uncoils after
  // the front one. Reuse the walking IK so both pads meet the actual floor.
  if(!pre){
    const now=martenMotion(p),free=ease(.48,.96,c)*(1-ease(.86,1,t));
    for(const key of ['L','R']){
      const left=key==='L',bend=air*(left?1-ease(.28,.69,t):ease(.46,.94,c));
      const leg=soft*w;
      now['x'+key]=mix(now['x'+key],left?-.189:.189,free)+leg*(left?-.056:.087)*air;
      now['z'+key]=mix(now['z'+key],.006,free)+leg*(left?.174:-.181)*air;
      now['lift'+key]=now['lift'+key]*(1-free)+leg*(.048*air+.16*bend);
      now['tilt'+key]=now['tilt'+key]*(1-free)+leg*(left?-.32:.56)*air;
      if(free)now['load'+key]=0;
    }
    poseMartenPaws({root,parts:m},p,now,{ouch:clamp((p.hurt||0)/.379),crouch:soft*w*(.066*load+.148*sink)});
    root.position.y+=h;
  }

  // The local throw axis can be in front of, beside or behind A-Que.
  // Keep the hook captive to the wrist. Brace with the other paw, then
  // pull the forearm back as the heels pass under the chest.
  const angle=g.a+root.rotation.y,lean=soft*(.47*air-.34*sink);
  const set=(bone,x,y,z)=>{
    const r=bone.rotation;
    r.set(mix(r.x,x,w),mix(r.y,y,w),mix(r.z,z,w),r.order);
  };
  set(m.Mantle,.062+.105*load+lean*sin(angle),-.16*air*soft,-.17*lag*soft-lean*cos(angle));
  set(m.Spine,.052*load+.137*lag*soft,0,0);
  set(m.Chest,.11*sink*soft,.218*lag*soft,.04*air);
  set(m.Visor,-.126+.18*load-.32*lean*sin(angle),-.154*lag,.17*lean*cos(angle));
  set(m.ArmL,-.18-.43*air,-.14,-.735*catchArm-.49*air*soft-.36*sink);
  set(m.ForearmL,-.16-.32*lag,0,-.11*catchArm);
  set(m.WristL,.26*catchArm,-.46*catchArm,.15*air);
  m.GripL.rotation.x*=1-w*catchArm;
  set(m.ArmR,.13+.4*air*soft,.035,.846*catchArm+.31*air*soft+.24*sink);
  set(m.ForearmR,-.31-.37*lag,0,.11*catchArm);
  set(m.WristR,-.26-.41*sink,-.39*catchArm,.03);
  set(m.Moonblade,.169-.4*sink,.25+.51*air,.17);
  m.Brush.rotation.x+=soft*w*(.14*load-.23*air+.39*sink);
  m.Brush.rotation.y+=w*(.94*catchArm+.28*air);
  m.Brush.rotation.z+=soft*w*(.28*lag+.16*sink);
  for(const key of ['L','R']){
    m['Ear'+key].rotation.x-=soft*w*(.36*load+.46*lag+.23*sink);
    m['Silk'+key].rotation.x+=soft*w*(.64*air-.35*lag+.34*sink);
  }
}

// Two opposed seal faces close in front of the magistrate. The wrists
// start to turn before the elbows spread, then the body follows through.
export function gripPose(g,reduced,e,target){
  const hit=!!g.land,t=g.age-g.wind,side=e?.flank>0?1:-1;
  const after=g.stage==='recover'?g.stageTime:0;
  const open=ease(.01,g.wind*.48,g.age);
  const close=ease(-.197,0,t);
  const push=hit?ease(.062,g.clasp+.058,t):ease(0,.143,t);
  const reset=ease(.077,g.recover*.959,after);
  // Only after a confirmed miss may the blocks close past the passenger.
  // The trailing heel catches the overbalance before the lead shoe lifts.
  const miss=hit?0:ease(0,.109,after)*(1-ease(.115,.267,after));
  const stumble=hit?0:ease(.124,.324,after)*(1-ease(.67,.844,after));
  const catchBack=hit?0:ease(.128,.293,after)*(1-ease(.293,.594,after));
  const loose=hit?ease(g.clasp+.007,g.clasp+.185,t):ease(.127,.348,t);
  const spread=open*(1-close);
  const soft=reduced?.55:1;
  const press=close*(1-loose);
  const weight=open*(1-reset);
  // The sector is committed. Offset the last span of the wrists only
  // inside its mouth. A miss must finish in the original direction.
  const point=g.from||(g.stage==='wind'?target:null);
  const x=point?point.x-g.x:0,z=point?point.y-g.y:0;
  const ahead=x*cos(g.a)+z*sin(g.a),across=x*sin(g.a)-z*cos(g.a);
  const offset=Math.atan2(across,ahead),r=Math.hypot(x,z);
  const meet=point?press*(hit?1:1-ease(.21,g.half,abs(offset))):0;
  const aim=offset*meet;
  const reach=mix(1.34,max(.85,min(1.9,r/(e?.size||1.426))),meet);
  const swing=push*(1-ease(.12,.5,after));
  const brace=ease(.14,.55,g.age/g.wind)*(1-ease(.13,.85,after/g.recover));
  const step=g.age/g.wind<1?ease(.15,.52,g.age/g.wind):
    1-ease(hit?.24:.379,hit?.8:.724,after/g.recover);
  return {weight,spread,press,push,loose,aim,reach,soft,side,hit,miss,catchBack,
    stumble:soft*stumble,heel:soft*.09*4*stumble*(1-stumble),
    pitch:soft*(.17*press+.186*push-.109*spread+(hit?-.132:.116)*swing),
    yaw:aim*.74+side*soft*(.21*spread-.199*swing),
    roll:side*soft*(.067*spread-.091*swing),
    lean:.164*press+.132*swing+.41*max(0,reach-1.34),
    crouch:soft*(.064*brace+.058*press-.099*swing*(hit?1:-.42)),
    stride:side*step*soft,lift:gripLift(g,reduced),
    toe:soft*.084*4*step*(1-step)};
}

export function foldSeals(g,q,e,sign,arm,body,level){
  if(!q.weight)return;
  const {spread,press,push,loose,lift,weight,aim,reach,side,hit,soft}=q;
  // Solve the stamp in actor space. Arm vertices include the red square,
  // so simply rotating the shoulders would close it inside the chest.
  const width=.382+(.674+.147*soft)*spread+.715*loose-.225*q.miss*soft;
  const depth=mix(.941-.214*spread,reach-.082,press)+.138*push;
  const high=.555+(.37+sign*side*.084)*spread*soft+.094*push+
    (hit?.146:-.215)*loose*soft+lift/e.size*press+
    soft*(.051*q.miss+.112*sign*side*q.catchBack);
  rot.setFromEuler(angles.set(-.167*spread-.3*press-.116*push,
    aim+sign*(.215+.23*spread+.075*loose),-sign*(1.52-.671*spread-.944*loose),'YXZ'));
  sealSole(sign,sole).applyQuaternion(rot);
  pos.set(sign*width*cos(aim)+depth*sin(aim),high,depth*cos(aim)-sign*width*sin(aim)).sub(sole);
  pos.sub(body.position).applyQuaternion(level);
  arm.position.lerp(pos,weight);
  arm.quaternion.slerp(rot.premultiply(level),weight);
}

import {Euler,Quaternion,Vector3} from '../../vendor/three.min.js';
import {martenArc,martenMotion} from './marten-motion.js';
import {scrollAt} from './spring-scroll-terrain.js';

const ease=(a,b,x)=>{
 const t=Math.min(1,Math.max(0,(x-a)/(b-a)));
 return t*t*(3-2*t);
};
const angles=new Euler(),look=new Quaternion();

// The eyes lead the reaching shoulder. Watch the beak, follow the one
// falling feather, then look up again before the first wingbeat.
const sight=new Vector3();
function followTern({root,parts:m},q,t,still){
 const pass=q.pass,o=pass.offer;
 let eye=pass.bird.head;
 if(!eye)return;
 const flying=pass.sides===3,at=o?o.at:flying?pass.openAt:pass.halfAt,age=t-at;
 if(!(at>=0&&age>0))return;
 const free=still*(flying?1-ease(2.52,3.65,t-pass.openAt):o?1:.57*(1-ease(.71,1.34,age)));
 if(!free)return;
 if(o&&!flying){
  const lift=ease(.055,.408,age)*(1-ease(.745,1.407,age))*free;
  const take=o.caughtAt<0?-1:t-o.caughtAt;
  const bow=ease(.87,1.74,age)*(1-ease(.03,.53,take));
  // Blend through the wrist height rather than aiming at our own feet.
  eye={x:eye.x+(o.tx-eye.x)*bow*.91,z:eye.z+(o.tz-eye.z)*bow*.91,
   y:eye.y+(o.y+.72-eye.y)*bow};
  m.ClavicleL.rotation.z-=.205*lift;
  m.Mantle.rotation.z-=.094*lift;
  m.Chest.rotation.z-=.057*lift;
  m.Spine.rotation.x+=.096*bow*free;
 }

 // Fade the turn where left and right meet behind the player, and where
 // overhead movement makes the horizontal bearing indeterminate.
 const dx=eye.x-q.x,dz=eye.z-q.z,d=Math.hypot(dx,dz);
 const side=Math.sign(root.scale.x)*martenArc(Math.atan2(dx,dz)-root.rotation.y);
 const across=ease(.28,1.26,d)*(1-ease(2.57,Math.PI,Math.abs(side)));
 const bias=Math.max(-1,Math.min(1,side))*across;
 const listen=free*ease(0,.093,age)*(1-ease(.29,.63,age));
 m.EarL.rotation.x+=(.18-.08*bias)*listen;
 m.EarR.rotation.x+=(.18+.08*bias)*listen;
 const brace=free*ease(.195,.55,age);
 m.Spine.rotation.y+=.064*bias*brace;
 m.Chest.rotation.y+=.119*bias*brace;
 m.Chest.rotation.x-=.048*brace;

 sight.set(root.position.x+dx,eye.y,root.position.z+dz);
 m.Chest.worldToLocal(sight).sub(m.Visor.position);
 const range=Math.hypot(sight.x,sight.z);
 const height=(m.SeedL.position.y+m.SeedR.position.y)*.5*m.Visor.scale.y;
 const up=Math.atan2(sight.y-height,range);
 const yaw=Math.atan2(sight.x,sight.z);
 const aim=across*ease(.16,.73,range)*(1-ease(2.54,Math.PI,Math.abs(yaw)));
 const focus=free*ease(.039,.149,age);
 for(const pupil of [m.SeedL,m.SeedR]){
  pupil.position.x+=(.0041*bias*Math.sign(m.Visor.scale.x)-(pupil.position.x-pupil.userData.rest[0]))*focus;
  pupil.position.y+=(.0034*Math.max(-1,Math.min(1,up*2))-(pupil.position.y-pupil.userData.rest[1]))*focus;
 }
 angles.set(Math.min(.34,Math.max(-.84,-up)),aim*Math.max(-1.03,Math.min(1.03,yaw)),-.059*bias,'YXZ');
 m.Visor.quaternion.slerp(look.setFromEuler(angles),free*ease(.104,.414,age));
 // Let the brush settle behind the shoulders, leaving the tip's own sway.
 const trail=free*ease(.31,.74,age);
 m.Brush.rotation.y-=.129*bias*trail;
 m.Brush.rotation.x+=.093*trail;
}

// Three low edge vertices, in Moonblade space, from the fitted PruningHook.
// Lift the carrying arm, never the weapon alone. The same grip and wrist
// still own the handle, and neither the feet nor the terrain have to move.
const edge=[[-.0397,.0755,1.328],[-.0292,.2158,1.6087],[-.0009,.4982,1.801]];
const probe=new Vector3();
function carry({root,parts:m},q,weight){
 if(!q.state?.inside||!weight)return;
 const blade=m.Moonblade;
 blade.updateWorldMatrix(true,false);
 let depth=0;
 for(const point of edge){
  probe.fromArray(point).applyMatrix4(blade.matrixWorld);
  const floor=scrollAt(q.state,q.x+probe.x-root.position.x,q.z+probe.z-root.position.z).floor;
  depth=Math.max(depth,floor+.032-probe.y);
 }
 if(!depth)return;
 const raise=weight*Math.min(.74,1.48*depth);
 m.ClavicleR.rotation.z+=.19*raise;
 m.ArmR.rotation.z+=.12*raise;
 m.ForearmR.rotation.z+=.31*raise;
 m.WristR.rotation.z+=.38*raise;
}

export function poseTernGaze(hero,q,t,reduced,body){
 if(!body||body.dodge||body.swing||body.guard||body.guardHeld||body.guardTail||
    body.charge||body.stun||body.hurt||body.z>.01)return;
 const motion=martenMotion(body);
 if(motion.entry||motion.dash||motion.land)return;
 if(motion.run>=.94)return;
 const distance=Math.hypot(q.x-q.pass.x,q.z-q.pass.z);
 const free=motion.relaxed??1;
 if(!reduced&&q.pass.bird?.visible&&distance<13)
  followTern(hero,q,t,free*(1-ease(.04,.94,motion.run))*(1-ease(7,13,distance)));
 // On the last braking step the blade is already low while the feet
 // are still settling. Release its clearance later than the glance.
 carry(hero,q,free*(1-ease(.54,.94,motion.run))*(1-ease(13,18,distance)));
}

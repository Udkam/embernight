import {Vector3} from '../../vendor/three.min.js';

const halfField=Math.tan(21*Math.PI/180);
const unit=x=>Math.max(0,Math.min(1,x));
const forward=new Vector3(),nearPoint=new Vector3(),farPoint=new Vector3();

// During the rehearsal the player and the delayed shadow can be on opposite
// sides of the curtain. Keep both paths and the lamp still on the screen.
export function wickShot(lane,ratio,reduced){
  const x=lane.x,z=lane.z-.32,phi=.724;
  const w=Math.max(lane.hx*2+2.8,ratio*(lane.hz*2+1.4)),h=w/ratio;
  return {mode:'play',room:'Wick',x,z,w,h,theta:0,phi,y:.76,portrait:ratio<.928,
    reduced:!!reduced,center:{x,z,w,depth:h*.66/Math.sin(phi)}};
}

export function orchardShot(s,ratio){
  return s.spring&&ratio>=.928&&s.id==='Aurora'&&s.fight?.id==='Aurora';
}

// The entrance looks straight down the line of the two bodies. Approach
// from the hook side once, then keep that bearing through turns and dashes.
// When joining mid-swing, preserve the phase shot already in progress.
function frameOrchard(follow,f,p,ratio,view,{e,mx,mz,pool,weight}){
  const dx=e.x-p.x,dz=e.y-p.y;
  if(follow.pair!==e){
    follow.pair=e;
    follow.flank=e.attack?f.theta:Math.abs(dz)>Math.abs(dx)*2?1.11:0;
  }
  // Reduced motion keeps north fixed. Separate the two masks vertically
  // and reserve room for the deeper projected flower in that view.
  const theta=view.reduced?0:follow.flank,phi=view.reduced?.834:.475;
  const c=Math.cos(theta),v=Math.sin(theta),pitch=Math.sin(phi),up=Math.cos(phi);
  const side=dx*c-dz*v,depth=dx*v+dz*c,lift=Math.max(0,e.z||0);
  const h=Math.max(view.reduced?13.62:11.76,19.2/ratio,(Math.abs(side)+7.25)/ratio,
    ((4.18+lift)*up+Math.max(0,-depth)*pitch)/.61,6.25+Math.abs(depth)*pitch);
  // Keep a constant field for the full sweep. Move only the spare space
  // towards the flower's safe core, independently along the two image axes.
  // From the higher north-facing view the far bank behind the staff
  // needs to stay visible even on the first frame of a new flower.
  const focus=view.reduced?.48-Math.max(-1.04,Math.min(1.04,depth*.4)):1.27;
  const line=focus+lift*.36;
  let across=0,along=0;
  if(pool){
    const x=pool.x-mx,z=pool.y-mz;
    const aim=x*c-z*v,lower=(x*v+z*c)*pitch+line;
    const room=Math.min(h*ratio*.21,4.16);
    across=weight*Math.max(-room,Math.min(room,aim*.79));
    along=weight*Math.max(-2.42,Math.min(2.42,lower*.83));
  }
  const reach=(along-line+.675*up)/pitch;
  f.x=mx+across*c+v*reach;
  f.z=mz-across*v+c*reach;
  f.w=Math.max(f.w,h*ratio*(view.zoom||1));
  f.theta=theta;
  f.phi=phi;
}

// The follow point belongs to the camera. A hit can remove a whole pool
// from the requested shot in one tick. Never clip the previous point to
// that new, much smaller box. keepDuelInFrame guards the actual HUD edges.
export function followShot(follow,f,s,ratio,view,step,reset,previous,duel=f.duel){
  const orchard=orchardShot(s,ratio);
  if(orchard&&duel&&!s.fight.waiting)frameOrchard(follow,f,s.p,ratio,view,duel);
  else follow.pair=null;
  const quietWalk=view.reduced&&s.spring&&ratio>=.928&&!s.fight&&!s.death&&
    (s.id==='Mayfly'||s.id==='Petals'||s.id==='Aurora');
  const distance=Math.hypot(f.x-follow.x,f.z-follow.z);
  const snap=reset||view.reduced&&!orchard&&!quietWalk||distance>17.8||
    !orchard&&Math.abs(follow.w-f.w)>(s.tide?.voyage?31:9.67);
  // An interaction can start during a V panorama. Enter from the rendered
  // lens, not the hidden walking shot. The short blend uses game time only.
  if(!orchard||snap)follow.entry=null;
  const entering=orchard&&!follow.orchard&&!snap&&previous?.room==='Aurora'&&!previous.atlas&&!previous.letterHold;
  if(entering){
    const {x,z,w,theta,phi,y,vista,clearance}=previous;
    follow.x=x;follow.z=z;follow.w=w;follow.phi=phi;follow.theta=theta;
    if(vista)follow.entry={y,vista,clearance,age:0};
  }
  const entry=follow.entry;
  if(entry){
    entry.age+=step;
    const u=unit(entry.age/.22),mix=1-u*u*(3-2*u);
    f.vista=entry.vista*mix;
    f.clearance=(entry.clearance||0)*mix;
    f.y+=(entry.y-f.y)*mix;
    if(!mix)follow.entry=null;
  }
  follow.orchard=orchard;
  // Reduced travel tracks each accepted footstep immediately. Only the
  // lead towards the next landing is allowed to lag across a room line.
  if(quietWalk&&!snap&&follow.walker===s.p){
    follow.x+=s.p.x-follow.px;
    follow.z+=s.p.y-follow.pz;
  }
  follow.walker=quietWalk?s.p:null;
  if(quietWalk){follow.px=s.p.x;follow.pz=s.p.y;}
  let k=snap?1:1-Math.exp(-step*(quietWalk?17:s.p.dodge?15.411:11.827));
  if(orchard&&!snap){
    // A cut flower or a flurry side-swap can move the requested centre
    // faster than a dodge. Bound that catch-up, not the actor or the input.
    const travel=step*(view.reduced?12:s.p.dodge?24:17);
    const d=entering?Math.hypot(f.x-follow.x,f.z-follow.z):distance;
    if(d*k>travel)k=travel/d;
  }
  const dx=(follow.x-f.x)*(1-k),dz=(follow.z-f.z)*(1-k);
  const xLimit=f.w*.213,zLimit=f.w/ratio*.268;
  f.x=follow.x=f.x+(orchard?dx:Math.max(-xLimit,Math.min(xLimit,dx)));
  f.z=follow.z=f.z+(orchard?dz:Math.max(-zLimit,Math.min(zLimit,dz)));
  const tilt=(f.phi-follow.phi)*(snap?1:1-Math.exp(-step*(orchard?4.5:6.817)));
  const limit=step*(view.reduced?.72:1.65);
  f.phi=follow.phi=follow.phi+(orchard&&!snap?Math.max(-limit,Math.min(tilt,limit)):tilt);
  const turn=(f.theta-follow.theta)*(snap?1:1-Math.exp(-step*5.23));
  const arc=step*1.38;
  f.theta=follow.theta=view.reduced?f.theta:follow.theta+(orchard&&!snap?Math.max(-arc,Math.min(arc,turn)):turn);
  const zoom=orchard&&!f.orchardRelease?2.85:4.21;
  f.w=follow.w=follow.w+(f.w-follow.w)*(snap?1:1-Math.exp(-step*zoom));
}

export function shakeShot(f,kick,strength,orchard,ratio){
  // The close shot magnifies world-space recoil. Scale it to frame height
  // so the same impact doesn't become a second pan at the end of a rush.
  const force=kick.power*(strength/100)*(orchard?Math.min(.33,f.w/(79*ratio)):1);
  const j=kick.t,cycle=Math.cos(j*73.8);
  f.x+=force*(Math.cos(kick.a)*cycle+.271*Math.sin(j*98.561));
  f.z+=force*(Math.sin(kick.a)*cycle+.377*Math.cos(j*112.872));
  if(!orchard)f.w-=force*1.61;
}

// Keep the framing at the point of interest. Very short frames stop the
// dolly before it can run into the foreground.
export function springDistance(frame,weight=frame.vista||0){
  if(frame.shoulder&&frame.boom>0)return frame.boom;
  const end=Math.max(10,frame.h/(2*halfField));
  return 32+(end-32)*unit(weight);
}

// The director sets the pitch and bearing before each call. Leave the
// camera's normal orthographic settings intact for the next gameplay frame.
export function springLens(camera,frame,weight=frame.vista||0){
  const u=unit(weight);
  if(!u)return 32;
  const d=springDistance(frame,u);
  camera.getWorldDirection(forward);
  camera.position.set(frame.x,frame.y,frame.z).addScaledVector(forward,-d);
  camera.updateMatrixWorld();

  // At view depth s = -z, clip W = 1 + u*(s-d)/d. At the focus it is
  // always one, so a whole plane stays put as the distance scale changes.
  // Ease the far clip ahead of the reveal. Keep the near clip below the
  // bottom ray's intersection with flat ground even for a low pitch.
  const {w,h}=frame;
  const slope=u/d,base=1-u;
  const pitch=Math.max(0,-forward.y),rise=h*.5*Math.hypot(forward.x,forward.z);
  // A high aim point during the upward pan leaves the ground below it.
  const floorDepth=(d*pitch+Math.max(0,frame.clearance||0)-base*rise)/(pitch+slope*rise);
  const guard=Math.max(camera.near,Math.min((frame.shoulder?.076:.24)*d,.8*floorDepth));
  const near=camera.near+u*(guard-camera.near);
  const far=camera.far+(1-base**5)*(d+240-camera.far);
  // Map the two clipping planes to WebGL NDC depths -1 and +1.
  const wn=base+slope*near,wf=base+slope*far;
  const scale=(wn+wf)/(far-near);
  camera.projectionMatrix.set(
    2/w,0,0,0,
    0,2/h,0,0,
    0,0,-scale,-wn-scale*near,
    0,0,-slope,base
  );
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  return d;
}

// The same ray works for the waterline, the deck and the player's aim
// height. Game y is scene z. Sky picks stop at the visible far plane.
export function springGround(camera,ndcX,ndcY,elevation=0){
  const a=nearPoint.set(ndcX,ndcY,-1).unproject(camera);
  const b=farPoint.set(ndcX,ndcY,1).unproject(camera);
  const dy=b.y-a.y;
  let t=Math.abs(dy)>1e-9?(elevation-a.y)/dy:1;
  if(camera.projectionMatrix.elements[11]!==0){
    // A low orthographic edge can start below the aim plane during a
    // tilt. Extend downward picks back to that plane, never across the map.
    if(t<0&&dy>0)t=1;
    t=Math.max(-1,Math.min(1,t));
  }
  return {x:a.x+t*(b.x-a.x),y:a.z+t*(b.z-a.z)};
}

// Canvas paths have no homogeneous clipping. An endpoint behind the eye
// must continue off the near edge, not mirror the line across the player.
// In front of the near plane use the exact same division as WebGL.
export function springProject(point,camera){
  const m=camera.projectionMatrix.elements;
  point.applyMatrix4(camera.matrixWorldInverse);
  point.w=m[11]*point.z+m[15];
  const w=Math.max(.042,point.w);
  point.x=point.x*m[0]/w;
  point.y=point.y*m[5]/w;
  return point;
}

import {gardenRoot} from './delta.js';
import {rootReady} from './nursery-way.js';
import {section} from '../tide/town-layout.js';
import {ferryBeat} from './ink-borrow.js';

// In world metres. Ease over the approach instead of cutting when the
// director hands a traveller from one island to another on a shared path.
const smooth=n=>{const u=Math.max(0,Math.min(1,n));return u*u*(3-2*u);};
const mix=(a,b,t)=>a+(b-a)*t;
// The stick can reverse in one tick. Turn the lead over three metres of
// accepted footsteps. Repainting a paused frame, looking around or pushing
// into an edge must not advance the turn. This is view state only.
const turns=new WeakMap();
function bridgeHeading(p,u,v){
  const aim=u*Math.cos(p.drift)+v*Math.sin(p.drift);
  if(!Number.isFinite(p.walk))return aim;
  const prev=turns.get(p);
  if(!prev||p.walk<prev.walk){
    turns.set(p,{walk:p.walk,heading:aim});
    return aim;
  }
  const limit=(p.walk-prev.walk)*2/3;
  prev.heading+=Math.max(-limit,Math.min(limit,aim-prev.heading));
  prev.walk=p.walk;
  return prev.heading;
}
// Keep the landing clear of the lower toolbar. Read the direction of the
// last step, never the angle the player uses to look around while stopped.
function rootLead(p,dx,lead,reduced,portrait){
  const {points,nursery}=gardenRoot;
  // The wide shoulders extend past the end points. Only skip the survey
  // outside the full fade, where the bridge's camera weight is zero.
  const [left,right,top,bottom]=nursery.bounds,fade=.65;
  if(p.x<left-fade||p.x>right+fade||p.y<top-fade||p.y>bottom+fade){
    turns.delete(p);
    return [dx,lead];
  }
  const [x0]=points[0],[x1]=points.at(-1);
  const {edge}=section(nursery,p.x,p.y);
  const weight=smooth((edge+fade)/1.38)*smooth((p.x-x0+1.3)/4.8)*smooth((x1-p.x+1.3)/4.8);
  if(!weight){turns.delete(p);return [dx,lead];}
  // A weighted tangent changes continuously through the bends. Using a
  // single segment would snap the aim whenever we pass its endpoint.
  let u=0,v=0;
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i];
    const gain=1/(5+(p.x-(a+c)*.5)**2+(p.y-(b+d)*.5)**2)**2;
    u+=(c-a)*gain;v+=(d-b)*gain;
  }
  const n=Math.hypot(u,v);
  u/=n;v/=n;
  const span=reduced||p.drift==null?0:3.36*bridgeHeading(p,u,v);
  // The low bank is almost two metres below the upper one. Leave room
  // for the toolbar, with a direction-independent margin in reduced mode.
  const drop=smooth(((p.floor||0)+.36)/1.44)*(reduced?2.2:Math.max(0,span)*1.04);
  // On a phone the next landing can leave the side of the shot before
  // it reaches its lower edge. Look across the bend without zooming out.
  return [mix(dx,u*span*(portrait?1.48:1),weight),mix(lead,-v*span-drop,weight)];
}
export function gardenLight(x,z,spring=false){
  if(spring===true){
    const garden=smooth(Math.min(x-170,292-x,-z-52,z+176)/14);
    // Overlap the two colour grades on the bridge. Neither arrival nor
    // turning around changes the lighting under a stationary foot.
    const ink=smooth(Math.min(x-260,334-x,-z-78,z+154)/14);
    return garden+(1-garden)*ink*.87;
  }
  const edge=Math.min(x-199,292-x,-z-68,z+162);
  return smooth(edge/14);
}

// Work in the plane of the camera. A pair of shoulders needs horizontal
// space for the hook, while a charge straight at the lens needs depth.
// Do not zoom on a hit. Open on the wind-up of a nearby flowering pool.
function springDuel(s,ratio,frame,e,theta,phi,reduced){
  const {p}=s,dx=e.x-p.x,dz=e.y-p.y;
  const c=Math.cos(theta),v=Math.sin(theta),side=Math.abs(dx*c-dz*v);
  const depth=(dz*c+dx*v)*Math.sin(phi);
  let mx=p.x+dx*.5,mz=p.y+dz*.5;
  let active=0,pool=null;
  for(const z of s.fight.strokes||[]){
    if(z.kind!=='flower'||z.hit||z.cut||z.t>=z.life||z.veiled>z.t)continue;
    const weight=smooth(z.t/.57)*smooth((z.life-z.t)/.49);
    const coverage=weight*smooth((z.r+1.5-Math.hypot(z.x-mx,z.y-mz))/4.6);
    if(coverage>active){active=coverage;pool=z;}
  }
  const bloom=reduced?0:active;
  const a=e.attack,shot=!reduced&&a?.id==='gild'&&a.locked&&a.stage!=='recover';
  const up=Math.cos(phi),lift=Math.max(0,e.z||0);
  // Leave room for the crown above the distant foot and for the full
  // dash once the spear locks. When the two stand side by side, a 16:9
  // screen holds about twelve metres instead of the entire pool.
  // The ring's centre and the actors can be several metres apart.
  // Ease towards the safe centre rather than inflating the whole shot.
  // Never use the uncommitted enemy aim to anticipate a direction.
  const rush=shot&&a.origin&&Number.isFinite(a.reach)&&Number.isFinite(a.a);
  const slip=!reduced&&p.dodge?.start;
  const whirling=!reduced&&(p.swing?.key==='flurry'||p.swing?.key==='undertow');
  if(rush){
    const t=a.stage==='wind'?1:1-smooth((a.live||0)/.32);
    mx+=t*.49*(a.origin.x+.46*a.reach*Math.cos(a.a)-mx);
    mz+=t*.49*(a.origin.y+.46*a.reach*Math.sin(a.a)-mz);
  }
  // Preserve the world anchor before projecting the one-frame request.
  // The continuous camera can then keep its established side of the pool,
  // including the locked charge, without rotating a screen-space offset.
  const duel={e,mx,mz,pool,weight:active};
  if(slip){
    mx+=.19*(slip.x-p.x);mz+=.19*(slip.y-p.y);
  }
  if(pool){
    const pan=bloom*Math.min(.72,3.4/Math.max(.01,Math.hypot(pool.x-mx,pool.y-mz)));
    mx+=pan*(pool.x-mx);mz+=pan*(pool.y-mz);
  }
  // Keep a standing reserve for a counter that swaps sides in a tick.
  // In reduced motion it must not force a sudden vertical HUD correction.
  const h=Math.max(reduced?9.6:6.79+4.97*bloom,shot?12.24:0,6.79+.92*lift,
    slip?8.57:0,whirling?9.14:0,
    ((3.93+lift)*up+Math.max(0,-depth))/.653,5.86+Math.abs(depth),(side+6.96)/ratio);
  const focus=Math.max(1.12,1.716-.206*Math.max(0,depth))+.53*lift*up-1.22*bloom+(shot?.19:0);
  const lead=(focus-.675*up)/Math.sin(phi);
  return {...frame,x:mx-lead*v,z:mz-lead*c,w:h*ratio,theta,phi,duel};
}

// The follow filter lags a fast sideswap. Slide the final view vertically
// only when the crown or a foot is about to run into the two HUD strips.
// Nothing is written back to the filter or to either actor.
export function keepDuelInFrame(f,ratio,p,e){
  const up=Math.cos(f.phi),v=Math.sin(f.phi);
  const sx=Math.sin(f.theta)*v,sz=Math.cos(f.theta)*v;
  const player=(p.x-f.x)*sx+(p.y-f.z)*sz-(p.z||0)*up;
  const keeper=(e.x-f.x)*sx+(e.y-f.z)*sz-(e.z||0)*up;
  const top=Math.min(player-1.89*up,keeper-3.84*up),bottom=Math.max(player,keeper);
  const side=q=>Math.abs((q.x-f.x)*Math.cos(f.theta)-(q.y-f.z)*Math.sin(f.theta));
  const h=Math.max(f.w/ratio,(bottom-top)/.661,(Math.max(side(e)+1.42,side(p)+1.11)/.45)/ratio);
  f.y=(p.floor||0)+Math.max((-top-.332*h)/up,Math.min(f.y-(p.floor||0),(-bottom+.329*h)/up));
  f.w=h*ratio;
}

// The wide sleeves and paired seals can cover the whole traveller when
// she attacks from the far side. Move to the open side of the paper once,
// then hold that bearing while the two figures pass. The regular theatre
// filter eases the result. Never turn the stick or change the fight state.
const pressShots=new WeakMap();
// The broad hat needs more clearance than the seal. Predict the next
// visible spot through ink, compare two shoulders and the original view,
// then give short reversals and multi-hit dashes time to finish.
function brushBearing(shot,x,z,dt){
  if(!dt)return shot.turn;
  const d=Math.hypot(x,z),angle=.711;
  const cost=a=>{
    const c=Math.cos(a),v=Math.sin(a);
    const across=Math.abs(x*c-z*v),behind=x*v+z*c<0;
    const cover=Math.max(0,(behind?1.81:1.4)-across);
    const reach=Math.max(0,Math.min(1,(behind?7.1:4.96)-d));
    return cover*reach+(a?.114:0);
  };
  let next=shot.side;
  for(const a of [-angle,angle,0]){
    if(cost(a)+.29*Math.abs(a-next)/angle<cost(next))next=a;
  }
  if(d>9.2)next=0;
  if(shot.candidate!==next){shot.candidate=next;shot.age=0;}
  shot.age+=dt;
  if(shot.age>(next===0?.82:shot.side===0?.024:.48))shot.side=next;
  const limit=dt*1.36;
  shot.turn+=Math.max(-limit,Math.min(limit,shot.side-shot.turn));
  return shot.turn;
}

function pressView(s,frame,judge,reduced){
  if(!Number.isFinite(s.now)||typeof s.fight!=='object')return frame;
  if(reduced||s.cut||s.death||!judge||judge.hp<=0){
    pressShots.delete(s.fight);
    return frame;
  }
  const now=s.now,dx=s.p.x-judge.x,dz=s.p.y-judge.y;
  const near=Math.hypot(dx,dz),side=Math.abs(dx);
  let shot=pressShots.get(s.fight);
  if(!shot||now<shot.last||now-shot.last>1){
    shot={last:now,side:0,until:now,turn:0,across:0,returning:false};
    pressShots.set(s.fight,shot);
  }
  const dt=Math.min(.1,Math.max(0,now-shot.last));
  shot.last=now;
  if(judge.model==='Shanshui'){
    const partner=judge.phaseTime>0&&judge.land||judge;
    return {...frame,theta:brushBearing(shot,s.p.x-partner.x,s.p.y-partner.y,dt)};
  }
  // The three steps of 踏月 can cross the boss in a single simulation
  // tick. Its first stroke already supplies the direction of the pass.
  const crossing=s.p.swing?.key==='flurry'&&near<6.25&&dz>0&&
    Math.sin(s.p.a)<-.825&&Math.abs(dx*Math.sin(s.p.a)-dz*Math.cos(s.p.a))<.81;
  if(shot.returning&&(dz>-.3||near>4.25||crossing))shot.returning=false;
  if(!shot.side&&!shot.returning&&crossing){
    shot.side=Math.cos(s.p.a)<0?-1:1;
  }else if(!shot.side&&!shot.returning&&dz<-.78&&near<3.66&&side<1.25){
    shot.side=dx<0?-1:1;
  }
  // If the traveller cuts across the back of the judge, unwind once.
  // Picking the opposite shoulder in the same pass produces a whip pan.
  const across=dx*shot.side;
  if(Math.abs(shot.turn)>.51&&dz<-.46&&near<4.25&&shot.across>=.45&&across<.45)
    shot.returning=true;
  shot.across=across;
  if(shot.returning)shot.until=now;
  else if(crossing||shot.side&&dz<-.46&&near<4.25&&side<1.48&&across>-.29)shot.until=now+.164;
  const held=now<shot.until;
  const want=held?shot.side*.54:0;
  const limit=dt*(held?1.84:shot.returning?2.1:1.07);
  shot.turn+=Math.max(-limit,Math.min(limit,want-shot.turn));
  if(!held&&Math.abs(shot.turn)<.001){shot.side=0;shot.turn=0;}
  if(!shot.turn)return frame;
  // Keep the projected center and physical scale with the same shoulder
  // room for the dash. Add width only if a retreat would clip a fighter.
  const theta=shot.turn,c=Math.cos(theta),v=Math.sin(theta);
  const projected=Math.abs(dx*c-dz*v);
  return {...frame,theta,w:Math.max(frame.w,(projected+7.2)/.831)};
}

// A long roll of paper needs a wide establishing shot. In melee the
// actors, the point of the brush and its crossing take over from the bank.
function inkCourtView(s,ratio,frame,boss,reduced){
  const shot=pressView(s,frame,boss,reduced);
  if(!boss||boss.hp<=0||s.fight.id!==s.id||s.cut||s.death)return shot;
  const scroll=boss.model==='Shanshui',p=s.p;
  const tx=boss.phaseTime>0&&boss.land||boss;
  const theta=shot.theta||0,dx=tx.x-p.x,dz=tx.y-p.y;
  const c=Math.cos(theta),v=Math.sin(theta);
  const side=Math.abs(dx*c-dz*v),depth=Math.abs(dz*c+dx*v);
  let open=0;
  if(scroll){
    for(const line of s.fight.strokes||[]){
      if(line.shape!=='lane'||line.kind!=='ink'||line.hit||line.cut||line.t>=line.life)continue;
      open=Math.max(open,smooth((line.t-(line.veiled||0)+.25)/.64)*smooth((line.life-line.t)/.6));
    }
    if(boss.phaseTime>0)open=Math.max(open,smooth(boss.phaseTime/.59));
    if(boss.attack?.id==='brushDive'||ferryBeat(s)?.bridge)open=1;
    if(reduced)open=1;
  }
  const phi=scroll?.724+.053*open:.701;
  const room=scroll?mix(26.8,36.85,open):25.44;
  const w=Math.max(room,room*ratio/1.86,(side+7.24)/.83,
    (depth*Math.sin(phi)+7.17)*ratio/.787);
  const bias=scroll?.074+.339*open:.14;
  const mx=p.x+dx*.5,mz=p.y+dz*.5;
  // Limit the court's pull at its rim, especially under the boss health bar.
  return {...shot,w,phi,x:mx+Math.max(-2.95,Math.min(2.95,(frame.x-mx)*bias)),
    z:mz-(scroll?1.32:1.54)+Math.max(-2.13,Math.min(2.13,(frame.z-mz)*bias))};
}

export function gardenView(s,ratio,frame,target,reduced=false,orchardRelease=false){
  const {p}=s, daylight=gardenLight(p.x,p.y,s.spring);
  if(!s.tide?.arc)return frame;
  const portrait=ratio<.928, wide=ratio>2.15;
  if(s.spring&&!portrait&&s.fight&&(s.id==='Registry'||s.id==='Landscape')){
    const role=s.id==='Registry'?'NailSeal':'Shanshui';
    const boss=target?.model===role?target:s.enemies?.find(e=>e.model===role&&e.hp>0);
    return inkCourtView(s,ratio,frame,boss,reduced);
  }
  if(!daylight)return frame;
  if(s.fight&&!orchardRelease){
    if(!target||target.model!=='Orchardist')return frame;
    // The wind-up reads in profile. Keep both feet and the full cane in
    // frame, with extra headroom for the petals and the touch overlay.
    const dx=target.x-p.x,dz=target.y-p.y;
    // Give each phase a fixed bearing. The hook opens in profile. While
    // the gardener changes phase, turn back towards the pool's long axis
    // so the diagonal spear and the gaps between petals read separately.
    // Never chase the line between the actors during a dodge or a parry.
    const near=s.spring?(reduced?.64:1-smooth((Math.hypot(dx,dz)-1.5)/4.5)):0;
    const turn=target.phase===2?smooth(1-(target.phaseTime||0)/(target.leap||1)):0;
    const theta=s.spring&&!reduced&&turn<1?-.601*(1-turn):0;
    // Hands, faces and the lower rim of the mask stay visible on close
    // approaches in both phases.
    const moving=!reduced&&s.spring&&(p.dodge||p.swing?.key==='flurry'||
      target.attack?.id==='gild'&&target.attack.locked&&target.attack.stage!=='recover');
    const phi=portrait?.917+.118*near:s.spring?.541-(moving?0:.068*near):.671;
    if(s.spring&&!portrait)return springDuel(s,ratio,frame,target,theta,phi,reduced);
    const co=Math.cos(theta),si=Math.sin(theta);
    const width=Math.max(portrait?14.7:19.8,(Math.abs(dx*co-dz*si)+8.3)/.82,
      (Math.abs(dz*co+dx*si)*Math.sin(phi)+8.93)*ratio/.786);
    return {...frame,x:p.x+dx*.5,z:p.y+dz*.5-(portrait?1.15:.57),w:width,theta,phi};
  }
  const at=(x,z,r)=>smooth(1-Math.hypot(p.x-x,p.y-z)/r);
  const ferry=at(227,-91,17),house=at(223,-127,16),pool=at(265,-139,18),dew=at(271,-98,16);
  const island=Math.max(ferry,house,pool,dew);
  const height=Math.max(-1,Math.min(1,p.floor||0));
  // At the ferry see the two exits; the terrace opens onto the lower
  // bank. Down in the channel the silhouette of the ledge stays overhead.
  const yaw=reduced?0:(-.126*ferry+.137*house-.065*pool+.092*dew+.059*height);
  const tilt=portrait?.871-.096*island+.049*height:
    .531-.078*island+.096*height+.058*ferry;
  const spread=portrait?16.9+2.45*island:Math.max(23.8+6.66*island,ratio*(13.62+3.17*island));
  const factor=daylight*(wide?.58:.84);
  let dx=(portrait?.85:1.91)*(ferry+house-dew);
  let lead=portrait?3.34+island*1.44:3.294+island*1.933+.548*house;
  if(s.spring&&rootReady(s))[dx,lead]=rootLead(p,dx,lead,reduced,portrait);
  return {x:mix(frame.x,p.x+dx,factor),z:mix(frame.z,p.y-lead,factor),
    w:mix(frame.w,spread,factor),theta:mix(frame.theta,yaw,daylight),phi:mix(frame.phi,tilt,factor)};
}

export function frontView(aspect,time,reduced){
  const portrait=aspect<.928;
  const pan=reduced?0:Math.sin(time*.128);
  const w=portrait?Math.max(14.9,aspect*24):Math.max(25,aspect*18.7);
  const h=w/aspect,phi=portrait?.703:.553;
  const x=portrait?265.1:266.35-w*.175+.39*pan,z=portrait?-143.42:-144.2;
  return {mode:'play',room:'Aurora',frontGarden:true,portrait,x,z,w,h,y:1.67,
    phi,theta:-.059+.031*pan,reduced,center:{x,z,w,depth:h*.69/Math.sin(phi)}};
}

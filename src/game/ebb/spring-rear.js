import {inSpring} from './spring-season.js';
import {finished,islands} from './delta.js';
import {orchardRoom} from './aurora-bloom.js';

// The orientation belongs to the view, not to the actor or the checkpoint.
// Repeated renders while aiming / hit-stop never advance the turn.
const {cos,sin,hypot,atan2,PI,abs,max,min,exp}=Math;
const clamp=(n,a=0,b=1)=>max(a,min(b,n));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const delta=a=>atan2(sin(a),cos(a));
const mix=(a,b,t)=>a+(b-a)*t;
const turn=(a,b,dt,limit)=>a+clamp(delta(b-a)*(1-exp(-dt*6)),-dt*limit,dt*limit);
function compose(r,ratio,p,e,theta){
 const phi=r.phi;
 const c=cos(theta),s=sin(theta),cp=cos(phi),sp=sin(phi);
 const x=r.x,z=r.z,y=r.y;
 // The projection divides by h - depth * vista / distanceScale. Moving
 // the aim in the image plane leaves that denominator unchanged. Use the
 // spare headroom first, then widen only if the two bounds cannot coexist.
 const slope=.88/1.225,top=.32,bottom=.327;
 let h=r.h,high=-Infinity,low=Infinity;
 function fit(target,height){
   const dx=target.x-x,dz=target.y-z,dy=(target.floor||0)+(target.z||0)+height-y;
   const along=s*dx+c*dz,side=c*dx-s*dz;
   const depth=(along*cp+dy*sp)*slope;
   const py=dy*cp-along*sp;
   high=max(high,py+top*depth);
   low=min(low,py-bottom*depth);
   h=max(h,depth+abs(side)/(.404*ratio));
 }
 fit(p,-.035);fit(p,2.1);
 if(e){fit(e,-.035);fit(e,r.crown);}
 h=max(h,(high-low)/(top+bottom));
 const shift=clamp(0,high-top*h,low+bottom*h);
 return {phi,h,x:x-s*sp*shift,y:y+cp*shift,z:z-c*sp*shift};
}
function flank(r,e,p,d,dt,time,quiet){
 const a=atan2(p.x-e.x,p.y-e.y);
 const near=1-ease((d-1.65)/4.61);
 const swing=.335+.799*near;
 const speed=abs(delta(a-r.bearing))/max(.001,dt);
 if(speed>5.3||d<1.24||p.dodge||e.phaseTime>0)r.brake=time+.138;
 const settled=speed<1.8&&abs(d-(r.distance??Infinity))<=1.2*dt;
 r.distance=d;r.bearing=a;
 if(quiet||p.dodge)return;
 // When the keeper commits to a different bank, hold a profile of the
 // landing line. Do not track the spinning head or the crossing player.
 if(e.phaseTime>0&&e.land){
   if(r.land!==e.land){
     const b=atan2(p.x-e.land.x,p.y-e.land.y);
     const side=delta(2*(b-r.theta))*.5;
     r.aim=r.theta-Math.sign(side||1)*max(0,1.16-abs(side));
     r.land=e.land;
   }
   r.theta=turn(r.theta,r.aim,dt,1.55);
   return;
 }
 r.land=null;
 // An opening dodge can leave the marten directly behind the opponent.
 // Once the bearing and range settle, release the brake on that blind
 // axis. Keep the existing shoulder, dodge and angular speed limits.
 if(!r.sign&&settled&&!e.phaseTime&&d>1.46&&cos(a-r.theta)<-.945)r.brake=time;
 if(time<r.brake||d<1.24)return;
 const right=abs(delta(a+swing-r.theta)),left=abs(delta(a-swing-r.theta));
 if(!r.sign||abs(right-left)>.68)r.sign=right<=left?1:-1;
 const goal=a+swing*r.sign,slack=delta(goal-r.theta);
 if(abs(slack)>.039)r.theta=turn(r.theta,goal-.033*Math.sign(slack),dt,1.65);
}
// The automatic shoulder can arrive from the ferry looking straight down
// the court. At rest in the challenge circle, adopt the side of the
// approach before the opening dash. C and bracket keys own an explicit yaw.
function approach(q,s,f,custom,leaving){
 if(custom.yaw!=null)return custom.yaw;
 const p=s.p,back=-p.a-PI/2;
 q.autoYaw??=back;
 if(!leaving&&!f.reduced&&!s.fight&&!p.speed&&!p.dodge&&!p.swing&&s.id===orchardRoom&&
    s.tide?.ledger&&!finished(s,s.id)&&abs(sin(q.autoYaw))<.53){
   const gate=islands[s.id];
   if(hypot(p.x-gate.x,p.y-gate.y)<3.417){
     const side=sin(back);
     q.autoYaw=abs(side)>.85&&cos(back)>=0?back:(side>.3?1.22:-1.22);
   }
 }
 return q.autoYaw;
}
function update(q,s,f,ratio,e,custom,leaving){
 const p=s.p,time=s.now;
 const target=approach(q,s,f,custom,leaving);
 const dx=e?e.x-p.x:0,dz=e?e.y-p.y:0,d=hypot(dx,dz);
 const quiet=f.reduced;
 const facing=e&&d>.3?atan2(-dx,-dz):target;
 const lift=e?max(0,e.z||0):0;
 const hazard=e&&s.fight.strokes?.some(v=>!v.hit&&!v.cut&&v.t<v.life&&v.r>4);
 const level=(p.floor||0),base=e?level*.5+(e.floor||0)*.5:level;
 const room=e?(hazard?.594:.49)+.079*ease((3.8-d)/2.5):.426;
 const phi=quiet?(e?.79:.69):room;
 const height=e?max(8.21+.156*d+.46*lift,hazard?10.75:8.42):9.88;
 const h=max(height,13.76/ratio),y=base+(e?1.55+.39*lift:.84);
 const prior=q.rear;
 const retry=s.panel?.type==='retry';
 const fresh=!prior||retry&&!prior.retry||prior.actor!==p||prior.t>time||time-prior.t>.49;
 const side=delta((quiet?target:f.theta)-facing)<-.15?-1:1;
 const lead=e||leaving?0:2.38;
 const r=fresh?(q.rear={t:time,actor:p,theta:e?facing+1.18*side:target,
   bearing:facing,sign:e?side:0,brake:0,h,phi,y,
   crown:e?4.4:3.88,x:p.x+dx*.5-lead*sin(target),z:p.y+dz*.5-lead*cos(target)}):prior;
 const dt=min(.107,time-r.t);
 if(dt>0){
   const k=1-exp(-dt*7.35);
   if(e&&!leaving&&!s.death)flank(r,e,p,d,dt,time,quiet);
   else if(!leaving&&!s.death){
     r.sign=0;
     const previous=r.theta;
     r.theta=quiet?target:turn(previous,target,dt,custom.yaw==null?1.65:2.21);
     // Rotate the lead with the controls. Damping the lead sideways would
     // put a straight walk and the reticle on different verticals.
     r.x+=lead*(sin(previous)-sin(r.theta));
     r.z+=lead*(cos(previous)-cos(r.theta));
   }
   r.h=mix(r.h,h,1-exp(-dt*(h>r.h?5.85:2.8)));
   r.phi=mix(r.phi,phi,k);
   r.y=mix(r.y,y,k);
   r.crown=mix(r.crown,e?4.4:3.88,k);
   const x=p.x+dx*.5-lead*sin(r.theta)-r.x;
   const z=p.y+dz*.5-lead*cos(r.theta)-r.z;
   // Follow the world midpoint. The player's flurry can cross the whole
   // hook in a single simulation step without moving the camera with it.
   const take=min(1-exp(-dt*(e?11.6:15)),dt*(quiet?13:19)/max(.001,hypot(x,z)));
   r.x+=x*take;r.z+=z*take;
   r.t=time;
 }
 r.retry=retry;
 return r;
}
export function rearShot(q,s,f,ratio,custom){
 if(!s.spring||!s.run||!s.p||f.mode!=='play'||f.atlas||f.scroll||f.frontGarden||s.cut||f.wardrobe||
   s.wick||s.ending||s.tide?.relaying||f.subject||f.ferry||f.river){
   q.rear=null;q.shoulderMix=0;q.shoulderAt=s.now;q.shoulderMode=custom;return;
 }
 const e=s.fight&&!s.fight.waiting&&!f.orchardRelease&&s.enemies.find(v=>v.hp>0&&v.boss);
 const retry=s.panel?.type==='retry';
 // Keep the current shoulder while falling. The retry panel hides the
 // checkpoint reset, so settle on its bearing before the first live step.
 const allowed=custom&&(e?(!s.death||q.rear):inSpring(s));
 const date=s.now,prior=q.shoulderAt;
 const dt=prior===undefined||date<prior||date-prior>.53?0:min(.125,date-prior);
 q.shoulderAt=date;
 if(!allowed&&!q.rear){q.shoulderMode=custom;return;}
 if(allowed)q.shoulderMode=custom;
 const entry=e&&allowed&&prior===undefined;
 // A seek across rooms can land on the invitation with game time frozen.
 // Establish its bearing on that cut only, never on a live approach.
 const reset=allowed&&custom.yaw==null&&s.id===orchardRoom&&s.panel?.type==='talk'&&
    date-prior>.53&&(!q.rear||hypot(s.p.x-q.rear.x,s.p.y-q.rear.z)>17.8);
 const free=f.reduced||entry||retry||reset;
 const last=q.rear?.view??f.theta;
 const r=update(q,s,f,ratio,e,q.shoulderMode,!allowed);
 // Keep the requested view and the movement axes on one continuous arc.
 // Never interpolate two absolute angles on opposite sides of +/- pi.
 const goal=allowed?r.theta:f.theta;
 const gap=delta(goal-last);
 const start=allowed?(q.shoulderMix??0):1-q.shoulderMix;
 const limit=dt*3.13*ease((start+dt/.309)/.21);
 const angle=free?goal:last+clamp(gap,-limit,limit);
 const fade=free?1:dt/.309;
 q.shoulderMix=clamp((q.shoulderMix??0)+(allowed?fade:-fade));
 const survey=ease(f.survey||0);
 const k=ease(q.shoulderMix)*(1-survey);
 r.view=angle;
 if(!allowed&&!q.shoulderMix&&(free||abs(gap)<=limit)){q.rear=null;return;}
 f.theta+=delta(angle-f.theta)*(1-survey);
 if(!k)return;
 const {phi,h,x,y,z}=compose(r,ratio,s.p,e,f.theta);
 f.phi=mix(f.phi,phi,k);f.h=mix(f.h,h,k);f.w=f.h*ratio;
 f.x=mix(f.x,x,k);f.y=mix(f.y,y,k);f.z=mix(f.z,z,k);
 f.vista=mix(f.vista||0,.88,k);f.shoulder=true;
 f.boom=mix(32,f.h*1.225,k);
 f.center={x:f.x,z:f.z,w:f.w,depth:f.h*.71/max(.19,sin(f.phi))};
}

// The cyclic walk carries speed. These brief one-shot movements supply
// the missing plant, release and counter-rotation when speed changes.
// All timings are simulation seconds, never seconds since a mesh was drawn.
import {phrases} from './spring-marten-phrases.js';

const {max,min,abs,sign,exp}=Math;
const sat=x=>max(0,min(1,x));
const smooth=x=>(x=sat(x),x*x*(3-2*x));
const mix=(a,b,w)=>a+(b-a)*w;
const axes=['weightDrop','weightLean','weightLead','weightBank'];
const spans={step:.311,push:.264,stop:.33,walkOut:.364,left:.292,right:.292,reverse:.373};

function choose(q,a,started,stopped,arc){
  if(q.dash||q.z>.015||q.pose||!q.relaxed)return null;
  const speed=stopped?a.speed:q.speed;
  const side=a.loadL&&!a.loadR?-1:a.loadR&&!a.loadL?1:a.phase<.25||a.phase>.75?-1:1;
  const run=smooth((speed-3.05)/3.52);
  const power=smooth((speed-.27)/4.06);
  if(started||stopped){
    if(speed<.43||a.dash||a.pose||a.z>.015)return null;
    // A short tap was never a sprint. Scale the braking knee by the
    // accumulated stride, so tapping a key cannot pump the whole body.
    const scale=stopped?min(1,.26+.92*a.run):1-.54*a.run;
    return {at:q.t,mode:stopped?'stop':'push',power:power*scale,run,side,bend:0};
  }
  if(a.moving&&q.moving&&abs(arc)>.5&&min(q.speed,a.speed)>1.25){
    const bend=sign(arc);
    const mode=abs(arc)>2.27?'reverse':arc>0?'right':'left';
    return {at:q.t,mode,power:power*smooth((abs(arc)-.37)/1.56),run,side,bend};
  }
  return a.weightEvent;
}
function value(track,phase){
  const u=phase*16,k=min(15,u|0);
  return mix(track[k],track[k+1],u-k)*.001;
}

export function recordWeight(q,a,dt,started,stopped,arc){
  const ev=choose(q,a,started,stopped,arc);
  const duration=ev&&mix(spans[ev.mode==='stop'?'walkOut':ev.mode==='push'?'step':ev.mode],spans[ev.mode],ev.run);
  const u=ev?sat((q.t-ev.at)/duration):1;
  q.weightEvent=u<1?ev:null;
  let drop=0,lean=0,lead=0,bank=0;
  if(u<1){
    const {mode,run,power,side,bend}=ev;
    const fast=phrases[mode],walk=mode==='stop'?phrases.walkOut:mode==='push'?phrases.step:null;
    const v=i=>power*(walk?mix(value(walk[i],u),value(fast[i],u),run):value(fast[i],u));
    drop=v(0);lean=v(1);lead=v(2)*(bend||side);
    // The porcelain head keeps looking for the next support. Its lateral
    // displacement is shared between the loaded leg and the nearer hip.
    bank=bend?bend*(.79*drop+.28*power*Math.sin(u*Math.PI)):-.26*side*drop;
  }
  // A cancelled turn is a change in load, not another footfall. Ease the
  // outgoing four observables, never a previous root transform or yaw.
  const k=1-exp(-dt*(ev?75:54));
  q.weightDrop=mix(a.weightDrop,drop,k);
  q.weightLean=mix(a.weightLean,lean,k);
  q.weightLead=mix(a.weightLead,lead,k);
  q.weightBank=mix(a.weightBank,bank,k);
  if(!q.weightEvent)for(const key of axes)if(abs(q[key])<.0005)q[key]=0;
}

export function transferWeight(act,q,pose,free){
  if(!q.tracked||!q.relaxed||!free||pose.story||pose.sight?.active||
      !(q.weightDrop||q.weightLean||q.weightBank||q.weightLead))return;
  const amount=free*q.relaxed*(pose.reduced?.22:1);
  const load=amount*q.weightDrop,lean=amount*q.weightLean*max(-.66,q.forward);
  const yaw=amount*q.weightLead,bank=amount*q.weightBank;
  const {mantle,channels,head}=act;
  // Both wrists inherit the same shoulder girdle. The hook path sampler
  // also takes this branch. The lantern then solves its own hand contact.
  act.crouch+=.034*load;
  mantle[0]+=.049*lean+.016*load;
  mantle[1]+=.061*yaw;
  mantle[2]+=.055*bank;
  channels.spine[0]+=.079*lean+.016*load;
  channels.spine[1]-=.04*yaw;
  channels.spine[2]+=.066*bank;
  channels.chest[0]+=.027*lean;
  channels.chest[1]-=.103*yaw;
  channels.chest[2]-=.023*bank;
  if(!head)return;
  head[0]-=.116*lean+.022*load;
  head[1]+=.035*yaw-.064*bank;
  head[2]-=.086*bank;
  channels.gaze[0]-=.0013*bank;
}

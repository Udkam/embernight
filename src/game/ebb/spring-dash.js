import {martenMotion} from './marten-motion.js';

// A dodge emits the ghost before the step is applied. Replay both the pose
// and the position on the same completed step, including on sloping bridges.
export function springGhosts(p,fx,reduced){
  const list=[];
  if(reduced||p.guard||p.guardTail||p.hurt||p.stun)return list;
  for(let i=fx.length-1;i>=0&&list.length<2;i--){
    const f=fx[i];
    if(f.kind!=='ghost'||f.t>=f.time)continue;
    const q=martenMotion(p,f.t);
    const stamp=q.tracked?{...f,x:q.x,y:q.y,floor:q.floor,a:q.yaw}:f;
    const last=list[0]||p;
    if(Math.hypot(stamp.x-last.x,stamp.y-last.y)<(last===p?.91:.76))continue;
    list.push(stamp);
  }
  return list;
}

// The direction cue uses screen pixels for its width. In a foreshortened
// view the required clearance over the ears is much longer than the mark.
export function springBearing(p,at){
  if(p.dodge||p.swing||p.z>.12||p.hurt||p.stun)return null;
  const floor=p.floor||0;
  const b=at(p,floor+.092),head=at(p,floor+2.16);
  const tip=at({x:p.x+1.24*Math.cos(p.a),y:p.y+1.24*Math.sin(p.a)},floor+.092);
  const x=tip.x-b.x,y=tip.y-b.y,d=Math.hypot(x,y);
  if(!Number.isFinite(d)||d<.5)return null;
  const dx=x/d,dy=y/d;
  const clear=Math.max(0,(head.x-b.x)*dx+(head.y-b.y)*dy);
  const aim=Math.max(d,clear+21);
  const point=(depth,w)=>[b.x+(aim-depth)*dx-w*dy,b.y+(aim-depth)*dy+w*dx];
  return [point(0,0),point(11,-11),point(8,0),point(11,11)];
}

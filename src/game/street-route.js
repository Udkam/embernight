// Room-to-room routing chooses an errand. On an uneven street a separate
// question remains: can a whole traveller actually take the next step?
// Use the same support query as movement, including the previous height,
// body radius, local obstacles and the current set of open shutters.
import {dist,tideLand} from './land.js';
import {copySpringFoot} from './ebb/spring-paths.js';
const {ceil,abs,hypot,max,min,round}=Math;
const memo=new WeakMap();
const stride=.153;
const footprint=p=>copySpringFoot(p,{
 x:p.x,y:p.y,r:p.r||.377,floor:p.floor||0,bridge:p.bridge,
 openRoutes:p.openRoutes||0,sluice:p.sluice,freight:p.freight,westWing:p.westWing,
 groveRoot:p.groveRoot,skiff:p.skiff,keelRamp:p.keelRamp,reeved:p.reeved,courtInner:p.courtInner
});
function survey(probe,a,b,collect,step=stride){
 const dx=b.x-a.x,dy=b.y-a.y,n=max(1,ceil(hypot(dx,dy)/step));
 const q={};
 probe.floor=a.floor??0;
 let prev=probe.floor;
 for(let k=1;k<=n;k++){
  q.x=a.x+dx*k/n;q.y=a.y+dy*k/n;
  if(!tideLand.support(q,probe.r,probe)||abs(q.floor-probe.floor)>.183)return null;
  if(collect&&(k%4===0||k===n||abs(q.floor-prev)>.112)){
   collect.push({...q});prev=q.floor;
  }
  probe.floor=q.floor;
 }
 if(b.floor!=null&&abs(q.floor-b.floor)>.158)return null;
 return q;
}
export function walkLine(p,points){
 const probe=footprint(p),list=[];
 let a=p;
 for(const b of points){
  if(!Number.isFinite(b.x+b.y))return null;
  const q=survey(probe,a,b,list);
  if(!q)return null;
  a=q;
 }
 return list;
}
function join(p,path,limit){
 const f=footprint(p),out=[];
 let near=0,d=Infinity;
 for(let k=0;k<path.length;k++){
  const r=dist(p,path[k]);
  if(r<d){near=k;d=r;}
 }
 if(d>limit)return null;
 for(let j=min(path.length-1,near+3);j>=max(0,near-1);j--){
  out.length=0;
  if(!survey(f,p,path[j],out))continue;
  while(out.length>1&&dist(p,out[0])<.32)out.shift();
  return out.concat(path.slice(j+1));
 }
 return null;
}

// A* is local. A room switch, a new pin or a released lock invalidates
// the route. Heights in the key keep a low passage under a fly rail
// disconnected from its overhead deck, even at the same plan position.
function enqueue(heap,v){
 let i=heap.length;
 heap.push(v);
 while(i){
  const k=(i-1)>>1;
  if(heap[k].f<=v.f)break;
  heap[i]=heap[k];i=k;
 }
 heap[i]=v;
}
function take(heap){
 const first=heap[0],last=heap.pop();
 if(!heap.length)return first;
 let i=0;
 while(i*2+1<heap.length){
  let k=i*2+1;
  if(k+1<heap.length&&heap[k+1].f<heap[k].f)k++;
  if(heap[k].f>=last.f)break;
  heap[i]=heap[k];i=k;
 }
 heap[i]=last;
 return first;
}
const steps=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]];
function localPath(p,goal,step,cap){
 const open=[],seen=new Map(),body=footprint(p);
 const root={x:p.x,y:p.y,floor:p.floor||0,i:0,j:0,g:0,f:0};
 const length=dist(root,goal),leash=length+24;
 const code=(i,j,h)=>((i+256)*512+j+256)*32+round(h*2);
 enqueue(open,root);
 let count=0;
 while(open.length&&++count<=cap){
  const at=take(open);
  if(at.key!=null&&seen.get(at.key)!==at.g)continue;
  const remaining=dist(at,goal);
  if((remaining<step*3.14||count%9===1)&&survey(body,at,goal)){
   const raw=[goal];
   for(let t=at;t.prev;t=t.prev)raw.push(t);
   raw.reverse();
   // Remove stair steps only where the full diagonal is clear, then
   // re-sample to put each point of the pilot line back onto the slope.
   const result=[];
   let a=p;
   for(let i=0;i<raw.length;){
    let j=min(raw.length-1,i+15);
    while(j>i&&!survey(body,a,raw[j]))j--;
    a=survey(body,a,raw[j],result);
    if(!a)return null;
    i=j+1;
   }
   return result;
  }
  for(const [dx,dy] of steps){
   const i=at.i+dx,j=at.j+dy,xx=root.x+step*i,yy=root.y+step*j;
   const g=at.g+step*(dx&&dy?Math.SQRT2:1);
   const d=hypot(xx-goal.x,yy-goal.y);
   if(g+d>leash)continue;
   if(seen.get(code(i,j,at.floor))<=g)continue;
   const hit=survey(body,at,{x:xx,y:yy},null);
   if(!hit)continue;
   const key=code(i,j,hit.floor);
   if(seen.get(key)<=g)continue;
   seen.set(key,g);
   enqueue(open,{...hit,i,j,g,key,f:g+1.29*d,prev:at});
  }
 }
 return null;
}

export function streetRoute(s,goal,id,spine){
 const p=s.p,q=memo.get(s);
 const key=[s.id,s.pin,id,p.openRoutes,p.keelRamp,p.reeved,p.r,goal.x,goal.y,goal.floor].join('/');
 if(q&&q.key===key&&q.line){
  const line=join(p,q.line,1.38);
  if(line)return line;
 }
 if(q&&q.key===key&&!q.line&&dist(p,q)<.52&&abs(q.floor-p.floor)<.16)return null;
 let line=spine?.length?walkLine(p,spine):null;
 if(!line)line=walkLine(p,[goal]);
 if(!line)line=localPath(p,goal,.92,570);
 if(!line)line=localPath(p,goal,.56,1440);
 memo.set(s,{key,line,x:p.x,y:p.y,floor:p.floor});
 return line;
}

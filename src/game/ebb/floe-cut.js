import {areas,dist,wrap,direction,clamp} from '../land.js';
import {lowerMoves} from './cast.js';
import {lakeFight} from './floe-cue.js';
import {frostReach} from './floe-sight.js';

const {min,max,PI,sin,cos,asin,abs}=Math;
const tooth=[1,.588,.249],tail=[1,.159,.071],white=[.978,.996,.942];

// Match the emitted enemy stroke to its owner while the bite is live or
// still recovering. Neither a player's blade nor another room opts in.
export function floeCut(s,f,trace,level){
 if(!f.enemy||f.heavy||f.kind!=='cut'||f.key||f.time!==.263||!lakeFight(s))return false;
 const id=f.spread===lowerMoves.foxFeint.spread?'foxFeint':'biteOtter';
 const spec=lowerMoves[id],fox=id==='foxFeint';
 if(spec.spread!==f.spread||spec.reach!==f.r||!s.enemies.some(e=>{
  const a=e.attack;
  return e.model===(fox?'Fox':'Otter')&&a?.id===id&&a.locked&&a.stage!=='wind'&&
   abs(wrap(a.a-f.a))<.0001&&dist(f,a.origin)<.001;
 }))return false;
 const walls=areas[s.id].walls.filter(w=>{
  const d=dist(w,f),r=w.r+.07;
  return d<f.r+r&&abs(wrap(direction(f,w)-f.a))<f.spread+asin(min(1,r/d));
 });
 if(!walls.length)return false;
 const t=clamp(f.t/f.time),a=clamp((t-.239)*1.321),b=clamp(t*2.153+.626);
 if(a>=b)return true;
 const angle=u=>f.a+f.side*f.spread*(2*u-1);
 // Project a fraction inside the tangent so the Float32 vertices
 // remain on the same side of the physical test after upload.
 const bounds=walls.map(w=>({...w,r:w.r+.0001}));
 const cap=u=>frostReach(f,bounds,angle(u),f.r);
 // Split at both tangents. A single strip between a full-radius vertex
 // and a clipped one cuts through the eave at grazing angles.
 const spans=Array.from({length:35},(_,i)=>a+(b-a)*i/34);
 for(const w of walls){
  const offset=wrap(direction(f,w)-f.a),d=dist(f,w);
  const extent=asin(min(1,(w.r+.07)/d));
  for(const side of [-1,1])for(const trim of [-.0008,.0008]){
   const u=.5+.5*wrap(offset+side*extent+trim)/(f.side*f.spread);
   if(a<u&&u<b)spans.push(u);
  }
 }
 spans.sort((x,y)=>x-y);
 const colour=fox?tail:tooth;
 function section(u,limit){
  const v=clamp((u-a)/(b-a)),pulse=max(0,sin(v*PI)),bright=(1-t**1.728)*level*clamp(pulse*1.87);
  const x=cos(angle(u)),y=sin(angle(u)),r=min(limit-.026,f.r-.162+.14*sin(u*PI));
  const z=(fox?.735:.559)+(u-.5)*.261;
  const at=(gap,h,c,amp)=>[f.x+x*r*gap,f.y+y*r*gap,z+h,c,amp*bright];
  return [at(1-.27*pulse,-.143,colour,0),at(1-.067*pulse,-.066,colour,.804),at(.986,0,white,.913),at(1,.074,colour,0)];
 }
 for(let i=1;i<spans.length;i++){
  const l=spans[i-1],r=spans[i],limit=min(cap(l),cap(r),cap((l+r)*.5));
  if(limit<.08||r-l<.000001)continue;
  const start=section(l,limit),end=section(r,limit);
  for(let j=1;j<4;j++)trace.ribbon(start[j-1],start[j],end[j-1],end[j]);
 }
 return true;
}

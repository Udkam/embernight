import {ahead,areas,dist,direction,wrap} from '../land.js';
import {lowerMoves} from './cast.js';
import {lakeFight,floeField,foxReturn} from './floe-cue.js';

const {min,max,PI,cos,sin,asin,sqrt,abs}=Math;
const tau=PI*2,under='#14222dda',claw='#ff9373',foam='#ffedbc';
const strip=(d,p,c,w)=>d.shape(p,null,c,w,false);
const turn=(p,a,r,spread=tau,n=32)=>Array.from({length:n+1},(_,k)=>ahead(p,a+k/n*spread,r));
const bend=(p,a,x,y)=>ahead(ahead(p,a,x),a+PI*.5,y);
const view=(path,project)=>path.map(q=>project(q,.051));
const moves={foxStep:'Fox',foxFeint:'Fox',slideOtter:'Otter',biteOtter:'Otter'};

// The crack on the ice, the moving body and a bite have three different
// footprints. Reuse the locked and wall-clipped distance, never a nominal
// target reconstructed from where the player is standing now.
export function floeAttack(s,e){
 const a=e.attack;
 if(!lakeFight(s)||!e.hp||!a||e.stun||e.stagger||a.contact||
    (a.stage!=='wind'&&a.stage!=='live')||moves[a.id]!==e.model)return;
 const spec=lowerMoves[a.id],pad=.891*s.p.r;
 if(!a.locked)return {e,a,turning:true};
 if(spec.type==='line'){
  const start=a.stage==='live'?e:a.origin;
  const end=ahead(a.origin,a.a,a.reach);
  return {e,a,start,end,r:spec.width+pad};
 }
 return {e,a,origin:a.origin,pad,r:spec.reach+pad,spread:spec.spread,walls:areas[s.id].walls};
}

// inArc accepts a small full disc under the attacker and a fan whose
// edges narrow with distance. A roof protects against a bite or tail
// sweep only: onScreenLine uses .08 clearance minus the .01 tolerance.
export function sweepLength(c,t){
 const {origin,pad,r,spread,a}=c;
 const delta=abs(wrap(t-a.a)),near=pad+.44;
 const w=delta<=spread+asin(pad/r)?r:delta>=spread+asin(pad/near)?near:pad/sin(delta-spread);
 return frostReach(origin,c.walls,t,w);
}

export function frostReach(origin,walls,t,w){
 for(const wall of walls){
  const x=wall.x-origin.x,z=wall.y-origin.y;
  const along=cos(t)*x+sin(t)*z,cross=cos(t)*z-sin(t)*x;
  const edge=wall.r+.07;
  if(along<=0||abs(cross)>=edge)continue;
  w=min(w,max(0,along-sqrt(edge*edge-cross*cross)));
 }
 return w;
}
export function floeContour(c){
 const {origin,start,end,a,r}=c;
 if(start)return dist(start,end)<.00001?turn(start,0,r):
  [...turn(start,a.a+PI/2,r,PI,13),...turn(end,a.a-PI/2,r,PI,13)];
 const angles=[];
 for(const sign of [-1,1]){
  const tip=c.spread+asin(c.pad/r),foot=c.spread+asin(c.pad/(c.pad+.44));
  for(let k=0;k<=17;k++)angles.push(sign*tip*k/17);
  for(let k=1;k<=13;k++)angles.push(sign*(tip+(foot-tip)*k/13));
  for(let k=1;k<=14;k++)angles.push(sign*(foot+(PI-foot)*k/14));
 }
 for(const wall of c.walls){
  const d=dist(origin,wall),w=wall.r+.07;
  if(d>=r+w||d<=w)continue;
  const t=direction(origin,wall)-a.a,arc=asin(w/d);
  for(let k=-8;k<=8;k++)angles.push(wrap(t+arc*k/8));
  // Keep the casting edge sharp at both tangents.
  for(const sign of [-1,1])for(const u of [-.0008,.0008])angles.push(wrap(t+sign*arc+u));
 }
 return angles.sort((a,b)=>a-b).map(t=>ahead(origin,t+a.a,sweepLength(c,t+a.a)));
}

// Later marks go down first. Two old steps can be less than half a
// metre apart; suppress only the second interior, never its own edge.
export function lakePrints(s,marks){
 const list=[];
 for(const z of marks){
  const kind=floeField(s,z);
  if(kind&&kind!=='spent'&&!(z.veiled>z.t))list.push(z);
 }
 list.sort((a,b)=>b.wind-b.t-(a.wind-a.t)||b.id-a.id);
 return list.map((z,i)=>{
  const blocked=z.kind==='paw'&&list.slice(i+1).some(q=>q.owner===z.owner&&q.kind===z.kind&&dist(z,q)<z.r*.96);
  return {z,blocked,r:z.r+s.p.r*.226,live:z.t>=z.wind};
 });
}
function paw(d,q,project){
 const {z,r,blocked,live}=q;
 const f=min(1,z.t/z.wind),a=-1.296;
 const edge=view(turn(z,0,r,tau,44),project);
 const bright=live?foam:blocked?'#fd996fc2':z.wind-z.t<.312?'#ffc19a':claw;
 if(blocked&&!live){
  for(let j=0;j<9;j++)strip(d,view(turn(z,j*tau/9,r,.395,5),project),bright,1.68);
  return;
 }
 d.shape(edge,live?'#f4553c43':'#ea543122',under,4.08);
 strip(d,edge,bright,live?2.58:1.91);
 // Three curved gouges enter from the old toe. They wear into the ice
 // as the first strike approaches. The ice never fills with extra rings.
 const strike=live?1:f*f;
 for(const k of [-1,0,1]){
  const y=k*.248,at=(x,w)=>project(bend(z,a,x,w),.067);
  const h=r*(k===0?.813:.692);
  const p=[at(h,y+.071),at(h-.184-.321*strike,y-.088),at(h-.312-1.063*strike,y)];
  strip(d,p,under,3.9);
  strip(d,p,bright,1.89);
 }
}
function frost(d,q,project){
 const {z,r,live}=q;
 const f=min(1,z.t/z.wind);
 const edge=view(turn(z,0,r,tau,36),project);
 d.shape(edge,live?'#9ebcdb38':'#89caff16',under,3.97);
 strip(d,edge,live?'#fff2be':claw,live?2.11:1.75);
 // The otter leaves a white, split ice crust where it launched.
 // Short branches grow outwards and hold until the patch is spent.
 for(const a of [.074,1.639,3.447,4.618]){
  const l=.59+.391*f;
  const p=(x,y)=>project(bend(z,a,x*l,y*l),.054);
  strip(d,[p(.129,.048),p(.71,-.142),p(.893,.061),p(r-.114,.064)],'#cdecef',1.721);
  strip(d,[p(.714,-.136),p(1.022,-.337)],'#a5ddea',1.442);
 }
}
function danger(d,c,project){
 const {a,e}=c,tail=a.id==='foxFeint',live=a.stage==='live';
 const tone=tail?live?'#ffc497':'#ff6248':live?foam:'#f4cf91';
 if(c.turning){
  if(a.id==='biteOtter')return;
  for(const sign of [-1,1]){
   const p=(u,v)=>project(bend(e,a.a,u,v*sign),.062);
   const edges=tail?[p(.33,.41),p(.23,.736),p(-.234,.87)]:[p(.418,.33),p(.88,.473),p(1.232,.418)];
   strip(d,edges,under,3.94);
   strip(d,edges,tone,1.66);
  }
  return;
 }
 const line=view(floeContour(c),project);
 d.shape(line,tail?'#ff4b3026':live?'#ffd59b1b':null,under,3.767);
 d.shape(line,null,tone,tail?2.58:1.681);
 if(c.start&&a.id==='slideOtter'){
  const y=c.r-.152,length=dist(c.start,c.end);
  if(length<.49)return;
  for(const k of [-1,1]){
   const at=u=>project(bend(c.start,a.a,length*u,k*y),.047);
   strip(d,[at(.087),at(.488),at(.68)],'#a4ddefba',1.329);
  }
 }
}

export function paintLake(d,s,project,reduced){
 for(const e of s.enemies){
  if(e.model!=='Fox')continue;
  const point=foxReturn(s,e);
  if(!point)continue;
  // The destination receives two short, cool wisps. An open tip with
  // no rim or fill distinguishes the harmless return from a fresh hit.
  const a=direction(point,e),t=reduced?.5:e.attack?1-e.attack.left/e.attack.recovery:1;
  for(const k of [-1,1]){
   const at=(x,y)=>project(bend(point,a,x,k*y),.071);
   strip(d,[at(.728-.32*t,.471),at(.131,.303),at(-.299,.104)],'#c9f6e0d9',2.16);
  }
 }
 for(const e of s.enemies){
  const c=floeAttack(s,e);
  if(c)danger(d,c,project);
 }
 for(const q of lakePrints(s,s.fight.strokes||[])){
  if(q.z.kind==='paw')paw(d,q,project);else frost(d,q,project);
 }
}

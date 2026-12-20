import {ahead,dist} from '../land.js';
import {lowerMoves} from './cast.js';
import {penAngle} from './strokes.js';
import {escapementFight} from './catch-cue.js';
import {releasePhase} from './catch-motion.js';

const {PI,min,asin}=Math;
const kind={cog:'Cog',brass:'Pendulum',coil:'Spring',flux:'Magnet'};
const line=(d,p,c,w)=>d.shape(p,null,c,w,false);
const arc=(q,r,a=0,span=PI*2,n=36)=>Array.from({length:n+1},(_,k)=>ahead(q,a+span*k/n,r));
const shown=(project,path)=>path.map(q=>project(q,.063));
const rim='#1b161bd9',hot='#ff9265',flash='#ffebaf',crimson='#ff624a';

// On the return jump the far tip of the pendulum comes straight over
// the folded bird's eyes. Protect that head, keeping the feet and the
// attack edge by the player open. Clip each head separately at a pileup.
export function clearEscapementFaces(c,s,project,scale,w,h){
 const [px,py]=project(s.p,.06);
 for(const e of s.enemies){
  if(!e.hp||!['Pendulum','Spring','Magnet','Cog'].includes(e.model))continue;
  const bird=e.model==='Spring',bell=e.model==='Pendulum';
  const q=bird&&releasePhase(e);
  const height=bird?1.107-.539*(q?.load||0)+.484*(q?.flight||0):
   bell?1.64:e.model==='Magnet'?.975:1.156;
  const [x,y]=project(ahead(e,e.a,bird?.285:bell?.03:.14),height+(e.z||0));
  // Shrink the opening as the two projections approach. Even a crouched
  // bird keeps its eye line until it is right under the player's toes.
  const room=Math.hypot(x-px,y-py)-.284*scale;
  if(room<.069*scale)continue;
  const rx=min(room,scale*(bell?.452:.352)),ry=min(room,scale*(bell?.353:.313));
  c.beginPath();c.rect(-5,-5,w+10,h+10);
  c.moveTo(x+rx,y);c.ellipse(x,y,rx,ry,0,0,2*PI,true);c.clip();
 }
}

export function escapementMark(s,z){
 if(!escapementFight(s)||!Object.hasOwn(kind,z.kind))return;
 const owner=s.enemies.find(e=>e.id===z.owner);
 if(!owner||owner.model!==kind[z.kind])return;
 if(!owner.hp||z.hit||z.cut||z.t>=z.life)return 'spent';
 return z.kind;
}
const feather=(z,a,x,y)=>ahead(ahead(z,a,x),a+PI*.5,y);

// Pull and push have zero strike power. In either direction the wake
// narrows towards its fast end and stops at the actual dead centre.
function traction(d,z,project,r,live,quiet){
 const tone=live?'#9bd9c4':'#88bba7',inside=z.pull<0;
 const ring=shown(project,arc(z,r));
 d.shape(ring,live?'#39756e1c':null,'#101b239c',3.86);
 line(d,ring,tone,live?1.92:1.24);
 for(let j=0;j<8;j++){
  const phase=((quiet?.57:z.t*.983)+j*.363)%1;
  const a=j*PI*.25+.076,n=inside?1-phase:phase;
  const end=inside?1.083+n*(r-2.37):2.031+n*(r-2.35);
  const p=(k,w)=>project(feather(z,a,end-z.pull*k,w+.184*k*k),.066);
  // Paired filings curve into the fast end of each current. A thick
  // bead at the leading end keeps direction visible with motion off.
  line(d,[p(1.06,0),p(.69,0),p(.37,0),p(.111,0)],tone,live?1.52:1.063);
  line(d,[p(.84,-.128),p(.58,-.078),p(.26,-.047)],tone,1.09);
  d.segment(...p(.173,0),...p(.026,0),tone,live?3.32:2.56);
 }
 if(live)line(d,shown(project,arc(z,.621)),tone,1.16);
}

export function paintEscapementMark(d,s,z,project,reduced){
 // ruleStep uses a narrower pad for ground marks than body contact.
 const pad=s.p.r*.226,r=z.r+pad,ready=z.t>=z.wind,f=min(1,z.t/z.wind);
 const urgent=z.wind-z.t<.34;
 if(z.kind==='flux')return traction(d,z,project,r,ready,reduced);
 const gold=ready?flash:urgent?'#ffc18a':hot;
 if(z.kind==='coil'){
  // The plate stays where the spring was compressed, not on the bird.
  const toes=shown(project,arc(z,r));
  d.shape(toes,ready?'#ff46254a':'#eb58211b',rim,3.96);
  line(d,toes,gold,urgent?2.66:1.56);
  if(!ready){
   for(const a of [.16,PI+.16])line(d,shown(project,arc(z,.34+f*(r-.54),a,2.64,15)),gold,1.97);
  }
  return;
 }
 const a=penAngle(z),edge=z.reach+pad,side=z.spin<0?-1:1;
 const at=(u,v)=>project(feather(z,a,u,v),.064);
 const band=[at(-pad,-r),at(edge,-r),at(edge,r),at(-pad,r)];
 d.shape(band,ready?'#ed4e3245':urgent?'#bf573221':'#73361e22',rim,3.484);
 d.shape(band,null,ready?gold:urgent?'#f3805c':'#dd7054bc',ready?2.594:1.224);
 // A single advancing tooth row occupies the leading side of the
 // rotating band. The unbroken outside border is still the contact edge.
 const interval=z.kind==='cog'?1.11:2.09;
 for(let x=.52;x<edge-.46;x+=interval){
  const q=z.kind==='cog'?.264:.41;
  const tooth=[at(x,side*(r-.04)),at(x+.06,side*(r-.19)),at(x+q,side*(r-.32)),at(x+q+.07,side*(r-.04))];
  d.shape(tooth,ready?'#fff2b6bf':x<edge*f?'#ffa679c4':'#a8684c72',null);
 }
}

const rush={springLoad:'Spring',springBack:'Spring',sawRide:'Cog'};
const chop={pendLeft:'Pendulum',pendRight:'Pendulum',sawBite:'Cog'};
export function catchContact(s,e){
 const a=e.attack;
 if(!escapementFight(s)||!e.hp||!a||a.contact||a.stage==='recover'||e.stagger||e.stun)return;
 const pad=.891*s.p.r,spec=lowerMoves[a.id];
 if(a.id==='coilPull'&&e.model==='Magnet'){
  return {e,a,center:a.origin,r:spec.reach+.67*pad};
 }
 if(chop[a.id]&&chop[a.id]===e.model&&a.locked){
  return {e,a,arc:true,center:a.origin,r:spec.reach+pad,spread:spec.spread,pad};
 }
 if(!rush[a.id]||rush[a.id]!==e.model)return;
 if(!a.locked)return {e,a,tracking:true};
 // opposition.lock has already clipped the charge to the room. Only
 // the unswept section can still hit, using body and not field padding.
 const start=a.stage==='live'?e:a.origin,end=ahead(a.origin,a.a,a.reach);
 return {e,a,start,end,r:spec.width+pad};
}

export function contactContour(c){
 const {a,start,end,r,center}=c;
 if(c.arc){
  // inArc admits every direction within pad+.44. The rest of the fan
  // widens with asin(pad / distance), even at the point-blank end.
  const low=c.pad+.44,limit=h=>c.spread+asin(c.pad/h),far=limit(r),near=limit(low);
  return [...arc(center,r,a.a-far,2*far,29),
   ...arc(center,low,a.a+near,2*(PI-near),17)];
 }
 if(center)return arc(center,r);
 if(dist(start,end)<.0001)return arc(start,r);
 return [...arc(start,r,a.a+PI*.5,PI,13),...arc(end,r,a.a-PI*.5,PI,13)];
}

export function paintEscapementActors(d,s,project){
 for(const e of s.enemies){
  const c=catchContact(s,e);
  if(!c)continue;
  const a=c.a,red=a.red,live=a.stage==='live';
  const tone=red?live?'#ffd7a6':crimson:live?flash:'#f7cc8c';
  if(c.tracking){
   // No fictitious committed end point while the head is still turning.
   for(const k of [-1,1]){
    const p=(x,y)=>project(feather(e,a.a,x,k*y),.071);
    d.segment(...p(.421,.31),...p(1.18,.519),rim,3.47);
    d.segment(...p(.421,.31),...p(1.18,.519),tone,1.42);
   }
   continue;
  }
  const path=shown(project,contactContour(c));
  d.shape(path,live?'#fc5e352a':red?'#ff55371d':null,rim,4.211);
  d.shape(path,null,tone,red?2.494:1.774);
  if(c.start&&red){
   // The return has a paired blunt tip; the first charge only one.
   line(d,shown(project,arc(c.end,c.r-.183,a.a-1.021,2.042,12)),flash,1.768);
  }
 }
}

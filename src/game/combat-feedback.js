import {ahead,areas,clamp,direction,TAU} from './land.js';
import {primary} from './layout.js';
import {selectMark} from './intent.js';
import {bells} from './contact.js';
import {penAngle} from './ebb/strokes.js';
import {clockReply} from './ebb/seventh-score.js';
import {clockOutline} from './ebb/anchorite-pose.js';
import {atSluice,cordAtSluice,fishAtSluice,palmAtSluice,sluiceMark} from './tide/sluice-cues.js';
import {sluiceOutline} from './tide/sluice-motion.js';

// One undirected press can claim at most one broken enemy. The other
// targets keep both their recovery clock and the fact that they are open.
export function staggerNotice(s,e,runtime){
 const target=atSluice(s)?sluiceMark(s):selectMark(s,s.p.a,6.33,'free',{broken:true});
 if(target!==e)return '破势';
 return (runtime.touch?'重':primary('heavy',runtime.pad))+'  处决';
}

function current(s,it){
 if(it.bar&&s.p.swing?.key==='execute'&&!s.p.swing.beat&&s.p.swing.target===it.serial)return false;
 // The bell emits a word for each stagger. A spent opening must not
 // reappear as a second floating command once that guard recovers.
 if(it.rank===1&&it.msg==='破势'&&atSluice(s)&&s.enemies.some(e=>e.model==='Brolly'||e.model==='Koi'))return false;
 if(it.msg==='重击 · 回钟'&&s.tide?.arc)return s.tide.arc.ring===2;
 if(it.msg==='先碎钟')return bells(s).some(b=>b.answer);
 return true;
}

// A returning blade might still miss. Keep the charge in the existing
// gauge; the third toll replaces the catch only once it has really sounded.
function clockReport(s,labels,clock){
 const ringing=labels.findLast(it=>it.rank===1&&(it.msg==='第三声'||it.msg==='第三声 · 逆轮收轨'));
 const g=s.p.swing,queued=s.p.follow?.kind==='return'||g?.key==='return'&&!g.beat;
 const taking=g?.key==='execute'&&g.target===clock.id&&!g.beat;
 return labels.filter(it=>{
  if(taking&&it.rank===0&&it.serial===clock.id)return false;
  if(it.rank!==1)return true;
  if(it.msg==='半声折断')return false; // Already on the keeper's status line.
  if(!clock.stagger&&it.msg==='破势')return false;
  if(queued&&it.msg==='重击 · 回钟')return false;
  if(it.msg==='完美弹反'||it.msg==='弹反')return !ringing||ringing.serial<it.serial;
  return true;
 });
}

function reserveClock(s,e,at,px,boxes,opening){
 if(opening)boxes.push({...at(s.p,1.21),a:px*1.69,b:px*1.14});
 const parts=clockOutline(s,e);
 if(!parts){
  if(!opening)return;
  // A UI-only render (for instance before the first resumed 3D frame).
  boxes.push({...at(e,3.62),a:px*2.31,b:px*1.97});
  return;
 }
 reserveParts(parts,at,boxes);
}
function reserveParts(parts,at,boxes){
 for(const part of parts){
  const pts=part.map(q=>at(q,q.z));
  const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
  boxes.push({x:(l+r)/2,y:(t+b)/2,a:(r-l)/2+4,b:(b-t)/2+4});
 }
}

// Keep the cuts in a ring open. Reserving the entire enclosing box would
// ban the space inside the ring and push messages across the whole stage.
function paintedEdges(s,at){
 const lines=[];
 const line=(p,q)=>lines.push([p,q]);
 if(atSluice(s))for(const e of s.enemies){
  if(!e.hp)continue;
  const a=e.attack,cord=cordAtSluice(s,a);
  if(cord){
   const {start,end}=cord.l,cross=direction(start,end)+Math.PI/2;
   for(const k of [-1,0,1])
    line(at(ahead(start,cross,k*cord.radius),.092),at(ahead(end,cross,k*cord.radius),.092));
  }
  const path=fishAtSluice(s,a)||palmAtSluice(s,a);
  if(!path)continue;
  const points=path.outline.map(p=>at(p,.092));
  for(let i=0;i<points.length;i++)line(points[i],points[(i+1)%points.length]);
  if(path.tip){
   const rise=a.stage==='live'?.144:.344;
   line(at(path.o,rise),at(path.tip,rise));
  }
 }
 for(const z of s.fight.strokes||[]){
  if(z.cut||z.hit||z.t<=0||z.t>=z.life||z.veiled>z.t)continue;
  const a=penAngle(z),pad=s.p.r*.226;
  const point=(a,r)=>at(ahead(z,a,r),.067);
  const arc=(r,start,span,n)=>{
   const first=point(start,r);
   let last=first;
   for(let i=1;i<=n;i++){
    const next=point(start+i*span/n,r);
    line(last,next);last=next;
   }
   return [first,last];
  };
  if(z.shape==='ring'){
   const r=z.reach+pad,start=a+z.gap,span=TAU-2*z.gap;
   const outer=arc(z.r+r,start,span,64),inner=arc(z.r-r,start,span,64);
   line(outer[0],inner[0]);line(outer[1],inner[1]);
  }else if(z.shape==='lane'||z.shape==='box'){
   const u=z.shape==='lane'?-pad:-z.r,v=z.shape==='lane'?z.reach+pad:z.r;
   const side=(x,sign)=>at(ahead(ahead(z,a,x),a+Math.PI/2,sign*(z.r+pad)),.067);
   const corners=[side(u,-1),side(v,-1),side(v,1),side(u,1)];
   for(let i=0;i<4;i++)line(corners[i],corners[(i+1)%4]);
   if(z.shape==='lane')line(point(a,u),point(a,v));
  }else if(z.shape==='wedge'){
   for(const end of arc(z.r,a-z.reach,2*z.reach,32))line(at(z,.067),end);
  }else if(z.shape==='disc'||z.shape==='refuge')arc(z.r,0,TAU,44);
 }
 return lines;
}

// Use the same projected space as the text. A low camera, an airborne
// opponent and a stooping fighter must not share a fixed screen offset.
function reserveActors(s,at,px,boxes,clock){
 if(atSluice(s))reserveParts(sluiceOutline(s)||[],at,boxes);
 for(const q of [s.p,...s.enemies]){
  if(!q.hp||q.targetable===false)continue;
  const hero=q===s.p,height=hero?2.4:(q.size||1)*(q.boss?2.96:2.21);
  const base=(q.floor||0)+(q.z||0);
  const head=at(q,base+height),feet=at(q,base+.16);
  boxes.push({x:head.x,y:(head.y+feet.y)/2,a:px*(hero?.66:Math.max(.56,q.r)),
   b:Math.abs(feet.y-head.y)/2+px*(q.boss?.45:.31)});
  if(q.model==='Anchorite')reserveClock(s,q,at,px,boxes,clock===q);
 }
 for(const q of s.shots){
  if(q.dead||q.ally)continue;
  const r=px*q.r*(q.cue?1.116:1);
  boxes.push({...at(q,.891),a:r,b:r});
 }
 // The bell's caption can move to its free side. Its body stays put:
 // a hit on the guard must not appear to have damaged this target.
 for(const q of bells(s)){
  const head=at(q,2.69),foot=at(q,.1);
  boxes.push({x:head.x,y:(head.y+foot.y)/2,a:px*(q.r+.22),b:Math.abs(foot.y-head.y)/2+px*.26});
 }
 // A number sitting on a cover post looks like a hit on the post itself.
 for(const q of areas[s.id]?.walls||[])if(q.type==='obelisk'||q.type==='post'){
  const r=px*q.r;
  boxes.push({...at(q,.78),a:r,b:r*.83});
 }
}

// Clip sloping edges to one line of type. In each row take the nearest
// free interval, not just a few preset offsets that can miss narrow gaps.
function freeAxis(it,y,boxes,lines,w,vertical=false){
 const {a,b,x:x0}=vertical?{a:it.b,b:it.a,x:it.y}:it,blocks=[];
 const xKey=vertical?'y':'x',yKey=vertical?'x':'y';
 for(const q of boxes){
  if(Math.abs(q[yKey]-y)>=q[vertical?'a':'b']+b)continue;
  const r=q[vertical?'b':'a']+a;
  blocks.push([q[xKey]-r,q[xKey]+r]);
 }
 const top=y-b-3,bottom=y+b+3;
 for(const [u,v] of lines){
  const p=u[yKey]<v[yKey]?u:v,q=p===u?v:u;
  if(q[yKey]<top||p[yKey]>bottom)continue;
  const slope=(q[xKey]-p[xKey])/(q[yKey]-p[yKey]||1);
  const l=p[yKey]<top?p[xKey]+(top-p[yKey])*slope:p[xKey];
  const r=q[yKey]>bottom?q[xKey]+(bottom-q[yKey])*slope:q[xKey];
  blocks.push([Math.min(l,r)-a-3,Math.max(l,r)+a+3]);
 }
 let left=a+(vertical?7:5),right=w-a-(vertical?10:5),best=null;
 function gap(end){
  if(left>end)return;
  const x=clamp(x0,left,end);
  if(best===null||Math.abs(x-x0)<Math.abs(best-x0))best=x;
 }
 blocks.sort((p,q)=>p[0]-q[0]);
 for(const [l,r] of blocks){
  if(l>right)break;
  if(r<=left)continue;
  gap(l);
  left=r;
  if(left>right)break;
 }
 gap(right);
 return best;
}

function nearby(it,boxes,lines,w,h){
 let choice=null,score=Infinity;
 const step=it.b*.79;
 function consider(x,y){
  if(x===null||y===null||x<it.a+5||x>w-it.a-5||y<it.b+7||y>h-it.b-10)return;
  const cost=Math.hypot(x-it.x,(y-it.y)*(y>it.y?1.19:1.01));
  if(cost<score){choice={...it,x,y};score=cost;}
 }
 for(let n=0;n<=24;n++){
  const dy=(n%2?-1:1)*Math.ceil(n/2)*step,y=it.y+dy;
  if(Math.abs(dy)>=score)break;
  consider(freeAxis(it,y,boxes,lines,w),y);
  if(n===0&&score>0)consider(it.x,freeAxis(it,it.x,boxes,lines,h,true));
 }
 return choice;
}

// In a pair, keep each action beside its own life bar, even if the other
// sentry gains the command without time advancing. Try both ends before
// allowing the nearest safe interval to pull it out of the row.
function besideBar(it,old,boxes,lines,w,h){
 const {bar}=it,side=old?.side||bar.side||1;
 let best=null,cost=Infinity;
 for(const sign of [side,-side]){
  const x=bar.x+sign*(bar.r+8+it.a);
  const p=nearby({...it,x,y:bar.y},boxes,lines,w,h);
  if(!p)continue;
  const distance=Math.hypot(x-p.x,(bar.y-p.y)*2);
  if(distance<cost){best=p;cost=distance;}
  if(distance<1)break;
 }
 return best;
}

// Anchor any corrected offset to its hit, not to a screen edge. A shrinking
// number or a turning gap must not make the same hit alternate sides.
const frames=new WeakMap();
const key=it=>it.rank===0?-it.serial:it.serial;
export function combatFeedback(placeLabels,labels,occupied,s,at,px,L,d){
 const {w,h}=L;
 if(!labels.length||!s.fight){
  frames.delete(d);
  return placeLabels(labels,occupied,w,h);
 }
 const clock=clockReply(s);
 const live=(clock?clockReport(s,labels,clock):labels).filter(it=>current(s,it));
 const baseline=placeLabels(live,occupied.slice(),w,h);
 // The original grid may reject one of two simultaneous hits. Retry the
 // omitted numbers in the remaining intervals, respecting their own serials.
 const placed=new Set(baseline.map(key));
 if(baseline.length<live.length)for(const it of live)
  if(it.rank>1&&!placed.has(key(it)))baseline.push(it);
 const origin=new Map(live.map(it=>[key(it),it]));
 const prev=frames.get(d),same=prev?.fight===s.fight&&prev.w===w&&prev.h===h;
 const places=new Map();
 const boxes=occupied.slice(),lines=paintedEdges(s,at);
 reserveActors(s,at,px,boxes,clock);
 const result=[];
 for(const it of baseline){
  const width=d.metrics?.(it.msg,it.size,it.font,700)?.width||0;
  const a=width?(width/2+4)*it.scale:it.a*it.scale;
  const b=(it.size*.54+3)*it.scale;
  const ref=origin.get(key(it)),old=same&&prev.places.get(key(it));
  const shade=it.rank===0&&clock&&it.serial===clock.id;
  const item={...it,a:it.rank===0?Math.max(shade?53:32,a):a,b:shade?Math.max(b,14):b};
  if(it.bar){item.a=Math.max(28,a+5);item.b=Math.max(14,b);}
  if(clock){
   // Leave the keeper's crown to the execution prompt. The actual number
   // keeps its source side as it changes amount during the automatic cut.
   const mark=it.rank&&s.fx.find(f=>f.serial===it.serial);
   const hit=it.rank>1&&mark?.id===clock.id;
   const healed=mark?.actor<0&&mark.tone==='mint'&&/^\+\d+$/.test(it.msg);
   const answer=it.rank===1&&['第三声','完美弹反','弹反'].includes(it.msg);
   if(hit||answer||healed){
    const side=hit?it.side:clock.id%2===0?1:-1;
    item.x=at(clock,1).x+side*(px*2.41+a+7);
    if(hit)item.y=ref.y;
    else if(healed||it.msg!=='第三声')item.y=Math.min(ref.y,at(s.p,healed?4.41:3.09).y-b-5);
   }
  }
  if(old&&Math.hypot(ref.x-old.x,ref.y-old.y)<px*1.5){
   item.x=ref.x+old.dx;item.y=ref.y+old.dy;
  }
  let spot=it.bar?besideBar(item,old,boxes,lines,w,h):nearby(item,boxes,lines,w,h);
  if(!placed.has(key(it))&&(!spot||Math.hypot(spot.x-ref.x,spot.y-ref.y)>Math.max(124,px*3.5)))continue;
  spot||=nearby(item,boxes,[],w,h)||item;
  places.set(key(it),{x:ref.x,y:ref.y,dx:spot.x-ref.x,dy:spot.y-ref.y,side:it.bar&&Math.sign(spot.x-it.bar.x)});
  boxes.push(spot);
  result.push(spot);
 }
 frames.set(d,{fight:s.fight,w,h,places});
 return result;
}

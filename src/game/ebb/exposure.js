// Two original optical rules, sharing the ordinary hostile clock, broad
// phase and single-hit resolution. The trace and the drawing use local metres.
import {shutters,rolls,clickAt} from './photometry.js';
import {areas,combatClear,lineFree,ahead,direction,dist,PI,cos,sin} from '../land.js';
import {answerTone,meter,word,voice,ring} from '../contact.js';
import {drawStroke} from './strokes.js';
const {abs,max,min}=Math;

// Do not offer a photograph that requires clipping through one of the two
// obelisks. A second exposure pivots about the *same* photograph; the first
// safe landing is also the start of the second walk.
export function bearings(id,p,angle,first=null,side=1){
  const from=first==null?p:ahead(p,first,2.64);
  const fromFoot=first==null?p:{...from,darkroom:p.darkroom};
  const reachable=(q,r,foot=p)=>combatClear(id,foot,q,r);
  let pick=null,best=-Infinity;
  for(let n=0;n<32;n++){
    const a=angle+n*PI/16,q=ahead(p,a,2.64);
    if(!reachable(q,.622)||!lineFree(id,p,q,.381))continue;
    if(first!=null&&(!reachable(q,.622,fromFoot)||!lineFree(id,from,q,.421)))continue;
    const reach=reachable(ahead(p,a,3.711),.636)?1:-1;
    const swing=first==null?0:1-cos(a-first);
    const score=cos(a-angle)*4+.27*reach-.082*dist(q,areas[id])+
      (first==null?0:min(1,swing)*3.6+.73*side*sin(a-first)-max(0,swing-1.11)*5);
    if(score>best){best=score;pick=a;}
  }
  return pick;
}
function shade(s,e,second=false) {
  const {r,wind,reach,power}=e.boss?shutters.master:shutters.apprentice,hold=.21;
  const a=bearings(s.id,s.p,direction(e,s.p));
  if(a==null)return;
  const mark=(angle,wait,take,veiled=0)=>drawStroke(s,e,'negative',s.p,r,wait,
    hold,power,{shape:'shade',a:angle,reach,veiled,take});
  const z=mark(a,wind,1);
  if(z&&second){
    const other=bearings(s.id,s.p,a+e.flank*1.387,a,e.flank);
    // Never place a second unsafe wedge beyond an impassable corner.
    if(other!=null&&abs(sin(other-a))>.487&&lineFree(s.id,ahead(s.p,a,2.64),ahead(s.p,other,2.64),.411))
      mark(other,wind+1.437,2,z.life-.055);
  }
}
function strip(s,e,turn){
  const axis=bearings(s.id,s.p,direction(e,s.p)+turn*PI/2);
  if(axis==null)return;
  const a=axis-turn*PI/2;
  const {r,wind,time,power,notch,gap,span,reach}=e.boss?rolls.master:rolls.apprentice;
  drawStroke(s,e,'perforation',s.p,r,wind,time,power,{shape:'reel',a,door:turn*notch,gap,span,reach});
}
export function firstPlate(s,e,a){
  if(a.id==='rabbitPrint')shade(s,e);
  if(a.id==='feedRoll')strip(s,e,e.flank);
}
export function shoot(s,e,n){
  const late=e.phase>1;
  if(n%2)strip(s,e,n%4===1?-1:1);
  else shade(s,e,late);
  return late?(n%2?4.624:5.311):5.57;
}
// One click at the precise exposure, including the quiet rabbit lesson.
// Clean positioning is worth more than standing in a dash iframe.
export function register(s,z,before,touching){
  const p=s.p;
  if(z.shape!=='shade'&&z.shape!=='reel')return false;
  if(z.veiled&&before<z.veiled&&z.t>=z.veiled)voice(s,'plate',.513,1.4,z);
  if(before>=clickAt(z)||z.t<clickAt(z))return false;
  voice(s,'hatch',.591,z.take===2?1.201:.92,z);
  voice(s,'plate',.253,.591,z,.072);
  if(z.hit||touching||p.stun||p.dodge)return false;
  const y=(p.y-z.y)*cos(z.a)-(p.x-z.x)*sin(z.a);
  if(z.shape==='reel'&&abs(y-z.door)>z.gap-.122)return false;
  z.rested=true;
  // A single shutter has one result; the afterimage has no collision.
  if(z.shape==='shade')z.hit=true;
  meter(s,9);answerTone(s);ring(s,p,1.674,'mint',.29);
  word(s,p,z.shape==='shade'?'藏光':'穿片','mint',2.193);
  const b=s.fight;b.prints=(b.prints||0)+1;
  return true;
}

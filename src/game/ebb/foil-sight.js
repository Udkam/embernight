import {foilStage,counterPositions,foilCutTarget,foilOpening} from './foil.js';
import {ledgerBadge,pressAt,ledgerTrail,ledgerTracePoint} from './foil-gesture.js';
import {ahead,clamp,dist} from '../land.js';

const ink='#33222a',cream='#ffebc7',rim='#f9ffdf',coal='#171f29',jade='#86e2c5';
const pictograms={
  quick:[[[-7,3],[-4,-3],[0,-5],[-1,-1],[-4,1]],[[-1,7],[1,2],[6,-1],[5,3],[2,5]]],
  charged:[[[-7,6],[-2,-4],[4,-7],[7,-3],[2,4],[-2,5],[-4,7]]],
  brace:[[[-7,-5],[7,-5],[6,1],[3,5],[0,8],[-3,5],[-6,1]]],
  step:[[[-7,-3],[-4,-6],[0,-1],[-4,3],[-7,2],[-4,-1]],[[0,-2],[2,-5],[7,-1],[3,4],[0,4],[3,-1]]],
  form:[[[0,-8],[1.6,-1.7],[7,0],[1.6,1.7],[0,8],[-1.6,1.7],[-7,0],[-1.6,-1.7]]],
  empty:[[[-6,5],[-5,1],[-1,-4],[5,-6],[7,-5]],[[4,5],[7,5]]],
};
function glyph(d,key,x,y,scale,pigment,inverse=false){
  const paths=pictograms[key];if(!paths)return;
  const at=(a,b)=>[x+a*scale,y+b*scale];
  if(key==='empty'){
    for(const line of paths)d.shape(line.map(q=>at(...q)),null,pigment,1.43*scale,false);
    d.circle(...at(0,.6),2.01*scale,null,pigment,1.22*scale);
  }else{
    for(const line of paths)d.shape(line.map(q=>at(...q)),pigment,inverse?coal:undefined,inverse?1.3*scale:0);
    if(key==='brace')d.shape([at(-4,-2),at(4,-2),at(3,2),at(0,5),at(-3,2)],inverse?coal:cream);
    if(key==='charged')d.segment(...at(1,-2),...at(4,-4),inverse?coal:cream,1.33*scale);
  }
}
function ticket(d,p,x,y,canTear){
  const k=p.active?1.22:.87,point=(a,b)=>[x+a*k,y+b*k];
  // Cut paper no longer masquerades as a selectable target. Its real 3D
  // halves slide while a short dashed ink edge locates their former joint.
  if(p.cut){
    d.shape([point(-13,-4),point(-8,-7),point(-4,-2),point(-6,2),point(-11,5)],null,jade,1.42,false);
    d.shape([point(9,-7),point(6,-2),point(10,1),point(11,6)],null,jade,1.42,false);
    return;
  }
  if(p.key==='blank')return;
  const edge=p.active?rim:'#f6d7a0';
  if(p.active){
    // These two timer bars sit clear of the printed paper, even at full
    // extension. Only the genuinely rewritable order carries a tear notch.
    d.segment(...point(-16,10),...point(-2,10),coal,3.3);
    d.segment(...point(2,10),...point(16,10),coal,3.3);
    const hold=1-p.phase;
    if(hold>0){
      d.segment(...point(-16,10),...point(-16+14*hold,10),rim,1.75);
      d.segment(...point(16,10),...point(16-14*hold,10),rim,1.75);
    }
    if(canTear)d.diamond(...point(0,-15),4.62,edge,coal,1.84);
    else d.segment(...point(-6,-13),...point(6,-13),coal,2.4);
  }
  // Coin-sized silhouette on real paper; actual AOE boundaries still have
  // their usual priority and are not drawn from this decorative symbol.
  const chip=p.active?'#fff3d2f2':'#f0d4a1e9';
  d.shape([point(-12,-9),point(10,-10),point(13,6),point(-11,7)],chip,coal,p.active?1.35:1.09);
  glyph(d,p.key,x,y-1.1*k,k,ink);
}
// Clicking the visible moving ink stamp aims at its real paper in the
// ground plane. It still needs to be in swing reach and line of sight.
export function foilPointer(s,view,pt,reduced=false){
  const target=foilCutTarget(s);
  if(!target||dist(s.p,target.at)>5.47)return null;
  const a=ledgerBadge(target.at,pressAt(s,target.index,reduced));
  const hit=view.project(a.x,a.y,a.z);
  const radius=clamp(view.viewport.scaleX*.39,9.5,22);
  return Math.hypot(pt.x-hit.x,pt.y-hit.y)<radius?target.at:null;
}

export function foilSights(d,s,project,opts){
  const q=foilStage(s);if(!q||s.fight.waiting||s.death)return;
  const b=s.fight,plates=counterPositions(),reduced=opts?.reduced;
  const target=foilCutTarget(s);
  for(const [i,at] of plates.entries()){
    if(dist(at,s.p)>14.6)continue;
    const p=pressAt(s,i,reduced),badge=ledgerBadge(at,p),[x,y]=project(badge,badge.z);
    ticket(d,p,x,y,target?.index===i);
  }
  const trail=ledgerTrail(b,reduced);
  if(trail&&dist(trail,s.p)<8.1){
    const place=ledgerTracePoint(trail,plates[2],trail);
    const [x,y]=project(place,place.z),alpha=trail.alpha;
    d.c.save();d.c.globalAlpha*=alpha;
    if(!reduced){
      const a=ledgerTracePoint(trail,plates[2],{u:clamp(trail.u-.15),arc:trail.arc*.79});
      d.segment(...project(a,a.z),x,y,'#382934',5.7);
      d.segment(...project(a,a.z),x,y,cream,1.89);
    }
    d.diamond(x,y,9.4,coal,cream,1.46);
    glyph(d,trail.key,x,y,.58,cream,true);
    d.c.restore();
  }
  const last=q.last;
  if(q.order||!last||last.key==='blank')return;
  const opening=foilOpening(s);
  if(opening){
    const p=project(opening.e,.287);
    // Opening bracket falls out to either side of actual actor and
    // shrinks with his existing stun. It is never shown on a spent fake.
    const radius=18+7*(reduced?1:Math.min(opening.age/.15,1));
    const fade=clamp(opening.left*7);
    d.c.save();d.c.globalAlpha*=fade;
    for(const side of [-1,1]){
      const x=p[0]+side*radius,y=p[1];
      d.shape([[x-side*7,y-6],[x,y-4],[x,y+4],[x-side*7,y+6]],null,coal,5.1,false);
      d.shape([[x-side*7,y-6],[x,y-4],[x,y+4],[x-side*7,y+6]],null,jade,2.02,false);
    }
    d.c.restore();
  }else if(last.key!=='empty'&&b.timer-last.at<.47&&b.strokes?.some(z=>
    z.kind==='receipt'&&z.foilCast===last.turn&&!z.cut&&!z.hit&&z.t<z.life)){
    const from=last,nose=ahead(from,from.a,2.31);
    const [x,y]=project(nose,.503);
    d.segment(...project(from,.429),x,y,'#e2c894c7',2.08);
    d.diamond(x,y,10.15,coal,cream,1.41);
    glyph(d,last.key,x,y,.65,cream,true);
  }
}

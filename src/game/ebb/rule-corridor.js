import {foldBoss,foldRoom,foldWidth,foldView,foldRest,measuring,ruleReturn} from './folded-measure.js';
import {proofEntry} from './receipt.js';

const half=foldWidth/2,seam=-2.67;
const rect=(x,z,w,h)=>[[x-w,z-h],[x+w,z-h],[x+w,z+h],[x-w,z+h]];
const ease=t=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u);};
const round=(x,z,r)=>Array.from({length:12},(_,i)=>[x+r*Math.cos(i*Math.PI/6),z+r*Math.sin(i*Math.PI/6)]);
function plate(b,points,lo,hi,colour,lit=0){
 b.cap(points,hi,colour,lit);
 points.forEach((p,i)=>b.side(p,points[(i+1)%points.length],lo,hi,'463735'));
}

// There is no moving target and the combat clock is stopped during the
// fold. The first impact, the real sill lock and the boss's return are
// three independent clocks. Missing effects on a save mean "settled".
export function ruleHallPose(s,reduced=false){
 const b=s.id===foldRoom?s.fight:null,q=b?.fold;
 if(!q||s.death||b.waiting)return null;
 const e=s.enemies?.find(q=>q.model===foldBoss);
 if(measuring(b)){
  const {splitSide:side}=foldView(q);
  const stopped=q.rest>0,rejected=stopped&&q.rejected;
  let angle=0;
  if(!reduced&&!q.turns&&e?.land){
   const ring=s.fx?.find(f=>f.kind==='ring'&&f.tone==='gold'&&
     Math.hypot(f.x-e.land.x,f.y-e.land.y)<.02&&f.time>0);
   if(ring)angle=1.29*(1-ease(ring.t/(ring.time*.72)));
  }else if(stopped&&!reduced&&!rejected)angle=.68*ease(q.rest/foldRest);
  return {side,stopped,rejected,angle,pull:0,rest:q.rest/foldRest};
 }
 const returnBeat=ruleReturn(e);
 if(!returnBeat||returnBeat.age>=.57||reduced)return null;
 const pull=ease(returnBeat.age/.57);
 return {side:1,stopped:false,rejected:false,pull,rest:0,e};
}

// Matched graduation and pin colours carry the scale on his arm out to
// the two sills. Neither leaf stands up into a walkable part of the lane.
function ruleLeaf(batch,mat,first){
 const b=batch(),width=first?.292:.244;
 plate(b,rect(half/2,0,half,width),.095,.139,first?'ac824e':'d8b983',.094);
 b.line([.24,width*.71],[half-.24,width*.71],.028,.146,'684e37');
 for(let n=1;n<24;n++){
  const x=half*n/24,major=n%4===0;
  b.line([x,-width+.028],[x,width*(major?.86:-.035)],major?.077:.039,.149,'423735');
  if(major)b.cap(round(x,width*.34,.065),.153,'483834');
 }
 if(!first){
  for(const x of [half-.39,half-.62])
   b.line([x,-width],[x,width],.113,.154,'5f3632');
 }
 plate(b,round(0,0,.361),.142,.17,'5a4438');
 plate(b,round(0,0,.238),.17,.197,'f2d391',.22);
 b.line([-.097,-.093],[.097,.093],.063,.20,'4e382d');
 return b.bake(mat);
}

// Both doorways accept a crossing. Only the current one advances the
// puzzle. During the .72 s reset both are physically blocked.
function catches(T,batch,mat,group,side){
 const pair=new T.Group(),lock=batch(),teeth=batch();
 pair.name=side<0?'CopperSill':'StoneSill';
 pair.position.x=side*foldWidth;
 for(const k of [-1,1]){
  plate(lock,rect(0,k*1.61,.181,1.485),.078,.147,'54453e');
  for(let i=0;i<6;i++){
   const y=k*(.39+i*.469);
   lock.line([-.17,y-.125],[.17,y+.125],.091,.157,'e1c7a1',.145);
  }
  plate(teeth,rect(0,k*3.05,.572,.21),.106,.163,'43372e');
  for(const x of side<0?[-.225,.225]:[0]){
   teeth.line([x,k*3.22],[x,k*2.69],.201,.174,'fff1c9',.54);
  }
 }
 const bar=lock.bake(mat),latch=teeth.bake(mat);
 bar.name='SillBolt';latch.name='SillTeeth';
 pair.add(bar,latch);group.add(pair);
 return (q,reduced)=>{
  pair.visible=!!q&&!q.e;
  if(!pair.visible)return;
  bar.visible=q.stopped;
  latch.visible=q.side===side;
  const push=q.rejected&&!reduced?Math.sin(Math.PI*q.rest):0;
  bar.position.x=-side*push*.228;
  latch.scale.z=1-(q.stopped&&!reduced?.075*ease(q.rest):0);
 };
}

// A joined, flush pair of grooves belongs only to the opened proof path.
// It stops before the existing graded bridge takes over the passage.
function northPlate(batch,mat){
 const b=batch(),x=proofEntry.mid;
 for(const [d,c] of [[-.158,'c2985c'],[.158,'bcc8bd']]){
  const points=[[d,seam],[d,-4.06],[x+d,-9.44],[x+d,-12.32]];
  for(let i=1;i<points.length;i++)b.line(points[i-1],points[i],.107,.054,c,.12);
  for(const [u,v] of points.slice(1))b.cap(round(u,v,.131),.058,c,.16);
 }
 for(const z of [-10.1,-10.68,-11.26,-11.84]){
  b.line([x-.484,z],[x-.183,z],.074,.059,'c2985c');
  b.line([x+.183,z],[x+.484,z],.074,.059,'bcc8bd');
 }
 const returnWay=b.bake(mat);returnWay.name='ProofPairedTrack';return returnWay;
}

export function mountRuleCorridor(T,batch,group,mat){
 const axis=new T.Group(),leaf=ruleLeaf(batch,mat,false),arm=ruleLeaf(batch,mat,true);
 axis.name='HallRule';arm.name='HallArm';leaf.name='HallLeaf';
 leaf.position.x=half;arm.add(leaf);axis.add(arm);
 const returnWay=northPlate(batch,mat);group.add(axis,returnWay);
 const locks=[-1,1].map(side=>catches(T,batch,mat,group,side));
 return (s,open,reduced=false)=>{
  returnWay.visible=open&&!s.fight;
  const q=ruleHallPose(s,reduced);
  axis.visible=!!q;
  for(const draw of locks)draw(q,reduced);
  if(!q)return;
  const {e,side,pull}=q;
  const angle=e?Math.acos(Math.max(0,Math.min(1,(e.x-group.position.x)/foldWidth)))*pull:q.angle;
  axis.position.z=e?seam+(e.y-group.position.z-seam)*pull:seam;
  axis.rotation.y=side<0?Math.PI:0;
  arm.rotation.y=side*angle;
  leaf.rotation.y=-2*side*angle;
 };
}

// Two courts turn the player's positioning into a decision. The curtain
// is just a pair of physical strokes; the ox hits the kiln on its real
// charge segment. No timer-based "puzzle solved" or extra invulnerability.
import {ahead,clear,copy,cos,direction,dist,lineFree,nearestSafe,PI,sin,areas,wrap} from '../land.js';
import {flueMouths,mouthPoint} from './flue-floor.js';
import {drawStroke,lineAcross,cable,ash} from './strokes.js';
import {answerTone,word,voice,ring,shards,hint} from '../contact.js';

const {abs,min,max}=Math;

export function rollCurtains(s,e,n){
  const b=s.fight,p=s.p,late=e.phase>1;
  const axis=direction(p,areas[s.id])+(n%2?-.634:.268);
  const half=late?2.791:2.486,span=late?8.94:8.41;
  const lead=late?1.473:1.826;
  // If a side falls outside the walkable stage, leave it out, rather than
  // making a cord behind scenery the only way to open the lane.
  const guide=nearestSafe(s.id,p,2.17);
  for(let j=0;j<2;j++){
    const side=((n+j)%2?1:-1),time=lead+j*(late?.799:1.064);
    const tie=ahead(guide,axis+side*PI/2,half*.734);
    if(!clear(tie,.512,s.id))continue;
    const track=ahead(guide,axis+side*PI/2,half-.117);
    const cord=cable(s,e,tie,axis,time-.046,span);
    const drape=lineAcross(s,e,'curtain',track,axis,span,half,time,.47,late?21:17,
      {hanger:cord.id,side,beat:j+1});
    cord.beat=j+1;cord.side=side;cord.curtain=drape.id;
  }
  if(late){
    // The bobbin returns along the seam only after both panels fall.
    lineAcross(s,e,'shuttle',guide,axis,span,.782,3.115,.267,18);
  }
  if(!b.curtainSeen)hint(s,'看一、二落幕。横冲青线，可掀起那一侧。',3.672);
  b.curtainSeen=true;
  return late?4.783:5.447;
}

export function pullCurtain(s,z){
  const b=s.fight;
  if(!z.curtain)return;
  const panel=b.strokes.find(q=>q.id===z.curtain&&q.hanger===z.id);
  if(!panel||panel.cut||panel.hit)return;
  panel.cut=true;
  b.raised=(b.raised||0)+1;
  const centre=ahead(panel,panel.a,panel.reach/2);
  // The collision is retired this tick. The last fold may still be
  // hauled up by this hand, including on a replay of the release.
  ring(s,centre,2.592,'mint',.551,{curtainLift:z.beat,curtainAxis:panel.a,
   curtainSpan:panel.reach,curtainEdge:panel.r*panel.side,curtainDrop:panel.t/panel.wind});
  voice(s,'glide',.48,z.beat===1?.887:1.071,centre);
  for(const k of [.23,.5,.77])shards(s,ahead(panel,panel.a,k*panel.reach),'mint',6,1.21);
}

// The actual floor inlets are known before the lunge. One may open on a
// feasible line; neither the inlet nor its collision follows a locked ox.
export function chooseFlueMouth(e,p,room,angle){
 let best=null,value=-Infinity;
 for(const i of flueMouths.keys()){
   const q=mouthPoint(room,i),l=dist(e,q),h=dist(p,q);
   const turn=abs(wrap(direction(e,q)-angle));
   if(l<2.78||l>11.58||h>8.08||turn>1.542||
      !clear(q,1.49,'Flue')||!lineFree('Flue',e,q,e.r+.086))continue;
   const score=-turn*2.42-h*.823-l*.109;
   if(score>value){best=q;value=score;}
 }
 return best;
}
export function setHearth(s,e,angle){
 const b=s.fight;
 const q=chooseFlueMouth(e,s.p,areas[s.id],angle);
 b.furnace=q?{...q,t:b.timer+3.21}:null;
 if(!b.kilnSeen&&q){
   hint(s,'引红线穿过亮开的地炉。白角亮起后，向侧边冲。',3.688);
   b.kilnSeen=true;
 }
}

// Return the first point of impact or null. Both the HUD and charge
// clipping use this function, including the collision-limited reach.
export function hearthHit(o,a,reach,kiln){
  if(!kiln)return null;
  const dx=kiln.x-o.x,dy=kiln.y-o.y,along=dx*cos(a)+dy*sin(a),side=dx*sin(a)-dy*cos(a);
  const r=kiln.r||1.279;
  if(along<=.279||abs(side)>r)return null;
  const at=along-Math.sqrt(max(0,r*r-side*side));
  if(at<=.131||at>reach)return null;
  return at;
}
export function clipCharge(s,a){
  if(a.id!=='oxrun')return;
  const hit=hearthHit(a.origin,a.a,a.reach,s.fight.furnace);
  if(hit==null)return;
  a.caught=true;a.reach=hit;
}
export function coolHearth(s,e,a){
  const b=s.fight,q=b.furnace;
  b.furnace=null;
  if(q&&a.caught){
    for(const z of b.strokes||[])if(z.kind==='cinder'||z.kind==='firing')z.cut=true;
    e.stun=1.217;e.poise=max(0,e.poise-108);
    word(s,e,'角卡住了','gold',2.74);answerTone(s,e);
    ring(s,q,2.717,'fire',.448);shards(s,q,'gold',17,1.396);
    voice(s,'hatch',.55,.74,e);
    b.bankShots=(b.bankShots||0)+1;
    return;
  }
  // A failed lure leaves a traversable hot track, not a second unavoidable
  // collision at the instant of landing.
  if(a.reach>1.06){
    lineAcross(s,e,'firing',ahead(a.origin,a.a,a.reach*.5),a.a,a.reach*.5,.986,1.062,1.33,16);
  }
  drawStroke(s,e,'heelprint',e,2.721,1.423,.22,18);
  voice(s,'plate',.44,.711,e);
}
export function bankFire(s,e,n){
  const late=e.phase>1;
  const step=direction(e,s.p),side=n%2?-1:1;
  const p=copy(s.p);
  ash(s,e,p,late?.941:1.154,13);
  const dir=step+side*1.318;
  // Follow the last footprint, then close one side. The broad opposite
  // shoulder remains a route around the heat even with an empty dash.
  const q=ahead(p,dir,2.79);
  if(clear(q,.753,s.id))ash(s,e,q,1.718,14);
  if(late){
    const v=ahead(p,step+PI,2.194);
    if(clear(v,.733,s.id))ash(s,e,v,2.189,14);
  }
  return late?4.149:5.228;
}

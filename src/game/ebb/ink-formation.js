// One director per live encounter. The full roster is known before wave one,
// but reserve actors exist only after admission, and are never counted alive early.
import {areas,dist,ahead,copy,direction,clear,lineFree,nearestSafe,wrap,PI} from '../land.js';
import {voice,effect} from '../contact.js';
import {drawStroke} from './strokes.js';
import {crossedPlans} from './bank-layout.js';
import {leaveInk,groundPaper} from './ink-borrow.js';

const plans={
  ...crossedPlans,
  undertowWashbank:{open:2,cap:3,rows:[['Tadpole',-3,-1],['Tadpole',3,-4],['Kite',-2,-7],['Tadpole',6,2]]},
  undertowAlbum:{open:3,cap:3,rows:[['Stamp',0,-5],['Kite',-5,-1],['Kite',5,-1],['Inkstone',-1,0]]},
};
const alive=s=>s.enemies.filter(e=>e.hp>0);
const ready=e=>e?.hp>0&&e.gather<.14;
const pose=e=>ready(e)&&!e.attack&&!e.stun&&!e.stagger&&!e.air;
const isFan=k=>k==='undertowAlbum';
export const inkPlan=key=>plans[key]||null;
export const freshInkWaves=key=>plans[key]?[plans[key].rows.map(([model])=>model)]:null;

export function startInk(s){
  const b=s.fight,plan=plans[b.key];
  if(!plan)return null;
  const mid=areas[s.id],ang=dist(mid,s.p)>1?direction(mid,s.p):PI/2;
  return b.inkSet={next:0,angle:wrap(ang-PI/2),readyAt:null,flaps:0,arrivals:0,started:0,nextAt:.638,fan:null};
}

export function inkSlot(s,rank,r,opening){
  const d=s.fight.inkSet, [,x,y]=plans[s.fight.key].rows[rank],mid=areas[s.id];
  const c=Math.cos(d.angle),n=Math.sin(d.angle);
  const target={x:mid.x+x*c-y*n,y:mid.y+x*n+y*c};
  const bodies=alive(s), pad=r+.16,minGap=opening?3.85:2.9;
  const good=q=>clear(q,pad,s.id)&&dist(s.p,q)>minGap&&bodies.every(e=>dist(e,q)>e.r+r+.65)&&
    (opening||lineFree(s.id,q,nearestSafe(s.id,mid,.59),.21));
  if(good(target))return target;
  // Preserve the entrance's side before examining a further section. This also
  // covers a player already standing where the reserve would unfold.
  const tests=[nearestSafe(s.id,target,pad)];
  for(const radius of [1.3,2.4,3.65,5.1,7]){
    for(const i of [0,-1,1,-2,2,-3,3,4])tests.push(ahead(target,d.angle+i*PI/4,radius));
  }
  return tests.find(good)||null;
}
export function putInkRole(s,e,rank,opening){
  const d=s.fight.inkSet,plan=plans[s.fight.key];
  e.paperRole=rank;d.next=rank+1;
  if(opening){
    const album=isFan(s.fight.key),foreign=!!plan.kind;
    e.gather=album?.492+.047*rank:.53+(foreign?.058:.078)*rank;
    // No baseline wind-up competes with the opening authored cast.
    e.windCD=album?1.372+.075*rank:foreign?1.581+.085*rank:1.232+.147*rank;
  }
  else {
    d.arrivals++;e.gather=.658+.131*(rank-plan.open);e.windCD=.61+.177*(rank-plan.open);
    if(plan.batchDelay)d.enterAt=s.fight.timer+plan.batchDelay;
    e.foldIn=e.gather;
    if(e.model==='Kite'&&s.fight.inkCounts?.cut)groundPaper(s,e,1.22,true);
    effect(s,'spawn',e,e.gather+.17,{tone:'mint',r:e.r*1.57});
    voice(s,'plume',.341,.87+.08*rank,e);
  }
}

export function inkPending(s){
  const b=s.fight;
  return !!b?.inkSet&&b.inkSet.next<plans[b.key].rows.length;
}
export function inkAdmission(s){
  const b=s.fight,d=b?.inkSet,plan=b&&plans[b.key];
  if(!d||!inkPending(s)||b.waiting||s.death)return null;
  const current=alive(s),drama=d.bank;
  const reduced=current.length<=(plan.ready??plan.open-1);
  const delivered=plan.kind==='mirror'&&drama?.turns>=2||
    plan.kind==='lens'&&drama?.finished||plan.kind==='kiln'&&drama?.finished||drama?.broken;
  if(d.readyAt==null&&(reduced||d.started&&d.flaps||delivered&&current.length+1<plan.cap))d.readyAt=b.timer+(current.length?.15:.34);
  if(d.readyAt==null||b.timer<d.readyAt||b.timer<(d.enterAt||0)||current.length>=plan.cap)return null;
  return d.next;
}

const fanLock=.65,fanBeat=1.2;
const activeRib=(e,f)=>f.wings.includes(e.id)&&!e.stun&&!e.stagger;
const fanRadius=n=>n>1?2.3:1.58;
export function fanCue(s){
  const b=s.fight,d=b?.inkSet,f=d?.fan;
  if(!f||f.printed)return null;
  const current=alive(s),stamp=current.find(e=>e.id===f.stamp);
  const kites=current.filter(e=>activeRib(e,f));
  if(!kites.length||!stamp||stamp.stun||stamp.stagger)return null;
  const elapsed=b.timer-f.at;
  return {stamp,wings:kites,point:f.q || s.p,angle:f.angle,locked:!!f.q,r:fanRadius(kites.length),
    progress:Math.min(1,elapsed/fanBeat),lockProgress:Math.min(1,elapsed/fanLock),left:fanBeat-elapsed};
}

export function stepFan(s){
  const b=s.fight,d=b.inkSet;
  if(!d||!isFan(b.key)||b.waiting||s.death)return null;
  const current=alive(s),stamp=current.find(e=>e.paperRole===0),wings=current.filter(e=>[1,2].includes(e.paperRole));
  for(const e of current){e.foldWind=0;e.foldLock=false;}
  let f=d.fan;
  if(!f){
    if(d.started>=2||b.timer<d.nextAt||!pose(stamp)||!wings.some(e=>pose(e)&&dist(stamp,e)<13.25))return null;
    if(dist(stamp,s.p)>13.25||
      !lineFree(s.id,stamp,s.p,.26)&&!wings.some(e=>pose(e)&&lineFree(s.id,e,s.p,.23)))return null;
    const wingPack=wings.filter(e=>pose(e)&&dist(stamp,e)<13.25);
    f=d.fan={stamp:stamp.id,wings:wingPack.map(e=>e.id),at:b.timer,q:null,angle:direction(stamp,s.p),printed:false,land:null};
    d.started++;voice(s,'plate',.236,1.21,stamp);
  }
  if(f.printed)return null;
  const elapsed=b.timer-f.at,pinned=f.q!=null;
  const acting=wings.filter(e=>activeRib(e,f));
  if(!stamp||!acting.length||stamp.stun||stamp.stagger){
    d.nextAt=b.timer+2.88;d.fan=null;
    if(!stamp&&acting.length)for(const e of acting)groundPaper(s,e,.39);
    return null;
  }
  if(!pinned){
    // Fan ribs reach in without colliding. When the seal locks, everything
    // points at the same fixed footprint for a full .55 s, including the HUD.
    for(const e of acting)e.a=direction(e,s.p);
    stamp.a=direction(stamp,s.p);
  }
  if(!pinned&&elapsed>=fanLock){
    // If the player actually ducked behind a column, the stamp commits to
    // an exposed fan rib, not an invisible point behind masonry.
    const wing=acting.find(e=>lineFree(s.id,e,s.p,.23));
    if(!wing&&!lineFree(s.id,stamp,s.p,.26)){d.fan=null;d.nextAt=b.timer+.62;return null;}
    f.q=copy(s.p);f.angle=direction(wing||stamp,f.q)+.235;voice(s,'hatch',.271,1.31,stamp);
  }
  if(elapsed<fanBeat){
    b.attacker=Math.max(b.attacker,.26);
    for(const e of [stamp,...acting]){e.foldWind=Math.min(1,elapsed/fanBeat+.045);e.foldLock=!!f.q;}
    return [stamp.id,...acting.map(e=>e.id)];
  }
  if(elapsed>=fanBeat&&f.q){
    // A narrow print survives a single lost wing; nothing tracks after lock.
    const r=fanRadius(acting.length);
    const mark=drawStroke(s,stamp,'seal',f.q,r,.018,.251,acting.length>1?27:21,{shape:'box',a:f.angle,fanPrint:true});
    if(mark){
      f.land=mark.id;d.flaps++;
      // An actual near-ground rib can be caught if the player lures the print
      // there; it is not an automatic global stun.
      for(const e of acting)if(dist(mark,e)<r+e.r*.57&&lineFree(s.id,mark,e,.24))groundPaper(s,e,1.58);
    }
    f.printed=true;d.nextAt=b.timer+3.44;
    stamp.windCD=Math.max(stamp.windCD,.696);
  }
  return null;
}

export function paperMarkSettled(s,z){
  const d=s.fight?.inkSet,f=d?.fan;
  if(!z.fanPrint||f?.land!==z.id)return;
  if(!z.hit||z.slipped)leaveInk(s,'stamp',z,z.a);
  d.fan=null;
}

export function formationOK(s){
  const b=s.fight,d=b?.inkSet;
  if(!d)return s.enemies.every(e=>e.paperRole==null&&e.foldIn==null);
  const plan=plans[b.key],nat=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
  const finite=Number.isFinite, spot=q=>q&&finite(q.x)&&finite(q.y)&&dist(areas[s.id],q)<24;
  if(!plan||b.index!==0||b.waves.length!==1||!nat(d.next,plan.rows.length)||d.next<plan.open||
     !finite(d.angle)||Math.abs(d.angle)>PI+.002||d.arrivals!==d.next-plan.open||
     !nat(d.started,2)||!nat(d.flaps,d.started)||!finite(d.nextAt)||d.nextAt<0||d.nextAt>b.timer+4||
     d.readyAt!=null&&(!finite(d.readyAt)||d.readyAt<0||d.readyAt>b.timer+.351)||
     d.enterAt!=null&&(!plan.batchDelay||!finite(d.enterAt)||d.enterAt<0||d.enterAt>b.timer+plan.batchDelay+.001)||
     alive(s).length>plan.cap||new Set(s.enemies.map(e=>e.paperRole)).size!==s.enemies.length||
     !s.enemies.every(e=>nat(e.paperRole,d.next-1)&&plan.rows[e.paperRole][0]===e.model&&
       (e.foldIn==null||finite(e.foldIn)&&e.foldIn>0&&e.foldIn<1.1)&&
       (e.foldWind==null||finite(e.foldWind)&&e.foldWind>=0&&e.foldWind<=1&&typeof e.foldLock==='boolean')))return false;
  const f=d.fan;
  return !f||isFan(b.key)&&nat(f.stamp,s.next)&&Array.isArray(f.wings)&&f.wings.length>=1&&f.wings.length<=2&&
    new Set(f.wings).size===f.wings.length&&f.wings.every(id=>nat(id,s.next)&&id!==f.stamp)&&
    finite(f.at)&&f.at>=0&&f.at<=b.timer&&b.timer-f.at<1.99&&finite(f.angle)&&(!f.q||spot(f.q))&&
    typeof f.printed==='boolean'&&(f.land==null||nat(f.land,s.serial));
}

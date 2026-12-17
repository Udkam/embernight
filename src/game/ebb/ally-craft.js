// New cast on a fresh nineteenth-stage encounter. A buffered 18 journal
// has no version bit, so its original roster is never reinterpreted.
import {areas,dist,direction,ahead,copy,lineFree} from '../land.js';
import {voice,effect} from '../contact.js';
import {drawStroke,lane} from './strokes.js';
import {lightCutsThread,quenchShade,validShadeLamp,beginShadePull,shadePullThread} from './shade-lamp.js';

export const craftCast={
  undertowProof:[['MountBinder','Kite'],['Inkstone','Nib','Tadpole']],
  undertowWings:[['Drifter','ShadeTailor','Dancer']],
};
const types={MountBinder:'Kite',ShadeTailor:'Drifter'};
const nat=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const finite=Number.isFinite;
export function craftArmy(key){return craftCast[key]||null;}
const body=(s,id)=>s.enemies.find(e=>e.id===id&&e.hp>0);
const ready=e=>e.hp>0&&e.gather<.18;
const vulnerable=(s,e)=>e.stagger>0||e.stun>.24||e.paperGrounded>s.fight.timer;
const owner=s=>s.enemies.find(e=>types[e.model]&&ready(e));

export function craftWatch(s){
  const b=s.fight,e=owner(s);
  if(!b||b.waiting||!e||!b.craftCast)return null;
  const f=b.craftWork;
  if(f){
    const peer=body(s,f.peer);
    if(!peer||e.id!==f.owner||e.stun||e.stagger||!lineFree(s.id,e,peer,.249)||dist(e,peer)>7.1){
      b.craftWork=null;return null;
    }
    e.a=direction(e,peer);
    if(lightCutsThread(s,e,peer)){b.craftWork=null;b.craftRelief=true;return null;}
    if(b.timer>=f.ends){
      const tall=e.model==='MountBinder';
      // This recovers one posture instead of fabricating a second enemy.
      peer.stagger=0;peer.stun=Math.min(peer.stun,.083);peer.poise=Math.min(peer.maxPoise,peer.poise+(tall?25:20));
      if(tall)peer.paperGrounded=null;
      peer.windCD=Math.max(peer.windCD,.477);
      effect(s,'spawn',peer,.31,{tone:'mint',r:peer.r*1.41});
      voice(s,'peg',.398,tall?1.02:.843,peer);
      if(b.shadeRig)beginShadePull(s,e,peer);
      b.craftWork=null;b.craftRelief=true;
      return null;
    }
    b.attacker=Math.max(b.attacker,.208);
    return e.id;
  }
  const canStitch=!e.attack||b.shadeRig&&e.attack.stage==='recover';
  if(b.craftRelief||b.timer<.75||!canStitch||e.stun||e.stagger)return null;
  const ally=s.enemies.find(p=>p.model===types[e.model]&&ready(p)&&vulnerable(s,p)&&
    dist(e,p)<6.8&&lineFree(s.id,e,p,.289));
  if(!ally)return null;
  // The new tailor may commit to the visible stitch after his swing has
  // landed, never on windup or during a live hit.
  if(b.shadeRig){e.attack=null;e.next=null;}
  b.craftWork={owner:e.id,peer:ally.id,at:b.timer,ends:b.timer+(e.model==='MountBinder'?.645:.883)};
  if(b.shadeRig)voice(s,'hatch',.38,1.211,e);
  else voice(s,'plume',.372,.926,e);
  return e.id;
}
export function craftThread(s){
  const f=s.fight?.craftWork;
  if(!f)return shadePullThread(s);
  const lead=body(s,f.owner),peer=body(s,f.peer);
  return lead&&peer?{lead,peer,beat:(s.fight.timer-f.at)/(f.ends-f.at)}:null;
}
export function breakCraft(s,e){
  const b=s.fight,f=b?.craftWork;
  if(!f||f.owner!==e.id)return false;
  b.craftWork=null;b.craftRelief=true;
  voice(s,'peg',.415,1.13,e);
  return true;
}
export function craftMove(s,e,a){
  if(e.model==='MountBinder'){
    if(a.id==='bindRoll'){
      const start=copy(e),a0=a.a,c=6.73;
      lane(s,e,'fold',start,a0,c,.53,a.wind+.17,.304,18);
      lane(s,e,'fold',ahead(start,a0+Math.PI/2,2.47),a0,c-1.373,.356,a.wind+.36,.249,13);
    }
    if(a.id==='bindBridge'){
      const end=ahead(e,a.a,Math.min(5.3,dist(e,s.p)));
      lane(s,e,'ink',ahead(e,a.a+Math.PI/2,.891),a.a,dist(e,end),.637,a.wind+.212,.482,15,{brush:1});
    }
  }else if(e.model==='ShadeTailor'){
    const old=s.fight.footmarks?.at(-6)||s.p,aim=direction(e,old);
    if(a.id==='sewShadow'){
      // A stitched patch is slow ground, not a disabled movement command.
      drawStroke(s,e,'frost',old,1.65,a.wind+.342,1.66,9,{hem:true,a:aim});
    }
    if(a.id==='unthread'){
      lane(s,e,'wire',old,aim,Math.min(7.12,Math.max(2.7,dist(old,e))),.316,a.wind+.234,.38,16,
        {cuttable:true,tone:'mint',hem:true});
    }
  }
}
export function litShadow(s){
  if(!s.fight?.craftCast||s.id!=='Wings'||!s.p.frost)return;
  if(s.fight.shadeRig){quenchShade(s);return;}
  if(areas[s.id]?.walls?.some(q=>dist(q,s.p)>q.r+.12&&dist(q,s.p)<q.r+1.22))s.p.frost=0;
}
export function validCraft(s){
  const b=s.fight,f=b?.craftWork;
  if(!validShadeLamp(s))return false;
  if(b?.craftCast!=null&&(b.craftCast!==true||!craftArmy(b.key)))return false;
  if(!f)return b?.craftRelief==null||b.craftCast&&typeof b.craftRelief==='boolean';
  return b.craftCast&&nat(f.owner,s.next)&&nat(f.peer,s.next)&&f.owner!==f.peer&&
    finite(f.at)&&finite(f.ends)&&f.at>=0&&f.at<=b.timer&&f.ends<=b.timer+.884&&f.ends>=f.at;
}

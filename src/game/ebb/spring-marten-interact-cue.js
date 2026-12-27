import {martenMotion} from './marten-motion.js';
import {ease} from './spring-marten-interact-poses.js';

// Accepted actions only. The record belongs to one live visit, never
// to the character, the checkpoint, the text of a toast or a draw call.
const cues=new WeakMap();
const motifs=['flower','chip','pair','write','light','hull','ticket','seat'];
const clamp=x=>Math.min(1,Math.max(0,x));

// Asking again renews the held gesture. Recover the previous pose from
// accepted input times, even if no frame was drawn between the two calls.
// History belongs to the simulation: mirror draws are read-only.
export function listenBeat(s,q,ago,run,reduced){
 const time=s.now-ago-q?.ask;
 if(!q?.cue||q.ask<q.entry||time<0||time>=1.56)return null;
 const prev=q.prevAsk>=q.entry?q.ask-q.prevAsk:Infinity;
 const retained=prev>0?1-ease(1.38,1.56,prev):0;
 // Reduced motion holds one fixed pose. Bring the lamp to the belt
 // first, then let the free wrist rise, without playing the head sweep.
 // Use the accepted call time for both live and historical samples.
 const reach=retained+(1-retained)*ease(0,reduced ? .22 : .14,time);
 const renew=retained?1-ease(1.023,1.38,prev)*(1-ease(0,.24,time)):
  reduced?ease(.073,.31,time):1;
 // The shoulder continues to reach while the first step takes weight.
 // Blend over the effort of that step, not the raw velocity on one tick.
 let stride=run,recover=1;
 for(let i=1;i<=4;i++){
  const d=i*.052,a=martenMotion(s.p,ago+d,s.now);
  stride+=a.run;
  if(a.entry)recover=Math.min(recover,ease(.16,.37,s.now-ago-a.entry.at));
  if(a.land||a.dash){
   const after=a.dash?-.179*a.dash+.166:.085*(1-a.land);
   recover=Math.min(recover,ease(.085,.28,d+after));
  }
 }
 const still=1-.86*stride/5;
 return {time:Math.max(time,Math.min(.78,prev+time)*retained),
  still,recover,renew,stow:still*reach*(1-ease(1.38,1.56,time))};
}

export function martenListenStow(s,sheet,ago=0,run=0,reduced=false){
 return listenBeat(s,sheet,ago,run,reduced)?.stow??0;
}

export function martenPage(s,m=s?.panel){
 if(!s?.spring||m?.type!=='talk')return null;
 const a=m.leaf,id=s.id,mail=s.tide?.chronicle;
 if(!a){
  if(id==='Registry'&&m.items?.some(q=>q.key==='contest'))return 'offer';
  return null;
 }
 if(a.id!==id)return null;
 // Only collect() sets travel, including a false value. The archive
 // uses the same letter scene at the same station on a later visit.
 if(a.scene==='letter'&&Object.hasOwn(a,'travel')){
  if(id==='Mayfly')return 'drawing';
  if(id==='Aurora')return 'lift';
  if(id==='Registry')return 'proof';
 }
 if(a.scene==='print'&&id==='Registry')return 'compare';
 if(a.scene==='hang'&&id==='NameEaves'){
  if(mail?.paperHanded)return 'empty';
  if(mail?.paperHome==='return')return 'tie';
  if(mail?.paperHome==='archive')return 'clip';
 }
 if(a.scene==='answer'){
  if(id==='Dewfall'&&mail?.paperHanded==='return')return 'water';
  if(id==='Aurora'&&mail?.paperHanded==='archive')return 'bark';
 }
 return null;
}

// The game goes on immediately. A fast close can precede even the first
// draw of a page. Pick up at exactly the pose the player reached on it.
export function releaseMartenPage(s,panel){
 const kind=martenPage(s,panel);
 if(!kind||s.panel||s.fight||s.cut||s.death)return;
 cues.set(s,{kind,p:s.p,room:s.id,at:s.now,held:clamp(panel.elapsed||0)});
}

export function markMartenLeaf(s,node){
 const state=s?.tide?.arc?.scroll;
 if(!s?.spring||!state?.inside||s.id!=='Landscape'||!node)return;
 const kind=node.kind==='echo'?motifs[node.motif]:node.kind;
 if(!kind||node.kind!=='echo'&&!['reverse','shelter','ford','shadow'].includes(kind))return;
 cues.set(s,{kind,p:s.p,room:s.id,at:s.now,state,x:node.x,z:node.z,motif:node.motif});
}

export function martenCue(s,sheet){
 if(s.panel){
  const kind=martenPage(s);
  return kind?{kind,time:clamp(s.panel.elapsed||0),page:true,release:0}:null;
 }
 const cue=cues.get(s);
 if(cue&&cue.p===s.p&&cue.room===s.id&&cue.state===sheet?.state){
  const dt=s.now-cue.at;
  if(cue.held!=null&&dt>=0&&dt<1.35)
   return {kind:cue.kind,time:Math.min(1,cue.held+dt),page:true,release:dt,held:cue.held};
  if(dt>=0&&dt<1.45&&sheet&&cue.at>=sheet.entry&&cue.at>=sheet.ask&&
    Math.hypot(cue.x-sheet.x,cue.z-sheet.z)<3.48){
   return {kind:cue.kind,time:dt,x:cue.x,z:cue.z,motif:cue.motif};
  }
 }
 if(sheet?.cue&&sheet.ask>=sheet.entry&&s.now>=sheet.ask&&s.now-sheet.ask<1.56)
  return {kind:'listen',time:s.now-sheet.ask,x:sheet.cue.x,z:sheet.cue.z};
 return null;
}

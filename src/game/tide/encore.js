import { PI, clamp, dist, turn, copy, direction } from '../land.js';
import { slide, effect, voice, shards, hint, signal, strikePlayer, reaction, stagger, word, impact,
  onScreenLine, inSwing } from '../contact.js';
import { patterns } from '../catalog.js';
import { planks, safeOnDeck, below, darts, woven, seam, touches, crane,
  swingEta, foldEta, edge, tipLine, inkTwin, charged } from './traces.js';
import { phaseNames } from './bills.js';
import {snapUmbrella} from './sluice-motion.js';

const cues={
  winch:['keel',.967],bale:['hatch',.739],holdfast:['swell',.657],
  baste:['pipe',1.277],brocade:['plate',1.371],negative:['crock',.724],
  traceBack:['note',.719],recall:['bell',.738],swell:['glide',.672],fold:['plume',1.339],
};

export function repertory(e,d) {
  const n=e.cycle, late=e.phase===2;
  switch(e.model) {
    case 'Shears': return n%3===2?'pinch':'nip';
    case 'Puffer': return d>4.42||e.prev==='swell'?'brine':'swell';
    case 'Koi': return d>3.16||e.prev==='flick'?'spindle':'flick';
    case 'Brolly': return d>3.3||n%2===0?'crossing':'canopy';
    case 'Leaf': return d>3.05||!n||e.prev==='crease'?'fold':'crease';
    case 'Nib': return d>3.28||e.prev==='paint'?'blot':'paint';
    case 'Ark':
      if(late&&n%5===0)return 'holdfast';
      if(d>6.42)return e.prev==='bale'?'winch':'bale';
      if(d<3.895 && e.prev==='winch')return 'grapple';
      return e.prev==='bale'||n%2===1?'winch':'bale';
    case 'Weaver':
      if(late&&n%3===0)return 'brocade';
      if(d<3.825 && e.prev==='loomNeedle')return 'unravel';
      return !n||e.prev==='loomNeedle'||e.prev==='unravel'?'baste':'loomNeedle';
    case 'Hart':
      if(late&&(!n || n%5===0))return 'negative';
      if(d<3.32 && e.prev==='rack')return 'cloven';
      if(d>4.24||e.prev==='cloven'||e.prev==='rack'||e.prev==='negative')return late?'recall':'traceBack';
      return 'rack';
    default:return null;
  }
}

// A swimmer draws a short side arc. The fox leaves its own brush mark by
// stepping across the line of sight. Neither path teleports through cover.
export function orbit(s,e,dt) {
  if(e.attack||e.next||!e.cycle||!['Koi','Nib','Weaver','Hart','Leaf','Shears'].includes(e.model))return false;
  if(e.stepped!==e.cycle){
    e.stepped=e.cycle;
    e.shuffle=e.boss?.631:e.model==='Shears'?.266:.477;
    e.flank*=-1;
  }
  if(e.shuffle<=0)return false;
  e.shuffle-=dt;
  const p=s.p,d=dist(p,e);
  const face=direction(e,p);
  e.a=turn(e.a,face,dt*e.turn);
  const near=e.model==='Koi'||e.model==='Leaf'||e.model==='Weaver';
  const a=face+e.flank*clamp(1.62+((near?5.31:2.34)-d)*.35,.431,2.28);
  const step=Math.sin(clamp(e.shuffle/.677)*PI);
  e.ai='circle';
  e.speedNow=slide(e,a,dt*e.speed*(.911+.847*step),s.id,true)/dt;
  return true;
}

export function secondAct(s,e) {
  e.depart=copy(e);
  e.land=copy(e);
  e.leap=e.phaseTime=1.115;
  e.shuffle=0;
  e.stepped=-1;
  e.pools=[];
  e.image=null;
  e.prev='';
  e.next={Ark:'holdfast',Weaver:'brocade',Hart:'negative'}[e.model];
  s.formShift=1.351;
  const name=phaseNames[e.model];
  const beat={Ark:'找青灯渡板，避开坠船。',Weaver:'冲过丝线，扯开缺口。',Hart:'只有真身挂着红签。'}[e.model];
  hint(s,name+'   ·   '+beat,3.548);
  voice(s,{Ark:'keel',Weaver:'plate',Hart:'bell'}[e.model],.856,.695,e);
  for(let i=0;i<3;i++)voice(s,e.model==='Ark'?'hatch':'pipe',.49,.687+i*.19,e,.23+i*.217);
  effect(s,'spawn',e,1.041,{tone:e.model==='Hart'?'mint':'gold',r:3.519});
  reaction(s,.077,.329,direction(e,s.p),.188);
}

export function announce(s,e,a){
  if(cues[a.id]) {
    const [clip,pitch]=cues[a.id];
    voice(s,clip,.717,pitch,e);
  }
  if(a.id==='snip')e.side=-1;
  if(a.id==='winch'){
    a.dir=e.cycle%2?-1:1;
    a.orbit=clamp(dist(e,s.p),2.316,5.334);
  }
  if(a.id==='holdfast') {
    a.rafts=planks(s,e);
    hint(s,'青灯下，渡板能挡住落船。',a.wind);
  }
  if(woven.has(a.id))a.lines=[];
  if(below.has(a.id))a.steps=[];
  if(a.id==='negative'){
    a.mirror=inkTwin(s,e);
    e.image=null;
  }
}

function stitch(s,e,a) {
  const count=a.id==='crossing'?1:a.id==='baste'?2:3;
  const k=a.lines.length;
  if(k<count && a.winded/a.wind>=k*(.622/(count-1||1))) {
    a.lines.push(seam(e,a,s.p,k,s.id));
    voice(s,'pipe',.511,.963+k*.237,e);
  }
  if(!s.p.dodge || charged(a))return;
  let snips=0;
  for(const l of a.lines) {
    if(l.cut||!touches(s.p,l,.162))continue;
    l.cut=true;
    l.cutAt=a.winded;
    l.split=dist(l.start,s.p)/Math.max(.001,dist(l.start,l.end));
    snips++;
  }
  // A dash through the crossing is one stroke, with one sound and one
  // hit number. All severed seams keep their own recoil animation.
  if(!snips)return;
  s.fight.snipped=(s.fight.snipped||0)+snips;
  voice(s,'fracture',.823,1.242+snips*.139,s.p);
  shards(s,s.p,'mint',13+snips*4,.792,s.p.a);
  const snap=word(s,s.p,snips>1?'断丝 ×'+snips:'断丝','mint',1.91,.532);
  impact(s,e,{damage:29*snips,stagger:47*snips,cast:true,bypass:true,dir:direction(s.p,e)});
  if(e.attack===a && e.hp && !e.transform && !e.stagger && a.lines.length===count && a.lines.every(l=>l.cut))stagger(s,e);
  snapUmbrella(s,e,a,snap);
}

function footsteps(s,e,a) {
  const repeat=a.id==='recall';
  const count=repeat?4:a.id==='traceBack'?3:a.id==='blot'?2:1;
  const i=a.steps.length;
  if(i>=count||a.winded/a.wind<i*.681/(count-1||1))return;
  const p=repeat && i<count-1 && e.memory?.length>9?e.memory.at(-10+i*3):s.p;
  const angle=p.a;
  const reach=repeat && (p.slash||p.swing)?3.051:0;
  const mark={...copy(p),a:angle,r:reach?1.116:count===1?1.957:1.626,reach,at:a.winded};
  a.steps.push(mark);
  voice(s,repeat?'pad':'crock',.475,1.21-.118*i,mark);
}

// Both directions of the folded flight can be intercepted. The whole path
// stays fixed from the moment the wing creases.
function needleCue(s,e,a,wind) {
  const p=s.p;
  let eta=Infinity;
  const before=wind?a.left:0;
  if(a.id==='winch')eta=before+swingEta(a,p)-a.live;
  else if(tipLine(a,p) && onScreenLine(s,a.origin,p)){
    eta=before+(a.id==='fold'?foldEta(a,p,patterns.fold.release):0);
  }
  signal(s,a,e,eta,.582,e.boss?.856:1.136);
}

export function rehearsing(s,e,a) {
  if(a.lines)stitch(s,e,a);
  if(a.steps)footsteps(s,e,a);
  if(a.id==='winch'&&!a.locked)a.orbit=clamp(dist(s.p,e),2.316,5.334);
  if(!a.red && a.locked)needleCue(s,e,a,true);
  if(a.id==='holdfast' && a.winded>=(a.chains||0)*.638+.131 && (a.chains||0)<4){
    voice(s,'keel',.632,.924-(a.chains||0)*.106,e);
    a.chains=(a.chains||0)+1;
  }
}

function spill(s,e,a,delay){
  const q={...a,life:delay,t:0};
  (e.pools ||= []).push(q);
}
function echo(s,e,a){
  const first=copy(e);
  Object.assign(e,a.mirror);
  e.a=direction(e,s.p);
  e.image={...first,r:e.r,a:direction(first,s.p),t:0};
  effect(s,'blink',first,.517,{a:e.a,tone:'mint',to:copy(e)});
  shards(s,e,'ivory',21,1.972,e.a);
  voice(s,'swell',.742,.942,e);
}

export function premier(s,e,a) {
  const id=a.id;
  if(a.steps) {
    a.steps.forEach((q,i)=>spill(s,e,q,.052+.214*i));
    return;
  }
  if(id==='negative'){echo(s,e,a);return;}
  if(id==='holdfast'){
    for(const q of a.rafts)shards(s,q,'mint',13,.071,0);
    voice(s,'boom',1.039,.784,e);
    voice(s,'breach',.884,.641,e,.062);
    reaction(s,.051,.566,direction(e,s.p),.084);
  }else if(id==='bale'){
    effect(s,'smash',a.origin,.516,{tone:'ash',r:2.061});
    voice(s,'keel',.74,.671,a.origin);
    reaction(s,.031,.271,a.a);
  }else if(id==='winch')voice(s,'air2',.791,.603,e);
  else if(id==='swell'){
    voice(s,'breach',.782,1.376,e);
    shards(s,e,'gold',16,1.1,0,6.28);
  }else if(a.lines)voice(s,'plate',.584,1.182,e);
  else voice(s,'air1',.556,1.187,e);
}
export function meet(s,e,a,spec) {
  const p=s.p;
  if(a.contact||!p.hp)return;
  const id=a.id;
  if(!a.red)needleCue(s,e,a,false);
  const contact=id==='holdfast'?!safeOnDeck(p,a):
    id==='bale'?dist(p,a.origin)<2.062+p.r*.72:
    id==='winch'?dist(p,crane(e))<1.017+p.r:
    id==='swell'?dist(e,p)<3.934+p.r && onScreenLine(s,e,p):
    id==='fold'?dist(p,edge(a,a.live/spec.release))<.364+p.r && onScreenLine(s,a.origin,p):
    darts.has(id)?tipLine(a,p) && onScreenLine(s,a.origin,p):
    a.lines?.some(l=>!l.cut && touches(p,l,.534));
  if(!contact)return;
  a.contact=true;
  a.cue=false;
  strikePlayer(s,{dir:direction(id==='bale'?a.origin:e,p),source:e,red:a.red,power:spec.power});
}

// A brush mark or reflected hoofbeat keeps its own clock. Breaking the
// source cancels future casts but does not erase ink already on the ground.
export function echoes(s,e,dt) {
  if(e.model==='Hart') {
    if(e.image){
      e.image.t+=dt;
      e.image.a=turn(e.image.a,direction(e.image,s.p),dt*6.84);
      if(e.image.t>7.16)e.image=null;
    }
    if((e.recordAt||0)<=e.age){
      (e.memory ||= []).push({...copy(s.p),a:s.p.a,slash:!!s.p.swing});
      if(e.memory.length>17)e.memory.shift();
      e.recordAt=e.age+.116;
    }
  }
  if(!e.pools?.length)return;
  const p=s.p;
  for(const q of e.pools) {
    q.t+=dt;
    if(q.t<q.life||q.spent)continue;
    q.spent=true;
    const ink=e.model!=='Puffer';
    voice(s,ink?'crock':'breach',.567,ink?.887:1.357,q);
    shards(s,q,ink?'ivory':'mint',10,.21,q.a);
    if(q.reach>0)effect(s,'cut',q,.293,{tone:'red',a:q.a,side:1,r:q.reach,spread:1.286,height:.756,enemy:true});
    if (dist(q,p)<q.r+p.r*.761 || (q.reach>0 && inSwing(q,q.a,q.reach,1.286,p,p.r) && onScreenLine(s,q,p))) {
      strikePlayer(s,{dir:direction(q,p),power:q.power || (e.boss?19:12),source:e,red:true});
    }
  }
  e.pools=e.pools.filter(q=>q.t<q.life+.336);
}

// Only a deliberate melee stroke hitting the false silhouette can set it
// off. A broad sweep connecting with the marked animal counts as a true hit.
export function smear(s,dir,reach,spread,hit) {
  if(hit||s.fight?.key!=='hart')return;
  const e=s.enemies[0],p=s.p,q=e?.image;
  if(!e?.hp||!q||!inSwing(p,dir,reach,spread,q,q.r)||!onScreenLine(s,p,q))return;
  e.image=null;
  voice(s,'fracture',.517,.832,q);
  word(s,q,'水中影','gold',2.161);
  shards(s,q,'mint',16,1.57,p.a);
  s.fight.falseHits=(s.fight.falseHits||0)+1;
  spill(s,e,{...copy(p),a:p.a,r:2.292,reach:0,power:17},.779);
}

import {juryFold,paintJuryFold} from './jury-fold.js';
import {paintJudgment} from './jury-sight.js';
import {glassMark,paintGlass} from './glass-sight.js';
import {escapementFight} from './catch-cue.js';
import {lakeFight,floeField} from './floe-cue.js';
import {paintLake} from './floe-sight.js';
import {summitFight,summitField} from './summit-cue.js';
import {paintSummit} from './summit-sight.js';
import {clearEscapementFaces,escapementMark,paintEscapementMark,paintEscapementActors} from './catch-print.js';
import {litCast} from './jury-mask.js';
import {sightOptic,paintSightOptic} from './sight-optics.js';
import {arcadePrint,nextArcadePrint,paintArcadePrint} from './arcade-print.js';
import {watchStroke,paintWatchStroke} from './bell-watch-sight.js';
import {paintLionRail,lionDangerLive} from './lion-rail.js';
import {paintLionFuse,paintSnippedFuses,paintLionGong,lionFuseLayout} from './lion-fuse-sight.js';
import {paintSurveyCut,surveyCutMarked} from './star-cut-floor.js';
import {paintTypeBlock} from './typeblock-sight.js';
import {rehearsalClock,rehearsalRoom,rehearsalLens,rehearsalPoint} from './rehearsal-plate.js';
import {displayPostFlight} from './postflight-set.js';
import {paintBossVerb} from './boss-verb-set.js';
import {paintReceipt,receiptLive} from './receipt-stroke.js';
import {paintMooring,paintShutter} from './orrery-harbor-set.js';
import {skyContact,paintSkyContact,skyMark} from './sky-strike.js';
import {paintEclipse,lunarFront} from './eclipse-tide.js';
import {basinMark,paintBasinMark,paintSilverTurns} from './silver-basin-sight.js';
import {paintOrreryTrack} from './orrery-track.js';
export {lunarFront};
// Hand-brushed domain tells. All samples originate from paint.js' collision
// footprint. Alpha is held below the red coat and the final gold guard flash.
import { islands, creeks, books, finished, heart, last, isDelta, roadAllowed } from './delta.js';
import { puzzle, deepTask, letter } from './passage.js';
import {offeredSeal,followingInk} from './ink-outlet.js';
import { drawLantern,procession } from './lamplight.js';
import { inlay } from './marquetry.js';
import { breeze } from './breeze.js';
import { brushTrial } from './ferry.js';
import {pendulaRoom} from './pendula-rite.js';
import {namePropLights} from './prop-room-lamps.js';
import {drawReversedRails} from './reversed-rails-sight.js';
import { projectFilm } from './filmstage.js';
import {filmRails} from './film-aperture-sight.js';
import {shadeLampDraw} from './shade-lamp-set.js';
import {reelExitSigns} from './reel-exit-set.js';
import {squadWitness,inkCover,bracedInk} from './squad.js';
import {washFoot} from './wash-reading.js';
import {drawStoneGuard} from './ink-quay-read.js';
import {plateSigns,binderAction} from './proof-read.js';
import {strokePadding} from './strokes.js';
import {drawInkWitness,drawInkBoat} from './ink-sight.js';
import {bankSights} from './bank-sight.js';
import {dewFlowerSight} from './dew-bloom.js';
import {rookWarning,rookGroundStroke} from './rook-sight.js';
import {reedVoice} from './carillon-reeds.js';
import {driftSights} from './drift-sight.js';
import {foilSights} from './foil-sight.js';
import {pairSights} from './pair-sight.js';
import {bellSights} from './seventh-sights.js';
import {lockMarks,drawLockField} from './lock-sight.js';
import {craftThread} from './ally-craft.js';
import {haulWitness} from './keel-haul.js';
import {bankCache} from './bank-cues.js';
import { contours } from './contours.js';
import {drawWellSteam,foremostSteam} from './well-steam-sight.js';
import { stageWeight,paintWeight } from './stage-weights.js';
import { revealStage,kilnMouth,apronLive,paintStageWire } from './duetstage.js';
import {rehearsalCue} from './apron-brake.js';
import {shadowCue} from './theater-shadow.js';
import { hairline } from './quill.js';
import {reedTrace} from './reed-set.js';
import {exchangeSight} from './star-set.js';
import {docketNotice} from './docket-sight.js';
import {drawIce} from './ice-sight.js';
import {drawBellThreshold} from './bell-threshold-set.js';
import {scaleSight,scaleLane} from './counter-scale-sight.js';
import { penAngle } from './paint.js';
import {drawMirrorPane} from './silver-pane.js';
import {postPacket,paintPacket} from './post-packet.js';
import {drawWhaleIntake,whaleCourt} from './whale-pressure.js';
import {drawWolfTrail,wolfRoom,wolfRanks} from './wolf-sight.js';
import {paintWolfReach} from './wolf-cairn-reach.js';
import {paintSharkWake} from './shark-wake.js';
import {lionCourt} from './lion-watch.js';
import {mouthSign} from './river-map.js';
import {netWalk} from './mayfly-net.js';
import {paintRopeEnds} from './rope-cut.js';
import {drawGoodsKnot} from './market-haul.js';
import {orchardRoom,paintOrchard,paintOrchardDew} from './aurora-bloom.js';
import {springPetals,springRush,paintSpringRush} from './spring-duel-ink.js';
import {springSeedScene,paintSpringBud} from './spring-vfx-seeds.js';
import {writtenOnFloor} from './spring-duel-writing.js';
import {dewRainScene,dewRainStroke} from './spring-dew-vfx.js';
import {drawPressGrip} from './spring-press-sight.js';
import {brushRipple} from './spring-ink-step.js';
import {scrollInkRim} from './spring-scroll-wake-rim.js';
import {scrollState} from './spring-scroll-foot.js';
import { ahead,clamp,dist,cos,sin,PI,TAU } from '../land.js';
import { primary } from '../layout.js';
const {max,min,abs}=Math;
const rim=['#a0edd7','#fd879f','#ffc378','#bbf2ff','#f3ce72','#d6baf8','#fce4a3'];
const point=(at,a,x,y)=>({x:at.x+x*cos(a)-y*sin(a),y:at.y+x*sin(a)+y*cos(a)});
const fog='#06111be0';
// Cut each silhouette independently. Putting both reversed ellipses into one
// path fills the overlap back in precisely when the hero hides behind a boss.
function faces(c,s,project,scale,w,h,both){
  const actors=both?[s.p,...s.enemies.filter(x=>x.boss&&x.hp)]:[s.p];
  for(const q of actors){
    const tall=q.boss&&(s.id==='Epicycle'&&q.model==='Orrery'||s.id==='Umbra'&&q.model==='Eclipse'||
      s.id==='DryHeart'&&s.fight?.bellScore&&q.model==='Anchorite');
    const [x,y]=project(q,(q.z||0)+(tall?2.43:q.boss?1.61:1.19));
    const rx=scale*(q.boss?1.092:.663),ry=scale*(tall?1.298:q.boss?.936:.821);
    c.beginPath();c.rect(-5,-5,w+10,h+10);
    c.moveTo(x+rx,y);c.ellipse(x,y,rx,ry,0,0,TAU,true);c.clip();
  }
}
const rehearsalFrame=rehearsalClock();
let previewPlate=null;
export const latestRehearsal=()=>previewPlate?{
  t:previewPlate.t,wind:previewPlate.wind,started:!!previewPlate.pose,print:!!previewPlate.shade,fixed:!!previewPlate.fixed
}:null;

export function strokeLayer(d,s,view,L,opts,route=null){
  if(!isDelta(s.id)){previewPlate=null;rehearsalFrame(s);return;}
  const {group,c,shape,text,segment,shade,diamond}=d,{u,w,h,portrait}=L,room=islands[s.id];
  const project=(q,z=.067)=>{const v=view.project(q.x,q.y,z);return [v.x/u,v.y/u];};
  paintRopeEnds(d,s,project,opts.reduced);
  drawGoodsKnot(d,s,project,w);
  if(s.id==='Apron')rehearsalCue(d,s,project);
  shadowCue(d,s,project);
  previewPlate=rehearsalFrame(s);
  if(previewPlate&&s.id===rehearsalRoom){
    const q=previewPlate,freeze=opts.reduced&&q.t>=q.wind,flash=q.t>=q.wind&&q.t<q.wind+.32;
    const path=(u,v)=>project(rehearsalPoint(u,v),.078);
    const show=q.t<q.wind||flash||freeze;
    group(()=>{
      const lens=project(rehearsalLens,.71),l=path(-2.39,-1.84),r=path(-2.39,1.84);
      shape([lens,l,r],flash?'#e2c7aa21':'#aabbc818',null);
      if(show)paintBossVerb(d,q,path,project,q.t,flash||freeze,opts.reduced);
      else shape([path(-3.18,0),path(-2.64,-2.41),path(2.64,-2.41),path(3.18,0),path(2.64,2.41),path(-2.64,2.41)],
        '#778d9d2a','#d1c99079',1.22);
    },0,0,0,flash||freeze?.75:.53);
  }
  const mid=project(s.p),scale=view.viewport.scaleX/u;
  const b=s.fight;
  const haul=haulWitness(s);
  if(haul?.otter.attack.stage==='wind'){
    const {a,origin,reach,width,left}=haul.otter.attack;
    // The bright double rail is the existing lunge's own locked path.
    // Draw from the start of the tell, rather than waiting for its gold cue.
    for(const k of [-1,1]){
      const base=ahead(origin,a+k*PI*.5,width);
      const rail=[base,ahead(base,a,reach)].map(q=>project(q,.083));
      shape(rail,null,'#291f29cc',4.1,false);
      shape(rail,null,left<.241?'#ffd0a9':'#eb956e',left<.241?2.61:1.78,false);
    }
    for(let n=1.07;n<reach-.18;n+=1.38){
      const q=ahead(origin,a,n),tail=ahead(q,a,-.37);
      const tip=[ahead(tail,a+PI*.5,width*.58),q,ahead(tail,a-PI*.5,width*.58)].map(x=>project(x,.087));
      shape(tip,null,'#2c212bcc',4.2,false);
      shape(tip,null,'#efae86',1.84,false);
    }
    // Bone-coloured brace cords are dashed and end before the runner.
    // Only the runner's existing solid floor lane deals a hit.
    for(const crab of haul.braces){
      const a=crab.a,span=dist(crab,haul.otter);
      for(const k of [-1,1]){
        const edge=ahead(crab,a+k*PI*.5,.76),toe=ahead(edge,a,.41);
        const outer=ahead(toe,a+k*PI*.5,.17);
        const y=[edge,toe,outer].map(q=>project(q,.11));
        shape(y,null,'#23242a',5,false);shape(y,null,'#ead8a8',2.5,false);
      }
      for(let n=.85;n<span-.74;n+=.63){
        const y=[ahead(crab,a,n),ahead(crab,a,min(n+.34,span-.57))].map(q=>project(q,.34));
        shape(y,null,'#242736a8',3.8,false);shape(y,null,'#e6cb9db8',1.6,false);
      }
    }
  }
  reedTrace(d,s,project,opts.reduced);
  displayPostFlight(d,s,project,opts.reduced);
  exchangeSight(d,s,project,L);
  if(b?.fold?.rest>0&&b.fold.step<2){
    const r=.92, wrong=b.fold.rejected;
    const strokes=wrong?[[[-r,-r],[r,r]],[[-r,r],[r,-r]]]:[[[-r,0],[0,r]],[[0,r],[r,-r]]];
    // One short non-colour-dependent response at the actual arriving feet.
    for(const [a,z] of strokes){
      const points=[a,z].flatMap(([x,y])=>project({x:s.p.x+x,y:s.p.y+y},.08));
      segment(...points,'#293136',7);segment(...points,'#ffecd0',2.4);
    }
  }
  breeze(d,s,L,opts,project,scale);
  if(!b){
    if(scrollState(s))return;
    brushTrial(d,s,project,scale);inlay(d,s,project,opts.reduced);drawInkBoat(d,s,project);reelExitSigns(d,s,project,L);
    const cache=bankCache(s);
    if(cache&&s.id!=='Dewfall'){
      const [x,y]=project(cache.pos,.17);
      d.shape([[x-9,y-8],[x+8,y-8],[x+12,y+3],[x-10,y+3]],'#232f36','#fed397',1.62);
      diamond(x,y-13,5.02,'#fff1af','#302439',1.52);
    }
    if(s.id===heart)procession(d,s,project,opts.reduced);
    if(s.id===last)drawBellThreshold(d,s,project,L);
    if(s.id==='Props')namePropLights(d,s,project,L);
    if(s.id==='Proof')plateSigns(s,d,project,L);
    const phases=s.id===pendulaRoom||s.id==='Arcade'||s.id==='Props'||s.id==='Proof'?null:puzzle(s);
    if(phases)for(const q of phases.posts){
      const [x,y]=project(q),lit=phases.order.indexOf(q.k)<phases.step;
      const r=1.233*scale;
      const edge=Array.from({length:24},(_,i)=>project(ahead(q,i*TAU/24,1.12)));
      shape(edge,lit?q.colour+'74':'#1123328c',q.colour,2.273);
      d.glow(x,y-12,lit?42:26,q.colour+'56');
      diamond(x,y-11.4,7.442,lit?q.colour:fog,q.colour,1.882);
      text(q.name,x,y+18,16.379,q.colour,'center','serif',620,76,3.3);
    }
    const pendingLetter=!s.tide.arc.readings.includes(s.id)&&finished(s,s.id)&&letter(s.id);
    const paperSign=pendingLetter&&project(pendingLetter,2.744);
    const reading=offeredSeal(s);
    if(!followingInk(s)&&s.id!==last&&!route?.road&&dist(s.p,room)<17)for(const {to,path} of creeks[s.id]){
      if(!roadAllowed(s,path))continue;
      if(reading?.to===to)continue;
      if(route?.to===to&&s.id!==heart)continue;
      const q=mouthSign(path);if(!q)continue;
      const [x,y]=project(q,.17+q.floor);
      const next=islands[to],chosen=route?.to===to,c=chosen?'#ffcf79':'#b1c6c6';
      // A secondary place name may share the paper's world position on
      // screen. Yield to the active letter until it has been collected.
      if(!chosen&&paperSign&&abs(x-paperSign[0])<128&&abs(y-paperSign[1])<49)continue;
      if(x<61||x>w-61||y<148||y>h-102||abs(x-mid[0])<84&&abs(y-mid[1])<72)continue;
      if(chosen||dist(s.p,q)<(s.id===heart?5.36:8.5)){
        shade(x,y,chosen?127:107,27,chosen?.754:.51);
        const road=s.id==='Mayfly'&&path.slug===netWalk?'芦路 · '+next.zh:next.zh;
        text(s.id===heart?books[next.book].name+'  ·  '+next.zh:road,x,y,chosen?15.64:14.47,c,'center','serif',550,109,2.67);
        if(chosen)diamond(x,y+16,4,c);
      }
    }
    if(pendingLetter){
      const [x,y]=project(pendingLetter,.88);
      d.glow(x,y,33,'#ffe49669');
      diamond(x,y,5.84,'#ffefb3','#62412b',1.6);
    }
    return;
  }
  // The cut left in the paper belongs behind the traveller. Clip only
  // this floor layer, keeping the direction and the hit position intact.
  if(scrollState(s)){
    c.save();faces(c,s,project,scale,w,h,false);
    drawInkWitness(d,s,project,scale,opts);
    c.restore();
  }else drawInkWitness(d,s,project,scale,opts);
  scaleSight(d,s,project);
  if(s.id==='Dewfall'){c.save();faces(c,s,project,scale,w,h,false);}
  bankSights(d,s,project,scale);
  if(s.id==='Dewfall')c.restore();
  driftSights(d,s,project,L);rookWarning(d,s,project);
  filmRails(d,s,project,L,opts.reduced);
  if(!s.panel)shadeLampDraw(d,s,project,L);
  foilSights(d,s,project,opts);
  pairSights(d,s,project);
  const reel=b.cutReel?.shadow;
  if(reel&&reel.until>b.timer){
    const [x,y]=project(reel,.1),r=scale*.57;
    d.shape([[x-r,y],[x-r*.54,y-r*.91],[x+r*.58,y-r*.86],[x+r,y]],'#2c344c8d','#ead19c',1.97);
    d.circle(x,y-r*1.02,r*.38,'#382d4c8a','#c8b3d2',1.45);
  }
  const steady=craftThread(s);
  if(steady){
    const a=project(steady.lead,1.05),b=project(steady.peer,1.22);
    d.segment(...a,...b,'#192029de',6.4);
    d.segment(...a,...b,steady.lead.model==='MountBinder'?'#f6ebbf':'#adcbef',2.22);
    const u=clamp(steady.beat);
    diamond(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,4.5,'#ffe2a7','#193443',1.72);
    if(s.id==='Proof'&&steady.lead.model==='MountBinder'&&a[1]>139)
      text(binderAction(s),a[0],a[1]-25,14,'#ffedb7','center','serif',630,68,3.1);
  }
  const pair=squadWitness(s);
  if(pair){
    if(s.id==='Washbank')washFoot(d,s,pair,project);
    const {source,target}=pair,[x,y]=project(source,pair.draft?.152:1.02),[a,z]=project(target,pair.draft?.152:1.02);
    const t=clamp(pair.done),cx=x+(a-x)*.46,cy=y+(z-y)*.46-(pair.draft?0:14.1);
    const thread=Array.from({length:15},(_,i)=>{const f=i/14,j=1-f;
      return [x*j*j+2*f*j*cx+f*f*a,y*j*j+2*f*j*cy+f*f*z];});
    shape(thread,null,'#091a1bda',5.9,false);shape(thread,null,'#c5e1b6',2.0,false);
    diamond(...thread[Math.min(14,Math.floor(t*14))],4.52,'#fff1bd','#193d34',1.7);
    d.arc(x,y-7,14,-Math.PI*.5,-Math.PI*.5+TAU*t,'#b5e9ab',2.58);
    if(!pair.draft&&y>148)text(s.id==='Blotter'?'重击':'续墨',x,y-25.9,14.39,'#ffe8aa','center','serif',630,67,3.12);
  }
  if(s.id==='Blotter')drawStoneGuard(s,d,project);
  for(const e of s.enemies){
    if(e.hp&&bracedInk(s,e)) {
      const [i,j]=project(e,.12);d.arc(i,j,11,0,TAU,'#b9ddaa',2.23);
    }
    if(!e.hp||e.model==='Inkstone'||s.id==='Blotter')continue;
    const guard=inkCover(s,s.p,e);if(!guard)continue;
    const a=guard.a,parts=Array.from({length:6},(_,i)=>project(ahead(guard,a+(i-2.5)*.26,guard.r+.43),.074));
    shape(parts,null,'#101c28d3',5.51,false);shape(parts,null,'#f3cf8f',2.04,false);
  }
  const v=b.verse,leader=v&&s.enemies.find(e=>e.id===v.owner&&e.hp>0);
  // The garden's three stance marks are real, occluded strokes on the pool.
  if(v&&!v.bellLantern&&!writtenOnFloor(s,v)&&leader&&!leader.phaseTime&&!leader.transform&&
     !(springSeedScene(s)&&leader.model==='Orchardist')){
    const colour=v.opened?(v.lift?'#fbdb8e':'#81ecde'):'#f9a587',j=v.opened?.57:.078;
    const radius=(leader.r+.407)*(v.opened?1.187:1);
    for(let k=0;k<3;k++){
      const a=TAU*k/3+v.age*(v.opened?-.837:.51);
      const piece=Array.from({length:15},(_,n)=>project(ahead(leader,a+j+n*(TAU/3-j*2)/14,radius),.083));
      shape(piece,null,'#432828ad',4.74,false);shape(piece,null,colour,2.09,false);
      if(v.opened)diamond(...piece[7],3.029,colour);
    }
  }
  if(b.heirs&&!b.coda){
    const owner=s.enemies.find(e=>e.model==='Anchorite'&&e.hp);
    if(owner&&!owner.phaseTime){
      const [x,y]=project(owner,3.729),count=b.heirs,spent=b.recalled?.length||0;
      for(let i=0;i<count;i++){
        const dx=11.784*(i-(count-1)*.5),lit=i>=spent;
        diamond(x+dx,y+.011*dx*dx,lit?4.927:3.773,lit?'#feebac':'#173a46','#683a2e',1.159);
      }
    }
  }
  drawReversedRails(d,s,project,opts.reduced);
  const sand=s.id==='Dust';
  if(s.id==='Moonpool'||sand){
    c.save();faces(c,s,project,scale,w,h,false);
    paintSilverTurns(d,s,project);c.restore();
  }
  const layers=b.strokes||[],front=lunarFront(s.id,layers);
  const firstPrint=(s.id==='Arcade'||sand)&&nextArcadePrint(s,layers);
  const prints=s.id===wolfRoom?wolfRanks(layers):null;
  const stagePad=s.id==='Apron'?s.p.r*.226:0;
  const fuseLayout=s.id===lionCourt?lionFuseLayout(s,layers,project,scale,w,h):null;
  if(s.id===lionCourt)paintSnippedFuses(d,s,layers,project,w,h,fuseLayout);
  const well=s.id==='Simmer'?foremostSteam(layers):null;
  const opticOwners=s.id==='Sight'?new Map(s.enemies.map(e=>[e.id,e.model])):null;
  const lockRoom=escapementFight(s);
  const lake=lakeFight(s);
  const summit=summitFight(s);
  const list=prints?.size?[...layers.filter(z=>!prints.has(z)),...Array.from(prints.keys()).reverse()]:
    layers.some(z=>z.kind==='curtain')?[...layers.filter(z=>!z.cuttable),...layers.filter(z=>z.cuttable)]:layers;
  const box=(z,a,x,y)=>project(point(z,a,x,y));
  for(const z of list) {
    if(z.cut||z.veiled>z.t)continue;
    if(writtenOnFloor(s,z))continue;
    if(dewRainScene(s)&&dewRainStroke(z))continue;
    if(s.spring&&s.id==='Landscape'&&(z.kind==='ink'||z.kind==='seal')&&
      scrollInkRim(d,s,z,project,scale,L,opts.reduced))continue;
    // A stroke acknowledged by the pool owns its outline too. Drawing it
    // again here would put a red line across faces, weapons and sleeves.
    if(view.viewport.orchardMarks?.has(z))continue;
    if(s.spring===true&&s.id===orchardRoom&&z.kind==='bud'){
      if(springSeedScene(s)){
        const a=penAngle(z);
        c.save();
        paintSpringBud(d,z,(x,y)=>box(z,a,x,y),strokePadding(s.p));
        c.restore();
      }
      continue;
    }
    if(lake&&floeField(s,z))continue;
    if(summit&&summitField(s,z))continue;
    const lockMark=lockRoom&&escapementMark(s,z);
    if(lockMark){
      if(lockMark!=='spent'){
        c.save();faces(c,s,project,scale,w,h,false);
        clearEscapementFaces(c,s,project,scale,w,h);
        paintEscapementMark(d,s,z,project,opts.reduced);c.restore();
      }
      continue;
    }
    const stamp=(s.id==='Arcade'||sand)&&arcadePrint(s,z);
    const silver=(s.id==='Moonpool'||sand)&&basinMark(s,z);
    if(silver==='spent')continue;
    if(stamp==='spent')continue;
    if(rookGroundStroke(s,z))continue;
    if(prints&&(z.kind==='paw'||z.kind==='pawline')&&(!prints.has(z)||prints.get(z).hidden))continue;
    if(z.glazeTrack!=null&&z.hit)continue;
    const bell=s.id==='DryHeart'&&b.bellScore&&(z.clockBeat||z.listen||z.id===b.bellScore.live?.mark);
    if(bell&&(z.hit||z.paperSafe))continue;
    const pad=(bell&&z.kind!=='ink'&&z.shape!=='ring'||z.fanPrint)?strokePadding(s.p):0;
    const left=z.wind-z.t,ready=left<=0,t=clamp(z.t/z.wind),a=penAngle(z),width=z.r+pad;
    const danger=z.kind==='refuge',wire=z.cuttable,brush=z.kind==='ink',dry=z.kind==='seal';
    const urgent=left<.361&& !ready;
    const tint=z.filmFrame?(z.shadowPrint?'#b8a9e7':'#f4d69f'):danger?'#fff5c9':wire?'#52efdc':brush?'#21201c':dry?'#bf2617':ready?'#fff3b0':urgent?'#ffc8a6':'#ff855b';
    const fill=danger?'#fff4c435':wire?'#73eed34f':brush?ready?'#192320ad':'#1f333152':
      dry?ready?'#ce3517a2':'#d9341842':ready?'#f45a4163':'#ed78502f';
    const color=rim[z.book]||'#ffd49c';
    const alpha=z.bankPetal&&!z.hit?.964:clamp(min(z.t*11,(z.life-z.t)*7))*(z.hit?.571:1);
    const reed=z.kind===reedVoice,reedLive=reed&&ready&&z.verbThrown&&!z.hit&&z.t<z.life;
    const lionLive=s.id===lionCourt&&lionDangerLive(z);
    const voucherLive=s.id==='DebtStall'&&receiptLive(z);
    const shadowLive=s.id==='Judges'&&ready&&(litCast(z)||z.kind===juryFold&&!z.hit);
    const glass=glassMark(s,z);
    const skyLive=ready&&!z.hit&&skyMark(s.id,z);
    c.save();c.globalAlpha*=(bell||stamp||silver||prints?.has(z))&&ready||skyLive||reedLive||lionLive||voucherLive||shadowLive||glass&&ready||stagePad&&apronLive(z)?Math.max(.72,alpha):alpha;
    const thick=ready?3.14:urgent?2.78:1.61;
    const circular=(r,a0=0,span=TAU,n=44)=>Array.from({length:n+1},(_,j)=>project(ahead(z,a0+span*j/n,r)));
    function polyline(pts,col,size){shape(pts,null,col,size,false);}
    const path=(x,y)=>box(z,a,x,y);
    // Preserve an unobstructed face and armour rim in large fields; ground
    // markings remain visible between and behind the feet.
    if(bell||stamp||silver||prints?.has(z)||glass||skyMark(s.id,z)||(s.id===lionCourt&&(z.kind==='fuse'||z.kind==='lionRail'))||(s.id==='Judges'&&z.kind==='judgment')||
      z.shape===juryFold||z.shape==='shade'||z.shape==='reel'||z.shape==='sluice'||z.r>2.9||z.shape==='box'||z.shape==='pleat'||z.kind==='curtain'||z.glazeTrack!=null||brush)
      faces(c,s,project,scale,w,h,true);
    else if(wire||z.kind==='firing'||s.id===orchardRoom&&(z.kind==='graftBud'||z.kind==='dew'))faces(c,s,project,scale,w,h,false);
    if(glass){paintGlass(d,s,z,path,circular,opts.reduced,project);c.restore();continue;}
    if(s.id==='Umbra'&&paintEclipse(d,z,front,project,circular,opts.reduced,s.p.r*.226)){c.restore();continue;}
    if(silver){paintBasinMark(d,s,z,a,silver,circular,path);c.restore();continue;}
    if(s.id==='Epicycle'&&paintOrreryTrack(d,z,path,project,circular,opts.reduced,s.p.r*.226)){c.restore();continue;}
    if(s.id==='Apron'&&z.kind==='wire'){
      paintStageWire(d,z,path,stagePad);c.restore();continue;
    }
    if(stamp){paintArcadePrint(d,stamp,z,path,s.p.r*.226,firstPrint===z,s.p);c.restore();continue;}
    const optic=opticOwners&&sightOptic(s,z,layers,opticOwners);
    if(optic&&paintSightOptic(d,optic,z,path,t,ready)){c.restore();continue;}
    if(s.id===whaleCourt&&z.kind==='flux'&&z.pull===-1){
      drawWhaleIntake(d,z,path,opts.reduced);c.restore();continue;
    }
    if(prints&&drawWolfTrail(d,z,path,ready,urgent,s.p.r*.226,prints.get(z))){c.restore();continue;}
    if(s.id==='Cutcloud'&&paintTypeBlock(d,z,path,project,scale,t,ready,opts.reduced)){c.restore();continue;}
    if(s.id==='StarExchange'&&surveyCutMarked(z)){
      paintSurveyCut(d,z,s.p.r*.226,project,ready);c.restore();continue;
    }
    if(z.shape===postPacket){paintPacket(d,z,path,ready);c.restore();continue;}
    if(s.id==='Judges'&&(paintJuryFold(d,z,path,ready,opts.reduced,s.p.r*.226)||
      paintJudgment(d,z,s.p,project,path,opts.reduced))){c.restore();continue;}
    if(s.id===lionCourt){
      const foot=s.p.r*.226;
      if(paintLionRail(d,z,path,t,ready,opts.reduced,foot,s,project)){c.restore();continue;}
      if(z.kind==='fuse'){paintLionFuse(d,z,project,circular(width+foot),t,ready,opts.reduced,fuseLayout);c.restore();continue;}
      if(z.kind==='gong'){paintLionGong(d,z,circular,a,foot);c.restore();continue;}
    }
    if(s.id==='DebtStall'&&paintReceipt(d,s,z,path,circular,a,opts.reduced)){c.restore();continue;}
    if(z.bankPetal){
      faces(c,s,project,scale,w,h,false);
      dewFlowerSight(d,z,project,t,ready?'open':'bud',s.p.r*.226);c.restore();continue;
    }
    if(s.id===orchardRoom){
      if(s.spring&&z.kind==='flower'&&z.lobes>=5){
        springPetals(d,z,path,s.p,t,ready,view.viewport.poolInk?.has(z));c.restore();continue;
      }
      if(paintOrchard(d,z,path,t,ready,thick)){c.restore();continue;}
      if(z.kind==='dew'){paintOrchardDew(d,z,project,t,ready);c.restore();continue;}
    }
    if(s.id==='Simmer'&&z.kind==='steam'&&drawWellSteam(d,z,path,room.edge.map(([x,y])=>project({x:room.x+x,y:room.y+y})),z===well,ready,t)){c.restore();continue;}
    if(s.id==='Turret'&&z.kind==='rail'&&z.shape==='lane'){
      const r=width+s.p.r*.226,edge=[path(-s.p.r*.226,-r),path(z.reach+s.p.r*.226,-r),path(z.reach+s.p.r*.226,r),path(-s.p.r*.226,r)];
      shape(edge,ready?'#8e728f51':null,'#23202e',ready?4.5:3.4);
      for(const side of [-1,1]){
        polyline([path(0,side*r),path(z.reach,side*r)],ready?'#fff2f1':'#dab7de',ready?2.25:1.55);
        for(let u=.28;u<z.reach-.16;u+=.82)polyline([path(u,side*r),path(u+.18,side*r*.54)],'#e9cde8',ready?2.15:1.35);
      }
      c.restore();continue;
    }
    if(z.kind===stageWeight&&paintWeight(d,z,path,t,ready,opts.reduced,stagePad)||paintBossVerb(d,z,path,project,t,ready,opts.reduced,reed?{pad:s.p.r*.226,competing:list.some(q=>q.kind===reedVoice&&q.verbBeat===z.verbBeat&&q.verbStep===1&&q.verbThrown&&!q.cut&&q.t>=q.wind&&q.t<q.life)}:z.kind==='ledgerBead'?{pad:s.p.r*.226}:null)||paintMooring(d,z,path,t,ready)||paintShutter(d,z,project,t,ready)||paintSharkWake(d,z,path,ready)||drawMirrorPane(d,z,layers,path,opts.reduced)||scaleLane(d,z,path,t,ready,thick)||drawIce(d,z,project,t,ready)||docketNotice(d,z,path,t,ready,thick,s.spring)||drawLockField(d,z,path,project,ready,t,thick)||projectFilm(d,z,path,t,ready,thick,scale)||revealStage(d,z,path,t,ready,thick,stagePad)||contours(d,z,path,t,ready,tint,fill,thick)){c.restore();continue;}
    if(z.shape==='lane'){
      const poly=[path(-pad,-width),path(z.reach+pad,-width),path(z.reach+pad,width),path(-pad,width)];
      if(brush){
        hairline(d,z,path,scale,t,ready,opts.reduced);
      }else{
        shape(poly,fill,tint,thick);
        segment(...path(0,0),...path(z.reach,0),wire?'#112737':color,wire?4.81:1.18);
        segment(...path(0,0),...path(z.reach*t,0),tint,wire?2.65:2.431);
        if(wire)for(const x of [.14,.5,.86])diamond(...path(z.reach*x,0),5.36,'#122636',tint,1.953);
        if(z.spin)for(const f of [.15,.39,.62]){
          const over=penAngle({...z,t:max(z.t,z.wind)+f});
          const pt=box(z,over,z.reach,0);d.circle(...pt,2.738,color);
        }
        if(z.kind==='pawline')for(let j=1;j<11;j++)d.circle(...path(z.reach*j/11,(j%2?.31:-.31)),3.9,'#ecf8ff86');
      }
    }else if(z.shape==='box'){
      const corners=r=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([x,y])=>box(z,a,x,y));
      shape(corners(width),fill,tint,thick+1.2);shape(corners(width*.799),null,tint,1.21);
      const [x,y]=project(z);
      if(!z.fanPrint||dist(z,s.p)>1.89)text(z.kind==='syllable'?(z.side<0?'日':'月'):'印',x,y,max(17,width*scale*.943),ready?'#ffead5':'#941b13','center','serif',760,1.77*width*scale,.76);
      if(!ready)shape(corners(width*(.921+.271*(1-t))),null,'#f2c396b8',2.112);
    }else if(z.shape==='wedge'){
      const side=circular(width,a-z.reach,2*z.reach);
      shape([project(z),...side],fill,tint,thick);
      polyline(circular(max(.016,width*t),a-z.reach,2*z.reach),color,1.79);
      const angle=width*(ready?.914:.657);
      diamond(...project(ahead(z,a,angle)),7.892,'#682628',tint,1.74);
    }else if(z.shape==='ring'){
      if(watchStroke(s.id,z)){paintWatchStroke(d,z,a,project,circular,ready);c.restore();continue;}
      const start=a+z.gap,len=TAU-2*z.gap;
      if(z.kind==='bellglass'){
        const count=b.coda?.notes||4;
        for(let j=0;j<count;j++){
          const angle=start+len*(j+.5)/count;
          const [x,y]=project(ahead(z,angle,width));
          d.glow(x,y,21,'#efcd7259');diamond(x,y,7.5,'#032231','#edc175',1.4);
          text(books[b.recalled[j]]?.mark||'·',x,y-23,16.16,'#ffe5a3','center','serif',600,25,2.4);
        }
      }
      const outer=circular(width+z.reach,start,len),inner=circular(width-z.reach,start,len);
      shape([...outer,...inner.reverse()],fill,tint,thick);
      polyline(circular(width,start,len),color,1.65);
      for(let i of [-1,1])diamond(...project(ahead(z,a+i*z.gap,width)),6.87,'#0d353b','#c4ffe9',1.7);
      diamond(...project(ahead(z,a,width)),4.31,'#c2ffde');
    }else {
      const [x,y]=project(z),edge=circular(width);
      shape(edge,fill,tint,thick);
      const radius=max(.2,width*(1-t));
      polyline(circular(radius),ready?tint:color,1.81);
      if(z.kind==='fuse'){
        d.circle(x,y,11.671,ready?'#f8c45d':'#ac2e1c','#fad492',1.69);
        text(''+z.beat,x,y,14.73,ready?'#341b18':'#fff2cf','center','serif',714,18,1.296);
        if(ready)for(let n=0;n<9;n++){
          const i=n*TAU/9,ray=clamp((z.t-z.wind)*3.43);
          segment(...project(ahead(z,i,width*ray*.49),ray*.79),...project(ahead(z,i,width*ray),ray*1.821),'#fbb75e',1.78);
        }
      }else if(danger){
        const points=circular(width*.864);
        polyline(points,'#9ffce8',2.179);
        shade(x,y,111,30,.824);text('净地',x,y,18.417,'#bcffec','center','serif',687,96,1.87);
      }else if(z.kind==='frost'){
        for(let j=0;j<6;j++)segment(x,y,...project(ahead(z,j*PI/3,width*.933)),'#d8f8ffa4',1.86);
      }else if(z.kind==='flux'){
        for(let j=0;j<8;j++){
          const q=j*PI/4;
          const k=z.pull<0?.817-.39*(z.t%1):.461+.419*(z.t%1);
          segment(...project(ahead(z,q,k*width)),...project(ahead(z,q,(k+z.pull*.129)*width)),'#8fe9dc',2.23);
        }
      }else if(z.kind==='echo'||z.kind==='paw'){
        d.circle(x,y,4.67,color);
        for(let j=-1;j<2;j++)d.circle(x+5.9*j,y-7.6+1.27*abs(j),2.891,color);
      }else diamond(x,y,ready?7.1:5.11,tint);
    }
    c.restore();
  }
  if(s.spring&&b?.pressGrip){
    c.save();faces(c,s,project,scale,w,h,true);
    drawPressGrip(d,s,project,opts.reduced);c.restore();
  }
  if(s.spring&&s.id==='Landscape'&&b){
    const painter=s.enemies.find(e=>e.model==='Shanshui'&&e.hp);
    if(painter){
      c.save();faces(c,s,project,scale,w,h,false);
      brushRipple(d,s,painter,project,opts.reduced);c.restore();
    }
  }
  const lance=springRush(s);
  if(lance&&!view.viewport.orchardMarks?.has(lance)){
    c.save();faces(c,s,project,scale,w,h,true);
    // The rush rides just above the petals, on the same plane as its pool mesh.
    const rail=q=>{
      const v=view.project(q.x,q.y,.078),xy=[v.x/u,v.y/u];
      if(view.viewport.shoulder)xy.w=v.w;
      return xy;
    };
    paintSpringRush(d,lance,rail,s.p,opts.reduced,view.viewport.poolInk?.has(lance));c.restore();
  }
  if(prints){
    c.save();faces(c,s,project,scale,w,h,true);
    paintWolfReach(d,s,project);c.restore();
  }
  const sky=skyContact(s);
  if(lake){
    c.save();faces(c,s,project,scale,w,h,false);
    paintLake(d,s,project,opts.reduced);c.restore();
  }
  if(summit){
    c.save();faces(c,s,project,scale,w,h,false);
    paintSummit(d,s,project);c.restore();
  }
  if(lockRoom){
    c.save();faces(c,s,project,scale,w,h,false);
    clearEscapementFaces(c,s,project,scale,w,h);
    paintEscapementActors(d,s,project);c.restore();
  }
  if(sky){
    c.save();faces(c,s,project,scale,w,h,true);
    paintSkyContact(d,sky,project,opts.reduced);c.restore();
  }
  if(b.furnace){
    c.save();faces(c,s,project,scale,w,h,false);
    kilnMouth(d,s,project,scale);c.restore();
  }
  lockMarks(d,s,project);
  bellSights(d,s,project);
  drawLantern(d,s,project,opts.reduced);
}

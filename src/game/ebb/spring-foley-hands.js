import {martenLampBeat} from './spring-marten-lamp-beat.js';
import {martenCue} from './spring-marten-interact-cue.js';
import {gesture} from './spring-marten-interact-poses.js';
import {springPage} from './spring-beat.js';
import {rootReady} from './nursery-way.js';
import {springSight} from './spring-season.js';
import {driftWater} from './spring-petal-drift.js';
import {scrollFrame,scrollListening,signing,unfolded} from './spring-scroll-space.js';

// Filter the river's high band into a short paper scrape. Trim before
// the second knock in the peg and latch takes. Levels are pre-bus.
const materials={
  leaf:['breach',.462,1.67,.197,2240],
  silk:['breach',.346,1.386,.258,2940],
  fiber:['breach',.324,1.48,.252,2010],
  clasp:['pad',.141,.965,.129,1390],
  point:['stave',.194,1.34,.12,3400],
  chip:['crock',.253,1.32,.144,4370],
  print:['pad',.242,1.34,.143,1530],
  string:['peg',.235,1.071,.157,2480],
  clip:['latch',.202,1.13,.11,2830],
  ripple:['breach',.392,1.13,.249,2740],
  bark:['foot2',.188,1.24,.173,978],
  brass:['crock',.149,1.473,.118,4280],
  frame:['stave',.112,.951,.144,1720],
  slide:['breach',.486,.986,.478,1330]
};
function note(clip,key,pan=0){
  const [sample,vol,pitch,tail,hz]=materials[key];
  const brush=sample==='breach',dry=key==='leaf'||key==='silk'||key==='fiber';
  return {clip,sample,pan,vol,pitch,delay:0,tail,hz,filter:dry?'highpass':'lowpass',
    rise:brush?.012:0,release:tail*(brush?.59:.42)};
}

const hands={
  drawing:'leaf',lift:'silk',proof:'print',offer:'leaf',compare:'point',tie:'string',clip:'clip',
  water:'ripple',bark:'bark',reverse:'point',shelter:'leaf',ford:'ripple',shadow:'print',
  flower:'silk',chip:'chip',pair:'point',write:'leaf',light:'brass',hull:'ripple',ticket:'clip',seat:'bark',
  Petals:'chip',Dewfall:'ripple',Aurora:'silk',home:'ripple'
};
const storyTouch={Petals:16/24,Dewfall:13/24,Aurora:12/24,home:14/24};

function handCue(s,state){
  if(s.panel){
    const page=martenCue(s);
    if(page)return page;
    const home=rootReady(s),kind=springPage(s,home);
    if(kind)return {kind:kind==='Aurora'&&home?'home':kind,time:s.panel.elapsed||0,page:true,story:true};
    return null;
  }
  if(!state)return martenCue(s);
  // Most steps in the scroll have no gesture. Do not build the map,
  // the wake and the heron a second time just to sample a paw.
  const q=martenCue(s,{state,...unfolded(state,s.p),entry:state.entry,ask:-100});
  if(!q||!scrollListening(s))return q;
  const actual=martenCue(s,scrollFrame(s));
  return actual?.kind==='listen'?null:actual;
}

// The signing already has an accepted press, lift and departure in the
// queue. Revoice the three in place instead of timing a second sequence.
function seal(events){
  for(const [i,q] of events.entries()){
    if(q.delay||q.pan)continue;
    if(q.clip==='pad'&&q.vol===.58)events[i]={...note('paperSeal','print'),vol:.368,pitch:.972};
    if(q.clip==='plume'&&q.vol===.54)events[i]=note('paperTip','leaf',-.08);
    if(q.clip==='keel'&&q.vol===.56)events[i]=note('paperHull','slide',.09);
  }
}

function takeLeaf(events,q){
  // Keep immediate input acknowledgement. The second answer used to
  // be queued .28 s ahead, even when a roll cancelled the reaching paw.
  if(q.page||q.time>.14)return;
  const i=events.findIndex(n=>n.vol===.44&&n.pitch===1.04&&n.delay===0);
  if(i<0)return;
  const next=events[i+1];
  events[i]=note('paperLift','silk',events[i].pan);
  if(next?.vol===.27&&next.pitch===1.22&&next.delay===.28)events.splice(i+1,1);
}

// Only the first release of a newly hung letter owns the resume click.
// An immediate close can queue the placement and the click in one paint.
function freePaper(events,i,h,q,reduced){
  const j=events.findIndex((n,k)=>k>i&&n.clip==='click'&&n.vol===.395&&
    n.pitch===1&&n.pan===0&&n.delay===0);
  const side=q.kind==='tie'?-1:1;
  const paper={...note('paperFree','fiber',side*.11),rise:.047};
  if(j>=0){
    // Closing on the paw's contact already supplied the wooden attack.
    if(i<0&&h.touched&&q.held-(reduced?0:h.pose.at)<.11){
      events[j]=paper;
      return;
    }
    events[j]={...note('paperClasp','clasp',side*.048),rise:.006};
    paper.delay=.052;
  }
  if(i>=0)events[i]=paper;
  else if(!reduced&&q.release<.136)return paper;
}

function hand(s,h,m,q,events,reduced){
  // The wrist and the mixer use the same authored touch time. While
  // reading, the panel clock advances even though the world is stopped.
  const t=q.time;
  const before=h.kind===q.kind&&t>=h.time&&(!s.panel||h.panel===s.panel)?h.time:-1;
  if(before<0){
    h.pose=q.story?null:gesture(q.kind,0,0,0,false);
    h.touched=false;
    h.placed=false;h.sent=false;
  }
  h.time=t;h.kind=q.kind;h.panel=s.panel;
  // Only an actual placement puts paper in the clamp. Reopening the
  // page cannot place it again. Closing early starts flight immediately,
  // so an outstretched claw at .68 s is a farewell, not a second click.
  if(h.pose?.hem){
    const i=events.findIndex(n=>n.clip==='plume'&&n.vol===.43&&n.pitch===.997);
    if(i>=0){
      h.placed=true;
      if(q.held==null)events[i]=note('paperReady','silk',events[i].pan);
    }
    if(!h.placed)return;
    if(q.held!=null){
      if(!h.sent){
        h.sent=true;
        return freePaper(events,i,h,q,reduced);
      }
      if(q.held<h.pose.at)return;
    }
  }
  const p=s.p;
  if(p.swing||p.dodge||p.guard||p.guardHeld||p.guardTail||p.charge||p.hurt||p.stun||p.z>.01)return;
  takeLeaf(events,q);
  if(!s.panel&&(m.entry||m.dash||m.land||m.run>.85&&(!q.page||q.release>.18)))return;
  const cross=n=>before<n&&t>=n&&t-n<.136;
  if(h.touched)return;
  if(cross(reduced?0:h.pose?.at??storyTouch[q.kind])){
    h.touched=true;
    return note('touch'+q.kind,hands[q.kind]);
  }
  if(h.pose?.work&&!reduced&&cross(.106))return note('lampStow','frame',-.097);
}

export function handContact(s,state,h,m,events,reduced){
  const q=!s.fight&&handCue(s,state);
  // On the two route talks the hand closes a leaf, not a metal latch.
  // Remember the actual page only until the first paint after closing.
  if(h.road===s.id&&!s.panel&&!s.fight){
    const i=events.findIndex(n=>n.clip==='click'&&n.vol===.395&&!n.delay);
    if(i>=0)events[i]={...events[i],sample:'pad',vol:.201,tail:.122,rise:.005,
      release:.071,filter:'lowpass',hz:1750};
  }
  h.road=q?.story&&q.kind==='Petals'||s.id==='Mayfly'&&s.panel?.type==='talk'&&
    s.panel.items?.some(n=>n.key==='nextRoad')?s.id:null;
  if(q&&hands[q.kind])return hand(s,h,m,q,events,reduced);
  h.kind=null;h.panel=null;
  if(state&&signing(s)){seal(events);return;}
  if(s.wick&&events.some(n=>n.clip==='hatch'))h.occupied=s.now+.46;
  if(!state&&!s.fight&&!s.panel&&(s.id==='Dewfall'||s.id==='Mayfly')){
    // E starts the reach, not the catch. The lamp is already being
    // stowed and cannot also chime on the stop that started the reach.
    if(events.some(n=>n.clip==='keel'&&n.vol===.24&&n.pitch===1.22)){
      h.run=h.brake=-100;
      return;
    }
    // A turn or a dash before palm contact produces no bead. Consume
    // the edge on the game clock even if this paint is muted.
    const w=driftWater(s);
    if(w&&w.t<.56&&h.now<s.now-w.t+.42){
      return {clip:'flowerTouch',sample:'swell',sampleOffset:.631,vol:.628,pitch:1.62,
        pan:Math.max(-.2,Math.min(.2,(w.x-s.p.x)/6)),delay:0,filter:'highpass',
        hz:987,rise:.015,tail:.212,release:.149};
    }
  }
  if(s.fight||s.panel||reduced||!m.tracked||s.now<h.occupied||state&&scrollListening(s))return;
  // Leave short taps, idle spawning, blocked inputs and continuous sway
  // silent. Only a real run into a sustained stop can set the lamp ringing.
  if(m.moving&&m.run>.79)h.run=m.t;
  if(m.idle<=0||m.t-h.run>m.idle+.11||m.t-h.t>.14||
    !(h.idle<.161&&m.idle>=.161||h.idle<.79&&m.idle>=.79))return;
  const frame=state?{scroll:scrollFrame(s)}:springSight(s);
  const lamp=martenLampBeat(s,frame);
  // During the first .32 s of the spring view the paw still carries
  // the lamp, but already guides it onto the belt instead of swinging.
  if(lamp.stow>.08||lamp.carry<.9||lamp.dip>.05)return;
  if(lamp.brake>.31&&m.t-h.brake>.62){
    h.brake=m.t;
    return note('lampBrake','frame',-.087);
  }
  if(lamp.lift>.95&&m.t-h.brake<.76)return note('lampLift','brass',-.106);
}

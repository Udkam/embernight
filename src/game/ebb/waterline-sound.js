import {areas,inside,lineDist,clamp,dist} from '../land.js';
import {gradeSupport} from '../tide/ground.js';
import {crossings} from './delta.js';
import {driftHeight,roofHeight} from './drift.js';
import {airlockState,airCell,airGoal} from './airlock-layout.js';
import {strandFoot,strandLines} from './keel-strand-bed.js';
import {haulingWood} from './wolf-cairn-track.js';
import {liveHearth} from './ice-hearth-set.js';

const {abs,min,max,round}=Math;
const rooms=new Set(['Crystal','Snowdrift','Muzzle','Keelbone','Airlock','WharfTrestle','DriftDeck','FloodOffice']);
const paths=new Map();
const eligible=s=>s.run&&rooms.has(s.id)&&Number.isFinite(s.p?.x)&&Number.isFinite(s.p.y)&&
 !s.tide?.relaying&&!s.tide?.turn&&!s.tide?.pressure&&!s.cut&&!s.death;
const snap=(x,k=1000)=>round(x*k)/k;
function onWay(p,key){
 const way=crossings[key];
 if(way.gate&&!(p.openRoutes&way.gate))return false;
 if(!paths.has(key))paths.set(key,way.points.map(([x,y])=>({x,y})));
 const path=paths.get(key);
 for(let i=1;i<path.length;i++)if(lineDist(p,path[i-1],path[i])<=way.width*.5)return true;
 return false;
}
function track(p){
 // The watch's exposed crosswalk owns the cut in the middle of the roof.
 if(onWay(p,'WatchHandoffWalk'))return 'handoff';
 if(onWay(p,'RoofLanding'))return p.y<160.82?'tiles':'bridge';
 if(onWay(p,'DriftMooring'))return 'bridge';
 if(onWay(p,'MuzzleToCrystal'))return 'ice';
}
function flat(s){
 const p=s.p;
 return abs(p.floor||0)<.034&&inside(areas[s.id],p);
}
const poolSide=p=>max(abs(p.x-areas.Airlock.x),abs(p.y-areas.Airlock.y));
export function waterlineTread(s){
 if(!eligible(s))return null;
 const p=s.p;
 if(flat(s)){
  const area=areas[s.id],x=p.x-area.x,y=p.y-area.y;
  switch(s.id){
   case 'Muzzle':return 'ice';
   case 'Keelbone':return strandFoot(p.x,p.y);
   case 'Airlock':return poolSide(p)<4.46?'wet':poolSide(p)<4.72?'pine':'stone';
   case 'WharfTrestle':return 'pine';
   case 'DriftDeck':{
    const q=s.fight?.drift;
    if(q&&driftHeight(s,p)<q.water)return 'wet';
    return roofHeight(s,p)>.456?'tiles':'pine';
   }
   case 'Crystal':return abs(x)<(y<8.82?6.899:6.242)?'pine':'tiles';
   default:return null;
  }
 }
 const bed=gradeSupport(p,.052,p.floor);
 if(bed&&abs(p.floor-bed.floor)<.046){
  switch(bed.way.slug){
   case 'SnowdriftToCrystal':return 'ice';
   case 'MuzzleToKeelbone':return haulingWood(p.x,p.y)?'pine':'ice';
   case 'KeelboneToAirlock':return p.y+(p.x-273.4)*1.1<118.2?'snow':'stone';
   case 'AirlockToWharfTrestle':return 'pine';
   case 'CrystalToAirlock':return p.x>294?'ice':'stone';
   default:return null;
  }
 }
 if(abs(p.floor||0)>.034)return null;
 const way=track(p);
 return way==='bridge'||way==='handoff'?'pine':way||null;
}

function air(place,gain,wind,pan){
 return {place,score:1,water:snap(gain),wind:round(wind/45)*45,pan:snap(pan,32)};
}
const leak=airCell(airGoal);
// Only the existing estuary recording moves. Controls, music and combat
// keep their own buses, so shelter never low-passes a parry cue.
export function waterlineBed(s){
 if(!eligible(s)||s.fight||s.p.floor<-.112)return null;
 const p=s.p;
 if(flat(s)){
  if(s.id==='Keelbone'){
   const {wet}=strandLines(p.x,p.y);
   const wash=snap(clamp((wet+6)/8),16);
   return air('strand',.095+.088*wash,6855-1080*wash,-.289*wash);
  }
  if(s.id==='Airlock'&&!airlockState(s)?.sealed){
   const dx=areas.Airlock.x+leak.x-p.x,dy=areas.Airlock.y+leak.y-p.y;
   const near=snap(clamp(1-Math.hypot(dx,dy)/9),16);
   return air('leak',.095+.084*near,6855-765*near,near*clamp(dx/3,-.647,.647));
  }
  return null;
 }
 if(abs(p.floor||0)>.034)return null;
 const way=track(p);
 if(way==='tiles'||way==='bridge')return air('gangway',.148,6180,way==='tiles'?-.156:.125);
 return null;
}

// Keep the character's existing foot cadence and sample variations.
// The shallow pool replaces one contact with one short water sample.
const treads={
 snow:{rate:.839,gain:.934,tail:.201,filter:'lowpass',hz:784},
 pine:{rate:.896,gain:.899,tail:.273,filter:'peaking',hz:198,db:2.47},
 ice:{rate:1.243,gain:1.083,tail:.181,filter:'highpass',hz:326},
 stone:{rate:1.014,gain:.978,tail:.306,filter:'lowpass',hz:5516},
 tiles:{rate:1.108,gain:1.072,tail:.237,filter:'highpass',hz:193},
 wet:{sample:'breach',rate:1.467,gain:1.537,tail:.227,filter:'lowpass',hz:4261}
};
export function waterlineNote(s,event){
 // End the copper body before a crest hits, and the old refuge bell
 // before the next grate catches. Leave other uses of these takes alone.
 const drift=s.fight?.drift;
 if(s.id==='DriftDeck'&&drift){
  if(event.clip==='keel'){
   if(drift.jaw)return {...event,tail:.401,release:.175};
   if(drift.floodMark>0&&drift.cords!==7)
    return {...event,tail:.587,release:.302,pan:clamp(event.pan*1.63,-.708,.708)};
  }
  if(event.clip==='hatch'&&s.fight.strokes?.some(z=>z.driftWake&&z.t<.143))
   return {...event,tail:.489,release:.173};
 }
 if(s.id==='Crystal'&&event.clip==='bell'&&!event.delay){
  const live=liveHearth(s);
  if(live&&live.t>=live.wind)return {...event,tail:.291,release:.133};
 }
 if(!/^foot[0-3]$/.test(event.clip))return event;
 const ground=waterlineTread(s),q=treads[ground];
 if(!q)return event;
 return {...event,ground,sample:q.sample,pitch:event.pitch*q.rate,vol:event.vol*q.gain,
  tail:q.tail,filter:q.filter,hz:q.hz,db:q.db};
}

// A dormant outline makes no sound. Look at the same active stroke as
// the physical fire, never the time-to-impact of its dashed preview.
const idle={pending:null};
export function stoveNote(s,previous){
 if(!s.fight||s.id!=='Crystal')return idle;
 const p=liveHearth(s),tag=p&&(p.id+(p.iceThawed?'.return':'.start'));
 const pending={owner:s.fight,tag};
 if(!p||!previous||previous.owner!==s.fight||previous.tag===tag||
    s.panel||s.countdown||s.death||s.cut||s.fight.waiting)return {pending};
 const fired=p.t-(p.iceAt||0);
 if(!p.iceThawed&&fired>.179)return {pending};
 // The knock and breath have one origin and one trigger. The short
 // high band of the same river take reads as steam on the hot iron.
 const pitch=p.iceThawed?.821:p.iceStep===2?1.213:.947;
 // Do not pile the knock onto the first transient of a counter or
 // a pin snap. The grate still has over a second of real movement.
 const vol=(p.iceThawed?.426:.563)*(1-.2*clamp(dist(s.p,p)/12));
 const pan=clamp((p.x-s.p.x)/6,-.708,.708);
 const delay=p.iceThawed?.077:p.iceStep===2?.07:.047;
 const notes=[
  {clip:'hearth',sample:'stave',vol,pitch,pan,delay,tail:.22},
  {clip:'ember',sample:'breach',vol:vol*1.47,pitch:1.836,pan,delay:delay+.031,
   filter:'highpass',hz:1825,rise:.061,tail:.496,release:.319}
 ];
 // Only a newly seated grate has two jaws. A passing patch of warmth
 // has no clasp, and a thawed grate already answers its physical pin.
 if(p.iceStep&&!p.iceThawed){
  const moving=p.iceStep===2;
  notes.push({clip:'grate',sample:'stave',vol:vol*.62,pitch:pitch*(moving?.774:.832),
   pan,delay:delay+(moving?.117:.082),tail:.163});
 }
 return {pending,notes};
}

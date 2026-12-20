import {rookTailrace,starShaft,shaftRooms} from '../ebb/machine-cut.js';
import {waterlineBed} from '../ebb/waterline-sound.js';
import {rigSill} from '../ebb/backstage.js';
import {starSeedCourse} from '../ebb/nursery-way.js';
import {gradeSupport} from './ground.js';
import {teaKilnLow} from '../ebb/tea-kiln-way.js';
import {clockBackchannel} from '../ebb/clock-backchannel.js';
import {clamp} from '../land.js';
import {lungTrench,lungRimHeight} from '../ebb/iron-lung-way.js';

const empty={place:null};
const snap=(x,k=1000)=>Math.round(x*k)/k;
// Do not infer the cross-chapter passage from a room name or bounding box.
export function tailraceMusicWarm(s){
 const p=s.p;
 if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||!s.run||s.fight||s.cut||s.death||s.panel||s.tide?.relaying||
   (s.id!=='Gills'&&s.id!=='Turret'))return null;
 const q=gradeSupport(p,.08,p.floor);
 if(q?.way.slug!==rookTailrace||Math.abs(q.floor-p.floor)>.047)return null;
 return s.id==='Gills'?'cogBank':'lungBank';
}
const lungBanks=['Airlock','Bronchus'];
export function acousticShelter(s){
 const p=s.p;
 if(!p||p.floor>-.112||s.fight||s.cut||s.death||s.tide?.relaying||
   !shaftRooms.includes(s.id)&&!['Gills','Turret','Vitrify','TeaBarges','Pendula','Clappers','Epicycle','Petals','Judges','Props','Snowdrift','Crystal',...lungBanks].includes(s.id))return empty;
 const q=gradeSupport(p,.053,p.floor);
 if(!q||Math.abs(q.floor-p.floor)>.029)return empty;
 if(q.way.slug==='SnowdriftToCrystal'&&(s.id==='Snowdrift'||s.id==='Crystal')){
  // The ice path descends to six centimetres above the eastern water.
  // Screen the wind behind the western fracture, never submerge it.
  const depth=snap(clamp((-p.floor-.112)/.928),20);
  return {place:'snow-cut',depth,water:snap(.095+.061*depth),score:1,
   wind:6855-144*Math.round(depth*20),pan:snap(.219*depth,32)};
 }
 if(q.way.slug===lungTrench&&lungBanks.includes(s.id)){
  // The open, dry duct is below the two steel rims, not under water.
  // Only the existing wind bed is screened; do not duck or restart its score.
  const depth=snap(clamp((-q.floor-.112)/.528),16);
  return {place:'iron-intake',depth,water:.095,
   wind:6855-90*Math.round(depth*lungRimHeight(q.floor)*2490/90),score:1};
 }
 if(q.way.slug===rookTailrace&&['Gills','Turret'].includes(s.id)){
  // Open on one side: a shallow acoustic change, not the enclosed tunnel
  // filter. Let the drain read without masking the unchanged boss warnings.
  const depth=snap(clamp((-p.floor-.112)/.478),12);
  return {place:'rook-tailrace',depth,water:snap(.095+.053*depth),
   wind:Math.round((6855-depth*1545)/90)*90,score:snap(1-.147*depth)};
 }
 const sluice=q.way.slug===clockBackchannel;
 if(q.way.slug===starShaft&&shaftRooms.includes(s.id)){
  const depth=snap(clamp((-p.floor-.112)/.791),16);
  return {place:'dry-gear-draft',depth,water:snap(.095+.057*depth),
   wind:Math.round((6855-depth*2115)/90)*90,score:1};
 }
 if(q.way.slug===rigSill&&['Judges','Props'].includes(s.id)){
  const depth=snap(clamp((-p.floor-.112)/.673),16);
  return {place:'dry-rig-sill',depth,water:snap(.095+.061*depth),
   wind:Math.round((6855-depth*1865)/90)*90,score:1};
 }
 if(q.way.slug===starSeedCourse&&['Epicycle','Petals'].includes(s.id)){
  const depth=snap(clamp((-p.floor-.112)/.669),16);
  return {place:'dry-star-sill',depth,water:snap(.095+.093*depth),
   wind:Math.round((6855-depth*1275)/90)*90,score:1};
 }
 if(!sluice&&q.way.slug!==teaKilnLow)return empty;
 // Quantize the depth fader, not the simulation. This avoids scheduling
 // a different Web Audio transition at every frame of a short descent.
 const depth=snap(clamp((-p.floor-.112)/(sluice?.698:.874)),16);
 return {place:sluice?'dry-sluice':'dry-canopy',depth,
  water:snap(.095+depth*(sluice?.107:.052)),
  wind:Math.round((6855-depth*(sluice?1485:3110))/90)*90,
  score:snap(1-depth*(sluice?.208:.145))};
}
export function passageAcoustics(s,movement,desk){
 const q=!desk&&acousticShelter(s);
 if(q?.place)return q;
 const shore=!desk&&waterlineBed(s);
 if(shore)return shore;
 const wet=s.p.floor<-.741||!!s.tide.relaying;
 return {place:wet?'water':null,score:1,wind:wet?1409:s.fight?1625:6855,
  water:desk?0:wet?.572:movement==='kindle'?.442:s.fight?.057:
   s.id==='Steps'?.306:s.id==='Docks'?.257:s.id==='Haven'?.122:.095,
 };
}

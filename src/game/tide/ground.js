import {surveyFoot} from '../terrain.js';
import {scrollFoot,supportInScroll} from '../ebb/spring-scroll-foot.js';
import {loftLevel,priorSquareLevel} from '../ebb/sounding-loft.js';
import {starShaft,shaftRooms,rookTailrace} from '../ebb/machine-cut.js';
import {starSeedCourse} from '../ebb/nursery-way.js';
import {isSpringFoot,springPaths} from '../ebb/spring-paths.js';
import {springFieldAt} from '../ebb/spring-fields.js';
import {axleRim,formerAxle,lungRooms} from '../ebb/iron-lung-way.js';
import {teaPass} from '../ebb/tea-saddle.js';
import {kilnFloor,formerKilnFloor,kilnObstruction} from '../ebb/kiln-way.js';
import {draftObstruction} from '../ebb/kiln-spine.js';
import {lanternWay,moonCrest,umbraCut,turnQuay} from '../ebb/observatory-way.js';
import {juryPass,paperSilkPass,flyPass,letterGantry,audienceUnderwalk,postalCut,rigSill,sceneCarrier} from '../ebb/backstage.js';
import {cloisterSlug} from '../ebb/winter-banks.js';
import {gradedGround,gradePlan,gradeProfile} from '../ebb/graded-path.js';
import {ticketQuay} from '../ebb/lantern-arcade-way.js';
import {counterEntry,counterRoom} from '../ebb/foil-layout.js';
import {teaKilnRooms} from '../ebb/tea-kiln-way.js';
import {seatStops} from '../ebb/seat-foot.js';
import {receiptStops} from '../ebb/reel-receipt-foot.js';
import {ticketFurnitureStops} from '../ebb/ticket-furniture.js';
import {postSortingWay} from '../ebb/ink-waterways.js';
// One metre per world unit. Sculta (X, Y, Z) -> (x, y, floor) = (X, 29-Y, Z).
// Keep the level on each body. A camera cut, a pointer ray or a new enemy cannot
// change which of the two surfaces an actor is standing on.
import { crossings,crossWays,gardenRoot,islands,names as lowerWards } from '../ebb/delta.js';
import { quays } from './paths.js';
import {inspectionFoot} from './dyke-inspection.js';
import { inlets, ferries } from './inlets.js';
import { wards, avenues } from './wards.js';
import {wharfSurface,wharfObstruction} from './wharf-survey.js';
import {harborSurface,harborBlocked} from './harbor-layout.js';
import {townFoot,townSite,townBarrier,thresholdFoot,legacyRootFloor,buriedParchment} from './town-layout.js';
import {goodsFoot,goodsBlocked} from './port-quarter.js';
const { abs, min, max, hypot } = Math;
export const streets = ['Docks', 'Steps', 'Grove', 'Haven', 'Hunt', ...Object.keys(inlets), ...Object.keys(wards)];
export const lanes = [0, 5, 8, 10];
export const hubY = 29;
export const wheel = { x: -3.86, y: 37.96, floor: 0 };
export const pipe = { x: 0, y: 27.58, floor: -3.6 };
export const bend = [{ x: -14.18, y: 29 }, { x: -17.15, y: 29 }, { x: -22.58, y: 22.32 }];
export const aligned = (a, b) => abs((a.floor || 0) - (b.floor || 0)) < 0.85;
export const lower = (p) => p.floor < -0.48 && p.x > -25 && p.x < 15 && abs(p.y-hubY)<12.4;

const fittings = [
  [-3.86, 8.96, 0.76], [-4.83, -8.64, 0.55], [-0.99, -8.64, 0.55],
  [8.06, 1.7, 0.84], [6.99, 1.7, 0.4], [9.14, 1.7, 0.4],
  ...[[2.65, 6.64], [-2.65, 6.64], [-6.48, -2.18], [-12.35, 7.61], [4.93, 11.22],
    [-5.67, 11.48]].flatMap(([x, z]) => [[x, z, 0.32], [-x, -z, 0.32]]),
  ...[[-18.76, 1.27], [-15.1, -1.91], [-16.37, 1.94], [-17.34, -3.48],
    [-20.76, -1.47], [-22.55, -3.71]].map(([x, z]) => [x, z, 0.22]),
];
function bank(x, z) {
  // The north bank is the south bank turned through half a revolution.
  return (x >= -6.46 && x <= 5.08 && z >= 6.06 && z <= 11.65) ||
    (x >= -12.45 && x <= -6.4 && z >= 7.79 && z <= 11.01) ||
    (x >= -12.46 && x <= -9.55 && z >= 2.57 && z <= 8) ||
    (x >= -14.24 && x <= -6.04 && z >= -2.35 && z <= 2.6 &&
      !(z > 1.64 && x > -9.55 && x < -6.45));
}
function strip(x, y, a, b, radius) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = max(0, min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)));
  return hypot(x - a.x - dx * t, y - a.y - dy * t) < radius;
}
function surface(x, z, h, bridge) {
  const ax = abs(x), az = abs(z);
  if (ax <= 9.64 && az <= 1.8 && abs(h + 3.6) < 0.47) return -3.6;
  if (abs(ax - 8) <= 1.54 && x * z < 0 && az >= 1.8 && az <= 7.81) {
    const grade = min(0, (az - 7.8) * 0.6);
    if (abs(grade - h) < 0.54) return grade;
  }
  if (h < -0.41) return null;
  if (bank(x, z) || bank(-x, -z)) return 0;
  if (bridge === 'ns' && ax < 2.15 && az < 6.1) return 0;
  if (bridge === 'ew' && az < 2.15 && ax < 6.1) return 0;
  if (ax < 2.1 && az > 11.57 && az < 12.4) return 0;
  if (x < -13.95 && (strip(x, z + hubY, bend[0], bend[1], 2.09) ||
      strip(x, z + hubY, bend[1], bend[2], 2.09))) return 0;
  return null;
}
const rim = Array.from({ length: 12 }, (_, i) => [Math.cos(i * Math.PI / 6), Math.sin(i * Math.PI / 6)]);
export function station(p, r = 0.377, foot = p) {
  const x = p.x, z = p.y - hubY;
  if (x < -24.8 || x > 14.3 || abs(z) >= 12.4) return null;
  const h = surface(x, z, foot.floor || 0, foot.bridge);
  if (h == null) return null;
  if (h < -3.1) {
    if (hypot(max(0, abs(x) - 0.42), z + 1.42) < 0.2 + r ||
        hypot(abs(x) - 4.9, z - 1.52) < 0.3 + r ||
        hypot(x - 3.482, z + 1.55) < 0.483 + r) return null;
  } else if (h > -0.6 && fittings.some(([a, b, size]) => hypot(a - x, b - z) < size + r)) return null;
  // Check the rim against the union of the treads and the two bridgeheads.
  // This leaves no invisible margins on the seams between adjacent meshes.
  for (const [dx, dz] of rim)
    if (surface(x + dx * r, z + dz * r, h, foot.bridge) == null) return null;
  return h;
}

const promenades = Object.entries({ ...quays,...ferries,...avenues,...crossings }).map(([id, path]) => ({
  ...path, id, points: path.points.map(([x, y]) => ({ x, y })),
}));
const kilnWays=Object.values(crossings).filter(way=>way.kiln);
const gradedWays=Object.values(crossings).filter(gradePlan).concat(gardenRoot);
// The trial replaces both flat approaches. A rejected step onto a slope
// must not find the old flat deck underneath, even on the return trip.
const spring=springPaths(crossings);
const springGrades=[spring.high,spring.low,spring.ridge,...gradedWays];
const springFlats=promenades.filter(w=>w.id!==spring.high.slug&&w.id!==spring.low.slug);
export const kilnSupport=(p,r=.02,h=p.floor)=>kilnFloor(kilnWays,p,r,h);
export function gradeSupport(p,r=.02,h=p.floor,foot=p){
 const visit=isSpringFoot(foot);
 if(visit){
  const at=springFieldAt(p.x,p.y,r);
  if(at&&(h==null||abs(at.floor-h)<=.445))return {...at,way:at.field};
 }
 return gradedGround(visit?springGrades:gradedWays,p,r,h,foot.openRoutes||0);
}
function trailLength(points){
 return points.slice(1).reduce((d,[x,y],i)=>d+hypot(x-points[i][0],y-points[i][1]),0);
}
export function legacyAxleFoot(s){
 const way=crossings[axleRim],p=s.p;
 if(!p||p.floor!==0||s.fight||s.cut||s.death||s.tide?.relaying||s.tide?.pressure||
    ![way.street,way.end,'FloodOffice'].includes(s.id)||!s.done?.DriftDeck||
    s.tide?.arc?.driftResult!=='fast'||!(crossWays(s)&way.gate))return null;
 let nearest=Infinity,along=0,run=0;
 for(let i=1;i<formerAxle.length;i++){
   const [x,y]=formerAxle[i-1],dx=formerAxle[i][0]-x,dy=formerAxle[i][1]-y,l=hypot(dx,dy);
   const q=max(0,min(1,((p.x-x)*dx+(p.y-y)*dy)/(l*l))),d=hypot(p.x-x-q*dx,p.y-y-q*dy);
   if(d<nearest){nearest=d;along=run+q*l;}
   run+=l;
 }
 if(nearest>way.width*.5+.02)return null;
 // The old segment really went through the office. An old checkpoint on
 // that floor is already supported and never moves following this shortcut.
 if(lowerWards.some(id=>{
  const {x,y,edge}=islands[id],u=p.x-x,v=p.y-y;
  return edge.every(([a,b],i)=>{
    const [c,d]=edge[(i+1)%edge.length];return (c-a)*(v-b)-(d-b)*(u-a)>=-.008;
  });
 }))return null;
 const local=gradeProfile(way.lung,p.x,p.y);
 if(local.edge>(p.r||.38))return abs(local.floor)>.02?{x:p.x,y:p.y,floor:local.floor}:null;
 let wanted=along/run*trailLength(way.points);
 for(let i=1;i<way.points.length;i++){
   const [x,y]=way.points[i-1],dx=way.points[i][0]-x,dy=way.points[i][1]-y,d=hypot(dx,dy);
   if(wanted<=d||i===way.points.length-1){
     const q=min(1,wanted/d),u=x+dx*q,v=y+dy*q;
     return {x:u,y:v,floor:gradeProfile(way.lung,u,v).floor};
   }
   wanted-=d;
 }
 return null;
}
export function legacyGradeFloor(s){
 const square=priorSquareLevel(s,islands.Sounding);
 if(square!=null)return square;
 const root=legacyRootFloor(s);
 if(root!=null)return root;
 if(s.p.floor===0&&!s.fight&&!s.cut&&!s.death&&['ReedWeir','WharfTrestle','StarExchange','Epicycle','Airlock','Gills','Keelbone','Crystal'].includes(s.id)){
   // Migrate only the footprint of the former *flat* crossing. Neither
   // the new shoulders nor an unrelated quay gets this exemption.
   const q=gradeSupport(s.p,.02,null);
   if(q?.way.bank&&(s.id===q.way.street||s.id===q.way.end)&&q.floor>0&&
      q.way.points.slice(1).some(([x,y],i)=>{
        const [u,v]=q.way.points[i];
        return strip(s.p.x,s.p.y,{x:u,y:v},{x,y},q.way.width*.5+.014);
      }))return q.floor;
 }
 if(['Cutcloud','Posthouse'].includes(s.id)&&s.p.floor===0&&!s.fight&&!s.cut&&!s.death){
   const q=gradeSupport(s.p,.028,null);
   if(q?.way.slug===postSortingWay&&q.floor<-.023&&!['Cutcloud','Posthouse'].some(id=>{
     const o=islands[id],u=s.p.x-o.x,v=s.p.y-o.y;
     return o.edge.every(([a,b],i)=>{
       const [c,d]=o.edge[(i+1)%o.edge.length];return (c-a)*(v-b)-(d-b)*(u-a)>=-.008;
     });
   })&&q.way.points.slice(1).some(([x,y],i)=>{
     const [u,v]=q.way.points[i];return strip(s.p.x,s.p.y,{x:u,y:v},{x,y},q.way.width*.5+.015);
   }))return q.floor;
 }
 if(['Gills','Turret'].includes(s.id)&&s.p.floor===0&&!s.fight&&!s.cut&&!s.death){
   const q=gradeSupport(s.p,.028,null);
   if(q?.way.slug===rookTailrace&&q.floor<-.023&&q.way.points.slice(1).some(([x,y],i)=>{
     const [u,v]=q.way.points[i];return strip(s.p.x,s.p.y,{x:u,y:v},{x,y},q.way.width*.5+.015);
   }))return q.floor;
 }
 if((s.id==='Frit'||s.id==='Flue')&&s.p.floor===0&&!s.fight&&!s.cut&&!s.death){
   const q=gradeSupport(s.p,.028,null);
   if(q?.way.slug==='FritToFlue'&&q.floor>.023&&q.way.points.slice(1).some(([x,y],i)=>{
     const [u,v]=q.way.points[i];return strip(s.p.x,s.p.y,{x:u,y:v},{x,y},q.way.width*.5+.015);
   }))return q.floor;
 }

 const nursery=['NameEaves','Aurora','Dewfall','Petals'].includes(s.id),supply=teaKilnRooms.includes(s.id);
 const ticket=s.id===counterEntry||s.id===counterRoom;
 const lantern=ticket||['Firetrail','HourDrum','Clappers','LongWatch'].includes(s.id);
 const chapel=s.id==='Snowdrift'||s.id==='Crystal';
 const theatre=s.id==='Judges'||s.id==='Wings',tea=s.id==='Wither';
 const stars=s.id==='Sight'||s.id==='Arcade'||s.id==='Moonpool'||s.id==='Umbra'||s.id==='Epicycle',lung=lungRooms.includes(s.id);
 const returned=['LampCinema','Cutcloud'].includes(s.id),cinema=['LampCinema','ReelFoyer'].includes(s.id);
 const postalBank=s.id==='Eaves'||s.id==='Cutcloud';
 const machineBank=shaftRooms.includes(s.id);
 const crewBank=s.id==='Props'||s.id==='Apron'||s.id==='Judges';
 const pressBank=s.id==='Tint'||s.id==='Spin';
 if(s.p.floor!==0||s.fight||s.cut||s.death||!nursery&&!lantern&&!chapel&&!theatre&&!stars&&!tea&&!supply&&!lung&&!returned&&!cinema&&!postalBank&&!crewBank&&!machineBank&&!pressBank&&!['Registry','Proof','Landscape','Wick','Wings','Album','Apron','ReelFoyer','Crust','Moraine'].includes(s.id))return null;
 const q=gradeSupport(s.p,.028,null);
 // Neither the post-victory root nor a temporary spring visit is a
 // migration from an older flat journey.
 if(q?.field||q?.way===gardenRoot||q?.way===spring.high||q?.way===spring.low||q?.way===spring.ridge)return null;
 const insideOldBank=id=>{
  const {edge,x,y}=islands[id],u=s.p.x-x,v=s.p.y-y;
  return edge.every(([a,b],i)=>{
   const [c,d]=edge[(i+1)%edge.length];return (c-a)*(v-b)-(d-b)*(u-a)>=.02*hypot(c-a,d-b)-.0001;
  });
 };
 if(pressBank||q?.way.slug==='TintToSpin'){
  // Only the old flat public bridge, never a forged flat checkpoint
  // on the expanded shoulder, arena, cloth sluice or adjacent road.
  if(!pressBank||q?.way.slug!=='TintToSpin'||abs(q.floor)<.023||[q.way.street,q.way.end].some(insideOldBank)||
   !q.way.points.slice(1).some(([x,y],i)=>{
    const [u,v]=q.way.points[i];return strip(s.p.x,s.p.y,{x:u,y:v},{x,y},q.way.width*.5+.015);
   }))return null;
  return q.floor;
 }
 if(q?.way.slug===starShaft){
  if(!machineBank||(s.id!==q.way.street&&s.id!==q.way.end)||
   abs(q.floor)<.023||q.depth>(q.way.width*.5+.014)**2||[q.way.street,q.way.end].some(insideOldBank))return null;
  return q.floor;
 }
 if(s.id==='Counter')return null;
 if(q&&[rigSill,sceneCarrier].includes(q.way.slug)) {
  // These are the same old two service crossings, not a license to move a
  // saved position on any other quay, roof, shortcut, or stage.
  if(!crewBank||(s.id!==q.way.street&&s.id!==q.way.end)||
   abs(q.floor)<.023||q.depth>(q.way.width*.5+.014)**2||[q.way.street,q.way.end].some(insideOldBank))return null;
  return q.floor;
 }
 if(s.id==='Props'||!q||abs(q.floor)<.023||(q.way.slug!==turnQuay&&q.depth>(q.way.width*.5+.014)**2))return null;
 if(ticket&&q.way.slug!==ticketQuay)return null;
 if((nursery||lantern||supply||lung)&&(!(nursery?q.way.nursery:lantern?q.way.lantern:lung?q.way.lung:q.way.supply)||q.way.street!==s.id&&q.way.end!==s.id||
   !q.way.points.slice(1).some(([x,y],i)=>{
     const [u,v]=q.way.points[i];
     return strip(s.p.x,s.p.y,{x:u,y:v},{x,y},q.way.width*.5+.015);
   })))return null;
 const seats=q.way.slug===audienceUnderwalk,postal=q.way.slug===postalCut;
 if(postal?!postalBank:s.id==='Eaves'||(seats?!cinema:returned!==(q.way.slug===letterGantry)))return null;
 const crest=q.way.slug===moonCrest||q.way.slug===umbraCut||q.way.slug===turnQuay||q.way.slug===starSeedCourse,sameShore=q.way.street===s.id||q.way.end===s.id;
 if(crest&&!sameShore||(s.id==='Moonpool'||s.id==='Umbra'||s.id==='Epicycle')&&!crest)return null;
 const junction=q.way.slug===paperSilkPass,saddle=q.way.slug===teaPass,fly=q.way.slug===flyPass;
 if(!seats&&['Apron','ReelFoyer'].includes(s.id)!==fly)return null;
 if(tea&&!saddle||saddle&&!tea&&s.id!=='Snowdrift')return null;
 if(s.id==='Album'&&!junction)return null;
 if(q.way.slug===turnQuay){
  const [a,b]=[q.way.points[0],q.way.points.at(-1)];
  if(!strip(s.p.x,s.p.y,{x:a[0],y:a[1]},{x:b[0],y:b[1]},q.way.width*.5+.014))return null;
 }
 else if((chapel||stars||s.id==='Judges'||junction||saddle)&&(q.way.slug!==(saddle?teaPass:chapel?cloisterSlug:stars?(crest?q.way.slug:lanternWay):junction?paperSilkPass:juryPass)||
  !q.way.points.slice(1).some(([x,y],i)=>{
    const [a,b]=q.way.points[i];
    return strip(s.p.x,s.p.y,{x:a,y:b},{x,y},q.way.width*.5+.014);
  })))return null;
 // A road may pass beneath the chart's old flat courtyard at an end.
 // An old save standing on that courtyard is not a displaced road save.
 if([q.way.street,q.way.end].some(insideOldBank))return null;
 return q.floor;
}
// On the old save format the two main roads were both flat. Read them at the
// same X/Y; only the height changes, and never inside the kiln courts.
export function legacyKilnFloor(s){
 if(s.fight||s.cut||s.death||!['Biscuit','Flue','Vitrify'].includes(s.id))return null;
 const q=kilnSupport(s.p,.028,null),h=s.p.floor;
 if(!q||abs(h-q.floor)<=.019)return null;
 const former=formerKilnFloor(kilnWays,s.p);
 const flat=h===0&&former.some(v=>v.lane==='through');
 return flat||former.some(v=>abs(v.floor-h)<.031)?q.floor:null;
}
export function byway(p, radius = 0.393, open = p.sluice, gates=p.openRoutes||0, foot=p) {
  if (p.floor < -0.32) return null;
  for (const way of isSpringFoot(foot)?springFlats:promenades) {
    if (way.kiln||gradePlan(way)||!open && way.id === 'Dyke') continue;
    if(way.gate&&!(gates&way.gate))continue;
    const r = way.width / 2 - radius;
    for (let i = 1; i < way.points.length; i++) {
      if (strip(p.x, p.y, way.points[i-1], way.points[i], r)) return way;
    }
  }
  return null;
}
export function district(areas, roads, inside) {
  const rooms = [...streets,...lowerWards].filter((id) => id !== 'Steps').map((id) => areas[id]);
  const paths = lanes.map((i) => roads[i]);
  function road(q, r) {
    return paths.find((link) => {
      const { center, length, width, u, v } = link;
      const dx = q.x - center.x, dy = q.y - center.y;
      const reach = link.id === 0 || link.id === 5 ? 1.16 : 1.65;
      return abs(dx * u + dy * v) < length * 0.5 + reach - r &&
        abs(dy * u - dx * v) < width * 0.5 - r;
    });
  }
  function site(p, radius = 0.01) {
    if(scrollFoot(p))return 'Landscape';
    const town=townFoot(p,radius);
    const crossing=town&&Math.abs(town.floor-(p.floor||0))<.14;
    if(crossing){
      const arrives=townSite(p,radius);
      if(arrives)return arrives;
      if(town.way.guard&&p.x< -9.64||!town.way.guard&&p.y<16.7)return null;
    }
    if (lower(p)) return 'Steps';
    return rooms.find((o) => inside(o, p, radius))?.id ||
      (wharfSurface(p,radius,p.floor||0)||harborSurface(p,radius,p.floor||0)||goodsFoot(p,radius,p.floor||0)?'Docks':station(p,radius)!=null?'Steps':null);
  }
  function support(q, r, foot, room) {
    if(!room&&scrollFoot(foot))return supportInScroll(q,r,foot);
    const h = station(q, r, foot);
    if (h != null) {
      q.floor = h;
      return true;
    }
    const town=!room&&townFoot({...q,groveRoot:foot.groveRoot},r,foot.floor||0);
    if(town){
      if(townBarrier(town,{...q,freight:foot.freight},r))return false;
      q.floor=town.floor;return true;
    }
    if(!room&&foot.groveRoot&&buriedParchment(q,r))return false;
    if (lower(foot) || room === 'Steps') return false;
    const place = rooms.find((o) => inside(o, q, r));
    if(place){
      const level=place.id==='Sounding'?loftLevel(q.y,q.x):0;
      if(abs((foot.floor||0)-level)>.49||seatStops(foot,q,r,place)||receiptStops(foot,q,r,place)||ticketFurnitureStops(foot,q,r,place)||place.explore.some((w)=>hypot(q.x-w.x,q.y-w.y)<r+w.r-.00005))return false;
      q.floor=level;return true;
    }
    const kiln=kilnSupport(q,r,foot.floor||0);
    if(kiln){
      if(kilnObstruction(q,r,kiln.floor)||draftObstruction(q,r,kiln.floor,foot.openRoutes))return false;
      q.floor=kiln.floor;return true;
    }
    const grade=gradeSupport(q,r,foot.floor||0,foot);
    if(grade){q.floor=grade.floor;return true;}
    const walk=wharfSurface(q,r,foot.floor||0,foot.skiff);
    if(walk){if(wharfObstruction(q,r))return false;q.floor=walk.floor;return true;}
    const harbor=harborSurface(q,r,foot.floor||0);
    if(harbor){if(harborBlocked(q,r,harbor.floor))return false;q.floor=harbor.floor;return true;}
    const west=goodsFoot(q,r,foot.floor||0);
    if(west){if(goodsBlocked(q,r,west.floor,foot.westWing))return false;q.floor=west.floor;return true;}
    const inspection=inspectionFoot(q,r,foot.floor||0,foot.sluice);
    if(inspection){q.floor=inspection.floor;return true;}
    const street=!room&&surveyFoot(q,r,foot.floor||0,foot.openRoutes||0,foot);
    if(street){q.floor=street.floor;return true;}
    if(!thresholdFoot(q,r,foot.floor||0)&&(abs(foot.floor||0)>.49||!road(q,r)&&!byway(q,r,foot.sluice,foot.openRoutes||0,foot)))return false;
    q.floor=0;return true;
  }
  return { support, site, road };
}
export function across(s, a, b) {
  if (!aligned(a, b)) return false;
  if (!s.tide || (s.fight?.id || s.id) !== 'Steps') return true;
  const n = Math.ceil(hypot(b.x - a.x, b.y - a.y) / 0.27);
  const foot = { bridge: s.p.bridge, floor: a.floor || 0 };
  for (let i = 1; i < n; i++) {
    const k = i / n;
    const floor = station({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }, 0.045, foot);
    if (floor == null) return false;
    foot.floor = floor;
  }
  return aligned(foot, b);
}

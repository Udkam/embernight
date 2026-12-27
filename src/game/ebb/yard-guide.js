// Bind local journeys to a surveyed surface. A pinned distant letter still
// owns the destination. Only the next walkable turn belongs to the yard.
import {surveyFoot,streetPlan} from '../terrain.js';
import {areas,inside,dist} from '../land.js';
import {streetRoute} from '../street-route.js';
import {islands,crossings,routeTo,finished} from './delta.js';
import {theaterIntent,theaterSpine,theaterTapPath,theaterSeatPath} from './theater-yard.js';
import {fairDoors,freightGate,lineKnot,cargoSlack} from './festival-yard.js';
import {gradeSupport} from '../tide/ground.js';
import {millNote,millShore,millCrest,millAisle} from './mill-tail.js';
import {serviceGate} from './machine-cut.js';
import {porcelainTrip} from './porcelain-trip.js';
import {rookTrip} from './rook-bastion-guide.js';
import {wickTrip} from './wick-trip.js';
import {pressTrip} from './prop-room-trip.js';
import {rinseTrip} from './wick-trough-trip.js';
import {filmTrip} from './reel-warehouse-trip.js';

const room=(id)=>({x:islands[id].x,y:islands[id].y,floor:0});
const asPoint=([x,y])=>({x,y});
const wet=[lineKnot,{x:188.11,y:5.01},{x:187.24,y:2.21},{x:187.53,y:-2.43},
 cargoSlack,{x:187.51,y:-10.36}];
const fromSouth=[[188.22,21.48],[188.67,18.42],[188.91,16.84],[188.74,14.1],[188.16,11.77]].map(asPoint);
const abs=Math.abs;
function indexOf(p,path){
 let i=0,d=Infinity;
 for(const [k,q] of path.entries()){
  const e=dist(p,q);
  if(e<d){d=e;i=k;}
 }
 return i;
}
function toSpine(p,path){
 const k=indexOf(p,path);
 return path.slice(k+(dist(p,path[k])<.43&&k+1<path.length?1:0));
}

function theaterTrip(s,lot,pin){
 const p=s.p,intent=theaterIntent(s);
 if(!intent)return null;
 // A local hint must not steal the task from the bridge a whole deck up.
 if(lot.home!=='Props'&&lot.home!=='Judges')return null;
 let to=pin||intent.id;
 if(!['Props','Judges','Apron'].includes(to)){
  const doors=['Judges','Apron','Props'].map(id=>({id,hops:routeTo(id,to,s).length}));
  const exit=doors.filter(q=>q.hops).sort((a,b)=>a.hops-b.hops)[0];
  to=exit?.id||intent.id;
 }
 const east=to==='Apron',spine=theaterSpine.map(asPoint);
 const trunk=east?spine:spine.slice().reverse();
 const flies=p.x>419.53&&p.x<427.34&&p.y< -31.03&&p.y> -38.81;
 const dock=flies?[...theaterTapPath,...theaterSeatPath.slice(1)].reverse().map(asPoint):null;
 const ridge=crossings.JudgesToProps.silk.points;
 const ramp=east?[]:(to==='Props'?ridge.slice(6):ridge.slice(0,5).reverse()).map(asPoint);
 const lane=flies?[...toSpine(p,dock),...toSpine(dock.at(-1),trunk)]:toSpine(p,trunk);
 const clue=to===intent.id?intent.clue:east?'穿过梁下，向北进戏楼':
  to==='Props'?'沿影池南岸回低门，往南下场':'贴池南岸回低门，往北上判影关';
 return {to,goal:pin||to,clue,path:[...lane,...ramp,room(to)]};
}

function freightTrip(s,lot,pin){
 const {p}=s,active=fairDoors(s),open=!!(p.openRoutes&freightGate);
 const duty=pin==='LongWatch'||pin==='Firetrail';
 // At the normal crossroads keep the public procession routes available.
 // A through shutter becomes a real shortcut only after it opens.
 const atDoor=lot?.gate===freightGate||lot?.omit===freightGate;
 const deck=p.x>186.61&&p.x<190.41&&p.y>=8.91&&p.y<21.87&&
   gradeSupport(p,.035,p.floor)?.lane==='unload';
 if(!atDoor&&!deck)return null;
 if(!active||!open){
  if(!atDoor)return null;
  const south=p.y>3.56,terminal=south?lineKnot:cargoSlack;
  if(!pin&&finished(s,'Firetrail')&&dist(p,terminal)>1.65){
   return {to:south?'Firetrail':'LongWatch',goal:south?'Firetrail':'LongWatch',
     label:'卸灯绳',clue:'货门上闩，朝朱绳轻击',path:[terminal]};
  }
  return null;
 }
 if(!atDoor&&!duty)return null;
 const to=duty?pin:pin==='HourDrum'?'HourDrum':
   pin?'Firetrail':s.id==='LongWatch'?'Firetrail':'LongWatch';
 const track=[...fromSouth,...wet];
 if(to!=='LongWatch')track.reverse();
 const path=to==='HourDrum'?[{x:184.53,y:5.75},{x:182.48,y:4.91},room(to)]:
  toSpine(p,track).concat(room(to));
 return {to,goal:pin||to,clue:'走穿堂 · 往'+islands[to].zh,path};
}
function millTrip(s,pin){
 const {p}=s;
 const note=millNote(s,pin);
 if(!note)return null;
 let {id:to,clue}=note;
 if(pin&&pin!=='Turret'&&pin!=='Winder'){
  const west=routeTo('Turret',pin,s).length,east=routeTo('Winder',pin,s).length;
  if(west&&east&&west!==east)({id:to,clue}=millNote(s,west<east?'Turret':'Winder'));
 }
 const berm=p.x>271.24||p.x>269.23&&p.y>=75.08&&p.y<81.68;
 const open=p.openRoutes&serviceGate;
 const track=[...millShore,...(open&&!berm?millAisle:millCrest).slice(1)];
 const returning=to==='Turret';
 if(returning)track.reverse();
 const north=returning&&!berm&&p.x<271.24&&p.y<75.08;
 const path=north?[[267.32,73.89],[264.41,74.58],[253.01,74.97],[248.34,74.71]].map(asPoint):
  toSpine(p,track.map(asPoint));
 path.push(room(to));
 return {to,goal:pin||to,clue,path};
}
export function yardTrip(s,pin){
 const {p}=s,ward=streetPlan.get(s.id)?.id;
 const drain=rookTrip(s,pin);
 if(drain)return drain;
 if(!ward||s.fight||s.cut||s.death||!s.run||!p)return null;
 if(ward==='porcelain')return porcelainTrip(s,pin);
 if(ward==='theater'){
  const lot=surveyFoot(p,.03,p.floor);
  return lot?.zone.id==='theater'?theaterTrip(s,lot,pin):null;
 }
 if(ward==='festival')return freightTrip(s,surveyFoot(p,.03,p.floor),pin);
 if(ward==='mill'&&p.y>65.9&&!inside(areas.Winder,p,p.r||.377)){
  const lot=surveyFoot(p,.03,p.floor);
  if(lot?.zone.id==='mill'&&lot.home==='Winder')return millTrip(s,pin);
 }
 return null;
}

export function tripGuide(s,trip){
 const {to,goal,path,label,clue}=trip;
 const line=streetRoute(s,path.at(-1),'trip/'+to,path);
 if(!line)return null;
 return {goal,to,label:label||islands[to].zh,local:to===s.id,line,pos:line[0],road:null,clue,surveyed:true};
}

export function approachStreet(s,g){
 if(!g?.line?.length||g.road||g.surveyed||s.fight||s.cut||s.death)return g;
 const p=s.p,ward=streetPlan.get(s.id);
 if(!ward||ward.id==='upper')return g;
 if(ward.id==='film'||ward.id==='theater'){
  const bath=filmTrip(s,g);
  if(bath)return bath;
 }
 if(ward.id==='wick'||ward.id==='theater'){
  const press=pressTrip(s,g);
  if(press)return press;
 }
 if(ward.id==='wick'){
  const trough=rinseTrip(s,g);
  if(trough)return trough;
 }
 if(ward.id==='wick'&&(s.id==='Wick'||s.id==='Tint')){
  const trip=wickTrip(s,g);
  if(trip)return trip;
 }
 // A validated local course supersedes the old centre-to-centre line
 // outside the rooms. Special bridge pilots retain their own routes.
 const lot=surveyFoot(p,.03,p.floor);
 if(!lot||lot.zone.id==='upper'||inside(areas[s.id],p,.04)&&abs(p.floor)<.044)return g;
 const dst=g.line.at(-1);
 if(!Number.isFinite(dst.x+dst.y)||dist(p,dst)>80)return g;
 const line=streetRoute(s,dst,'pre/'+g.to+'/'+g.label,g.line);
 return line?{...g,pos:line[0],line}:null;
}

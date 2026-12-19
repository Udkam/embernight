import {inside,areas,dist} from '../land.js';
import {surveyFoot} from '../terrain.js';
import {kilnSupport} from '../tide/ground.js';
import {porcelainYard,atFire,underPress} from './porcelain-yard.js';
import {islands,routeTo,finished} from './delta.js';
import {coldSignal} from './kiln-way.js';
import {kilnDraftGate,draftLever,kilnReturn} from './kiln-spine.js';
import {kilnPlaces,kilnTrace} from './kiln-trace.js';

const wetSpine=[[373.02,16.39],[373.13,19.37],[373.69,24.91],[373.18,27.81],
 [371.88,30.49],[372.42,35.73],[372.42,39.6]];
const fireSpine=[[395.51,46.62],[395.31,47.91],[395.22,49.93],[395.37,53.33],
 [395.82,56.67],[398.85,59.87],[399.42,63.57],[399.42,67.57]];
const rearMill=[[364.63,15.06],[364.78,9.69],[366.41,6.92],[372.31,5.15],
 [378.33,6.48],[380.57,9.68],[380.17,15.04]];
const rearFire=[[405.61,17.67],[410.91,12.89],[415.44,11.74],[418.83,11.27],
 [425.8,12.31],[431.93,16.47],[431.93,24.74],[429.25,28.43]];
const westRooms=['Silt','Spin','Biscuit'];
const point=([x,y])=>({x,y});
const coldDescent=kilnReturn.slice(0,-1).toReversed().map(({x,y})=>[x,y])
 .concat([[395.55,46.52],[395.49,47.16]]);
function along(p,line,reverse){
 const path=(reverse?line.toReversed():line).map(point);
 let best=0;
 for(let i=1;i<path.length;i++)if(dist(p,path[i])<dist(p,path[best]))best=i;
 if(dist(p,path[best])<.68)best++;
 return path.slice(best);
}

function pressureTrip(s,on){
 const {id,p}=s;
 if(!on||!s.tide?.arc)return null;
 if(!(p.openRoutes&kilnDraftGate)&&coldSignal(s,true)&&
    (!s.tide.arc.coldEarBowl||!finished(s,'Flue'))){
  return {to:id,goal:id,label:'歪耳碗',clue:'冷窑架上 · 翻看歪耳碗',
   path:[{x:395.49,y:47.16}]};
 }
 if(!finished(s,'Flue'))return null;
 if(!(p.openRoutes&kilnDraftGate)&&p.x>393.79&&p.x<403.59&&p.y>43.81){
  const path=[[399.44,44.33],[399.51,40.65],[401.9,40.36],[412.2,39.14]].map(point);
  return {to:'Flue',goal:'Flue',label:'牛尾炉',clue:'闸还关着，先回牛尾炉再登窑脊转轮',path};
 }
 if(!(p.openRoutes&kilnDraftGate)&&s.tide.arc.kilnDraftAt!=null&&dist(p,draftLever)<2.39)
  return {to:id,goal:id,label:'正在泄压',clue:'闸门正在打开，稍等再下窑坡',path:[draftLever]};
 if(s.tide.arc.kilnDraftAt==null&&p.floor>.45&&p.y>50.5&&p.y<57.01&&p.x>415.97&&
   on.slug==='FlueToVitrify'){
  const path=p.x>425.44?[{x:424.85,y:54.99},draftLever]:[draftLever];
  const clue=dist(p,draftLever)<1.59?'转轮松闸，打开退火坡':
    p.x<418.96?'往东转泄压轮，打开退火坡':'窑脊向西，转泄压轮开退火坡';
  return {to:id,goal:id,label:'窑尾泄压轮',clue,path};
 }
 if(!(p.openRoutes&kilnDraftGate))return null;
 if(on.lane==='draft'||on.lane==='cold'&&p.x>397.94){
  if(id==='Flue'||id==='Biscuit'){
   const path=along(p,coldDescent,false);
   if(!path.length)path.push(point(coldDescent.at(-1)));
   return {to:id,goal:id,label:'歪耳碗',clue:'闸开了，沿泄压槽向西下冷窑',path};
  }
  if(id==='Shardgate'||id==='Vitrify'){
   const path=along(p,coldDescent,true);
   path.push(...[[429.64,54.62],[432.59,59.75],[436.049,65.533]].map(point));
   return {to:'Vitrify',goal:'Vitrify',clue:'沿泄压槽向东攀窑脊，去流釉庭',path};
  }
 }
 return null;
}

// The address in a save remains the last visited room. The next turn
// depends on the bank where the courier actually stands. An explicit
// pin, including a letter in another ward, owns the final destination.
export function porcelainTrip(s,pin){
 const {p,id}=s;
 if(!p||s.fight||s.cut||s.death||!porcelainYard.rooms.includes(id))return null;
 if(!pin&&id==='Flue'&&finished(s,'Flue')&&!kilnTrace(s)&&dist(p,kilnPlaces.grate)<8.73){
  const close=dist(p,kilnPlaces.grate)<1.62;
  const clue=close?'冷炉沿 · 拾起半只碗':p.y<24.86?'退出炉口，往南拾起半只碗':'去冷炉沿拾起半只碗';
  return {to:id,goal:id,label:'冷炉沿的半只碗',clue,path:[kilnPlaces.grate]};
 }
 if(inside(areas[id],p,.04))return null;
 const lot=surveyFoot(p,.03,p.floor,p.openRoutes);
 const on=kilnSupport(p,.04,p.floor);
 if(!pin&&!lot){
  const vent=pressureTrip(s,on);
  if(vent)return vent;
 }
 const fromSouth=['Shardgate','Vitrify'].includes(id)&&!!(p.openRoutes&kilnDraftGate);
 const onCold=(fromSouth||!!(p.openRoutes&kilnDraftGate)&&coldSignal(s))&&
  p.x>=393.81&&p.x<398.1&&p.y>45.18&&p.y<49&&on;
 const lowLip=fromSouth&&p.x>397.3&&p.x<401.1&&p.y>=61.12&&p.y<64.56;
 if(!onCold&&lot?.zone!==porcelainYard)return null;
 let via=pin;
 if(pin&&!porcelainYard.rooms.includes(pin)){
  const route=routeTo(id,pin,s);
  if(!route.length)return null;
  const door=route.findIndex(q=>!porcelainYard.rooms.includes(q.to));
  via=door>0?route[door-1].to:id;
  if(!porcelainYard.rooms.includes(via))return null;
 }
 const tour=(to,clue,path=[])=>{
  const o=islands[to];
  return {to,goal:pin||to,clue,path:[...path,{x:o.x,y:o.y,floor:0}]};
 };
 if(lot?.gate===kilnDraftGate||onCold||lowLip){
  if(!pin&&coldSignal(s)){
   const action=s.tide.arc.coldEarBowl?'再看歪耳碗':'翻看歪耳碗';
   return {to:id,goal:id,label:'歪耳碗',clue:'退火坡下 · '+action,path:[{x:395.49,y:47.16}]};
  }
  const north=via?!['Shardgate','Vitrify'].includes(via):fromSouth;
  const path=along(p,fireSpine,north);
  if(north){
   if(via&&westRooms.includes(via)){
    path.push(...[[392.13,47.68],[389.58,49.32],[386.88,47.96],[386.51,44.65]].map(point));
    return tour('Biscuit','沿退火坡下冷窑，向西回素烧间',path);
   }
   path.push(...[[399.44,44.33],[399.51,40.65],[405.74,39.88]].map(point));
   return tour('Flue','沿退火坡下冷窑，往北回牛尾炉',path);
  }
  return tour('Shardgate','退火坡已开 · 往南上金缮阶',path);
 }
 // The dedicated route providers retain the vaulted approach, the wheel
 // and the high crown, including the existing locked-door directions.
 if(on)return null;
 if(lot.slope){
  const south=via?['Biscuit','Shardgate','Vitrify'].includes(via):id!=='Biscuit';
  const path=along(p,wetSpine,!south);
  if(south)return tour('Biscuit','沿六趾泥印往南，穿两池到素烧间',path);
  const west=via==='Silt';
  return tour(west?'Silt':'Spin',west?'从泥脊上岸，向西回淘泥沟':'从泥脊上岸，向东进拉坯房',path);
 }
 if(p.y<13.73&&p.x>362&&p.x<382){
  if(underPress(p)){
   const exit=[{x:372.45,y:14.32}];
   if(via==='Silt')return tour('Silt','从磨盘下向南退，往西回淘泥沟',exit);
   if(via&&!['Biscuit','Shardgate','Vitrify'].includes(via))
    return tour('Spin','离开磨盘，向东进拉坯房',exit);
   return tour('Biscuit','从磨盘下往南，循脚印穿沉浆池',exit.concat(wetSpine.map(point)));
  }
  const west=via?['Silt','Biscuit'].includes(via):id==='Spin';
  return tour(west?'Silt':'Spin',west?'绕磨盘背面，向西回淘泥沟':'绕磨盘背面，向东进拉坯房',
   along(p,rearMill,west));
 }
 if(p.y<24.86&&p.x>404.84&&p.x<434.45){
  if(atFire(p)){
   const exit=p.x>418.11&&p.x<424.31?[{x:421.12,y:24.47}]:[{x:p.x,y:24.47}];
   if(via&&westRooms.includes(via))return tour('Spin','退出炉口，向西回拉坯房',
    exit.concat([{x:404.22,y:25.6},{x:400.13,y:22.35}]));
   return tour('Flue','从炉口往南，回牛尾炉',exit);
  }
  const west=via?westRooms.includes(via):id==='Flue';
  return tour(west?'Spin':'Flue',west?'沿窑背向西，回拉坯房':'绕到窑背东口，往南下牛尾炉',
   along(p,rearFire,west));
 }
 if(lot.home!=='Shardgate')return null;
 if(via==='Flue'&&p.openRoutes&kilnDraftGate&&p.x<414){
  return tour('Flue','找退火坡，沿冷窑回牛尾炉',[{x:399.42,y:63.57},
   ...fireSpine.slice(0,-2).toReversed().map(point),{x:399.44,y:44.33},{x:399.51,y:40.65}]);
 }
 if(via&&westRooms.includes(via)||!via&&p.x<389&&id!=='Biscuit')
  return tour('Biscuit','沿出窑汀向西北，回素烧间');
 if(via==='Vitrify'||via==='Flue'||!via&&p.x>413&&id!=='Vitrify')
  return tour('Vitrify','沿出窑汀向东，进流釉庭');
 return tour('Shardgate',p.x>412?'沿出窑汀向西，回金缮阶':'绕过退火槽，往南进金缮阶');
}

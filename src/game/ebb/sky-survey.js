import {direction,dist,nearestSafe,local} from '../land.js';
import {roadAllowed,crossings,finished} from './delta.js';
import {gradeProfile} from './graded-path.js';
import {bankExit} from './bank-layout.js';

// The ordinary Sight–Arcade bridge and this bent, surveyed branch share the
// same destination. The observation is on the latter's real support only.
export const skyWay='UnlitConstellation';
export const skySites=Object.freeze(['Sight','Arcade']);
export const skyBridge=crossings[skyWay];
const [a,b,c]=skyBridge.points.map(([x,y])=>({x,y}));
const turn=direction(b,c);
export const skyMarker={x:b.x+.52*Math.cos(turn),y:b.y+.52*Math.sin(turn)};
export const skyVane={x:b.x+.36*Math.cos(turn)-1.02*Math.sin(turn),y:b.y+.36*Math.sin(turn)+1.02*Math.cos(turn),a:turn};
export const skyEntry=Object.freeze({x:a.x,y:a.y,a:direction(a,b)});
export const oldMirror=()=>nearestSafe('Sight',local('Sight',bankExit.lens),.68);
export const skyDone=s=>!!s.tide?.chronicle?.starSurvey;
export const skyOpen=s=>roadAllowed(s,skyBridge);
export const glowStep=s=>skyOpen(s)?2:s.tide?.arc?.openedBanks?.includes('Sight')&&finished(s,'Sight')?1:0;
export const skyTitle='折镜刻度';
export const skyLesson='薄铜片背面有一格空着。照得见半座钟，也照得见还没有被写入潮籍的船。那格不是缺笔，是给一条活路留的位置。';
export function skySignal(s,far=false){
 if(!skySites.includes(s.id)||s.fight||s.cut||s.panel||s.death||s.countdown||!s.tide?.chronicle||
    !skyOpen(s)||dist(s.p,skyMarker)>(far?6.85:1.49))return null;
 if(skyBridge.observatory){
  const floor=gradeProfile(skyBridge.observatory,s.p.x,s.p.y);
  if(floor.edge<.03||Math.abs((s.p.floor||0)-floor.floor)>.19)return null;
 }
 return {id:'starSurvey',name:skyTitle,action:skyDone(s)?'重读':'翻看留白',pos:skyMarker};
}
export function readStars(s){
 if(!skySignal(s)||skyDone(s))return false;
 s.tide.chronicle.starSurvey=true;
 return true;
}
export function validSky(s){
 const v=s.tide.chronicle?.starSurvey;
 return v==null||v===true&&s.seen.Sight===true&&skyOpen(s);
}

import {islands,finished} from './delta.js';
import {flueBowlRest,flueBowlReleased} from './flue-floor.js';
import {dist} from '../land.js';

export const fittingProp=Object.freeze([6.016,3.716]);
const dock=(id,x,y)=>Object.freeze({x:islands[id].x+x,y:islands[id].y+y});
const grate=dock('Flue',flueBowlRest.x,flueBowlRest.y);
const bench=dock('Shardgate',...fittingProp);
const reach=dock('Shardgate',6.511,5.172);
export const kilnPlaces=Object.freeze({grate,bench,reach});
export const kilnTrace=s=>s.tide?.arc?.kilnTrace??null;
export function flueBowlOnGrate(s,frame){
 if(kilnTrace(s))return false;
 if(s.id==='Flue'&&frame?.flueAct)return flueBowlReleased(frame.flueAct);
 if(s.id==='Flue'&&s.fight)return s.fight.key==='undertowFlue'&&s.heard?.flueArrival===true;
 return finished(s,'Flue');
}

export const kilnTraceLine=s=>kilnTrace(s)==='fitted'
 ?'同一只碗在金缮阶合上，最小的缺口留着舀汤。水盘先洗，金扣合缝，最后压朱色的印。'
 :'你在牛尾炉拾起一片青边的瓷。碗底一排指印沿裂口断了；金缮阶还有半边。';
export function validKilnTrace(s){
 const k=kilnTrace(s),show=s.cut?.name==='kilnJoin';
 if(show&&(k!=='fitted'||!s.heard?.kilnJoin||s.id!=='Shardgate'||dist(s.p,reach)>1.611))return false;
 return k==null||s.seen.Flue&&finished(s,'Flue')&&
  (k==='carried'||k==='fitted'&&s.seen.Shardgate&&finished(s,'Shardgate'));
}
export function kilnTraceSignal(s,far=false){
 if(!s.tide?.arc||s.fight||s.cut||s.panel||s.death||s.countdown||s.retry)return null;
 const k=kilnTrace(s);
 if(s.id==='Flue'&&!k&&finished(s,'Flue')&&dist(s.p,grate)<(far?6.4:1.62))
   return {id:'kilnShard',name:'冷炉沿的半只碗',action:'拾起瓷片',pos:grate};
 if(s.id==='Shardgate'&&k&&finished(s,'Shardgate')&&dist(s.p,reach)<(far?5.7:1.53))
   return {id:'kilnSeam',name:'金缮托架',action:k==='fitted'?'细看碗底':'合上缺片',pos:reach};
 return null;
}
export function fitKilnTrace(s,item){
 if(kilnTraceSignal(s)?.id!==item)return null;
 const a=s.tide.arc;
 if(item==='kilnShard'){a.kilnTrace='carried';return 'carried';}
 if(a.kilnTrace==='carried'){a.kilnTrace='fitted';return 'fitted';}
 return 'read';
}

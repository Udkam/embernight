// Chapter II assembles the lantern trail from causes the player actually
// made above. It can recommend a route, but it never owns a gate or a reward.
import {heart,islands,routeTo} from './delta.js';
import {routeStatus} from './spurs.js';
import {canFerry,ferrySlip} from './ferry.js';
import {activeChronicle} from '../tide/chronicle.js';
import {dist,direction} from '../land.js';
import {basinWitnesses,basinWitnessSpot} from './basin-witness-layout.js';

const choices={
 turn:{help:'循印短线',route:'seals',line:'你让船转了过去，两张票找得到主人。碗下却另有六个名字，没有一张能过水。',
   cap:'孩子把空碗反扣在桌上。两张真票已经兑了，碗下这六张却少了名字。'},
 reply:{help:'沿灯回邮',route:'letters',line:'你答过桥腹的铜管。下城没有驿站了，但回声还能把一封信送到对岸。',
   cap:'你在桥下回过第三声。碗底传来的不是回音，是另一个人请你接一声。'},
 rush:{help:'循印短线',route:'seals',line:'你先踏直桥赶到早市，看见锅还热、人却不在。下去找活人，不是去捡六枚印。',
   cap:'你先到了早市。锅没凉，摊边多出来的那张凳子，却一直没人坐。'}
};
const from=s=>choices[s.tide?.chronicle?.under?.route||s.tide?.route]||choices.rush;
export const basinNote=Object.freeze({x:324.873,y:4.248});
export const underLedger=s=>s.tide?.chronicle?.under;
export const underStory=s=>from(s);
export const basinWitness=s=>{
 const q=underLedger(s),v=q&&basinWitnesses[q.route];
 return v?{...v,key:q.route,read:q.witness===q.route,pos:basinWitnessSpot}:null;
};
export function basinWitnessSignal(s,far=false){
 const z=basinWitness(s);
 if(!z||s.id!==heart||s.fight||s.cut||s.panel||s.death||s.countdown||dist(s.p,z.pos)>(far?5.35:1.412))return null;
 return {id:'basinWitness',name:z.name,action:z.read?'重读':'细看物证',pos:z.pos};
}
export function readBasinWitness(s){
 const z=basinWitnessSignal(s),q=underLedger(s);
 if(!z||q.witness)return false;
 q.witness=q.route;return true;
}
export function enterUnder(s){
 if(s.id!==heart||!activeChronicle(s)||!s.tide.arc?.chapter)return false;
 const c=s.tide.chronicle;
 if(c.under)return false;
 c.under={route:s.tide.route||'rush',at:s.now,rubbed:false,first:null,echo:null};
 return true;
}
export function underArrive(s){
 const q=underLedger(s),o=islands[s.id];
 if(!q||q.first||!o||o.book<0||o.slot!==0||o.outer||s.id===heart)return false;
 q.first=s.id;
 return true;
}
export function basinSignal(s,far=false){
 const q=underLedger(s);
 if(!q||s.id!==heart||s.fight||s.cut||s.death||s.panel?.type==='retry'||
    dist(s.p,basinNote)>(far?9.3:1.275))return null;
 if(!q.rubbed)return {id:'basinNote',name:'碗沿的真水线',action:'拓下缺口',pos:basinNote};
 if(!q.echo&&s.tide.arc.readings.length)return {id:'basinEcho',name:'还一张纸笺',action:'给阿釜回声',pos:basinNote};
 return null;
}
export function underPath(s){
 if(s.id!==heart||s.fight||s.cut||s.tide.arc?.epilogue)return null;
 const q=underLedger(s);
 if(!q)return null;
 const goal=routeStatus(s);
 if(!goal)return null;
 const boat=goal.via==='fold'&&canFerry(s,goal.id)?ferrySlip(goal.id):null;
 if(boat)return {aim:boat.berth,angle:boat.angle,id:boat.bridge,goal:goal.id,via:'fold'};
 const r=routeTo(heart,goal.id,s)[0];
 if(!r||r.path.points.length<2)return null;
 const [[x,y],[u,v]]=r.path.points;
 const edge={x,y},end={x:u,y:v};
 return {aim:edge,angle:direction(edge,end),id:r.to,goal:goal.id,via:'foot'};
}
export function validUnder(s){
 const q=underLedger(s),a=s.tide?.arc;
 return !q||s.seen[heart]&&a?.chapter&&Object.hasOwn(choices,q.route)&&
   (q.route!=='turn'||s.tide.turns>0)&&(q.route!=='reply'||s.tide.signal)&&
   (q.witness==null||q.witness===q.route)&&
   Number.isFinite(q.at)&&q.at>=0&&q.at<=s.now+.001&&typeof q.rubbed==='boolean'&&
   (!q.first||islands[q.first]?.slot===0&&s.seen[q.first]&&!islands[q.first].outer)&&
   (!q.echo||q.rubbed&&a.readings.includes(q.echo)&&!!islands[q.echo]);
}

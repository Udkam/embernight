import {areas,dist,direction,local} from '../land.js';
import {creeks,finished} from './delta.js';
import {docketChoice,docketBench} from './docket.js';
import {paperHomeRoom,paperRack,paperRoutes} from './paper-home-layout.js';

export const paperLand=s=>s.tide?.chronicle?.paperHome;
export const paperInvite=s=>s.tide?.chronicle?.paperInvite;
export function paperInviteSignal(s,far=false){
 if(s.id!=='Registry'||!docketChoice(s)||paperInvite(s)||s.fight||s.cut||s.death||s.panel||
    dist(s.p,docketBench)>(far?6.81:1.433))return null;
 return {id:'paperInvite',name:'笔架后的月门',action:'带纸去藏名檐',pos:docketBench};
}
export function preparePaper(s){
 if(!paperInviteSignal(s)||!finished(s,'Registry'))return false;
 s.tide.chronicle.paperInvite=docketChoice(s);return true;
}
export const paperAt=()=>local(paperHomeRoom,[paperRack.x,paperRack.y]);
export function paperRelay(s){
 return paperRoutes[paperInvite(s)]||null;
}
export function paperHomeSignal(s,far=false){
 if(s.id!==paperHomeRoom||s.fight||s.cut||s.panel||s.death||!paperRelay(s))return null;
 const q=paperAt(),signed=paperLand(s);
 if(dist(s.p,q)>(far?9.3:1.413))return null;
 return {id:'paperRelay',name:signed?'就放在这里':'藏名檐的折纸木夹',action:signed?'重读':'安放原纸或副页',pos:q};
}
export function placePaper(s){
 const q=paperRelay(s),k=docketChoice(s);
 if(!q||s.id!==paperHomeRoom||s.fight||s.cut||s.death||!finished(s,'Registry')||
    dist(s.p,paperAt())>1.545||paperLand(s))return false;
 s.tide.chronicle.paperHome=k;
 return true;
}
export function paperRoute(s){
 const k=paperLand(s),q=paperRoutes[k];
 if(!q)return null;
 const r=creeks[paperHomeRoom].find(x=>x.to===q.to);
 if(!r?.path.points.length)return null;
 const [a,b]=r.path.points;
 const pos={x:a[0],y:a[1]},far={x:b[0],y:b[1]};
 return {...q,angle:direction(pos,far),pos,way:r.path.slug};
}
export function validPaperHome(s){
 const q=paperLand(s),invited=paperInvite(s);
 if(invited!=null&&(!Object.hasOwn(paperRoutes,invited)||docketChoice(s)!==invited||!s.tide.chronicle?.modern||!finished(s,'Registry')))return false;
 return !q||Object.hasOwn(paperRoutes,q)&&s.seen[paperHomeRoom]===true&&invited===q;
}
export function paperAside(s){
 if(s.id!==paperHomeRoom||!paperRelay(s))return null;
 return paperLand(s)?'沿灯去'+areas[paperRoute(s).to].zh:'沿短檐找到木夹，把纸留在实地。';
}

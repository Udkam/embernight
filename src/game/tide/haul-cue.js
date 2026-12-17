// A winch tells the line it will actually pull, not an escape arrow.
// Width, slack, wall clipping and lock all come from the damage query.
import {ahead,areas,clamp,PI,sin,cos} from '../land.js';
import {cable,haulLimits} from './foes.js';
import {splitLive} from './first-fork.js';

export const groveSnagPost=areas.Grove.walls.find(w=>w.type==='stump');
export const groveWinch=s=>splitLive(s)&&s.fight?.key==='tow'&&s.id==='Grove';
export function cableRead(s,e,a=e?.attack){
 if(!groveWinch(s)||!e?.hp||a?.id!=='moor'||!a.locked||
    (a.stage!=='wind'&&a.stage!=='live'))return null;
 const c=cable(e,a,s.id),o=a.origin,heading=a.a;
 const {slack,half}=haulLimits;
 if(c.post)return {state:'snag',o,to:c.to,heading,wall:c.post.type,rail:[]};
 const near=Math.sqrt(slack*slack-half*half),length=c.length,rail=[];
 if(length+half<=slack)return {state:'slack',o,to:c.to,heading,rail};
 const at=(forward,lateral)=>ahead(ahead(o,heading,forward),heading+PI*.5,lateral);
 if(length>near)for(const side of [-1,1])rail.push([at(near,side*half),at(length,side*half)]);
 // Even if someone stepped close just before the lock, the rounded tip can
 // still tag a late retreat. Trim the tip and the slack cut by the real radii.
 const edge=length>=near?PI*.5:Math.acos(clamp((slack*slack-length*length-half*half)/(2*length*half)));
 const cut=Math.atan2(half*sin(edge),length>=near?near:length+half*cos(edge));
 const arc=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(2*j/n-1));
 const tip=arc(10,u=>at(length+half*cos(u*edge),half*sin(u*edge)));
 const gap=arc(6,u=>ahead(o,heading+u*cut,slack));
 return {state:'lane',o,to:c.to,heading,rail,tip,gap,half,slack};
}

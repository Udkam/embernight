// Keelbone's second crew has one coordinated charge, never a parallel hitbox.
// The common Otter lunge owns the preview, collision, damage and recovery.
import {ahead,clear,direction,dist,lineFree,local,PI} from '../land.js';
export const keelKey='undertowKeelbone', keelMove='slideOtter';
const crew=s=>s.enemies.filter(e=>e.model==='CaseCrab'&&e.hp);
const steady=e=>!e.gather&&!e.stun&&!e.stagger&&!e.air;
const working=s=>s.fight?.keelHaul&&s.fight.index===1&&!s.fight.waiting;
export function haulWitness(s){
 if(!working(s))return null;
 const otter=s.enemies.find(e=>e.hp&&e.model==='Otter'&&e.attack?.keel===true);
 return otter?{otter,braces:crew(s)}:null;
}
// Read settled positions sampled by the existing combat clock (not keys).
// Footwork keeps the crew in its ordinary independent pressure pattern.
const middle=local('Keelbone');
export function stillKeel(s){
 if(dist(s.p,middle)>2.67)return false;
 const row=s.fight.footmarks?.slice(-4);
 return row?.length===4&&row.every(q=>dist(q,s.p)<.36);
}
export function dropKeel(job){
 if(!job||job.otter.attack.stage!=='wind'||job.otter.attack.left<=.235)return false;
 job.otter.attack=null;job.otter.windCD=Math.max(job.otter.windCD,.713);
 for(const e of job.braces)e.windCD=Math.max(e.windCD,.645);
 return true;
}
export const breakKeel=(s,crab)=>crab.model==='CaseCrab'&&dropKeel(haulWitness(s));
export function haulPlan(s){
 const b=s.fight;
 if(!working(s)||b.keelHaul!==1||b.clock<.91||b.clock>2.31||!stillKeel(s))return null;
 const otter=s.enemies.find(e=>e.hp&&e.model==='Otter'),braces=crew(s),{p,id}=s;
 if(!otter||braces.length!==2||![otter,...braces].every(e=>steady(e)&&!e.attack))return null;
 const d=dist(otter,p),a=direction(otter,p);
 if(d<2.05||d>6.12||!lineFree(id,otter,p,.57))return null;
 if(!braces.every(e=>dist(e,otter)<9.35&&dist(e,p)<8.1&&lineFree(id,e,otter,.19)))return null;
 const sides=[1,-1].map(k=>ahead(p,a+k*PI*.5,1.74));
 if(!sides.some(q=>clear(q,p.r,id)&&lineFree(id,p,q,p.r)))return null;
 return {otter,braces,a};
}
export function validKeel(s){
 if(!Array.isArray(s.enemies))return false;
 const b=s.fight,marks=s.enemies.filter(e=>e.hp&&e.attack?.keel!=null);
 if(b?.keelHaul==null)return !marks.length;
 if(s.id!=='Keelbone'||b.key!==keelKey||![1,2].includes(b.keelHaul)||marks.length>1)return false;
 return !marks.length||b.index===1&&b.keelHaul===2&&marks.every(e=>e.model==='Otter'&&e.attack.id===keelMove&&e.attack.locked&&e.attack.keel===true);
}

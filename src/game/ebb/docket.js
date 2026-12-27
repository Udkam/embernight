// The red stamp never fills the same slot as the player's measured reply.
import {local,nearestSafe,dist,clear,ahead,copy,direction,PI,cos,sin} from '../land.js';
import {finished} from './delta.js';
import {drawStroke} from './strokes.js';
import {isPressTrial,validPressTrial} from './spring-press-trial.js';

export const docketKey='undertowRegistry';
export const docketRoom='Registry';
export const docketBench=Object.freeze(local(docketRoom,[-7,-3.32]));
const slit=.728;
export function useDocket(s){
 return s.fight?.registryRules===true&&(s.fight.key===docketKey||isPressTrial(s));
}
export function docketTouch(z,x,y,pad=0){
 const r=z.r+pad;
 return Math.abs(x)<=r&&Math.abs(y)<=r&&Math.abs(x)>z.docketGap-pad;
}
export function pairDocket(s,e,phase,n){
 const p=s.p,near=nearestSafe(s.id,copy(p),1.153),a=direction(e,p);
 const fields=[];
 for(let j=0;j<(phase?2:1);j++){
   const bias=j?PI*.5:0;
   const base=j?nearestSafe(s.id,ahead(near,a+(n%2?PI*.5:-PI*.5),2.489),1.387):near;
   for(const twist of [0,.419,-.419,PI*.5,PI*.83]){
     const t=a+bias+twist,r=phase?2.731:2.644;
     const where=nearestSafe(s.id,ahead(base,t,1.294),.544);
     const signed=(base.x-where.x)*cos(t)+(base.y-where.y)*sin(t);
     if(Math.abs(signed)<slit+.19||Math.abs(signed)>r-.229||!clear(where,.53,s.id)||
        ![-1,1].every(sign=>clear(ahead(where,t+PI/2,sign*(r-.31)),.412,s.id)))continue;
     const rank=fields.length;
     const z=drawStroke(s,e,'seal',where,r,1.287+rank*1.109,.198,phase?19:17,
       {shape:'box',a:t,docketGap:slit,docketTurn:rank});
     if(z){
       if(fields[0])z.veiled=fields[0].life+.034;
       fields.push(z);
     }
     break;
   }
 }
 return fields;
}
export function usedSlit(s,z,before){
 const p=s.p;
 if(z.docketGap==null||z.rested||z.cut||z.paperSafe||before>=z.wind||z.t<z.wind||
   p.dodge||p.stun||p.blink>.204)return false;
 const dx=p.x-z.x,dy=p.y-z.y,x=dx*cos(z.a)+dy*sin(z.a),y=dy*cos(z.a)-dx*sin(z.a);
 return Math.abs(x)<z.docketGap-p.r*.226&&Math.abs(y)<z.r-.23;
}
export function docketHint(s){
 if(!useDocket(s)||s.fight.waiting)return null;
 const next=s.fight.strokes?.filter(z=>z.docketGap!=null&&!z.cut&&z.t>=(z.veiled||0)&&z.t<z.wind)
   .sort((a,b)=>(a.wind-a.t)-(b.wind-b.t))[0];
 if(!next)return null;
 return next.docketTurn===1?'第二印转向。白槽随新印走，不在原处。':'白槽能站，朱面会落。绕出印外也能过。';
}
export const docketChoice=s=>s.tide?.chronicle?.docket;
export function docketMemo(s){
 const q=docketChoice(s);
 return q==='archive'?'你把那一字记上去，原纸留在印台旁。':q==='return'?'纸还给家人。登记簿留着一个没有填满的空格。':null;
}
export function docketSignal(s){
 if(s.id!==docketRoom||!s.tide.chronicle?.modern||!finished(s,docketRoom)||docketChoice(s)||
    s.fight||s.cut||s.panel||dist(s.p,docketBench)>1.391)return null;
 return {id:'docketProof',name:'被划掉的收据',action:'看看背面',pos:docketBench};
}
export function setDocket(s,choice){
 if(s.id!==docketRoom||!s.tide.chronicle?.modern||!finished(s,docketRoom)||docketChoice(s)||
    s.fight||s.cut||dist(s.p,docketBench)>1.551||!['archive','return'].includes(choice))return false;
 s.tide.chronicle.docket=choice;return true;
}
export function validDocket(s){
 const b=s.fight,row=docketChoice(s);
 if(row!=null&&(!['archive','return'].includes(row)||!s.tide.chronicle?.modern||!s.seen[docketRoom]||!finished(s,docketRoom)))return false;
 if(!b)return true;
 if(!validPressTrial(s)||b.registryRules!=null&&(s.id!==docketRoom||!useDocket(s)))return false;
 return (b.strokes||[]).every(z=>z.docketGap==null||useDocket(s)&&z.kind==='seal'&&z.shape==='box'&&
   z.docketGap===slit&&[0,1].includes(z.docketTurn)&&[2.644,2.731].includes(z.r)&&
   (z.docketTurn!==1||z.veiled>0&&z.veiled+.563<z.wind)&&
   Number.isFinite(z.x)&&Number.isFinite(z.y)&&dist(z,local(docketRoom))<18.1);
}

// Six letters, each addressed to either end of a ferry line. No spare
// currency: changing an address really moves a seal from one child to another.
import {books,ribbons,heart,last,islands,emblems,finished} from './delta.js';

export const addressee=(k,side)=>(k+side)%books.length;
export const canPost=(s,k)=>{
  const route=ribbons[k];
  return !!route&&finished(s,route.rows[1][0])&&finished(s,route.rows[2][0])&&
    s.tide.arc.readings.includes(route.rows[2][0]);
};
export function delivered(a,n){
  const left=(n+books.length-1)%books.length;
  return Number(a.posts?.[ribbons[n].id]===0)+Number(a.posts?.[ribbons[left].id]===1);
}
export function envelopes(a){
  return books.map((_,i)=>delivered(a,i));
}
export const complete=a=>envelopes(a).every(n=>n===1);
export function invite(s){
  return complete(s.tide.arc)&&emblems(s).length===6&&s.tide.arc.secrets.length===6&&finished(s,last);
}
export function redirect(s,k,side){
  if(!canPost(s,k)||(side!==0&&side!==1))return false;
  const a=s.tide.arc,id=ribbons[k].id;
  if(a.posts[id]!==side){a.posts[id]=side;a.chorus=null;}
  return true;
}
export const stampCount=a=>Object.keys(a.posts||{}).length;
export const handed=a=>a.posts?.[ribbons[0].id]===1?1:-1;
export const chorusOrder=a=>books.map((_,i)=>(i*handed(a)+6)%6);
export function bells(s){
  const a=s.tide?.arc;
  if(!a||s.id!==heart||a.chorus==null)return [];
  return chorusOrder(a).map((n,i)=>{
    const theta=n*Math.PI/3-Math.PI/2,room=islands[heart];
    return {x:room.x+6.17*Math.cos(theta),y:room.y+6.17*Math.sin(theta),
      i,n,name:books[n].scion,done:i<a.chorus,now:i===a.chorus};
  });
}
export function validDelivery(s){
  const a=s.tide.arc,g=a.posts===undefined?{}:a.posts;
  if(!g||typeof g!=='object'||Array.isArray(g)||Object.keys(g).length>6)return false;
  for(const [key,v] of Object.entries(g)){
    const i=ribbons.findIndex(row=>row.id===key);
    if(i<0||!canPost(s,i)||v!==0&&v!==1)return false;
  }
  if(a.chorus!=null&&(!Number.isInteger(a.chorus)||a.chorus<0||a.chorus>5||!invite(s)))return false;
  if(a.home!=null&&(![-1,1].includes(a.home)||!finished(s,last)||a.secrets.length!==6||
     emblems(s).length!==6||stampCount(a)!==6||!a.decisions.includes('home')))return false;
  return !a.decisions?.includes('home')||!!a.home;
}


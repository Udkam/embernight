// A trail is the position the body really walked. The lure is a paid cast,
// never a clone of attack input or a random placement behind the player.
export const huntRoom='ReedWeir';
export const huntBoss='SiltWarden';
export const huntEntry='WharfTrestle';
export const huntAt=[258,187];
export const huntFloor=[[-20.6,-8.1],[-16,-12.2],[15.7,-12.2],[20.6,-8.3],[20.6,8.3],[15.7,12.2],[-16,12.2],[-20.6,8.1]];
export const reeds=[[-9.8,-5.6],[5.4,-6.1],[11.2,5.3],[-6.7,4.9]];
export const huntMark=(x,y)=>({x,y});
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const spot=q=>q&&Number.isFinite(q.x)&&Number.isFinite(q.y);
export const newHunt=(clock=0)=>({trail:[],at:clock,to:0,hidden:false,until:clock+3.1,cast:null,open:null,n:0});
export function huntMotion(q,now,e){
 if(!q.hidden||now<q.at)return;
 const last=q.trail.at(-1);
 if(last&&gap(last,e)<.43)return;
 q.at=now+.137;q.trail.push({...huntMark(e.x,e.y),at:now});
 if(q.trail.length>16)q.trail.shift();
}
export function leaveLure(q,now,p){
 if(!q?.hidden||q.cast)return false;
 q.cast={...huntMark(p.x,p.y),until:now+2.21};
 return true;
}
export function huntAnswer(q,now,e,p,visible){
 if(!q.hidden)return null;
 if(q.cast&&q.cast.until<=now)q.cast=null;
 if(q.cast&&gap(q.cast,e)<1.4&&visible(e,q.cast))return 'lure';
 const last=q.trail.at(-1);
 if(!q.cast&&now>=q.until-2.87&&q.trail.length>=2&&last&&now-last.at<.49&&gap(last,p)<2.17&&gap(e,p)<2.47&&visible(e,p))return 'track';
 if(now>=q.until)return 'strike';
 return null;
}
export function validHunt(s){
 const b=s.fight,q=b?.reedHunt;
 if(q==null)return true;
 const e=s.enemies?.find(x=>x.model===huntBoss&&x.hp);
 return b.id===huntRoom&&Array.isArray(q.trail)&&q.trail.length<=16&&
  q.trail.every((v,i)=>spot(v)&&Number.isFinite(v.at)&&v.at<=b.timer&&(!i||v.at>q.trail[i-1].at))&&
  Number.isFinite(q.at)&&Number.isFinite(q.until)&&q.until<=b.timer+10&&
  Number.isSafeInteger(q.to)&&q.to>=0&&q.to<reeds.length&&Number.isSafeInteger(q.n)&&q.n>=0&&
  typeof q.hidden==='boolean'&&(!q.hidden||!!e&&e.phase===2&&e.targetable===false)&&
  (!q.cast||q.hidden&&spot(q.cast)&&Number.isFinite(q.cast.until)&&q.cast.until<=b.timer+2.211)&&
  [null,'track','lure','strike'].includes(q.open);
}

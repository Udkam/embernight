// Ink apprentices work in pairs. Roles use existing bodies and range, not
// a global damage boost. A soft tether occupies the team's attack slot
// while it is being drawn, so it does not stack an unseen free attack.
import {dist,ahead,direction,lineFree,wrap,nearestSafe,copy,move} from '../land.js';
import {lane} from './strokes.js';
import {betweenCut,leaveInk} from './ink-borrow.js';

const plans={
  undertowWashbank:[['Tadpole','Tadpole'],['Tadpole','Kite']],
  undertowBlotter:[['Tadpole','Inkstone'],['Stamp','Inkstone']],
};
const maxAge=1.288,inkBeat=.85;
const drafted=s=>s.fight?.key==='undertowWashbank'&&s.fight.inkSet;
const age=s=>drafted(s)?inkBeat:maxAge;
const supported=e=>e.hp>0&&e.gather<.14;
const armed=s=>s.fight&&plans[s.fight.key]?.[s.fight.index];
export function alignInk(s){
  const row=armed(s);if(!row)return;
  const a=s.enemies.find(e=>e.hp&&e.model===row[0]);
  const g=a&&s.enemies.find(e=>e!==a&&e.hp&&e.model===row[1]);
  if(!a||!g)return;
  const {p,id}=s, angle=direction(p,a);
  for(const n of [0,-.44,.44,-.87,.87]){
    const h=angle+n,front=nearestSafe(id,ahead(p,h,5.35),g.r+.15),
      back=nearestSafe(id,ahead(p,h,8.28),a.r+.15);
    if(dist(p,front)<3.63||dist(front,back)<2.03||dist(front,back)>4.5||!lineFree(id,front,back,.33))continue;
    Object.assign(a,back,{a:direction(back,p),windCD:1.393});
    Object.assign(g,front,{a:direction(front,p),windCD:1.647});
    break;
  }
}
export const squadLabel=s=>{
  const rows=armed(s),m=s.fight?.squad;
  if(!rows||!m)return null;
  if(m.until>s.fight.timer)return '细线牵动墨壶 · 断墨，或绕开护卫';
  if(inkCover(s,s.p))return '石砚会挡正面 · 向露出的侧翼冲';
  return null;
};
export function squadWitness(s){
  const b=s.fight,m=b?.squad;
  if(!m)return null;
  const source=s.enemies.find(e=>e.id===m.source&&e.hp),target=s.enemies.find(e=>e.id===m.target&&e.hp);
  return source&&target&&m.until>b.timer?{source,target,done:1-(m.until-b.timer)/age(s),draft:!!drafted(s)}:null;
}
function totals(s){return s.fight.inkCounts??={joined:0,stopped:0,screened:0};}
function finish(s,m,success){
  m.until=0;m.next=s.fight.timer+(success?4.19:2.62);
  const w=totals(s);
  if(success){m.joined++;w.joined++;}
  else {m.stopped++;w.stopped++;}
}
export function squadStep(s){
  const b=s.fight,t=armed(s);
  if(!t||b.waiting)return 0;
  const m=b.squad??={source:0,target:0,until:0,plate:0,joined:0,stopped:0,next:b.timer+(drafted(s)?.63:.82),screened:0};
  if(m.run){
    const e=s.enemies.find(e=>e.id===m.run.id&&e.hp);
    if(e&&!e.stun&&!e.stagger&&m.run.ends>b.timer){
      const a=m.run.a,d=Math.min(7.315*(b.timer-m.run.at),2.94);
      const q=ahead(m.run,a,d);
      move(e,q.x-e.x,q.y-e.y,s.id);e.a=a;e.speedNow=7.315;
      b.attacker=Math.max(b.attacker,.26);return e.id;
    }
    m.run=null;
  }
  if(m.until){
    const a=s.enemies.find(e=>e.id===m.source&&e.hp),e=s.enemies.find(e=>e.id===m.target&&e.hp);
    if(!a||!e||a.stun||a.stagger||dist(a,e)>7.6||!lineFree(s.id,a,e,.23)){
      finish(s,m,false);return 0;
    }
    if(m.until<=b.timer){
      // Recovery replenishes stance, not HP or enemy slots.
      if(drafted(s)&&m.foot){
        const aim=direction(e,m.foot),span=Math.min(8.38,dist(e,m.foot)+.76);
        lane(s,e,'fold',e,aim,span,.56,.406,.227,21);
        m.run={...copy(e),a:aim,id:e.id,at:b.timer,ends:b.timer+.432};
        e.windCD=Math.max(e.windCD,.698);
      }else{
        if(!e.stun&&!e.stagger)e.poise=Math.min(e.maxPoise,e.poise+36);
        e.windCD=Math.max(e.windCD,.29);m.plate=b.timer+2.18;
      }
      finish(s,m,true);return 0;
    }
    // Let the partner and player act, not all foes at the same instant.
    b.attacker=Math.max(b.attacker,.219);
    a.a=direction(a,e);
    return drafted(s)?[a.id,e.id]:a.id;
  }
  if(m.joined+m.stopped>=2||m.next>b.timer||b.attacker>.231)return 0;
  const draft=drafted(s);
  const a=s.enemies.find(e=>e.model===t[0]&&(!draft||e.paperRole===1)&&supported(e)&&!e.attack&&!e.stagger&&!e.stun);
  const e=a&&s.enemies.find(e=>e!==a&&e.model===t[1]&&(!draft||e.paperRole===0&&!e.attack)&&supported(e)&&dist(a,e)<7.55);
  if(!a||!e||dist(s.p,a)>(draft?10.31:9.33)||dist(s.p,e)>10.74||!lineFree(s.id,a,e,.23))return 0;
  if(draft)m.foot=copy(s.p);
  m.source=a.id;m.target=e.id;m.until=b.timer+age(s);
  return a.id;
}
function interruptAt(s,e,m,q){
  const counts=totals(s);counts.cut=(counts.cut||0)+1;
  if(drafted(s))leaveInk(s,'wet',q,direction(e,q));
  finish(s,m,false);e.stun=Math.max(.213,e.stun);e.windCD=Math.max(.337,e.windCD);
  return true;
}
export function cutInkSwing(s,g,d){
  if(!drafted(s)||d.art||d.heavy)return null;
  const q=squadWitness(s);
  if(!q||q.done<.085)return null;
  const point=betweenCut(s,g,d,q.source,q.target);
  return point&&interruptAt(s,q.source,s.fight.squad,point)?point:null;
}
export function interruptInk(s,e,v){
  const m=s.fight?.squad;
  if(!m||m.source!==e.id||m.until<=s.fight.timer||!v.melee)return false;
  if(!v.heavy&&!v.special)return false;
  return interruptAt(s,e,m,e);
}
export const coverHalfAngle=1.199;
export function inkCover(s,from=s.p,target=null){
  if(!armed(s)&&s.fight?.key!=='undertowAlbum')return null;
  if(!target)return s.enemies.some(e=>e.hp&&e.model!=='Inkstone'&&inkCover(s,from,e));
  if(target.model==='Inkstone'||target.boss)return null;
  const dx=target.x-from.x,dy=target.y-from.y,len=dx*dx+dy*dy;
  if(len<1.21||len>54)return null;
  for(const g of s.enemies){
    if(g.model!=='Inkstone'||!supported(g)||g.stagger||g.stun||g.attack?.stage==='recover'||dist(g,target)>4.76)continue;
    const gx=g.x-from.x,gy=g.y-from.y,t=(gx*dx+gy*dy)/len;
    if(t<.1||t>.91||Math.abs(dx*gy-dy*gx)>Math.sqrt(len)*(g.r+.32)||
      Math.abs(wrap(direction(g,from)-g.a))>coverHalfAngle)continue;
    if(lineFree(s.id,g,target,.3))return g;
  }
  return null;
}
export const bracedInk=(s,e)=>s.fight?.squad?.target===e.id&&s.fight.squad.plate>s.fight.timer;
export function screenInk(s,g){
  const m=s.fight?.squad;
  if(m||s.fight?.inkSet){const its=totals(s);if(m)m.screened++;its.screened=Math.min(10000,its.screened+1);}
  return g;
}
export function validSquad(s){
  const b=s.fight,m=b?.squad;
  const total=b?.inkCounts;
  if(total!=null&&(typeof total!=='object'||!['joined','stopped','screened'].every(k=>
    Number.isSafeInteger(total[k])&&total[k]>=0&&total[k]<=10000)||total.joined+total.stopped>2*b.waves.length||total.cut!=null&&(!Number.isInteger(total.cut)||total.cut<1||total.cut>total.stopped)))return false;
  if(m==null)return true;
  return !!armed(s)&&['source','target','joined','stopped','screened'].every(k=>Number.isSafeInteger(m[k])&&
    m[k]>=0&&m[k]<1e9)&&m.joined+m.stopped<=2&&Number.isFinite(m.next)&&Number.isFinite(m.until)&&
    Number.isFinite(m.plate)&&m.plate>=0&&m.plate<=b.timer+2.2&&m.until>=0&&m.next>=0&&m.until<=b.timer+age(s)+.01&&m.next<=b.timer+6&&
    (m.until===0||m.source>0&&m.target>0&&m.source!==m.target)&&
    (!m.foot||drafted(s)&&Number.isFinite(m.foot.x)&&Number.isFinite(m.foot.y))&&
    (!m.run||drafted(s)&&[m.run.x,m.run.y,m.run.a,m.run.at,m.run.ends].every(Number.isFinite)&&m.run.ends<=b.timer+.441);
}

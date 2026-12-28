import {moves} from '../catalog.js';
import {inSwing,voice} from '../contact.js';
import {primary} from '../layout.js';
import {springFields} from './spring-fields.js';
import {isSpringFoot} from './spring-paths.js';
import {windX,windZ} from './spring-wind-sample.js';

const field=springFields.find(q=>q.id==='WindField');
const [x,z]=field.center,floor=field.sample(x,z).floor;
export const kiteSite=Object.freeze({x,z,floor});
const knot={x,y:z,floor},visits=new WeakMap();
const {abs,hypot}=Math;

// The visit keeps the choice even on the other shore. The atlas only
// reads this memory. Neither the checkpoint nor the main quest owns it.
export function kiteProgress(s){
  if(!s?.spring||s.wick||s.fight)return null;
  const q=visits.get(s),choice=q?.choice??null;
  const age=q?.at!=null?s.now-q.at:0;
  const phase=choice?(age<2.4?'rising':choice==='dash'?'held':'away'):
    q?.miss&&age<1.8?'miss':'tangled';
  return {phase,done:!!choice,choice,age};
}

function here(s){
  if(!s?.spring||!s.run||s.id!==field.street||s.wick||s.fight||s.cut||s.death||s.ending||
    s.tide?.turn||s.tide?.relaying||s.tide?.arc?.scroll?.inside||!isSpringFoot(s.p)||s.p.hp<=0)return false;
  const p=s.p;
  return abs(p.x-x)<21&&abs(p.y-z)<21&&abs(p.floor-floor)<1.4;
}

function release(s,q,choice){
  q.choice=choice;q.at=s.now;
  if(s.notes){
    voice(s,choice==='cut'?'peg':'plume',.44,choice==='cut'?1.31:1.02,knot);
    voice(s,'plume',.29,choice==='cut'?1.22:1.46,knot,.28);
  }
}

// Follow the accepted blade beat and the traveller's actual displacement.
// A buffered button, a still frame or a path preview cannot free the kite.
export function stepKite(s){
  if(!here(s)||s.panel||s.countdown)return;
  const {p,now}=s,dx=x-p.x,dz=z-p.y;
  if(abs(dx)>5||abs(dz)>5)return;
  let q=visits.get(s);
  if(!q)visits.set(s,q={});
  if(q.choice)return;
  const g=p.swing,d=p.dodge;
  // A short strike can step right across the knot during wind-up.
  // Remember only a real forward approach, never an old recovery pose.
  if(g&&!g.beat&&q.swing!==g){
    q.swing=g;
    // Stepping back into the five-metre patch after leaving by another
    // path must not sweep an imaginary blade across the entire meadow.
    q.start=now-q.last<.02?{x:q.x,y:q.z}:{x:p.x,y:p.y};
  }
  q.x=p.x;q.z=p.y;q.last=now;
  if(g?.beat===1&&q.swing===g&&['cut','draw','finish'].includes(g.key)){
    q.swing=null;
    const m=moves[g.key];
    const step=hypot(p.x-q.start.x,p.y-q.start.y);
    const crossed=hypot(x-q.start.x,z-q.start.y)<.27||inSwing(q.start,g.a,step,.38,knot,.18);
    if(crossed||inSwing(p,g.a,m.reach,m.spread,knot,.18))return release(s,q,'cut');
    if(hypot(dx,dz)<3.8){
      q.miss='靠近草里的红结，朝它轻斩';q.at=now;
    }
  }
  if(!d||d===q.dash)return;
  const u=p.x-d.start.x,v=p.y-d.start.y,travel=hypot(u,v);
  if(travel<.42)return;
  // Wait for the foot to reach the perpendicular through the knot.
  // This also admits a dash starting on top of the grass.
  const ahead=(dx*u+dz*v)/travel,side=abs(dx*v-dz*u)/travel;
  if(ahead>0||ahead+travel<-.52||side>1.53)return;
  q.dash=d;
  const follows=u*windX+v*windZ>.76*travel;
  if(follows&&side<=.91)return release(s,q,'dash');
  q.at=now;
  q.miss=follows?'再靠近一点，从红结上闪过':'草尖朝东倒，从红结西边往东闪';
}

function prompt(q,d,opts){
  if(q.done){
    if(d>17)return '';
    if(q.age<1.12&&d<7)return q.choice==='cut'?'线断了，纸燕追上了草浪':'草松了，线还在你脚边';
    if(q.age>5.5&&d>3.1)return '';
    return q.choice==='cut'?'纸燕飞过北坡，给下一个迷路的孩子认路。':'线头留在花下。下一个孩子，接着放吧。';
  }
  if(d>11.5)return '';
  if(q.phase==='miss')return q.miss;
  if(d>5.5)return '纸燕缠在坪心，红结上写着「给下一个孩子」';
  const key=k=>opts.touch?'':primary(k,!!opts.pad)+' ';
  return key('light')+'轻斩红结放飞，或顺风向东 '+key('dash')+'闪过留线';
}

export function kiteView(s,opts={}){
  if(!here(s))return null;
  const distance=hypot(s.p.x-x,s.p.y-z);
  if(distance>=20)return null;
  const q=kiteProgress(s);
  if(q.phase==='miss')q.miss=visits.get(s).miss;
  return {...kiteSite,...q,t:s.now,distance,hint:s.panel?'':prompt(q,distance,opts)};
}

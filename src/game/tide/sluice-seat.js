import {clamp,dist} from '../land.js';
import {challenge} from './script.js';
import {atSluice} from './sluice-cues.js';

const {PI,cos,sin}=Math;
const {x,y}=challenge;
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const at=(u,v)=>[x+u,y+v];
const ring=(u,v,r,n=10)=>Array.from({length:n},(_,i)=>at(u+r*cos(2*PI*i/n),v+r*sin(2*PI*i/n)));

// The answer bell and the existing gate knocker stand just one stride
// apart. They use one socket under the sand. Nothing projects above a
// boot sole, and there is no new target or lock at this position.
function oldSocket(b){
 const rim=(a,c)=>[[-a+.58,-c], [a-.58,-c],[a,-c+.41],[a,c+.63],
  [a-.41,c+1.05],[-a+.41,c+1.05],[-a,c+.63],[-a,-c+.41]].map(p=>at(...p));
 b.cap(rim(2.454,1.358),.001,'45352c');
 b.cap(rim(2.219,1.211),.003,'55463a');
 b.cap(rim(2.134,1.138),.005,'342d2c');
 for(const k of [-1,1]){
  const u=k*1.853;
  b.cap([at(u-.14,-.899),at(u+.14,-.899),at(u+.14,1.937),at(u-.14,1.937)],.009,'665039');
  for(const d of [-.737,1.797]){
   b.cap(ring(u,d,.167,8),.013,'302b28');
   b.cap(ring(u,d,.093,6),.016,'9e7548');
  }
  for(const v of [-.664,.456,1.626]){
   b.line(at(k*.082,v),at(k*1.633,v),.107,.008,'211e1c');
   b.line(at(k*.082,v+.057),at(k*1.633,v+.057),.046,.009,'775b38');
  }
 }
}

// A pair of shallow, partly buried haul beds fans out towards the
// timber gate. Leave the oil grilles, jar mouths and their walk free.
function wornBeds(b){
 for(const k of [-1,1]){
  const along=(t,r)=>at(k*(1.364+1.941*t+.326*sin(t*PI)+r),-1.012-16.44*t);
  for(let j=0;j<13;j++){
   const t=j/13,q=(j+1)/13;
   const w=u=>.365+.128*sin(PI*u*3)+.079*sin(PI*u*8+k);
   b.cap([along(t,-w(t)),along(q,-w(q)),along(q,w(q)),along(t,w(t))],-.003,
    j%4===1?'5c4331':'694b35');
   if(j===4||j===10)continue;
   const end=q-(j%3===0?.012:.002);
   b.cap([along(t,-.158),along(end,-.158),along(end,.121),along(t,.121)],.001,
    j%3?'423633':'514037');
   b.line(along(t,.114),along(end,.114),.049,.004,'8e6f49');
   if(j%4===2){
    const p=along(t,-.49),q=along(t,.443);
    b.line(p,q,.189,.008,'443832');
    b.line(p,q,.072,.011,'94673e');
   }
  }
 }
}

// Two battered checks slide horizontally under the knocker. Each has
// a differently shaped iron tongue, so the right and left return read
// even with the furnace out of view.
function plate(b,k){
 const p=(u,v)=>at(k*u,v);
 for(let j=0;j<4;j++){
  const d=-.96+j*.716,e=d+.696;
  b.cap([p(.024,d),p(1.564,d),p(1.564,e),p(.024,e)],.018,
   j%2?'725238':'624331');
  b.line(p(.21,d+.139),p(j%2?.73:1.21,d+.147),.038,.02,'906744');
 }
 b.line(p(.14,-.994),p(.14,1.87),.223,.022,'40383a');
 const z=.369;
 for(const v of [-.643,1.547]){
  b.line(p(.19,v),p(1.598,v),.162,.023,'453734');
  b.line(p(.268,v),p(1.457,v),.043,.027,'a77b4d');
 }
 b.cap([p(.161,z-.323),p(.876,z-.392),p(1.324,z),p(.876,z+.392),p(.161,z+.323)],.027,'3a3533');
 b.cap([p(.161,z-.183),p(.851,z-.249),p(1.121,z),p(.851,z+.249),p(.161,z+.183)],.031,
  k<0?'91603b':'967248');
 b.line(p(.156,z),p(.693,z),.066,.034,'553e2c');
}

export function sluiceSeat(s,f){
 const fight=atSluice(s);
 const ready=!!s.tide?.ledger?.watch&&!s.tide.ledger.hunt&&!s.fight;
 const bell=fight&&s.fight.bells?.find(b=>b.answer&&dist(b,challenge)<1.89);
 const blow=fight&&s.enemies.find(e=>e.model==='Twins'&&e.hp)?.attack;
 const last=bell&&!bell.hp&&!f.reduced?s.fx?.find(q=>q.kind==='smash'&&dist(q,bell)<.06&&q.t<q.time):null;
 return k=>{
  if(ready)return 1.159;
  if(bell?.hp)return f.reduced?0:.166*ease(bell.flash/.16);
  if(last)return .623*ease(last.t/last.time);
  if(!fight||!s.fight.index)return bell?.hp===0?.623:0;
  if(!blow||f.reduced)return .623;
  const hand=blow.id==='twinLeft'?1:blow.id==='twinRight'?-1:0;
  if(k*hand<0)return .623;
  const t=blow.stage==='wind'?ease(1-blow.left/blow.wind):
   blow.stage==='live'?1:ease(blow.left/blow.recovery);
  return .623+(hand?.244:-.423)*t;
 };
}

export function mountSluiceSeat(piece){
 const cradle=piece('SluiceSeat',oldSocket);
 const paths=piece('SluiceHaulBeds',wornBeds);
 const checks=[-1,1].map(k=>[k,piece('SluiceCheck'+k,b=>plate(b,k))]);
 return (s,f,hall)=>{
  const show=!!(hall&&s.tide?.arc&&s.tide.chronicle?.modern&&!f.home&&!f.river);
  cradle(show);paths(show);
  const shift=show&&sluiceSeat(s,f);
  for(const [k,set]of checks){
   const slab=set(show);
   if(slab?.visible)slab.position.x=k*shift(k);
  }
 };
}

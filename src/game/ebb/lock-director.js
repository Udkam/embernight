import {clamp,mix,direction} from '../land.js';
import {lockAt,lockCourt,lockKey,lockLedger,lockLocal,lockSpawns,watch} from './lock-layout.js';

export const lockShiftName='lockShift';
const scene=[
  [lockCourt,1.72,'下游还有人在等药。南闸再留一尺。','巡埠测潮人'],
  [lockCourt,2.13,'留这尺，上游靠墙那户就没有灯。','提闸更夫'],
  [lockCourt,2.24,'能救谁，必须有人签字。先站到白石上。','浸过水的交班牌'],
];
export const lockShiftRows=Object.freeze(scene.map(Object.freeze));
export const lockShiftCues=Object.freeze([
  [.26,'hatch',.474,1.03],[.96,'latch',.435,.932],
  [1.84,'plate',.55,.784],[2.54,'keel',.539,.82],[3.31,'pipe',.443,1.128],
  [4.017,'crock',.391,1.113],[4.87,'hatch',.292,1.059],
]);
const ease=u=>clamp(u)**2*(3-2*clamp(u));
const between=(t,a,b)=>ease((t-a)/(b-a));
const eligible=s=>s.id===lockCourt&&s.run&&s.tide?.voyage&&!!s.tide.history&&!s.fight&&!s.done[lockCourt]&&s.tide.arc?.attempts&&!s.tide.arc.attempts[lockKey];
export const canShowShift=s=>eligible(s)&&!s.heard[lockShiftName]&&!s.cut;
export const validLockShift=s=>s.cut?.name!==lockShiftName||eligible(s)&&s.heard[lockShiftName]===true;
export function shiftBeat(t){
  return {
    sign:between(t,.68,1.21),
    lever:between(t,1.65,2.15),
    gauge:between(t,2.36,3.10),
    brace:between(t,3.33,3.68),
    part:between(t,3.87,5.86),
  };
}
export function shiftFrame(s,frame,subject,actor,reduced,portrait){
  const t=s.cut.elapsed,i=s.cut.index,p=s.p;
  const b=shiftBeat(reduced?[1.14,2.96,5.11][i]:t);
  const u=reduced?.5:ease(s.cut.t/lockShiftRows[i][1]);
  const [x,z]=lockAt, [dx,dz]=lockLedger;
  const wb=lockLocal([dx-2.61,dz-2.04]),gb=lockLocal([dx+2.49,dz-2.62]);
  const [ws,gs]=lockSpawns.map(lockLocal);
  const centre=lockLocal(lockLedger);
  const make=(id,begin,end,part,k)=>{
    const here={x:mix(begin.x,end.x,part),y:mix(begin.y,end.y,part)};
    const yaw=direction(here,centre);
    const e=actor(watch[id],here.x,here.y,t,yaw);
    Object.assign(e,{id:41+id,boss:true,book:3,delta:true,posture:id?'gaugewalker':'gateweight',
      a:mix(yaw,direction(here,p),b.part),flank:id?1:-1,walk:(reduced?0:8.7*b.part),speedNow:reduced?0:Math.sin(b.part*Math.PI)*2.38,
      lockAct:k,shiftPose:{take:b.sign*(1-b.lever),pull:b.lever*(1-b.part),measure:b.gauge*(1-b.part)}});
    return e;
  };
  const weight=make(0,wb,ws,b.part,.12+.72*b.lever*(1-.46*b.part));
  const gauge=make(1,gb,gs,b.part,.13+.75*b.gauge*(1-.41*b.part));
  const near=portrait?1.19:1;
  const f=i===0?frame(x+.40+.17*u,z+4.27-.26*u,1.85,11.28*near,reduced?0:.204-.12*u,.592,true):
    i===1?frame(x+.24-.28*u,z+3.58-.69*u,2.09,(12.91+1.78*u)*near,reduced?0:.14-.13*u,.549+.124*u,true):
    frame(x+mix(.1,-.78,u),z+mix(1.6,-.51,u),1.12,
       (19.76+2.15*u)*near,reduced?0:-.093+.063*u,.681+.066*u,false);
  const dry=lockLocal([-4.89,4.74]);
  Object.assign(subject,{x:p.x,y:p.y,a:mix(direction(p,gauge),direction(p,dry),b.brace)});
  f.actors.push(weight,gauge);
  f.lockShift={...b,quiet:reduced};
  return f;
}

import {pressGrip} from './spring-press-trial.js';
import {stampAge} from './spring-seal-print.js';

const roles={Aurora:'Orchardist',Registry:'NailSeal',Landscape:'Shanshui'};
const touches={
  branchLand:['foot0',.49,.79,.199,1190],
  branchRest:['peg',.31,.864,.181,2280],
  sealLift:['crock',.206,1.12,.122,2590],
  sealFace:['pad',.578,1.09,.182,1680],
  sealEdge:['peg',.394,.865,.173,2040],
  sealEmpty:['hatch',.353,1.23,.145,3650],
  sealHeel:['foot2',.251,.83,.15,1410],
  sealDrop:['foot0',.376,.912,.187,1090],
  brushSkim:['breach',.874,1.435,.234,834],
  brushDraw:['breach',.448,1.197,.529,1890]
};

// Keep the original release transient and its suppression key. Narrow
// only the boss's accompanying air/body, never the player or the warning.
const release={
  brushSkim:['dash',.727,.711,.67,1240,.235],
  sealFace:['boom',.741,.764,.78,1540,.545],
  sealEdge:['air2',.565,.735,.74,2330,.197]
};
export function seatContact(events,contact){
  const pair=release[contact.clip];
  if(!pair)return;
  const [clip,vol,pitch,gain,hz,tail]=pair;
  const i=events.findIndex(n=>n.clip===clip&&n.vol===vol&&n.pitch===pitch&&!n.delay);
  if(i>=0)events[i]={...events[i],vol:vol*gain,filter:'lowpass',hz,tail,release:.46*tail};
}

// No predictive scheduling. Recovery can begin early at a wall, and a
// stagger can cancel the hand between raising the stamp and pressing it.
export function castContact(s,h,reduced){
  const model=roles[s.id];
  if(!model||s.fight?.id!==s.id)return;
  const e=s.enemies.find(e=>e.model===model);
  if(!e||e.stagger||e.transform||e.gather)return;
  const a=e.attack;
  function hit(token,bit,kind,age,point=e){
    if(!(age>=0))return;
    const mask=h.seen.get(token)||0;
    if(mask&bit)return;
    h.seen.set(token,mask|bit);
    if(age>.136||!Number.isFinite(point.x))return;
    const [sample,level,pitch,tail,hz]=touches[kind],dx=point.x-s.p.x;
    const pan=Math.max(-.62,Math.min(.62,dx/8));
    const distance=Math.hypot(dx,point.y-s.p.y);
    const vol=level*Math.max(.46,1-.036*distance);
    const ink=sample==='breach';
    return {clip:kind,sample,vol,pitch,pan,delay:0,tail,release:tail*(ink?.58:.39),
      filter:ink?'highpass':'lowpass',hz,rise:ink?.009:0};
  }
  if(model==='Orchardist'){
    if(!e.hp&&e.fallen>0)return hit(e,2,'branchRest',.632-e.fallen-.36);
    if(e.leap>0&&e.phaseTime>0)h.air=e;
    // The first boot reaches .31 m below the carrier before its second
    // boot lands. Reduced motion leaves both heels at the carrier height.
    const left=e.phaseTime-(reduced?0:.047*e.leap);
    if(h.air===e&&left<=1e-8){
      if(e.phaseTime<=0)h.air=null;
      if(e.hp)return hit(e,1,'branchLand',Math.max(0,-left));
    }
    return;
  }
  if(!e.hp||e.phaseTime)return;
  if(model==='NailSeal'){
    const g=pressGrip(s,e);
    if(g){
      if(g.stage!=='recover')return;
      if(g.land)return hit(g,1,'sealDrop',g.stageTime,g.land);
      if(g.stageTime>=.33)return reduced?undefined:hit(g,2,'sealHeel',g.stageTime-.33);
      return hit(g,1,'sealEmpty',g.stageTime-.11);
    }
    if(!a)return;
    if(a.stage==='wind'){
      // The heavy hand leads. Only the lighter catch that follows it
      // sounds here. The committed aim already has its own cue.
      if(!reduced&&a.id==='edict')return hit(a,1,'sealLift',.47*a.wind-a.left);
      return;
    }
    const heavy=a.id==='edict'||a.id==='stampRush';
    return hit(a,2,heavy?'sealFace':'sealEdge',stampAge(a));
  }
  if(!a||a.stage!=='live')return;
  if(a.id==='brushDive'&&a.reach>.08)return hit(a,1,'brushSkim',a.live,a.origin||e);
  if(a.id==='flyingInk'&&a.inkPose&&a.verbBeat)return hit(a,1,'brushDraw',a.live);
}

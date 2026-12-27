import {ahead,clear,copy,direction,dist,lineFree,wrap} from '../land.js';

export const pressTrialKey='encoreRegistry';
export function earnedPressTrial(s,key){
  const c=s.tide?.chronicle;
  return key===pressTrialKey&&s.spring===true&&s.tide?.ledger?.undertowRegistry==='won'&&
    !!c?.modern&&(c.paperHanded==='archive'||c.paperHanded==='return')&&
    c.paperHanded===c.paperHome&&c.paperHome===c.paperInvite&&c.paperInvite===c.docket;
}
export function isPressTrial(s){
  const b=s.fight;
  return s.id==='Registry'&&b?.pressTrial===1&&b.id===s.id&&earnedPressTrial(s,b.key);
}
export function pressGrip(s,e){
  const g=s.fight?.pressGrip;
  return g&&isPressTrial(s)&&(!e||e.id===g.owner)?g:null;
}

const grip={near:.86,reach:3.16,half:.56,clasp:.15,throwTime:.31,power:22};
const toss=1.49,interval=7.8;
const free=(s,p,q)=>clear(q,s.p.r+.08,s.id)&&lineFree(s.id,p,q,s.p.r+.08);
const drop=(s,p,a)=>{
  const land=ahead(p,a,toss);
  return free(s,p,land)?land:null;
};
function begin(s,e){
  const b=s.fight,p=s.p;
  if(b.timer<(b.pressAfter??3.45)||e.attack||e.next||e.pivot||e.windCD>.19||
     e.stun||e.air||e.gather||p.stun||p.blink||p.dodge||p.z>.08||
     b.verse&&!b.verse.opened||b.strokes?.some(z=>!z.cut&&z.t<z.life))return null;
  const a=direction(e,p),r=dist(e,p);
  // Commit only on clear ground with room for either sidestep and a landing.
  if(r<1.53||r>grip.reach-.08||Math.abs(wrap(a-e.a))>.44||!free(s,e,p)||
     !drop(s,p,a)||!free(s,p,ahead(p,a+Math.PI/2,2))||!free(s,p,ahead(p,a-Math.PI/2,2)))return null;
  const wind=s.assist?.936:.8;
  b.pressAfter=b.timer+interval;
  // The next paper stamp cannot cover the escape or the response window.
  b.special=Math.max(b.special??0,wind+grip.clasp+grip.throwTime+.84);
  e.a=a;e.kx=e.ky=0;
  return b.pressGrip={...grip,owner:e.id,x:e.x,y:e.y,a,age:0,stage:'wind',stageTime:0,wind,recover:.91};
}
function release(b,p){
  const g=b.pressGrip;
  if(g.stage==='clasp'||g.stage==='throw')p.stun=Math.min(p.stun,.09);
  b.pressGrip=null;
  return false;
}
function recover(e,g){
  g.stage='recover';g.stageTime=0;
  e.ai='recover';e.stun=g.recover;
}

// One enemy-clock step, before the ordinary brain chooses an attack. The
// renderer, audio and UI only read this record, including during hit stop.
export function stepPressGrip(s,e,dt,strike){
  if(e.model!=='NailSeal'||!isPressTrial(s))return false;
  const b=s.fight,p=s.p,g=b.pressGrip;
  if(!e.hp||!p.hp||e.stagger||e.transform||e.phaseTime||b.waiting||s.death)
    return g?release(b,p):false;
  if(!g)return !!begin(s,e);
  if(g.owner!==e.id||e.attack||dist(g,e)>.22)return release(b,p);
  // A planted stance absorbs small pushes now, never a second later on
  // release. A break above still gets the ordinary knockback immediately.
  e.kx=e.ky=0;
  g.age+=dt;g.stageTime+=dt;
  if(g.stage==='wind'){
    if(g.age+1e-9<g.wind)return true;
    g.age=Math.max(g.wind,g.age);
    const r=dist(g,p),inside=r>g.near&&r<g.reach&&Math.abs(wrap(direction(g,p)-g.a))<=g.half;
    const land=inside&&(p.dodge||p.z<.12)&&free(s,g,p)&&drop(s,p,g.a);
    if(!land||strike(s,{source:e,dir:g.a,power:g.power,red:true,grab:true})!=='hurt'){
      recover(e,g);
      return true;
    }
    // A thorn response can break the judge on the same step.
    if(!p.hp||!e.hp||e.stagger||e.transform)return release(b,p);
    g.from=copy(p);g.land=land;g.recover=.67;
    g.stage='clasp';g.stageTime=Math.max(0,g.age-g.wind);
    p.kx=p.ky=0;p.stun=g.clasp+g.throwTime+.09;
  }
  if(g.stage==='recover')return g.stageTime<g.recover?true:release(b,p);
  // A chilled enemy can run slower than the player's clock. Keep the hold
  // short and leave facing and buffered controls to the player controller.
  p.stun=Math.max(p.stun,.09);
  if(g.stage==='clasp'){
    if(g.stageTime<g.clasp)return true;
    g.stage='throw';g.stageTime-=g.clasp;
  }
  const u=Math.min(1,g.stageTime/g.throwTime),to=ahead(g.from,g.a,toss*u*u*(3-2*u));
  if(!free(s,p,to))return release(b,p);
  p.x=to.x;p.y=to.y;
  if(u===1)recover(e,g);
  return true;
}

export function validPressTrial(s){
  const b=s.fight;
  if(b.pressTrial==null&&b.pressAfter==null&&b.pressGrip==null)return true;
  if(!isPressTrial(s)||!b.registryRules)return false;
  const g=b.pressGrip;
  if(b.pressAfter==null)return !g;
  if(!Number.isFinite(b.pressAfter)||b.pressAfter<0||b.pressAfter>b.timer+interval+.001)return false;
  if(!g)return true;
  const e=s.enemies.find(v=>v.id===g.owner&&v.model==='NailSeal'&&v.hp);
  if(!e||dist(e,g)>.22||![g.x,g.y,g.a,g.age,g.stageTime].every(Number.isFinite)||
     !Object.entries(grip).every(([k,v])=>g[k]===v)||![.8,.936].includes(g.wind)||
     Math.abs(g.a)>Math.PI||g.age<0||g.age>g.wind+g.clasp+g.throwTime+g.recover+.01||
     g.stageTime<0||g.stageTime>=({wind:g.wind,clasp:g.clasp,throw:g.throwTime,recover:g.recover}[g.stage]??0))return false;
  const offset=g.stage==='wind'?0:g.wind+(g.stage==='throw'?g.clasp:
    g.stage==='recover'&&g.land?g.clasp+g.throwTime:0);
  if(Math.abs(g.age-g.stageTime-offset)>.009)return false;
  if(!g.land)return !g.from&&g.recover===.91&&(g.stage==='wind'||g.stage==='recover');
  return g.recover===.67&&['clasp','throw','recover'].includes(g.stage)&&
    !!g.from&&dist(g.from,g)>g.near&&dist(g.from,g)<g.reach&&
    Math.abs(wrap(direction(g,g.from)-g.a))<=g.half&&free(s,g,g.from)&&
    free(s,g.from,g.land)&&dist(ahead(g.from,g.a,toss),g.land)<.001;
}

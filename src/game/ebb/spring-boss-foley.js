import {pressGrip} from './spring-press-trial.js';

// Short cuts of the existing river, wood, page and latch effects. Each
// has its own suppression key, separate from the parry and red warnings.
const lance={clip:'springLanceLock',sample:'breach',pitch:1.47,vol:.81,
  filter:'highpass',hz:834,rise:.019,tail:.232,release:.129};
const seal={clip:'springSealLock',sample:'stave',pitch:.776,vol:.463,
  filter:'lowpass',hz:2790,tail:.203,release:.092};
const brush={clip:'springBrushReveal',sample:'plume',pitch:1.19,vol:.236,
  filter:'highpass',hz:1130,rise:.012,tail:.166,release:.089};
const open={clip:'springGripOpen',sample:'hatch',pitch:1.28,vol:.544,
  filter:'lowpass',hz:3160,tail:.41,release:.107};
const close={clip:'springGripClasp',sample:'pad',pitch:.827,vol:.479,
  filter:'lowpass',hz:1420,tail:.156,release:.078};

const played=new WeakMap();
const urgent=new Set(['glint','uncross','perfect','break','finish','fracture']);

// Capture an edge once per mixer, even on a muted frame. The action itself
// is the token, so retries can reuse enemy ids without inheriting audio state.
export function springBossFoley(mixer,s,sound){
  const b=s.fight;
  if(!s.spring||!b||b.id!==s.id)return;
  const model=s.id==='Aurora'?'Orchardist':s.id==='Registry'?'NailSeal':s.id==='Landscape'?'Shanshui':null;
  if(!model)return;
  const e=s.enemies.find(q=>q.model===model&&q.hp>0);
  if(!e)return;
  const grip=pressGrip(s,e);
  let token,age,cue,at;
  if(grip){
    if(grip.stage==='wind')cue=open;
    else if(grip.stage==='clasp')cue=close;
    else return;
    token=grip;age=grip.stageTime;at=grip;
  }else{
    const a=e.attack;
    if(!a?.red||!a.locked||a.stage!=='wind'||a.contact)return;
    if(model==='NailSeal'&&a.id==='edict')cue=seal;
    else if(model==='Orchardist'&&a.id==='gild'&&a.reach>.08)cue=lance;
    else if(model==='Shanshui'&&a.id==='brushDive'&&a.reach>.08)cue=brush;
    else return;
    // The edict follows the hero until lock. The other two have one
    // committed origin and a bank-clipped line, never a hidden target.
    token=a;age=a.lock-a.left;at=a.origin;
  }
  let history=played.get(mixer);
  if(!history)played.set(mixer,history=new WeakMap());
  if(history.get(token)===cue)return;
  history.set(token,cue);
  // One slow paint can batch up to .126 seconds. Never compensate for a
  // missed warning once its timing has ceased to match the visible pose.
  if(!(age>=0&&age<=.14)||!s.run||b.waiting||s.panel||s.countdown||s.death||s.ending||s.cut||
     e.stagger||e.transform||e.phaseTime||!(s.p.hp>0)||!at||!Number.isFinite(at.x)||
     !(sound>0)||mixer.muted||!mixer.enabled||mixer.ctx?.state==='suspended'||
     s.notes.some(q=>urgent.has(q.clip)))return;
  const pan=Math.max(-.64,Math.min(.64,(at.x-s.p.x)/8));
  return {...cue,pan,delay:0};
}

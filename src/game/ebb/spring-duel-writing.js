import {lowerMoves} from './cast.js';
import {faintBrush} from './spring-ink-step.js';
import {pressGrip} from './spring-press-trial.js';
import {writingPass} from './spring-writing-state.js';
import {paper,lip,ripple,ink,gold,jade,scarlet,ease} from './spring-writing-paper.js';
import {pressForm,rush,sweep} from './spring-writing-forms.js';
import {writeField} from './spring-writing-fields.js';
import {dip,fan,flyingDrop,bridgeLight} from './spring-writing-pen.js';
export {writtenOnFloor} from './spring-writing-state.js';

const {PI,cos,sin}=Math;
const sealArcs=['readDocket','redDocket'],brushArcs=['strokeHook','brushUp'];

// Only the matching enemy's generic release is replaced. Friendly cuts,
// counter rings and nearby impacts stay on their original effect path.
function release(e,f,scribe){
 if(f.kind==='cut')return f.enemy&&f.time===.263&&(scribe?brushArcs:sealArcs).some(id=>
  lowerMoves[id].reach===f.r&&lowerMoves[id].spread===f.spread);
 if(f.tone==='red'&&f.r===lowerMoves[scribe?'brushWash':'edict'].reach)
  return f.kind==='smash'&&f.time===.514||f.kind==='ring'&&f.time===.488;
 return scribe&&f.kind==='ring'&&f.tone==='fire'&&f.r===e.r+.822&&f.time===.33;
}

function stance(b,e,v){
 const at=paper(e,b.reduced?0:v.age*(v.opened?-.837:.51),b.floor);
 const r=(e.r+.407)*(v.opened?1.187:1),gap=v.opened?.57:.078;
 const tint=v.opened?(v.lift?gold:jade):scarlet;
 for(let i=0;i<3;i++){
  lip(b,11,(u,w)=>{
   const t=i*PI*2/3+gap+u*(PI*2/3-2*gap);
   const d=r-w*(.19+.81*sin(PI*u));
   return at(d*cos(t),d*sin(t),.079);
  },tint,ink,.96,.206);
 }
}

export function drawSpringWriting(s,frame,env,dye,trace){
 const fight=s.fight,scribe=s.id==='Landscape';
 if(!fight||!s.spring||!(scribe||s.id==='Registry'))return;
 const mark=writingPass(s);
 if(!s.run||fight.waiting||s.death||s.cut||s.ending||!dye||!trace)return;
 const e=s.enemies.find(q=>q.hp>0&&q.model===(scribe?'Shanshui':'NailSeal'));
 if(!e)return;
 const b={dye,trace,reduced:frame.reduced,low:frame.quality===0,floor:e.floor||0};
 dye.base(0);trace.base(0);
 for(const z of fight.strokes||[])if(z.owner===e.id&&writeField(b,s,z))mark(z);
 const active=!e.phaseTime&&!e.transform;
 const v=fight.verse;
 if(active&&v?.owner===e.id&&!v.bellLantern){stance(b,e,v);mark(v);}
 const g=pressGrip(s,e);
 if(g&&active&&!e.stagger&&!e.attack&&s.p.hp){pressForm(b,s,g);mark(g);}
 const a=e.attack,spec=a&&lowerMoves[a.id];
 let drawn;
 if(active&&!e.stagger&&spec){
  const cast=env.windups?.find(h=>h.e.id===e.id&&h.a===a);
  if(spec.type==='line'){
   if(a.stage!=='recover'&&!a.contact)rush(b,s,e,a,scribe?faintBrush(s,e):0);
  }else if(spec.type==='arc'||spec.type==='burst')sweep(b,s,a,spec,scribe);
  else if(spec.type==='fan')fan(b,e,a,spec);
  const tip=cast?.tip||(scribe&&a.stage==='recover'?env.brushTip:null);
  dip(b,a,tip,scribe);
  if(a.id==='edict'&&cast?.accents?.[0])dip(b,a,cast.accents[0],false);
  mark(a);drawn=cast;
 }
 for(const f of s.fx||[]){
  if(release(e,f,scribe)||scribe&&bridgeLight(b,fight,f))mark(f);
  if(f.kind==='spawn'&&f.r===e.r*1.631&&f.tone==='fire'){
   const k=ease(f.t/f.time);
   ripple(b,paper(f,0,b.floor),f.r*(b.reduced?.79:.51+.49*k),1-k);
   mark(f);
  }
 }
 const wet=q=>!q.ally&&!q.dead&&q.owner===e.id;
 let dryScene;
 if(scribe&&s.shots?.some(wet)){
  for(const q of s.shots)if(wet(q))flyingDrop(b,q);
  dryScene={...s,shots:s.shots.filter(q=>!wet(q))};
 }
 return drawn||dryScene?{...env,windups:drawn?env.windups.filter(h=>h!==drawn):env.windups,
  dryScene}:env;
}

import {clamp,mix,wrap,PI} from '../land.js';
import {crosswash} from './whale-crosswash.js';

const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
const fin=(m,i)=>m['BrassWhaleArm'+(i>0?'R':'L')];
const gill=(m,i)=>m['BrassWhaleGill'+(i>0?'R':'L')];
const port=(m,i,place)=>place(gill(m,i),i*.339,.055,.087);

export function whaleSocket(e,m,place){
 if(e.model!=='BrassWhale')return null;
 if(e.attack.id==='rudder'){
  const i=e.flank,arm=fin(m,i);
  return {heel:place(arm,i*.582,-.113,-.267),tip:place(arm,i*1.336,-.237,-.612)};
 }
 const b=m.BrassWhaleBody;
 return {heel:place(b,0,.35,1.281),tip:place(b,0,0,1.511)};
}

// The launch still has a contact interval at a dead stop. The fins
// spread for the brake and tuck alongside the hull for a long run.
function launch(a,e,reduced){
 const wind=a.stage==='wind',live=a.stage==='live';
 const age=wind?a.wind-a.left:0,settle=wind?smooth((a.lock-a.left)/.22):1;
 const short=a.locked?settle*clamp(1-a.reach/(1.62*e.r)):0;
 const drive=wind?smooth(1-a.left/.182):1;
 const duration=a.duration||.784;
 const brake=wind?0:live?smooth(1-(duration-a.live)/Math.min(duration,.181)):1;
 const crash=wind||live?0:smooth((a.recovery-a.left)/.19);
 const thrust=(drive*(1-brake)+.53*short*drive)*(1-crash);
 const time=wind?0:a.live+(live?0:a.recovery-a.left);
 const jolt=short*smooth(time/.061)*(1-smooth((time-.061)/.164))*(reduced?.43:1);
 return {
  weight:wind?smooth(age/.316):live?1:smooth(a.left/.359),
  pitch:-.163+.218*drive+.095*short-.161*crash+.148*jolt,
  height:.214+.116*(1-drive)+.169*short-.086*crash-.038*jolt,
  fold:.713*settle-.967*short+.247*thrust-(.893-.716*short)*brake,
  fan:.325+.78*short-.356*drive-.273*short*drive+.117*brake,
  ribs:.275+.319*short-.326*drive+.193*jolt,
  tail:.071+.318*thrust-.159*brake-(a.contact?.086:0),
 };
}

// A low, tucked charge pushes a wall. A raised, open throat spits
// nine separate shots. The fins settle before the wave expires.
function exhale(s,e,push,drift){
 const a=e.attack;
 const wash=a.verbBeat&&s.fight?.strokes?.find(z=>z.owner===e.id&&z.kind===crosswash&&
  z.verbBeat===a.verbBeat&&!z.cut&&z.t<z.life);
 const held=a.stage==='wind'&&(!a.verbBeat||wash)?1-push:0;
 const wave=wash?(a.stage==='wind'?push:1-smooth((wash.t-wash.wind-.34)/.467)):0;
 const burst=a.verbBeat?0:push*(1-drift);
 return {
  wave,
  pitch:.046+held*(wash?.008:-.281)+.076*wave,
  fold:.226+held*(wash?.533:-.617)-.992*wave-.773*burst,
  fan:.146+held*(wash?.026:.331)-.127*burst,
  ribs:.096+held*(wash?-.21:.386)+.421*wave-.188*burst,
 };
}

export function poseWhale(s,e,{root,parts:m},reduced){
 const a=e.attack,b=m.BrassWhaleBody,side=e.flank;
 // These tail and gill axes have no idle writer in the old swim cycle.
 m.BrassWhaleTail.rotation.set(0,0,0);
 for(const i of [-1,1])gill(m,i).rotation.y=0;
 if(!e.hp||e.phaseTime)return;
 const deflected=s.p.who===e.id&&s.p.parryGlow&&!a;
 const rebound=deflected?smooth(s.p.parryGlow/.276):0;
 const recoilStart=deflected?1-smooth((.424-s.p.parryGlow)/.117):0;
 const loose=Math.max(rebound,smooth(e.stagger/.312),smooth(e.stun/.248));
 const shelter=loose&&e.stagger&&s.fight?.strokes?.find(z=>z.shape==='lee'&&z.rested&&z.owner===e.id&&z.t<z.life);
 const slip=shelter?1-smooth((shelter.t-shelter.wind)/.214):0;
 const rush=a?.id==='baleen',slap=a?.id==='rudder',blow=a?.id==='bubbles';
 // The original swim cycle can rock the low flipper through the boards.
 // Keep the belly buoyant as the wheel and tail propel it back into range.
 const idle=Math.sin(s.now*2.184+e.id)*(reduced?.42:1);
 const sea=Math.sin(s.now*3.049+e.id)*(reduced?.49:1);
 const wind=a?.stage==='wind',live=a?.stage==='live',rest=a?.stage==='recover';
 const weight=wind?smooth((a.wind-a.left)/.323):live?1:rest?smooth(a.left/.359):loose;
 const push=wind?smooth(1-a.left/.18):a?1:0;
 const drift=live?smooth(a.live/.159):rest?1:0;
 const stroke=rush?launch(a,e,reduced):blow?exhale(s,e,push,drift):null;
 const wave=stroke?.wave??0;
 const w=stroke?.weight??weight;
 const lean=slap?side*(.172-.368*push+.113*drift):side*mix(loose*.269*(1-slip),-.196,recoilStart);
 const turn=slap?side*(.399-.481*push-.793*drift):-.082*side*recoilStart;
 const pitch=stroke?.pitch??(loose?mix(.196-.359*slip,.072,recoilStart):.072*push);
 const lift=stroke?.height??(slap?.351-.123*push:loose?.189+.039*recoilStart+.141*slip:.214+.193*wave);
 const recoil=clamp(e.recoil/.219)*(reduced?.038:.099);
 root.position.y=(e.floor||0)+e.z+.023+mix(.202+.092*idle,lift,w);
 root.rotation.x=0;root.rotation.z=0;
 if(a)root.rotation.y=PI*.5-e.a-wrap(a.a-e.a)*w;
 b.rotation.set(mix(.075*idle,pitch,w)-recoil,mix(.053*sea,turn,w),mix(.081*sea,lean,w),'YXZ');
 b.scale.lerp({x:1,y:1,z:1},w);
 const tail=m.BrassWhaleTail.rotation;
 tail.x=mix(.121*idle,stroke?.tail??(blow?.163-.348*wave:.16),w);
 tail.y=mix(.232*sea,-turn*.72+side*loose*.46*(1-recoilStart),w);
 for(const i of [-1,1]){
  const arm=fin(m,i).rotation,g=gill(m,i).rotation,lead=slap&&i===side;
  const yaw=stroke?.fold??(lead?-.219-1.632*push-.192*drift:.314);
  const fan=stroke?.fan??(lead?1.183-1.254*push+.309*drift:
   loose?i===side?.962:-.096:.171);
  const near=i===side;
  const pitchArm=mix(lead?.13-.277*push:.039,near?-.147:.039,recoilStart);
  const turnArm=mix(mix(yaw,.713,slip),near?-2.071:.314,recoilStart);
  const rollArm=mix(mix(fan,.325,slip),near?-.071:.171,recoilStart);
  arm.set(mix(.094*sea,pitchArm,w),mix(.083*i*idle,i*turnArm,w),
   mix(i*(.093+.161*idle),i*rollArm,w),'YXZ');
  g.z=mix(g.z,i*(stroke?.ribs??(loose?-.218+.391*recoilStart+.493*slip:.173)),w);
  g.y=-i*w*wave*.551;
 }
 // Vent only for waves actually emitted by this landing. The separate
 // pressure well can cancel the launch during windup and never vents here.
 if(!rush||!rest)return;
 const jets=s.fight?.strokes?.filter(z=>z.kind==='foam'&&z.owner===e.id&&!z.hit&&!z.cut&&z.t<z.life);
 if(!jets?.length)return;
 const outlets=[];
 for(const z of jets){
  const i=wrap(z.a-a.a)>0?-1:1,t=smooth(z.t/z.wind),puff=smooth(1-(z.wind-z.t)/.173);
  const g=gill(m,i).rotation,r=fin(m,i).rotation;
  g.z+=i*(.847*t-.542*puff)*w;
  g.y-=i*.393*t*w;
  r.y=mix(r.y,-i*.434,w*smooth(z.t/.267));
  r.z+=i*(.547*t-.612*puff)*w;
  outlets.push({i,id:z.id,power:(.143+.692*t)*smooth(a.left/.092)});
 }
 return outlets;
}

export function ventWhale(item,outlets,beams,place){
 item.root.updateMatrixWorld(true);
 for(const {i,id,power} of outlets){
  const q=port(item.parts,i,place);
  beams.push({...q,w:power,wick:true,whaleOutlet:id});
 }
}

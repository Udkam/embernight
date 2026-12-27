import {lowerMoves} from './cast.js';
import {summitFight,summitAction} from './summit-cue.js';

const {min,max,sin,PI}=Math;
const ease=n=>{const x=min(1,max(0,n));return x*x*(3-2*x);};
const posed=new WeakSet();

// An interrupted bird can still have a pending attack. Its wind-up is
// paused by the simulation; do not animate with a separate age counter.
export function summitBeat(e){
 const a=e.attack;
 if(!e.hp||!a||e.gather>0||e.stagger)return;
 const ram=e.model==='Musk'&&a.id==='muskRam',hook=e.model==='Musk'&&a.id==='muskHook';
 const bird=e.model==='Icicle'&&a.id==='frostBeak';
 if(!ram&&!hook&&!bird)return;
 const wind=a.stage==='wind',live=a.stage==='live',back=a.stage==='recover';
 const crash=e.stun>0&&(ram&&back||bird&&wind);
 if(!crash&&!summitAction(e))return;
 const duration=a.duration||lowerMoves[a.id].release;
 const load=wind?min(1,a.winded/a.wind):1;
 const push=wind?0:live?min(1,a.live/duration):1;
 const reset=back?max(0,1-a.left/a.recovery):0;
 const brace=crash?min(1,e.stun/(bird?.528:.547)):0;
 return {load,push,reset,brace,ram,hook,bird,live,back,locked:a.locked};
}

function plantHoof(e,item,lift,amount){
 const {root,parts}=item;
 root.updateWorldMatrix(true,true);
 let foot=Infinity;
 for(const key of ['MuskArmL','MuskArmR','MuskLegL','MuskLegR','MuskHead']){
  const mesh=parts[key],p=mesh.geometry.attributes.position,m=mesh.matrixWorld.elements;
  for(let i=0;i<p.count;i++)foot=min(foot,m[1]*p.getX(i)+m[5]*p.getY(i)+m[9]*p.getZ(i)+m[13]);
 }
 root.position.y+=amount*((e.floor||0)+(e.z||0)+.015+lift-foot);
}

function antlers(e,item,q,quiet){
 const m=item.parts,side=e.flank<0?-1:1;
 const {load,push,reset,brace,hook}=q;
 const bind=ease(load/.698),spring=ease(push/.334),land=ease((push-.535)/.465);
 const weight=sin(PI*push),recover=1-ease(reset/.873);
 const big=quiet?.514:1;
 const skid=sin(PI*ease(reset/.78));
 const stumble=sin(PI*ease(1-brace))*big,down=ease(brace/.47);
 const body=m.MuskBody,head=m.MuskHead;
 // A long charge rakes the ground with one hand, then puts both antlers
 // on the locked bearing. A hook cocks one cheek and sweeps across it.
 const bow=bind*(1-spring),low=(.76*bind+.24*ease((load-.394)/.415))*recover;
 const neck=hook?side*(.713*bow-.737*ease(push/.769)*recover):side*(.437*stumble-.144*skid);
 const scrape=sin(PI*ease((load-.041)/.411))*big;
 const tuck=hook?-.229*bow+.307*land*recover:.278*low-.165*weight+.189*skid;
 body.rotation.set(tuck+.167*stumble,neck*.266,side*(.276*stumble-.129*skid+.082*scrape),'YXZ');
 body.scale.set(1+.067*down,1-(hook?.084:.149)*bow-.058*stumble,1+.107*weight);
 const pitch=hook?.396*bow-.519*weight+.106*land*recover:.804*low-.329*land*recover-.633*down+.159*skid;
 head.rotation.set(pitch,neck,-.412*neck,'YXZ');
 m.MuskTail.rotation.set(-.406*bow+.47*spring*recover,neck*.816,.274*stumble);
 for(const [k,name] of [[-1,'L'],[1,'R']]){
  const front=m['MuskArm'+name],back=m['MuskLeg'+name];
  const dig=k===side?scrape:0;
  front.rotation.x=(hook?-.673:-.355)*bow-.785*dig-.823*weight+.313*skid+.178*k*stumble;
  front.rotation.z=k*(.21*bow+.321*skid+.264*stumble);
  back.rotation.x=(hook?.287:.391)*bow+.882*weight-.292*skid;
 }
 plantHoof(e,item,(hook?.033:.147)*big*weight,ease(load/.153)*(1-ease((reset-.81)/.19)));
}

function iceBird(e,item,q,quiet){
 const {parts:m,root}=item,{load,push,reset,brace}=q;
 const held=ease(load/.824)*(1-ease(push/.61)),snap=ease(push/.412)*(1-ease(reset/.784));
 const stalled=ease(brace/.29),strike=sin(PI*ease(1-brace)),side=e.flank<0?-1:1;
 const beat=quiet?.488:1;
 const open=held*(1-stalled);
 const fan=sin(PI*push);
 // Turn one wing edge-on when struck; the other drops near the ground.
 // The folded beak and both primaries come back before firing resumes.
 m.IcicleBody.rotation.set(-.406*open+.583*snap+.294*stalled,side*.232*strike,
  side*(.607*stalled+.41*strike*beat),'YXZ');
 m.IcicleHead.rotation.set(.494*open-.316*snap+.218*stalled,0,side*.216*strike);
 m.IcicleTail.rotation.set(-.552*open+.443*snap,0,-side*.724*stalled);
 root.position.y+=(.154*open-.274*fan-.817*stalled-.224*strike)*beat;
 for(const [k,name] of [[-1,'L'],[1,'R']]){
  const wing=m['IcicleWing'+name],leg=m['IcicleLeg'+name];
  const crumple=k===side?1.245:-.423;
  wing.rotation.set(.184*open-.444*snap,k*(.622*open-.674*snap+.466*stalled),
   k*(.622*open-.962*snap+crumple*stalled+.21*strike));
  leg.rotation.x=.61*open-.358*fan-.68*stalled;
 }
}

export function poseSummit(s,e,item,quiet){
 const m=item.parts;
 if(posed.delete(item)){
  m[e.model+'Tail'].rotation.set(0,0,0);
  if(e.model==='Musk')m.MuskArmL.rotation.z=m.MuskArmR.rotation.z=0;
 }
 if(!summitFight(s))return;
 const q=summitBeat(e);if(!q)return;
 posed.add(item);
 // A rolled root displaces the beak by several degrees even when the
 // joint itself is level. Plant along the real bearing before it locks.
 if(!q.hook&&!q.brace)item.root.rotation.z*=1-ease(q.load/.37)*(1-ease(q.reset/.72));
 if(q.bird)iceBird(e,item,q,quiet);else antlers(e,item,q,quiet);
}

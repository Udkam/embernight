import {chargeReady} from '../catalog.js';
import {handJoints,moonCut,sample} from '../moonblade-trail.js';
import {martenMotion} from './marten-motion.js';
import {dashBlink,hookSlam,martenDash,martenImpacts} from './spring-marten-fx-dash.js';
import {slipChance} from './spring-slip.js';
import {slipPetals,slipRing} from './spring-marten-fx-slip.js';
import {hook,bevelPoint,pinBlade,swordWake} from './spring-blade-ink.js';

const {min,max,sin,cos,PI,hypot,abs,ceil}=Math;
const unit=x=>max(0,min(1,x));
const ease=x=>{const t=unit(x);return t*t*(3-2*t);};
const rice=[1,.947,.721],brass=[1,.526,.127];
const jade=[.117,.914,.791],white=[.862,1,.961];
const malachite=[.016,.191,.166],umber=[.311,.116,.033];
const at=(p,c,a)=>[p.x,p.y,p.z,c,a];
const toward=(p,q,u,c,a)=>[p.x+(q.x-p.x)*u,p.y+(q.y-p.y)*u,p.z+(q.z-p.z)*u,c,a];
const extra=new Set(['chase','lift','dive','cleave','quake','undertow']);
const single=key=>moonCut(key)||extra.has(key);
const playerCut=f=>f.kind==='cut'&&!f.enemy&&!f.sickle&&f.index===0&&single(f.key);
const wheelCut=f=>f.kind==='cut'&&!f.enemy&&f.sickle&&f.key==='wheel';
const replaced=f=>playerCut(f)||dashBlink(f)||hookSlam(f)||slipRing(f);

const spur=bevelPoint(1.41,.451),spine=bevelPoint(1.226,.248);

// Replace the wide inner wash with a short, tapered return on the back
// of the hook. Leave clear air between this stroke and the longer tip.
function backhand(path,key,trace,dye,gain,quiet,detail,ink){
  const end=path.length-1;
  const count=min(end,quiet?2:!detail?3:key==='draw'?4:key==='lift'?6:5);
  let prev;
  for(let i=0;i<=count;i++){
    const q=path[end-count+i],a=spur(q),b=spine(q),u=i/count;
    const width=(.26+.74*sin(PI*u))*(quiet?.23:.34);
    const power=gain*ease(u*2.23);
    const row=[at(a,rice,.89*power),toward(a,b,width,white,.21*power),
      toward(a,b,width*1.86,ink,0)];
    if(prev){
      trace.ribbon(prev[0],prev[1],row[0],row[1]);
      if(!quiet)dye.ribbon(prev[1],prev[2],row[1],row[2]);
    }
    prev=row;
  }
}

function gild(arm,place,trace,charge,gain,still){
  const u=unit(charge/chargeReady),ready=charge>=chargeReady;
  const pulse=still||!ready?0:1-ease((charge-chargeReady)/.095);
  const end=(hook.length-1)*(still?1:u);
  const level=gain*(ready?.86+.14*pulse:.34+.44*u);
  arm.updateWorldMatrix(true,false);
  let last;
  for(let i=0;i<=Math.ceil(end);i++){
    const k=min(i,end),j=min(hook.length-2,Math.floor(k)),v=k-j;
    const [a,b]=hook[j],[c,d]=hook[j+1];
    const z=a+(c-a)*v,y=b+(d-b)*v;
    const w=(.07+.036*Number(ready)+.035*pulse)*(.64+.36*sin(PI*k/(hook.length-1)));
    const turn=Math.atan2(d-b,c-a),dy=-cos(turn)*w,dz=sin(turn)*w;
    const edge=at(place(arm,0,y,z),ready?rice:brass,level);
    const rim=at(place(arm,0,y+dy,z+dz),brass,level*.41);
    const tip=at(place(arm,0,y+2*dy,z+2*dz),brass,0);
    if(last){
      trace.ribbon(last[0],last[1],edge,rim);
      trace.ribbon(last[1],last[2],rim,tip);
    }
    last=[edge,rim,tip];
  }
  if(!ready||still)return;
  // One hooked glint grows from the sharpened point on the ready beat.
  // Split its facets across the steel so it survives an edge-on view.
  const len=.18+.134*pulse;
  const facet=(x,y,z,c,a)=>at(place(arm,x,.498+y,1.801+z),c,level*a);
  trace.ribbon(facet(0,-len,-len*.69,brass,0),facet(.054,0,-.03,brass,.61),
    facet(-.034,.014,.041,rice,1),facet(0,len,len*.49,rice,0));
  trace.ribbon(facet(-len*.63,.053,.011,brass,0),facet(0,-.041,.018,rice,.84),
    facet(0,.02,-.024,rice,1),facet(len*.63,-.053,-.011,brass,0));
}

// For actions outside moonSampler's four combat strokes, replay just the
// actual pivots of the weapon and supporting legs. Never rewind the actor.
function history(hero,hand,pose,place,p,t,frame,index){
  const g=p.swing,beat=g.beats[index],quiet=frame.reduced;
  // The planted turn decelerates into beat two. Reach farther back there,
  // but stop short of the change of direction before the returning edge.
  const steps=g.key==='wheel'?(quiet?2:index===1?8:5):0;
  const back=steps?steps/120:quiet?.033:g.key==='lift'?.102:g.key==='quake'?.087:moonCut(g.key)?.069:.079;
  const start=max(g.t-back,steps?0:beat-(moonCut(g.key)?.037:back*.72),g.faceAt||0,0);
  const n=steps?min(steps,frame.quality===0?5:8):quiet?3:min(frame.quality===0?5:11,max(3,ceil((g.t-start)*120)));
  const swing={...g},body={...p,swing},path=[];
  for(let i=0;i<n;i++){
    const at=start+(g.t-start)*i/n,ago=(g.t-at)/(g.scale||1);
    const q=martenMotion(p,ago,t);
    // When a fresh visit or a teleport has discarded part of the action,
    // never substitute the present pose at the missing historical position.
    if(!q.tracked||q.pose?.swing?.key!==g.key)continue;
    body.x=q.x;body.y=q.y;body.z=q.z;body.floor=q.floor;
    body.a=q.yaw;body.charge=q.charge;body.hurt=q.hurt;
    swing.t=at;swing.beat=at<beat?index:index+1;
    pose(hand,body,quiet?t:t-ago,p,ago,quiet);
    path.push(sample(hand.parts.Moonblade,place));
  }
  path.push(sample(hero.parts.Moonblade,place));
  return path;
}

// A cut has two separated strokes: the outer bevel on the tip, and the
// darker swash in from the belly. The middle is left open over enemy tells.
function crescent(path,f,trace,dye,gain,quiet,detail,slip,frame,s){
  const lift=f.key==='lift',heavy=f.key==='quake'||f.key==='cleave'||f.key==='dive';
  const wheel=f.key==='wheel',reverse=f.key==='draw'||f.key==='dive'||lift&&slip;
  const gold=heavy||f.tone==='gold'||lift&&slip,rim=gold?brass:jade,edge=gold||wheel&&f.index===2?rice:white;
  const ink=gold?umber:malachite;
  if(!quiet)swordWake(path,f,dye,gain,reverse,gold,detail,trace,frame,s);
  else {
    // Keep the existing, narrow two-line read for reduced motion.
    let last;
    for(let i=0;i<path.length;i++){
      const {tip,belly}=path[i],u=i/(path.length-1);
      const w=.126*(.081+.87*sin(PI*u)+.29*u),a=gain*ease(u*2.4);
      const row=[at(tip,edge,.96*a),toward(tip,belly,(reverse?.71:.31)*w,rim,.84*a),
        toward(tip,belly,w,rim,.03*a)];
      if(last){
        trace.ribbon(last[0],last[1],row[0],row[1]);
        if(!reverse)trace.ribbon(last[1],last[2],row[1],row[2]);
      }
      last=row;
    }
  }
  if(reverse)backhand(path,f.key,trace,dye,gain,quiet,detail,ink);
}

// Draw into vapor's two existing batches. All sockets and history samples
// already carry their world height, including the grade below the player.
export function springMartenFx(hero,pose,place){
  let hand;
  return (s,t,frame,env,trace,dye,tell)=>{
    const p=s.p,arm=hero.parts.Moonblade;
    if(!s.spring||!s.run||s.cut||s.ending||s.death||!p?.hp||!hero.root.visible||!arm.visible||
       frame.mode!=='play'||frame.atlas||frame.subject||frame.wardrobe||frame.ferry||frame.river||
       frame.home||frame.hide||frame.frontGarden||s.tide?.relaying)return null;
    const gain=tell?.56:env.clash?.mark?.t<.11?.64:1;
    const g=p.swing,quiet=frame.reduced,detail=!quiet&&!tell&&frame.quality!==0;
    trace.base(0);dye.base(0);
    const choice=p.charge>=chargeReady?null:slipChance(s);
    if(!quiet)martenDash(s,trace,dye,gain,detail,choice);
    if(choice)slipPetals(p,choice,trace,dye,p.charge?gain*.64:gain,detail,quiet);
    const jumps=martenImpacts(s,trace,dye,gain,detail,quiet);
    // The next contact can start while the previous .214 s cut is alive.
    // Leave just the latest perimeter to vapor, even if a guard cancels.
    const wheel=s.fx.findLast(wheelCut);
    const skip=jumps||wheel?f=>replaced(f)||wheelCut(f)&&f!==wheel||!!jumps?.includes(f):replaced;
    if(p.charge>0)gild(arm,place,trace,p.charge,gain,quiet);
    if(g?.key==='quake'&&!g.beat)gild(arm,place,trace,chargeReady+.1+g.t,gain*.83,quiet);
    if(p.dodge||!g?.beat)return skip;
    const spin=g.key==='wheel';
    if(spin?wheel?.index!==g.beat-1:!single(g.key))return skip;
    const f=spin?wheel:s.fx.findLast(v=>playerCut(v)&&v.key===g.key);
    if(!f||hypot(f.x-p.x,f.y-p.y)>1.49||abs((f.floor||0)-(p.floor||0))>.584)return skip;
    const age=g.t-g.beats[f.index],span=spin?(quiet?.051:.081):quiet?.078:f.heavy?.138:.111;
    if(age<0||age>=span)return skip;
    const arc=env.blade;
    const reuse=arc?.stroke===f.serial&&arc.path;
    const path=reuse||history(hero,hand??=handJoints(hero),pose,place,p,t,frame,f.index);
    if(path.length<2)return skip;
    const power=reuse?arc.power:(1-ease((age/span-.47)/.53))*(quiet?.57:1);
    if(!quiet&&f.hit)pinBlade(s,f,path,ago=>{
      const q=martenMotion(p,ago,t);
      if(!q.tracked||q.pose?.swing?.key!==g.key)return null;
      const swing={...g,t:g.t-ago*(g.scale||1),beat:ago<=f.t?g.beat:g.beat-1};
      const body={...p,swing,x:q.x,y:q.y,z:q.z,floor:q.floor,a:q.yaw,charge:q.charge,hurt:q.hurt};
      hand??=handJoints(hero);
      pose(hand,body,t-ago,p,ago,false);
      return sample(hand.parts.Moonblade,place);
    });
    crescent(path,f,trace,dye,power*gain*(f.hit?.83:1),quiet,detail,g.slip,frame,s);
    return skip;
  };
}

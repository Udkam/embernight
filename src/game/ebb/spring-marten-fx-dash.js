import {dodgeArrival} from '../land.js';
import {martenMotion} from './marten-motion.js';
import {dashBed,dashFloor,dashPad,kickWater} from './spring-marten-fx-water.js';
import {slipRing} from './spring-marten-fx-slip.js';

const {sin,cos,PI,hypot,min,max,abs}=Math;
const rice=[.827,1,.901],foam=[.174,.801,.927];
const celadon=[.148,.811,.705],ink=[.026,.119,.118],brass=[1,.627,.199];
const bark=[.201,.072,.028];

// swordsman.dodgeTick emits this one record at the *accepted* endpoint.
// The teleport, mirror, boss blink and delayed bell share the kind only.
export const dashBlink=f=>f.kind==='blink'&&!f.enemy&&f.time===.148&&f.tone==='mint'&&!!f.to;
// The short slam from quake or dive, never an enemy, jar, ember field or
// the larger third-bell wave. Its source cut expires before the smash does.
export const hookSlam=f=>f.kind==='smash'&&!f.enemy&&f.time===.487&&f.r===1.784&&
  (f.tone==='mint'||f.tone==='gold');

// Read a swept pair of edges from accepted poses. The oldest point dries
// first. Stop at stalled motion, discontinuities and unrelated leaps.
function passage(p,elapsed,age,level,detail,choice,trace,dye){
  const span=min(.119,elapsed),n=detail?8:5;
  const gain=level*(1-age/.075)*min(1,elapsed/.043)*(choice?.64:1);
  const path=[];
  for(let i=0;i<=n;i++){
    const q=martenMotion(p,age+span*(1-i/n));
    if(!q.tracked||q.leap)return;
    const prev=path.at(-1);
    if(prev){
      const d=hypot(q.x-prev.x,q.y-prev.y);
      if(d>.94||abs(q.floor+q.z-prev.floor-prev.z)>.48)return;
      if(d<.009)continue;
    }
    path.push(q);
  }
  const end=path.length-1;
  if(end<2)return;
  const side=path[end].launch?.support??1;
  let last;
  for(let i=0;i<=end;i++){
    const q=path[i],a=path[max(0,i-1)],b=path[min(end,i+1)];
    const dx=b.x-a.x,dy=b.y-a.y,len=hypot(dx,dy);
    if(len<.008)return;
    const nx=-side*dy/len,ny=side*dx/len;
    const v=i/end,wing=sin(PI*v),flight=min(1,q.z/.211);
    const arc=wing*(.53+.47*flight);
    const speed=min(1,len/max(.001,24*(b.t-a.t)));
    const push=.18+(.25+.12*speed)*wing+.12*flight;
    const w=(.053+.102*speed)*arc;
    const z=q.floor+.056+.67*q.z+arc*(.14+.06*side);
    const k=gain*arc*(.3+.7*speed);
    const point=(u,h,c,power)=>[q.x+u*nx,q.y+u*ny,z+h,c,power*k];
    const row=[
      point(push-w*1.5,-w*.58,ink,0),
      point(push-.22*w,.04*w,ink,.72),
      point(push,.32*w,choice?brass:celadon,.55),
      point(push+.23*w,.45*w,rice,.18)
    ];
    // The second edge breaks off the opposite heel and folds underneath.
    const spur=detail&&i>0&&i<end;
    if(spur){
      const r=push*.71+.063*sin(PI*v*2);
      row.push(point(-r,-w*.9,celadon,.1),point(-r-.19*w,-w*.67,choice?brass:rice,.44));
    }
    if(last){
      dye.ribbon(last[0],last[1],row[0],row[1]);
      if(detail)trace.ribbon(last[1],last[2],row[1],row[2]);
      trace.ribbon(last[2],last[3],row[2],row[3]);
      if(spur&&last[4])trace.ribbon(last[4],last[5],row[4],row[5]);
    }
    last=row;
  }
}

export function martenDash(s,trace,dye,level,detail,choice){
  const p=s.p,d=p.dodge;
  // Keep the point where the blade passed independent of both feet. A
  // dry-bank graze can end with a wet landing, and conversely.
  const hit=choice&&s.fx.findLast(slipRing);
  if(hit&&hit.t<.14){
    const site=dashBed(p,hit);
    if(site?.wet)kickWater(p,site,hit.a+PI,hit.t,.14,level,false,trace,dye,!detail);
  }
  if(d?.start){
    const root=martenMotion(p,d.t);
    const travelled=hypot(p.x-d.start.x,p.y-d.start.y);
    const gain=level*min(1,travelled/.76);
    // Contact cannot wipe out the crumbs already thrown by the rear pad.
    // As the new cue unfolds, let its two creases take over the budget.
    const fade=hit?max(0,1-hit.t/.052):1;
    if(fade&&d.t<.159&&root.tracked&&hypot(root.x-d.start.x,root.y-d.start.y)<.32){
      const support=martenMotion(p).launch?.support??1;
      const site=dashBed(p,dashPad(root,support));
      kickWater(p,site,d.a+PI,d.t,.159,gain*fade,detail&&!hit,trace,dye);
    }
    if(travelled>.32)passage(p,d.t,0,gain,detail,choice,trace,dye);
    return;
  }
  const landing=s.fx.findLast(dashBlink);
  if(!landing||landing.t>=landing.time)return;
  const {t:age,to,a}=landing;
  // Consuming the choice just after touchdown must not resurrect the
  // ordinary landing underneath a rising blade or a new guard.
  if(!choice&&s.fx.some(f=>slipRing(f)&&f.serial<landing.serial&&
    f.t>=age&&f.t-age<=dodgeArrival.duration+.009))return;
  const foot=martenMotion(p,age);
  if(!foot.tracked||hypot(foot.x-to.x,foot.y-to.y)>.32)return;
  const dxy=hypot(to.x-landing.x,to.y-landing.y);
  const gain=level*min(1,dxy/.76);
  if(age<.075&&dxy>.32)passage(p,dodgeArrival.duration,age,gain,detail,choice,trace,dye);
  const site=dashBed(p,dashPad(foot,foot.padliftL<foot.padliftR?-1:1));
  // Split the bead budget only when a wet counter mark is already active
  // at touchdown. LOD stays fixed for the lifetime of each landing.
  const shared=!!hit&&hit.t-age<.14&&dashBed(p,hit)?.wet;
  if(!choice||site?.wet)kickWater(p,site,a,age,landing.time,gain,detail,trace,dye,shared);
}

// A raised lip follows the direction of impact. Leave the centre clear for
// the actual hook and the contact mark. The old uniform ring had twelve
// simultaneous shafts of light, masking the hand and the end of the cut.
function impact(s,f,cut,trace,dye,level,detail){
  const u=f.t/.247,wave=1-(1-u)**3;
  const site=dashBed(s.p,f),floor=site?.floor??f.floor??0;
  const wet=site?.wet,light=level*(1-u*u);
  if(wet||detail)kickWater(s.p,site,cut.a,f.t,.247,level*.83,detail,trace,dye);
  const dx=cos(cut.a),dy=sin(cut.a),n=detail?7:4;
  for(const side of [-1,1]){
    let last;
    for(let i=0;i<=n;i++){
      const v=i/n,bend=sin(PI*v);
      // Seen from behind, the hood occludes the first half metre of the
      // strike. Let both broken tips sweep past it, within the old radius.
      const d=(1.39+.10*side)*(.46+.54*wave)*(.43*bend+v);
      const along=(v-.52)*(.84+.42*wave)+.22*side*bend;
      const x=f.x+dx*along-dy*d*side,y=f.y+dy*along+dx*d*side;
      const h=dashFloor(s.p,x,y,floor)+.049;
      const a=light*bend,w=(.182-.087*u)*bend;
      const crest=(.094+.142*sin(PI*u))*bend*(.79+.21*sin(v*11+side*1.32+wave));
      const row=[[x-w*dx,y-w*dy,h,wet?ink:bark,a*.83],
        [x,y,h+crest*.36,wet?foam:brass,a*.52],
        [x+w*dx,y+w*dy,h+crest,rice,a*.31]];
      if(last){
        dye.ribbon(last[0],last[1],row[0],row[1]);
        trace.ribbon(last[1],last[2],row[1],row[2]);
      }
      last=row;
    }
  }
}

// A flurry can legitimately cross the entire distance in one step. Draw
// only its accepted chord, arched and tapered, without extrapolating a hit.
function skipStroke(p,f,cut,trace,level,detail){
  const dx=f.to.x-f.x,dy=f.to.y-f.y,d=hypot(dx,dy);
  if(d<.32||f.t>=.145)return;
  const age=f.t/.145,lean=cut.side*min(.376,.084*d),n=detail?12:6;
  let last;
  for(let i=0;i<=n;i++){
    const v=i/n,k=age*.49+v*(1-age*.49),bend=sin(PI*k);
    const a=level*(1-age)**2*sin(PI*v),w=lean*bend;
    const x=f.x+dx*k-dy*w/d,y=f.y+dy*k+dx*w/d;
    const z=dashFloor(p,x,y,f.floor||0)+.16+(.26+.13*cut.side)*bend;
    const width=.057*bend*cut.side;
    const row=[[x,y,z,celadon,0],[x-dy*width/d,y+dx*width/d,z+.087*bend,celadon,.44*a],
      [x-dy*width*.59/d,y+dx*width*.59/d,z+.114*bend,rice,.37*a]];
    if(last){
      trace.ribbon(last[0],last[1],row[0],row[1]);
      trace.ribbon(last[1],last[2],row[1],row[2]);
    }
    last=row;
  }
}

export function martenImpacts(s,trace,dye,gain,detail,quiet){
  let jumps;
  for(const f of s.fx){
    if(!quiet&&hookSlam(f)&&f.t<.247){
      const hit=s.fx.find(q=>q.serial+1===f.serial&&q.t===f.t&&q.kind==='cut'&&!q.enemy&&
        (q.key==='quake'||q.key==='dive'));
      if(hit)impact(s,f,hit,trace,dye,gain,detail);
    }
    if(f.kind!=='blink'||f.enemy||f.time!==.27||f.tone!=='mint'||!f.to)continue;
    const cut=s.fx.find(q=>q.kind==='cut'&&!q.enemy&&q.key==='flurry'&&q.t===f.t&&
      q.x===f.to.x&&q.y===f.to.y&&q.serial>f.serial);
    if(!cut)continue;
    (jumps??=[]).push(f);
    if(!quiet)skipStroke(s.p,f,cut,trace,gain,detail);
  }
  return jumps;
}

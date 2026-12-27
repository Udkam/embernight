import {areas,dodgeArrival} from '../land.js';
import {gradeSupport} from '../tide/ground.js';
import {martenMotion} from './marten-motion.js';
import {springFieldAt} from './spring-fields.js';

const {sin,cos,PI,hypot,min,max,abs}=Math;
const rice=[.827,1,.901],foam=[.174,.801,.927],blue=[.025,.147,.212];
const celadon=[.148,.811,.705],ink=[.026,.119,.118],brass=[1,.627,.199];
const bark=[.201,.072,.028],russet=[.599,.182,.047],husk=[.857,.468,.123];

// swordsman.dodgeTick emits this one record at the *accepted* endpoint.
// The teleport, mirror, boss blink and delayed bell share the kind only.
export const dashBlink=f=>f.kind==='blink'&&!f.enemy&&f.time===.148&&f.tone==='mint'&&!!f.to;
// The short slam from quake or dive, never an enemy, jar, ember field or
// the larger third-bell wave. Its source cut expires before the smash does.
export const hookSlam=f=>f.kind==='smash'&&!f.enemy&&f.time===.487&&f.r===1.784&&
  (f.tone==='mint'||f.tone==='gold');

// Interior of the painted garden basin, as in garden-vfx.inPool. A low
// wooden road can be below zero without being under water.
function pool(q){
  const x=q.x-areas.Aurora.x,y=q.y-areas.Aurora.y;
  return abs(q.floor)<.06&&hypot((x-.372*y+.552+.737*sin(y*.56))*.125,(y+3.43)*.112)<.84;
}

function spray(q,a,u,level,detail,trace,dye){
  // Broken, forward-curling lips leave the centre of the water clear.
  for(const side of [-1,1]){
    const n=detail?7:4,r=.177+(.54+.11*side)*Math.sqrt(u);
    let last;
    for(let i=0;i<=n;i++){
      const v=i/n,span=sin(PI*v),dir=a+side*(.29+v*1.89);
      const w=span*(1-u*.72),d=r*(.78+.22*v);
      const x=q.x+d*cos(dir),y=q.y+d*sin(dir),z=q.floor+.054;
      const h=w*(.076+.227*sin(PI*u));
      const alpha=level*span;
      const row=[[x,y,z,blue,alpha*.71],
        [x+.14*w*cos(dir),y+.14*w*sin(dir),z+h,foam,alpha*.51],
        [x+.17*w*cos(dir),y+.17*w*sin(dir),z+h+.039*w,rice,alpha]];
      if(last){
        dye.ribbon(last[0],last[1],row[0],row[1]);
        trace.ribbon(last[1],last[2],row[1],row[2]);
      }
      last=row;
    }
  }
}

function scatter(q,a,u,level,detail,trace,dye,foot){
  // The two free fields already lift seed husks and carry wet pigment.
  if(springFieldAt(q.x,q.y))return;
  const gain=level*(1-u*u);
  if(pool(q))return spray(q,a,u,gain,detail,trace,dye);
  // Each leaf folds about an off-centre vein. The dark face turns over
  // slightly later than the ochre lip as it falls back onto the bank.
  for(let i=0;i<(detail?3:1);i++){
    const side=i===1?-1:1,dir=a+side*(.758+.57*i),spin=dir+side*(u*2.67+.59*i);
    const d=.193+(1-(1-u)**2)*(.629-.098*i);
    const x=q.x+cos(dir)*d,y=q.y+sin(dir)*d;
    const ground=gradeSupport({x,y},.02,q.floor,foot)?.floor??q.floor;
    const h=ground+.071+(.357-.082*i)*sin(PI*u);
    const w=.071-.012*i,l=.362-.052*i,roll=sin(5.21*u+2.29*i);
    const point=(v,r,z,c,alpha)=>[x+cos(spin)*l*v-sin(spin)*w*r,
      y+sin(spin)*l*v+cos(spin)*w*r,h+z,c,gain*alpha];
    const root=point(-.47,0,-.036,bark,.71),mid=point(-.05,0,.032,husk,1);
    const tip=point(.53,0,.027*roll,husk,.54);
    dye.ribbon(root,point(-.11,-1,-.042*roll,bark,.94),mid,tip);
    dye.ribbon(root,mid,point(.06,.77,.041*roll,russet,.86),tip);
    if(detail)trace.ribbon(root,mid,point(.08,.23,.024,brass,.38),tip);
  }
}

// No accumulator: hitting a wall, drawing twice, and resuming after a
// freeze all use the same collision-resolved segment of motion history.
function passage(p,elapsed,age,a,level,detail,trace,dye){
  const span=min(.121,elapsed),n=detail?11:6;
  const wide=!!(p.crossed||p.dodge?.graze);
  const gain=level*(1-age/.075)*min(1,elapsed/.048);
  const dx=-sin(a),dy=cos(a);
  let last,far;
  for(let i=0;i<=n;i++){
    const v=i/n,ago=age+span*(1-v),q=martenMotion(p,ago);
    if(!q.tracked)return;
    const wave=sin(PI*v),lift=sin(PI*min(1,(elapsed-span*(1-v))/.166));
    const w=wave*(wide?.19:.145),r=.067+.476*wave+.094*lift;
    const z=q.floor+.083+q.z*.83+wave*(wide?.277:.124);
    const alpha=gain*wave;
    const point=(u,h,c,k)=>[q.x+u*dx,q.y+u*dy,z+h,c,alpha*k];
    const row=[point(r-1.73*w,-.076*wave,ink,0),point(r-.28*w,0,ink,.65),
      point(r,.021*wave,wide?brass:celadon,.44),point(r+.49*w,.064*wave,rice,.79)];
    const tail=detail&&i>2&&i<n?[point(-r*.87,.052*wave,celadon,0),
      point(-r-.24*w,.104*wave,wide?brass:rice,.42)]:null;
    if(last){
      // A reset in the motion history never draws a chord across the map.
      const d=hypot(row[2][0]-last[2][0],row[2][1]-last[2][1]);
      if(d>.94||abs(row[2][2]-last[2][2])>.48)return;
      dye.ribbon(last[0],last[1],row[0],row[1]);
      trace.ribbon(last[1],last[2],row[1],row[2]);
      trace.ribbon(last[2],last[3],row[2],row[3]);
      if(tail&&far)trace.ribbon(far[0],far[1],tail[0],tail[1]);
    }
    last=row;far=tail;
  }
}

export function martenDash(s,trace,dye,level,detail){
  const p=s.p,d=p.dodge;
  if(d?.start){
    const root=martenMotion(p,d.t);
    const travelled=hypot(p.x-d.start.x,p.y-d.start.y);
    const gain=level*min(1,travelled/.76);
    if(d.t<.159&&root.tracked)scatter(root,d.a+PI,d.t/.159,gain,detail,trace,dye,p);
    if(travelled>.32)passage(p,d.t,0,d.a,gain,detail,trace,dye);
    return;
  }
  const landing=s.fx.findLast(dashBlink);
  if(!landing||landing.t>=landing.time)return;
  const {t:age,to,a}=landing;
  const foot=martenMotion(p,age);
  if(!foot.tracked||hypot(foot.x-to.x,foot.y-to.y)>.32)return;
  const dxy=hypot(to.x-landing.x,to.y-landing.y);
  const gain=level*min(1,dxy/.76);
  if(age<.075&&dxy>.32)passage(p,dodgeArrival.duration,age,a,gain,detail,trace,dye);
  scatter(foot,a,age/landing.time,gain,detail,trace,dye,p);
}

// A raised lip follows the direction of impact. Leave the centre clear for
// the actual hook and the contact mark. The old uniform ring had twelve
// simultaneous shafts of light, masking the hand and the end of the cut.
function impact(s,f,cut,trace,dye,level,detail){
  const u=f.t/.247,wave=1-(1-u)**3;
  const floor=gradeSupport(f,.02,null,s.p)?.floor??f.floor??0;
  const site={x:f.x,y:f.y,floor};
  const wet=pool(site),light=level*(1-u*u);
  if(wet)spray(site,cut.a,u,light,detail,trace,dye);
  else if(detail)scatter(site,cut.a,u,level*.84,true,trace,dye,s.p);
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
      const h=(gradeSupport({x,y},.02,floor,s.p)?.floor??floor)+.049;
      const a=light*bend,w=(.182-.087*u)*bend;
      const crest=(.094+.142*sin(PI*u))*bend;
      const row=[[x-w*dx,y-w*dy,h,wet?blue:bark,a*.83],
        [x,y,h+crest*.36,wet?foam:brass,a*.91],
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
function skipStroke(f,cut,trace,level,detail){
  const dx=f.to.x-f.x,dy=f.to.y-f.y,d=hypot(dx,dy);
  if(d<.32||f.t>=.145)return;
  const age=f.t/.145,lean=cut.side*min(.376,.084*d),n=detail?12:6;
  let last;
  for(let i=0;i<=n;i++){
    const v=i/n,k=age*.49+v*(1-age*.49),bend=sin(PI*k);
    const a=level*(1-age)**2*sin(PI*v),w=lean*bend;
    const x=f.x+dx*k-dy*w/d,y=f.y+dy*k+dx*w/d;
    const z=(f.floor||0)+.326+.31*bend;
    const row=[[x,y,z,celadon,0],[x,y,z+.113*bend,celadon,.41*a],
      [x,y,z+.154*bend,rice,.66*a]];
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
    if(!quiet)skipStroke(f,cut,trace,gain,detail);
  }
  return jumps;
}

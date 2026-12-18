import {poseEclipseTurn} from './eclipse-pose.js';
import {groundedBrush} from './brush-weight.js';
// All local rotations are measured from the authored joint, never a world
// origin. The pre-contact hold, release and follow-through share the combat clock.
import {projectPose} from './filmstage.js';
import {pivotPose} from './counterstep.js';
import {articulate} from './pantomime.js';
const {sin,cos,abs,min,max,PI}=Math;
const four=new Set(['backplate','ox','otter','musk','fox','wolf','drifter']);
const drape=new Set(['brush','shade','fan','judge','marionette','potter','bride','chimes','relic','paperwright','stitch','clipper']);
export function poseLow(e,{root,parts},t,pose,walk,move,down,reduced=false){
  if(!e.delta)return false;
  const name=e.model,k=e.posture,g=id=>parts[name+id];
  const {drive,load,twist,release,cast,follow}=pose;
  const body=g('Body'),head=g('Head'),breath=sin(t*2.173+e.id);
  const beat=sin(walk)*move,air=sin(t*(e.fly?5.28:3.61)+e.id);
  const focus=e.phase>1?1:0,burst=e.phaseTime?sin(PI*e.phaseTime/e.leap):0;
  const yaw=e.flank*(load*.48-drive*.66),cyclist=k==='saw'||k==='wheel';
  const cloth=drape.has(k),quad=four.has(k);
  const fold=k==='puff'||k==='stamp'||k==='windup';
  const stretch=fold?.981+.196*load-.118*drive:1+.041*load-.048*drive;
  body.scale.set(2-stretch,stretch,2-stretch);
  body.rotation.set(.044*air-.216*load+.347*drive+.417*down+.033*abs(beat),
    (cloth?.728:.321)*yaw+beat*(quad?.08:.118),.074*beat+.106*burst+.071*breath*(e.fly?1:0),'YXZ');
  root.position.y+=(e.fly?.164*air:.081*abs(beat))+.021*breath-.115*down+.095*load;
  if(k==='stamp'||k==='wrath')root.position.y+=.632*load-.139*drive;
  if(k==='glide'||k==='comet')root.rotation.x+=-.25*load+.433*drive;
  if(k==='swim')body.rotation.y+=sin(t*9)*.27;
  if(head)head.rotation.set(-body.rotation.x*.51-.12*load+.172*drive,
     -.44*body.rotation.y+.047*sin(t*2.019),-.037*beat+.062*breath);
  for(const [i,side] of [[-1,'L'],[1,'R']]){
    const foot=g('Leg'+side),arm=g('Arm'+side),tail=g('Tail'+side),wing=g('Wing'+side);
    const step=sin(walk+(i>0?PI:0))*move;
    if(foot)foot.rotation.x=step*(k==='stride'?.36:cloth?.22:.51)-.094*load+.167*drive;
    if(arm){
      if(quad)arm.rotation.x=-step*.507-.328*load+.334*drive;
      else if(k==='brush'&&i<0)arm.rotation.set(-1.186*load+.627*drive-.084*breath,1.15*load-1.61*cast+.311*follow,-.08-.52*load+.362*drive,'YZX');
      else if(k==='wrath'||k==='mason')arm.rotation.set(-1.112*load+.873*drive+.111*step,-i*.181*drive,i*(.142+.37*load));
      else if(k==='judge'||k==='fan'||k==='potter'||k==='marionette'||k==='bride')
        arm.rotation.set(-.489*load-.61*drive+.093*breath,twist*.38+i*.46*drive,i*(.106+.479*load+.782*release+.07*air));
      else if(k==='pendulum'||k==='chimes')arm.rotation.set(-.518*load-.187*drive,i*twist*.488,i*(.573+.571*air+.71*load));
      else arm.rotation.set(-.52*load+.421*drive-.238*step,yaw*.264,i*(.085*breath+.261*load+.357*drive));
    }
    if(wing)wing.rotation.set(-.381*drive+load*.113,i*.248*load,i*(.416*sin(t*(k==='glide'?4.813:11.71)+e.id)+.657*load-.524*drive));
    if(e.foldWind){
      const open=Math.sin(Math.PI*Math.min(.5,e.foldWind*.76)),rest=e.foldLock?-.195:0;
      if(wing){wing.rotation.z=i*(.47+open*.859+rest);wing.rotation.y=i*(.31+.39*open);}
      if(arm&&k==='stamp')arm.rotation.set(-.63-.72*open,0,i*(.44+.389*open),'YZX');
      if(k==='stamp'&&i>0)root.position.y+=.79*open;
    }
    if(wing&&e.paperGrounded>0&&e.z<.27&&e.gather<.14){
      wing.rotation.x+=.218;wing.rotation.z=i*(.128+.064*breath);
    }
    if(tail)tail.rotation.set(.253*air+.193*move+.457*drive,.223*sin(t*4+i)+i*.42*cast,i*.14*breath);
    if(k==='paperwright'&&arm){
      arm.rotation.x-=.82*load-.57*drive;
      arm.rotation.z+=i*(.623*load-.346*release);
      if(tail)tail.rotation.z+=i*(.324*load+.213*drive);
    }
    if(k==='stitch'&&arm){
      const low=e.attack?.id==='sewShadow';
      arm.rotation.x-=.921*load+.472*drive;
      arm.rotation.y+=i*(.815*drive-.311*load);
      if(low&&foot)foot.rotation.x+=.377*load;
    }
    if(k==='clipper'&&arm){
      const hold=e.attack?.id==='emptyShot',fold=e.attack?.id==='snipCorner';
      arm.rotation.set(-.601*load+.738*drive-.433*(hold?load:0),
        i*(.57*load-1.13*cast),i*(.43+.667*load+(fold?.39*release:.08*air)),'YXZ');
      if(tail)tail.rotation.z+=i*.482*drive;
    }
  }
  poseEclipseTurn(e,body,head,g,reduced);
  if(k==='brush'&&e.paperScene){
    const w=e.paperScene,pen=g('ArmL'),paper=g('ArmR');
    body.rotation.x+=w*.29;
    if(head)head.rotation.x-=w*.219;
    if(pen){pen.rotation.x-=.68*w;pen.rotation.z-=.76*w;pen.rotation.y+=.51*w;}
    if(paper){paper.rotation.x+=.42*w;paper.rotation.z+=.43*w;}
  }
  if(k==='marionette'){
    // A two-handed bow is slower and wider than the single lateral cut.
    const bow=e.attack?.id==='puppetBow',loop=e.attack?.id==='puppetRing';
    const tilt=bow?load*.567-drive*.477:loop?.183*load:0;
    body.rotation.x+=tilt;
    if(head)head.rotation.x-=tilt*.34+.124*load;
    for(const [i,tag] of [[-1,'L'],[1,'R']]){
      const arm=g('Arm'+tag);
      if(!arm)continue;
      arm.rotation.x-=.427+(.153+.188*load)*sin(t*6.133+i)+load*(bow?.984:loop?.712:.31);
      arm.rotation.z+=i*(.264+.269*follow+load*(loop?.716:.147));
    }
  }
  if(k==='ox'&&e.flueAct){
    const f=e.flueAct,fore=g('ArmR'),brace=g('ArmL');
    body.rotation.x+=.281*f.bow-.161*f.fall;
    body.rotation.z+=.117*f.shake;
    root.position.y-=.153*f.bow;
    if(head){
      head.rotation.x+=.721*f.bow-.202*f.fall;
      head.rotation.z+=.24*f.shake;
    }
    if(fore)fore.rotation.x-=.394*f.bow+.168*f.shake;
    if(brace)brace.rotation.x+=.179*f.fall;
  }
  if(k==='ox'&&e.attack?.id==='oxrun'){
    const press=e.attack.stage==='wind'?1:0, surge=e.attack.stage==='live'?1:0;
    const rush=press*(.246+.491*load)+surge*.417;
    body.rotation.x+=rush*.317;root.position.y-=rush*.267;
    if(head){head.rotation.x+=rush*.89;head.rotation.z+=press*.146*sin(t*14.77);}
    if(g('ArmR'))g('ArmR').rotation.x+=press*sin(t*17.49)*.249;
  }
  if(k==='drifter'){
    const stomp=e.attack?.id==='floatStamp', shove=e.attack?.id==='bowPush';
    body.rotation.x-=stomp?.46*load-.56*drive:shove?.271*load-.47*release:0;
    const jaw=e.deckJaw,clampJaw=jaw?Math.max(0,1-Math.abs(jaw.age-.76)*3.1):0;
    if(jaw){
      body.rotation.x-=.22*clampJaw;
      root.position.y-=.15*clampJaw;
      if(head){head.rotation.x-=.93*clampJaw;}
      for(const [i,name] of [[1,'ArmR'],[-1,'ArmL']]){
        const arm=g(name);
        if(arm){arm.rotation.x-=.78*clampJaw;arm.rotation.z+=i*.31*clampJaw;}
      }
    }
    const mass=e.deckMass||0,face=Math.cos(e.a);
    const lateral=mass*face;
    body.rotation.z+=e.flank*(.159*load-.271*follow)-.13*lateral;
    for(const [side,joint] of [[-1,'BallastL'],[1,'BallastR']]){
      const socket=g(joint),pressure=max(0,lateral*side);
      if(socket)socket.rotation.z=.424*pressure*side;
    }
    if(head){head.rotation.x+=.34*load+.293*drive;head.rotation.y-=e.flank*.29*twist;}
    for(const [i,name] of [[1,'ArmR'],[-1,'ArmL']]){
      const arm=g(name);
      if(arm){arm.rotation.x+=stomp?.70*load-1.017*drive:.23*follow;arm.rotation.z+=i*(.198*load+.241*release);}
    }
  }
  if(k==='creditor'){
    const write=e.attack?.id==='redSeal';
    body.rotation.y+=.33*load-.51*drive;
    const left=g('ArmL'),right=g('ArmR'),stamp=g('Spool'),balance=g('Plate');
    if(left)left.rotation.z-=.772*load+.441*cast;
    if(right)right.rotation.x-=write?.783*load-1.122*drive:.221*follow;
    if(stamp)stamp.rotation.z+=.109*air+.19*release;
    if(balance)balance.rotation.z+=.22*load-.3*follow;
    const a=e.accounts;
    if(a){
      const {lift,open,stamp,key}=a;
      body.rotation.x+=lift*.164+open*.499-stamp*.126;
      body.rotation.z+=open*.309;
      if(head)head.rotation.x+=lift*.143+open*.339-stamp*.152;
      if(left){
        left.rotation.x+=lift*.472+open*.371-stamp*.298;
        left.rotation.z-=lift*.461+open*.648;
      }
      if(right){
        if(key==='charged')right.rotation.x-=lift*.98;
        else if(key==='brace')right.rotation.z+=lift*.63;
        else if(key==='step'){right.rotation.y-=lift*.684;right.rotation.x+=lift*.318;}
        else if(key==='form')right.rotation.z+=lift*.831;
        right.rotation.x-=stamp*.518-open*.632;
      }
      if(balance)balance.rotation.x=lift*.321+open*1.03;
      if(stamp&&g('Spool'))g('Spool').rotation.x=stamp*.916;
    }
  }
  if(g('Tail'))g('Tail').rotation.set(.246*air+.34*drive,.561*sin(t*5.77)+twist*.31,.227*breath);
  if(g('Wheel'))g('Wheel').rotation.x=cyclist?e.walk*1.83+t*.467+.47*drive:.87*sin(t*1.632)+.46*drive;
  if(g('Plate'))g('Plate').rotation.z=e.accounts?e.accounts.lift*.147-e.accounts.open*.683:t*(.573+focus*.347)+twist*1.184;
  if(k==='gateweight'||k==='gaugewalker'){
    const lift=e.lockAct||0,left=g('ArmL'),right=g('ArmR'),part=g('Plate');
    if(k==='gateweight'){
      body.rotation.x+=.345*lift-.579*drive+.205*load;
      if(head)head.rotation.x-=.265*lift+.471*cast;
      if(right){right.rotation.x+=.826*lift-1.07*drive;right.rotation.z+=.512*lift+.271*load;}
      if(left)left.rotation.z-=.339*lift+.443*follow;
      if(part)part.rotation.z=.623*lift-.673*drive+.239*follow;
      const w=e.lockWork;
      if(w?.kind==='weight'){
        if(head){head.rotation.y+=.72*w.aim;head.rotation.x+=.22*w.drop;}
        if(right){right.rotation.y+=.68*w.aim;right.rotation.x-=.51*w.set-.92*w.drop;}
        if(left){left.rotation.x-=w.brake?.39*w.set:.20*w.set;left.rotation.z-=.26*w.drop;}
      }
      const loose=e.lockJamPose||0;
      // A slipping rope pulls the upper body down and drops the guarding
      // elbow. Keep the actual foot contact and hit shape where they were.
      body.rotation.x+=.32*loose;body.rotation.z-=.14*loose;
      if(right){right.rotation.x-=.42*loose;right.rotation.z-=.29*loose;}
      if(head)head.rotation.x-=.16*loose;
    }else{
      body.rotation.z+=e.flank*(.311*lift+.291*drive);
      if(head)head.rotation.y+=.341*lift+.729*twist;
      if(left){left.rotation.x-=.81*lift+.493*load;left.rotation.y+=1.104*drive;}
      if(right)right.rotation.z+=.726*lift-.539*follow;
      if(part){part.rotation.z=-.19*air+.743*lift-.739*drive;part.rotation.x=.413*lift;}
      const w=e.lockWork;
      if(w?.kind==='gauge'){
        if(head){head.rotation.y+=.76*w.aim;head.rotation.x+=.26*w.set;}
        if(right){right.rotation.y+=w.aim;right.rotation.x-=.24*w.set+.69*w.release;}
        if(left){left.rotation.x-=.41*w.set;left.rotation.z-=(w.reversed?.26:.11)*w.release;}
        if(part){part.rotation.x+=.39*w.release;part.rotation.y+=.41*w.aim;}
      }

    }
  }
  // Scenic gestures are only authored on the render-only actors for entry.
  // Neither simulation phase timers nor the first battle pose can read them.
  if(e.shiftPose){
    const s=e.shiftPose,right=g('ArmR'),left=g('ArmL');
    if(k==='gateweight'){
      body.rotation.x+=.21*s.take-.225*s.pull;
      if(head)head.rotation.z+=.19*s.take-.147*s.pull;
      if(right){right.rotation.x-=.73*s.take;right.rotation.z+=.39*s.pull;}
      if(left)left.rotation.x-=.35*s.pull;
    }else if(k==='gaugewalker'){
      body.rotation.x+=.33*s.measure;
      if(head)head.rotation.x+=.425*s.measure;
      if(left)left.rotation.x-=.31*s.take;
      if(right){right.rotation.z-=.417*s.measure;right.rotation.x-=.81*s.measure;}
    }
  }
  if(g('Pendulum'))g('Pendulum').rotation.z=.99*sin(t*2.58)+.417*load-.792*drive;
  if(g('Orbit'))g('Orbit').rotation.y=t*(.632+focus*.73)+1.71*release;
  if(g('Weight'))g('Weight').rotation.x=.171*air+.763*drive;
  articulate(e,root,g,t,pose,walk,move,reduced);
  projectPose(e,root,g,t,pose,walk,move);
  const verb=e.attack?.verbBeat&&e.attack;
  if(verb){
    const time=verb.stage==='wind'?0:verb.stage==='live'?verb.live:verb.live+verb.recovery-verb.left;
    const soft=reduced?.72:1;
    if(k==='bride'){
      const rig=soft*(verb.stage==='wind'?load*.86:Math.max(0,1-time*1.34));
      const close=soft*Math.max(0,1-Math.abs(time-.47)*2.6);
      body.rotation.x-=rig*.275-close*.259;
      if(head)head.rotation.x+=rig*.177-close*.14;
      for(const [dir,key] of [[-1,'ArmL'],[1,'ArmR']]){
        const arm=g(key);if(!arm)continue;
        arm.rotation.z+=dir*(.798*rig-.453*close);
        arm.rotation.x-=.355*rig+.553*close;
        arm.rotation.y+=dir*(.61*close-.19*rig);
      }
    }else if(k==='kettle'){
      const pour=soft*(verb.stage==='wind'?load*.79:Math.max(0,1-time*1.93));
      const catchup=soft*(verb.stage==='recover'?Math.max(0,1-(verb.recovery-verb.left)*2.8):0);
      body.rotation.x+=.299*pour-.16*catchup;
      body.rotation.z-=.208*pour;
      if(head)head.rotation.x-=.167*pour+.103*catchup;
      if(g('ArmR'))g('ArmR').rotation.x-=.841*pour;
      if(g('ArmL'))g('ArmL').rotation.x-=.491*pour+.32*catchup;
    }else if(k==='orchard'){
      const dig=soft*(verb.stage==='wind'?.65*load:Math.max(0,1-time*2.16));
      const last=soft*(verb.stage==='recover'?Math.max(0,1-(verb.recovery-verb.left)*2.72):0);
      body.rotation.x+=dig*.35;body.rotation.z-=dig*.169;
      if(head)head.rotation.x+=dig*.247;
      if(g('ArmR'))g('ArmR').rotation.x-=.913*dig;
      if(g('ArmL'))g('ArmL').rotation.x-=.44*dig+.31*last;
      for(const sign of [-1,1]){
       const wing=g(sign<0?'WingL':'WingR');
       if(wing)wing.rotation.z+=sign*(dig*.49-last*.29);
      }
    }else if(k==='mirrorwing'){
      const raise=soft*(verb.stage==='wind'?.89*load:Math.max(0,1-time*2.1));
      const release=soft*Math.max(0,1-Math.abs(time-.43)*2.34);
      body.rotation.x-=raise*.247;body.rotation.z+=release*.176;
      if(head)head.rotation.y+=raise*.41;
      if(g('ArmR'))g('ArmR').rotation.x-=raise*.91+.43*release;
      if(g('WingR'))g('WingR').rotation.z+=raise*.57;
      if(g('WingL'))g('WingL').rotation.z-=release*.39;
    }else if(k==='creditor'){
      const a=soft*(verb.stage==='wind'?.333*load:Math.max(0,1-time*5.62));
      const b=verb.stage!=='wind'?soft*Math.max(0,1-abs(time-.601)*6.8):0;
      body.rotation.x+=(a+b)*.215;body.rotation.z-=(a-b)*.331;
      if(g('ArmR'))g('ArmR').rotation.x-=a*.869;
      if(g('ArmL'))g('ArmL').rotation.x-=b*.864;
      if(head)head.rotation.z+=(a-b)*.134;
    }
  }
  if(k==='courier'&&e.attack?.postFlight&&!e.attack.postAbort){
    const a=e.attack,wind=a.stage==='wind',air=a.stage==='live',last=a.stage==='recover';
    const wing=(wind?.42+.53*load:air?.95:.47*follow)*(reduced?.68:1);
    body.rotation.x+=wind?wing*.228:air?-wing*.267:wing*.31;
    body.rotation.z+=air?wing*.207:0;
    if(head)head.rotation.x+=last?.35*wing:-wing*.113;
    for(const [d,key] of [[-1,'L'],[1,'R']]){
      for(const base of ['Arm','Wing']){
        const q=g(base+key);if(!q)continue;
        q.rotation.z+=d*(wing*(air?.861:.687));
        q.rotation.y+=d*wing*(wind?.447:air?-.496:.21);
      }
      if(last&&g('Leg'+key))g('Leg'+key).rotation.x-=wing*.58;
    }
  }
  pivotPose(e,body,root,head,g);
  root.userData.brushWeight=e.model==='Shanshui'?groundedBrush(e,root,g,reduced):null;
  return true;
}
export function lowerSocket(e,m,place){
  if(!e.delta)return null;
  if(e.posture==='lion'&&['tiltLion','bowLion'].includes(e.attack?.id)){
    const h=m.YearLionHead;
    return {heel:place(h,0,-.121,.48),tip:place(m.YearLionJaw,0,.007,.62),accents:[]};
  }
  const joint=m[e.model+'Arm'+(e.posture==='brush'?'L':e.flank>0?'R':'L')]||m[e.model+'Head']||m[e.model+'Body'];
  const brush=e.posture==='brush';
  return {heel:place(joint,0,0,0),tip:brush?place(joint,-.589,-1.434,1.318):place(joint,e.flank*.232,.116,e.boss?.923:.642),accents:[]};
}

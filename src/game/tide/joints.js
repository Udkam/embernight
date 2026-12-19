import { PI, sin, cos, abs, clamp, wrap, direction } from '../land.js';
import { crane } from './traces.js';
import {foldUmbrella,liftSpindle} from './sluice-motion.js';
const either=[['L',-1],['R',1]];

function legs(m,key,walk,moving,dip) {
  for(const [side,k] of either)for(let i=0;i<3;i++){
    const w=walk+(i+(k>0?1:0))*PI;
    const lift= Math.max(0,sin(w))*moving;
    const joint=key+side+i;
    m[joint].rotation.set(.137*moving*cos(w), k*.414*moving*cos(w),k*(lift*.265+dip*.176));
    m[joint+'Foot'].rotation.z=k*(-.571*lift+dip*.327);
  }
}
export function streetPose(e,{root,parts:m},t,pose,walk,move,down,watch=false) {
  const {load,release,cast,drive,twist,follow}=pose;
  const a=e.attack, id=a?.id, pulse=sin(t*3.2+e.id), step=move*sin(walk);
  const f=e.phaseTime?sin(e.phaseTime/e.leap*PI):0;
  switch(e.model) {
    case 'Shears': {
      m.ShearsBell.position.y=.516+.061*abs(step)-.117*down+.081*load;
      m.ShearsBell.rotation.set(-.18*load+.347*drive,e.side*.191*load,.081*step);
      for(const [s,k] of either){
        const open=load*(id==='pinch'?.868:.641+.344*e.side*k);
        m['Scissor'+s].rotation.set(-.231*load+.231*drive,k*(open-.648*cast),k*.061*pulse);
      }
      legs(m,'Shears',walk*1.276,move,load);
      return true;
    }
    case 'Ark': {
      const lifting=id==='holdfast', h=lifting?load:id==='grapple'?drive:0;
      const q=crane(e);
      m.ArkGear.position.y=1.037+.084*abs(step)-.327*down-.17*f-.128*h;
      m.ArkGear.rotation.x=-.07*load+.167*drive+.04*pulse;
      legs(m,'Ark',walk*1.413,move,h+f);
      m.ArkBarge.rotation.set(.062*step+.119*drive,.097*twist,.033*pulse+.072*step+.164*f);
      const yaw=wrap(e.a-direction(e,q));
      m.ArkBoom.rotation.set(-.364*load+.236*drive+.062*pulse,yaw,0,'YXZ');
      m.ArkBellows.scale.y=1+.12*pulse+.742*h;
      for(const [side,k] of either){
        m['Windward'+side].scale.x=e.phase===2?1.246+.157*pulse:.371;
        m['Windward'+side].rotation.y=k*(.273*sin(t*5.16+k)-.441*load);
        m['ArkSaw'+side].rotation.set(-.115*step-.464*h,.312*k*load-.341*k*drive,k*.059*pulse);
      }
      root.updateMatrixWorld(true);
      const loadMesh=m.ArkLoad;
      root.worldToLocal(loadMesh.position.set(q.x,q.z,q.y));
      loadMesh.quaternion.copy(root.quaternion).invert();
      loadMesh.rotateY(-e.a+yaw*.814);
      loadMesh.rotateZ(.155*pulse+.172*twist);
      loadMesh.scale.setScalar(lifting?1+.786*load:1);
      return true;
    }
    case 'Puffer': {
      const big=id==='swell', h=big?load:load*.367;
      m.PufferSwim.position.y=.931+.157*pulse+.225*h+.043*step;
      m.PufferSwim.rotation.set(-.13+.071*pulse+.226*cast,step*.27,step*.183);
      m.PufferSwim.scale.set(1+h*.861,1+h*.688-.176*drive,1+h*.483);
      m.PufferTail.rotation.y=.429*sin(7*t)+step*.432;
      for(const [side,k] of either)m['Fluke'+side].rotation.z=k*(.573*cos(9*t)+.811*h);
      return true;
    }
    case 'Brolly': {
      const open=.846+.081*pulse+.326*load-.529*drive;
      m.BrollyGrip.position.y=.929+.151*pulse+.334*load-.103*cast;
      m.BrollyGrip.rotation.set(.214*step+.527*cast,.366*twist,.236*e.flank*move);
      m.BrollySilk.scale.set(open,1.543-open*.568,open);
      m.BrollySilk.rotation.y=.788*t+follow*(load*1.26+PI*release);
      if(watch)foldUmbrella(e,m);
      return true;
    }
    case 'Koi': {
      const w=t*6.53+walk*1.03;
      m.KoiGill.position.y=.987+.248*sin(t*3.15)+.396*load;
      m.KoiGill.rotation.set(.173*pulse-.194*load,.236*sin(w)+.878*twist,.224*e.flank*move+.316*cast);
      m.KoiTail.rotation.y=.526*sin(w-1.13)+.79*twist;
      m.KoiFan.rotation.y=.573*sin(w-2.1)-.516*cast;
      for(const [side,k] of either)m['KoiFin'+side].rotation.z=k*(.461*cos(w+.291)+.293*load);
      if(watch)liftSpindle(m,a,pose);
      return true;
    }

    case 'Weaver': {
      const charged=id==='baste'||id==='brocade';
      const open=.669+.117*pulse+(charged?.316*load:.173*cast)-.27*down;
      m.WeaverWaist.rotation.set(.121*drive-.072*load+.218*down,.417*twist+.197*step-.676*f,-.226*twist+.083*pulse);
      m.WeaverWaist.position.y=1.54+.123*pulse+.076*abs(step)+.478*f-.31*down;
      m.WeaverMask.rotation.set(.146*load-.113*drive,-.36*twist-.197*step,.172*step);
      m.WeaverArmR.rotation.set(-.524*load-.186*move+.071*pulse,1.263*twist+.184, .57*load+.108*move);
      m.CuffR.rotation.set(-.237*load+.14*drive,-.217*twist,.227*pulse);
      m.WeaverArmL.rotation.set(.106*pulse-.057*move,.088*step,.116*move);
      const rod=m.WeaverStave;
      // Keep the handle in the puppet's left hand as the shoulder turns.
      root.updateMatrixWorld(true);
      rod.position.set(0,.171,.521);
      m.WeaverWaist.worldToLocal(m.CuffL.localToWorld(rod.position));
      rod.rotation.set(-.741-.162*pulse-.29*down,.268*twist,.391+.231*load+.095*step,'YXZ');
      m.WeaverSilk.scale.set(open,1.904-open,open);
      m.WeaverSilk.rotation.y=t*(e.phase===2?1.934:.946)+load*1.491;
      for(const [s,k] of either){
        const piece=m['Pennon'+s];
        piece.rotation.set(-.077+.224*sin(t*5.817+k)+.487*drive,.339*twist-.165*step,k*.312*pulse);
        piece.scale.z=e.phase===2?1.28:1;
      }
      return true;
    }
    case 'Nib': {
      const crouch=id==='blot'?.256*load:.178*load;
      m.NibBack.position.y=.502+.092*abs(step)-crouch+.134*drive;
      m.NibBack.rotation.set(.123*step-.164*load+.311*drive,twist*1.036,.132*step);
      m.NibMask.rotation.set(.111*pulse+.292*drive,-twist*.947,.057*sin(t*4));
      m.NibBrush.rotation.set(-.346*pulse-.782*cast,.712*step+1.222*twist,.819*load-.628*drive);
      for(const [s,k] of either)for(let i=0;i<2;i++){
        const v=(i?1:-1)*step*k;
        m['NibPaw'+i+s].rotation.x=v*.763+(i?-.253:.412)*load;
      }
      return true;
    }
    case 'Leaf': {
      const w=t*9.578+e.id+.157*walk;
      m.LeafDart.position.y=1.452+.137*sin(w)+.176*pulse-.428*down-.412*cast;
      m.LeafDart.rotation.set(.239*move-.413*load+.284*cast,.34*twist,.347*step);
      for(const [s,k] of either){
        m['LeafWing'+s].rotation.z=k*(.537*sin(w)+.839*load-.862*cast);
        m['LeafCrease'+s].rotation.z=k*(.603*sin(w-.894)-.163-.591*load);
      }
      return true;
    }
    case 'Hart': {
      const low=id==='rack'?.869*load:load*.178;
      const high=id==='recall'||id==='negative' ? .431*load+f*.217:0;
      const head=.061*pulse+low+.376*down-.226*cast;
      m.HartLoin.position.y=1.491+.104*abs(step)-.281*down-.184*low+high*.286;
      m.HartLoin.rotation.set(.091*step+.12*low-high,.189*twist,.058*move*e.flank);
      m.HartWithers.rotation.set(head-.134*high,twist*.594,.043*step-.113*f);
      m.HartBrow.rotation.set(-head*.451+.184*drive+.141*low,-twist*.267,.321*twist+.136*sin(t*2.416));
      for(const [s,k] of either){
        m['HartTine'+s].rotation.z=-k*(f*.138+low*.114);
        m['HartPrayer'+s].visible=!e.apparition;
        m['HartPrayer'+s].rotation.set(-head*.561+step*.204,-.117*pulse,k*.156*pulse-twist*.577);
        for(let i=0;i<2;i++){
          const v=walk*1.64+(i+(k===1?1:0))*PI;
          const leg='Hart'+s+i;
          m[leg].rotation.x=move*.496*cos(v)-(i?-.653:.536)*high;
          m[leg+'Shin'].rotation.x=.712*move*Math.max(0,sin(v))+(i?.259:1.336)*high;
        }
      }
      return true;
    }
    default:return false;
  }
}

export const sockets={
  Ark:['ArkLoad',[0,.855,0],[0,-.36,.14]],
  Shears:['ScissorR',[0,0,0],[.154,0,.694]],
  Puffer:['PufferSwim',[0,-.07,.59],[0,.42,.317]],
  Weaver:['CuffR',[0,.168,.451],[0,.287,1.807]],
  Brolly:['BrollySilk',[0,.176,0],[0,-.438,.761]],
  Koi:['KoiGill',[0,.097,.342],[0,.017,.718]],
  Nib:['NibBrush',[0,.611,-.517],[.626,1.371,-.716]],
  Leaf:['LeafDart',[0,0,.427],[0,0,.828]],
  Hart:['HartWithers',[0,.396,.227],[0,1.067,.86]],
};

export function joints(e,m,place) {
  const [key,from,to]=sockets[e.model];
  const heel=place(m[key],...from),tip=place(m[key],...to),accents=[];
  for(const side of [-1,1]){
    const label=side===1?'R':'L';
    if(e.model==='Shears')accents.push(place(m['Scissor'+label],-.153*side,.02,.893));
    if(e.model==='Hart')accents.push(place(m['HartTine'+label],1.411*side,1.974,-.633));
    if(e.model==='Brolly')accents.push(place(m.BrollySilk,.821*side,-.368,0));
    if(e.model==='Leaf')accents.push(place(m['LeafCrease'+label],.817*side,.06,-.627));
    if(e.model==='Weaver')accents.push(place(m.WeaverSilk,1.434*side,-.681,0));
    if(e.model==='Puffer')accents.push(place(m.PufferSwim,.414*side,.238,0));
    if(e.model==='Ark')accents.push(place(m['ArkSaw'+label],.534*side,-.327,1.149));
  }
  return {heel,tip,accents};
}

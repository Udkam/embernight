import * as T from '../../vendor/three.min.js';
import {carpentry,frame} from './festival-joinery.js';
import {clamp,direction,local,wrap} from '../land.js';
import {maskRacks,jurySource,juryLightMap,litCast,visorHalf} from './jury-mask.js';
import {shadowSeat} from './theater-yard.js';

// The mask is a broad printing block laid almost flat on its swivel.
// Its two chipped gold brows belong to the solid face. Only the slits
// catch light when a shadow can really be cast on this side.
function carving(b,eyes,side){
 const {face}=carpentry(b);
 const shape=[[0,.596],[.241,.568],[.474,.474],[.676,.309],[visorHalf,.097],
  [.842,-.149],[.603,-.345],[.37,-.491],[.151,-.589],[0,-.607]];
 const edge=shape.concat(shape.slice(1,-1).toReversed().map(([x,y])=>[-x,y]));
 const back=([x,y])=>[x*.935,y*.961,-.166];
 for(let i=0;i<edge.length;i++){
  const a=edge[i],q=edge[(i+1)%edge.length];
  face([[...a,0],[...q,0],back(q),back(a)],i%3?'854120':'bb713c');
  face([[0,0,0],[...a,0],[...q,0]],i%2?'1e4540':'173f39');
  const worn=i%5===1||i%4===2;
  face([[...a,.006],[...q,.006],[q[0]*.881,q[1]*.867,.027],
   [a[0]*.881,a[1]*.867,.027]],worn?'995229':'ffcf77',worn?0:.17);
 }
 const light=carpentry(eyes);
 const mark=(q,h,k)=>q.map(([x,y])=>[x*k,y,h]);
 const relief=(trace,top,k,swatches)=>{
  for(let i=0;i<trace.length;i++){
   const [x,y,h]=top,[a,b]=trace[i],[c,d]=trace[(i+1)%trace.length];
   face([[a*k,b,.022],[c*k,d,.022],[x*k,y,h]],swatches[i],i===0?.126:.027);
  }
 };
 for(const k of [-1,1]){
  face(mark([[.633,.207],[visorHalf,.097],[.676,-.143],[.608,-.119]],.03,k),'a36d3b');
  face(mark([[.652,.186],[visorHalf,.097],[.639,.022]],.04,k),'dcc58a');
  const brow=side<0?[[.064,.073],[.46,.357],[.632,.284],[.345,.136],[.087,.004]]:
    [[.071,.109],[.36,.332],[.619,.148],[.384,.127],[.072,.033]];
  relief(brow,[.257,.19,.164],k,['ffdc83','f5ac53','914628','663420','c67f40']);
  const eye=side<0?[[.119,-.053],[.51,.137],[.574,.035],[.273,-.138]]:
   [[.124,-.032],[.299,.084],[.566,.046],[.281,-.131]];
  face(mark(eye,.023,k),'0c171b');
  light.face(mark(eye,.052,k),'ffe08c',.76);
  relief([[.204,-.175],[.592,-.045],[.523,-.248],[.215,-.392]],
   [.403,-.206,.159],k,['ffcc7b','ab6537','6c331b','a15c31']);
  face(mark([[.073,.21],[.183,.428],[.335,.427],[.123,.217]],.02,k),'b1763d');
 }
 const nose=[[0,.292,.061],[-.111,.017,.026],[-.176,-.227,.026],
  [0,-.303,.032],[.172,-.227,.023],[.11,.017,.023]];
 const ridge=[0,.034,.216],tip=[-.004,-.191,.273];
 face([nose[0],nose[1],ridge],'d08d4a');face([nose[5],nose[0],ridge],'956032');
 face([nose[1],nose[2],tip,ridge],'ffda8b',.19);
 face([nose[4],nose[5],ridge,tip],'a76433');
 face([nose[3],nose[4],tip],'592714');face([nose[2],nose[3],tip],'874620');
 face([[-.171,-.397,.018],[0,-.333,.014],[.196,-.402,.018],[0,-.453,.019]],'bc7139');
}

function block(x,y,side,group,batch,mat,oldProp){
 const root=new T.Group(),head=new T.Group(),foot=batch(),plate=batch(),eyes=batch();
 root.name=side<0?'JuryWestMask':'JuryEastMask';root.position.set(x,0,y);
 const {lathe,beam}=carpentry(foot);
 lathe(frame(0,0,0),[[.014,.758],[.151,.771,'373333'],[.194,.672,'796044'],
  [.284,.585,'463028'],[.328,.48,'986834'],[.676,.222,'4b2c22']],12);
 beam([-.578,.482,0],[.578,.482,0],.152,.154,'9d753f');
 carving(plate,eyes,side);
 const slots=eyes.bake(mat);slots.name='MaskEye';
 head.add(plate.bake(mat),slots);head.position.y=.768;
 root.add(foot.bake(mat),head);group.add(root);
 return {root,head,slots,oldProp};
}

export function mountMasks(o,batch,mat,group,legacy){
 const positions=maskRacks(o);
 const masks=positions.map(([x,y,r])=>block(x,y,Math.sign(x),group,batch,mat,legacy?.(x,y,r)));
 return (s,after,reduced)=>{
  const here=s.id===o.id,legacy=here&&s.fight&&!s.fight.juryMasks;
  const cast=here&&s.fight?.strokes?.find(litCast);
  const map=cast?.juryMask?juryLightMap(cast,s.p):null;
  const source=map?jurySource(cast):o;
  for(const [i,m] of masks.entries()){
   const p=local(o.id,positions[i]),lit=map?.shade.some(q=>q.index===i);
   if(m.oldProp)m.oldProp.visible=!!legacy;
   m.root.visible=!legacy;
   const a=direction(p,o),at=after?(i?shadowSeat:after.near):source;
   const u=map&&!reduced?clamp(cast.t/.26):1;
   const t=u*u*(3-2*u);
   m.root.rotation.y=Math.PI*.5-a-wrap(direction(p,at)-a)*t;
   // Raise the block just enough to show its side grain and the carved
   // cheek, keeping both eye sockets visible in the overhead camera.
   m.head.rotation.x=after?-1.506:lit?-1.476+.186*t:-1.476;
   m.slots.visible=!!lit;
  }
 };
}

import {clamp,dist} from '../land.js';
import {apronBrake,brakePair,brakeReady,brakeRehearsal} from './apron-brake.js';
import {apronHandlingFixture} from './apron-workboards.js';
import {mountFly,mountProscenium} from './apron-fly.js';

function rim(b,x,w,v,h,depth,col,lit=0){
 const p=[[x-w,v-depth],[x+w,v-depth],[x+w,v+depth],[x-w,v+depth]];
 b.cap(p,h,col,lit);
 for(let i=0;i<4;i++)b.side(p[i],p[(i+1)%4],h-.067,h,'5d3836');
}

function mount(o,group,batch,mat,gear){
 const {x,y,r,side,beat,at}=gear;
 const raise=mountFly(o,group,batch,mat,gear);
 const bed=batch(),lift=batch(),arm=batch(),cap=batch(),drum=beat===2?batch():null;
 const yaw=apronHandlingFixture(bed,x,y,r,lift,drum);
 // A handle sits on the inner end of the skid. Its furthest tooth is
 // still inside the half-step reserved by the travelling player's feet.
 const pin=x-side*(r-.43);
 rim(bed,pin,.16,y,.294,.258,'5b2409');
 rim(arm,-side*.29,.318,0,.02,.106,'8c4815',.22);
 rim(arm,-side*.55,.123,0,.059,.335,'6a330e',.14);
 for(let i=0;i<beat;i++){
  const v=(i-(beat-1)/2)*.236;
  rim(cap,-side*.554,.103,v,.128,.063,'ffd464',.57);
 }
 const staticBed=bed.bake(mat),machine=lift.bake(mat),handle=arm.bake(mat),key=cap.bake(mat);
 staticBed.name='ApronSkid'+beat;handle.name='ApronBrake'+beat;
 machine.name=beat===1?'ApronReel':'ApronLeads';key.name='ApronTeeth'+beat;
 const wheel=drum?drum.bake(mat):machine;
 if(drum){wheel.name='ApronReel2';group.add(wheel);}
 machine.position.set(x,0,y);machine.rotation.set(0,-yaw,0,'YXZ');
 wheel.position.set(x,r*.467,y);wheel.rotation.set(0,-yaw,0,'YXZ');
 handle.position.set(pin,.334,y);handle.add(key);group.add(staticBed,machine,handle);
 return (s,reduced)=>{
  const pair=brakePair(s,beat);
  const release=s.id==='Apron'&&!s.cut&&!s.death&&s.fight?.id==='Apron'&&!s.fight.waiting&&
   s.fx?.find(f=>f.curtainLift===beat&&f.t<f.time);
  const event=s.id==='Apron'&&!s.cut&&!s.death&&s.fx?.find(f=>f.apronBrake===beat&&f.t<f.time&&
   (f.dry?brakeRehearsal(s):s.fight?.id==='Apron'&&!s.fight.waiting));
  const kick=event?(reduced?1:1-clamp(event.t/event.time)):0;
  const trial=brakeRehearsal(s)&&dist(s.p,at)<3;
  const tension=pair?(reduced?.82:.32+.68*clamp(pair.wire.t/pair.wire.wind)):0;
  raise(s,tension,release||event,reduced);
  // The reel pays out the first curtain while the lead boxes rise for
  // the second. Only the lever that was actually struck kicks back.
  const active=!!pair||trial;
  const ready=brakeReady(s,pair)||trial||pair&&s.p.swing?.key==='cleave'&&!s.p.swing.beat;
  const lift=active?.69:0;
  handle.rotation.z=-side*(lift*(1-kick)-.19*kick);
  key.visible=!!ready||kick>0;
  wheel.rotation.x=side*(2.83*tension-kick*.89);
  if(beat===2)machine.position.y=.37*tension+.12*kick;
 };
}

export function mountBrakes(o,group,batch,mat){
 mountProscenium(group,batch,mat);
 const draw=[1,2].map(beat=>apronBrake(o,beat)).filter(Boolean).map(q=>mount(o,group,batch,mat,q));
 return (s,reduced)=>{for(const render of draw)render(s,reduced);};
}

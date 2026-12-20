import {carpentry} from './festival-joinery.js';
import {openEaves} from './harbour-house.js';
import {paintOnlyLayer} from '../lacquer.js';
import {pendulaRoom} from './pendula-rite.js';
import {clockBackReady} from './clock-backchannel.js';
import {drumFoot,ferrules,ferryPull,towHeading} from './pendula-pull.js';
import {lateFerry,westApron,ferryShutters,repairBay} from './pendula-bank.js';
import {ferrySlipway,slipCoat} from './pendula-apron.js';
import {hitchingRail,ferryBell,wheelBed,flywheel,lampSill,striker,notch,arcTooth,spindle} from './pendula-gear.js';

const {hypot,atan2}=Math;
export function mountPendulaRite(o,group,batch,light){
 if(o.id!==pendulaRoom)return ()=>{};
 const mat=light.material();
 mat.uniforms.printGain={value:0};
 const make=(name,build,m=mat)=>{
  const b=batch();build(b);
  const q=b.bake(m);q.name=name;group.add(q);
  return q;
 };
 // The original load-bearing floor already writes the whole shadow map.
 // A second shadow caster would leave black wedges below the cut joints.
 const slip=make('WornSlipway',b=>ferrySlipway(o,b),slipCoat(light));
 slip.layers.set(paintOnlyLayer);
 make('BoatLanding',b=>{westApron(o,b);hitchingRail(b);});
 const wall=openEaves(light);
 const shelter=make('RepairAwning',b=>repairBay(o,b),wall.material);
 const leaf=make('ReturnGrateFoot',b=>ferryShutters(o,b));
 const boat=make('LastFerry',lateFerry);
 const line=make('Painter',b=>{
  const {beam}=carpentry(b);
  beam([0,0,0],[0,0,1],.108,.112,'c89454');
 });
 const winding=make('CapstanBed',b=>{
  wheelBed(b);
  ferrules.forEach((_,i)=>lampSill(b,i));
 });
 const bell=make('WaitingBell',ferryBell);
 const wheel=make('WindHome',flywheel);
 const core=make('WheelCore',spindle);
 wheel.position.set(drumFoot[0],.172,drumFoot[1]);
 core.position.copy(wheel.position);
 const contact=ferrules.map(({key:[x,z],spout:[dx,dz],fire},k)=>{
  const shoe=make('GlassCover'+k,b=>striker(b,k,false));
  const flame=make('SpringLamp'+k,b=>striker(b,k,true));
  const die=make('EtchedTooth'+k,b=>arcTooth(b,k,false));
  const tab=make('SetTooth'+k,b=>arcTooth(b,k,true));
  const pulse=make('Pull'+k,b=>{
   const {face}=carpentry(b);
   for(const i of [-1,1])face([[0,0,-.561],[.093*i,0,-.076],[.087*i,0,.134],[0,0,.433]],fire,.652);
  });
  const [u,v,a]=notch(k);
  die.rotation.y=tab.rotation.y=a;
  die.position.set(u,.223,v);
  return (q,show)=>{
   shoe.visible=show&&!q.light;
   flame.visible=show&&q.light;
   shoe.position.set(x+dx,.286+.073*q.load,z+dz-.245);
   flame.position.copy(shoe.position);
   tab.visible=show&&(q.taut||q.called);
   die.visible=show&&q.shown&&!tab.visible;
   tab.position.set(u,.226+.068*q.load,v);
   pulse.visible=show&&!!q.pulse;
   if(pulse.visible){
    pulse.position.set(q.pulse[0],.112,q.pulse[1]);
    pulse.rotation.y=q.pulse[2];
   }
  };
 });
 return (s,frame={})=>{
  const q=ferryPull(s,frame.reduced);
  if(!q)return;
  // Use the shop's own sightline and distance limits. A cover must
  // never remain suspended in air after its gable leaves the scene.
  const c=frame.center;
  shelter.visible=!c||Math.abs(c.x-196)<22+c.w*.56&&Math.abs(c.z-12)<31+c.depth;
  if(shelter.visible)wall.update(s,frame);
  leaf.visible=!clockBackReady(s);
  boat.position.set(...q.skiff);
  boat.rotation.y=-towHeading;
  line.position.set(...q.tie);
  const [x,h,z]=q.tie;
  const a=-12.879-x,y=.11-h,v=2.146-z;
  line.rotation.set(-atan2(y,hypot(a,v)),atan2(a,v),0,'YXZ');
  line.scale.z=hypot(a,y,v);
  const show=q.worked&&!(s.fight&&s.id===pendulaRoom);
  winding.visible=wheel.visible=bell.visible=show;
  core.visible=show&&!q.owned;
  core.rotation.y=wheel.rotation.y=q.turn;
  for(const [k,draw] of contact.entries())draw(q.contacts[k],show);
 };
}

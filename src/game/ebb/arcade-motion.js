import {clamp,wrap} from '../land.js';
import {fitDivider} from './arcade-divider.js';
import {earlyStamp} from './arcade-print.js';
import {diveComet} from './fallen-comet.js';

const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
const age=a=>a.stage==='wind'?-a.left:a.stage==='live'?a.live:a.live+a.recovery-a.left;
const pulse=(t,up,down)=>smooth(1+t/up)*smooth(1-t/down);
const aim=(e,bearing)=>wrap(e.a-bearing);
const sign=(s,e,kind)=>s.fight?.strokes?.find(z=>z.owner===e.id&&z.kind===kind&&!z.cut&&z.t<z.life);

function divider(s,e,item,reduced){
 const {root,divider:d}=item,a=e.attack;
 const cast=a?.id==='scatterLight',clock=cast?age(a):-10;
 const load=cast?smooth(1+clock/a.wind)*smooth(1-clock/.38):0;
 const fire=pulse(clock-.041,.08,.273);
 const rest=smooth((e.gather||0)/.61),stumble=e.stagger||e.stun;
 const cadence=(reduced?0:1)*clamp(e.speedNow/3)*Math.sin(e.walk*2.83);
 if(e.hp>0){
  // The hinge stays planted on the deck while the throat is following the
  // target. Base rig's gather/scale and death fall are left untouched.
  root.position.y=(e.floor||0)+e.z+.018;
  root.rotation.set(0,Math.PI/2-e.a,0,'YXZ');
 }
 d.head.rotation.set((stumble?.342:0)+.314*rest-.132*load+.193*fire,cast?aim(e,a.a):0,
  cast?0:.063*cadence,'YXZ');
 d.head.position.y=.068*load-.088*fire-.102*rest-.04*(stumble?1:0);
 d.foot.rotation.y=.041*cadence;
 const pair=s.fight?.strokes?.filter(z=>z.owner===e.id&&z.kind==='ray'&&!z.cut&&z.t<z.life);
 const first=pair?.find(z=>earlyStamp(s,z)),second=pair?.find(z=>z!==first);
 const leg=(arm,z,side)=>{
  const t=z?z.t-z.wind:0,opened=z?smooth(z.t/.321)*smooth((z.life-z.t)/.17):0;
  const press=z?pulse(t,.174,.146):0;
  const folded=rest*.39+.16*Math.max(0,side*cadence)+.072*(stumble?1:0);
  const spread=z?opened*(1-smooth((t+.244)/.244)):0;
  const rebound=z&&!reduced?.146*pulse(t-.118,.079,.137):0;
  const lift=z?spread*(.213+.167*smooth((z.t-.21)/.67))*(reduced?.65:1):0;
  const target=z?aim(e,z.a):0;
  // Open at the hinge, keeping both measuring points free of the throat.
  // Each limb folds back onto its own bearing before the bite of the nib.
  arm.rotation.set(-folded-lift-rebound,side*(.54*(1-opened)+.592*spread)+target*opened,0,'YXZ');
  arm.position.y=.658+.016*lift-.011*press;
  arm.scale.z=.756+.244*opened+.139*spread;
 };
 leg(d.first,first,1);leg(d.second,second,-1);
}

function mirror(s,e,item,reduced){
 const a=e.attack,z=sign(s,e,'ray'),m=item.parts;
 const cast=a?.id==='glassLine';
 if(!cast&&!z)return;
 const t=cast?age(a):-10;
 const spread=cast?smooth(1+t/a.wind)*smooth(1-t/.32):0;
 const snap=pulse(t-.049,.096,.241);
 const fall=z?pulse(z.t-z.wind,.344,.296):0;
 const recoil=reduced?.49:1;
 // The aperture releases a single needle, then tips down towards the
 // older mark. Recovering the wing does not recall that mark.
 item.root.position.y-=recoil*(.253*spread+.384*fall-.16*snap);
 m.LensBody.rotation.set(.122*spread-.134*snap+.685*fall,cast?aim(e,a.a):0,.061*e.flank*spread,'YXZ');
 m.LensHead.rotation.set(-.082*spread,.018*e.flank,0);
 m.LensPlate.rotation.z=(.307*spread-.588*snap+.188*fall)*e.flank;
 for(const side of [-1,1]){
  const wing=side===1?m.LensWingR:m.LensWingL;
  wing.rotation.set(-.093*spread+fall*.422,-side*(.71*spread-.397*snap),
    side*(.318+spread*.39-.518*snap-.893*fall));
 }
}

function comet(e,item,reduced){
 const a=e.attack,m=item.parts;
 if(a?.id!=='cometStreak'||!e.hp){m.CometTail.rotation.set(0,0,0);return;}
 const t=age(a),coil=smooth(1+t/a.wind)*smooth(1-t/.148);
 const dive=pulse(t-.147,.209,.322);
 // Nose leads the moving charge. The old star trail stays where the
 // charge was announced, even after the comet has passed its far end.
 const soft=reduced?.61:1;
 m.CometHead.rotation.x+=soft*(.303*coil-.22*dive);
 m.CometTail.rotation.set(soft*(.86*coil-.36*dive),.297*e.flank*coil,0);
}

export function poseArcade(s,e,item,reduced,batch){
 const active=s.id==='Arcade';
 if(e.model==='Prism'){
  if(!active&&!item.divider)return;
  if(!item.divider)item.divider=fitDivider(item,batch);
  const d=item.divider;
  item.parts.PrismBody.visible=!active;
  d.foot.visible=d.head.visible=d.first.visible=d.second.visible=active;
  if(active)divider(s,e,item,reduced);
 }else if(e.model==='Lens'){
  item.arcadeLens=active||s.id==='Dust';
  if(item.arcadeLens)mirror(s,e,item,reduced);
 }else if(e.model==='Comet'){
  item.beachComet=s.id==='Dust';
  if(item.beachComet)diveComet(e,item,reduced,age);
  else if(active)comet(e,item,reduced);
  else if(item.arcadeComet)item.parts.CometTail.rotation.set(0,0,0);
  item.arcadeComet=active||item.beachComet;
 }
}

export function arcadeSocket(item,place){
 if(item.beachComet){
  const head=item.parts.CometHead;
  return {heel:place(head,0,0,.009),tip:place(head,0,0,.241)};
 }
 const head=item.divider?.head;
 if(head?.visible)return {heel:place(head,0,.665,.182),tip:place(head,0,.656,.624)};
 if(item.arcadeLens){
  const lens=item.parts.LensHead;
  return {heel:place(lens,0,0,.037),tip:place(lens,0,0,.38)};
 }
}

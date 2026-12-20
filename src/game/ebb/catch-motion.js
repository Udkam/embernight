import {escapementFight} from './catch-cue.js';
import {lowerMoves} from './cast.js';

const {max,min,sin,PI}=Math;
const clamp=x=>max(0,min(1,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const compressed=new WeakSet();

// Every value is sampled from the accepted attack, even when loading
// in mid-stroke or drawing a frozen frame twice. Nothing drives combat.
export function releasePhase(e){
 const a=e.attack;
 if(!a||!e.hp||e.stun||e.stagger||e.gather>0)return;
 const wind=a.stage==='wind',live=a.stage==='live',fall=a.stage==='recover';
 const f=wind?clamp(a.winded/a.wind):1;
 const k=live?clamp(a.live/(a.duration||lowerMoves[a.id].release)):wind?0:1;
 const tail=fall?clamp(1-a.left/a.recovery):0;
 const load=smooth(f/.76)*(1-smooth(k/.31));
 const snap=smooth(k/.38)*(1-smooth(tail/.74));
 const hit=fall?sin(PI*smooth(tail/.71)):0,hold=smooth((f-.38)/.62)*(1-smooth(tail));
 return {id:a.id,load,snap,hit,hold,k,flight:live?sin(PI*k):0};
}

// The pivot is in the body, above the spring. Solve the low point from
// the actual wound mesh (including its local rotation) after compression.
function plant(root,foot,y){
 foot.updateWorldMatrix(true,false);
 const p=foot.geometry.attributes.position,m=foot.matrixWorld.elements;
 let low=Infinity;
 for(let i=0;i<p.count;i++)low=min(low,m[1]*p.getX(i)+m[5]*p.getY(i)+m[9]*p.getZ(i)+m[13]);
 root.position.y+=y-low;
}
function bird({root,parts:m},q,floor,soft){
 const {load,snap,hold,hit,flight,k}=q;
 const back=q.id==='springBack';
 const body=m.SpringBody,foot=m.SpringWeight,nose=m.SpringHead;
 const strength=soft?.73:1;
 const press=(load*.62+hit*.45)*strength;
 body.scale.set(1+.071*press,1-.065*press,1+.047*press);
 body.rotation.set(.118*load+.228*snap-.122*hit,0,0,'YXZ');
 foot.rotation.x=-body.rotation.x+.184*snap;
 foot.scale.y=1-press+.17*snap*(1-k);
 compressed.add(foot);
 nose.rotation.set(-.23*load-.143*snap+.19*hit,0,0,'YXZ');
 for(const [side,wing] of [[-1,m.SpringWingL],[1,m.SpringWingR]]){
  // Open both vanes on the first launch. On the red answer, turn
  // the leading edges straight up before folding them behind the beak.
  wing.rotation.set((back?1.251:.12)*load+.091*hit,
   side*((back?.08:-.591)*load+.264*snap),side*((back?.973:.134)*load+.132*hold-.477*snap),'YXZ');
 }
 plant(root,foot,floor+.018+strength*flight*(back?.294:.511));
}
function drawCog({root,parts:m},q,floor){
 const {load,snap,hit}=q;
 m.CogBody.scale.set(1,1,1);
 m.CogBody.rotation.set(-.354*load+.25*snap+.102*hit,0,0);
 m.CogWheel.rotation.x-=.49*load-.18*snap;
 m.CogHead.rotation.set(.312*load-.14*snap,0,.186*hit);
 plant(root,m.CogWheel,floor+.013);
}
function pendulum(m,q){
 const side=q.id==='pendLeft'?-1:1;
 const {load,snap,hit,hold}=q;
 m.PendulumBody.rotation.y=side*(.46*load-.55*snap);
 m.PendulumHead.rotation.y=-.83*m.PendulumBody.rotation.y;
 m.PendulumPendulum.rotation.z=side*(1.14*load-1.17*snap+.344*hit);
 for(const [k,arm] of [[-1,m.PendulumArmL],[1,m.PendulumArmR]]){
  arm.rotation.set(-.32*load+.28*snap,k===side?-.87*k*snap:.44*k*load,
   k*((k===side?1.117:.25)*load-.413*snap+.171*hold),'YXZ');
 }
}
function magnet(m,q){
 const {load,snap,hit,hold}=q;
 const attract=q.id==='coilWave';
 m.MagnetBody.rotation.set((attract?-.26:.188)*load+.11*snap,0,0);
 m.MagnetHead.rotation.set(-m.MagnetBody.rotation.x*.75,0,.122*hit);
 m.MagnetOrbit.rotation.set((attract?.417:-.28)*load,(attract?-1:1)*(load*.35+hold*.913+snap),0);
 for(const [side,arm] of [[-1,m.MagnetArmL],[1,m.MagnetArmR]]){
  const spread=attract?.713*load-.174*snap:-.286*load+1.13*snap;
  arm.rotation.set(-.263*load+.261*snap,side*spread,side*.22*hold,'YXZ');
 }
}

export function poseEscapement(s,e,item,reduced){
 const m=item.parts;
 // The same actor can be reused by another area on the very next draw.
 // poseLow resets all rotations except these orbit axes and the foot scale.
 if(e.model==='Spring'&&compressed.delete(m.SpringWeight))m.SpringWeight.scale.y=1;
 if(e.model==='Magnet'&&compressed.delete(m.MagnetOrbit))m.MagnetOrbit.rotation.x=0;
 if(!escapementFight(s))return;
 const q=releasePhase(e);
 if(!q)return;
 const floor=(e.floor||0)+(e.z||0);
 switch(e.model){
  case 'Spring':return bird(item,q,floor,reduced);
  case 'Cog':return drawCog(item,q,floor);
  case 'Pendulum':return pendulum(m,q);
  case 'Magnet':compressed.add(m.MagnetOrbit);return magnet(m,q);
 }
}

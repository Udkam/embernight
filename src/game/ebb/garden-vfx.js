import {Vector3} from '../../vendor/three.min.js';
import {areas,clamp,clear,cos,sin,PI,TAU} from '../land.js';
import {gesture} from '../anticipation.js';
import {prunerSocket} from './aurora-pruner.js';
import {orchardBloom,orchardRoom,orchardSap} from './aurora-bloom.js';
import {graftBreak} from './aurora-shoot.js';
import {graftCuttable,graftKind} from './grafted-bud.js';
import {penAngle} from './strokes.js';
import {gardenBatch} from './garden-vfx-batch.js';
import {springPrunerInk} from './garden-vfx-pruner.js';
import {orchardTide} from './spring-orchard-tide.js';
import {emptySweepAge,sweepHold} from './spring-pruner-opening.js';
import {springSeedScene,springSeedGround} from './spring-vfx-seeds.js';
import {springDuelGround} from './spring-duel-ground.js';
import {waterTraceAt} from './spring-dyetrace.js';

// Shaded fold, bright rib, coloured edge. Cold green is reserved for
// ambient movement and a successful cut. Live buds keep a vermilion edge.
const jade=[0x17645e,0xcbffe6,0x4ccbbf],water=[0x17728b,0xffffea,0x83f6ea];
const rice=[0xc78938,0xfff9db,0xffdfa0],pollen=[0xcd841f,0xfffacc,0xffcc46];
const cinnabar=[0x961429,0xffb053,0xff3617],rose=[0x821939,0xffc39d,0xef2645];
const ribbon=[0x740e32,0xff5932,0xe51833],silk=[0xf35416,0xfff9ad,0xffac30];
const dew=[0xb7373b,0xfff9ed,0xf8ac8a];
const celadon=[0x183651,0x90dbd0,0x248997],brass=[0x8f4119,0xffcc68,0xd9882b];
const inlay=[celadon[0],celadon[1],brass[1]];
const {hypot,min}=Math;
const ease=x=>{const v=clamp(x);return v*v*(3-2*v);};
const sides=[-1,1];

// Short flights over reeds and water. Each pair of perches belongs to the
// bank, not the camera. Leave the seven submerged flowers and paper clear.
const reeds={
 Mayfly:[[-4.4,3.9],[3.2,-5.5]],
 Petals:[[-6.6,-3.4],[6.8,2.3]],
 Dewfall:[[-5.5,2.1],[.4,-6.4]],
 Aurora:[[-5.9,-2.6],[3.9,-7.4]]
};
function fireflies(leaf,s,t,q,still,front){
 const o=areas[s.id],p=s.p,count=still?1:2+q;
 for(let k=0;k<2;k++){
  const [u,v]=reeds[s.id][k],cx=o.x+u,cy=o.y+v;
  const dx=cx-p.x,dy=cy-p.y,d=hypot(dx,dy);
  const near=front?1:clamp((15-d)*.25);
  if(!near)continue;
  const lift=front||still?0:ease((3.5-d)/3.5);
  for(let i=0;i<count;i++){
   const seed=i*2.4+k*1.723,phase=seed+t*(.53+.091*i),sway=sin(phase*1.67);
   const x=cx+cos(seed)*1.57+cos(phase)*.47+lift*dx*.39;
   const y=cy+sin(seed)*1.29+sway*.38+lift*dy*.39;
   const h=.62+.23*sin(phase*2.11)+.21*i+lift*(.47+.41*cos(seed));
   const beat=.75+.25*cos(phase*3.8),yaw=seed+.46*sway;
   const alpha=near*beat;
   for(const sign of sides){
    const wing=still?.1:.096+.063*sin(phase*9.7);
    leaf(x,y,h,yaw+sign*1.19,.167,wing,.048,sign*.027,jade,alpha*.71);
   }
   leaf(x,y,h-.055,yaw,.117,.133,.069,0,pollen,alpha);
  }
 }
}

function inPool(f){
 const o=areas[orchardRoom];
 const x=f.x-o.x,y=f.y-o.y;
 return Math.abs(f.floor||0)<.06&&
  hypot((x-.372*y+.552+.737*sin(y*.56))*.125,(y+3.43)*.112)<.84;
}

// A low, broken bow wave and a pair of curved sheets. Each sheet has
// a white raised spine that remains visible against the bright bank.
function splash(leaf,f,u,alpha){
 const a=f.a,r=.19+.7*Math.sqrt(u),arc=4*u*(1-u),h=(f.floor||0)+.057;
 for(const side of sides){
  const turn=a+side*PI*.5;
  leaf(f.x-r*cos(turn),f.y-r*sin(turn),h,turn,2*r,0,.085-.045*u,
   r*(side>0?1:.6),water,alpha,.026);
  const fan=turn+side*.45,d=.11+.28*u;
  leaf(f.x+d*cos(fan),f.y+d*sin(fan),h,fan,.27+.4*u,.13+.15*arc-.11*u,
   .132,side*.089,water,alpha,.11+.26*arc);
 }
}

// The footfall record already contains the direction and grade at contact.
// On the dry slopes the shoe kicks up loose anthers.
function footfall(leaf,id,f,q){
 const u=f.t/f.time,a=f.a,h=(f.floor||0)+.047;
 const wet=id===orchardRoom&&inPool(f);
 const arc=4*u*(1-u),alpha=(1-u*u)*.94;
 if(wet)splash(leaf,f,u,alpha);
 for(let i=0;i<=q;i++){
  const side=i%2?-1:1,turn=a+side*(1.68+.46*i),d=.15+((wet?.54:.28)+.11*i)*u;
  leaf(f.x+cos(turn)*d,f.y+sin(turn)*d,h+arc*(wet?.71-.112*i:.29-.049*i),turn,
   wet?.122:.19,wet?.17*(1-2*u):.069,wet?.071:.044,.038*side,wet?water:rice,alpha);
 }
}

// rig.draw has already posed the live actor before stage.draw. Read the
// same socket as the existing weapon heat. Never animate the GLB template.
function prunerPin(root,parts){
 const pin=new Vector3(),name=parts?.Orchardist?.name||'Orchardist';
 let actor,joints;
 function place(joint,x,y,z){
  pin.set(x,y,z).applyMatrix4(joint.matrixWorld);
  return {x:pin.x,y:pin.z,h:pin.y};
 }
 return e=>{
  if(!actor?.visible||actor.parent!==root.parent){
   actor=root.parent?.children.find(v=>v.name===name&&v.visible);
   if(!actor)return null;
   joints={head:actor.getObjectByName('OrchardistHead'),
    OrchardistArmL:actor.getObjectByName('OrchardistArmL'),
    OrchardistArmR:actor.getObjectByName('OrchardistArmR')};
  }
  const weapon=prunerSocket(e,joints,place);
  if(weapon&&joints.head)weapon.head=place(joints.head,0,0,0);
  return weapon;
 };
}

function cast(leaf,e,tip,q,still,p,phi=.671,theta=0,spring=false){
 const a=e.attack,az=a.a,seed=a.id==='sow'&&!a.verbBeat;
 const live=a.stage==='live',side=a.id==='bough'?-1:1;
 const load=still?.76:live?1:ease(1-a.left/a.wind);
 const release=live?(still?.5:gesture(e).release):0;
 const burst=live?1-ease(release):0;
 const alpha=(.84+.16*load)*(live?.29+.71*burst:1);
 // Fan out away from the face even before the hook leaves the shoulder.
 // At release, trail the actual hook. A red thrust never gets guard gold.
 const x=tip?.x??e.x,y=tip?.y??e.y,h=tip?.h??(e.floor||0)+1.47;
 const radial=tip?Math.atan2(y-e.y,x-e.x):az+side*PI*.5;
 const axis=a.red?az+PI:live?az+(seed?0:-side*1.25):radial;
 // When a high hook passes behind the player, spread only the loose
 // ends to either side of the masked silhouette. Keep the knot on the
 // joint and the locked thrust straight. The shader still owns coverage.
 const co=cos(theta),si=sin(theta),dx=x-p.x,dz=y-p.y;
 const dy=(dz*co+dx*si)*sin(phi)-(h-(p.floor||0)-(p.z||0)-1.15)*cos(phi);
 const gap=hypot(dx*co-dz*si,Math.max(0,Math.abs(dy)-.77*cos(phi)));
 const spread=a.red||a.verbBeat?0:ease((1.46-gap)/1.04);
 const fan=seed?1.31-.55*load+.49*burst:a.red?.21:.52+.19*burst;
 // The spring hook carries its own long brush stroke. Keep only a
 // compact knot on the metal, except where the hero masks the socket.
 const knot=spring&&tip&&(a.id==='prune'||a.id==='bough'||a.id==='gild');
 const tied=spring&&seed;
 const length=seed?(tied?.35+.27*burst+.28*spread:.76+.33*burst):(1.03+.25*load+.56*burst)*(knot?.64+.36*spread:1);
 const ribbons=still?1:knot?1+q:2+q;
 for(let i=0;i<=ribbons;i++){
  const core=i===ribbons,k=core?0:ribbons===1?-side:i/(ribbons-1)*2-1;
  const angle=axis+k*fan,span=length*(core?.86:.99-.18*k*side);
  // Fan in camera space and return the two offsets to the world. The
  // camera can ease into the spring angle during the first cast.
  const across=cos(angle+theta)*span*(1-.85*spread)+(core?side*1.4:k*1.54)*spread;
  const away=sin(angle+theta)*span*(1-.72*spread)-.45*spread;
  const tx=across*co+away*si,ty=away*co-across*si;
  const lift=(seed?.46+.23*k:h>.98?-.75+.37*k+.16*load:.54+.22*k)+.78*spread;
  const bend=(seed||a.red?k:side)*(.22+.074*k+.19*burst);
  const width=core?(a.cue?.132:.091):.155+.036*load+.062*burst;
  const guard=a.cue&&!a.red&&!a.verbBeat;
  const dye=guard?(core?pollen:silk):core?(a.red||knot?cinnabar:silk):i%2?cinnabar:ribbon;
  leaf(x+tx,y+ty,h+lift,Math.atan2(-ty,-tx),hypot(tx,ty),-lift,
   tied?width*.31:width,tied?bend*.57:bend,dye,alpha,core?.17:seed?.24:h>.98?-.16:.084);
 }
}

function returnLeaves(leaf,s,e,still,tip){
 const a=e.attack,u=clamp(1-a.left/a.recovery);
 // The short break after prune still owes a backswing. Do not signal
 // an opening then, or when a thrown graft is still running.
 if(a.id==='prune'||u>=1)return;
 const age=emptySweepAge(s,e);
 if(age>=0&&tip){
  // The two warm leaves normally fall by the boots. On an empty backhand
  // fold them off the real hook in cool ink as the wrist sinks at +.15 s.
  // Lose both before the hook comes back up, even on a skipped frame.
  if(age>sweepHold+.13)return;
  const open=still?1:ease(age/.15),alpha=1-ease((age-sweepHold)/.13);
  const away=Math.atan2(tip.y-e.y,tip.x-e.x);
  for(const side of sides){
   const long=side<0;
   leaf(tip.x,tip.y,tip.h,away+side*(.42+.68*open),
    (long?1.06:.73)*(.52+.48*open),long?-.47:-.25,long?.144:.11,
    side*.17,long?water:jade,alpha*(.66+.34*open),long?.14:.23);
  }
  return;
 }
 const slide=still?.46:ease(u),h=(e.floor||0)+.095;
 for(const side of sides){
  const angle=a.a+side*1.36,d=e.r+.13+.27*slide;
  leaf(e.x+cos(angle)*d,e.y+sin(angle)*d,h+.78*(1-slide),angle+.65*side,
   .44,-.12*(1-slide),.103,side*.074,rice,still?.68:.87*(1-u*u));
 }
}

function bloom(leaf,z,q,still,phi){
 const angle=penAngle(z),late=z.lobes===7,live=z.t>=z.wind;
 const r=orchardSap(z,z.t/z.wind);
 const burst=live&&!still?1-ease((z.t-z.wind)/.31):0;
 const length=min(1.19+.41*burst,(r-z.hole)*.84);
 // Spend the impact on width and colour. A tall crest foreshortens into
 // the next gap at the low combat camera, even with its feet in bounds.
 const height=live?.19+.16*burst:.098;
 // The pool lies at .067. Scale every rise from that plane, including
 // the fold of the leaf, so a lower eye never paints over a safe gap.
 const relief=Number.isFinite(phi)?clamp(Math.tan(phi)/Math.tan(.82)):1;
 const width=.148+.042*clamp(z.t/z.wind)+.055*burst;
 for(let i=0;i<z.lobes;i++){
  const a=angle+TAU*i/z.lobes,c=cos(a),s=sin(a);
  const x=z.x+c*(r-length),y=z.y+s*(r-length);
  if(!clear({x,y},.13,orchardRoom))continue;
  const curl=late&&q?.213:.08;
  leaf(x,y,.067+.01*relief,a,length,height*relief,width,curl,late?cinnabar:rose,.97,(.083+burst*.075)*relief,relief);
  if(q)leaf(x,y,.067+.019*relief,a,length,height*relief,width*.57,-curl,silk,.98,(.123+burst*.081)*relief,relief);
 }
}

function seedBed(leaf,z,q,still){
 const live=z.t>=z.wind,u=still?.57:clamp(z.t/z.wind);
 const open=live?(still?1:ease((z.t-z.wind)/.16)):0;
 const h=.21+(1-u)*.6,angle=z.id*2.4;
 for(const side of sides){
  if(!q&&side<0)continue;
  const a=angle+side*(.31+.76*open);
  leaf(z.x,z.y,.064,a,z.r*(.28+.41*open),h+.29*open,
   .16+open*.079,side*.107,cinnabar,live?.98:.85,.13+open*.17);
 }
 if(live&&q===2&&!still)leaf(z.x,z.y,.062,angle+PI,.53,.26,.124,.071,rose,.88);
}

function fallingDew(leaf,z,q,still){
 const left=z.wind-z.t,live=left<=0;
 if(left>=.55)return;
 const u=live&&!still?clamp((z.t-z.wind)/(z.life-z.wind)):0;
 if(!live){
  const fall=still?0:left/.55;
  leaf(z.x,z.y,.088+fall*1.12,0,.097,.43,.157,.012,dew,.96);
 }else for(let i=0;i<3+q;i++){
  // Leave the white clock intact. The crown spreads and collapses inside
  // its own disk, independently of any neighbouring flower's hit flag.
  const a=TAU*i/(3+q)+.18,r=.13+.48*u,arc=4*u*(1-u);
  const x=z.x+r*cos(a),y=z.y+r*sin(a);
  leaf(x,y,.076,a,.51+.36*u,.26+.19*arc-.17*u,.146,.081,dew,.96-.65*u,.22+.32*arc);
  if(q&&!still)leaf(x+.67*cos(a),y+.67*sin(a),.61+.49*arc,a,.093,.17-.25*u,
   .081,.039,rice,.91*(1-u*u));
 }
}

function cutMark(leaf,z,still){
 // The paired blades meet at the actual neck. They close when the real
 // cut window closes, even before the taproot comes out of the ground.
 const u=still?.5:ease(z.t/z.wind),h=.38+.12*u;
 for(const side of sides){
  const a=z.a+side*PI*.5,d=.61-.18*u;
  leaf(z.x+d*cos(a),z.y+d*sin(a),h+.48,a+PI,d,-.48,.11,.076*side,pollen,.96,.19);
 }
}

// The three stance petals carry no hit volume. Lay their chords on
// the water so sleeves, faces and the projected cue always win depth.
function stance(leaf,e,v,still){
 if(!v||v.owner!==e.id||v.bellLantern||!Number.isFinite(e.r))return;
 const open=v.opened,r=(e.r+.407)*(open?1.187:1);
 const half=open?.46:.89,span=2*r*sin(half),bend=-r*(1-cos(half));
 const yaw=still?0:(v.age||0)*(open?-.837:.51);
 const pigment=open?(v.lift?rice:jade):dew;
 for(let i=0;i<3;i++){
  const a=TAU*(i+.5)/3+yaw;
  leaf(e.x+r*cos(a-half),e.y+r*sin(a-half),.083,a+PI*.5,span,0,
   open?.064:.043,bend,pigment,open?.96:.76);
 }
}

function counter(leaf,f,q,still,spring){
 const guard=f.kind==='parry',u=still?.39:clamp(f.t/f.time);
 // The shared clash already carries an additive slash and gold ring.
 // Keep an immediate cool spine on the blade and a narrow brass accent
 // on perfect guards, without another broad white patch on the porcelain.
 const porcelain=guard&&spring;
 const alpha=(1-u*u)*(porcelain?.76:1),rise=4*u*(1-u);
 const rib=porcelain?celadon:guard?pollen:jade;
 const glint=porcelain?(f.perfect?brass:celadon):guard&&f.perfect?water:rice;
 const h=guard?f.height:.41;
 if(q===2&&!still&&inPool(f))splash(leaf,f,u,alpha*.86);
 for(const side of sides){
  const a=f.a+side*PI*.5;
  const x=f.x+.77*u*cos(a),y=f.y+.77*u*sin(a);
  const span=(guard?1.11:.83)-.34*u;
  // Either wing may fall behind the hero. Without the second strip,
  // carry the brass edge and celadon rib together on each wing.
  const accent=porcelain&&!q&&f.perfect?inlay:rib;
  leaf(x,y,h+.13*rise,a,span,.29-.36*u,porcelain?.116:.168,side*.174,
   accent,alpha,.26+.25*rise);
  if(q)leaf(x,y,h,a+.37*side,span*.75,.48-.51*u,porcelain?.058:.091,-side*.091,
   glint,alpha,.18+.37*rise);
  if(q===2)leaf(x+.47*cos(a),y+.47*sin(a),h+.31+.63*rise,
   a,.23,.21-.42*u,porcelain?.057:.081,side*.039,porcelain?celadon:guard?rice:jade,alpha);
 }
}

// Scenery is baked once. All transient leaves share one dynamic mesh
// (20 / 36 / 48 strokes, 12 in reduced motion). Rebuild only the current
// records, so pause, retry, rewinding and returning need no saved emitter.
export function mountGardenVfx({root,batch,light,parts}){
 const pin=prunerPin(root,parts);
 let pool,beds,mark,wash,pruner,tide;
 const covered=new Set();
 return function draw(s,t,f){
  const front=!!f.frontGarden,still=!!f.reduced,p=s.p,b=s.fight;
  const local=reeds[s.id]&&p&&!f.wardrobe&&!s.cut&&!s.ending&&!s.death&&
   (front||s.run!==false&&f.mode!=='title');
  const e=b&&s.id===orchardRoom&&!b.waiting&&s.enemies?.find(v=>v.model==='Orchardist'&&v.hp>0);
  const q=still||f.quality===0?0:f.quality===2?2:1;
  const weapon=local&&!front&&e&&!e.transform&&(e.attack||s.spring&&e.phaseTime)?pin(e):null;
  if(local&&!front&&springSeedScene(s)){
   beds??=springSeedGround(root,light);
   covered.clear();
   beds.draw(s,still,covered);
   wash??=springDuelGround(root,light);
   f.poolInk=wash.draw(s);
   if(f.poolInk)for(const z of f.poolInk)covered.add(z);
   f.orchardMarks=covered;
  }else{
   covered.clear();f.orchardMarks=null;f.poolInk=null;
   beds?.hide();wash?.hide();
  }
  // The airborne change has no attack and suppresses ordinary cues. It
  // still needs the two water contacts on either side of the actual leap.
  if(local&&!front&&e&&!e.transform&&springSeedScene(s)){
   pruner??=springPrunerInk(root,light);
   pruner.render(s,e,weapon,f,q,still);
   tide??=orchardTide(root,light);
   tide.render(s,e,weapon,f,q,still);
  }else {pruner?.hide();tide?.hide();}
  const show=local&&(!b||e&&!e.phaseTime&&!e.transform&&!front);
  // The three persistent stance strokes never displace an attack tell,
  // even when the reduced motion or low-quality pool is already full.
  if(show&&e&&b.verse&&springSeedScene(s)){
   mark??=gardenBatch(root,light,true);
   mark.begin(p,0,still,false);
   stance(mark.leaf,e,b.verse,still);
   mark.flush();
  }else mark?.hide();
  if(!show){pool?.hide();return;}
  pool??=gardenBatch(root,light);
  const {leaf}=pool;
  pool.begin(p,q,still,front);
  if(!b){
   fireflies(leaf,s,still?0:t,q,still,front);
   if(!still&&!front)for(const fx of s.fx||[]){
    if(fx.kind==='dust'&&fx.tone==='ash'&&!fx.paw&&fx.t<fx.time&&!waterTraceAt(s,fx))footfall(leaf,s.id,fx,q);
   }
  }else{
   const a=e.attack,spring=s.spring===true;
   const strokes=b.strokes||[];
   const graft=strokes.find(z=>z.owner===e.id&&z.kind===graftKind&&!z.cut&&!z.hit&&z.t<z.life);
   const can=graft&&graftCuttable(s,graft);
   // Reserve the first slots for actual contact and counter cues. A spent
   // staff or a severed planting never trails a new red attack.
   for(const fx of s.fx||[]){
    if(graftBreak(fx)||fx.kind==='parry'&&fx.t<fx.time)counter(leaf,fx,q,still,spring);
   }
   if(can)cutMark(leaf,graft,still);
   if(a&&!a.contact&&(a.stage==='wind'&&(!a.verbBeat||can)||a.stage==='live'&&!a.verbBeat)){
    cast(leaf,e,weapon?.tip,q,still,p,f.phi,spring?f.theta:0,spring);
   }
   for(const z of strokes){
    if(z.owner!==e.id||z.hit||z.cut||z.t>=z.life)continue;
    if(orchardBloom(z)&&!(spring&&z.veiled>z.t))bloom(leaf,z,q,still,spring?f.phi:null);
    else if(z.kind==='dew')fallingDew(leaf,z,q,still);
    else if(z.kind==='bud'&&!(spring&&z.veiled>z.t)){
     if(!spring)seedBed(leaf,z,q,still);
     else{
      // Keep the dark seed visible through the folded, translucent sepals.
      const u=still?.65:ease(z.t/z.wind),turn=(z.id||0)*2.4;
      leaf(z.x,z.y,.078,turn,.12+.11*u,.19+.59*u,.069,.023,cinnabar,.94,.038);
     }
    }
   }
   if(a?.stage==='recover'&&!graft)returnLeaves(leaf,s,e,still,weapon?.tip);
   if(!still)for(const v of s.shots||[]){
    if(v.owner!==e.id||v.ally||v.dead||v.t>=v.life)continue;
    // Split husks trail the actual seeds. Never predict a launch or draw
    // past a reflected, blocked or already spent projectile.
    const span=min(.81,v.speed*v.t);
    if(span<.08)continue;
    const split=q===2?2:1;
    for(let i=0;i<split;i++)leaf(v.x,v.y,.891,v.a+PI,span,-.093,v.r*.29,
     v.r*(i?-.58:.58),v.cue?rice:rose,.89);
   }
  }
  pool.flush();
 };
}

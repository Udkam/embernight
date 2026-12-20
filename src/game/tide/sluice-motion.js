import {clamp} from '../land.js';

const ease=x=>clamp(x)**2*(3-2*clamp(x));
const sides=[['L',-1],['R',1]];
const broken=new WeakMap();
const silhouettes=new WeakMap();

// A rolled parasol and a raised fan no longer occupy the original hit
// cylinders. Keep only this pose's world corners, never a pooled actor.
export function frameSluice(s,hero,active){
 const live=active.filter(({e})=>e.hp&&e.targetable!==false&&(e.model==='Koi'||e.model==='Brolly'));
 if(!live.some(({e})=>e.stagger)){
  silhouettes.delete(s.fight);return;
 }
 const parts=[];
 function sample(item){
  item.root.updateWorldMatrix(true,true);
  item.root.traverseVisible(mesh=>{
   const box=mesh.geometry?.boundingBox;
   if(!box)return;
   const corners=[],p=box.min.clone();
   for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])
    for(const z of [box.min.z,box.max.z]){
     p.set(x,y,z).applyMatrix4(mesh.matrixWorld);
     corners.push({x:p.x,y:p.z,z:p.y});
    }
   parts.push(corners);
  });
 }
 sample(hero);
 for(const {item} of live)sample(item);
 silhouettes.set(s.fight,{time:s.now,parts});
}
export function sluiceOutline(s){
 const q=silhouettes.get(s.fight);
 return q?.time===s.now?q?.parts:null;
}

// Stagger cancels the cast in the same simulation step as the cut.
// The word is an existing short-lived visual effect, excluded from
// records. Neither a replayed save nor a bell stagger invents a snip.
export function snapUmbrella(s,e,a,word){
 if(s.id!=='Hunt'||s.fight?.key!=='watch'||e.model!=='Brolly'||a.id!=='crossing')return;
 const cord=a.lines?.find(l=>l.cut);
 if(!cord)return;
 word.sluiceCord={id:e.id,start:cord.start,end:cord.end};
 if(e.hp&&e.stagger)broken.set(e,{cycle:e.cycle,time:e.stagger,end:e.age+e.stagger});
}

export function foldUmbrella(e,m){
 const z=broken.get(e);
 if(!z)return;
 if(e.hp<=0||!e.stagger||e.attack||e.cycle!==z.cycle||Math.abs(e.age+e.stagger-z.end)>.0001){
  broken.delete(e);return;
 }
 const pull=ease((z.time-e.stagger+.031)/.153),wake=ease(e.stagger/.356);
 const u=pull*wake;
 const g=m.BrollyGrip,c=m.BrollySilk;
 g.position.y+=.157*u;
 g.rotation.x-=.414*u;
 g.rotation.z+=.286*u*(e.flank||1);
 const r=c.scale.x*(1-.736*u);
 c.scale.set(r,c.scale.y+.54*u,r);
 c.rotation.y-=.71*u;
}

export function liftSpindle(m,a,pose){
 if(a?.id!=='spindle')return;
 const g=m.KoiGill,draw=pose.load;
 // Show the fish above the edge of the umbrella, then straighten
 // along its committed needle instead of continuing a lateral sway.
 g.position.y+=.735*draw;
 g.rotation.y*=1-.917*(a.locked?pose.follow:draw*.617);
 g.rotation.x+=.339*draw;
 m.KoiTail.rotation.y*=1-.641*draw;
 m.KoiFan.rotation.y+=.369*draw;
}

// The two forearms are suspended from the same ceramic drum. The old
// pose started lifting the whole drum before either knuckle touched
// the ground. Compress only its axle, leaving the legs on the boards.
export function pressSluice(e,root,m,pose,reduced){
 const a=e.attack;
 m.TwinsShrine.position.y=.336;
 if(!a||!e.hp||e.stun||e.stagger)return;
 if(a.id!=='floodgate'){
  if(a.id!=='twinLeft'&&a.id!=='twinRight')return;
  const k=a.id==='twinLeft'?1:-1;
  // The elbow carrying the next blow separates from the outer rim.
  // The other arm stays low enough to read the hand from either side.
  const lift=pose.load*(reduced?.81:1);
  const arm=m[k===1?'TwinsArmR':'TwinsArmL'];
  arm.rotation.z-=k*.132*lift;
  arm.rotation.x-=.623*lift;
  m.TwinsShrine.rotation.y-=k*.267*lift;
  return;
 }
 const wind=a.stage==='wind',recover=a.stage==='recover';
 const after=recover?Math.max(0,a.recovery-a.left):0;
 const drop=wind?ease(1-a.left/.119):1;
 const hold=drop*(1-ease(after/.234));
 const ready=pose.load;
 // Hold the ash face towards the committed heading while the knees
 // take the blow. Tilt and breathing return after the hands part.
 root.rotation.z*=1-.98*hold;
 root.rotation.x*=1-.98*hold;
 m.TwinsSeat.position.y+=(.695-m.TwinsSeat.position.y)*hold;
 m.TwinsSeat.rotation.x*=1-hold;
 m.TwinsShrine.rotation.z*=1-hold;
 m.TwinsShrine.rotation.y+=(Math.PI-m.TwinsShrine.rotation.y)*hold;
 m.TwinsShrine.rotation.x+=(-.413-m.TwinsShrine.rotation.x)*hold;
 m.TwinsShrine.position.y-=.184*hold;
 for(const [side,k]of sides){
  const arm=m['TwinsArm'+side],fist=m['TwinsFist'+side];
  // The keeper hauls both slabs above the eaves of its two faces.
  arm.rotation.x+=.606*ready*(1-drop);
  const delay=k<0||reduced?0:.078;
  const plant=drop*(1-ease((after-delay)/.184));
  arm.rotation.x+=(1.19-arm.rotation.x)*plant;
  arm.rotation.y+=(-k*.1-arm.rotation.y)*plant;
  arm.rotation.z+=(-k*.282-arm.rotation.z)*plant;
  fist.rotation.x+=(-.36-fist.rotation.x)*plant;
  fist.rotation.z+=(-k*.288-fist.rotation.z)*plant;
 }
}

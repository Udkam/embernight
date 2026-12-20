import {carpentry,frame,stain} from '../ebb/festival-joinery.js';
import {handOffer} from '../ebb/hand-offer.js';
import {bowl,cauldron,mealWave,spareSticks,steamTwist,servingLid,satchel} from './haven-hearth.js';

const {sin,cos,PI,hypot,min,max}=Math;
const ease=n=>{const u=min(1,max(0,n));return u*u*(3-2*u);};
export function supperPose(s,reduced=false){
 const q=s.tide,t=reduced?0:s.now;
 const late=!!(q.ledger.hunt&&s.p.sluice);
 const rescue=!!(q.atFair&&q.route==='turn');
 const reply=!!(q.atFair&&q.route==='reply');
 const serve=reply?ease((5.196-hypot(s.p.x,s.p.y+1.32))/2.667):1;
 const held=!!q.arc?.chapter||s.panel?.type==='talk'&&
  s.panel.items?.some(item=>item.key==='receipt'||item.key==='counter');
 const hand=handOffer(s);
 const lift=held?1:hand?.confirmed&&hand.kind==='lid'?hand.reach:0;
 return {t,late,rescue,reply,serve,full:!q.meal&&!rescue,
  raised:rescue&&late,lifted:lift>0,lift,
  take:reply?.524-.446*serve:.091,edge:reply?-1.414+.627*serve:-.815};
}

// A pair of narrow soles leaves wet marks up to the seat. Their last
// step is on timber, so its water catches a different colour to the stone.
function wetTracks(b){
 for(let i=0;i<9;i++){
  const u=i/8,k=i%2?1:-1;
  const x=-8.133+u*4.996,z=2.313-u*2.327+k*.121-.341*sin(u*PI);
  const p=frame(x,.009,z,-.568+.371*u);
  const shoe=(x,y)=>{const v=p(x,.004,y);return [v[0],v[2]];};
  const c=stain(x< -4.39?'37433b':'503e33');
  b.cap([shoe(-.062,-.079),shoe(.051,-.094),shoe(.147,-.031),shoe(.131,.072),shoe(-.043,.087)],.014,c,0,.916-.098*sin(i));
  b.cap([shoe(-.18,-.049),shoe(-.093,-.064),shoe(-.096,.059),shoe(-.18,.043)],.014,c);
 }
}

// A short, hinged sleeve ends at each child's real bowl. They face the
// listener in turn and keep the vessel near an ear after the sluice opens.
function sleeve(b){
 const {beam,lathe}=carpentry(b);
 beam([0,0,0],[0,1,0],.109,.122,'d2b478');
 lathe(frame(0,.764,0),[[0,.073],[.123,.094,'f2cc8a'],[.168,.077,'cb9156']],7);
}
function childBowl(piece,child,i,mat){
 const dish=piece('HavenListener'+i,b=>bowl(b,false),mat,true);
 const reach=piece('HavenSleeve'+i,sleeve,mat,true);
 const k=i?1:-1;
 return (active,pose,reduced)=>{
  const cup=dish(active),arm=reach(active);
  if(!active)return;
  if(cup.parent!==child)child.add(cup,arm);
  const breathe=reduced?0:.043*sin(pose.t*2.223+2.7*i);
  const n=pose.raised?.91+breathe:.07+breathe;
  // Roll the lip out towards the south aisle. Looking down at the hat
  // from a tall viewport must never hide the whole glazed aperture.
  const x=k*(.156+.192*n),z=.465-.131*n,h=.433+.273*n;
  cup.scale.setScalar(.97);
  cup.position.set(x,h,z);
  cup.rotation.set(-.093+.143*n+.7*breathe,0,-k*(.073+(i?.171:.364)*n));
  const a=k*.213,y=.45,d=.149;
  arm.position.set(a,y,d);
  const dx=x-a,dy=h-y+.057,dz=z-d;
  const l=hypot(dx,dy,dz);
  arm.scale.y=l;
  arm.rotation.set(Math.atan2(dz,dy),0,-Math.asin(dx/l));
 };
}

export function mountSupper(piece,parts,light,mat){
 const child=[parts.Child0,parts.Child1].map((p,i)=>childBowl(piece,p,i,mat));
 const lid=piece('HavenLid',servingLid,mat,true);
 const loss=piece('HavenTornPannier',satchel,mat,true);
 const feet=piece('HavenWetShoes',wetTracks,mat,true);
 const hot=piece('HavenHeadBowl',b=>bowl(b,true),mat,true);
 const cold=piece('HavenDrainedBowl',b=>bowl(b,false),mat,true);
 const sticks=piece('HavenChopsticks',spareSticks,mat,true);
 const echoes=[0,1,2].map(i=>piece('HavenThirdKnock'+i,mealWave,mat,true));
 const steam=[0,1,2].map(i=>{
  const mist=light.material();
  mist.transparent=true;mist.depthWrite=false;
  return piece('HavenBreath'+i,steamTwist,mist,true);
 });
 return (s,f,live)=>{
  const pose=live&&supperPose(s,f.reduced);
  const saved=live&&pose.rescue;
  loss(saved);
  const cover=lid(live);
  if(live){
   const above=pose.lift;
   cover.position.set(cauldron[0]-.394*above,cauldron[1]+(.028+.628*above),
    cauldron[2]-.471*above);
   cover.rotation.set(1.326*above,0,.48*above);
  }
  for(const draw of child)draw(saved,pose,f.reduced);
  feet(saved);sticks(live&&!saved);
  const early=hot(live&&pose.full),empty=cold(live&&!saved&&!pose.full);
  if(early?.visible)early.position.set(pose.take,1.014,pose.edge);
  if(empty?.visible){
   empty.position.set(-.143,1.263,-.903);
   empty.rotation.set(PI,0,0);
  }
  for(const [i,draw] of echoes.entries()){
   const wave=draw(live&&pose.reply&&pose.full);
   if(!wave?.visible)continue;
   const r=.105+((pose.t*.463+i/3)%1)*.928;
   wave.position.copy(early.position);
   wave.scale.set(r,1,r);
  }
  for(const [i,draw] of steam.entries()){
   const puff=draw(live&&(i!==2||pose.full));
   if(!puff?.visible)continue;
   const bowl=i===2,t=pose.t*.521+i*1.078,phase=f.reduced?.414:(t+.12*i)%1;
   const w=bowl?.476:.89;
   const [x,y,z]=bowl?[pose.take,1.207,pose.edge]:cauldron;
   const vent=bowl?0:1-pose.lift;
   puff.position.set(x+(i-.83)*.176*w+.081*sin(t*4)+(i?.498:-.497)*vent,
    y+.357*phase+.064*vent,z+.021*i-.077*vent);
   puff.scale.set(w*(1+phase),w*(.82+.389*phase),w);
   puff.rotation.y=.583*sin(t*3.167+.382*i);
   puff.material.uniforms.fade.value=(.082+.278*sin(PI*phase))*(bowl?.937:.767);
  }
 };
}

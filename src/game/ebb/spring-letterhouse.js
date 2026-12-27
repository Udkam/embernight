import {Group} from '../../vendor/three.min.js';
import {ebbEstuarySurface} from './depth.js';
import {paperHomeRoom,paperRack,springPaperStations as paperStations} from './paper-home-layout.js';
import {paperInvite,paperLand,paperHanded} from './paper-home.js';
import {landing,paperEaves} from './spring-letterhouse-yard.js';
import {dryingLetters,letter,rack,receipt} from './spring-letterhouse-press.js';
import {desk,lightDesk,ferryLights} from './spring-letterhouse-lamps.js';
import {eavesLight} from './spring-eaves-light.js';
import {eavesBank} from './spring-eaves-bank.js';
import {mountEavesWillow} from './spring-eaves-willow.js';
import {martenCue} from './spring-marten-interact-cue.js';

const {sin,cos,PI,min,max}=Math;
const ease=x=>{const k=min(1,max(0,x));return k*k*(3-2*k);};
const mix=(x,y,t)=>x+(y-x)*t;
const duration=1.32;
const route=k=>k==='return'||k==='archive'?k:null;

export function placeSpringLetter(sheet,key,t,fold=0){
 const {desk:[x,z],yaw}=paperStations[key];
 const high=key==='archive',p=ease(t),arc=sin(PI*p),turn=sin(2*PI*p);
 const x0=paperRack.x+(high?-.374:.332),y0=high?1.714:1.397;
 // Turn the paper up before it leaves the clamp, then let its trailing
 // edge slip onto the sloped tray or between the rails of the window.
 const lip=high?.22:.147;
 // A fresh page first lifts clear of the ears, then sails to the tray.
 // Keep the old final angle, height and flight clock at both receivers.
 const lift=sin(PI*min(1,p/.42));
 const clear=ease(t/.127)*(1-ease((t-.194)/.286));
 const slip=ease((t-.082)/.094);
 const catchUp=ease((p-.14)/.54);
 sheet.position.set(mix(x0,x+lip*sin(yaw),p)-.813*arc+(high?-.263:1.01)*clear,
  mix(y0,high?1.349:.677-.304*lip,p)+(high?.745:1.683)*arc+1.08*lift,
  mix(paperRack.y-.014,z+lip*cos(yaw),p*catchUp)+(high?1.01:1.192+1.43*p)*arc*catchUp+
  (high?.256:.195+.195*slip)*clear);
 sheet.rotation.set(mix(high?-.089:-.161,high?-.014:-1.276,p)-.37*arc+(high?.683:.905-.215*slip)*clear,
  yaw*p-.242*turn,.311*turn+.061*arc,'YXZ');
 if(fold>0){
  // The upper slat stays in its jaws when a runner arrives underneath.
  const a=sheet.rotation.x,b=mix(a,1.39,fold);
  sheet.position.z+=.654*(sin(a)-sin(b))-.071*(cos(a)-cos(b));
  sheet.position.y+=.654*(cos(a)-cos(b))+.071*(sin(a)-sin(b))+.073*fold;
  sheet.rotation.x=b;
 }
 // Peel off the bottom corner before crossing the ears. An early
 // close lifts the folded page instead of forcing it open through them.
 const peel=ease(t/.066)*(1-ease((t-.116)/.091));
 sheet.position.y+=.144*peel*fold;
 sheet.rotation.x+=.148*peel*(1-fold);
 if(!high)sheet.position.z-=.087*peel;
}

// This is a spring-only build in stage.js. The ordinary posthouse keeps
// mountPaperHome, its paper receivers and the original two bridges.
export function mountSpringNameEaves({o,batch,light,creeks}){
 const group=new Group(),lamps=[];
 group.name='SpringNameEaves';
 group.position.set(o.x,0,o.y);
 const {ground,upper,bank,step}=eavesLight(o,light);
 function add(name,build,mat=ground){
  const b=batch();build(b);
  const mesh=b.bake(mat);mesh.name=name;group.add(mesh);
  return mesh;
 }
 add('LetterLanding',b=>landing(b,o,creeks));
 add('LetterWaterline',b=>eavesBank(b,o,creeks),bank);
 const willow=mountEavesWillow({group,batch,light});
 add('LetterCanopy',paperEaves,upper);
 const line=add('LetterLine',dryingLetters,upper);
 line.position.set(0,2.74,-3.777);
 const post=add('SwallowPost',rack);
 post.position.set(paperRack.x,0,paperRack.y);
 const lampsByRoute={};
 add('LetterReceivers',b=>{
  for(const key of ['return','archive']){
   const [x,y,z]=desk(b,key),high=key==='archive';
   const node=add(high?'HomeLightArchive':'HomeLightReturn',kit=>lightDesk(kit,high));
   node.position.set(x,y,z);
   node.visible=false;
   lampsByRoute[key]={node,source:{x:o.x+x,y:o.y+z,z:y+.34,w:1.13}};
  }
 });
 const boats=add('FoldedRiverLights',ferryLights);
 const sheet=add('LetterInFlight',letter);
 const waiting=sheet.clone();
 waiting.name='LetterHeld';group.add(waiting);
 const print=add('HomePawPrint',receipt);
 print.rotation.x=-.217;
 sheet.visible=waiting.visible=print.visible=false;
 // Keep the simulation and its two existing flags authoritative. When a
 // panel is opened by placePaper, defer only the view of the handoff.
 let owner=null,prior=null,start=-Infinity,last=-Infinity;
 function draw(s,t,f){
  lamps.length=0;
  group.visible=s.spring===true&&!f.frontGarden;
  const here=group.visible&&s.id===paperHomeRoom&&!s.cut&&!s.fight&&!s.death&&!f.wardrobe&&!f.atlas;
  step(s,f);
  willow(s,t,f);
  const key=route(paperLand(s)),invite=route(paperInvite(s));
  const handed=key&&paperHanded(s)===key;
  const now=s.now??t,action=here&&martenCue(s);
  const hanging=action?.kind==='tie'||action?.kind==='clip';
  if(!here||owner!==s||now<last||handed||f.reduced){
   start=-Infinity;
   prior=key;
  }else if(!s.panel&&prior!==key){
   start=key&&!prior?now:-Infinity;
   prior=key;
  }
  owner=here?s:null;
  last=now;
  const clock=f.reduced?0:now;
  const phase=min(1,max(0,(now-start)/duration));
  const placed=key&&prior===key&&!(s.panel&&hanging);
  const lit=placed&&phase>.77;
  waiting.visible=!!(invite&&!placed&&!handed);
  sheet.visible=!!(placed&&!handed);
  if(waiting.visible||sheet.visible){
   const gap=Math.hypot(s.p.x-o.x-paperRack.x,s.p.y-o.y-paperRack.y);
   const age=hanging?(f.reduced?1:action.time):0;
   const fold=(1-ease((age-.054)/.405))*(1-ease((gap-.22)/.55));
   if(waiting.visible)placeSpringLetter(waiting,invite,0,fold);
   else placeSpringLetter(sheet,key,phase,fold*(1-ease(phase/.31)));
  }
  print.visible=!!handed;
  if(handed)print.position.set(paperRack.x+(key==='archive'?-.374:.332),
   key==='archive'?1.932:1.615,paperRack.y+.019);
  for(const k of ['return','archive']){
   const {node,source}=lampsByRoute[k];
   node.visible=!!(lit&&key===k);
   if(node.visible&&here){
    source.w=1.12+.068*sin(3.6*clock)+.39*sin(PI*ease((phase-.77)/.23));
    lamps.push(source);
   }
  }
  // Only these pivots move. The bank, sleeves of the clamp and every
  // paper/ink vertex stay in the stage's original immutable buffers.
  line.rotation.x=-.038-.059*sin(clock*1.9)-.019*sin(clock*3.83);
  boats.position.set(.034*sin(.58*clock),ebbEstuarySurface+.004*cos(1.52*clock),.142*sin(.73*clock));
 }
 return {group,draw,lamps};
}

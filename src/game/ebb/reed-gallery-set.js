import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {galleryAxes} from './reed-gallery.js';
import {ebbEstuarySurface} from './depth.js';
import {galleryKey,galleryRehearsal,railStart} from './reed-rehearsal.js';
import {reedWidth} from './carillon-reeds.js';
import {stain,carpentry} from './festival-joinery.js';
import {carvedTreads,windCabinet} from './reed-joinery.js';

const {sin,cos,PI,abs}=Math,turn=2*PI;
const timber='5f271c',iron='232130',bronze='b95820',brass='f8ac4c';
const tinted=b=>({facet:(pts,c,...rest)=>b.facet(pts,typeof c==='string'?stain(c):c,...rest)});

// The cap goes on the top rim. The tapered skirt below it has real depth
// and faces outward, even at the back of the winding gallery.
function skin(b,lower,upper,col){
 for(let i=0;i<lower.length;i++){
  const j=(i+1)%lower.length;
  b.facet([lower[i],upper[i],upper[j],lower[j]],col,false,0,.86+.10*cos(turn*i/lower.length));
 }
}
function block(b,at,d,k,w,l,h0,h1,col,cap=col,closed=false){
 const rim=h=>[[d-w,k-l],[d+w,k-l],[d+w,k+l],[d-w,k+l]].map(([x,y])=>at(x,y,h));
 const top=rim(h1),foot=rim(h0);
 skin(b,foot,top,col);
 b.facet(top.toReversed(),cap,!closed);
 if(closed)b.facet(foot,col,false);
}

function keyway(b,o,at,k,tone,offset){
 // Divided keys follow the arch of the walkway. They are inlaid on
 // either side of the foot plate, never a bar across the player's legs.
 for(const side of [-1,1])for(let j=0;j<7;j++){
  const point=(i,w)=>{
   const d=galleryKey.d+side*(.81+(reedWidth-.81)*i/7);
   const [x,,y]=at(d,k+w);
   const q=gradeProfile(o,x,y);
   return q.edge>.018?[x,q.floor+offset,y]:null;
  };
  const row=[point(j,-.104),point(j+1,-.104),point(j+1,.104),point(j,.104)];
  if(row.every(Boolean))b.facet(row,tone,true);
 }
}
const keys=Array.from({length:9},(_,i)=>5.94+i*.344);
const tongues=[5.17,9.39];
function pavement(b,o,{at,along}){
 const [x,u,y,v]=o.bounds;
 contourSkin(b,{bounds:[x-.23,u+.23,y-.23,v+.23],pitch:.19,footer:'211e29',drop:2.56,
  sample(x,y){
   const q=gradeProfile(o,x,y);
   return {...q,floor:q.floor+.031};
  },
  paint([p]){
   const [d,k]=along(p.x,p.y),high=k>2.17&&d>5.37&&d<19.55;
   const plate=p.edge<.29?'34252a':high?'623322':'263942';
   return {colour:plate,shade:.87+.057*sin(d*1.2+k*.41)};
  }
 });
 // The old, cool freight bed remains continuous beneath both ramps.
 // Each end is buried in its own courtyard, so stop the hoops there.
 carvedTreads(b,o,at);
 // A low, cut stone parapet faces the camera. Nothing rises through
 // the player's feet or blocks either of the two return landings.
 block(b,at,12.08,-2.54,5.26,.19,-1.61,.164,'3a2024','82422a');
 for(const d of [6.83,10.43,13.79,17.34]){
  block(b,at,d,-2.66,.228,.26,-1.63,.249,iron);
  block(b,at,d,-2.66,.254,.279,.249,.325,'785438',bronze);
 }
 for(const k of keys)keyway(b,o,at,k,'251a22',.026);
 for(const [i,k] of tongues.entries()){
  block(b,at,galleryKey.d,k,.121,.091,i?-1.65:-.03,1.20,iron,bronze);
  block(b,at,galleryKey.d,k,.223,.103,1.12,1.21,'785333',brass);
 }
}

function organ(b,at){
 // Two unequal groups of pipes, seated in one wind chest beyond the
 // outer rim. Turn the rack along the small island of water between the
 // balcony and the paid return lane, which may be open in this save.
 const c=cos(.393),s=sin(.393);
 const rank=(d,k,h)=>at(14+d*c-k*s,10.33+d*s+k*c,h);
 for(const d of [-1.55,0,1.55]){
  block(b,rank,d,0,.15,.315,-1.62,1.42,iron);
  block(b,rank,d,0,.195,.35,1.42,1.58,bronze);
 }
 block(b,at,15.68,9.8,.233,.374,-1.62,1.42,iron);
 block(b,at,15.68,9.8,.545,.545,1.42,1.58,timber,bronze);
 block(b,at,15.54,10.45,.138,.353,1.69,1.88,'876137');
 block(b,rank,0,0,1.77,.334,1.58,1.99,timber);
 block(b,rank,0,0,1.83,.371,1.99,2.09,bronze,brass);
 windCabinet(b,at,rank);
 const heights=[3.05,3.37,3.86,4.51,5.04,4.53,4.17,3.54,3.25,3.08,3.52,3.97];
 for(const [i,h] of heights.entries()){
  const d=-1.52+i*.265+(i>6?.13:0),k=i>6?.10:-.092;
  // A fan of lacquered reeds bound to the wind chest, with flared
  // horn mouths, staggered shoulders and a pale open edge.
  const bend=y=>(d*.156)*(y-2.09);
  const ring=(r,y)=>Array.from({length:8},(_,n)=>rank(d+bend(y)+r*cos(n*PI/4),k+r*sin(n*PI/4),y));
  const foot=ring(.079,2.09),belt=ring(.10,2.42),tip=ring(.112,h-.089);
  const rim=ring(.151,h+.114),inner=ring(.102,h+.114),bore=ring(.083,h-.22);
  skin(b,foot,belt,'da7527');skin(b,belt,tip,i>6?'ba5425':'d98936');
  skin(b,tip,rim,brass);skin(b,rim,inner,'ffd97a');skin(b,inner,bore,'8c3023');
  b.facet(bore,'22131b',true);
  for(const y of [2.42,h-.32]){
   skin(b,ring(.116,y),ring(.116,y+.092),'7c1818');
   skin(b,ring(.117,y+.092),ring(.117,y+.123),'ffb544');
  }
 }
}

export function buildGallery(b,way,rack=b){
 const axes=galleryAxes(way.points),{at}=axes;
 b=tinted(b);rack=tinted(rack);
 pavement(b,way.machine,axes);
 organ(rack,at);
 // An iron cradle reaches the axle below the old walk. Only the wheel
 // occupies the central opening, clear of the player's support radius.
 for(const k of [2.76,5.10]){
  block(b,at,12.44,k,.216,.207,-1.84,-.16,iron);
  block(b,at,12.44,k,.284,.22,-.16,-.019,'8a6840',brass);
 }
 const {beam,lathe}=carpentry(b);
 for(const side of [-1,1]){
  const a=12.44+side*1.47;
  beam(at(a,2.59,-1.22),at(12.44,2.69,-.155),.179,.193,'864024');
  beam(at(a,2.55,-1.27),at(a,2.55,.26),.213,.238,'75341e');
  beam(at(a,2.55,-.164),at(12.44,2.69,-.155),.184,.142,'9e5d28');
  lathe((x,h,y)=>at(a+x,2.55+y,h),[
   [.21,.125],[.29,.152,'82331a'],[.36,.094,'bd612c'],[.584,.102,'ff952c',.50],
   [.63,.168,'9f4f1d'],[.732,.043,'d58731']
  ]);
 }
}

function waterwheel(b){
 const polar=(r,a,k)=>[r*cos(a),r*sin(a),k];
 const ring=(r,k)=>Array.from({length:20},(_,i)=>polar(r,turn*i/20,k));
 const cylinder=(r,k,l,tone)=>{
  const a=ring(r,k),z=ring(r,l);
  skin(b,z,a,tone);b.facet(a.toReversed(),tone,false);b.facet(z,tone,false);
 };
 cylinder(.122,-1.29,1.29,'8e6a46');cylinder(.25,-.64,.64,bronze);
 for(const side of [-1,1]){
  const k=side*.61;
  skin(b,ring(.949,k+.064),ring(.949,k-.064),bronze);
  skin(b,ring(.808,k-.064),ring(.808,k+.064),iron);
  skin(b,ring(.949,k+.064),ring(.808,k+.064),brass);
  skin(b,ring(.808,k-.064),ring(.949,k-.064),bronze);
 }
 for(let i=0;i<10;i++){
  const a=i*turn/10;
  const axis=(r,k,t)=>[r*cos(a)-t*sin(a),r*sin(a)+t*cos(a),k];
  if(i%2===0)block(b,axis,.51,0,.426,.567,-.059,.059,timber,bronze,true);
  block(b,axis,1.014,0,.154,.708,-.053,.053,'973f22','dc7d35',true);
  block(b,axis,1.166,0,.018,.727,-.057,.057,'cb7935','ffc174',true);
 }
}

// A blade clears the tide with a small load. Let it fall from the actual
// lip, at tangential velocity, and retire the drops at the water surface.
const speed=.63,radius=1.168,axle=-.181;
const release=Math.asin((ebbEstuarySurface-axle)/radius)+.276;
function drops(b){
 for(const [k,r] of [[-.49,.038],[-.13,.029],[.21,.044],[.47,.025]]){
  const middle=[[r,0,k],[0,0,k+r],[-r,0,k],[0,0,k-r]];
  for(let i=0;i<4;i++){
   const a=middle[i],c=middle[(i+1)%4];
   b.facet([a,[0,r*1.91,k],c],'94b4ae',false);
   b.facet([c,[0,-r*1.32,k],a],'688984',false);
  }
 }
}
function bellows(b){
 const rect=(h,r)=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([x,z])=>[x,h,z]);
 let prev=rect(0,.40);
 for(let i=1;i<=8;i++){
  const next=rect(i*.131,i%2?.507:.40);
  skin(b,prev,next,i%2?'5f171d':'bd3c21');prev=next;
 }
 b.facet(prev,bronze,true);
}

function listeningKeys(group,batch,mat,o,axes){
 const {at,heading}=axes,{d,k,w,l}=galleryKey;
 const surface=batch(),key=tinted(surface);
 block(key,at,d,k,w,l,1.175,1.224,'712113','e99830');
 block(key,at,d,k,w-.095,l-.114,1.224,1.23,'75311e','8b3021');
 for(const v of [-.39,0,.39])block(key,at,d+v,k,.047,.389,1.226,1.231,iron);
 const plate=surface.bake(mat);plate.name='ListeningKey';group.add(plate);
 const tabs=keys.map((v,i)=>{
  const b=batch();keyway({facet:(q,c,up)=>b.facet(q,stain(c),up,.43)},o,at,v,'ffbc4a',.039);
  const tab=b.bake(mat);tab.visible=false;tab.name='Keyway'+i;group.add(tab);
  return tab;
 });
 const arms=tongues.map((v,i)=>{
  const part=batch(),b=tinted(part),local=(x,z,h)=>[x,h,z];
  // A single tongue faces the wheel and a fork faces the pipes. Their
  // one- and two-tooth ends correspond to the marks on the actual seat.
  for(const u of i?[-.156,.156]:[0]){
   block(b,local,u,0,.107,.044,0,.68,'a87945',brass,true);
   block(b,local,u,0,.125,.069,.56,.689,'d9b36e','e7c58a',true);
  }
  const m=part.bake(mat);
  m.name=i?'ReturnTongue':'OutwardTongue';
  m.position.set(...at(d,v,1.208));m.rotation.order='YXZ';m.rotation.y=-heading;
  group.add(m);return m;
 });
 return (s,reduced)=>{
  const q=galleryRehearsal(s,axes);
  plate.position.y=q.pressed?-.012:.007;
  for(const [i,tab] of tabs.entries()){
   const u=keys[i]-railStart;
   tab.visible=!!q.front&&(reduced?(q.beat===1?i<3:i>=6):q.front[0]<=u&&u<=q.front[1]);
  }
  for(const [i,m] of arms.entries()){
   const damped=i?q.second:q.first,lift=!damped&&(q.ready===i+1||q.beat===i+1);
   m.rotation.x=(i?1:-1)*(lift?.17:1.429);
  }
 };
}

export function mountGallery(way,batch,light){
 const group=new T.Group(),base=batch(),rotor=batch(),leather=batch(),water=batch(),rack=batch();
 const mat=light.material(),veil=light.material();
 const axes=galleryAxes(way.points),{at,heading,along}=axes,[x,,z]=at(14,10.33);
 mat.uniforms.printGain={value:0};veil.uniforms.printGain={value:0};
 buildGallery(base,way,rack);waterwheel(tinted(rotor));bellows(tinted(leather));drops(tinted(water));
 const cradle=new T.Group(),wheel=rotor.bake(mat),pump=leather.bake(veil),flow=water.bake(mat),pipes=rack.bake(veil);
 group.name='PendulaReedGallery';
 cradle.position.set(...at(12.44,3.93,axle));cradle.rotation.y=-heading;
 wheel.name='IntakeWheel';flow.name='IntakeDrips';cradle.add(wheel,flow);
 pump.name='WindChestBellows';pump.position.set(...at(15.68,9.8,1.58));pump.rotation.y=-heading;
 pipes.name='ReedWindChest';veil.transparent=true;
 group.add(base.bake(mat),cradle,pump,pipes);
 const play=listeningKeys(group,batch,mat,way.machine,axes);
 const lamp=(d,k,h,w)=>{const [x,z,y]=at(d,k,h);return {x,y,z,w};};
 const workLights=[lamp(13.88,9.97,1.89,1.42),lamp(10.97,2.55,.49,.89)];
 const clamp=v=>Math.max(0,Math.min(1,v));
 group.userData.drawMachine=(s,frame)=>{
  const settled=s.tide?.ledger?.undertowBells==='won';
  const running=!settled&&!frame.reduced&&!s.fight&&!s.cut;
  play(s,frame.reduced);
  const angle=running?(s.played||0)*speed:.163;
  wheel.rotation.z=angle;
  pump.scale.y=settled?.28:.81+.19*cos(angle*2);
  const t=(angle-release)%(turn/10)/speed;
  const h=radius*(sin(release)+t*speed*cos(release))-4.905*t*t;
  flow.visible=running&&axle+h>ebbEstuarySurface;
  if(flow.visible)flow.position.set(radius*(cos(release)-t*speed*sin(release)),h,0);
  // A return from the receipt desk runs behind the tallest pipes.
  // Fade only the rack when the player walks across that sight line.
  const p=s.p,k=along(p.x,p.y)[1];
  const fade=clamp((k-9.12)/.77)*clamp((3.36-abs(p.x-x))/.81)*
   clamp((z+1.41-p.y)/.85)*clamp((p.y-z+9.5)/1.58);
  veil.uniforms.fade.value=1-.9*fade*fade*(3-2*fade);
  veil.depthWrite=fade<.015;pipes.renderOrder=pump.renderOrder=fade>.015?2:0;
  return s.fight||s.cut||Math.hypot(p.x-x,p.y-z)>18?[]:settled?workLights.slice(1):workLights;
 };
 return group;
}

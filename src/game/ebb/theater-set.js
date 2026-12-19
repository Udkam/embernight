import * as T from '../../vendor/three.min.js';
import {carpentry,frame} from './festival-joinery.js';
import {shadowHandle,shadowRaised,shadowSeat,theaterFixtures,theaterScreen} from './theater-yard.js';
import {apronHandlingFixture} from './apron-workboards.js';
import {shadowPlayer,velvet} from './apron-fly.js';
import {handleLoad} from './theater-shadow.js';

const {min,max,sin,cos,abs}=Math;
const clip=t=>min(1,max(0,t));
const ease=t=>{const q=clip(t);return q*q*(3-2*q);};
const paperBack=-38.96,paperRise=.386;

function portal(b){
 const {beam,face,lathe}=carpentry(b);
 // The screen edge is the same piece of timber from either approach.
 // Set its alternating facets inside the old gap between the two courts.
 for(const [x,z,half,sign] of [[theaterScreen.x,theaterScreen.y,theaterScreen.half,-1],[432.87,-63.08,.824,1]]){
  const at=frame(x,0,z,-Math.PI/2);
  for(const k of [-1,1]){
   lathe(frame(x,0,z+k*half),[[-1.47,.201],[.05,.212,'402d27'],[.17,.194,'9b6e36'],
    [2.37,.115,'472a25'],[2.52,.195,'835031'],[2.57,.121,'c4914d',.18]]);
  }
  for(const h of [.223,2.19,2.42])beam(at(-half,h,0),at(half,h,0),.274,.132,'71442b');
  const post=(i,h,front=0)=>at(-half+.104+2*(half-.104)*i/10,h,(i%2?.229:-.224)+front);
  for(let i=0;i<10;i++){
   const q=[post(i,.319),post(i,2.099),post(i+1,2.099),post(i+1,.319)];
   face(q,i%2?'7d5438':'593826',.09);
   const home=.711+.261*sin(i*.854+sign);
   face([post(i,.34,.004),post(i,home,.004),post(i+1,home+.221,.004),post(i+1,.34,.004)],'2c1e1f');
  }
 }
}

function shelf(b){
 const {beam,face,cord}=carpentry(b);
 const h=shadowSeat.floor;
 const at=frame(shadowSeat.x,h+paperRise,paperBack);
 // Timber and silk sit behind the rise. The puppet tops move inside
 // the box, never on top of a traveller standing at the rail.
 for(const k of [-1,1]){
  beam(at(k*2.186,-1.21,0),at(k*2.186,3.324,0),.229,.229,'4f2e23');
  beam(at(k*2.186,.42,-.067),at(k*2.186,2.946,-1.089),.184,.125,'77462c');
  for(const y of [.284,2.718,3.147])beam(at(k*2.186,y-.082,0),at(k*2.186,y+.06,0),.288,.287,'b07b36');
 }
 for(const [w,y] of [[2.34,.17],[2.46,2.97],[2.61,3.239]])beam(at(-w,y,0),at(w,y,0),.237,.184,'663919');
 // An amber oiled-paper screen brightens in the middle, away from
 // the wings. The fibre seams are vertical, the lintel is dark.
 for(let i=0;i<15;i++){
  const u=-2.083+i*.278;
  face([at(u,1.024,-.083),at(u,2.876,-.083),at(u+.273,2.876,-.083),at(u+.273,1.024,-.083)],
   abs(i-7)>5?'b77834':abs(i-7)>3?'d69d44':'f4bf65',.326);
  // The hem rolls in front of the screen in a high three-quarter view.
  // Give the puppets a solid playboard so their feet never appear as
  // detached shadows below the raised velvet.
  face([at(u,.197,.194),at(u,1.14,.194),at(u+.276,1.14,.194),at(u+.276,.197,.194)],
   i%2?'4f2921':'412321');
 }
 beam(at(-2.22,1.129,.183),at(2.22,1.129,.183),.156,.102,'835129');
 for(let i=0;i<17;i++){
  const roof=(i,d)=>{
   const x=(i-8.5)*.332;
   return at(x,3.65+.414*(x/2.66)**4-.436*d,-.964+d*1.49);
  };
  face([roof(i,0),roof(i,1),roof(i+1,1),roof(i+1,0)],i%2?'30242b':'432c31');
  beam(roof(i,1),roof(i+1,1),.059,.082,'986337');
 }
 // The ropes above the working aisle lead to a single spindle.
 const end=[shadowHandle.x,h+.56,-34.42],pin=[end[0],h+3.43,-34.51];
 beam([pin[0],h-.63,pin[2]],pin,.21,.19,'613322');
 cord(end,pin,.034,.054,'cf9853');
 cord(pin,[422.58,h+3.28,-35.93],.102,.051,'b88942');
 beam([422.48,h+3.25,-35.94],[427.24,h+3.25,-35.94],.238,.182,'78452a');
 for(const x of [422.47,427.24]){
  const rear=[x,h+paperRise+3.11,paperBack],front=[x,h+3.259,-35.94];
  beam(rear,front,.217,.167,'704223');beam([x,h+2.21,paperBack],front,.126,.125,'7f552c');
 }
 const {trough}=theaterFixtures;
 for(let i=0;i<trough.length;i++){
  const [x,y]=trough[i],[u,v]=trough[(i+1)%trough.length];
  beam([x,h+.016,y],[u,h+.016,v],.102,.087,i%2?'724729':'8a6233');
 }
}

function prepare(root,batch,light){
 const group=new T.Group();group.name='TheaterYard';root.add(group);
 const mat=light.material();
 mat.uniforms.printGain={value:0};
 mat.uniforms.bakedClay={value:.38};
 function bake(name,b){
  const mesh=b.bake(mat);mesh.name=name;group.add(mesh);return mesh;
 }
 const set=batch(),bed=batch(),spindle=batch();
 portal(set);shelf(set);
 const {x,y,floor:h}=shadowHandle,r=.695;
 const yaw=apronHandlingFixture(bed,x,-34.43,r,spindle,null,true);
 // Local winding hardware uses the same scale and hub as the two
 // stage brakes. Settle the bed and axle on the lower walkway.
 bake('TheaterWorkshop',set);
 bake('ShadowSkid',bed).position.y=h;
 const reel=bake('ShadowReel',spindle);
 reel.rotation.set(0,-yaw,0,'YXZ');reel.position.set(x,h+.467*r,-34.43);
 const sign=batch();
 const {beam}=carpentry(sign);
 beam([0,0,0],[0,0,.608],.135,.118,'a47843',.18);
 beam([-.276,0,.555],[.276,0,.555],.118,.137,'d89f48',.24);
 beam([-.084,.071,.56],[.084,.071,.56],.089,.063,'f7dc85',.44);
 const arm=bake('ShadowHandle',sign);arm.position.set(x,h+.33,y-.535);
 const swags=batch();velvet(swags,2.285,3.22,.047,34);
 const curtain=bake('ShadowScreen',swags);
 curtain.position.set(shadowSeat.x+.244,h+3.21,-35.91);
 const scale=1.265,foot=1.38*scale;
 const pair=[-1,1].map(k=>{
  const paper=batch();shadowPlayer(paper,-k,false);
  const actor=bake(k<0?'ShadowGeneral':'ShadowSinger',paper);
  actor.scale.setScalar(scale);actor.position.z=paperBack-.07;
  return actor;
 });
 const lamps=[{x:shadowSeat.x,y:paperBack+.06,z:h+paperRise+1.513,w:1.056},
  {x,y:-34.13,z:h+.964,w:.63}];
 return {group,lamps,draw(s,reduced){
  const raised=shadowRaised(s);
  const event=raised&&s.fx?.find(q=>q.shadowRaise&&q.t<q.time);
  // A dash can reach the cloth eleven ticks after the stroke. The
  // counterweight takes up slack at once, then the axle settles.
  const lift=!raised?0:event&&!reduced?1-(1-clip(event.t/.367))**6:1;
  const near=ease(handleLoad(s));
  arm.rotation.x=event&&!reduced?-.871+1.134*lift-.263*ease((event.t-.17)/.464):-.871*near;
  reel.rotation.x=lift*5.017;curtain.scale.y=1-.926*lift;
  const standing=raised&&s.p.x>422.64&&s.p.x<427.11&&s.p.y< -35.64&&s.p.y> -38.59&&
   abs(s.p.floor-h)<.143&&!s.cut&&!s.death;
  const bow=standing?clip((-s.p.y-35.64)/1.46):0;
  const turn=standing?max(-.132,min(.132,(s.p.x-shadowSeat.x)*.104))*ease(bow):0;
  // One performer bows as the player steps upstage. The other waits
  // for the deeper step and answers. A retreat unwinds them in reverse.
  for(let i=0;i<2;i++){
   const q=pair[i],k=i?1:-1,bend=ease((bow-i*.427)/.58);
   // Pivot at the paper heels. The general keeps his spear in his
   // half of the screen, leaving the singer room for a deeper bow.
   const angle=(i?.42:.31)*bend;
   q.visible=raised;q.rotation.z=k*angle;
   q.position.x=shadowSeat.x+k*(1.193-foot*sin(angle))+turn;
   q.position.y=h+paperRise+2.827-.088*bend-foot*(1-cos(angle));
  }
 }};
}

export function mountTheaterYard(root,batch,light){
 let kit;
 return (s,frame)=>{
  const {x,z,w,depth}=frame.center;
  const visible=abs(x-428.75)<w*.5+11.1&&abs(z+48.7)<depth+17.22;
  if(!visible){if(kit)kit.group.visible=false;return [];}
  kit??=prepare(root,batch,light);kit.group.visible=true;
  kit.draw(s,frame.reduced);return kit.lamps;
 };
}

import {paintOnlyLayer} from '../lacquer.js';
import {carpentry,frame,interp} from './festival-joinery.js';
import {openEaves} from './harbour-house.js';
import {clapperRoom,clapperPose,cordHole} from './clapper-bridge.js';
import {soundingDeck,bridgeCrib,clapperWood} from './clapper-deck.js';
import {fishCradle,woodenFish,atFish,hammer,heading,woodResponse} from './clapper-fish.js';

const beamTop=3.94,wax='d8bb7b',strap='764226',iron='39453f',brass='cb8b42';
const {PI,sin}=Math;
function poles(o,at){
 const q=k=>cordHole(at,k);
 return [0,1,2].map(k=>{
  const x=q(k).x-o.x;
  return {path:[[x,.056,at.y-o.y],[x,.051,-3.91],[x-(k-1)*.026,.051,-5.437],
   [x-(k-1)*.111,.051,-8.316],[x-(k-1)*.182,.051,-10.641],
   [x-(k-1)*.182,.317,-11.4],[x-(k-1)*.943,beamTop-.089,-11.832]]};
 });
}
function support(o,b,lines){
 const {beam,cord,lathe}=carpentry(b);
 const [x,,z]=lines[1].path.at(-1);
 const p=frame(x,0,z);
 const west=atFish(o);
 const end=west(-4.008,4.56,-1.14);
 beam(p(-2.577,beamTop,-.207),p(2.024,beamTop,-.207),.244,.215,'8e5834');
 beam(p(1.839,beamTop,-.207),end,.243,.233,'724121');
 beam(p(2.62,beamTop-.13,-.063),west(-4.088,2.174,-1.176),.212,.204,'6e3b25');
 beam(p(-1.963,-1.573,-.207),p(-1.963,beamTop+.16,-.207),.236,.243,'553222');
 beam(p(-1.961,1.987,-.207),p(-.681,beamTop,-.207),.138,.236,'78452d');
 beam(p(-2.287,-.255,-.207),p(1.99,-.255,-.207),.826,.514,'403d35');
 beam(p(-1.763,.149,.167),p(1.633,.149,.167),.243,.193,'815843');
 for(const {path} of lines){
  const [x,,z]=path.at(-1);
  beam([x,beamTop-.014,z+.012],[x,beamTop+.131,z-.346],.153,.134,brass);
  cord([x,beamTop-.106,z],p(.34,beamTop-.139,.031),.067,.054,wax,4);
 }
 lathe((x,h,v)=>p(x-1.964,h,v-.21),[[-1.585,.516],[-.29,.525,iron],[.23,.38,'6d5c43'],[.44,.278,'6f432b']],7);
}

function loom(o,b,lines){
 const {beam,lathe}=carpentry(b);
 const [x,,z]=lines[1].path[0];
 const p=frame(x,0,z);
 beam(p(-2.137,.037,0),p(2.137,.037,0),1.176,.034,'4a3629');
 for(const end of [-.542,.542])beam(p(-2.141,.057,end),p(2.14,.057,end),.068,.018,'a97848');
 for(const end of [-2.044,2.044])beam(p(end,.063,-.6),p(end,.063,.6),.201,.019,'7c6846');
 for(const {path} of lines){
  for(let j=1;j<path.length;j++){
   const a=path[j-1],z=path[j],flat=j<5;
   if(flat)beam(a,z,.112,.013,'46392c');
   const u=[a[0],a[1]+.014,a[2]],v=[z[0],z[1]+.014,z[2]];
   beam(u,v,flat?.058:.047,flat?.01:.047,flat?'947451':'ae8759');
   if(j===2||j===4)beam([v[0]-.103,v[1]+.008,v[2]],[v[0]+.103,v[1]+.008,v[2]],.107,.012,brass);
  }
  const [u,,v]=path[0];
  const h=frame(u,.061,v);
  lathe(h,[[0,.384],[.015,.363,'855129'],[.022,.301,brass,.062],[.024,.248,'362321'],[.026,.194,'1a1b1a']],10);
  const peg=(a,y,t)=>h(y,a+.055,t-.25);
  lathe(peg,[[-.345,.049],[-.231,.059,'743d22'],[.212,.053,'aa6a34'],[.316,.058,brass]],7);
  for(const dx of [-.058,.058])beam(h(dx,.026,0),h(dx,.092,-.255),.061,.05,wax);
 }
}
function note(o,b,c){
 const {face,beam}=carpentry(b),p=frame(c.x-o.x,.079,c.y-o.y+.467,.166);
 const ends=[[-.557,.027],[-.159,.04],[.203,.064],[.573,.056]];
 for(let k=1;k<ends.length;k++){
  const [a,h]=ends[k-1],[z,t]=ends[k];
  face([p(a,h,-.336),p(z,t,-.336),p(z,t,.325),p(a,h,.325)],'d6bc89',.217);
 }
 beam(p(.54,.062,-.389),p(.54,.062,.362),.112,.073,'af8650');
 for(const w of [-.316,-.253,-.19])beam(p(w,.051,-.246),p(w,.051,.179),.021,.017,'534536');
}

function lantern(b,on){
 const {lathe,beam}=carpentry(b);
 const p=frame(0,0,0);
 const silk=on?['edba65','f5d496','ffcd73']:['64533d','79674a','615341'];
 lathe(p,[[-.909,.111],[-.768,.229,strap],[-.694,.267,brass],[-.537,.416,silk,on?.315:.027],
  [.156,.513,silk,on?.531:.018],[.38,.492,silk,on?.46:.021],[.633,.262,silk,on?.251:.017],
  [.685,.292,strap],[.784,.145,brass]],9);
 beam([0,-.853,0],[0,-1.216,0],.063,.083,'774026');
}

export function mountClappers(o,c,group,batch,light){
 if(o.id!==clapperRoom)return null;
 const mat=light.material();
 mat.uniforms.printGain={value:0};
 mat.uniforms.clapperFight={value:0};
 if(mat.fragmentShader)mat.fragmentShader='uniform float clapperFight;\n'+
  mat.fragmentShader.replace('if(wick.w>.001)',
   'if(world.y>.035 && world.y<.19)c=mix(c,vec3(.208,.157,.123),.68*clapperFight);if(wick.w>.001)');
 const make=(name,build,m=mat,paint=false)=>{
  const b=batch();build(b);
  const part=b.bake(m);
  if(paint)part.layers.set(paintOnlyLayer);
  part.name=name;group.add(part);
  return part;
 };
 const wash=clapperWood(light),shell=openEaves(light);
 woodResponse(shell.material,wash.uniforms.plankBeats);
 make('SoundingBoards',b=>soundingDeck(o,b),wash,true);
 make('ClapperCrib',b=>bridgeCrib(o,b));
 make('WatchCradle',b=>fishCradle(o,b),shell.material);
 const fish=make('NightWatchFish',b=>woodenFish(o,b),shell.material);
 const line=poles(o,c),head=atFish(o);
 const arms=[0,1].map(k=>{
  const r=make('WatchMallet'+k,b=>hammer(b,k),shell.material);
  r.position.set(...head(k?1.43:-1.44,4.442,-1.158));
  r.rotation.order='YXZ';r.rotation.y=-heading;
  return r;
 });
 make('ClapperLampBoom',b=>support(o,b,line),shell.material);
 make('WatchCords',b=>loom(o,b,line),mat,true);
 const scroll=make('WangziStrip',b=>note(o,b,c),mat,true);
 const bulbs=[true,false].map(on=>make(on?'WudouLight':'PaperShade',b=>lantern(b,on),shell.material));
 const stem=make('LampHook',b=>carpentry(b).beam([0,0,0],[0,-1,0],.072,.085,'c19659'),shell.material);
 const [x,,z]=line[1].path.at(-1);
 stem.position.set(x+.34,beamTop-.118,z+.055);
 const lamp={x:o.x+stem.position.x,y:o.y+stem.position.z};
 // Light catches the strand in tension and reaches the lantern on
 // the first knock. Keep the knot visible at the player's feet.
 const traces=line.map(({path},k)=>make('PluckedCord'+k,b=>{
  const {beam}=carpentry(b);
  for(let i=1;i<path.length;i++){
   const a=path[i-1],z=path[i];
   beam([a[0],a[1]+.043,a[2]],[z[0],z[1]+.043,z[2]],.084,.033,'f0cd84',.425);
  }
  const [x,,y]=path[0];
  beam([x-.365,.124,y-.253],[x+.347,.124,y-.253],.122,.122,'efab52',.475);
 },mat,true));
 const trace=make('TighteningKnot',b=>{
  const {lathe}=carpentry(b);
  lathe(frame(0,0,0),[[0,.143],[.057,.127,'ecb55a',.562],[.086,.077,'f7da8b',.626]],7);
 },mat,true);
 return (s,f,lamps)=>{
  shell.update(s,f);
  const q=clapperPose(s,!!f.reduced);
  const [a,b]=q.echoes;
  wash.uniforms.clapperFight.value=mat.uniforms.clapperFight.value=+q.live;
  wash.uniforms.plankBeats.value.set(a,b);
  for(const [k,r] of arms.entries()){
   const strike=q.strikes[k];
   r.rotation.x=-.273-.267*sin(PI*strike)+(.1265-.0475*k)*strike;
  }
  fish.position.y=f.reduced?0:.038*a+.051*b;
  scroll.visible=q.letter;
  const y=1.69+q.lift*1.074;
  stem.scale.y=beamTop-.118-y-.724;
  for(const [k,lamp] of bulbs.entries()){
   lamp.visible=(k===0)===q.lit;
   lamp.position.set(stem.position.x,y,stem.position.z);
  }
  for(const [k,r] of traces.entries())r.visible=q.thread===k;
  trace.visible=q.thread>=0&&q.line>0&&q.line<1;
  if(trace.visible){
   const path=line[q.thread].path,d=q.line*(path.length-1),i=Math.min(path.length-2,Math.floor(d));
   trace.position.set(...interp(path[i],path[i+1],d-i));
   trace.position.y+=.039;
  }
  const at=lamps.indexOf(lamp);
  if(q.lit){
   lamp.z=y;lamp.w=q.light;
   if(at<0)lamps.push(lamp);
  }else if(at>=0)lamps.splice(at,1);
 };
}

import {Group} from '../../vendor/three.min.js';
import {carpentry,frame} from './festival-joinery.js';
import {courts} from './courts.js';

const {PI,sin,cos,hypot}=Math;
const bronze='956038',rim='c18c52',hole='1b1b1d',black='342726',cane='b17844';
const oval=(p,x,h,z,w,d,n=18)=>Array.from({length:n},(_,i)=>{
 const a=i*2*PI/n;
 return p(x+w*cos(a),h,z+d*sin(a));
});
function sleeve(face,a,b,tone){
 for(let i=0;i<a.length;i++){
  const j=(i+1)%a.length;
  face([a[i],b[i],b[j],a[j]],tone,0,.91+.09*cos(i*2.74));
 }
}
function foot(tool,p,index){
 const {face}=tool;
 const ring=(h,w)=>oval(p,0,h,0,w,w);
 const base=ring(.014,.996),foot=ring(.149,.951);
 sleeve(face,base,foot,black);
 const shoe=ring(.171,.849);
 sleeve(face,foot,shoe,'70422a');face(shoe,hole);
 // Broken collar. The lower crescent follows the collision radius,
 // unlike the cut and folded mechanism above.
 const strip=ring(.097,.986);
 for(let i=0;i<18;i++){
  if(i>=2&&i<7||i===11+index)continue;
  const j=(i+1)%18;
  face([strip[i],foot[i],foot[j],strip[j]],i===7?rim:bronze);
 }
}

// The western lip peels back over four visible tongues. Its cut end
// is broadest at the player-facing mouth, with no vertical pipe rank.
function horn({face,beam},p){
 const sections=[
  [-.815,.29,.21,.714],[-.667,.472,.13,1.096],[-.42,.665,.14,1.398],
  [-.071,.785,.16,1.48],[.256,.74,.23,1.415],[.444,.622,.29,1.258],
  [.63,.567,.31,.99],[.711,.461,.32,.729]
 ];
 let prev;
 for(const [i,[z,w,h,y]] of sections.entries()){
  const row=[p(-w,h,z),p(-w*.946,y*.823,z),p(-w*.762,y*.945,z),
   p(-.211*w,y,z),p(.41*w,y-.055,z),p(w*.852,y*.889,z),
   p(w,y*.58,z),p(w,h,z)];
  if(prev){
   for(let k=0;k<row.length-1;k++){
    if((k===3||k===4)&&i>=3)continue;
    if(k===2&&i>5)continue;
    const tint=k===2?'8a4523':k===5?'654329':k===1?bronze:'542c1d';
    face([prev[k],row[k],row[k+1],prev[k+1]],tint);
   }
   for(const k of [2,5])beam(prev[k],row[k],.077,.052,i<5?cane:rim);
  }else face(row,black);
  if(i===2)face(row,hole);
  prev=row;
 }
 beam(p(-.61,.862,-.17),p(.61,.862,-.17),.16,.153,bronze);
}

// The old dressed landing moved the northern solid west of the attack
// datum. Four cane pipes tilt back from the heel; only a flush air
// channel continues beyond it. Keep the arch of each mouth hollow.
function fluteBank({beam,face},p){
 for(const [i,h] of [1.36,1.541,1.136,.843].entries()){
  const x=(i-1.5)*.327;
  const ring=(y,w)=>oval(p,x,y,-.227-y*.254,w,w*.944,11)
   .map(([u,v,z],k)=>[u,v+.033*sin(k*.57),z]);
  const tip=ring(h,.13),core=ring(h-.005,.096);
  sleeve(face,ring(.13,.119),ring(h-.14,.134),i%2?'735036':'976136');
  sleeve(face,ring(h-.14,.134),ring(h-.067,.142),'5c4432');
  sleeve(face,ring(h-.067,.142),tip,bronze);
  sleeve(face,tip,core,'e0b46e');
  sleeve(face,core,ring(h-.159,.079),black);
  face(ring(h-.159,.079),hole);
 }
 for(const h of [.452,.638]){
  const z=-.227-h*.254;
  beam(p(-.68,h,z+.115),p(.68,h,z+.115),.083,.073,bronze);
  beam(p(-.66,h,z+.112),p(.66,h,z+.112),.094,.023,'c19359');
 }
 for(const u of [-1,1]){
  beam(p(.691*u,.183,-.404),p(.66*u,.705,-.308),.102,.097,black);
  beam(p(.529*u,.21,.42),p(.562*u,.455,.1),.083,.092,bronze);
 }
}

// A torn leather pouch with an offset shoe, low enough for the player
// to stand behind. Each fold meets both the heel and the pressure lid.
function bag({face,beam},p){
 const ring=(h,w)=>oval(p,0,h,-.183,w,.61*w,16);
 let prev=ring(.131,.691);
 for(let j=0;j<7;j++){
  const next=ring(.212+j*.073,j%2?.755:.599);
  sleeve(face,prev,next,j%2?'71382a':'482622');prev=next;
 }
 face(prev,'6a3724');
 const lid=ring(.738,.643);
 sleeve(face,prev,lid,bronze);face(lid,'563220');
 for(const u of [-1,1]){
  beam(p(u*.746,.17,-.373),p(u*.53,.736,-.167),.135,.085,'644123');
  beam(p(u*.54,.752,-.167),p(u*.265,.822,.092),.123,.067,bronze);
 }
 beam(p(-.535,.773,-.226),p(.535,.773,-.226),.161,.064,rim);
}

function tongue(tool,i){
 const {face,beam}=tool;
 // The heel of the tongue turns in its own brass pin. The narrower
 // return tooth is paired like the second tooth on the high practice key.
 const p=(x,h,z)=>[x,h,z];
 beam(p(-.529,.012,0),p(.529,.012,0),.124,.104,bronze);
 for(let j=0;j<4;j++){
  const x=(j-1.5)*.204,z=.657-.057*((j+3-i)%4);
  const f=(u,t,h=0)=>p(x+u*(.076+.015*t),h+.068*t,z*t);
  face([f(-1,0),f(-1,.85),f(-.57,1),f(.71,1),f(1,.88),f(1,0)],j===i?rim:cane);
  face([f(-.72,.235,.006),f(-.72,.711,.006),f(.44,.706,.006),f(.57,.239,.006)],'714126');
  face([f(-.436,.321,.012),f(-.324,.731,.048),f(.153,.687,.048),f(.131,.315,.012)],'d59c61');
  if(j===i)beam(f(-.3,.808,.009),f(.6,.811,.009),.033,.021,'f0ce8c');
 }
}

function windChannel(batch,from,to){
 const [x,z]=from,[u,v]=to,d=hypot(u-x,v-z);
 if(d<.03)return null;
 const b=batch(),{face}=carpentry(b);
 const p=frame(x,.012,z,Math.atan2(v-z,u-x));
 const flow=(start,end,w,c,h)=>face([p(start,h,-w),p(end,h,-w*.66),
  p(end,h,w*.66),p(start,h,w)],c);
 flow(.32,d+.27,.53,'372723',0);
 flow(.63,d+.217,.38,'886240',.004);
 flow(.814,d+.16,.271,hole,.009);
 for(let k=-1;k<=1;k++){
  const at=n=>p(d+.113*k,.017,n);
  face([at(.198),at(-.198),p(d+.113*k+.052,.017,-.198),p(d+.113*k+.052,.017,.198)],cane);
 }
 return b;
}

export function reedSeats(o,group,batch,mat){
 return o.props.map(([x,y,r],i)=>{
  const yaw=[-1.08,-1.155,1.864][i],housing=new Group();
  housing.position.set(x,0,y);housing.rotation.y=-yaw;
  housing.scale.set(r,1,r);housing.name='Bellows'+i;
  const b=batch(),tool=carpentry(b),p=frame(0,0,0);
  foot(tool,p,i);
  [horn,fluteBank,bag][i](tool,p);
  const solid=b.bake(mat);
  solid.name=['SplitHorn','PipeHeel','LeatherPouch'][i];housing.add(solid);
  const blade=batch();
  tongue(carpentry(blade),i);
  const arm=blade.bake(mat);arm.name='FreeReeds'+i;
  arm.position.set(0,[.36,.276,.646][i],[.083,.098,.158][i]);
  housing.add(arm);group.add(housing);
  const brass=arm.geometry.attributes.uv;
  let sheen=0;
  const conduit=windChannel(batch,o.props[i],courts[o.id].props[i]);
  if(conduit){
   const pipe=conduit.bake(mat);pipe.name='InlaidWindChannel';group.add(pipe);
  }
  return (s,tone,won,reduced)=>{
   // Lower the cover when a fighter is behind it. Never shift its heel.
   const sight=q=>{
    const front=o.y+y-q.y;
    return q.hp?Math.max(0,Math.min(1,front*1.6,(3+r-front)*.9,
     (r+.62-Math.abs(q.x-o.x-x))*1.8)):0;
   };
   let veil=s.id===o.id?sight(s.p):0;
   if(s.id===o.id)for(const q of s.enemies)veil=Math.max(veil,sight(q));
   housing.scale.y=1-.43*veil;
   const lift=tone?.seat===i?tone.lift:0;
   arm.rotation.x=(won?.147:-.104)-(tone?.answer?.31:.627)*lift;
   arm.rotation.z=reduced||!lift?0:.053*tone.rattle*sin(s.now*53);
   // A small reflection on the actual tongue, not a lamp or a second
   // warning on the floor. Reset on the first quiet frame after a cut.
   const amount=Math.round(lift*24)/96;
   if(amount!==sheen){
    for(let k=0;k<brass.count;k++)brass.setY(k,1-amount);
    brass.needsUpdate=true;sheen=amount;
   }
  };
 });
}

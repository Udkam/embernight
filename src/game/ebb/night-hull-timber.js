import {deckBoundary,roofs,axle} from './drift-layout.js';
import {bulwarks,roofPlates,hullDatum} from './night-hull-plan.js';
import {frame,interp,carpentry,stain} from './festival-joinery.js';

const {hypot,sin,cos,PI}=Math;
const lift=([x,h,z],a)=>[x,h+a,z];

// The hull flares out and then tucks in below the water, with a run of
// overlapping tortoiseshell plates. There are no stanchions on a crossing.
function shell(b,gate,{a,b:z,sector:i}){
 const {beam,face}=carpentry(b),[dx,dz]=[z[0]-a[0],z[1]-a[1]],l=hypot(dx,dz);
 const pos=(t,h,v=0)=>{
  const [x,y]=interp(a,z,t),r=hypot(x,y);
  return [x+v*x/r,h,y+v*y/r];
 };
 const stern=i>=5&&i<9;
 const rim=gate?0:stern?.296:.214;
 // A common edge profile bridges even very short cheek pieces.
 const courses=[[0,.013],[-.152,.124,'664539'],[-.249,.161,'ad8256'],
  [-.388,.197,'493538'],[-.84,.379,'34424c'],[-1.52,.481,'23343a'],[-2.97,-.286,'14272c']];
 for(let j=1;j<courses.length;j++){
  const [h,v,c]=courses[j],[f,u]=courses[j-1];
  face([pos(0,h,v),pos(1,h,v),pos(1,f,u),pos(0,f,u)],c);
 }
 if(gate)return;
 const k=Math.max(1,Math.round(l/1.782));
 for(let j=0;j<k;j++){
  const start=j/k,end=(j+1)/k,mid=(j+.5)/k;
  const extension=(stern?.829:.441)+.146*sin(i*1.021+j*.6);
  const p=pos(start,.021,.065),q=pos(end,.021,.065);
  const s=pos(start,-.32,.338),e=pos(end,-.32,.338),u=pos(mid,-.265,extension);
  const crest=pos(mid,.016,.225),drop=pos(mid,-.932,extension+.092);
  const panels=[['735a44','523f39','36383a'],['75644b','5b4b3e','313e45'],
   ['7d614a','5b4843','3b3939']][(j+i)%3];
  face([p,q,crest],panels[0]);
  face([p,crest,u,s],panels[1]);face([q,e,u,crest],panels[0],0,.782);
  face([s,u,drop],panels[2]);face([e,drop,u],panels[2],0,.791);
  face([e,pos(end,-1.32,.444),drop],panels[2],0,.59);
  face([s,drop,pos(start,-1.32,.444)],panels[2],0,.61);
  if(l/k>1){
    beam(lift(p,.012),lift(crest,.025),.044,.041,'ad895d');
    beam(lift(crest,.025),u,.04,.043,'98714e');
  }
 }
 beam(pos(0,.083),pos(1,.083),.224,.194,'48302b');
 beam(pos(0,rim),pos(1,rim),.193,stern?.269:.154,stern?'715040':'614135');
 beam(pos(0,rim+(stern?.141:.084)),pos(1,rim+(stern?.141:.084)),.158,.026,'b08757');
}
function gateRail(b,{a,z}){
 const p=h=>[a[0],h,a[1]],q=h=>[z[0],h,z[1]],{beam}=carpentry(b);
 beam(p(.153),q(.153),.253,.34,'452f2e');
 beam(p(.357),q(.357),.274,.084,'7b4e37');
 beam(p(.413),q(.413),.081,.032,'af8a5d');
}
function sill(b,{a,z}){
 const {beam}=carpentry(b);
 for(const [h,w,c] of [[.016,.417,'53362e'],[.033,.291,'be9462'],[.047,.074,'f3d695']])
  beam([a[0],h,a[1]],[z[0],h,z[1]],w,.023,c,.045);
}
// A continuous, worn slate surface. A bright frame around the plateau
// would be mistaken for a dry-area warning when the low side submerges.
function shingles(b,tiles,r,i){
 const {flat,panels}=roofPlates(r),{beam}=carpentry(b);
 const {face:tile}=carpentry(tiles);
 for(const points of [flat,...panels])
   tile(points.map(p=>lift(p,hullDatum)),i?'653f33':'394c4b');
 if(i===1){
  // The diagonally stretched hide finishes on the upright sheave.
  // Keep the fastening flat on the roof right up to the actual drop.
  const knot=[r.x+r.w+r.side-.164,.162,r.y-r.top-.126];
  beam(knot,[r.x+r.w+r.side+.23,.113,r.y-r.top-.579],.086,.073,'b69362');
  beam([r.x+r.w+r.side+.23,.113,r.y-r.top-.579],[8.77,.556,-2.912],.083,.087,'87643e');
 }
}
// A storm anchor and the falling tackle occupy the northern shoulders.
// In the stern, a cracked end of a granite mill and two lashed grain bales
// are the only solid salvage. Their footprints come from the fight.
function shoulders(b,props){
 const {lathe,beam,face,cord}=carpentry(b);
 for(const [i,[x,z,r]] of props.entries()){
  const yaw=[-.82,.54,-.42,.307][i],basis=frame(x,0,z,yaw);
  const at=(u,y,v)=>basis(u*r,y,v*r);
  const seat=Array.from({length:15},(_,j)=>at(1.059*cos(j*2*PI/15),.022,1.059*sin(j*2*PI/15)));
  face(seat,'221e23');
  if(i===0){
   // Curved flukes on a hawser-stung iron anchor lying on its side.
   beam(at(-.74,.246,0),at(.56,.717,0),.437,.419,'574236');
   beam(at(-.49,.342,-.653),at(-.49,.342,.653),.328,.391,'825035');
   for(const k of [-1,1]){
    beam(at(.54,.714,0),at(.443,.736,.603*k),.28,.224,'413c3c');
    beam(at(.443,.736,.603*k),at(.032,.872,.887*k),.218,.196,'655746');
    face([at(-.239,.969,.868*k),at(.15,.977,.949*k),at(-.057,.961,.562*k)],'ac8960');
   }
   for(let j=0;j<5;j++){
    const start=at(-.53+.126*j,.34+.063*j,-.392),hi=at(-.53+.126*j,.653+.06*j,.03);
    beam(start,hi,.092,.092,'b28955');beam(hi,at(-.53+.126*j,.356+.032*j,.384),.092,.092,'c19c64');
   }
   cord(at(-.51,.497,0),[-11.67,.136,-3.79],.081,.114,'97724a',5);
  }else if(i===1){
   // A pulley wheel set in a split shoe, mechanically linked to the axle.
   for(const k of [-1,1])beam(at(-.701,.292,k*.431),at(.714,.473,k*.431),.339,.551,'68412d');
   const turn=(u,h,v)=>at(u,.675+v,h);
   lathe(turn,[[-.34,.573],[-.196,.681,'967045'],[-.107,.572,'523b34'],[.21,.572,'5d4334'],
    [.313,.672,'ab7c4c'],[.376,.652,'71503d']],14);
   lathe(turn,[[-.768,.126],[.714,.163,'a98954'],[.806,.126,'4d473c']],8);
   beam(at(-.55,.487,-.11),[axle.x+.26,.054,axle.y+.24],.104,.09,'4d392c');
  }else if(i===2){
   lathe(at,[[0,.94],[.112,1,'65594c'],[.317,.98,'807060'],[.397,.86,'433d3b'],
    [.51,.912,'736252'],[.697,.863,'a79070']],14);
   b.ring([x,z],r*.282,r*.26,.719,stain('514641'),12);
   for(let j=0;j<11;j++){
    const a=j*PI*2/11;
    beam(at(.33*cos(a),.714,.33*sin(a)),at(.804*cos(a+.34),.714,.804*sin(a+.34)),.049,.016,'776958');
   }
   beam(at(-.17,.737,-.101),at(-.675,.739,-.48),.135,.027,'56443b');
  }else{
   for(const k of [-1,1]){
    const sack=(u,h,v)=>at(k*.407+u*.91,.027+(k>0?.155:0)+h,v*1.68);
    lathe(sack,[[0,.324],[.191,.464,'987349'],[.539,.495,k>0?'c09963':'a67b50'],
     [.694,.393,'c6a16f'],[.726,.149,'886138']],8);
    for(const j of [-1,1]){
     const p=sack(-.417,.576,j*.214),q=sack(.408,.576,j*.214),n=sack(0,.758,j*.193);
     beam(p,n,.049,.061,'5d432d');beam(n,q,.049,.062,'715134');
    }
   }
  }
 }
}
export function carryHull(o,ways,batch,deck,mat,ink){
 const body=batch(),street=batch(),tiles=batch(),wet=batch(),portals=new Map();
 street.cap(deckBoundary,hullDatum,stain('96754a'));
 wet.cap(deckBoundary,0,stain('2f6471'));
 for(const run of bulwarks(ways)){
  shell(body,run.gate,run);
  if(!run.gate)continue;
  if(!portals.has(run.gate))portals.set(run.gate,{shut:batch(),open:batch()});
  const {shut,open}=portals.get(run.gate);
  gateRail(shut,{a:run.a,z:run.b});sill(open,{a:run.a,z:run.b});
 }
 for(const [slug,gate] of portals){
  gate.shut=gate.shut.bake(mat);gate.open=gate.open.bake(mat);
  gate.shut.name='Barred'+slug;gate.open.name='Tread'+slug;
  deck.add(gate.shut,gate.open);
 }
 roofs.forEach((r,i)=>shingles(body,tiles,r,i));
 shoulders(body,o.props);
 deck.add(body.bake(mat),street.bake(ink.street),tiles.bake(ink.tile));
 return {water:wet.bake(ink.water),portals};
}

import {carpentry,frame} from './festival-joinery.js';
import {finished,islands} from './delta.js';
import {inspectionRise} from './mill-yard.js';

const {cos,sin,PI,min,max}=Math;
const clamp=x=>min(1,max(0,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const lock=frame(281.25,0,-1.52,.18);
const metal='7d5b35',iron='32312e',shoe='a77c41',oak='573929',dark='261f1b';

// The raised leaf is not a new way out. It reveals the inclined face of
// the race, with its bottom still below the surveyed inspection berm.
function masonry(b){
 const {face,beam}=carpentry(b);
 const cheek=(a,d,h,p)=>{
  const r=[[a-.49,-1.41,-2.72],[d+.37,-1.41,-2.72],[d+.51,-1.41,p],[a-.27,-1.41,p]];
  const q=[[a,h-.35,-2.37],[d,h-.35,-2.37],[d,h,p-.41],[a,h,p-.41]];
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   face([r[i],r[j],q[j],q[i]].map(t=>lock(...t)),['233035','3f3931','514434','302923'][i]);
  }
  face(q.map(t=>lock(...t)),'6e5943');
  for(const f of [.07,.74,.89]){
   const x=a+.073*f,y=1.25+f*(h-1.25),z=p-.43*f-.09;
   beam(lock(x,y,z),lock(d+.074,y,z),.36,.164,f>.8?metal:iron);
  }
 };
 cheek(.17,2.13,5.48,.87);
 cheek(12.73,15.61,4.61,1.05);
 // A wet back wall behind the lift. A dark lintel above it, so the
 // changing gap never reads as a third door out of the lock.
 face([lock(.85,-1,-2.13),lock(14,-1,-2.13),lock(14,4.03,-2.13),lock(.85,4.03,-2.13)],'132829');
 for(const [a,d] of [[1.83,4.87],[4.87,8.04],[8.04,12.88]]){
  face([lock(a,-.47,1.33),lock(d,-.47,1.33),lock(d,3.23,-1.91),lock(a,3.23,-1.91)],'193331');
  beam(lock(a,1.69,-.61),lock(d,1.69,-.61),.044,.072,'968568');
 }
 // The housing slopes back into the dark. Its saddle and single roof
 // cover the pivot, leaving the entire descending gate visible.
 beam(lock(1.04,5.41,.28),lock(14.91,5.41,.28),.68,.61,oak);
 beam(lock(.92,5.21,.627),lock(14.84,5.21,.627),.09,.13,metal);
 beam(lock(.61,2.1,.74),lock(1.75,7.594,.26),.593,.51,iron);
 beam(lock(1.68,7.449,.38),lock(5.08,7.479,.38),.46,.279,oak);
 beam(lock(1.66,5.67,.13),lock(4.18,7.496,.13),.34,.241,metal);
 beam(lock(13.46,.16,.39),lock(14.07,5.59,.39),.69,.51,oak);
 const eave=(x,w)=>{
  const k=(x-2.11)/4.31;
  return lock(x,8.117+.83*k*k-.47*w,-1.12+2.14*w);
 };
 for(let i=0;i<8;i++){
  const a=-.46+i*.725,d=a+.725;
  face([eave(a,-1),eave(d,-1),eave(d,1),eave(a,1)],['33433c','293634','2b3734'][i%3]);
  beam(eave(a,-1),eave(a,1),.104,.071,'586052');
  beam(eave(a,1),eave(d,1),.22,.256,'714429');
  beam(eave(a,.982),eave(d,.982),.31,.083,'926836');
 }
 beam(lock(.37,5.05,0),lock(3.14,7.491,.44),.31,.47,'825332');
 // A return pawl, the raised tooth and the cam share the same face.
 beam(lock(1.21,5.534,1.127),lock(2.664,5.936,1.127),.262,.29,metal);
 beam(lock(2.581,5.918,1.127),lock(2.934,5.498,1.127),.251,.284,shoe);
 beam(lock(1.68,.819,1.032),lock(13.28,.819,1.032),.671,1.049,'30352e');
 beam(lock(1.71,1.363,.982),lock(13.27,1.363,.982),.471,.117,metal);
 for(let i=0;i<6;i++){
  const u=1.88+1.799*i;
  beam(lock(u,1.18,1.39),lock(u+1.68,1.18,1.39),.065,.086,'63503c');
 }
}

// Sluice water drops behind the sill into its own race. Only the water
// moves. Boards, gaskets and the ground beneath a character stay put.
function runoff(b){
 const {face}=carpentry(b);
 const c=['294743','263d36','254139','36574d','203c36'];
 const ridge=(i,t)=>{
  const x=1.99+i*.452,off=.043*cos(i*3.167);
  return lock(x+.069*sin(i*3.89+t),3.353-t*2.488+off,-.62+.88*t+.57*t*t+.086*sin(i*3.73));
 };
 for(let i=0;i<24;i++){
  const a=ridge(i,0),d=ridge(i+1,0),e=ridge(i+1,.71),g=ridge(i,.71),h=ridge(i,1),k=ridge(i+1,1);
  face([a,d,e,g],c[i%5]);
  face([g,e,k,h],c[(i+2)%5]);
 }
 // Narrow traces up the race break into foam only at the lower sill.
 for(const [start,width,h] of [[2.63,1.513,.15],[4.42,.915,.08],[6.51,.734,.121],[7.13,2.4,.182],[10.91,1.78,.103]]){
  const at=(u,y)=>lock(start+u*width,1.385+h*y,.666-h*y*.6);
  face([at(0,.03),at(.16,.51),at(.51,.18),at(.807,.53),at(1,.07),at(.421,-.117)],'628373',.045);
  face([at(.11,.37),at(.31,1.04),at(.45,.72),at(.87,.061)],'789888',.031);
  const x=start+.31*width;
  face([lock(x,1.494,.677),lock(x+.071,1.86,.271),lock(x-.126,1.81+1.36*h,.116)],'597d6e');
 }
}

// A continuous mortised face. The iron teeth are let into the right
// edge, where a quarter turn of the pawl frees one notch.
function gateLeaf(b){
 const {face,beam}=carpentry(b);
 beam(lock(1.99,1.99,-.12),lock(12.98,1.99,-.12),.39,4.28,dark);
 for(let j=0;j<12;j++){
  const x=2.03+j*.901;
  const base=.582+.196*sin(9.81*j);
  const p=(v,h)=>lock(x+v,h,.108+.015*cos(j*3.52));
  face([p(0,-.31),p(.88,-.31),p(.88,base+.092),p(0,base)],'2a3c35');
  face([p(0,base),p(.88,base+.092),p(.88,4.11),p(0,4.11)],['6c452e','825536','724a2f','62432f'][j%4]);
  for(const k of [.067,.4]){
   const d=.21+.71*sin(j*2.7+k*11);
   face([p(k,base+.062),p(k+.089,base+d),p(k+.023,2.83+d)],'503329');
  }
 }
 for(const y of [.48,3.69]){
  beam(lock(1.86,y,.223),lock(13.04,y,.223),.413,.349,'48342b');
  beam(lock(1.89,y+.14,.447),lock(13.17,y+.14,.447),.054,.07,shoe);
 }
 for(const [x,d] of [[2.28,7.39],[12.62,7.51]]){
  beam(lock(x,.59,.302),lock(d,3.51,.302),.273,.437,oak);
  beam(lock(x,.64,.457),lock(d,3.56,.457),.073,.162,metal);
  beam(lock(x,.46,.66),lock(x,3.71,.66),.119,.73,'36352c');
  for(const y of [.55,3.64])beam(lock(x-.15,y,.713),lock(x+.15,y,.713),.148,.123,shoe);
 }
 beam(lock(7.46,.56,.384),lock(7.46,3.67,.384),.209,.367,'5b392a');
 for(let k=0;k<6;k++){
  const h=.94+k*.588;
  face([lock(12.62,h,.603),lock(13.38,h,.603),lock(13.38,h+.092,.603),lock(12.91,h+.393,.603),lock(12.62,h+.393,.603)],metal);
 }
}

// The broad side of the eccentric faces the player. Its cut teeth, heavy
// crescent and the tongue above are one escapement, not a wheel of lights.
function eccentric(b){
 const {beam,face,lathe}=carpentry(b);
 const p=(a,r,z=0)=>[r*cos(a),r*sin(a),z];
 const n=13,arc=2*PI/n;
 for(let i=0;i<n;i++){
  const a=i*arc,d=a+arc;
  const tooth=[p(a,1.18),p(a,1.51),p(a+arc*.59,1.51),p(a+arc*.73,1.787),p(a+arc*.93,1.787),p(d,1.18)];
  face(tooth,metal);
  face([p(a,1.15,.038),p(a,1.31,.038),p(d,1.31,.038),p(d,1.15,.038)],shoe);
  for(let k=1;k<5;k++){
   const v=tooth[k],w=tooth[k+1];
   face([v,w,[w[0],w[1],-.448],[v[0],v[1],-.448]],k===3?'917144':'493325');
  }
 }
 for(let k=0;k<5;k++)beam(p(k*2*PI/5,.12,-.12),p(k*2*PI/5,1.31,-.12),.293,.31,'725032');
 lathe((x,h,y)=>[x,y,h],[[-.64,.486],[.039,.486,'40352b'],[.106,.371,shoe],[.238,.344,iron],[.311,.201,'ad8549']],12);
}
function bean(b,at){
 const {lathe,face}=carpentry(b);
 const p=(x,h,z)=>at(x*1.17-.082*h,h,z*.965);
 lathe(p,[[-.17,.056],[-.123,.144,'110f14'],[-.023,.194,'1b171a'],[.086,.188,'292126'],
  [.146,.12,'302b2e'],[.17,.061,'514039']],8);
 face([p(.093,.097,.164),p(.153,.079,.123),p(.141,.113,.1),p(.078,.133,.14)],'dec28d',.123);
}
const outlet=295.853,deck=14.01;
function tally(b){
 const {beam,lathe,face}=carpentry(b);
 beam([295.84,5.33,1.33],[outlet,5.33,2.371],.227,.249,metal);
 beam([outlet,5.21,2.245],[outlet,1.67,2.245],.055,.055,'be995c');
 lathe(frame(outlet,1.42,2.24),[[0,.152],[.169,.309,iron],[.41,.536,metal],[.486,.542,shoe]],10);
 beam([outlet,1.18,2.09],[outlet,1.061,2.976],.74,.31,oak);
 // Follow the actual rise, including the break at z=6. The groove runs
 // flush with the boards and never catches a foot at the threshold.
 const stops=[2.305,2.85,3.12,6,9.187,12.815,deck+.23];
 const point=(z,u,h=.009)=>[outlet+u,inspectionRise(z)+h,z];
 for(let i=1;i<stops.length;i++){
  const a=stops[i-1],d=stops[i];
  for(const [u,v,c] of [[-.349,-.28,'80603d'],[-.28,.281,'292627'],[.281,.359,'694c31']])
   face([point(a,u),point(a,v),point(d,v),point(d,u)],c);
 }
 for(const z of [3.24,6.14,13.78])beam(point(z,-.47,.013),point(z,.47,.013),.157,.042,'775137');
}

// Read only settled game state. A practice, old victory, return or
// reduced-motion load must not play an extra bean or unlock a route.
export function toothState(s,quiet=false){
 const b=s.id==='Catch'&&s.fight,won=finished(s,'Catch');
 if(won||b?.practice){
  const m=s.toast,age=!quiet&&s.id==='Catch'&&!s.fight&&m?.msg===islands.Catch.story?m.total-m.left:9;
  return {count:2,age};
 }
 if(!b||b.index<1)return {count:0,age:9};
 return {count:1,age:quiet?9:b.clock};
}
export function mountEscapement(make){
 const body=make('UpperLockHousing',masonry);
 const gate=make('UpperLockLeaf',gateLeaf);
 const gear=make('UpperLockCam',eccentric);
 gear.position.set(...lock(3.93,4.653,1.084));
 const water=make('UpperLockRace',runoff);
 const fixed=make('UpperLockTally',tally);
 const string=make('UpperLockString',b=>{
  for(let i=0;i<6;i++)bean(b,frame(outlet+.055*sin(i*1.7),5.039-.377*i,2.244,.32*i));
 });
 const beans=[0,1,2].map(i=>make('LockBean'+i,b=>bean(b,frame(0,0,0))));
 return (s,f)=>{
  const near=s.p.y>.14;
  for(const item of [body,gate,fixed,gear,string,water])item.visible=near;
  const {count,age}=toothState(s,f.reduced),phase=count?count-1+ease((age-.017)/.715):0;
  gate.position.y=.762+1.16*phase;
  gear.rotation.set(0,-.18,.413-phase*PI*4/13,'YXZ');
  water.position.y=-.148*(2-phase)+(f.reduced?0:.063*sin(3.961*s.now)*phase);
  string.position.y=-.371*phase;
  for(const [i,m] of beans.entries()){
   m.visible=near;
   const go=i<count?i===count-1?age:9:0,run=ease((go-.33)/1.308);
   const z=2.245+(deck-.477*i-2.245)*run;
   const h=inspectionRise(z)+.143;
   const drop=2.043+.371*max(0,i-phase);
   m.position.set(outlet+.045*sin(i*1.7),drop+(h-drop)*clamp((go-.12)/.31)**2,z);
   m.rotation.x=-run*12.7;
  }
  return phase;
 };
}

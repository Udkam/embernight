import {frame,carpentry} from './festival-joinery.js';
import {launder} from './porcelain-launder.js';
import {thrown} from './porcelain-forms.js';

const {PI,sin,cos,sqrt}=Math;
const twin=(k,t)=>.077*sin(k*3.71+11*t)+.043*cos(19*t-k*4.51);

// Where the bedrock rises the feeder splits. One sluice discharges into
// the stone pan and another leads to the sieve across the street.
function spring(b){
 const {beam,face}=carpentry(b);
 const at=frame(368.441,0,2.258,-.062);
 const box=(a,z,w,h,c)=>beam(at(...a),at(...z),w,h,c);
 const p=(x,y,z)=>at(x,y,z);
 // The bank is one concave, half-eroded face with a steep outer end.
 const spine=[[-5.31,-1.981,2.32],[-3.844,.872,4.711],[-1.763,1.236,5.67],
  [.427,1.192,6.341],[1.482,.839,6.71],[3.147,.776,7.86],[4.211,.87,7.41],
  [5.921,-.098,5.25],[8.432,.219,3.59],[10.36,.096,2.41],[11.238,-1.634,1.71]];
 const bed=([x,z,h],k)=>{
   const a=(u,d,y)=>p(x+u,y*h+.147*sin(k*4.41+y*7),z+d);
   return [a(.062,-3.41,-.86),a(.287,-3.44,.623),a(-.014,-2.085,.867),
    a(.14,-1.036,1),a(.032,-.463,.927),a(-.22,-.274,.828),a(.078,-.31,.686),
    a(.282,.047,.618),a(.274,-.034,.52),a(.36,.338,.429),a(.041,.563,.27),a(.213,.77,-.717)];
 };
 let prev;
 for(const [i,pt] of spine.entries()){
  const row=bed(pt,i);
  if(prev)for(let k=1;k<row.length;k++){
   const tone=['','282d31','41443c','596057','746f54','443d39','525346',
    '363e39','646456','474331','404336','34302a'][k];
   face([prev[k-1],prev[k],row[k],row[k-1]],tone,0,.901+.137*sin(k*4.31+i*2.533));
  }
  prev=row;
 }
 const head=frame(368.548,4.312,3.068,-.046);
 // Stained trapezoid of a wooden sluice with the centre lifted.
 box([-1.829,3.731,-.858],[1.419,3.731,-.858],3.515,1.17,'3e3029');
 box([-1.844,4.103,.32],[1.496,4.103,.32],2.326,.421,'645039');
 for(const d of [-1.362,1.038]){
   box([d,3.021,1.286],[d,6.531,1.286],.36,.499,'6b432d');
   box([d-.226,5.092,1.164],[d+.252,5.092,1.164],.784,.124,'353735');
   box([d,2.578,.769],[d,4.073,2.38],.285,.294,'604531');
 }
 box([-1.772,6.185,1.321],[1.45,6.185,1.321],.604,.373,'483328');
 box([-1.918,6.382,1.376],[1.66,6.382,1.376],.622,.125,'a77343');
 for(let i=0;i<4;i++){
   box([-1.204,4.912+i*.267,1.222],[.88,4.912+i*.267,1.222],.238,.256,i%2?'644530':'563c2d');
 }
 box([-.178,5.34,1.222],[-.178,6.831,1.222],.146,.227,'3e3526');
 launder(b,head(0,0,0),[366.86,4.043,2.236],.706);
 launder(b,head(0,.045,0),[368.58,3.141,8.087],.672);
 // A banded chute ending just inside the pan, clear of the runner.
 for(let j=0;j<8;j++){
   const step=(q,h)=>[368.56+q,.411+3.01-h,8.019+.473*sqrt(h)];
   const v=(j-4)*.145;
   for(let i=0;i<6;i++){
    const a=i*.173,t=a+.173;
    face([step(v,a),step(v+.151,a),step(v+.151,t),step(v,t)],['778778','98a390','67786e'][j%3]);
   }
 }
}

// A dark, iron-clamped timber gin surrounds the crushing pan. The lid
// is open at the front. It does not cut the shortcut behind the mill.
function yoke(b){
 const {beam,face,cord}=carpentry(b);
 const pier=frame(372.346,0,9.149);
 const q=(a,z,w,h,c)=>beam(pier(...a),pier(...z),w,h,c);
 for(const e of [-1,1]){
   // Bed logs project to the inside of the indented working face only.
   for(const u of [2.81,4.07]){
    const y=u===2.81?2.646:2.59;
    q([e*u,.891,y],[e*u,1.649,1.424],.311,.314,'704126');
    q([e*u,.901,y+.052],[e*u,.901,y-.556],.486,.11,'4c3224');
   }
   // The crown sits directly above the moving axle, leaving the back
   // lane open above eye level even when the camera is looking down it.
   q([e*4.412,.62,-.384],[e*4.412,5.718,.341],.411,.437,'52331f');
   q([e*4.412,3.683,.052],[e*2.593,5.359,.302],.221,.283,'715038');
   q([e*4.412,4.278,.136],[e*5.217,5.167,.293],.198,.203,'87593b');
   for(const y of [3.197,4.987]){
    const z=-.384+(y-.62)*.142;
    q([e*4.412-.287,y,z],[e*4.412+.287,y,z],.566,.188,'393837');
    q([e*4.412-.292,y+.116,z],[e*4.412+.292,y+.116,z],.582,.059,'92764b');
   }
 }
 q([-5.36,5.443,.341],[5.461,5.443,.341],.518,.424,'51372a');
 q([-5.624,5.714,.339],[5.747,5.714,.339],.667,.122,'9c754b');
 q([0,3.641,.003],[0,5.428,.003],.456,.461,'473324');
 q([0,5.384,-.398],[0,5.384,.785],.783,.521,'694329');
 for(let i=0;i<3;i++)q([-.417,5.385,-.17+i*.221],[.42,5.385,-.17+i*.221],.093,.587,'ad8556');
 cord(pier(-4.944,5.394,.124),pier(-.31,5.342,-.383),.651,.045,'251e24');
 // A sloped recess for the first run of fine clay. Depth-rings and
 // one black drain meet a basin that is part of the mill, not a table.
 for(const side of [-1,1]){
   const e=side===1;
   const place=(x,h,z)=>pier(side*(4.144+x),.866+h,2.085+z*.712);
   thrown(b,place,[[0,.791],[.248,.942,'574335'],[.328,.981,'867052'],
     [.353,.848,'b3986c'],[.225,.766,'382e28'],[.227,.591,e?'a5a58e':'88785e']],12);
   q([side*4.141,.881,1.124],[side*4.141,2.291,1.54],.426,.381,'513522');
   q([side*4.141,1.996,1.504],[side*4.141,1.801,2.063],.551,.219,'936043');
   face([place(-.18,1.01,0),place(.18,1.01,0),place(.114,.221,.253),place(-.127,.221,.222)],
    e?'b5ac88':'a0825f');
 }
}

function fan(b){
 const {beam,face}=carpentry(b);
 const at=frame(0,0,0);
 thrown(b,at,[[0,.88],[.061,.945,'2f2927'],[.146,.928,'533c2b'],[.197,.897,'855834'],[.21,.773,'4e3c2b']],32);
 for(let i=0;i<16;i++){
   const p=(r,w,h)=>at(cos(w+i*PI/8)*r,h,sin(w+i*PI/8)*r);
   face([p(.19,0,.216),p(.751,.016,.216),p(.661,.318,.215),p(.191,.254,.216)],'342c24');
   beam(p(.141,.006,.24),p(.824,.006,.24),.093,.078,i%4?'7e502d':'9d774f');
   beam(p(.86,.007,.125),p(1.121,.007,.125),.114,.183,'805939');
 }
 thrown(b,at,[[.211,.216],[.32,.259,'4b392b'],[.39,.186,'957043'],[.428,.124,'423125']],12);
}

function spills(b){
 const {face}=carpentry(b);
 // At the base run the spill towards the corner of the actual vats. The
 // uneven strands are all below a boot, including the notched crossing.
 for(const side of [-1,1]){
   const line=(t,w,j)=>{
     const x=372.324+side*(4.112+t*(side<0?.108:1.213)+.831*sin(PI*t)+w+.256*sin(t*PI*3))+twin(j,t);
     return [x,.012+.0037*j,12.349+t*(side<0?10.181:9.517)];
   };
   const colours=['524942','655d4f','7c7361','927e66','72695b','645c50'];
   for(let j=0;j<6;j++){
     const offset=(j-2.5)*.068;
    for(let i=0;i<36;i++){
     if((i+j*3)%17===4||j%3===0&&i>4&&i<27)continue;
     const a=i/36,z=(i+1)/36,p=(t,s)=>line(t,offset+.153*s*(.836+.686*cos(t*PI*4)+.386*sin(t*PI*11)),j);
     face([p(a,0),p(z,0),p(z,1),p(a,1)],colours[j],0,.719+.176*sin(i*.716+j));
    }
   }
 }
}

export function mountCrushHouse(make){
 make('CrushingForebay',spring);
 make('MillBridgeTree',yoke);
 make('MillSlurry',spills,false);
 const gear=make('MillHead',fan);
 gear.position.set(372.35,5.791,9.18);
 return (s,t,still)=>{
  gear.rotation.y=still?.08:.304*sin(t*.67);
  return [];
 };
}

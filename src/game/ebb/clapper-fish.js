import {carpentry,frame} from './festival-joinery.js';
import {ebbEstuarySurface as water} from './depth.js';

const {PI,cos,sin}=Math;
const oak='79442b',iron='3c403c',cedar='a66437',brass='c39349',hemp='bc9962';
export const heading=Math.atan2(5.43,3.90);
export const atFish=o=>frame(231.07-o.x,0,.858-o.y,heading);

// A hollow fish is suspended off the oblique stone cut. All of the
// movable wood lies beyond the walking surface. The east leg projects
// over water, the west leg carries the lamp boom back across the sill.
export function fishCradle(o,b){
 const p=atFish(o),{face,beam,cord}=carpentry(b);
 const wall=(u,h,v,w,c)=>beam(p(u,h,v),p(u,h,-3.074),w,.36,c);
 // The sill rises out of a single stone cheek. A recessed tide gap
 // separates the two trestles. Neither side is another walkable pier.
 beam(p(-4.44,-.361,-.289),p(4.32,-.361,-.289),.857,.688,'534537');
 beam(p(-4.51,-.583,-.671),p(4.39,-.583,-.671),.348,.286,'62432e');
 beam(p(-4.45,water+.289,-.414),p(4.48,water+.289,-.414),.814,.954,'32413d');
 beam(p(-4.2,-.283,-1.268),p(4.2,-.283,-1.268),.427,.407,'6d452e');
 beam(p(-4.2,-.103,-1.492),p(4.2,-.103,-1.492),.139,.159,'8a6b43');
 for(const [u,k] of [[-1.75,-1],[2.57,1]]){
  beam(p(u,-.176,.117),p(u,-.176,-1.533),.681,.349,oak);
  beam(p(u,-.142,-1.462),p(u,-.142,-1.619),.764,.389,iron);
  beam(p(u,-.193,-1.203),p(4.16*k,.069,-2.479),.32,.262,'765239');
  beam(p(u,-.367,-1.053),p(u,-.871,-.593),.448,.294,'724421');
 }
 for(const j of [-1,1]){
  const end=j*4.18;
  wall(end,water-.15,-.03,1.29,'2e3838');
  wall(end,water+.171,-.043,1.21,'3b504e');
  wall(end,water+.50,-.043,1.11,'524b42');
  wall(end,-.27,-.043,1.08,'726450');
  wall(end,.093,-.106,1.31,'756551');
  // Raked supports hold the cross head clear of the sounding shell.
  beam(p(end,.13,-.511),p(end*.956,4.729,-2.12),.369,.46,oak);
  beam(p(end,.13,-2.69),p(end*.956,4.729,-2.12),.352,.416,'553222');
  beam(p(end,.25,-.124),p(end,.25,-3.01),.472,.227,'483125');
  beam(p(end,.512,-.783),p(end,.512,-2.771),.547,.259,iron);
  beam(p(end*.967,3.34,-1.599),p(end*.63,4.498,-2.012),.258,.308,cedar);
  beam(p(end*.944,4.36,-2.996),p(end*.944,4.55,-.915),.411,.291,oak);
 }
 for(const [v,w,c] of [[-2.21,.408,'593323'],[-1.126,.171,'966134']])
  beam(p(-4.72,4.571,v),p(4.8,4.571,v),w,w,c);
 // A narrow rain board. Leave the open slot between the plank and
 // the hammer shaft visible even from the high portrait angle.
 const rain=(u,v,h)=>p(u,4.75+.48*(u/5)**4+h,v);
 for(let i=0;i<15;i++){
  const a=-5.17+.692*i,z=a+.696;
  const low=rain(a,-2.861,-.27),next=rain(z,-2.861,-.27);
  face([low,next,rain(z,-1.761,.044),rain(a,-1.761,.044)],i%4?'394843':'50544b');
  beam(rain(a,-1.757,.021),rain(z,-1.757,.021),.111,.196,i%4?'4b3326':'926438');
 }
 for(const x of [-2.62,2.444]){
  const upper=p(x,4.694,-2.118);
  for(const s of [-1,1]){
   const q=p(x,2.228,-2.049+s*.978);
   cord(upper,q,.048,.102,hemp,4);
   const top=p(x,4.785,-2.086+.38*s);
   beam(top,upper,.087,.073,'cfac71');
  }
 }
}

// Light in the cut belongs to the timber being struck. Limit it to the
// two contact patches. The lamp, posts and distant eaves share the same
// cutaway material but should not blink on every attack.
export function woodResponse(m,beats){
 if(!m.fragmentShader?.includes('if(wick.w>.001)'))return;
 m.uniforms.clapperStrike=beats;
 const glow=`
  if(world.y>1.166&&world.y<3.427){
    vec2 bank=world.xz-vec2(231.07,.858);
    vec2 wood=vec2(.583*bank.x+.812*bank.y,-.812*bank.x+.583*bank.y);
    float rim=smoothstep(-2.26,-1.452,wood.y)*(1.-smoothstep(-.873,-.365,wood.y));
    float heat=(1.-smoothstep(.263,1.407,abs(abs(wood.x)-1.435)))*rim;
    float knock=mix(clapperStrike.x,clapperStrike.y,step(0.,wood.x));
    c+=vec3(.477,.268,.069)*heat*knock*smoothstep(.052,.227,c.r);
  }`;
 m.fragmentShader='uniform vec2 clapperStrike;\n'+m.fragmentShader.replace('if(wick.w>.001)',glow+'if(wick.w>.001)');
}

export function woodenFish(o,b){
 const p=atFish(o),{face,beam,lathe}=carpentry(b);
 const centre=2.192,rear=-2.073;
 const point=(u,h,v)=>p(u,centre+h,rear+v);
 const section=(x,r,a)=>point(x,r*sin(a),r*cos(a));
 // The broad longitudinal kerf opens into the resonating chamber. Face
 // the cut towards the street. A dark inner skin is visible down the gap.
 const rows=[[-3.682,.441],[-3.484,.803],[-3.193,1.014],[-2.88,1.068],[-2.614,1.04],
  [-2.388,1.015],[-1.56,.963],[-.39,.986],[.61,1.014],[1.791,.986],[2.426,.887],
  [2.782,.794],[3.03,.582],[3.124,.43]];
 const jaws=([x,r],j)=>{
  const width=x<-2.8||x>2.71?.024:.307+.078*sin(x*1.14);
  const a=.669+width+(2*PI-2*width)*j/16;
  return section(x,r,a);
 };
 for(let i=1;i<rows.length;i++){
  const l=rows[i-1],r=rows[i];
  for(let j=0;j<16;j++){
   const c=j===0||j===15?'c98948':j<3?'9a5226':j<7?oak:'693620';
   face([jaws(l,j),jaws(r,j),jaws(r,j+1),jaws(l,j+1)],c,0,.83+.157*sin(i*9.11+j));
  }
  for(const [j,k] of [[0,1],[16,-1]]){
   face([jaws(l,j),jaws(r,j),point(r[0],.265+.161*k,.324),point(l[0],.265+.161*k,.324)],'311f16');
  }
  face([point(l[0],.427,.323),point(l[0],.102,.323),point(r[0],.102,.323),point(r[0],.427,.323)],'16161b');
 }
 for(const r of [rows[0],rows.at(-1)])face(Array.from({length:17},(_,j)=>jaws(r,j)),'683c28');
 const eye=(a,h,v)=>point(-3.062+a,.645*h+.764*v,.764*h-.645*v);
 lathe(eye,[[.92,.386],[1.076,.389,iron],[1.151,.332,brass,.163],[1.169,.218,'201b1d']],12);
 beam(point(-3.681,.011,.417),point(-3.069,.155,.988),.087,.087,'332420');
 for(const [x,r] of [[-2.62,1.088],[2.444,.938]]){
  for(let j=0;j<14;j++)beam(section(x,r,PI*j/7),section(x,r,PI*(j+1)/7),.138,.093,hemp);
 }
 for(const s of [-1,1]){
  const fin=[[2.792,0],[3.341,s*.982],[3.91,s*1.303],[3.692,s*.304],[3.411,0]];
  const tail=(x,y,v)=>point(x,y*.846,v-y*.423);
  face(fin.map(([x,y])=>tail(x,y,.331)),s>0?cedar:oak);
  beam(tail(3.101,.07*s,.36),tail(3.897,1.274*s,.36),.113,.137,'d69a4b');
  beam(tail(3.22,.04*s,.337),tail(3.663,.617*s,.337),.083,.103,'854522');
 }
}

// Both hammers pivot from the same shaft but strike different parts of
// the cut. The larger face produces the lower, second response.
export function hammer(b,k){
 const {beam,lathe}=carpentry(b);
 const r=k?.35:.274;
 beam([0,0,0],[0,-2.364,0],.153,.146,cedar);
 lathe((u,h,v)=>[h,u,v],[[-.236,.158],[-.128,.161,iron],[.141,.218,brass],[.226,.168,iron]],9);
 lathe((u,h,v)=>[h,u-2.212,v],[[-.374,r*.711],[-.222,r,oak],
  [.142,r,'bf8444'],[.21,r*1.014,brass],[.342,r*.895,oak]],10);
}

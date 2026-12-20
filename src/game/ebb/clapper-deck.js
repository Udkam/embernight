import {Vector2} from '../../vendor/three.min.js';
import {courses,plat} from '../terrain.js';
import {pigments,soak} from '../shore-pigment.js';
import {carpentry,frame,interp} from './festival-joinery.js';
import {ebbEstuarySurface as water} from './depth.js';

const {sin,cos,floor,hypot}=Math,tilt=-.619,C=cos(tilt),S=sin(tilt);
// The sounding boards continue the main approach from the dyer's shop.
// The recess in the south lip is the real drop to the old clock sluice.
// Its inclined deck, both rising approaches and every collision stay put.
export const soundingBank=[
 [211.48,1.38],[216.67,-1.948],[217.7,-2.47],[222.12,-1.89],[229.085,-1.82],
 [233.01,3.61],[233.01,18.14],[226.696,21.257],[225.03,21.34],[224.98,20.69],
 [219.62,20.42],[219.49,21.64],[216.28,21.87],[211.34,20.231],
 [209.44,15.39],[209.44,13.37],[209.621,12.357],[210.85,2.89],
];
const timber=['684d3a','70563d','68523d','5c4838','745739','6d503e','664d3e'];
export function soundingDeck(o,b){
 const {face}=carpentry(b),p=frame(0,0,0,tilt);
 const outline=soundingBank.map(([x,y])=>[(x-o.x)*C+(y-o.y)*S,(y-o.y)*C-(x-o.x)*S]);
 const throat=plat({outline});
 const height=.029,pitch=.726;
 for(const panel of courses(throat,pitch)){
  const [l,r]=panel,[u,v]=panel.slice(-2).reverse();
  const k=floor(.5*(l[1]+u[1])/pitch);
  const board=(pt,h)=>p(pt[0],h,pt[1]);
  const q=panel.length===3?(r[1]===l[1]?[l,r,u,u]:[l,l,r,u]):[l,r,v,u];
  // Triangles occur only at an exact corner of the room.
  face(panel.map(pt=>board(pt,.018)),'30231f');
  const a=q[0],z=q[1],end=q[2],start=q[3];
  const extent=Math.max(z[0],end[0])-Math.min(a[0],start[0]);
  const count=Math.max(1,Math.round(extent/7.3));
  let t=0;
  for(let j=0;j<count;j++){
   const next=j===count-1?1:(j+1+.237*sin(6.271*j+k*3.79))/count;
   const h0=(u,y)=>interp(interp(a,z,u),interp(start,end,u),y);
   const piece=(l,r,y0,y1,h,c,value=1)=>{
    const pts=[h0(l,y0),h0(r,y0),h0(r,y1),h0(l,y1)];
    face(pts.map(pt=>board(pt,h)),c,0,value);
   };
   const seam=Math.min(.008,.017/Math.max(extent,.04));
   const worn=timber[Math.abs(7*23+11*k+3*j)%timber.length];
   const split=(point)=>Math.abs(point[1]/pitch-Math.round(point[1]/pitch))<1e-4;
   const y0=split(a)?.019:0,y1=split(end)?.985:1;
   piece(t+seam,next-seam,y0,y1,height,worn);
   if(y0)piece(t+seam,next-seam,y0,y0+.047,.031,'896c54',.74);
   if(y1<1)piece(t+seam,next-seam,y1-.055,y1,.031,'463729');
   t=next;
  }
 }
 // Two hollow keys are seated flush in the worn crossing. Their heads
 // meet the saddle under the hammers, their tails stagger at the west.
 for(const [k,v] of [-2.541,1.815].entries()){
  const plank=(u,z,a,d,h,c)=>face([p(u,h,v+a),p(z,h,v+a),p(z,h,v+d),p(u,h,v+d)],c);
  const start=k?-11.29:-9.67,tip=12.773;
  plank(start,tip,-.338,.338,.034,'32231d');
  plank(start+.082,tip,-.266,.278,.036,k?'856442':'865b3c');
  plank(start+.1,tip,-.29,-.236,.038,'b29162');
  plank(start+.1,tip,.177,.211,.038,'674b38');
  for(const u of [start+.131,-4.49+.45*k,4.81-.61*k,tip-.443]){
   for(let j=0;j<=k;j++){
    const x=u+j*.192;
    plank(x,x+.118,-.22,.18,.04,'412f24');
    plank(x+.03,x+.097,-.139,.108,.042,'d1a862');
   }
  }
 }
}

// The surface is a rubbed timber print. Actual knocks catch light in
// two long sprung keys, with a muted return along the neighbouring rib.
// Avoid another attack radius: only the existing annuli mark damage.
const satin=`
 {
   vec2 p=world.xz-vec2(221.,9.);
   vec2 g=vec2(.81446*p.x-.58023*p.y,.58023*p.x+.81446*p.y);
   float grit0=grit(g*vec2(.307,4.18)+.17*coarse);
   float damp=grit(p*.34+.123*coarse);
   float tide=min(12.-p.x,min(p.y+10.91,12.-p.y));
   float wet=1.-smoothstep(.38,3.81,tide-1.47*damp);
   float path=1.-smoothstep(1.83,4.89,abs(g.y+.37+.89*(damp-.5)));
   float crossingScrape=1.-smoothstep(.58,3.88,abs(p.x-.47-.087*p.y+.49*grit0));
   float passage=max(path,crossingScrape*.65);
   float wear=.38+.674*passage+.156*grit0+.084*damp;
   vec3 patina=base*vec3(.944,1.047,1.221)*(.52+.48*h)*wear;
   patina=mix(patina,patina*vec3(.41,.713,.894)+vec3(.004,.013,.021),.742*wet);
   c=rubbed(c*.233+.767*patina,g,true,.671);
   // Stagger the last planks into the western approach rather than
   // tracing the circumference of the old paving over the board ends.
   float seam=grit(vec2(floor(g.y/.726)*4.22,16.27));
   float entry=p.x+11.03-.76*seam;
   if(entry<0.)discard;
   c=mix(c*vec3(.394,.33,.341)+vec3(.009,.014,.023),c,smoothstep(.69,4.65,entry+.38*grit0));
   float distanceToBeam=abs(abs(g.y+.363)-2.178);
   float glint=1.-smoothstep(.176,.59,distanceToBeam);
   float ripple=smoothstep(.841,.962,fract(g.y/.726))*(1.-smoothstep(.33,4.84,distanceToBeam));
   float hit=mix(plankBeats.x,plankBeats.y,step(.0,g.y));
   c*=1.-.262*clapperFight;
   c+=vec3(.611,.372,.127)*hit*(.831*glint+.356*ripple)*(.72+.28*damp)*(1.-.61*clapperFight);
   c+=vec3(.048,.024,.005)*warm+vec3(.024,.049,.064)*cold;
 }`;
export function clapperWood(light){
 const m=light.material();
 m.uniforms.printGain={value:0};
 m.uniforms.plankBeats={value:new Vector2()};
 m.uniforms.clapperFight={value:0};
 pigments(m);soak();
 const key='if(wick.w>.001)';
 if(m.fragmentShader?.includes(key))
  m.fragmentShader='uniform vec2 plankBeats; uniform float clapperFight;\n'+m.fragmentShader.replace(key,satin+key);
 return m;
}

export function bridgeCrib(o,b){
 const {face,beam}=carpentry(b);
 const shoe=(i,j,wide=false)=>{
  const [x,y]=soundingBank[i],[x1,y1]=soundingBank[j];
  const d=hypot(x1-x,y1-y);
  const post=frame(x-o.x,0,y-o.y,Math.atan2(y1-y,x1-x));
  const ring=(u,reach)=>[[u,water-.47,-.07],[u,water+.164,-.122],[u,-.57,-.082],
   [u,-.24,-.18],[u,-.169,-reach],[u,.018,-reach],[u,.021,.073]].map(t=>post(...t));
  const l=ring(0,.072),r=ring(d,.072);
  const colour=['243436','284242','493626','3d2d24','805d3b','b18a5c'];
  for(let q=0;q<colour.length;q++)
    face([l[q],r[q],r[q+1],l[q+1]],colour[q]);
  if(!wide)return;
  // A through-tie emerges from the exposed cut, then bears on a
  // submerged stepped heel. No isolated pillars on the deck itself.
  const n=Math.max(2,Math.round(d/3));
  for(let k=0;k<n;k++){
   const u=(k+.45)*d/n;
   beam(post(u,-.136,.081),post(u,-.136,-.658),.487,.253,'774e33');
   beam(post(u,-.91,-.163),post(u,-.239,-.536),.322,.21,'503926');
   beam(post(u,water-.347,-.159),post(u,-.536,-.159),.74,.544,'374345');
   beam(post(u,-.139,-.542),post(u,-.139,-.64),.513,.269,'393c36');
  }
  beam(post(-.06,-.387,-.267),post(d+.071,-.387,-.267),.214,.274,'51311f');
 };
 for(const i of [3,4,5,6,7,11,12])shoe(i,i+1,i===5);
}

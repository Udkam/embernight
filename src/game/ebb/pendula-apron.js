import {carpentry,interp} from './festival-joinery.js';
import {crossings} from './delta.js';
import {galleryAxes} from './reed-gallery.js';
import {pigments,soak} from '../shore-pigment.js';

// The old room is convex. Its clipped last stones should stop precisely
// at the edge of the water and beneath the foot of the rising gallery.
function inside(points,rim){
 for(let i=0;i<rim.length&&points.length;i++){
  const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length];
  const side=([a,b])=>(u-x)*(b-z)-(v-z)*(a-x);
  const row=[];
  for(let j=0;j<points.length;j++){
   const p=points[j],q=points[(j+1)%points.length],a=side(p),b=side(q);
   if(a>=0)row.push(p);
   if(a*b<0)row.push(interp(p,q,a/(a-b)));
  }
  points=row;
 }
 return points;
}

// The tow scar is diagonal to the old dock foundations. Keep broad
// staggered stones on the same bedding beneath the fighting space and
// the head of the gallery. A chipped corner exposes stone dust, not void.
export function ferrySlipway(o,b){
 const {face}=carpentry(b);
 let seed=791;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const swatches=['746357','6c6358','766655','756458','74675a','796859','716056'];
 const bed=(pts,h,c,v=1)=>face(pts.map(([x,z])=>[x,h,z]),c,0,v);
 const route=galleryAxes(crossings.PendulaToBells.points);
 const step=(d,k)=>{const [x,,z]=route.at(d,k);return [x-o.x,z-o.y];};
 const skirt=[step(3.86,-2.34),step(6.819,-2.34),step(6.819,2.34),step(3.86,2.34)];
 for(const [rim,level] of [[o.edge,.035],[skirt,.038]])bed(rim,level,'4c4742');
 const heading=.296,c=Math.cos(heading),s=Math.sin(heading);
 const point=(u,v)=>[u*c-s*v,u*s+v*c];
 const corners=(a,z)=>[point(-20,a),point(20,z)];
 let y=-17.9,row=corners(y,y+.92);
 while(y<17.9){
  y+=1.087+rand()*1.168;
  const next=corners(y+.155*rand(),y+.76*rand());
  let left=[row[0],next[0]];
  for(let x=-17.82;x<22;x+=1.65+rand()*2.49){
   const right=[interp(...row,(20+x)/40),interp(...next,(20+x+.711*(rand()-.5))/40)];
   const pts=[left[0],right[0],right[1],left[1]];
   const stone=pts.flatMap((p,j)=>{
    const d=.012+.079*rand()**3;
    const k=interp(p,pts[(j+3)%4],d),z=interp(p,pts[(j+1)%4],d*.81);
    return [interp(k,pts[(j+2)%4],.006),interp(z,pts[(j+2)%4],.006)];
   });
   const colour=swatches[Math.floor(rand()*swatches.length)],strength=.886+.136*rand();
   // One continuous joint pattern on both sides of the pavement overlap.
   for(const [rim,height] of [[o.edge,.043],[skirt,.047]]){
    const cut=inside(stone,rim);
    if(cut.length>=3)bed(cut,height,colour,strength);
   }
   left=right;
  }
  row=next;
 }
}

const wash=`
 {
  vec2 q=world.xz-vec2(218.969,39.278);
  vec2 g=vec2(.956*q.x+.292*q.y,-.292*q.x+.956*q.y);
  float seep=grit(g*.49+.287*coarse);
  float rub=grit(g*vec2(.473,8.3)+.094*coarse);
  float fade=1.-smoothstep(.45,1.11,length((q-vec2(-.7,-.35))/vec2(13.6,12.47))+.11*(seep-.5));
  float bank=1.-smoothstep(.32,4.28,min(q.x+12.91,q.y+11.96)+1.4*(seep-.54));
  float inset=abs(g.y-5.743+.26*(seep-.5));
  float wear=(1.-smoothstep(.22,2.37,inset+.28*(rub-.5)))*(1.-smoothstep(2.6,6.54,q.x));
  float sunway=abs((q.x-.282*q.y)+1.32*seep);
  float sky=1.-smoothstep(.28,5.83,sunway);
  float gate=1.-smoothstep(.52,3.66,length((q-vec2(.37,-8.97))*vec2(.81,.52)));
  vec3 patina=(base+vec3(.02,.022,.018))*mix(vec3(.301,.357,.447),vec3(.817,.818,.804),fade*(.415+.585*h));
  patina*=vec3(.88,.84,.81)*(.836+.18*seep+.108*rub);
  patina*=mix(vec3(1.),vec3(.53,.679,.742),bank);
  patina+=vec3(.026,.05,.059)*(sky*.72+gate)*(.18+.82*h);
  patina+=vec3(.162,.083,.029)*wear*(.3+.7*h)*(.54+.5*rub);
  patina+=vec3(.016,.047,.062)*smoothstep(.617,.826,seep)*(.45+.55*rub)*(gate+bank);
  c=rubbed(.27*c+.73*patina,g,false,.891);
  c+=vec3(.063,.023,.004)*warm+vec3(.012,.052,.052)*cold;
  // Dovetail into the pump-house boards. Reveal the original tread in
  // the chipped ends, keeping all of the rising fish road on its sill.
  vec2 grain=vec2(.935*world.x+.354*world.z,.935*world.z-.354*world.x);
  float board=floor((grain.y+.026*seep)/.67);
  float ends=hash(vec2(board,3.71));
  float east=11.32-q.x-.169*q.y-.882*sin(.492*q.y)-1.12*ends;
  float south=11.48-q.y-.74*sin(.722*q.x)-1.186*ends;
  float elbow=13.69-.63*q.x-.926*q.y;
  float line=min(east,min(south,elbow))-.367*(seep-.5);
  float back=smoothstep(-5.16,-2.47,q.x);
  if(line<0.&&back>.99)discard;
  float cut=back*(1.-smoothstep(.106,3.28,line));
  vec3 oak=vec3(.087,.112,.144)*(.73+.144*ends+.312*rub);
  c=mix(c,rubbed(oak,grain,true,.63),cut);
 }`;

export function slipCoat(light){
 const m=light.material();
 m.uniforms.printGain={value:0};
 pigments(m);soak();
 const key='if(wick.w>.001)';
 if(m.fragmentShader?.includes(key))m.fragmentShader=m.fragmentShader.replace(key,wash+key);
 return m;
}

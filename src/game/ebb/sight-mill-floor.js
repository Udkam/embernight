import {BufferAttribute,Vector4} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {carpentry,interp,frame} from './festival-joinery.js';
import {thalweg} from './ink-channel.js';
import {warmRock,mica,veined} from './shale-glaze.js';
import {culvertStone} from './sight-inlet.js';
import {ebbEstuarySurface} from './depth.js';

const {abs,cos,sin,hypot,min,max,ceil}=Math;
const ease=u=>{const a=max(0,min(1,u));return a*a*(3-2*a);};

// The cut is measured from the playable stream, including the turn into
// the prism's side. On a dry visit the shallow channel is still in stone.
export function lensBed(o){
 const run=thalweg('Sight');
 return (x,y)=>{
  const p={x:x+o.x,y:y+o.y},t=run.find(p),q=run.pose(t);
  const away=hypot(p.x-q.x,p.y-q.y),at=t-run.landing;
  const spread=ease((at+3.42)/5.047);
  const width=.62+.151*ease((at+10.11)/6.68)+spread*(.321+.134*cos(1.49*at));
  const dx=x-4.021,dy=y+1.162;
  const beyond=.291*dx+.957*dy;
  const rim=max(away-width,beyond-.835);
  const shelf=.027+.012*ease((-x-6.17)/3.218);
  const h=-.041+(.041+shelf)*ease((rim+.133)/.296);
  return {x,y,h,rim,at};
 };
}

// The section heights are horizontal across the old walk. Only the
// floor of the cut gets denser faces; the dry shoulders remain broad.
function stoneSkin(b,o,sample){
 const {face}=carpentry(b);
 const cross=y=>{
  const hits=[];
  for(const [i,a]of o.edge.entries()){
   const c=o.edge[(i+1)%o.edge.length];
   if(y<min(a[1],c[1])||y>max(a[1],c[1]))continue;
   if(c[1]===a[1])hits.push(a[0],c[0]);
   else hits.push(a[0]+(c[0]-a[0])*(y-a[1])/(c[1]-a[1]));
  }
  const left=min(...hits),right=max(...hits);
  const row=Array.from({length:53},(_,i)=>{
   const u=i/52,x=left+(right-left)*(u+.036*sin(u*2*Math.PI));
   const q=sample(x,y);return [x,q.h,y];
  });
  return row;
 };
 const levels=[...new Set(o.edge.map(p=>p[1]))].sort((a,b)=>a-b);
 let prev=cross(levels[0]);
 for(let k=1;k<levels.length;k++){
  const a=levels[k-1],z=levels[k],n=ceil((z-a)/(a>=0?.921:.249));
  for(let i=1;i<=n;i++){
   const row=cross(i===n?z:a+(z-a)*i/n);
   for(let j=1;j<row.length;j++)face([prev[j-1],prev[j],row[j],row[j-1]],'6b594b');
   prev=row;
  }
 }
}

const grinding=`
 {
  vec2 p=world.xz-mill.xy;
  // A brickbat bed, ash and silt. Faces in the dry lane have been
  // dragged smooth in the same direction as the last leg of the cart.
  vec2 run=vec2(p.x+.0687*p.y,p.y-.0687*p.x+1.392);
  float streak=grit(run*vec2(.31,4.2));
  float bloom=grit(p*.428+.21*streak);
  float powder=grit(p*vec2(3.88,7.23)+.63*streak);
  float sloppy=(streak-.5)*.083+.021*(powder-.5);
  float advance=run.y+.178*sin(.441*run.x)-.059*p.x;
  float tier=floor(advance*.885);
  vec2 grain=vec2(run.x*.49+.317*tier+.157*grit(vec2(tier,.51)),advance*.885);
  vec2 seam=abs(fract(grain+.197*sloppy)-.5);
  float stratum=grit(floor(grain)+.21);
  float edge=min((.5-seam.x)*2.029,(.5-seam.y)*1.14);
  float stoneDust=mix(.17,dot(texture2D(micaBank,abs(fract(p/vec2(31.6,22.78))-.5)*1.92+.02).rgb,vec3(.24,.57,.19)),hasBank);
  float shadow=1.-smoothstep(.004,.029,edge);
  float chill=smoothstep(6.378,12.648,length(p)+2.48*(bloom-.5));
  vec3 earth=mix(vec3(.185,.171,.157),vec3(.371,.315,.243),.593*stratum+.31*bloom+.096*powder);
  vec3 blue=mix(vec3(.108,.139,.156),vec3(.211,.257,.243),.393*streak+.526*bloom);
  float worn=exp(-.076*abs(run.x-8.74)-.331*abs(run.y+.234));
  vec3 slab=mix(earth,blue,.219+.61*chill+.242*bloom-.44*worn);
  slab+=vec3(.101,.091,.068)*worn*(.159+.71*powder);
  slab*=.863+.32*streak-.327*shadow;
  slab+=vec3(.072,.061,.043)*exp(-76.*abs(edge-.039))*powder;
  // Two ruts fan out and die where a tray would be lifted off the cart.
  float wheel=abs(abs(run.y+.21*sin(.53*run.x))-.621-.101*streak);
  float queue=smoothstep(2.67,8.926,run.x-1.09*bloom);
  slab*=1.-.417*queue*(.41+.59*streak)*exp(-5.34*wheel);
  slab+=vec3(.098,.076,.041)*queue*exp(-12.*abs(wheel-.177))*stratum;
  float copper=length(p-vec2(-6.,4.));
  float upper=length(p-vec2(6.,-4.));
  float socket=min(copper,upper);
  float swept=min(abs(copper-2.182),abs(upper-1.977));
  slab=mix(slab,vec3(.164,.21,.184),.43*exp(-.556*socket)*streak);
  slab+=vec3(.139,.09,.044)*exp(-7.2*swept)*smoothstep(.516,.893,streak);
  slab*=.49+.51*smoothstep(.417,1.377,socket+.126*(powder-.417));
  float rim=grindingBed.x+sloppy;
  float wet=1.-smoothstep(-.102,.12,rim);
  vec3 slit=mix(vec3(.104,.131,.137),vec3(.223,.24,.205),.682*bloom+.341*streak);
  float burr=grit(vec2(grindingBed.y*.831,rim*7.19));
  float files=grit(vec2(grindingBed.y*.419,31.47*rim)+.342*powder);
  float scrap=grit(vec2(.529*grindingBed.y,3.612*rim)+.147*streak);
  slit+=.047*powder+.124*exp(-5.*abs(rim+.172))*burr;
  slit+=vec3(.091,.132,.126)*pow(files,2.)*smoothstep(.129,.679,scrap);
  float inlet=1.-smoothstep(-4.736,-.836,grindingBed.y+.469*scrap);
  slit=mix(slit,vec3(.082,.169,.218)+.043*burr,.944*inlet);
  slab=mix(slab,vec3(.182,.209,.181)+.081*streak,.59*inlet);
  slab=mix(slab,slit,wet);
  slab*=1.-.64*exp(-24.67*abs(rim-.001));
  slab+=vec3(.207,.177,.128)*exp(-28.17*abs(rim-.086))*(.349+.713*powder);
  float crust=exp(-3.52*abs(rim-.264))*(.246+.754*sloppy+scrap);
  slab+=vec3(.193,.183,.147)*crust*smoothstep(.217,.786,powder)*(.61+.731*burr);
  vec2 r=p-vec2(4.021,-1.162);
  vec2 grate=vec2(.957*r.x-.291*r.y,.291*r.x+.957*r.y);
  float sieve=max(abs(grate.x)-.713,abs(grate.y-.384)-.289);
  slab*=.41+.59*smoothstep(-.047,.171,sieve);
  float trail=abs(grate.y+.279*sin(grate.x*1.124)-.093*grate.x*grate.x);
  float gritfield=exp(-1.43*trail-.228*abs(grate.x-2.147));
  slab+=vec3(.219,.176,.116)*gritfield*(.329+.678*streak)*smoothstep(.286,.75,powder);
  float close=length((p-vec2(-8.93,-1.82))*vec2(.856,1.009));
  slab*=.62+.38*smoothstep(.38,1.226,close);
  vec3 bronze=vec3(.288,.114,.036);
  float spot=exp(-.768*length((p-vec2(3.64,-10.918))*vec2(.407,.769)));
  float lit=exp(-1.836*max(0.,close-.52));
  slab+=bronze*spot*(.793+.184*powder);
  slab+=bronze*lit*mill.w;
  slab+=bronze*warm*.714;
  float work=1.-.281*mill.z;
  slab*=work*(.72+.28*h)*(.69+.43*k)*(.787+.981*stoneDust);
  c=slab;
 }
`;

export function sightFloor(o,batch,light){
 const slab=batch(),sample=lensBed(o);
 stoneSkin(slab,o,sample);
 const mat=light.material(),floor=slab.bake(mat);
 warmRock();Object.assign(mat.uniforms,{micaBank:mica,hasBank:veined,printGain:{value:0}});
 floor.name='SightMillFloor';floor.layers.set(paintOnlyLayer);
 const pos=floor.geometry.attributes.position;
 const vals=new Float32Array(2*pos.count);
 for(let i=0;i<pos.count;i++){
  const q=sample(pos.getX(i),pos.getZ(i));
  vals[i*2]=q.rim;vals[i*2+1]=q.at;
 }
 floor.geometry.setAttribute('millCut',new BufferAttribute(vals,2));
 const mill=new Vector4(o.x,o.y,0,0);
 mat.uniforms.mill={value:mill};
 if(mat.vertexShader&&mat.fragmentShader){
  mat.vertexShader='attribute vec2 millCut; varying vec2 grindingBed;\n'+
   mat.vertexShader.replace('world = q.xyz;','world = q.xyz;grindingBed=millCut;');
  mat.fragmentShader='uniform sampler2D micaBank;uniform float hasBank;uniform vec4 mill; varying vec2 grindingBed;\n'+
   mat.fragmentShader.replace('if(wick.w>.001)',grinding+'if(wick.w>.001)');
 }
 return {floor,mill};
}

// The mill race disappears into a stone-recessed copper strainer. The
// openings reveal the bed below, and the ink nose still crosses over it.
export function sinkSlots(b){
 const {beam,face}=carpentry(b),at=frame(4.021,0,-1.162,-.295);
 const edge=(u,k)=>at(u,.018,k<0?.061:.696);
 for(const k of [-1,1]){
  beam(edge(-.839,k),edge(.839,k),.132,.045,'8a6242');
  beam(edge(.828*k,-1),edge(.828*k,1),.118,.043,'6b462b');
  const a=k*.763,d=k*.889;
  face([at(a,.038,.049),at(d,.038,.049),at(d,.038,.211),at(a,.038,.211)],'b38853');
 }
 for(let i=-4;i<=4;i++){
  const u=i*.165;
  beam(at(u-.084,.018,.081),at(u+.084,.012,.677),.081,.036,i%3?'725336':'95683b');
 }
}

// A fractured wall retains the deeper pan.
// Three irregular terraces fall into the tidal water, well below a boot.
export function grindShore(b,o){
 const {face}=carpentry(b),rim=[];
 for(const [i,a]of o.edge.entries()){
  const end=o.edge[(i+1)%o.edge.length],n=ceil(hypot(end[0]-a[0],end[1]-a[1])/.691);
  for(let j=0;j<n;j++){
   const [x,y]=interp(a,end,j/n),r=hypot(x,y),t=rim.length;
   const east=ease((x-1.671)/7.712),apron=ease((y-2.83)/5.764);
   const d=.266*cos(.427*t)+.327*sin(.847*t)+.186*cos(3.014*t);
   const w=1.320+d*.694+east*1.81+apron*(2.741+1.217*sin(.66*x));
   const at=(u,h)=>[x+u*x/r,h,y+u*y/r];
   rim.push([at(-.328,-.094),at(.02,-.082),at(.132+.088*d,-.291-.056*d),
    at(.631+.26*d,-.417+.218*d),at(.787+.262*w,-.697+.233*d),
    at(.362+.66*w,-.92+.149*d),at(w+.142,ebbEstuarySurface-.047),at(1.244*w+.27,-1.894)]);
  }
 }
 for(const [i,p]of rim.entries()){
  const q=rim[(i+1)%rim.length];
  for(const [k,c]of ['453e37','615344','766149','594c39','4c453b','3d4541','2d3833'].entries()){
   face([p[k],p[k+1],q[k+1],q[k]],c,0,.839+.134*sin(.578*i+k*.38));
  }
 }
}

// The stone carrier rolls directly from Dust to the large blank. Both
// spokes of the elbow share the same bevel and the same two worn grooves.
export function mountGlassTow(link,batch,light){
 const [left,bend,right]=link.points;
 const section=(p,q)=>{
  const n=hypot(q[0]-p[0],q[1]-p[1]);
  return {dx:(q[0]-p[0])/n,dy:(q[1]-p[1])/n,n};
 };
 const a=section(left,bend),z=section(bend,right),w=link.width*.5;
 const den=1+a.dx*z.dx+a.dy*z.dy,mitre=[-(a.dy+z.dy)/den,(a.dx+z.dx)/den];
 const slab=batch(),{face}=carpentry(slab);
 const cross=t=>{
  const rail=t<=a.n?a:z,dist=t<=a.n?t:t-a.n,p=t<=a.n?left:bend;
  const k=ease(1-abs(t-a.n)/2.926);
  const x=p[0]+rail.dx*dist,y=p[1]+rail.dy*dist;
  const nx=-(1-k)*rail.dy+k*mitre[0],ny=(1-k)*rail.dx+k*mitre[1];
  const run=ease((t-2.92)/4.28)*ease((a.n+z.n-t-1.02)/4.56);
  const level=-.086+.098*run;
  return (s,h)=>[x+nx*s,h+level,y+ny*s];
 };
 const lengths=[0,a.n,z.n],steps=[];
 for(const i of [1,2]){
  const n=ceil(lengths[i]/.716);
  for(let k=0;k<n;k++)steps.push(lengths[i-1]+lengths[i]*k/n);
 }
 steps.push(a.n+z.n);
 for(const sign of [-1,1]){
  let previous;
  for(const [j,t]of steps.entries()){
   const at=cross(t),drift=.147*sin(.49*t)+.061*cos(.87*t);
   const wear=.653*sign+drift;
   const open=sign>0?ease(1-abs(t-a.n)/9.42):ease((t-4.238)/5.128);
   const bank=.88+open*(1.886+.479*sin(.82*t+sign));
   const row=[at(0,0),at(wear-.251*sign,.004),at(wear-.117*sign,-.018),at(wear+.083*sign,-.026),
    at(wear+.176*sign,.002),at(wear+.329*sign,.004),at(w*sign,0),at((w+.127)*sign,-.247),
    at((w+.487+.069*cos(1.644*t))*sign,-.564),at((w+bank)*sign,-1.134),at((w+bank+.431)*sign,-1.688)];
   if(previous){
    const tones=['615340','776346','504131','362d29','5d4732','82684c','655443','594535','423936','353b36'];
    for(const [u,c]of tones.entries()){
     const shade=(u===3?.692:.813)+.247*cos(.796*t+u*.26+sign)+.093*sin(.771*j);
     face([previous[u],row[u],row[u+1],previous[u+1]],c,0,shade);
    }
    if(j%4===1){
     const x=5;
     face([row[x],row[6],interp(previous[6],row[6],.943),interp(previous[x],row[x],.924)]
      .map(([x,h,y])=>[x,h+.004,y]),'3f342b');
    }
   }
   previous=row;
  }
 }
 const stone=culvertStone(light);
 if(stone.fragmentShader)stone.fragmentShader=stone.fragmentShader.replace('if(wick.w>.001)',`
 {
   float grey=dot(c,vec3(.277,.559,.164));
   float wet=smoothstep(-.769,-.051,world.y);
   vec3 dust=vec3(1.063,.927,.811)*grey;
   vec3 coast=vec3(.694,.859,1.139)*grey;
   float cool=smoothstep(269.,276.72,world.x+.61*coarse);
   c=mix(c,mix(dust,coast,cool),.874*wet);
 }
 if(wick.w>.001)`);
 const mesh=slab.bake(stone);mesh.name='CopperHaul';
 return mesh;
}

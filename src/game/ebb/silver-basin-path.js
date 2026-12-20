import {BufferAttribute} from '../../vendor/three.min.js';
import {areas,clamp} from '../land.js';
import {gradeProfile} from './graded-path.js';
import {measureSteps} from './sky-causeway.js';
import {mica,veined,warmRock} from './shale-glaze.js';

const {sin,cos,min,hypot}=Math;
const margin=(o,x,y)=>{
 let gap=Infinity;
 for(const q of o.bounds)gap=min(gap,(x-q.x)*q.nx+(y-q.y)*q.ny);
 return gap;
};

// The flat bank has priority until the player's centre is a boot radius
// from its edge. The old survey continues several metres under both floors.
// Keep a narrow tongue there, not a pale cap on top of either courtyard.
export function silverTread(o,x,y){
 const q=gradeProfile(o,x,y),west=margin(areas.Arcade,x,y),east=margin(areas.Moonpool,x,y);
 const edge=min(q.edge,.466-west,.131-east);
 const sink=clamp((west-.321)/.143)+clamp((east-.036)/.094);
 const top=q.floor+.014-(q.floor+.028)*sink;
 return {edge,top,grade:q.floor,rim:q.edge};
}

// The ridge thins above an undercut bed of darker rock. Its wet lip
// is always below the measured shoulder. No decorative rails across it.
function ledge(b,o){
 const [x,y]=o.points[0],[u,v]=o.points.at(-1),n=hypot(u-x,v-y),dx=(u-x)/n,dy=(v-y)/n;
 const edge=(t,k)=>[x+dx*t-dy*k,y+dy*t+dx*k];
 for(const side of [-1,1]){
  let last;
  for(let i=0;i<=61;i++){
   const t=3.99+i*.247;
   let lo=2,hi=5;
   for(let j=0;j<10;j++){
    const d=(lo+hi)*.5;
    if(gradeProfile(o,...edge(t,side*d)).edge>0)lo=d;else hi=d;
   }
   const [a,z]=edge(t,side*lo),h=gradeProfile(o,a,z).floor;
   const m=clamp(1-((t-11.7)/6.8)**2),r=(.65+.31*sin(.95*t+side)+.17*cos(3.72*t))*m;
   const at=(k,height)=>{const [x,y]=edge(t,side*(lo+k));return [x,height,y];};
   const row=[at(-.13,h-.14),at(.18*r,h-.28),at(.64*r,h-.39-r*.23),
    at(.71*r,h-.57-r*.23),at(.32*r,-.71),at(1.24*r,-1.49)];
   if(last)for(let j=1;j<row.length;j++){
    const face=[last[j-1],row[j-1],row[j],last[j]];
    b.facet(side===1?face:face.reverse(),'454641',true,0,.82);
   }
   last=row;
  }
 }
}

// Signed support on this essentially straight ridge changes rapidly
// through the two rolled shoulders, but very little across its width.
// Survey cross-sections rather than tessellating a rectangular bounding box.
export function buildSilverCrest(b,way){
 const o=way.observatory,[x,y]=o.points[0],[u,v]=o.points.at(-1),n=hypot(u-x,v-y),dx=(u-x)/n,dy=(v-y)/n;
 const at=(t,w)=>[x+dx*t-dy*w,y+dy*t+dx*w];
 const trim=(face,bank,limit)=>{
  const distance=([x,y])=>limit-margin(bank,x,y);
  const out=[];
  for(let i=0;i<face.length;i++){
   const a=face[i],z=face[(i+1)%face.length],p=distance(a),q=distance(z);
   if(p>=0)out.push(a);
   if((p<0)!==(q<0))out.push([a[0]+(z[0]-a[0])*p/(p-q),a[1]+(z[1]-a[1])*p/(p-q)]);
  }
  return out;
 };
 const level=([x,y])=>{
  const q=silverTread(o,x,y),bevel=clamp(1-q.rim/.264);
  return [x,q.top-.067*bevel*bevel,y];
 };
 const strip=(a,z)=>{
  const toe=p=>[p[0],p[1]-3.23,p[2]];
  b.facet([a,z,toe(z),toe(a)],'363239',false,0,.82);
 };
 let last;
 for(let i=0;i<=106;i++){
  const t=3.15+.158*i,width=gradeProfile(o,...at(t,0)).edge;
  const side=k=>{
   let w=width;
   for(let j=0;j<3;j++)w+=gradeProfile(o,...at(t,k*w)).edge;
   return [w,w-.107,w-.271,(w+1.14)*.5,1.14,.57].map(d=>at(t,k*d));
  };
  const row=[...side(-1),at(t,0),...side(1).reverse()];
  if(last)for(let k=1;k<row.length;k++){
   let face=trim([last[k-1],row[k-1],row[k],last[k]],areas.Arcade,.466);
   face=trim(face,areas.Moonpool,.131);
   if(face.length<3)continue;
   const points=face.map(level);
   b.facet(points,'514e53',true,0,.94);
   for(let j=0;j<points.length;j++){
    const a=points[j],z=points[(j+1)%points.length];
    if([a,z].every(([x,,y])=>silverTread(o,x,y).edge<.004))strip(a,z);
   }
  }
  last=row;
 }
 ledge(b,o);
}

const finish=`
 {
  vec2 uv=vec2(moonStep.x,moonStep.y);
  float across=abs(uv.y),rim=moonStep.z;
  float scarp=grit(uv*vec2(.53,1.65));
  float dust=grit(uv*vec2(2.18,8.69)+.74*scarp);
  vec3 sampleStone=texture2D(moonMica,fract(world.xz/vec2(29.,22.))).rgb;
  vec3 ore=mix(vec3(.126,.14,.143),sampleStone,moonVein);
  float rub=smoothstep(.13,.79,scarp+.2*dust);
  float top=smoothstep(.76,.92,abs(n.y))*smoothstep(.01,.231,rim);
  float brush=abs(uv.y+.052*(scarp-.5));
  float trace=(1.-smoothstep(.026,.078,abs(brush-1.24)))*rub;
  float crown=smoothstep(.148,.965,world.y);
  float worn=(1.-smoothstep(.73,1.69,across))*(.62+.38*dust);
  float joint=abs(fract(uv.x*.297+.033*scarp+.003*dust)-.5);
  vec3 bed=ore*vec3(.663,.611,.583)+vec3(.137,.137,.171);
  bed*=.686+.244*scarp+.156*dust;
  bed+=vec3(.054,.047,.042)*crown+vec3(.056,.032,.009)*worn;
  bed+=vec3(.196,.141,.049)*trace;
  bed*=1.-.213*(1.-smoothstep(.002,.014,joint))*(1.-worn);
  vec3 side=vec3(.061,.076,.102)+ore*vec3(.451,.418,.421)*(.51+.83*rub);
  side+=vec3(.136,.091,.047)*smoothstep(-.25,.84,world.y)*(.59+.41*scarp);
  side+=vec3(.134,.159,.161)*exp(-11.*abs(world.y+1.21+.055*scarp))*(.52+.48*dust);
  vec3 wet=mix(side,bed,top);
  wet+=vec3(.085,.075,.058)*(1.-smoothstep(.011,.049,abs(rim-.214)))*rub;
  // Preserve the original survey engraving without bleaching the tread.
  wet=mix(wet,vec3(.439,.379,.278)*(.875+.125*dust),smoothstep(.34,.51,paint.r));
  c=wet*(.679+.321*h)+vec3(.246,.117,.032)*warm+vec3(.032,.098,.163)*cold;
 }
`;

export function silverCrestMesh(b,m,way){
 const mesh=b.bake(m);
 mesh.name='MoonMeridianTread';
 if(!m.fragmentShader?.includes('if(wick.w>.001)'))return mesh;
 warmRock();
 const pos=mesh.geometry.attributes.position,attr=new Float32Array(3*pos.count);
 const measure=measureSteps(way.observatory);
 for(let i=0;i<pos.count;i++)measure(pos.getX(i),pos.getZ(i),attr,i*3);
 mesh.geometry.setAttribute('silverSurvey',new BufferAttribute(attr,3));
 Object.assign(m.uniforms,{printGain:{value:0},moonMica:mica,moonVein:veined});
 m.vertexShader='attribute vec3 silverSurvey; varying vec3 moonStep;\n'+
  m.vertexShader.replace('world = q.xyz;','world=q.xyz;moonStep=silverSurvey;');
 m.fragmentShader='varying vec3 moonStep; uniform sampler2D moonMica; uniform float moonVein;\n'+
  m.fragmentShader.replace('if(wick.w>.001)',finish+'if(wick.w>.001)');
 return mesh;
}

import {carpentry} from './festival-joinery.js';

// The origin is the intersection with the OLD shore, not the first
// point on the new road. Both sides use the same tangent and pigment.
const gates={
 DyeFlat:[
  [237.45,-86.24,.667,.745,1.81],
  [274.49,-86.80,-.089,.996,1.86]
 ],
 WindField:[
  [212.55,-126.40,-.984,.178,2.13],
  [222.80,-137.30,.184,-.983,2.21]
 ]
};
const {sin,cos,min,max}=Math;

// A shared feathered wash straddles each mouth. It runs from the old
// island onto the new slope, with the darker side of the rill towards
// the water. The interior of the court retains its own ink and lighting.
export function fieldJoinSurface(material,id,stone=false){
 const source=material.fragmentShader;
 if(!source?.includes('#define SPRING_GROUND'))return material;
 const high=id==='Petals'||id==='WindField';
 const [a,b]=gates[high?'WindField':'DyeFlat'];
 const coords=row=>'vec4('+row.slice(0,4).join(',')+')';
 const where=id==='Mayfly'?coords(a):id==='Dewfall'?coords(b):
  'world.x<'+(high?'217.6':'256.1')+'?'+coords(a)+':'+coords(b);
 material.fragmentShader=source.replace('// SUN_AFTER_VALE',`
  {
   vec4 landingAxis=${where};
   vec2 delta=world.xz-landingAxis.xy;
   vec2 run=vec2(dot(delta,landingAxis.zw),dot(delta,vec2(-landingAxis.w,landingAxis.z)));
   if(abs(run.y)<5.3&&run.x> -5.2&&run.x<8.6&&n.y>.29){
    float drift=grit(vec2(.363*run.x,.823*run.y))-.5;
    float clay=grit(vec2(.94*run.x,2.81*run.y)+drift*.75)-.5;
    float along=run.x+1.23*drift+.59*clay;
    float bend=run.y+.43*sin(.88*run.x+.7)+.51*drift+.17*clay;
    float heel=abs(bend+.08)+.23*scuff;
    float reach=smoothstep(-4.8,-1.24,along)*(1.-smoothstep(1.4,7.91,along));
    float shore=(1.-smoothstep(2.34,4.3,heel))*reach*smoothstep(.29,.79,n.y);
    float groove=abs(bend+.83+.48*sin(.46*run.x)+.18*coarse);
    float damp=(1.-smoothstep(.037,.55,groove))*(.45+.49*scuff);
    float walked=1.-smoothstep(.26,1.97,heel+.38*clay);
    float tuft=smoothstep(.29,.83,scuff+.43*drift+.31*clay-.53*walked);
    vec3 loam=mix(vec3(.132,.119,.096),vec3(.321,.236,.144),
                   clamp(.27+.58*walked+.37*clay+.42*drift,0.,1.));
    loam=mix(loam,${high?'vec3(.177,.146,.178)':'vec3(.072,.151,.142)'},.71*damp);
    loam=mix(loam,vec3(.092,.146,.092),.76*tuft);
    loam*=.74+.26*h+.13*(coarse-.5)+.26*(fine-.5)+.28*clay;
    float flint=smoothstep(.61,.88,fine+.37*clay);
    loam+=vec3(.076,.062,.035)*flint*(1.-smoothstep(.04,.39,abs(groove-.31)));
    c=mix(c,loam,${stone?'shore*(.67+.23*clay)':'shore'});
   }
  }
  // SUN_AFTER_VALE`);
 return material;
}

function site(field,[x,z,dx,dz]){
 return (t,u,h)=>{
  const a=x+t*dx-u*dz,b=z+t*dz+u*dx,q=field.sample(a,b);
  // Tuck the end of a raised facet below the shoulder before the cliff.
  return [a,q.floor+min(h,max(-.087,.53*q.edge-.029)),b];
 };
}

// Where the fields meet a level island the two meshes overlap, 16–18 mm
// apart. The actual earth rises across the lip and runs back into both
// beds. Its ends are buried rather than laid on the plane as decals.
export function buildFieldAprons(b,field){
 const {face}=carpentry(b);
 for(const gate of gates[field.id]){
  const at=site(field,gate);
  let last;
  for(let i=0;i<=16;i++){
   const u=gate[4]*(i/8-1),phase=gate[0]+2.74*u;
   const skew=.24*sin(phase)+.12*cos(2.98*phase);
   const crown=.021+.005*sin(phase*1.9);
   const row=[at(-1.84+skew,u,-.059),at(-1.05+skew*.72,u,crown-.006),
    at(-.37+skew*.36,u,crown),at(.41+skew*.46,u,crown+.003),
    at(.95+skew*.53,u,crown-.01),at(1.68+skew,u,-.058)];
   if(last)for(let j=1;j<row.length;j++)
    face([last[j-1],last[j],row[j],row[j-1]],'65523d');
   last=row;
  }
 }
}

// Broken lenses of stone flank a worn hollow. The long axis follows
// the flow on the flats and cuts across the grain at the mountain gate.
// Each outcrop has one root and two uneven, partly buried shelves.
const beach=[
 [-1.76,-1.44,.92,.285,-.51],[-1.08,-1.49,.47,.225,-.65],
 [.99,-1.53,.31,.206,.34],[1.48,-1.61,.44,.21,.19],
 [4.43,-1.24,.77,.265,-.2],[-.52,1.37,.77,.33,.56],
 [-.14,1.27,.52,.19,.42],[.36,1.63,.45,.22,.23]
];
const hill=[
 [-1.37,-1.56,.82,.31,-.58],[-.88,-1.28,.51,.22,-.64],
 [.28,-1.34,.89,.34,-.91],[.79,-1.17,.54,.21,-.79],
 [2.53,-1.27,.87,.38,-.81],[3.38,-1.5,.69,.19,-.97],
 [-.52,1.31,.94,.36,-.62],[-.07,1.57,.64,.31,-.48],
 [1.48,1.32,.61,.34,-.85],[1.97,1.55,.52,.27,-.54],
 [4.12,1.4,.72,.35,-.57]
];
export function buildFieldJoins(b,field){
 const {face}=carpentry(b),high=field.id==='WindField';
 const colours=high?['4b4445','665553','675950','4e4246']:['3f443a','565242','645340','4f493e'];
 for(const [side,gate] of gates[field.id].entries()){
  const at=site(field,gate),mirror=side?1:-1;
  for(const [k,[t,u,length,width,angle]] of (high?hill:beach).entries()){
   const dx=cos(angle),dz=sin(angle),seed=gate[1]+k*3.26;
   let last;
   for(const r of [-1,-.8,-.49,-.11,.27,.65,.91,1]){
    const s=length*r,phase=seed+r*5.63;
    const w=width*(1-.79*r*r)*(.91+.18*cos(phase)+.087*sin(phase*2.6));
    const h=.034-.078*r**4+.008*sin(phase);
    const pt=(v,y)=>at(t+dx*s-dz*v*w,mirror*(u+dz*s+dx*v*w),y);
    const row=[pt(-1.1,-.069),pt(-.77,h-.014),pt(-.11+.29*cos(phase),h),
     pt(.66+.17*sin(phase),h-.009),pt(1.04,-.083)];
    if(last)for(let i=0;i<4;i++)
     face([last[i],row[i],row[i+1],last[i+1]],colours[i],0,.86+.13*cos(seed+i*.73));
    last=row;
   }
  }
 }
}

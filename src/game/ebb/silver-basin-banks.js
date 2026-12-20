import {Vector4} from '../../vendor/three.min.js';
import {creeks,islands} from './delta.js';
import {ebbEstuarySurface as sea} from './depth.js';
import {shoreProps} from './banks.js';
import {stain,interp} from './festival-joinery.js';
import {mica,veined,warmRock} from './shale-glaze.js';

const {sin,cos,hypot,min,max,abs,exp,ceil}=Math;
const unit=x=>min(1,max(0,x)),smooth=x=>{const a=unit(x);return a*a*(3-2*a);};

// Hold the slopes below the original travel envelopes, including the
// widened meridian shoulder. Near the two other rooms the bed sinks under
// the waterline while still outside their old arena margins.
function walkClearance(o){
 const legs=creeks[o.id].flatMap(({path})=>{
  const {points,width}=path;
  return points.slice(1).map(([x,y],i)=>{
   const [a,b]=points[i],d=hypot(x-a,y-b);
   return {x:a-o.x,y:b-o.y,n:d,c:(x-a)/d,s:(y-b)/d,r:path.observatory?4.04:width*.5};
  });
 });
 return (x,z)=>{
  let near=Infinity;
  for(const a of legs){
   const dx=x-a.x,dz=z-a.y,t=min(a.n,max(0,dx*a.c+dz*a.s));
   near=min(near,hypot(dx-t*a.c,dz-t*a.s)-a.r);
  }
  return near;
 };
}

// A continuous cut through the bluff. Near the viewer the runnel separates
// the rim from the bank. Surfaces farther out are a steep escarpment or
// are visibly waterlogged. No level ledges are added outside the survey.
function moraine(o,b){
 const clear=walkClearance(o);
 const north=(x,z)=>smooth((-z-6.8)/4.3);
 function sample(u,v,d){
  const n=hypot(u,v),damp=north(u,v),up=smooth((d-.48)/5);
  const rough=.36*cos(u*.871+v*.38+d*.14)+.41*sin(v*1.123+d*.69)+.138*cos(3.421*u);
  const fan=1+(.121*rough+.093*cos(u*.243+v*.544))*up;
  const x=u+(u/n*d*fan-.113*d*damp);
  const z=v+(v/n*d*fan);
  const dist=clear(x,z);
  let y;
  if(d<=.34)y=-.085-.69*d+.083*rough;
  else{
   // The nearer shelf remains lower than the crank spindle.
   // Keep the wash below the walk but above the water. A dip all the
   // way to the tide here would cut a second moat around the entire pool.
   const hollow=-.516-.216*exp(-((d-2.08)**2)*1.471);
   const near=hollow+.123*rough+.133*cos(.49*x-.339*z);
   const plaster=near+(.368+.333*rough)*exp(-((d-4.9)**2)*.18);
   const cut=sin(x*.968-z*.476)+.583*cos(x*1.381-z*.547)+.235*cos(x*3.19);
   const height=2.63+4.36*exp(-((x+9.083)**2)*.021)+3.28*exp(-((x-4.04)**2)*.037);
   const flank=smooth((-z-14.63)/7.416)*(height+1.231*cut+1.112*rough);
   const spur=exp(-((x+9.3-.317*(z+14.16))**2)*.071);
   const shoulder=-.183+.295*rough+.237*cos(x*.629+z*.73)+
    spur*smooth((-z-10.75+.31*cut)/4.14)*(2.227+.438*cut);
   y=(1-damp)*plaster+damp*(shoulder+flank);
   y-=.247*max(0,d-10)*(1-damp);
   // The broken rim slid into the eastern cove. Keep the water open
   // to the estuary behind it rather than cutting a round blue patch.
   const inlet=hypot((x-7.7)/5.37,(z+15.071+.214*(x-6.2))/4.163)+.082*cut;
   const channel=smooth((x-7.49)/3.38)*smooth((3.607-abs(z+16.4+.437*cut))/2.126);
   const flood=max(1-smooth((inlet-.568)/.731),channel);
   y+=flood*(sea-.738-y);
   // Keep the entire vertical casting and both sloping braces free.
   // The bluff rises behind them, never through the burnished rim.
   const back=hypot((x+2.29)/7.651,(z+14.24)/4.497);
   const slope=smooth((back-.987+.071*rough+.049*cut)/.687);
   const bed=-.429+.139*rough;
   y-=max(0,y-bed)*(1-slope);
   // Leave the south cut below the eye from the Dust bridge and taper
   // before the adjacent playable shelves to the north and east.
   const coast=smooth((z+9.4)/5.9);
   // The mill in Sight empties between these two banks. Open the full
   // mouth to the south, including the long facets beside the cascade.
   const outfall=17.37-z+max(0,abs(x+12.11)-3.98)*1.82+.24*rough;
   const rim=min(16.35-x+5.044*coast,x+23.4,z+29.8,18.41-z+4.3*smooth((5-x)/7),outfall);
   y=-1.947+(y+1.947)*smooth((rim+.87)/3.16);
  }
  y=min(y,-.51+max(0,dist-.53)*.647);
  return [x,y,z];
 }
 const depths=[-.08,.34,.832,1.318,1.72,2.11,2.681,3.39,4.184,5.328,6.45,7.477,8.48,9.671,
  10.84,12.074,13.45,14.743,16.21,18.666,21.973,25.87];
 for(let i=0;i<o.edge.length;i++){
  const p=o.edge[i],q=o.edge[(i+1)%o.edge.length],steps=ceil(hypot(p[0]-q[0],p[1]-q[1])/.496);
  let prev;
  for(let n=0;n<=steps;n++){
   const [x,z]=interp(p,q,n/steps),row=depths.map(t=>sample(x,z,t));
   if(prev)for(let k=1;k<row.length;k++){
    const v=[prev[k-1],row[k-1],row[k],prev[k]];
    if(v.every(a=>a[1]<sea-.046))continue;
    b.facet(v,'46433e',true,0,.89);
   }
   prev=row;
  }
 }
}

// Where the opposite shop meets the inlet, wash the two exposed sides
// of its existing foundation. Its survey, boat, floor and doors stay put.
function quayToe(o,b){
 const neighbour=islands.Blotter,q=shoreProps(neighbour).find(t=>t.type==='PaperQuay');
 if(!q)return;
 const x=q.cx+neighbour.x-o.x,z=q.cy+neighbour.y-o.y,last=2*q.thick+.54;
 const at=(t,r,h)=>[x+t*q.ny+r*q.nx,h,z-t*q.nx+r*q.ny];
 let prev;
 const sample=(u,v,phase)=>{
  const noise=cos(6.328*phase)+.38*sin(4.439*phase);
  const d=.742+.26*noise,s=.143+.072*noise;
  const point=(w,h)=>at(q.span-u+(u===0?w:0),last-v+(v===0?w:0),h);
  const row=[point(-.321,-.229),point(s,-.153+.067*noise),point(.469*d,-.32+s*.53),
   point(.915*d,-.667+.132*noise),point(1.261*d,sea+.139+.071*noise),point(1.617*d,sea-.796)];
  if(prev)for(let i=1;i<row.length;i++)b.facet([prev[i-1],row[i-1],row[i],prev[i]],'46433e',true);
  prev=row;
 };
 for(let k=20;k>=0;k--)sample(2*q.span*k/20,0,-.472*k);
 for(let k=1;k<=13;k++)sample(0,(last-.384)*k/13,.405*k);
}

const bankFinish=`
 {
  vec2 q=world.xz-poolQuarry.xy;
  float face=world.y;
  vec2 vein=vec2(q.x*.79+q.y*.376,face*.826-q.y*.611);
  float grey=grit(vein*vec2(.214,.407));
  float dust=grit(vein*vec2(.978,3.571)+grey*.641);
  float layer=grit(vec2(vein.y*3.273,vein.x*.642)+dust*.462);
  float fleck=grit(vein*vec2(4.66,8.57));
  vec3 stone=mix(vec3(.127,.132,.135),texture2D(silverStone,fract(vein/vec2(23.,15.))).rgb,silverHas);
  float lightFace=.52+.35*max(0.,dot(n,normalize(vec3(-.61,.42,.68))))+.13*dust;
  vec3 ink=stone*vec3(.779,.79,.923)+vec3(.092,.121,.148);
  vec3 ochre=stone*vec3(1.17,.864,.568)+vec3(.163,.103,.071);
  vec3 mud=mix(ink,ochre,smoothstep(.216,.805,grey+.211*layer));
  float near=1.-smoothstep(10.3,25.,-q.y);
  float erosion=smoothstep(.294,.785,dust+.17*fleck);
  float wet=1.-smoothstep(-.972,.19,face+.172*(dust-.42));
  mud*=lightFace*(.68+.312*grey+.172*erosion+.129*fleck);
  mud=mix(mud,vec3(.029,.054,.081)+ink*.297,wet*.81);
  float satin=exp(-7.63*abs(face+1.047+.057*(dust-.4)));
  mud+=vec3(.118,.143,.135)*satin*(.213+.787*layer);
  float depth=.698+.302*near;
  c=mix(vec3(.046,.063,.099),mud*depth,.475+.525*near)*(.65+.35*h);
 }
`;

export function silverCliffs(o,batch,light){
 const bed=batch(),m=light.material();m.uniforms.printGain={value:0};
 moraine(o,bed);quayToe(o,bed);
 const mark='if(wick.w>.001)';
 if(m.fragmentShader?.includes(mark)){
  warmRock();
  Object.assign(m.uniforms,{silverStone:mica,silverHas:veined,poolQuarry:{value:new Vector4(o.x,o.y,0,0)}});
  m.fragmentShader='uniform vec4 poolQuarry; uniform sampler2D silverStone; uniform float silverHas;\n'+
   m.fragmentShader.replace(mark,bankFinish+mark);
 }
 const mesh=bed.bake(m);mesh.name='MirrorQuarry';
 return mesh;
}

export function silverApproach(way,batch,light){
 const south=way.slug==='DustToMoonpool';
 if(!south&&way.slug!=='MoonpoolToBlotter')return null;
 const b=batch(),width=way.width*.5,line=way.points;
 const [a,m,z]=line;
 const unit=(a,z)=>{const u=z[0]-a[0],v=z[1]-a[1],d=hypot(u,v);return [u/d,v/d,d];};
 const [ux,uy,n]=unit(a,m),[vx,vy,l]=unit(m,z);
 const midScale=1/(1+ux*vx+uy*vy);
 const at=(t,k,h)=>{
  // Keep the outer edge on the old round bend. Never offer the sharp
  // tip of a miter to a traveller who cannot stand there.
  const xx=-(uy+vy)*midScale,zz=(ux+vx)*midScale;
  const outer=(ux*vy-uy*vx)*k<0;
  const stretch=outer?k/hypot(xx,zz):k;
  const joint=[m[0]+xx*stretch,m[1]+zz*stretch];
  const [x,y]=t<n?interp([a[0]-uy*k,a[1]+ux*k],joint,t/n):
   interp(joint,[z[0]-vy*k,z[1]+vx*k],(t-n)/l);
  const end=min(t,n+l-t);
  return [x,h-.061*(1-smooth((end-1.58)/2.2)),y];
 };
 const slab=(t,r,x,y,h,c,lit=0)=>b.facet([at(t,x,h),at(r,x,h),at(r,y,h),at(t,y,h)],stain(c),true,lit);
 const side=(t,r,k,j,h,y,c)=>b.facet([at(t,k,h),at(r,k,h),at(r,j,y),at(t,j,y)],stain(c),false);
 const faces=south?['63534b','705943','664e43']:['5a544d','52504b','665c52'];
 for(const [lo,hi] of [[0,n],[n,n+l]]){
  const steps=ceil((hi-lo)/(south?2.41:1.966));
  for(let i=0;i<steps;i++){
   const t=lo+(hi-lo)*i/steps,r=lo+(hi-lo)*(i+1)/steps;
   slab(t,r,-width,width,-.094,'3c3331');
   slab(t+.009,r-.009,-width+.094,width-.094,-.019,faces[i%3]);
   for(const k of [-1,1]){
    const w=width*k;
    side(t,r,w,w,-1.842,-.272,'343437');
    side(t,r,w,w-k*.084,-.278,-.034,'5d5148');
    slab(t,r,w-k*.091,w-k*.302,-.016,'524338');
    slab(t,r,w-k*.334,w-k*.386,-.012,'b29d6e');
    side(t,r,w,w+.072*k,-.81,-1.04,'444a49');
   }
   if(south){
    for(const k of [-1,1])slab(t,r,k*.891,k*.973,-.014,'846440');
   }else slab(t+.019,r-.046,-.121,-.017,-.012,'655545');
  }
 }
 const mat=light.material();mat.uniforms.printGain={value:0};
 const deck=b.bake(mat);deck.name='PolishRoad_'+way.slug;
 return deck;
}

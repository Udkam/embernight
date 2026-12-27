import {springSlates} from './spring-ground.js';

// A single field in world space covers the landings as well as their
// overlapping ramps. Keep the clues painted on top of this neutral layer.
// Cell distances are in local stone units, independent of the view.
const paving=`
 vec3 gardenSlates(vec2 p,vec3 soil,float path,float wet,float shadow,float amount){
   vec2 g=p-vec2(227.,-91.);
   float chips=grit(g*vec2(5.93,9.27));
   float fleck=grit(g*vec2(2.57,4.32)+.34*chips);
   float stain=grit(g*vec2(.79,1.32)+.24*fleck);
   float cloud=grit(g*.298+.35*stain);
   vec2 q=mat2(.53,.143,-.137,.832)*g;
   q+=vec2(.227*sin(q.y*.74),.056*cos(q.x*.977))+.089*vec2(stain,fleck)-.078;
   q+=vec2(chips-.5,stain-.5)*.043;
   vec2 tile=floor(q),uv=fract(q);
   vec2 closest=vec2(0.),neighbour=vec2(0.);
   float first=9.,second=9.,depth=0.;
   for(int k=-1;k<=1;k++) for(int j=-1;j<=1;j++){
     vec2 cell=vec2(float(j),float(k)),key=tile+cell;
     vec2 seed=vec2(hash(key),hash(key+vec2(15.41,-37.67)));
     vec2 v=cell+vec2(.174)+.652*seed-uv;
     float d=dot(v,v);
     if(d<first){
       second=first;neighbour=closest;
       first=d;depth=seed.x;closest=v;
     }else if(d<second){second=d;neighbour=v;}
   }
   vec2 axis=neighbour-closest;
   float inverse=inversesqrt(max(.001,dot(axis,axis)));
   float seam=(second-first)*.5*inverse;
   float orientation=dot(axis*inverse,vec2(-.491,.871));
   float shade=.487+.513*shadow;
   float wear=smoothstep(.147,.87,path+.31*(cloud-.5)+.18*(depth-.5));
   float crack=.011+.033*(1.-wear)+.017*max(0.,chips-.39);
   float joint=1.-smoothstep(.0,.026,seam-crack);
   float bevel=(1.-smoothstep(.016,.097,seam-crack))*(1.-joint);
   float damp=clamp(wet+(.9-cloud)*.21,0.,1.);
   float moss=smoothstep(.432,.685,.47*stain+.23*fleck+.3*cloud+.149*(1.-wear)+.233*joint-.23*wear);
   vec3 rock=mix(vec3(.131,.253,.257),vec3(.451,.447,.368),.59*wear+.24*depth+.16*cloud);
   rock+=vec3(.029,.057,.063)*(depth-.3)+vec3(.109,.107,.085)*(stain-.5);
   // Irregular streaks and torn corners. The upper edge of each joint
   // gets one wash of warm light, the opposite edge stays in cool shade.
   vec2 pen=vec2(g.x-.352*g.y,g.y+.264*g.x);
   float grain=grit(pen*vec2(1.687,19.31)+.73*fleck);
   float vein=abs(grit(pen*vec2(.856,3.51)+.157*stain)-.49);
   rock*=.846+.17*fleck+.146*grain;
   rock+=vec3(.092,.086,.061)*(1.-smoothstep(.001,.054,vein))*smoothstep(.51,.86,chips);
   rock+=vec3(.193,.168,.129)*bevel*(.12+orientation)*(.6+.64*chips);
   rock*=1.-.209*(1.-smoothstep(.046,.134,seam+.042*fleck));
   vec3 turf=mix(vec3(.053,.141,.136),vec3(.268,.357,.138),smoothstep(.38,.73,cloud+.43*(chips-.38)));
   turf+=vec3(.242,.181,.053)*smoothstep(.641,.85,grain)*chips;
   rock=mix(rock,turf,moss*(.671+.284*fleck));
   rock=mix(rock,vec3(.019,.059,.063)+turf*.35,joint*(.686+.214*fleck));
   rock=mix(rock,rock*vec3(.667,.872,.913)+vec3(.017,.042,.051),damp);
   rock+=vec3(.153,.21,.223)*smoothstep(.77,.924,grain)*damp*(1.-joint);
   // Sun through the upper canopy breaks up large areas without a
   // travelling screen-space pattern. Preserve the real cast shadows.
   float light=smoothstep(.393,.682,.54*cloud+.286*stain+.161*fleck+.092*chips);
   rock=rock*mix(vec3(.732,.847,.921),vec3(1.223,1.109,.952),light);
   rock+=vec3(.156,.122,.064)*light*smoothstep(.47,.72,stain)*(.542+.458*shadow);
   float stone=smoothstep(.081,.422,.77*wear+.28*depth+.234*stain-.143);
   vec3 earth=mix(soil*vec3(.637,.751,.782),turf,.356+moss*.537);
   earth+=.097*(chips-.5);
   vec3 paving=mix(earth,rock*shade,stone);
   // Sparse fallen leaves lie on the flagstones, never over an actor.
   vec2 tuft=g*vec2(.637,.817);
   vec2 id=floor(tuft);
   float drift=hash(id+19.34);
   vec2 a=fract(tuft)-.26-.48*vec2(hash(id-26.5),hash(id+82.7));
   vec2 blade=normalize(vec2(.05+hash(id+6.24),1.98*drift-.99));
   vec2 leaf=vec2(dot(a,blade),dot(a,vec2(-blade.y,blade.x)));
   float curl=leaf.y+.483*leaf.x*leaf.x;
   float edge=abs(curl)*2.36+abs(leaf.x)*.724+.046*chips;
   float herb=(1.-smoothstep(.093,.121,edge))*smoothstep(.57,.815,hash(id+41.1));
   vec3 litter=mix(vec3(.377,.219,.067),vec3(.938,.677,.244),.58*drift+step(0.,curl)*.392);
   paving=mix(paving,litter*shade,herb*.819);
   return mix(soil,paving,clamp(amount*gardenSun,0.,1.));
 }
`;

export function gardenSurface(source){
  return source.includes('vec3 gardenSlates(')?source:
    source.replace(/void main\(\)\s*\{/,start=>(source.includes('#define SPRING_GROUND')?springSlates:paving)+start);
}

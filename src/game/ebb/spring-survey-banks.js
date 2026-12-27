import {BufferGeometry,DoubleSide,Float32BufferAttribute,Group,Mesh,ShaderMaterial} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {ebbEstuarySurface as sea} from './depth.js';
import {incline} from './spring-paths-gorges.js';
import {springCurrent} from './spring-current.js';

// The first coordinate runs along the coast. The next three place the
// waterline, the crest height and its setback, all in scene metres.
// Continuous ground runs out of the valley. Leave a channel beside the
// windward field, and a deep, open bite of water west of the ferry.
const shores=[
 {alongZ:true,sign:-1,trace:[
  [-256,157,7,16],[-199,169,6,14],[-183,177,5,11],[-176,190,7,14],
  [-171,192,6,9],[-165,185,8,13],[-158,179,11,12],[-149,177,7,9],
  [-142,176,5,6],[-136,181,8,9],[-128,182,9,12],[-124,184,7,11],
  [-118,191,5,13],[-114,193,9,14],[-110,192,7,11],[-106,197,5,8],
  [-102,195,4,6],[-99,189,5,10],[-94,187,7,9],[-90,189,7,7],
  [-86,194,4,11],[-83,199,6,13],[-80,197,9,12],[-76,204,9,12],
  [-73,205,8,11],[-69,212,5,14],[-66,216,4,10],[-62,215,6,12],
  [-59,208,8,10],[-53,203,10,9],[-46,206,9,10],[-37,217,7,15],
  [-23,225,5,12],[28,205,6,15]
 ]},
 {alongZ:true,sign:1,trace:[
  [-250,293,7,14],[-190,283,7,13],[-180,276,8,10],[-173,281,6,8],
  [-167,280,6,12],[-160,283,7,11],[-153,289,8,12],[-146,295,6,12],
  [-140,293,6,8],[-136,290,9,9],[-133,287,11,9],[-127,286,7,11],
  [-123,282,5,12],[-119,284,4,10],[-116,289,7,14],[-108,295,6,10],
  [-100,299,6,8],[-96,296,9,11],[-92,295,11,14],[-88,290,9,11],
  [-84,287,8,9],[-79,288,6,10],[-74,284,4,9],[-69,287,4,11],
  [-61,284,7,14],[-54,279,11,12],[-46,269,9,10],[-34,261,8,14],
  [-18,267,5,11],[25,274,5,11]
 ]},
 {alongZ:false,sign:-1,trace:[
  [118,-184,8,12],[167,-185,7,13],[181,-176,9,9],[195,-177,7,9],
  [206,-184,6,10],[214,-181,9,12],[227,-176,10,13],[234,-173,7,11],
  [241,-177,8,13],[248,-181,7,9],[260,-185,10,14],[270,-181,8,13],
  [283,-175,5,10],[297,-181,7,9],[345,-185,8,14]
 ]},
 {alongZ:false,sign:1,trace:[
  [115,-39,9,11],[182,-45,7,13],[201,-44,9,11],[211,-51,6,9],
  [219,-54,8,13],[228,-52,6,12],[238,-48,9,15],[243,-51,8,9],
  [255,-50,6,14],[263,-42,6,9],[274,-45,7,11],[284,-52,8,12],
  [303,-50,7,12],[352,-34,8,11]
 ]}
];

// The real gorge's projecting lip and its submerged toe continue into
// the near headlands. Bury the caps of each fold inside its parent slope
// and submerge the last cross-section before it reaches open water.
const folds=[
 [[170,-118,1.2,2.1],[174,-117,4.4,4.9],[177,-118,6,5.3],[182,-117,6.4,5.9],
  [185,-116,7.1,6.8],[187,-115,6.8,5.8],[191,-113,5.8,4.9],
  [193.7,-111,4.3,4.3],[195.8,-108,3.8,3.2],[197,-107,2.1,2.7],
  [198.9,-106.1,1.1,2.1],[199.6,-105.5,.37,1.5],[200.2,-104.1,-1.18,.24]],
 [[180,-85,.8,2.5],[185,-84,3.4,4.6],[189,-84,6,4.7],[193,-82,6.7,5.9],
  [195,-81,5.3,4.7],[198,-79,6.6,4.4],[200,-78.6,6.4,5.5],[201.4,-77.2,5.1,3.5],
  [204.6,-75,4.3,3.1],[206.1,-73.4,3.3,3.6],[209,-72.8,1.8,3.2],
  [210.6,-72.4,.83,2.1],[211.2,-70.5,-1.26,.77]],
 [[310,-139,1.6,2.1],[304,-138,4,3.9],[301,-137,6.2,4.9],[298,-133,8.1,6.4],
  [293,-132,6.9,6.7],[291,-131,5.7,5.7],[288,-129,6.2,5.5],[286.5,-127,5,4.2],
  [285,-125,4.5,5.1],[284,-124.3,4.1,3.3],[282.8,-123.7,3.4,3.6],
  [281.7,-123.1,1.29,2.6],[281.3,-122.4,.88,2.2],[281.2,-121.6,-1.17,1.2]]
];
const {cos,sin,ceil,max,min,floor,PI}=Math;
const blend=(a,b,t)=>a+(b-a)*t;
function hash(i){
 i=Math.imul(i^i>>>16,0x7feb352d);
 i=Math.imul(i^i>>>15,0x846ca68b);
 return ((i^i>>>16)>>>0)/4294967296;
}
function grit(t,key){
 const i=floor(t),f=t-i;
 return blend(hash(i+key),hash(i+1+key),f*f*(3-2*f))-.5;
}
function sheet(){
 const xyz=[],bed=[],ids=[];
 return {
  add(p,kind,shade=1,u=0,v=0){
   xyz.push(...p);bed.push(kind,shade,u,v);
   return xyz.length/3-1;
  },
  face(...poly){
   for(let i=2;i<poly.length;i++)ids.push(poly[0],poly[i-1],poly[i]);
  },
  bake(normals=true){
   const g=new BufferGeometry();
   g.setAttribute('position',new Float32BufferAttribute(xyz,3));
   // The reflection selects meshes by their colour attribute. Leave it
   // absent, as on the distant hills in the ordinary walking view.
   g.setAttribute('bankBed',new Float32BufferAttribute(bed,4));
   g.setIndex(ids);
   if(normals)g.computeVertexNormals();
   g.computeBoundingSphere();
   return g;
  }
 };
}

// Compact, wind-bent trees. A crown is three overlapping lobes, each
// with a dark cut underneath and a broken, scalloped edge on top.
function crown(m,[x,y,z],key){
 let seed=key;
 const rnd=()=>hash(++seed),size=1.25+1.72*rnd();
 const lean=size*(.56*rnd()-.32),shade=.71+.33*rnd();
 const stem=(w,h)=>m.add([x+w*size+lean*h,y+size*h,z],1,.33);
 m.face(stem(-.053,-.27),stem(.053,-.27),stem(.024,.68),stem(-.024,.68));
 for(let j=0;j<3;j++){
  const h=.62+.19*j,w=(.62-.091*j)*size*(.72+.44*rnd());
  const cx=x+lean*h+(j===2?0:j?-1:1)*w*.49,cz=z+w*(rnd()-.44);
  const tip=m.add([cx-w*.09,y+size*h+.34*w,cz],1,shade*1.31);
  const rim=[],dark=[];
  for(let n=0;n<9;n++){
   const a=n*(2*PI/9)+key*.73,wave=1.13-.54*rnd();
   const u=cos(a)*w*wave,v=sin(a)*w*wave*.91;
   const high=y+size*h+.18*w*(rnd()-.4);
   rim.push(m.add([cx+u,high,cz+v],1,shade*(.91+.25*rnd())));
   dark.push(m.add([cx+.89*u,high-w*.21,cz+.91*v],1,shade*.31));
  }
  for(let n=0;n<9;n++){
   const a=(n+1)%9;
   m.face(tip,rim[a],rim[n]);
   m.face(rim[n],rim[a],dark[a],dark[n]);
  }
 }
}

// Depth into the slope and height as a fraction of its broken crest.
// Undercuts turn into broader, darker hills behind the first ridge.
const profile=[[-.13,-.21],[.03,.03],[.17,.32],[.21,.39],[.18,.42],
 [.32,.53],[.41,.56],[.49,.81],[.68,.89],[.94,1],[1.16,.96],[1.42,.72],
 [1.73,.44],[2.15,.51],[2.61,.78],[3.44,.65],[4.6,.47],[6.7,.55],[11,.42]];
function mainland(rock,air,{trace,sign,alongZ},band){
 const key=1141+band*973,reverse=alongZ?sign>0:sign<0;
 let prev,beach;
 for(let i=1;i<trace.length;i++){
  const a=trace[i-1],b=trace[i];
  const step=alongZ?(a[0]<-173||a[0]>-42?4.72:1.21):
   (a[0]<167||a[0]>297?5.9:2.36);
  const count=ceil((b[0]-a[0])/step);
  for(let j=prev?1:0;j<=count;j++){
   const q=j/count,t=blend(q,q*q*(3-2*q),.37),s=blend(a[0],b[0],q);
   const noise=(w,id)=>grit(s/w,key+id*257);
   const shoulder=noise(4.27,1),groove=noise(2.17,2),chip=noise(1.24,3);
   const foot=blend(a[1],b[1],t)+2.83*shoulder+1.54*groove+.95*chip;
   const crest=blend(a[2],b[2],t)+3.17*shoulder+1.91*groove+1.09*chip;
   const back=5.1+4.73*noise(8.15,7)+3.27*noise(12,8);
   const grove=noise(5.1,9)>.136;
   const width=blend(a[3],b[3],t);
   const place=(d,h,bias=0)=>alongZ?[foot+sign*d,h,s+bias]:[s+bias,h,foot+sign*d];
   const row=[];
   for(const [l,[r,h]] of profile.entries()){
    const notch=hash(l*13241+key+floor(s*10))-.5;
    const deep=max(0,min(1,(r-1)/2));
    const rise=blend(crest,back,deep);
    const height=sea+h*(rise-sea)+(l?notch*.81:0)+.82*groove*h;
    const depth=r*blend(width,12.7,deep)+.38*notch+groove*sin(l*.58);
    const p=place(depth,height,.53*notch+.65*groove);
    const index=rock.add(p,0,.91+.22*notch,deep,h);
    row.push(index);
    if(prev&&l){
     if(reverse)rock.face(prev[l-1],row[l-1],index,prev[l]);
     else rock.face(prev[l-1],prev[l],index,row[l-1]);
    }
    if(grove&&(l===7||l===9||l===11)&&height>2.1&&notch>.027)
     crown(rock,p,index*31+49);
   }
   prev=row;
   // The western channel narrows near the high field's south approach.
   const widthScale=alongZ&&sign<0 ? .49+.51*min(1,max(0,(s+130)/10)) : 1;
   const wet=[-4.05,-2.63,-.94,.47].map((d,l)=>air.add(
    place(d*widthScale*(1+.43*groove),sea+.055),0,[0,.12,.37,.35][l],s,d));
   if(beach)for(let i=1;i<wet.length;i++)air.face(beach[i-1],beach[i],wet[i],wet[i-1]);
   beach=wet;
  }
 }
}


// Wisps lean across the outer shoulders. Vary the height so the trees
// break the edge of a wisp in projection.
const wisps=[
 [166,-126,19,4.7,5.6,.24],[163,-112,23,5.1,8.6,.29],
 [175,-91,19,4.5,6.9,.3],[180,-76,20,5.1,7.8,.24],
 [195,-64,22,3.3,8.5,.2],[288,-161,18,4.3,7.7,.19],
 [305,-129,21,4.1,8.6,.26],[315,-104,24,6.2,7.1,.23],
 [302,-79,17,4.1,6.7,.27],[298,-58,18,5.6,5.2,.19],
 [193,-184,41,7.1,8.7,.25],[251,-183,32,4.8,7.1,.27],
 [260,-196,49,8,10,.22],[208,-44,29,3.8,6.3,.25],
 [267,-38,38,6.4,8.7,.27],[232,-22,54,7.6,9.1,.24]
];
function veil(air,[x,z,w,d,h,opacity],index){
 let prev;
 for(let i=0;i<=12;i++){
  const u=i/6-1,gust=grit((x+w*u)/9.7,index+661);
  const row=[-1,1].map(v=>air.add([x+u*w,h+gust,z+d*(v+.39*u+.73*gust)],1,opacity,u,v));
  if(prev)air.face(prev[0],prev[1],row[1],row[0]);
  prev=row;
 }
}
function banks(){
 const rock=sheet(),air=sheet();
 shores.forEach((shore,i)=>mainland(rock,air,shore,i));
 const ids=new Map();
 function vertex(p){
  if(!ids.has(p))ids.set(p,rock.add(p,0,.97,0,min(1,(p[1]-sea)*.16)));
  return ids.get(p);
 }
 const batch={facet(points){rock.face(...points.map(vertex));}};
 for(const spine of folds)incline(batch,spine);
 wisps.forEach((w,i)=>veil(air,w,i));
 return [rock.bake(),air.bake(false)];
}

const vertexShader=`
 attribute vec4 bankBed;
 uniform float east,scroll;
 varying vec4 bed;
 varying vec3 p,n;
 void main(){
  bed=bankBed;p=position;n=normal;
  // Keep the original coastline before the invitation. Open the eastern
  // headland beyond the letter house and press on the extended chart.
  float bay=smoothstep(-176.,-143.,p.z)*(1.-smoothstep(-80.,-51.,p.z));
  float opening=smoothstep(-181.,-155.,p.z)*(1.-smoothstep(-123.,-99.,p.z));
  float bend=east*bay*(34.+6.*smoothstep(-129.,-107.,p.z));
  p.x+=smoothstep(241.,277.,p.x)*(bend+scroll*opening*32.);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`;
const ink=springCurrent+`
 varying vec4 bed;
 varying vec3 p,n;
 uniform float bloom;
`;
const mountain=ink+`
 void main(){
  vec3 normalSoft=normalize(n+vec3(0.,.00001,0.));
  vec3 face=normalize(cross(dFdx(p),dFdy(p)));
  normalSoft*=normalSoft.y<0.?-1.:1.;
  face*=face.y<0.?-1.:1.;
  vec3 N=mix(normalSoft,face,.29);
  vec2 q=p.xz+vec2(.26,-.53)*p.y;
  float wind=springWash(q*.103);
  float fold=springWash(q*vec2(.41,.27)+wind*2.1);
  float streak=springWash(vec2(.94*q.x+.46*q.y,.49*p.y-.23*q.y)+fold*1.47);
  vec2 cut=vec2(1.98*q.x+.71*q.y,.37*q.y-.47*p.y);
  float tooth=springWash(cut+vec2(.4*fold+wind,.49*streak));
  float grain=springWash(q*vec2(1.8,2.35)+streak);
  float light=clamp(.23+.66*dot(N,vec3(-.57,.74,-.36))+.18*fold,0.,1.);
  float tint=.27*wind+.17*fold+.26*streak+.19*tooth+.11*grain;
  vec3 rock=mix(vec3(.056,.133,.174),vec3(.23,.382,.428),light);
  float moss=smoothstep(.51,.79,tint+.24*max(0.,N.y)-.063);
  rock=mix(rock,vec3(.327,.401,.242)+bloom*vec3(.085,.045,.014),moss*light);
  // Bear the ridge colour up the fissures in short, interrupted strokes.
  float rake=smoothstep(.54,.75,.51*tooth+.31*grain+.18*streak);
  rock*=.61+.68*tint+.13*smoothstep(.51,.76,streak);
  rock+=rake*vec3(.115,.114,.056)*(.42+.48*light);
  rock*=.76+.24*smoothstep(-1.,2.4,p.y);
  vec3 pine=mix(vec3(.021,.079,.099),vec3(.161,.332,.296),light);
  pine+=vec3(.218,.172,.062)*smoothstep(.43,.69,.4*grain+.6*tint)*light*(.76+.24*bloom);
  vec3 pigment=mix(rock,pine,bed.x)*bed.y;
  float farBank=smoothstep(.78,1.52,length((p.xz-vec2(234.,-114.))/vec2(70.,57.)));
  float damp=mix(bed.z*.23+.09*(1.-bed.w),.02,bed.x);
  pigment+=vec3(.033,.021,.007)*bloom*light;
  vec3 veil=mix(vec3(.078,.154,.203),vec3(.067,.115,.165),farBank);
  gl_FragColor=vec4(mix(pigment,veil,.136+.36*farBank+damp),1.);
 }`;
const waterline=ink+`
 void main(){
  vec2 uv=p.xz;
  float drift=springWash(uv*vec2(.184,.356));
  float ripple=springWash(uv*vec2(.391,.817)+drift);
  float edge=.62*drift+.38*ripple;
  float shore=bed.y*(.24+.76*smoothstep(.18,.77,edge));
  vec3 pigment=vec3(.164,.409,.406)+.121*edge;
  if(bed.x>.5){
   float falloff=1.-smoothstep(.16,1.,dot(bed.zw,bed.zw));
   float torn=springWash(uv*vec2(.061,.217)+edge*.56);
   shore=bed.y*falloff*smoothstep(.16,.76,.65*torn+.35*edge);
   pigment=vec3(.416,.545,.579)+bloom*vec3(.103,.061,.007);
  }
  gl_FragColor=vec4(pigment,shore);
 }`;

export function springSurveyBanks(scene){
 const root=new Group();
 root.visible=false;root.name='SpringSurveyBanks';scene.add(root);
 const uniforms={bloom:{value:0},east:{value:0},scroll:{value:0}};
 function add(name,geometry,fragmentShader,transparent){
  const material=new ShaderMaterial({uniforms,vertexShader,fragmentShader,side:DoubleSide,
   transparent,depthWrite:!transparent,forceSinglePass:true});
  const mesh=new Mesh(geometry,material);
  mesh.name=name;mesh.renderOrder=transparent?-2:1;
  mesh.layers.set(paintOnlyLayer);root.add(mesh);
 }
 function draw(s,t,f){
  root.visible=!!f.atlas&&s.spring===true&&!s.tide?.arc?.scroll?.inside;
  if(!root.visible)return;
  if(!root.children.length){
   const [rock,air]=banks();
   add('SurveySlopes',rock,mountain,false);
   add('SurveyMist',air,waterline,true);
  }
  uniforms.bloom.value=f.bloom||0;
  uniforms.east.value=f.east?1:0;
  uniforms.scroll.value=(f.scrollSite??(f.scroll===true))?1:0;
 }
 // The theatre disposes all attached geometries before the landscape.
 draw.dispose=()=>{for(const mesh of root.children)mesh.material.dispose();};
 return draw;
}

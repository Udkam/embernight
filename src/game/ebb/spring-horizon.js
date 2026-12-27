import {BackSide,BufferGeometry,Float32BufferAttribute,Group,Mesh,ShaderMaterial,SphereGeometry,Vector3} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {springDistance} from './spring-lens.js';
import {estuaryAir} from './spring-sun.js';
import {ebbEstuarySurface} from './depth.js';

// Surveyed in degrees east of north, summit height, setback, all distances
// in metres. The low pass just west of north leaves a gap for the sun.
const ridges=[
  {name:'PineBluffs',radius:72,spacing:.72,outline:[
    [-180,9,3],[-160,13,-1],[-147,7,-3],[-121,5,4],[-112,12,7],[-105,16,2],
    [-93,11,5],[-84,5,3],[-74,7,-2],[-68,11,-3],[-59,12,4],[-56,17,2],
    [-50,17.7,0],[-47,15,-1],[-46,9,-2],[-40,7,1],[-38,4,5],[-28,2,6],
    [-23,3,5],[-19,7,1],[-16,7.4,0],[-14,5,0],[-9,4,5],[-6,2,9],
    [4,2.7,6],[9,5.7,-1],[11.7,6.4,0],[14,10.2,1],[16,14,-2],[20,15.2,-3],
    [23,12,1],[26,12,2],[30,6,5],[35,3,2],[43,5,5],[49,5.6,4],
    [54,10,2],[62,11,-2],[66,17,-4],[74,15,1],[79,7,5],[88,4,2],
    [103,6,7],[112,13,-1],[136,7,1],[150,5,8],[163,12,0],[180,9,3]
  ]},
  {name:'RainGorges',radius:118,spacing:1.52,outline:[
    [-180,12,0],[-161,16,-3],[-146,17,1],[-131,11,8],[-116,13,2],[-111,19,-1],
    [-101,21,7],[-83,12,0],[-78,17,-4],[-72,21,2],[-60,19,5],[-56,15,6],
    [-52,16,7],[-48,12,0],[-44,11,-3],[-41,19,-5],[-39,23,-1],[-34,24,1],
    [-31,21,5],[-29,13,6],[-24,8,4],[-22,9,1],[-20,12,0],[-18,12,3],
    [-13,8,5],[-8,6,1],[-3,10.2,-3],[.1,10.7,0],[3,9.2,2],[6,10.1,1],
    [7.2,16.4,-2],[9,17.2,1],[14,10,5],[16,8,1],[25,13,2],[28,19,-3],[29,23,-4],[31,23.5,-2],
    [32,18,1],[35,15,6],[37,19,8],[44,16,1],[49,9,2],[61,10,-4],
    [69,17,0],[81,20,6],[95,11,3],[119,17,0],[132,19,-4],[145,15,3],
    [151,19,1],[169,15,5],[180,12,0]
  ]},
  {name:'PaleDivide',radius:149,spacing:2.1,outline:[
    [-180,18,2],[-154,20,-3],[-148,27,1],[-128,18,3],[-120,23,3],[-94,19,2],
    [-84,27,-5],[-78,29,0],[-66,20,4],[-60,23,1],[-52,29,3],[-49,25,-4],
    [-44,30,2],[-43,33,1],[-39,32,2],[-35,24,0],[-28,22,7],[-24,16,1],
    [-19,16.4,0],[-17,14,-2],[-13,15,3],[-9,11,1],[-6,13,7],[-2,13.7,5],
    [1,13.2,3],[2.5,15,2],[4.8,23,-1],[6,26,-4],[9,25,0],[10,28,2],[12,30,0],[17,22,-1],
    [23,20,4],[28,16,3],[39,24,-2],[43,30,-5],[51,28,2],[61,18,2],
    [73,24,-4],[99,17,2],[114,22,4],[137,16,0],[144,23,-3],[171,20,6],[180,18,2]
  ]}
];

const {PI,cos,sin,min,max}=Math,rad=PI/180;
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
function hash(n){
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296;
}
// Periodic at the south seam. Different wavelengths control cliff faces,
// flutes and the ragged edge without changing the large authored masses.
function fold(turn,count,seed){
  const p=turn*count,i=Math.floor(p);
  return mix(hash(i%count+seed),hash((i+1)%count+seed),ease(p-i))-.5;
}
function surface(xyz,ink,faces,normals=false){
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(xyz,3));
  // Do not supply an attribute named colour/color. The canal mirror
  // explicitly selects coloured meshes, even outside the shadow layer.
  g.setAttribute('strata',new Float32BufferAttribute(ink,4));
  g.setIndex(faces);
  if(normals)g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

// Each leaning trunk carries several ragged, wind-pruned shelves. Draw the
// trees into the same indexed mesh as the rock, only on selected ledges.
function pines(xyz,ink,faces,band,x,y,z,az,seed){
  const rnd=()=>hash(++seed),drift=rnd()-.65;
  const height=(band?.57:1)*(.9+1.98*rnd());
  const arc=az*ridges[band].radius;
  function point(u,v){
    const s=height*(u+drift*v*.48);
    xyz.push(x+cos(az)*s,y+height*v,z+sin(az)*s);
    ink.push(arc+s,1,band,.7+.3*rnd());
  }
  const base=xyz.length/3;
  point(-.028,-.14);point(.029,-.14);point(.006,1);point(-.01,1);
  faces.push(base,base+1,base+2,base,base+2,base+3);
  const count=3+Math.floor(3*rnd());
  for(let i=0;i<count;i++){
    const v=i/(count-1);
    const h=.41+v*.525+rnd()*.038,w=(.45-.19*v)*(.65+.54*rnd()),side=w*(rnd()-.5);
    const a=xyz.length/3;
    point(-w+side,h-.02);point(side-.3*w,h+.023);point(side+.24*w,h-.011);
    point(w+side,h+.016);point(side+.68*w,h+.103);point(side+.33*w,h+.094);
    point(side+.19*w,h+.168);point(side-.37*w,h+.144);point(side-.54*w,h+.07);
    for(let j=2;j<9;j++)faces.push(a+1,a+j,a+(j+1)%9);
  }
}

function mountains({outline,radius,spacing},band){
  const xyz=[],ink=[],faces=[];
  // The undersides tuck back under the sunlit shelves. More rows near
  // the rim keep the face from ending in a flat, extruded cutout.
  const beds=[[0,-7],[.33,-3],[.49,-1.4],[.53,.15],[.64,-.45],[.71,-.83],
    [.735,.35],[.847,.16],[.91,-.36],[.951,-.19],[.973,.5],[1,1.4]];
  const row=beds.length,trees=[];
  for(let i=1;i<outline.length;i++){
    const [a,h,r]=outline[i-1],[b,k,d]=outline[i],count=Math.ceil((b-a)*rad*radius/spacing);
    for(let j=i===1?0:1;j<=count;j++){
      const f=j/count,u=mix(a,b,f),az=rad*u,turn=(u+180)/360;
      const noise=(n,seed)=>fold(turn,n,seed+band*2731);
      const slab=noise(43,13),gully=noise(103,279),flake=noise(267,561);
      const rough=1+band*.45;
      const top=mix(h,k,mix(f,ease(f),.58))+rough*(1.36*slab+1.26*gully+1.08*flake);
      // The ink district extends through the old cliff at ~94 degrees.
      // Bend the near ridge around the press, with shallow shoulders at
      // both ends so there is no seam when seen along the eastern bridge.
      const cove=!band&&u>42&&u<156?23*ease(Math.min(1,(u-42)/26,(156-u)/26)):0;
      // The paper shore reaches x=339.54. Its pleated north shoulder
      // projects farther than the east lip. Let the bluff recede behind
      // that shoulder, then turn back into the channel beside the press.
      const shoulder=ease(max(0,min(1,(76-u)/11)));
      const paper=band<2&&u>43&&u<111?(band?6:9+11*shoulder)*ease(min(1,(u-43)/18,(111-u)/18)):0;
      const depth=radius+cove+paper+mix(r,d,ease(f))+3.28*slab+1.84*gully+.62*flake;
      const start=xyz.length/3;
      for(let l=0;l<row;l++){
        const [v,offset]=beds[l],shelf=(.063*slab+.041*noise(23,134)+.036*gully)*v*(1-v)*4;
        const y=mix(-3,top,v+shelf);
        const toe=depth+offset+.64*noise(123,1091+l*183)+1.35*noise(67,2156)*(1-v);
        // Roll the deepest overhangs of the middle range back under
        // themselves. Leave a channel outside the 112 m inner skyline.
        const distance=band===1&&toe<116?116-3.4*Math.tanh((116-toe)/3.4):toe;
        const bearing=az+(.7+1.45*slab+1.31*gully)*(1-v)/radius;
        const x=sin(bearing)*distance,z=-cos(bearing)*distance;
        xyz.push(x,y,z);
        ink.push(az*radius,v,band,0);
        if(start&&l){
          const o=start+l;
          faces.push(o-row-1,o-1,o-row,o-1,o,o-row);
        }
        if(l===row-1&&band<2&&top>7+5*band&&noise(31,924)>.036&&noise(197,3057)>-.1)
          trees.push([x,y,z,az,start+157]);
      }
    }
  }
  for(const tree of trees)pines(xyz,ink,faces,band,...tree);
  return surface(xyz,ink,faces,true);
}

// Interrupted banks at different radii pass in front of, between and
// behind the headlands. The inner radius stays outside the playable valley.
function vapour(){
  const xyz=[],ink=[],faces=[];
  // Bearing, radius, centre height, width in metres, thickness, local origin X.
  const wisps=[
    [-39,133,13,87,7],[4,128,10,71,8],[45,125,13,54,7],[99,126,12,95,8],
    [-97,132,14,77,6],[141,129,11,87,8],[-155,131,10,103,9],
    [-62,87,7.5,58,6],[-25,91,5,54,7],[-8,92,9,35,3.2],[19,89,6.5,69,6.1],
    [45,93,9.7,48,4.7],[92,111,7,64,6],[-101,86,5.4,75,6],[151,89,8,102,6],
    // The northwestern shelf now reaches 68.08 m from the valley axis.
    // Keep both banks beyond its lip and the silver grass at the crest.
    [-41,74,3.7,49,4],[-14,59,1.3,53,6.7],[13,58,6,28,2.9],[27,61,2.6,39,5],
    // Low, broken mist in the water behind the paper screens. Centre
    // its arc on the sheet itself so the tips bend away from the path.
    [0,49,.04,31,2.31,74],[-78,76,3,63,5],[94,103,4.4,38,5],
  ];
  for(const [key,[bearing,r,h,w,size,shift=0]] of wisps.entries()){
    const start=xyz.length/3;
    for(let i=0;i<=20;i++){
      const u=i/20,a=bearing*rad+(u-.5)*w/r;
      const y=h+size*(.16*fold(u,4,1031+key)+.27*(u-.5));
      for(const side of [-1,1]){
        xyz.push(shift+sin(a)*r,y+.5*size*side,-cos(a)*r);
        ink.push(u,side,w/size,shift?-key:key);
      }
      const o=start+i*2;
      if(i)faces.push(o-2,o,o-1,o,o+1,o-1);
    }
  }
  return surface(xyz,ink,faces);
}

const air=`
  uniform float moment, bloom, detail, reveal;
  uniform vec3 sweep,sun;
  float seed(vec2 p){
    vec3 k=fract(p.xyx*vec3(.1081,.1043,.1097));
    k+=dot(k,k.yzx+31.41);
    return fract((k.x+k.y)*k.z);
  }
  float wash(vec2 p){
    vec2 i=floor(p),v=fract(p);
    v=v*v*(3.-2.*v);
    return mix(mix(seed(i),seed(i+vec2(1.,0.)),v.x),
               mix(seed(i+vec2(0.,1.)),seed(i+1.),v.x),v.y);
  }
  float dawn(vec2 p){
    if(sweep.z<0.)return bloom;
    float crossed=smoothstep(-11.,8.,sweep.z-distance(p,sweep.xy));
    // The sky brightens first. The farther rock faces hold their blue
    // shadow until the wave actually reaches them, over the full 186 m.
    return mix(.21*bloom+.79*crossed*reveal,bloom,smoothstep(154.,167.4,sweep.z));
  }
`;
const skyVertex=`
  varying vec3 direction;
  void main(){
    direction=position;
    // Cancel translation for the celestial sphere only.
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position.z=.999999*gl_Position.w;
  }
`;
const skyInk=air+`
  varying vec3 direction;
  void main(){
    vec3 ray=normalize(direction);
    float day=.6*bloom+.4*dawn(ray.xz*148.);
    float radius=length(ray-sun);
    float glow=exp(-6.7*radius);
    float high=smoothstep(-.017,.254,ray.y);
    vec3 pearl=mix(vec3(.722,.821,.856),vec3(.976,.767,.551),day);
    vec3 lake=mix(vec3(.173,.332,.441),vec3(.302,.401,.562),day);
    vec3 paper=mix(pearl,lake,high);
    // A large shelf of rain cloud breaks apart on the sunward edge.
    vec2 p=vec2(atan(ray.x,-ray.z)*3.46+.007*moment,ray.y*12.7);
    float mass=wash(p+vec2(5.9,.03));
    p+=vec2(.61*mass,.87*mass+.093*p.x);
    float curl=wash(p*vec2(1.86,2.24)+vec2(17.,.004*moment));
    float rag=wash(p*vec2(4.81,7.9)+1.67*curl);
    float fibres=detail>.5?wash(p*vec2(11.6,33.7)+rag*2.4):rag;
    float billow=.48*mass+.29*curl+.16*rag+.07*fibres+.26*high-.3*glow-.108*day;
    float bank=smoothstep(.475,.647,billow);
    float rim=smoothstep(.423,.542,billow)*(1.-smoothstep(.537,.652,billow));
    vec3 shadow=mix(vec3(.128,.215,.302),vec3(.26,.315,.459),day);
    vec3 cloud=mix(shadow,pearl,.22+.25*rag+.13*day-.19*mass);
    paper=mix(paper,cloud,bank*.91)+rim*vec3(.34,.238,.114)*(.18+.72*glow);
    float streak=wash(vec2(p.x*5.7+moment*.007,ray.y*176.+curl*2.7+1.8*rag));
    float thread=smoothstep(.555,.83,streak)*(.31+.49*mass);
    paper=mix(paper,cloud,thread*.36);
    // Dark mist can veil the sun only at its limb. Reserve the brightest
    // values for the core so the common bloom pass cannot invert the halo.
    vec3 amber=mix(vec3(.967,.68,.396),vec3(.998,.702,.354),day);
    float halo=exp(-14.6*max(0.,radius-.021));
    paper=mix(paper,amber,(.51*glow+.33*halo)*(1.-.21*thread));
    paper=mix(paper,min(paper,vec3(.968,.781,.562)),halo);
    float disc=1.-smoothstep(.0207,.0229,radius+.00032*thread);
    vec3 core=mix(vec3(1.,.992,.903),vec3(1.,.926,.721),smoothstep(.011,.023,radius));
    paper=mix(paper,core,disc);
    gl_FragColor=vec4(paper,1.);
  }
`;
const relief=`
  attribute vec4 strata;
  varying vec4 bed;
  varying vec3 point;
  varying vec3 slope;
  void main(){
    bed=strata;point=position;slope=normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`;
const cliffInk=air+estuaryAir+`
  varying vec4 bed;
  varying vec3 point;
  varying vec3 slope;
  uniform vec3 ridgeOrigin;
  uniform float shoreAir;
  void main(){
    float day=dawn(point.xz);
    float farHill=.5*bed.z;
    // Sediment follows the ledges. Broken vertical strokes come down from
    // the cap separately, so they don't read as a repeating height ramp.
    vec2 uv=vec2(bed.x,point.y);
    float crease=wash(uv*vec2(.26,.157)+vec2(.084*point.y,0.));
    float split=wash(vec2(.85*uv.x+.25*uv.y+crease,.094*uv.y));
    float seam=wash(vec2(.115*uv.x,1.83*uv.y-.16*uv.x+1.45*crease));
    float tooth=detail>.5?wash(vec2(uv.x*3.8+.63*uv.y+2.97*split,uv.y*.61+seam)):split;
    float cracks=smoothstep(.514,.752,split*.81+.19*tooth)*smoothstep(.24,.92,crease);
    vec3 facet=normalize(cross(dFdx(point),dFdy(point))+vec3(.000001));
    vec3 n=normalize(mix(slope,facet,.4)+vec3(.0001));
    float face=dot(n,normalize(vec3(-.68,.66,.27)));
    float ledge=smoothstep(.05,.74,n.y+.21*seam);
    float cap=smoothstep(.836,1.,bed.y);
    float moss=smoothstep(.53,.74,.43*crease+.33*tooth+.24*seam+.16*ledge);
    float lit=clamp(.46+.32*face+.23*ledge+.34*(seam-.5)+.22*(tooth-.5)-.57*cracks,0.,1.);
    vec3 blue=mix(vec3(.048,.133,.193),vec3(.083,.155,.213),day);
    vec3 shale=mix(vec3(.29,.433,.459),vec3(.476,.488,.437),day);
    vec3 rock=mix(blue,shale,lit);
    float breakLine=smoothstep(.43,.58,crease+.12*tooth)*smoothstep(.54,.71,seam);
    float ink=smoothstep(.61,.79,split+.18*tooth)*smoothstep(.28,.74,crease);
    float ribs=smoothstep(.58,.75,seam+.16*tooth)*(1.-smoothstep(.73,.87,seam+.16*tooth));
    rock*=1.-(.28*breakLine+.24*ink)*(1.-ledge);
    rock+=vec3(.117,.113,.082)*ribs*max(0.,face);
    rock=mix(rock,mix(vec3(.114,.275,.245),vec3(.31,.405,.226),day),
      moss*(.32+.34*cap+.24*ledge));
    float rake=cap*max(0.,face+.19)*(.31+.69*tooth);
    rock+=mix(vec3(.151,.194,.17),vec3(.452,.31,.121),day)*rake;
    if(bed.w>.1)rock=mix(vec3(.059,.143,.157),vec3(.202,.265,.167),day)*bed.w;
    // Diffuse blue backscatter separates the three crests, with a warmer
    // lowering of contrast near the sliver of open sky to the northwest.
    float beam=pow(max(0.,dot(normalize(point.xz),sun.xz)),11.);
    vec3 sunset=mix(vec3(.568,.68,.747),vec3(.943,.739,.524),.18+.61*beam+.19*lit);
    vec3 sky=mix(vec3(.657,.78,.827),sunset,day);
    float veil=.054+.581*farHill+beam*.094;
    rock=mix(rock,sky,veil);
    float gust=wash(point.xz*.052+vec2(.012*moment,.13*point.y));
    float cloud=wash(vec2(.037*bed.x+.011*moment,.38*point.y+.92*gust));
    float mist=1.-smoothstep(1.+2.5*farHill,7.2+10.9*farHill,point.y+4.1*(.47-gust)+2.08*(.5-cloud));
    // At the waterline the two surfaces share one colour. Let different
    // tongues of rock emerge at different heights above that thin edge.
    vec4 shore=shoreMist(point.xz+ridgeOrigin.xz,bloom,shoreAir);
    float height=point.y-(${ebbEstuarySurface});
    vec3 deep=mix(vec3(.074,.231,.277),vec3(.128,.298,.281),day);
    vec3 base=mix(deep,shore.rgb,shore.a);
    float fringe=.97+1.16*gust+.52*cloud;
    vec3 fog=mix(base,sky*vec3(.905,.962,.974),smoothstep(.17,fringe+1.59,height));
    rock=mix(rock,fog,mist*(.56+.24*cloud+.09*farHill));
    rock=mix(base,rock,smoothstep(.06,fringe,height));
    gl_FragColor=vec4(rock,1.);
  }
`;
const cloudInk=air+`
  varying vec4 bed;
  varying vec3 point;
  void main(){
    float day=dawn(point.xz);
    vec2 q=vec2(bed.x*bed.z+.029*moment,bed.y)+bed.w*23.6;
    float heap=wash(q*.65);
    float trail=wash(q*vec2(.98,2.43)+2.*heap);
    float fleck=detail>.5?wash(q*vec2(3.4,11.)+1.63*trail):trail;
    float level=bed.y-.32*(heap-.5)-.23*(trail-.5)-.11*(fleck-.5);
    float bank=(1.-smoothstep(.12,.926,abs(level)))*(1.-smoothstep(.188,.5,abs(bed.x-.5)));
    float cut=smoothstep(.12,.69,.45*heap+.36*trail+.19*fleck);
    float soft=1.-smoothstep(.7,1.,abs(bed.y));
    float light=smoothstep(-.512,.601,level+.46*fleck);
    vec3 low=mix(vec3(.392,.57,.647),vec3(.469,.51,.617),day);
    vec3 high=mix(vec3(.794,.86,.851),vec3(.986,.826,.628),day);
    float density=bed.w < 0. ? .32 : .83;
    gl_FragColor=vec4(mix(low,high,light),bank*cut*soft*density);
  }
`;

// Before the camera lifts, the top ray often strikes the estuary well
// inside the outer hills. Bound all four corners above water in the same
// sheared frustum as springLens, including the part behind the player.
function reach(f){
  if(!f.h||!f.w||f.phi==null||f.theta==null)return Infinity;
  const d=springDistance(f),pitch=sin(f.phi),rise=cos(f.phi),hh=f.h*.5;
  const sx=sin(f.theta),cz=cos(f.theta),slope=(f.vista||0)/d;
  if(pitch<=hh*rise*slope)return Infinity;
  const x=f.x-245,z=f.z+119,along=x*sx+z*cz,across=Math.abs(x*cz-z*sx);
  function extent(depth,top){
    const k=1+depth*slope;
    return Math.hypot(across+f.w*.5*k,along-depth*rise-top*pitch*k);
  }
  let span=0;
  for(const top of [-hh,hh]){
    const at=(f.y-ebbEstuarySurface+top*rise)/(pitch-top*rise*slope);
    if(at+d>72)return Infinity;
    span=max(span,extent(-d,top),extent(at,top));
  }
  return span+1;
}

export function springHorizon(scene){
  const root=new Group();
  root.name='SpringHorizon';root.position.set(245,0,-119);
  root.visible=false;scene.add(root);
  const az=-8.5*rad,alt=5.8*rad;
  const sun=new Vector3(sin(az)*cos(alt),sin(alt),-cos(az)*cos(alt));
  const uniforms={moment:{value:0},bloom:{value:0},detail:{value:1},reveal:{value:1},
    sweep:{value:new Vector3(0,0,-1)},sun:{value:sun},
    ridgeOrigin:{value:root.position},shoreAir:{value:0}};
  const rock=new ShaderMaterial({uniforms,vertexShader:relief,fragmentShader:cliffInk});
  const airlight=new ShaderMaterial({uniforms,vertexShader:skyVertex,fragmentShader:skyInk,side:BackSide,depthWrite:false});
  const mist=new ShaderMaterial({uniforms,vertexShader:relief,fragmentShader:cloudInk,transparent:true,depthWrite:false});
  function add(name,geometry,material){
    const mesh=new Mesh(geometry,material);
    mesh.name=name;
    mesh.layers.set(paintOnlyLayer);
    root.add(mesh);
    return mesh;
  }
  const sky=add('ClearingSky',new SphereGeometry(204,32,16),airlight);
  sky.frustumCulled=false;
  // Draw late among opaque objects. Depth testing skips covered pixels
  // without adding any draw to the reflection, shadow or outline passes.
  sky.renderOrder=4;
  const hills=ridges.map((range,i)=>{
    const mesh=add(range.name,mountains(range,i),rock);
    mesh.renderOrder=1;
    return mesh;
  });
  const clouds=add('CloudBanks',vapour(),mist);
  clouds.renderOrder=-2;
  function draw(s,t,frame){
    if(s.spring&&s.tide?.arc?.scroll?.inside){
      root.visible=false;
      return;
    }
    // The walkable sheet continues past x=328 where the lens becomes
    // orthographic. The channel is still in frame across that boundary.
    const sheet=s.spring&&s.id==='Landscape'&&frame.mode==='play'&&!frame.atlas&&!s.fight&&!s.cut;
    root.visible=!!((s.spring||frame.frontGarden)&&(frame.vista>0||sheet)&&!frame.wardrobe&&!frame.home);
    if(!root.visible)return;
    const visible=reach(frame);
    sky.visible=!Number.isFinite(visible);
    clouds.visible=visible>=57;
    for(let i=0;i<hills.length;i++)hills[i].visible=visible>=ridges[i].radius-14;
    uniforms.moment.value=frame.reduced?0:t;
    uniforms.detail.value=frame.quality===0?0:1;
    uniforms.bloom.value=max(0,min(1,frame.bloom||0));
    uniforms.shoreAir.value=frame.air??frame.survey??0;
    const q=frame.sunrise;
    uniforms.reveal.value=q?.reveal??1;
    if(q)uniforms.sweep.value.set(q.x-root.position.x,q.z-root.position.z,q.radius);
    else uniforms.sweep.value.set(0,0,-1);
  }
  // Theatre owns the geometry. Leave meshes attached for its traversal.
  draw.dispose=()=>{rock.dispose();airlight.dispose();mist.dispose();};
  return draw;
}

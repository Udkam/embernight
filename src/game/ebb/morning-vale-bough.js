import {BufferAttribute,Vector3,DoubleSide,ShaderMaterial} from '../../vendor/three.min.js';
import {fallingWater} from './morning-vale-falls.js';
import {mark,vertexTable} from './morning-vale-relief.js';
import {carpentry} from './festival-joinery.js';
import {ebbEstuarySurface as water} from './depth.js';
import {springBough,springBark} from './spring-bough.js';
import {springCurrent} from './spring-current.js';
const {sin,cos,PI,hypot}=Math;

// A weathered trunk comes out of the bank and folds back over a seep.
// Keep the sapwood on top, with slivers of the old bark on its underside.
const wood=['97816a','c6ad8a','e6d8b7','dfd9bb','c4bba5','938572','675041','80654b','594036','956c4e'];
const roots=['534338','896c4b','b99365','9f8559','5e4b34','4a362f'];
const tips=[
 [234.35,3.83,-106.67],[235.96,2.98,-105.87],[237.24,3.12,-106.63],
 [238.36,3.57,-105.68],[239.36,2.59,-105.25],[240.36,1.88,-104.88],
 [240.74,3.12,-105.39],[241.32,2.39,-105.41],[235.29,2.43,-105.36],
 [236.39,3.28,-106.71],[238.67,3.92,-106.07],[238.86,1.89,-104.97],
];

// Sweep a fluted section down a crooked taper. The growth axis turns
// continuously through each fork, while knots turn locally around it.
// Cylindrical grain coordinates stay continuous across the angular seam.
export function oldStock(b,visit=false){
 const {face}=carpentry(b),grain=vertexTable();
 const aged=visit===true?springBough(face,grain):null;
 let seed=0;
 function branch(points,n=6,palette=wood){
  if(aged)return aged.branch(points,n,palette===roots);
  // At play height the small spurs are a pixel or two wide. Keep the
  // bend at each authored joint but reserve extra rings for the old wood.
  const div=n>=9?3:n>=6?2:1,end=points.length-1,phase=++seed*1.77;
  if(n<=5)n--;
  let side=new Vector3(.186,.91,-.546),last,arc=0,previous;
  const curve=t=>{
   const k=Math.min(end-1,Math.floor(t)),u=t-k,j=Math.max(0,k-1);
   const a=points[j],p=points[k],q=points[k+1],z=points[Math.min(k+2,end)];
   return p.map((x,i)=>{
    const l=.348*(q[i]-a[i]),r=.387*(z[i]-x),w=q[i]-x;
    return x+u*(l+u*(3*w-2*l-r+u*(l+r-2*w)));
   });
  };
  for(let i=0;i<=end*div;i++){
   const t=i/div,p=curve(t);
   const a=curve(Math.max(0,t-.008)),q=curve(Math.min(end,t+.008));
   const direction=new Vector3(q[0]-a[0],q[1]-a[1],q[2]-a[2]).normalize();
   const up=new Vector3().crossVectors(direction,side).normalize();
   side=new Vector3().crossVectors(up,direction).normalize();
   if(previous)arc+=hypot(p[0]-previous[0],p[1]-previous[1],p[2]-previous[2]);
   previous=p;
   const twist=arc*.463+.37*sin(arc*2.07+phase);
   const girth=p[3]*(.91+.083*cos(t*4.1+phase)+.141*sin(arc*2.413+.27)**6);
   const row=Array.from({length:n},(_,j)=>{
    const angle=2*PI*j/n,theta=angle+twist;
    const flute=.108*sin(3*angle+1.8*arc)+.069*cos(5*angle-arc)+.084*sin(2*theta);
    const radial=new Vector3().addScaledVector(side,cos(theta)).addScaledVector(up,sin(theta));
    const point=new Vector3().fromArray(p).addScaledVector(radial,girth*(1+flute)).toArray();
    const u=arc+.08*sin(3*angle+arc)+phase;
    grain.set(point,[u,cos(angle),sin(angle),radial.x,radial.y,radial.z]);
    return point;
   });
   if(last)for(let j=0;j<n;j++){
    const k=(j+1)%n;
    face([last[j],last[k],row[k],row[j]],palette[j%palette.length],0,.955+.061*sin(arc+j));
   }
   if(!i||i===end*div)face(row,i?'a3865a':'554330');
   last=row;
  }
 }
 const trunk=[[229.56,-1.31,-105.24,.758],[230.12,.82,-105.48,.791],
  [231.26,1.54,-105.96,.628],[232.19,2.61,-106.15,.612],[233.32,2.44,-106.44,.421],
  [234.19,1.821,-106.27,.332],[235.25,1.54,-105.97,.222],[236.46,2.184,-106.12,.209],
  [237.48,1.875,-105.63,.159],[238.38,1.276,-105.33,.119],[239.42,1.561,-105.26,.107],
  [240.37,1.33,-105.45,.071],[241.19,1.67,-105.62,.053],[242.27,1.34,-105.68,.031],
  [243.32,1.47,-105.39,.012]];
 branch(trunk,10);
 const p=(i,r)=>[...trunk[i].slice(0,3),r],tip=i=>[...tips[i],.016];
 // Buttresses, a deep hollow and two strips twisting round the lower elbow.
 branch([p(3,.43),[231.44,2.16,-105.81,.379],[231.31,1.92,-105.19,.302],
  [231.96,1.02,-104.55,.194],[232.06,.65,-103.82,.117],[233.14,-.6,-103.43,.031]],7,roots);
 branch([p(2,.562),[231.24,1.27,-105.07,.32],[230.67,.82,-104.58,.294],
  [230.19,.31,-103.67,.139],[230.74,-.29,-102.77,.089],[230.64,-1.33,-102.45,.024]],6,roots);
 branch([p(2,.47),[230.29,1.49,-105.78,.39],[229.74,.61,-106.04,.267],
  [229.89,.43,-106.89,.216],[229.53,-1.22,-107.64,.032]],6,roots);
 branch([p(4,.3),[232.79,2.94,-106.21,.235],[232.06,2.72,-105.81,.21],
  [231.6,2.38,-105.66,.153],[231.54,1.83,-105.39,.076],[231.91,1.14,-105.19,.024]]);
 branch([p(3,.281),[232.85,1.93,-105.98,.194],[233.72,1.76,-105.82,.127],
  [234.33,1.39,-105.98,.124],[235.29,1.51,-105.71,.087],[236.1,2.1,-105.77,.028]]);
 branch([p(5,.118),[234.76,2.12,-106.13,.154],[235.59,1.97,-105.84,.124],
  [236.21,1.81,-105.69,.084],[237.19,2.15,-105.71,.022]],5,roots);
 // Keep the gaps between forks open enough to read from the ferry.
 const fork=[233.18,3.34,-106.51,.109],hook=[235.47,2.52,-105.84,.103];
 branch([p(4,.218),fork,[233.82,3.46,-106.38,.1],[234.13,3.79,-106.58,.046],tip(0)]);
 branch([fork,[232.61,3.58,-106.31,.081],[232.18,3.51,-106.41,.053],[231.7,3.87,-106.6,.016]],5);
 branch([fork,[233.49,4.21,-106.78,.081],[233.36,4.53,-106.91,.018]],5);
 branch([p(5,.202),[235.02,2.13,-105.97,.172],hook,[235.96,2.74,-106.06,.048],tip(1)]);
 branch([hook,[235.14,2.94,-105.57,.038],[234.83,3.12,-105.43,.017]],5);
 branch([p(6,.091),[235.43,1.36,-105.45,.128],[235.98,1.23,-105.31,.071],[236.41,.93,-105.16,.017]],5,roots);
 branch([p(7,.103),[236.79,2.69,-106.54,.119],[236.64,2.94,-106.71,.062],tip(2)]);
 const twig=[237.79,3.13,-105.53,.108];
 branch([p(8,.118),[237.93,2.56,-105.78,.097],twig,[237.88,3.57,-105.77,.062],tip(3)]);
 branch([twig,[237.34,3.32,-105.39,.082],[237.1,3.72,-105.31,.044],[236.68,3.89,-105.44,.016]],5);
 branch([p(8,.078),[238.21,2.17,-105.26,.128],[238.91,2.13,-105.32,.097],tip(4)]);
 branch([p(9,.086),[239.1,1.16,-104.96,.084],[239.95,1.37,-104.73,.054],tip(5)],5);
 const young=[239.92,2.43,-105.26,.089];
 branch([p(10,.081),[239.59,2.08,-105.31,.103],young,[240.47,2.64,-105.45,.05],tip(6)]);
 branch([young,[239.92,2.8,-105.07,.044],[239.64,3.02,-104.92,.015]],5);
 branch([p(11,.081),[240.83,2.09,-105.55,.068],[241.32,2.11,-105.51,.048],tip(7)],5);
 branch([p(12,.066),[241.99,1.91,-105.54,.038],[242.14,2.23,-105.48,.019]],5);
 // The fine shoots fork in short runs. Their reflected ends form a
 // second, smaller ring of buds beside the fully opened flowers.
 branch([hook,[235.16,2.57,-105.42,.047],tip(8)],5);
 branch([[236.64,2.94,-106.71,.053],[236.39,3.07,-106.83,.038],tip(9)],5);
 branch([[237.88,3.57,-105.77,.062],[238.39,3.75,-105.96,.038],tip(10)],5);
 branch([[238.91,2.13,-105.32,.074],[238.71,1.98,-105.04,.041],tip(11)],5);
 branch([[234.13,3.79,-106.58,.051],[234.32,4.09,-106.53,.039],[234.67,4.28,-106.66,.015]],5);
 branch([[236.79,2.69,-106.54,.069],[236.2,2.78,-106.59,.046],[235.91,3.15,-106.83,.017]],5);
 branch([[239.59,2.08,-105.31,.061],[239.27,2.41,-105.61,.044],[239.34,2.87,-105.94,.019]],5);
 branch([p(13,.046),[242.45,1.62,-105.67,.035],[242.94,1.83,-105.71,.012]],5);
 // The crown forks at unequal intervals. Short spurs keep a different
 // silhouette from the arched grain below even in the oblique ferry shot.
 branch([p(3,.363),[231.83,2.91,-105.86,.223],[231.08,2.78,-105.46,.174],
  [230.67,2.31,-105.37,.103],[229.96,2.22,-105.08,.076],[229.39,2.49,-104.63,.012]]);
 branch([[231.08,2.78,-105.46,.114],[230.79,3.26,-105.84,.082],[230.26,3.42,-106.01,.049],
  [229.94,3.24,-106.19,.021],[229.47,3.42,-106.32,.011]],5);
 branch([p(2,.348),[231.45,1.276,-105.29,.255],[231.04,1.463,-104.616,.196],
  [230.872,.84,-104.271,.117],[230.42,.567,-104.07,.082],[230.21,-.376,-103.31,.034]],7,roots);
 branch([p(3,.223),[232.37,2.32,-105.44,.154],[232.32,1.91,-105.26,.127],
  [232.85,1.46,-104.893,.072],[232.92,.956,-104.212,.031]],5,roots);
 branch([p(6,.169),[235.573,1.718,-106.316,.112],[235.616,2.089,-106.72,.081],
  [235.18,2.284,-107.04,.053],[234.92,2.937,-107.21,.026],[234.53,3.173,-107.1,.011]],5);
 branch([p(10,.08),[240.39,1.85,-104.84,.053],[241.057,1.83,-104.79,.046],
  [241.69,2.28,-104.66,.028],[242.24,2.417,-104.78,.01]],5);
 branch([p(11,.064),[240.68,1.19,-105.01,.047],[241.32,1.396,-104.97,.029],
  [241.89,1.176,-104.76,.012]],5);
 for(const [a,x,y,z,s]of [
  [[232.61,3.58,-106.31],232.29,4.02,-106.21,-1],[[233.49,4.21,-106.78],233.92,4.38,-107.19,1],
  [tips[0],234.81,4.011,-106.854,1],[tips[1],236.23,3.35,-105.63,-1],
  [tips[2],237.62,3.318,-106.76,1],[tips[3],238.64,3.757,-105.47,1],
  [tips[4],239.74,2.48,-105.469,1],[tips[6],241.01,3.63,-105.52,1],
  [[230.26,3.42,-106.01],230.08,3.79,-106.12,-1],[[231.83,2.91,-105.86],231.93,3.47,-105.69,-1],
  [[239.95,1.37,-104.73],240.121,1.763,-104.39,1],[[242.27,1.34,-105.68],242.51,1.228,-105.43,1],
 ]){
  const joint=[x,y,z,.019];
  branch([[...a,.033],[(a[0]+x)*.5-.076*s,(a[1]+y)*.5+.068,z+.068,.023],joint,
   [x+.269*s,y+.036,z-.076,.007]],4);
  branch([joint,[x-.09*s,y+.181,z-.173,.012],[x+.071*s,y+.33,z-.137,.006]],4);
 }
 aged?.crown(tips);
 return (geometry,material)=>{
  const xyz=geometry.attributes.position.array,uv=new Float32Array(xyz.length);
  const normals=geometry.attributes.normal?.array;
  const age=aged?new Float32Array(xyz.length/3*2):null;
  for(let i=0;i<xyz.length;i+=3){
   const [u,v,w,x,y,z,kind,light]=grain.get(xyz[i],xyz[i+1],xyz[i+2]);
   uv[i]=u;uv[i+1]=v;uv[i+2]=w;
   if(age){age[i/3*2]=kind;age[i/3*2+1]=light;}
   if(normals){
    // Stage faces wind upward. Preserve the original orientation on
    // the underside, where the view sees the back of a two-sided facet.
    const s=normals[i]*x+normals[i+1]*y+normals[i+2]*z<0?-.824:.824;
    normals[i]=normals[i]*.176+x*s;
    normals[i+1]=normals[i+1]*.176+y*s;
    normals[i+2]=normals[i+2]*.176+z*s;
   }
  }
  geometry.setAttribute('barkUV',new BufferAttribute(uv,3));
  if(age){
   geometry.setAttribute('barkAge',new BufferAttribute(age,2));
   springBark(material);
  }
 };
}

// The old ferry is thick with rushes. Collect the spring on a raised ledge,
// with a broken rim where its water spills down to the original estuary.
export const poolY=.74;
const centre=[236.62,poolY,-104.22];
const shoreline=`
 float waterDistance(vec2 xz) {
  vec2 delta=xz-vec2(236.62,-104.22);
  delta.y-=.27*delta.x;
  return length(delta/vec2(4.86,3.12));
 }`;
export function spring(b,pool,run){
 const {face}=carpentry(b),surface=carpentry(pool).face;
 function rock(i){
  const a=i*PI/16,r=1.025+.047*cos(5*a)+.025*sin(a*8);
  const fall=i>=7&&i<=9;
  const point=(w,h,lift)=>{
   const dx=4.86*w*cos(a);
   return mark(b,[centre[0]+dx,h,centre[2]+3.12*w*sin(a)+.27*dx],1,cos(a)*(1.-lift*.73),lift,sin(a)*(1.-lift*.68));
  };
  const crest=fall?poolY-.037:poolY+.13+.37*cos(7*a+1.97)**4+.62*Math.max(0,-sin(a));
  const chip=.034*sin(a*7+.613);
  return [point(.945,poolY-.219,.081),point(r-.042,crest-.09,.613),point(r,crest,.941),
    point(r+.043+chip,crest-.066,.647),point(r+.087,crest-.507+chip,.17),point(r+.156,water-.22,.022)];
 }
 let last=rock(0);
 for(let i=1;i<=32;i++){
  const row=i===32?rock(0):rock(i);
  for(let k=0;k<5;k++){
   face([last[k],row[k],row[k+1],last[k+1]],['345957','829257','73a051','366f58','215263'][k],
    0,.94+.16*cos(i*1.611+k));
  }
  const flat=p=>[p[0],poolY,p[2]];
  surface([centre,flat(last[2]),flat(row[2])],'348f8c');
  last=row;
 }
 fallingWater(run,true);
}

// Painted ripples stay entirely local to the spring. The waterfall feeds
// the game's existing estuary, whose depth and material are left alone.
export function springInk(clock,visit=false){
 // The raised pool picks up the same crossed strokes, with lighter silt.
 // Leave the fine white foam to the spill so reflected petals read clearly.
 const rim='vec3(.12,.119,.065)*smoothstep(.78,.94,ring)';
 const wash=visit?`float fleck;
    vec3 teal=springCurrent(p,pondTime,0.,fleck)*vec3(1.,1.17,1.03)+vec3(.036,.096,.084);
    teal+=${rim};`:`float pulse=.5+.5*sin(17.9*p.y+1.27*p.x+1.4*drift+pondTime*.83);
    float fleck=smoothstep(.83,.989,pulse)*smoothstep(.33,.79,drift);
    vec3 teal=mix(vec3(.061,.27,.304),vec3(.182,.563,.513),.54+.31*drift+.15*pulse);
    teal+=vec3(.073,.112,.095)*fleck+${rim};`;
 return new ShaderMaterial({
  side:DoubleSide,uniforms:{pondTime:clock},
  vertexShader:`
   varying vec2 streamPos;
   void main(){
    streamPos=position.xz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:shoreline+(visit?springCurrent:'')+`
   varying vec2 streamPos;
   uniform float pondTime;
   void main(){
    vec2 p=streamPos;
    float drift=sin(3.11*p.x+4.21*p.y-pondTime*.49);
    float ring=waterDistance(p)+.023*drift;
    ${wash}
    teal*=1.-smoothstep(.847,1.,ring)*.59;
    gl_FragColor=vec4(teal,1.);
   }`
 });
}

// Blossom geometry is never attached to the unreflected stock. Its centre
// shares the exact end of a limb, even in a tilted or portrait view.
export function reflectedBlooms(b){
 const {face}=carpentry(b);
 for(const [i,tip]of tips.entries()){
  const [x,y,z]=tip,r=i<8?.368+.161*sin(i*1.123)**2:.191+.093*sin(i*.9)**2;
  const at=(a,t,v)=>[x+r*t*cos(a),y+r*v,z+.678*r*t*sin(a)];
  for(let j=0;j<5;j++){
   const a=2*PI*j/5+i*1.36;
   face([tip,at(a-.48,.772,.3),at(a-.28,1.08,.33),at(a+.316,1.02,.29),at(a+.49,.614,.176)],
    j%2?'fff1c9':'f5ebd1',.39);
   face([at(a-.61,.364,.14),tip,at(a+.366,.41,.11)],'ffc14c',.75);
  }
 }
}

// Project along the orthographic sightline. Clip both blossoms and limbs
// at the basin rim, even at the widest yaw. No second world render.
export function waterInk(clock){
 return new ShaderMaterial({
  side:DoubleSide,vertexColors:true,transparent:true,depthWrite:true,
  uniforms:{pondTime:clock,waterY:{value:water},springY:{value:poolY}},
  vertexShader:`
   uniform float pondTime,waterY,springY;
   varying vec3 reflected;
   varying vec3 pigment;
   varying float petal;
   void main(){
    vec3 p=(modelMatrix*vec4(position,1.)).xyz;
    vec3 eye=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
    float level=max(waterY,springY);
    float height=p.y-level;
    petal=1.-uv.y;
    p.xz+=eye.xz*height/max(.39,eye.y);
    p.x+=.031*sin(8.6*p.z+pondTime*1.28)+.022*sin(17.2*p.z-.78*pondTime);
    reflected=vec3(p.x,height,p.z);
    pigment=color.rgb;
    p.y=level+.028+.021*petal-.0014*height;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:shoreline+`
   varying vec3 reflected;
   varying vec3 pigment;
   varying float petal;
   uniform float pondTime;
   void main(){
    float ring=waterDistance(reflected.xz);
    if(reflected.y<.04||ring>.982)discard;
    float glint=.5+.5*sin(24.*reflected.z+1.22*reflected.x+pondTime);
    vec3 ink=vec3(.019,.065,.116)+pigment*.126;
    vec3 flower=pow(pigment,vec3(.4545))*(.94+.06*glint);
    float fade=1.-smoothstep(.9,.982,ring);
    gl_FragColor=vec4(petal>.1?flower:ink,(petal>.1?.94:.72)*fade);
   }`
 });
}

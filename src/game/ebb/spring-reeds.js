import {BufferAttribute,BufferGeometry,DoubleSide,Float32BufferAttribute,Group,Mesh,
 ShaderMaterial,Vector3,Vector4} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {ebbEstuarySurface as water} from './depth.js';

const {cos,sin,PI,min,max,hypot,floor}=Math;
const unit=x=>max(0,min(1,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const between=(p,q,t)=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t),lerp(p[2],q[2],t)];
const shift=([x,y,z],dx,h,dz)=>[x+dx,y+h,z+dz];
const moss=0,sedge=50,shoot=100,grain=150,cane=200,fallen=250;

// Surveyed water pockets in world X,Z. Each stroke is a separate low bank.
// Ends, half span, crest, leaf height, tussocks, ears, then bamboo stations
// [distance fraction, height, lean in X]. Leave the two forks and the
// opening under the returning root clear, including before it has grown.
const banks={
 Ferry:[
  [214.65,-90.7,215.12,-95.87,.72,-.12,.83,17,4],
  [215.49,-95.94,217.1,-98.83,.65,.07,.61,10,0],
  [236.05,-100.04,237.56,-98.21,.54,-.066,1.13,12,2],
  [237.72,-98.29,238.95,-96.56,.69,.096,1.56,18,2],
  [239.2,-89.74,241.74,-91.38,.74,-.15,.71,10,3]
 ],
 Terrace:[
  [223.01,-102.59,222.92,-106.26,.45,.23,.74,14,4],
  [221.68,-113.15,221.37,-114.68,.44,.32,.64,9,0],
  [228.49,-114.12,227.89,-116.47,.58,.11,.79,8,0],
  // WindField's west ramp now crosses the old south end of this bank.
  // Keep even the bowed sprays behind its outer shoulder.
  [210.06,-129.06,210.73,-131.64,.93,.62,.83,17,0,
   [[.14,2.5,-.42],[.26,3.9,-.27],[.35,3.06,.08],[.59,5.51,.09],[.72,4.63,-.58],[.87,2.98,.26]]],
  [228.35,-116.34,232.44,-117.82,.62,.16,.55,12,0],
  [241.42,-126.19,245.19,-124.9,.54,.31,.82,11,4]
 ],
 Dew:[
  [243.16,-91.83,247.68,-92.99,.81,-.47,1.02,20,3],
  [249.45,-93.64,256.78,-93.84,.66,-.46,.79,27,3],
  [242.26,-97.29,245.71,-98.58,.73,-.31,1.08,20,2],
  [257.38,-99.37,259.18,-100.4,.64,-.29,.82,9,3],
  // Tucked into the gap between the dyer's ledge and the runoff, then
  // behind the outer flake. Keep the rill itself and both road lips bare.
  [266.69,-83.63,267.3,-83.35,.46,-.072,.67,5,0],
  [278.12,-83.62,277.78,-82.27,.48,-.061,.61,7,0]
 ],
 Rain:[
  [259.38,-122.22,259.71,-126.95,.84,-.65,.82,18,4],
  [260.01,-116.2,263.41,-112.14,.96,-.53,.88,15,3],
  [254.17,-148.25,258.74,-150.71,.93,.19,.57,12,0],
  [257,-128.46,261.67,-126.08,.73,-.17,.47,14,0],
  [271.29,-126.31,274.07,-128.5,.96,.12,.67,11,0,
   [[.19,2.48,.21],[.54,3.8,.38],[.66,3.21,-.27],[.86,2.67,.49]]]
 ],
 // South of the eastbound walk. This fan passes the lens as the
 // traveller rounds the ferry, with open water behind the upper sprays.
 Screen:[[239.77,-90.19,243.31,-90.4,1.05,-.23,.68,12,0,
   [[.13,2.55,-.67],[.26,3.78,-.79],[.32,3.19,.26],[.68,4.41,.82],[.77,3.33,.62]]]]
};

// Each quality cuts the same index buffer at a whole plant or leaf.
// Keep pigment off 'color', which the canal selects for its reflection.
function planting(seed){
 const positions=[],anchors=[],tints=[],levels=[[],[],[]];
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const byte=v=>max(0,min(255,v+.5|0));
 function point(p,root,weight,kind,rgb,k=1){
  positions.push(...p);anchors.push(...root,weight);
  tints.push(byte((rgb>>16)*k),byte((rgb>>8&255)*k),byte((rgb&255)*k),kind);
  return positions.length/3-1;
 }
 function finish(){
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(positions,3));
  g.setAttribute('anchor',new Float32BufferAttribute(anchors,4));
  g.setAttribute('tint',new BufferAttribute(new Uint8Array(tints),4,true));
  g.setIndex(levels.flat());
  g.computeBoundingBox();g.computeBoundingSphere();g.boundingSphere.radius+=.85;
  let end=0;
  return {g,counts:levels.map(indices=>end+=indices.length)};
 }
 return {point,levels,rand,finish};
}

// A rounded, broken crest with dark skirts sunk below the actual estuary.
// Interpolate on the two emitted triangles, including the drooping ends,
// so roots stay attached even when seen across the water at grazing angles.
function bed({point,levels},x,z,x1,z1,width,peak){
 const length=hypot(x1-x,z1-z),dx=(z1-z)/length,dz=(x-x1)/length;
 const steps=Math.ceil(length/.33),rows=[],index=levels[0];
 const tones=[0x122730,0x204041,0x365e50,0x61805b,0x486c50,0x243f3d,0x152630];
 for(let i=0;i<=steps;i++){
  const t=i/steps,s=t*length,crest=sin(PI*t)**.51;
  const run=.13*sin(s*2.03+x)+.064*sin(z+s*4.63);
  const ridge=lerp(water-.055,peak,unit(1.62*crest))+.079*cos(z+3.6*s);
  const row=[];
  for(let j=0;j<7;j++){
   const v=j/3-1,edge=Math.abs(v),fleck=sin(1.711*i+3.15*j+x);
   const d=width*(v*(.17+.64*crest+.091*fleck)+run+.026*cos(i+2*j));
   const h=!i||i===steps||!j||j===6?water-.32:ridge-edge**2*(ridge-water+.23)+.043*fleck;
   const p=[lerp(x,x1,t)+dx*d,h,lerp(z,z1,t)+dz*d];
   row.push(p);
   const a=point(p,p,0,moss,tones[j],.91+.16*fleck+.098*cos(3.2*s));
   if(i&&j)index.push(a-8,a-1,a-7,a-1,a,a-7);
  }
  rows.push(row);
 }
 return (t,v)=>{
  const u=t*steps,w=3+2*v,i=floor(u),j=floor(w);
  const a=u-i,b=w-j,flip=a+b>1;
  const p=flip?rows[i+1][j+1]:rows[i][j],q=rows[i+1][j],r=rows[i][j+1];
  const at=k=>p[k]+(q[k]-p[k])*(flip?1-b:a)+(r[k]-p[k])*(flip?1-a:b);
  return [at(0),at(1)-.021,at(2)];
 };
}

// Long tapering blades curve out of a compressed fan. Two folded basal
// leaves catch light along their midribs. New leaves unfold inside that fan.
function tuft({levels,point,rand},root,h,angle,ear){
 const tint=[0x699984,0x81a17a,0x589b8b,0x9daf85][floor(4*rand())];
 for(let i=0;i<14;i++){
  const wide=i<2,fresh=i>=11,kind=fresh?shoot:sedge;
  const index=levels[i<5||i===11?0:i<9||i===12?1:2];
  const a=angle+i*2.39996+.41*rand(),x=cos(a),z=sin(a);
  const length=h*(wide?.51+.25*rand():.64+.48*rand())*(fresh?1.19:1);
  const reach=h*(wide?.34+.14*rand():.12+.29*rand())*(fresh?.63:1);
  const width=(.48+.52*h)*(wide?.076:.017+.019*rand());
  const colour=fresh?0x69d5aa:wide?0x4a9078:tint;
  const light=.8+.23*rand(),arc=wide?.45:.1+.18*rand();
  let l,r,m;
  for(let j=0;j<4;j++){
   const u=j/3,k=u*(.34+.66*u),d=reach*k,bend=sin(u*PI);
   const y=length*(u+arc*bend),w=width*(j===0?.46:j===1?1:.69);
   const tip=shift(root,d*x+h*.11*k,y,d*z-.053*k);
   const flex=u*u*h*(wide?.51:.96);
   const dye=j===0?0x173e40:colour,shade=light*(.52+.53*u);
   if(j===3){
    const end=point(tip,root,flex,kind,dye,light*1.1);
    if(wide)index.push(l,m,end,m,r,end);else index.push(l,r,end);
    break;
   }
   const a=point(shift(tip,-w*z,0,w*x),root,flex,kind,dye,shade*.82);
   const b=point(shift(tip,w*z,-.24*w,-w*x),root,flex,kind,dye,shade);
   if(wide){
    const c=point(shift(tip,0,w*.47,0),root,flex,kind,dye,shade*1.31);
    if(j)index.push(l,m,a,a,m,c,m,r,c,c,r,b);
    m=c;
   }else if(j)index.push(l,r,a,a,r,b);
   l=a;r=b;
  }
 }
 if(ear)plume(levels[0],point,root,h*(1.27+.51*rand()),rand());
}

// The seed comb follows the last part of the bent stem, alternating short
// and long awns. Each barb starts on the exact centreline of its segment.
function plume(index,point,root,h,phase){
 const head=[],lean=.115+.102*phase,turn=sin(phase*6)*.127;
 for(const u of [0,.34,.63,.79,.88,.95,1]){
  const p=shift(root,h*lean*u*u,h*(u-.79*max(0,u-.86)**2),h*turn*u*u);
  const w=.016-.007*u,weight=h*.62*u*u;
  const a=point(shift(p,-w,0,-w*.52),root,weight,grain,0x554a35,.69+.42*u);
  const b=point(shift(p,w,0,w*.52),root,weight,grain,0xb6ac73,.66+.34*u);
  if(head.length)index.push(a-2,b-2,a,a,b-2,b);
  head.push([p,weight]);
 }
 for(let i=0;i<12;i++){
  const k=3+floor(i/4),t=(i%4)/4,sign=i%2?1:-1;
  const p=between(head[k][0],head[k+1][0],t),w=lerp(head[k][1],head[k+1][1],t);
  const v=h*(1-.048*i),x=v*(.079*sign+.061),z=v*.062*cos(i*2.4);
  const a=point(p,root,w,grain,0x917d58);
  const b=point(shift(p,x*.68+.021,.067*v,z*.57+.014),root,w,grain,0xd9bd84);
  const c=point(shift(p,x,.142*v,z),root,w,grain,0xffe1a6);
  const d=point(shift(p,x*.59-.021,.057*v,z*.64-.012),root,w,grain,0xf8cf83);
  index.push(a,b,c,a,c,d);
 }
}

// Split culms, joint collars and drooping sprays. Keep one pivot through
// every fork so the branches ride the wind with their parent cane.
function bamboo({levels,point,rand},root,h,lean){
 const index=levels[0],slope=.28*rand()-.14,n=7;
 const at=t=>shift(root,t*(lean+.19*sin(3.7*t)),h*t,t*slope);
 const flex=t=>.78*t*t;
 let last;
 function ring(t,width,dye){
  const p=at(t),row=[];
  for(let i=0;i<5;i++){
   const a=2*PI*i/5;
   row.push(point(shift(p,width*cos(a),0,width*sin(a)),root,flex(t),cane,dye,.78-.25*cos(a)));
  }
  if(last)for(let i=0;i<5;i++){
   const j=(i+1)%5;
   index.push(last[i],row[i],last[j],last[j],row[i],row[j]);
  }
  last=row;
 }
 ring(0,.051,0x254840);
 for(let j=1;j<=n;j++){
  const t=j/n,r=.046-.034*t;
  ring(t-.009,r,0x3e7461);ring(t,r*1.31,0x86a571);
  if(j<4)continue;
  const base=at(t),sign=j%2?1:-1,span=.42+.35*rand();
  const branch=u=>shift(base,sign*u*span,.47*sin(u*1.82),u*(.31-.14*sign));
  const branchFlex=u=>flex(t)+u*.17;
  let a,b;
  for(let i=0;i<=4;i++){
   const u=i/4,p=branch(u),w=branchFlex(u);
   const l=point(p,root,w,cane,0x466956);
   const r=point(shift(p,0,.026-.016*u,.016),root,w,cane,0x70915a);
   if(i)index.push(a,b,l,l,b,r);
   a=l;b=r;
   if(!i)continue;
   for(const side of [-1,1]){
    const f=.69+.53*rand(),dx=sign*(.19+.26*u)*f,dz=side*(.17+.14*rand());
    const pitch=.15-.22*u+.11*rand(),light=.74+.35*rand();
    const tip=shift(p,dx,pitch-.44*f,dz);
    const ridge=shift(p,.53*dx,pitch,.51*dz);
    const shade=side<0?0x3d7867:0x62937b;
    const v=point(ridge,root,w+.11,cane,shade,light*1.35);
    const m=point(shift(ridge,.022,-.036,.083*f),root,w+.11,cane,shade,light*.94);
    const o=point(shift(ridge,-.022,-.041,-.083*f),root,w+.11,cane,shade,light*.72);
    const end=point(tip,root,w+.27,cane,shade,light);
    levels[side<0?1:0].push(l,m,v,l,v,o,v,m,end,v,end,o);
   }
  }
 }
}

// Tiny cushions bridge the bare rock and the foot of the grass. These
// stay still, including the flecks tucked below the dark waterline.
function lichen({point,levels,rand},root){
 const scale=.05+rand()*.087;
 const cap=point(shift(root,.02,scale*.81,0),root,0,moss,0x92ac61);
 const base=point(root,root,0,moss,0x273e36);
 let start,prev;
 for(let i=0;i<=6;i++){
  const a=i*PI/3,r=scale*(.63+.47*rand());
  const p=shift(root,cos(a)*r,scale*(.38+.12*rand()),sin(a)*r*.81);
  const now=i===6?start:point(p,root,0,moss,0x547547,.72+.52*rand());
  if(i)levels[2].push(prev,cap,now,prev,base,now);
  else start=now;
  prev=now;
 }
}

function patch(b,[x,z,x1,z1,width,peak,height,count,ears,grove=[]]){
 const soil=bed(b,x,z,x1,z1,width,peak),{rand}=b;
 // Two unequal lobes separated by a notch. Smaller satellites break the
 // silhouette on the outside edge, where darker wet stones show through.
 const knot=.32+.13*rand(),bearing=rand()*2*PI;
 for(let i=0;i<count;i++){
  const u=(i+.19+.59*rand())/count,first=u<knot;
  const r=first?u/knot:(u-knot)/(1-knot);
  const t=first?.066+r*(knot-.111):knot+.063+r*(.885-knot);
  const clump=sin(r*PI),v=(rand()-.5)*1.14+.18*sin(t*7.7);
  const h=height*(.55+.53*clump)*(.71+.37*rand())*(first?.84:1);
  const root=soil(t,v),seed=ears&&i%ears===0&&clump>.37;
  tuft(b,root,h,bearing+.59*rand(),seed);
  lichen(b,soil(t,.52*sin(i*2.61)+.18));
 }
 for(const [t,h,lean] of grove)bamboo(b,soil(t,.14*cos(t*39)),h,lean);
}

// Paving at the ferry is a single cap at .005 m (mayfly-ferry). Fallen
// leaves touch that plane at the heel. The midrib and two curled sides
// lift separately so the low lens catches the thin, dry edge.
function drifts({levels,point,rand},x,z,endX,endZ,spread,count){
 const heading=Math.atan2(endZ-z,endX-x);
 const swatches=[0x874438,0x793f37,0xac784a,0x967446,0x786b4b,0x776246,0xac613b,0x98523a];
 for(let i=0;i<count;i++){
  const s=(i+rand())/count,k=sin(s*PI),fold=sin(i*3.72+x);
  const t=s+.064*k*sin(13*s+z),d=spread*(.39*cos(t*8)+k*(rand()-.5)+.16*fold);
  const root=[lerp(x,endX,t)-sin(heading)*d,.005,lerp(z,endZ,t)+cos(heading)*d];
  const a=heading+.97*sin(6*t)+2.38*(rand()-.5)+(fold<-.52?PI:0);
  const u=cos(a),v=sin(a),length=.19+.16*rand(),width=length*(.134+.093*rand());
  const dye=swatches[floor(rand()*swatches.length)];
  const leaf=(r,w,y,lit)=>point(shift(root,length*r*u-w*width*v,length*y,length*r*v+w*width*u),
    root,r*.12,fallen,dye,lit);
  const heel=leaf(0,0,0,.43),rib=leaf(.46,0,.082+.026*fold,.91),tip=leaf(1,.31*fold,.115+.048*fold,1.08);
  const index=levels[i%3===2?1:0];
  // A narrow contact shadow stays on the paving when the tip lifts.
  const shade=(r,w)=>point(shift(root,length*r*u-w*width*v,.002,length*r*v+w*width*u),
    root,0,fallen,0x453c35);
  index.push(heel,shade(.34,-.84),shade(.74,.17),heel,shade(.74,.17),shade(.35,.98));
  for(const side of [-1,1]){
   const l=leaf(.24,side*.72,.026,side<0?.63:.76);
   const notch=leaf(.45+.046*fold*side,side,.047,side<0?.81:1.03);
   const r=leaf(.69+.07*fold,side*.68+.15*fold,.085,side<0?.98:1.14);
   index.push(heel,l,rib,l,notch,rib,notch,r,rib,r,tip,rib);
  }
 }
}

function ferryCourt(b){
 // Planted seams around the sluice and the wet bend. Leave the worn Y,
 // the two inlaid sills, the six lamps and the traveller's centre bare.
 for(const [x,z,u,v,spread,size,n,ears] of [
  [219.63,-99.09,220.73,-99.41,.33,.63,10,4],
  [220.91,-99.56,222.89,-100.64,.43,.84,19,3],
  [218.51,-94.91,220.24,-94.48,.49,.56,12,0],
  [221.87,-95.48,222.41,-96.87,.39,.44,9,0],
  [229.56,-101.18,232.13,-100.24,.39,.79,16,4],
  [230.92,-96.91,233.15,-97.58,.52,.38,10,0],
  [234.14,-97.97,236.02,-96.22,.57,.69,16,4],
  [234.05,-89.08,232.96,-87.12,.62,.51,13,0],
  [222.65,-87.64,224.72,-88.39,.48,.34,10,0]
 ]){
  for(let i=0;i<n;i++){
   const t=(i+b.rand())/n,d=spread*(b.rand()-.5);
   const root=[lerp(x,u,t)+d,.005,lerp(z,v,t)+.18*cos(7*t)+.63*d];
   const h=size*(.51+.43*sin(t*PI))*(.72+.39*b.rand());
   tuft(b,root,h,t*4.81,ears&&i%ears===1);
   lichen(b,root);
  }
 }
 for(const stroke of [
  [221.73,-97.45,223.97,-94.42,.87,17],
  [222.95,-93.84,224.46,-91.47,.66,13],
  [223.37,-89.19,225.76,-90.21,.82,12],
  [229.06,-89.69,231.86,-89.23,1.14,15],
  [228.98,-95.49,232.25,-96.85,.78,16],
  [230.19,-99.21,234.12,-98.41,.76,16],
  [228.05,-88.27,230.84,-87.57,.94,9]
 ])drifts(b,...stroke);
}

// The phase is continuous across batches. A slower, wider gust sends the
// fine leaf tips after the stalks. Root position drives both the temporary
// pulse and the lasting return of colour, independently of camera motion.
const vertexShader=`
 attribute vec4 anchor,tint;
 uniform vec3 traveller;
 uniform vec4 sweep;
 uniform float moment,motion,vista,bloom,reveal,pulse,reach;
 varying vec3 ink;
 void main(){
  vec3 p=position;
  vec2 root=anchor.xz;
  float flex=anchor.w;
  vec2 delta=root-traveller.xz,radial=root-sweep.xy;
  float span=length(radial),nearby=length(delta);
  float family=tint.a*5.1;
  float bamboo=1.-step(.5,abs(family-4.));
  float bud=1.-step(.5,abs(family-2.));
  float grain=1.-step(.5,abs(family-3.));
  float seed=fract(13.29*root.x+37.48*root.y);
  float arrival=smoothstep(-.4,3.4,sweep.z-span)*step(.01,sweep.z);
  float day=mix(.26*bloom+.74*arrival*reveal,1.,smoothstep(.79,1.,bloom));
  float crest=sweep.w*(1.-smoothstep(.0,3.82,abs(pulse-span)));
  float fresh=smoothstep(seed*1.71,4.7+seed*2.3,sweep.z-span)*reveal;
  if(sweep.z<0.)fresh=bloom;
  if(family>4.5){
   // The heel holds fast while a passing wave lifts the curled tip.
   p.y+=flex*(.074+.19*crest+.066*sin(moment*2.8+seed*6.28))*motion;
  }else if(family>.5){
   float growth=mix(1.,.006+.994*fresh,bud);
   vec3 local=p-anchor.xyz;
   float pitch=dot(root,vec2(.89,-.43))-moment*2.21;
   float swell=sin(.473*pitch+sin(.352*root.y-.77*moment));
   float curl=sin(pitch+flex*.83)+.34*sin(pitch*2.1+seed*3.+flex);
   float push=(1.-smoothstep(.39,2.08,nearby))*(1.-bamboo);
   vec2 wind=vec2(.119,.036)*(.64+.6*swell+.64*curl);
   vec2 beat=.31*crest*radial/max(.32,span);
   vec2 touch=.47*push*delta/max(.13,nearby);
   // A passing paw takes precedence over a headwind. Cap lateral travel
   // against the measured clearance even when all three inputs coincide.
   vec2 bend=motion*(wind+beat)*(1.-push)+touch*mix(.28,1.,motion);
   vec2 deflect=flex*bend/max(1.,length(bend)/.36);
   local.xz+=deflect;
   local.y-=min(.27*max(0.,local.y),.61*dot(deflect,deflect));
   // Let the taller foreground canes bow under the travelling eye line.
   // Compare projected X at the player's depth through the lens change.
   vec4 foot=modelViewMatrix*vec4(anchor.xyz,1.);
   vec4 eye=modelViewMatrix*vec4(traveller,1.);
   float ratio=(projectionMatrix*foot).w/max(.001,(projectionMatrix*eye).w);
   float gap=abs(foot.x-eye.x*ratio);
   float ahead=smoothstep(.05,.95,foot.z-eye.z);
   float room=1.-smoothstep(.99+.72*bamboo,2.74+.7*bamboo,gap);
   local.y*=1.-ahead*room*mix(.61,.75,bamboo);
   p=anchor.xyz+growth*local;
  }
  float farBank=smoothstep(reach-6.,reach,nearby);
  p.y-=farBank*8.;
  vec3 tone=tint.rgb;
  float warmth=day*(family>4.5?.24:1.);
  tone=mix(tone,tone*vec3(1.32,1.11,.85)+vec3(.026,.019,.006),warmth);
  tone+=bud*vec3(.013,.082,.074)*fresh;
  tone+=vec3(.17,.142,.058)*crest*(.18+flex);
  tone*=.95+.106*sin(dot(root,vec2(1.27,.84))-.44*moment+flex*2.8);
  tone+=grain*vec3(.081,.071,.046)*day;
  float air=smoothstep(14.,35.,nearby)*vista;
  ink=mix(tone,vec3(.33,.49,.52),air*.42);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`;
const fragmentShader=`
 varying vec3 ink;
 void main(){
  gl_FragColor=vec4(ink,1.);
 }`;

export function springReeds(scene){
 const root=new Group();
 root.name='SpringReeds';root.visible=false;scene.add(root);
 const u={traveller:{value:new Vector3()},sweep:{value:new Vector4()},
  moment:{value:0},motion:{value:1},vista:{value:0},bloom:{value:0},
  pulse:{value:0},reveal:{value:1},reach:{value:0}};
 const material=new ShaderMaterial({uniforms:u,vertexShader,fragmentShader,side:DoubleSide,toneMapped:false});
 const plots=Object.entries(banks).map(([name,beds],i)=>{
  const b=planting(717+911*i);
  for(const stroke of beds)patch(b,stroke);
  if(name==='Ferry')ferryCourt(b);
  const {g,counts}=b.finish();
  const mesh=new Mesh(g,material);
  mesh.name='SpringReeds'+name;
  mesh.layers.set(paintOnlyLayer);
  root.add(mesh);
  return {mesh,counts,box:g.boundingBox};
 });
 function draw(s,t,f){
  const p=s.p;
  root.visible=!!(s.spring&&p&&!f.wardrobe&&!f.home);
  if(!root.visible)return;
  const q=f.sunrise,detail=f.quality===0?0:f.quality===2?2:1;
  const vista=unit(f.vista||0),reach=max(21,(f.w||0)*.66)+vista*16;
  u.traveller.value.set(p.x,(p.floor||0)+(p.z||0)+.79,p.y);
  u.moment.value=f.reduced?0:t;
  u.motion.value=f.reduced?0:1;
  u.bloom.value=unit(f.bloom||0);
  u.vista.value=vista;u.reach.value=reach;
  u.reveal.value=q?.reveal??1;
  u.pulse.value=q?.pulseRadius??q?.radius??0;
  if(q)u.sweep.value.set(q.x,q.z,q.radius,f.reduced?0:unit(q.strength||0));
  else u.sweep.value.set(0,0,-1,0);
  for(const {mesh,counts,box} of plots){
   const dx=max(0,box.min.x-p.x,p.x-box.max.x),dz=max(0,box.min.z-p.y,p.y-box.max.z);
   mesh.visible=dx*dx+dz*dz<reach*reach;
   if(mesh.visible)mesh.geometry.setDrawRange(0,counts[detail]);
  }
 }
 // Theatre visits attached meshes once to collect and dispose all geometry.
 draw.dispose=()=>material.dispose();
 return draw;
}

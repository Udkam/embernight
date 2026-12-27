import {BufferAttribute,BufferGeometry,DoubleSide,DynamicDrawUsage,Mesh,ShaderMaterial} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {springDistance} from './spring-lens.js';

const {PI,sin,cos,min,max,hypot,atan2,abs}=Math;
function smooth(a,b,x){
 const t=max(0,min(1,(x-a)/(b-a)));
 return t*t*(3-2*t);
}

// Release, time to clear the gorge, span, ledge offset, fall, wing beats/s.
// One pair leaves the seam together. The smaller bird drops below the
// other two before catching the same rising air.
const flock=[
 [.41,2.34,.773,0,1.14,4.38],
 [.58,2.48,.683,1.02,.73,4.02],
 [.77,2.24,.598,-.34,1.86,4.69]
];
const firstDownstroke=88/120;
const vertices=24,faces=[];
for(let n=0;n<flock.length;n++){
 const v=n*vertices;
 // Keel, chest and tapered fork. The roots of the two wings share
 // the shoulders so the silhouette stays closed during the upstroke.
 faces.push(v,v+1,v+2,v,v+2,v+3,v+1,v+2,v+4,v+3,v+4,v+2,v+1,v+4,v+3,
            v+1,v+4,v+5,v+5,v+4,v+6,v+6,v+4,v+7,v+7,v+4,v+3);
 for(let i=v+8;i<v+vertices;i+=8)for(let j=i;j<i+6;j+=2){
  faces.push(j,j+1,j+2,j+1,j+3,j+2);
 }
}

function build(group,light){
 const g=new BufferGeometry(),mat=light?.material()??new ShaderMaterial();
 const size=vertices*flock.length;
 g.setIndex(faces);
 g.setAttribute('position',new BufferAttribute(new Float32Array(size*3),3).setUsage(DynamicDrawUsage));
 g.setAttribute('feather',new BufferAttribute(new Float32Array(size*2),2).setUsage(DynamicDrawUsage));
 Object.assign(mat,{transparent:true,depthTest:true,depthWrite:false,vertexColors:false,
   side:DoubleSide,forceSinglePass:true,toneMapped:false,uniforms:{},
   vertexShader:`
    attribute vec2 feather;
    varying vec2 ink;
    void main(){
      ink=feather;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying vec2 ink;
    void main(){
      gl_FragColor=vec4(mix(vec3(.023,.055,.071),vec3(.325,.372,.345),ink.x),ink.y);
    }`});
 const mesh=new Mesh(g,mat);
 mesh.name='ScrollCliffSwifts';mesh.renderOrder=1;mesh.layers.set(paintOnlyLayer);
 mesh.frustumCulled=false;
 group.add(mesh);
 return mesh;
}

// Use the same projected separation as the blended lens. The flight
// itself is fixed in world metres, even when the traveller turns away.
function clearance(f,q,pass,floor,x,y,z){
 const st=sin(f.theta),ct=cos(f.theta),sp=sin(f.phi),cp=cos(f.phi);
 const slope=f.vista?f.vista/springDistance(f):0;
 const dx=q.ox+pass.x-f.x,dz=q.oz+pass.z-f.z;
 const across=(dx+x)*ct-(dz+z)*st,along=(dx+x)*st+(dz+z)*ct;
 const w=1-slope*(along*cp+(y-f.y)*sp);
 if(w<.4)return 0;
 const u=across/w,v=((y-f.y)*cp-along*sp)/w;
 const edge=1-smooth(.385,.474,max(abs(u/f.w),abs(v/f.h)));
 function away(a,b,c,r){
  const depth=a*st+c*ct,d=1-slope*(depth*cp+b*sp);
  return smooth(r,r+1.45,hypot(u*d-(a*ct-c*st),v*d-(b*cp-depth*sp)));
 }
 const b=pass.bird;
 const actor=away(q.ox+q.x-f.x,floor+1-f.y,q.oz+q.z-f.z,2.7);
 // Use a steady flight envelope instead of dimming and re-lighting the
 // swifts with each beat. Allow extra room for a longer primary fan.
 const radius=max(2.8,1.36*(b.size||0),.5*b.span+.37);
 return edge*actor*away(q.ox+b.x-f.x,b.y-f.y,q.oz+b.z-f.z,radius);
}

function swift(g,slot,i,age,mirror,f,q,p,floor){
 const [start,flight,span,offset,drop,hz]=flock[i];
 const t=age-start,u=t/flight;
 if(u<=0||u>=1)return false;
 // The longer western spur sweeps across the northbound glide. Turn
 // with its axis and peel outward. Start high before dropping off the lip.
 const arc=sin(PI*u),sweep=cos(PI*u);
 const west=mirror<0&&p.ux*p.uz>0;
 const lean=west?1.2-atan2(abs(p.uz),abs(p.ux)):0;
 const ca=cos(lean),sa=sin(lean),bend=west?1.54:0;
 const lip=west?7.08:mirror<0?5.72:6.8-.65*smooth(.64,.46,abs(p.ux));
 const lateral=lip+bend*u*u+.55*offset+.28*u-.72*arc;
 const along=-5.43+.36*offset-8.45*u+1.13*arc;
 const x=mirror*(lateral*ca-along*sa),z=lateral*sa+along*ca;
 const high=max(12.07,7.61+(p.perch?.y||0));
 const y=high+.75*(1-u)**3+.52*offset-.65*drop*arc+u*(1.39*u-.95);
 // Keep toe-off clear even when the entire ledge is in frame. The first
 // downstroke stirs the birds in succession without shifting their paths
 // through the rock or adding three more sounds.
 const stir=age-firstDownstroke-.05*i;
 const fade=smooth(0,.16,stir)*(1-smooth(.69,1,u))*clearance(f,q,p,floor,x,y,z);
 if(!(fade>=.016))return false;
 const du=.28+2*bend*u-.72*PI*sweep,dv=-8.45+1.13*PI*sweep;
 const yaw=atan2(du*sa+dv*ca,mirror*(du*ca-dv*sa));
 const pitch=atan2(2.78*u-.95-2.25*(1-u)**2-.65*drop*PI*sweep,hypot(du,dv));
 const bank=mirror*(.18+.56*arc-.41*smooth(.52,.87,u));
 // A short accelerating burst gives way to a long glide. The primaries
 // lag the wrist and fold back during recovery. Pitch bends the keel.
 const beat=2*PI*(t*hz-.22*t*t)+i*.87;
 const active=1-smooth(.28,.46,u);
 const flap=active*sin(beat),tip=active*sin(beat-.83);
 const tuck=active*(.5+.5*cos(beat));
 const cp=cos(pitch),sp=sin(pitch),cb=cos(bank),sb=sin(bank),cy=cos(yaw),sy=sin(yaw);
 const {position,feather}=g.attributes;
 let j=slot*vertices;
 function place(a,b,c,light){
  const side=b*cb-c*sb,up=b*sb+c*cb,forward=a*cp-up*sp;
  position.setXYZ(j,x+span*(forward*cy-side*sy),y+span*(a*sp+up*cp-.015*flap),
    z+span*(forward*sy+side*cy));
  feather.setXY(j++,light,fade*(.89-.15*u));
 }
 place(.213,0,.019,.18);place(.042,-.058,0,0);place(.075,0,.052,.32);
 place(.042,.058,0,0);place(-.139,0,-.024,.05);
 place(-.29,-.072,.018,.05);place(-.213,0,.005,.01);place(-.29,.072,.018,.05);
 for(const side of [-1,1]){
  const elbow=.039+.107*flap,wrist=elbow+.067*tip;
  const width=1-.13*flap*flap-.16*tuck;
  place(.094,.024*side,.013,.32);place(-.101,.027*side,-.012,.04);
  place(.123,.187*side,elbow,.48);place(-.056,.197*side,elbow-.042,.03);
  place(.04-.094*tuck,.341*side*width,wrist,.21);place(-.093-.09*tuck,.35*side*width,wrist-.026,0);
  place(-.159-.125*tuck,.514*side*width,wrist+.083*tip,.02);
  place(-.155-.125*tuck,.505*side*width,wrist+.081*tip,.01);
 }
 return true;
}

export function mountPassSwifts({group,light}){
 let mesh;
 return function draw(s,t,f){
  if(mesh)mesh.visible=false;
  const q=f.scroll,p=q?.pass;
  if(!s.spring||s.id!=='Landscape'||!p?.bird?.visible||p.sides!==3||p.crossed||!(p.openAt>=q.entry)||
   q.combat||q.signing||q.ask>=p.openAt||s.fight||s.cut||s.death||f.atlas||f.reduced||f.wardrobe||
   !(f.w>0&&f.h>0)||hypot(q.x-p.x,q.z-p.z)>16)return;
  const age=(s.now??t)-p.openAt;
  if(age<=firstDownstroke||age>=3.1)return;
  // A ledge on the far bank can face the opposite way on the same ridge.
  // Choose the unoccupied shoulder once, independent of the moving wings.
  const count=f.quality===0?2:flock.length;
  const mirror=p.perch?(p.perch.x<p.x?1:-1):(p.ux*p.uz<=0?1:-1);
  mesh??=build(group,light);
  const g=mesh.geometry;
  let used=0;
  for(let i=0;i<count;i++)if(swift(g,used,i,age,mirror,f,q,p,s.p.floor||0))used++;
  g.setDrawRange(0,used*faces.length/flock.length);
  if(!used)return;
  mesh.position.set(p.x,0,p.z);mesh.visible=true;
  g.attributes.position.needsUpdate=g.attributes.feather.needsUpdate=true;
 };
}

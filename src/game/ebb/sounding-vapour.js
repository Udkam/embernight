import {Mesh,PlaneGeometry,DoubleSide,ShaderMaterial,BufferGeometry,BufferAttribute} from '../../vendor/three.min.js';
import {carpPose} from './sounding-carp.js';

// The flue leans 9.3 cm per metre. The plume starts on the cap, curls
// over the ridge and breaks up downwind. A lit strip from the open pot
// joins the draught under the sail. Keep both behind the woven canopy.
export function marketVapour(group){
 const clock={value:0},pull={value:0};
 for(const [id,x,y,z,height,spread,warm] of [
  ['KitchenFlue',-9.476,3.906,-12.978,3.844,1.497,0],
  ['BrothSteam',-9.417,1.252,-12.86,2.491,1.264,1],
  ['ClayPotSteam',7.291,.853,12.464,1.737,.733,1]
 ]){
  const mat=new ShaderMaterial({
   uniforms:{clock,pull,warm:{value:warm},height:{value:height},spread:{value:spread}},
   depthWrite:false,side:DoubleSide,transparent:true,
   vertexShader:`
    uniform float height,spread,clock,warm,pull;
    varying vec2 wind;
    void main(){
     float t=uv.y;
     float draft=sin(6.53*t-clock*1.82)+.413*cos(13.22*t-clock*2.27);
     float waft=.54+(.653+pull*.23)*t;
     vec3 pos=vec3(spread*((uv.x-.5)*2.*waft+draft*t*.245-t*t*.972),t*height,
       t*height*(.12+.31*warm)+.15*sin(t*3.48-clock));
     wind=uv;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
    }`,
   fragmentShader:`
    uniform float warm,clock;
    varying vec2 wind;
    float hash(vec2 n){
     vec3 p=fract(vec3(n.xyx)*.1031);
     p+=dot(p,p.yzx+33.33);
     return fract((p.x+p.y)*p.z);
    }
    float plume(vec2 p){
     vec2 i=floor(p),f=fract(p);
     f=f*f*(3.-2.*f);
     return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
     vec2 p=wind;
     float age=p.y-.174*clock;
     float f=.693*plume(vec2(6.34*p.x,age*4.74))+.307*plume(vec2(15.*p.x,age*11.));
     float d=abs(p.x-.5+.24*(f-.5));
     float column=1.-smoothstep(.014,.158+p.y*.344,d);
     float a=column*mix(.492,1.,smoothstep(.18,.72,f))*(1.-smoothstep(.19,.997,p.y));
     vec3 grey=mix(vec3(.69,.68,.54),vec3(.52,.643,.687),p.y);
     gl_FragColor=vec4(mix(grey,vec3(1.,.731,.419),warm*(1.-p.y)),a*(.37+.261*warm));
    }`
  });
  const mesh=new Mesh(new PlaneGeometry(1,1,8,22),mat);
  mesh.position.set(x,y,z);
  mesh.name=id;
  mesh.renderOrder=-1;
  mesh.frustumCulled=false;
  group.add(mesh);
 }
 return (s,t,f)=>{
  clock.value=f.reduced?0:t;
  pull.value=carpPose(s,f.reduced).lift;
 };
}

// The beads depart from the hem where it was when it was pulled taut.
// Each one falls in world space, independent of the camera and frame rate.
export function partingRain(group,at){
 const drops=Array.from({length:38},(_,i)=>{
  const v=(i*.618034)%1,u=(i*.32563)%1;
  return {a:.118+.151*u,origin:at(.023+.919*v,.118+.151*u),
   dx:.93*(u-.27),dy:.456+.987*v,dz:1.32+u*1.813,r:.011+.016*v};
 });
 const g=new BufferGeometry(),p=new BufferAttribute(new Float32Array(drops.length*9),3);
 g.setAttribute('position',p);
 const mat=new ShaderMaterial({
  side:DoubleSide,depthWrite:false,transparent:true,
  vertexShader:`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`void main(){gl_FragColor=vec4(1.,.814,.487,.694);}`
 });
 const mesh=new Mesh(g,mat);
 mesh.name='SailRunoff';mesh.frustumCulled=false;mesh.visible=false;group.add(mesh);
 return age=>{
  mesh.visible=age!=null&&age>=.118&&age<1.41;
  if(!mesh.visible)return;
  drops.forEach(({a,origin,dx,dy,dz,r},i)=>{
   const t=age-a;
   const x=origin[0]+dx*t,y=origin[1]+dy*t-5.72*t*t,z=origin[2]+dz*t;
   const w=t>0?Math.min(1,t*13,Math.max(0,y*2))*r:0;
   p.setXYZ(i*3,x-w,y,z);p.setXYZ(i*3+1,x+w,y,z);
   p.setXYZ(i*3+2,x-1.46*w*dx,y+w*(2.614+t*7),z-w*dz);
  });
  p.needsUpdate=true;
 };
}

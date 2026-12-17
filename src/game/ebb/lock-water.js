// Match the real sluice collision at player-foot level, including holes for
// each existing salt tread. Avoid painting a screen-space rectangle over actors.
import * as T from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {lockCourt,lockBounds,lockPads} from './lock-layout.js';

const vertex=`
varying vec2 onDeck;
void main(){
  onDeck=position.xz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}`;
const fragment=`
varying vec2 onDeck;
uniform vec4 rest[4];
uniform float side;
uniform float bank;
uniform float phase;
uniform float force;
void main(){
  vec2 x=onDeck;
  float wet=x.y*side-bank;
  if(wet<0.0) discard;
  for(int i=0;i<4;i++){
    vec4 p=rest[i];
    if(abs(x.x-p.x)<p.z&&abs(x.y-p.y)<p.w)discard;
  }
  float rapid=.5+.5*sin(wet*5.2-phase*(.82+force)+sin(x.x*1.6+phase*.22)*.57);
  float reed=sin(x.x*4.2+wet*3.2+phase*.34)*sin(wet*7.2-phase*.76);
  float foal=1.0-smoothstep(.014,.153,wet);
  float fleck=smoothstep(.78,.98,rapid*.88+reed*.13);
  vec3 flow=mix(vec3(.045,.169,.207),vec3(.24,.56,.63),rapid*.24+fleck*.33);
  flow=mix(flow,vec3(.62,.79,.75),foal*.78);
  gl_FragColor=vec4(flow,.31+force*.10+foal*.19+fleck*.08);
}`;
export function lockSurfaceState(s,reduced=false){
 const z=s.id===lockCourt&&s.fight?.strokes?.find(v=>v.shape==='sluice'&&v.t>=0&&v.t<v.life);
 return z?{side:z.flood,bank:z.dry,phase:reduced?0:z.t*7.17,force:z.t>=z.wind?1:.2}:null;
}
export function mountLockWater(o,group){
 if(o.id!==lockCourt)return ()=>{};
 const [x,z]=lockBounds;
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array([-x,.143,-z,-x,.143,z,x,.143,-z,x,.143,-z,-x,.143,z,x,.143,z]),3));
 const uniforms={
  rest:{value:lockPads.map(p=>new T.Vector4(...p))},side:{value:1},bank:{value:.59},
  phase:{value:0},force:{value:0},
 };
 const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms,
   transparent:true,depthWrite:false,toneMapped:false});
 const surface=new T.Mesh(geo,mat);surface.name='Night lock river water';surface.visible=false;
 surface.layers.set(paintOnlyLayer);group.add(surface);
 // Paint the laid decking and the old dike, not the body of any moving actor.
 return (s,view)=>{
   const q=lockSurfaceState(s,view.reduced);
   surface.visible=!!q;
   if(!q)return;
   uniforms.side.value=q.side;
   uniforms.bank.value=q.bank;
   uniforms.phase.value=q.phase;
   uniforms.force.value=q.force;
 };
}

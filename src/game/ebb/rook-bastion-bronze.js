import {Vector2,Vector3} from '../../vendor/three.min.js';
import {pigments,soak} from '../shore-pigment.js';

// The old escapement is now rubbed into a continuous timber lid. Scattered
// heel marks run diagonally through the sawing grain. Keep them soft so
// they never resemble a fixed firing lane or the edge of a safe zone.
const bed=`
 {
  vec2 q=world.xz-rookOrigin;
  float lap=grit(q*vec2(.531,.319)+.136*coarse);
  float wash=grit(q*vec2(.217,.614)+.147*lap);
  vec2 plank=vec2(q.x+.018*lap,q.y+.041*wash);
  float row=floor(plank.y*1.145);
  vec2 sawn=plank*vec2(.137,1.145)+vec2(hash(vec2(row,7.71)),0.);
  vec2 seam=abs(fract(sawn+.5)-.5);
  float joint=1.-smoothstep(.001,.022+fwidth(sawn.y),seam.y);
  float butt=1.-smoothstep(0.,.003+fwidth(sawn.x),seam.x);
  float drag=grit(q*vec2(.374,16.83)+lap*.173);
  float split=.894+.126*hash(floor(sawn))+.085*drag-.217*joint-.19*butt;
  vec2 run=vec2(q.x-.407*q.y,q.y-.254*q.x);
  float wet=smoothstep(7.,15.7,run.y+2.*wash);
  float bank=smoothstep(8.,15.7,abs(q.x)+1.3*lap);
  float shoulder=1.-smoothstep(.72,4.56,abs(abs(q.x+.53*wash)-abs(q.y+.193+.337*lap)));
  float near=smoothstep(1.1,3.7,length(q))*(1.-smoothstep(7.,14.,length(q)));
  float scuffing=near*shoulder*(.26+.41*drag+.29*wash);
  float oldWood=step(world.y,.046);
  float sunlit=.53+.47*h;
  vec3 board=rubbed(c,plank,true,.694)*split*vec3(.928,.776,.747);
  board+=vec3(.129,.062,.021)*scuffing*sunlit;
  board*=mix(vec3(1.),vec3(.633,.803,.861),wet);
  board+=vec3(.008,.034,.043)*wet*wash;
  board*=1.-.23*bank;
  vec3 rail=rubbed(c,q.yx,false,.612)*vec3(.792,.731,.687);
  c=mix(rail,board,oldWood);
 }`;

const bronze=`
 {
  float dry=smoothstep(-.81,.72,world.y);
  float patina=grit(world.xz*1.68+.363*coarse+world.y*.752);
  float exposed=smoothstep(.054,.356,base.r-base.b);
  float worn=exposed*(.59+.41*patina)*(.37+.63*h);
  c*=mix(vec3(.737,.865,.88),vec3(1.243,.917,.849),exposed*dry);
  c+=vec3(.192,.072,.012)*worn*dry*(.37+.63*k);
  c+=vec3(.013,.061,.07)*(1.-dry)*patina;
 }`;

function finish(mat,source){
 const key='if(wick.w>.001)';
 if(mat.fragmentShader?.includes(key))mat.fragmentShader=mat.fragmentShader.replace(key,source+key);
 return mat;
}
export function rookMetal(mat){
 mat.uniforms.printGain={value:0};
 return finish(mat,bronze);
}

// Only the shoe that meets the car exposes the rubbed metal. The four
// stops share one finish, so a cancelled charge clears in the same frame.
export function rookBrakeCoat(light){
 const m=rookMetal(light.material());
 m.uniforms.rookPressure={value:new Vector3()};
 if(m.fragmentShader)m.fragmentShader='uniform vec3 rookPressure;\n'+m.fragmentShader;
 return finish(m,`
  {
   float rub=rookPressure.z*(1.-smoothstep(.39,.82,length(world.xz-rookPressure.xy)));
   float bevel=smoothstep(.12,.31,base.r-base.b);
   c+=vec3(.452,.234,.074)*rub*(.21+.79*bevel)*smoothstep(.39,.674,world.y);
  }`);
}
export function rookBedCoat(o,light){
 const m=light.material();
 m.uniforms.printGain={value:.208};
 m.uniforms.rookOrigin={value:new Vector2(o.x,o.y)};
 pigments(m);soak();
 if(m.fragmentShader)m.fragmentShader='uniform vec2 rookOrigin;\n'+m.fragmentShader;
 return finish(m,bed);
}

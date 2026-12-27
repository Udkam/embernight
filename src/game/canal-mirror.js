import * as T from '../vendor/three.min.js';
import {wickEstuary} from './ebb/wick-water.js';
import {reelEstuary} from './ebb/reel-warehouse-water.js';
import {springVertex} from './ebb/spring-light.js';

// Mirror actual piers and roofs about the waterline before the water pass.
// A tiny unlit target is enough for torn silhouettes. No second shadow map,
// post processing, or texture reads from the active render target.
export function canalMirror(renderer,spring=false){
  const reflection=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  const level={value:0},active={value:0};
  const size={value:new T.Vector2(1,1)},wind={value:0};
  const gleams=Array.from({length:6},()=>new T.Vector4());
  const uniforms={bankSize:size,bankInk:{value:reflection.texture},bankOpen:active,bankWind:wind,bankLights:{value:gleams}};
  const paint=new T.ShaderMaterial({
    vertexColors:true,side:T.DoubleSide,uniforms:{level},
    vertexShader:`uniform float level;
      varying vec3 pigment; varying float high;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        high=p.y-level;
        p.y=level-high;
        float silk=clamp(1.-uv.y,0.,1.);
        vec3 dye=max(vec3(0.),color.rgb);
        pigment=sqrt(dye)*(.52+.17*max(0.,normal.y))+
          vec3(1.,.63,.28)*max(0.,dye.r-dye.b)*(.14+silk*.73);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`varying vec3 pigment; varying float high;
      void main(){
        if(high<0.) discard;
        gl_FragColor=vec4(pigment,1.-min(.86,high*.106));
      }`
  });
  if(spring)paint.vertexShader=springVertex(paint.vertexShader);
  const layer=13,flag=1<<layer;
  let quality=1;
  function resize(w,h,q){
    quality=q;
    const factor=Math.min(q===2?.43:.32,720/Math.max(w,h));
    reflection.setSize(Math.max(1,Math.ceil(w*factor)),Math.max(1,Math.ceil(h*factor)));
    size.value.set(1/w,1/h);
  }
  function render(scene,camera,water,lit,t,reduced,lamps,surface){
    active.value=0;
    if(!lit)return;
    wind.value=reduced?0:t;
    for(let i=0;i<gleams.length;i++){
      const p=lamps[i];
      if(p)gleams[i].set(p.x,p.y,Math.max(.1,p.z-water.position.y),p.w);
      else gleams[i].set(0,0,0,0);
    }
    // At the lowest preset only the inexpensive lights are retained.
    active.value=.5;
    if(quality===0)return;
    const target=renderer.getRenderTarget(),mode=scene.overrideMaterial,mask=camera.layers.mask;
    const clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),marked=[];
    try{
      level.value=surface??water.position.y;
      scene.traverseVisible(mesh=>{
        if(!mesh.isMesh||mesh===water||mesh.layers.mask&flag||!mesh.geometry?.attributes?.color)return;
        const u=mesh.material?.uniforms;
        if(!u||u.kind?.value>1.5||u.fade?.value<.38||u.pier?.value<.38)return;
        mesh.layers.enable(layer);marked.push(mesh);
      });
      camera.layers.set(layer);
      scene.overrideMaterial=paint;
      renderer.setRenderTarget(reflection);
      renderer.setClearColor(0,0);
      renderer.clear();
      renderer.render(scene,camera);
      active.value=1;
    }finally{
      for(const mesh of marked)mesh.layers.disable(layer);
      scene.overrideMaterial=mode;
      camera.layers.mask=mask;
      renderer.setClearColor(clear,alpha);
      renderer.setRenderTarget(target);
    }
  }
  function dispose(){paint.dispose();reflection.dispose();}
  return {uniforms,resize,render,dispose};
}

export const waterMirror=`
  uniform vec2 bankSize;
  uniform sampler2D bankInk;
  uniform float bankOpen,bankWind;
  uniform vec4 bankLights[6];
  // Cross-section of the fallen bell at the estuary datum. Both rings
  // break where the lip runs dry, independent of camera yaw and zoom.
  vec3 bellWake(vec3 c,vec2 v,float t,float grain,float rip,float chop){
    vec2 p=v-vec2(191.54,11.392);
    vec2 basis=vec2(.741,.672);
    float along=dot(p,basis);
    float u=dot(p,vec2(basis.y,-basis.x));
    float d=along*.94955+1.028;
    float r=length(vec2(u,.31362*along-3.112));
    float lower=1.52+.41*smoothstep(3.2,4.89,d)+.53*smoothstep(4.98,6.,d);
    float shell=max(r-lower,d-6.17);
    float where=abs(shell-.071+.043*grain+.026*chop);
    float edge=1.-smoothstep(.042,.177,where);
    float wash=(1.-smoothstep(.21,1.56,where))*(.61+.32*rip);
    float wake=abs(fract(.933*shell-.252*t+.077*grain)-.5);
    float narrow=(1.-smoothstep(.016,.093,wake))*smoothstep(.18,1.,grain+chop);
    vec2 hand=(v-vec2(192.51,17.53))*vec2(1.,1.13);
    float radius=length(hand);
    float ring=fract(t*.326);
    float touch=(1.-smoothstep(.027,.096,abs(radius-.31-1.39*ring-.038*grain)))*(1.-ring);
    c+=vec3(.031,.122,.121)*wash;
    c+=vec3(.231,.34,.274)*(edge*smoothstep(-.6,.89,rip)+narrow*wash+touch*.74);
    c+=vec3(.201,.112,.04)*(1.-smoothstep(.48,1.67,radius))*smoothstep(.37,1.52,rip+chop*.43);
    return c;
  }
  vec3 underBank(vec3 c,vec2 v){
    if(bankOpen<.1)return c;
    float t=bankWind;
    float grain=sin(v.x*1.11+v.y*.83+t*.81)+.53*sin(v.y*3.41-t*.61+v.x*.53);
    float rip=sin(12.93*v.y+1.21*grain+t*1.46)+.47*sin(23.1*v.y-v.x*1.1-t*1.17);
    float chop=sin(39.*v.y-.53*v.x+2.27*grain+t*1.93);
    vec2 wave=vec2(.31*grain+.19*rip+.21*chop,rip+.3*chop);
    vec2 uv=gl_FragCoord.xy*bankSize;
    vec2 warp=wave*vec2(.0067,.0093);
    ${wickEstuary}
    float theatre=smoothstep(398.,410.,v.x)*(1.-smoothstep(463.,478.,v.x))*
      smoothstep(-80.,-66.,v.y)*(1.-smoothstep(-23.,-12.,v.y));
    vec3 pool=vec3(.042,.125,.133)*(.91+.139*grain+.16*rip);
    c=mix(c,pool+vec3(.134,.049,.019)*smoothstep(.91,2.27,rip+grain),.86*theatre);
    ${reelEstuary}
    if(bankOpen>.75){
      vec4 foot=texture2D(bankInk,uv);
      vec4 reflection=texture2D(bankInk,uv+warp);
      float contact=smoothstep(.73,.99,foot.a);
      float slope=smoothstep(.045,.42,reflection.a);
      float lip=abs(foot.a-reflection.a);
      c*=1.-.13*slope-.52*contact;
      vec3 wash=reflection.rgb*vec3(.58,.55,.53)+c*.27;
      c=mix(c,wash,.69*slope*(1.-.62*contact)*(.81+.077*grain+.061*rip));
      c+=vec3(.087,.142,.147)*smoothstep(.39,.85,lip)*smoothstep(.42,1.21,rip+.28*chop);
    }
    for(int i=0;i<6;i++){
      vec4 light=bankLights[i];
      vec2 off=v-light.xy;
      float lengthZ=1.28+light.z*.81;
      off=vec2(off.x+.22*grain+.19*rip,(off.y-1.13*light.z)/lengthZ);
      float sheen=1./(1.+dot(off,off)*3.37);
      vec3 candle=light.w<0.?vec3(.093,.354,.397):vec3(.831,.302,.067);
      c+=candle*abs(light.w)*sheen*sheen*(.135+.54*smoothstep(.08,1.49,rip+.36*chop));
    }
    if(v.x>189.7&&v.x<199.17&&v.y>9.&&v.y<20.)
      c=bellWake(c,v,t,grain,rip,chop);
    return c;
  }
`;

import {frame} from './story.js';
import * as T from './three.min.js';
import { lighting } from './glaze.js';
import { mount } from './puppets.js';
import { stageEffects } from './embers.js';

const {sin,cos,PI}=Math;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

async function loadModel(){
  const file=document.getElementById('clockworks');
  let bytes;
  if(file){
    const bin=atob(file.textContent);
    const a=new Uint8Array(bin.length);
    for(let i=0;i<a.length;i++) a[i]=bin.charCodeAt(i);
    bytes=a.buffer;
  } else {
    const response=await fetch(new URL('./clockworks.glb',import.meta.url));
    if(!response.ok) throw Error('GLB '+response.status);
    bytes=await response.arrayBuffer();
  }
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  const gltf=await loader.parseAsync(bytes,'');
  return gltf.scene;
}

export async function theatre(canvas){
  const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,alpha:false});
  let shaderFault='';
  renderer.debug.onShaderError=(gl,program,vs,fs)=>{
    shaderFault=[gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].join('\n');
  };
  renderer.setClearColor(0x132633,1);
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-10,10,6,-6,.1,72);
  const light=lighting(renderer), model=await loadModel(), cast=mount(scene,model,light);
  const effects=new T.Scene(), vfx=stageEffects(effects);
  const water=new T.Mesh(new T.PlaneGeometry(420,420),new T.ShaderMaterial({
    uniforms:{moment:{value:0}},side:T.DoubleSide,
    vertexShader:'varying vec3 loc;void main(){vec4 p=modelMatrix*vec4(position,1.);loc=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`
      uniform float moment;
      varying vec3 loc;
      float tex(vec2 u){
        vec3 h=fract(vec3(u.xyx)*vec3(.103,.11,.1));h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z);
      }
      void main(){
        vec2 v=loc.xz;
        float t=moment;
        float s=sin(v.x*.93+v.y*.25+t*.8)+sin(2.7*v.y+.13*v.x-t*.43);
        float w=sin(9.3*v.y+.81*sin(v.x*1.52+t)+.65*s+t);
        float f=tex(floor(v*vec2(4.7,21.)+s*.225));
        float shimmer=smoothstep(.67,.98,w)*smoothstep(.38,1.33,s)*(.48+.52*f);
        vec3 c=mix(vec3(.019,.069,.118),vec3(.041,.216,.271),.46+.227*s);
        c+=vec3(.119,.367,.345)*shimmer;
        vec2 u=v-round(v/vec2(38.,30.))*vec2(38.,30.);
        c+=vec3(.56,.225,.054)*smoothstep(.744,1.,sin(.77*v.x+s*.33))*max(0.,1.-abs(abs(u.y)-10.5)/3.)*(.1+.29*f+.21*w);
        c+=(f-.5)*.039;
        gl_FragColor=vec4(c,1.);
      }`,
  }));
  water.position.y=-5.02;water.rotation.x=-PI/2;scene.add(water);
  const viewport={compact:true,x:0,y:0,scaleX:1,scaleY:1},stats={};
  const orbit={spin:0,tilt:.621,zoom:1,x:0,z:0};
  const follow={x:0,z:0,t:0,last:''};
  const vertical=matchMedia('(orientation:portrait)');
  let width=0,height=0,ratio=1,quality=1;
  const eye=new T.Vector3(),look=new T.Vector3();
  function resize(q=quality){
    const box=canvas.getBoundingClientRect();
    width=Math.max(2,box.width);height=Math.max(2,box.height);
    const scale=Math.min(1.75,window.devicePixelRatio||1,Math.sqrt(2690000/(width*height)))*q;
    const w=Math.floor(width*scale),h=Math.floor(height*scale);
    ratio=width/height;quality=q;
    renderer.setSize(w,h,false);
    light.resize(w,h,quality<.8||w<950);
    Object.assign(stats,{width:w,height:h,quality});
  }
  function project(x,y,h=0){
    const v=eye.set(x,h,y).project(camera);
    return {x:(v.x+1)*width*.5,y:(1-v.y)*height*.5};
  }
  function draw(s,t,view){
    const reduced=view.reduced,anim=reduced?0:t;
    const shot=view.title?null:frame(s,reduced),player=s.p;
    const portrait=vertical.matches||ratio<.9;
    const state=view.title?'title':view.orbit?'orbit':shot?'film':s.mode==='end'?'end':'walk';
    const dt=clamp(t-follow.t,0,.15);
    let theta=0,phi=.767,y=.85,x=player.x,z=player.y;
    let w=portrait?Math.max(14.724,12*ratio):Math.max(21.27,12.281*ratio);
    if(view.orbit){
      theta=orbit.spin;phi=orbit.tilt;
      w/=orbit.zoom;x=(view.title?38:x)+orbit.x;z=(view.title?0:z)+orbit.z;
    }else if(view.title){
      theta=-.227+.025*sin(anim*.27);phi=.349+.014*sin(anim*.396);
      w=portrait?Math.max(7.161,7.57*ratio):Math.max(11.092,6.624*ratio);
      x=38+(portrait?1.35:.41);y=portrait?.676:1.751;z=portrait?-4.147:-4.371;
    }else if(shot||s.mode==='end'){
      const c=shot?.camera||{x:-36.135,z:-4.454,y:1.524,phi:.343,theta:.095,w:10.281};
      x=c.x;y=c.y;z=c.z;theta=c.theta;phi=c.phi;w=Math.max(c.w*(portrait?.806:1),5.88*ratio);
    }else{
      const aim=s.thread?.end;
      const gaze=aim?{x:clamp((aim.x-x)*.25,-2.43,2.43),z:clamp((aim.y-z)*.22,-1.613,1.613)}:{x:0,z:0};
      if(s.locked){
        const b=s.enemies.find(e=>e.kind==='Regent');
        if(b){
          gaze.x+=clamp((b.x-x)*.18,-2.49,2.49);gaze.z+=clamp((b.y-z)*.18,-1.713,1.713);
        }
        w*=1.126;
      }
      if(portrait){
        phi=.899;z+=.67;
        if(s.trial){
          gaze.x+=clamp((11.6-x)*.37,-1.729,1.729);
          w*=1.13;
        }
      }
      if(view.touch&&!portrait)w*=1.068;
      w*=view.zoom||1;
      const goalX=x+gaze.x,goalZ=z+gaze.z-(view.touch?-.31:.798);
      const snap=state!==follow.last||reduced||Math.hypot(goalX-follow.x,goalZ-follow.z)>15.796;
      const k=snap?1:1-Math.exp(-dt*(player.fade>0?20:9.741));
      x=follow.x=goalX+clamp((follow.x-goalX)*(1-k),-w*.218,w*.218);
      z=follow.z=goalZ+clamp((follow.z-goalZ)*(1-k),-w/ratio*.287,w/ratio*.287);
      if(!reduced){x+=s.shake*.469*sin(t*72);z+=s.shake*.496*cos(t*87);}
    }
    const h=w/ratio;
    follow.last=state;follow.t=t;
    const center={x,z,w,depth:h*.61/Math.max(.32,sin(phi))};
    const {p,room,guest,boat}=cast.draw(s,anim,view,center,shot);
    water.material.uniforms.moment.value=anim;
    camera.left=-w*.5;camera.right=w*.5;camera.top=h*.5;camera.bottom=-h*.5;
    camera.position.set(x+32*sin(theta)*cos(phi),y+32*sin(phi),z+32*cos(theta)*cos(phi));
    camera.lookAt(look.set(x,y,z));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    Object.assign(viewport,project(0,0,.946),{scaleX:width/w,scaleY:width/w*sin(phi)});
    vfx.draw(s,anim,view,camera,room,p,center,shot,boat);
    light.render(scene,effects,camera,room,p,anim,guest,s.freeze*7.6,reduced,center,s);
    if(shaderFault) throw Error(shaderFault);
    Object.assign(stats,{room,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
      geometry:renderer.info.memory.geometries,textures:renderer.info.memory.textures,yaw:theta,tilt:phi,span:w,centerX:x,centerY:z});
  }
  function dispose(){
    const geometry=new Set();
    scene.traverse(o=>{if(o.geometry) geometry.add(o.geometry);});
    for(const g of geometry) g.dispose();
    water.material.dispose();vfx.dispose(); light.dispose(); renderer.dispose();
  }
  resize();
  function ground(x,y,elevation=0){
    const ray=new T.Vector3(2*x/width-1,1-2*y/height,0).unproject(camera);
    const d=camera.getWorldDirection(new T.Vector3());
    const u=(elevation-ray.y)/d.y;
    return {x:ray.x+u*d.x,y:ray.z+u*d.z};
  }
  return {draw,resize,dispose,project,ground,orbit,viewport,stats,bearings:cast.bearings};
}

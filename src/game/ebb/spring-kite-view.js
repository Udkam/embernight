import {BufferAttribute,BufferGeometry,DoubleSide,DynamicDrawUsage,Mesh,ShaderMaterial,Vector3} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {kiteSite,kiteView} from './spring-kite.js';
import {paintKite} from './spring-kite-paper.js';

// One draw for the grass, knot, strings and painted panels. As with the
// seed plumes, clear the projected face when the traveller walks behind.
function batch(scene){
  const geometry=new BufferGeometry();
  const capacity=276*3;
  const position=new BufferAttribute(new Float32Array(capacity*3),3).setUsage(DynamicDrawUsage);
  const dye=new BufferAttribute(new Float32Array(capacity*4),4).setUsage(DynamicDrawUsage);
  geometry.setAttribute('position',position);geometry.setAttribute('dye',dye);
  const actor=new Vector3();
  const material=new ShaderMaterial({
    // The postprocess reads depth for its ink edges. Write the paper
    // here, or the reeds behind it will be outlined across the wings.
    side:DoubleSide,transparent:true,forceSinglePass:true,depthTest:true,depthWrite:true,toneMapped:false,
    uniforms:{actor:{value:actor},opacity:{value:0}},
    vertexShader:`
      attribute vec4 dye;
      uniform vec3 actor;
      uniform float opacity;
      varying vec4 colour;
      varying vec2 offset;
      void main(){
        vec4 v=projectionMatrix*modelViewMatrix*vec4(position,1.);
        vec4 p=projectionMatrix*modelViewMatrix*vec4(actor,1.);
        offset=(v.xy*p.w/max(.0001,v.w)-p.xy)/vec2(projectionMatrix[0].x,projectionMatrix[1].y);
        colour=vec4(dye.rgb,dye.a*opacity);
        gl_Position=v;
      }`,
    fragmentShader:`
      varying vec4 colour;
      varying vec2 offset;
      void main(){
        if(colour.a<.021)discard;
        vec2 d=offset;
        d.y-=clamp(d.y,-.23,.53);
        float clear=.14+.86*smoothstep(.36,.79,length(d));
        gl_FragColor=vec4(colour.rgb,colour.a*clear);
      }`
  });
  const mesh=new Mesh(geometry,material);
  mesh.name='WindPaperSwallow';
  mesh.position.set(kiteSite.x,kiteSite.floor,kiteSite.z);
  mesh.layers.set(paintOnlyLayer);mesh.renderOrder=5;mesh.frustumCulled=false;
  scene.add(mesh);
  let count=0;
  function face(c,points,alpha=1){
    const r=(c>>16&255)/255,g=(c>>8&255)/255,b=(c&255)/255;
    for(let j=2;j<points.length;j++)for(let i=0;i<3;i++){
      const p=points[i?j+i-2:0];
      position.setXYZ(count,p[0],p[1],p[2]);
      dye.setXYZW(count++,r,g,b,alpha);
    }
  }
  return {mesh,paint(q,p,reduced){
    count=0;
    paintKite(q,reduced,face);
    actor.set(p.x-q.x,p.floor-q.floor+1.08+(p.z||0),p.y-q.z);
    material.uniforms.opacity.value=Math.min(1,(20-q.distance)/4);
    geometry.setDrawRange(0,count);
    for(const a of [position,dye]){
      a.clearUpdateRanges();a.addUpdateRange(0,count*a.itemSize);a.needsUpdate=true;
    }
    mesh.visible=true;
  }};
}

export function mountKite(scene){
  let set,disposed=false;
  return {draw(s,t,f){
    if(set)set.mesh.visible=false;
    if(disposed||f.wardrobe||f.frontGarden||f.home||f.atlas||f.scroll||f.mode==='title')return;
    const q=kiteView(s);
    if(!q)return;
    set??=batch(scene);
    set.paint(q,s.p,!!f.reduced);
  },dispose(){
    if(disposed)return;
    disposed=true;
    if(set){
      set.mesh.visible=false;
      // The theatre owns geometry disposal for all meshes in the scene.
      set.mesh.material.dispose();
    }
  }};
}

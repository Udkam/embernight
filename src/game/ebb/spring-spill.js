import {BufferGeometry,DoubleSide,Float32BufferAttribute,Group,Mesh,ShaderMaterial} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {ebbEstuarySurface} from './depth.js';
import {spillLip} from './spring-headworks-water.js';
import {springDistance} from './spring-lens.js';

const {sin,cos,hypot,abs,min,max}=Math;
const unit=x=>max(0,min(1,x));
const X=248.8,Y=ebbEstuarySurface+.023,Z=-102.17;
const dx=spillLip[0]-X,drop=spillLip[1]-Y,dz=spillLip[2]-Z;

// All vertices are local to the splash. The two strips of each arc or
// strand share an index buffer. No per-frame geometry uploads.
function batch(){
  const positions=[],flow=[],index=[];
  function strip(segments,point){
    for(let i=0;i<=segments;i++){
      const j=positions.length/3;
      for(const edge of [-1,1]){
        const [x,y,z,u,seed,kind]=point(i/segments,edge);
        positions.push(x,y,z);
        flow.push(edge,u,seed,kind);
      }
      if(i)index.push(j-2,j-1,j,j,j-1,j+1);
    }
  }
  function finish(){
    const g=new BufferGeometry();
    g.setAttribute('position',new Float32BufferAttribute(positions,3));
    g.setAttribute('flow',new Float32BufferAttribute(flow,4));
    g.setIndex(index);
    g.computeBoundingSphere();
    // Allow for the last 20% of the expanding arcs in the vertex shader.
    g.boundingSphere.radius+=.2;
    return g;
  }
  return {strip,finish,count:()=>index.length};
}

function streams(){
  const b=batch(),counts=[];
  // Section of the broken trough. Wrap the film over its cut face from
  // the inlaid water at +326 mm to the low lip, then let gravity take it.
  const turn=[[-.022,.326],[.046,.304],[.057,.194],[.033,.068]];
  const strands=[
    [0,0,.171,.069],[-.146,-.205,.111,.038],[.143,.207,.094,.03],
    [-.221,-.337,.041,.022],[.219,.32,.048,.017],
    [.054,.12,.032,.014],[-.053,-.104,.026,.01]
  ];
  for(const [i,[start,end,width,bow]] of strands.entries()){
    const seed=(i*.618+.11)%1;
    b.strip(20,(k,side)=>{
      const j=Math.round(k*20);
      const u=max(0,(j-turn.length)/16),fall=1-u;
      const [out,height]=turn[j]??[bow*sin(Math.PI*u),-drop*u*u];
      const w=width*(1-.52*u+.064*sin(17*u+i));
      const across=start*fall+end*u+.5*w*side;
      const x=dx*fall+.668*out+.744*across;
      const z=dz*fall+.744*out-.668*across;
      return [x,drop+height,z,j<4?(j-4)*.043:u,seed,i<3?0:1];
    });
    if(i===2||i===4||i===6)counts.push(b.count());
  }
  return {geometry:b.finish(),counts};
}

function splash(){
  const b=batch(),counts=[];
  // Short, uneven arcs over the actual water plane. A pair of scalloped
  // crests remains at the impact even between the travelling ripples.
  for(let i=0;i<7;i++){
    const seed=(i*.387+.084)%1,foam=i<3;
    b.strip(14,(u,edge)=>{
      const angle=i*2.03+(.09*i+(foam?1.9:2.86))*u;
      const chop=sin(angle*11+i);
      const r=foam?.139+.038*chop+edge*.083:.64+.02*chop+edge*.029;
      const h=foam?.026+.033*(1+chop)*(1-edge)*.5:.002;
      return [r*cos(angle),h,.83*r*sin(angle),u,seed,foam?2:3];
    });
  }
  const still=b.count();
  for(let i=0;i<19;i++){
    const seed=(.319+i*.618034)%1;
    // A folded shard with a long axis in Y. Orient the fold differently
    // for each drop, so the spray has depth seen from either bank.
    b.strip(2,(u,edge)=>{
      const a=i*2.4,r=(.017+seed*.013)*(u===.5?1:.17);
      return [edge*r*cos(a),(.5-u)*(.055+seed*.062),edge*r*sin(a)+r*.57,u,seed,4];
    });
    if(i===3||i===10||i===18)counts.push(b.count());
  }
  return {geometry:b.finish(),counts,still};
}

const vertex=`
  attribute vec4 flow;
  uniform float moment;
  varying vec4 stroke;
  varying float fade;
  void main(){
    vec3 p=position;
    float u=flow.y,seed=flow.z,kind=flow.w;
    stroke=flow;
    fade=1.;
    if(kind<1.5){
      // u is elapsed flight time, so glints accelerate down the curve.
      float trail=u-1.48*moment;
      float wave=max(0.,u*(1.-u));
      p.xz+=wave*vec2(.057*sin(19.*trail+33.*seed),.042*cos(23.*trail+21.*seed));
      stroke.y=trail;
    }else if(kind<2.5){
      p.y+=.016*sin(8.7*moment+18.*seed+14.*u);
    }else if(kind<3.5){
      float age=fract(.93*moment+seed);
      p.xz*=.32+.88*age;
      fade=smoothstep(0.,.15,age)*(1.-smoothstep(.31,1.,age));
    }else{
      float life=.24+.21*seed;
      float age=fract(moment/life+seed*7.);
      float a=seed*39.;
      p.xz+=vec2(cos(a),sin(a))*(.074+age*(.186+.31*seed));
      p.y+=.049+4.905*life*life*age*(1.-age);
      fade=smoothstep(0.,.09,age)*(1.-smoothstep(.7,1.,age));
    }
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`;

const fragment=`
  uniform float day,crest,visibility;
  varying vec4 stroke;
  varying float fade;
  void main(){
    float x=stroke.x,u=stroke.y,seed=stroke.z,kind=stroke.w;
    vec3 pearl=mix(vec3(.66,.868,.81),vec3(.968,.901,.679),day);
    float rim=1.-smoothstep(.64,1.,abs(x));
    float alpha=.67;
    vec3 tone=pearl;
    if(kind<1.5){
      float strand=sin(17.*u+seed*38.+.66*sin(5.7*u));
      float flash=smoothstep(.39,.94,sin(32.*u+seed*31.+strand*2.));
      float glint=1.-smoothstep(.07,.32,abs(x+.37-.29*strand));
      float light=.17+.4*glint+.23*flash+.16*abs(x);
      tone=mix(vec3(.069,.356,.387),pearl,light);
      alpha=.43+.21*glint+.11*strand+.1*flash;
      if(kind>.5)alpha*=smoothstep(-.82,.03,strand);
    }else if(kind<3.5){
      alpha=(kind<2.5?.71:.55)*sin(3.14159*u);
    }
    gl_FragColor=vec4(tone+crest*vec3(.164,.074,.018),rim*alpha*fade*visibility);
  }`;

// Compare a sphere around the full fall with the moving projection, not
// just a flat radius around the traveller. A low view can look past it.
function inFrame(f){
  if(!f.h||!f.w)return true;
  const t=f.theta||0,p=f.phi??.65;
  const x=X-f.x,y=Y+drop*.5-(f.y??.675),z=Z-f.z;
  const along=sin(t)*x+cos(t)*z,depth=-cos(p)*along-sin(p)*y;
  const d=springDistance(f),r=1.75;
  const k=1+(depth+r)*unit(f.vista||0)/d;
  return depth+r>-d&&abs(cos(t)*x-sin(t)*z)<f.w*k*.5+r&&
    abs(cos(p)*y-sin(p)*along)<f.h*k*.5+r;
}

export function springSpill(scene){
  const root=new Group();
  root.name='SpringSpill';root.position.set(X,Y,Z);root.visible=false;
  scene.add(root);
  const uniforms={moment:{value:0},day:{value:0},crest:{value:0},visibility:{value:1}};
  const material=new ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,
    side:DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,toneMapped:false});
  const sheets=[streams(),splash()];
  for(const [i,{geometry}] of sheets.entries()){
    const mesh=new Mesh(geometry,material);
    mesh.name=i?'SluiceFoam':'SluiceFall';
    mesh.layers.set(paintOnlyLayer);mesh.renderOrder=2+i;
    root.add(mesh);
  }
  let mill,disposed=false;
  function draw(s,t,f){
    root.visible=false;
    if(disposed||!s.spring||!s.p||f.frontGarden||f.wardrobe||f.home||f.mode==='title')return;
    const distance=hypot(s.p.x-X,s.p.y-Z);
    const reach=27+12*unit(f.vista||0);
    if(distance>=reach||!inFrame(f))return;
    // The mill may still be waiting for its turn in the scenery queue.
    if(f.vale&&!mill)mill=scene.getObjectByName('ValeJadeWindow');
    if((f.vale&&!mill)||(mill&&(!mill.visible||!mill.parent?.visible)))return;
    root.visible=true;
    const q=f.sunrise,r=q?hypot(q.x-X,q.z-Z):0;
    const radius=q?.radius??0;
    const lit=q?unit((radius-r+1.1)/2.2)*(q.reveal??1):1;
    uniforms.moment.value=f.reduced?0:t;
    uniforms.day.value=lit*unit(f.bloom||0);
    uniforms.crest.value=!q||f.reduced?0:unit(1-abs((q.pulseRadius??radius)-r)/1.73)*(q.strength||0);
    uniforms.visibility.value=unit((reach-distance)/5);
    const detail=f.quality===0?0:f.quality===2?2:1;
    for(const sheet of sheets){
      const count=f.reduced&&sheet.still?sheet.still:sheet.counts[detail];
      sheet.geometry.setDrawRange(0,count);
    }
  }
  // The theatre releases attached geometry in its normal teardown pass.
  draw.dispose=()=>{
    if(disposed)return;
    disposed=true;root.visible=false;material.dispose();
  };
  return draw;
}

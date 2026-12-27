// The roots have two lives. The upper bark opens from the ferry towards
// the split in the elder. When the rain passes, the gold runs home inside it.
import {BufferGeometry,DoubleSide,Float32BufferAttribute,Group,Mesh,
  ShaderMaterial,Vector3} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';

const heart=new Vector3(249.5,10.8,-166.5);

// Leave a clear window around the elder. Two long shoots and three wisps
// share the same cross-valley wind. Smaller tiers add tracery at the rim.
const forks=[
  [-1,1.57,.14,.86,.43],
  [1.04,1.23,1.02,.73,3.62],
  [-1.13,.28,-.82,.69,1.06],
  [1.28,.43,-1.36,.55,4.85],
  [-.84,.14,1.33,.66,1.74],
];
function branches(){
  const points=[],pattern=[],faces=[],counts=[];
  for(let r=0;r<forks.length;r++){
    const [direction,width,lift,bend,phase]=forks[r],n=r<2?124:87;
    const m=r<2?21:7;
    const first=points.length/3;
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      points.push(i/n,2*j/m-1,phase);
      pattern.push(direction,width,lift,bend);
      if(i&&j){
        const a=first+i*(m+1)+j;
        faces.push(a-m-2,a-1,a,a,a-m-1,a-m-2);
      }
    }
    if(r===1||r===2||r===4)counts.push(faces.length);
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(points,3));
  g.setAttribute('wood',new Float32BufferAttribute(pattern,4));
  g.setIndex(faces);
  return {g,counts};
}

const axis=`
  uniform vec3 source,destination;
  uniform float second,advance,amount,spread;
  // Use a fixed world frame, independent of the camera and movement after
  // casting. All control points are measured in metres. Cross section v is
  // signed, with its centre lowest so the viewer sees the exposed underside.
  vec3 limb(float u,float v,vec4 shape,float phase){
    float r=shape.x,w=shape.y;
    float b=1.-u,sway=sin(3.14159265*u),narrow=sqrt(max(.0,b));
    // The wind points towards the elder even from the western rise.
    // Distance along the gust and width across it have different axes.
    vec2 reachTo=destination.xz-source.xz;
    float lengthwise=max(.01,length(reachTo));
    vec2 ahead=reachTo/lengthwise,side=vec2(-ahead.y,ahead.x);
    float span=clamp(lengthwise*.018,.67,1.);
    float low=sin(u*9.6+phase+.33*second),fork=sin(6.2*u+phase);
    float reach=w*(.47+sway*.91)*narrow;
    float twig=sin(u*24.7+v*3.1+phase)*.028+sin(u*43.2-v*2.1)*.014;
    float x=r*(11.54*b*b+15.6*sway*span);
    x+=sway*shape.w*(3.34*fork+1.43*low);
    float y=9.78*b+shape.z*b+sway*(4.74+1.882*low);
    float grain=.13*cos(7.4*v+phase+2.71*u)+.07*sin(17.*v+5.*u);
    float s=v+.071*low+.043*sin(13.*u+phase);
    x+=s*reach*(1.+twig);
    y+=reach*(.54*s*s+grain*.33+twig+.48*sin(8.*u+phase)*s);
    float z=3.76*b*b+.64*sway*low+reach*.17*s;
    float reveal=smoothstep(0.,.36,advance-u);
    y+=b*(1.-reveal)*1.72;
    x+=r*1.64*b*(1.-reveal);
    vec2 drift=side*x*mix(.54+.46*spread,1.,smoothstep(.3,.85,u))-ahead*z;
    return mix(source,destination,u)+vec3(drift.x,y,drift.y);
  }
`;

const rootVertex=axis+`
  attribute vec4 wood;
  varying vec4 along;
  varying float range;
  void main(){
    float u=position.x,v=position.y,phase=position.z;
    vec3 p=limb(u,v,wood,phase);
    along=vec4(u,v,phase,wood.y);
    range=distance(p,cameraPosition);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }
`;

const rootFragment=`
  uniform float second,advance,amount;
  varying vec4 along;
  varying float range;
  float grit(vec2 p){
    vec3 h=fract(p.xyx*vec3(.1031,.117,.137));
    h+=dot(h,h.yzx+17.31);
    return fract((h.x+h.y)*h.z);
  }
  float fibre(vec2 p){
    vec2 i=floor(p),t=fract(p);
    t=t*t*(3.-2.*t);
    return mix(mix(grit(i),grit(i+vec2(1.,0.)),t.x),
               mix(grit(i+vec2(0.,1.)),grit(i+1.),t.x),t.y);
  }
  void main(){
    float u=along.x,v=along.y,seed=along.z;
    float trunk=smoothstep(.37,2.16,along.w);
    float speed=u*26.-3.43*second+seed;
    float ridge=v+.17*sin(10.*u+seed)+.078*sin(23.*u+4.*v)+.018*sin(speed+v*9.);
    float worn=fibre(vec2(u*27.,ridge*9.+seed));
    float grain=fibre(vec2(u*84.,ridge*42.+worn*1.63));
    float cut=abs(v)+.087*(grain-.48)+.096*(worn-.53);
    float head=advance-u-.07*(grain-.37)-.025*seed;
    float edge=1.-smoothstep(.925,1.01,cut);
    float wake=1.-smoothstep(4.02+u*.71,5.49+u*.29,second);
    float breath=.65+.35*smoothstep(.91,1.87,second)*(1.-smoothstep(2.54,3.95,second));
    float alpha=amount*smoothstep(.0,.12,head)*wake*edge*smoothstep(8.,19.,range);
    alpha*=breath*(.71+.19*trunk)*(1.-smoothstep(.77,1.,u));
    if(alpha<.055)discard;
    float x=ridge+.062*sin(6.5*ridge+21.*u+.86*second+seed)+.037*(worn-.38);
    float channel=abs(x+.222*sin(7.28*u+.72*second+seed*4.)+.236);
    float hair=fwidth(x);
    float flicker=.57+.43*sin(speed+4.*worn);
    float core=1.-smoothstep(.012,.028+hair*1.43,channel);
    float glow=exp(-6.31*channel);
    float satin=fibre(vec2(u*36.-second*3.7,x*156.+seed*24.));
    float runoff=abs(fract(x*3.43+seed+.24*worn+.062*sin(speed))-.5);
    float fine=(1.-smoothstep(.009,.039+hair,runoff))*smoothstep(.24,.57,grain);
    float skin=clamp(.57*worn+.36*grain+.17*satin,0.,1.);
    vec3 base=mix(vec3(.087,.175,.204),vec3(.266,.449,.451),skin*skin);
    base+=vec3(.049,.111,.103)*smoothstep(.49,.81,worn);
    base=mix(base,vec3(.461,.246,.109),glow*.75);
    float thread=smoothstep(.44,.792,satin)*(1.-smoothstep(.019,.15,hair));
    float heat=(.33+.67*flicker)*(.19+.63*thread+.41*grain);
    vec3 c=base+vec3(1.,.59,.187)*glow*(.22+1.01*heat);
    c+=vec3(.96,.76,.396)*(.11*fine+core*(.27+.52*thread));
    c+=vec3(.135,.261,.257)*smoothstep(.68,1.,cut)*skin;
    c+=vec3(.425,.288,.159)*(1.-trunk)*(.56+.44*worn);
    c+=vec3(.752,.543,.268)*(1.-smoothstep(.033,.171,head));
    c=mix(c,vec3(.652,.693,.642),.43*smoothstep(20.,81.,range));
    gl_FragColor=vec4(c,alpha);
  }
`;

// A little material peels off both sides of the fissures. The glitter is
// built once. All ballistic travel and flutter use the simulation clock.
function shavings(){
  const points=[],woods=[],quads=[],triangles=[];
  let n=7843;
  function next(){
    n=(Math.imul(n,1664525)+1013904223)>>>0;
    return n/4294967296;
  }
  const count=218;
  for(let i=0;i<count;i++){
    const [r,w,h,b,p]=forks[i%2];
    const first=i*4,u=.043+.889*next(),v=1.41*next()-.784,seed=next();
    for(let j=0;j<4;j++){
      points.push(u,v,p);
      woods.push(r,w,h,b);
      quads.push(j===0||j===3?-1:1,j<2?-1:1,seed);
    }
    triangles.push(first,first+1,first+2,first,first+2,first+3);
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(points,3));
  g.setAttribute('wood',new Float32BufferAttribute(woods,4));
  g.setAttribute('flake',new Float32BufferAttribute(quads,3));
  g.setIndex(triangles);
  return {g,counts:[78*6,139*6,count*6]};
}
const fleckVertex=axis+`
  attribute vec4 wood;
  attribute vec3 flake;
  varying vec2 local;
  varying float energy;
  void main(){
    float seed=flake.z;
    float u=position.x;
    float age=fract(seed+.333*second);
    vec3 p=limb(u,position.y,wood,position.z);
    p.y-=.09+age*age*(1.6+seed*5.1);
    p.x+=age*(1.41*sin(173.*seed+age)+.61);
    p.z-=age*(.3+1.8*seed);
    local=flake.xy;
    float visible=smoothstep(.05,.31,advance-u)*smoothstep(.03,.19,age)*(1.-smoothstep(.69,1.,age));
    energy=visible*amount*(.42+.39*seed)*(1.-smoothstep(4.6,5.79,second));
    vec4 eye=viewMatrix*vec4(p,1.);
    float size=clamp(abs(eye.z)*.0016,.03,.17);
    float a=.4*sin(68.3*seed+age*4.71)+.35;
    vec2 dir=vec2(cos(a),sin(a));
    eye.xy+=size*(dir*local.x+dir.yx*vec2(-1.,1.)*local.y*(1.+2.41*seed));
    gl_Position=projectionMatrix*eye;
  }
`;
const fleckFragment=`
  varying vec2 local;
  varying float energy;
  void main(){
    float edge=dot(local,local);
    float opacity=energy*(1.-smoothstep(.03,.9,edge));
    if(opacity<.01)discard;
    gl_FragColor=vec4(mix(vec3(1.42,1.08,.519),vec3(.96,.31,.027),edge),opacity);
  }
`;

export function springVeins(scene){
  const tree=new Group();
  tree.name='SpringVeins';tree.visible=false;
  scene.add(tree);
  const u={source:{value:new Vector3()},destination:{value:heart.clone()},
    second:{value:0},advance:{value:0},amount:{value:0},spread:{value:1}};
  function build(name,plan,vertexShader,fragmentShader,solid,order){
    const material=new ShaderMaterial({uniforms:u,vertexShader,fragmentShader,depthWrite:solid,
      side:DoubleSide,transparent:true,forceSinglePass:true});
    const mesh=new Mesh(plan.g,material);
    mesh.name=name;
    mesh.frustumCulled=false;
    mesh.layers.set(paintOnlyLayer);
    mesh.renderOrder=order;
    tree.add(mesh);
    return {mesh,material,counts:plan.counts};
  }
  const wood=build('RootVault',branches(),rootVertex,rootFragment,true,-1);
  const chips=build('RootDust',shavings(),fleckVertex,fleckFragment,false,2);
  let disposed=false;
  function draw(s,t,f){
    const q=f.sunrise;
    tree.visible=!!(s.spring&&!s.fight&&!f.reduced&&!f.wardrobe&&!disposed&&
      q?.strength>0&&q.age>.57&&q.age<5.8&&f.survey>.24);
    if(!tree.visible)return;
    const detail=f.quality===0?0:f.quality===2?2:1;
    for(const part of [wood,chips])part.mesh.geometry.setDrawRange(0,part.counts[detail]);
    u.source.value.set(q.x,.58*q.ground,q.z);
    u.spread.value=Math.min(1,Math.max(.37,(f.w/f.h)*.756));
    u.second.value=q.age;
    u.amount.value=q.strength*Math.min(1,(f.survey-.24)/.46);
    // Extend to the elder slightly before the tide reaches the sheer face.
    const range=Math.max(16,u.source.value.distanceTo(heart));
    u.advance.value=Math.min(1.54,Math.max(0,q.age-.57)*(.33+8.6/range)+q.pulseRadius*.0027);
  }
  draw.dispose=()=>{
    if(disposed)return;
    disposed=true;tree.visible=false;
    wood.material.dispose();chips.material.dispose();
  };
  return draw;
}

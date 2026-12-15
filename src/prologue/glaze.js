// Pigment, glaze and ink are evaluated on the moving surfaces, including in
// inspection mode. UV0 stores material attributes, never an image lookup.
import * as T from './three.min.js';

const vertex = `
  varying vec3 paint, world, N;
  varying vec2 ceramic;
  varying vec3 sun;
  uniform mat4 lightSpace;
  void main() {
    vec4 q = modelMatrix * vec4(position,1.);
    paint = color.rgb;
    world = q.xyz;
    ceramic = vec2(uv.x,1.-uv.y);
    N = normalize(mat3(modelMatrix) * normal);
    sun = (lightSpace * q).xyz * .5 + .5;
    gl_Position = projectionMatrix * viewMatrix * q;
  }
`;

const noise=`
  float hash(vec2 p) {
    vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
  }
  float grit(vec2 p) {
    vec2 f=fract(p), i=floor(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
               mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
  }
`;

const paint = `
  uniform float time, mood, haunt, flash, kind, flame, shadeStep, fade, pier;
  uniform sampler2D shadow;
  uniform vec2 lantern, focus;
  uniform float finalDay;
  varying vec3 paint, world, N, sun;
  varying vec2 ceramic;
  ${noise}
  float vis(vec2 a, float z) {
    return step(z,texture2D(shadow, sun.xy + a*shadeStep).x);
  }
  float shade(float k) {
    if(any(lessThan(sun.xy,vec2(.002)))||any(greaterThan(sun.xy,vec2(.998)))) return 1.;
    float z=sun.z-mix(.00164,.00061,k);
    return (vis(vec2(-.81,.54),z)+vis(vec2(.44,.78),z)+vis(vec2(-.37,-.82),z)+vis(vec2(.84,-.37),z))*.25;
  }
  void main(){
    vec3 n=gl_FrontFacing ? normalize(N) : -normalize(N);
    vec3 v=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));
    float edge=1.-max(0.,dot(n,v));
    vec3 from=world;
    vec2 p=from.xz+from.y*vec2(.52,.917);
    vec2 dry=vec2(p.x-p.y*.36,p.y*1.62+p.x*.641);
    float coarse=grit(dry*4.21), fine=grit(dry*13.72);
    float scuff=.44*coarse+.34*fine+.22*grit(dry*46.9);
    float rough=ceramic.x, glow=ceramic.y;
    float brass=1.-smoothstep(.30,.36,rough);
    float stone=smoothstep(.7,.82,rough);
    vec3 light=normalize(vec3(-.55,1.,.44));
    float k=max(0.,dot(light,n)), u=max(0.,dot(normalize(vec3(.92,.31,-.37)),n));
    float h=shade(k);
    vec2 site=round(world.xz/vec2(38.,30.));
    vec2 deck=world.xz-site*vec2(38.,30.);
    float north=step(site.y,-.51), south=step(.51,site.y);
    float east=step(.51,site.x), west=step(site.x,-.51);
    float green=north*west, rain=north*(1.-west), fire=south*west, waters=south*(1.-west);
    vec3 ember=vec3(deck.x+mood,world.y-1.21,deck.y+7.14);
    float heat=1./(1.+.219*dot(ember,ember));
    vec2 sp=vec2(abs(deck.x)-7.28,deck.y+6.654);
    float side=1./(1.+.58*dot(sp,sp));
    float under=smoothstep(.05,2.72,-world.y);
    float warm=flame*(heat*.89+side*.82+under*.75);
    float t=.82*k+.18*smoothstep(.36,.415,k);
    vec3 tint=vec3(.441,.546,.637)+vec3(.625,.558,.372)*((.145+.855*h)*t)
                    +vec3(.106,.168,.213)*u;
    tint+=mix(vec3(.718,.216,-.026),vec3(-.047,.365,.558),rain+.48*waters)*warm;
    tint+=green*vec3(.036,.108,.038)+rain*vec3(-.074,.083,.134)+fire*vec3(.164,.026,-.031);
    tint+=waters*vec3(-.045,.039,.154)+east*vec3(.013,.013,.019);
    tint+=finalDay*vec3(.145,.071,.003);
    tint+=mood*vec3(.077,.031,-.041);
    tint*=1.-.07*haunt;
    vec3 base=max(1.055*pow(paint,vec3(.41666667))-.055,vec3(.012));
    float flake=smoothstep(.705,.766,scuff);
    base*=1.+(scuff-.5)*(.196+.492*stone);
    base+=flake*mix(vec3(.069,.041,.026),vec3(.173,.113,.061),stone);
    // Broken brush marks in the stone and patina in the recessed brass.
    float drybrush=grit(dry*vec2(1.46,18.3)+coarse*.52);
    base+=vec3(.058,.039,.024)*stone*(drybrush-.43);
    base=mix(base,vec3(.136,.315,.293),brass*(1.-h)*.43*smoothstep(.51,.71,scuff));
    vec3 c=base*tint;
    float hl=pow(max(0.,dot(n,normalize(light+v))),mix(42.,14.,brass));
    float glint=hl*(.23+.77*h)+pow(max(0.,dot(n,normalize(v+vec3(.81,.28,-.38)))),34.)*.45;
    float rim=pow(edge,3.)*smoothstep(.31,.65,u+.68*k);
    c+=mix(vec3(.423,.561,.542),vec3(.9,.663,.33),brass)*glint*(1.-rough);
    c+=vec3(.351,.405,.428)*rim*(1.-rough);
    c+=vec3(.27,.124,.033)*brass*(smoothstep(.87,.97,glint)+.21*step(.71,glint));
    c*=1.-.34*under;
    if(kind<.5) {
      float torch=length(from.xz-lantern);
      c+=vec3(.061,.085,.081)*exp(-torch*.91);
      float ground=(1.-smoothstep(.074,.32,abs(from.y)))*stone;
      c*=1.-ground*(.12*smoothstep(5.6,10.,abs(deck.y))+.15*smoothstep(10.,15.5,abs(deck.x)));
      c*=1.-.188*smoothstep(7.59,11.41,-deck.y);
      float wash=(1.-smoothstep(0.,.765,abs(deck.x-deck.y*.633+sin(deck.x*2.5)*.152)));
      c+=vec3(.025,.076,.103)*rain*(.45*wash+ground*smoothstep(.34,.63,grit(dry*.394)));
      c+=vec3(.128,.051,.021)*fire*ground*(1.-smoothstep(0.,3.5,abs(deck.y)));
      float pool=1.-smoothstep(.41,3.47,length(from.xz-lantern));
      c+=vec3(.028,.046,.045)*pool;
    }
    if(kind>.5){
      c*=1.092;
      c+=vec3(.242,.131,.042)*rim;
    }
    // A soft shoulder keeps the cobalt pattern visible on sunlit porcelain.
    vec3 hot=max(c-.766,vec3(0.));
    c=min(c,vec3(.766))+hot/(1.+hot*3.11);
    c=mix(c,base*vec3(1.19,1.28,1.44)+vec3(.096,.033,.013)+.073*flame,glow);
    c=mix(c,vec3(1.,.876,.63),flash*.79);
    if(kind>2.5){
      float pearl=dot(c,vec3(.35,.47,.18));
      c=mix(vec3(.231,.061,.196),vec3(1.179,.842,.493),pearl);
      c+=vec3(.67,.47,.244)*edge+.047*sin(4.41*time+world.y*11.);
      c+=vec3(.437,.267,.153)*glow;
    }else if(kind>1.5){
      c=mix(vec3(.009,.194,.249),vec3(.429,1.06,.975),dot(c,vec3(.32,.46,.22)));
      c+=vec3(.172,.444,.411)*edge+.033*sin(time*4.+world.y*12.);
      c+=vec3(.032,.322,.236)*glow;
    }
    // Distant masonry fades into the shaft. Keep the play surface unfiltered.
    float ash=smoothstep(4.34,12.5,-world.y);
    float farWall=smoothstep(13.8,27.,length(world.xz-focus));
    c=mix(c,vec3(.018,.056,.082),max(ash,.73*farWall));
    gl_FragColor=vec4(c,fade*(world.y>.38?pier:1.));
  }
`;

const post = `
  uniform sampler2D art, zBuffer;
  uniform vec2 texel;
  uniform float grain, wound, blink, ink;
  varying vec2 vUv;
  ${noise}
  float crease(vec2 axis, float z){
    // Opposite samples cancel the slope of a flat, tilted floor.
    vec2 sides=z-vec2(texture2D(zBuffer,vUv+axis).r,texture2D(zBuffer,vUv-axis).r);
    sides*=1.-smoothstep(vec2(.012),vec2(.037),abs(sides));
    return smoothstep(.0018,.007,sides.x+sides.y);
  }
  void main(){
    vec2 v=vUv;
    vec2 x=vec2(texel.x,0.), y=vec2(0.,texel.y);
    float z=texture2D(zBuffer,v).r;
    vec3 c=texture2D(art,v).rgb;
    vec3 e=texture2D(art,v+x).rgb, w=texture2D(art,v-x).rgb;
    vec3 n=texture2D(art,v+y).rgb, s=texture2D(art,v-y).rgb;
    vec4 dz=vec4(texture2D(zBuffer,v+x).r,texture2D(zBuffer,v-x).r,texture2D(zBuffer,v+y).r,texture2D(zBuffer,v-y).r)-z;
    float d=max(max(-dz.x,-dz.y),max(-dz.z,-dz.w));
    float outline=smoothstep(.0018,.006,d);
    float contrast=length(c-(e+w+n+s)*.25);
    float inner=smoothstep(.141,.42,contrast);
    float recess=crease((x+y)*3.51,z)+crease((x-y)*3.51,z)+crease(x*8.73,z)+crease(y*8.73,z);
    c*=1.-recess*vec3(.077,.069,.058);
    vec3 line=vec3(.046,.047,.057);
    c=mix(c,line,ink*max(outline*.82,inner*.43));
    vec3 b=(e+w+s+n)*.25;
    c+=max(b-.67,0.)*.092;
    vec2 q=v-.5;
    float shade=smoothstep(.07,.53,dot(q,q));
    c*=1.-shade*.39;
    c+=vec3(.64,.102,.034)*wound*shade;
    c+=vec3(1.,.718,.362)*blink*.127;
    c+=(hash(gl_FragCoord.xy)-.5)*grain;
    gl_FragColor=vec4(c,1.);
  }
`;

// One shadow pass over opaque solids. Kept separate from additive traces.
export function lighting(renderer){
  const direction=new T.OrthographicCamera(-13.85,13.85,11.79,-11.79,.1,42);
  direction.position.set(-8.25,15,6.6);
  direction.lookAt(0,0,0);
  direction.updateMatrixWorld();
  const depthTarget=(w,h)=>new T.WebGLRenderTarget(w,h,{
    minFilter:T.LinearFilter,magFilter:T.LinearFilter,
    depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),
  });
  const sunlight=depthTarget(1792,1792), art=depthTarget(1,1);
  const shadowMaterial=new T.ShaderMaterial({
    side:T.DoubleSide,colorWrite:false,
    vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'void main(){gl_FragColor=vec4(1.);}',
  });
  const field=value=>({value});
  const common={
    focus:field(new T.Vector2()),finalDay:field(0),time:field(0),mood:field(0),haunt:field(0),flame:field(0),lantern:field(new T.Vector2()),
    lightSpace:field(new T.Matrix4().multiplyMatrices(direction.projectionMatrix,direction.matrixWorldInverse)),
    shadow:field(sunlight.depthTexture),shadeStep:field(1/sunlight.width),
  };
  const materials=new Set();
  function material(kind=0){
    const m=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,vertexShader:vertex,
      fragmentShader:paint,uniforms:{...common,kind:field(kind),flash:field(0),fade:field(1),pier:field(1)}});
    if(kind>1.5){m.side=T.FrontSide;m.transparent=true;}
    materials.add(m);
    return m;
  }
  const finalUniforms={art:field(art.texture),zBuffer:field(art.depthTexture),texel:field(new T.Vector2()),
    grain:field(.032),blink:field(0),wound:field(0),ink:field(1)};
  const screen=new T.Scene(), eye=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:finalUniforms,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:post}));
  screen.add(quad);
  renderer.autoClear=false;
  renderer.info.autoReset=false;
  function resize(w,h,low){
    art.setSize(w,h);
    const n=low?1024:1792;
    sunlight.setSize(n,n);
    common.shadeStep.value=1/n;
    const width=Math.max(.832,Math.min(1.62,w/1440));
    finalUniforms.texel.value.set(width/w,width/h);
  }
  function render(scene,effects,camera,room,p,time,returning,blink,reduced,center,s){
    // Stabilise the moving light in whole shadow texels.
    const x=Math.round(center.x*52)/52,z=Math.round(center.z*52)/52;
    direction.position.set(x-8.25,15,z+6.6);direction.lookAt(x,0,z);direction.updateMatrixWorld();
    common.lightSpace.value.multiplyMatrices(direction.projectionMatrix,direction.matrixWorldInverse);
    common.focus.value.set(center.x,center.z);
    common.finalDay.value=s.won?1:0;
    common.time.value=time;
    common.mood.value=+ (room==='Kitchen');
    common.haunt.value=+returning;
    common.flame.value=reduced?1:1+.064*Math.sin(time*11)+.046*Math.sin(time*17.273);
    common.lantern.value.set(p.x,p.y);
    finalUniforms.wound.value=reduced?0:s.hurt*2.8;
    finalUniforms.blink.value=reduced?0:blink;
    renderer.info.reset();
    scene.overrideMaterial=shadowMaterial;
    renderer.setRenderTarget(sunlight); renderer.clear();
    renderer.render(scene,direction);
    scene.overrideMaterial=null;
    renderer.setRenderTarget(art); renderer.clear();
    renderer.render(scene,camera);
    renderer.render(effects,camera);
    renderer.setRenderTarget(null);
    renderer.render(screen,eye);
  }
  function dispose(){
    for(const m of materials) m.dispose();
    quad.geometry.dispose(); quad.material.dispose(); shadowMaterial.dispose();
    sunlight.dispose(); art.dispose();
  }
  return {material,resize,render,dispose};
}

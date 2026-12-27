import {BackSide,BufferGeometry,DoubleSide,Float32BufferAttribute,Group,Mesh,
  ShaderMaterial,SphereGeometry,Vector2,Vector3,Vector4} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {springDistance} from './spring-lens.js';
import {atmosphere} from './spring-scroll-sky-mist.js';
import {scrollHeronInk} from './spring-scroll-sky-heron.js';
import {scrollGorge} from './spring-scroll-sky-gorge.js';
import {scrollRidgeGLSL,scrollSkyPhases} from './spring-scroll-sky-ink.js';
export {scrollRidge,scrollRidgeGLSL,scrollSkyPhases} from './spring-scroll-sky-ink.js';

const {sin,cos,PI}=Math;
// The last occupied near tile ends at least 48 m away. Actual stone
// begins outside that range. The slope turns in under two broken shelves.
const ranges=[[56,272],[83,240],[119,336]];
const shelves=[
  [-1.35,-3.8],[.13,-1.61],[.31,-.9],[.38,.32],[.53,.19],
  [.74,-.63],[.82,.74],[.916,.41],[1,1.82]
];

function mountains(){
  const pos=[],strata=[],indices=[],levels=[];
  const rows=shelves.length;
  for(const [band,[r,n]] of ranges.entries()){
    for(let i=0;i<n;i++){
      // Spend columns in the visible north pass. Retain the complete
      // closed range, including its oblique shoulders on either side.
      const turn=2*PI*i/n,a=turn-.68*sin(turn);
      for(const [h,ledge] of shelves){
        pos.push(sin(a)*r,h,-cos(a)*r);
        strata.push(band,ledge);
      }
    }
  }
  // Reuse the full silhouette. Remove the finer steps and then every
  // other column on slower devices. Close the seam with the first column.
  for(const [stride,beds] of [[2,[0,2,5,8]],[1,[0,2,3,5,7,8]],[1,[0,1,2,3,4,5,6,7,8]]]){
    const start=indices.length,counts=[];
    // Lay thin pigments on the paper from far to near in one pass.
    let base=pos.length/3;
    for(let k=ranges.length-1;k>=0;k--){
      const n=ranges[k][1];
      base-=n*rows;
      const begin=indices.length;
      for(let i=0;i<n;i+=stride){
        const a=base+i*rows,b=base+(i+stride)%n*rows;
        for(let j=1;j<beds.length;j++){
          const lo=beds[j-1],hi=beds[j];
          indices.push(a+lo,b+lo,a+hi,b+lo,b+hi,a+hi);
        }
      }
      counts[k]=indices.length-begin;
    }
    for(let k=1;k<counts.length;k++)counts[k]+=counts[k-1];
    levels.push({start,counts});
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(pos,3));
  geometry.setAttribute('shelf',new Float32BufferAttribute(strata,2));
  geometry.setIndex(indices);
  return {geometry,levels};
}

// The paper descends to -.9 m over 20..43 m. Leave just enough depth
// separation to cover the submerged tiles. A shallower plane cuts the
// dark river off before its colour reaches the mist on wide views.
const floodY=-.894;
function floodplain(){
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute([
    -312,floodY,-312,312,floodY,-312,312,floodY,312,-312,floodY,312
  ],3));
  g.setIndex([0,2,1,0,3,2]);
  return g;
}

const relief=`
  uniform vec3 phase;
  uniform float wingEcho;
  float chine(float x,float centre,float width){
    // Periodic distance so that a tooth cannot pop at a phase wrap.
    float q=abs(sin((x-centre)*.01636246174));
    return 1.-smoothstep(.004,width,q);
  }
  // Two tall, split crags on the back of the landing page. Only their
  // silhouette is needed per water pixel. Keep the closer folds entirely
  // in the vertex program, with one defined result per profile.
  float backCrest(vec2 local){
    float x=local.x+.307*local.y+phase.z;
    float a=x*.03272492347;
    float fold=x+.72*sin(29.*a)+.51*sin(48.*a+.63*sin(11.*a));
    float left=5.7*chine(fold,40.,.254)+5.4*chine(fold,42.,.063)
      +3.8*chine(fold,34.,.048)+2.7*chine(fold,46.,.042);
    float right=4.8*chine(fold,80.,.211)+3.1*chine(fold,76.,.057)
      +5.2*chine(fold,82.,.046)+2.6*chine(fold,87.,.079);
    // Answer the nearer wing in the two existing summits and their
    // water image. This changes neither the exposure nor the open pass.
    float answer=.071*wingEcho*(left-right);
    float peak=1.21+left+right+answer+1.36*sin(8.*a+.61*sin(13.*a))
      +.67*sin(27.*a)+.31*sin(49.*a);
    if(valleyVeil>0.){
      // Weathered, asymmetric shoulders in the cleft. The far water
      // samples the very same curve so the crown stays on its reflection.
      float worn=x+.56*sin(13.*a)+.22*sin(31.*a);
      float shoulder=1.9+5.9*chine(worn,40.,.29)+2.72*chine(worn,32.,.117)
        +4.6*chine(worn,82.,.24)+1.27*chine(worn,90.,.09)
        +.94*sin(7.*a)+.39*sin(17.*a)+answer;
      peak=mix(peak,shoulder,.94*smoothstep(0.,.33,valleyVeil));
    }
    return max(.34,peak);
  }
`;

const ridgeVertex='uniform float valleyVeil;\n'+relief+`
  ${scrollRidgeGLSL}
  attribute vec2 shelf;
  uniform vec4 sceneBeat;
  varying vec3 rock;
  varying vec3 paper;
  float foreCrest(vec2 local,float band,float x){
    float a=x*.03272492347;
    float mass=scrollRidge(x);
    float groove=.61*sin(13.*a+.43*sin(23.*a))+.39*sin(27.*a);
    float spur=smoothstep(-.37,.86,sin(5.*a+.91*sin(2.*a)));
    float saddle=smoothstep(.27,.78,cos(2.*a+.28));
    float rise=mass*(.76+.38*spur)+1.93*groove+1.32*spur;
    // Where the folded paper boat goes north, reserve daylight between
    // the shoulders. Offset the cuts so they never nest like a tunnel.
    vec2 bearing=normalize(local+vec2(.00001));
    float gap=abs(bearing.x-.10-.036*(band-1.))+max(0.,bearing.y);
    float pass=smoothstep(.056,.24+.03*band,gap);
    float base=max(1.1,rise-3.6*saddle)*(1.+band*.62)+band*1.94;
    float scale=band<.5 ? .81 : .53;
    float shoulder=(.67+.22*spur)*mass+.51*groove+2.46*band;
    return mix(base*scale,shoulder,.84*smoothstep(0.,.33,valleyVeil))*mix(.14,1.,pass);
  }
  void main(){
    float band=shelf.x,h=position.y;
    float shift=band<.5?phase.x:(band<1.5?phase.y:phase.z);
    vec2 base=position.xz;
    float path=base.x+.307*base.y+shift;
    float height=band>1.5?backCrest(base):foreCrest(base,band,path);
    float a=path*.03272492347;
    float bank=1.74*sin(3.*a)+.84*sin(19.*a+.51*sin(a*12.));
    float d=shelf.y+bank*(.54+.36*max(0.,h));
    vec2 xz=base+normalize(base)*d;
    float y=h<0.?h:height*(h+.046*sin(15.*a+6.*h)*h*(1.-h));
    // The furthest peak answers its own reflection first. The other
    // shelves rise separately, with their bases left in river fog.
    float lift=smoothstep(.15*(2.-band),1.-.18*band,sceneBeat.y);
    y=mix(-1.35,y,lift);
    rock=vec3(xz.x,y,xz.y);
    // Keep the longitudinal coordinate continuous at the closing face.
    paper=vec3(base.x+.307*base.y,h,band);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(rock,1.);
  }
`;

const ridgeInk=atmosphere+`
  varying vec3 rock;
  varying vec3 paper;
  uniform vec3 stain;
  void main(){
    float range=paper.z,up=paper.y;
    float offset=range<.5?stain.x:(range<1.5?stain.y:stain.z);
    vec2 p=vec2(paper.x+offset,rock.y);
    float bleed=granule(p*vec2(.29,.15));
    float crack=granule(vec2(p.x*.93+.27*p.y+bleed,p.y*.104));
    float hair=detail>.5?granule(vec2(2.74*p.x+1.8*crack,.53*p.y+bleed)):crack;
    float shelfInk=granule(vec2(p.x*.142,p.y*1.12+.18*p.x+1.73*crack));
    float broken=smoothstep(.47,.84,.47*hair+.32*crack+.21*shelfInk);
    vec3 face=normalize(cross(dFdx(rock),dFdy(rock))+vec3(.00001));
    float west=clamp(dot(face,vec3(-.64,.63,.44))*.56+.34,0.,1.);
    float high=smoothstep(.79,1.,up);
    float lift=clamp(.26+.35*west+.27*high+.32*(bleed-.5)-.34*broken,0.,1.);
    vec3 ink=mix(vec3(.146,.281,.301),vec3(.423,.556,.507),lift);
    float fog=granule(vec2(p.x*.066+moment*.019,.31*p.y+.57*bleed));
    float foot=smoothstep(-.44,2.93+.93*range,p.y+2.64*(fog-.51)+1.29*(bleed-.5));
    float wash=smoothstep(.39,.76,shelfInk)*(.16+.17*west);
    ink+=vec3(.18,.154,.096)*wash;
    float edge=high*(.3+.7*west)*(.45+.55*hair);
    ink=mix(ink,morning,edge*.82*sceneBeat.z);
    // The last stamp opens a pale cascade in a few of the dry gullies.
    float fall=smoothstep(.806,.88,crack)*smoothstep(.51,.79,bleed)
      *(1.-smoothstep(.71,1.,up))*smoothstep(.04,.33,up);
    ink=mix(ink,morning,.81*fall*sceneBeat.z);
    float reveal=smoothstep(.15*(2.-range),1.-.18*range,sceneBeat.y);
    vec3 mist=mix(waterAir(),haze(.13+.052*range),foot*reveal);
    // Warm paper behind cool graphite. Leave the central pass open to
    // the ivory of the sky, rather than filling it with coloured water.
    ink=mix(ink,vec3(.319,.319,.357),.24*range);
    mist=mix(mist,vec3(.75,.737,.637),.22*range*foot);
    float weight=(.91-.082*range)*(1.-.69*sceneBeat.w);
    float film=smoothstep(.17,.64,fog+.25*bleed);
    float veil=(.95-.063*range)*reveal*foot*(.69+.31*film);
    gl_FragColor=vec4(mix(mist,ink,weight),veil*(1.-valleyVeil));
  }
`;

const waterVertex=`
  varying vec3 at;
  void main(){
    at=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(at,1.);
  }
`;

const waterInk=atmosphere+relief+`
  uniform vec3 target;
  varying vec3 at;
  void main(){
    // Reflect the real eye ray in the flooded sheet. Unlike the banks,
    // the inverted summits appear in full before the first step.
    float r=length(at.xz);
    if(r<43.){
      gl_FragColor=vec4(waterAir(),1.);
      return;
    }
    vec3 ray=normalize(forward.xyz+forward.w*(at-target));
    vec3 air=daylight(ray);
    if(r>139.){
      gl_FragColor=vec4(air,1.);
      return;
    }
    vec2 dir=normalize(ray.xz+vec2(.000001));
    float d=dot(at.xz,dir);
    float run=-d+sqrt(max(0.,d*d+14161.-dot(at.xz,at.xz)));
    vec2 sampleAt=at.xz+dir*run;
    // Short horizontal strokes break the two summits, with a longer
    // line of still water through the pass for the returning letter.
    vec2 fibre=vec2(at.x*.163,at.z*.78+moment*.29);
    float ripple=granule(fibre);
    float wake=detail>.5?granule(fibre*vec2(2.61,2.14)+ripple):ripple;
    float y=at.y-ray.y*run/max(length(ray.xz),.001);
    sampleAt.x+=1.91*(ripple-.5)+.84*(wake-.5);
    float top=backCrest(sampleAt)*.64;
    float height=y+1.14*(ripple-.5)+.73*(wake-.5);
    float ink=1.-smoothstep(top-.29,top+.34,height);
    float veil=smoothstep(40.,48.,r)*(1.-smoothstep(102.,133.,r));
    float root=smoothstep(-.65,.84,height);
    float teeth=granule(vec2(sampleAt.x*.49+.41*height,1.17*height));
    float stroke=smoothstep(.11,.83,.42*ripple+.34*wake+.24*teeth);
    vec3 shade=mix(vec3(.059,.196,.226),vec3(.197,.268,.223),sceneBeat.z);
    // During the flight the summit itself can leave the top edge.
    // Dissolve its distant, inverted copy into the open notch. The
    // wet paper below still reflects the actual closer shoulders.
    float distant=sceneBeat.x*(1.-.97*valleyVeil);
    vec3 river=mix(air,shade,distant*ink*veil*root*(.84-.46*stroke));
    float gleam=smoothstep(.59,.81,.46*ripple+.54*wake);
    float light=1.-smoothstep(.016,.154,abs(ray.x-.096));
    river+=vec3(.126,.117,.094)*gleam*veil*(1.-.81*valleyVeil)*(.46+light*(.51+1.42*sceneBeat.z));
    gl_FragColor=vec4(mix(waterAir(),river,smoothstep(43.,50.,r)),1.);
  }
`;

const skyVertex=`
  varying vec3 direction;
  void main(){
    direction=position;
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,0.);
    gl_Position.z=.999998*gl_Position.w;
  }
`;

const skyInk=atmosphere+`
  varying vec3 direction;
  void main(){
    gl_FragColor=vec4(daylight(normalize(direction)),1.);
  }
`;

// Bound the part of the frustum above the flooded page. Before a bank
// enters this bound it cannot be seen, even at a wide diagonal corner.
function reach(f,focus,slope){
  if(!f.w||!f.h||f.phi==null)return Infinity;
  const h=f.h*.5,down=sin(f.phi),along=cos(f.phi);
  if(down<=h*along*slope)return Infinity;
  const depth=(focus.y-floodY+h*along)/(down-h*along*slope);
  const scale=1+depth*slope;
  const across=.5*f.w*scale,front=depth*along+h*down*scale;
  return Math.hypot(focus.x,focus.z)+Math.hypot(across,front)+1;
}

export function mountScrollSky({group}){
  const root=new Group();
  root.name='ScrollDistance';root.visible=false;
  group.add(root);
  const phase=new Vector3(),stain=new Vector3(),target=new Vector3(),forward=new Vector4();
  const morning=new Vector3(),sceneBeat=new Vector4(),distanceInk=new Vector2(),weather={};
  const uniforms={phase:{value:phase},stain:{value:stain},target:{value:target},
    forward:{value:forward},morning:{value:morning},sceneBeat:{value:sceneBeat},
    distanceInk:{value:distanceInk},moment:{value:0},detail:{value:0},wingEcho:{value:0},
    valleyVeil:{value:0}};
  function mesh(name,geometry,vertexShader,fragmentShader,side,order){
    const material=new ShaderMaterial({uniforms,vertexShader,fragmentShader,side,depthWrite:side!==BackSide});
    const o=new Mesh(geometry,material);
    o.name=name;o.frustumCulled=false;o.renderOrder=order;
    o.layers.set(paintOnlyLayer);root.add(o);
    return o;
  }
  const {geometry,levels}=mountains();
  const hills=mesh('ScrollRanges',geometry,ridgeVertex,ridgeInk,DoubleSide,-1);
  // Keep these veils out of the generic depth-outline pass. The opaque
  // page and floodplain still occlude the real feet of the mountains.
  hills.material.transparent=true;
  hills.material.depthWrite=false;
  hills.material.forceSinglePass=true;
  const water=mesh('ScrollBackwater',floodplain(),waterVertex,waterInk,DoubleSide,3);
  const sky=mesh('ScrollDawn',new SphereGeometry(158,32,16),skyVertex,skyInk,BackSide,4);
  // The gorge and the ground print stay in unfolded metres. Keep them
  // separate from the three camera-relative distance layers.
  const pass=new Group();
  pass.name='ScrollPassAir';
  const heron=scrollHeronInk(pass,uniforms.wingEcho),gorge=scrollGorge(pass,uniforms,group);
  let disposed=false;
  function draw(s,t,f){
    const q=f.scroll;
    root.visible=!!(!disposed&&s.spring&&q&&Number.isFinite(q.x)&&Number.isFinite(q.z)&&!f.wardrobe&&!f.home);
    if(!root.visible){gorge.hide();heron.hide();return;}
    const {x,z}=q;
    // The parent subtracts the current page origin. Both translations are
    // combined in double precision before any position is sent to the GPU.
    root.position.set(x,0,z);
    const reduced=f.reduced||f.atlas,quality=f.quality===0?0:f.quality===1?1:2;
    const now=s.now??t;
    heron(s,q,f,now);
    gorge(q,f,quality);
    if(!pass.parent&&pass.children.length)group.add(pass);
    const {echo,rise,dawn,combat}=scrollSkyPhases(q,now,reduced,weather);
    sceneBeat.set(echo,rise,dawn,combat);
    uniforms.moment.value=reduced?0:now;
    uniforms.detail.value=quality;
    if(q.home==='archive')morning.set(.923,.838,.701);
    else morning.set(.977,.804,.578);
    // Parallax is a function of where we are, never of how many pages
    // were loaded. A side step moves the near ridge by one full step.
    const seed=(q.seed&1023)*.03125;
    phase.set((x+.307*(z+56))%192,(.56*x+.143*z+43+seed)%192,
      (.214*x-.053*z+98-.14*seed)%192);
    distanceInk.set(((x+.114*z)/1740)%2,((x-.227*z)/892)%2);
    stain.set(14*sin(phase.x*PI/96),11*sin(phase.y*PI/96),9*sin(phase.z*PI/96));
    const slope=f.vista&&f.h?f.vista/springDistance(f):0;
    const theta=f.theta||0,phi=f.phi||0;
    forward.set(-sin(theta)*cos(phi),-sin(phi),-cos(theta)*cos(phi),slope);
    const px=x+q.ox,pz=z+q.oz;
    target.set((f.x??px)-px,f.y??.675,(f.z??pz)-pz);
    const span=reach(f,target,slope);
    // Give the paper its full transition into mist before the resident
    // 48 m tile ends. Omit whole ranges first, then the finer ledges.
    const bands=span<49?0:span<76?1:span<112?2:3;
    // Keep two backing triangles ready before any outer paper vertex
    // can enter the flood, including the oblique corners of a wide shot.
    water.visible=span>=27;
    sky.visible=span>=140&&slope>0;
    hills.visible=bands>0&&rise>0&&uniforms.valleyVeil.value<.999;
    if(hills.visible){
      const {start,counts}=levels[quality];
      const count=counts[bands-1];
      geometry.setDrawRange(start+counts[2]-count,count);
    }
  }
  // Retain attached geometry for theatre's single disposal traversal.
  draw.dispose=()=>{
    if(disposed)return;
    disposed=true;root.visible=false;
    heron.dispose();gorge.dispose();
    for(const part of root.children)part.material.dispose();
  };
  // stage mounts the scroll lazily. Its geometry traversal is also
  // reached when the game closes without the player returning ashore.
  geometry.addEventListener('dispose',draw.dispose);
  return draw;
}

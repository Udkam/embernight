import {BufferAttribute,BufferGeometry,DoubleSide,DynamicDrawUsage,Mesh,ShaderMaterial} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {areas} from '../land.js';
import {springFieldAt,springFields} from './spring-fields.js';
import {martenMotion} from './marten-motion.js';
import {pawWash,pawJet} from './spring-water-step.js';

const {min,max,hypot,sin,cos,abs,round}=Math;
const field=springFields.find(q=>q.id==='DyeFlat'),[cx,cz]=field.center;
const ease=x=>{const u=min(1,max(0,x));return u*u*(3-2*u);};
const columns=7,limit=9,maxRows=24,stepLife=.74,wakeLife=.96;

// The same pool as the spring foot microphone. A board above the pool
// is dry even where the water is visible through a gap in its planks.
function poolReach(x,z){
  const u=x-areas.Aurora.x,v=z-areas.Aurora.y;
  return .84-hypot((u-.372*v+.552+.737*sin(v*.56))*.125,(v+3.43)*.112);
}
function gardenAt(x,z){
  const edge=poolReach(x,z)*8;
  return edge<=0?null:{floor:0,edge,wet:ease(edge/.81)};
}
export function waterTraceAt(s,fx){
  if(!s.spring||!s.p||s.fight||!s.run)return false;
  const y=fx.floor??s.p.floor??0;
  if(s.id==='Aurora')return abs(y)<.06&&poolReach(fx.x,fx.y)>0;
  const q=springFieldAt(fx.x,fx.y);
  return q?.field===field&&q.wet>.082&&abs(y-q.floor)<.09;
}

// Match the two washes on the bed before the local grain breaks their edges.
// Signed pigment lets a wake carry lapis or cinnabar into the clear water.
function pigment(x,z){
  const u=x-cx,v=z-cz;
  const blue=hypot(.32*(u+7.4)+.29*v,.246*(v+5.5)-.078*u);
  const red=hypot(.222*(u-12.9)+.24*v,.293*(v-1.9)-.115*(u-12.9));
  return ease((2.18-red)/1.87)-ease((2.26-blue)/1.88);
}
const wet=q=>q?ease((q.wet-.082)/.78)*ease((q.edge-.29)/.96):0;

const vertexShader=`
  attribute vec4 printAt;
  attribute vec2 dye;
  attribute vec4 surge;
  uniform float clock,beads;
  varying vec4 stroke;
  varying vec4 wash;
  void main(){
    stroke=vec4(printAt.xy,clock-printAt.z,printAt.w);
    wash=vec4(dye,surge.xy);
    vec3 p=position;
    if(surge.w>.5){
      // The source and the splashdown both come from the surveyed bed.
      // Carry each closed drop on its tangent under constant gravity.
      float idx=floor((surge.w-1.)*.2);
      float facet=surge.w-5.*idx-1.;
      float t=clamp((stroke.z-.009*idx)/surge.z,0.,1.);
      float arc=18.6*surge.z*surge.z;
      vec3 v=vec3(printAt.x,surge.y,printAt.y);
      p+=v*t;
      p.y+=arc*t*(1.-t);
      vec3 heading=normalize(v+vec3(0.,arc*(1.-2.*t),0.));
      vec3 axis=normalize(vec3(-v.z,0.,v.x));
      vec3 crosswise=cross(axis,heading);
      float size=surge.x*(1.-step(beads,idx))*smoothstep(0.,.13,t)*(1.-smoothstep(.8,1.,t));
      float swing=2.0944*(facet-2.);
      vec3 shape=facet<1.5?heading*(facet<.5?1.59:-2.68):
        axis*sin(swing)+crosswise*cos(swing);
      p+=shape*size;
      wash.z=-1.;
      wash.w=facet<.5?1.:clamp(.48+shape.y*.57,0.,.88);
    }
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`;
const fragmentShader=`
  varying vec4 stroke;
  varying vec4 wash;
  uniform float strength;
  void main(){
    vec2 p=stroke.xy;
    float side=stroke.w;
    vec3 mineral=wash.x<0.?vec3(.061,.139,.379):vec3(.71,.156,.074);
    vec3 ink=mix(vec3(.032,.234,.276),mineral,abs(wash.x));
    if(wash.z<-.5){
      vec3 body=mix(ink,vec3(.621,.939,.947),wash.w);
      gl_FragColor=vec4(mix(body,vec3(1.,.99,.851),smoothstep(.63,.98,wash.w)),
                         (.55+.43*wash.w)*wash.y*strength);
      return;
    }
    bool wake=abs(side)<.5;
    float age=clamp(stroke.z/(wake?${wakeLife}:${stepLife}),0.,1.);
    float fade=1.-smoothstep(.26,1.,age);
    float width=clamp(.47*length(fwidth(p)),.011,.069);
    float fold,lip,hair,body,pressure=0.,spray=0.;
    if(wake){
      // Two continuous curling seams, narrowing towards the moving paws.
      float wing=p.y<0.?-1.:1.;
      float curl=sin(2.83*p.x-3.61*age+1.67*wing);
      float bend=sin(7.39*p.x+2.66*p.y+age*3.7);
      float grain=sin(12.61*p.x-8.31*p.y-4.62*age+.79*curl);
      float thrust=.126+.927*age*(1.79-.85*age);
      float eddy=smoothstep(-.45,.86,.61*curl+.43*bend+.37*grain);
      fold=abs(p.y)-thrust*(.83+.158*curl)-.059*bend-.013*grain;
      body=(.38+.36*eddy)*(1.-smoothstep(.018,.213+.141*eddy,abs(fold+.076)));
      lip=(1.-smoothstep(.006,.048+width,abs(fold-.059)))*(.21+.71*eddy);
      float strand=abs(fold+.18+.092*curl+.039*bend-.046*grain);
      hair=(1.-smoothstep(.008,.059+width,strand))*(.48+.33*bend);
      fade*=smoothstep(0.,.34,p.x)*(1.-smoothstep(.94,1.18,abs(p.y)));
    }else{
      // An off-centre pressure wave. Break both lips on the inside of the
      // step and leave a thinner, coloured filament behind the bright one.
      bool landing=wash.z<0.;
      float force=max(0.,wash.z),yaw=wash.w;
      float travel=age*(1.79-.79*age);
      p.y*=side;
      if(landing){
        // Keep the dash ribbon's original terminal fold, without a new paw.
        p.x=(p.x-.137*age)*.894;
        p.y+=.056*age;
      }else{
        // A short print in the hollow behind the bow. As the foot lifts
        // the dark bed recedes before the broken outer wave fades.
        vec2 toe=p+vec2(.104*age,0.);
        float heel=length((toe+vec2(.068,.0))*vec2(.86,1.12));
        vec2 claw=vec2(toe.x,abs(toe.y));
        float toes=min(length(claw-vec2(.09,.041)),length(claw-vec2(.036,.114)));
        pressure=max(1.-smoothstep(.079,.146+width,heel),
                     1.-smoothstep(.024,.048+width*.66,toes))*(1.-smoothstep(.16,.54,age));
        p.x=(p.x+(.41*force-.118)*travel)/(.91+.26*force);
        p.y-=(.083+side*yaw*.39)*travel;
      }
      float radius=length(p);
      vec2 n=p/max(.008,radius);
      float curl=sin(5.13*n.x-2.36*n.y+age*2.77);
      float bend=sin(7.21*n.y+3.64*n.x-2.36*age);
      fold=landing?radius-.095-.766*travel-(.017*curl+.025*bend)*age:
        radius-.085-(.455+.251*force+.147*side*yaw)*travel-(.023*curl+.037*bend)*age;
      float reach=smoothstep(-.61,.63,landing?.41+curl*.47+bend*.379-.59*n.y:
        .22+curl*.41+bend*.379+.47*n.y-.23*n.x);
      body=(1.-smoothstep(.012,.173,abs(fold+.032)))*(.23+.29*reach);
      lip=(1.-smoothstep(.006,.043+width,abs(fold-.036)))*(.11+.82*reach);
      hair=(1.-smoothstep(.002,.029+width,abs(fold+.173+.058*bend)))
        *smoothstep(.14,.37,radius)*(.46+.39*curl);
      // Two staggered flanks, narrowed on the inside of a hard turn.
      float flank=p.y-(.121+.41*travel-.32*p.x+.072*bend);
      spray=(1.-smoothstep(.018,.096+width,abs(flank)))*smoothstep(.17,.55,-p.x)*
       (1.-smoothstep(.57,.995,-p.x))*force*reach*smoothstep(.05,.36,age);
      fade*=landing?smoothstep(0.,.054,age):
        smoothstep(0.,.039,age)*(1.-smoothstep(.94,1.17,max(abs(stroke.x),abs(stroke.y))));
    }
    float dark=max(max(body,hair*.83),pressure*.78);
    lip=max(lip,.87*spray);
    vec3 dyeWater=mix(ink,vec3(.934,.947,.829),lip);
    gl_FragColor=vec4(dyeWater,max(dark,.87*lip)*fade*wash.y*strength);
  }`;

// Small curved patches follow the surveyed bed. Only the initial contact
// and new rows in a dash sample terrain. Ageing costs a single uniform.
function row(mark,x,z,dx,dz,d,t,colour,weight){
  const strip=[];
  for(let i=0;i<columns;i++){
    const u=(i-3)*.4,a=x-u*dz,b=z+u*dx,q=mark.bed(a,b);
    // +23 mm from the field builder, -35 mm from contourSkin. Keep the
    // film 24 mm above that surface, including on the sloping entrances.
    strip.push(a,(q?.floor??mark.floor)+mark.lift,b,wet(q)*weight);
  }
  mark.rows.push({strip,d,t,colour});
  mark.end=t;
}

function sheet(scene){
  const geometry=new BufferGeometry(),size=columns*maxRows*limit;
  function attr(key,n){
    const a=new BufferAttribute(new Float32Array(size*n),n).setUsage(DynamicDrawUsage);
    geometry.setAttribute(key,a);
    return a;
  }
  const position=attr('position',3),print=attr('printAt',4),dye=attr('dye',2),surge=attr('surge',4);
  const index=new BufferAttribute(new Uint16Array(size*6),1).setUsage(DynamicDrawUsage);
  geometry.setIndex(index);geometry.setDrawRange(0,0);
  const uniforms={clock:{value:0},strength:{value:1},beads:{value:4}};
  const material=new ShaderMaterial({uniforms,vertexShader,fragmentShader,side:DoubleSide,
    transparent:true,forceSinglePass:true,depthTest:true,depthWrite:false,toneMapped:false});
  const mesh=new Mesh(geometry,material);
  mesh.name='SpringDyeTrace';mesh.visible=false;mesh.frustumCulled=false;
  mesh.layers.set(paintOnlyLayer);mesh.renderOrder=2;
  scene.add(mesh);
  function flush(marks){
    let n=0,k=0;
    for(const m of marks){
      const end=m.rows.at(-1).d;
      for(let j=0;j<m.rows.length;j++){
        const {strip,d,t,colour}=m.rows[j];
        const taper=m.side?1:ease((end-d)/.367);
        for(let i=0;i<columns;i++){
          const a=4*i;
          position.setXYZ(n,strip[a],strip[a+1],strip[a+2]);
          print.setXYZW(n,m.side?d:d+.115,(i-3)*.4,t,m.side);
          surge.setXYZW(n,m.drive||0,m.slip||0,0,0);
          dye.setXY(n,colour,strip[a+3]*taper);
          if(i&&j){
            const u=n-columns;
            index.array[k++]=u-1;index.array[k++]=n-1;index.array[k++]=u;
            index.array[k++]=u;index.array[k++]=n-1;index.array[k++]=n;
          }
          n++;
        }
      }
      // Each support consumes 49 grid vertices and at most 20 drop
      // vertices, well within its existing 168-vertex strip allocation.
      if(m.spray)for(const b of m.spray){
        const start=n;
        for(let j=0;j<5;j++){
          position.setXYZ(n,m.x,m.floor+m.lift,m.z);
          print.setXYZW(n,b.dx,b.dz,m.end,m.side);
          dye.setXY(n,m.rows[0].colour,b.wet);
          surge.setXYZW(n++,b.r,b.rise,b.flight,1+j+5*b.i);
        }
        for(let j=0;j<3;j++){
          const u=start+j+2,v=start+(j+1)%3+2;
          index.array[k++]=start;index.array[k++]=u;index.array[k++]=v;
          index.array[k++]=start+1;index.array[k++]=v;index.array[k++]=u;
        }
      }
    }
    mesh.visible=k>0;
    geometry.setDrawRange(0,k);
    if(k)for(const a of [position,print,dye,surge,index]){
      a.clearUpdateRanges();a.addUpdateRange(0,a===index?k:n*a.itemSize);a.needsUpdate=true;
    }
  }
  return {uniforms,material,flush};
}

export function springDyeTrace(scene){
  const {uniforms,material,flush}=sheet(scene);
  const marks=[];
  let owner,prev,trail,bed,dirty=false,disposed=false;
  function reset(){
    owner=prev=trail=null;
    if(marks.length){marks.length=0;flush(marks);}
    dirty=false;
  }
  function add(q,side){
    if(marks.length>=limit)marks.shift();
    const m={side,floor:q.floor,rows:[],bed,lift:bed===gardenAt?.029:.012};
    marks.push(m);dirty=true;
    return m;
  }
  function plant(m,key,side,landing=false){
    // A hard pivot can unlock and plant the same pad twice while the paw
    // is still over its first wave. Keep this as one displacement.
    const last=marks.at(-1);
    if(last?.side===side&&m.t-last.end<.085)return;
    const press=pawWash(m,key),{x,z,drive}=press;
    const q=bed(x,z),w=wet(q);
    if(w<.045||abs(m.floor-q.floor)>.09)return;
    const mark=add(q,side),dx=cos(m.travel),dz=sin(m.travel),colour=bed===gardenAt?0:pigment(x,z);
    for(let j=-3;j<=3;j++){
      const d=j*.4;
      row(mark,x+d*dx,z+d*dz,dx,dz,d,m.t,colour,w);
    }
    if(landing){mark.drive=-.25;return;}
    Object.assign(mark,press,{spray:[]});
    if(drive<.14)return;
    for(let i=0;i<(drive>.59?4:2);i++){
      const jet=pawJet(press,i),end=bed(x+jet.dx,z+jet.dz);
      const damp=min(w,wet(end));
      if(damp<.1)continue;
      mark.spray.push({...jet,i,wet:damp,rise:end.floor-q.floor,
        r:(.021+.022*drive)*(1-.086*i)});
    }
  }
  function advance(a,m){
    const x=m.x-a.x,z=m.y-a.y,d=hypot(x,z);
    if(m.dash){
      if(bed===gardenAt||d<.004)return;
      const q=springFieldAt(m.x,m.y),w=wet(q);
      if(w<.045){trail=null;return;}
      const dx=x/d,dz=z/d;
      if(!trail){
        trail=add(q,0);
        row(trail,a.x,a.y,dx,dz,0,a.t,pigment(a.x,a.y),wet(springFieldAt(a.x,a.y)));
      }
      const last=trail.rows.at(-1);
      if(trail.rows.length>=maxRows)return;
      // A little pigment is carried across the edge of each bath.
      const dip=pigment(m.x,m.y),carry=last.colour*max(0,1-.38*d);
      row(trail,m.x,m.y,dx,dz,last.d+d,m.t,abs(dip)>abs(carry)?dip:carry,w);
      dirty=true;
      return;
    }
    if(trail){trail=null;plant(m,'L',-1,true);return;}
    if(!m.moving||d<.0001||m.z>.01)return;
    if(m.loadL>.5&&(!a.moving||a.loadL<=.5))plant(m,'L',-1);
    if(m.loadR>.5&&(!a.moving||a.loadR<=.5))plant(m,'R',1);
  }
  function draw(s,t,f){
    if(disposed)return;
    const p=s.p;
    if(!s.spring||s.run===false||!p||s.fight||s.cut||s.death||s.ending||
       f.atlas||f.scroll||f.reduced||f.wardrobe||f.frontGarden||f.home||f.mode==='title')return reset();
    const surface=s.id==='Aurora'?gardenAt:springFieldAt;
    if(surface===gardenAt){
      if(abs(p.floor)>=.06||poolReach(p.x,p.y)<-.57)return reset();
    }else{
      const at=surface(p.x,p.y);
      if(at?.field!==field||abs(p.floor-at.floor)>.09)return reset();
    }
    if(owner!==p||surface!==bed)reset();
    bed=surface;
    if(s.panel||s.countdown||s.freeze>0)return;
    const time=s.now??t;
    uniforms.strength.value=1-.64*(f.sunrise?.strength||0);
    uniforms.beads.value=f.quality===0?1:f.quality===1?2:4;
    if(prev&&time===prev.t&&p.x===prev.x&&p.y===prev.y)return;
    const m=martenMotion(p,0,time);
    if(!m.tracked||m.x!==p.x||m.y!==p.y||abs(m.t-time)>.001)return reset();
    const dt=time-prev?.t;
    // At 120 Hz the rig retains 100 poses. A long paint batch is still a
    // real walk if that same history reaches our previous sample. Teleports
    // restart the rig's history, even when less than a frame old.
    if(prev&&(dt<=0||dt>.8||martenMotion(p,dt,time).t>prev.t+.001))reset();
    // The pad can lift again between two paints. Replay accepted supports
    // at the simulation cadence, including the dash's curved exit.
    if(prev){
      const ticks=max(1,round(dt*120));
      for(let j=1;j<=ticks;j++){
        const q=j===ticks?m:martenMotion(p,dt*(ticks-j)/ticks,time);
        advance(prev,q);prev=q;
      }
    }
    owner=p;prev=m;
    uniforms.clock.value=time;
    for(let i=marks.length-1;i>=0;i--){
      const mark=marks[i];
      if(time-mark.end>=(mark.side?stepLife:wakeLife)){
        marks.splice(i,1);dirty=true;
      }
    }
    if(dirty){flush(marks);dirty=false;}
  }
  draw.dispose=()=>{
    if(disposed)return;
    disposed=true;reset();material.dispose();
  };
  return draw;
}

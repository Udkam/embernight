// Pigment, glaze and ink are evaluated on the moving surfaces, including in
// inspection mode. UV0 stores material attributes, never an image lookup.
import { reel } from './ebb/delta.js';
import { gallery,roomPlate } from './ebb/murals.js';
import {foldRoom} from './ebb/folded-measure.js';
import {huntRoom} from './ebb/reed-hunt.js';
import {exchangeRoom} from './ebb/star-exchange.js';
import { grounds } from './ebb/pigment.js';
import * as T from '../vendor/three.min.js';

import { wardLight, sightline, lightPlates } from './tide/glints.js';
import { groveInk, kiln, cityGlass, strike } from './tide/glaze.js';

const vertex = `
  varying vec3 paint, world, N;
  varying vec2 ceramic;
  varying vec3 sun;
  uniform mat4 lightSpace;
  uniform float vertical;
  void main() {
    vec4 q = modelMatrix * vec4(position,1.);
    paint = color.rgb;
    world = q.xyz;
    ceramic = vec2(uv.x,1.-uv.y);
    // Folding silk and telescoping joints use non-uniform scale. Transform
    // the surface covector before returning from view to world coordinates.
    N = normalize((normalMatrix * normal) * mat3(viewMatrix));
    sun = (lightSpace * q).xyz * .5 + .5;
    q.y *= vertical;
    gl_Position = projectionMatrix * viewMatrix * q;
  }
`;

const noise = `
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
  uniform vec4 drowned;
  uniform sampler2D panelArt;
  uniform float time, palette, haunt, flash, kind, flame, shadeStep, fade, pier, peel, bakedClay, quay;
  uniform vec4 wick, tang, printLight;
  uniform vec4 walkers[4];
  uniform sampler2D shadow, lookingGlass;
  uniform vec2 screenScale;
  uniform vec2 panelStretch;
  uniform float atelier, eclipse, nightfall;
  uniform vec2 lantern, focus, center;
  uniform vec4 hearth[12];
  uniform float finalDay, river, printGain;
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
    // Cut the crown before drawing its outlines or writing its depth.
    if(pier<.06 && world.y>1.17) discard;
    ${sightline}
    vec3 from=world;
    vec2 p=from.xz+from.y*vec2(.52,.917);
    vec2 dry=vec2(p.x-p.y*.36,p.y*1.62+p.x*.641);
    float coarse=grit(dry*2.13), fine=grit(dry*6.83);
    float scuff=.53*coarse+.33*fine+.14*grit(dry*19.3);
    float rough=ceramic.x, glow=ceramic.y;
    float brass=1.-smoothstep(.30,.36,rough);
    float stone=smoothstep(.7,.82,rough);
    float china=1.-smoothstep(.014,.04,abs(rough-.37));
    vec3 light=normalize(vec3(-.55,1.,.44));
    float k=max(0.,dot(light,n)), u=max(0.,dot(normalize(vec3(.92,.31,-.37)),n));
    float h=shade(k);
    vec2 deck=world.xz-center;
    float rain=1.-smoothstep(.1,1.,abs(palette-2.));
    float fire=1.-smoothstep(.1,.99,abs(palette-3.));
    float dim=1.-smoothstep(.1,.99,abs(palette-4.));
    float cutaway=1.;
    if(peel<0.) {
      // Open a view through upper geometry along the camera ray. Keep
      // the rest of the bridge, edges and contact shadows in the world.
      vec2 delta=(viewMatrix*vec4(world-vec3(lantern.x,peel+1.,lantern.y),0.)).xy;
      // At the foot of the stairs keep the wave visible for most of
      // its approach, including the far side of a rotated deck.
      vec2 diag=abs(delta)*vec2(mix(.598,.238,smoothstep(2.73,3.547,-peel)),1.);
      float radius=mix(.993,2.261,smoothstep(.32,2.92,-peel));
      // Fade the outer metre, leaving bridgeheads, supports and the
      // landing visible on the far side of the player's silhouette.
      float dist=max(diag.x,diag.y)+.151*min(diag.x,diag.y);
      if(world.y>peel+.64) {
        cutaway=smoothstep(radius,radius+1.34,dist);
        if(cutaway<.022) discard;
      }
    }
    float under=smoothstep(.19,3.8,-world.y);
    float lights=0.,cold=0.;
    for(int j=0;j<12;j++){
      vec3 w=hearth[j].xyz-world;
      float brightness=hearth[j].w;
      float l=1./(1.+dot(w,w)*.43);
      float wraplight=.32+.68*max(0.,dot(n,normalize(w+.00001)));
      lights+=max(0.,brightness)*l*wraplight;
      cold+=max(0.,-brightness)*l*wraplight;
    }
    float warm=1.-exp(-.487*flame*lights);
    cold=.862*(1.-exp(-.562*cold));
    float t=.777*k+.223*smoothstep(.34,.43,k);
    float cloud=grit(.148*world.xz+vec2(time*.013,-time*.012));
    vec3 tint=vec3(.244,.328,.452)+vec3(.516,.642,.642)*((.06+.94*h)*t)
                    +vec3(.154,.183,.281)*u;
    tint+=vec3(1.096,.465,.038)*warm+vec3(.083,.726,.814)*cold;
    tint+=rain*vec3(-.113,.11,.116)+fire*vec3(.115,-.052,-.109)+dim*vec3(-.026,-.023,.092);
    tint+=finalDay*vec3(.25,.126,.057);
    tint+=vec3(.457,.086,-.047)*under;
    tint*=mix(.804,1.059,cloud);
    vec3 base=max(1.055*pow(paint,vec3(.41666667))-.055,vec3(.012));
    float flake=smoothstep(.746,.787,scuff);
    float blue=china*smoothstep(.153,.264,base.b-base.r);
    base*=1.+(scuff-.5)*(.109+.341*stone);
    base+=flake*mix(vec3(.043,.032,.017),vec3(.094,.066,.037),stone);
    float drybrush=grit(dry*vec2(1.23,8.54)+coarse*.69);
    base+=vec3(.061,.054,.042)*stone*(drybrush-.483);
    float fleck=smoothstep(.743,.846,grit(dry*vec2(3.476,20.13)+drybrush))*(1.-smoothstep(.42,.64,coarse));
    base+=vec3(.116,.081,.042)*fleck*stone;
    base=mix(base,vec3(.093,.272,.288),brass*(1.-h)*.44*smoothstep(.479,.735,scuff));
    // Clay and underglaze absorb orange light, gold straps reflect it.
    vec3 porcelainLight=vec3(.379,.419,.515)+k*(.364+.213*h)+vec3(.14,.113,.133)*u+
       vec3(.174,.071,.005)*warm+vec3(.012,.071,.068)*cold;
    vec3 c=base*mix(tint,porcelainLight,china*.88);
    float hl=pow(max(0.,dot(n,normalize(light+v))),mix(42.,14.,brass));
    float glint=hl*(.23+.77*h)+pow(max(0.,dot(n,normalize(v+vec3(.81,.28,-.38)))),34.)*.45;
    float rim=pow(edge,3.)*smoothstep(.31,.65,u+.68*k);
    c+=mix(vec3(.283,.413,.44),vec3(.659,.443,.282),brass)*glint*(1.-rough);
    c+=vec3(.326,.412,.509)*rim*(1.-rough);
    c+=vec3(.253,.117,.033)*brass*(smoothstep(.87,.97,glint)+.21*step(.71,glint));
    c+=vec3(.211,.078,.016)*warm*(1.-rough*.59)*(1.-china);
    c+=vec3(.022,.143,.172)*cold*(1.-china);
    c*=1.-.278*under;
    if(kind<.5) {
      float torch=length(from.xz-lantern);
      float ground=(1.-smoothstep(.074,.32,abs(from.y)))*stone;
      c*=1.-ground*(.18*smoothstep(5.6,13.,abs(deck.y))+.084*smoothstep(10.,15.5,abs(deck.x)));
      // The cool raking light breaks into discontinuous reflections across the glaze.
      float streak=abs(deck.x-deck.y*.482+sin(deck.y*3.)*.163);
      float shaft=1.-smoothstep(.04,3.17,streak);
      float wet=(.29+rain*.71)*smoothstep(.272,.706,grit(p*.474+coarse*.194));
      c+=vec3(.037,.088,.116)*ground*shaft*(.29+wet*.71)*h;
      c=mix(c,c*vec3(.794,1.025,.957),.711*stone);
      c+=vec3(.177,.052,.027)*fire*ground*(1.-smoothstep(0.,3.5,abs(deck.y)));
      c+=vec3(.026,.075,.081)*(1.-smoothstep(.37,3.36,torch));
      c=mix(c,c*vec3(.736,.791,.876),.46*haunt);
      if(ground>.01&&n.y>.4){
        // Every chamber has its own light source. These project in world
        // metres so moving the camera cannot drag a window across the floor.
        vec2 plane=deck+vec2(1.71,-.28);
        float oxidation=grit(deck*.77+fine*.109);
        float worn=smoothstep(.39,.61,oxidation*.73+.27*coarse);
        float seam=smoothstep(.24,.48,abs(oxidation-.37));
        c*=.975+.071*seam;
        if(printLight.x>.5) {
          vec3 unlit=c;
          ${wardLight}
          c=mix(unlit,c,1.-smoothstep(11.8,16.8,length(deck)));
        }else if(atelier==1.){
          // Under the orchard's canopy the sun breaks into small moving spots.
          float canopy=grit(p*.354+vec2(.043*time,sin(time*.65)*.09));
          float leaf=grit(p*1.06+vec2(.126*sin(p.y+time*.58),.137*sin(time*.7)));
          float foliage=smoothstep(.49,.65,.618*canopy+.382*leaf);
          c*=.79+.23*foliage;
          c+=vec3(.082,.177,.125)*foliage*(.49+leaf*.51)*h;
          c=mix(c,vec3(.153,.293,.23),.316*worn*(1.-foliage));
          ${groveInk}
        }else if(atelier==2.){
          // Hot metal around the crucibles, with a much darker periphery.
          float d1=length(deck-vec2(-6.,3.5))-2.26;
          float d2=length(deck-vec2(4.,-4.32))-2.1;
          float forgeLight=exp(-.671*max(min(d1,d2),.0));
          c*=vec3(1.11,.866,.859)*(.86+.178*oxidation);
          c+=vec3(.517,.109,.023)*forgeLight*flame*(.763+coarse*.33);
        }else if(atelier==3.&&from.y<.001&&from.y>-.027){
          // Sample only the live, reflected characters; mortar, shafts and
          // raised decorations interrupt the reflection cleanly.
          vec2 uv=gl_FragCoord.xy*screenScale;
          vec2 warp=vec2(scuff-.5,drybrush-.5)*vec2(.006,.0025);
          vec4 reflection=texture2D(lookingGlass,uv+warp);
          float polished=.45+.34*wet+.19*worn;
          float strength=.41*polished*reflection.a;
          c=c*vec3(.89,.88,1.025)+vec3(.041,.021,.084)*worn;
          c=mix(c,reflection.rgb*vec3(.749,.762,.893)+vec3(.027,.029,.085),strength);
          c+=vec3(.069,.119,.182)*smoothstep(.586,.831,cloud)*polished*h;
        }else if(atelier==4.){
          // Light through the rose window: dark lead ribs, a turquoise outer
          // wheel and warm, broken panes toward the centre.
          vec2 q=plane*vec2(.94,.733);
          float r=length(q);
          float a=atan(q.y,q.x+.0001)+.157;
          float petal=.5+.5*cos(12.*a);
          float inner=sin(r*1.69+petal*.723);
          float spoke=smoothstep(.012,.069,petal);
          float rings=smoothstep(.067,.211,abs(inner));
          float falloff=(1.-smoothstep(5.92,9.137,r))*smoothstep(.17,1.141,r);
          float pane=(.157+.843*spoke*rings)*(.563+.437*scuff)*falloff*h;
          vec3 rose=mix(vec3(.059,.162,.221),vec3(.267,.089,.028),smoothstep(.23,.78,.5+.5*cos(a*6.+r*.793)));
          rose=mix(rose,vec3(.237,.123,.042),smoothstep(.386,.926,inner)*(.36+.41*petal));
          c=c*vec3(1.114,.937,.902)+rose*pane*(1.-.61*eclipse);
          c+=vec3(.176,.077,.028)*smoothstep(.4,.958,petal)*falloff*eclipse;
        }else if(atelier==5.){
          c=mix(c,c*vec3(1.28,.964,.763),.68);
          c+=vec3(.085,.042,.021)*worn*cloud;
        }else if(atelier==6.){
          c=mix(c,c*vec3(.904,.821,.981),.611);
          c+=vec3(.093,.026,.021)*smoothstep(.17,.793,oxidation);
          ${kiln}
        }else if(atelier==8.){
          ${cityGlass}
        }else if(atelier==7.){
          c*=vec3(1.174,1.021,.889);
          c+=vec3(.047,.031,.027)*worn;
        }
      }
    } else {
      c=mix(c,base*(.692+.351*k+.138*u),.58);
      c+=vec3(.304,.174,.053)*rim;
      c*=1.013;
    }
    // A soft shoulder keeps the cobalt pattern visible on sunlit porcelain.
    c=mix(c,base*vec3(.832,.923,1.11)*(.702+.486*k+.157*u)+.029*glint,blue*.96);
    // This pigment is assigned to the fired-clay sections only, never to the
    // fighter bodies or to the adjacent established lower-city courts.
    c=mix(c,c*vec3(1.39,.87,.614)+vec3(.027,.012,.005),bakedClay);
    if(quay>.02){
      // Small waterline/wood differences in the west dock only. Do not
      // recolour the shared actor material, porcelain, river, or old bridges.
      float tread=smoothstep(.55,.94,n.y),stain=grit(world.xz*vec2(.21,.72));
      float low=1.-smoothstep(-.52,.85,world.y);
      float grain=grit(vec2(dry.x*1.8,dry.y*12.3));
      vec3 dock=mix(vec3(1.12,.896,.767),vec3(.75,.88,.91),low*(.44+.25*stain));
      if(quay>1.5){
        vec3 pitch=vec3(.31,.121,.067)*(.72+.37*k+.24*grain)*(.75+.25*h);
        c=mix(c,pitch,.51);
      }else{
        c*=dock;
        c-=vec3(.031,.026,.02)*tread*low*smoothstep(.577,.662,stain);
      }
    }
    vec3 hot=max(c-.711,vec3(0.));
    c=min(c,vec3(.711))+hot/(1.+hot*3.82);
    c=mix(c,base*vec3(1.09,1.168,1.235)+vec3(.091,.031,.011)+.052*flame,glow);
    ${grounds}
    c=mix(c,vec3(1.,.946,.761),min(.676,flash*.64));
    if(kind>3.5){
      // The stolen outline is dark enough to keep both players separable
      // during a crossing, with a pink firing edge on its porcelain mask.
      float value=dot(c,vec3(.47,.32,.21));
      c=mix(vec3(.019,.016,.123),vec3(.594,.108,.381),value);
      c+=vec3(1.,.368,.421)*smoothstep(.456,.971,edge)*.76;
      c+=vec3(.98,.417,.339)*glow;
      c+=vec3(.111,.019,.173)*(.5+.5*cos(world.y*24.+time*3.93));
      c+=vec3(.761,.442,.346)*flash;
    }else if(kind>2.5){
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
    // An edge catches the ember as the joint winds up. The hot segment is
    // computed on the original mesh, so occlusion and foreshortening survive.
    if(wick.w>.001) {
      vec3 axis=wick.xyz-tang.xyz;
      float along=clamp(dot(world-tang.xyz,axis)/max(.001,dot(axis,axis)),0.,1.);
      vec3 nearest=tang.xyz+axis*along;
      float radius=length(world-nearest);
      float local=(1.-smoothstep(.093,.37+.058*length(axis),radius));
      float gold=step(.5,tang.w)*(1.-step(1.5,tang.w));
      float scar=1.-step(-.5,tang.w);
      vec3 t=tang.w>1.5?vec3(.621,.221,1.):mix(mix(vec3(1.,.249,.062),vec3(1.,.052,.021),scar),vec3(1.,.779,.176),gold);
      float rimHeat=(.17+.32*scar+.17*gold)*pow(edge,2.)*(.27+.73*smoothstep(.1,1.17,world.y));
      float reach=(.33+.519*along)*local;
      float back=.146*exp(-radius*1.371);
      float reflection=(.262*gold+.182*scar)*brass*(.414+.586*edge)*(.5+.5*max(0.,n.y));
      float lit=wick.w*(reach+rimHeat+back+reflection);
      c=mix(c,t,clamp(lit*(.48+.355*scar),.0,.841)) + t*lit*.388;
      c+=gold*local*vec3(.497,.467,.316)*(.424+.556*along);
    }
    float ash=smoothstep(2.31,12.9,-world.y);
    float farWall=smoothstep(13.8,27.,length(world.xz-focus));
    if(river>.5){
       float far=smoothstep(8.6,33.,-deck.y);
       c=mix(c,vec3(.113,.247,.344),.605*far*(1.-.917*glow));
       c+=vec3(.736,.273,.141)*far*exp(-abs(length(vec2(deck.x,world.y-9.17))-8.76)*.48)*.389;
    } else c=mix(c,mix(vec3(.031,.077,.132),vec3(.096,.051,.103),fire),max(ash,.702*farWall));
    gl_FragColor=vec4(c,cutaway*fade*(world.y>.38 && pier>.06?pier:1.));
  }
`;

const post = `
  uniform sampler2D art, zBuffer, bloom;
  uniform sampler2D silhouette, playerZ;
  uniform float track, nightInk, fighting;
  uniform vec2 texel;
  uniform float grain, wound, blink, ink;
  uniform vec3 puncture;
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
    // Fine silhouettes retain pigment. On a bright dry edge a pure
    // black outline used to eat the whole width of a tassel or string.
    vec3 line=mix(vec3(.046,.047,.057),vec3(.015,.023,.034)+.205*c,nightInk);
    c=mix(c,line,ink*max(outline*(.81-.127*nightInk),inner*(.436-.16*nightInk)));
    vec3 b=(e+w+s+n)*.25;
    if(nightInk>.5){
      // Blend along the lesser colour gradient, not across the ledge.
      // Smooth the stair step of a long beam without blurring a fine blade.
      vec3 ew=abs(e-w),ns=abs(n-s);
      float gx=dot(ew,vec3(.299,.587,.114)),gy=dot(ns,vec3(.299,.587,.114));
      vec3 tangent=mix(e+w,n+s,smoothstep(-.041,.041,gx-gy))*.5;
      float coverage=smoothstep(.052,.192,contrast)*(1.-smoothstep(.31,.62,contrast));
      c=mix(c,tangent,.197*coverage);
    }
    c+=max(b-.78,0.)*.042;
    vec3 haze=texture2D(bloom,v).rgb*.23;
    for(int j=0;j<8;j++){
       float a=float(j)*.785398;
       vec2 offset=vec2(cos(a)*x.x,sin(a)*y.y);
       haze+=texture2D(bloom,v+offset*6.01).rgb*.078;
       haze+=texture2D(bloom,v+offset*14.3).rgb*.033;
    }
    c+=haze*(.256+.087*nightInk)*(1.-.636*c);
    if(nightInk>.5){
      // Copper and paper share a warm shoulder. Keep ink blue only in
      // the deep shade and let neighbouring shadow planes separate.
      float luma=dot(c,vec3(.2126,.7152,.0722));
      float mid=smoothstep(.042,.26,luma)*(1.-smoothstep(.51,.83,luma));
      float toe=smoothstep(.012,.094,luma)*(1.-smoothstep(.14,.32,luma));
      c+=vec3(.011,.021,.023)*toe+c*vec3(.124,.109,.071)*mid;
      c+=vec3(.011,.008,.001)*smoothstep(.54,.86,luma);
    }
    // A second view of the same posed character supplies colour and distance.
    // Ink only the occluded fragments. Shield glints and trails stay in front.
    if(track>.5){
       float nearest=texture2D(playerZ,v).r;
       if(nearest<.995 && nearest-z>.0004){
          vec3 hidden=texture2D(silhouette,v).rgb;
          vec2 dx=2.332*x,dy=2.332*y;
          float around=max(max(texture2D(playerZ,v+dx).r,texture2D(playerZ,v-dx).r),
                         max(texture2D(playerZ,v+dy).r,texture2D(playerZ,v-dy).r));
          float edge=smoothstep(.006,.019,around-nearest);
          // During a clash the traveller keeps their own vermilion and
          // ivory. A warm contour cannot be confused with cyan parry cues.
          float firm=nightInk*fighting;
          vec3 spirit=mix(hidden*vec3(.98,.801,.711)+vec3(.043,.22,.245),
            hidden*vec3(1.18,1.051,.876)+vec3(.074,.027,.013),firm);
          c=mix(c,spirit,.794+.156*firm);
          c=mix(c,mix(vec3(.58,1.,.901),vec3(1.,.874,.55),firm),.94*edge);
       }
    }
    c=pow(max(c,vec3(.003)),vec3(1.051,1.021,.994));
    c=mix(vec3(dot(c,vec3(.231,.692,.077))),c,1.115);

    vec2 q=v-.5;
    float shade=smoothstep(.07,.53,dot(q,q));
    c*=1.-shade*(.517-.171*nightInk);
    c+=vec3(.64,.102,.034)*wound*shade;
    c+=vec3(1.,.718,.362)*blink*.061;
    ${strike}
    c+=(hash(gl_FragCoord.xy)-.5)*grain;
    gl_FragColor=vec4(c,1.);
  }
`;

// The film-water skin reads scene depth, but cannot cast a solid shadow.
export const paintOnlyLayer=4;

// One shadow pass over opaque solids. Kept separate from additive traces.
export function lighting(renderer) {
  const direction = new T.OrthographicCamera(-13.85, 13.85, 11.79, -11.79, 0.1, 42);
  direction.position.set(-8.25, 15, 6.6);
  direction.lookAt(0, 0, 0);
  direction.updateMatrixWorld();
  const depthTarget = (w, h) =>
    new T.WebGLRenderTarget(w, h, {
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
      depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType),
    });
  const sunlight = depthTarget(1792, 1792),
    art = depthTarget(1, 1),
    silhouette = depthTarget(1, 1);
  const glass = new T.WebGLRenderTarget(1, 1, { minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  const mist = new T.WebGLRenderTarget(1, 1, {
    depthBuffer: false,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
  });
  const shadowMaterial = new T.ShaderMaterial({
    side: T.DoubleSide,
    colorWrite: false,
    vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'void main(){gl_FragColor=vec4(1.);}',
  });
  const field = (value) => ({ value });
  const common = {
    vertical: field(1),
    atelier: field(0),
    eclipse: field(0),
    nightfall: field(0),
    lookingGlass: field(null),
    screenScale: field(new T.Vector2()),
    river: field(0),
    focus: field(new T.Vector2()),
    finalDay: field(0),
    time: field(0),
    center: field(new T.Vector2()),
    palette: field(0),
    hearth: field(Array.from({ length: 12 }, () => new T.Vector4())),
    walkers: field(Array.from({length:4},()=>new T.Vector4())),
    drowned:field(new T.Vector4()),
    panelArt:field(null),
    printGain:field(1),
    panelStretch:field(new T.Vector2(1,1)),
    printLight:field(new T.Vector4()),
    haunt: field(0),
    flame: field(0),
    lantern: field(new T.Vector2()),
    lightSpace: field(
      new T.Matrix4().multiplyMatrices(direction.projectionMatrix, direction.matrixWorldInverse),
    ),
    shadow: field(sunlight.depthTexture),
    shadeStep: field(1 / sunlight.width),
  };
  const panels=gallery();
  const materials = new Set();
  function material(kind = 0) {
    const m = new T.ShaderMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      vertexShader: vertex,
      fragmentShader: paint,
      uniforms: {
        ...common,
        kind: field(kind),
        flash: field(0),
        wick: field(new T.Vector4(0, 0, 0, 0)),
        tang: field(new T.Vector4(0, 0, 0, 0)),
        fade: field(1),
        pier: field(1),
        peel: field(0),
        bakedClay: field(0),
        quay: field(0),
      },
    });
    if (kind > 1.5 && kind < 3.5) {
      m.side = T.FrontSide;
      m.transparent = true;
    }
    materials.add(m);
    return m;
  }
  const finalUniforms = {
    silhouette: field(silhouette.texture),
    playerZ: field(silhouette.depthTexture),
    track: field(0),
    nightInk: field(0),
    fighting: field(0),
    bloom: field(mist.texture),
    art: field(art.texture),
    zBuffer: field(art.depthTexture),
    texel: field(new T.Vector2()),
    grain: field(0.027),
    blink: field(0),
    puncture: field(new T.Vector3()),
    wound: field(0),
    ink: field(1),
  };
  const screen = new T.Scene(),
    eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const quad = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: finalUniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: post,
    }),
  );
  const finish = quad.material;
  const scumble = new T.ShaderMaterial({
    uniforms: { art: field(art.texture), texel: finalUniforms.texel },
    depthTest: false,
    depthWrite: false,
    vertexShader: finish.vertexShader,
    fragmentShader: `
      uniform sampler2D art;
      uniform vec2 texel;
      varying vec2 vUv;
      void main(){
        vec3 color=vec3(0.);
        for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
          vec3 c=texture2D(art,vUv+vec2(float(i),float(j))*texel*1.9).rgb;
          float br=max(max(c.r,c.g),c.b);
          color+=c*smoothstep(.754,1.,br)*.122;
        }
        gl_FragColor=vec4(color,1.);
      }`,
  });
  screen.add(quad);
  renderer.autoClear = false;
  renderer.info.autoReset = false;
  function resize(w, h, low) {
    art.setSize(w, h);
    common.screenScale.value.set(1 / w, 1 / h);
    silhouette.setSize(w, h);
    mist.setSize(Math.ceil(w / 5), Math.ceil(h / 5));
    const n = low ? 1024 : 1792;
    sunlight.setSize(n, n);
    common.shadeStep.value = 1 / n;
    const width = Math.max(0.832, Math.min(1.62, w / 1440));
    finalUniforms.texel.value.set(width / w, width / h);
  }
  function render(scene, effects, camera, room, p, time, lamps, blink, reduced, center, s) {
    // Stabilise the moving light in whole shadow texels.
    const x = Math.round(center.x * 52) / 52,
      z = Math.round(center.z * 52) / 52;
    direction.position.set(x - 8.25, 15, z + 6.6);
    direction.lookAt(x, 0, z);
    direction.updateMatrixWorld();
    common.lightSpace.value.multiplyMatrices(direction.projectionMatrix, direction.matrixWorldInverse);
    common.focus.value.set(center.x, center.z);
    common.finalDay.value = s.ending || s.cut?.name === 'strike' ? 1 : 0;
    common.time.value = time;
    common.palette.value = room.tone;
    const battle=s.fight, foe=room.delta&&s.enemies.find(q=>q.boss&&q.hp);
    const film=battle?.key===reel;
    const page=roomPlate(room.id);
    const domain=[foldRoom,huntRoom,exchangeRoom,'Judges'].includes(room.id)?0:film?14:page!=null?page+1:room.outer?room.book+8:room.delta&&room.book>=0?room.book+1:room.delta?(battle?.memory??6)+1:0;
    const second=foe?.phase>1;
    const fade=film?.986:foe?.model==='Shanshui'?(second?1:.676):foe?.model==='Anchorite'?1:second?1:foe?.boss?.732:.071;
    const shift=foe?.model==='Shanshui'&&second;
    const clock=shift?Math.max(0,battle.timer-(battle.inkAt??0)):battle?.timer||0;
    const amount=film?.982:shift?1:foe?.boss?.941:room.outer?(room.quiet?.687:room.boss?.786:.636):room.boss?.521:room.slot===4?.409:.119;
    common.drowned.value.set(domain,fade,clock,amount);
    common.panelArt.value=domain?panels.take(domain-1):null;
    // Keep the full blue-and-white roundel at Vitrify. The firing warnings
    // are separate animated geometry above the original porcelain motif.
    // At the steeping well keep the dried tea print, but yield contrast to
    // the actual temporary green leaf refuges when the breather is live.
    const print=room.id==='Simmer'?(battle?.key?.endsWith('Simmer')?.58:.78):room.id==='TwinPots'?.77:1;
    common.printGain.value=film?1:room.id==='Petals'?0:['Biscuit','Flue'].includes(room.id)?.10:print;
    const hanging=room.id==='Landscape'&&!film;
    common.panelStretch.value.set(hanging?.774:1,hanging?.923:1);
    const voyage=s.tide?.voyage && s.run && !room.river;
    const city=s.tide?.city, id=room.id, beam=id==='Beacon';
    const known=!!city?.visited.includes(id);
    const age=city?.pulse?.id===id ? time-city.pulse.at : 64;
    const ready=known ? (reduced?1:Math.min(1,Math.max(0,age/3.13))) : 0;
    common.printLight.value.set(voyage && lightPlates[id] || 0,
      beam ? time*(known ? .71 : .26) : ready,Number(known),s.fight ? .368:id==='Radio' ? .622:1);
    const visible=voyage && !s.cut && p===s.p && !s.tide.relaying && id!=='Steps' && !p.floor;
    for(let j=0;j<4;j++) {
      const a=visible && (j ? s.enemies[j-1] : p), v=common.walkers.value[j];
      if(!a || !a.hp) {v.set(0,0,0,0);continue;}
      v.set(a.x,(a.z||0)+Math.max(1.15,a.r*1.15),a.y,Math.max(1.73,a.r*1.97));
    }
    common.atelier.value =
      room.river || s.cut?.name === 'intro' || !s.run
        ? 0
        : {
            Grove: 1,
            Bower: 1,
            Furnace: 2,
            Mirror: 3,
            Crown: 4,
            Spire: 5,
            Hunt: 6,
            Docks: 7,
            Haven: 7,
            Hollow: 7,
            Steps: 8,
          }[room.id] || 0;
    common.eclipse.value = s.fight?.id === 'Crown' && s.enemies[0]?.phase >= 2 ? 1 : 0;
    const lampsOut = s.fight?.lamps;
    common.nightfall.value = lampsOut ? 1 - 0.5 * (lampsOut[0] + lampsOut[1]) : 0;
    common.river.value = room.river ? 1 : 0;
    common.center.value.set(room.x, room.y);
    common.haunt.value = s.chill || s.p.clone ? 1 : 0;
    for (let j = 0; j < 12; j++) {
      const l = lamps[j];
      if (l) common.hearth.value[j].set(l.x, l.z, l.y, l.w);
      else common.hearth.value[j].set(0, 0, 0, 0);
    }
    common.flame.value = reduced ? 1 : 1 + 0.064 * Math.sin(time * 11) + 0.046 * Math.sin(time * 17.273);
    common.lantern.value.set(p.x, p.y);
    finalUniforms.wound.value = reduced ? 0 : s.p.hurt * 2.8;
    finalUniforms.blink.value = reduced ? 0 : blink;
    const hit = finalUniforms.puncture.value;
    hit.z = 0;
    if (!reduced && s.tide?.voyage && s.fx?.length) {
      const point = s.fx.findLast((f) => f.t < 0.062 &&
        (f.response?f.response==='perfect'||f.response==='break':(f.kind==='parry'||f.kind==='contact'&&f.size>1.2)));
      if (point) {
        hit.set(point.x, point.height + (point.floor || 0), point.y).project(camera);
        hit.set(hit.x * 0.5 + 0.5, hit.y * 0.5 + 0.5,
          (1 - point.t / 0.062) * (point.response?(point.response==='perfect'?.469:.326):point.kind==='parry'?1:.622));
      }
    }
    renderer.info.reset();
    scene.overrideMaterial = shadowMaterial;
    renderer.setRenderTarget(sunlight);
    renderer.clear();
    renderer.render(scene, direction);
    scene.overrideMaterial = null;
    common.lookingGlass.value = null;
    if (common.atelier.value === 3) {
      const w = Math.ceil(art.width * 0.56),
        h = Math.ceil(art.height * 0.56);
      if (glass.width !== w || glass.height !== h) glass.setSize(w, h);
      const alpha = renderer.getClearAlpha();
      renderer.setClearAlpha(0);
      common.vertical.value = -1;
      camera.layers.set(2);
      renderer.setRenderTarget(glass);
      renderer.clear();
      renderer.render(scene, camera);
      camera.layers.set(0);
      common.vertical.value = 1;
      renderer.setClearAlpha(alpha);
      common.lookingGlass.value = glass.texture;
    }
    const hidden = s.run && !s.cut && !s.ending && !s.death;
    finalUniforms.track.value = Number(hidden);
    finalUniforms.nightInk.value = Number(!!(s.run&&s.tide?.voyage&&!room.river));
    finalUniforms.fighting.value = Number(!!s.fight);
    if (hidden) {
      camera.layers.set(1);
      renderer.setRenderTarget(silhouette);
      renderer.clear();
      renderer.render(scene, camera);
      camera.layers.set(0);
    }
    renderer.setRenderTarget(art);
    renderer.clear();
    camera.layers.enable(paintOnlyLayer);
    renderer.render(scene, camera);
    camera.layers.disable(paintOnlyLayer);
    renderer.render(effects, camera);
    quad.material = scumble;
    renderer.setRenderTarget(mist);
    renderer.render(screen, eye);
    quad.material = finish;
    renderer.setRenderTarget(null);
    renderer.render(screen, eye);
  }
  function dispose() {
    for (const m of materials) m.dispose();
    quad.geometry.dispose();
    quad.material.dispose();
    panels.dispose();
    shadowMaterial.dispose();
    sunlight.dispose();
    glass.dispose();
    art.dispose();
    silhouette.dispose();
    mist.dispose();
    scumble.dispose();
  }
  return { material, resize, render, dispose };
}

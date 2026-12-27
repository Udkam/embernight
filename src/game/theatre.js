import {serviceChoiceLead} from './ebb/machine-cut.js';
import {ebbEstuarySurface} from './ebb/depth.js';
import {tideSheet,starTide} from './ebb/star-tide.js';
import {poolCut} from './ebb/moon-pool-plan.js';
import {canalMirror,waterMirror} from './canal-mirror.js';
import {pierLead} from './tide/pier-read.js';
import {houndFrame,upperWalkFrame} from './tide/hound-frame.js';
import {teaFrame} from './ebb/tea-frame.js';
import {gardenLight,gardenView,frontView,keepDuelInFrame} from './ebb/garden-frame.js';
import {springWater,petalInk} from './ebb/spring-water.js';
import {springGround,springLens,springProject} from './ebb/spring-lens.js';
import {springFrame} from './ebb/spring-season.js';
import {letterFrame} from './ebb/spring-letter-frame.js';
import {morningLight,waterLight} from './ebb/spring-sun.js';
import {springHorizon} from './ebb/spring-horizon.js';
import {springElder} from './ebb/spring-elder.js';
import {springSurge} from './ebb/spring-surge.js';
import {springReeds} from './ebb/spring-reeds.js';
import {springSpill} from './ebb/spring-spill.js';
import {springVeins} from './ebb/spring-veins.js';
import {springWind} from './ebb/spring-wind.js';
import {springDyeTrace} from './ebb/spring-dyetrace.js';
import {springSurveyBanks} from './ebb/spring-survey-banks.js';
import {scrollFrame,sealTime} from './ebb/spring-scroll-space.js';
import {scrollLook} from './ebb/spring-scroll-view.js';
import {clearRidgeSight} from './ebb/spring-scroll-boom.js';
import {scribePosition} from './ebb/spring-scroll-boat-brush.js';
import {pumpDrain} from './ebb/mill-yard.js';
import {streetFrame,puppetFrame,drumView,starView} from './street-frame.js';
import {silverBasinFrame} from './ebb/silver-basin-frame.js';
import {beachFrame} from './ebb/fallen-frame.js';
import {potterView} from './ebb/porcelain-view.js';
import {fishFrame} from './ebb/sounding-carp.js';
import {snowChapelFrame} from './ebb/snow-chapel-view.js';
import {prismKind,prismRoom} from './ebb/silver-prism.js';
import {fairBridgeFrame} from './ebb/fair-bridge-frame.js';
import {seedbedFrame,seedhouseLook} from './ebb/seedhouse.js';
import {orchardBankLead} from './ebb/aurora-trellis.js';
import {kiteYardLead} from './ebb/kite-yard-set.js';
import {openingGate,finalKey} from './ebb/courts.js';
import {kilnLookout} from './ebb/kiln-spine.js';
import {flueFrame} from './ebb/flue-yard.js';
import {landscapeFrame} from './ebb/landscape-sheet.js';
import {kettleFrame,kettleYard,kettleActor} from './ebb/kettle-yard.js';
import {rookFrame,rookRoom,rookBoss} from './ebb/rook-yard.js';
import {lockExposed,watchState} from './ebb/lock-watch.js';
import {lockWorkPose} from './ebb/lock-craft.js';
import {lionRail,lionRailReply} from './ebb/lion-rail.js';
import {orreryRoom,orreryBoss,orreryView} from './ebb/orrery-harbor.js';
import {juryFrame} from './ebb/backstage.js';
import {juryLights} from './ebb/jury-director.js';
import {spillGate,spillSlug} from './ebb/warm-tail.js';
import {serviceGate,serviceSlug} from './ebb/machine-cut.js';
import {winterFrame} from './ebb/winter-banks.js';
import {crossings} from './ebb/delta.js';
import { meshBytes } from './embedded.js';
import { mountDelta } from './ebb/stage.js';
import {driftId,turtleLoad} from './ebb/drift-layout.js';
import {driftHeight} from './ebb/drift.js';
import {ledgerReading} from './ebb/foil-gesture.js';
import { previewCamera, rehearsal } from './tide/wardrobe.js';
import { prologue } from './tide/shots.js';
import { reflection } from './tide/glaze.js';
import { tideStage, turningCamera } from './tide/stage.js';
import * as T from '../vendor/three.min.js';
import { lighting } from './lacquer.js';
import { mount } from './rig.js';
import { vapor } from './vapor.js';
import { areas, dist, direction, ahead, mix, clamp, local, PI, sin, cos, abs, min, max } from './land.js';
import { bestiary } from './catalog.js';
import {foldBoss} from './ebb/folded-measure.js';

const kits={embernight:'./embernight.glb',tide:'./tide/tide.glb',ebb:'./ebb/city.glb',keeper:'./ebb/seed-keeper.glb'};
async function loadModel(name,spring) {
  const file = document.getElementById(name);
  let bytes;
  if (file) {
    bytes = await meshBytes(file);
  } else {
    if(window.embernightAsset)throw Error('MESH_MISSING');
    const path=name==='tern'?'./ebb/spring-scroll-tern.glb':
      spring&&name==='keeper'?'./ebb/spring-marten.glb':kits[name];
    const response = await fetch(new URL(path, import.meta.url));
    if (!response.ok) throw Error('GLB ' + response.status);
    bytes = await response.arrayBuffer();
  }
  const loader = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  const gltf = await loader.parseAsync(bytes, '');
  return name==='tern'?gltf:gltf.scene;
}

export async function theatre(canvas,spring=false) {
  const renderer = new T.WebGLRenderer({
    canvas,
    powerPreference: 'high-performance',
    antialias: false,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  let shaderFault = '';
  renderer.debug.onShaderError = (gl, program, vs, fs) => {
    // A reset can invalidate a pending link. The renderer will recompile
    // on restoration. Do not turn a lost context into a permanent error.
    if(gl.isContextLost())return;
    shaderFault = [gl.getProgramInfoLog(program), gl.getShaderInfoLog(vs), gl.getShaderInfoLog(fs)].join('\n');
  };
  renderer.setClearColor(0x132633, 1);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-10, 10, 6, -6, 0.1, 72);
  const bank=canalMirror(renderer,spring);
  const wake=spring?springWater(bank.uniforms):null;
  const landscape=spring?[
    springHorizon(scene),springElder(scene),springSurge(scene),springReeds(scene),
    springSpill(scene),springVeins(scene),springWind(scene),springDyeTrace(scene),springSurveyBanks(scene)
  ]:[];
  const light = lighting(renderer,spring);
  if(wake)light.springWater=wake.pondUniforms;
  const [model, extras, lower, keeperKit,tern] = await Promise.all([
      ...Object.keys(kits).map(k=>loadModel(k,spring)),spring?loadModel('tern',spring):null]),
    stage = mountDelta(scene, lower, light, tideStage(scene, extras, light),tern),
    cast = mount(scene, model, light, stage, keeperKit, spring);
  const effects = new T.Scene(),
    vfx = vapor(effects);
  // A moving cloud bank beyond the skyline. All foreground edges, towers and
  // the eclipse come from the model and use their own depth buffer.
  const seaTime = { value: 0 },
    channel = { value: 0 };
  const sky = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { moment: seaTime, channel, aspect: { value: 1 }, a: { value: 0 } },
      depthWrite: false,
      vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,.99999,1.);}',
      fragmentShader: `
      uniform float moment,channel,aspect,a;
      varying vec2 v;
      float h(vec2 p){
        vec3 s=fract(p.xyx*vec3(.1011,.1075,.102));
        s+=dot(s,s.yxz+33.33);
        return fract((s.x+s.y)*s.z);
      }
      float cloud(vec2 p){
        vec2 k=floor(p),q=fract(p);
        q=q*q*(3.-2.*q);
        return mix(mix(h(k),h(k+vec2(1.,0.)),q.x),mix(h(k+vec2(0.,1.)),h(k+1.),q.x),q.y);
      }
      void main(){
        vec2 uv=v*vec2(aspect,1.)-vec2(a,.381);
        float d=length(uv);
        vec2 r=uv*vec2(1.63,5.46)+vec2(.055*moment,0.);
        float w=cloud(r)+.513*cloud(r*2.427)+.271*cloud(r*6.71)+.138*cloud(r*12.261);
        vec3 c=mix(vec3(.204,.409,.527),vec3(.024,.086,.198),smoothstep(.016,1.19,v.y+.19*w));
        c+=vec3(.21,.207,.199)*smoothstep(.77,1.462,w)*.43;
        c+=vec3(.863,.421,.166)*(.722+.23*w)*exp(-abs(d-.404)*3.71)*channel;
        c*=.799+.22*smoothstep(.271,1.31,w);
        vec2 celestial=uv*44.5,k=floor(celestial);
        vec2 offset=vec2(h(k),h(k+.48))-.5;
        float pearl=1.-smoothstep(.006,.067,length(fract(celestial)-.5-.766*offset));
        c+=vec3(.976,.844,.61)*pearl*smoothstep(.911,.989,h(k-.434))*(.611+.384*sin(moment*1.71+offset.y*74.));
        gl_FragColor=vec4(c,1.);
      }`,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = -50;
  scene.add(sky);
  const waterCut=section=>section.points.map(([x,y,h,w])=>new T.Vector4(x,y,h,w));
  const trough=waterCut(crossings.DrownedReturn.ink),sump=waterCut(crossings[serviceSlug].machine);
  const spill=crossings[spillSlug].winter,tailCut=waterCut(spill);
  const dryCut=(id,points,bounds=points.bounds,margin=.018)=>`
    if(${id}Open>.5&&v.x>${bounds[0].toFixed(3)}&&v.x<${bounds[1].toFixed(3)}&&
       v.y>${bounds[2].toFixed(3)}&&v.y<${bounds[3].toFixed(3)}){
      float best=1e6,height=0.,halfWidth=0.;
      for(int j=0;j<${points.points.length-1};j++){
        vec4 a=${id}[j],b=${id}[j+1];vec2 delta=b.xy-a.xy;
        float t=clamp(dot(v-a.xy,delta)/max(1e-7,dot(delta,delta)),0.,1.);
        float d=distance(v,a.xy+t*delta);
        if(d<best){best=d;height=mix(a.z,b.z,t);halfWidth=mix(a.w,b.w,t);}
      }
      if(height<loc.y+${margin.toFixed(3)}&&best<halfWidth-.032)discard;
    }`;
  // The recessed basin has a flared mouth and a dog-leg. Use its surveyed
  // retaining lip here too, so the tide never floods a dry standing place.
  const lip=pumpDrain.map(([x,y],i)=>{
    const [u,v]=pumpDrain[(i+1)%pumpDrain.length],f=n=>n.toFixed(6);
    if(y===v)return '';
    return `if(v.y>=${f(Math.min(y,v))}&&v.y<${f(Math.max(y,v))}&&
      v.x<${f(x)}+(v.y-${f(y)})*(${f((u-x)/(v-y))}))inside=!inside;`;
  }).join('\n');
  const shelf=tideSheet();
  const water = new T.Mesh(
    new T.PlaneGeometry(1500, 1500),
    new T.ShaderMaterial({
      uniforms: { ...bank.uniforms,...light.season,...(wake?{homeBloom:wake.homeBloom}:{}),shelf:{value:shelf},moment: seaTime, channel, morning:{value:0}, rings: { value: -1 }, shallows:{value:new T.Vector4()},
        trough:{value:trough},troughOpen:{value:0},sump:{value:sump},sumpOpen:{value:0},tailCut:{value:tailCut},tailCutOpen:{value:0} },
      side: T.DoubleSide,
      vertexShader:
        'varying vec3 loc;void main(){vec4 p=modelMatrix*vec4(position,1.);loc=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `
      uniform float moment,channel,rings,troughOpen,sumpOpen,tailCutOpen,morning;
      uniform vec4 shallows;
      uniform vec4 trough[${trough.length}],sump[${sump.length}],tailCut[${tailCut.length}];
      varying vec3 loc;
      ${reflection}
      ${waterMirror}
      ${wake?petalInk+waterLight:''}
      ${starTide}
      float tex(vec2 u){
        vec3 h=fract(vec3(u.xyx)*vec3(.103,.11,.1));h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z);
      }
      void main(){
        vec2 v=loc.xz;
        ${wake?`if(springSurveyLight>.5){
          gl_FragColor=vec4(surveyRiver(v),1.);
          return;
        }`:''}
        ${poolCut}
        // Cut out only the shared walkable footprint behind a real retaining wall.
        ${dryCut('trough',crossings.DrownedReturn.ink,[320,342,-134,-110])}
        ${dryCut('sump',crossings[serviceSlug].machine,crossings[serviceSlug].machine.bounds,.108)}
        if(sumpOpen>.5&&v.x>234.&&v.x<248.&&v.y>35.&&v.y<51.){
          bool inside=false;
          ${lip}
          if(inside)discard;
        }
        ${dryCut('tailCut',spill,spill.bounds,.064)}
        float t=moment;
        ${wake?`if(morning>.001){
          float fleck;
          vec3 river=springCurrent(v,t,springCrown.z,fleck);
          gl_FragColor=vec4(springSea(homeFlower(underBank(river,v),v,1.),loc,fleck),1.);
          return;
        }`:''}
        float s=sin(v.x*.93+v.y*.25+t*.8)+sin(2.7*v.y+.13*v.x-t*.43);
        float w=sin(9.3*v.y+.81*sin(v.x*1.52+t)+.65*s+t);
        float f=tex(floor(v*vec2(4.7,21.)+s*.225));
        float shimmer=smoothstep(.67,.98,w)*smoothstep(.38,1.33,s)*(.48+.52*f);
        vec3 c=mix(vec3(.015,.036,.083),vec3(.035,.146,.223),.46+.227*s);
        c+=vec3(.096,.199,.217)*shimmer;
        vec2 u=v-round(v/vec2(38.,30.))*vec2(38.,30.);
        c+=vec3(.321,.134,.061)*smoothstep(.744,1.,sin(.77*v.x+s*.33))*max(0.,1.-abs(abs(u.y)-10.5)/3.)*(.1+.29*f+.21*w);
        if(channel>.5){
          float wash=loc.x-122.+s*.433+w*.365+f*1.17;
          float flecks=.66*smoothstep(.1,.99,w)+.34*f;
          float flame=exp(-abs(wash)*.319)+.946*exp(-abs(abs(wash)-19.)*.762);
          c+=vec3(.932,.486,.152)*flame*(.142+.959*flecks*flecks)*smoothstep(-.86,1.12,s+1.171);
          c+=vec3(.042,.086,.11)*(1.-smoothstep(23.,45.,loc.z));
        }
        if(shallows.z>.5){
          vec2 deck=v-shallows.xy;
          float district=shallows.z;
          float tide=1.-smoothstep(.077,.341,abs(sin(length(deck)*2.1-.755*t+.137*s+.034*w)));
          float run=sin(deck.y*.672+.411*s+.283*cos(deck.x*.83+.147*t));
          float light=smoothstep(.61,.976,sin(deck.x*1.027+.189*s))*smoothstep(.076,1.113,run+.291*s);
          vec3 gradient=district<1.5?vec3(.172,.292,.276):
            district<2.5?vec3(.322,.072,.139):
            district<3.5?vec3(.103,.273,.356):
            district<4.5?vec3(.133,.267,.39):
            district<5.5?vec3(.083,.217,.198):
            district<6.5?vec3(.146,.103,.244):vec3(.069,.203,.219);
          vec3 brass=district<2.5&&district>1.5?vec3(.65,.123,.05):
            district<4.5&&district>3.5?vec3(.417,.61,.73):vec3(.7,.361,.096);
          c=mix(c,gradient*(.61+.121*s+.096*w),.83);
          c+=brass*light*(.072+.214*f+.137*w);
          c+=gradient*(.47*shimmer+.126*tide);
          if(district<1.5){
            vec3 mist=vec3(.492,.554,.489)*(.946+.051*s+.043*f);
            mist-=vec3(.204,.173,.17)*tide*(.411+.271*run);
            c=mix(c,mist,shallows.w*.688);
          }
        }else if(rings>=0.) c=tideWater(c,v,s,w,f);
        c+=(f-.5)*.039;
        if(shallows.z>.5)c=underStars(c,v,t);
        if(morning>.001){
          float bend=.5+.5*sin(v.x*.23-v.y*.143+.41*s);
          vec3 jade=mix(vec3(.032,.178,.209),vec3(.049,.384,.385),bend);
          jade+=vec3(.045,.09,.078)*s+.021*w;
          jade+=vec3(.46,.423,.265)*shimmer*clamp(.53+.37*bend,0.,1.);
          c=mix(c,jade,morning*.88);
        }
        gl_FragColor=vec4(${wake?'springSea(homeFlower(underBank(c,v),v,1.),loc,f)':'underBank(c,v)'},1.);
      }`,
    }),
  );
  water.position.y = -9.26;
  water.rotation.x = -PI / 2;
  scene.add(water);
  const viewport = { width: 0, height: 0, x: 0, y: 0, scaleX: 1, scaleY: 1 },
    stats = {};
  let width = 0,
    height = 0,
    ratio = 1,
    quality = 1,
    last = null, deckFrame=null;
  const follow = { x: 0, z: 0, t: 0, w: 0, phi: 0, theta: 0, last: '' };
  let priorSheet=null;
  const eye = new T.Vector3(),
    look = new T.Vector3();
  function resize(q = quality) {
    const box = canvas.getBoundingClientRect();
    width = max(2, box.width);
    height = max(2, box.height);
    const scale =
      min(1.89, window.devicePixelRatio || 1, Math.sqrt([1214400, 2376000, 4096000][q] / (width * height))) *
      [0.816, 1, 1.198][q];
    const w = Math.floor(width * scale),
      h = Math.floor(height * scale);
    ratio = width / height;
    quality = q;
    renderer.setSize(w, h, false);
    bank.resize(w,h,quality);
    light.resize(w, h, quality === 0 || w < 967,quality===2);
    Object.assign(stats, { width: w, height: h, quality, lampCount: cast.lampCount });
    Object.assign(viewport, { width, height });
  }
  function project(x, y, h = 0) {
    eye.set(x,h,y);
    const v=viewport.shoulder?springProject(eye,camera):eye.project(camera);
    const pixel={ x: (v.x + 1) * width * 0.5, y: (1 - v.y) * height * 0.5 };
    if(viewport.shoulder)pixel.w=v.w;
    return pixel;
  }
  const surface=(q)=>deckFrame?driftHeight(deckFrame,q):0;
  const surfaceProject=(x,y,h=0)=>project(x,y,h+surface({x,y}));
  const actor = (name, x, y, t, a, phase = 1) => ({
    ...bestiary[name],
    model: name,
    id: 41,
    x,
    y,
    z: name === 'Crane' ? 1.737 + 0.148 * sin(t * 6) : 0,
    a,
    walk: 0,
    speedNow: 0,
    phase,
    gather: 0,
    size: bestiary[name].model,
    recoil: 0,
    flash: 0,
    side: 1,
  });
  function compose(s, time, view, portrait) {
    const isTitle = !s.run;
    const c = s.cut || { name: s.ending, index: 1, t: 4, rows: [[], ['Docks', 5]] },
      k = c.name,
      ep = c.index;
    const n = clamp(c.t / c.rows[ep][1]);
    const u = view.reduced ? 0.5 : n * n * (3 - 2 * n);
    let room = isTitle ? 'Crown' : s.ending ? 'Docks' : c.rows[ep][0];
    const site = areas[room],
      actors = [];
    let x = 0,
      y = 1.869,
      z = -3.48,
      w = 14.14,
      phi = 0.385,
      theta = 0.124,
      hide = false;
    const subject = {
      ...s.p,
      x: site.x + 1.251,
      y: site.y - 0.64,
      a: 1.915,
      z: 0,
      walk: 0,
      speed: 0,
      swing: null,
      dodge: null,
      guard: 0,
      charge: 0,
      guardTail: 0,
      hurt: 0,
      blink: 0,
      scale: 1,
    };
    if (s.tide?.voyage && s.cut)
      return prologue(s,subject,actor,ratio,view.reduced,view);
    const home =
      !isTitle && s.cut && ((ep === 2 && k === 'intro') || (ep === 1 && ['strike', 'sever'].includes(k)));
    if (!isTitle && s.cut && k === 'intro' && ep === 0) {
      const river = { x: 122, z: 27, u };
      const track = -2.63 + 5.762 * u,
        heave = 0.113 * sin(time * 1.68);
      const x = river.x + mix(-1.538, 0.479, u),
        z = river.z + 2;
      phi = 0.102 + 0.057 * u;
      y = portrait ? 3.89 : 4.922 - 0.914 * u;
      w = portrait ? 24.371 - u * 4.347 : max(39.601 * ratio, 77.314 - 9.862 * u);
      theta = 0.119 - 0.223 * u;
      Object.assign(subject, {
        x: river.x - 4.873 + track + 4.832,
        y: river.z + 11.441 + 1.049,
        z: -3.607 + heave,
        a: -1.345,
        scale: 1.473,
      });
      return { x, z, y, w, theta, phi, room, subject, actors, river: { ...river, track, heave }, hide: false };
    }
    if (home) {
      const arrival = k === 'intro',
        lantern = { x: 102, z: 128 };
      const x = lantern.x + (arrival ? -0.453 - 0.172 * u : -0.251 + 0.448 * u),
        z = lantern.z + (arrival ? 0.44 : -0.311);
      Object.assign(subject, { x: lantern.x - 1.421, y: lantern.z + 2.68, a: -0.938, scale: 1.031 });
      return {
        x,
        z,
        y: arrival ? 1.429 : 1.387,
        w: max(4.646 * ratio, (arrival ? 11.408 - 3.691 * u : 8.118 + 2.047 * u) * (portrait ? 0.567 : 1)),
        theta: arrival ? -0.23 + 0.331 * u : 0.271 - 0.358 * u,
        phi: 0.154 + 0.046 * u,
        room,
        subject,
        actors,
        home: { ...lantern, u, arrival },
        hide: k === 'sever',
      };
    }
    if (isTitle) {
      x = portrait ? -0.236 : -3.519;
      y = portrait ? 2.711 : 2.886;
      z = -11.861;
      w = portrait ? 10.412 : Math.max(16.641, 9.632 * ratio);
      phi = 0.346 + 0.016 * sin(time * 0.213);
      theta = -0.155 + 0.027 * sin(time * 0.258);
      Object.assign(subject, {
        x: site.x + (portrait ? 1.56 : 1.436),
        y: site.y - 9.271,
        a: 1.988 + 0.113 * sin(time * 0.338),
        scale: 1.344,
      });
    } else if (room === 'Crown') {
      x = k === 'intro' ? 2.61 - 4.089 * u : -0.927 + 0.817 * u;
      const duel = k === 'crown' || k === 'silence';
      y = duel ? 2.761 : 3.597;
      z = duel ? -7.737 : -13.256;
      w = k === 'intro' ? 18.382 - 6.218 * u : duel ? 13.712 - 2.537 * u : 12.2 + 3.843 * u;
      theta = k === 'intro' ? -0.278 + 0.37 * u : -0.235 + 0.16 * u;
      phi = duel ? 0.361 : 0.213 + 0.146 * u;
      if (k === 'intro' || k === 'strike' || k === 'sever') hide = true;
      Object.assign(subject, { x: site.x - 2.946, y: site.y - 4.316, a: -1.1 });
      if (k === 'crown') {
        actors.push(
          actor('Warden', site.x + 1.422, site.y - 8.836, time, 1.927 + sin(time * 0.77) * 0.145, ep + 1),
        );
        if (ep) {
          x = 1.196;
          w = 8.772 - u * 0.661;
          z = -8.716;
          y = 2.541;
          phi = 0.217;
          theta = -0.518;
          hide = true;
        }
      }
      if (k === 'silence') {
        w = 11.626;
        z = -6.096;
        x = -0.817 + u;
        y = 1.868;
        phi = 0.284;
        Object.assign(subject, { x: site.x - 0.819, y: site.y - 5.627, a: -0.946 });
        const shade = actor('Warden', site.x + 0.693, site.y - 7.561, time, 2.241, 2);
        shade.fallen = clamp((1 - u) * 0.623, 0.002, 0.622);
        shade.finalBreath = u;
        actors.push(shade);
      }
      if (k === 'whisper') {
        x = -0.246 + 0.431 * u;
        z = -6.146;
        y = 1.549;
        phi = 0.242;
        w = 9.51 - u * 1.803;
        Object.assign(subject, { x: site.x - 1.69, y: site.y - 5.15, a: -0.733 });
      }
    } else if (room === 'Docks' && k === 'intro') {
      // The curved prow is part of the same Sculta landing seen from the bridge.
      x = 12.842 + 2.409 * u;
      z = -8.918 - 0.737 * u;
      y = 0.478 - 0.371 * u;
      phi = 0.342 - 0.216 * u;
      theta = 0.475 + 0.366 * u;
      w = max(4.926 * ratio, (16.188 - 6.04 * u) * (portrait ? 0.586 : 1));
      Object.assign(subject, {
        x: site.x + 15.62,
        y: site.y - 9.901,
        z: -0.953,
        a: 1.436 - 0.316 * u,
        scale: 1.086,
      });
      return { x: site.x + x, z: site.y + z, theta, phi, w, y, room, subject, actors, hide, ferry: 0.025 + u };
    } else if (room === 'Docks') {
      x = 2.54;
      z = 3.25;
      y = 1.741;
      w = 13.461 - 1.486 * u;
      phi = 0.347 + 0.093 * u;
      theta = -0.372 + 0.271 * u;
      Object.assign(subject, { x: 0, y: site.y + 4.85, a: 1.812, scale: 1.063 });
    } else if (k === 'tomb' || k === 'vow' || k === 'garden' || k === 'whisper') {
      const pillar = k === 'tomb',
        chest = k === 'vow';
      theta = chest ? 0.492 - 0.61 * u : pillar ? -0.533 + 0.631 * u : -0.154 + 0.497 * u;
      phi = pillar ? 0.181 + 0.072 * u : chest ? 0.436 - 0.214 * u : 0.456 - 0.218 * u;
      x = (pillar ? 0.316 : chest ? 0.823 : 0.427) - 0.44 * u;
      y = pillar ? 1.693 : chest ? 1.18 : 1.617 + 0.482 * u;
      z = pillar ? 0.088 : -0.773;
      w = pillar ? 9.19 - 3.517 * u : chest ? 8.843 - 2.481 * u : 9.215 - 1.929 * u;
      Object.assign(subject, {
        x: site.x + (pillar ? 1.83 : chest ? -1.312 : 2.292),
        y: site.y + (pillar ? 0.91 : 0.69),
        a: pillar ? -2.528 : chest ? -0.627 : -2.571,
      });
      if (k === 'whisper') hide = true;
      return {
        x: site.x + x,
        z: site.y + z,
        theta,
        phi,
        w: max(ratio * (chest ? 3.645 : 4.146), w * (portrait ? 0.788 : 1)),
        y,
        room,
        subject,
        actors,
        hide,
      };
    } else if (k === 'sluice') {
      const v = clamp((c.t - 0.531) / 2.415);
      const sluice = view.reduced ? 1 : v * v * (3 - 2 * v);
      x = 1.821 - 2.553 * u;
      z = -13.318 - 1.916 * u;
      y = -2.056 + 2.763 * sluice;
      w = portrait ? 12.411 : max(12.38 * ratio, 23.183 - 3.261 * u);
      phi = 0.613 + 0.162 * u;
      theta = 0.481 - 0.349 * u;
      Object.assign(subject, { x: -0.381, y: -8.318, a: -1.541 });
      return { x, z, y, w, theta, phi, room, subject, actors, hide: false, sluice };
    } else if (room === 'Haven') {
      x = k === 'forge' ? -1.781 + 2.101 * u : 1.213;
      z = k === 'forge' ? -1.277 : -3.461;
      y = 1.43;
      w = k === 'forge' ? 8.546 : 13.531 - 3.617 * u;
      theta = 0.579 - 0.412 * u;
      phi = 0.32;
      Object.assign(subject, { x: site.x + 2.33, y: site.y + 0.748, a: -2.518 });
    } else if (k === 'reflection') {
      x = 1.413 - 2.266 * u;
      y = 2.517 - 0.944 * u;
      z = -2.413 + 1.096 * u;
      theta = 0.286 - 0.438 * u;
      phi = 0.173 + 0.093 * u;
      w = max(5.463 * ratio, 14.372 - 5.046 * u) * (portrait ? 0.549 : 1);
      const split = clamp((c.t - 1.191) / 1.672),
        rise = split * split * (3 - 2 * split);
      Object.assign(subject, { x: site.x - 1.326, y: site.y + 0.671, a: -1.275, scale: 1.192 });
      const twin = actor('Glass', site.x + 0.061 + rise * 0.868, site.y - 3.84 + rise * 2.277, time, 1.937);
      twin.z = 1.017 + sin(rise * PI) * 0.481 - rise * 1.017;
      twin.gather = 1 - clamp((c.t - 0.884) / 0.82);
      twin.guard = clamp((c.t - 2.538) * 2);
      actors.push(twin);
      return {
        x: site.x + x,
        z: site.y + z,
        theta,
        phi,
        w,
        y,
        room,
        subject,
        actors,
        hide,
        glass: { split, t: c.t },
      };
    } else if (k === 'hound' || k === 'heron') {
      const hound = k === 'hound',
        key = hound ? 'Hound' : 'Crane';
      x = 2.63 - 3.539 * u;
      z = -1.909;
      y = hound ? 1.631 : 2.174;
      w = 12.417 - 3.349 * u;
      phi = 0.273 + 0.173 * u;
      theta = -0.523 + 0.441 * u;
      hide = true;
      actors.push(actor(key, site.x, site.y - 1.73, time, 1.009 + 1.171 * u));
    } else {
      x = -1.123 + 2.396 * u;
      y = 1.122;
      theta = 0.286 + 0.24 * u;
      phi = 0.326 + 0.147 * u;
      z = k === 'temple' ? 1.136 : -0.883;
      w = 11.574 - 2.551 * u;
      Object.assign(subject, { x: site.x + 2.111, y: site.y + 2.17, a: -2.797 });
    }
    if (!isTitle)
      w = max(
        (k === 'crown' && ep ? 7.282 : k === 'hound' ? 6.826 : 5.914) * ratio,
        w * (portrait ? 0.804 : 1),
      );
    return { x: site.x + x, z: site.y + z, theta, phi, w, y, room, subject, actors, hide };
  }
  function frameFor(s, time, view) {
    if(view.frontGarden){
      follow.last='front';
      return frontView(ratio,time,view.reduced);
    }
    const t = s.now,
      portrait = ratio < 0.928,
      mode = !s.run ? 'title' : s.cut ? 'film' : s.ending ? 'ending' : 'play';
    const step = clamp(t - follow.t, 0, 0.129);
    const sheet=scrollFrame(s,!!view.reduced);
    if(sheet&&priorSheet&&sheet.state===priorSheet.state){
      follow.x+=sheet.ox-priorSheet.ox;
      follow.z+=sheet.oz-priorSheet.oz;
    }else if(sheet||priorSheet)follow.last='';
    priorSheet=sheet;
    let info;
    if (mode !== 'play') info = compose(s, time, view, portrait);
    else {
      const p = s.p,
        b = s.fight,
        live = s.enemies.filter((e) => e.hp > 0 && e.targetable!==false && !(e.model===foldBoss&&e.phaseTime>0));
      const wide = b?.duel;
      let phi = portrait ? 0.941 : 0.766,theta=0;
      const touch = view.touch;
      let w = portrait ? max(14.942, ratio * 19.177) : max(22.77, ratio * 12.837);
      let x = p.x,
        z = p.y;
      const target =
        live.find((e) => e.id === p.who) || live.slice().sort((a, b) => dist(a, p) - dist(b, p))[0];
      if (target) {
        x += clamp((target.x - x) * (wide ? 0.284 : 0.206), -2.63, 2.63);
        z += clamp((target.y - z) * (wide ? 0.244 : 0.151), -1.943, 1.943);
        let span = 0;
        for (const e of live) span = max(span, abs(e.x - p.x), abs(e.y - p.y) * sin(phi) * ratio);
        w += clamp((span - 6.453) * 0.482, 0, wide ? 5.423 : 3.317);
      }
      if (wide) w *= 1.094;
      if (s.tide?.chronicle?.modern && b?.key==='hunt' && target?.model==='Hound') {
        ({x,z,phi,w}=houndFrame(s,ratio));
      } else if (s.tide?.voyage && b?.key === 'hunt' && target) {
        // Frame the wind-up and the far end of a leap before it travels there.
        // The distance between the bodies determines the view, not the arena size.
        phi = portrait ? 0.941 : 0.817;
        const leap = target.phaseTime > 0 ? target.land : target;
        const dx = leap.x - p.x, dz = leap.y - p.y;
        const span = max(abs(dx), abs(dz) * sin(phi) * ratio);
        const far = clamp((span - 5) / 12);
        x = p.x + dx * (0.319 + far * 0.144);
        z = p.y + dz * (0.303 + far * 0.161);
        w = max(w, (abs(dx) + 6.4) / 0.831, (abs(dz) * sin(phi) + 6.7) * ratio / 0.839);
        if (target.phaseTime > 0 && target.phase === 2) {
          // Let both burners enter the shot before the far flame crosses.
          const swallow = clamp((2.112-target.phaseTime)*2.18);
          const near = max(abs(p.x+43), 8.61), deep = max(abs(p.y+16),6.18);
          const width = max(w, (near+3.71)*2, (deep*sin(phi)+4.222)*ratio*2);
          x = mix(x,-43,swallow);
          z = mix(z,-16.785,swallow);
          w = mix(w,width,swallow);
        }
      } else if(target?.inlet) {
        // Include at least the nearest safe raft in a tall view. Ease out to
        // the entire dock on widescreen so the other two exits stay legible.
        phi=portrait?1.059:.906;
        const edge=target.image||target;
        const a=target.attack;
        const far=a?.rafts && a.stage!=='recover';
        const span=far && !portrait ? [p,target,areas.Keel,...a.rafts] : [p,target,edge];
        if (far && portrait)span.push(a.rafts.reduce((u,v)=>dist(u,p)<dist(v,p)?u:v));
        const xmin=min(...span.map(q=>q.x)),xmax=max(...span.map(q=>q.x));
        const ymin=min(...span.map(q=>q.y)),ymax=max(...span.map(q=>q.y));
        const space=max((xmax-xmin+8.4)/.897,(sin(phi)*(ymax-ymin)+9.3)*ratio/.826);
        const weight=far?1:clamp((space/w-.69)*1.32);
        x=mix(x,(xmin+xmax)*.5,weight);
        z=mix(z,(ymin+ymax)*.5-.817,weight);
        if(far)w=max(w,portrait?19.4:36.8);
        w=max(w,space);
      } else if (areas[s.id]?.delta && target?.boss) {
        const court=areas[s.id];
        const light=target.phaseTime>0?clamp(target.phaseTime*3.4):0;
        const left=target.phaseTime>0&&target.land||target;
        let band=max(abs(left.x-p.x),abs(left.y-p.y)*ratio*.716);
        const master=target.model==='Shanshui'||target.model==='Anchorite';
        const spread=clamp(1.26-dist(court,p)*.085);
        const open=clamp((master?.655:.351)+.352*light+.119*spread);
        phi=mix(phi,portrait?.956:.674,open);
        const low=portrait?17.6:max(24.681,ratio*13.859);
        const high=portrait?23.4:max(30.238,ratio*16.994);
        w=max(mix(low,high,open),band+(portrait?6.73:9.238));
        x=mix((p.x+left.x)*.5,court.x,.183+.281*spread);
        z=mix((p.y+left.y)*.5,court.y,.231+.316*spread)-.741*open;
        if((b.pair||b.lockWatch)&&live.length===2){
          const scene=b.lockWatch?.scene||b.pair?.scene;
          const subjects=[p,...live,...(scene?[scene.mid||scene.p]:[])];
          const loX=min(...subjects.map(q=>q.x)),hiX=max(...subjects.map(q=>q.x));
          const loY=min(...subjects.map(q=>q.y)),hiY=max(...subjects.map(q=>q.y));
          phi=portrait?1.012:.774;
          w=max(w,(hiX-loX+(portrait?5.6:7.47))/.874,(sin(phi)*(hiY-loY)+7.1)*ratio/.846);
          x=(loX+hiX)*.5;z=(loY+hiY)*.5-1.084;
        }
        if(s.id==='Flue'&&target.model==='KilnOx')({x,z,phi,w}=flueFrame(court,p,left,ratio));
        if(s.id==='Landscape'&&target.model==='Shanshui')({x,z,phi,w}=landscapeFrame(court,p,left,ratio));
        if(s.id===rookRoom&&target.model===rookBoss)({x,z,phi,w}=rookFrame(court,p,left,ratio));
        if(s.id===orreryRoom&&target.model===orreryBoss)({x,z,phi,w}=orreryView(court,p,left,ratio));
        if(s.id===kettleYard&&target.model===kettleActor){
          const looming=b.strokes?.find(q=>q.shape==='saucer'&&!q.hit&&!q.cut&&q.t<q.wind&&q.t>=(q.veiled||0));
          const leaf=looming?.leaves?.map(q=>({x:court.x+q.u,y:court.y+q.v})).sort((a,b)=>dist(p,a)-dist(p,b))[0];
          ({x,z,phi,w}=kettleFrame(court,p,left,ratio,leaf));
        }
        if(s.id==='Judges'&&target.model==='ShadowCourt'){
          const stripe=portrait&&b.strokes?.find(z=>(z.juryLamp!=null||z.juryMask===1&&z.kind==='judgment')&&!z.cut&&!z.hit&&z.t<z.life);
          const lens=stripe&&juryLights[stripe.juryLamp];
          ({x,z,phi,w}=juryFrame(court,p,left,ratio,lens?{x:court.x+lens[0],y:court.y+lens[1]}:stripe||null));
        }
        if(s.id===prismRoom){
          const prism=b.strokes?.find(v=>v.kind===prismKind&&!v.cut);
          if(prism){
            const visible=[p,left,prism];
            const lx=min(...visible.map(v=>v.x)),hx=max(...visible.map(v=>v.x)),
              lz=min(...visible.map(v=>v.y)),hz=max(...visible.map(v=>v.y));
            x=mix(x,(lx+hx)*.5,.815);z=mix(z,(lz+hz)*.5-.43,.863);
            if(portrait)phi=max(phi,.954);
            w=max(w,(hx-lx+(portrait?7.22:8.85))/.89,
              (sin(phi)*(hz-lz)+(portrait?6.47:6.96))*ratio/.881);
          }
        }
        if(s.id==='Posthouse'&&target.attack?.postFlight&&!target.attack.postAbort){
          const pin=target.attack.postFlight.z,points=[p,left,pin];
          const lo=min(...points.map(q=>q.x)),hi=max(...points.map(q=>q.x)),
             south=min(...points.map(q=>q.y)),north=max(...points.map(q=>q.y));
          if(portrait)phi=max(phi,.936);
          x=(lo+hi)*.5;z=(south+north)*.5-.63;
          w=max(w,(hi-lo+(portrait?7.41:8.72))/.902,
             (sin(phi)*(north-south)+(portrait?6.59:6.92))*ratio/.867);
        }
        if(s.id==='Crystal'&&target.model==='SnowBride'){
          const refuge=b.strokes?.find(q=>q.kind==='refuge'&&!q.hit&&!q.cut&&q.t<q.wind&&q.t>=(q.iceAt||0));
          const preview=b.strokes?.find(q=>q.iceStep===2&&!q.cut&&q.t<q.iceAt);
          ({x,z,phi,w}=winterFrame(court,p,left,ratio,refuge,preview));
        }
        if(b.key===finalKey&&openingGate(s)){
          // Frame player, offender and refuge (when called), not all the
          // negative space of the ward. In portrait reserve room for HUD
          // and touch buttons while keeping the destination on the plane.
          phi=portrait?1.08:.823;
          const refuge=b.memory===6&&b.strokes?.find(v=>v.kind==='refuge');
          if(refuge){
            const xmax=max(p.x,left.x,refuge.x+2.04),xmin=min(p.x,left.x,refuge.x-2.04);
            const ymax=max(p.y,left.y,refuge.y+1.916),ymin=min(p.y,left.y,refuge.y-1.916);
            x=(xmin+xmax)*.5;
            z=(ymin+ymax)*.5-(portrait?1.32:.621);
            w=max(w,(xmax-xmin+(portrait?7.1:10.585))/.868,((ymax-ymin)*sin(phi)+9.223)*ratio/.841);
          }else {
            x=mix(p.x,left.x,.493);z=mix(p.y,left.y,.472);
            w=max(w,portrait?19.4:max(31.7,ratio*18.166));
          }
        }
      } else if (s.tide?.voyage && !b) {
        // A portrait phone already shows the long axis of the landing.
        // Keep the character and the paper pilot readable without cutting
        // off the west stair. Combat and low-water rooms keep their framing.
        const wharf=portrait&&s.tide.arc&&!s.tide.relaying&&
          (s.id==='Docks'||s.id==='Steps')&&!s.tide.turn;
        w *= wharf?.934:portrait?1.08:1.112;
        z+=pierLead(s,p,portrait);
        if(wharf&&s.id==='Docks'&&!s.tide.letter)
          x+=.907*clamp((p.y-51)/7);
        if(wharf&&s.id==='Steps'&&!s.tide.route&&p.y>33&&p.floor>-.25)
          x-=.877*clamp((p.y-33)/4.6);
        if (s.tide.relaying) {
          x += portrait ? .968 : 1.668;
          phi += .074;
          w *= .927;
        } else if (areas[s.id].delta || areas[s.id].ward || ['Keel','Ink','Loom'].includes(s.id)) {
          const a=areas[s.id],bridgeFrame=seedbedFrame(s)||fairBridgeFrame(s);
          const angle=q=>{
            const near=clamp((21.82-dist(p,q))/12.47);
            return near*near*(3-2*near);
          };
          let stepBack=angle(a),bias=clamp(a.x-p.x,-5,5)*stepBack;
          if(bridgeFrame){
            const from=areas[bridgeFrame.from],to=areas[bridgeFrame.to],old=angle(from),next=angle(to);
            stepBack=mix(old,next,bridgeFrame.t);
            bias=mix(clamp(from.x-p.x,-5,5)*old,clamp(to.x-p.x,-5,5)*next,bridgeFrame.t);
          }
          // Keep feet in view at a crossing without a shot change on the
          // surveyed terrace's stable region line.
          phi=mix(phi,portrait?.724:.584,stepBack);
          const span=({Opera:40,Beacon:41,Keel:42,Ink:39,Loom:39,Signs:38,Glass:39})[s.id]||35.351;
          w=mix(w,portrait?max(21.186,ratio*28.331):max(span*.894,ratio*span*.565),stepBack);
          z-=stepBack*(portrait?5.42:6.154);
          x+=bias*.228;
          if(a.book===2){
            const {low,high}=kilnLookout(p),spread=portrait?.66:1;
            // The two turns of the same ridge each get a glance at its stack.
            // Inside the vaulted leg there is no look-ahead or camera pull.
            x+=spread*(2.87*low-2.17*high);z+=spread*(1.29*low+.328*high);
          }
        } else if (s.id === 'Haven') {
          const near = clamp((8.33-Math.hypot(p.x,p.y+1.32))/6.21);
          w *= 1 - (portrait ? .12 : .246)*near;
          z -= 1.55*near;
        }
      }
      if(s.tide?.voyage&&!b&&!s.tide.relaying)({x,z,phi,w}=upperWalkFrame(s,ratio,{x,z,phi,w}));
      if(s.tide?.voyage&&!b&&!s.tide.relaying)({x,z,phi,w}=teaFrame(s,ratio,{x,z,phi,w},view.reduced));
      if(s.tide?.voyage&&!b&&!s.tide.relaying)({x,z,phi,w}=snowChapelFrame(s,ratio,{x,z,phi,w}));
      ({x,z,phi,w,theta}=streetFrame(s,ratio,{x,z,phi,w,theta},view.reduced));
      if(s.id==='Moonpool')({x,z,phi,w}=silverBasinFrame(s,ratio,{x,z,phi,w},view.reduced));
      if(b&&s.id==='Dust')({x,z,phi,w}=beachFrame(s,ratio,{x,z,phi,w},touch,view.reduced));
      if(s.tide?.arc)({x,z,phi,w,theta}=potterView(s,ratio,{x,z,phi,w,theta},touch,view.reduced));
      if(!b)({x,z,phi,w}=fishFrame(s,ratio,{x,z,phi,w},view.reduced));
      if(b?.exchange)({x,z,w}=starView(s,ratio,{x,z,w,phi},view.reduced));
      if(b&&s.id==='Apron')({z,phi,w}=puppetFrame(s,target,ratio,{z,phi,w},view.reduced));
      const serviceLead=serviceChoiceLead(s,portrait);
      if(serviceLead){x+=serviceLead.x;z+=serviceLead.z;}
      if (touch && !portrait) w *= 1.031;
      if (!b) {
        w *= 1.056;
        x += clamp(p.speed / 6) * 0.481 * cos(p.a);
        z += clamp(p.speed / 6) * 0.671 * sin(p.a);
      }
      z+=orchardBankLead(s,areas[s.id],portrait)+kiteYardLead(s,areas[s.id],portrait);
      const workshop=seedhouseLook(s,portrait);
      if(workshop){
        x+=workshop.lead;
        z=mix(z,workshop.look,workshop.mix*(portrait?.56:.83));
        phi=mix(phi,portrait?.947:.707,workshop.mix*.63);
        w=mix(w,Math.max(w,workshop.w),workshop.mix);
      }
      if(s.tide?.arc)({x,z,w,phi,theta}=gardenView(s,ratio,{x,z,w,phi,theta},target,view.reduced));
      const onBank=sheet&&!b&&Math.hypot(sheet.x,sheet.z+48)<39;
      const stance=onBank&&sheet.won?scribePosition(sheet,t,!!view.reduced):null;
      const inkLook=sheet&&!b?scrollLook(sheet,p,t,ratio,view.reduced,stance):null;
      if(inkLook)({x,z,w,phi,theta}=inkLook);
      if (p.swing?.key === 'execute') w *= 0.951;
      w *= view.zoom || 1;
      const closeDuel=s.spring&&!portrait&&s.tide?.arc&&b&&(target?.model==='Orchardist'||
        s.id==='Registry'&&target?.model==='NailSeal'||s.id==='Landscape'&&target?.model==='Shanshui');
      if(!closeDuel)z += touch && portrait ? 1.853 : touch ? 0.094 : -0.381;
      const snap =
        mode !== follow.last ||
        view.reduced ||
        Math.hypot(x - follow.x, z - follow.z) > 17.8 ||
        Math.abs(follow.w - w) > (s.tide?.voyage ? 31 : 9.67);
      const k = snap ? 1 : 1 - Math.exp(-step * (p.dodge ? 15.411 : 11.827));
      phi=follow.phi=mix(follow.phi,phi,snap ? 1 : 1-Math.exp(-step*6.817));
      theta=follow.theta=mix(follow.theta,theta,snap ? 1 : 1-Math.exp(-step*5.23));
      x = follow.x = x + clamp((follow.x - x) * (1 - k), -w * 0.213, w * 0.213);
      z = follow.z = z + clamp((follow.z - z) * (1 - k), (-w / ratio) * 0.268, (w / ratio) * 0.268);
      w = follow.w = mix(follow.w, w, snap ? 1 : 1 - Math.exp(-step * 4.21));
      z = follow.z = drumView(s,ratio,x,z,phi,theta,w);
      if (!view.reduced) {
        const force = s.kick.power * (view.shake / 100),
          j = s.kick.t,
          cycle = cos(j * 73.8);
        x += force * (cos(s.kick.a) * cycle + 0.271 * sin(j * 98.561));
        z += force * (sin(s.kick.a) * cycle + 0.377 * cos(j * 112.872));
        w -= force * 1.61;
      }
      const room = Wroom(s);
      info = { x, z, y: 0.675 + (p.floor || 0), theta, phi, w, room };
      if(inkLook){info.y=inkLook.y;info.vista=inkLook.vista;info.opening=inkLook.opening;}
      if(onBank){
        const u=(s.now-sheet.sign)/sealTime;
        const lower=clamp((u-.22)/.39);
        const painter=actor('Shanshui',sheet.ox+(stance?.x??-2.86),
          sheet.oz-48+(stance?.z??-3.02),time,sheet.won?-.087:.48,1);
        const distance=Math.hypot(painter.x-p.x,painter.y-p.y);
        const veil=clamp((distance-14)/21);
        Object.assign(painter,{delta:true,flank:1,book:0,posture:'brush',paperAir:veil*veil*(3-2*veil),
          paperScene:sheet.won?.86-.69*lower:.58});
        info.actors=[painter];
      }
      if(closeDuel)keepDuelInFrame(info,ratio,p,target);
      if (s.tide?.turn && !view.reduced) turningCamera(s, info, portrait);
      if (s.tide?.ledger.hunt === 'lost' && !b && room === 'Hunt') {
        const keeper = actor('Hound',-44.826,-22.36,time,1.187,2);
        keeper.stagger = 1;
        info.actors = [keeper];
      }
    }
    follow.last = mode;
    follow.t = t;
    if(sheet&&mode==='play'&&!s.fight){
      clearRidgeSight(info,sheet,s.p,stage.scrollTiles(sheet),ratio,t,!!view.reduced);
    }
    const { x, z, phi, w } = info;
    const h = w / ratio;
    const center = { x, z, w, depth: (h * 0.66) / max(0.267, sin(phi)) };
    return { ...info, mode, h, center, portrait,reduced:!!view.reduced,scroll:sheet };
  }
  function Wroom(s) {
    return s.fight?.id || s.id;
  }
  // Stage the same rig on the quay. Preserve the follow camera, enemy state
  // and avatar facing in the frozen room, even if the bag opens mid-swing.
  function showcase(s,reduced) {
    const portrait=ratio<.928;
    const {w,phi,mid,dx,dy,angle}=previewCamera(s,ratio,reduced),h=w/ratio;
    const px=-.678,pz=areas.Docks.y+5.15;
    const x=px+dx,y=mid-dy,z=pz;
    const subject = {
      ...s.p,
      x: px,
      y: pz,
      floor: 0,
      a: angle,
      z: 0,
      walk: 0,
      speed: 0,
      dodge: null,
      swing: null,
      guard: 0,
      guardTail: 0,
      parryGlow: 0,
      hurt: 0,
      blink: 0,
      charge: 0, clone:0,twin:0,stun:0,guardHeld:false,guardCD:0,
    };
    rehearsal(s,subject,reduced);
    return {
      mode: 'film',
      wardrobe: true,
      reduced: !!reduced,
      room: 'Docks',
      x,
      y,
      z,
      w,
      h,
      theta: 0,
      phi,
      subject,
      actors: [],
      portrait,
      center: { x, z, w, depth: (h * 0.69) / max(.15,abs(sin(phi))) },
    };
  }
  function draw(s, view, preparing=false) {
    if(renderer.getContext().isContextLost())return;
    const gear = s.panel?.type === 'bag' || (s.panel?.type === 'folio' && s.panel.page === 1);
    const t = view.reduced ? 0 : gear ? s.panel.elapsed || 0 : s.now;
    const f = view.atlas?.frame || (gear ? showcase(s,view.reduced) : frameFor(s, t, view));
    f.quality = quality;
    if(f.atlas&&f.scroll?.pass)f.scroll.pass=null;
    if(spring){
      if(!f.atlas&&!f.scroll)springFrame(s,f,ratio);
      letterFrame(s,f,ratio);
      morningLight(light.season,f);
    }
    if (gear)
      s = {
        ...s,
        p: f.subject,
        id: 'Docks',
        now: t,
        fx: [],
        enemies: [],
        jars: [],
        fields: [],
        shots: [],
        fight: null,
        chill: 0,
        slow: 0,
        freeze: 0,
        death: 0,
      };
    const { theta, phi, w, h, x, z } = f;
    deckFrame=s.id===driftId&&!gear?s:null;
    const y=f.y+surface({x,y:z});
    const lift=q=>({...q,floor:(q.floor||0)+surface(q)});
    const deckEnemy=e=>{
      const figure=lift(e);
      if(s.fight?.drift?.keel&&e.model==='BackCityTurtle')
        Object.assign(figure,{deckMass:s.fight.drift.axle?0:turtleLoad(e.x)/.057,deckJaw:s.fight.drift.jaw});
      return figure;
    };
    const accounts=ledgerReading(s.fight);
    const artwork=deckFrame?{...s,p:lift(s.p),enemies:s.enemies.map(deckEnemy),jars:s.jars.map(lift),fx:s.fx.map(lift)}:accounts?{...s,enemies:s.enemies.map(e=>e.model==='DebtGuest'?{...e,accounts}:e)}:
      s.id==='Apron'&&s.fight?.strokes?.length?{...s,enemies:s.enemies.map(e=>e.model==='Strings'?{...e,strings:s.fight.strokes}:e)}:s;
    const exposed=lockExposed(artwork);
    const lionAnswer=artwork.fight?.strokes?.some(z=>z.kind===lionRail&&z.verbStep===2&&z.verbThrown)||
      artwork.fx?.some(f=>f.ropeEnd&&f.lionId!=null);
    const posed=exposed||watchState(artwork)?.scene||lionAnswer?{...artwork,enemies:artwork.enemies.map(e=>{
      const work=lockWorkPose(artwork,e,view.reduced),reply=lionAnswer&&lionRailReply(artwork,e,view.reduced);
      return e===exposed?.e?{...e,lockJamPose:view.reduced?.88:clamp(exposed.remaining/.102)}:
        work?{...e,lockWork:work}:reply?{...e,lionRailReply:reply}:e;
    })}:artwork;
    const env = cast.draw(posed, t, f);
    wake?.update(s,f,env.chippedRim);
    seaTime.value = t;
    channel.value = Number(!!f.river);
    sky.visible = !!(f.river || f.ferry);
    sky.material.uniforms.aspect.value = ratio;
    sky.material.uniforms.a.value = f.river ? ((122 - x + 26.946 * sin(theta)) * 2) / h : 0;
    const canal = s.tide && s.run && !f.river && !f.ferry && !f.wardrobe && !f.home;
    const basin=areas[s.id],estuary=basin?.delta&&s.run;
    const tideStyle=estuary?(basin.book<0?(s.fight?.memory??6):basin.book)+1:0;
    water.material.uniforms.shallows.value.set(basin?.x||0,basin?.y||0,tideStyle,estuary&&s.fight?.duel?1:0);
    water.material.uniforms.morning.value=estuary&&!gear?gardenLight(s.p.x,s.p.y,s.spring):0;
    water.material.uniforms.troughOpen.value=estuary&&!!(s.p.openRoutes&2)?1:0;
    water.material.uniforms.sumpOpen.value=estuary&&!!(s.p.openRoutes&serviceGate)?1:0;
    water.material.uniforms.tailCutOpen.value=estuary&&!!(s.p.openRoutes&spillGate)?1:0;
    water.visible=!f.scroll;
    water.position.y = estuary?ebbEstuarySurface:f.river ? -4.754 : f.ferry ? -1.941 : canal ? -4.246 : -9.26;
    water.material.uniforms.rings.value = canal ? (s.cut?.name === 'kindle' ? s.cut.elapsed : 12) : -1;
    camera.left = -w * 0.5;
    camera.right = w * 0.5;
    camera.top = h * 0.5;
    camera.bottom = -h * 0.5;
    const reach=f.atlas?126:32;
    camera.far=f.atlas?285:72;
    camera.position.set(x + reach * sin(theta) * cos(phi), y + reach * sin(phi), z + reach * cos(theta) * cos(phi));
    camera.lookAt(look.set(x, y, z));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    if(f.vista)springLens(camera,{...f,y});
    const external=f.scroll?{...f,wardrobe:true,home:true,vista:0}:f;
    for(const draw of landscape)draw(s,t,external);
    viewport.shoulder=!!f.shoulder;
    Object.assign(viewport, project(0, 0, 0.946), {
      scaleX: width / w,
      scaleY: (width / w) * sin(phi),
      yaw: f.mode==='play'?theta:0,
      clash: env.clash,
      letterHold: f.letterHold||0,
      poolInk: f.poolInk,
      tilt: phi,
    });
    const ink=env.clash?{...artwork,fx:env.clash.fx}:artwork;
    vfx.draw(ink, t, f, env, camera);
    if(preparing)return light.prepare(scene,camera);
    // Include the reflected bank in the same frame as the main and shadow passes.
    renderer.info.reset();
    const shallow=wake&&!gear&&s.id==='Aurora'&&s.p.x>251&&s.p.y< -128;
    bank.render(scene,camera,water,!f.scroll&&!!(estuary||canal),t,view.reduced,env.lamps,shallow?.018:undefined);
    light.render(
      scene,
      effects,
      camera,
      env.room,
      env.p,
      t,
      env.lamps,
      clamp(s.freeze * 6.761),
      view.reduced,
      f.center,
      env.clash?ink:s,
      f,
    );
    if (shaderFault) throw Error(shaderFault);
    Object.assign(stats, {
      room: f.room,
      vale: f.vale,
      seedKeeper: !!keeperKit&&!spring,
      ...(spring?{marten:true,atlas:!!f.atlas,scroll:f.scroll?[f.scroll.i,f.scroll.j,f.scroll.x,f.scroll.z]:null,vista:f.vista||0,pan:f.survey||0,boom:f.boom,shoulder:!!f.shoulder,
        morning:f.bloom||0,wave:f.sunrise?.radius||0}:{}),
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometry: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
      yaw: theta,
      tilt: phi,
      span: w,
      centerX: x,
      centerY: z,
      elevation: env.p.floor || 0,
      deck: stage.parts.Bridge.rotation.y,
      keeper: f.companion ? {x:f.companion.x,y:f.companion.y,floor:f.companion.floor||0,speed:f.companion.speed||0}:null,
      hand: f.room === 'Crown' ? cast.minuteHand() : null,
      sluice: f.sluice,
    });
    last = f;
    return f;
  }
  function dispose() {
    const geometry = new Set(),skeletons=new Set();
    scene.traverse((o) => {
      if (o.geometry) geometry.add(o.geometry);
      if (o.isSkinnedMesh) skeletons.add(o.skeleton);
    });
    for (const rig of skeletons) rig.dispose();
    for (const g of geometry) g.dispose();
    for(const draw of landscape)draw.dispose();
    bank.dispose();
    shelf.dispose();
    water.material.dispose();
    sky.material.dispose();
    vfx.dispose();
    light.dispose();
    renderer.dispose();
  }
  resize();
  function targetInView(e){
    const base=(e.floor||0)+(e.z||0);
    const {x,y,w}=surfaceProject(e.x,e.y,base+(e.boss?1.67:.91));
    return !(w<.076)&&x>=8&&x<=width-8&&y>=12&&y<=height-12;
  }
  function ground(x, y, elevation = 0) {
    if(last?.vista)return springGround(camera,2*x/width-1,1-2*y/height,elevation);
    const ray = new T.Vector3((2 * x) / width - 1, 1 - (2 * y) / height, 0).unproject(camera);
    const d = camera.getWorldDirection(new T.Vector3());
    const at=h=>{const u=(h-ray.y)/d.y;return {x:ray.x+u*d.x,y:ray.z+u*d.z};};
    let hit=at(elevation);
    if(deckFrame)for(let i=0;i<4;i++)hit=at(elevation+surface(hit));
    return hit;
  }
  return {
    draw,
    prepare:(s,view)=>draw(s,view,true),
    resize,
    dispose,
    project:surfaceProject,
    targetInView,
    ground,
    viewport,
    stats,
    bearings: cast.bearings,
    lionJoints:cast.lionJoints,
    mothJoints:cast.mothJoints,
    swallowJoints:cast.swallowJoints,
    openingJoints:cast.openingJoints,
    strideJoints:cast.strideJoints,
    seatJoints:cast.seatJoints,
    brushJoints:cast.brushJoints,
    kilnScene:()=>stage.kilnScene?.(),
    facing: cast.facing,
    locality: stage.locality,
    gillScene:stage.gillScene,
    watchGong:stage.watchGong,
    swallowLetter:stage.swallowLetter,
    petalScene:stage.petalScene,
    juryLamps:stage.juryLamps,
    dewCopyScene:stage.dewCopyScene,
    mayflyScene:stage.mayflyScene,
    answerScene:stage.answerScene,
    pipeScene:stage.pipeScene,
  };
}

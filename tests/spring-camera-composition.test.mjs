import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,GLTFLoader,MeshoptDecoder} from '../src/vendor/three.min.js';
import {mountScrollTern} from '../src/game/ebb/spring-scroll-tern.js';
import {MeshBasicMaterial,OrthographicCamera,Vector3} from '../src/vendor/three.min.js';
import {scrollAt,scrollRidge,scrollSpines,scrollSize} from '../src/game/ebb/spring-scroll-terrain.js';
import {valleyPage} from '../src/game/ebb/spring-scroll-land-pages.js';
import {ternFlight} from '../src/game/ebb/spring-scroll-flight.js';
import {passFrame} from '../src/game/ebb/spring-scroll-pass.js';
import {springDistance,springLens} from '../src/game/ebb/spring-lens.js';
import {lighting,ridgeInkDepth,springSealCover} from '../src/game/lacquer.js';
import {deltaBatch} from '../src/game/ebb/stage.js';
import {mountScrollLand} from '../src/game/ebb/spring-scroll-land.js';
import {clearRidgeSight} from '../src/game/ebb/spring-scroll-boom.js';
import {gardenView} from '../src/game/ebb/garden-frame.js';
import {scrollLook} from '../src/game/ebb/spring-scroll-view.js';
import {scribePosition} from '../src/game/ebb/spring-scroll-boat-brush.js';
import {letterFrame,liveLetter} from '../src/game/ebb/spring-letter-frame.js';
import {releaseMartenPage} from '../src/game/ebb/spring-marten-interact-cue.js';

const blank={x:319,z:-137,y:.675,w:25,h:14,phi:.61,theta:0,vista:0};
const xgap=(x,z,bearing)=>Math.abs(x*Math.cos(bearing)-z*Math.sin(bearing));

function projectView(f,ratio){
  const {x,y,z,w,theta,phi}=f,h=w/ratio;
  const cam=new OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
  cam.position.set(x+32*Math.cos(phi)*Math.sin(theta),y+32*Math.sin(phi),z+32*Math.cos(phi)*Math.cos(theta));
  cam.lookAt(x,y,z);cam.updateMatrixWorld();
  springLens(cam,{...f,h});
  return (a,b,c)=>new Vector3(a,b,c).project(cam);
}
// Approaches from opposite banks on a tall ledge, a low ledge and one
// whose windward wall used to hide the head during the first upstroke.
function* heronView(i,j,side,ratio,reduced,land){
  const seed=214,pass={...scrollRidge(seed,i,j),side,halfSide:side,sides:3,openAt:12,
    halfAt:6,progress:0,back:0};
  const v=(side===1?1:-1)*(pass.r+1.65);
  const x=pass.x-.38*pass.ux+pass.nx*v,z=pass.z-.38*pass.uz+pass.nz*v;
  const ox=319-i*scrollSize,oz=-137-j*scrollSize;
  const sheet={seed,i,j,x,z,ox,oz,pass,sign:-100,ask:-100,entry:0,state:{seed,i,j,pass}};
  const p={x:x+ox,y:z+oz,floor:scrollAt({seed},x,z).floor,speed:0,drift:0};
  let prev;
  for(let k=0;k<=(reduced?42:55);k++){
    const now=12+k/30;
    const bird=pass.bird=ternFlight(pass,{seed},now,reduced);
    const f=scrollLook(sheet,p,now,ratio,reduced);
    // Desktop offset and the lag of theatre.frameFor with a planted foot.
    f.z-=.381;
    if(prev&&!reduced){
      for(const [prop,rate] of Object.entries({x:11.827,z:11.827,phi:6.817,theta:5.23,w:4.21})){
        f[prop]+=(prev[prop]-f[prop])*Math.exp(-rate/30);
      }
    }
    if(reduced&&prev)assert.deepEqual(f,prev,'the reduced view must be still');
    prev={...f};
    if(land)clearRidgeSight(f,sheet,p,land.prepare(sheet),ratio,now,reduced);
    const project=projectView(f,ratio);
    const mark=(q,rise=0)=>project(ox+q.x,q.y+rise,oz+q.z);
    yield {project,bird,feet:project(p.x,p.floor,p.y),crown:mark(bird.head,.56),
      eye:mark(bird.head),chest:mark(bird),k};
  }
}

test('a voluntary look across the bank reveals the high cliffs without dropping the camera into the slope',()=>{
  for(const [i,j,dx,dz] of [[2,0,0,21],[2,-2,4,15],[3,2,-4,15],[2,-4,-4,15],[-2,0,4,15],[-7,-6,4,19]]){
    const seed=214,state={seed,i,j},r=scrollRidge(seed,i,j);
    const x=r.x+dx,z=r.z+dz;
    const p={x,y:z,speed:0,drift:0,floor:scrollAt(state,x,z).floor};
    const sheet={state,x,z,pass:dz<19?r:null,preview:dz<19?null:r,entry:0,ask:19,sign:-100};
    for(const ratio of [1.6,16/9,21/9]){
      const f=scrollLook(sheet,p,20,ratio,false);
      if(i===2&&j===0)assert.ok(f.phi<.075);
      assert.deepEqual(scrollLook(sheet,p,20,ratio,true),scrollLook({...sheet,ask:-100},p,20,ratio,true));
      const d=springDistance({...f,h:f.w/ratio});
      const reach=f.z-.381+d*Math.cos(f.phi)-z;
      const eye=f.y+d*Math.sin(f.phi);
      // Even a steep bank in the foreground must leave the traveller's
      // ankles in view. Check against the paper triangles, not a flat plane.
      for(let t=.1;t<reach;t+=.1){
        const y=p.floor+.09+(eye-p.floor-.09)*t/reach;
        assert.ok(y>scrollAt(state,x,z+t).floor+.005,'foreground at '+[i,j,t]);
      }
      const toe=projectView({...f,z:f.z-.381},ratio)(x,p.floor,z);
      assert.ok(toe.y>-.65&&toe.y<-.3);
    }
  }
});

test('running across a fold during a look changes pitch without lifting the horizon in a single frame',()=>{
  for(const [i,j,dx] of [[-6,-2,0],[-6,5,-3],[-6,1,-3],[5,-3,-3]]){
    const seed=214,state={seed,i,j},r=scrollRidge(seed,i,j);
    let last;
    for(let k=0;k<60;k++){
      const x=r.x+dx,z=r.z+26-9.06*k/30;
      const sheet={state,x,z,preview:r,entry:0,ask:19,sign:-100};
      const p={x,y:z,drift:-Math.PI/2,speed:9.06,floor:scrollAt(state,x,z).floor};
      const f=scrollLook(sheet,p,20,16/9,false),offset=f.y-p.floor;
      if(k)assert.ok(Math.abs(offset-last)<.10);
      last=offset;
    }
  }
});

test('one lens contains the crown and the walker through the first two strokes on both banks',()=>{
  for(const [i,j] of [[2,0],[-2,0],[-2,5],[1,-6],[-5,3],[2,5],[-2,6],[6,3],[-3,-3],[-1,-4],[-8,-7]]){
    for(const ratio of [1.6,16/9,21/9])for(const side of [1,2])for(const reduced of [false,true]){
      for(const {feet,crown,k} of heronView(i,j,side,ratio,reduced)){
        const key=[i,j,ratio,side,reduced,k].join('/');
        assert.ok(crown.y<.94&&crown.y>-.68&&Math.abs(crown.x)<.94,'crown '+key+' '+crown.y);
        assert.ok(feet.y>-.7&&feet.y<.78&&Math.abs(feet.x)<.9,'feet '+key+' '+feet.y);
      }
    }
  }
});

test('reduced motion holds the lens from one feather to the other around either tip of the ridge',()=>{
  // Restore a half-open pass directly. There is no previous draw from
  // which to inherit a ledge, including at the first step around the tip.
  for(const [i,j] of [[2,0],[-2,0],[-2,5],[1,-6],[-5,3],[-2,6],[2,5]]){
    const a={seed:214,i,j,pass:{i,j,sides:1,crossed:false}};
    const g=scrollRidge(a.seed,i,j),r={},ox=319-i*scrollSize,oz=-137-j*scrollSize;
    for(const ratio of [1.6,16/9,21/9])for(const sign of [-1,1]){
      let held;
      for(let n=0;n<=32;n++){
        const t=16+n/24,angle=Math.PI*n/32;
        const u=sign*(g.length*.5+(g.r+1.65)*Math.sin(angle));
        const v=(g.r+1.65)*Math.cos(angle);
        const x=g.x+g.ux*u+g.nx*v,z=g.z+g.uz*u+g.nz*v;
        const pass=passFrame({now:t},a,r,x,z,true);
        assert.ok(pass.perch&&pass.bird.visible);
        const p={x:x+ox,y:z+oz,floor:scrollAt(a,x,z).floor,speed:9.06,drift:angle};
        const f=scrollLook({x,z,pass,entry:0,sign:-100,ask:-100},p,t,ratio,true);
        const lens=[f.phi,f.theta,f.w,f.vista];
        held??=lens;
        assert.deepEqual(lens,held,'lens at '+[i,j,ratio,sign,n]);
        const project=projectView({...f,z:f.z-.381},ratio),head=pass.bird.head;
        const crown=project(ox+head.x,head.y+.56,oz+head.z);
        const feet=project(p.x,p.floor,p.y);
        const key=[i,j,ratio,sign,n].join('/');
        assert.ok(Math.abs(crown.x)<.95&&Math.abs(crown.y)<.95,'crown '+key+' '+crown.y);
        assert.ok(Math.abs(feet.x)<.9&&Math.abs(feet.y)<.75,'feet '+key+' '+feet.y);
      }
    }
  }
});

test('a saved open pass has the same framing as a continuous walk after the bird has left',()=>{
  for(const [i,j] of [[2,0],[-2,0],[-5,3]]){
    const a={seed:214,i,j,pass:{i,j,sides:3,crossed:true}};
    const ridge=scrollRidge(a.seed,i,j),u=ridge.length*.5+ridge.r+1.65;
    const x=ridge.x+u*ridge.ux,z=ridge.z+u*ridge.uz;
    const p={x:x+319-i*scrollSize,y:z-137-j*scrollSize,floor:scrollAt(a,x,z).floor,speed:0,drift:0};
    const sheet={x,z,entry:0,sign:-100,ask:-100};
    for(const reduced of [false,true]){
      const live={};
      passFrame({now:10},{...a,pass:{i,j,sides:1}},live,x,z,reduced);
      Object.assign(live.gate,{sides:3,openAt:12,crossed:true});
      const walked=passFrame({now:19},a,live,x,z,reduced);
      const restored=passFrame({now:19},a,{},x,z,reduced);
      assert.ok(!walked.bird.visible&&!restored.bird.visible);
      assert.deepEqual(restored.perch,walked.perch);
      const lens=pass=>scrollLook({...sheet,pass},p,19,16/9,reduced);
      assert.deepEqual(lens(restored),lens(walked));
    }
  }
});

function rockCovers(g,project,probes,ox=319,oz=-137){
  const pos=g.attributes.position,ids=g.index.array;
  const vertices=Array.from({length:pos.count},(_,i)=>
    project(ox+pos.getX(i),pos.getY(i),oz+pos.getZ(i)));
  for(let k=0;k<g.drawRange.count;k+=3){
    const a=vertices[ids[k]],b=vertices[ids[k+1]],c=vertices[ids[k+2]];
    const u=b.x-a.x,v=b.y-a.y,r=c.x-a.x,s=c.y-a.y,area=u*s-v*r;
    if(Math.abs(area)<1e-10)continue;
    for(const p of probes){
      const x=p.x-a.x,y=p.y-a.y,m=(s*x-r*y)/area,n=(u*y-v*x)/area;
      if(m>=0&&n>=0&&m+n<=1&&a.z+m*(b.z-a.z)+n*(c.z-a.z)<p.z)return true;
    }
  }
  return false;
}

test('at the east turn and the far bank, the lens clears solid stone without changing its mesh',()=>{
  const land=mountScrollLand({group:new Group(),batch:deltaBatch,light:lighting({info:{}},true)});
  const seed=214,ratio=16/9;
  // Two actual walking positions. At the first, the foreground wall
  // belongs to the previous page. A test of the current page misses it.
  for(const [i,x,z,dx,dz,phi,theta,vista] of [
    [3,121.73559,-1.67895,.078,-1.389,.573,.00386,.46],
    [2,95.93674,1.15861,-.053,-1.174,.705,.06990,.381]
  ]){
    const state={seed,i,j:0,pass:{i:2,j:0,sides:i===2?3:1}};
    const q={seed,i,j:0,x,z,state,ox:319-i*scrollSize,oz:-137};
    const p={x:x+q.ox,y:z+q.oz,floor:scrollAt(state,x,z).floor};
    const raw={x:p.x+dx,y:p.floor+.675,z:p.y+dz,w:24.33,phi,theta,vista};
    const tiles=land.prepare(q);
    const rocks=tiles.flatMap(tile=>[tile.rock.mesh,tile.summit?.mesh]
      .filter(m=>m?.visible).map(m=>({mesh:m,ox:tile.i*scrollSize+q.ox,oz:tile.j*scrollSize+q.oz})));
    const covered=f=>{
      const project=projectView(f,ratio);
      const body=[.03,.68,1.22].map(h=>project(p.x,p.floor+h,p.y));
      return rocks.some(({mesh,ox,oz})=>rockCovers(mesh.geometry,project,body,ox,oz));
    };
    const geometry=()=>rocks.map(({mesh:m})=>[m.visible,m.geometry.drawRange.count,m.geometry.attributes.position.version]);
    const before=geometry();
    // The reshaped saddle no longer hides the traveller at .780 radians.
    // Check that original high line too, then challenge the lower flank.
    if(i===2){
      const prior={...raw,phi:.780};
      clearRidgeSight(prior,q,p,tiles,ratio,7,false);
      assert.ok(!covered(prior));
      assert.deepEqual(geometry(),before);
    }
    assert.ok(covered(raw),'the uncorrected lens must actually hit the wall');
    for(const reduced of [false,true]){
      const f={...raw};
      clearRidgeSight(f,q,p,tiles,ratio,8,reduced);
      assert.ok(!covered(f),'the player is hidden at '+[x,z,reduced]);
      assert.deepEqual(geometry(),before);
      const paused={...raw};
      clearRidgeSight(paused,q,p,tiles,ratio,8,reduced);
      assert.deepEqual(paused,f);
    }
  }
});

test('a diagonal dash through the opening raises the lens gradually and keeps the traveller visible',()=>{
  const seed=214,i=-2,j=-8,ox=319-i*scrollSize,oz=-137-j*scrollSize;
  const light=lighting({info:{}},true);
  const land=mountScrollLand({group:new Group(),batch:deltaBatch,light});
  try{
    for(const reduced of [false,true])for(const ratio of [16/9,21/9]){
      const pass={...scrollRidge(seed,i,j),side:1,halfSide:1,sides:3,openAt:12,halfAt:6,
        progress:0,back:0};
      const state={seed,i,j,pass};
      let entry,prev,angle;
      // Follow the accepted dodge arc at 120 Hz. The slight bias toward
      // the near wall used to snap the view upward at the thirteenth step.
      for(let k=0;k<=22;k++){
        const t=k/120,now=12+t,d=4.482*(1-Math.max(0,1-t/.166)**1.477);
        const u=-.38-.16*d,v=pass.r+1.65-Math.sqrt(1-.16**2)*d;
        const x=pass.x+u*pass.ux+v*pass.nx,z=pass.z+u*pass.uz+v*pass.nz;
        pass.bird=ternFlight(pass,state,now,reduced);
        const q={seed,i,j,state,x,z,pass,ox,oz,entry:0,sign:-100,ask:-100,reduced};
        const p={x:x+ox,y:z+oz,floor:scrollAt(state,x,z).floor,
          dodge:k>0&&t<.179,speed:k?0:5.64,drift:k?-2.804:2.069};
        const f=scrollLook(q,p,now,ratio,reduced);
        f.z-=.381;
        if(!reduced){
          if(!prev){f.phi=.878;f.theta=.216;}
          else for(const [key,rate] of Object.entries({x:15.411,z:15.411,phi:6.817,theta:5.23,w:4.21})){
            f[key]+=(prev[key]-f[key])*Math.exp(-rate/120);
          }
        }
        prev={...f};
        const tiles=land.prepare(q);
        clearRidgeSight(f,q,p,tiles,ratio,now,reduced);
        if(k===0)entry=f.phi;
        else assert.ok(Math.abs(f.phi-angle)<.032,'camera jump '+[reduced,ratio,k,angle,f.phi]);
        angle=f.phi;
        if(k%3)continue;
        const project=projectView(f,ratio);
        const body=[.3,.77,1.29].map(h=>project(p.x,p.floor+h,p.y));
        assert.ok(body.every(v=>Math.abs(v.x)<.84&&Math.abs(v.y)<.84));
        const tile=tiles.find(m=>m.i===i&&m.j===j);
        for(const rock of [tile.rock,tile.summit]){
          assert.ok(!rockCovers(rock.mesh.geometry,project,body,i*scrollSize+ox,j*scrollSize+oz),
            'hidden by wall '+[reduced,ratio,k]);
        }
      }
      assert.ok(angle>entry+.17,'approach must challenge camera clearance');
    }
  }finally{light.dispose();}
});

test('after terrain avoidance the launch stays above the feet and below the top edge',()=>{
  const land=mountScrollLand({group:new Group(),batch:deltaBatch,light:lighting({info:{}},true)});
  for(const [i,j,side] of [[2,0,1],[-1,-4,2],[-8,-7,1],[-2,-8,1]]){
    for(const ratio of [16/9,21/9])for(const reduced of [false,true]){
      for(const {feet,crown,eye,k} of heronView(i,j,side,ratio,reduced,land)){
        assert.ok(crown.y<.94&&eye.y>feet.y&&feet.y>-.64,'framing '+[i,j,side,ratio,reduced,k]);
      }
    }
  }
});

test('an opened foreground cliff never cuts across the perched face and breast',()=>{
  const rock=valleyPage(new MeshBasicMaterial());
  for(const [i,j,side] of [[-5,3,2],[-4,-3,2],[1,-4,2]]){
    rock.print({i,j,seed:214,spines:scrollSpines(214,i,j)},3);
    for(const reduced of [false,true]){
      for(const {project,eye,chest,k} of heronView(i,j,side,16/9,reduced)){
        if(k>30)break;
        if(k%2||reduced&&k>0)continue;
        assert.ok(!rockCovers(rock.mesh.geometry,project,[eye,chest]),'rock '+[i,j,reduced,k]);
      }
    }
  }
  rock.mesh.geometry.dispose();rock.mesh.material.dispose();
});

test('the first upstroke clears the near shoulder before the lens returns to the gorge',async()=>{
  // Query both ends of the shipped skin. Fixed world points would keep
  // passing when a new stroke or launch trajectory moved the feathers.
  globalThis.self??=globalThis;
  const data=readFileSync(new URL('../src/game/ebb/spring-scroll-tern.glb',import.meta.url));
  const asset=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
  const root=new Group(),draw=mountScrollTern(asset,root,{material:()=>new MeshBasicMaterial()});
  const skin=root.getObjectByName('TingPaper'),point=new Vector3(),tips=new Map();
  const ox=319-2*scrollSize,oz=-137;
  for(const {bird,k} of heronView(2,0,1,16/9,false)){
    if(k>23)break;
    if(![16,20,22,23].includes(k))continue;
    draw({},{scroll:{ox,oz,x:bird.x,z:bird.z,pass:{bird,x:bird.x,z:bird.z}}});
    root.updateMatrixWorld(true);skin.skeleton.update();
    const left=new Vector3(Infinity,0,0),right=new Vector3(-Infinity,0,0);
    for(let i=0;i<skin.geometry.attributes.position.count;i++){
      skin.getVertexPosition(i,point);
      if(point.x<left.x)left.copy(point);
      if(point.x>right.x)right.copy(point);
    }
    const both=[left,right].map(p=>p.applyMatrix4(skin.matrixWorld));
    assert.ok(both[0].distanceTo(both[1])>3);
    tips.set(k,both);
  }
  assert.equal(tips.size,4);
  const rock=valleyPage(new MeshBasicMaterial());
  rock.print({i:2,j:0,seed:214,spines:scrollSpines(214,2,0)},3);
  for(const aspect of [16/10,16/9,21/9]){
    for(const {project,k} of heronView(2,0,1,aspect,false)){
      if(k>23)break;
      if(!tips.has(k))continue;
      const pair=tips.get(k).map(p=>project(p.x,p.y,p.z));
      for(const tip of pair)assert.ok(Math.abs(tip.x)<.95&&Math.abs(tip.y)<.95);
      assert.ok(!rockCovers(rock.mesh.geometry,project,pair),'feather '+[aspect,k]);
    }
  }
  skin.geometry.dispose();skin.material.dispose();
  rock.mesh.geometry.dispose();rock.mesh.material.dispose();
});

test('the landing keeps the skiff visible and the visitor on the same side of the hat from both northern approaches',()=>{
  // Metres from the stamp. These are the two departure positions after a
  // normal victory and after opening the return ferry. Jog then accelerate.
  for(const [x,z,vx,vz,n] of [[-3.149,-5.63,.64514,.76407,110],[-5.251,-5.497,.78588,.61837,129]]){
    for(const ratio of [1.6,16/9,21/9])for(const reduced of [false,true]){
      const q={entry:0,sign:-100,ask:-100,won:true,combat:false,state:{}};
      let smallestGap=Infinity,lowest=Infinity,highest=-Infinity;
      for(let k=0;k<=n;k+=2){
        const t=4+k/120,d=(Math.min(k,80)*6.614+Math.max(0,k-80)*9.06)/120;
        q.x=x+vx*d;q.z=z+vz*d-48;
        const p={x:319+q.x,y:-137+q.z+48,speed:k>80?9.06:k?6.614:0,floor:0,drift:Math.atan2(vz,vx)};
        const a=scribePosition(q,t,reduced),f=scrollLook(q,p,t,ratio,reduced,a);
        const project=projectView({...f,z:f.z-.381},ratio);
        const centre=project(p.x,1.47,p.y),hat=project(319+a.x,3.07,-137+a.z);
        const prow=project(319+.43,.293,-137-.53),stern=project(319,.02,-137+1.275);
        smallestGap=Math.min(smallestGap,(centre.x-hat.x)*f.w*.5);
        lowest=Math.min(lowest,prow.y,stern.y);
        highest=Math.max(highest,centre.y,hat.y);
      }
      assert.ok(smallestGap>2.75,'brim gap '+smallestGap);
      assert.ok(lowest>-.65&&highest<.7,'frame height '+[lowest,highest]);
    }
  }
});

test('brush camera holds a shoulder through a pass, without turning on hit stop or mirroring across a dash',()=>{
  for(const ratio of [1.6,16/9,21/9])for(const step of [1,2,4,6]){
    const e={model:'Shanshui',hp:90,x:319,y:-137};
    const s={now:0,spring:true,tide:{arc:{}},p:{x:318.97,y:-135},id:'Landscape',enemies:[e],
      fight:{id:'Landscape',strokes:[]}};
    const view=()=>gardenView(s,ratio,blank,e);
    let a=0;
    for(let i=0;i<=120;i+=step){
      s.now=i/120;
      const f=view();
      assert.ok(Math.abs(f.theta-a)<=1.361*step/120);
      assert.deepEqual(view(),f);
      a=f.theta;
    }
    assert.ok(xgap(-.03,2,a)>1.22);
    Object.assign(s.p,{x:318.9,y:-139.05,swing:{key:'flurry'}});
    for(let i=1;i*step<=50;i++){
      s.now+=step/120;
      assert.equal(view().theta,a);
    }
    assert.equal(gardenView(s,ratio,blank,e,true).theta,0);
    assert.equal(view().theta,0);
    assert.equal(e.hp,90);
  }
});

test('hat, hook and seals get a silhouette only for a live foreground opponent',()=>{
  const camera=new OrthographicCamera(-9,9,5,-5,.1,72);
  camera.position.set(0,20,24);
  camera.lookAt(0,0,0);
  camera.updateMatrixWorld();
  for(const [id,model] of [['Landscape','Shanshui'],['Aurora','Orchardist'],['Registry','NailSeal']]){
    const e={model,x:0,y:2,hp:1},s={id,spring:true,fight:{},p:{x:0,y:0},enemies:[e]};
    const opacity=()=>springSealCover(s,camera);
    assert.equal(opacity(),1);
    e.y=-2;assert.equal(opacity(),0);
    e.y=7;assert.equal(opacity(),0);
    e.y=2;e.hp=0;assert.equal(opacity(),0);
    e.hp=1;s.fight=null;assert.equal(opacity(),0);
    s.fight={};s.spring=false;assert.equal(opacity(),0);
  }
});

test('edge fade stays beyond the peak for normal, blended and distant lenses and never affects the chart',()=>{
  for(const vista of [0,.46,.67,.99]){
    const c=new OrthographicCamera(-12.5,12.5,7,-7,.1,90);
    const f={...blank,vista,scroll:{x:104,z:13,pass:{x:107,z:12}}};
    const focus=new Vector3(f.x,f.y,f.z);
    c.position.copy(focus).add(new Vector3(0,19.2,25.6));
    c.lookAt(focus);
    c.updateMatrixWorld();
    springLens(c,f);
    const forward=c.getWorldDirection(new Vector3());
    const depth=z=>.5+.5*focus.clone().addScaledVector(forward,z).project(c).z;
    const v=ridgeInkDepth(new Vector3(),c,f);
    assert.equal(v.z,1);
    assert.ok(Math.abs(v.x-depth(10))<1e-7&&Math.abs(v.y-depth(18))<1e-7);
    assert.ok(depth(4)<v.x&&v.y>v.x&&v.y<1);
    assert.equal(ridgeInkDepth(v,c,{...f,atlas:true}).z,0);
    const preview={...f,scroll:{x:107,z:31,preview:f.scroll.pass}};
    assert.equal(ridgeInkDepth(v,c,preview).z,1);
    preview.scroll.z+=.001;
    assert.ok(ridgeInkDepth(v,c,preview).z>.99999);
    preview.scroll.z=40;
    assert.equal(ridgeInkDepth(v,c,preview).z,0);
    f.scroll.combat=true;
    assert.equal(ridgeInkDepth(v,c,f).z,0);
  }
});

test('the far side of the boat stays clear of the hat and signing restores both marks',()=>{
  for(const reduced of [false,true]){
    const sheet={x:-3.14927,z:-53.63,entry:0,sign:-100,ask:-100,won:true,combat:false,state:{}};
    const p={x:319+sheet.x,y:sheet.z+48-137,floor:0,speed:0,drift:0};
    const look=t=>{
      const mark=scribePosition(sheet,t,reduced);
      const frame=scrollLook(sheet,p,t,16/9,reduced,mark);
      return [mark,frame];
    };
    const [mid,before]=look(3);
    assert.ok(xgap(sheet.x-mid.x,sheet.z+48-mid.z,before.theta)>1.38);
    Object.assign(sheet,{x:1.03,z:-48.53,sign:3.1,signing:true});
    Object.assign(p,{x:320.03,y:-137.53});
    for(const beat of [.22,.48,.64,.82]){
      const [mark,f]=look(3.1+2.4*beat);
      assert.ok(Math.hypot(mark.x+3.04465,mark.z+1.372877)<1e-6);
      if(reduced)assert.equal(f.theta,before.theta);
      else assert.ok(f.theta>-.15&&f.theta<=0);
    }
  }
});

test('both letter heights ease back in screen space and yield on an immediate defensive input',()=>{
  for(const paperHome of ['return','archive'])for(const ratio of [1.6,16/9,21/9]){
    const id='NameEaves',panel={type:'talk',leaf:{id,scene:'hang'},elapsed:.68};
    const s={spring:true,id,run:true,now:4,panel,p:{x:289,y:-130},tide:{chronicle:{paperHome}}};
    const orig={...blank,w:14*ratio,x:s.p.x,z:s.p.y-1.1};
    const view=()=>{
      const f={...orig};
      letterFrame(s,f,ratio);
      return f;
    };
    assert.equal(liveLetter(s,ratio),paperHome==='return'?'tie':'clip');
    const a=view();
    assert.ok(paperHome==='return'?a.theta>0:a.theta<0);
    assert.equal(a.letterHold,1);
    s.panel=null;
    releaseMartenPage(s,panel);
    let prior=0;
    for(let i=0;i<=90;i++){
      s.now=4+i/120;
      const f=view();
      const x=.5+((s.p.x-f.x)*Math.cos(f.theta)-(s.p.y-f.z)*Math.sin(f.theta))/f.w;
      assert.ok(x>=prior-1e-6&&x<=.500001&&x>.19);
      if(i)assert.ok(x-prior<.008);
      if(i===12){
        s.p.guard=1;
        assert.deepEqual(view(),orig);
        s.p.guard=0;
      }
      prior=x;
    }
    assert.deepEqual(view(),orig);
    s.tide.chronicle.paperHanded=paperHome;
    s.panel=panel;
    assert.equal(liveLetter(s,ratio),null);
  }
});


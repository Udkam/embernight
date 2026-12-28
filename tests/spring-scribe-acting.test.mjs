import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {fitSpringScribe} from '../src/game/ebb/spring-scribe-model.js';
import {poseLow,lowerSocket} from '../src/game/ebb/kinetics.js';
import {poseScrollBrush,scribePosition} from '../src/game/ebb/spring-scroll-boat-brush.js';
import {sealTime} from '../src/game/ebb/spring-scroll-space.js';
import {scrollLook} from '../src/game/ebb/spring-scroll-view.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {gesture} from '../src/game/anticipation.js';
import {direction,local} from '../src/game/land.js';
import {engage,telegraph,warningStep} from '../src/game/opposition.js';
import {turnToThree} from '../src/game/swordsman.js';
import {STEP} from '../src/game/journey.js';
import {worldFaces,intersects} from './spring-mesh-contact.mjs';

const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const {scene}=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
const source=scene.getObjectByName('Shanshui');
const place=(o,x=0,y=0,z=0)=>new T.Vector3(x,y,z).applyMatrix4(o.matrixWorld);
const smooth=n=>{const u=Math.min(1,Math.max(0,n));return u*u*(3-2*u);};
function actor(){
 const root=fitSpringScribe(source.clone(true)),parts={};
 root.traverse(o=>{
  if(o.isMesh){parts[o.name]=o;o.material={defines:{SPRING_SCRIBE:1}};}
 });
 return {root,parts,g:k=>parts['Shanshui'+k]};
}
function duel(id){
 const {s}=visitGarden(214,{},{spring:true});
 s.id='Landscape';
 Object.assign(s.p,local(s.id));
 engage(s,s.id,{key:'undertowLandscape',waves:[['Shanshui']]});
 const e=s.enemies.find(v=>v.model==='Shanshui');
 Object.assign(e,local(s.id,[0,-4]),{gather:0,phase:1});
 Object.assign(s.p,local(s.id,[0,5]),{blink:0});
 e.a=direction(e,s.p);
 if(id)telegraph(s,e,id);
 return {s,e};
}
function draw(item,e,reduced=false,t=e.age){
 const {root,parts}=item;
 const death=e.hp>0?0:1-e.fallen/.632,down=e.stagger?1:e.stun?.341:0;
 const drop=1-smooth((death-.188)/.813),hit=e.recoil/.219;
 root.position.set(e.x,(e.floor||0)+e.z+.023-.219*smooth(death),e.y);
 root.rotation.set(-.214*hit+.379*down,turnToThree(e.a),
  -.23*hit+.048*Math.sin(3.115*t+e.id)+1.417*death,'YXZ');
 root.scale.setScalar(e.size*Math.max(.011,drop*smooth(1-e.gather/.603)));
 assert.equal(poseLow(e,item,t,gesture(e),e.walk*1.427,Math.min(1,e.speedNow/2.35),down,reduced),true);
 root.updateMatrixWorld(true);
 return lowerSocket(e,parts,place).tip;
}
function low(o){
 const p=o.geometry.attributes.position,m=o.matrixWorld.elements;
 let y=Infinity;
 for(let i=0;i<p.count;i++)y=Math.min(y,p.getX(i)*m[1]+p.getY(i)*m[5]+p.getZ(i)*m[9]+m[13]);
 return y;
}
function grounded(item,floor){
 for(const mesh of Object.values(item.parts))assert.ok(low(mesh)>=floor-1e-6,mesh.name);
 assert.ok(Math.abs(Math.min(low(item.g('LegL')),low(item.g('LegR')))-floor)<1e-6);
}
function cuffs(item){
 for(const side of ['L','R']){
  const arm=item.g('Arm'+side),wrist=item.root.getObjectByName('ScribeWrist'+side);
  assert.equal(wrist.parent.name,'ScribeElbow'+side);
  assert.equal(wrist.parent.parent.name,'ScribeShoulder'+side);
  const p=place(arm,...arm.geometry.userData.scribe.wrist);
  assert.ok(place(wrist).distanceTo(p)<1e-6);
 }
}
function clearLeaf(item){
 const roll=item.g('ArmR'),faces=worldFaces(roll);
 const {sheet,sheetCols}=roll.geometry.userData.scribe;
 const columns=sheetCols-1,rows=(roll.geometry.attributes.position.count-sheet)/sheetCols-1;
 // The seam is sewn to the last turn of the paper. Check the free leaf.
 const page=faces.splice(-2*rows*columns).filter((f,i)=>i%(columns*2)>=2);
 assert.equal(intersects(faces,page),false,'paper intersects thumb or roll');
 assert.equal(intersects(worldFaces(item.g('Head')),page),false,'paper enters hat');
}

test('悬针掠纸时笔锋留在墨线，前靴先落再换脚回望，站稳才收步',t=>{
 for(const reduced of [false,true]){
  const item=actor(),{s,e}=duel('brushDive');
  const legs=[item.g('LegL'),item.g('LegR')];
  let held=0,slip=0,last,firstLift,high=0,turn=0,land=false,raise=false;
  for(let i=0;e.attack&&i<480;i++){
   const a=e.attack,tip=draw(item,e,reduced);
   const y=legs.map(low);
   if(a.stage==='live'){
    assert.ok(Math.abs(tip.y-.173)<1e-6);
    high=Math.max(high,y[1]);
    if(a.live/a.duration>.94&&y[1]<.022)land=true;
   }
   if(a.stage==='recover'){
    assert.ok(land);
    const shoes=legs.map(o=>place(o)),support=y[0]<y[1]?0:1;
    if(last)slip+=shoes[support].distanceTo(last[support]);
    if(y[1-support]>.06)firstLift??=1-support;
    last=shoes;
    if(tip.y>.6)raise=true;
    turn=Math.max(turn,Math.abs(e.a-a.a));
    if(i%7===0){
     assert.ok(tip.distanceTo(draw(item,e,reduced,88))<1e-7);
     held++;
    }
   }
   e.age+=STEP;warningStep(s,e,STEP);
  }
  assert.equal(firstLift,0);
  assert.ok(high>.19&&raise&&held>10&&turn>3&&slip<.012);
  t.diagnostic('悬针转身支撑靴累计位移 '+(slip*1000).toFixed(2)+' mm');
 }
});

test('画师驻足以眼领笔，战斗时钟停住时笔、卷和笠沿一起停',()=>{
 for(const reduced of [false,true]){
  const item=actor(),{e,s}=duel();
  const sample=t=>[draw(item,e,reduced,t),place(item.g('ArmR')),place(item.g('Head'))];
  e.age=.33;
  const a=sample(1),b=sample(5);
  a.forEach((v,i)=>assert.ok(v.distanceTo(b[i])<1e-7));
  e.age=1.66;
  const c=sample(5);
  const arc=c[0].distanceTo(a[0]);
  assert.ok(reduced?arc<1e-6:arc>.2&&arc<.74);
  telegraph(s,e,'brushDive');
  const d=sample(5);
  c.forEach((v,i)=>assert.ok(v.distanceTo(d[i])<1e-6));
 }
});

test('画师五种出手的实腕与袖口连续，墨笔和卷保持独立，蒙皮不串到同场另一人',()=>{
 const item=actor(),copy=actor();
 const sourceHand=copy.g('ArmL').geometry;
 const preserved=sourceHand.attributes.position.array.slice();
 const original=item.g('ArmL').geometry;
 assert.equal(original,sourceHand);
 let elbowTravel=0;
 for(const id of ['strokeHook','brushUp','brushDive','brushWash','flyingInk']){
  const {s,e}=duel(id);
  e.floor=.37;
  let first;
  for(let frame=0;frame<480&&e.attack;frame++){
   draw(item,e);
   cuffs(item);
   grounded(item,e.floor+.021);
   const elbow=place(item.root.getObjectByName('ScribeElbowL')).applyMatrix4(item.g('ArmL').matrixWorld.clone().invert());
   first??=elbow;
   elbowTravel=Math.max(elbowTravel,first.distanceTo(elbow));
   s.fight.timer=e.age=(frame+1)*STEP;
   warningStep(s,e,STEP);
  }
 }
 assert.ok(elbowTravel>.04);
 assert.notEqual(item.g('ArmL').geometry,original);
 assert.deepEqual(sourceHand.attributes.position.array,preserved);
 const active=item.g('ArmL').geometry;
 fitSpringScribe(item.root);
 assert.equal(active,item.g('ArmL').geometry);
 assert.equal(Object.values(item.parts).length,8);
});

test('藏锋中段破势时保留当前笔势，冻帧不抖，回放和减动都能在纸面上收完',()=>{
 for(const hz of [120,60,30])for(const reduced of [true,false]){
  const item=actor(),{s,e}=duel('strokeHook');
  while(e.attack.stage!=='live'||e.attack.live<.10){
   e.age+=STEP;s.fight.timer=e.age;
   warningStep(s,e,STEP);
  }
  const start=draw(item,e,reduced);
  Object.assign(e,{attack:null,ai:'broken',stagger:1.142,flash:.107,recoil:.219});
  const snap=structuredClone(e);
  assert.ok(draw(item,e,reduced).distanceTo(start)<1e-6);
  assert.ok(draw(item,e,reduced,21).distanceTo(start)<1e-6);
  assert.deepEqual(e,snap);
  let prior=start;
  for(let f=1;f<=Math.ceil(hz*.4);f++){
   e.age=snap.age+f/hz;e.stagger=1.142-f/hz;
   e.recoil=Math.max(0,.219-f/hz);
   const p=draw(item,e,reduced);
   assert.ok(p.distanceTo(prior)<33/hz);
   prior=p;
   grounded(item,.021);
  }
  assert.ok(prior.distanceTo(start)>1.3);
  e.hp=0;e.stagger=0;
  for(let k=0;k<=Math.ceil(.632*hz);k++){
   e.fallen=Math.max(0,.632-k/hz);
   draw(item,e,reduced);
   grounded(item,.021);
   cuffs(item);
  }
  const again=draw(item,Object.assign(e,snap),reduced);
  assert.ok(again.distanceTo(draw(actor(),structuredClone(e),reduced))<1e-6);
 }
});

test('池化役角先摆赴约姿再告别，双鞋不滑，抬卷让笔且触纸和提锋时刻不变',()=>{
 const {e}=duel(),item=actor();
 Object.assign(e,{x:316.14,y:-140.02,a:.48,paperScene:.58});
 const q={won:true,sign:19,ox:319,oz:-89};
 for(const reduced of [false,true]){
  let foot,waiting,raised=0,lowered=0;
  for(let i=0;i<=288;i++){
   const u=i/288,now=q.sign+sealTime*u;
   draw(item,e,reduced,now);
   if(i===0)clearLeaf(item);
   poseScrollBrush(item,q,now,reduced);item.root.updateMatrixWorld(true);
   const nib=lowerSocket(e,item.parts,place).tip;
   waiting??=nib;
   if(i===288)assert.ok(nib.x<waiting.x-.64,'return brush to the hip after departure');
   const roll=place(item.g('ArmR'),.787,-.068,.724);
   const soles=['LegL','LegR'].map(k=>place(item.g(k),0,-.2435,.44));
   foot??=soles;
   soles.forEach((p,j)=>assert.ok(p.distanceTo(foot[j])<1e-6));
   if(i===64)raised=roll.y;
   if(i===185)lowered=roll.y;
   if(u>=.64&&u<=.715)assert.ok(nib.distanceTo(new T.Vector3(318.39,.04,-137.29))<1e-5);
   if([64,185,237].includes(i))clearLeaf(item);
   assert.ok(low(item.g('ArmL'))>.039);
   grounded(item,.021);cuffs(item);
  }
  assert.ok(raised-lowered>.2);
 }
});

test('平卷与逆渡从笠后向船走，不按印也能在画师右侧看清来路',()=>{
 const home={x:-3.04465,z:-1.372877};
 for(const hz of [30,120])for(const reduced of [false,true]){
  // The two victory positions on the north page. With no E input the
  // camera and painter must leave an open lane even if we stop halfway.
  for(const [x0,z0] of [[-3.14927,-5.63],[-5.2072,-5.46284]]){
   const state=Object.freeze({inside:true});
   let last;
   for(let i=0;i<=4*hz;i++){
    const t=i/hz,u=Math.min(.4,t)+Math.min(.6,Math.max(0,t-1.4));
    const x=x0+(1.14-x0)*u,z=z0+(-.55-z0)*u;
    const q=Object.freeze({state,won:true,x,z:z-48,entry:0,ask:-100,sign:-100,signing:false});
    const p=scribePosition(q,t,reduced);
    const {theta}=scrollLook(q,{speed:u===.4||u===1?0:6.6},t,16/9,reduced,p);
    const across=(x-p.x)*Math.cos(theta)-(z-p.z)*Math.sin(theta);
    assert.ok(across>2.94,'brim over approach '+across);
    if(t>.99&&t<1.4)assert.deepEqual(p,last);
    last=p;
   }
   assert.deepEqual(last,home);
  }
 }
});

test('自由横穿、从两岸直入及折返都让到船外，停住时不追人',()=>{
 const home={x:-3.04465,z:-1.372877};
 for(const hz of [30,120])for(const speed of [6.61,9.06]){
  for(const [dx,dz,shift] of [[0,1,0],[0,-1,0],[1,0,0],[-1,0,0],[0,-1,-.6],[0,1,-1.45]]){
   const state=Object.freeze({inside:true});
   const end=6/speed;
   let last;
   for(let i=0;i<=(2*end+1)*hz;i++){
    const t=i/hz,u=Math.max(0,end-t,t-end-1)*speed;
    const x=home.x+shift-dx*u,z=home.z-dz*u;
    const q=Object.freeze({state,won:true,x,z:z-48,sign:-100,signing:false});
    const p=scribePosition(q,t);
    assert.ok(Math.hypot(p.x-x,p.z-z)>2.45);
    assert.ok(p.x<=home.x,'do not step onto the boat');
    if(t>end+.75&&t<end+1)assert.deepEqual(p,last);
    last=p;
   }
  }
 }
});

test('从画师背后穿过时衣带先抬过耳尖，长步中始终有一只鞋留在地上',()=>{
 const {e}=duel();
 Object.assign(e,{a:-.087,paperScene:.86});
 for(const reduced of [false,true]){
  const item=actor(),state=Object.freeze({inside:true});
  let last,raised=0;
  for(let i=0;i<=40;i++){
   const t=10+i/30,dx=-5+9.06*i/30;
   const q={state,won:true,ox:319,oz:-89,sign:-100,signing:false,
    x:-3.04465+dx,z:-49.372877};
   draw(item,e,reduced,t);
   poseScrollBrush(item,q,t,reduced);
   item.root.updateMatrixWorld(true);
   const feet=['LegL','LegR'].map(k=>place(item.g(k),0,-.2435,0));
   assert.ok(feet[0].distanceTo(feet[1])<2.4,'split the long move into shorter strides');
   if(last)assert.ok(Math.min(...feet.map((p,j)=>p.distanceTo(last[j])))<1e-6);
   last=feet;
   if(dx>=-3.25&&dx<=-2.22){
    for(const k of ['TailL','TailR'])assert.ok(low(item.g(k))>2.23,k);
    raised++;
   }
   grounded(item,.021);
  }
  assert.ok(raised>=3);
 }
});

test('画师让开来客时抬卷换脚，镜头、鞋底和按印动作在同一拍归位',()=>{
 const {e}=duel();
 Object.assign(e,{a:-.087,paperScene:.86});
 const home={x:-3.04465,z:-1.372877};
 for(const hz of [30,120])for(const reduced of [true,false]){
  const item=actor(),state=Object.freeze({inside:true});
  const q={state,won:true,ox:319,oz:-89,sign:-100,entry:9};
  const sole=k=>place(item.g(k),0,-.2435,0);
  let last=null,travel=0,raised=0,swapped=0;
  function sample(t,x,z,sign=-100){
   const scroll=Object.freeze({...q,x,z:z-48,sign,signing:sign>=0});
   const spot=scribePosition(scroll,t,reduced);
   draw(item,e,reduced,t);
   poseScrollBrush(item,scroll,t,reduced);
   item.root.updateMatrixWorld(true);
   assert.deepEqual(spot,scribePosition({...scroll},t,reduced));
   const shoes=[sole('LegL'),sole('LegR')];
   if(last){
    const hold=Math.min(...shoes.map((p,i)=>p.distanceTo(last[i])));
    assert.ok(hold<1e-6,'both feet drifted '+hold);
   }
   last=shoes;
   const lift=Math.max(...shoes.map(p=>p.y-.021));
   if(lift>.008)swapped|=shoes[0].y>shoes[1].y?1:2;
   raised=Math.max(raised,lift);
   travel=Math.max(travel,Math.hypot(spot.x-home.x,spot.z-home.z));
   grounded(item,.021);cuffs(item);
   // During double support the weight crosses between separated shoes.
   // Both are planted. Once the trailing shoe arrives they centre again.
   if(lift<1e-7&&Math.abs(shoes[0].distanceTo(shoes[1])-.626*item.root.scale.x)<1e-6){
    const centre=shoes[0].clone().lerp(shoes[1],.5);
    assert.ok(Math.abs(centre.x-scroll.ox-spot.x)<1e-6);
    assert.ok(Math.abs(centre.z-scroll.oz+48-spot.z)<1e-6);
   }
   return spot;
  }
  for(let f=0;f<=hz;f++){
   const u=f/hz;
   // Approach slowly from the boat. The north-bank run now starts
   // with both feet already planted out of the camera's sight line.
   sample(10+u,.84-1.88*u,-2.1);
   if(f===hz)clearLeaf(item);
  }
  assert.ok(travel>.97&&travel<1.1);
  assert.equal(swapped,3);
  assert.ok(raised>(reduced?.03:.092)&&raised<(reduced?.036:.103));
  for(let i=0;i<=Math.ceil(hz*1.7);i++){
   const age=i/hz,u=age/sealTime,k=smooth(u/.218);
   const p=sample(11+age,-1.04+2.07*k,-2.1+1.57*k,11);
   if(u>=.218)assert.deepEqual(p,home);
   if(u>=.64&&u<=.7){
    const nib=lowerSocket(e,item.parts,place).tip;
    assert.ok(nib.distanceTo(new T.Vector3(318.39,.04,-137.29))<1e-5);
   }
  }
  // Seek backwards into another view. Do not carry a previous walk
  // across page rebasing, a different visitor, or combat.
  const near={...q,x:home.x,z:home.z-48};
  const away=scribePosition(near,5,reduced);
  assert.ok(Math.hypot(away.x-home.x,away.z-home.z)>2.45);
  assert.deepEqual(scribePosition({...near,ox:271,oz:-137},5,reduced),away);
  assert.deepEqual(scribePosition({...near,combat:true},5,reduced),home);
  assert.deepEqual(scribePosition({...q,state:{},x:8,z:-44},5,reduced),home);
 }
});

test('从笔下进入空印时先让过耳尖，换脚中按印也只回到同一处水面',()=>{
 const {e}=duel();
 Object.assign(e,{a:-.087,paperScene:.86});
 const target=new T.Vector3(-.61,.04,-.29);
 for(const reduced of [true,false]){
  const item=actor(),state=Object.freeze({inside:true});
  const frame={won:true,ox:319,oz:-89,entry:8,state};
  function pose(t,x,z,sign=-100){
   const q={...frame,x,z:z-48,sign,signing:sign>=0};
   draw(item,e,reduced,t);
   poseScrollBrush(item,q,t,reduced);item.root.updateMatrixWorld(true);
   grounded(item,.021);cuffs(item);
   const nib=place(item.g('ArmL'),-.589,-1.434,1.318);
   return nib.sub(new T.Vector3(q.ox,0,q.oz-48));
  }
  pose(10,1.14,-.55);
  for(let i=1;i<=15;i++)pose(10+i/60,1.14-1.8*i/15,-.55+2.07*i/15);
  const before=pose(10.25,-.66,1.52);
  assert.ok(before.y>2.18,'lift the point above the ears');
  const sign=10.25;
  assert.ok(before.distanceTo(pose(sign,-.66,1.52,sign))<1e-6);
  for(let f=0;f<=120;f++){
   const age=f/60,u=age/sealTime,k=smooth(u/.218);
   const nib=pose(sign+age,-.66+1.69*k,1.52-2.05*k,sign);
   if(f%6===0&&u<.22){
    const head=worldFaces(item.g('Head'));
    assert.equal(intersects(head,worldFaces(item.g('ArmL'))),false,'brush butt and brim');
   }
   if(u>=.64&&u<=.715)assert.ok(nib.distanceTo(target)<1e-5);
  }
 }
});

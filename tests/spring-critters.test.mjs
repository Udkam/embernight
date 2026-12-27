import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {STEP} from '../src/game/journey.js';
import {local,direction,nearestSafe} from '../src/game/land.js';
import {turnToThree} from '../src/game/swordsman.js';
import {gesture} from '../src/game/anticipation.js';
import {engage,telegraph,warningStep} from '../src/game/opposition.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {poseLow} from '../src/game/ebb/kinetics.js';
import {groundPaper} from '../src/game/ebb/ink-borrow.js';

const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const {scene}=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
  .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');

// Start with shared geometry, as rig.make does. Only a spring instance
// may detach the particular surfaces it deforms.
function actor(model,flag=1){
  const root=scene.getObjectByName(model).clone(true),parts={};
  const material=new T.ShaderMaterial({defines:flag===null?{}:{SPRING_CRITTER:flag}});
  root.traverse(o=>{
    if(o.isMesh)o.material=material;
    if(o.name)parts[o.name]=o;
  });
  return {root,parts};
}

// Use the actual wave and attack clock. In particular only the line attack
// gets a duration when it locks, and a wall can shorten that duration.
function encounter(model){
  const {s}=visitGarden(214,{}, {spring:true});
  s.id='Dewfall';
  Object.assign(s.p,local(s.id));
  engage(s,s.id,{key:'undertowDewfall'});
  const e=s.enemies.find(o=>o.model===model);
  e.gather=0;
  s.p.blink=0;
  return {s,e};
}
function frames(model,move,aim){
  const {s,e}=encounter(model),out=[];
  if(aim){
    Object.assign(s.p,nearestSafe(s.id,local(s.id,aim),s.p.r));
    e.a=direction(e,s.p);
  }
  telegraph(s,e,move);
  for(let i=0;i<480&&e.attack;i++){
    out.push(structuredClone(e));
    s.fight.timer=e.age=(i+1)*STEP;
    warningStep(s,e,STEP);
  }
  assert.equal(e.attack,null);
  assert.deepEqual([...new Set(out.map(f=>f.attack.stage))],['wind','live','recover']);
  return out;
}

function pose(item,e,reduced=false,clock=e.age){
  const original=structuredClone(e),{root}=item;
  const down=e.stagger?1:e.stun?.341:0;
  root.scale.setScalar(e.size);
  root.position.set(e.x,(e.floor||0)+e.z+.023,e.y);
  root.rotation.set((e.fly?-.13:0)+down*.379,turnToThree(e.a),.048*Math.sin(clock*3.115+e.id),'YXZ');
  assert.ok(poseLow(e,item,clock,gesture(e),e.walk*2.676,Math.min(1,e.speedNow/2.35),down,reduced));
  root.updateMatrixWorld(true);
  assert.deepEqual(e,original,'posing changed the simulated actor or its attack clock');
  assert.equal(root.position.x,e.x);
  assert.equal(root.position.z,e.y);
  return item.parts;
}

function surface(mesh,space){
  const transform=space?space.matrixWorld.clone().invert().multiply(mesh.matrixWorld):mesh.matrixWorld;
  return Array.from({length:mesh.geometry.attributes.position.count},(_,i)=>
    mesh.getVertexPosition(i,new T.Vector3()).applyMatrix4(transform));
}
const distance=(a,b)=>Math.max(...a.map((v,i)=>v.distanceTo(b[i])));
const sides=['L','R'];
const dive=frames('Kite','paperDive');
const contact=dive.find(e=>e.attack.contact);
const seeds=frames('Seedling','dropSeed');
const stamp=frames('Radical','sortType');
const close=frames('Radical','lockCase',[-2,-3]);

function checkIsolation(name,run){
  const hit=run.find(f=>f.attack.contact),model=run[0].model;
  assert.equal(hit?.attack.stage,'live',run[0].attack.id+' did not connect');
  const source=scene.getObjectByName(name),saved=source.geometry.clone();
  const a=actor(model),b=actor(model),old=actor(model,null);
  const read=(item,e)=>{
    const m=pose(item,e);
    return surface(m[name],m[model+'Body']);
  };
  const original=read(old,hit);
  assert.ok(old.parts[name].geometry===source.geometry);
  assert.deepEqual(read(actor(model,0),hit),original);
  const first=read(a,hit);
  assert.ok(distance(first,original)>.025,name+' must move relative to the body');
  assert.deepEqual(read(a,hit),first);
  const other=read(b,run.find(f=>f.attack.stage==='wind'&&f.attack.left<.22));
  assert.ok(distance(first,other)>.05);
  assert.deepEqual(surface(a.parts[name],a.parts[model+'Body']),first);
  read(a,run[0]);
  assert.deepEqual(surface(b.parts[name],b.parts[model+'Body']),other);
  assert.deepEqual(read(a,hit),first);
  assert.deepEqual(read(old,hit),original);
  for(const key of ['position','normal']){
    assert.deepEqual(source.geometry.attributes[key].array,saved.attributes[key].array);
  }
  assert.deepEqual(a.parts[name].geometry.index.array,saved.index.array);
}
for(const [name,run] of [['KiteTail',dive],['SeedlingOrbit',seeds],['RadicalArmL',stamp],['RadicalArmR',close]]){
  test(name+' is private to the marked actor during hit-stop and out-of-order replay',()=>checkIsolation(name,run));
}

function topology(root){
  const nodes=[],meshes=[];
  root.traverse(o=>{
    nodes.push(o.name);
    if(o.isMesh)meshes.push(o.name);
  });
  return {nodes,meshes};
}

// Batches duplicate positions at hard edges. Two copies of the same point
// must still meet after deformation, even if their shading normals differ.
function seams(mesh){
  const p=mesh.geometry.attributes.position,first=new Map(),pairs=[];
  for(let i=0;i<p.count;i++){
    const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e5)).join(',');
    if(first.has(key))pairs.push([i,first.get(key)]);
    else first.set(key,i);
  }
  return pairs;
}
test('pooled actors keep split edges closed, reuse buffers and add no meshes or legacy joints',t=>{
  const counts=[];
  for(const [run,names] of [[dive,['KiteTail']],[seeds,['SeedlingOrbit']],
    [stamp,['RadicalArmL','RadicalArmR','RadicalLegL','RadicalLegR']]]){
    const model=run[0].model,source=scene.getObjectByName(model),base=topology(source);
    const old=actor(model,null),item=actor(model);
    pose(old,run.find(f=>f.attack.contact));
    assert.deepEqual(topology(old.root),base);
    for(const n of base.meshes)assert.ok(old.parts[n].geometry===source.getObjectByName(n).geometry);
    pose(item,run[0]);
    const first=topology(item.root);
    assert.deepEqual(first.meshes,base.meshes);
    const surfaces=names.map(n=>{
      const mesh=item.parts[n],original=source.getObjectByName(n),pairs=seams(original);
      assert.ok(mesh.geometry!==original.geometry);
      assert.ok(pairs.length>0);
      return {mesh,geometry:mesh.geometry,pairs};
    });
    let gap=0;
    for(const e of run){
      pose(item,e);
      for(const {mesh,geometry,pairs} of surfaces){
        assert.ok(mesh.geometry===geometry);
        const p=geometry.attributes.position;
        for(const [a,b] of pairs){
          gap=Math.max(gap,Math.abs(p.getX(a)-p.getX(b)),Math.abs(p.getY(a)-p.getY(b)),Math.abs(p.getZ(a)-p.getZ(b)));
        }
      }
    }
    assert.ok(gap<.00003,model+' opened an edge by '+gap);
    const next={...run[0],id:run[0].id+20,attack:null};
    pose(item,next);
    assert.deepEqual(topology(item.root),first);
    const fresh=actor(model);
    pose(fresh,next);
    for(const {mesh} of surfaces)assert.deepEqual(surface(mesh),surface(fresh.parts[mesh.name]));
    counts.push(model+' '+first.meshes.length+' meshes, '+(first.nodes.length-base.nodes.length)+' joints');
  }
  t.diagnostic(counts.join(' / '));
});

test('both tail ribbons deform beyond the first joint while the seam stays stitched',()=>{
  const item=actor('Kite'),{KiteTail:tail}=pose(item,contact);
  const bind=scene.getObjectByName('KiteTail').geometry.attributes;
  const {position,normal}=tail.geometry.attributes;
  const tips=sides.map(side=>item.root.getObjectByName('KiteTailTip'+side));
  const peaks=[0,0];
  let normalChange=0;
  for(let i=0;i<bind.position.count;i++){
    const p=new T.Vector3().fromBufferAttribute(bind.position,i);
    const q=new T.Vector3().fromBufferAttribute(position,i);
    const n=new T.Vector3().fromBufferAttribute(normal,i);
    assert.ok(Number.isFinite(q.lengthSq())&&Math.abs(n.length()-1)<.002);
    if(p.z>-.05)assert.ok(p.distanceTo(q)<.001);
    if(p.z< -1.3){
      const side=p.x<0?0:1;
      peaks[side]=Math.max(peaks[side],p.distanceTo(q));
      normalChange=Math.max(normalChange,n.distanceTo(new T.Vector3().fromBufferAttribute(bind.normal,i)));
      // The end weights must stay on the moving tip. A visible bend alone
      // would also pass if both ribbons followed just the middle joint.
      const tip=tips[side];
      const target=p.sub(tip.parent.position).sub(tip.position).applyMatrix4(tip.matrixWorld);
      assert.ok(q.applyMatrix4(tail.matrixWorld).distanceTo(target)<.00001);
    }
  }
  assert.ok(peaks.every(n=>n>.05),'a rigid rotation of the whole tail cannot bend the tips '+peaks);
  assert.ok(normalChange>.02,'lighting normals must follow the bent paper');
  pose(item,{...contact,attack:null});
  for(let i=0;i<position.count;i++){
    const p=new T.Vector3().fromBufferAttribute(bind.position,i);
    assert.ok(p.distanceTo(new T.Vector3().fromBufferAttribute(position,i))<.000001);
  }
});

function farthest(a,measure,start=0,end=a.count){
  let tip=start;
  for(let i=start+1;i<end;i++)if(measure(a,i)>measure(a,tip))tip=i;
  return tip;
}
const wingTips=sides.map(side=>farthest(scene.getObjectByName('KiteWing'+side).geometry.attributes.position,
  (a,i)=>Math.abs(a.getX(i))));
function wings(m){
  return sides.map((side,i)=>surface(m['KiteWing'+side],m.KiteBody)[wingTips[i]]);
}
const clipped=frames('Kite','paperDive',[-9,0]);

test('the lowest kite ribbon clears the floor on every tick of a full dive, clipped dive and volley',t=>{
  const item=actor('Kite'),failures=[],rows=[];
  for(const run of [dive,clipped,frames('Kite','reedFall')]){
    const move=run===clipped?'clipped':run[0].attack.id;
    const minima=[];
    for(const reduced of [false,true]){
      let lowest=Infinity,step=0;
      for(const [i,e] of run.entries()){
        const {KiteTail:tail}=pose(item,e,reduced);
        const clearance=Math.min(...surface(tail).map(v=>v.y))-(e.floor||0);
        assert.ok(Number.isFinite(clearance));
        if(clearance<lowest){lowest=clearance;step=i;}
      }
      minima.push(lowest.toFixed(4)+' m @ '+step);
      if(lowest<0)failures.push([move,reduced,run[step].attack.stage,step,lowest]);
    }
    rows.push(move+' '+minima.join(' / '));
  }
  t.diagnostic('Tail clearance, normal / reduced at 120 Hz — '+rows.join(' | '));
  assert.deepEqual(failures,[],'tail below floor [move, reduced, stage, tick, metres]');
});

test('each cord leads from root to middle to tip on the live clock, with quieter secondary motion',()=>{
  const item=actor('Kite');
  for(const run of [dive,clipped]){
    const live=run.filter(f=>f.attack.stage==='live');
    const sweep=reduced=>live.map(f=>{
      const m=pose(item,f,reduced);
      return [m.KiteTail,...['MidL','MidR','TipL','TipR'].map(k=>item.root.getObjectByName('KiteTail'+k))]
        .map(node=>-node.rotation.x);
    });
    const full=sweep(false),quiet=sweep(true);
    for(const samples of [full,quiet]){
      const peaks=samples[0].map((_,i)=>samples.reduce((best,row,n)=>row[i]>samples[best][i]?n:best,0));
      for(const i of [1,2])assert.ok(peaks[0]<peaks[i]&&peaks[i]<peaks[i+2],'joint peaks '+peaks);
      for(const [i,n] of peaks.entries())assert.ok(samples[n][i]>.08);
    }
    for(let i=0;i<5;i++){
      const peak=rows=>Math.max(...rows.map(row=>row[i]));
      assert.ok(peak(quiet)<peak(full)*.65);
    }
  }
});

test('a wall shortens the dive without delaying the wing flare, and grounding interrupts it',t=>{
  assert.ok(clipped.find(f=>f.attack.stage==='live').attack.duration<contact.attack.duration);
  const item=actor('Kite');
  for(const reduced of [false,true]){
    for(const run of [dive,clipped]){
      const high=run.find(f=>f.attack.stage==='wind'&&f.attack.left<.22);
      const live=run.find(f=>f.attack.stage==='live');
      const low=run.find(f=>f.attack.stage==='live'&&gesture(f).release>=.1);
      const stop=run.find(f=>f.attack.stage==='recover');
      const read=f=>wings(pose(item,f,reduced));
      const start=read(high),entry=read(live),strike=read(low),finish=read(stop);
      assert.ok(Math.abs(live.age-live.attack.wind)<STEP);
      assert.ok(Math.abs(stop.age-live.age-live.attack.duration)<=STEP);
      for(const i of [0,1]){
        assert.ok(start[i].y-entry[i].y>.1,'pitch both wings down by the first live frame');
        assert.ok(finish[i].y-entry[i].y>.1,'lift both wings before recovery');
        assert.ok(strike[i].z<-.09,'fold wings back with the dive');
        assert.ok(finish[i].z-strike[i].z>.13,'open before the recovery');
      }
    }
    const {s,e}=encounter('Kite');
    telegraph(s,e,'paperDive');
    pose(item,e,reduced);
    assert.ok(groundPaper(s,e));
    const landed=wings(pose(item,e,reduced));
    assert.ok(landed.every(v=>Math.abs(v.y)<.32),'hold both wings down');
    assert.ok(surface(item.parts.KiteTail).every(v=>v.y>0));
    // Keep the post-stun grounded state from opposition.js fixed and vary
    // only the render clock through a complete breath on a raised platform.
    const grounded={...e,stun:0,z:.105,floor:.62};
    let clearance=Infinity,pitch=0;
    for(let tick=0;tick<150;tick++){
      const {KiteTail:tail}=pose(item,grounded,reduced,tick*STEP);
      clearance=Math.min(clearance,...surface(tail).map(v=>v.y-grounded.floor));
      pitch=Math.max(pitch,Math.abs(tail.rotation.x));
    }
    if(!reduced)t.diagnostic('Grounded tail clears '+clearance.toFixed(4)+' m, peak pitch '+(pitch*180/Math.PI).toFixed(1)+' degrees');
    assert.ok(clearance>=0,'grounded tail crossed the platform by '+(-clearance)+' m');
    assert.ok(pitch<Math.PI/2,'grounded tail turned over at '+pitch+' rad');
  }
});

// Measure the farthest physical point on each petal in the crown's local
// frame. Spinning the intact flower or lifting its body cannot pass.
test('dropSeed cups and opens seven individual petals without moving the pollen centre',t=>{
  const item=actor('Seedling');
  const bind=scene.getObjectByName('SeedlingOrbit').geometry.attributes.position;
  const petals=Array.from({length:7},(_,k)=>farthest(bind,(a,i)=>Math.hypot(a.getX(i),a.getZ(i)),56*k,56*(k+1)));
  const live=seeds.findIndex(f=>f.attack.stage==='live');
  assert.equal(seeds[live].attack.duration,undefined);
  function bloom(reduced){
    const trace=seeds.map(f=>{
      const flower=pose(item,f,reduced).SeedlingOrbit;
      const p=flower.geometry.attributes.position;
      assert.deepEqual(p.array.subarray(7*56*3),bind.array.subarray(7*56*3));
      return petals.map(i=>p.getY(i)-bind.getY(i));
    });
    const falls=[];
    const spans=petals.map((id,k)=>{
      const curve=trace.map(row=>row[k]);
      const high=curve.indexOf(Math.max(...curve)),low=curve.indexOf(Math.min(...curve));
      assert.ok(high<live&&low>=live,'petal '+k+' should close before the release and then open');
      falls.push(low-live);
      const flower=pose(item,seeds[low],reduced).SeedlingOrbit;
      const joint=flower.getObjectByName('SeedlingOrbitPetal'+k);
      const expected=new T.Vector3().fromBufferAttribute(bind,id).sub(joint.position).applyMatrix4(joint.matrixWorld);
      assert.ok(flower.getVertexPosition(id,new T.Vector3()).applyMatrix4(flower.matrixWorld).distanceTo(expected)<.00001);
      return curve[high]-curve[low];
    });
    if(!reduced)t.diagnostic('Petal troughs '+falls.join(', ')+' ticks after first live tick at 120 Hz');
    assert.ok(falls.every((n,i)=>!i||n>falls[i-1]),'petals should open in order '+falls);
    return spans;
  }
  const full=bloom(false),quiet=bloom(true);
  assert.ok(quiet.every((span,k)=>span>.04&&span<full[k]*.8));
  const relaxed=pose(item,{...seeds[0],attack:null}).SeedlingOrbit;
  assert.deepEqual(relaxed.geometry.attributes.position.array,bind.array);
});

// Intersect the finite hand edges with the indexed, already folded crown.
// Both surfaces are in crown space so camera angle and body sway cancel.
function handCrossesCrown(arm,flower){
  const points=surface(arm,flower),crown=surface(flower,flower);
  const hand=arm.geometry.index.array,faces=flower.geometry.index.array;
  const d=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3();
  const p=new T.Vector3(),q=new T.Vector3(),s=new T.Vector3();
  for(let i=0;i<hand.length;i+=3)for(let k=0;k<3;k++){
    const a=hand[i+k],b=hand[i+(k+1)%3];
    if(a<42||b<42)continue; // rim_morning.sprout emits the stem before the green hand
    d.subVectors(points[b],points[a]);
    for(let j=0;j<faces.length;j+=3){
      const start=crown[faces[j]];
      u.subVectors(crown[faces[j+1]],start);
      v.subVectors(crown[faces[j+2]],start);
      p.crossVectors(d,v);
      const det=u.dot(p);
      if(Math.abs(det)<1e-10)continue;
      s.subVectors(points[a],start);
      const x=s.dot(p)/det;
      if(x<0||x>1)continue;
      q.crossVectors(s,u);
      const y=d.dot(q)/det;
      if(y<0||x+y>1)continue;
      const t=v.dot(q)/det;
      if(t>=0&&t<=1)return true;
    }
  }
  return false;
}

test('dropSeed keeps both green hands visible beside the body and out of the folded crown',()=>{
  const item=actor('Seedling'),errors=[];
  // Dewfall input number, render clock and wind progress for the second actor.
  for(const [input,clock,progress,flank] of [[72,7.3701,.6049,1],[116,10.1804,.5973,-1],[161,13.0054,.419,1]]){
    const e=structuredClone(seeds[0]);
    assert.equal(e.id,2);
    assert.equal(e.speedNow,0);
    e.flank=flank;
    e.attack.left=e.attack.wind*(1-progress);
    e.attack.winded=e.attack.wind*progress;
    for(const reduced of [false,true]){
      // theatre.draw freezes the render clock in reduced motion. Attack
      // progress still comes from the simulation for both modes.
      const m=pose(item,e,reduced,reduced?0:clock),body=m.SeedlingBody;
      const radius=Math.max(...surface(body,body).map(v=>Math.abs(v.x)));
      for(const side of sides){
        const arm=m['SeedlingArm'+side];
        const crosses=handCrossesCrown(arm,m.SeedlingOrbit);
        const extent=Math.max(...surface(arm,body).slice(42).map(v=>side==='L'?-v.x:v.x));
        const exposed=arm.visible&&extent>radius+.025;
        if(crosses||!exposed)errors.push({input,side,reduced,crosses,exposed});
      }
    }
  }
  assert.deepEqual(errors,[],'hands crossed the flower or disappeared into the body');
});

test('the stamp, sliding close and idle stance keep one sole planted and limit the other boot’s lift',t=>{
  const item=actor('Radical');
  let supportError=0,raised=0;
  for(const run of [stamp,close]){
    const live=run.find(f=>f.attack.stage==='live');
    assert.equal(live.attack.duration,undefined);
    for(const reduced of [false,true]){
      const errors=[0,0],heights=[];
      for(const e of [...run,{...live,attack:null,floor:.62}]){
        const m=pose(item,e,reduced),ground=(e.floor||0)+e.z;
        heights.push(m.RadicalBody.getWorldPosition(new T.Vector3()).y-ground);
        const soles=sides.map((side,i)=>{
          const bottom=Math.min(...surface(m['RadicalLeg'+side]).map(v=>v.y));
          errors[i]=Math.max(errors[i],Math.abs(bottom-ground));
          return bottom-ground;
        });
        // The lower boot takes the weight. During a transfer the other
        // sole intentionally rises, but both still have a 4 cm limit.
        supportError=Math.max(supportError,Math.abs(Math.min(...soles)));
        raised=Math.max(raised,...soles);
      }
      assert.ok(errors.every(x=>x<.04),live.attack.id+' left/right sole errors '+errors);
      assert.equal(run[heights.indexOf(Math.min(...heights))]?.attack.stage,'live');
      assert.ok(Math.max(...heights)-Math.min(...heights)>.05,'body should sink on contact');
    }
  }
  assert.ok(supportError<.01,'planted sole moved away from the floor by '+supportError+' m');
  t.diagnostic('Max support error '+(supportError*1000).toFixed(2)+' mm, raised sole '+(raised*1000).toFixed(2)+' mm above floor');
});

test('lockCase plants one sole during the actual slide and brings both feet to the new stance',t=>{
  const live=close.findIndex(f=>f.attack.stage==='live'),recover=close.findIndex(f=>f.attack.stage==='recover');
  // warningStep moves the actor on the first live tick and on the transition
  // to recovery. The last wind tick is the last sample before either move.
  const start=live-1,a=close[start],b=close[recover];
  const delta=new T.Vector3(b.x-a.x,0,b.y-a.y);
  assert.ok(Math.abs(delta.length()-.414)<.00001);
  assert.ok(close.slice(start,recover+1).every(f=>f.speedNow===0));
  const soles=sides.map(side=>{
    const name='RadicalLeg'+side,{position:p,color}=scene.getObjectByName(name).geometry.attributes;
    const bottom=p.getY(farthest(p,(attr,i)=>-attr.getY(i)));
    const ids=Array.from({length:p.count},(_,i)=>i).filter(i=>p.getY(i)<bottom+.000001&&color.getX(i)<.1);
    assert.ok(ids.length>0);
    return m=>{
      const centre=new T.Vector3(),v=new T.Vector3(),leg=m[name];
      for(const i of ids)centre.add(leg.getVertexPosition(i,v));
      return centre.divideScalar(ids.length).applyMatrix4(leg.matrixWorld).setY(0);
    };
  });
  for(const reduced of [false,true]){
    const item=actor('Radical');
    const samples=close.map(f=>{
      const m=pose(item,f,reduced);
      return soles.map(centre=>centre(m));
    });
    const steps=soles.map((_,k)=>{
      const track=samples.map(row=>row[k]);
      const drift=Math.max(...track.slice(start,recover+1).map(p=>p.distanceTo(track[start])));
      const forward=track[recover].clone().sub(track[start]).dot(delta)/delta.length();
      const settled=track.at(-1).distanceTo(track[0].clone().add(delta));
      const jump=Math.max(...track.slice(1).map((p,i)=>p.distanceTo(track[i])));
      return {drift,forward,settled,jump};
    }).sort((p,q)=>p.drift-q.drift);
    const [anchor,step]=steps;
    if(!reduced)t.diagnostic('lockCase ticks '+live+'–'+(recover-1)+', recovery '+recover+'–'+(close.length-1)+
      ', body '+delta.length().toFixed(3)+' m, planted drift '+(anchor.drift*1000).toFixed(3)+' mm, step '+step.forward.toFixed(3)+' m');
    assert.ok(anchor.drift<.01,'the planted sole slipped '+anchor.drift+' m');
    assert.ok(step.forward>.25,'the other boot must follow the slide');
    assert.ok(steps.every(s=>s.settled<.01&&s.jump<.08),'both boots must settle smoothly at the new position');
  }
});

test('Radical drives real wrist plates and rulers through two distinct attacks',()=>{
  const item=actor('Radical');
  const strike=(run,reduced)=>{
    const load=run.find(f=>f.attack.stage==='wind'&&f.attack.left<.2);
    const touch=run.find(f=>f.attack.contact);
    const stretch=pose(item,load,reduced);
    const cocked=sides.map(side=>surface(stretch['RadicalArm'+side],item.root));
    const m=pose(item,touch,reduced);
    return sides.map((side,k)=>{
      const arm=m['RadicalArm'+side],wrist=arm.getObjectByName(arm.name+'Wrist');
      const bind=scene.getObjectByName(arm.name).geometry.attributes.position;
      // The three 96-vertex boxes in rim_paper.radical are the dark arm,
      // the brass grip and the rule. Only the latter two turn at the wrist.
      const grip=farthest(bind,(a,i)=>a.getZ(i),96,192);
      const tip=farthest(bind,(a,i)=>a.getZ(i),192);
      const current=surface(arm,item.root)[tip];
      assert.deepEqual(arm.geometry.attributes.position.array.subarray(0,96*3),bind.array.subarray(0,96*3));
      for(const i of [grip,tip]){
        const error=new T.Vector3().fromBufferAttribute(bind,i).sub(wrist.position).applyMatrix4(wrist.matrixWorld)
          .distanceTo(arm.getVertexPosition(i,new T.Vector3()).applyMatrix4(arm.matrixWorld));
        assert.ok(error<.00001,'grip or ruler detached from '+wrist.name);
      }
      assert.ok(cocked[k][tip].distanceTo(current)>.1,'hand must carry the ruler into contact');
      return current;
    });
  };
  for(const reduced of [false,true]){
    const a=strike(stamp,reduced),b=strike(close,reduced);
    assert.ok(distance(a,b)>.1,'stamp and close need distinct ruler poses');
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,Mesh,MeshBasicMaterial,Vector3} from '../src/vendor/three.min.js';
import {gesture} from '../src/game/anticipation.js';
import {posePruner} from '../src/game/ebb/aurora-pruner.js';
import {robe,sleeve} from '../src/game/ebb/pruner-cloth.js';
import {crown} from '../src/game/ebb/pruner-botany.js';
import {replayTheater} from './ebb-theater-replay.mjs';
import {intersects,ray} from './spring-mesh-contact.mjs';

function actor(spring,e){
 const root=new Group(),nodes={},material=new MeshBasicMaterial();
 if(spring)material.defines={SPRING_PRUNER:1};
 for(const id of ['Body','Head','WingL','WingR','ArmL','ArmR']){
  const mesh=nodes[id]=new Mesh(undefined,material);
  mesh.name=id;
  root.add(mesh);
 }
 const node=id=>nodes[id];
 if(e)posePruner(e,root,node,gesture(e),e.age,e.walk*1.427,Math.min(1,e.speedNow/2.35),
  e.stagger?1:e.stun?.341:0,false);
 else posePruner({id:1,hp:1},root,node,{load:0,cast:0,release:0},0,0,0,0,true);
 root.updateMatrixWorld(true);
 return name=>root.getObjectByName(name)??root.getObjectByName('Pruner'+name);
}
const get=actor(true);

// Split surfaces by connected triangles, not hardcoded vertex ranges.
function shells(mesh){
 const {position:p,uv}=mesh.geometry.attributes,ids=mesh.geometry.index.array;
 const v=Array.from({length:p.count},(_,i)=>new Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld));
 const links=v.map((_,i)=>i),groups=new Map();
 function find(i){
  while(i!==links[i])i=links[i]=links[links[i]];
  return i;
 }
 for(let i=0;i<ids.length;i+=3)links[find(ids[i+1])]=links[find(ids[i+2])]=find(ids[i]);
 for(let i=0;i<ids.length;i+=3){
  const index=ids[i],key=find(index);
  const a=v[index],b=v[ids[i+1]],c=v[ids[i+2]];
  const e=b.clone().sub(a),f=c.clone().sub(a);
  assert.ok(e.clone().cross(f).lengthSq()>1e-25,mesh.name+' collapsed triangle '+i/3);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push({a,b,c,e,f,mesh,rough:uv.getX(index),lit:1-uv.getY(index),
   lo:a.clone().min(b).min(c),hi:a.clone().max(b).max(c)});
 }
 return [...groups.values()].sort((a,b)=>b.length-a.length);
}
const dir=new Vector3();

test('两层肩叶各自咬住肩带，边缘、蓑袖翻口与叶领不自穿',()=>{
 for(const side of ['L','R']){
  const [top,lining,strap]=shells(get('Wing'+side));
  assert.ok(intersects(top,strap)&&intersects(lining,strap),'shoulder attachment '+side);
  assert.ok(!intersects(top,lining),'shoulder overlap '+side);
  for(const panel of [top,lining])assert.ok(!intersects(panel,panel),'folded shoulder '+side);
 }
 for(const name of ['UpperL','BellL']){
  const [outer]=shells(get(name));
  assert.ok(!intersects(outer,outer),name+' lining');
 }
 const [body,left,right]=shells(get('Spine'));
 assert.ok(body.length>left.length&&left.length===right.length);
 assert.ok(!intersects(left,left)&&!intersects(right,right));
});

test('收杖、举杖和出手时，外袖避开钩杖的实际表面',()=>{
 const {old}=JSON.parse(readFileSync(new URL('./ebb-aurora87-fixture.json',import.meta.url),'utf8'));
 for(const [key,marks] of [['1-plant',[63]],['2-plant',[633,753,773]]]){
  const run=replayTheater(old[key]);
  for(let frame=1;frame<=marks.at(-1);frame++){
   run.step({});
   if(!marks.includes(frame))continue;
   const posed=actor(true,run.s.enemies[0]),staff=shells(posed('ArmR')).flat();
   for(const name of ['UpperR','BellR']){
    const [outer]=shells(posed(name));
    const lo=new Vector3(Infinity,Infinity,Infinity),hi=lo.clone().negate();
    for(const face of outer){lo.min(face.lo);hi.max(face.hi);}
    const near=staff.filter(({lo:a,hi:b})=>a.x<=hi.x&&b.x>=lo.x&&a.y<=hi.y&&b.y>=lo.y&&a.z<=hi.z&&b.z>=lo.z);
    assert.ok(!intersects(outer,near),key+' #'+frame+' '+name);
   }
  }
 }
});

function centre(mesh,feature){
 const {position:p,uv}=mesh.geometry.attributes,v=new Vector3(),point=new Vector3();
 let count=0;
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);
  if(feature(v,uv.getX(i),1-uv.getY(i))){point.add(v);count++;}
 }
 assert.ok(count>0);
 return point.divideScalar(count).applyMatrix4(mesh.matrixWorld);
}

test('立姿双眼和铜扣在正侧斜俯视线中都露在领、肩、袖与枝冠之前',t=>{
 const layers=['Head','Spine','Boughs','WingL','WingR','UpperL','UpperR','BellL','BellR'];
 const faces=layers.flatMap(name=>shells(get(name)).flat());
 let count=0;
 for(const side of [-1,1]){
  const head=get('Head'),wing=get(side>0?'WingR':'WingL');
  const eye=centre(head,(v,rough,lit)=>lit>.4&&side*v.x>0);
  const pin=centre(wing,(v,rough)=>Math.abs(rough-.31)<.001);
  for(const dx of [-.57,0,.57])for(const dy of [.72,1.18,1.48]){
   for(const origin of [eye,pin]){
    dir.set(dx,dy,1);
    let nearest,depth=-Infinity;
    for(const face of faces){
     const d=ray(origin,dir,face);
     if(d>depth){depth=d;nearest=face;}
    }
    const visible=origin===eye?nearest?.mesh===head&&nearest.lit>.39:
     nearest?.mesh===wing&&Math.abs(nearest.rough-.31)<.001;
    assert.ok(visible,[side,origin===eye?'eye':'pin',dx,dy,nearest?.mesh.name].join(' '));
    count++;
   }
  }
 }
 t.diagnostic(count+' projected landmarks');
});

test('春版保留肘腕内衬、枝冠花位和普通版',t=>{
 const old=actor(false),tree=crown(true);
 const width=g=>{
  const p=g.attributes.position;
  let lo=Infinity,hi=-Infinity;
  for(let i=0;i<p.count;i++){lo=Math.min(lo,p.getX(i));hi=Math.max(hi,p.getX(i));}
  return hi-lo;
 };
 for(const lower of [false,true]){
  const name=lower?'BellR':'UpperR',raw=sleeve(lower,true),g=get(name).geometry;
  assert.deepEqual(raw.index.array,g.index.array);
  assert.ok(width(g)>width(raw)*(lower?1.025:1.15));
  // The rolled hem also approaches the bone. Compare the full separate
  // lining and wrist band instead of selecting vertices by radius.
  const lining=geo=>[...new Set(shells(new Mesh(geo)).slice(1).flat().flatMap(({a,b,c})=>[a,b,c]))];
  const fixed=lining(raw);
  assert.ok(fixed.length>50);
  assert.deepEqual(lining(g),fixed);
  t.diagnostic(name+' '+width(raw).toFixed(4)+' → '+width(g).toFixed(4)+', '+fixed.length+' fixed contact vertices');
  assert.deepEqual(old(name).geometry.attributes.position.array,sleeve(lower,false).attributes.position.array);
 }
 assert.notDeepEqual(get('Spine').geometry.attributes.position.array,robe(true).attributes.position.array);
 assert.deepEqual(old('Spine').geometry.attributes.position.array,robe(false).attributes.position.array);
 for(const [name,source] of [['Boughs',tree.stock],['Magnolias',tree.petals]]){
  const fitted=get(name).geometry;
  for(const field of ['position','normal','uv'])assert.deepEqual(fitted.attributes[field].array,source.attributes[field].array);
 }
 assert.notDeepEqual(get('Boughs').geometry.attributes.color.array,tree.stock.attributes.color.array);
 assert.deepEqual(get('Magnolias').geometry.attributes.color.array,tree.petals.attributes.color.array);
 assert.equal(get('Magnolias').layers.mask,0);
});

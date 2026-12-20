import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,Mesh,BufferGeometry,ShaderMaterial,Vector3} from '../src/vendor/three.min.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {displayedNotice} from '../src/game/hud.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {islands} from '../src/game/ebb/delta.js';
import {deepTask} from '../src/game/ebb/passage.js';
import {touched} from '../src/game/ebb/paint.js';
import {rookRackIndices} from '../src/game/ebb/rook-ratchet.js';
import {rookGroundStroke,rackFoot,rookWarning} from '../src/game/ebb/rook-sight.js';
import {mountRack} from '../src/game/ebb/rook-rack-sight.js';
import {pawlLoad} from '../src/game/ebb/rook-bastion-drain.js';
import {rookTrip} from '../src/game/ebb/rook-bastion-guide.js';
import {rookBastionReplay} from './ebb-rook-bastion-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

const o=islands.Turret,root=process.env.EAVES_FIXTURE;
const old=n=>replayTheater(JSON.parse(readFileSync(root+'/'+n+'.json','utf8')));
function studio(){
 const group=new Group();group.position.set(o.x,0,o.y);
 const batch=()=>{
  const pts=[];
  return {
   facet(p){pts.push(...p);},
   bake(m){const q=new Mesh(new BufferGeometry(),m);q.userData.pts=pts;return q;},
  };
 };
 const light={material:()=>new ShaderMaterial({fragmentShader:'if(wick.w>.001){}'})};
 const render=mountRack(o,group,batch,light);
 return (s,calm=false)=>{
  render(s,calm);group.updateMatrixWorld(true);
  return group.children.filter(c=>c.visible);
 };
}
const advance=(j,n,q={})=>{for(let i=0;i<n;i++)j.step(q);};
const sorted=ms=>ms.map(m=>m.name).sort();
const teeth=k=>rookRackIndices(k).map(i=>'RookPawl'+i);

function proof(s,draw,vertical){
 const built=draw(s),z=s.fight.strokes[0],pad=s.p.r*.226;
 assert.equal(built.length,7);
 const boxes=built.map(m=>{
  assert.equal(m.layers.mask,1<<paintOnlyLayer);
  assert.ok(m.material.depthTest&&m.material.transparent);
  const pts=m.userData.pts.map(p=>new Vector3(...p).applyMatrix4(m.matrixWorld));
  assert.ok(pts.every(p=>p.y>.058));
  const u=pts.map(p=>vertical?p.z:p.x),v=pts.map(p=>vertical?p.x:p.z);
  return [Math.min(...u),Math.max(...u),Math.min(...v),Math.max(...v)];
 }).sort((a,b)=>a[0]-b[0]);
 for(const [i,[l,r,a,b]] of boxes.entries()){
  if(i)assert.ok(Math.abs(l-boxes[i-1][1]-.334596)<.0000001);
  const rank=s.fight.strokes.find(q=>q.verbStep===1+i%2);
  for(const [u,v,hit] of [[l+.0001,a+.0001,true],[l-.0001,a+.0001,false],
   [r-.0001,b-.0001,true],[r+.0001,b-.0001,false],[(l+r)/2,b+.0001,false]]){
   const p=vertical?{x:v,y:u}:{x:u,y:v};
   assert.equal(touched(rank,p,pad),hit,[i,u,v,z.a]);
  }
 }
}
function branch(j,x,y,n,read,frames,bite){
 const draw=studio(),s=j.s,ranks=s.fight.strokes.slice();
 const initial=checkpoint(s);
 proof(s,draw,!!y||frames===225);
 assert.deepEqual(checkpoint(s).state,initial.state);
 advance(j,n,{x,y});advance(j,read-n);
 assert.equal(rackFoot(s).bite,bite);
 assert.match(deepTask(s),[/脚心对缝/,/单纹/,/双纹/][bite]);
 const strokes=[];
 rookWarning({shape(p,c,line){if(line!=='#131212')strokes.push(p);}},s,q=>[q.x,q.y]);
 assert.deepEqual(strokes.map(p=>p.length),bite===2?[2,2]:bite?[2]:[4]);
 // The marker projects the player's real sole even when the garment
 // covers the tooth itself. Its centre has no lateral screen offset.
 const axis=frames===225?1:0,pts=strokes.flat();
 assert.ok(Math.abs(pts.reduce((sum,p)=>sum+p[axis],0)/pts.length-(axis?s.p.y:s.p.x))<1e-7);
 const hit=[];
 for(let i=read+1;i<=frames;i++){
  const hp=s.p.hp;j.step({});
  const visible=sorted(draw(s));
  if(s.p.hp<hp)hit.push(i);
  for(const z of ranks){
   if(z.hit||z.t>=z.life)assert.ok(teeth(z.verbStep).every(n=>!visible.includes(n)));
  }
 }
 assert.equal(hit.length,Number(!!bite));
 assert.deepEqual(ranks.map(z=>z.hit),[bite===1,bite===2]);
 assert.equal(s.p.hp,bite?66:80);
 assert.equal(rackFoot(s),null);assert.equal(draw(s).length,0);
 assert.doesNotMatch(deepTask(s),/脚心|单纹|双纹/);
 assert.ok(validCheckpoint(checkpoint(s)));
 return hit[0];
}
test('the live court has a 33.46 cm standing slot and a different impact on each side',()=>{
 const run=(x,n,k)=>branch(rookBastionReplay('rack1'),x,0,n,32,170,k);
 run(0,0,0);assert.ok(run(-1,16,1)<run(1,11,2));
 for(const y of [-1,1]){
  const j=rookBastionReplay('rack1');advance(j,48,{x:0,y});
  assert.equal(rackFoot(j.s),null);
  advance(j,122);assert.equal(j.s.p.hp,80);
 }
});
test('the old southbound rack keeps its vertical gap, both beat times and independent tells',{skip:!root},()=>{
 const run=(y,n,k)=>branch(old('167-rook-actual-arm'),0,y,n,97,225,k);
 run(0,0,0);assert.equal(run(-1,8,1),120);assert.equal(run(1,8,2),193);
});
test('ranks lift independently, remain steady with reduced motion and reset on a room change',()=>{
 const draw=studio(),j=rookBastionReplay('rack1'),s=j.s;
 advance(j,48);
 const live=draw(s).filter(m=>m.material.uniforms.struck.value);
 assert.deepEqual(sorted(live),teeth(1));
 const before=live[0].scale.y;
 advance(j,3);draw(s);assert.notEqual(live[0].scale.y,before);
 const fixed=draw(s,true).map(m=>m.scale.y);
 advance(j,4);assert.deepEqual(draw(s,true).map(m=>m.scale.y),fixed);
 const resumed=replayTheater(checkpoint(s));
 assert.deepEqual(sorted(draw(resumed.s)),sorted(draw(s)));
 advance(j,77);
 assert.deepEqual(sorted(draw(s)),teeth(2));
 assert.ok(draw(s).every(m=>m.material.uniforms.struck.value));
 for(const state of [rookBastionReplay('firstPad').s,rookBastionReplay('won').s]){
  assert.equal(draw(state).length,0);assert.equal(rackFoot(state),null);
 }
});
test('a spent rail vanishes before the second fires and old diagonal fights retain their canvas',{skip:!root},()=>{
 const draw=studio(),j=rookBastionReplay('wind'),s=j.s;
 assert.deepEqual(s.fight.strokes.map(z=>z.hit),[true,false]);
 assert.equal(draw(s).length,1);
 const r=draw(s)[0],z=s.fight.strokes[1];
 assert.ok(Math.abs(r.scale.x-(z.reach+s.p.r*.452))<.0000001);
 assert.equal(r.material.uniforms.struck.value,0);
 advance(j,49);assert.equal(draw(s)[0].material.uniforms.struck.value,1);
 const k=rookBastionReplay('rail');
 assert.match(deepTask(k.s),/横轨/);
 const toast=k.s.toast;
 assert.equal(toast.msg,o.rule);assert.equal(displayedNotice(k.s),null);assert.equal(k.s.toast,toast);
 const actual={msg:'第三声 · 逆轮收轨'};
 assert.equal(displayedNotice({...k.s,toast:actual}),actual);
 assert.equal(displayedNotice({...k.s,fight:null}),toast);
 advance(k,125);
 assert.match(deepTask(k.s),/交叉/);
 const rails=draw(k.s);assert.equal(rails.length,2);
 assert.notEqual(rails[0].material,rails[1].material);
 const before=old('117-base-Turret-field');
 assert.equal(displayedNotice({...before.s,toast}),toast);
 for(let n=0;n<215;n++){
  before.step({});
  assert.equal(draw(before.s).length,0);
  assert.equal(rookGroundStroke(before.s,z),false);
  assert.equal(rackFoot(before.s),null);
 }
 assert.ok(validCheckpoint(checkpoint(before.s)));
});
test('the low-bank rehearsal only moves underfoot and leaves westbound directions in charge',()=>{
 const j=rookBastionReplay('bend'),s=j.s;
 const account=structuredClone(s.tide.arc);
 let last=0;
 const visited=[];
 for(let n=1;n<=125;n++){
  j.step({x:1,y:0});
  const a=pawlLoad(s.p),b=pawlLoad(s.p,true);
  assert.ok(!a[0]||!a[1]);
  const k=b[0]?1:b[1]?2:0;
  if(k!==last){visited.push(k);last=k;}
  if(k){
   assert.match(deepTask(s),k===1?/单纹/:/双纹/);
   assert.match(rookTrip(s,'Bells').clue,/往西/);
   assert.doesNotMatch(rookTrip(s,'Gills').clue,/单纹|双纹/);
  }
  if(n===66||n===18||n===77)assert.deepEqual(a,[0,0]);
 }
 assert.deepEqual(visited,[1,0,2,0]);assert.deepEqual(s.tide.arc,account);
 assert.ok(validCheckpoint(checkpoint(s)));
});

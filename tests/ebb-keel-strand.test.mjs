import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {Vector3} from '../src/vendor/three.min.js';
import {areas,inside,clear,ahead,dist,lineDist} from '../src/game/land.js';
import {front} from '../src/game/contact.js';
import {guidance} from '../src/game/libretto.js';
import {keyhole,creeks,crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {deepSignal,letter} from '../src/game/ebb/passage.js';
import {gradePlan,gradeProfile} from '../src/game/ebb/graded-path.js';
import {routeMarker} from '../src/game/ebb/river-map.js';
import {haulWitness} from '../src/game/ebb/keel-haul.js';
import {strandFoot} from '../src/game/ebb/keel-strand-bed.js';
import {swatches} from '../src/game/ebb/keel-strand-paint.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {clearanceMesh} from './surface-clearance.mjs';
import {actorStage} from './ebb-actor-stage.mjs';
import {passage} from './ebb-pilot.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {keelStrandCheckpoint,keelStrandReplay,strandCounter} from './ebb-keel-strand-replay.mjs';

const {show,named,bounds}=await actorStage();
const room=areas.Keelbone,key=room.key;
const local={skip:!process.env.EAVES_FIXTURE};
const jAt=tag=>keelStrandReplay(tag);
const at=tag=>jAt(tag).s;
const toes=['CaseCrabLegR','CaseCrabLegL','KeelFootRFront','KeelFootLFront','KeelFootRBack','KeelFootLBack'];
const fortune=s=>[s.stats.coins,s.cash,s.stats.kills];
function scan(root){
 const mesh=clearanceMesh(),p=new Vector3();
 root.traverseVisible(o=>{
  if(!o.isMesh)return;
  const q=o.geometry.attributes.position,i=o.geometry.index;
  for(let j=0;j<(i?.count??q.count);j+=3)mesh.add([0,1,2].map(k=>
   p.fromBufferAttribute(q,i?i.getX(j+k):j+k).applyMatrix4(o.matrixWorld).toArray()));
 });
 return mesh;
}

// A shipped old Gills save already knows this beach. Clear its second
// wave, cross on foot, request the rematch, and come back in the same
// process. These probes also run without the private 236 archive.
function returnTrip(){
 const cp=JSON.parse(readFileSync(new URL('./ebb-shark-wake83-fixture.json',import.meta.url),'utf8')).entry;
 const states={};
 passage({fromCheckpoint:cp,collect:false,replay:['Keelbone'],inspect(s){
  const claw=s.enemies.find(e=>e.hp&&e.model==='CaseCrab'&&!e.gather);
  if(claw?.attack?.stage==='wind'&&claw.attack.left<.451&&(s.id==='Gills'||claw.attack.id==='clawHold'))
   states[s.id]??=checkpoint(s);
 },sideTrip({s,battle,roam}){
  battle('Gills');
  assert.ok(roadAllowed(s,crossings.KeelboneToGills));
  const bank=fortune(s);
  battle('Keelbone');states.bed=checkpoint(s);
  assert.deepEqual(fortune(s),bank);
  roam('Gills');assert.equal(s.id,'Gills');assert.deepEqual(fortune(s),bank);
 }});
 for(const k of ['Keelbone','Gills','bed'])assert.ok(validCheckpoint(states[k]),k);
 return states;
}
const trip=returnTrip();
const old=key=>replayTheater(trip[key]).s;

test('seven paint trials leave only the two old fractures and no elevated slats under a fighting foot',()=>{
 const s=old('bed');show(s);
 assert.equal(new Set(swatches).size,7);
 assert.ok(!named('WhaleFold'));
 assert.equal(named('StrandSlip').material.uniforms.printGain.value,0);
 const support=scan(named('KeelStrand'));
 assert.ok(bounds('StrandBow').top>4.6&&bounds('StrandBow').bottom<-1.1);
 assert.deepEqual(room.walls.map(w=>[w.x,w.y,w.r]),[[281,103,.811],[267,95,.811]]);
 for(let x=262;x<286;x+=.079)for(let y=87;y<111;y+=.081){
  if(!inside(room,{x,y},.015))continue;
  const h=support.heights(x,y);
  assert.ok(h.some(z=>Math.abs(z)<.009),'missing foot '+[x,y]);
  if(clear({x,y},.015,room.id))assert.ok(h.every(z=>z<.028),'false obstruction '+[x,y]);
 }
 for(const w of room.walls){
  const mesh=scan(named(w.x>room.x?'StrandRib7':'StrandRib1'));
  for(let i=0;i<61;i++){
   const a=2*Math.PI*i/61,p=ahead(w,a,w.r*.926),q=ahead(w,a,w.r+.008);
   assert.ok(mesh.heights(p.x,p.y).some(z=>z>.066),'missing fracture at '+[p.x,p.y]);
   assert.ok(mesh.heights(q.x,q.y).every(z=>z<.032),'foot caught on a chip at '+[q.x,q.y]);
   assert.equal(clear(p,.015,room.id),false);
  }
 }
});

test('north gap remains water, both graded edges and the west landing keep their full widths',()=>{
 show(old('bed'));
 const stand=scan(named('KeelStrand'));
 for(let x=259;x<282;x+=.081)for(let y=84.91;y<86.417;y+=.074)assert.deepEqual(stand.heights(x,y),[]);
 assert.equal(creeks.Keelbone.length,3);
 for(const {path} of creeks.Keelbone){
  const profile=gradePlan(path),[a,b]=path.points.map(([x,y])=>({x,y}));
  let n=0;
  for(let x=256;x<289;x+=.124)for(let y=87;y<116;y+=.129){
   const q=profile?gradeProfile(profile,x,y):{floor:0,edge:path.width/2-lineDist({x,y},a,b)};
   if(q.edge<.05)continue;
   n++;
   assert.ok(stand.heights(x,y).every(z=>z<q.floor+.052),path.slug+' intrusion '+[x,y]);
  }
  assert.ok(n>1400);
 }
});

test('pooled claws and lid follow the real rematch and restore the original Gills mesh, material and pose',()=>{
 const well=old('Gills'),rematch=old('Keelbone');
 assert.equal(rematch.fight.key,'encoreKeelbone');
 assert.equal(haulWitness(rematch),null);
 show(well);
 const body=named('CaseCrabBody'),arm=named('CaseCrabArmR');
 const original=[body.geometry,arm.geometry,named('CaseCrabLegR').geometry],material=body.material;
 const before=arm.matrixWorld.toArray(),positions=body.geometry.attributes.position.array.slice();
 const saved=structuredClone(rematch);
 const cast=reduce=>{
  show(rematch,reduce);
  assert.equal(body,named('CaseCrabBody'));assert.notEqual(body.geometry,original[0]);
  assert.ok(named('KeelLid').rotation.x>.211);
  assert.ok(named('KeelPincerR').rotation.x<-.24);
  assert.equal(named('KeelLid').material,material);
  assert.equal(named('KeelLid').layers.mask,body.layers.mask);
  assert.ok(!named('WhaleFold'));
  return named('KeelLid').matrixWorld.toArray();
 };
 const full=cast(false),still=cast(true);
 assert.notDeepEqual(still,full);
 show(well);
 for(const [i,mesh] of [body,arm,named('CaseCrabLegR')].entries())assert.equal(mesh.geometry,original[i]);
 assert.equal(body.material,material);
 assert.deepEqual(arm.matrixWorld.toArray(),before);
 assert.deepEqual(body.geometry.attributes.position.array,positions);
 assert.ok(!named('KeelLid')&&!named('KeelFootRBack')&&!named('KeelPincerL'));
 assert.deepEqual(cast(false),full);
 assert.deepEqual(rematch,saved);
});

test('frost at the southern landing covers the old vertical lip without raising any of the graded run',()=>{
 const s=old('bed');show(s);
 const ramp=scan(named('KeelboneToAirlock')),profile=gradePlan(crossings.KeelboneToAirlock);
 const [a,b]=room.edge.slice(1,3);
 let count=0;
 for(let t=0;t<=1;t+=.012){
  const x=a.x+t*(b.x-a.x),z=a.y+t*(b.y-a.y);
  const q=gradeProfile(profile,x,z);
  if(q.edge<.12)continue;
  count++;
  const height=Math.max(...ramp.heights(x,z));
  assert.ok(height>.011&&height<=q.floor+.024,'side gap or bump '+[x,z,height]);
 }
 assert.ok(count>50);
});

test('the flat 236 wolf save repairs only its bridge height and a normal approach triggers the two crews',local,()=>{
 const cp=keelStrandCheckpoint('flat');
 const s=at('flat'),p=cp.state.p;
 assert.equal(p.floor,0);assert.equal(s.id,'Muzzle');assert.ok(dist(s.p,p)<.001);
 assert.ok(Math.abs(s.p.floor-gradeProfile(gradePlan(crossings.MuzzleToKeelbone),p.x,p.y).floor)<.001);
 assert.deepEqual(fortune(s),fortune(cp.state));
 assert.ok(at('crest').p.floor>.67);assert.equal(at('join').p.floor,0);
 const here=at('threshold');
 assert.equal(here.id,'Keelbone');assert.ok(!here.fight&&keyhole(here,'WharfTrestle'));
 const first=at('first'),pair=at('pair');
 assert.deepEqual(first.enemies.map(e=>e.model),['CaseCrab','GlowShark']);
 assert.deepEqual(pair.enemies.map(e=>e.model),['Otter','CaseCrab','CaseCrab']);
 assert.equal(first.fight.key,key);assert.equal(first.fight.index,0);assert.equal(pair.fight.index,1);
 show(first);assert.ok(!named('WhaleFold'));assert.equal(named('StrandSlip').material.uniforms.strandFight.value,1);
 const won=at('won');
 assert.equal(won.tide.ledger[key],'won');assert.ok(!keyhole(won,'WharfTrestle'));
 assert.equal(won.p.hp,first.p.hp);assert.equal(won.stats.kills-first.stats.kills,5);
 assert.ok(validCheckpoint(cp));assert.equal(cp.state.p.floor,0);
});

test('one letter at the old west inlet, no silhouette on reload after reading, no payout for walking the banks',local,()=>{
 const s=at('paper');show(s);
 const income=fortune(at('won'));
 assert.equal(deepSignal(s)?.id,'letter');
 const q=letter(room.id);
 assert.ok(scan(named('WhaleFold')).heights(q.x,q.y).some(z=>z>.21));
 const taken=at('taken');show(taken,true,.49);
 assert.ok(!named('WhaleFold'));assert.ok(!deepSignal(taken));
 assert.equal(taken.tide.arc.readings.filter(id=>id===room.id).length,1);
 show(s);assert.ok(named('WhaleFold'));
 const gait={frost:'snow',gap:'snow',rib:'snow',west:'pine',wash:'wet',carry:'wet',clear:'pine'};
 for(const [tag,material] of Object.entries(gait)){
  const {p}=at(tag);
  assert.equal(strandFoot(p.x,p.y),material,tag);
 }
 for(const tag of ['paper','taken','wash','carry','stern','exit','thresholdBack','clear'])assert.deepEqual(fortune(at(tag)),income,tag);
});

test('the west direction marker lands on dark sand ahead of the south mouth and follows the real exit',local,()=>{
 const s=at('carry'),g=guidance(s);
 assert.equal(g.goal,'Gills');assert.equal(g.to,'Gills');
 assert.deepEqual([g.pos.x,g.pos.y],crossings.KeelboneToGills.points[0]);
 for(const [w,h,k] of [[1280,720,36],[390,844,28]]){
  const project=(q,z=0)=>({x:w/2+k*(q.x-s.p.x),y:h/2+k*((q.y-s.p.y)*.63-z)});
  const marker=routeMarker(s.p,g,project,{w,h,portrait:w<h},h-122),p=marker.q;
  assert.equal(strandFoot(p.x,p.y),'wet');
  assert.ok(clear(p,.49,s.id)&&lineDist(p,s.p,g.pos)<.001);
  assert.ok(p.x<s.p.x&&p.y<s.p.y&&dist(p,g.pos)<dist(s.p,g.pos));
 }
 const from=keelStrandCheckpoint('clear');
 passage({fromCheckpoint:from,collect:false,sideTrip({s,command}){
  for(const id of ['Airlock','Muzzle','Gills']){
   command('map');command('loc/'+id);command('accept');command('map');
   assert.equal(guidance(s)?.to,id);
  }
 }});
});

test('the real hinged lid follows its own delayed stroke through a stance break',local,()=>{
 const wind=at('claw-wind'),enemy=wind.enemies.find(e=>e.model==='CaseCrab');
 assert.equal(enemy.attack?.id,'clawHold');
 show(wind);
 const wide=named('KeelPincerR').rotation.x;
 assert.ok(wide<-.74&&named('KeelLid').rotation.x>.57);
 const j=jAt('delayed');
 const stroke=j.s.fight.strokes.find(z=>z.kind==='crate');
 const owner=j.s.enemies.find(e=>e.id===stroke.owner);
 assert.ok(owner.stagger>1&&!owner.attack&&stroke.t<stroke.wind&&!stroke.cut);
 show(j.s);
 const rise=named('KeelLid').rotation.x;
 assert.ok(rise>.91);
 show(j.s,true,.49);
 assert.ok(named('KeelLid').rotation.x>.34&&named('KeelLid').rotation.x<rise);
 for(let i=0;i<30;i++)j.step({});
 assert.ok(owner.stagger>0&&stroke.t>=stroke.wind);
 show(j.s);
 assert.ok(named('KeelLid').rotation.x<.162);
 show(wind);assert.equal(named('KeelPincerR').rotation.x,wide);
});

test('guarded front, clean back, shaken support and committed charge give different physical replies',local,()=>{
 const back=at('behind'),e=back.enemies.find(e=>e.model==='CaseCrab');
 assert.ok(!front(e,back.p)&&back.fx.some(f=>f.kind==='contact'&&f.target===e.id&&f.response==='edge'&&f.t<.021));
 show(back);assert.ok(named('KeelLid').rotation.x>.2);
 const hold=at('brace');show(hold);
 const brace=haulWitness(hold);
 assert.equal(brace.braces.length,2);assert.ok(brace.otter.attack.left>.71);
 const h=named('CaseCrabBody').scale.y;
 const glance=strandCounter('glance'),loose=strandCounter('loose'),late=strandCounter('late');
 assert.ok(front(glance.crab,glance.j.s.p));
 assert.ok(glance.j.s.fx.some(q=>q.response==='glance'&&q.target===glance.crab.id));
 assert.ok(haulWitness(glance.j.s));show(glance.j.s);
 assert.ok(named('CaseCrabBody').scale.y<h&&named('KeelLid').rotation.x===0);
 assert.equal(haulWitness(loose.j.s),null);
 assert.ok(haulWitness(late.j.s)?.otter.attack.left<=.235);
 assert.equal(late.crab.maxHp-late.crab.hp,loose.crab.maxHp-loose.crab.hp);
 assert.ok(loose.crab.hp<glance.crab.hp);
 show(loose.j.s);assert.ok(named('KeelLid').rotation.x>.19);
 const unhook=named('KeelPincerR').rotation.x;
 show(late.j.s);assert.ok(named('KeelPincerR').rotation.x<unhook-.22);
 assert.equal(keelStrandReplay('brace',108).s.p.hp,hold.p.hp-11);
 for(const x of [-1,1])assert.equal(keelStrandReplay('brace',108,{x,y:0}).s.p.hp,hold.p.hp);
});

test('six feet plant through the hold, alternate when crossing and settle on reduced motion',local,()=>{
 for(const tag of ['claw-wind','brace','glance','delayed','lid-live','lid-recover','sweep-live','sweep-recover']){
  show(at(tag));
  for(const toe of toes)assert.ok(Math.abs(bounds(toe).bottom-.018)<.001,tag+' '+toe);
 }
 const s=at('sidestep');
 show(s);const up=toes.filter(t=>bounds(t).bottom>.08);
 assert.ok(up.length>=2);
 show(s,true,.49);
 for(const toe of toes)assert.ok(Math.abs(bounds(toe).bottom-.018)<.001);
 show(s);assert.deepEqual(toes.filter(t=>bounds(t).bottom>.08),up);
});

test('after a real release, only the near claw keeps circling as its partner has to chase',local,()=>{
 const j=jAt('loose'),s=j.s;
 const crabs=s.enemies.filter(e=>e.model==='CaseCrab');
 const lean=e=>{
  const bodies=named('CaseCrabBody').parent.parent.getObjectsByProperty('name','CaseCrabBody');
  return bodies.find(q=>q.parent.visible&&Math.abs(q.parent.position.x-e.x)<.001).rotation.y;
 };
 show(s);assert.equal(crabs.length,2);
 const [left,right]=crabs;
 assert.ok(lean(left)*lean(right)<0);
 for(let i=0;i<46;i++)j.step({x:1,y:0});
 assert.ok(crabs.every(e=>!e.attack&&e.windCD>0&&e.speedNow>4.6));
 assert.ok(dist(left,s.p)<2.2&&dist(right,s.p)>5.72);
 show(s);assert.ok(Math.abs(lean(left))>.06);assert.ok(Math.abs(lean(right))<.001);
});

test('losing the opening encounter permits a retry and pays once on a renewed victory',local,()=>{
 const {bouts,j}=passage({fromCheckpoint:keelStrandCheckpoint('flat'),lose:'Keelbone',collect:false,
  sideTrip({battle}){battle('Keelbone');}});
 assert.deepEqual(bouts.map(b=>b.won),[false,true]);
 assert.equal(j.s.tide.ledger[key],'won');
 assert.deepEqual(fortune(j.s),fortune(at('won')));
 assert.ok(validCheckpoint(checkpoint(j.s)));
});

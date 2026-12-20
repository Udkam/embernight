import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../src/vendor/three.min.js';
import {clear,tideLand} from '../src/game/land.js';
import {byway} from '../src/game/tide/ground.js';
import {lots,within} from '../src/game/terrain.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {islands,crossings,roadAllowed,finished} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {winterCableRoute} from '../src/game/ebb/winter-cable.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {floeSpans} from '../src/game/ebb/floe-road.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {clearanceMesh} from './surface-clearance.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';
import {summitReplay as trip,summitTape} from './ebb-summit-replay.mjs';

const stage=await actorStage(),o=islands.Moraine;
const weir=crossings.BehindIceWeir,ridge=crossings.CrustToMoraine.winter;
const restore=s=>{const cp=checkpoint(s);assert.ok(validCheckpoint(cp));return replayTheater(cp);};
const near=(a,b,epsilon=.00001)=>assert.ok(Math.abs(a-b)<epsilon,a+' / '+b);

function triangles(name,visit){
 const m=stage.named(name);
 assert.ok(m,name);
 const p=m.geometry.attributes.position;
 assert.ok(!m.geometry.index&&p.count>9);
 for(let i=0;i<p.count;i+=3){
  const tri=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(p,i+k).applyMatrix4(m.matrixWorld).toArray());
  assert.ok(tri.every(p=>p.every(Number.isFinite)),name);
  visit(tri);
 }
}

test('the played climb survives a reload at the crest, a side excursion and the two original waves',t=>{
 const j=trip('bay');
 playArcade(j,summitTape('bay','high'));
 near(j.s.p.floor,1.47);
 const k=restore(j.s);
 for(const key of ['tent','ledge']){
  const {p}=trip(key).s;
  walkTheater(k,[[p.x,p.y],[j.s.p.x,j.s.p.y]],s=>{
   assert.ok(s.p.floor>1.404&&!s.fight&&!s.panel);
   near(s.p.floor,gradeProfile(ridge,s.p.x,s.p.y).floor);
  });
 }
 // The recorded combat uses the precise input origin at the summit.
 const intent=restore(j.s);
 playArcade(intent,summitTape('high','centre'));
 assert.ok(finished(intent.s,'Crust')&&finished(intent.s,o.id));
 assert.ok(!intent.s.fight&&!roadAllowed(intent.s,weir));
 const h=trip('high').s;
 stage.show(h);
 const skin=clearanceMesh();
 triangles('WindSaddle',skin.add);
 let points=0;
 for(let x=323;x<341;x+=.07)for(let y=39;y<63;y+=.07){
  const p=gradeProfile(ridge,x,y);
  if(p.edge<.377)continue;
  const top=Math.max(...skin.heights(x,y));
  assert.ok(top<=p.floor+.001&&top>p.floor-.037,[x,y,p.floor,top].join(','));
  points++;
 }
 assert.ok(points>32000);
 t.diagnostic(points+' supported positions checked against the baked high pass');
});

test('both jogs meet the surveyed landings without a hot seam and all four approaches can be taken back',t=>{
 let moves=0;
 for(const [key,reverse] of [['CrustToMoraine',true],['BiscuitToMoraine',true],['MoraineToSnowdrift',false],['MoraineToFloat',false]]){
  const way=crossings[key],path=reverse?way.points.toReversed():way.points;
  const j=trip('centre');
  if(key==='BiscuitToMoraine'||key==='MoraineToSnowdrift'){
   const clay=key==='BiscuitToMoraine',skin=clearanceMesh();
   stage.show(trip(clay?'clay':'ridge').s);
   triangles(clay?'ClayRunnerCut':'SnowTrough',skin.add);
   const [start,end]=floeSpans(way);
   for(let k=0;k<=23;k++){
    const v=way.width*(k/23-.5);
    const [x,,z]=start(1,v),[u,,a]=end(1,v);
    near(x,u);near(z,a);
    for(const [at,id] of [[start,way.street],[end,way.end]]){
     const [x,,y]=at(0,v);
     assert.ok(clear({x,y},.001,id)&&!clear({x,y},.215,id),key+' / '+id);
     for(const n of [.07,.444,.737,.995]){
      const [x,,z]=at(n,v*.997);
      near(Math.max(...skin.heights(x,z)),-.023,.00021);
     }
    }
   }
  }
  const inspect=s=>{
   assert.ok(!s.panel&&!s.fight);moves++;
   const q=way.winter&&gradeProfile(ridge,s.p.x,s.p.y);
   near(s.p.floor,q?.edge>.377?q.floor:0);
  };
  walkTheater(j,path,inspect);
  const k=restore(j.s);
  assert.equal(k.s.id,reverse?way.street:way.end);
  walkTheater(k,path.toReversed(),inspect);
  assert.equal(k.s.id,o.id);
  assert.ok(!roadAllowed(k.s,weir));
 }
 assert.ok(moves>2450);
 t.diagnostic(moves+' stick steps across outbound and restored return approaches');
});

test('the pass, lookout and tent leave the ordinary streets, closed cable and north clay yard unobstructed',t=>{
 let samples=0;
 const rooms=['Float','Biscuit','Crust','Moraine','Snowdrift'];
 for(const name of ['SaddleCleave','BirchLeanTo','CleftWall','BoulderHoles']){
  stage.show(trip(name==='CleftWall'||name==='BoulderHoles'?'centre':'high').s);
  triangles(name,([a,b,c])=>{
   for(let j=0;j<=9;j++)for(let k=0;k<=9-j;k++){
    const at=i=>(a[i]*(9-j-k)+b[i]*j+c[i]*k)/9;
    const h=at(1);if(h<.021)continue;
    const x=at(0),y=at(2),q={x,y};
    samples++;
    if(name==='BoulderHoles'){
     assert.ok(o.props.some(([u,v,r])=>Math.hypot(x-o.x-u,y-o.y-v)<=r+.001));
     continue;
    }
    const grade=gradeProfile(ridge,x,y);
    if(rooms.some(id=>clear(q,.01,id))||tideLand.road(q,.001)||byway(q,.001,true,0x7fffffff)||
     grade.edge>0&&h>grade.floor+.012||gradeProfile(weir.winter,x,y).edge>0||
     lots.some(l=>within(l,x,y,.003)))assert.fail(name+' crosses '+[x,y,h]);
    if(name!=='SaddleCleave')continue;
    // Project the visible crest backwards onto the standing plane.
    // The oblique wash-floor view only applies north of its south cutoff.
    for(const [phi,theta] of [[.766,0],[.941,0],[.701,0],[.674,0],[.614,-.141]]){
     const depth=h/Math.tan(phi),u=x-Math.sin(theta)*depth,v=y-Math.cos(theta)*depth;
     if(theta&&v>=29.7)continue;
     if(lots.some(l=>within(l,u,v,.377)))assert.fail('mountain covers foot at '+[u,v,phi]);
    }
   }
  });
 }
 assert.ok(samples>85000);
 t.diagnostic(samples+' interior samples of raised mountain surfaces');
});

test('the short birch mark and real cable have independent interactions that survive leaving the room',()=>{
 const page=trip('note'),p=page.s;
 const check=(s,sheet,rope)=>{
  stage.show(s,true,390/844);
  assert.equal(!!stage.named('BirchLeaf'),sheet);
  assert.equal(!!stage.named('HaulScour'),rope);
  assert.equal(!!stage.named('BehindIceWeirHaulCord'),rope);
  assert.equal(roadAllowed(s,weir),rope);
 };
 check(trip('start',110).s,false,false);
 assert.equal(deepSignal(p).id,'letter');
 check(p,true,false);
 page.press('interact');page.press('#0');
 const after=restore(p);
 assert.ok(after.s.tide.arc.readings.includes(o.id));
 check(after.s,false,false);
 const line=trip('rope');
 assert.equal(deepSignal(line.s).id,'winterWeir');
 check(line.s,true,false);
 line.press('interact');line.press('#0');
 const back=restore(line.s);
 check(back.s,true,true);
 assert.ok(!back.s.tide.arc.readings.includes(o.id));
 // The hanging line runs to a different, lower crossing. It is never
 // a new walkable bridge from the middle of this bank.
 const [x,,y]=winterCableRoute(weir.winter)[14];
 assert.ok(!tideLand.support({x,y},back.s.p.r,back.s.p));
 check(trip('centre').s,true,false);
});

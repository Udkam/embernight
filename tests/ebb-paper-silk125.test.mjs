import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {crossings,creeks,roadAllowed} from '../src/game/ebb/delta.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {legacyGradeFloor} from '../src/game/tide/ground.js';
import {move,direction,dist,local} from '../src/game/land.js';
import {buildBackstage} from '../src/game/ebb/backstage-set.js';
import {nightPassage} from '../src/game/ebb/night-passage.js';
import {clearanceMesh} from './surface-clearance.mjs';

const key='AlbumToWings',route=crossings[key],mesh=clearanceMesh();
buildBackstage(mesh,route);
const note=(name,d)=>{assert.ok(validCheckpoint(d));if(process.env.JOIN_PROOF)writeFileSync(resolve(process.env.JOIN_PROOF,name+'.json'),JSON.stringify(d));};
test('the paper and silk banks meet at one physically supported low seam while keeping old destinations',()=>{
 const p=passage({seed:214,order:[0,1],finish:false,collect:false,sideTrip({s,roam,walk}){
  roam('Album');note('125-Album-street',checkpoint(s));
  const lane=creeks.Album.find(q=>q.to==='Wings'&&q.path.slug===key);
  assert.ok(roadAllowed(s,lane.path)&&!route.gate);
  assert.match(nightPassage(s,'Wings').tag,/折廊/);
  for(const id of ['Wings','Album']){
   const from=id==='Wings'?'Album':'Wings';
   const pts=id==='Wings'?route.silk.points:route.silk.points.toReversed();
   let floor=0;
   for(const [x,y] of pts){
    walk({x,y},.135);
    floor=Math.min(floor,s.p.floor);
    if(s.p.floor<-.95){
      assert.ok(mesh.heights(s.p.x,s.p.y).some(h=>Math.abs(h-s.p.floor)<.08));
      if(s.id===from){
        note('125-'+from+'-slope',checkpoint(s));
        const flat=structuredClone(s);flat.p.floor=0;
        assert.ok(legacyGradeFloor(flat)<-.95);
        const d=checkpoint(flat);note('125-'+from+'-v0-height-fixture',d);
        const r=new Crossing(d.state.seed,d,{},{});r.resume();
        assert.ok(r.s.p.floor<-.95&&dist(r.s.p,flat.p)<.001);
      }
    }
   }
   walk(local(id,[0,0]),.36);
   assert.equal(s.id,id);assert.ok(floor< -1.01);assert.equal(s.p.floor,0);
   if(id==='Wings')note('125-Wings-street',checkpoint(s));
  }
 }});
 assert.ok(p.bouts.find(k=>k.id==='Album'&&k.won)&&p.bouts.find(k=>k.id==='Wings'&&k.won));
});

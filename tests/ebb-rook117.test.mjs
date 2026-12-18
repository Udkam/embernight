import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group} from '../src/vendor/three.min.js';
import {settleRookHub} from '../src/game/ebb/rook-set.js';
import {passage} from './ebb-pilot.mjs';
import {areas,clear,direction,dist} from '../src/game/land.js';
import {rookFrame,rookRoom} from '../src/game/ebb/rook-yard.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {telegraph} from '../src/game/opposition.js';

const option={seed:214,order:[4],finish:false,collect:false};
const far=[{x:-14.6,y:13.9},{x:13,y:15.9}];
const floor=(court,p)=>({x:court.x+p.x,y:court.y+p.y});

test('the playable turret gains two standing repair bays without stealing old lanes or changes to its numbers',()=>{
 const o=areas[rookRoom];
 for(const spot of far)assert.ok(clear(floor(o,spot),.39,rookRoom));
 assert.ok(!clear(floor(o,{x:-18.8,y:12}),.39,rookRoom));
 const j=passage({...option,stop:'Turret-start'}).j,s=j.s;
 const e=s.enemies[0];assert.equal(e.hp,1711);assert.equal(e.maxPoise,216);
 assert.ok(validCheckpoint(checkpoint(s)));
 const f=rookFrame(o,{x:o.x,y:o.y},e,16/9);
 let allowed=0,samples=0;
 for(let i=1;i<=122;i++)for(let j=10;j<=57;j++){
  const x=f.x+(i/128-.5)*f.w,y=f.z+((j/72-.5)*f.w*9/16-.69*Math.cos(f.phi))/Math.sin(f.phi);
  if(clear({x,y},.39,rookRoom))allowed++;
  samples++;
 }
 assert.ok(allowed/samples>.78&&allowed/samples<.98,{allowed,samples});
});
test('held walking enters the new stage edge and the fight can still legitimately finish',()=>{
 const v=passage({...option,stop:'Turret-start'}),j=v.j,s=j.s,o=areas[rookRoom],goal=floor(o,far[0]);
 const saved=checkpoint(s);assert.ok(validCheckpoint(saved));
 for(let i=0;i<890&&dist(s.p,goal)>1.33&&!s.death;i++){
  const a=direction(s.p,goal);j.step({x:Math.cos(a),y:Math.sin(a)});
 }
 assert.ok(s.p.y-o.y>12.94&&s.p.x-o.x< -12.1,JSON.stringify([s.p.x,s.p.y,s.p.hp]));
 assert.ok(validCheckpoint(checkpoint(s)));
 const w=passage({...option,stop:'Turret-won'});
 assert.ok(w.bouts.find(q=>q.id===rookRoom&&q.won));
 // Measure the real central asset's rotation, not an invented replacement.
 const glb=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const nodes=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12))).nodes;
 const set=nodes.find(n=>n.name==='BronzeHub');
 assert.ok(set.children.some(k=>nodes[k].name==='BronzeHubCog3'&&nodes[k].mesh!=null));
 const hub=new Group(),cog=new Group();hub.add(cog);
 settleRookHub(s,hub,cog,3,false);const running=cog.rotation.y;
 settleRookHub(s,hub,cog,9,false);assert.notEqual(cog.rotation.y,running);
 settleRookHub(s,hub,cog,3,true);const calm=cog.rotation.y;
 settleRookHub(s,hub,cog,9,true);assert.equal(cog.rotation.y,calm);
 const won=checkpoint(w.j.s);assert.ok(validCheckpoint(won));
 for(const finished of [w.j.s,won.state]){
  settleRookHub(finished,hub,cog,5,false);const parked=cog.rotation.y;
  assert.notEqual(parked,calm);
  settleRookHub(finished,hub,cog,37,false);assert.equal(cog.rotation.y,parked);
  settleRookHub(finished,hub,cog,52,true);assert.equal(cog.rotation.y,parked);
 }
});
test('a new Gear Rook commits a locked cardinal charge; an older ongoing fight keeps its actual diagonal',()=>{
 const {j}=passage({...option,stop:'Turret-start'}),s=j.s,e=s.enemies[0],o=areas[rookRoom];
 assert.equal(s.fight.rookRails,1);
 assert.ok(validCheckpoint(checkpoint(s)));
 for(const moving of [true,false]){
  const q=structuredClone(s),boss=q.enemies[0];
  if(!moving)delete q.fight.rookRails;
  Object.assign(q.p,{x:o.x-5.38,y:o.y+5.36});Object.assign(boss,{x:o.x+2.04,y:o.y-1.36});
  boss.a=Math.atan2(q.p.y-boss.y,q.p.x-boss.x);
  telegraph(q,boss,'turretMarch');
  const z=boss.attack;
  assert.equal(z.locked,moving);
  if(moving){assert.equal(z.a,Math.PI);assert.ok(z.reach>0);assert.ok(validCheckpoint(checkpoint(q)));
    z.a+=.18;assert.equal(validCheckpoint(checkpoint(q)),false,'an invalid new angle cannot leak in through reload');
  }else{assert.ok(Math.abs(Math.sin(z.a*2))>.2);assert.ok(validCheckpoint(checkpoint(q)));}
 }
});

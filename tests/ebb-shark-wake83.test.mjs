import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {touched} from '../src/game/ebb/paint.js';
import {sharkWakeUnlaid} from '../src/game/ebb/shark-wake.js';
import {ahead,dist,wrap} from '../src/game/land.js';

const save=JSON.parse(readFileSync(new URL('./ebb-shark-wake83-fixture.json',import.meta.url)));
function arrive(tag){
 const value=save[tag];assert.ok(validCheckpoint(value));
 const j=new Crossing(214,value,{},{});
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});
 assert.equal(j.s.id,'Gills');return j;
}
const shark=j=>j.s.enemies.find(q=>q.hp&&q.model==='GlowShark');
const wake=j=>j.s.fight.strokes.find(q=>q.kind==='foam'&&q.owner===shark(j).id);
function move(j,n,x=0,y=0){for(let k=0;k<n;k++)j.step({x,y});}

test('same natural Gills archive: only the water actually laid by the pre-lock turn can hit',()=>{
 const j=arrive('entry'),p=j.s.p;
 move(j,62);const track=wake(j),oldBearing=track.a;
 assert.equal(track.reach,0);assert.equal(track.veiled,track.life);
 move(j,42,1);const a=shark(j).attack;
 assert.ok(a.locked&&a.id==='finUp'&&Math.abs(wrap(a.a-oldBearing))>.22);
 assert.equal(track.reach,0);
 move(j,11);move(j,33,-1);move(j,41);
 assert.equal(track.veiled,0);
 assert.ok(track.reach>5&&track.reach<track.wakeCap);
 assert.equal(track.a,a.a);
 move(j,63);
 assert.equal(p.hp,115);assert.equal(track.hit,false);assert.equal(a.contact,false);
 assert.ok(track.t>=track.wind);
 assert.equal(touched(track,p,.087),false);
 assert.ok(touched({...track,a:oldBearing},p,.087),'the old wet strip should have run through this step');
 const live=checkpoint(j.s);
 assert.ok(validCheckpoint(live));
});
test('standing in the first route still takes the real dash and its delayed foam, with their original damage',()=>{
 const j=arrive('entry');
 move(j,214);assert.equal(j.s.p.hp,101);assert.equal(wake(j).hit,false);
 move(j,65);assert.equal(j.s.p.hp,88);assert.equal(wake(j).hit,true);
});
test('a real east-obelisk route produces a shorter committed strike and no foam beyond the leg that moved',()=>{
 const j=arrive('wall'),a=shark(j).attack,z=wake(j);
 assert.equal(a.id,'finUp');assert.ok(a.locked&&a.reach<1.7);
 assert.ok(z.wakeCap>a.reach+.18);
 move(j,65);
 assert.equal(z.veiled,0);
 assert.ok(z.reach>1.35&&z.reach<a.reach-.16,'hit-stop should leave only already travelled foam');
 move(j,20);
 assert.ok(Math.abs(z.reach-a.reach)<.001);
 const edge=ahead(z,z.a,z.reach);
 assert.ok(Math.abs(dist(z,edge)-a.reach)<.001);
 assert.ok(touched(z,ahead(edge,z.a,-.08),.087));
 assert.ok(!touched(z,ahead(edge,z.a,.23),.087));
});
test('undoing an unlaid attack retires its hidden preflight mark, but a mid-attack old archive stays valid',()=>{
 const j=arrive('entry');move(j,62);
 const owner=shark(j),wakeMark=wake(j);
 assert.equal(sharkWakeUnlaid(wakeMark,owner),true);
 assert.equal(wakeMark.cut,false);
 // This is an isolated state-machine edge, not claimed as a player replay.
 assert.equal(sharkWakeUnlaid(wakeMark,{...owner,attack:null}),true);
 assert.equal(wakeMark.cut,true);
 const old=arrive('legacy');assert.equal(wake(old).wakeCap,undefined);
 assert.ok(wake(old).reach>8&&validCheckpoint(checkpoint(old.s)));
});

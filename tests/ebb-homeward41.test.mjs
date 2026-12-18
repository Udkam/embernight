import test from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {sceneCaption,presentedCaption} from '../src/game/tide/curtain.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {mooringPose,cablePoint} from '../src/game/tide/mooring-cue.js';
import {openingTips} from '../src/game/bindings.js';
import {cargo} from '../src/game/tide/script.js';

function begin(settings={}){
 const j=new Crossing(214,null,settings);j.press('accept');
 assert.equal(j.s.cut.name,'kindle');return j;
}
const play=(j,n,controls={})=>{for(let a=0;a<n;a++)j.step(controls);};
function keep(j){
 const {p,id,tide:t}=j.s;
 return [id,p.x,p.y,p.a,p.hp,p.focus,p.flasks,t.route,t.letter,t.ledger];
}
test('optional visual film captions preserve mechanics, speech text, skips, and the next ordinary action',()=>{
 const written=[];
 const settings=new Crossing(214,null,{}, {options:o=>written.push({...o})});
 settings.press('#2');assert.equal(settings.s.panel.type,'options');
 const index=settings.s.panel.items.findIndex(q=>q.key==='filmCaptions');
 settings.press('#'+index);assert.equal(settings.settings.filmCaptions,false);
 assert.equal(written.at(-1).filmCaptions,false);
 assert.equal(settings.settings.sound,82);
 const withAudio=begin(),captionsOff=begin({filmCaptions:false});
 play(withAudio,499);play(captionsOff,499);
 const [line,speech]=sceneCaption(withAudio.s);
 assert.ok(line&&speech);
 assert.deepEqual(presentedCaption(withAudio.s,withAudio.settings),[line,speech]);
 assert.deepEqual(presentedCaption(captionsOff.s,captionsOff.settings),['','']);
 assert.deepEqual(sceneCaption(captionsOff.s),[line,speech]);
 const saved=checkpoint(captionsOff.s);
 assert.equal(saved.state.filmCaptions,undefined);assert.ok(validCheckpoint(saved));
 const arrived=new Crossing(214,saved,{});arrived.resume();
 assert.deepEqual(keep(arrived),keep(captionsOff));
 play(withAudio,1132);
 captionsOff.press('pause');arrived.press('pause');
 assert.deepEqual(keep(withAudio),keep(captionsOff));
 assert.deepEqual(keep(withAudio),keep(arrived));
 assert.equal(openingTips(captionsOff.s,0).length,1);
 assert.equal(openingTips(captionsOff.s,2).length,1);
 assert.match(openingTips(captionsOff.s,2)[0].text,/左侧/);
 play(captionsOff,118,{x:1});play(captionsOff,45,{y:-1});
 assert.equal(openingTips(captionsOff.s,0),null);
 assert.ok(Math.hypot(captionsOff.s.p.x-cargo.x,captionsOff.s.p.y-cargo.y)<2.59);
 captionsOff.press('interact');assert.equal(captionsOff.s.panel.title,'半枚印');
 assert.equal(captionsOff.s.tide.letter,true);
});
test('the same cable tightens between marked objects, then gives way only as the first bridge state advances',()=>{
 const j=begin(),first=mooringPose(j.s);
 assert.equal(first.release,0);assert.equal(first.strain,0);
 play(j,426);
 const second=mooringPose(j.s);
 assert.ok(second.strain>first.strain&&second.release===0);
 const a={x:-4.1,y:0,z:33.4},b={x:-2.7,y:.88,z:36.1};
 for (const stiff of [0,.3,1]){
  assert.deepEqual(cablePoint(a,b,0,stiff),a);
  const end=cablePoint(a,b,1,stiff);
  assert.ok(Math.hypot(end.x-b.x,end.y-b.y,end.z-b.z)<1e-12);
 }
 assert.ok(cablePoint(a,b,.5,1).y>cablePoint(a,b,.5,0).y+.15);
 play(j,208);assert.equal(mooringPose(j.s),null);
 const s={run:true,tide:{chronicle:{v:1,modern:true},route:'turn',turns:1,turn:70}};
 assert.equal(mooringPose(s).release,0);
 s.tide.turn=186;assert.ok(mooringPose(s).release>.5);
 s.tide.turn=239;assert.equal(mooringPose(s),null);
 s.tide.route=null;s.tide.chronicle.modern=false;assert.equal(mooringPose(s),null);
});

test('after the first film, the immediate durable checkpoint and the live landing teach the same first action',()=>{
 for(const finish of ['natural','skip','mid-film reload']){
  const saved=[];
  let j=new Crossing(214,null,{}, {save:q=>saved.push(q)});
  j.press('accept');
  if(finish==='mid-film reload'){
   play(j,583);
   const mid=checkpoint(j.s);
   assert.ok(mid.state.cut&&validCheckpoint(mid));
   j=new Crossing(214,mid,{}, {save:q=>saved.push(q)});
   j.resume();
   assert.equal(j.s.cut.index,mid.state.cut.index);
  }
  if(finish==='skip')j.press('skip');else play(j,1442);
  const q=saved.at(-1);
  assert.ok(validCheckpoint(q)&&!q.state.cut,finish);
  const other=new Crossing(214,q,{},{});other.resume();
  assert.deepEqual(keep(other),keep(j));
  assert.equal(q.state.toast?.tip,'shore',finish);
  for(const device of [0,1,2])
   assert.deepEqual(openingTips(other.s,device)?.map(c=>c.icon),['arrow'],finish);
  assert.equal(q.state.tide.letter,false);
  play(other,118,{x:1});play(other,45,{y:-1});
  assert.equal(openingTips(other.s,0),null);
  other.press('interact');
  assert.equal(other.s.panel?.title,'半枚印');
  assert.ok(other.s.tide.letter);
 }
});

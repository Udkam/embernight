import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {ribbons,heart,islands,names,creeks,keyhole,finished} from '../src/game/ebb/delta.js';
import {envelopes,bells,invite,validDelivery,delivered} from '../src/game/ebb/postmark.js';
import {atlasFrame} from '../src/game/ebb/projection.js';
import {deepGuide,deepSignal,letter} from '../src/game/ebb/passage.js';
import {nearestSafe} from '../src/game/land.js';
import {touched} from '../src/game/ebb/paint.js';
import {passage} from './ebb-pilot.mjs';
import {validCheckpoint,checkpoint} from '../src/game/tide/record.js';

function click(j,key){
  const index=j.s.panel?.items.findIndex(row=>row.key===key&&!row.disabled);
  assert.ok(index>=0,'missing '+key+' at '+j.s.id);
  j.press('#'+index);
}
function resume(v,at){
  const q=v.images.find(row=>row[0]===at)?.[1];
  assert.ok(validCheckpoint(q),at);
  const j=new Crossing(214,q,{},{});j.resume();return j;
}
function replay(j,tape){
  for(const step of tape){
    if(typeof step==='string'){j.press(step);continue;}
    const [n,x,y,bits]=step;
    for(let i=0;i<n;i++)j.step({x,y,light:!!(bits&1),heavy:!!(bits&2),guard:!!(bits&4)});
    j.s.notes.length=0;
  }
}
const snap=['Landscape-recognition','Posthouse-sent','Judges-lantern','answer','firstBowl','bowl2','endDeep','marketReturn'];
for(const side of [1,0])test('six correctly addressed letters unlock the family meal; handedness '+side,()=>{
  let lit=0,frames=0;
  const v=passage({above:true,back:true,rim:true,send:side,ending:'home',snap,
    inspect(s){
      const b=s.fight,v=b.verse,q=v?.crane;
      if(!q)return;
      frames++;
      const age=q.beat-v.age;
      for(const z of b.strokes)if(!z.cut&&!z.hit&&z.power&&z.wind-z.t<=age+.115&&z.life>z.t+age){
        const at={...z,t:Math.max(z.wind,z.t+age)};
        assert.equal(touched(at,q,.094),false,z.kind+' at '+s.id);
      }
      lit+=Math.abs(age)<.005?1:0;
    }});
  assert.ok(frames>60&&lit>0,'lantern must be an actual active frame, not just a text prompt');
  const a=v.j.s.tide.arc;
  assert.equal(a.readings.length,48);
  assert.deepEqual(envelopes(a),[1,1,1,1,1,1]);
  assert.equal(a.home,side===1?1:-1);
  assert.equal(a.epilogue,'home');
  assert.equal(v.j.s.id,'Haven');
  const greeting=resume(v,'Landscape-recognition');
  assert.equal(greeting.s.panel.leaf.scene,'recognition');
  assert.equal(greeting.s.tide.arc.narration,'Landscape');
  click(greeting,'mail/close');
  assert.equal(greeting.s.tide.arc.narration,null);
  assert.equal(greeting.s.panel,null);
  const first=resume(v,'Posthouse-sent');
  assert.equal(invite(first.s),false);
  assert.equal(envelopes(first.s.tide.arc)[side],1);
  assert.equal(Object.keys(first.s.tide.arc.posts).length,1);
  if(side===1){
    const litScene=resume(v,'Judges-lantern');
    assert.ok(litScene.s.fight.verse.crane);
    click(litScene,'wake');
    for(let i=0;i<300;i++)litScene.step({});
    assert.ok(validCheckpoint(checkpoint(litScene.s)));
  }
  const start=resume(v,'answer');
  assert.ok(invite(start.s));click(start,'mail/home');
  assert.equal(start.s.id,heart);
  assert.equal(bells(start.s)[1].n,side?1:5);
  const partial=resume(v,'bowl2');
  assert.equal(partial.s.tide.arc.chorus,3);
  assert.equal(bells(partial.s).filter(q=>q.done).length,3);
  replay(partial,v.tape.slice(v.marks.bowl2,v.marks.marketReturn));
  assert.equal(partial.s.id,'Haven');
  assert.equal(partial.s.tide.arc.epilogue,'home');
  assert.equal(partial.s.tide.arc.home,a.home);
  assert.ok(validCheckpoint(checkpoint(partial.s)));
  const again=resume(v,'marketReturn');
  // The ferry puts the player on the carpet, not on top of the soup stall.
  replay(again,[[33,0,-1,0]]);
  again.press('interact');click(again,'mail/archive');click(again,'mail/page/48');
  assert.equal(again.s.panel.leaf.id,a.readings[0]);
  click(again,'mail/index');click(again,'mail/address/'+ribbons[0].id);
  click(again,'mail/send/'+ribbons[0].id+'/'+(1-side));
  const changed=again.s.tide.arc;
  assert.equal(envelopes(changed)[side],0);assert.equal(envelopes(changed)[1-side],2);
  assert.equal(invite(again.s),false);
  assert.deepEqual(changed.decisions,a.decisions);
  assert.equal(changed.epilogue,'home');assert.equal(changed.home,a.home);
  assert.ok(validCheckpoint(checkpoint(again.s)));
  const bad=structuredClone(again.s);
  bad.tide.arc.chorus=4;assert.equal(validDelivery(bad),false);
  bad.tide.arc.chorus=null;bad.tide.arc.posts[ribbons[2].id]=2;
  assert.equal(validDelivery(bad),false);
});
test('pre-mail 06 saves preserve all 48 letters, never claim delivery for the player',()=>{
  const images=JSON.parse(readFileSync(new URL('./ebb-06-watch.json',import.meta.url)));
  assert.equal(images.length,4);
  const before=structuredClone(images);
  for(const [name,data] of images){
    const j=resume({images},name),a=j.s.tide.arc;
    assert.deepEqual(a.posts,{});
    assert.equal(invite(j.s),false);
    assert.equal(a.chorus,null);
    assert.deepEqual(a.readings,data.state.tide.arc.readings);
    if(name==='marketReturn'){
      replay(j,[[33,0,-1,0]]);j.press('interact');click(j,'mail/archive');
      assert.equal(j.s.panel.leaf.id,a.readings[47]);
      click(j,'mail/index');click(j,'mail/address/'+ribbons[0].id);
      click(j,'mail/send/'+ribbons[0].id+'/0');
      assert.deepEqual(envelopes(a),[1,0,0,0,0,0]);
    }else if(name==='answer'){
      assert.equal(j.s.panel.items.some(q=>q.key==='mail/home'&&!q.disabled),false);
      click(j,'vow/answer');assert.equal(a.epilogue,'answer');
    }else{
      click(j,'wake');const before=j.s.fight.timer;
      const delay=j.s.countdown;for(let i=0;i<delay+72;i++)j.step({});
      assert.ok(j.s.fight.timer>before);
    }
    assert.ok(validCheckpoint(checkpoint(j.s)));
  }
  assert.deepEqual(images,before);
});
test('no selected district or local neighbour is clipped even by a narrow map',()=>{
  for(const id of names)for(const [w,h] of [[846,603],[471,329],[275,370]])for(const near of [false,true]){
    const room=islands[id],m=atlasFrame(room,w,h,near);
    for(const point of [room,...m.group]){
      const [x,y]=m.place(point);
      assert.ok(x>0&&y>0&&x<w&&y<h,id+' '+near+' '+point.id+' '+x+','+y);
    }
  }
});

test('courier routing from a genuine back entrance opens either side and does not lose the intended letter',{skip:!process.env.EAVES_FIXTURE},()=>{
 const old=JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/143-archive-middle-0.json','utf8').replace(/^\uFEFF/,''));
 assert.ok(validCheckpoint(old));
 for(const lane of ['Eaves','Cutcloud'])passage({fromCheckpoint:old,collect:false,counterplay:true,
  sideTrip({s,j,battle,roam,walk,command}){
   const edge=id=>{
    const from=s.id,{path}=creeks[from].find(q=>q.to===id);
    for(const [i,[x,y]] of path.points.entries())walk(i===0||i===path.points.length-1?nearestSafe(i?id:from,{x,y},.59):{x,y},.45);
    walk(islands[id],1.64);assert.equal(s.id,id);
   };
   roam('KiteYard');battle('KiteYard');
   assert.ok(finished(s,'KiteYard')&&!finished(s,'Eaves')&&!finished(s,'Cutcloud'));
   walk(islands.KiteYard,.94);command('interact');click(j,'mail/seek/airmail');
   assert.equal(s.pin,'Posthouse');assert.equal(deepGuide(s).goal,'Eaves');
   if(lane==='Cutcloud'){
    edge('Posthouse');walk(islands.Posthouse,1.20);command('interact');
    assert.ok(!s.fight&&!s.cut&&keyhole(s,'Posthouse'));
    assert.equal(s.pin,'Posthouse');assert.equal(deepGuide(s).goal,'Cutcloud');
   }
   edge(lane);battle(lane);assert.ok(finished(s,lane)&&!keyhole(s,'Posthouse'));
   assert.equal(deepGuide(s).goal,'Posthouse');
   if(lane==='Eaves')edge('KiteYard');edge('Posthouse');battle('Posthouse');
   walk(letter('Posthouse'),.49);assert.equal(deepSignal(s)?.id,'letter');command('interact');
   const a=s.tide.arc,previous=s.cash,side=lane==='Eaves'?0:1;
   assert.equal(a.posts.airmail,undefined);
   click(j,'mail/address/airmail');click(j,'mail/send/airmail/'+side);
   assert.equal(delivered(a,side),1);assert.equal(delivered(a,1-side),0);
   click(j,'resume');edge('KiteYard');
   walk(islands.KiteYard,.94);command('interact');click(j,'mail/address/airmail');
   click(j,'mail/send/airmail/'+(1-side));
   assert.equal(delivered(a,side),0);assert.equal(delivered(a,1-side),1);
   assert.equal(s.cash,previous);assert.ok(validCheckpoint(checkpoint(s)));
  }});
});

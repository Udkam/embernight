import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {passage} from './ebb-pilot.mjs';
import {creeks,finished,islands} from '../src/game/ebb/delta.js';
import {deepSignal,deepTask,letter} from '../src/game/ebb/passage.js';
import {seedBoard} from '../src/game/ebb/seedhouse.js';
import {petalSeat} from '../src/game/ebb/petal-workbench.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

const road=(from,to)=>[creeks[from].find(q=>q.to===to)];

test('the rain road tells the whole story without the workshop, even across a save at the victory letter',()=>{
 const start=passage({seed:214,order:[0],slots:[0,1,2,3],finish:false,collect:false,stop:'Registry-done'});
 const trip=passage({fromCheckpoint:checkpoint(start.j.s),collect:false,lose:'Aurora',stop:'Aurora-recognition',
  sideTrip({s,roam,walk,command,wait,menu,battle}){
   roam('Dewfall',road('Registry','Dewfall'));
   assert.ok(finished(s,'Dewfall')&&!s.seen.Mayfly&&!s.seen.Petals);
   roam('Aurora',road('Dewfall','Aurora'));
   assert.match(s.toast.msg,/枝上无花.*倒影/);
   walk(islands.Aurora,1.16);wait(75);command('interact');
   assert.equal(s.panel.title,'映花庭');
   assert.match(s.panel.text,/阿釜.*折枝人.*孩子们怎么回家/);
   assert.match(s.panel.items.find(q=>q.key==='contest').text,/两瓣.*水珠/);
   menu('resume');
   assert.ok(!s.fight&&!finished(s,'Aurora'));
   battle('Aurora');
  }});
 const s=trip.j.s;
 assert.deepEqual(trip.bouts.filter(q=>q.id==='Aurora').map(q=>q.won),[false,true]);
 assert.ok(finished(s,'Aurora')&&!finished(s,'Petals'));
 assert.equal(s.panel.leaf.scene,'recognition');
 assert.match(s.panel.text,/碗里开了一朵.*水底那朵还亮着/);
 const saved=checkpoint(s);
 assert.ok(validCheckpoint(saved));
 const returned=passage({fromCheckpoint:saved,sideTrip({s:back,walk,command,wait,menu,roam}){
  assert.equal(back.panel.text,s.panel.text);
  menu('mail/close');wait(75);
  walk(letter('Aurora'),.51);command('interact');
  assert.match(back.panel.text,/每年只留七粒种子.*第七格/);
  assert.ok(back.panel.items.some(q=>q.key==='mail/seek/seedbed'));
  assert.ok(!back.panel.items.some(q=>q.key==='mail/address/seedbed'));
  menu('resume');wait(25);
  walk(islands.Aurora,1.12);command('interact');
  assert.match(back.panel.text,/先别动.*倒影/);
  menu('resume');roam('Dewfall',road('Aurora','Dewfall'));
  assert.equal(back.tide.arc.narration,null);
  assert.ok(!finished(back,'Petals'));
 }});
 assert.ok(validCheckpoint(checkpoint(returned.j.s)));
});

test('the high path explains the boon and lets the player send a reflection to the child',()=>{
 const old=JSON.parse(readFileSync(new URL('./ebb-petals88-fixture.json',import.meta.url),'utf8'));
 const trip=passage({fromCheckpoint:old.last,collect:false,
  sideTrip({s,wait,menu,command,roam,walk,battle}){
   command('interact');wait(Math.ceil(petalSeat*120)+4);
   assert.match(s.panel.text,/露珠.*写「回」/);
   assert.match(s.panel.items.find(q=>q.key==='resume').text,/花心.*水珠.*换脚/);
   menu('resume');wait(20);
   const [way]=road('Petals','Aurora');
   const [start,bend,end]=way.path.points;
   const stepTo=([x,y])=>walk({x,y},.39);
   stepTo(start);stepTo(bend);
   assert.match(deepTask(s),/通映花庭/);
   walk(seedBoard,.39);
   assert.equal(deepSignal(s).id,'seedhouseNote');
   const before=[s.cash,s.tide.arc.workshops.length];
   command('interact');
   assert.match(s.panel.text,/每年留七粒种子.*水珠.*芽眼/);
   menu('resume');wait(25);
   assert.deepEqual([s.cash,s.tide.arc.workshops.length],before);
   stepTo(bend);stepTo(end);walk(islands.Aurora,1.676);
   assert.equal(s.id,'Aurora');
   battle('Aurora');
   walk(letter('Aurora'),.51);command('interact');
   menu('mail/address/seedbed');
   assert.match(s.panel.items.find(q=>q.key==='mail/send/seedbed/1').title,/一碗花影/);
   menu('mail/send/seedbed/1');
   assert.match(s.panel.text,/真的没摘.*阿釜.*又开了/);
   menu('resume');wait(25);roam('Petals',road('Aurora','Petals'));
   assert.equal(s.tide.arc.posts.seedbed,1);
  }});
 assert.ok(validCheckpoint(checkpoint(trip.j.s)));
});

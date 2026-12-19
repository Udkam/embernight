import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {deepGuide,deepSignal,deepTask,letter} from '../src/game/ebb/passage.js';
import {journeyGoal,marginNote} from '../src/game/ebb/pursuit.js';
import {nightPassage} from '../src/game/ebb/night-passage.js';
import {routeStatus} from '../src/game/ebb/spurs.js';
import {ferrySlip} from '../src/game/ebb/ferry.js';
import {heart,islands,keyhole,finished,cache,crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {dist,tideLand} from '../src/game/land.js';
import {serviceHandle,serviceSlug} from '../src/game/ebb/machine-cut.js';
import {clockBackchannel} from '../src/game/ebb/clock-backchannel.js';
import {fireAwning,gongWagon,processionWay} from '../src/game/ebb/lantern-arcade-way.js';
import {gradePlan} from '../src/game/ebb/graded-path.js';
import {reversePoint,reverseMarks,reverseFrame} from '../src/game/ebb/pendula-rite.js';
import {canPost} from '../src/game/ebb/postmark.js';
import {pilotLine} from '../src/game/ebb/skiff.js';

const root=process.env.EAVES_FIXTURE;
const old=name=>resolve(root,name+'.json');
const needs=(...names)=>({skip:!root||names.some(n=>!existsSync(old(n)))});
const load=name=>JSON.parse(readFileSync(old(name),'utf8'));
function pin(command,to){
  command('map');command('loc/'+to);command('accept');command('map');
}
// Use the visible pilot's leading point on every tick. No routeTo or
// checkpoint edits may get the player around a bad first waypoint.
function follow({s,wait},arrived,limit=2200){
  const seen=new Set([s.id]);
  for(let i=0;i<limit;i++){
    if(arrived())return [...seen];
    assert.ok(!s.fight&&!s.panel,'unexpected stop in '+s.id);
    const q=deepGuide(s)?.pos;
    assert.ok(q&&dist(q,s.p)>.001,'no next step in '+s.id);
    const d=dist(s.p,q);
    wait(1,{x:(q.x-s.p.x)/d,y:(q.y-s.p.y)/d});
    seen.add(s.id);
  }
  assert.fail('pilot stalled in '+s.id+' at '+JSON.stringify([s.p.x,s.p.y,s.p.floor]));
}
function enter({s,walk},slug,count){
  const way=crossings[slug],points=gradePlan(way)?.points||way.points;
  assert.ok(roadAllowed(s,way));
  assert.ok(s.id===way.street||s.id===way.end);
  // The flat threshold is asymmetric. Stop at the same surveyed point
  // from both sides, not the same number of steps from each bank.
  const steps=s.id===way.street?points.slice(0,count):points.slice(count-1).reverse();
  for(const [x,y] of steps)walk({x,y},.25);
}
function supported(s,slug){
  const g=deepGuide(s);
  assert.equal(g.road,slug);
  assert.equal(deepTask(s),g.clue);
  let foot=s.p;
  for(const p of g.line){
    const v={x:p.x,y:p.y};
    assert.ok(tideLand.support(v,s.p.r,foot),slug+' unsupported step '+JSON.stringify(p));
    assert.ok(Math.abs(v.floor-p.floor)<.082,slug+' floats over its ramp');
    foot={...s.p,...v};
  }
  return g;
}

test('a chartered player returning to the hub is led to the actual slip and can still choose to walk',()=>{
  passage({seed:214,route:'reply',routeChoice:'letters',firstFerry:4,order:[],collect:false,finish:false,
    sideTrip({s,walk,command,roam,menu,wait}){
      assert.equal(s.id,heart);
      const berth=ferrySlip('Pendula').berth,g=deepGuide(s);
      assert.equal(g.goal,'Pendula');
      assert.equal(dist(g.line.at(-1),berth),0);
      follow({s,wait},()=>deepSignal(s)?.id==='ferry',320);
      assert.equal(deepSignal(s).id,'ferry');
      assert.equal(deepGuide(s),null);
      pin(command,'Catch');
      assert.equal(deepGuide(s).goal,'Catch');
      assert.equal(s.id,heart);
      roam('Catch');
      assert.ok(finished(s,'Catch'));
      assert.equal(routeStatus(s).via,undefined);
      assert.doesNotMatch(routeStatus(s).clue,/首桥/);
      assert.match(routeStatus(s).clue,/配重塘/);
      walk(letter(s.id),.45);command('interact');menu('resume');
      assert.match(deepTask(s),/摆渡渠/);
      assert.equal(deepGuide(s).to,'Counter');
      assert.ok(!cache(s,4)&&validCheckpoint(checkpoint(s)));
    }});
});

test('after the reverse wheel the same nearby key is named in the itinerary, objective, pilot and locked door',
  needs('71-awarded'),()=>{
  passage({fromCheckpoint:load('71-awarded'),collect:false,sideTrip({s,roam,command,walk,menu,battle,wait}){
    assert.ok(cache(s,4)&&!finished(s,'Catch')&&!finished(s,'Counter')&&!finished(s,'Winder'));
    assert.match(marginNote(s,'Turret'),/任选/);
    assert.match(marginNote(s,'Bells'),/可先到场/);
    assert.equal(journeyGoal(s).id,'Counter');
    assert.match(deepTask(s),/配重塘/);
    assert.equal(deepGuide(s).goal,'Counter');
    command('interact');
    assert.match(s.toast.msg,/配重塘/);
    roam('Bells');walk(islands.Bells,1);
    assert.equal(deepSignal(s).id,'challenge');
    command('interact');
    assert.equal(s.toast.msg,'先取转轮堡的钥');
    assert.ok(!s.fight&&!s.panel);
    assert.equal(s.pin,'Counter');
    assert.equal(deepGuide(s).to,'Pendula');
    battle('Counter');walk(letter(s.id),.45);command('interact');menu('resume');
    assert.ok(!keyhole(s,'Turret')&&keyhole(s,'Bells'));
    assert.match(marginNote(s,'Turret'),/可到场心/);
    assert.match(marginNote(s,'Bells'),/走城车/);
    assert.equal(deepGuide(s).goal,'Turret');
    assert.equal(deepGuide(s).to,'Pendula');
    assert.deepEqual(nightPassage(s,'Turret').path.map(v=>v.to),['Pendula','Turret']);
    assert.deepEqual(follow({s,wait},()=>s.id==='Turret'),['Counter','Pendula','Turret']);
    battle('Turret');pin(command,'Counter');
    assert.match(marginNote(s,'Bells'),/已得转轮堡的钥/);
    assert.deepEqual(follow({s,wait},()=>s.id==='Counter'),['Turret','Pendula','Counter']);
    assert.ok(!finished(s,'Winder')&&validCheckpoint(checkpoint(s)));
  }});
});

test('a local challenge is not announced as a trip to a different ward when asking for directions',
  needs('243-lion-original-door'),()=>{
  passage({fromCheckpoint:load('243-lion-original-door'),sideTrip({s,command,wait}){
    assert.equal(s.id,'LongWatch');
    assert.equal(deepSignal(s).id,'challenge');
    assert.equal(deepGuide(s),null);
    wait(24,{x:0,y:1});
    assert.equal(deepSignal(s),null);
    assert.equal(deepGuide(s).goal,s.id);
    command('interact');
    assert.match(s.toast.msg,/十二时集|场心/);
    assert.doesNotMatch(s.toast.msg,/漂书汀/);
    assert.ok(!s.fight&&!s.panel&&validCheckpoint(checkpoint(s)));
  }});
});

test('both banks distinguish a closed inspection latch from the open public bridge, including after a mid-channel reload',()=>{
  let middle;
  passage({seed:214,order:[4],slots:[0,1,2],collect:false,finish:false,sideTrip(v){
    const {s,command,menu,walk}=v;
    const before=nightPassage(s,'Winder');
    assert.equal(before.closed.path.slug,serviceSlug);
    assert.equal(before.path[0].path.slug,'WinderToCounter');
    assert.match(before.tag,/走公桥/);assert.match(before.line,/西南角/);
    walk(serviceHandle,.7);command('interact');menu('resume');
    const open=nightPassage(s,'Winder');
    assert.match(open.tag,/公桥与检修槽皆通/);
    assert.equal(open.path[0].path.slug,'WinderToCounter');
    enter(v,serviceSlug,6);
    assert.ok(s.p.floor<-1.1);
    pin(command,'Winder');
    assert.equal(nightPassage(s,'Winder').path[0].path.slug,serviceSlug);
    assert.equal(supported(s,serviceSlug).to,'Winder');
    middle=checkpoint(s);assert.ok(validCheckpoint(middle));
  }});
  passage({fromCheckpoint:middle,sideTrip(v){
    const {s,command}=v;
    assert.equal(supported(s,serviceSlug).to,'Winder');
    follow(v,()=>s.id==='Winder');
    enter(v,serviceSlug,6);pin(command,'Counter');
    assert.equal(supported(s,serviceSlug).to,'Counter');
    follow(v,()=>s.id==='Counter');
    assert.equal(s.p.floor,0);assert.equal(s.cash,middle.state.cash);
    assert.deepEqual(s.tide.arc.readings,middle.state.tide.arc.readings);
    assert.ok(validCheckpoint(checkpoint(s)));
  }});
});

test('the short sluice names only the outstanding condition, without changing either true opening',
  needs('71-awarded','166-real-missing-wheel','150-old149-Clappers-won'),()=>{
  for(const [name,to,missing] of [['71-awarded','Clappers','过梆子桥'],
    ['166-real-missing-wheel','Pendula','应三灯取逆轮'],['150-old149-Clappers-won','Pendula',null]]){
    const cp=load(name);assert.ok(validCheckpoint(cp));
    const s=cp.state,route=nightPassage(s,to);
    assert.equal(roadAllowed(s,crossings[clockBackchannel]),missing===null);
    if(missing){
      assert.match(route.tag,/绕逐火巷/);
      assert.equal(route.line,missing);
      assert.equal(route.path[0].to,'Firetrail');
      assert.equal(route.closed.path.slug,clockBackchannel);
    }else{
      assert.equal(route.closed,null);assert.equal(route.path[0].path.slug,clockBackchannel);
      assert.match(route.line,/直达摆渡渠/);
    }
    assert.ok(validCheckpoint(cp));
  }
});

test('a channel reload keeps the pilot on the low floor even with an unread letter or a new destination',
  needs('166-actual-mid'),()=>{
  for(const [goal,lands] of [[null,['Clappers','Pendula']],['Firetrail',['Clappers','Firetrail']],
    [heart,['Clappers','Pendula','Counter','Catch',heart]]]){
    const saved=load('166-actual-mid');
    passage({fromCheckpoint:saved,sideTrip(v){
      const {s,command}=v;
      assert.ok(s.p.floor<-.75&&!s.tide.arc.readings.includes('Clappers'));
      if(goal)pin(command,goal);
      const g=supported(s,clockBackchannel);
      assert.equal(g.to,goal==='Firetrail'?'Clappers':'Pendula');
      assert.equal(g.goal,goal||'Pendula');
      assert.deepEqual(follow(v,()=>s.id===lands.at(-1)),lands);
      assert.equal(s.p.floor,0);
      assert.deepEqual(s.tide.arc.readings,saved.state.tide.arc.readings);
      assert.equal(s.stats.fights,saved.state.stats.fights);
      assert.equal(s.cash,saved.state.cash);
      assert.ok(validCheckpoint(checkpoint(s)));
    }});
  }
});

test('the pilot follows the festival awning, flat threshold and wagon in either direction without resetting the workshop',
  needs('150-old149-Clappers-won'),()=>{
  const saved=load('150-old149-Clappers-won');
  passage({fromCheckpoint:saved,sideTrip(v){
    const {s,warp,command}=v;
    for(const [slug,n] of [[fireAwning,6],[processionWay,4],[gongWagon,6]]){
      const way=crossings[slug];
      warp(way.street);
      for(const to of [way.end,way.street]){
        enter(v,slug,n);
        if(slug===fireAwning)assert.ok(s.p.floor>.82);
        if(slug===gongWagon)assert.ok(s.p.floor<-.58);
        if(slug===processionWay)assert.equal(s.p.floor,0);
        pin(command,to);
        assert.equal(supported(s,slug).to,to);
        follow(v,()=>s.id===to);
        assert.equal(s.p.floor,0);
      }
    }
    assert.deepEqual(s.tide.arc.workshops,saved.state.tide.arc.workshops);
    assert.equal(s.stats.fights,saved.state.stats.fights);assert.equal(s.cash,saved.state.cash);
    assert.ok(validCheckpoint(checkpoint(s)));
  }});
});

test('the optional survey hall approach follows its bends and permits a turn back to the original court',
  needs('150-old149-Clappers-won'),()=>{
  passage({fromCheckpoint:load('150-old149-Clappers-won'),sideTrip(v){
    const {s,warp,command}=v;
    warp('Bells');enter(v,'Rulewalk',3);
    assert.equal(supported(s,'Rulewalk').to,'MeasureHall');
    follow(v,()=>s.id==='MeasureHall');
    assert.ok(!s.fight&&!s.panel&&!finished(s,'MeasureHall'));
    pin(command,'Bells');follow(v,()=>s.id==='Bells');
    enter(v,'Rulewalk',3);pin(command,'Turret');
    assert.equal(supported(s,'Rulewalk').to,'Bells');
    follow(v,()=>s.id==='Turret');
    assert.ok(!finished(s,'MeasureHall')&&validCheckpoint(checkpoint(s)));
  }});
});

test('asking at the canal leads to the optional wheel, separates its moving demonstration from real input and remembers only lit lamps',()=>{
  let partial;
  passage({seed:214,routeChoice:'letters',firstFerry:4,order:[],collect:false,finish:false,sideTrip(v){
    const {s,warp,walk,command,wait}=v;
    warp('Pendula');
    walk({x:islands.Pendula.x-7,y:islands.Pendula.y+2},.5);
    assert.equal(deepGuide(s),null);
    assert.equal(deepSignal(s),null);
    command('interact');
    assert.equal(dist(deepGuide(s).line.at(-1),reversePoint),0);
    assert.equal(pilotLine(s,deepSignal(s),true),s.toast.msg);
    follow(v,()=>deepSignal(s)?.id==='reverseWheel');
    assert.equal(deepGuide(s),null);
    command('interact');
    for(const n of [1,2,3]){
      wait(n===1?47:88);
      assert.match(deepTask(s),new RegExp('试灯第 '+n+' 响.*已应 0/3'));
      assert.equal(pilotLine(s,deepSignal(s),true)??deepTask(s),deepTask(s));
      assert.ok(!cache(s,4)&&!reverseFrame(s).pledge);
      assert.match(marginNote(s,s.id),/已应 0\/3/);
    }
    wait(100);
    assert.equal(deepGuide(s),null);
    walk(reverseMarks[1],.68);command('interact');wait(16);
    assert.match(marginNote(s,s.id),/已应 1\/3/);
    partial=checkpoint(s);
    assert.ok(validCheckpoint(partial));
  }});
  passage({fromCheckpoint:partial,sideTrip({s,command}){
    assert.equal(reverseFrame(s).exposure,0);
    assert.equal(reverseFrame(s).pledge,1);
    assert.ok(!cache(s,4));
    assert.match(marginNote(s,'Pendula'),/已应 1\/3/);
    pin(command,'Bells');
    assert.equal(deepGuide(s).goal,'Bells');
    assert.match(deepTask(s),/十二簧/);
    assert.equal(keyhole(s,'Bells'),'先取转轮堡的钥');
  }});
});

test('direct lion victory lets the player collect before drumming, then deliberately return to the only drum to enable posting',
  needs('243-lion-original-door'),()=>{
  let letterHeld;
  passage({fromCheckpoint:load('243-lion-original-door'),collect:false,sideTrip(v){
    const {s,battle,walk,command,menu}=v;
    assert.ok(!finished(s,'HourDrum')&&!keyhole(s,'LongWatch'));
    assert.match(marginNote(s,'LongWatch'),/可直接叩门/);
    assert.match(marginNote(s,'HourDrum'),/可选/);
    battle('LongWatch');
    assert.match(deepTask(s),/先取寄笺.*合拍后/);
    assert.match(marginNote(s,'LongWatch'),/先到十二时集取信/);
    walk(letter(s.id),.45);command('interact');
    assert.ok(!canPost(s,4));
    assert.ok(!s.panel.items.some(q=>q.key==='mail/address/lastfair'));
    menu('mail/seek/lastfair');
    assert.equal(s.pin,'HourDrum');
    assert.match(marginNote(s,'HourDrum'),/寄笺已收/);
    letterHeld=checkpoint(s);
    assert.ok(validCheckpoint(letterHeld));
  }});
  passage({fromCheckpoint:letterHeld,collect:false,sideTrip(v){
    const {s,battle,command,menu}=v;
    follow(v,()=>s.id==='HourDrum');
    assert.equal(deepGuide(s),null);
    pin(command,'LongWatch');
    assert.equal(deepGuide(s).goal,'LongWatch');
    assert.match(deepTask(s),/十二时集/);
    pin(command,'LongWatch');
    command('interact');
    assert.match(s.toast.msg,/廊心/);
    assert.equal(dist(deepGuide(s).line.at(-1),islands.HourDrum),0);
    follow(v,()=>deepSignal(s)?.id==='craft');
    assert.equal(deepGuide(s),null);
    assert.ok(!canPost(s,4));
    battle('HourDrum');
    assert.ok(canPost(s,4));
    assert.match(marginNote(s,'HourDrum'),/重读与投信/);
    command('interact');
    assert.ok(s.panel.items.some(q=>q.key==='mail/address/lastfair'));
    menu('resume');
    assert.deepEqual(s.tide.arc.posts,letterHeld.state.tide.arc.posts);
    assert.equal(s.tide.arc.readings.filter(id=>id==='LongWatch').length,1);
    assert.equal(s.tide.arc.workshops.filter(id=>id==='HourDrum').length,1);
    assert.equal(s.stats.fights,letterHeld.state.stats.fights);
    assert.equal(s.cash,letterHeld.state.cash);
    assert.ok(validCheckpoint(checkpoint(s)));
  }});
});

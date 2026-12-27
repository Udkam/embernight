import test from 'node:test';
import assert from 'node:assert/strict';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {gardenView} from '../src/game/ebb/garden-frame.js';
import {crossings,finished,islands,keyhole,roadAllowed,routeTo} from '../src/game/ebb/delta.js';
import {letter} from '../src/game/ebb/passage.js';
import {docketBench} from '../src/game/ebb/docket.js';
import {paperAt,paperReceiver,paperHanded,validPaperHome} from '../src/game/ebb/paper-home.js';
import {springLetter,springErrand,springMapSites} from '../src/game/ebb/spring-story.js';
import {postPlate} from '../src/game/ebb/spring-print.js';
import {surveyRoute} from '../src/game/ebb/spring-survey-route.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';

const visit=()=>visitGarden(214,{},{spring:true});
const sides={archive:'Aurora',return:'Dewfall'};
const doors=['ShadeRegistration','PaperInDawn','PaperGoesHome'];
const open=s=>doors.filter(id=>roadAllowed(s,crossings[id]));
let approach;
function toPool(){
  return approach??=passage({fromCheckpoint:checkpoint(visit().s),collect:false,finish:false,
    sideTrip({battle}){battle('Petals');battle('Aurora');}}).tape;
}

// Generate the journey by moving the same stick as the player. Reuse only
// the opening input sequence. Each branch has a separate in-memory visit.
function courier(j,choice){
  return passage({fromCheckpoint:checkpoint(j.s),collect:false,finish:false,
    sideTrip({s,command,walk,battle,wait,menu,mark}){
      function cross(id){
        for(const {to,path} of routeTo(s.id,id,s)){
          for(const [i,[x,y]] of path.points.entries()){
            walk({x,y},.42);mark(to+'-deck'+i,false);
          }
          walk(islands[to],1.2);
          if(s.fight)battle(to);
          assert.equal(s.id,to);
        }
      }
      wait(962);walk(letter('Aurora'),.5);command('interact');menu('resume');wait(50);mark('letter');
      cross('Dewfall');battle('Dewfall');wait(84);
      cross('Registry');battle('Registry');wait(100);
      walk(docketBench,.65);command('interact');mark('print');
      menu('docket/'+choice);wait(46);mark('choice');command('interact');wait(150);mark('take');
      cross('NameEaves');walk(paperAt(),.45);command('interact');mark('hang');
      menu('resume');wait(148);mark('turn');
      cross(sides[choice]);wait(27);walk(paperReceiver(s).pos,.51);command('interact');mark('answer');
      menu('resume');wait(66);mark('end');
    }});
}

test('the high press shot leads the first dash, then yields the shoulder only once',t=>{
  const j=playArcade(visit(),toPool());
  const {marks,tape}=courier(j,'return');
  const first=marks['Registry-start'],last=marks['Registry-won'];
  playArcade(j,tape.slice(0,first));
  const s=j.s,views=[1,2,4].map(period=>({period,fight:{},theta:0,previous:s.now,turn:0,hidden:0,flat:0}));
  const tight=(dx,dz,theta)=>Math.hypot(dx,dz)<=3.3&&dx*Math.sin(theta)+dz*Math.cos(theta)<-.3&&
    Math.abs(dx*Math.cos(theta)-dz*Math.sin(theta))<.9;
  let step=0;
  for(const op of tape.slice(first,last)){
    const [count,...bits]=Array.isArray(op)?op:[1];
    for(let i=0;i<count;i++){
      playArcade(j,[Array.isArray(op)?[1,...bits]:op]);
      const e=s.enemies.find(q=>q.model==='NailSeal'&&q.hp>0);
      if(!e)continue;
      const {p}=s,dx=p.x-e.x,dz=p.y-e.y;
      const base={x:p.x,z:p.y,w:26,theta:0,phi:.75};
      step++;
      for(const v of views){
        if(step%v.period)continue;
        const sample={...s,fight:v.fight};
        const f=gardenView(sample,16/9,base,e);
        assert.equal(f.phi,base.phi);
        assert.ok(Math.abs(f.theta)<=.54);
        assert.equal(gardenView(sample,16/9,base,e).theta,f.theta,'paused frame advanced');
        const delta=(f.theta-v.theta)*(1-Math.exp((v.previous-s.now)*5.23));
        v.previous=s.now;v.theta+=delta;v.turn+=Math.abs(delta);
        if(tight(dx,dz,0))v.flat++;
        if(tight(dx,dz,v.theta))v.hidden++;
      }
    }
  }
  for(const v of views){
    assert.ok(v.flat>10&&v.hidden<v.flat*.25);
    assert.ok(v.turn>=.8&&v.turn<=1.14,'repeated side changes');
    t.diagnostic(120/v.period+' Hz: '+v.flat+' to '+v.hidden+' narrow projections, '+v.turn.toFixed(3)+' rad total turn');
  }
});

test('the press respects mirrored approaches, retry, reduced motion and regular visits',()=>{
  const frame={x:310,z:-107,w:24,theta:0,phi:.71};
  const boss={x:310,y:-107,hp:50,model:'NailSeal'};
  for(const side of [-1,1]){
    const s={spring:true,id:'Registry',fight:{},tide:{arc:{}},now:0,p:{x:310+side*.44,y:-109}};
    const look=()=>gardenView(s,16/9,frame,boss);
    assert.equal(look(),frame);
    s.now=.1;
    assert.ok(look().theta*side>0);
    assert.equal(gardenView({...s,spring:false},16/9,frame,boss),frame);
    assert.equal(gardenView(s,16/9,frame,boss,true),frame);
    assert.equal(look(),frame);
    s.now=.24;assert.ok(look().theta*side>0);
    s.now=0;assert.equal(look(),frame);
  }
});

test('a lost stamp duel retries at the press with its letter, without a handoff or campaign save',()=>{
  const j=playArcade(visit(),toPool());
  const {marks,tape}=courier(j,'return');
  assert.ok(marks['Registry-start']>marks.letter);
  playArcade(j,tape.slice(0,marks['Registry-start']));
  assert.equal(j.s.id,'Registry');
  assert.ok(j.s.fight&&springLetter(j.s));
  for(let i=0;i<3600&&!j.s.death;i++)j.step({});
  assert.ok(j.s.death);
  assert.equal(j.s.p.hp,0);
  // The retry screen restores the pre-duel checkpoint before offering
  // the choice, so the fatal frame must be observed before the menu.
  for(let i=0;i<480&&!j.s.panel;i++)j.step({});
  assert.equal(j.s.panel?.items[0].key,'again');
  j.press('accept');
  assert.equal(j.s.id,'Registry');
  assert.equal(j.s.fight?.key,'undertowRegistry');
  assert.ok(j.s.p.hp>0&&springLetter(j.s));
  assert.ok(!j.s.saved&&!j.s.death&&!j.s.panel);
  assert.ok(!finished(j.s,'Registry')&&!paperHanded(j.s));
  assert.equal(j.s.spring,true);
  assert.deepEqual(open(j.s),[]);
  assert.ok(keyhole(j.s,'NameEaves'));
});

for(const [choice,id] of Object.entries(sides)){
  test('spring letter, '+choice+' — receiver only after invitation, clip and return crossing',()=>{
    const j=playArcade(visit(),toPool()),s=j.s;
    assert.ok(finished(s,'Aurora'));
    assert.ok(keyhole(s,'Registry'));
    assert.equal(springLetter(s),false);
    assert.deepEqual(open(s),[]);
    assert.equal(springMapSites(s).length,4);
    const {marks,tape}=courier(j,choice);
    let k=0;
    const until=name=>{
      const i=marks[name];assert.ok(i>k,name);
      playArcade(j,tape.slice(k,i));k=i;
      assert.ok(!s.death&&s.p.hp>0&&validPaperHome(s),name);
    };
    until('letter');
    assert.ok(springLetter(s));
    assert.equal(keyhole(s,'Registry'),'');
    assert.ok(keyhole({...s,spring:false},'Registry'));
    assert.equal(springMapSites(s).length,5);
    assert.equal(springErrand(s).id,'Registry');
    until('Registry-deck1');
    assert.equal(surveyRoute(s,'Registry').stops.at(-1),'Registry');
    until('print');
    assert.ok(finished(s,'Registry')&&!finished(s,'Blotter')&&!finished(s,'Album'));
    assert.equal(s.panel.leaf.scene,'print');
    assert.equal(postPlate(s,s.panel.leaf),'archive');
    assert.equal(postPlate(s,s.panel.leaf,'#1'),'return');
    assert.equal(postPlate({...s,spring:false},s.panel.leaf),null);
    until('choice');
    assert.deepEqual(open(s),[]);
    assert.ok(keyhole(s,'NameEaves'));
    until('take');
    assert.deepEqual(open(s),[doors[0]]);
    assert.equal(s.pin,'NameEaves');
    assert.equal(springMapSites(s).length,6);
    until('hang');
    assert.equal(s.panel.leaf.scene,'hang');
    assert.equal(postPlate(s,s.panel.leaf,'#1'),choice);
    assert.equal(s.pin,id);
    assert.deepEqual(open(s),[doors[0],doors[choice==='archive'?1:2]]);
    until('turn');
    assert.equal(springErrand(s).id,id);
    assert.equal(surveyRoute(s,id).stops.at(-1),id);
    assert.ok(!paperHanded(s));
    assert.ok(validCheckpoint(checkpoint(s)));
    until('answer');
    assert.equal(s.id,id);
    assert.equal(s.panel.leaf.scene,'answer');
    assert.equal(postPlate(s,s.panel.leaf),choice);
    assert.equal(paperHanded(s),choice);
    until('end');
    assert.ok(springErrand(s).done);
    assert.ok(j.save()&&validCheckpoint(j.data)&&!j.s.saved);
    const gates=open(s);
    j.resume();
    assert.equal(paperHanded(j.s),choice);
    assert.equal(paperReceiver(j.s).done,true);
    assert.ok(springErrand(j.s).done);
    assert.deepEqual(open(j.s),gates);
    assert.ok(!j.s.saved);
  });
}

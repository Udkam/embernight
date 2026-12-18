import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {nightChart} from '../src/game/ebb/chart.js';
import {deepTask,deepGuide,deepSignal,letter} from '../src/game/ebb/passage.js';
import {bellGoal,seventhCue,journeyGoal,unansweredBell} from '../src/game/ebb/pursuit.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {emblems,last,islands} from '../src/game/ebb/delta.js';

const quiet='看墨尾，横切细线',bird='绕到折翼一侧',cross='穿过铜轨，进白边';
const bookAt=(s,id,portrait=false)=>{
  let strings=[];
  const nop=()=>{};
  const context=new Proxy({},{
    get:(o,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:nop}):o[k]??nop,
  });
  // Painting in the Node test is a text/geometry probe, visual assets render in EgoLite.
  const canvas=new Proxy({},{get:()=>nop});
  const previousDocument=globalThis.document;globalThis.document={createElement:()=>({getContext:()=>context})};
  const d=new Proxy({c:canvas,text:q=>strings.push(q),spaced:q=>strings.push(q)},{get:(o,k)=>o[k]??nop});
  const current=s.panel;
  s.panel={type:'folio',page:0,detail:false,cursor:id};
  const w=portrait?600:1280,h=portrait?1260:780;
  try{nightChart(d,s,{mx:w/2,w,h,small:portrait,portrait},{touch:portrait,pad:false});}
  finally{s.panel=current;globalThis.document=previousDocument;}
  return strings.filter(x=>typeof x==='string');
};
const load=q=>{
  const j=new Crossing(214,q,{},{});j.resume();return j;
};

test('漂书汀提示跟随已入场、仍存活的敌人，不跟计时器和预设波次',()=>{
  const {j}=passage({stop:'Washbank-start',collect:false}),s=j.s;
  assert.equal(deepTask(s),quiet);
  assert.ok(bookAt(s,s.id,true).includes(quiet));
  const e=s.enemies[0], saved=[e.model,e.hp,e.gather];
  Object.assign(e,{model:'Kite',gather:.32});
  assert.equal(deepTask(s),quiet);
  e.gather=.1;assert.equal(deepTask(s),bird);
  e.hp=0;assert.equal(deepTask(s),quiet);
  [e.model,e.hp,e.gather]=saved;
});

for(const [count,order] of [[4,[2,4,5,1]],[6,[0,1,2,3,4,5]]])test(count+' seals: real approach, first arrival, seventh voice, answer and darkroom agree',()=>{
  const marks=['approach','chamber','DryHeart-coda','answer','postgame'];
  const route=passage({order,slots:[0,1,3,5],collect:false,ending:'letgo',darkroom:true,stop:'postgame',snap:marks});
  const [door,arrive,coda,answer,photo]=marks.map(k=>load(route.images.find(x=>x[0]===k)[1]));
  assert.equal(emblems(door.s).length,count);
  assert.match(journeyGoal(door.s).clue,/在退潮台叩无名钟/);
  assert.ok(bookAt(door.s,last).join('').includes('在退潮台叩无名钟'));
  assert.equal(deepTask(arrive.s),'沿旧石带叩门 · 右侧可看六岸水签');
  const atBell={...arrive.s,p:{...arrive.s.p,x:islands[last].x,y:islands[last].y}};
  assert.equal(deepTask(atBell),'走到钟室中央，面对掌钟人');
  assert.equal(journeyGoal(arrive.s).clue,deepTask(arrive.s));
  assert.equal(deepGuide(arrive.s)?.clue??journeyGoal(arrive.s).clue,deepTask(arrive.s));
  assert.ok(!bookAt(arrive.s,last).join('').includes('在退潮台叩'));
  assert.equal(coda.s.fight.coda.notes,count);
  assert.equal(seventhCue(coda.s),cross);
  assert.equal(deepTask(coda.s),cross);
  assert.notEqual(coda.s.toast?.msg,cross); // No competing overlay or stale variant.
  assert.ok(!coda.s.toast?.msg?.includes('铜轨'));
  for(const portrait of [false,true])for(const id of [last,'Sounding','Washbank']){
    const copy=bookAt(coda.s,id,portrait);
    assert.equal(copy.filter(x=>x===cross).length,1,id);
    assert.ok(!copy.join('').includes('在退潮台叩'));
  }
  assert.notEqual(deepTask(answer.s),cross);
  assert.equal(journeyGoal(answer.s).clue,'到钟前，给水城一个答复');
  for(let i=0;i<130;i++)answer.step({});
  // Probe the local prompt at its actual interaction radius after the cut.
  [answer.s.p.x,answer.s.p.y]=[islands[last].x,islands[last].y];
  assert.equal(deepSignal(answer.s)?.action,'作出回答');
  assert.equal(bellGoal(photo.s),'到钟前揭开暗房的帘子');
  assert.equal(deepSignal(photo.s)?.action,'暗房与回答');
});

test('leaving the undecided bell returns the chapter arrow to the court, not an optional letter',()=>{
 const base=passage({order:[2,4,5,1],slots:[0,1,3,5],collect:false,stop:'answer',snap:['approach','answer']});
 const image=k=>base.images.find(x=>x[0]===k)[1];
 assert.equal(unansweredBell(load(image('approach')).s),false);
 passage({fromCheckpoint:image('answer'),collect:false,sideTrip({s,menu,wait,warp,walk,command}){
  const cash=s.cash;
  menu('hub');wait(115);warp('Flue');
  assert.ok(!s.tide.arc.verdictPending&&unansweredBell(s));
  assert.match(deepTask(s),/给水城一个答复/);
  assert.equal(deepGuide(s).goal,'Sounding');
  command('map');command('loc/Tint');command('accept');command('map');
  assert.equal(deepGuide(s).goal,'Tint');
  command('map');command('loc/Tint');command('accept');command('map');
  walk(letter('Flue'),.52);assert.equal(deepSignal(s)?.id,'letter');
  command('interact');menu('resume');assert.equal(s.tide.arc.readings.filter(x=>x==='Flue').length,1);
  warp('Sounding');walk(islands.Sounding,1.125);command('interact');
  assert.match(s.panel.items.find(q=>q.key==='seek').text||s.panel.items.find(q=>q.key==='seek').desc,/给水城一个答复/);
  menu('seek');assert.equal(s.pin,null);command('interact');
  menu('approach');wait(111);walk(islands[last],1.35);command('interact');
  menu('vow/letgo');if(s.cut)command('skip');
  assert.equal(s.tide.arc.epilogue,'letgo');
  assert.equal(unansweredBell(s),false);
  assert.equal(s.cash,cash);
 }});
});

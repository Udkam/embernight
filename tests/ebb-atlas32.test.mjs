import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {islands,heart,last,crossings,creeks,roadAllowed,routeTo} from '../src/game/ebb/delta.js';
import {nightPassage,bridgeClues} from '../src/game/ebb/night-passage.js';
import {nightChart} from '../src/game/ebb/chart.js';
import {atlasFrame,chain} from '../src/game/ebb/projection.js';
import {onPlate,plateLabels} from '../src/game/ebb/chart-markers.js';
import {deepGuide,deepTask} from '../src/game/ebb/passage.js';
import {paperHomeRoom} from '../src/game/ebb/paper-home-layout.js';
import {docketBench} from '../src/game/ebb/docket.js';
import {paperAt} from '../src/game/ebb/paper-home.js';

const routeSeed={seed:214,order:[0],slots:[0,1,2,3],finish:false,collect:false};
const base=(id)=>({id,seen:{[id]:true},done:{},p:{...islands[id],a:0},tide:{arc:{ferries:[],secrets:[],readings:[]},chronicle:{},ledger:{}}});
const link=(from,to)=>creeks[from].find(o=>o.to===to);
const seal=(s,i)=>{const r=Object.values(islands).find(o=>o.book===i&&o.slot===5);s.tide.ledger[r.key]=true;};

test('road charts and surveyed stubs use the same directional seam, there is a clue for every actual gate',()=>{
 const physical=Object.values(crossings).filter(q=>q.gate);
 assert.deepEqual(physical.map(q=>q.slug).sort(),Object.keys(bridgeClues).sort());
 for(const way of physical){
   const forward=link(way.street,way.end),back=link(way.end,way.street);
   const a=chain(forward.path,way.street,way.end),b=chain(back.path,way.end,way.street);
   assert.deepEqual(a,b.slice().reverse());
   const p=onPlate(a,.43),q=onPlate(b,.57);
   assert.ok(Math.hypot(p.x-q.x,p.y-q.y)<.0001);
   assert.ok(Math.cos(p.angle-q.angle)<-.9999,'indicate direction, rather than toward the wrong bank');
 }
});

test('closed location does not pin; same true local interaction immediately opens and marks, then feet reach the target',()=>{
 const v=passage({...routeSeed,sideTrip({s,j,walk,command,menu,wait,roam}){
    walk(docketBench,.64);command('interact');menu('docket/return');wait(33);
    assert.equal(s.id,'Registry');
    const gate=link(s.id,paperHomeRoom),oldPin=s.pin;
    const shut=nightPassage(s,paperHomeRoom);
    assert.equal(shut.kind,'sealed');
    assert.match(shut.line,/断印台.*一页纸/);
    assert.equal(shut.closed.path,gate.path);
    assert.deepEqual(shut.path,[]);
    assert.ok(!roadAllowed(s,gate.path)&&!shut.mayPin&&!shut.boat);
    j.press('map');j.press('loc/'+paperHomeRoom);assert.equal(s.panel.cursor,paperHomeRoom);
    j.press('accept');j.press('warp');assert.equal(s.pin,oldPin);assert.equal(s.id,'Registry');
    j.press('map');
    s.pin=paperHomeRoom;assert.match(deepTask(s),/路未通/);assert.equal(deepGuide(s),null);
    j.press('map');j.press('loc/'+paperHomeRoom);j.press('accept');j.press('map');assert.equal(s.pin,null,'can undo a valid old saved marker without walking');
    command('interact');wait(31);
    const ready=nightPassage(s,paperHomeRoom);
    assert.equal(ready.kind,'walk');
    assert.equal(ready.path[0].path,gate.path);assert.equal(ready.closed,null);
    assert.equal(s.pin,paperHomeRoom,'earning the passage sets its authored marker');
    j.press('map');j.press('loc/'+paperHomeRoom);j.press('accept');assert.equal(s.pin,null);
    j.press('accept');j.press('map');assert.equal(s.pin,paperHomeRoom);
    assert.equal(deepGuide(s).to,ready.path[0].to);
    assert.equal(deepGuide(s).local,false);
    roam(paperHomeRoom,[gate]);assert.equal(s.id,paperHomeRoom);
    walk(paperAt(),.61);command('interact');menu('resume');wait(34);
    const left=nightPassage(s,'Dewfall'),other=nightPassage(s,'Aurora');
    assert.equal(left.path.length,1);assert.equal(left.closed,null);
    assert.equal(other.kind,'walk');assert.match(other.tag,/可绕行/);
    assert.equal(other.closed.path.slug,'PaperInDawn');
    assert.equal(other.path[0].to,'Dewfall');
    assert.ok(other.path.every(q=>roadAllowed(s,q.path)), 'detour, not an open-color fake shortcut');
    roam('Dewfall',[left.path[0]]);
 }});
 assert.equal(v.j.s.id,'Dewfall');
});

test('old seals open a bell menu and not a bridge, while foot and ferry/checkpoint travel remain independent',()=>{
 const t=base('Registry');
 for(let i=0;i<3;i++)seal(t,i);
 const shut=nightPassage(t,last);
 assert.match(shut.line,/四枚河印/);
 assert.deepEqual(shut.path,[]);
 assert.ok(!shut.mayPin&&!shut.boat);
 seal(t,3);
 assert.deepEqual(routeTo(t.id,last,t),[]);
 const ready=nightPassage(t,last);
 assert.equal(ready.kind,'bell');assert.match(ready.line,/先到退潮台/);
 assert.equal(ready.path.at(-1).to,heart);
 assert.ok(!ready.mayPin&&!ready.boat);
 t.id=last;
 assert.equal(nightPassage(t,heart).boat,false);
 t.done[heart]=true;assert.equal(nightPassage(t,heart).boat,'摆渡');
 t.fight={};assert.equal(nightPassage(t,heart).boat,false);
 const k=base(heart);k.tide.arc.ferries=['cog'];
 assert.equal(nightPassage(k,'Pendula').boat,'折渡');
 assert.equal(nightPassage(k,'Pendula').kind,'walk');
});

test('near chart preserves the current pocket when selecting adjacent exit, labels respect node and viewport bounds',()=>{
 for(const [w,h] of [[448,786],[812,430],[1150,703]]){
  const area=atlasFrame(islands.Aurora,w,h,true,paperHomeRoom);
  assert.deepEqual(area.group.map(q=>q.id),['Registry','NameEaves','Dewfall','Aurora']);
  const entries=area.group.map(o=>{const [x,y]=area.place(o);return {id:o.id,x,y,r:9,rank:o.id==='Aurora'?4:1,label:o.zh};});
  const group=[...plateLabels(entries,{width:w,top:0,end:h}).values()];
  assert.ok(group.length>=3);
  for(const [i,o] of group.entries()){
    assert.ok(o.x-o.w/2>=0&&o.x+o.w/2<=w&&o.y-o.h/2>=0&&o.y+o.h/2<=h);
    assert.ok(!group.slice(i+1).some(q=>Math.abs(q.x-o.x)<(q.w+o.w)/2&&Math.abs(q.y-o.y)<(q.h+o.h)/2));
  }
 }
});

test('paint and hit regions reveal honest barriers on both compact and wide night maps',()=>{
 const make=()=>{
   const text=[],regions=[];
   const no=()=>null,c=new Proxy({}, {get:()=>no});
   const d=new Proxy({c,group:fn=>fn(),text:(...args)=>text.push(args),spaced:no,region:(...args)=>regions.push(args)},
      {get:(obj,k)=>k in obj?obj[k]:no});
   return {d,text,regions};
 };
 const gradient={addColorStop(){}};
 const stub=new Proxy({}, {get:(obj,k)=>k in obj?obj[k]:k.startsWith('create')?()=>gradient:()=>null});
 globalThis.document={createElement:()=>({getContext:()=>stub})};
 const s=base('Registry');s.tide.arc.openedBanks=[];s.tide.arc.readings=[];
 s.panel={cursor:'NameEaves',detail:true};
 try{ for(const [w,h,portrait] of [[482,1040,true],[1380,720,false],[980,640,false],[890,525,false]]){
    let res=make();
    nightChart(res.d,s,{w,h,mx:w/2,small:w<900,portrait},{touch:portrait});
    assert.ok(res.text.some(([name])=>name.startsWith('×  木道未通')&&name.includes('断印台笔架')));
    assert.ok(!res.text.some(([name])=>name==='你在这里'||name.startsWith('Enter')||name.startsWith('T   ')));
    assert.ok(res.text.some(([name])=>name==='不可引路'));
    assert.ok(!res.regions.some(([key])=>key==='mark'||key==='warp'));
    s.tide.ledger[islands.Registry.key]=true;
    s.tide.chronicle.paperInvite='return';
    res=make();
    nightChart(res.d,s,{w,h,mx:w/2,small:w<900,portrait},{touch:portrait});
    assert.ok(res.text.some(([name])=>name.includes('先到藏名檐')));
    assert.ok(res.regions.some(([key])=>key==='mark'));
    s.tide.chronicle.paperInvite=null;
 } }finally{delete globalThis.document}
});

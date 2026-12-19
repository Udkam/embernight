import {test} from 'node:test';
import assert from 'node:assert/strict';
import {islands,crossings} from '../src/game/ebb/delta.js';
import {visibleStreets,streetChain,branchLines,oldAlley,routeMarker,throughLine} from '../src/game/ebb/river-map.js';
import {outlines,plotTitle} from '../src/game/ebb/shore-chart.js';
import {lots,within,districts} from '../src/game/terrain.js';
import {wellBands,pivotFootprint} from '../src/game/tide/well-chart.js';
import {wellFoot} from '../src/game/tide/well-layout.js';
import {guide} from '../src/game/tide/story.js';
import {turningWellReplay,atWellMark} from './turning-well-replay.mjs';
import {kilnDraftSeconds} from '../src/game/ebb/kiln-spine.js';

test('shoreline strokes divide an open patch from water, never two joined paving beds',()=>{
 for(const zone of districts){
  const dynamic=lots.filter(l=>l.zone===zone&&(l.gate||l.omit));
  const opened=dynamic.reduce((n,q)=>n|q.gate|q.omit,0);
  const a=outlines(zone,{openRoutes:0});
  for(const openRoutes of [0,opened]){
   const q=outlines(zone,{openRoutes});
   assert.ok(q.shore.length>0&&q.shapes.length);
   assert.equal(q===a,!openRoutes);
   for(const plot of dynamic){
    assert.equal(q.courtyards.includes(plot),!!(plot.gate?openRoutes&plot.gate:!(openRoutes&plot.omit)));
   }
   const inside=(x,y)=>q.shapes.some(shape=>within(shape,x,y));
   for(const [[x,y],[u,v]] of q.shore){
    const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
    assert.ok(len>0&&Number.isFinite(len));
    const a=(x+u)*.5,b=(y+v)*.5,k=.006/len;
    assert.notEqual(inside(a-dy*k,b+dx*k),inside(a+dy*k,b-dx*k),zone.id);
   }
  }
  assert.equal(outlines(zone,{openRoutes:0}),a);
 }
});

test('the atlas agrees with the active survey in both directions and omits obsolete bridges',()=>{
 for(const way of Object.values(crossings)){
  const road=streetChain(way),reverse=streetChain(way,way.end,way.street);
  assert.deepEqual(road,reverse.toReversed(),way.slug);
  assert.ok(road.flat().every(Number.isFinite));
  const a=islands[way.street],b=islands[way.end];
  assert.deepEqual(road[0],[a.x,a.y]);assert.deepEqual(road.at(-1),[b.x,b.y]);
 }
 for(const name of ['JudgesToApron','FiretrailToClappers','SiltToSpin','WinderToCounter'])assert.ok(oldAlley(crossings[name]));
 assert.equal(oldAlley(crossings.FlueToVitrify),false);
 const s={id:'Firetrail',p:islands.Firetrail,tide:{arc:{},ledger:{}}};
 assert.ok(visibleStreets(s,40,40).every(q=>!oldAlley(q.route)));
 assert.equal(throughLine(s,{goal:'LongWatch',to:'HourDrum'},'下一处 · 十二时集'),'经百灯廊 · 去十二时集');
 assert.equal(throughLine(s,{goal:'LongWatch',to:'HourDrum'},'去投信'),'去投信');
});

test('the kiln side lanes wait for their own discovery and opening, even on the detailed atlas',()=>{
 const arc={},s={id:'Flue',p:islands.Flue,tide:{arc,ledger:{}},now:2};
 const find=()=>visibleStreets(s,19,31);
 const count=()=>branchLines(crossings.FlueToVitrify,s).length;
 assert.ok(!find().some(a=>a.lane==='cold'||a.lane==='draft'));
 arc.coldEarBowl=true;
 assert.equal(find().filter(a=>a.lane==='cold').length,1);
 assert.equal(count(),0);
 arc.kilnDraftAt=2;s.now=2+kilnDraftSeconds*.76;
 assert.equal(count(),0);
 s.now+=.12;
 assert.equal(count(),1);
 const deck=find();assert.ok(deck.some(q=>q.lane==='draft'));
 assert.ok(deck[0].level<0&&deck.at(-1).level>1);
 assert.ok(deck.every((q,i)=>!i||q.level>=deck[i-1].level));
});

test('surveyed upper and lower surfaces have distinct cuts and the map panel rotates in place',()=>{
 for(const deep of [true,false]){
  const bands=wellBands(deep);
  for(const {y,h,runs} of bands)for(const [left,right] of runs){
   const foot=x=>wellFoot(x,y+h*.5,'still',deep,.021)!=null;
   for(let x=left+h*.5;x<right;x+=h)assert.ok(foot(x));
   assert.ok(!foot(left-h*.5)&&!foot(right+h*.5));
  }
 }
 assert.notDeepEqual(wellBands(false),wellBands(true));
 const span=(bridge,turn=0)=>{
  const points=pivotFootprint({bridge},turn);
  const x=points.map(a=>a.x),y=points.map(a=>a.y);
  return [Math.max(...x)-Math.min(...x),Math.max(...y)-Math.min(...y)];
 };
 const [a,b]=span('ns'),[c,d]=span('ew');
 assert.ok(b>a&&c>d&&Math.abs(a-d)+Math.abs(b-c)<1e-5);
});

test('the next bend on both real routes belongs to the current floor and never points backwards',()=>{
 for(const [t,expect] of Object.entries({
  freight:{descent:'西侧楼梯',cool:'转桥井底',gateClosed:'井下货道',freight:'井下货道',surfaced:'沉舟埠',underAgain:'转桥井底'},
  eaves:{ascent:'东侧楼梯',porch:'穿檐巷',underEaves:'穿檐巷',soup:'无眠集',returnNorth:'百灯阶'},
 })){
  const tape=turningWellReplay(t);
  for(const [mark,name] of Object.entries(expect)){
   const {s}=atWellMark(tape,mark),g=guide(s),{p}=s;
   assert.equal(plotTitle(s),name,mark);assert.ok(g.line.length,mark);
   for(const [w,h,portrait] of [[482,1043,true],[1400,805,false]]){
    const project=(q,z=0)=>({x:w*.5+(q.x-p.x)*52,y:h*.5+(q.y-p.y)*38-((q.floor||0)-p.floor+z)*33});
    const v=routeMarker(p,g,project,{w,h,portrait},h-129);
    if(!v){assert.ok(!['porch','underEaves'].includes(mark),mark);continue;}
    assert.ok(v.x>=33&&v.x<=w-33&&v.y<h-129);
    let start=p,found=false;
    for(const end of g.line){
     const dx=end.x-start.x,dy=end.y-start.y,len=Math.hypot(dx,dy);
     if(len>.001){
      const k=((v.q.x-start.x)*dx+(v.q.y-start.y)*dy)/(len*len);
      if(k>=-1e-4&&k<=1.0001&&Math.hypot(start.x+dx*k-v.q.x,start.y+dy*k-v.q.y)<1e-4){
       assert.ok(Math.abs((v.q.floor||0)-((start.floor||0)*(1-k)+(end.floor||0)*k))<1e-4,mark);
       found=true;break;
      }
     }
     start=end;
    }
    assert.ok(found,mark);
   }
  }
 }
});

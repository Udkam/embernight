import {crossWays,roadAllowed} from '../src/game/ebb/delta.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { passage } from './ebb-pilot.mjs';
import { Crossing } from '../src/game/ebb/crossing.js';
import { validCheckpoint,checkpoint } from '../src/game/tide/record.js';
import { books,names,heart,last,creeks,routeTo,islands,crossings,deltaWaves,keyhole,emblems } from '../src/game/ebb/delta.js';
import { lowerCast } from '../src/game/ebb/cast.js';
import { areas,tideLand } from '../src/game/land.js';
import { touched } from '../src/game/ebb/paint.js';
import * as three from '../src/vendor/three.min.js';
import {rulekeeperKit} from '../src/game/ebb/folded-gallery.js';
import {reedActor} from '../src/game/ebb/reed-set.js';
import {surveyor} from '../src/game/ebb/star-set.js';

test('every lower district has a walkable way in both directions; every crossing has a supported seam',()=>{
  assert.ok(names.length>=62);
  assert.ok(Object.keys(crossings).length>=105);
  assert.deepEqual(routeTo(heart,'LampCinema'),[]);
  assert.deepEqual(routeTo(heart,'DriftDeck'),[]);
  assert.deepEqual(routeTo(heart,'DebtStall'),[]);
  assert.deepEqual(routeTo(heart,'FoldStage'),[]);
  const open={tide:{chronicle:{paperInvite:'return',paperHome:'return'},arc:{fanImprint:true,inkFerry:true,reelCurtain:true,reelStory:'restore',openedBanks:['Sight'],winterWeir:true,weightService:true,workshops:['TwinPots','Lightwell','Airlock'],readings:['Mayfly'],
    driftRig:true,driftResult:'lights',marketOpen:true,marketReceipt:true,secrets:['cog']},
    ledger:Object.fromEntries(names.map(id=>[islands[id].key,true]))}};
  for(const id of ['Wither','Arcade','Mayfly','Manyfaces','DebtStall','MeasureHall','ReedWeir','Pendula','Clappers'])open.tide.ledger[islands[id].key]='won';
  const archive=structuredClone(open);archive.tide.chronicle={paperInvite:'archive',paperHome:'archive'};
  const fast=structuredClone(open);fast.tide.arc.driftResult='fast';
  for (const id of names){
    if(id!==last&&id!==heart) {
      assert.ok(routeTo(id,heart,open).length,id+' return');
      assert.ok(routeTo(heart,id,open).length,id+' approach');
    }
    for(const {to,path} of creeks[id]){
      assert.ok(creeks[to].some(z=>z.to===id));
      const p=path.points,legal=[open,archive,fast].find(s=>roadAllowed(s,path));
      assert.ok(legal,path.slug+' does not open in either valid route');
      let floor=0,excursion=0,low=0,high=0;
      for(let j=1;j<p.length;j++)for(let i=0;i<=42;i++){
        const a=p[j-1],b=p[j],dx=(b[0]-a[0])/42,dy=(b[1]-a[1])/42;
        const q={x:a[0]+dx*i,y:a[1]+dy*i,floor,openRoutes:crossWays(legal)};
        const where=id+' to '+to+' at '+i;
        assert.ok(tideLand.support(q,.47,q),where);
        assert.ok(Math.abs(q.floor-floor)<=Math.hypot(dx,dy)*.42+.036,where+' no abrupt step');
        floor=q.floor;excursion=Math.max(excursion,Math.abs(floor));
        low=Math.min(low,floor);high=Math.max(high,floor);
      }
      assert.equal(floor,0,path.slug+' returns to the original landing');
      if(path.winter?.kind==='teaSaddle')assert.ok(excursion>.126&&excursion<.19,path.slug+' has a low, traversable frost crease, not a ramp');
      else if(path.silver)assert.ok(excursion>2.4,path.slug+' grades above the old lower walkway');
      else if(path.reed)assert.ok(excursion>1.05,path.slug+" crosses the actual crested bank");
      else if(path.measure)assert.ok(excursion>.60,path.slug+' passes through the actual recessed gallery');
      else if(path.slug==='HourDrumToLongWatch'){
        assert.equal(path.lantern.kind,'procession threshold');
        assert.equal(excursion,0,'the procession moves across level paving');
        assert.ok(path.lantern.points.some(x=>x[3]>3.6),'the level area is actually widened');
      }
      else if(path.observatory?.kind==='eclipse sill'){
        assert.equal(excursion,0,'the two inherited banks share one stone threshold');
        assert.ok(path.observatory.points.some(x=>x[3]>3.8),'the level viewing shoulder must be genuinely wider');
      }
      else if(path.lantern)assert.ok(excursion>(path.lantern.kind==="fire awning"?1.03:.685),path.slug+" traverses an actual market grade");
      else if(path.nursery)assert.ok(excursion>(path.slug==='PaperInDawn'?.385:path.slug==='PetalsToAurora'?1.05:.695),path.slug+' still reaches a real grade from either side');
      else if(path.silk?.kind==='dyePress')assert.ok(excursion>.61&&excursion<.71,path.slug+' rises over the dry press then returns to both old zero landings');
      else if(path.silk?.kind==='rigSill')assert.ok(excursion>.74&&excursion<.80,path.slug+' is low above real water but returns to both original stages');
      else if(path.silk?.kind==='audienceUnderwalk')assert.ok(excursion>.6&&excursion<.66,path.slug+' has a true under-seat descent but steps onto the old banks');
      else if(path.machine?.kind==='rookTailrace')assert.ok(low<-.57&&low>-.61&&high===0,path.slug+' follows the shallow service bed between both enlarged courts');
      else if(path.slug==='PendulaToBells'){
        assert.equal(path.machine.kind,'reedGallery');
        assert.equal(excursion,0,'the old freight bridge keeps its original flat surface');
        assert.equal(path.width,4.68);
        const loop=id===path.street?path.machine.balcony:path.machine.balcony.toReversed();
        for(let j=1;j<loop.length;j++){
          const [x,y]=loop[j-1],[u,v]=loop[j],n=Math.ceil(Math.hypot(u-x,v-y)/.14);
          for(let i=1;i<=n;i++){
            const q={x:x+(u-x)*i/n,y:y+(v-y)*i/n,floor};
            assert.ok(tideLand.support(q,.47,q),id+' to '+to+' via the listening gallery');
            assert.ok(Math.abs(q.floor-floor)<.085,'no ledge at a bend');
            high=Math.max(high,q.floor);floor=q.floor;
          }
        }
        assert.ok(high>1.15,'both approaches reach the high listening walk');
        assert.equal(floor,0);
      }
      else if(path.kiln||path.ink||path.silk||path.winter||path.machine||path.observatory)assert.ok(excursion>(path.silk?.kind==='cloth'||path.winter?.kind==='lee'?.63:path.observatory?.kind==='lanternNet'?.81:.92),path.slug+' has real grade, even reversed');
      else if(path.supply?.kind==='glass freight landing')assert.ok(excursion>.415&&excursion<.45,path.slug+' has a low loading shoulder before the original flat kiln bank');
      else if(path.supply)assert.ok(excursion>(path.slug==='ShardgateToTeaBarges'?1.30:.93),path.slug+' retains its actual surveyed level');
      else if(path.lung?.kind==='rib hauling sill')assert.ok(excursion>.65&&excursion<.70,path.slug+' has a low wide hauling crown that meets both old banks');
      else if(path.lung?.kind==='axle tidal rim')assert.ok(low<-.65&&low>-.69&&high>.57&&high<.62,path.slug+' must descend and climb from either shore');
      else if(path.lung)assert.ok(path.lung.kind==='iron air duct'?excursion>.61&&excursion<.67:excursion>1.16&&excursion<1.27,path.slug+' has a distinct supported level in both directions');
      else if(path.clock)assert.ok(excursion>.75&&excursion<.88,path.slug+' stays at the surveyed recessed height');
      else if(path.slug==='CalibrationWalk')assert.ok(low===0&&high>1.91&&high<1.94,'the ridge falls back into the star hollow');
      else if(path.slug==='ReedTowpath')assert.ok(low===0&&high>.61&&high<.63,'the towpath rises to the sedge shelf');
      else if(path.slug==='AirlockToWharfTrestle')assert.ok(low===0&&high>1.22&&high<1.25,'the steam bed follows the timber curve');
      else if(path.slug==='CrystalToAirlock')assert.ok(low===0&&high>.80&&high<.83,'the exposed shoulder of the meltwater cut');
      else if(path.slug==='GillsToAirlock')assert.ok(low===0&&high>.68&&high<.71,'the high gear housing clears the gutter');
      else if(path.slug==='KeelboneToAirlock')assert.ok(low===0&&high>1.36&&high<1.39,'the rib haulers rise to a second landing');
      else assert.equal(excursion,0,path.slug+' remains as surveyed');
    }
  }
});

test('all lower actors have a distinct physical root and a namespaced pose body in the packed kit',()=>{
  const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
  const data=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());
  const nodes=data.nodes.map(n=>n.name);
  for(const [name,stats] of Object.entries(lowerCast)){
    if(['Rulekeeper','SiltWarden','StarSurveyor'].includes(name)){
      const geo={facet(){},cap(){},side(){},line(){},bake(){return new three.Group();}};
      const model=(name==='Rulekeeper'?rulekeeperKit:name==='SiltWarden'?reedActor:surveyor)(three,()=>({...geo,ring(){}}),null);
      assert.equal(model.name,name);assert.ok(model.getObjectByName(name+'Body'));
      if(name==='Rulekeeper')assert.ok(model.getObjectByName('RuleBeam').getObjectByName('RuleLeaf'));
      continue;
    }
    assert.equal(nodes.filter(q=>q===name).length,1,name+' root');
    assert.equal(nodes.filter(q=>q===name+'Body').length,1,name+' body');
    assert.ok(stats.zh&&stats.posture);
  }
  assert.ok(new Set(Object.values(lowerCast).map(q=>q.posture)).size>=54);
});

test('the ink collision footprint, box, lane, moving gap and refuge genuinely differ',()=>{
  const z={x:0,y:0,r:1,a:0,reach:4,wind:1,t:1,spin:0};
  assert.ok(touched({...z,shape:'box'},{x:.91,y:.91}));
  assert.equal(touched({...z,shape:'disc'},{x:.91,y:.91}),false);
  assert.ok(touched({...z,shape:'lane'},{x:3.36,y:.62}));
  assert.equal(touched({...z,shape:'lane'},{x:-2,y:0}),false);
  assert.equal(touched({...z,shape:'refuge'},{x:.4,y:-.4}),false);
  assert.ok(touched({...z,shape:'refuge'},{x:3,y:1}));
  const ring={...z,shape:'ring',gap:.71,r:4.1,reach:.5,spin:1.5};
  assert.equal(touched(ring,{x:4.2,y:0}),false);
  assert.ok(touched({...ring,t:2},{x:4.2,y:0}));
});

test('first title through all six boroughs, named endings and back to the market on an input tape',()=>{
  const v=passage({above:true,back:true,rim:true,darkroom:true,cinema:true,wharf:true,market:true,duet:true,nightLock:true,measure:true,hunt:true,exchange:true,captures:true,snap:['Landscape-world','answer','Proof-riddle']});
  const {s}=v.j,a=s.tide.arc;
  assert.equal(s.id,'Haven');assert.equal(a.epilogue,'answer');
  assert.equal(a.secrets.length,6);assert.equal(a.readings.length,48);assert.equal(a.workshops.length,6);
  assert.equal(emblems(s).length,6);
  assert.equal(Object.keys(s.seen).length,97);
  assert.ok(Object.keys(s.tide.ledger).length>=70);
  assert.ok(s.stats.kills>=211);
  assert.ok(v.bouts.filter(q=>q.won).length>=55);
  for(const name of Object.keys(lowerCast))assert.ok(v.seen.includes(name),name);
  for(const id of names.filter(k=>islands[k].boss)) {
    assert.ok(s.done[id],id); assert.ok(v.marks[id+'-change']>0,id+' changes form');
  }
  assert.ok(v.patterns.length>=24);
  assert.ok(v.saveds.length>80);
  v.saveds.forEach((q,i)=>assert.ok(validCheckpoint(q),'autosave '+i+' at '+q.state.id));
  for(const [k,q] of v.images){
    const j=new Crossing(214,q,{},{});j.resume();
    assert.equal(j.s.id,q.state.id);
    if(k==='answer')assert.ok(j.s.panel.items.some(z=>z.key==='vow/answer'&&!z.disabled));
    if(k==='Landscape-world')assert.ok(j.s.fight.strokes.length);
    assert.ok(validCheckpoint(checkpoint(j.s)));
    if(k==='Landscape-world'){
      const bad=structuredClone(j.s);
      bad.fight.strokes[0].wind=NaN;
      assert.equal(validCheckpoint(checkpoint(bad)),false);
    }
    for(const change of [
      a=>a.readings.push(a.readings[0]),
      a=>a.secrets.push('phantom'),
      a=>a.pledges[11]=4,
      a=>a.echoes.push({id:'DryHeart',best:-1,count:44}),
      a=>a.cleared.push('madeUp'),
    ]){
      const bad=structuredClone(j.s);change(bad.tide.arc);
      assert.equal(validCheckpoint(checkpoint(bad)),false);
    }
  }
});

test('four seals via alternate roads can finish without consuming the optional chambers',()=>{
  const v=passage({seed:216,order:[3,5,1,2],ending:'remember',slots:[0,2,3,5],collect:false,snap:['answer']});
  const {s}=v.j;
  assert.equal(emblems(s).length,4);
  assert.equal(s.tide.arc.epilogue,'remember');
  assert.equal(s.tide.arc.secrets.length,0);
  const j=new Crossing(216,v.images[0][1],{},{});j.resume();
  const choices=j.s.panel.items;
  assert.ok(choices.find(x=>x.key==='vow/answer').disabled);
  j.press('#'+choices.findIndex(q=>q.key==='vow/letgo'));
  assert.equal(j.s.tide.arc.epilogue,'letgo');
});

test('an unbeaten court restarts locally, normal repeat earns no gold, a missing seal stays missing',()=>{
  const v=passage({order:[0],finish:false,lose:'Registry',replay:['Washbank'],snap:['Registry-retry']});
  const {s}=v.j;
  assert.equal(s.tide.arc.echoes.length,1);
  assert.ok(keyhole(s,last));
  const j=new Crossing(214,v.images[0][1],{},{});j.resume();
  assert.equal(j.s.panel.type,'retry');assert.equal(j.s.id,'Registry');
  assert.ok(!j.s.done.Registry&&!j.s.tide.ledger.undertowRegistry);
  j.press('accept');assert.equal(j.s.fight.key,'undertowRegistry');
});

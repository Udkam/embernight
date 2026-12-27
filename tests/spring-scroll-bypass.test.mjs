import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {scrollAt,scrollBed,scrollRidge} from '../src/game/ebb/spring-scroll-terrain.js';
import {doorway,scrollFrame,scrollState,unfolded} from '../src/game/ebb/spring-scroll-space.js';
import {passCue,savedRidge} from '../src/game/ebb/spring-scroll-pass.js';
import {passBearing} from '../src/game/ebb/spring-scroll-bypass.js';
import {scrollPlaces} from '../src/game/ebb/spring-scroll-compass.js';

const {abs,cos,hypot,PI,round,sin}=Math;
const point=(g,u,v)=>[g.x+u*g.ux+v*g.nx,g.z+u*g.uz+v*g.nz];
const along=(g,x,z)=>(x-g.x)*g.ux+(z-g.z)*g.uz;
const heading=(dx,dz)=>round(Math.atan2(dz,dx)*4/PI)*PI/4;

test('the chart pin is immutable, and an open, absent or unrelated pass never diverts a bearing',()=>{
  const a=Object.freeze({seed:214,pass:Object.freeze({i:2,j:0,sides:2,crossed:false})});
  const p=Object.freeze(savedRidge(a)),goal=Object.freeze(passCue(a,p)),d=p.r+1.65;
  const ask=(q,t=goal)=>passBearing(a,q,...point(p,-.6,-d),t);
  for(const gate of [null,{...p,sides:0},{...p,sides:3},{...p,crossed:true}])
    assert.equal(ask(gate),goal);
  for(const t of [null,{kind:'master',x:0,z:-48},{kind:'echo',x:96,z:0}]){
    assert.equal(ask(p,t),t);
  }
  assert.equal(passBearing(a,p,...point(p,0,-50),goal),goal);
  assert.ok(ask(p).detour);
  assert.equal(passBearing(a,p,...point(p,1,d),goal),goal);
  assert.deepEqual(passCue(a,p),goal);
});

// Start on the printed side, select either shoulder, follow only the
// eight compass directions and repeat the query at every quarter metre.
function trace(seed,i,j,sides,start,step=.25,edge=1.65){
  const a={seed,pass:{i,j,sides,crossed:false}},p=savedRidge(a),target=passCue(a,p);
  let [x,z]=point(p,start,(sides===1?1:-1)*(p.r+edge));
  let previous,tip=0,turns=0,incoming;
  for(let k=0;k*step<80;k++){
    const q=passBearing(a,p,x,z,target);
    const dx=q.x-x,dz=q.z-z,d=hypot(dx,dz);
    assert.equal(q.id,'pass');
    assert.ok(d>.001);
    if(q.detour&&q!==previous){
      assert.ok(d>=1.25-1e-6&&d<=8.001,'unusable turn distance '+d);
      const h=heading(dx,dz);
      assert.ok(hypot(dx-d*cos(h),dz-d*sin(h))<1e-6,'off the eight keyboard headings');
      if(incoming!==undefined)assert.ok(cos(h-incoming)>-.999,'bearing sent the player straight back');
      incoming=h;
      const room=scrollBed(seed,x,z).clearance;
      for(let t=.25;t<=d+1e-6;t+=.25){
        const limit=Math.min(.56,room+.11*t);
        assert.ok(scrollBed(seed,x+cos(h)*t,z+sin(h)*t).clearance>=limit-1e-6,'squeezed along a wall');
      }
      // Check the advertised leg, not only the next accepted step.
      for(let t=0;t<=d;t+=.08)
        assert.ok(scrollBed(seed,x+dx*t/d,z+dz*t/d).clearance>=.377,'blocked bend');
      previous=q;turns++;
    }
    if(!q.detour){
      assert.equal(q,target);
      assert.ok(tip>9&&turns>1,'never left the original bank');
      for(let t=0;t<=d;t+=.08)
        assert.ok(scrollBed(seed,x+dx*t/d,z+dz*t/d).clearance>=.377,'returned too early');
      return turns;
    }
    const h=heading(dx,dz);
    x+=step*cos(h);z+=step*sin(h);
    const u=along(p,x,z);
    tip=Math.max(tip,abs(start)>1.8?u*Math.sign(start):abs(u));
    assert.ok(scrollAt(a,x,z).clearance>=.377,'walk into a neighbouring foot');
  }
  assert.fail('bearing loop '+[seed,i,j,sides,start]);
}

test('both toes, short spines, adjacent roots and narrow reverse bends lead to the other feather',()=>{
  for(const [i,j] of [[2,0],[-8,-7],[-3,-2],[-5,3]]){
    for(const sides of [1,2])for(const u of [-3.2,3.2])trace(214,i,j,sides,u);
  }
  for(const args of [[9770,-4,23,2,-3.2],[7911,2,18,1,3.2],[11383,-7,14,2,3.2],
    [10276,-5,0,2,-3.2],[11971,-9,12,2,-3.2],[7091,-11,4,1,-3.2]])trace(...args);
});

test('thin diagonal spurs and concave banks do not trap the bearing in a loop',()=>{
  // These starts used to alternate between neighbouring grid cells. Ask
  // from both ends and both sides, including near the centre of the ridge.
  const spurs=[[214,-7,8],[214,-5,-8],[376,4,-5],[21116938,1,-4],[127,5,-1]];
  for(const [seed,i,j] of spurs)for(const side of [1,2]){
    for(const start of [-2.45,-.38,.38,2.45]){
      const turns=trace(seed,i,j,side,start);
      assert.ok(turns<=20,'too many turns at '+[seed,i,j,side,start]);
    }
    // Recover from nearly flush against the rock at running speed.
    for(const start of [-.38,.38])trace(seed,i,j,side,start,9.06/120,.378);
  }
});

const site=j=>unfolded(scrollState(j.s),j.s.p);
function travel(j,x,z){
  for(let n=0;n<1600;n++){
    const a=site(j),dx=x-a.x,dz=z-a.z,d=hypot(dx,dz);
    if(d<.012)return;
    const speed=Math.min(1,d*120/(j.s.p.pace>.69?9.06:6.614));
    j.step({x:speed*dx/d,y:speed*dz/d});
  }
  assert.fail('unreachable '+[x,z]);
}
function resume(cp){
  assert.ok(validCheckpoint(cp));
  const j=visitGarden(cp.state.seed,{},{spring:true});
  j.data=cp;j.resume();return j;
}
function halfWay(){
  const state=JSON.parse(readFileSync(new URL('./fixtures/landscape-61-entry.json',import.meta.url),'utf8')).state;
  const j=resume(checkpoint({...state,spring:true,cut:null,p:{...state.p,...doorway}}));
  j.step({});j.press('interact');
  const g=scrollRidge(j.s.seed,2,0),d=g.r+1.65;
  for(const x of [0,60,96])travel(j,x,0);
  for(const u of [-3.26,2.37,-.64])travel(j,...point(g,u,-d));
  assert.equal(scrollState(j.s).pass.sides,2);
  return checkpoint(j.s);
}

test('a free call offers the lamp here, and a chosen return trail still guides both ways around the rock',()=>{
  const half=halfWay();
  for(const map of [false,true]){
    let j=resume(half);
    const p=savedRidge(scrollState(j.s)),d=p.r+1.65;
    if(map){
      // Choose the longer end deliberately. The pin remains at the actual
      // feather even while the question is pointing around a different page.
      travel(j,...point(p,-3.3,-d));
      j.press('map');j.press('scroll/pass');
      assert.equal(j.s.panel.scrollId,'pass');
      assert.deepEqual(scrollPlaces(j.s).find(q=>q.id==='pass'),passCue(scrollState(j.s),p));
      j.press('accept');
    }else{
      j.press('springSight');
      assert.match(j.s.toast.msg,/举灯/);
      assert.equal(scrollFrame(j.s).cue.detour,undefined);
      for(let k=0;k<82;k++)j.step({});
      j.press('map');j.press('scroll/pass');j.press('accept');
    }
    assert.match(j.s.toast.msg,/沿山脚|绕过山尾/);
    const first=scrollFrame(j.s).cue;
    assert.ok(first.detour);
    const stopped=site(j);
    for(let k=0;k<82;k++)j.step({});
    j.press('springSight');
    assert.deepEqual(scrollFrame(j.s).cue,first);
    assert.deepEqual(site(j),stopped);
    let reloaded=false,arrived=false,previous;
    for(let k=0;k<1300;k++){
      const f=scrollFrame(j.s,map),q=f.cue;
      assert.equal(q.kind,'pass');
      assert.equal(f.pass.sides,2);
      const u=along(p,f.x,f.z);
      if(!reloaded&&abs(u)>13){
        assert.ok(map?u<0:u>0);
        j=resume(checkpoint(j.s));j.press('springSight');
        assert.match(j.s.toast.msg,/绕/);
        reloaded=true;continue;
      }
      if(j.s.now-f.ask>.74)j.press('springSight');
      const dx=q.x-f.x,dz=q.z-f.z;
      if(!q.detour){
        travel(j,q.x,q.z);arrived=true;break;
      }
      const h=heading(dx,dz);
      if(previous!==undefined)assert.ok(cos(h-previous)>-.999,'compass reversed');
      previous=h;
      j.step({x:cos(h),y:sin(h)});
      const next=site(j);
      assert.ok(hypot(next.x-f.x,next.z-f.z)>.04,'direction ran into a wall');
    }
    assert.ok(reloaded&&arrived);
    assert.equal(scrollFrame(j.s).pass.side,1);
    for(const u of [-3.3,2.5,-.1]){
      if(scrollState(j.s).pass.sides===3)break;
      travel(j,...point(p,u,d));
    }
    assert.equal(scrollState(j.s).pass.sides,3);
    assert.equal(scrollFrame(j.s).cue.detour,undefined);
    travel(j,...point(p,0,d));travel(j,...point(p,0,-d));
    assert.ok(scrollState(j.s).pass.crossed);
  }
});

test('a deliberate selection of the painter keeps priority over an unfinished wing',()=>{
  const j=resume(halfWay());
  j.press('map');j.press('scroll/master');j.press('accept');
  assert.equal(scrollFrame(j.s).cue.kind,'master');
  for(let k=0;k<80;k++)j.step({});
  j.press('springSight');
  assert.equal(scrollFrame(j.s).cue.kind,'master');
});

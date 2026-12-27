import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {checkpoint,validCheckpoint,validState} from '../src/game/tide/record.js';
import {doorway,scrollFrame,scrollState,unfolded} from '../src/game/ebb/spring-scroll-space.js';
import {scrollClue,scrollSignal} from '../src/game/ebb/spring-scroll-path.js';
import {scrollPlaces} from '../src/game/ebb/spring-scroll-compass.js';
import {touchSlots} from '../src/game/tide/ribbon.js';
import {scrollAt,scrollRidge} from '../src/game/ebb/spring-scroll-terrain.js';
import {passClue,walkPass} from '../src/game/ebb/spring-scroll-pass.js';
import {scrollLook} from '../src/game/ebb/spring-scroll-view.js';

const load=name=>JSON.parse(readFileSync(new URL('./fixtures/landscape-61-'+name+'.json',import.meta.url),'utf8'));
const tick=(j,count=1,input={})=>{for(let k=0;k<count;k++)j.step(input);};
const site=s=>unfolded(scrollState(s),s.p);
function enter(){
  const initial=load('entry').state;
  const j=visitGarden(initial.seed,{},{spring:true});
  j.data=checkpoint({...initial,spring:true,cut:null,p:{...initial.p,...doorway}});
  assert.ok(validCheckpoint(j.data));
  j.resume();tick(j);
  assert.equal(scrollSignal(j.s)?.id,'unfold');
  j.press('interact');
  assert.ok(scrollState(j.s));
  return j;
}
function reach(j,x,z,max=1600){
  for(let k=0;k<max;k++){
    const p=site(j.s),dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
    if(d<.012)return;
    const v=Math.min(1,d*120/(j.s.p.pace>.69?9.06:6.614));
    j.step({x:dx/d*v,y:dz/d*v});
  }
  assert.fail('missed '+[x,z]+' from '+JSON.stringify(site(j.s)));
}

function point(g,u,v){
  return [g.x+u*g.ux+v*g.nx,g.z+u*g.uz+v*g.nz];
}

function resume(j){
  const cp=checkpoint(j.s);
  assert.ok(validCheckpoint(cp));
  const other=visitGarden(j.s.seed,{},{spring:true});
  other.data=cp;
  other.resume();
  assert.deepEqual(scrollState(other.s).pass,scrollState(j.s).pass);
  return other;
}

test('举灯后从来时这一岸接白羽，等、接、起飞、开口和穿越分别发生',()=>{
  const j=enter(),{s}=j,g=scrollRidge(s.seed,2,0),d=g.r+1.65;
  tick(j,172);
  reach(j,0,0);reach(j,60,0);reach(j,96,0);
  reach(j,...point(g,-3.26,-d));
  tick(j,30);
  const at=site(s),oil=s.p.flasks,stamp=scrollFrame(s).pass;
  assert.equal(stamp.sides,0);
  assert.equal(scrollSignal(s).id,'heronLamp');
  assert.ok(touchSlots(s,{w:844,h:390,portrait:false,small:true},scrollSignal(s))
    .some(q=>q.key==='interact'&&q.label==='举灯'));
  const pose=stamp.bird.pose;
  j.press('interact');
  const pass=quiet=>scrollFrame(s,quiet).pass;
  const {offer}=pass();
  assert.equal(pass().bird.pose,pose);
  assert.deepEqual(site(s),at);
  assert.equal(offer.side,2);
  const clock=s.now;
  j.press('map');tick(j,114);
  assert.equal(s.now,clock);
  assert.equal(pass().offer,offer);
  j.press('map');
  assert.equal(s.panel,null);
  tick(j,101);
  assert.ok(!offer.sent);
  j.press('interact');j.press('springSight');
  tick(j);
  assert.ok(offer.sent);
  assert.equal(pass().offer,offer);
  assert.ok(!pass().sides);
  assert.equal(pass(true).bird.pose,.04);
  assert.equal(scrollAt(scrollState(s),g.x,g.z).clearance<0,true);
  tick(j,480);
  assert.ok(pass().bird.visible&&pass().bird.age<0);
  assert.ok(offer.caughtAt<0);
  const interrupted=resume(j);
  assert.ok(!scrollFrame(interrupted.s).pass.offer);
  assert.equal(scrollSignal(interrupted.s).action,'举灯');
  assert.equal(scrollState(interrupted.s).pass,undefined);
  assert.ok(Object.values(scrollFrame(s).cue).includes('落下的白羽'));
  reach(j,offer.tx,offer.tz);
  assert.ok(offer.caughtAt>clock);
  assert.equal(s.p.flasks,oil);
  assert.ok(offer.caughtAt+1>s.now);
  while(s.now<offer.caughtAt+86/120-1e-6)tick(j);
  assert.equal(pass().sides,0);
  const before=pass().bird;
  tick(j);
  const opened=pass(),path=scrollState(s);
  assert.equal(opened.sides,3);
  assert.equal(opened.openAt,s.now);
  assert.ok(Math.abs(opened.bird.pose-before.pose)<.002);
  assert.ok(opened.bird.age===0&&opened.bird.visible);
  assert.ok(scrollAt(path,g.x,g.z).clearance>=1.59);
  assert.equal(path.pass.crossed,false);
  assert.equal(s.p.flasks,oil);
  tick(j,67);
  assert.ok(pass().bird.visible&&pass().bird.pose>1.55);
  reach(j,...point(g,0,0));
  assert.ok(!path.pass.crossed);
  reach(j,...point(g,0,d));
  assert.deepEqual(path.pass,{i:2,j:0,sides:3,crossed:true});
  const restored=resume(j);
  assert.equal(scrollFrame(restored.s).pass.bird.visible,false);
  j.press('map');j.press('scrollReturn');
  assert.deepEqual(site(s),{x:0,z:8});
  j.press('interact');
  assert.ok(!scrollState(s));
});

test('在羽痕正中举灯也要接羽，另一岸可独立点亮，离开时不消耗灯油',()=>{
  const j=enter(),{s}=j,g=scrollRidge(s.seed,2,0),d=g.r+1.65;
  tick(j,172);reach(j,0,0);reach(j,60,0);reach(j,96,0);
  reach(j,...point(g,0,-d));
  const oil=s.p.flasks;
  j.press('interact');tick(j,400);
  const r=scrollFrame(s).pass;
  assert.ok(!r.sides&&r.offer.caughtAt<0);
  assert.ok(Math.hypot(r.offer.tx-r.offer.x,r.offer.tz-r.offer.z)>2.52);
  reach(j,...point(g,-.8,-d-10));
  assert.ok(!scrollFrame(s).pass.offer);
  assert.ok(!scrollState(s).pass);
  assert.equal(s.p.flasks,oil);
  const bank=resume(j);
  for(const [u,v] of [[-8,-14],[-19,-14],[-23,-8],[-22,1],[-16,5.7],[-3.2,d]])
    reach(bank,...point(g,u,v));
  for(const sign of [-1,1])for(const offset of [-4.28,-.1,0,1.73,4.3]){
    const rebuilt=resume(sign>0?bank:j),q=rebuilt.s,p=q.p;
    if(sign<0)reach(rebuilt,...point(g,0,-d));
    reach(rebuilt,...point(g,offset,sign*d));
    tick(rebuilt,5);
    const {x,z}=site(q);
    assert.equal(scrollSignal(q).id,'heronLamp');
    rebuilt.press('interact');
    const f=scrollFrame(q),o=f.pass.offer;
    assert.ok(o&&o.side===(sign>0?1:2));
    for(let k=0;k<=64;k++){
      const here=scrollAt(scrollState(q),x+(o.tx-x)*k/64,z+(o.tz-z)*k/64);
      assert.ok(here.clearance>p.r);
    }
    tick(rebuilt,201);
    assert.equal(scrollFrame(q).pass.sides,0);
    reach(rebuilt,o.tx,o.tz);
    tick(rebuilt,90);
    assert.equal(scrollFrame(q).pass.sides,3);
    assert.equal(q.p.flasks,oil);
  }
});

test('同岸错过后，白羽等在落点，离开再回可重试，旧半翼读入后可立即举灯',async t=>{
  const first=enter(),g=scrollRidge(first.s.seed,2,0),d=g.r+1.65;
  for(const x of [0,60,96])reach(first,x,0);
  reach(first,...point(g,-3.26,-d));
  for(const from of [0,2])await t.test(from?'旧半翼':'未踩印',()=>{
    if(from)for(const u of [2.37,-.64])reach(first,...point(g,u,-d));
    const j=resume(first),s=j.s,a=scrollState(s),oil=s.p.flasks;
    const pin=()=>scrollPlaces(s).find(p=>p.kind==='pass');
    const saved=from?{i:g.i,j:g.j,sides:from,crossed:false}:undefined;
    assert.deepEqual(a.pass,saved);
    // First input after restoring, before the first movement or render.
    j.press('interact');
    const {pass}=scrollFrame(s),o=pass.offer;
    assert.equal(o.from,from);
    assert.equal(pass.side,o.side);
    assert.equal(o.side,2);
    assert.ok(!s.toast);
    tick(j,234);
    assert.ok(o.sent&&o.caughtAt<0);
    j.press('map');j.press('scroll/pass');j.press('accept');
    const feather={kind:'pass',id:'pass',name:'落下的白羽',x:o.tx,z:o.tz};
    assert.deepEqual(pin(),feather);
    assert.deepEqual(scrollFrame(s).cue,feather);
    assert.match(s.toast.msg,/落下的白羽/);
    reach(j,...point(g,-.8,-12.36));
    assert.equal(scrollFrame(s).pass.offer,o);
    assert.deepEqual(scrollFrame(s).cue,feather);
    assert.match(scrollClue(s),/接住/);
    assert.ok(!scrollSignal(s));
    j.press('springSight');
    assert.match(s.toast.msg,/落下的白羽/);
    reach(j,...point(g,-.8,-14.01));
    assert.ok(!scrollFrame(s).pass.offer);
    assert.deepEqual(a.pass,saved);
    assert.notEqual(pin().name,feather.name);
    assert.doesNotMatch(s.toast?.msg||'',/落下|绕/);
    // The old half-wing can still guide the way back beyond the
    // 19 m discovery circle. It must not send us around the mountain.
    if(from)reach(j,...point(g,-.8,-20.3));
    j.press('springSight');
    assert.ok(!scrollFrame(s).cue.detour);
    assert.doesNotMatch(s.toast.msg,/落下|绕/);
    reach(j,...point(g,-.8,-d));
    assert.match(s.toast.msg,/举灯/);
    assert.equal(scrollSignal(s).id,'heronLamp');
    j.press('interact');
    const second=scrollFrame(s).pass.offer;
    assert.ok(second.at>o.at&&second.side===o.side);
    assert.equal(second.from,from);
    assert.ok(!s.toast);
    reach(j,second.tx,second.tz);tick(j,274);
    assert.deepEqual(a.pass,{i:g.i,j:g.j,sides:3,crossed:false});
    assert.equal(s.p.flasks,oil);
    assert.ok(validCheckpoint(checkpoint(s)));
    j.press('springSight');tick(j);
    assert.match(s.toast.msg,/折鹭山口/);
  });
});

test('the traveller opens both wings, crosses in either direction and returns to a quiet pass',()=>{
  let j=enter();
  const g=scrollRidge(j.s.seed,2,0),d=g.r+1.65;
  const go=(u,v)=>reach(j,...point(g,u,v));
  const rock=()=>scrollAt(scrollState(j.s),g.x,g.z);
  const ridge=()=>scrollFrame(j.s).pass;
  const shoulders=()=>{
    for(const side of [-1,1]){
      const toe=point(g,side*(g.length*.5+d),0);
      assert.ok(scrollAt(scrollState(j.s),...toe).clearance<j.s.p.r,
        'the old shortcut under the shoulder must stay blocked');
    }
  };
  tick(j,172);
  reach(j,0,0);reach(j,60,0);reach(j,96,0);
  go(-3.26,-d);tick(j,88);
  const floor=rock().floor;
  shoulders();
  assert.ok(rock().clearance<0);
  go(-.3,-d);
  assert.ok(!ridge().armed);
  go(2.24,-d);tick(j,64);
  assert.equal(ridge().armed,true);
  assert.match(passClue(ridge()),/回身/);
  go(1.06,-d);
  assert.equal(scrollState(j.s).pass,undefined);
  go(-.76,-d);tick(j,49);
  const half={i:2,j:0,sides:2,crossed:false};
  assert.deepEqual(scrollState(j.s).pass,half);
  assert.ok(rock().clearance<0);
  shoulders();
  // Before the first draw after a resume, a request must sound from the
  // same walkable contour as the mark, not from the other side of the rock.
  const pin=scrollPlaces(j.s).find(n=>n.kind==='pass');
  assert.equal(pin.name,'山背的白羽');
  const checkBearing=()=>{
    const f=scrollFrame(j.s),target=f.cue;
    assert.equal(target.detour,true);
    assert.match(j.s.toast.msg,/绕/);
    assert.doesNotMatch(j.s.toast.msg,/脚边/);
    const octant=Math.round(Math.atan2(target.z-f.z,target.x-f.x)*4/Math.PI);
    assert.ok(j.s.toast.msg.includes('往'+['东','东南','南','西南','西','西北','北','东北'][(8+octant)%8]));
    assert.deepEqual(scrollPlaces(j.s).find(n=>n.kind==='pass'),pin);
    for(let k=0;k<=32;k++){
      const x=f.x+(target.x-f.x)*k/32,z=f.z+(target.z-f.z)*k/32;
      assert.ok(scrollAt(f.state,x,z).clearance>=j.s.p.r);
    }
  };
  j=resume(j);
  j.press('springSight');
  assert.match(j.s.toast.msg,/举灯/);
  assert.equal(scrollFrame(j.s).cue.name,'举灯唤鹭');
  assert.ok(!scrollFrame(j.s).cue.detour);
  const L={w:844,h:390,portrait:false,small:true};
  assert.ok(touchSlots(j.s,L,null).some(q=>q.key==='springSight'&&q.label==='听水'));
  tick(j,84);
  j.press('map');j.press('scroll/pass');j.press('accept');
  checkBearing();
  assert.ok(j.s.toast.left>2.66,'a repeated bearing needs its full audible and visible span');
  j=resume(j);
  assert.equal(scrollSignal(j.s).id,'heronLamp');
  // Only a deliberate map selection requests the old second feather.
  j.press('map');j.press('scroll/pass');j.press('accept');
  checkBearing();
  assert.equal(ridge().bird.visible,true);
  // The western shoulder now reaches the floor. Walk around the outside
  // of its root, including the seam to the adjoining leaf.
  const firstAnswer=j.s.toast;
  go(-3.7,-d);go(-4,-9);go(-8,-14);
  assert.equal(j.s.toast,firstAnswer);
  checkBearing();
  go(-19,-14);
  go(-23,-8);go(-22,1);
  assert.equal(scrollState(j.s).j,1);
  j.press('springSight');
  assert.equal(scrollFrame(j.s).cue.kind,'pass');
  go(-16,5.7);
  assert.deepEqual(scrollState(j.s).pass,half);
  assert.equal(ridge().crossed,false);
  go(-3.2,d);tick(j,94);
  j.press('springSight');
  assert.deepEqual(scrollFrame(j.s).cue,pin);
  go(2.37,d);tick(j,75);
  assert.match(j.s.toast.msg,/回身/,'an active route cannot overwrite a new footprint');
  go(.16,d);
  assert.deepEqual(scrollState(j.s).pass,half);
  go(-.38,d);
  assert.deepEqual(scrollState(j.s).pass,{...half,sides:3});
  assert.equal(rock().floor,floor);
  assert.ok(rock().clearance>1.5);
  shoulders();
  assert.ok(ridge().openAt>=0);
  for(let k=0;k<531;k++){
    tick(j);
    if(k%4)continue;
    for(const reduced of [false,true]){
      const q=scrollFrame(j.s,reduced);
      for(const ratio of [16/9,21/9]){
        const look=scrollLook(q,j.s.p,j.s.now,ratio,reduced);
        assert.ok(Object.values(look).every(Number.isFinite),'invalid camera at tick '+k);
      }
    }
  }
  assert.equal(ridge().bird.visible,false);
  go(0,d);go(0,0);
  assert.equal(ridge().crossed,false);
  go(0,-d);
  assert.equal(ridge().crossed,true);
  const first=ridge().crossAt;
  go(0,d);
  assert.equal(ridge().crossAt,first);
  j=resume(j);
  assert.equal(ridge().bird.visible,false);
  assert.equal(ridge().crossed,true);
  assert.ok(rock().clearance>1.5);
  assert.equal(scrollState(j.s).marks,0);
  j.press('map');tick(j,2);
  assert.equal(j.s.panel?.type,'folio');
  j.press('magnify');tick(j,1);
  assert.equal(j.s.panel.detail,true);

  j.press('scrollReturn');
  assert.deepEqual(site(j.s),{x:0,z:8});
  assert.ok(touchSlots(j.s,L,scrollSignal(j.s)).some(q=>q.key==='interact'&&q.label==='回到卷桥'));
  j.press('interact');
  assert.equal(scrollState(j.s),null);
  assert.equal(scrollSignal(j.s).id,'unfold');
  j.press('interact');
  assert.deepEqual(scrollState(j.s).pass,{...half,sides:3,crossed:true});
  reach(j,0,0);reach(j,60,0);reach(j,96,0);
  go(-3.26,-d);go(0,-d);
  assert.equal(ridge().bird.visible,false);
  assert.ok(ridge().perch);
  shoulders();
  const before=ridge().crossAt;
  for(const v of [d,-d]){
    go(0,0);go(0,v);
    assert.equal(ridge().crossAt,before);
    assert.ok(ridge().crossed);
    assert.equal(rock().floor,floor);
    assert.ok(rock().clearance>1.5);
  }
  assert.ok(validCheckpoint(checkpoint(j.s)));
});

test('running or dashing straight at the closed saddle cannot pass through it',()=>{
  const j=enter(),s=j.s,g=scrollRidge(s.seed,2,0);
  tick(j,172);
  reach(j,0,0);reach(j,60,0);reach(j,96,0);
  reach(j,...point(g,0,-g.r-1.65));
  const input={x:g.nx,y:g.nz};
  let dashed=false,closest=Infinity;
  for(let k=0;k<72;k++){
    if(k===7)j.press('dash',Math.atan2(g.nz,g.nx));
    j.step(input);
    dashed||=!!s.p.dodge;
    const p=site(s),v=(p.x-g.x)*g.nx+(p.z-g.z)*g.nz;
    closest=Math.min(closest,-v-g.r);
    assert.ok(v<0);
    assert.ok(scrollAt(scrollState(s),p.x,p.z).clearance>=s.p.r-.00005);
  }
  assert.ok(dashed);
  assert.ok(closest<s.p.r+.17);
  assert.equal(scrollState(s).pass,undefined);
});

test('standing still, moving parallel to the print or jumping pages never stamps a wing',()=>{
  const seed=214,g=scrollRidge(seed,-3,2),d=g.r+1.65;
  const a={seed,i:g.i,j:g.j,marks:0},r={},s={now:1};
  const step=(u,v)=>{s.now+=1/120;walkPass(s,a,r,...point(g,u,v));};
  for(let k=0;k<=90;k++)step(-3+k*.06,d-.78);
  for(let k=0;k<600;k++)step(2.4,d-.78);
  assert.ok(r.gate.armed);
  assert.equal(a.pass,undefined);
  for(let k=1;k<=30;k++)step(2.4,d-.78+k*.052);
  for(let k=1;k<=55;k++)step(2.4-k*.06,d+.78);
  assert.equal(a.pass,undefined);
  step(-3,d);step(2,d);step(-3,d);
  assert.ok(!r.gate.armed);
  assert.equal(a.pass,undefined);
});

test('an invalid page, a non-existent side or an impossible crossing cannot survive a checkpoint',()=>{
  const j=enter(),a=scrollState(j.s);
  a.pass={i:2,j:0,sides:1,crossed:false};
  assert.ok(validCheckpoint(checkpoint(j.s)));
  for(const patch of [{i:0},{j:1.5},{i:2**35},{sides:0},{sides:4},{crossed:true},{crossed:0}]){
    a.pass={i:2,j:0,sides:1,crossed:false,...patch};
    assert.equal(validState(checkpoint(j.s).state),false,JSON.stringify(patch));
  }
});


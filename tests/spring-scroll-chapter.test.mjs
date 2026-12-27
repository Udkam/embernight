import test from 'node:test';
import assert from 'node:assert/strict';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {scrollNodes,scrollChoice,scrollGuide} from '../src/game/ebb/spring-scroll-chapter.js';
import {scrollAt,scrollSupport} from '../src/game/ebb/spring-scroll-terrain.js';
import {enterScroll,walkScroll,scrollFrame,scrollState,unfolded,inWindow,
 foldScroll,leaveScroll} from '../src/game/ebb/spring-scroll-space.js';
import {scrollSignal,touchScroll} from '../src/game/ebb/spring-scroll-path.js';

function enter(home){
 const {s}=visitGarden(214,{},{spring:true});
 s.id=s.tide.arc.chapter='Landscape';
 s.seen.Landscape=true;
 if(home)s.tide.chronicle.paperHanded=home;
 assert.ok(enterScroll(s));
 return s;
}

// Follow the straight segments against the same height, movement and
// page rebasing checks as the walker. Don't set the wet or story bits.
function walk(s,to){
 const a=scrollState(s),start=unfolded(a,s.p);
 const dx=to.x-start.x,dz=to.z-start.z,n=Math.ceil(Math.hypot(dx,dz)/.064);
 for(let i=1;i<=n;i++){
  const q=inWindow(a,{x:start.x+dx*i/n,z:start.z+dz*i/n});
  assert.ok(scrollSupport(q,s.p.r,s.p,a),'unreachable '+to.id);
  Object.assign(s.p,q);
  s.now+=1/120;
  walkScroll(s);
 }
}

test('直走赴约不误领支线，先入卷、归家和晴窗都不查试印',()=>{
 for(const home of ['','return','archive']){
  const s=enter(home),a=scrollState(s);
  const {nodes,cue}=scrollFrame(s);
  assert.deepEqual(cue,{kind:'master',x:0,z:-48});
  assert.deepEqual(nodes.slice(0,3).map(q=>q.id),['home','master','seal']);
  for(const q of nodes.slice(0,3))assert.equal(scrollChoice(a,q),null);
  assert.equal(scrollSignal(s).id,'leaveScroll');
  walk(s,cue);
  assert.equal(a.marks,0);
  assert.equal(s.fight,null);
  assert.equal(scrollSignal(s).id,'challenge');
  assert.equal(scrollGuide(a,0,-48,true).kind,'seal');
  assert.deepEqual(scrollGuide({...a,signed:true},0,-48,true),{kind:'shadow',x:4.4,z:-55.6});
 }
});

test('逆爪随实走跨页，在真湿汊上留下双印，按收信地点回应，旧岸可重访',()=>{
 const answers=new Set();
 for(const home of ['','archive','return']){
  const s=enter(home),a=scrollState(s);
  for(const [id,marks,next] of [['reverse',1,'shelter'],['shelter',3,'ford'],
    ['ford',23,'bough'],['bough',31,'master']]){
   const {nodes}=scrollFrame(s),q=nodes.find(n=>n.id===id);
   assert.ok(q&&!q.done);
   if(next!=='master')assert.ok(!nodes.some(n=>n.kind===next));
   walk(s,q);
   const signal=scrollSignal(s);
   assert.equal(signal.node.id,id);
   assert.ok(touchScroll(s,signal));
   assert.equal(a.marks,marks);
   assert.equal(scrollFrame(s).cue.kind,next);
   assert.equal(scrollChoice(a,q),null,'a stale node cannot advance twice');
   if(id==='ford'){
    assert.equal(a.i,1);
    assert.match(s.toast.msg,/白脚印/);
   }
  }
  answers.add(s.toast.msg);
  assert.equal(a.j,-1);
  assert.equal(s.tide.arc.inkFerry,undefined);
  assert.ok(foldScroll(s)&&leaveScroll(s)&&enterScroll(s));
  assert.equal(scrollState(s).marks,31);
  assert.ok(scrollFrame(s).nodes.find(n=>n.kind==='bough').done);
 }
 assert.equal(answers.size,3);
});

test('绕行干岸不冒领湿脚印，暂离支线仍能按印送舟',()=>{
 const a=Object.freeze({marks:3|(1<<23),seed:3,home:'archive'});
 const ford=scrollNodes(a,33,-14.2).find(n=>n.id==='ford');
 assert.equal(scrollChoice({...a,marks:1},ford),null);
 const q=scrollChoice(a,ford);
 assert.match(q.text,/干纸/);
 assert.doesNotMatch(q.text,/白脚印/);
 assert.equal(q.marks,7|(1<<23));
 assert.equal(scrollGuide(a,33,-14.2,true).kind,'seal');
 assert.equal(scrollGuide({...a,signed:true},33,-14.2,true).kind,'ford');
});

test('先接逆爪就先带路，借影只在送舟后一次，补信和已读纸样不串位',()=>{
 const signed={signed:true,home:'return',marks:0,seed:214};
 const node=a=>scrollNodes(a,0,-48).find(n=>n.kind==='shadow');
 const q=node(signed);
 assert.equal(q.id,'shadow');
 for(const a of [{...signed,signed:false},{...signed,reply:true}]){
  assert.equal(node(a),undefined);
  assert.equal(scrollChoice(a,q),null);
  assert.equal(scrollGuide(a,0,-48,true).kind,'seal');
 }
 for(const [marks,kind] of [[0,'shadow'],[1,'shelter'],[3,'ford'],[7,'bough'],[15,'shadow']]){
  const a={...signed,marks};
  assert.equal(scrollGuide(a,0,-48,true).kind,kind);
  assert.equal(scrollGuide(a,q.x,q.z,true).kind,kind);
 }
 const a={...signed,marks:8191|(1<<23)};
 assert.equal(scrollChoice(a,{...q,x:q.x+48}),null);
 const note=scrollChoice(a,q);
 assert.equal(note.marks,a.marks|8192);
 const done={...a,marks:note.marks};
 assert.equal(node(done),undefined);
 assert.equal(scrollChoice(done,q),null);
 assert.deepEqual(scrollGuide(done,q.x,q.z,true),{kind:'home',x:0,z:8});
});

function reachShadow(home){
 const s=enter(home);
 s.done.Landscape=true;
 walk(s,{x:0,z:-48});
 const stamp=scrollSignal(s);
 assert.equal(stamp.id,'seal');
 assert.ok(touchScroll(s,stamp));
 const start=s.now;
 for(let i=1;i<=300;i++){s.now=start+i/120;walkScroll(s);}
 const q=scrollFrame(s).shadow;
 assert.ok(q&&!q.done);
 walk(s,q);
 assert.ok(!scrollSignal(s),'do not catch the shadow through the departing boat');
 s.now=start+5.6;walkScroll(s);
 const signal=scrollSignal(s);
 assert.equal(signal.node.id,'shadow');
 assert.ok(touchScroll(s,signal));
 assert.equal(scrollState(s).marks,8192);
 assert.equal(scrollFrame(s).shadow.at,s.now);
 assert.equal(touchScroll(s,signal),false);
 return s;
}

test('借影等到船走远，停在原地不冒领脚步，折回白渡重进卷不再借第二次',()=>{
 const s=reachShadow('archive');
 s.now+=3.1;walkScroll(s);
 walk(s,{x:5,z:-55.6});
 assert.equal(scrollFrame(s).shadow.stepAt,-100);
 assert.ok(foldScroll(s)&&leaveScroll(s)&&enterScroll(s));
 assert.equal(scrollFrame(s).shadow,null);
 assert.equal(scrollState(s).marks,8192);
 assert.equal(scrollFrame(s).cue.kind,'home');
});

test('小影只借第一步，玩家折身和跨页不改它的落脚点',()=>{
 const s=reachShadow('return');
 walk(s,{x:4.69,z:-55.6});
 assert.equal(scrollFrame(s).shadow.stepAt,-100);
 walk(s,{x:5.2,z:-55.6});
 const {stepAt,tx,tz}=scrollFrame(s).shadow;
 assert.ok(stepAt>0&&tx>=4.72&&tx<=4.79&&Math.abs(tz+55.6)<1e-8);
 walk(s,{x:-24.3,z:-55.6});
 const q=scrollFrame(s);
 assert.equal(q.i,-1);
 assert.deepEqual([q.shadow.stepAt,q.shadow.tx,q.shadow.tz],[stepAt,tx,tz]);
 assert.equal(q.shadow.answered,true);
});

test('任意远页的纸样位置稳定，成对见闻可以逆序找、回头读',()=>{
 const a=Object.freeze({marks:31,home:'',seed:214}),saved=new Map();
 for(const base of [0,9001,-17332,2**32]){
  const seen=new Set();
  for(let i=base-5;i<=base+5;i++)for(let j=-3;j<=3;j++){
   const x=i*144,z=j*144,nodes=scrollNodes(a,x,z);
   assert.ok(nodes.length<=16);
   assert.equal(nodes.length,new Set(nodes.map(n=>n.id)).size);
   for(const n of nodes.filter(q=>q.kind==='echo')){
    assert.ok(!seen.has(n.id));
    seen.add(n.id);
    assert.deepEqual(scrollNodes({...a,i:1,j:-1},n.x+24,n.z-.01).find(q=>q.id===n.id),n);
    const surface=scrollAt(a,n.x,n.z);
    assert.ok(surface.water===0&&surface.clearance>1.5);
    saved.set(n.motif,n);
   }
  }
  assert.ok(seen.size>=76);
 }
 assert.equal(saved.size,8);
 for(const [key,n] of saved){
  const first=scrollChoice(a,n),other=saved.get(key^1);
  const b={...a,marks:scrollChoice(a,other).marks},reply=scrollChoice(b,n);
  assert.notEqual(first.text,reply.text);
  assert.ok(reply.marks<2**24&&(reply.marks&31)===31);
  const c={...a,marks:reply.marks};
  const old=scrollNodes(c,n.x,n.z).find(q=>q.id===n.id);
  assert.equal(old.done,true);
  assert.equal(scrollChoice(c,old).marks,c.marks);
 }
});

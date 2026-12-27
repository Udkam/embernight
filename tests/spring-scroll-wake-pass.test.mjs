import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,OrthographicCamera,Vector3} from '../src/vendor/three.min.js';
import {cuts} from '../src/game/cues.js';
import {ironwork} from '../src/game/tide/soundbank.js';
import {marks} from '../src/game/ebb/earmarks.js';
import {scrollAt,scrollRidge,scrollSize} from '../src/game/ebb/spring-scroll-terrain.js';
import {soundPass} from '../src/game/ebb/spring-scroll-pass-audio.js';
import {mountScrollWake} from '../src/game/ebb/spring-scroll-wake.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {enterScroll,scrollFrame,unfolded,walkScroll} from '../src/game/ebb/spring-scroll-space.js';
import {scrollLook} from '../src/game/ebb/spring-scroll-view.js';
import {springLens} from '../src/game/ebb/spring-lens.js';

function visit(i=3,j=-2){
 const seed=214,ridge=scrollRidge(seed,i,j);
 const {x,z,ux,uz,nx,nz,r}=ridge;
 const point=(u,v)=>({x:x+ux*u+nx*v,z:z+uz*u+nz*v});
 const tracks=[point(-2,r+1.65),point(2,r+1.65)].map(p=>Object.freeze({...p,a:Math.atan2(uz,ux)}));
 const pass=Object.freeze({...ridge,tracks:Object.freeze(tracks),side:1,sides:1,halfSide:1,
  progress:.5,back:.4,crossed:false,halfAt:10,openAt:-100,crossAt:-100});
 const state={i,j,seed,inside:true};
 const q={state,i,j,seed,entry:1,pass,sign:-100,ask:-100,marks:0,...tracks[1]};
 const s={spring:true,id:'Landscape',p:{x:319+(q.x-i*scrollSize),y:-137+(q.z-j*scrollSize)},
  now:10,tide:{arc:{scroll:state}},notes:[]};
 return {pass,q,s,point};
}

test('折鹭回声从走过的起点和对岸传来，开口重音早于展翼，过门只留一爪',()=>{
 for(const i of [3,-2,2**30]){
  const {s,pass,point}=visit(i);
  const play=(event,p=pass)=>{
   soundPass(s,p,event);
   const notes=s.notes.splice(0);
   for(const n of notes){
    const sample=cuts[n.sample]??marks[n.sample]??ironwork[n.sample];
    assert.notEqual(n.clip,n.sample);
    assert.ok(sample&&n.vol>0&&n.vol<1&&Math.abs(n.pan)<=.75);
    assert.ok(n.delay>=0&&n.tail*n.pitch<=sample[1]&&n.release<n.tail);
   }
   return notes;
  };
  assert.equal(play('appear').length,1);
  assert.ok(play('mark')[0].pitch>play('back')[0].pitch);
  const [near,echo]=play('turn');
  assert.ok(near.pan===0&&echo.delay>.2&&echo.pan*pass.ux<0);
  for(const side of [1,2]){
   const u=side===1?1:-1;
   s.p.x=319+(point(0,u*(pass.r+1.65)).x-i*scrollSize);
   const [fold,wave,step]=play('half',{...pass,halfSide:side,side:3-side});
   assert.equal(fold.pan,0);
   assert.ok(wave.pan*pass.nx*u<0&&step.pan===wave.pan&&step.delay>.25);
   const [low,wing]=play('open',{...pass,sides:3,halfSide:3-side});
   assert.ok(low.pitch<fold.pitch&&wing.rise===.25&&wing.tail>.64);
   const answer=play('cross',{...pass,sides:3,crossed:true,crossSide:side});
   assert.equal(answer.length,1);
   assert.ok(answer[0].sample.startsWith('foot')&&answer[0].pan===step.pan);
  }
  s.p.dodge={};
  assert.deepEqual(play('mark'),[]);
  assert.deepEqual(play('back'),[]);
  assert.equal(play('turn').length,2);
  for(const flag of [{cut:{}},{fight:{}},{panel:{}},{spring:false},{death:true},{id:'Garden'}])
   soundPass({...s,...flag},pass,'open');
  assert.deepEqual(s.notes,[]);
 }
});

function stage(t,i,j){
 const {q,s,pass,point}=visit(i,j);
 const group=new Group(),draw=mountScrollWake({group}),mesh=group.getObjectByName('ScrollWake');
 const g=mesh.geometry,{position,pigment}=g.attributes;
 t.after(()=>{g.dispose();mesh.material.dispose();});
 function frame(now,fields={},settings={}){
  s.now=now;
  const next=Object.freeze({...pass,...fields});
  draw(s,now,{quality:0,scroll:{...q,pass:next},...settings});
  assert.equal(group.children.length,1);
  assert.equal(mesh.renderOrder,2);
  assert.equal(mesh.visible,!!g.drawRange.count);
  const last=Math.max(...g.index.array.subarray(0,g.drawRange.count));
  const points=[];
  for(let k=0;k<=last;k++){
   const x=mesh.position.x+position.getX(k),z=mesh.position.z+position.getZ(k);
   const y=position.getY(k)-scrollAt(q.state,x,z).floor;
   const a=pigment.getW(k);
   assert.ok(y>.045&&y<.218&&a>=0&&a<=1);
   points.push({u:(x-pass.x)*pass.ux+(z-pass.z)*pass.uz,v:(x-pass.x)*pass.nx+(z-pass.z)*pass.nz,y});
  }
  return points;
 }
 return {s,q,pass,point,frame};
}

test('半压只抖本岸再答对岸，落墨不遮中线，开通双向，静帧不漂移',t=>{
 for(const i of [3,2**30]){
  const {frame,pass}=stage(t,i);
  const r=pass.r;
  assert.equal(frame(9.99).length,0);
  for(const halfSide of [1,2]){
   const dir=halfSide===1?1:-1,first={halfSide,side:3-halfSide,sides:halfSide};
   const near=frame(10.106,first),far=frame(10.52,first);
   assert.ok(near.some(p=>p.y>.11)&&near.every(p=>p.v*dir>r+.52));
   assert.ok(far.length&&far.every(p=>p.v*dir< -r-.5&&p.v*dir> -r-3));
   assert.equal(frame(11.06,first).length,0);
   const open={halfSide,sides:3,openAt:12};
   const both=frame(12.46,open);
   assert.ok(both.some(p=>p.v>r)&&both.some(p=>p.v< -r));
   assert.ok(both.every(p=>Math.abs(p.v)>r+.5));
   const quiet={reduced:true},still=frame(12.44,open,quiet);
   assert.deepEqual(frame(12.62,open,quiet),still);
   assert.ok(still.every(p=>p.y<.05));
   assert.equal(frame(12.86,open).length,0);
   const cross={...open,crossed:true,crossAt:13,crossSide:halfSide};
   const print=frame(13.18,cross,quiet);
   assert.ok(print.length&&print.every(p=>p.v*dir< -r-1.9&&Math.abs(p.u)<1.1));
   assert.equal(frame(13.73,cross).length,0);
  }
 }
});

test('旧页、问路和山图不叠折鹭回声，翻滚不吞掉实际开口',t=>{
 const {frame,pass,q,s,point}=stage(t);
 const open={sides:3,openAt:10};
 s.p.dodge={};
 assert.ok(frame(10.27,open).length);
 s.p.dodge=null;
 assert.equal(frame(10.28,open,{atlas:true}).length,0);
 q.ask=10;q.cue=point(7,pass.r+1.65);
 const asking=frame(10.39,open);
 assert.ok(asking.length);
 assert.deepEqual(frame(10.39,{sides:0}),asking);
 q.ask=9.7;
 const answered=frame(10.39,open);
 assert.notDeepEqual(asking,answered);
 q.ask=-100;
 assert.deepEqual(frame(10.39,open),answered);
 q.entry=10.1;
 assert.equal(frame(10.43,open).length,0);
 q.entry=0;q.i=0;q.j=-1;
 assert.equal(frame(10.44,open).length,0);
 q.i=pass.i;q.j=pass.j;
 s.fight={};
 assert.equal(frame(10.45,open).length,0);
});

test('214 东侧山口在第一面松开后，南岸双纹留在横屏按键栏上方',t=>{
 const {q,s,point,frame,pass}=stage(t,2,0);
 Object.assign(q,point(-.74,-pass.r-1.65));
 Object.assign(s.p,{x:319+q.x-2*scrollSize,y:-137+q.z,floor:scrollAt(q.state,q.x,q.z).floor,
  drift:Math.atan2(-pass.uz,-pass.ux),speed:0});
 for(const reduced of [false,true]){
  const f=scrollLook(q,s.p,10.5,16/9,reduced);
  f.h=f.w*9/16;f.z-=.381;
  const {theta,phi,x,y,z,w,h}=f;
  const camera=new OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
  camera.position.set(x+32*Math.sin(theta)*Math.cos(phi),y+32*Math.sin(phi),z+32*Math.cos(theta)*Math.cos(phi));
  camera.lookAt(x,y,z);camera.updateMatrixWorld();springLens(camera,f);
  for(const age of [.38,.5,.75]){
   const ink=frame(10+age,{sides:2,halfSide:2},{reduced});
   assert.ok(ink.length);
   for(const v of ink){
    const a=point(v.u,v.v),height=scrollAt(q.state,a.x,a.z).floor+v.y;
    const b=new Vector3(319+a.x-2*scrollSize,height,-137+a.z).project(camera);
    assert.ok(450*(1-b.y)<770&&800*(1+b.x)<1570);
   }
  }
 }
});

test('V 在半压时收在岩外，通路落定后能指到山心，踏过旧岩面有真实落脚纹',t=>{
 const {frame,pass,q,s,point}=stage(t);
 Object.assign(q,point(0,pass.r+1.65),{cue:{...point(0,0),kind:'pass'},ask:12});
 Object.assign(s.p,{x:319+q.x-q.i*scrollSize,y:-137+q.z-q.j*scrollSize,
  floor:scrollAt(q.state,q.x,q.z).floor});
 q.state.pass={i:q.i,j:q.j,sides:1,crossed:false};
 const near=frame(13,{},{reduced:true});
 assert.ok(near.length&&near.every(p=>p.v>pass.r));
 q.state.pass.sides=3;
 const open=frame(13,{sides:3},{reduced:true});
 assert.ok(open.some(p=>Math.abs(p.v)<.01));
 q.ask=-100;
 Object.assign(q,point(0,0));
 s.fx=[{kind:'dust',tone:'ash',x:s.p.x,y:s.p.y,a:0,t:.1,time:.25}];
 assert.ok(frame(13.2,{sides:3}).length);
});

test('214 远页从实走初次出脚到冲回、绕山和过门，回答与自身脚步互不吞音',()=>{
 const game=visitGarden(214,{sound:0},{spring:true}),s=game.s;
 s.id=s.tide.arc.chapter='Landscape';s.seen.Landscape=true;
 s.panel=s.cut=null;s.now=1;
 assert.ok(enterScroll(s));
 const a=s.tide.arc.scroll,p=scrollRidge(a.seed,3,-2),d=p.r+1.65;
 const point=(u,v)=>({x:p.x+p.ux*u+p.nx*v,z:p.z+p.uz*u+p.nz*v});
 const start=point(-2.2,d);
 Object.assign(s.p,{x:319+start.x,y:-137+start.z,floor:scrollAt(a,start.x,start.z).floor});
 s.notes.length=0;walkScroll(s);
 const sounds=()=>s.notes.splice(0).filter(n=>n.clip.startsWith('heron-')).map(n=>n.sample);
 function walk(u,v){
  const target=point(u,v);
  for(let k=0;k<380;k++){
   const at=unfolded(a,s.p),x=target.x-at.x,z=target.z-at.z,d=Math.hypot(x,z);
   if(d<.015&&!s.p.dodge)return;
   const speed=Math.min(1/d,120/(s.p.pace>.69?9.06:6.614));
   game.step({x:x*speed,y:z*speed});
  }
  assert.fail('未到达 '+[u,v]);
 }
 walk(2.2,d);
 assert.deepEqual(sounds(),['breach','stave','stave','stave','foot1','foot3']);
 game.press('dash');walk(-2.32,d);
 assert.deepEqual(sounds(),['hatch','breach','foot2']);
 assert.equal(scrollFrame(s).pass.halfSide,1);
 // The short cut now lies inside the solid shoulder. Skirt the toe on
 // this same page's ridge, then walk back to the far bank's first print.
 const old=point(p.length*.5+p.r+1.31,d);
 assert.ok(scrollAt(a,old.x,old.z).clearance<0);
 walk(4.5,d);walk(6,11);walk(11.4,11);walk(12,6.6);
 walk(14.5,4.1);walk(19.7,2);walk(19.7,-d);walk(4,-d);walk(-2.2,-d);
 assert.equal(sounds().at(-1),'foot3');
 game.press('dash');walk(2.32,-d);
 assert.deepEqual(sounds(),['hatch','swell']);
 assert.equal(scrollFrame(s).pass.sides,3);
 walk(0,-d);walk(0,d);
 assert.ok(a.pass.crossed);
 assert.deepEqual(sounds(),['foot3']);
 walk(0,-d);
 assert.deepEqual(sounds(),[]);
});

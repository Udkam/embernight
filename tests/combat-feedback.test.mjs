import test from 'node:test';
import assert from 'node:assert/strict';
import {skyReplay} from './ebb-sky-replay.mjs';
import {sluiceTrip} from './ebb-sluice-replay.mjs';
import {oilRun} from './oil-yard-replay.mjs';
import {habit} from './pilot.mjs';
import {passage} from './ebb-pilot.mjs';
import {actorStage} from './ebb-actor-stage.mjs';
import {anchoriteReplay} from './ebb-anchorite-replay.mjs';
import {bossNote} from '../src/game/ebb/signs.js';
import {fishAtSluice,sluiceHint} from '../src/game/tide/sluice-cues.js';
import {applyLayout,standard} from '../src/game/layout.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {replayTheater} from './ebb-theater-replay.mjs';
import {pen} from '../src/game/ink.js';
import {combatArt,placeLabels} from '../src/game/warnings.js';
import {orreryView} from '../src/game/ebb/orrery-harbor.js';
import {strokeLayer} from '../src/game/ebb/brush.js';
import {clamp,mix,areas,dist} from '../src/game/land.js';
import {staggerNotice,combatFeedback} from '../src/game/combat-feedback.js';
import * as T from '../src/vendor/three.min.js';

// Canvas pixels are not rasterised. The original pen, clip paths, effect
// clocks, projection units and stroke renderer issue their real draw calls.
globalThis.window={devicePixelRatio:1};globalThis.Path2D=class {};
function plate(width,height,reduced=false,options={}){
 const stack=[],boxes=[],edges=[],shades=[],bars=[];
 let transform=[1,0,0];
 const gradient=()=>({addColorStop(){}});
 const c=new Proxy({
  globalAlpha:1,font:'15px',save(){stack.push([this.globalAlpha,transform]);},
  restore(){[this.globalAlpha,transform]=stack.pop();},
  translate(x,y){const [k,a,b]=transform;transform=[k,a+x*k,b+y*k];},
  scale(x,y){const [k,a,b]=transform;transform=[x*k,a,b];},
  createRadialGradient:gradient,createLinearGradient:gradient,
  measureText(text){
   const size=Number(this.font.match(/([\d.]+)px/)[1]);
   return {width:Array.from(String(text)).reduce((sum,k)=>sum+(k===' '?.29:k.codePointAt(0)>255?1:.59)*size,0)};
  },
  fillText(str,x,y,n){
   const size=Number(this.font.match(/([\d.]+)px/)[1]);
   const span=Math.min(this.measureText(str).width,n||2048);
   const [k,u,v]=transform;
   boxes.push({msg:str,x:u+x*k,y:v+y*k,a:(span/2+2)*k,b:(size*.53+2)*k,scale:k,alpha:this.globalAlpha});
  },
 },{get:(o,k)=>o[k]??(()=>{})});
 const d=pen({getContext:()=>c,getBoundingClientRect:()=>({width,height})});
 d.resize();const L=d.begin();
 const {u,w,h,portrait}=L,ratio=width/height,runtime={numbers:true,touch:portrait,reduced,...options};
 const cam=new T.OrthographicCamera(-1,1,1,-1,.1,128);
 const view={viewport:{width,height},project(x,y,z=0){
  const p=new T.Vector3(x,z,y).project(cam);
  return {x:(p.x+1)*width*.5,y:(1-p.y)*height*.5};
 }};
 const at=(q,z=0)=>{
   const p=view.project(q.x,q.y,z);
   return {x:p.x/u,y:p.y/u};
 };
 const shape=d.shape,shade=d.shade,rect=d.rect;
 d.rect=(x,y,w,h,tone,...rest)=>{
  if(tone==='#040911de')bars.push({x:x+w/2,y:y+h/2,a:w/2,b:h/2});
  rect(x,y,w,h,tone,...rest);
 };
 d.shape=(pts,fill,outline,n,...rest)=>{
  if(outline&&pts.length===130&&n>2&&n<3)edges.push(pts);
  shape(pts,fill,outline,n,...rest);
 };
 d.shade=(x,y,w,h,...rest)=>{
  const [k,u,v]=transform;shades.push({x:x+u,y:y+v,a:w/2,b:h/2});
  shade(x,y,w,h,...rest);
 };
 function render(s,floor=false){
  const p=s.p,e=s.enemies[0],court=areas[s.id];
  const spread=clamp(1.26-dist(p,court)*.085),master=s.id==='DryHeart';
  const open=clamp((master?.655:.351)+.119*spread);
  const f=s.id==='Epicycle'?orreryView(court,p,e,ratio):s.id==='Umbra'||master?
   {x:mix((p.x+e.x)/2,court.x,.183+.281*spread),z:mix((p.y+e.y)/2,court.y,.231+.316*spread)-.741*open,
    phi:mix(portrait?.941:.766,portrait?.956:.674,open),w:portrait?mix(17.6,23.4,open):mix(24.681,30.238,open)}:
   {x:p.x+clamp((e.x-p.x)*.206,-2.63,2.63),z:p.y+clamp((e.y-p.y)*.151,-1.943,1.943),
    phi:portrait?.941:.766,w:portrait?14.942:22.822};
  // The free camera follows the last hit or the nearest living sentry.
  // Assuming enemy[0] leads the shot hides the overlap during a lock change.
  if(s.id==='Hunt'){
   const live=s.enemies.filter(e=>e.hp>0&&e.targetable!==false);
   const target=live.find(e=>e.id===p.who)||live.slice().sort((a,b)=>dist(a,p)-dist(b,p))[0];
   const wide=s.fight?.duel;
   f.x=p.x+clamp((target.x-p.x)*(wide?.284:.206),-2.63,2.63);
   f.z=p.y+clamp((target.y-p.y)*(wide?.244:.151),-1.943,1.943);
   const span=Math.max(...live.flatMap(e=>[Math.abs(e.x-p.x),Math.abs(e.y-p.y)*Math.sin(f.phi)*ratio]));
   f.w=(portrait?Math.max(14.942,ratio*19.177):Math.max(22.77,ratio*12.837))+clamp((span-6.453)*.482,0,wide?5.423:3.317);
   if(wide)f.w*=1.094;
  }
  // The second phase frames the pair more steeply than the six-seal
  // introductions. These exchanges happen before the refuge is requested.
  if(master&&e.phase>=2){
   const span=Math.max(Math.abs(p.x-e.x),Math.abs(p.y-e.y)*ratio*.716);
   f.x=mix(p.x,e.x,.493);f.z=mix(p.y,e.y,.472);f.phi=portrait?1.08:.823;
   f.w=Math.max(f.w,span+(portrait?6.73:9.238),portrait?19.4:Math.max(31.7,ratio*18.166));
   if(p.swing?.key==='execute')f.w*=.951;
  }
  const top=f.w*(runtime.touch&&!portrait?1.031:1);
  const z=f.z+(runtime.touch?(portrait?1.853:.094):-.381),y=.675+(p.floor||0);
  cam.left=-top/2;cam.right=top/2;cam.top=top/ratio/2;cam.bottom=-cam.top;
  cam.position.set(f.x,y+32*Math.sin(f.phi),z+32*Math.cos(f.phi));
  cam.lookAt(f.x,y,z);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const scaleX=width/top;
  Object.assign(view.viewport,{scaleX,scaleY:scaleX*Math.sin(f.phi),yaw:0,tilt:f.phi});
  boxes.length=0;edges.length=0;shades.length=0;bars.length=0;
  combatArt(d,s,view,L,runtime);
  const labels=boxes.splice(0);
  if(floor)strokeLayer(d,s,view,L,runtime);
  if(stack.length)throw Error('canvas unbalanced');
  return {labels,edges,shades,bars,at,L,px:scaleX/u};
 }
 return render;
}
const wait=(j,n,input={})=>{for(let k=0;k<n;k++)j.step(input);};
const sentry=guard=>{const j=skyReplay('Epicycle-world',100,{x:1,y:0});wait(j,232);if(guard)j.press('guard');wait(j,12);return j;};
function dual(){
 const {j}=oilRun('watch'),s=j.s;
 for(let n=0;n<140&&s.fight.bells[0].hp;n++){
  const input=habit({s,press:key=>j.press(key)},'arc',n);
  wait(j,6,input);
 }
 return j;
}

const labelsFor=(frame,msg)=>frame.labels.filter(q=>q.msg===msg);
const misses=(q,p,gap=0)=>Math.abs(q.x-p.x)>q.a+gap||Math.abs(q.y-p.y)>q.b+gap;
const screens=[[1280,720],[390,844,false,{touch:false}],[390,844,true],[320,700,true]];
function check(frame,expected){
 const {labels,L}=frame;
 for(const msg of expected)assert.equal(labelsFor(frame,msg).length,1,msg);
 for(const [i,q] of labels.entries()){
  assert.ok(q.x-q.a>0&&q.x+q.a<L.w&&q.y-q.b>0&&q.y+q.b<L.h,q.msg);
  for(const other of labels.slice(i+1))
   assert.ok(Math.abs(other.x-q.x)>q.a+other.a||Math.abs(other.y-q.y)>q.b+other.b,q.msg+' / '+other.msg);
 }
}
function clearEdge(labels,points){
 // Check the actual painted path at < 1 logical pixel intervals.
 let last=points.at(-1);
 for(const q of points){
  const n=Math.ceil(dist(q,last));
  for(let j=0;j<n;j++){
   const p={x:mix(last.x,q.x,j/n),y:mix(last.y,q.y,j/n)};
   for(const box of labels)assert.ok(misses(box,p,1.2),box.msg+' crosses a live edge');
  }
  last=q;
 }
}
test('parry and return on the revolving deck clear two real bands and both posed faces in wide and narrow frames',async()=>{
 const {show,point}=await actorStage();
 const j=sentry(true),s=j.s;
 assert.equal(s.p.hp,106);assert.equal(s.tide.arc.ring,2);
 const render=screens.map(args=>plate(...args));
 const before=structuredClone(s.fx);
 for(let i=0;i<render.length;i++){
  const f=render[i](s,true);
  check(f,['完美弹反','重击 · 回钟','18']);
  assert.equal(f.edges.length,2);
  for(const ring of f.edges)clearEdge(f.labels,ring.map(([x,y])=>({x,y})));
  for(const q of f.labels)assert.equal(q.scale,1);
 }
 assert.deepEqual(s.fx,before);
 // Advance all the intervening hits. The same reaction cannot jump from
 // one side to the other as its size, the armour and both gaps change.
 const last=new Map();
 for(let n=1;n<=91;n++){
  j.step({});
  for(let i=0;i<render.length;i++){
   const f=render[i](s,n===61);
   const parry=labelsFor(f,'完美弹反')[0];
   assert.ok(parry);
   if(last.has(i))assert.ok(dist(parry,last.get(i))<35);
   last.set(i,parry);
   if(n!==61)continue;
   const [w,h,reduced,opts]=screens[i],key=reduced?'重  处决':'L  处决';
   show(s,reduced,w/h);
   for(const current of [f,plate(w,h,reduced,opts)(s,true)]){
    check(current,[key,'第三声','完美弹反','106','18']);
    assert.ok(!labelsFor(current,'重击 · 回钟').length);
    assert.equal(current.edges.length,2);
    for(const ring of current.edges)clearEdge(current.labels,ring.map(([x,y])=>({x,y})));
    const call=labelsFor(current,key)[0];
    for(const name of ['Visor','OrreryHead']){
     const pivot=point(name),face=current.at(pivot,pivot.z);
     for(const q of current.labels)assert.ok(misses(q,face,current.px*.39),q.msg+' covers '+name);
     if(name==='OrreryHead')assert.ok(dist(call,face)*current.L.u<96);
    }
    if(reduced)for(const q of current.labels)assert.equal(q.scale,1);
   }
  }
 }
 assert.equal(s.p.hp,106);assert.equal(s.tide.arc.ring,0);
 assert.ok(s.fx.some(f=>f.msg==='重击 · 回钟'));
});

test('a failed parry shows the real loss and turning numbers off still leaves the action and response',()=>{
 const miss=sentry(false).s;
 assert.equal(miss.p.hp,87);
 const f=plate(1280,720)(miss,true);
 check(f,['−19']);
 assert.ok(!labelsFor(f,'完美弹反').length);
 const j=skyReplay('cornerMoon',19);
 j.press('guard');wait(j,78);
 const s=j.s;
 assert.equal(s.id,'Umbra');assert.equal(s.tide.arc.ring,0);
 const withHits=plate(1280,720)(s);
 check(withHits,['L  处决','第三声','完美弹反','103','14']);
 assert.ok(!labelsFor(withHits,'重击 · 回钟').length);
 const before=checkpoint(s),effects=structuredClone(s.fx);
 assert.ok(validCheckpoint(before));
 try{
  assert.ok(applyLayout({...standard,'heavy.0.0':'KeyU','heavy.1.0':13}));
  for(const [options,key] of [[{},'U'],[{pad:true},'十字键 ↓'],[{touch:true},'重']]){
   const clean=plate(390,844,true,{numbers:false,touch:false,...options})(s);
   check(clean,[key+'  处决','完美弹反','第三声']);
   assert.ok(!clean.labels.some(q=>/^\d+$/.test(q.msg)));
  }
 }finally{applyLayout(standard);}
 // Checkpoint metadata is stamped anew, and transient words are deliberately
 // excluded from the saved state. Compare both parts separately.
 const after=checkpoint(s);
 assert.ok(validCheckpoint(after));
 assert.deepEqual(after.state,before.state);
 assert.deepEqual(s.fx,effects);
 const restored=replayTheater(before).s;
 assert.ok(restored.enemies[0].stagger);
 assert.ok(labelsFor(plate(390,844,true)(restored),'重  处决').length);
});

function firstHeavy(j){
 for(let k=0;k<96;k++){
  if(k%9===0)j.press('heavy');
  j.step({});
  const swing=j.s.p.swing;
  if(swing?.key==='execute'||swing?.key==='cleave'&&swing.target===0)return swing;
 }
 assert.fail('no heavy swing after release');
}
test('one broken bell and two real staggered guards issue one execution, then change it when the lock changes',()=>{
 for(const lock of [false,true]){
  const j=dual(),s=j.s,[guard,fish]=s.enemies;
  assert.ok(!s.fight.bells[0].hp&&guard.stagger&&fish.stagger);
  assert.ok(s.fx.some(q=>q.msg==='先碎钟'));
  if(lock)j.press('lock');
  const target=lock?guard:fish;
  assert.equal(staggerNotice(s,target,{}),'L  处决');
  for(const args of screens){
   const frame=plate(...args)(s);
   check(frame,[args[2]?'重  处决':'L  处决','破势','断鸣','24','49','重击 · 回钟']);
   assert.ok(!labelsFor(frame,'先碎钟').length);
  }
  const swing=firstHeavy(j);
  assert.equal(swing.key,'execute');assert.equal(swing.target,target.id);
 }
});
function besideBar(frame,index,msg){
 const bar=frame.bars[index],q=labelsFor(frame,msg)[0];
 assert.ok(q&&bar,msg+' needs both the mark and its real health bar');
 const gap=Math.abs(bar.x-q.x)-bar.a-q.a;
 assert.ok(Math.abs(bar.y-q.y)<14&&gap>=0&&gap<26,msg+' drifted from bar '+index+': '+JSON.stringify({q,bar}));
}
test('the command and the watch instruction change sides on the same lock press, clear of both sentries and the blade',async()=>{
 const actors=await actorStage(),j=dual(),s=j.s;
 const views=screens.map(args=>plate(...args));
 const saved=checkpoint(s);
 assert.ok(validCheckpoint(saved));
 for(const lock of [false,true]){
  if(lock)j.press('lock');
  assert.match(sluiceHint(s),lock?/先取伞/:/先取鱼/);
  for(const [i,[w,h,quiet]] of screens.entries()){
   actors.show(s,quiet,w/h);
   const frame=views[i](s);
   besideBar(frame,lock?0:1,quiet?'重  处决':'L  处决');
   besideBar(frame,lock?1:0,'破势');
   clearClock(frame,actors,['Brolly','Koi','Pilgrim']);
  }
  // Restoring the same checkpoint has no positional history or transient
  // text. It still has the correct broken targets and the same heavy move.
  const again=replayTheater(saved);
  if(lock)again.press('lock');
  const frame=plate(390,844,true,{numbers:false})(again.s);
  besideBar(frame,lock?0:1,'重  处决');
  const swing=firstHeavy(again);
  assert.equal(swing.target,again.s.enemies[lock?0:1].id);
  assert.ok(!labelsFor(plate(390,844,true)(again.s),'重  处决').length);
  assert.doesNotMatch(sluiceHint(again.s)||'',/先取/);
 }
});
test('after executing the umbrella, release the old lock to take the second real opening',()=>{
 for(const release of [false,true]){
  const j=dual(),s=j.s,[guard,fish]=s.enemies;
  j.press('lock');
  const first=firstHeavy(j),view=plate(390,844,false,{touch:false});
  assert.equal(first.target,guard.id);
  assert.equal(sluiceHint(s),'双双破势');
  for(let n=0;n<100&&s.p.swing===first&&!first.beat;n++)j.step({});
  assert.equal(first.beat,1);
  assert.ok(!guard.stagger&&fish.stagger);
  assert.equal(sluiceHint(s),'鱼已破势，换锁再出手');
  if(release)j.press('lock');
  for(let n=0;n<156&&s.p.swing===first&&first.t<first.link;n++){
   assert.ok(!labelsFor(view(s),'L  处决').length);
   j.step({});
  }
  assert.ok(first.t>=first.link);
  const free=view(s);
  if(release){
   assert.equal(sluiceHint(s),'鱼已破势，趁现在还手');
   assert.equal(labelsFor(free,'破势').length,0);
   besideBar(free,1,'L  处决');
  }else check(free,['破势']);
  j.press('heavy');j.step({});
  assert.equal(s.p.swing.key,release?'execute':'cleave');
  assert.equal(s.p.swing.target,release?fish.id:guard.id);
 }
});
test('a broken umbrella beyond reach cannot borrow the raised fish silhouette to advertise an execution',async()=>{
 const j=sluiceTrip(110),s=j.s,actors=await actorStage();
 j.press('dash');wait(j,22,{x:1,y:0});
 assert.match(sluiceHint(s),/靠近/);
 wait(j,72,{y:-1});
 assert.match(sluiceHint(s),/伞已破势/);
 for(const [w,h,quiet,opt] of screens){
  actors.show(s,quiet,w/h);
  const frame=plate(w,h,quiet,opt)(s);
  besideBar(frame,0,quiet?'重  处决':'L  处决');
  clearClock(frame,actors,['Brolly','Koi','Pilgrim']);
 }
});
test('cutting a cord at range leaves a broken umbrella, closing the distance enables the original heavy execution',()=>{
 for(const close of [false,true]){
  const j=sluiceTrip(110),s=j.s;
  j.press('dash');wait(j,22,{x:1,y:0});
  if(close)wait(j,72,{y:-1});
  const [e,fish]=s.enemies;
  assert.ok(e.stagger);assert.equal(dist(s.p,e)-e.r<=6.33,close);
  for(const args of screens){
   const f=plate(...args)(s);
   const call=args[2]?'重  处决':'L  处决';
   if(close)check(f,[call]);
   else{
    check(f,['破势','断丝','29']);
    assert.equal(labelsFor(f,call).length,0);
    const bell=s.fight.bells[0],amount=labelsFor(f,'29')[0];
    assert.equal(bell.hp,82);
    for(const z of [.2,1.27,2.28])assert.ok(misses(amount,f.at(bell,z),f.px*.24));
    const needle=fishAtSluice(s,fish.attack);
    assert.ok(needle);
    const ink=f.labels.filter(q=>['断丝','破势','29'].includes(q.msg));
    clearEdge(ink,needle.outline.map(q=>f.at(q,.092)));
   }
  }
  const swing=firstHeavy(j);
  assert.equal(swing.key,close?'execute':'cleave');
  assert.equal(swing.target,close?e.id:0);
 }
});
test('a clear label keeps its original coordinates, alpha and size, including after another room reused the same pen',()=>{
 const d={},L={w:800,h:600},at=(q,z=0)=>({x:q.x,y:q.y-z*7});
 const s={id:'none',p:{x:550,y:360,hp:1,r:.38},enemies:[],shots:[],fight:{}};
 const label={msg:'11',x:211,y:231,a:18,b:13,size:18,rank:3,serial:12,scale:1,alpha:.66};
 const stamp=()=>combatFeedback(placeLabels,[label],[],s,at,22,L,d)[0];
 const q=stamp();
 for(const k of ['x','y','scale','alpha'])assert.equal(q[k],label[k]);
 s.shots=[{x:211,y:235,r:.45,cue:true}];
 assert.ok(dist(q,stamp())>13);
 s.fight={};s.shots[0].ally=true;
 assert.deepEqual(stamp(),q);
});

test('four simultaneous damage reports preserve both equal hits on the airborne lens and a separate prism',()=>{
 let found=false;
 passage({seed:214,order:[5],slots:[0,1,2,3,5],collect:false,finish:false,stop:'Epicycle-won',inspect(s){
  if(found||s.id!=='Sight'||!s.fight)return;
  const hits=s.fx.filter(q=>q.kind==='number'),pair=hits.filter(q=>q.amount===15&&!q.t);
  if(hits.length!==4||new Set(pair.map(q=>q.id)).size!==2)return;
  found=true;
  const models=pair.map(q=>s.enemies.find(e=>e.id===q.id)?.model).sort();
  assert.deepEqual(models,['Lens','Prism']);
  for(const args of screens){
   const f=plate(...args)(s);
   assert.equal(labelsFor(f,'15').length,2);
   check(f,['16','32']);
  }
 }});
 assert.ok(found);
});

function firstClock(){
 const j=anchoriteReplay(4,'beat1');
 wait(j,267);j.press('guard');
 return j;
}
function clearClock(frame,actors,names=['Anchorite','Pilgrim']){
 const ink=[...frame.labels,...frame.shades],v=new T.Vector3();
 // Check actual posed vertices, independently of the runtime box projection.
 for(const name of names){
  actors.named(name).traverse(mesh=>{
   const a=mesh.geometry?.attributes.position;
   if(!a||!mesh.visible)return;
   for(let i=0;i<a.count;i++){
    v.fromBufferAttribute(a,i).applyMatrix4(mesh.matrixWorld);
    const p=frame.at({x:v.x,y:v.z},v.y);
    for(const mark of ink)if(!misses(mark,p))assert.fail((mark.msg??'shade')+' over '+mesh.name);
   }
  });
 }
}

test('breaking the actual second beat hands the catch to the third toll, with one prompt outside the moving bell',async()=>{
 const actors=await actorStage(),j=firstClock(),s=j.s,e=s.enemies[0];
 const views=screens.map(args=>plate(...args));
 for(let n=268;n<=420;n++){
  j.step({});
  if(n<274)continue;
  const caught=n<309,late=n>=381;
  if(!late){
   assert.match(bossNote(s,e),/半声折断 · 钟腕已松/);
   assert.equal(s.tide.arc.ring,caught?2:0);
  }
  const shown=[274,288,308,309,320,334,367,401].includes(n);
  for(let i=0;i<screens.length;i++){
   const [w,h,quiet]=screens[i];
   if(i===0||i===2)actors.show(s,quiet,w/h);
   const frame=views[i](s),key=quiet?'重  处决':'L  处决';
   if(!late){
    check(frame,[key,caught?'完美弹反':'第三声',caught?'15':'124']);
    assert.equal(frame.labels.length,3);
    assert.equal(frame.shades.length,1);
    assert.ok(labelsFor(frame,caught?'15':'124')[0].x<frame.at(e).x);
    if(!caught)assert.ok(labelsFor(frame,'第三声')[0].x>frame.at(e).x);
   }else{
    assert.ok(!labelsFor(frame,'完美弹反').length);
    assert.ok(!labelsFor(frame,'半声折断').length);
   }
   if(shown)clearClock(frame,actors);
  }
 }
});

test('a buffered heavy spends the prompt once without reviving the old break or hiding the two real damages',async()=>{
 const actors=await actorStage(),j=firstClock(),s=j.s,e=s.enemies[0];
 wait(j,42);
 const hp=e.hp,cp=checkpoint(s);
 assert.ok(validCheckpoint(cp));
 const old=replayTheater(cp).s;
 assert.ok(!old.fx.some(f=>f.kind==='word'));
 assert.match(bossNote(old,old.enemies[0]),/半声折断/);
 actors.show(old);
 check(plate(1280,720)(old),['L  处决','124']);
 check(plate(390,844,true,{numbers:false,touch:true})(old),['重  处决']);
 j.press('heavy');
 for(let n=310;n<=451;n++){
  j.step({});
  if(![349,350,372,401,416,440,450].includes(n))continue;
  if(n===350){
   assert.equal(s.p.swing.key,'execute');
   assert.equal(s.p.swing.target,e.id);
  }
  if(n===372){
   assert.equal(e.stagger,0);
   assert.equal(hp-e.hp,79);
  }
  for(const [w,h,quiet,opt] of screens){
   actors.show(s,quiet,w/h);
   const frame=plate(w,h,quiet,opt)(s);
   clearClock(frame,actors);
   const key=quiet?'重  处决':'L  处决';
   assert.equal(labelsFor(frame,key).length,n===349?1:0);
   if(n===372){
    check(frame,['124','79','+8','第三声']);
    assert.ok(labelsFor(frame,'+8')[0].x>frame.at(e).x);
    assert.ok(labelsFor(frame,'79')[0].x<frame.at(e).x);
   }
   if(n>=350){
    const old=['完美弹反','半声折断','破势','重击 · 回钟'];
    assert.ok(!frame.labels.some(q=>old.includes(q.msg)));
   }
  }
 }
});

test('a premature guard breaks poise on the return but never erases the late landing',async()=>{
 const actors=await actorStage(),j=anchoriteReplay(4,'beat1'),s=j.s,e=s.enemies[0];
 wait(j,249);j.press('guard');
 for(let n=250;n<=504;n++){
  j.step({});
  if(![270,274,309,334,380,420,504].includes(n))continue;
  if(n===270){assert.match(bossNote(s,e),/可弹开/);continue;}
  assert.equal(s.fight.bellScore.chain.ended,null);
  if(n===504){
   assert.equal(s.p.hp,47);
   assert.match(bossNote(s,e),/留意新脚印/);
   for(const [w,h,quiet,opt] of screens){
    actors.show(s,quiet,w/h);
    const loss=plate(w,h,quiet,opt)(s);
    check(loss,['−23']);
    clearClock(loss,actors);
   }
   continue;
  }
  assert.equal(s.p.hp,70);
  assert.match(bossNote(s,e),/离开旧脚印|离开旧落点/);
  assert.doesNotMatch(bossNote(s,e),/折断|钟腕已松|可弹开/);
  if(n===420)assert.ok(s.fight.strokes.some(z=>z.clockBeat===3&&!z.hit));
  for(const [w,h,quiet,opt] of screens){
   actors.show(s,quiet,w/h);
   const frame=plate(w,h,quiet,opt)(s),key=quiet?'重  处决':'L  处决';
   clearClock(frame,actors);
   if(n===274)check(frame,['弹反','9']);
   if(n===309)check(frame,[key,'第三声','110']);
   assert.ok(!frame.labels.some(q=>q.msg==='半声折断'||q.msg==='完美弹反'));
  }
 }
});

test('a real return from beyond reach can miss and leaves both charges spendable',async()=>{
 const actors=await actorStage(),j=anchoriteReplay(4,'beat1'),s=j.s,e=s.enemies[0];
 wait(j,189,{x:1,y:0});wait(j,78);j.press('guard');wait(j,7);
 assert.ok(dist(s.p,e)>8&&e.stagger>0);
 actors.show(s);
 const out=plate(1280,720)(s);
 check(out,['破势','完美弹反','15']);
 assert.ok(!labelsFor(out,'L  处决').length);
 const hp=e.hp;
 wait(j,35);
 assert.ok(s.p.swing.key==='return'&&s.p.swing.beat&&!s.p.swing.hit);
 assert.ok(dist(s.p,e)>4&&dist(s.p,e)<6);
 assert.equal(s.tide.arc.ring,2);
 assert.equal(e.hp,hp);
 for(const [w,h,quiet,opt] of screens){
  actors.show(s,quiet,w/h);
  const frame=plate(w,h,quiet,opt)(s);
  check(frame,[quiet?'重  处决':'L  处决','完美弹反','重击 · 回钟','15']);
  assert.ok(!labelsFor(frame,'第三声').length);
  clearClock(frame,actors);
 }
});

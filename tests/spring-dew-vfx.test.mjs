import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {patterns} from '../src/game/catalog.js';
import {areas} from '../src/game/land.js';
import {vapor} from '../src/game/vapor.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {walkTheater} from './ebb-theater-replay.mjs';
import {crossings} from '../src/game/ebb/delta.js';
import {bankPreview} from '../src/game/ebb/bank-cues.js';
import {penAngle,strokePadding} from '../src/game/ebb/strokes.js';
import {touched} from '../src/game/ebb/paint.js';
import {petals} from '../src/game/ebb/contours.js';
import {fallHeight,wet,waterContext} from '../src/game/ebb/spring-dew-water.js';
import {paintDewRain,dewRainScene,dewRainStroke,dewRainFx,dewRainCast} from '../src/game/ebb/spring-dew-vfx.js';

function arrive(){
 const j=visitGarden(214,{},{spring:true});
 walkTheater(j,crossings.MayflyToDewfall.points);
 for(let i=0;i<125&&!j.s.fight;i++)j.step({x:1});
 assert.equal(j.s.fight.key,'undertowDewfall');
 return j;
}
function until(j,f){
 for(let i=0;i<620;i++){
  if(f(j.s))return j.s;
  j.step({});
 }
 assert.fail('垂露亭未出现目标招式');
}
const overlap=()=>until(arrive(),s=>s.fight.strokes?.some(z=>z.shape==='petal'));
const marks=(s,...strokes)=>({...s,fx:[],fight:{...s.fight,strokes}});
const near=(a,b)=>Math.abs(a-b)<1e-7;
const radius=(v,o)=>Math.hypot(v[0]-o.x,v[1]-o.y);
const height=v=>v[2];
function paint(s,reduced=false,windups=[]){
 const dye=[],trace=[];
 const collect=list=>({ribbon(a,b,c,d){list.push(a,b,c,c,b,d);}});
 const active=paintDewRain(s,{reduced},{windups},collect(dye),collect(trace));
 const all=dye.concat(trace);
 assert.ok(dye.length<9180&&trace.length<21654);
 for(const [x,z,h,c,k] of all)assert.ok(Number.isFinite(x+z+h+c[0]+c[1]+c[2])&&k>=0&&k<=1);
 return {active,dye,trace,all};
}

test('仅偷春垂露亭以实地水纹接替旧提示，花匣、投射物和反制仍由原系统处理',()=>{
 const s=overlap();
 assert.ok(dewRainScene(s));
 for(const change of [{spring:false},{id:'Aurora'},{fight:null},{cut:true},{run:false},{ending:true},{death:true},
  {fight:{...s.fight,key:'undertowAurora'}}]){
  const out=paint({...s,...change});
  assert.ok(!out.active&&!out.all.length);
 }
 assert.ok(!dewRainStroke({kind:'flower',shape:'petal',lobes:6}));
 assert.ok(!dewRainCast({id:'lockCase'})&&!dewRainCast({id:'paperDive'}));
 assert.ok(!dewRainFx({kind:'parry',tone:'gold'})&&!dewRainFx({kind:'ring',tone:'gold'}));
 const src=marks(s),impact={x:s.p.x,y:s.p.y,t:.091,time:.514,r:1.8,tone:'red',kind:'smash'};
 const a=paint({...src,fx:[impact]});
 assert.ok(a.all.length>0);
 assert.deepEqual(paint({...src,fx:[impact,{...impact,kind:'ring'}]}),a);
 assert.equal(paint({...src,fx:[{...impact,t:impact.time}]}).all.length,0);
});

test('双芽沿真实落点先后生效，切断、命中及到期不残留旧印',()=>{
 const j=arrive(),s=until(j,s=>bankPreview(s)?.kind==='bloom');
 const preview=bankPreview(s),pad=strokePadding(s.p),ground=paint({...s,fx:[]}).dye.filter(v=>v[2]===wet);
 assert.equal(preview.petals.length,2);
 for(const p of preview.petals)assert.ok(ground.filter(v=>near(radius(v,p),p.r+pad)).length>=36);
 until(j,s=>s.fight.strokes?.some(z=>z.bankPetal));
 const buds=s.fight.strokes.filter(z=>z.bankPetal);
 assert.ok(buds[0].wind<buds[1].wind);
 for(const [i,z] of buds.entries()){
  const p=preview.petals[i];
  assert.ok(near(p.x,z.x)&&near(p.y,z.y)&&near(p.r,z.r));
  for(const change of [{cut:true},{hit:true},{veiled:1},{t:z.life}]){
   assert.equal(paint(marks(s,{...z,...change})).all.length,0);
  }
 }
 until(j,()=>buds[0].t>=buds[0].wind);
 assert.ok(buds[1].t<buds[1].wind);
 assert.ok(paint(marks(s,buds[1])).all.some(v=>v[2]>wet+.25));
});

test('方印、切线和四瓣的最外边与实际触碰函数一致，瓣心始终留空',()=>{
 const s=overlap(),pad=strokePadding(s.p);
 const [seal,wire,flower]=['box','lane','petal'].map(shape=>s.fight.strokes.find(z=>z.shape===shape));
 for(const z of [seal,wire,flower]){
  assert.ok(dewRainStroke(z));
  const a=penAngle(z),c=Math.cos(a),d=Math.sin(a),r=z.r+pad;
  const point=(x,y)=>({x:z.x+c*x-d*y,y:z.y+d*x+c*y});
  const ground=paint(marks(s,z)).dye;
  const has=p=>ground.some(v=>radius(v,p)<1e-7&&v[2]<wet+.005);
  if(z===flower){
   const inner=z.hole-pad;
   for(let i=0;i<96;i++){
    const b=i*Math.PI/48,at=l=>point(l*Math.cos(b),l*Math.sin(b));
    const rim=petals(z,b)+pad;
    assert.ok(has(at(inner))&&has(at(rim)));
    assert.ok(!touched(z,at(inner-.001),pad)&&touched(z,at(inner+.001),pad));
    assert.ok(touched(z,at(rim-.001),pad)&&!touched(z,at(rim+.001),pad));
   }
   const live=paint(marks(s,{...z,t:z.wind+.12}));
   assert.ok(live.all.every(v=>radius(v,z)>=inner-.00001));
   assert.ok(live.dye.some(v=>height(v)>.73));
  }else{
   const start=z===seal?-r:-pad,end=z===seal?r:z.reach+pad;
   for(const x of [start,end])for(const y of [-r,r])assert.ok(has(point(x,y)));
   assert.ok(touched(z,point(end-.001,r-.001),pad));
   assert.ok(!touched(z,point(end+.001,0),pad)&&!touched(z,point(0,r+.001),pad));
  }
 }
 assert.deepEqual(paint(marks(s,seal,{...wire,cut:true})),paint(marks(s,seal)));
 const sheet=marks(s,{...seal,t:seal.wind+.088});
 assert.ok(Math.max(...paint(sheet).dye.map(height))>1);
 assert.ok(Math.max(...paint(sheet,true).dye.map(height))<.18);
});

test('锁定后落珠重力与原爆发半径吻合，迎面淡出，减动保留低位水痕',()=>{
 const s=overlap(),e=s.enemies.find(e=>e.attack?.id==='dropSeed');
 const spec=patterns.dropSeed,a={...e.attack,locked:true,left:.26,winded:e.attack.wind-.26};
 const src=marks(s),wind=[{e,a,spec}],normal=paint(src,false,wind);
 const dt=1/120,f=t=>fallHeight(t,a.wind);
 assert.ok(near((f(a.left-dt)-2*f(a.left)+f(a.left+dt))/dt**2,-9.81));
 assert.equal(f(0),wet);
 assert.ok(normal.dye.some(v=>near(v[2],f(a.left))&&radius(v,a.origin)<1e-7));
 assert.ok(near(Math.max(...normal.dye.map(v=>radius(v,a.origin))),spec.reach+s.p.r*.891*.67));
 assert.ok(Math.max(...paint(src,true,wind).dye.map(height))<.7);
 assert.equal(paint(src,false,[{e,a:{...a,contact:true},spec}]).all.length,0);
 const {visibility}=waterContext({x:0,y:0},{phi:Math.PI/4,theta:0});
 assert.ok(visibility({x:0,y:.5},1.63)<.1);
 assert.equal(visibility({x:1.4,y:.5},1.63),1);
 assert.equal(visibility({x:0,y:-.5},.63),1);
});

test('同帧叠招复用有深度的水墨网格，暂停复绘与清空不改动战斗记录',t=>{
 const s=overlap(),scene=new T.Scene(),fx=vapor(scene),camera=new T.OrthographicCamera(-16,16,9,-9,.1,72);
 t.after(()=>fx.dispose());
 const p=s.p,center={x:p.x,z:p.y,w:32,depth:18};
 camera.position.set(p.x,20,p.y+20);camera.lookAt(p.x,0,p.y);camera.updateMatrixWorld();
 const draw=state=>{
  fx.draw(state,state.now,{room:s.id,mode:'play',center,reduced:false},
    {p,room:areas[s.id],lamps:[],windups:[],falls:[],loads:[],blade:null},camera);
  return [0,2].map(i=>{
   const {geometry:g,material:m}=scene.children[i];
   assert.ok(m.depthTest&&!m.depthWrite);
   assert.ok(g.drawRange.count<g.attributes.position.count);
   return g.attributes.position.array.slice(0,g.drawRange.count*3);
  });
 };
 const src=marks(s,...s.fight.strokes),before=JSON.stringify(src.fight.strokes);
 const full=draw(src),blank=draw(marks(s));
 assert.ok(full.every((v,i)=>v.length>blank[i].length));
 assert.deepEqual(draw(src),full);
 assert.equal(JSON.stringify(src.fight.strokes),before);
});

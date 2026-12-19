import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {Group,Object3D,Vector3} from '../src/vendor/three.min.js';
import {ribbons, islands} from '../src/game/ebb/delta.js';
import {beatAt,practice} from '../src/game/ebb/workshops.js';
import {drumPress,fitDrum} from '../src/game/ebb/sluice-drum.js';
import {lampAt,lampReach} from '../src/game/ebb/hour-drum.js';
import {fitPost,postPose} from '../src/game/ebb/post-sluice.js';
import {postFixture,postReplay} from './ebb-post-sluice-replay.mjs';
import {lineOpacity} from '../src/game/ebb/festival-street.js';
import {plotTitle} from '../src/game/ebb/shore-chart.js';
import {promptCentre} from '../src/game/tide/ribbon.js';
import {drumView} from '../src/game/street-frame.js';
import {foldingWindow,standPose} from '../src/game/ebb/waiting-hall.js';
import {setEnsemble,resonance} from '../src/game/ebb/lion-ensemble.js';
import {lionRail} from '../src/game/ebb/lion-rail.js';
import {yearStringRadius} from '../src/game/ebb/lion-watch.js';
import {watchGong,gongFoot,gongMotion} from '../src/game/ebb/watchgong-set.js';
import {validCheckpoint,checkpoint} from '../src/game/tide/record.js';

const home=islands.HourDrum,deck=islands.LongWatch;
const make=()=>({id:home.id,p:{x:home.x,y:home.y},tide:{arc:{inlays:{},tries:{},workshops:[],readings:[],posts:{}}},now:0,done:{}});
const stub=()=>({list:[],facet(ps){this.list.push(...ps);},line(){},ring(){},bake(){
  const q=new Object3D();q.points=this.list;return q;
}});
function capture(){
 const props=[];
 const bake=(name,build)=>{
   const b=stub();build(b);
   const q=b.bake();q.name=name;props.push(q);return q;
 };
 return {bake,props};
}

test('quarter turns leave every catch on the real lamp, including assisted and reduced frames',()=>{
 const {bake,props}=capture(),draw=fitDrum(bake);
 for(const assist of [true,false])for(const reduced of [true,false]){
  const s=make();s.assist=assist;
  for(const [beat,n]of [2,0,3,1].entries()){
   for(const t of [.061,.3,.5,.78,.933,.5]){
    s.now=(4*beat+n+t)*(assist?.919:.679);
    const press=drumPress(s),clock=beatAt(s),lamps=[];
    draw(press,reduced,lamps);
    assert.equal(press.open,clock.open?n:-1);
    assert.equal(lamps.length,Number(clock.open));
    for(const [i,prop]of props.slice(-4).entries()){
     const [x,z]=lampAt(i),p=prop.localToWorld(new Vector3(lampReach,0,0));
     assert.ok(Math.hypot(p.x-home.x-x,p.z-home.y-z)<1e-6,prop.name);
    }
   }
   practice(s,0);
  }
  const final=drumPress(s),lights=[];draw(final,reduced,lights);
  assert.equal(final.mask,15);assert.equal(final.open,-1);assert.equal(final.waiting,-1);
  assert.ok(final.done);assert.deepEqual(lights,[]);
  assert.equal(props.filter(q=>q.visible&&q.name.startsWith('扣灯')).length,4);
 }
});
test('an unopened letter does not create a second tube, and a redirected address clears the lamp rig',()=>{
 const {bake,props}=capture(),draw=fitPost(bake),s=make();
 const find=name=>props.find(q=>q.name.startsWith(name));
 const basket=find('寄笺'),rope=find('吊索'),light=find('第五响');
 draw(drumPress(s),false,[],s,.89);
 assert.ok(!basket.visible&&!light.visible&&!rope.visible);
 s.tide.arc.workshops.push(home.id);
 draw(drumPress(s),false,[],s,1.4);
 assert.ok(light.visible&&!basket.visible);
 s.tide.arc.readings.push(ribbons[4].rows[2][0]);
 for(const side of [undefined,1,0,1]){
  s.tide.arc.posts.lastfair=side;
  const press=drumPress(s),before=JSON.stringify(s);
  draw(press,true,[],s,1.18);
  assert.ok(basket.visible&&rope.visible);
  assert.equal(basket.rotation.z,0);
  assert.deepEqual(postPose(s,press,0,true),postPose(s,press,1.21,true));
  assert.ok(Math.abs(rope.position.y+rope.scale.y-3.512)<1e-6);
  assert.ok(Math.abs(light.position.x-rope.position.x)>.446+.68);
  assert.equal(JSON.stringify(s),before);
 }
});
test('the original lion doorway permits a late beat, deferral, both addressees and return with a single paid fight',
 {skip:!postFixture||!existsSync(postFixture)},()=>{
  const visits=[];
  postReplay((k,s)=>{
   const a=drumPress(s),p=postPose(s,a,0,true);
   assert.equal(plotTitle(s),home.zh);assert.ok(p.visible);
   assert.ok(validCheckpoint(checkpoint(s)));
   visits.push([k,a.mask,p.side,s.cash]);
  });
  assert.equal(new Set(visits.map(v=>v[3])).size,1);
  assert.deepEqual(visits.map(v=>v.slice(0,3)),[['received',0,0],['north',4,0],['latches',15,0],
   ['unposted',15,0],['firstAddress',15,-1],['redirected',15,1],['returned',15,1]]);
 });
test('shared market paving retains five district names and names the arcade only between them',()=>{
 for(const id of ['HourDrum','LongWatch','Clappers','UnlitToll','Firetrail']){
  const {x,y,zh}=islands[id];
  const s={...make(),id,p:{x,y}};
  assert.equal(plotTitle(s),zh);s.fight={};assert.equal(plotTitle(s),zh);
 }
 const s=make();s.p={x:168.43,y:-10.46};
 assert.equal(plotTitle(s),'纸扎坊');
});
test('the southern lens clears the lower band while the camera is still travelling north',()=>{
 const s=make();
 for(const [w,ratio]of [[23,1280/720],[12,390/844],[28,1536/676]]){
  for(const phi of [.63,.89])for(const theta of [-.17,.09]){
   const z=drumView(s,ratio,173.3,-5.4,phi,theta,w);
   const y=(Math.abs(1.3*Math.sin(theta))+(5.5-z)*Math.cos(theta))*Math.sin(phi)+.593*Math.cos(phi);
   assert.ok(y<=w/ratio*.23701);
  }
 }
 s.tide.arc.workshops.push(home.id);
 assert.equal(drumView(s,1.6,173,-5,.63,.1,25),-5);
});
test('a prompt remains near a reachable tool without covering the traveller or breaking the gangway line',()=>{
 for(const [w,h]of [[482,1043],[1280,720],[1536,676]]){
  const L={w,h,portrait:w<h};
  for(const x of [w/2,w*.28,w*.68]){
   const head={x,y:h*.48},feet={x,y:h*.48+54};
   const q=promptCentre({x,y:feet.y+6},feet,head,39,L,h-118);
   assert.ok(q.y+26<=head.y-10&&q.x>=116&&q.x<=w-116);
  }
 }
 const phi=Math.PI/4,f={phi,theta:0};
 const path=[[-2,4,3],[0,4,3],[2,4,3]];
 assert.ok(lineOpacity(path,{x:0,y:0},f)<.08);
 assert.equal(lineOpacity(path,{x:7,y:0},f),1);
 assert.equal(lineOpacity(path,{x:0,y:12},f),1);
});

test('the paper audience stands behind the playable rim, its fuses use live beats including short uncut bows',()=>{
 const g=foldingWindow(),p=g.getAttribute('position');
 assert.equal(p.count,g.getAttribute('paperUV').count);
 for(let i=0;i<p.count;i++){
  const z=p.getZ(i);
  assert.ok(z< -35.58&&Number.isFinite(p.getX(i)+p.getY(i)));
 }
 const lion={model:'YearLion',id:71,phase:2,hp:240},press={done:true};
 const s={id:deck.id,fight:{strokes:[]},enemies:[lion]};
 const segment=(beat,r=yearStringRadius)=>({kind:'fuse',owner:71,r,beat,t:.3,wind:1,life:1.454});
 assert.deepEqual(standPose(s,press).hang,[true,true,false,true,true,true,true]);
 s.fight.strokes=[1,2,3].map(i=>segment(i,1.44));
 assert.deepEqual(standPose(s,press).hang,[true,true,true,false,false,false,false]);
 s.fight.strokes=[1,2,4,5,6,7].map(i=>segment(i));s.fight.strokes[0].t=1;
 assert.deepEqual(standPose(s,press).hang,[false,true,false,true,true,true,true]);
 assert.equal(resonance(s,0),1);assert.equal(resonance(s,2),0);
 s.fight.waiting=true;
 assert.ok(!standPose(s,press).hang.some(Boolean));assert.equal(resonance(s,0),0);
});
test('gong and drums stay inside existing props, including their pivots at impact',()=>{
 const group=new Group(),draw=setEnsemble(group,stub,{});
 const posts=deck.props.filter(([x,y])=>x!==watchGong.x||y!==watchGong.y);
 const s={id:deck.id,fight:{strokes:posts.map((_,i)=>({kind:'fuse',beat:i+1,t:1.021,wind:1,life:1.454}))}};
 draw(s,false);
 for(const [i,m]of group.children.slice(1).entries()){
  const [x,z,r]=posts[i];
  for(const v of m.points){
   const p=m.localToWorld(new Vector3(...v));
   assert.ok(Math.hypot(p.x-x,p.z-z)<r&&p.y>=0,m.name);
  }
 }
 draw(s,true);assert.ok(group.children.every(q=>q.scale.y===1));
 const b=stub();gongFoot(b);
 assert.ok(b.list.every(([x,h,z])=>Math.hypot(x,z)*watchGong.scale<watchGong.radius&&h>0));
 const mark={kind:lionRail,verbThrown:true,verbStep:2,t:.951,wind:1,life:1.23};
 s.fight.strokes=[mark];assert.ok(gongMotion(s).grip>0);
 mark.t=1;assert.ok(gongMotion(s).grip<-.53);
 mark.cut=true;assert.equal(gongMotion(s).grip,0);mark.cut=false;
 s.fight.waiting=true;assert.equal(gongMotion(s).beat,null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {gardenView,keepDuelInFrame} from '../src/game/ebb/garden-frame.js';
import {Group} from '../src/vendor/three.min.js';
import {springDuelGround} from '../src/game/ebb/spring-duel-ground.js';
import {orchardCue,petalProfile,petals} from '../src/game/ebb/aurora-bloom.js';
import {extraHit} from '../src/game/ebb/contours.js';
import {penAngle,strokePadding} from '../src/game/ebb/strokes.js';
import {springRush,paintSpringRush,springPetals} from '../src/game/ebb/spring-duel-ink.js';
import {landingInk} from '../src/game/ebb/spring-landing-ink.js';
import {farMoves} from '../src/game/ebb/rimcast.js';
import {counterTarget} from '../src/game/tide/undertow.js';
import {tell} from '../src/game/ebb/signs.js';
import {bindClash,drawClash} from '../src/game/ebb/spring-clash.js';
import {deflect} from '../src/game/contact.js';
import {combatArt} from '../src/game/warnings.js';

function duel(){
  const s=visitGarden(214,{}, {spring:true}).s;
  const e={model:'Orchardist',id:25,phase:1,boss:true,x:263,y:-138,hp:1040};
  Object.assign(s.p,{x:263.2,y:-140.2,who:e.id,floor:0});
  Object.assign(s,{id:'Aurora',fight:{id:'Aurora',clock:3,bells:[],waves:[[]],strokes:[]},enemies:[e]});
  return {s,e};
}
const close=(a,b,epsilon=1e-7)=>assert.ok(Math.abs(a-b)<epsilon,`${a} vs ${b}`);

test('only the sheltered phase change shifts the camera axis, never a dodge or an attack',()=>{
  const {s,e}=duel();
  for(const ratio of [16/10,16/9,21/9,32/9]){
    const view=(reduced=false)=>gardenView(s,ratio,{},e,reduced);
    Object.assign(e,{phase:1,phaseTime:0,leap:1.25,x:263,y:-138});
    const first=view().theta;
    assert.ok(first<-.4);
    e.phase=2;
    let prev=first;
    for(let i=0;i<=150;i++){
      e.phaseTime=(150-i)/120;
      const {theta}=view();
      assert.ok(theta>=prev&&theta-prev<.007);
      assert.equal(view(true).theta,0);
      prev=theta;
    }
    assert.equal(prev,0);
    const [x,z]=[1.2,-1.21];
    const width=(a)=>Math.abs(x*Math.cos(a)-z*Math.sin(a));
    assert.ok(width(prev)>width(first)+.8);
    for(const [dx,dz] of [[x,z],[0,1.5],[-1.22,1.22],[5,1],[-7,8]]){
      Object.assign(e,{x:s.p.x+dx,y:s.p.y+dz});
      const f=view();
      assert.equal(f.theta,prev);
      // Reserve the hook's sweep on either side. Test the actual HUD
      // clearance below instead of requiring eight extra metres of water.
      assert.ok(Math.abs(dx)+6.9<f.w);
      assert.ok(Math.abs(dz)*Math.sin(f.phi)+5.8<f.w/ratio);
    }
  }
});

test('PC close-up holds the mask and feet between HUD strips through sidesteps, rising and landing',()=>{
  const {s,e}=duel(),{p}=s;
  for(const ratio of [16/10,16/9,21/9,32/9])for(const reduced of [false,true]){
    for(const phase of [1,2])for(const distance of [1.45,2,5,8,11.2])for(let i=0;i<32;i++){
      const a=i*Math.PI/16;
      Object.assign(e,{phase,x:p.x+distance*Math.cos(a),y:p.y+distance*Math.sin(a)});
      for(const height of [0,1.17,2.1]){
        e.z=height;
        const view=gardenView(s,ratio,{},e,reduced);
        assert.ok(view.phi>=.47&&view.phi<=.542);
        if(!height&&distance<2.1&&!reduced)assert.ok(view.w/ratio<7.2);
        for(const lag of [-.92,0,.92]){
          const f={...view,y:.675,z:view.z+lag};
          keepDuelInFrame(f,ratio,p,e);
          const project=(q,h)=>.5+(((q.x-f.x)*Math.sin(f.theta)+(q.y-f.z)*Math.cos(f.theta))*Math.sin(f.phi)
            +(f.y-(q.z||0)-h)*Math.cos(f.phi))*ratio/f.w;
          assert.ok(project(e,3.84)>.167&&project(p,1.89)>.167);
          assert.ok(project(e,0)<.83&&project(p,0)<.83);
          assert.equal(f.theta,view.theta);
        }
      }
    }
  }
});

test('only a nearby bloom or the locked charge eases back from close combat',()=>{
  const {s,e}=duel();
  const width=(reduced=false)=>gardenView(s,16/9,{},e,reduced).w;
  const rest=width(),still=width(true);
  const z={kind:'flower',x:e.x,y:e.y,t:0,life:2.834,wind:1.713,r:8.387};
  s.fight.strokes.push(z);
  assert.equal(width(),rest);
  z.t=.23;const early=width();
  z.t=1.25;const open=width();
  assert.ok(rest<early&&early<open&&open>=17.5);
  assert.equal(width(true),still);
  z.x+=14;assert.equal(width(),rest);
  z.x=e.x;z.cut=true;assert.equal(width(),rest);
  e.attack={id:'gild',stage:'wind',locked:false,red:true};
  assert.equal(width(),rest);
  e.attack.locked=true;assert.ok(width()>=open);
  e.attack.stage='live';assert.ok(width()>=open);
  e.attack.stage='recover';assert.equal(width(),rest);
});

test('the rush waits for a locked line, then follows the actual clipped reach and clears at contact',()=>{
  const {s,e}=duel(),a=e.attack={id:'gild',a:1.47,red:true,locked:false,stage:'wind',
    origin:{x:262,y:-139},left:.53,lock:.511,reach:10.981};
  assert.equal(springRush(s),null);
  assert.match(orchardCue(s),/瞄准/);
  Object.assign(a,{locked:true,left:.21,reach:3.026});
  assert.equal(springRush(s),a);
  assert.match(orchardCue(s),/侧闪/);
  for(const r of [.28,3.026,10.981]){
    a.reach=r;
    const cos=Math.cos(a.a),sin=Math.sin(a.a),w=farMoves.gild.width+s.p.r*.891;
    const points=[];
    paintSpringRush({shape:q=>points.push(...q)},a,q=>{
      const x=q.x-a.origin.x,y=q.y-a.origin.y;
      return [cos*x+sin*y,-sin*x+cos*y];
    },s.p,false);
    close(Math.max(...points.map(q=>q[0])),r);
    close(Math.max(...points.map(q=>q[1])),w);
    close(Math.min(...points.map(q=>q[1])),-w);
    assert.ok(points.every(([x,z])=>x>=-1e-9&&x<=r+1e-9&&Math.abs(z)<=w+1e-9));
  }
  assert.equal(springRush({...s,spring:false}),null);
  assert.equal(springRush({...s,death:true}),null);
  a.stage='live';
  assert.equal(springRush(s),null);
  Object.assign(a,{contact:true,stage:'wind'});
  assert.equal(springRush(s),null);
});

test('PC bloom perimeter and real contacts coincide at both the outer edge and the protected core',()=>{
  const {s}=duel(),pad=strokePadding(s.p);
  for(const [lobes,r] of [[5,7.561],[7,8.387]])for(const hole of [.411,2.364]){
    const z={kind:'flower',shape:'petal',t:.75,wind:1.713,life:2.834,hole,lobes,r};
    for(let i=0;i<lobes;i++){
      const pts=petalProfile(z,i,pad);
      for(const {a,r} of pts.slice(1,-1)){
        const hit=d=>extraHit(z,Math.cos(a)*d,Math.sin(a)*d,pad);
        assert.ok(hit(r-.001));
        assert.equal(hit(r+.001),false);
        close(r,petals(z,a)+pad);
        assert.ok(hit(hole-pad+.0001));
        assert.equal(hit(hole-pad-.0001),false);
      }
    }
    const lines=[],d={c:{save(){},restore(){},clip(){},globalAlpha:0},circle(){},shape(pts,fill){if(fill)lines.push(pts)}};
    springPetals(d,z,(x,y)=>[x,y],s.p,z.t/z.wind,false);
    assert.equal(lines.length,lobes);
    for(const poly of lines)for(const [x,y] of poly)assert.ok(Math.hypot(x,y)>=hole-pad-1e-8);
    for(const spent of [{hit:true},{cut:true},{t:z.life}]){
      springPetals(d,{...z,...spent},(x,y)=>[x,y],s.p,1,true);
      assert.equal(lines.length,lobes);
    }
  }
});

test('the depth-tested pool uses the rotating collision profile, respects the hole and clears on the first spent frame',()=>{
  const {s,e}=duel(),root=new Group(),wash=springDuelGround(root);
  const mesh=root.getObjectByName('SpringPetalWash'),geo=mesh.geometry,xyz=geo.attributes.position;
  const pad=strokePadding(s.p);
  assert.ok(mesh.material.depthTest&&!mesh.material.depthWrite);
  for(const lobes of [5,7])for(const hole of [.411,2.364])for(const t of [.17,1.95]){
    const z={kind:'flower',x:e.x,y:e.y,shape:'petal',a:-.367,spin:.351,t,wind:1.713,life:2.834,r:8.387,lobes,hole};
    s.fight.strokes=[z];
    const marks=wash.draw(s);
    assert.ok(mesh.visible&&marks.has(z));
    assert.equal(geo.drawRange.count,lobes*36*6);
    let index=0;
    for(let k=0;k<lobes;k++)for(const q of petalProfile(z,k,pad)){
      for(const r of [hole-pad,q.r]){
        close(xyz.getX(index),z.x+r*Math.cos(penAngle(z)+q.a),.00002);
        close(xyz.getY(index),.067);
        close(xyz.getZ(index),z.y+r*Math.sin(penAngle(z)+q.a),.00002);
        index++;
      }
    }
    for(const flag of [{cut:true},{hit:true},{veiled:t+.1},{t:z.life}]){
      s.fight.strokes=[{...z,...flag}];
      assert.equal(wash.draw(s),null);
      assert.equal(geo.drawRange.count,0);assert.ok(!mesh.visible&&!marks.size);
    }
  }
  const a=e.attack={id:'gild',red:true,stage:'wind',locked:true,reach:3.026,a:-1.321,left:.25,lock:.511,
    origin:{x:e.x,y:e.y}};
  assert.ok(wash.draw(s).has(a));
  assert.equal(geo.drawRange.count,6);
  for(let i=0;i<4;i++){
    const dx=xyz.getX(i)-e.x,dz=xyz.getZ(i)-e.y;
    close(dx*Math.cos(a.a)+dz*Math.sin(a.a),i<2?0:a.reach,.00003);
    close(Math.abs(dz*Math.cos(a.a)-dx*Math.sin(a.a)),farMoves.gild.width+s.p.r*.891,.00003);
  }
  a.stage='live';assert.equal(wash.draw(s),null);
});

test('the duel hint never offers an unavailable counter, and two petals distinguish free and manual follow-up',()=>{
  const {s,e}=duel();
  Object.assign(s.p,{x:270,y:e.y,counter:.4});
  assert.equal(counterTarget(s),e);
  assert.match(orchardCue(s),/回澜/);
  s.p.x=e.x+8.5;
  assert.equal(counterTarget(s),false);
  assert.doesNotMatch(orchardCue(s),/回澜/);
  s.p.x=e.x+2;
  s.fight.strokes=[{kind:'bud',t:1,life:1.5}];
  assert.match(orchardCue(s),/种圈/);
  s.fight.strokes=[];
  const labels=[];
  const noop=()=>{},c=new Proxy({},{get:()=>noop});
  const d={c,text:t=>labels.push(t),shade:noop,segment:noop,group:paint=>paint()};
  function show(){
    labels.length=0;
    tell(d,s,{}, {w:1400,h:805,portrait:false},{touch:false,pad:false},
      {margin:32,objectiveY:106,bossY:58,bossX:700,width:497});
    return labels.join(' ');
  }
  s.tide.arc.ring=2;
  assert.match(show(),/重击命中回枝/);
  s.p.follow={kind:'return'};
  assert.match(show(),/还刃命中回枝/);
  assert.doesNotMatch(show(),/重击/);
  s.p.follow=null;
  s.p.swing={key:'return',beat:false};
  assert.match(show(),/还刃命中回枝/);
  s.tide.arc.ring=1;
  assert.match(show(),/还差一瓣/);
});

test('the landing leaves the contact centre clear and follows simulation, including pause, expiry and reduced motion',()=>{
  const h={x:8,y:13,r:2.68,t:.162,life:2.34,floor:1.35,pass:.297,landing:.36};
  function draw(value,still=false){
    const points=[],glows=[],bases=[];
    const brush={ribbon:(...ps)=>points.push(...ps),base:q=>bases.push(q)};
    landingInk(value,brush,brush,(...g)=>glows.push(g),still);
    return {points,glows,bases};
  }
  const a=draw(h);
  assert.ok(a.points.length>500&&a.glows.length===5);
  assert.deepEqual(a.bases,[h.floor,h.floor,0,0]);
  assert.deepEqual(a,draw(h));
  const radii=a.points.filter(pt=>pt[4]>0).map(([x,z])=>Math.hypot(x-h.x,z-h.y));
  assert.ok(Math.min(...radii)>h.r-.45);
  close(Math.max(...radii),h.r);
  assert.notDeepEqual(draw({...h,t:.28}),a);
  const held=draw(h,true);
  assert.deepEqual(held,draw({...h,t:.92},true));
  assert.equal(held.glows.length,0);
  assert.equal(draw({...h,t:h.life}).points.length,0);
});

function catchHook(shot=null){
  const {s,e}=duel();
  Object.assign(e,{max:e.hp,z:0,poise:101,bulk:1,r:.8,prev:'prune',attack:{key:'prune'}});
  s.fight.guards=0;
  s.p.guard=.17;
  assert.equal(deflect(s,e,shot),'return');
  const mark=s.fx.find(f=>f.kind==='parry');
  return {s,e,mark};
}

test('a staff catch pins one spark for all draws and keeps other hits and player feedback intact',()=>{
  const {s,e,mark}=catchHook();
  assert.equal(mark.hookOwner,e.id);
  const paired=s.fx.find(f=>f.kind==='contact'&&f.guardSerial===mark.serial);
  assert.equal(paired.response,'weight');
  const other={...paired,serial:999,guardSerial:0};
  s.fx.push(other);
  const before=structuredClone(s.fx),blade={},staff={};
  let calls=0;
  const sample=bindClash((a,b)=>{
    calls++;
    assert.equal(a,blade);assert.equal(b,staff);
    return {x:mark.x+1,y:mark.y-.2,height:1.2,gap:.087};
  });
  const c=sample(s,e,blade,staff);
  assert.equal(c.mark,mark);
  assert.ok(c.fx.includes(c.pose)&&!c.fx.includes(paired)&&!c.fx.includes(mark));
  assert.equal(s.fx.filter(f=>f.kind==='shards'&&f.guardSerial===mark.serial).length,2);
  assert.ok(c.fx.every(f=>f.guardSerial!==mark.serial));
  assert.ok(s.fx.every(f=>f===mark||f.guardSerial===mark.serial||c.fx.includes(f)));
  assert.deepEqual(s.fx,before);
  mark.t=.19;
  s.p.parryGlow=.21;
  const later=sample(s,e,blade,staff);
  assert.equal(later.pose.x,c.pose.x);
  assert.equal(later.pose.t,.19);
  assert.equal(calls,1);
  mark.t=mark.time;
  assert.equal(sample(s,e,blade,staff),null);
});

test('seed returns, late frames, absent bones and distant or invalid surfaces never invent staff contact',()=>{
  const seed=catchHook({a:0});
  const never=bindClash(()=>assert.fail('unexpected geometry query'));
  assert.equal(seed.mark.hookOwner,undefined);
  assert.equal(never(seed.s,seed.e,{},{}),null);
  const {s,e,mark}=catchHook();
  assert.equal(never(s,e,null,{}),null);
  for(const gap of [.34,NaN,-1]){
    const sample=bindClash(()=>({...mark,gap}));
    assert.equal(sample(s,e,{},{}),null);
  }
  const other=bindClash(()=>({...mark,x:mark.x+9,gap:0}));
  assert.equal(other(s,e,{},{}),null);
  const delayed=bindClash(()=>assert.fail('late sampling'));
  mark.t=.1;
  assert.equal(delayed(s,e,{},{}),null);
});

test('the perfect catch adds a distinct fork and reduced movement holds the silhouette without a bloom',()=>{
  function draw(response,u){
    const parts=[];
    const d={group(fn){fn()},shape(p,fill,line){assert.equal(line,undefined);parts.push(p)},
      circle(){},glow(){assert.fail('reduced glow')}};
    drawClash(d,{kind:'parry',a:.38,response},455,314,65,u,{reduced:true,yaw:-.61});
    return parts;
  }
  assert.equal(draw('guard',.01).length,3);
  assert.equal(draw('perfect',.01).length,5);
  assert.deepEqual(draw('perfect',.03),draw('perfect',.32));
  assert.deepEqual(draw('perfect',1),[]);
});

test('a flank parry lights the raised edge once and never claims a two-weapon contact',()=>{
  const {s,e,mark}=catchHook(),blade={},staff={};
  let hits=0;
  const bind=bindClash(()=>null,q=>{
    hits++;
    assert.equal(q,blade);
    return {x:mark.x-.24,y:mark.y+.65,height:.293};
  });
  const first=bind(s,e,blade,staff);
  assert.equal(first.pose.edgeOnly,true);
  assert.equal(first.pose.height,.293);
  assert.ok(!first.fx.some(f=>f.guardSerial===mark.serial));
  mark.t=.32;
  assert.equal(bind(s,e,blade,staff).pose.height,.293);
  assert.equal(hits,1);
});

test('the stagger clock stops requesting the execution once that same target is claimed',()=>{
  const {s,e}=duel();
  Object.assign(e,{stagger:1.142,z:0,size:1,r:.89});
  const render=()=>{
    const words=[],bars=[];
    const d=new Proxy({text:t=>words.push(t),group:fn=>fn(),segment:(...a)=>bars.push(a)},
      {get:(obj,k)=>obj[k]??(()=>{})});
    combatArt(d,s,{viewport:{scaleX:60,scaleY:48,yaw:0},
      project:(x,y,h)=>({x:780+60*(x-263),y:484+48*(y+138)-h*32})},
      {w:1560,h:878,u:1},{numbers:true,reduced:false,pad:false});
    return [words.some(x=>x.includes('处决')||x==='破势'),bars.some(b=>b[4]==='#f8ce78')];
  };
  assert.deepEqual(render(),[true,true]);
  s.p.swing={key:'execute',target:e.id+1,beat:false};
  assert.deepEqual(render(),[true,true]);
  s.p.swing.target=e.id;
  assert.deepEqual(render(),[false,false]);
});

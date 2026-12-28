import test from 'node:test';
import assert from 'node:assert/strict';
import {OrthographicCamera,Vector3} from '../src/vendor/three.min.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {gardenView,keepDuelInFrame} from '../src/game/ebb/garden-frame.js';
import {penAngle,strokePadding} from '../src/game/ebb/strokes.js';
import {petalProfile} from '../src/game/ebb/aurora-bloom.js';
import {springFrame} from '../src/game/ebb/spring-season.js';
import {followShot,orchardShot,shakeShot,springLens,wickShot} from '../src/game/ebb/spring-lens.js';
import {wickLane} from '../src/game/ebb/spring-wick.js';
import {checkpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';

const {sin,cos,hypot}=Math;
const {tape,marks}=passage({fromCheckpoint:checkpoint(visitGarden(214).s),collect:false,finish:false,
  sideTrip({battle}){battle('Petals');battle('Aurora');}});
const visit=()=>visitGarden(214,{},{spring:true});

// Use the duel director and real projection. Outside the duel only the
// neutral walking request is supplied here, before the valley lens.
function lens(ratio,reduced){
  const follow={x:0,z:0,w:0,theta:0,phi:0};
  const eye=new OrthographicCamera(-1,1,1,-1,.1,72),point=new Vector3();
  const pixel=(x,z,y)=>{
    point.set(x,y,z).project(eye);
    return [450*ratio*(1+point.x),450*(1-point.y)];
  };
  let last;
  return s=>{
    const p=s.p,e=s.enemies.find(o=>o.model==='Orchardist'&&o.hp>0);
    const release=orchardShot(s,ratio)&&s.fight.waiting;
    const base={x:p.x,z:p.y-6,w:Math.max(31,17*ratio),phi:.584,theta:0};
    const f=gardenView(s,ratio,base,e,reduced,release);
    Object.assign(f,{room:s.id,y:.675+p.floor,mode:'play',reduced,orchardRelease:release});
    const dt=last?s.now-last.time:0;
    followShot(follow,f,s,ratio,{reduced},dt,!last,last?.f);
    if(!reduced)shakeShot(f,s.kick,58,follow.orchard,ratio);
    if(e)keepDuelInFrame(f,ratio,p,e);
    f.h=f.w/ratio;
    springFrame(s,f,ratio);
    const {x,y,z,w,h,theta,phi}=f;
    Object.assign(eye,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});
    eye.position.set(x+32*sin(theta)*cos(phi),y+32*sin(phi),z+32*cos(theta)*cos(phi));
    eye.lookAt(x,y,z);
    if(f.vista)springLens(eye,f);
    else {eye.updateProjectionMatrix();eye.updateMatrixWorld();}
    // Project the same world point twice. A flurry actually moves the
    // body across the boss in one tick, which is not camera displacement.
    const at=[p.x,p.y,p.floor],foot=pixel(...at);
    const prior=last&&pixel(...last.at);
    const shift=last?hypot(prior[0]-last.foot[0],prior[1]-last.foot[1]):0;
    if(last&&e)assert.ok(Math.abs(theta-last.f.theta)<=1.38*dt+1e-8);
    if(e&&!f.vista){
      assert.ok(pixel(e.x,e.y,3.84+(e.z||0))[1]>150);
      assert.ok(pixel(p.x,p.y,p.floor+(p.z||0))[1]<747);
    }
    last={at,foot,f,time:s.now};
    return {shift,f,pixel};
  };
}

test('渡口实走至映花庭，花阵受击、换边和收势回信保持同一镜头',t=>{
  const j=visit(),views=[16/9,21/9].flatMap(r=>[false,true].map(quiet=>({quiet,draw:lens(r,quiet),max:0})));
  let duel=false,hurt=false,swapped=false,waiting=false,talk=false;
  for(const op of tape){
    if(typeof op==='string'){j.press(op);continue;}
    const [n,x,y,b]=op;
    for(let k=0;k<n;k++){
      const {s}=j,px=s.p.x,pz=s.p.y;
      j.step({x,y,light:!!(b&1),heavy:!!(b&2),guard:!!(b&4)});
      if(s.id!=='Aurora')continue;
      const closing=waiting&&!s.fight&&s.panel?.type==='talk';
      for(const v of views){
        const {shift,f}=v.draw(s);
        if(!s.fight&&!closing)continue;
        if(v.quiet)assert.equal(f.theta,0);
        if(closing){assert.ok(shift<1);assert.ok(f.phi<.48);}
        v.max=Math.max(v.max,shift);
      }
      duel||=!!s.fight;
      hurt||=s.p.hurt>0;
      swapped||=s.p.swing?.key==='flurry'&&hypot(s.p.x-px,s.p.y-pz)>3;
      waiting||=!!s.fight?.waiting;
      talk||=closing;
    }
  }
  assert.ok(duel&&hurt&&swapped&&waiting&&talk);
  for(const v of views)assert.ok(v.max>0&&v.max<(v.quiet?15:24),'镜头位移 '+v.max);
  t.diagnostic('900 高，120 Hz，16:9 / 21:9 普通及减动最大移位 px '+views.map(v=>v.max.toFixed(2)));
});

test('映花庭横屏定侧后，两次换边和开花不抽镜，留出后撤和花瓣外沿',t=>{
  const first=marks['Aurora-knock']-1;
  const j=playArcade(visit(),tape.slice(0,first)),{s}=j;
  const views=[16/10,16/9,21/9].flatMap(ratio=>[false,true].map(quiet=>({
    ratio,quiet,draw:lens(ratio,quiet),wind:0,apart:0,min:Infinity,max:0,
    retreat:Infinity,edge:Infinity,flower:0
  })));
  for(const v of views)v.draw(s);
  let tick=0;
  for(const op of tape.slice(first,marks['Aurora-recognition'])){
    if(typeof op==='string'){j.press(op);continue;}
    const [n,x,y,b]=op;
    for(let i=0;i<n;i++){
      j.step({x,y,light:!!(b&1),heavy:!!(b&2),guard:!!(b&4)});
      if(++tick%2)continue; // 60 Hz presentation, 120 Hz input
      const p=s.p,e=s.enemies.find(q=>q.hp>0&&q.model==='Orchardist');
      for(const v of views){
        const {f,pixel}=v.draw(s);
        if(!e||!s.fight||s.fight.waiting||s.fight.clock<1.2)continue;
        v.base??=f.theta;
        assert.ok(Math.abs(f.theta-v.base)<.035);
        v.min=Math.min(v.min,f.h);v.max=Math.max(v.max,f.h);
        const [px,py]=pixel(p.x,p.y,p.floor+p.z),[ex,ey]=pixel(e.x,e.y,e.z);
        const span=900*v.ratio;
        const space=Math.min(px,span-px,py/sin(f.phi),(900-py)/sin(f.phi));
        v.retreat=Math.min(v.retreat,space*f.h/900);
        if(e.attack?.stage==='wind'){
          v.wind++;
          // A head-width in screen space. In reduced motion the extra
          // pitch must separate the players without rotating the axes.
          const gap=v.quiet?hypot(ex-px,ey-py):Math.abs(ex-px);
          if(gap>=85)v.apart++;
        }
        for(const pool of s.fight.strokes||[]){
          if(pool.kind!=='flower'||pool.cut||pool.hit||pool.t>=pool.life||
            hypot(pool.x-p.x,pool.y-p.y)>pool.r+1.5)continue;
          const angle=penAngle(pool);
          for(let l=0;l<pool.lobes;l++)for(const {a,r} of petalProfile(pool,l,strokePadding(p))){
            const [u,w]=pixel(pool.x+r*cos(a+angle),pool.y+r*sin(a+angle),.008);
            v.edge=Math.min(v.edge,u,span-u,w,900-w);
          }
          v.flower++;
        }
      }
    }
  }
  for(const v of views){
    assert.ok(v.wind>200&&v.apart/v.wind>(v.quiet?.9:.96),'预警错身 '+v.apart+'/'+v.wind);
    assert.ok(v.min>10&&v.max<14&&v.max-v.min<.35,'镜高 '+[v.min,v.max]);
    assert.ok(v.retreat>3.5,'可见后撤余量 '+v.retreat);
    assert.ok(v.flower>200&&v.edge>0,'花瓣到画框 '+v.edge);
  }
  t.diagnostic('900 高，60 Hz，普通/减动预警错身 '+views.slice(2,4).map(v=>v.apart+'/'+v.wind));
});

test('望春中迎战不切镜，真实反闪后转向追锁仍稳住方位',()=>{
  const j=playArcade(visit(),tape.slice(0,marks['Aurora-knock']-1)),draw=lens(16/9,false);
  j.press('springSight');
  for(let k=0;k<232;k++)j.step({});
  const before=draw(j.s).f;
  assert.ok(before.vista>.99);
  j.press('interact');j.press('#0');
  assert.ok(j.s.fight);
  const start=draw(j.s);
  assert.ok(start.shift<1e-6);
  for(const key of ['x','y','z','w','theta','phi','vista'])assert.ok(Math.abs(before[key]-start.f[key])<1e-8,key);
  for(let k=0;k<32;k++){j.step({});draw(j.s);}
  assert.ok(!draw(j.s).f.vista);

  const v=playArcade(visit(),tape.slice(0,marks['Aurora-prune']+3)),check=lens(16/9,false);
  for(let k=0;k<5;k++){v.step({x:0,y:0,light:true});check(v.s);}
  const {p}=v.s,e=v.s.enemies[0],hp=p.hp;
  v.press('dash');
  let grazed=false,tracked=false;
  for(let k=1;k<=65;k++){
    const aim=Math.atan2(e.y-p.y,e.x-p.x);
    v.step(k<=11?{x:-1,y:0}:{x:cos(aim),y:sin(aim),aim,light:true});
    grazed||=!!p.dodge?.graze;
    tracked||=p.swing?.key==='chase'&&p.who===e.id;
    const {f,shift}=check(v.s);
    assert.equal(f.theta,-.601);
    assert.ok(shift<24);
  }
  assert.ok(grazed&&tracked&&hp===p.hp);
});

test('灯芯巷演练同框保留灯、影与幕口，减动走路逐步跟脚，旧模式仍按原镜头重置',()=>{
  for(const ratio of [16/10,16/9,21/9]){
    const f=wickShot(wickLane,ratio,true);
    assert.equal(f.theta,0);
    for(const p of [wickLane.start,wickLane.lamp,wickLane.gate,{x:wickLane.finish,z:wickLane.gate.z}]){
      assert.ok(Math.abs(p.x-f.x)<f.w*.40);
      assert.ok(Math.abs((p.z-f.z)*sin(f.phi)+f.y*cos(f.phi))<f.h*.35);
    }
  }
  const s=visit().s,p=s.p,follow={x:p.x,z:p.y,w:27,theta:0,phi:.5};
  const move=(dx,lead)=>{
    p.x+=dx;
    const f={x:p.x+lead,z:p.y,w:27,theta:0,phi:.5};
    followShot(follow,f,s,16/9,{reduced:true},1/120,false);
    return f.x-p.x;
  };
  assert.equal(move(0,0),0);
  assert.equal(move(.08,0),0);
  assert.ok(move(.08,1)<.2);
  s.spring=false;
  assert.equal(move(0,1),1);
});

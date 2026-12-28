import test from 'node:test';
import assert from 'node:assert/strict';
import {OrthographicCamera,Vector3} from '../src/vendor/three.min.js';
import {rearShot} from '../src/game/ebb/spring-rear.js';
import {springLens,springGround,springProject} from '../src/game/ebb/spring-lens.js';
import {groundAxes} from '../src/game/street-frame.js';

const {atan2,sin,cos,PI,abs}=Math;
const turn=n=>atan2(sin(n),cos(n));
const near=(a,b)=>assert.ok(abs(a-b)<1e-6,a+' vs '+b);
const state=()=>({now:5,spring:true,run:true,p:{a:-PI/2,x:222,y:-92},enemies:[]});
function take(q,s,option,partial={},ratio=16/9){
 const f={mode:'play',x:s.p.x,y:1,z:s.p.y,theta:0,phi:.84,w:20*ratio,h:20,vista:0,...partial};
 rearShot(q,s,f,ratio,option);
 return f;
}
function screen(f){
 const {x,y,z,w,h,theta:a,phi:b}=f;
 const c=new OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
 c.position.set(x+32*sin(a)*cos(b),y+32*sin(b),z+32*cos(a)*cos(b));
 c.lookAt(new Vector3(x,y,z)); c.updateMatrixWorld();
 springLens(c,f);
 return c;
}
const project=(c,p,up=0)=>springProject(new Vector3(p.x,(p.floor||0)+(p.z||0)+up,p.y),c);
function duel(s){
 s.fight={strokes:[]};
 const e={x:s.p.x-.34,y:s.p.y-1.61,hp:150,boss:true};
 s.enemies.push(e);
 return e;
}

test('肩后镜在庭院按画面方向移动，瞄准与透视投影可以互逆',()=>{
 const s=state(),q={},v={};
 take(q,s,v);
 for(let i=0;i<75;i++){s.now+=1/120;take(q,s,v)}
 near(q.shoulderMix,1);
 const old=take(q,s,v);
 near(old.theta,0);
 assert.ok(old.z<s.p.y);
 s.p.a=PI/2;
 assert.deepEqual(take(q,s,v),old);
 v.yaw=PI/3;
 for(let i=0;i<135;i++){s.now+=1/120;take(q,s,v)}
 const f=take(q,s,v),c=screen(f),p=project(c,s.p);
 const [dx,dz]=groundAxes(0,-1,f.theta);
 const forward=project(c,{x:s.p.x+dx,y:s.p.y+dz});
 near(forward.x,p.x);
 assert.ok(forward.y>p.y);
 const back=springGround(c,p.x,p.y);
 near(back.x,s.p.x);near(back.y,s.p.y);
});

test('正面接战留出双方脚下和头顶，贴身侧移，穿身闪避不追转',()=>{
 for(const ratio of [16/9,21/9]){
   const s=state(),e=duel(s),q={},v={yaw:0};
   let f=take(q,s,v,{},ratio);
   near(q.shoulderMix,1);
   const c=screen(f);
   assert.ok(abs(project(c,s.p).x-project(c,e).x)*f.w*.5>1.3);
   let before;
   for(let i=0;i<190;i++){
     s.now+=1/120;
     if(i===14){s.p.dodge={};before=f.theta}
     if(i>=14&&i<38)s.p.y-=.18;
     if(i===38)s.p.dodge=null;
     e.z=3.4*sin(PI*i/190);
     if(i===80)s.fight.strokes=[{r:5.5,t:0,life:.65}];
     const after=take(q,s,v,{},ratio),cam=screen(after);
     assert.ok(abs(turn(after.theta-f.theta))<=1.651/120);
     if(i>=14&&i<38)near(after.theta,before);
     for(const [who,y] of [[s.p,0],[s.p,2.1],[e,0],[e,3.44]]){
       const point=project(cam,who,y);
       assert.ok(point.w>0&&abs(point.x)<.83&&abs(point.y)<.69);
     }
     assert.deepEqual(take(q,s,v,{},ratio),after);
     f=after;
   }
 }
});

test('交锋中切换视角有过渡，减动稳定，图册、卷页和演练沿用各自镜头',()=>{
 const s=state(),q={},v={yaw:-.1};
 const e=duel(s);
 const plain=take(q,s,null);
 assert.deepEqual(take(q,s,v),plain);
 s.now+=1/60;
 const first=take(q,s,v);
 assert.ok(first.h<plain.h&&first.h>plain.h-.3&&abs(first.theta)<.02);
 for(let i=0;i<20;i++){s.now+=1/60;take(q,s,v)}
 near(q.shoulderMix,1);
 for(let i=0;i<20;i++){s.now+=1/60;take(q,s,null)}
 near(q.shoulderMix,0);
 assert.deepEqual(take(q,s,null),plain);
 const quiet=take(q,s,v,{reduced:true});
 e.x+=4;s.now+=.1;
 near(take(q,s,v,{reduced:true}).theta,quiet.theta);
 for(const flags of [{atlas:true},{scroll:{}},{subject:{}},{ferry:true},{mode:'replay'}]){
   const f=take(q,s,v,flags);
   assert.deepEqual(f,{...plain,...flags});
 }
 for(const overrides of [{spring:false},{wick:{}},{death:1},{ending:true},{cut:{}}]){
   assert.deepEqual(take(q,{...s,...overrides},v),plain);
 }
});

test('庭中先切近肩，接战、战败和重试后的第一闪均沿原方向，菜单冻结',()=>{
 for(const reduced of [false,true]){
   const s=state(),q={},v={yaw:-1.289},flags={reduced,theta:1.11};
   const home={x:264.84,y:-138.95};
   Object.assign(s.p,home);
   let f=take(q,s,null,flags);
   for(let i=0;i<75;i++){
     s.now+=1/60;
     const next=take(q,s,v,flags);
     if(!reduced)assert.ok(abs(turn(next.theta-f.theta))<=3.131/60);
     f=next;
   }
   near(f.theta,v.yaw);
   function enter(){
     const before=project(screen(f),s.p);
     Object.assign(duel(s),{x:265,y:-145.61});
     s.p.dodge={};s.now+=1/120;
     const next=take(q,s,v,flags);
     near(next.theta,v.yaw);
     const after=project(screen(next),s.p);
     assert.ok(Math.hypot((before.x-after.x)*800,(before.y-after.y)*450)<45);
     assert.deepEqual(take(q,s,v,flags),next);
     return next;
   }
   f=enter();
   s.death=.01;s.now+=1/60;
   near(take(q,s,v,flags).theta,f.theta);
   s.death=0;s.fight=null;s.enemies=[];s.panel={type:'retry'};
   s.p={...s.p,...home,dodge:null};s.now+=.8;
   f=take(q,s,v,flags);
   near(f.theta,v.yaw);
   assert.deepEqual(take(q,s,v,flags),f);
   s.panel=null;
   f=enter();
   s.fight.waiting=true;s.enemies=[];s.p.dodge=null;
   for(let i=0;i<65;i++){
     s.now+=1/60;
     const next=take(q,s,null,flags);
     if(!reduced)assert.ok(abs(turn(next.theta-f.theta))<=3.131/60);
     f=next;
   }
   assert.deepEqual(f,take({},s,null,flags));
   s.fight.waiting=false;s.enemies=[{hp:1}];
   assert.deepEqual(take(q,s,v,flags),f);
 }
});

test('自动近肩在邀战圈停稳后让出中线，保留手动角度、闪避和减动',()=>{
 for(const mode of ['auto','manual','quiet','cut']){
   const s=state(),q={},option=mode==='manual'?{yaw:0}:{},flags={reduced:mode==='quiet'};
   s.tide={arc:{},ledger:{}};
   s.id='Mayfly';
   let f=take(q,s,option,flags);
   for(let i=0;i<60;i++){s.now+=1/60;f=take(q,s,option,flags)}
   s.id='Aurora';
   Object.assign(s.p,{x:264.8,y:-139,a:-.28,speed:mode==='cut'?0:6});
   if(mode==='cut'){s.panel={type:'talk'};s.now+=3}
   else s.now+=1/60;
   f=take(q,s,option,flags);
   if(mode!=='cut')near(f.theta,0);
   else near(turn(f.theta+s.p.a+PI/2),0);
   s.p.speed=0;
   for(let i=0;i<90;i++){
     if(!s.panel)s.now+=1/60;
     const next=take(q,s,option,flags);
     assert.ok(abs(turn(next.theta-f.theta))<=1.651/60);
     f=next;
   }
   const automatic=mode==='auto'||mode==='cut';
   if(automatic)assert.ok(f.theta<-1.25);
   else near(f.theta,0);
   s.panel=null;
   const e=duel(s);
   Object.assign(e,{x:265,y:-145.61});
   s.p.dodge={};s.now+=1/120;
   near(turn(take(q,s,option,flags).theta-f.theta),0);
 }
});

test('掠肩弧切后仅在前后叠身且落稳时提前侧移，已有侧面、减动及反闪不追转',()=>{
 for(const hz of [30,60,120])for(const mode of ['aligned','side','quiet','dodge','moving']){
   const s=state(),q={},v={yaw:mode==='side'?-1.29:0},flags={reduced:mode==='quiet'};
   for(let i=0;i<hz;i++){s.now+=1/hz;take(q,s,v,flags)}
   const e=duel(s);
   Object.assign(e,{x:s.p.x,y:s.p.y-2});
   const arc=Math.ceil(hz*.1);
   let f;
   for(let i=0;i<=arc;i++){
     const a=-PI*i/arc-.024;
     s.p.dodge=i===0||mode==='dodge'?{}:null;
     s.p.x=e.x+1.8*sin(a);s.p.y=e.y+1.8*cos(a);
     s.now+=1/hz;
     f=take(q,s,v,flags);
     near(turn(f.theta-v.yaw),0);
   }
   const span=Math.floor(hz*.12);
   for(let i=0;i<span;i++){
     if(mode==='moving')s.p.y-=3/hz;
     s.now+=1/hz;
     const next=take(q,s,v,flags);
     assert.ok(abs(turn(next.theta-f.theta))<=1.651/hz);
     assert.deepEqual(take(q,s,v,flags),next);
     f=next;
   }
   if(mode==='aligned'){
     const cam=screen(f);
     assert.ok(f.theta>.15);
     assert.ok(abs(project(cam,s.p).x-project(cam,e).x)*800>24);
   }else near(turn(f.theta-v.yaw),0);
 }
});

test('回澜瞬间穿身不拖动岸线，花池换岸预留长杖、双脚与落点侧面',()=>{
 for(const ratio of [16/9,21/9]){
   const s=state(),q={},v={yaw:-1.29};
   const e=duel(s);
   Object.assign(s.p,{x:273.04,y:-141.50});
   Object.assign(e,{x:272.16,y:-143.56});
   let f=take(q,s,v,{theta:-1.29},ratio);
   const bank={x:272.16,y:-143.56},fixed=project(screen(f),bank);
   // Model the two banks and the instantaneous flank change separately
   // from the continuous crossing. The player is already at the new point.
   Object.assign(s.p,{x:271.37,y:-145.41,swing:{key:'flurry'}});
   e.land={x:261.86,y:-135.84};
   for(let i=0;i<=75;i++){
     const portion=i/75;
     s.now+=1/60;e.phaseTime=1.25*(1-portion);
     const leap=Math.max(0,Math.min(1,(i-5)/60));
     e.x=bank.x+(e.land.x-bank.x)*leap;
     e.y=bank.y+(e.land.y-bank.y)*leap;
     e.z=2.13*sin(PI*portion);
     if(i>0){
       const chase=Math.max(0,Math.min(1,(i-23)/49));
       s.p.x=272.29-8.92*chase;s.p.y=-143.26+6.3*chase;
     }
     const next=take(q,s,v,{},ratio),cam=screen(next);
     if(!i){
       const pt=project(cam,bank);
       assert.ok(Math.hypot((pt.x-fixed.x)*ratio,(pt.y-fixed.y))*450<48);
     }
     assert.ok(abs(turn(next.theta-f.theta))<=1.651/60);
     for(const [who,up] of [[e,4.4],[e,0],[s.p,2.1],[s.p,0]]){
       const point=project(cam,who,up);
       assert.ok(point.w>0&&abs(point.x)<.81&&abs(point.y)<.66);
     }
     if(i>=42)assert.ok(abs(project(cam,s.p).x-project(cam,e).x)*450*ratio>110);
     f=next;
   }
 }
});

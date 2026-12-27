import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../src/vendor/three.min.js';
import {move} from '../src/game/land.js';
import {lighting} from '../src/game/lacquer.js';
import {scrollAt,scrollRidge,scrollSize} from '../src/game/ebb/spring-scroll-terrain.js';
import {useScrollFoot} from '../src/game/ebb/spring-scroll-foot.js';
import {walkScroll,scrollFrame} from '../src/game/ebb/spring-scroll-space.js';
import {mountScrollPaper} from '../src/game/ebb/spring-scroll-paper.js';

const near=(a,b,tolerance=.0001)=>assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b);
function view(t,i=-3,j=-2){
 const a={inside:true,i,j,seed:214,entry:0,marks:0,home:'',signed:false};
 const ridge=scrollRidge(a.seed,i,j);
 const group=new Group(),light=lighting({info:{}},true);
 const paper=mountScrollPaper({group,light,sample:(x,z)=>scrollAt(a,x,z).floor+.005});
 const print=group.getObjectByName('ScrollPawTrail'),g=print.geometry;
 const p={x:319,y:-137,r:.377,bridge:'ew',speed:0,drift:0};
 const s={spring:true,now:1,id:'Landscape',p,notes:[],shots:[],fields:[],fx:[],enemies:[],
  done:{},seed:214,tide:{arc:{scroll:a},trail:[]}};
 useScrollFoot(p,a);
 const u=paper.material.uniforms;
 const {x,z,ux,uz,nx,nz,r}=ridge;
 const point=(m,n)=>({x:x+ux*m+nx*n,z:z+uz*m+nz*n});
 function show(q=scrollFrame(s),flags={}){
  if(q)group.position.set(q.ox,0,q.oz);
  paper.draw(s,s.now,{scroll:q,...flags});
  return q;
 }
 function at(m,n,jump=false){
  const v=point(m,n),dx=319+(v.x-a.i*scrollSize),dz=-137+(v.z-a.j*scrollSize);
  if(jump){
   p.x=dx;p.y=dz;p.floor=scrollAt(a,v.x,v.z).floor;
  }else{
   const d=Math.hypot(dx-p.x,dz-p.y);
   near(move(p,dx-p.x,dz-p.y),d);
  }
  s.now+=1/24;
  walkScroll(s);
  return show();
 }
 function outbound(side,dir){
  const n=side*(r+1.65);
  let q;
  for(let k=0;k<=20;k++)q=at(dir*(-2.5+.225*k),n,k===0);
  assert.ok(q.pass.inside&&q.pass.armed&&q.pass.tracks.length>=6);
  return q;
 }
 function steps(white=true){
  const {position,sole}=g.attributes,rows=[];
  if(!print.visible)return rows;
  for(let k=0;k<g.drawRange.count/6*4;k+=4){
   if((sole.getW(k)>=3.5)!==white)continue;
   const mean=fn=>[0,1,2,3].reduce((sum,d)=>sum+fn(k+d)*.25,0);
   rows.push({x:print.position.x+mean(j=>position.getX(j)),z:print.position.z+mean(j=>position.getZ(j)),
    dx:position.getX(k+3)-position.getX(k),dz:position.getZ(k+3)-position.getZ(k),progress:sole.getZ(k)});
  }
  return rows;
 }
 t.after(()=>{useScrollFoot(p,null);g.dispose();print.material.dispose();
  paper.material.dispose();paper.stone.dispose();light.dispose();});
 return {a,s,u,print,g,paper,group,steps,show,at,outbound,ridge};
}

test('银羽在两面均可逆向折返，同一批白爪跟随实走，开口即撤',t=>{
 for(const first of [1,-1]){
  const {u,steps,at,outbound,ridge,print,g,group,paper,a}=view(t);
  const offset=ridge.r+1.65;
  assert.equal(group.children.length,1);
  assert.equal(print.renderOrder,1);
  assert.equal(print.material.depthWrite,false);
  for(const name of ['quillAxis','quillBank','quillRun','quillStep','quillWind'])
   assert.equal(u[name],paper.stone.uniforms[name]);
  for(const side of [first,-first]){
   const dir=side*first;
   const q=outbound(side,dir);
   near(u.quillAxis.value.x,ridge.x+q.ox);near(u.quillAxis.value.y,ridge.z+q.oz);
   near(u.quillBank.value.x,offset);
   const rows=steps();
   assert.equal(rows.length,Math.ceil(q.pass.tracks.length/2));
   assert.equal(steps(false).length,0,'no second trail under the silver wing');
   for(const [i,m] of rows.entries()){
    const accepted=q.pass.tracks[2*i];
    near(m.x,accepted.x);near(m.z,accepted.z);
    assert.ok(m.dx*dir*ridge.ux+m.dz*dir*ridge.uz>.57);
    near(m.progress,2*i/(q.pass.tracks.length-1));
    if(i)assert.ok(Math.hypot(m.x-rows[i-1].x,m.z-rows[i-1].z)>1.11);
    assert.ok(scrollAt(a,m.x,m.z).clearance>1.54);
   }
   near(u.quillRun.value.y,dir);
   assert.equal(u.quillStep.value.w,1);
   assert.ok(g.drawRange.count<=216);
   for(let k=1;k<=8;k++)at(dir*(2-.21*k),side*offset);
   assert.ok(print.material.uniforms.retrace.value>.4);
   assert.deepEqual(steps(),rows,'returning feet do not overwrite the outgoing trace');
   const folded=at(-dir*.46,side*offset);
   assert.equal(steps().length,0);
   assert.ok(folded.pass.sides&(side===1?1:2));
   assert.equal(u.quillBank.value.z,folded.pass.sides);
  }
  assert.equal(a.pass.sides,3);
  for(let k=0;k<=36;k++)at(0,-first*offset*(1-2*k/36));
  assert.ok(a.pass.crossed);
  assert.equal(steps().length,0);
  assert.equal(u.quillStep.value.x,0);
 }
});

test('侧移出羽脉不会假压，地图、战斗、画师页和减动不残留回卷',t=>{
 const {s,a,steps,show,at,outbound,u,ridge,g}=view(t,3,-2);
 const q=outbound(1,1),pass=q.pass;
 const before=structuredClone(pass),version=g.attributes.position.version;
 s.now+=.47;
 show(q);assert.ok(u.quillWind.value.y>0&&u.quillWind.value.y<u.quillRun.value.z);
 show(q,{reduced:true});
 const quiet=u.quillWind.value.toArray();
 s.now+=.59;
 show(q,{reduced:true});assert.deepEqual(u.quillWind.value.toArray(),quiet);
 assert.equal(g.attributes.position.version,version);
 for(const [over,flags] of [[{},{atlas:true}],[{combat:true},{}],[{i:0,j:-1},{}],[{pass:null},{}]]){
  show({...q,...over},flags);
  assert.equal(steps().length,0);assert.equal(u.quillBank.value.x,0);
  show(q);assert.equal(steps().length,Math.ceil(pass.tracks.length/2));
 }
 assert.deepEqual(pass,before);
 for(let k=1;k<=5;k++)at(2,ridge.r+1.65+.24*k);
 assert.equal(steps().length,0);
 assert.equal(a.pass,undefined);
 assert.equal(u.quillStep.value.y,0);
 show(null);assert.equal(u.quillBank.value.x,0);
});

test('超远页的银印仍落在原纸面，翻页坐标与近景精度一致',t=>{
 const {outbound,steps,g,print,a,ridge}=view(t,2**30,3);
 const q=outbound(-1,-1),m=steps(),{position}=g.attributes;
 assert.ok(m.length>=3);
 assert.equal(m.length,Math.ceil(q.pass.tracks.length/2));
 let error=0;
 for(let i=0;i<m.length;i++){
  const mark=q.pass.tracks[2*i];
  near(m[i].x,mark.x);near(m[i].z,mark.z);
  for(let j=4*i;j<4*i+4;j++){
   const x=position.getX(j)+print.position.x,z=position.getZ(j)+print.position.z;
   error=Math.max(error,Math.abs(scrollAt(a,x,z).floor+.029-position.getY(j)));
  }
 }
 assert.ok(error<.0001);
 t.diagnostic('seed 214, page '+ridge.i+', '+m.length+' imprints, peak corner error '+error.toExponential(3)+' m');
});

test('214 东页沿真实脚高记录，真山口保留新步迹且不翻出旧的两行',t=>{
 const {s,ridge,steps,u,at,outbound,a,paper}=view(t,2,0);
 const d=ridge.r+1.65;
 for(const side of [-1,1]){
  outbound(side,1);
  for(let k=1;k<=12;k++)at(2-.21*k,side*d);
  assert.equal(steps().length,0);
  assert.equal(steps(false).length,0);
 }
 assert.equal(a.pass.sides,3);
 for(let step=0;step<=48;step++){
  at(0,d*(1-step/24));
  near(u.paperStep.value.w,s.p.floor);
  if(step===24){
   assert.ok(s.p.floor>1.5);
   assert.equal(u.paperStep.value,paper.stone.uniforms.paperStep.value);
   t.diagnostic('centre floor '+s.p.floor.toFixed(3)+' m');
  }
 }
 assert.ok(a.pass.crossed);
 const rows=steps(false);
 const centre=rows.filter(m=>Math.hypot(m.x-ridge.x,m.z-ridge.z)<ridge.r-.5);
 assert.ok(centre.length>4);
 for(const m of rows)assert.ok(Math.abs((m.x-ridge.x)*ridge.ux+(m.z-ridge.z)*ridge.uz)<.16);
 for(let step=1;step<=48;step++)at(0,d*(step/24-1));
 const reverse=steps(false).filter(m=>Math.hypot(m.x-ridge.x,m.z-ridge.z)<ridge.r-.5);
 assert.ok(reverse.length>4);
 for(const [k,m] of reverse.entries()){
  assert.ok(m.dx*ridge.nx+m.dz*ridge.nz>.57);
  for(let i=0;i<k;i++)assert.ok(Math.hypot(m.x-reverse[i].x,m.z-reverse[i].z)>.48);
 }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {areas,ahead,direction,dist,pathAround,clear,lineFree,inside,PI} from '../src/game/land.js';
import {creeks} from '../src/game/ebb/delta.js';
import {touched} from '../src/game/ebb/paint.js';
import {markAt} from '../src/game/ebb/star-exchange.js';
import {paintSurveyCut,surveyCutFaces,surveyCutTouches,surveyEvade} from '../src/game/ebb/star-cut-floor.js';

const room='StarExchange',o=areas[room],pad=.377*.226,rr=.869;
const opts={seed:216,order:[5],slots:[0,2,3,5],collect:false,finish:false,exchange:true,snap:['StarExchange-world','StarExchange-done']};
const raid=()=>passage(opts);
const enter=cp=>{
 assert.ok(validCheckpoint(cp));const j=new Crossing(cp.state.seed,cp,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});return j;
};
const polyTest=(poly,p)=>poly.every((a,i)=>{const b=poly[(i+1)%poly.length];return (b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x)>-1e-7;});
const narrow=(z,x,y)=>ahead(ahead(z,z.a,x),z.a+PI*.5,y);
const by=(x,y)=>({x,y});

test('the same drawn silhouette and damage domain are cut by the physical shore and each post',()=>{
 const cases=[[2,185.73673504,-86.10749,8.7],[2,185.5086354,-86.5332564,9.08],[1,189.7144,-92.9998,8.13],[0,165.3474,-91.2191,7.18]];
 let nonGround=0,shadow=0,count=0;
 for(const [i,x,y,reach] of cases){
   const src=markAt(i,o),z={...src,r:rr,a:direction(src,{x,y}),reach,shape:'lane',kind:'starCut',floorRail:true,spin:0,t:0,wind:.78};
   const faces=surveyCutFaces(z,pad),draw=[];
   paintSurveyCut({shape:q=>draw.push(q.map(([x,y])=>({x,y}))),segment(){}},z,pad,p=>[p.x,p.y],false);
   assert.deepEqual(draw,faces);assert.ok(faces.length);
   assert.deepEqual(surveyCutFaces(structuredClone(z),pad),faces,'restored strokes use the same geometry');
   for(let u=-pad+.015;u<reach+pad-.017;u+=.036)for(let v=-rr-pad+.019;v<rr+pad-.017;v+=.031){
     const p=narrow(z,u,v),base=touched({...z,floorRail:undefined},p,pad);
     assert.ok(base,'the entire candidate is a subset of the earlier rectangular hit');
     const painted=draw.some(face=>polyTest(face,p)),hit=touched(z,p,pad);
     assert.equal(hit,painted);
     if(!inside(o,p,0)){nonGround++;assert.ok(!hit);}
     if(!lineFree(room,z,p,.15)){shadow++;assert.ok(!hit);}
     if(hit)count++;
   }
 }
 assert.ok(nonGround>170&&shadow>80&&count>2800,JSON.stringify({nonGround,shadow,count}));
 assert.equal(surveyEvade(by(165.3474,-91.2191),direction(markAt(0,o),by(165.3474,-91.2191))),false,'through either side of the pillar is not a walking escape');
});

test('the real north-shoulder attack keeps its 23 damage on a supported axis, leaves an ordinary dodge and survives reload',()=>{
 const p=raid(),cp=p.images.find(([k])=>k==='StarExchange-world')[1];
 for(const [x,y] of [[185.8,-86.2],[185.6,-86.6]]){
   const j=enter(cp),s=j.s,target={x,y};let mz=null;
   const steer=()=>{
     const p=s.p;if(dist(p,target)<.12)return {};
     const q=pathAround(s.id,p,target)[0]||target,a=direction(p,q);
     return {x:Math.cos(a),y:Math.sin(a)};
   };
   for(let i=0;i<2200&&s.fight&&!s.death;i++){
     j.step(steer());
     const z=s.fight?.strokes?.find(z=>z.floorRail&&z.t<.03&&z.y>-92&&dist(s.p,target)<.16);
     if(z){mz=z;break;}
   }
   assert.ok(mz&&s.p.hp>23);
   const base=s.p.hp,pre=checkpoint(s),snapshot=structuredClone(mz);
   assert.ok(validCheckpoint(pre)&&surveyCutTouches(mz,s.p,pad));assert.equal(mz.power,23);
   const scans=[];
   for(const side of [0,-1,1]){
     const k=enter(pre),v=k.s,z=v.fight.strokes.find(z=>z.id===snapshot.id);
     assert.equal(z.floorRail,true);assert.deepEqual(surveyCutFaces(z,pad),surveyCutFaces(snapshot,pad));
     let last=v.p;
     for(let t=0;t<124;t++){
       const a=z.a+side*PI*.5;
       k.step(side&&t<34?{x:Math.cos(a),y:Math.sin(a)}:{});
       last=v.p;
     }
     assert.ok(clear(last,.377,room));
     scans.push(v.p.hp);
   }
   assert.equal(scans[0],base-23);
   assert.ok(scans.slice(1).includes(base),'at least one real normal side-step remains safe');
 }
 const win=p.images.find(([k])=>k==='StarExchange-done')[1];
 const exited=passage({fromCheckpoint:win,collect:false,sideTrip({s,roam}){
   const old=s.cash;roam('Epicycle',[creeks[s.id].find(q=>q.to==='Epicycle')]);
   assert.equal(s.cash,old);assert.equal(s.tide.ledger.undertowStarExchange,'won');
   assert.ok(validCheckpoint(checkpoint(s)));
 }});
 assert.equal(exited.j.s.id,'Epicycle');
});

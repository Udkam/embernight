import test from 'node:test';
import assert from 'node:assert/strict';
import {ahead,PI} from '../src/game/land.js';
import {lampPosts} from '../src/game/tide/foes.js';
import {ventPlan,ventRadius,ventHalf,ventArc,ventHits,validHoundVent} from '../src/game/tide/hound-vent.js';

const make=(version=1,collar=2)=>{
 const e={x:-49.5914,y:-20.9275,a:2.153,hp:1117,phase:2,collar,model:'Hound'};
 const a=e.attack={id:'nightFall',origin:{x:e.x,y:e.y},live:.5,locked:true};
 return {s:{id:'Hunt',p:{x:-52.14,y:-17.55},enemies:[e],fight:{id:'Hunt',key:'hunt',houndVent:version,brokenLamp:collar?-1:0}},e,a};
};
test('vent geometry belongs to the real second stage: a smashed collar opens a wider foot route',()=>{
 const stable=make(1),gone=make(1,0),pa=ventPlan(stable.s,stable.e,stable.a,lampPosts),pb=ventPlan(gone.s,gone.e,gone.a,lampPosts);
 assert.equal(pa.open,1);assert.equal(pb.open,2);
 for(const [v,p] of [[stable,pa],[gone,pb]]){
   v.a.ventOpen=p.open;v.a.ventGap=p.gap;
   assert(validHoundVent(v.s));
   const crest=ventRadius(v.a,.863);
   assert(ventHits(v.a,ahead(v.a.origin,p.gap+PI,crest),.863,.1));
   assert(!ventHits(v.a,ahead(v.a.origin,p.gap,crest),.863,.1));
   assert(!ventHits(v.a,ahead(v.a.origin,p.gap+PI,1.75),.863,.1));
   assert(!ventHits(v.a,ahead(v.a.origin,p.gap+PI,6.2),.863,.1));
   assert(Math.abs(ventArc(v.a,0,48)-p.gap-ventHalf(v.a))<1e-10);
   v.s.fight.ventSpent=true;assert.equal(ventPlan(v.s,v.e,v.a,lampPosts),undefined);
 }
 assert(ventHalf(gone.a)>ventHalf(stable.a));
});
test('old active saves and the first phase retain their original burst',()=>{
 const old=make(1);delete old.s.fight.houndVent;
 assert(validHoundVent(old.s));assert.equal(ventPlan(old.s,old.e,old.a,lampPosts),undefined);
 old.a.ventOpen=1;old.a.ventGap=0;assert(!validHoundVent(old.s));
 const open=make(1);open.e.x=-54.98;open.e.y=-10.98;
 assert.equal(ventPlan(open.s,open.e,open.a,lampPosts),undefined);
 const close=make(1);close.s.p={x:close.e.x+1.6,y:close.e.y};
 assert.equal(ventPlan(close.s,close.e,close.a,lampPosts),undefined);
 const young=make(1);young.e.phase=1;
 assert.equal(ventPlan(young.s,young.e,young.a,lampPosts),undefined);
});

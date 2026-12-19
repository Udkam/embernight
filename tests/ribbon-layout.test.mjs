import test from 'node:test';
import assert from 'node:assert/strict';
import {pen} from '../src/game/ink.js';
import {topLayout,activeMoves,commandLayout,keysHUD,touchHUD,touchSize,touchSlots,messageBox} from '../src/game/tide/ribbon.js';
import {tell} from '../src/game/ebb/signs.js';
import {bellLabel} from '../src/game/warnings.js';
import {oilYardReplay} from './oil-yard-replay.mjs';

globalThis.window={devicePixelRatio:1};
globalThis.Path2D=class {};
const context=new Proxy({getImageData:()=>({data:new Uint8ClampedArray(384*384*4)})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>context})};
const sizes=[[320,640],[390,844],[430,930],[600,800],[720,320],[844,390],[1280,720],[1920,1080]];
let fight;
oilYardReplay((tag,j)=>{if(tag==='guards')fight=j.s;});
function sheet(width,height){
 const d=pen({getContext:()=>context,getBoundingClientRect:()=>({width,height})});
 d.resize();const L=d.begin();
 const boxes=[],words=[];
 const brush={...d,c:context,linear:()=>'',shade:()=>{},glow:()=>{},rect:()=>{},
  group(fn,x=0,y=0,r=0,alpha=1,k=1){
   const last=trans;trans=[last[0]*k,last[1]+last[0]*x,last[2]+last[0]*y];fn();trans=last;
  },
  region:(key,x,y,w,h)=>boxes.push({key,x,y,w,h}),
  text:(msg,x,y,size)=>words.push({msg,x:trans[1]+trans[0]*x,y:trans[2]+trans[0]*y,size:size*trans[0]})};
 let trans=[1,0,0];
 return {L,brush,boxes,words};
}
const clear=({x,y,w,h},b)=>x+w<=b.x||b.x+b.w<=x||y+h<=b.y||b.y+b.h<=y;
test('ink buttons preserve independent, reachable lock, heal, dodge, parry and art regions',()=>{
 for(const [width,height] of sizes)for(const touch of [true,false]){
  const {L,brush,boxes}=sheet(width,height),opts={held:new Set(['guard']),touch,pad:false,reduced:true};
  const moves=activeMoves(fight),bar=commandLayout(L,moves.length);
  const msg=messageBox(fight,L,opts);
  if(touch){
   const slots=touchSlots(fight,L,null);
   touchHUD(brush,fight,L,opts);
   assert.equal(boxes.length,slots.length);
   for(const box of boxes){
    const a=slots.find(q=>q.key===box.key);
    assert.ok(a&&Math.abs(box.x+box.w*.5-a.x)<1e-5&&Math.abs(box.y+box.h*.5-a.y)<1e-5);
    assert.ok(box.w>1.85*touchSize(L)&&box.h>1.88*touchSize(L));
   }
   assert.ok(['heavy','heal','light','lock'].every(key=>boxes.some(b=>b.key===key)));
  }else{
   keysHUD(brush,fight,L,opts);
   assert.equal(boxes.length,moves.length);
   assert.ok(bar.r<=28&&(bar.lip>msg.y+22||msg.x+msg.width/2<bar.left));
   assert.ok(boxes.every(b=>b.w>bar.r*3&&b.y<bar.y&&b.y+b.h>bar.labelY));
  }
  for(const a of boxes){
   assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=L.w&&a.y+a.h<=L.h,JSON.stringify({width,height,a}));
   assert.ok(boxes.every(b=>a===b||clear(a,b)),'overlap at '+width+' '+a.key);
  }
  for(const key of ['guard','dash','art'])assert.ok(boxes.some(b=>b.key===key));
 }
});

test('the charge, wave count, map and task occupy distinct lanes, including without an answer bell',()=>{
 for(const [w,h] of sizes)for(const n of [0,1,2])for(const compact of [true,false]){
  const {L,brush,words}=sheet(w,h);
  const head=topLayout(L),s={...fight,tide:{...fight.tide,arc:{...fight.tide.arc,ring:n}},
   fight:{...fight.fight,bells:compact?fight.fight.bells:[]}};
  tell(brush,s,{},L,{touch:true},head);
  assert.equal(words.filter(word=>word.msg==='1 / 2').length,1);
  for(const word of words){
   if(L.portrait){
    assert.ok(word.x+29<L.w-139);
    assert.ok(word.y>head.top+92*head.scale+10&&word.y+28<head.captionY);
   }else assert.ok(word.y>=head.objectiveY+28);
  }
 }
});

test('a visible bell keeps an action even if its crown projects above the HUD, and stays off the dart fish',()=>{
 const L=sheet(1280,720).L,at=(q,z)=>({x:q.x,y:q.y-z*42});
 const s={p:{x:522,y:420},enemies:[{x:440,y:165,hp:9}]};
 const spot=bellLabel(s,{x:550,y:194},at,52,L,{});
 assert.ok(spot&&spot.y>=119&&spot.x>609);
 assert.equal(bellLabel(s,{x:-258,y:194},at,52,L,{}),null);
 assert.equal(bellLabel(s,{x:550,y:-65},at,52,L,{}),null);
});

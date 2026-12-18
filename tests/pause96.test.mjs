import test from 'node:test';
import assert from 'node:assert/strict';
import {pauseLayout} from '../src/game/tide/pause-layout.js';
const d={
 lines:(s,w,f)=>{
   const max=Math.max(1,Math.floor(w/(f*.95)));const rows=[];
   for(let n=0;n<s.length;n+=max)rows.push(s.slice(n,n+max));
   return rows;
 },
 metrics:(s,f)=>({width:s.length*f*.95,above:f*.73,below:f*.3,height:f*1.03}),
};
const names=['继续','暂退本场','夜图与行囊','行旅志录','按键与刀谱','设置','导出进度','返回题名','另一行'];
function caseOf(w,h,touch=false){
 const portrait=w/h<.928;
 const clamp=(k,a,b)=>Math.min(b,Math.max(a,k));
 const u=portrait?clamp(w/482,.728,1.395):clamp(Math.min(w/1400,h/805),.611,1.724);
 return [{w:w/u,h:h/u,mx:w/u/2,portrait},{touch,pad:false}];
}
const xClose=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2;
test('pause layout reserves a footer for actual button counts and wrapped saving notices',()=>{
 for(const shape of [[2047,981],[1920,1080],[850,390],[844,390,true],[390,844,true],[1280,340],[390,690,true]]){
  const [L,opts]=caseOf(...shape);
  for(const n of [6,7,8,9])for(const text of ['已记下此刻','临时游玩，关闭前请导出进度。请务必先保留手上的记录。']){
   const m={text,title:'歇一会儿',items:names.slice(0,n).map(title=>({title}))};
   const a=pauseLayout(d,m,L,opts);
   assert.equal(a.items.length,n);
   const own=a.items.flatMap((b,i)=>a.items.slice(i+1).filter(c=>xClose(b,c)&&Math.abs(c.y-b.y)<(b.h+c.h)/2-.001));
   assert.deepEqual(own,[],String(shape)+','+n);
   const bottom=Math.max(...a.items.map(b=>b.y+b.h/2));
   const group=a.status;
   assert.ok(group[0].y-group[0].above>bottom+3,String(shape)+JSON.stringify(group));
   assert.ok(group.at(-1).y+group.at(-1).below<L.h);
   assert.equal(Object.hasOwn(a,'instructions'),false);
   if(opts.touch&&shape[0]===844)assert.equal(a.two,true,'short touch needs actual two-column hit targets');
  }
 }
});

test('short landscape uses readable columns without crossing labels or adding control text',()=>{
 for(const shape of [[320,165,true],[390,180,true],[390,220,true],[430,280,true]]){
  const [L,opts]=caseOf(...shape), scale=shape[0]/L.w;
  const titles=['继续','暂退本场','夜图与行囊','行旅志录','按键与刀谱','设置','导出进度','返回题名'];
  const m={text:'临时游玩，关闭前请导出进度。',title:'歇一会儿',items:titles.map(title=>({title}))};
  const a=pauseLayout(d,m,L,opts);
  assert.ok(a.stacked&&a.two,String(shape));
  assert.ok(a.items.every(q=>q.h*scale>=20&&d.metrics(q.it.title,q.n).width<q.w*.73));
  const end=a.items.at(-1),footer=a.status.at(-1);
  assert.ok(footer.y+footer.below<L.h);
  assert.ok(end.y+end.h*.5+5<a.status[0].y-a.status[0].above);
  assert.deepEqual(a.items.map(x=>x.it.title),titles);
  assert.ok(a.items[0].x+a.items[0].w*.47<a.items[4].x-a.items[4].w*.47);
  assert.equal(Object.hasOwn(a,'instructions'),false);
 }
 const m={text:'已记下此刻',title:'歇一会儿',items:names.slice(0,8).map(title=>({title}))};
 const [L,opts]=caseOf(390,844,true);
 assert.equal(pauseLayout(d,m,L,opts).two,false,'portrait stays normally stacked');
});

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
   for(const [group,after] of [[a.status,bottom],[a.instructions,a.status.at(-1)?.y+a.status.at(-1)?.below]]){
    assert.ok(group[0].y-group[0].above>after+3,String(shape)+JSON.stringify(group));
    assert.ok(group.at(-1).y+group.at(-1).below<L.h);
   }
   if(opts.touch&&shape[0]===844)assert.equal(a.two,true,'short touch needs actual two-column hit targets');
  }
 }
});

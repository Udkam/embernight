import test from 'node:test';
import assert from 'node:assert/strict';
import {ShaderMaterial} from '../src/vendor/three.min.js';
import {leafImpressions,paperLeaves} from '../src/game/ebb/spring-scroll-paper-leaves.js';
import {scrollNodes,scrollChoice} from '../src/game/ebb/spring-scroll-chapter.js';

const echo=(s,x,z)=>scrollNodes(s,x,z).find(n=>n.kind==='echo'&&n.x===x&&n.z===z);
function places(s){
 const out=[];
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
  for(const n of scrollNodes(s,i*144,j*144))if(n.kind==='echo')
   out[n.motif]=n;
 }
 assert.equal(out.filter(Boolean).length,8);
 return out;
}

test('eight distinct rubbings share one plate, no colour bleeds into a neighbouring cell',t=>{
 const {data,width,height}=leafImpressions();
 assert.equal(data.byteLength,524288);
 assert.equal(width,height*2);
 const counts=new Set();
 for(let j=0;j<8;j++){
  const channels=[0,0,0];
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
   const k=4*(128*(j%4)+x+(128*Math.floor(j/4)+y)*width);
   assert.equal(data[k+3],255);
   for(let c=0;c<3;c++)if(data[k+c]){
    assert.ok(x>6&&x<121&&y>6&&y<121);
    channels[c]++;
   }
  }
  // The first impression, pressure and reply all have a distinct area.
  assert.ok(channels.every(n=>n>180&&n<2700));
  counts.add(channels.join());
 }
 assert.equal(counts.size,8);
 t.diagnostic(data.byteLength+' bytes on demand, eight motifs, three states');
});

test('one unseen page answers another in either order without spending a new visit bit',()=>{
 const state={seed:214,entry:0,marks:31};
 const spots=places(state),m=new ShaderMaterial(),draw=paperLeaves(m);
 const {paperEcho:{value:loc},paperReply:{value:reply}}=m.uniforms;
 let now=0;
 function read(i){
  const {x,z}=spots[i],node=echo(state,x,z);
  const here=(shift=0,quiet=false,hidden=false)=>{
   const q={...state,nodes:scrollNodes(state,x+shift,z),x:x+shift,z};
   const old=state.marks;
   draw(q,now,quiet,hidden);
   assert.equal(old,state.marks);
  };
  here(13);assert.equal(loc.w,0);
  here(8);assert.ok(loc.w>0&&loc.w<1);
  here();assert.deepEqual(loc.toArray(),[x,z,i,1]);
  assert.equal(reply.x,0);
  state.marks=scrollChoice(state,node).marks;
  here();
  assert.ok(reply.x>.6&&reply.x<1,'the first visible read frame already carries ink');
  assert.ok(Math.abs(reply.w)>1.6&&Math.abs(reply.w)<2.03,'the reply clears a centred character');
  if(state.marks&(1<<(5+(i^1))))assert.ok(reply.y>.6);
  now+=.36;
  here();assert.ok(reply.x>0&&reply.x<1);
  if(i===7)assert.equal(reply.z,0,'shadow lags the seat');
  here(0,true);assert.equal(reply.x,1);
  if(i>=6)assert.equal(reply.z,1);
  now+=1.1;
  here();
  here(0,false,true);assert.equal(loc.w,0);
  here(15);here();
  assert.equal(reply.x,1);
  const paired=!!(state.marks&(1<<(5+(i^1))));
  assert.equal(reply.y,Number(paired));
  assert.equal(scrollChoice(state,echo(state,x,z)).marks,state.marks);
 }
 for(let i=0;i<8;i++){
  state.marks=31;
  read(i);read(i^1);
  const {x,z}=spots[i];
  draw({...state,x,z,nodes:scrollNodes(state,x,z)},now,false,false);
  assert.equal(reply.y,1);
  draw(null);assert.equal(loc.w,0);
 }
 m.dispose();
});

test('a real material releases its single mask once, without uploading again across pages',t=>{
 const m=new ShaderMaterial(),draw=paperLeaves(m);
 const hasDocument='document' in globalThis,prior=globalThis.document;
 t.after(()=>{if(hasDocument)globalThis.document=prior;else delete globalThis.document;});
 let created=0,printed=0,released=0;
 globalThis.document={createElement(kind){
  assert.equal(kind,'canvas');created++;
  return {getContext:()=>({
   createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
   putImageData:()=>{printed++;}
  })};
 }};
 const state={seed:214,entry:0,marks:0};
 function visit(x,z){draw({...state,x,z,nodes:scrollNodes(state,x,z)},0,false,false);}
 visit(0,8);assert.equal(created,0);
 visit(192,48);
 const sheet=m.uniforms.paperRubbings.value;
 assert.ok(sheet.isCanvasTexture&&!sheet.flipY&&!sheet.generateMipmaps);
 sheet.addEventListener('dispose',()=>released++);
 const initial=sheet.version;
 for(const n of places(state))visit(n.x,n.z);
 assert.equal(sheet.version,initial);assert.equal(created,1);assert.equal(printed,1);
 m.dispose();m.dispose();
 assert.equal(released,1);assert.equal(m.uniforms.paperRubbings.value,null);
});

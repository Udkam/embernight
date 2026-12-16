// QA observes the real callback and paint clocks separately. It never
// enables a continuous console logger or changes production pacing.
const limit=700;
const log=(limit)=>({items:new Float32Array(limit),next:0,total:0});
const put=(q,v)=>{q.items[q.next]=v;q.next=(q.next+1)%q.items.length;q.total++;};
const stat=q=>{
 const a=Array.from(q.items.subarray(0,Math.min(q.total,q.items.length))).sort((x,y)=>x-y);
 const n=a.length;
 return {n,total:q.total,p50:n?+a[Math.ceil(n*.5)-1].toFixed(2):null,p95:n?+a[Math.ceil(n*.95)-1].toFixed(2):null,
   slow:n?a.filter(v=>v>33.333).length/n:null,max:n?+a[n-1].toFixed(2):null};
};
export class FrameProbe{
 start(t,freeze=false){
  this.session={started:t,focus:0,hidden:0,callbacks:0,draws:0,overlays:0,raf:log(limit),drawGap:log(limit),gpuCPU:log(limit),inkCPU:log(limit)};
  this.frozen=freeze;this.rt=this.dt=0;
 }
 frame(t,focused,hidden){
  const s=this.session;if(!s)return;
  if(this.rt&&t>this.rt)put(s.raf,t-this.rt);
  this.rt=t;s.callbacks++;s.focus+=focused?1:0;s.hidden+=hidden?1:0;
 }
 paint(t,gl,ink){
  const s=this.session;if(!s)return;
  if(gl>=0){
   s.draws++;put(s.gpuCPU,gl);
   if(this.dt&&t>this.dt)put(s.drawGap,t-this.dt);
   this.dt=t;
  }else s.overlays++;
  put(s.inkCPU,ink);
 }
 stop(t){
  const s=this.session;if(!s)return null;
  this.session=null;this.frozen=false;
  const {started,raf,drawGap,gpuCPU,inkCPU,...c}=s;
  return {...c,elapsed:+(t-started).toFixed(1),raf:stat(raf),drawGap:stat(drawGap),gpuCPU:stat(gpuCPU),inkCPU:stat(inkCPU)};
 }
}


import {Group} from '../../vendor/three.min.js';
import {feeds,outlet,hasInk,offeredSeal} from './ink-outlet.js';
import {inkRun} from './ink-run.js';
import {flowingInk} from './ink-channel.js';
import {clayDam,foldedWick} from './ink-clay.js';
import {paintOnlyLayer} from '../lacquer.js';

const {atan2,cos,sin,min,max}=Math;
export function mountInkFlow(root,batch,light){
 let court,wash,wick,clay,last,choice,opened;
 const streams=new Map();
 const mesh=(draw,mat)=>{
  const b=batch();draw(b);const m=b.bake(mat);court.add(m);return m;
 };
 function prepare(){
  court=new Group();court.name='WrittenWaters';root.add(court);
  function fired(){
   const m=light.material();m.uniforms.printGain={value:0};return m;
  }
  const earth=fired();
  wash=fired();
  clay=feeds.map((to,k)=>{
   const q=outlet(to);
   const whole=mesh(b=>clayDam(b,q,k,false),earth),broken=mesh(b=>clayDam(b,q,k,true),earth);
   whole.name='Sealed'+to;broken.name='Released'+to;
   return {to,whole,broken};
  });
  wick=mesh(foldedWick,fired());wick.name='Afloat';
 }
 return (s,t,f,folded=false)=>{
  const to=s.tide?.arc?.inkOutlet,local=s.id==='Arcade';
  // A reload shows the present level, never a second burst of water.
  const visible=hasInk(s)&&!folded&&!s.cut&&!s.death&&
    (local||feeds.includes(s.id)||s.id==='Epicycle'||s.id==='Umbra');
  if(!visible){
   if(court)court.visible=false;
   last=null;return;
  }
  if(!court)prepare();
  court.visible=true;
  const offer=offeredSeal(s);
  if(wash.uniforms.flash)wash.uniforms.flash.value=.142;
  for(const o of clay){
   o.whole.visible=!s.fight&&o.to!==to;
   o.broken.visible=!s.fight&&o.to===to;
   o.whole.material=offer?.to===o.to?wash:o.broken.material;
  }
  if(last!==s||to!==choice){
   for(const a of streams.values())a.wet.visible=false;
   const crack=s.fx?.find(q=>q.inkSpill&&q.t<q.time);
   opened=last===s&&crack?s.now-crack.t:-100;
   last=s;choice=to;
  }
  wick.visible=false;
  if(!feeds.includes(to)||s.fight&&s.id!==to){
   for(const a of streams.values())a.wet.visible=false;
   return;
  }
  if(!streams.has(to)){
   const stream=flowingInk(to,batch,light);
   stream.wet.layers.set(paintOnlyLayer);
   streams.set(to,stream);
   court.add(stream.wet);
  }
  const {wet,flood,bow,course}=streams.get(to);
  const p=s.p,reduced=f.reduced,age=s.now-opened;
  const q=inkRun(s);
  const front=reduced?course.length+1:min(course.length+1,3.024+max(0,age)*12.751);
  wet.visible=true;
  flood.set(reduced?0:s.now,front,+(!!q&&q.key!=='road'),+!!s.fight);
  bow.w=0;
  if(!s.fight&&(local||s.id===to)){
   const target=course.find(p);
   // The wick travels just ahead of the person carrying the water. At a
   // resting place it settles. It cannot lead across an overhead return.
   const u=min(front-.193,max(3.82,target+4.683),course.landing-.881);
   if(u<3.467||target>course.landing+1.139||target<.65)return;
   const a=course.pose(u,reduced?.23:.214+.078*sin(2.19*t));
   // Check the grade under the passerby, not the grade under the bow.
   // The wick can already be on top of the ridge while the feet are low.
   const foot=course.pose(target);
   if(Math.abs((p.floor||0)-foot.h)>.231||Math.hypot(p.x-foot.x,p.y-foot.y)>2.381)return;
   wick.visible=true;
   wick.position.set(a.x,a.h+(reduced?.023:.032+.024*cos(3.71*t)),a.y);
   wick.rotation.set(0,-atan2(a.dy,a.dx),reduced?0:.053*sin(t*3.63),'YXZ');
   bow.z=u;bow.w=1;
  }
 };
}

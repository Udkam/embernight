import * as T from '../../vendor/three.min.js';
import {areas} from '../land.js';
import {contourSkin} from '../terrain-skin.js';
import {townThresholds,thresholdEdge} from './town-layout.js';

const {abs,min,max,sin,cos}=Math;
const base=(o,x,y)=>min(...o.bounds.map(w=>(x-w.x)*w.nx+(y-w.y)*w.ny));
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const cl=x=>min(1,max(0,x));
const hex=a=>a.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('');
export function buildForecourt(b,o){
 const dock=o.id==='DockForecourt',near=areas[o.site],road=dock?[40.88,46.04]:[9.76,17.1],width=dock?3:2.61;
 contourSkin(b,{bounds:o.bounds,pitch:.198,footer:dock?'4c4b43':'464b4a',drop:dock?2.64:2.51,
  sample(x,y){
   const exists=base(near,x,y);
   // Leave the original main deck surface. New paths connect at the
   // shoulders, not by drawing another tile sheet on the same plane.
   const plank=y>road[0]&&y<road[1]?width-abs(x):-1;
   return {edge:min(thresholdEdge(o,x,y),.062-exists,.064-plank),floor:-.012};
  },
  paint(v){
   const p=v[0];
   const grad=cl(dock?(p.y-41.6)/6.9:(18.85-p.y)/11.37);
   // Earth from the dock at one end, darker rubbed lime stone at the
   // turning bridge/market side. Gradients are restrained and continuous.
   const color=dock?mix([78,90,87],[126,113,91],grad):mix([94,98,90],[116,109,89],grad);
   const wear=abs(p.x+(dock?1.4:4.91)+sin(p.y*.38)*.71)<1.34;
   return {colour:hex(color),shade:.939+.026*sin(p.x*.359+p.y*.88)+(wear?.06:0)};
  },
 });
}
function revetment(b,o){
 const tone=o.id==='DockForecourt'?['4b4d44','726557']:['484f4d','6a6053'];
 // Build the visible rim from the outside; it therefore cannot intersect
 // the player's walkable capsule or turn a doorway into a fake gap.
 const q=o.shape;
 for(let i=1;i<q.length-1;i++){
  const a=q[i-1],z=q[i],middle=[(a[0]+z[0])*.5,(a[1]+z[1])*.5];
  if(o.id==='DockForecourt'?middle[0]>-5.4&&middle[0]<4.8:middle[0]>-4.9)continue;
  b.side(a,z,-2.14,-.26,tone[0],.88+(i%3)*.041);
  b.side(a,z,-.31,-.053,tone[1],.91);
 }
}
export function mountTownForecourts(scene,light,batch){
 const host=new T.Group(),mat=light.material();scene.add(host);host.visible=false;
 host.name='WorkingThresholds104';mat.uniforms.bakedClay.value=.30;mat.uniforms.quay.value=.88;
 const blocks=new Map();
 return (s,t,f)=>{
  const c=f.center;host.visible=!!s.tide?.voyage&&s.run&&!s.cut&&!f.wardrobe&&f.mode!=='title';
  if(!host.visible)return;
  for(const o of townThresholds){
   const [x,u,y,v]=o.bounds;
   const live=c.x+c.w*.5+3>x&&c.x-c.w*.5-3<u&&c.z+c.depth+3>y&&c.z-c.depth-3<v;
   let m=blocks.get(o.id);
   if(live&&!m){
    const b=batch();buildForecourt(b,o);revetment(b,o);
    m=b.bake(mat);host.add(m);blocks.set(o.id,m);
   }
   if(m)m.visible=live;
  }
 };
}

import {areas,clamp} from '../land.js';
import {juryRoom} from './jury-director.js';
import {litCast,lampFootprint,juryLightMap} from './jury-mask.js';
export const shelterInk={inside:'#0d565ebd',empty:'#072a43af'};

// Keep the grain and the joints of the real boards visible through the
// shade. Only the two *tangents* can change a hit to a miss. Their ends
// meet the mask and the far falloff of the light, with no extra border.
function showShelter(d,ray,ground,here){
 const {poly}=ray;
 d.shape(poly.map(ground),here?shelterInk.inside:shelterInk.empty);
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length];
  const side=[-1,1].find(k=>Math.abs(ray.side(a,k))+Math.abs(ray.side(b,k))<.0001);
  if(!side)continue;
  const u=ground(a),v=ground(b),at=f=>u.map((q,j)=>q+(v[j]-q)*f);
  d.segment(...u,...v,'#14292e9e',3.6);
  d.segment(...u,...v,here?'#c6ffe6':'#94dddb',here?2.07:1.39);
  // A wedge of reflected light on the *lit* side, dying away with
  // distance. A traveller in the shade never sees a bright fill.
  const near=ray.past(a)<ray.past(b)?0:1;
  const p=near?b:a;
  const edge=ground({x:p.x-ray.uy*side*.109,y:p.y+ray.ux*side*.109});
  d.shape([at(near),edge,at(near?.68:.32)],here?'#fff3b8df':'#eec088ae');
 }
}

// The hood and the center lantern illuminate a single piece of floor.
// Cut the umbra out before painting the light, so the moving highlights
// cannot subsequently draw over a safe spot.
export function paintJudgment(d,z,p,project,path,reduced){
 if(z.kind!=='judgment')return false;
 if(!litCast(z))return true;
 const {c,shape,segment}=d,room=areas[juryRoom];
 const trace=poly=>{
  c.moveTo(...poly[0]);
  for(let i=1;i<poly.length;i++)c.lineTo(...poly[i]);
  c.closePath();
 };
 const {edge,shade}=juryLightMap(z,p),ground=q=>project(q,.066);
 const field=edge.map(ground),masks=shade.map(q=>q.poly.map(ground));
 const pulse=clamp(z.t/z.wind),fired=z.t>=z.wind;
 c.save();c.beginPath();
 trace(room.edge.map(ground));c.clip();
 c.save();c.beginPath();trace(field);
 for(const mask of masks)trace(mask);
 c.clip('evenodd');
 const rim=fired?'#ffeac0':pulse>.81?'#ffad7d':'#efb675';
 const ink=pulse>.81?'#bf43295a':'#e38c3a45';
 shape(field,fired?'#f9b24673':ink,'#401913ce',5.4);
 shape(field,null,rim,fired?3.8:2.66);
 if(z.shape==='lane'){
  // The louvers close inwards on both sides. No travelling bar in a
  // beam that fires along its entire length at once.
  const half=z.r+p.r*.226;
  for(const k of [-1,1]){
   const y=k*half;
   shape([path(.048,y),path(.738,y),path(.738,y*.53)],null,rim,2.27,false);
   for(let x=1.66;x<z.reach-.43;x+=1.815){
    const grip=k*half*(reduced?.744:.942-.47*pulse);
    shape([path(x-.211,y),path(x,grip),path(x+.211,y)],null,
      fired?'#ffdeb1':'#ffd599a3',1.49,false);
   }
  }
 }else{
  const arc=r=>Array.from({length:49},(_,i)=>{
   const a=z.reach*(i/24-1);
   return path(r*Math.cos(a),r*Math.sin(a));
  });
  shape(arc(.482),null,'#fff1b9',2.43,false);
  if(!reduced&&!fired)shape(arc(.48+pulse*pulse*(z.r-.48)),null,'#ffd28f82',1.37,false);
  for(const k of [-1,1]){
   const u=Math.cos(z.reach),v=k*Math.sin(z.reach);
   for(let x=.92;x<z.r-.44;x+=1.94)
    segment(...path(u*x,v*x),...path(u*(x+.42),v*(x+.42)),rim,2.7);
  }
 }
 c.restore();
 for(const ray of shade){
  const here=lampFootprint(z,p)&&ray.past(p)>=0&&ray.side(p,1)>=0&&ray.side(p,-1)>=0;
  showShelter(d,ray,ground,here);
 }
 c.restore();
 return true;
}

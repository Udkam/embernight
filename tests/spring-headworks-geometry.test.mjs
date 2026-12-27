import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../src/vendor/three.min.js';
import {tideLand} from '../src/game/land.js';
import {gradeSupport} from '../src/game/tide/ground.js';
import {crossings,gardenRoot} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {springPaths} from '../src/game/ebb/spring-paths.js';
import {ebbEstuarySurface as water} from '../src/game/ebb/depth.js';
import {oldStock} from '../src/game/ebb/morning-vale-bough.js';
import {shed} from '../src/game/ebb/morning-vale-houses.js';
import {buildSpringWorks,workBounds} from '../src/game/ebb/spring-headworks.js';

const {min,max,hypot,cos,sin}=Math;
const routes=springPaths(crossings);
const ids=['FerrySpit','HighSteps','JadeWindow','SouthBluff'];

// Reproduce stage.facet before testing the actual single-precision vertices.
// Winding is immaterial to these double-sided sight lines.
function geometry(id,build){
 const faces=[];
 let omitted=0;
 const area=(a,b,c)=>b.clone().sub(a).cross(c.clone().sub(a)).length();
 build({facet(points,colour,up,lit=0,shade=1){
  assert.ok(points.length>=3&&[colour,lit,shade].every(Number.isFinite),id+' invalid facet');
  const row=points.map(p=>new Vector3().fromArray(p));
  for(let i=2;i<row.length;i++){
   const tri=[row[0],row[i-1],row[i]];
   if(area(...tri)<1e-5){omitted++;continue;}
   const baked=tri.map(p=>new Vector3(Math.fround(p.x),Math.fround(p.y),Math.fround(p.z)));
   const size=area(...baked);
   assert.ok(Number.isFinite(size)&&size>0,id+' collapsed or non-finite triangle '+faces.length);
   faces.push(baked);
  }
 }});
 return {id,faces,omitted};
}
const works=ids.map(id=>geometry(id,batch=>assert.equal(buildSpringWorks({id,batch}),true)));

test('all four replacements fit their prewarm boxes and share the existing scenery allowance',t=>{
 assert.equal(workBounds('WinterWood'),null);
 assert.equal(buildSpringWorks({id:'WinterWood',batch:{facet:()=>assert.fail('changed the old tree')}}),false);
 let total=0;
 for(const {id,faces,omitted} of works){
  const {x,z,rx,rz,top,bottom}=workBounds(id);
  assert.ok([x,z,rx,rz,top,bottom].every(Number.isFinite)&&rx>0&&rz>0&&top>bottom,id);
  assert.ok(faces.length>0,id+' empty');
  const lo=new Vector3(Infinity,Infinity,Infinity),hi=lo.clone().negate();
  for(const tri of faces)for(const p of tri){lo.min(p);hi.max(p);}
  const note=id+' '+faces.length+' triangles, '+omitted+' omitted, X/Y/Z '+lo.toArray()+' to '+hi.toArray();
  t.diagnostic(note);
  const epsilon=.0001;
  assert.ok(lo.x>=x-rx-epsilon&&hi.x<=x+rx+epsilon&&lo.z>=z-rz-epsilon&&hi.z<=z+rz+epsilon&&
   lo.y>=bottom-epsilon&&hi.y<=top+epsilon,note);
  total+=faces.length;
 }
 t.diagnostic('Replacement triangles '+total+' (previously 7115)');
 assert.ok(total<=7200,'combined headworks triangles '+total);
});

test('open paths stay clear above water, with a quarter metre under the new ridge alone',t=>{
 // Leave the probe unmarked so the original road union stays independently
 // protected even where the elevated ridge now overlaps an older crossing.
 const seen=new Set(),conflicts=new Map();
 let under=Infinity;
 function check(id,p){
  if(p.y<water-1e-6)return;
  const foot={x:p.x,y:p.z,floor:null,openRoutes:0x7fffffff};
  const key=p.x+','+p.z;
  if(!seen.has(key)){
   if(gradeSupport(foot,0,null)||tideLand.support(foot,0,foot)){
    conflicts.set(id+' on original ground',p.toArray());
   }
   seen.add(key);
  }
  const ridge=gradeProfile(routes.ridge.nursery,p.x,p.z);
  if(ridge.edge>=0){
   const gap=ridge.floor-p.y;
   if(gap<.25-.0001&&gap<under)conflicts.set('lowest ridge clearance',[id,gap,...p.toArray()]);
   under=min(under,gap);
  }
 }
 for(const {id,faces} of works)for(const tri of faces){
  for(let i=0;i<3;i++){
   const a=tri[i],b=tri[(i+1)%3];
   check(id,a);
   check(id,a.clone().lerp(b,.5));
   // A beam can cross the water with its midpoint still submerged.
   if((a.y-water)*(b.y-water)<0)check(id,a.clone().lerp(b,(water-a.y)/(b.y-a.y)));
  }
  check(id,tri[0].clone().add(tri[1]).add(tri[2]).multiplyScalar(1/3));
 }
 t.diagnostic(seen.size+' exposed X/Z samples, minimum ridge clearance '+(Number.isFinite(under)?under.toFixed(3)+' m':'no overlap'));
 assert.deepEqual([...conflicts],[]);
});

// Fixed north-facing orthographic reference, independent of the spring
// camera's zoom, tracking, perspective reveal and actor cutaway shader.
// At one world X, a triangle cuts the screen column in a segment. Its
// depth varies linearly from end to end, even for an overhanging ledge.
function column(parts,x,phi){
 const up=cos(phi),down=sin(phi),spans=[];
 for(const {id,faces} of parts)for(const tri of faces){
  let start;
  for(let i=0;i<3;i++){
   const a=tri[i],b=tri[(i+1)%3];
   if((a.x<x)===(b.x<x))continue;
   const t=(x-a.x)/(b.x-a.x),y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t;
   const end={v:y*up-z*down,d:y*down+z*up};
   if(!start){start=end;continue;}
   if(Math.abs(start.v-end.v)>1e-8)spans.push({id,start,end});
   break;
  }
 }
 return v=>{
  let front;
  for(const {id,start,end} of spans){
   const t=(v-start.v)/(end.v-start.v);
   if(t<0||t>1)continue;
   const d=start.d+(end.d-start.d)*t,y=v*up+d*down;
   if(y>=water&&(!front||d>front.d))front={id,d,y,z:d*up-v*down};
  }
  return front;
 };
}
const pitch=(floor,portrait)=>portrait?.871+.049*min(1,floor):.54+.08*min(1,floor);

test('the two approaches expose the cliff, stair and broken wheel above the bank, including on portrait',t=>{
 const parts=[...works,geometry('WinterWood',b=>oldStock(b,true)),
  geometry('DryingHouse',b=>shed(b,true)),geometry('WaterEaves',b=>shed(b,false))];
 // Screen samples at 10 per metre on both axes, excluding the top and bottom HUD.
 // Keep the aqueduct outside the wheel window from counting as the wheel.
 for(const [path,x,z,subjects] of [
  [routes.high,226.1,-103.4,[['FerrySpit',229,236.8,1],['HighSteps',216,223.6,.2]]],
  [routes.low,251.6,-96.4,[['JadeWindow',249.2,256.5,.9],['SouthBluff',247,255,-.35]]],
  [routes.low,258.6,-96.63,[['JadeWindow',249.2,256.5,.9]]],
 ])for(const portrait of [false,true]){
  const {floor,edge}=gradeProfile(path.nursery,x,z);
  assert.ok(edge>=.377,path.slug+' camera sample left the road');
  const phi=pitch(floor,portrait),w=portrait?18.6:26,h=w/(portrait?390/844:16/9);
  const centre=(floor+.675)*cos(phi)-(z-4.1)*sin(phi);
  for(const [id,left,right,base] of subjects){
   let pixels=0;
   for(let u=max(left,x-.46*w)+.05;u<min(right,x+.46*w);u+=.1){
    const at=column(parts,u,phi);
    for(let v=centre-.35*h;v<centre+.37*h;v+=.1){
     const hit=at(v);
     if(hit?.id===id&&hit.y>base)pixels++;
    }
   }
   const note=id+' at '+x+' '+(portrait?'portrait':'wide')+' exposed area '+(pixels/100).toFixed(2)+' m²';
   t.diagnostic(note);
   assert.ok(pixels>=50,note);
  }
 }
});

test('both lanes, tree ridge, diagonal and return root keep a clear line to the feet and torso',t=>{
 const blocked=new Map();
 for(const way of [routes.high,routes.low,routes.ridge,crossings.DewfallToPetals,gardenRoot]){
  const path=way.nursery;
  const rows=path?.points??way.points.map(([x,z])=>[x,z,0,way.width/2]);
  let rays=0,hits=0;
  for(let i=1;i<rows.length;i++){
   const [a,b]=[rows[i-1],rows[i]],dx=b[0]-a[0],dz=b[1]-a[1],length=hypot(dx,dz);
   const steps=Math.ceil(length/.4);
   for(let j=0;j<=steps;j++)for(const side of [-1,0,1]){
    const u=j/steps,offset=side*(a[3]+u*(b[3]-a[3])-.42);
    const x=a[0]+u*dx-offset*dz/length,z=a[1]+u*dz+offset*dx/length;
    const floor=path?gradeProfile(path,x,z).floor:0;
    for(const portrait of [false,true]){
     const phi=pitch(floor,portrait),at=column(works,x,phi);
     for(const y of [floor+.06,floor+.85]){
      const hit=at(y*cos(phi)-z*sin(phi));
      rays++;
      if(hit&&hit.d>y*sin(phi)+z*cos(phi)){
       hits++;
       const key=hit.id+' blocks '+way.slug;
       if(!blocked.has(key))blocked.set(key,{body:[x,y,z],obstacle:[x,hit.y,hit.z],phi});
      }
     }
    }
   }
  }
  assert.ok(rays>0,way.slug);
  t.diagnostic(way.slug+' '+(rays-hits)+'/'+rays+' unobstructed rays');
 }
 assert.deepEqual([...blocked],[]);
});

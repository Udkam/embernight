import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,inside,tideLand} from '../src/game/land.js';
import {crossings,gardenRoot} from '../src/game/ebb/delta.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {gradeProfile,surveyWay} from '../src/game/ebb/graded-path.js';
import {springPaths,useSpringFoot} from '../src/game/ebb/spring-paths.js';
import {springFields} from '../src/game/ebb/spring-fields.js';

// SPRING_AREA_FINE=1 reproduces the 5 cm survey. Count each horizontal
// cell once, even under a crossing, at a landing, or over a repeated span.
// A wall or a solid prop rejects the centre of the actor's footprint.
test('walkable footprint of the garden, before and after the two fields',t=>{
 const step=process.env.SPRING_AREA_FINE==='1'?.05:.2;
 const x0=180,z0=-160,width=Math.round(110/step),rows=Math.round(100/step);
 const cells=new Uint16Array(width*rows);
 const {p}=visitGarden(214,{},{spring:true}).s,r=p.r;
 const ordinary={...p},spring=useSpringFoot({...p});
 const after=useSpringFoot({...p,openRoutes:gardenRoot.gate});
 const island=1,plain=2,upper=4,diagonal=8,slopes=16,spine=32,root=64,dye=128,wind=256;
 function sample(bit,[left,right,top,bottom],height,foot){
  const i0=Math.floor((left-x0)/step),i1=Math.ceil((right-x0)/step);
  const j0=Math.floor((top-z0)/step),j1=Math.ceil((bottom-z0)/step);
  assert.ok(i0>=0&&j0>=0&&i1<=width&&j1<=rows,'survey covers the whole surface');
  for(let i=i0;i<i1;i++)for(let j=j0;j<j1;j++){
   const q={x:x0+(i+.5)*step,y:z0+(j+.5)*step};
   const level=height(q);
   if(level==null)continue;
   foot.floor=level;
   if(tideLand.support(q,r,foot))cells[j*width+i]|=bit;
  }
 }
 for(const name of ['Mayfly','Dewfall','Petals','Aurora']){
  const o=areas[name];
  sample(island,[o.x-o.halfW,o.x+o.halfW,o.y-o.halfH,o.y+o.halfH],
   q=>inside(o,q,r)?0:null,ordinary);
 }
 const {high,low,ridge}=springPaths(crossings);
 function grade(way,bit,foot){
  const plan=way.nursery||surveyWay({kind:'plain',rise:[[0,0,0],[80,0,0]]},way.points,way.width);
  sample(bit,plan.bounds,({x,y})=>{
   const q=gradeProfile(plan,x,y);
   return q.edge>=r?q.floor:null;
  },foot);
 }
 grade(crossings.MayflyToPetals,plain,ordinary);
 grade(crossings.MayflyToDewfall,plain,ordinary);
 grade(crossings.PetalsToAurora,upper,ordinary);
 grade(crossings.DewfallToAurora,upper,ordinary);
 grade(crossings.DewfallToPetals,diagonal,ordinary);
 grade(high,slopes,spring);
 grade(low,slopes,spring);
 grade(ridge,spine,spring);
 grade(gardenRoot,root,after);
 for(const field of springFields){
  sample(field.id==='DyeFlat'?dye:wind,field.bounds,({x,y})=>{
   const q=field.sample(x,y);
   return q.edge>=r?q.floor:null;
  },spring);
 }
 const old4=island|plain|upper,old5=old4|diagonal;
 const base=island|slopes|upper|diagonal|spine,expanded=base|dye|wind;
 const area=mask=>{
  let n=0;
  for(const cell of cells)if(cell&mask)n++;
  return n*step*step;
 };
 const before=area(base),total=area(expanded);
 const lowGain=area(base|dye)-before,highGain=area(base|wind)-before;
 const result={islands:area(island),old4:area(old4),old5:area(old5),before,
  lowGain,highGain,total,afterRoot:area(expanded|root)};
 t.diagnostic('step '+step+' m, radius '+r+' m, projected area in m²');
 for(const [name,value] of Object.entries(result))t.diagnostic(name+' '+value.toFixed(4));
 t.diagnostic('growth vs pre-expansion spring '+((total/before-1)*100).toFixed(2)+'%');
 assert.ok(result.islands<result.old4&&result.old4<result.old5&&result.old5<before);
 assert.ok(lowGain>425&&highGain>650&&total>before*1.5);
 assert.ok(Math.abs(total-before-lowGain-highGain)<1e-6,'the fields have independent entrances');
 assert.ok(result.afterRoot>total+35,'the post-victory shortcut is counted separately');
});

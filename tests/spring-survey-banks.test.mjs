import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../src/vendor/three.min.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {springSurveyBanks} from '../src/game/ebb/spring-survey-banks.js';
import {springSurvey} from '../src/game/ebb/spring-atlas.js';
import {islands,crossings,gardenRoot} from '../src/game/ebb/delta.js';
import {springPaths} from '../src/game/ebb/spring-paths.js';
import {springFields} from '../src/game/ebb/spring-fields.js';

const hero={spring:true,id:'Mayfly',p:{x:227,y:-91}};
const atlas={atlas:true};
test('revealing the east shore on the ordinary map never enters the hidden scroll',t=>{
 const scene=new Group(),draw=springSurveyBanks(scene),root=scene.children[0];
 t.after(()=>{draw.dispose();root.traverse(o=>o.geometry?.dispose());});
 const view={w:1600,h:900};
 const state={...hero,id:'Landscape',p:{x:319,y:-137},tide:{arc:{scroll:{inside:false}}}};
 const {frame}=springSurvey(state,view);
 assert.equal(frame.scrollSite,true);
 assert.equal(frame.scroll,undefined);
 draw(state,0,frame);
 const shore=root.children[0].material.uniforms.scroll;
 assert.equal(shore.value,1);
 state.tide.arc.scroll.inside=true;
 assert.equal(springSurvey(state,view),null);
 draw(state,1,frame);
 assert.equal(root.visible,false);
 draw(hero,2,springSurvey(hero,view).frame);
 assert.equal(root.visible,true);
 assert.equal(shore.value,0);
});

test('outer banks are built once, only for the live spring atlas, and skip reflection and shadow passes',()=>{
 const scene=new Group(),draw=springSurveyBanks(scene),root=scene.children[0];
 for(const [state,f] of [[{},atlas],[{spring:false},atlas],[hero,{vista:1}],[hero,{wardrobe:true}]]){
  draw(state,0,f);
  assert.equal(root.visible,false);
  assert.equal(root.children.length,0);
 }
 draw(hero,0,atlas);
 assert.equal(root.visible,true);
 const meshes=[...root.children];
 assert.equal(meshes.length,2);
 let triangles=0,materials=0,geometries=0;
 for(const {layers,geometry:g,material:m} of meshes){
  assert.equal(layers.mask,1<<paintOnlyLayer);
  assert.ok(!g.attributes.color);
  assert.ok(m.forceSinglePass);
  assert.equal(m.depthWrite,!m.transparent);
  assert.equal(g.attributes.bankBed.count,g.attributes.position.count);
  for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
  assert.ok(g.index.array.every(v=>v<g.attributes.position.count));
  triangles+=g.index.count/3;
  m.addEventListener('dispose',()=>materials++);
  g.addEventListener('dispose',()=>geometries++);
 }
 assert.ok(triangles>0&&triangles<50000,triangles);
 draw(hero,1,{});
 assert.equal(root.visible,false);
 draw({...hero,fight:{}},3,{...atlas,bloom:1});
 assert.equal(root.visible,true);
 for(const [i,mesh] of meshes.entries()){
  assert.equal(root.children[i],mesh);
  assert.equal(mesh.material.uniforms.bloom.value,1);
 }
 draw({spring:false},4,atlas);
 assert.equal(root.visible,false);
 draw.dispose();
 assert.equal(materials,2);
 assert.equal(geometries,0);
});

// Bound the road swept by the two endpoint disks in each span. Measure
// in projected metres, accounting for relief, the wind field's raised
// shoulder and the height of a standing character. Every separating
// direction rules out overlap for the entire triangle including its edges.
function clearances(cot){
 const bounds=[];
 function protect(label,points,lift=0){
  const planes=Array.from({length:16},(_,i)=>{
   const a=i*Math.PI/8,u=Math.cos(a),v=Math.sin(a);
   const edge=Math.max(...points.map(([x,z,y,r])=>u*x+v*(z-y*cot)+r));
   return [u,v,edge+.17+Math.max(0,-v*cot*(1.8+lift))];
  });
  bounds.push({label,planes});
 }
 for(const id of ['Mayfly','Petals','Dewfall','Aurora']){
  const {edge,x,y}=islands[id];
  protect(id,edge.map(([dx,dz])=>[x+dx,y+dz,0,0]));
 }
 const {high,low,ridge}=springPaths(crossings);
 const ways=[high,low,ridge,crossings.DewfallToPetals,crossings.PetalsToAurora,
  crossings.DewfallToAurora,gardenRoot,...springFields];
 for(const w of ways){
  const points=w.nursery?.points??w.points.map(([x,z,h=0,r=w.width/2])=>[x,z,h,r]);
  for(let i=1;i<points.length;i++)protect(w.slug,[points[i-1],points[i]],w.lift?1.3:0);
 }
 return bounds;
}

test('no outer slope, tree, shoal or mist crosses a projected walking area in either map camera',t=>{
 const scene=new Group(),draw=springSurveyBanks(scene);
 t.after(()=>draw.dispose());
 for(const view of [{w:1600,h:900},{w:430,h:934,portrait:true}]){
  const {frame}=springSurvey(hero,view);
  draw(hero,0,frame);
  const cot=1/Math.tan(frame.phi),areas=clearances(cot);
  for(const mesh of scene.children[0].children){
   const p=mesh.geometry.attributes.position,ids=mesh.geometry.index.array;
   const z=Float64Array.from({length:p.count},(_,i)=>p.getZ(i)-cot*p.getY(i));
   for(let i=0;i<ids.length;i+=3){
    const a=ids[i],b=ids[i+1],c=ids[i+2],xa=p.getX(a),xb=p.getX(b),xc=p.getX(c);
    outer:for(const {label,planes} of areas){
     for(const [u,v,d] of planes){
      if(u*xa+v*z[a]>d&&u*xb+v*z[b]>d&&u*xc+v*z[c]>d)continue outer;
     }
     assert.fail(mesh.name+' triangle '+i/3+' near '+label+' at width '+view.w);
    }
   }
  }
 }
});

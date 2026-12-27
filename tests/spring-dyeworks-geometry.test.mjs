import test from 'node:test';
import assert from 'node:assert/strict';
import {BufferAttribute,BufferGeometry,Group,Mesh,OrthographicCamera,Vector3} from '../src/vendor/three.min.js';
import {lighting,paintOnlyLayer} from '../src/game/lacquer.js';
import {areas,inside} from '../src/game/land.js';
import {crossings} from '../src/game/ebb/delta.js';
import {gradePlan,gradeProfile} from '../src/game/ebb/graded-path.js';
import {springPaths} from '../src/game/ebb/spring-paths.js';
import {springFields} from '../src/game/ebb/spring-fields.js';
import {buildFieldGround} from '../src/game/ebb/spring-field-set.js';
import {fieldSurface,mountFieldArt} from '../src/game/ebb/spring-dyeworks.js';
import {gardenView} from '../src/game/ebb/garden-frame.js';
import {springFrame} from '../src/game/ebb/spring-season.js';
import {springLens} from '../src/game/ebb/spring-lens.js';

const {min,max,hypot,ceil,cos,sin}=Math;
const field=springFields.find(q=>q.id==='DyeFlat');
const routes=[field,...[springPaths(crossings).low,crossings.ThreadedLanterns,crossings.DewfallToPetals].map(way=>{
 const plan=gradePlan(way)??{points:way.points.map(([x,z])=>[x,z,0,way.width/2])};
 return {id:way.slug,points:plan.points,sample:(x,z)=>gradeProfile(plan,x,z)};
})];

// Reproduce the stage's triangle fan and small-face rejection. Read the
// finished meshes after baking, including indexed cloth and world matrices.
function batch(){
 const xyz=[],uv=[],color=[],a=new Vector3(),b=new Vector3(),c=new Vector3();
 return {facet(points,colour,up,lit=0,shade=1){
  a.fromArray(points[0]);
  for(let i=2;i<points.length;i++){
   let p=points[i-1],q=points[i];
   const n=b.fromArray(p).sub(a).cross(c.fromArray(q).sub(a));
   if(n.length()<1e-5)continue;
   if(up&&n.y<0)[p,q]=[q,p];
   xyz.push(...points[0],...p,...q);
   for(let j=0;j<3;j++){
    uv.push(lit?.36:.78,1-lit);
    color.push((colour>>16&255)*shade/255,(colour>>8&255)*shade/255,(colour&255)*shade/255,1);
   }
  }
 },bake(material){
  const g=new BufferGeometry();
  g.setAttribute('position',new BufferAttribute(new Float32Array(xyz),3));
  g.setAttribute('uv',new BufferAttribute(new Float32Array(uv),2));
  g.setAttribute('color',new BufferAttribute(new Float32Array(color),4));
  g.computeVertexNormals();
  return new Mesh(g,material);
 }};
}

function visitor(x,y,floor){
 return {spring:true,run:true,now:1,p:{x,y,floor,speed:0},tide:{arc:{}}};
}
function survey(){
 const root=new Group(),draw=mountFieldArt({root,batch,light:lighting({info:{}},true),field});
 const [x,z]=field.center,s=visitor(x,z,field.sample(x,z).floor);
 const f={mode:'play',quality:2,x,y:s.p.floor+.675,z,w:90,h:55,theta:0,phi:.54,center:{x,z,w:90,depth:60}};
 draw(s,f);draw(s,f);
 root.updateMatrixWorld(true);
 const works=root.getObjectByName('DyeWorks'),parts=[];
 assert.ok(works,'DyeFlat has no mounted art');
 works.traverse(mesh=>{
  if(!mesh.isMesh||!/^Dye.*(Yard|Silk)$/.test(mesh.name))return;
  const {index,attributes:{position}}=mesh.geometry;
  const v=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld));
  const point=i=>v[index?index.getX(i):i];
  const n=index?.count??v.length,faces=[];
  assert.ok(n>0&&n%3===0,mesh.name);
  for(let i=0;i<n;i+=3){
   const a=point(i),b=point(i+1),c=point(i+2);
   const ab=b.clone().sub(a),ac=c.clone().sub(a);
   const area=ab.clone().cross(ac).lengthSq();
   assert.ok(Number.isFinite(area)&&area>0,mesh.name+' invalid triangle '+i/3);
   faces.push({a,b,c,ab,ac});
  }
  parts.push({name:mesh.name,mesh,faces,left:min(...v.map(p=>p.x)),right:max(...v.map(p=>p.x)),south:max(...v.map(p=>p.z))});
 });
 for(const bank of ['Azurite','Cinnabar'])for(const kind of ['Yard','Silk']){
  const name='Dye'+bank+kind;
  assert.ok(parts.some(q=>q.name===name),'Missing '+name);
 }
 assert.ok(parts.some(q=>q.name==='DyeShoalsYard'));
 return parts;
}
const parts=survey();
const xyz=p=>p.toArray().map(v=>+v.toFixed(3));

test('each thrown vat has a continuous glaze, a separate meniscus and no emission',t=>{
 const key=p=>p.toArray().join(',');
 for(const [lot,steps] of [['Cinnabar',56],['Azurite',38]]){
  const {mesh}=parts.find(q=>q.name==='Dye'+lot+'Yard');
  const {position,uv,normal,color}=mesh.geometry.attributes;
  const clay=new Map(),bath=new Map(),p=new Vector3(),n=new Vector3(),c=new Vector3();
  let low=Infinity,high=-Infinity;
  for(let i=0;i<position.count;i++){
   assert.equal(uv.getY(i),1,'stage glow on '+lot+' vertex '+i);
   n.fromBufferAttribute(normal,i);c.fromBufferAttribute(color,i);
   assert.ok(Math.abs(n.lengthSq()-1)<1e-5&&Number.isFinite(c.lengthSq()));
   const rough=uv.getX(i);
   if(rough>=.6)continue;
   p.fromBufferAttribute(position,i);
   const id=key(p);
   if(rough<.49){
    assert.ok(n.y>.76,'dye faces down in '+lot);
    bath.set(id,p.clone());
    low=min(low,p.y);high=max(high,p.y);
    continue;
   }
   const old=clay.get(id);
   if(old){
    assert.ok(old.n.distanceToSquared(n)<1e-9,'hard edge across a thrown ring');
    assert.ok(old.c.distanceToSquared(c)<1e-9,'striped albedo on '+lot);
   }else clay.set(id,{p:p.clone(),n:n.clone(),c:c.clone()});
  }
  const waterline=[...bath.keys()].filter(id=>clay.has(id));
  assert.equal(waterline.length,steps,'the bath must meet every segment of the lip');
  assert.ok(high-low>.006&&high-low<.012);
  const centre=new Vector3();
  for(const id of waterline)centre.add(bath.get(id));
  centre.divideScalar(steps);
  let belly=0;
  for(const {p,n} of clay.values()){
   if(p.y<.45||p.y>.675)continue;
   const v=p.clone().sub(centre);v.y=0;
   assert.ok(v.normalize().dot(n)>.84,'inverted pot belly on '+lot);
   belly++;
  }
  assert.ok(belly>=steps*2);
  t.diagnostic(lot+' • '+clay.size+' continuous positions, '+waterline.length+' joined lip segments');
 }
});

test('the two east lookouts leave air between the red vat, paddle, cloth and poles',t=>{
 // Reproduce the 1600×900 eastV43 and eastV48 bearings. Compare spans
 // on shared scanlines: whole-object boxes overestimate the overlap of
 // leaning posts. Wind is at rest here and the peg line joins both posts.
 const yard=parts.find(q=>q.name==='DyeCinnabarYard');
 const cloth=parts.find(q=>q.name==='DyeCinnabarSilk');
 const {uv}=yard.mesh.geometry.attributes;
 for(const theta of [-.090197903,.014571377]){
  const phi=.031,h=16.123086,w=h*16/9,x=269.99-5.72*sin(theta),y=3.02,z=-77.1-5.72*cos(theta);
  const cam=new OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,100);
  cam.position.set(x+32*cos(phi)*sin(theta),y+32*sin(phi),z+32*cos(phi)*cos(theta));
  cam.lookAt(x,y,z);cam.updateMatrixWorld();springLens(cam,{x,y,z,w,h,vista:1});
  const near=[],far=[],pot=[],silk=[];
  function cover(rows,face){
   const p=[face.a,face.b,face.c].map(v=>v.clone().project(cam));
   for(let j=0;j<3;j++){
    let a=p[j],b=p[(j+1)%3];
    if(a.y>b.y)[a,b]=[b,a];
    if(a.y===b.y)continue;
    for(let row=max(0,ceil(450*(1-b.y)));row<=min(899,450*(1-a.y));row++){
     const u=(1-row/450-a.y)/(b.y-a.y);
     const at=800*(1+a.x+(b.x-a.x)*u),span=rows[row]??=[Infinity,-Infinity];
     span[0]=min(span[0],at);span[1]=max(span[1],at);
    }
   }
  }
  for(const face of cloth.faces)cover(silk,face);
  for(const [i,face] of yard.faces.entries()){
   const p=face.a,q=uv.getX(i*3);
   if(Math.abs(q-.642)<.001)cover(p.z>-71?near:far,face);
   else if(q<.59||(p.y>.33&&p.x<275.4&&p.z<=-72&&p.z>-73.35))cover(pot,face);
  }
  function gap(a,b){
   let samples=0,distance=Infinity;
   for(let i=0;i<900;i++)if(a[i]&&b[i]){
    samples++;distance=min(distance,b[i][0]-a[i][1]);
   }
   assert.ok(samples>100,'missing or undersized silhouette');
   assert.ok(distance>35,'only '+distance.toFixed(2)+' px between silhouettes');
   return distance.toFixed(1);
  }
  assert.ok(near.findIndex(r=>r)>400,'pole competes with the treetops');
  t.diagnostic('East '+theta+' • pole gap '+gap(far,near)+' px, vat to far/near post and silk '+
    [gap(pot,far),gap(pot,near),gap(pot,silk)].join('/')+' px');
 }
});

test('wind cannot carry the indigo hem through its tall pole',t=>{
 const yard=parts.find(q=>q.name==='DyeAzuriteYard').mesh.geometry.attributes;
 const silk=parts.find(q=>q.name==='DyeAzuriteSilk').mesh.geometry.attributes;
 // The slanted plane between the two meshes remains clear even when all
 // three wind components simultaneously attain their maximum amplitudes.
 const project=(p,i)=>p.getX(i)+.12*p.getY(i)+.8*p.getZ(i);
 const gust=.251+.12*.301+.8*.179;
 let post=Infinity,hem=-Infinity;
 for(let i=0;i<yard.position.count;i++){
  const x=yard.position.getX(i);
  if(x>252&&x<253.7&&Math.abs(yard.uv.getX(i)-.642)<.001)post=min(post,project(yard.position,i));
 }
 for(let i=0;i<silk.position.count;i++){
  if(silk.stitch.getW(i)!==0)continue;
  const v=silk.stitch.getY(i);
  hem=max(hem,project(silk.position,i)+v*sin(v*1.571)*gust);
 }
 const clearance=(post-hem)/hypot(1,.12,.8);
 assert.ok(Number.isFinite(clearance)&&clearance>.02);
 t.diagnostic('Minimum separating plane clearance '+clearance.toFixed(3)+' m');
});

test('dye vats, frames and hanging cloth leave the flat, both mouths and adjoining paths clear',t=>{
 const conflicts=new Map(),p=new Vector3();
 let samples=0;
 function check(name,id,floor){
  const height=p.y-floor;
  if(height>.05&&height<1.8&&!conflicts.has(name+' / '+id)){
   conflicts.set(name+' / '+id,{point:xyz(p),floor});
  }
 }
 // Subdivide long beams as well as sampling corners. A girder with two
 // dry ends can still pass through the middle of a narrow entrance.
 for(const {name,faces} of parts)for(const {a,b,c,ab,ac} of faces){
  const n=max(2,ceil(max(ab.length(),ac.length(),b.distanceTo(c))/.4));
  for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){
   p.copy(a).addScaledVector(ab,i/n).addScaledVector(ac,j/n);
   samples++;
   for(const route of routes){
    const q=route.sample(p.x,p.z);
    if(q.edge>=0)check(name,route.id,q.floor);
   }
   for(const id of ['Mayfly','Dewfall'])if(inside(areas[id],{x:p.x,y:p.z}))check(name,id,0);
  }
 }
 t.diagnostic(parts.map(q=>q.name+' '+q.faces.length).join(', ')+' triangles, '+samples+' clearance samples');
 assert.ok(samples>0);
 assert.deepEqual([...conflicts],[]);
});

// Follow the exploration lens with the touch or desktop margin. Project
// the body before unprojecting its near-plane point: a mixed lens does
// not aim every ray through the centre of the camera.
function cameraAt(s,ratio){
 const p=s.p,portrait=ratio<.928;
 const v=gardenView(s,ratio,{x:p.x,z:p.y-6,w:portrait?21:37,phi:portrait?.724:.584,theta:0});
 const f={...v,mode:'play',portrait,h:v.w/ratio,y:p.floor+.675,z:v.z+(portrait?1.853:-.381)};
 f.center={x:f.x,z:f.z,w:f.w,depth:f.h*.66/sin(f.phi)};
 springFrame(s,f,ratio);
 const {x,y,z,w,h,phi,theta}=f;
 const cam=new OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,100);
 cam.position.set(x+32*cos(phi)*sin(theta),y+32*sin(phi),z+32*cos(phi)*cos(theta));
 cam.lookAt(x,y,z);cam.updateMatrixWorld();
 springLens(cam,f);
 return {cam,theta};
}
function blocker(cam,body){
 const near=body.clone().project(cam);
 assert.ok(max(Math.abs(near.x),Math.abs(near.y),Math.abs(near.z))<1,'Body outside view at '+xyz(body));
 near.z=-1;near.unproject(cam);
 const ray=near.clone().sub(body),cross=new Vector3(),delta=new Vector3();
 let first=1,hit;
 for(const {name,faces,left,right,south} of parts){
  if(min(body.x,near.x)>right||max(body.x,near.x)<left||min(body.z,near.z)>south)continue;
  for(const {a,ab,ac} of faces){
   cross.crossVectors(ray,ac);
   const det=ab.dot(cross);
   if(Math.abs(det)<1e-9)continue;
   delta.subVectors(body,a);
   const u=delta.dot(cross)/det;
   if(u<0||u>1)continue;
   cross.crossVectors(delta,ab);
   const v=ray.dot(cross)/det;
   if(v<0||u+v>1)continue;
   const t=ac.dot(cross)/det;
   if(t>1e-6&&t<first){first=t;hit={name,point:xyz(body.clone().addScaledVector(ray,t))};}
  }
 }
 return hit;
}

test('feet and torso stay in view across the open flat and along the neighbouring routes',t=>{
 const blocked=new Map();
 for(const route of routes){
  let rays=0,hits=0;
  function probe(x,z){
   const {edge,floor}=route.sample(x,z);
   if(edge<.377)return;
   const s=visitor(x,z,floor);
   for(const ratio of [16/9,390/844]){
    const {cam,theta}=cameraAt(s,ratio);
    for(const height of [.06,.85]){
     const body=new Vector3(x,floor+height,z),hit=blocker(cam,body);
     rays++;
     if(!hit)continue;
     hits++;
     const key=[route.id,hit.name,ratio>1?'wide':'portrait',height].join(' / ');
     if(!blocked.has(key))blocked.set(key,{body:xyz(body),theta,obstacle:hit.point});
    }
   }
  }
  const rows=route.points;
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i],dx=b[0]-a[0],dz=b[1]-a[1],d=hypot(dx,dz),steps=ceil(d/.4);
   for(let j=0;j<=steps;j++)for(const side of [-1,0,1]){
    const u=j/steps,r=side*(a[3]+u*(b[3]-a[3])-.4);
    probe(a[0]+u*dx-r*dz/d,a[1]+u*dz+r*dx/d);
   }
  }
  // Wide sections are free-running space, not a corridor around the survey.
  if(route===field){
   const [l,r,n,s]=field.bounds;
   for(let x=l;x<=r;x+=.6)for(let z=n;z<=s;z+=.6)probe(x,z);
  }
  t.diagnostic(route.id+' '+(rays-hits)+'/'+rays+' unobstructed rays');
  assert.ok(rays>0);
 }
 assert.deepEqual([...blocked],[]);
});

test('the salt seam follows the surveyed bed and does not recolour other terrain',()=>{
 const light=lighting({info:{}},true),yard=light.material(),original=yard.fragmentShader;
 const other=springFields.find(q=>q.id!=='DyeFlat');
 assert.equal(fieldSurface(yard,other),yard);
 const surface=fieldSurface(light.material(),field);
 assert.equal(surface.uniforms.printGain.value,0);
 assert.equal(yard.uniforms.printGain.value,1);
 assert.equal(yard.fragmentShader,original);
 assert.equal(yard.uniforms.dyeBars,undefined);
 const shader={fragmentShader:fieldSurface(surface,field).fragmentShader};
 surface.onBeforeCompile(shader);
 assert.equal((shader.fragmentShader.match(/vec3 dyeShade\(/g)||[]).length,1);
 assert.match(shader.fragmentShader,/groundDye=dyeShade\(/);
 assert.match(shader.fragmentShader,/dyeShoal\(groundDye/);
 assert.equal(surface.uniforms.dyeBars.value.length,3);
 const offset=Number(shader.fragmentShader.match(/float bedY=world.y\+([\d.]+)/)[1]);
 const b=batch();
 buildFieldGround(b,field);
 const pos=b.bake(surface).geometry.attributes.position;
 let seen=0;
 for(let i=0;i<pos.count;i++){
  const q=field.sample(pos.getX(i),pos.getZ(i));
  if(q.edge<.8||q.floor>-.33||q.floor<-.39)continue;
  assert.ok(Math.abs(pos.getY(i)+offset-q.floor)<.0001,'shader wet edge differs from foot survey');
  seen++;
 }
 assert.ok(seen>60);
});

test('atlas sees all three banks in a paused fight, closing it restores range culling and reuses geometry',()=>{
 const root=new Group(),light=lighting({info:{}},true);
 let prepared=0;
 const draw=mountFieldArt({root,batch(){prepared++;return batch();},light,field});
 const far=visitor(195,-146.8,4.6),near=visitor(258,-74.3,-.46);
 const count=()=>{let n=0;root.traverseVisible(o=>{if(o.isMesh)n++;});return n;};
 draw(far,{});draw({...far,spring:false},{atlas:true});draw(near,{frontGarden:true});
 assert.equal(prepared,0);
 draw({...far,fight:{}},{atlas:true});
 assert.equal(count(),5);
 const silk=root.getObjectByName('DyeAzuriteSilk'),cloth=silk.geometry;
 assert.equal(silk.material.uniforms.wind.value,0);
 assert.ok(silk.layers.isEnabled(paintOnlyLayer)&&!silk.layers.isEnabled(0));
 assert.equal(silk.material.depthWrite,true);
 assert.equal(silk.material.transparent,true);
 draw(far,{});
 assert.equal(count(),0);
 draw(near,{});
 assert.equal(count(),5);
 assert.equal(silk.material.uniforms.wind.value,near.now);
 draw({...near,now:11},{reduced:true});
 assert.equal(silk.material.uniforms.wind.value,0);
 assert.equal(root.getObjectByName('DyeAzuriteSilk').geometry,cloth);
 assert.equal(prepared,3);
 draw({...near,spring:false},{atlas:true});
 assert.equal(count(),0);
});

test('inspection clears the same ray through silk and wood across the orthographic-to-perspective move',()=>{
 const root=new Group(),draw=mountFieldArt({root,batch,light:lighting({info:{}},true),field});
 const s=visitor(274.125,-78.521,field.sample(274.125,-78.521).floor);
 const body=new Vector3(s.p.x,s.p.floor+.71,s.p.y);
 for(const ratio of [16/9,390/844])for(const vista of [0,.328,.65,1]){
  const phi=.61-.55*vista,theta=ratio>1?-.0482:.1572;
  const h=ratio>1?15.34:18.25,w=h*ratio;
  const x=s.p.x-5.72*sin(theta),y=s.p.floor+1.76,z=s.p.y-5.72*cos(theta);
  const f={x,y,z,h,w,theta,phi,vista};
  draw(s,f);
  const cam=new OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
  cam.position.set(x+32*cos(phi)*sin(theta),y+32*sin(phi),z+32*cos(phi)*cos(theta));
  cam.lookAt(x,y,z);cam.updateMatrixWorld();springLens(cam,f);
  const projected=body.clone().project(cam);
  projected.z=-1;
  const expected=projected.unproject(cam).sub(body).normalize();
  for(const name of ['DyeCinnabarYard','DyeCinnabarSilk']){
   const material=root.getObjectByName(name).material;
   assert.match(material.fragmentShader,/clearance\((world|at)\)/);
   assert.ok(material.uniforms.dyeRay.value.distanceTo(expected)<1e-10);
   assert.deepEqual(material.uniforms.dyeFocus.value,body);
  }
 }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import * as T from '../src/vendor/three.min.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {springFieldAt} from '../src/game/ebb/spring-fields.js';
import {springLens} from '../src/game/ebb/spring-lens.js';
import {callSpring,watchSeason,springFrame,springSight} from '../src/game/ebb/spring-season.js';
import {springSurge} from '../src/game/ebb/spring-surge.js';

const {sin,cos,PI,hypot,abs,max,min}=Math;
const preview=Object.freeze({spring:true,run:false});
const names=['Water','Curl','Mist','Spray'].map(key=>'SpringSurge'+key);
const beats=[[1.5,16],[2.5,40],[4,90],[5.8,186]];
function frame(age=1.5,radius=16,quality=2,extra={}){
 const x=227.51,z=-91.2,ground=1.31;
 return {x,z,y:ground+1.15,w:80/3,h:15,phi:PI/18,theta:-.47,vista:1,quality,
  sunrise:{x,z,ground,age,radius,strength:.91},...extra};
}
function stage(t){
 const scene=new T.Scene(),draw=springSurge(scene);
 t.after(()=>draw.dispose());
 function show(f,s=preview){
  draw(s,s.now??f.sunrise?.age??0,f);
  scene.updateMatrixWorld();
  const meshes=[];
  scene.traverseVisible(m=>{if(m.isMesh && m.geometry.drawRange.count)meshes.push(m);});
  return meshes;
 }
 return {scene,draw,show};
}

// A pool may contain positions from a larger preceding frame. Measure
// only the vertices addressed by this draw, including the seam.
function extent(g){
 const {start,count}=g.drawRange;
 assert.ok(count>0 && count%3===0 && start+count<=g.index.count);
 let n=0;
 for(let i=start;i<start+count;i++)n=max(n,g.index.array[i]+1);
 assert.ok(n<=g.attributes.position.count);
 return n;
}
function snapshot(meshes){
 return meshes.map(m=>{
  const g=m.geometry,n=extent(g);
  const attrs=Object.fromEntries(Object.entries(g.attributes).map(([key,a])=>[key,a.array.slice(0,n*a.itemSize)]));
  assert.ok(Object.values(attrs).every(a=>a.every(Number.isFinite)),m.name+' has invalid vertex data');
  return {name:m.name,count:g.drawRange.count,attrs};
 });
}

test('Spring preview keeps four depth-tested single passes and bounded geometry through quality changes',t=>{
 const {show,scene}=stage(t);
 const first=show(frame());
 const root=scene.getObjectByName('SpringSurge');
 assert.ok(root?.isGroup);
 assert.deepEqual(first.map(m=>m.name).sort(),[...names].sort());
 const resources=first.map(m=>{
  const g=m.geometry,a=g.attributes.position;
  assert.equal(m.parent,root);
  assert.equal(m.layers.mask,1<<paintOnlyLayer);
  assert.equal(m.castShadow,false);
  assert.equal(m.material.side,T.DoubleSide);
  assert.ok(m.material.forceSinglePass && m.material.transparent);
  assert.ok(m.material.depthTest && !m.material.depthWrite);
  assert.equal(a.usage,T.DynamicDrawUsage);
  return {g,mat:m.material,a,xyz:a.array,version:a.version,index:g.index,values:g.index.array.slice()};
 });
 const before=snapshot(first),faces=[],droplets=[];
 for(const quality of [0,1,2]){
  const stack=show(frame(4,90,quality));
  assert.equal(stack.length,4);
  const n=stack.reduce((sum,m)=>sum+m.geometry.drawRange.count/3,0);
  assert.ok(n>=10000 && n<=40000,'quality '+quality+' faces '+n);
  const spray=stack.find(m=>m.name==='SpringSurgeSpray').geometry;
  const drops=extent(spray)/8;
  assert.ok(Number.isInteger(drops) && drops>0 && drops<=[36,60,90][quality],
   'Q'+quality+' emitted '+drops+' droplets');
  droplets.push(drops);
  faces.push(n);
  const current=snapshot(stack);
  if(quality===2)for(const [i,m] of stack.entries()){
   const {a,version}=resources[i];
   assert.ok(a.version>version && !isDeepStrictEqual(current[i].attrs.position,before[i].attrs.position),m.name+' stayed static');
  }
 }
 t.diagnostic('Surge triangles by quality '+faces.join(' / ')+', droplets '+droplets.join(' / '));
 assert.ok(faces[0]<faces[1] && faces[1]<faces[2],String(faces));
 assert.ok(droplets[0]<droplets[1] && droplets[1]<droplets[2],String(droplets));
 const again=show(frame());
 assert.ok(isDeepStrictEqual(snapshot(again),before),'replay depends on intervening frames');
 for(const [i,m] of again.entries()){
  const {g,mat,a,xyz,index,values}=resources[i];
  assert.ok(m===first[i] && m.geometry===g && m.material===mat);
  assert.ok(g.attributes.position===a && a.array===xyz && g.index===index);
  assert.ok(isDeepStrictEqual(index.array,values),'index rewrite on '+m.name);
 }
});

// Sections start at the submerged apron. Point 2 follows the common
// waterline. The remaining vertices climb and then curl back on themselves.
function sections(show,f){
 const water=show(f).find(m=>m.name==='SpringSurgeWater');
 const {x,z,ground}=f.sunrise;
 assert.deepEqual(water.parent.position.toArray(),[x,ground,z]);
 const g=water.geometry,n=extent(g),rows=[];
 assert.equal(n%15,0);
 const radial=v=>hypot(v.x,v.z);
 for(let i=0;i<n;i+=15){
  const path=Array.from({length:13},(_,j)=>new T.Vector3().fromBufferAttribute(g.attributes.position,i+2+j));
  const foot=path[0],top=path.reduce((a,b)=>a.y>b.y?a:b);
  const r=radial(foot),height=top.y-foot.y,rs=path.map(radial);
  const facing=(foot.x*sin(f.theta)+foot.z*cos(f.theta))/r;
  const low=min(...rs),high=max(...rs),tip=path.at(-1);
  const turn=max(top.y-tip.y,high-max(r,rs.at(-1)),min(r,rs.at(-1))-low);
  const opacity=g.attributes.flow.getW(i+2+path.indexOf(top));
  rows.push({foot,top,height,r,facing,width:high-low,turn,opacity});
 }
 return rows;
}
const peak=rows=>max(...rows.map(q=>q.height));

test('The surge rises locally before launch and holds the shared waterline through the valley',t=>{
 const {show}=stage(t);
 const early=sections(show,frame(.38,0));
 assert.ok(peak(early)-min(...early.map(q=>q.height))>.01 && max(...early.map(q=>q.r))<5);
 for(const quality of [0,2])for(const [age,r] of beats){
  const rows=sections(show,frame(age,r,quality));
  assert.ok(rows.every(q=>abs(q.r-r)<=min(.03*r,.8)+.001),'detached waterline at '+r);
  const far=rows.filter(q=>q.facing<0),high=peak(far);
  assert.ok(high>1 && high<35,'peak '+high);
  assert.ok(far.filter(q=>q.height<high*.38).length>far.length*.1,'no gaps at '+r);
  const tall=far.filter(q=>q.height>high*.48);
  assert.ok(tall.length>far.length*.05,'only isolated spikes at '+r);
  const rolled=tall.filter(q=>q.width>q.height*.06 && q.turn>q.height*.025);
  assert.ok(rolled.length>tall.length*.35,'flat or conical crest at '+r);
 }
});

// Match theatre's initial camera placement before the spring projection.
function view(f){
 const {x,y,z,w,h,phi,theta}=f;
 const camera=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
 camera.position.set(x+32*sin(theta)*cos(phi),y+32*sin(phi),z+32*cos(theta)*cos(phi));
 camera.lookAt(x,y,z);
 camera.updateMatrixWorld();
 springLens(camera,f);
 return camera;
}
const onScreen=v=>abs(v.x)<1 && abs(v.y)<1 && abs(v.z)<1;
function crestProfile(show,f,camera){
 const rows=sections(show,f),profile=[];
 const {x,ground,z}=f.sunrise,origin=new T.Vector3(x,ground,z);
 const project=v=>v.clone().add(origin).project(camera);
 for(const [i,{foot,top,facing,opacity}] of rows.entries()){
  if(facing>=0 || opacity<.35)continue;
  const a=project(foot),b=project(top);
  if(onScreen(a) && onScreen(b))profile.push({i,x:b.x*.5,y:b.y*.5,height:(b.y-a.y)*.5});
 }
 return profile;
}
const projected=(show,f)=>peak(crestProfile(show,f,view(f)));

test('A low 42 degree vista retains a distant crest and a clear near side across camera bearings',t=>{
 const {show}=stage(t);
 for(const theta of [-.47,PI-.47]){
  const rows=sections(show,frame(1.5,16,2,{theta}));
  const near=peak(rows.filter(q=>q.facing>.8)),far=peak(rows.filter(q=>q.facing<-.8));
  assert.ok(near<far*.6,'camera-side peak '+near+' vs '+far);
 }
 for(const quality of [0,2]){
  const heights=beats.map(([age,r])=>projected(show,frame(age,r,quality)));
  t.diagnostic('Quality '+quality+' fixed-strength projected crests at 16, 40, 90, 186 m '+heights.map(h=>(100*h).toFixed(1)+'%').join(' / '));
  assert.ok(heights.every(h=>h>.01 && h<.65),String(heights));
  assert.ok(heights.at(-1)<heights[0],String(heights));
 }
 const portrait=frame(4,90,2,{h:26,w:26*9/19});
 assert.ok(projected(show,portrait)>.01,'portrait lost the far bank');
});

// Measure the visible span of neighbouring high crests in screen units.
// A valley, offscreen interval or broken lip must interrupt the run.
function flatSpan(profile,high){
 let widest=0;
 for(let i=0;i<profile.length;i++){
  let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
  for(let j=i;j<profile.length;j++){
   const q=profile[j];
   if(q.i!==profile[i].i+j-i || q.height<high*.62)break;
   bottom=min(bottom,q.y);top=max(top,q.y);
   if(top-bottom>high*.04)break;
   left=min(left,q.x);right=max(right,q.x);
   if(j-i>=3)widest=max(widest,right-left);
  }
 }
 return widest;
}

// Measure whole eight-vertex droplets before scene occlusion. The median
// leaves room for a few long streamers above the main spray.
function medianDrop(mesh,camera,ratio){
 const g=mesh.geometry,{position,flow}=g.attributes,n=extent(g),sizes=[];
 assert.equal(n%8,0);
 for(let i=0;i<n;i+=8){
  let opacity=0;
  for(let j=i;j<i+8;j++)opacity=max(opacity,flow.getW(j));
  if(opacity<.32)continue;
  const corners=Array.from({length:8},(_,j)=>new T.Vector3().fromBufferAttribute(position,i+j)
   .applyMatrix4(mesh.matrixWorld).project(camera));
  if(!corners.every(onScreen))continue;
  const xs=corners.map(v=>v.x),ys=corners.map(v=>v.y);
  sizes.push(.5*hypot(ratio*(max(...xs)-min(...xs)),max(...ys)-min(...ys)));
 }
 sizes.sort((a,b)=>a-b);
 return {count:sizes.length,drop:sizes[Math.floor((sizes.length-1)/2)]??0};
}

test('Ferry view keeps broken wave tops and compact spray at the three recorded distances',t=>{
 const visit=visitGarden(214,{},{spring:true}),{s}=visit,{scene,show}=stage(t);
 const advance=n=>{for(let i=0;i<n;i++)visit.step({});};
 advance(40);
 assert.equal(visit.press('springSight'),true);
 let previous=0;
 const samples=[];
 for(const tick of [148,280,460]){
  advance(tick-previous);previous=tick;
  const report=[];
  for(const quality of [0,1,2]){
   const f=frame(0,0,quality,{mode:'play',x:s.p.x,z:s.p.y,y:1.15+(s.p.floor||0)});
   springFrame(s,f,16/9);
   const camera=view(f),profile=crestProfile(next=>show(next,s),f,camera);
   const high=peak(profile),flat=flatSpan(profile,high);
   const spray=scene.getObjectByName('SpringSurgeSpray');
   const {drop,count}=medianDrop(spray,camera,f.w/f.h);
   samples.push({tick,quality,flat,high,drop,count});
   const tall=profile.filter(q=>q.height>high*.48);
   assert.ok(high>.015 && tall.length>max(2,profile.length*.05),'lost crests at '+tick+' Q'+quality);
   assert.ok(profile.some(q=>q.height<high*.38),'lost valley at '+tick+' Q'+quality);
   report.push((100*flat).toFixed(1)+'%/'+(count?(100*drop).toFixed(1)+'%':'–'));
  }
  t.diagnostic('Tick '+tick+' flat width/median spray diagonal Q0–2 '+report.join(', '));
 }
 // A quiet interval can contain no spray. Each tier still needs enough
 // complete droplets to measure across the three views.
 for(const quality of [0,1,2]){
  const visible=samples.filter(q=>q.quality===quality).reduce((n,q)=>n+q.count,0);
  assert.ok(visible>=5,'too little spray to measure Q'+quality);
 }
 for(const {tick,quality,flat,high,drop} of samples){
  // A low swell can run wider. Preserve the narrow cap for tall crests
  // and keep each shallow shelf's bounding area below 1% of the picture.
  const shallow=high<.1 && flat<.13 && flat*high<.01;
  assert.ok(flat<.065 || shallow,'broad flat crest at '+tick+' Q'+quality);
  if(tick===148)assert.ok(drop>0 && drop<.035,'oversized near spray Q'+quality);
 }
});

// Recreate the recorded casts at the plateau, east bend and original dock.
// The player stands still for 72 ticks before opening the view.
function bankPulse(x,z){
 const visit=visitGarden(214,{},{spring:true}),{s}=visit;
 if(x!=null){
  const {field,floor}=springFieldAt(x,z);
  s.id=s.tide.arc.chapter=field.street;
  Object.assign(s.p,{x,y:z,floor});
 }
 for(let i=0;i<72;i++)visit.step({});
 assert.equal(visit.press('springSight'),true);
 const start=s.now;
 function at(tick,quality=2,ratio=16/9){
  s.now=start+tick/120;
  watchSeason(s);
  const f=frame(0,0,quality,{mode:'play',x:s.p.x,z:s.p.y,y:s.p.floor+1.15});
  springFrame(s,f,ratio);
  return f;
 }
 return {s,at};
}

// Measure secondary sheets, haze and airborne droplets from the water,
// not from the traveller's feet several metres above the valley.
function overlayRise(mesh,camera,waterY,treeX){
 const g=mesh.geometry,n=extent(g),{position,flow}=g.attributes;
 const top=new T.Vector3(),base=new T.Vector3();
 let tip=1,gap=0;
 for(let i=0;i<n;i++){
  if(flow.getW(i)<.32)continue;
  top.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);
  base.copy(top).setY(waterY).project(camera);
  top.project(camera);
  if(!onScreen(top))continue;
  tip=min(tip,(1-top.y)*.5);
  if(abs(top.x*.5-treeX)<.065)gap=max(gap,(top.y-base.y)*.5);
 }
 return {tip,gap};
}

// Conservative openings surveyed on the 1600 x 900 views. Each triple
// is left, right and the top edge of the foreground grass, rock or roof.
const sightlines=[
 {name:'north',point:[195,-146.8],windows:[[70,300,500],[740,875,520],[1410,1560,466]]},
 {name:'shore',point:[270,-77.1],windows:[[975,1030,478],[1275,1540,481]]},
 {name:'dock',point:[],windows:[[605,760,471],[1150,1300,452]]}
];

// Estimate the projected water surface in each opening. A single needle
// or a tall wave hidden behind the slope contributes almost no area.
function exposedFront(profile,windows){
 const line=profile.map(q=>({x:(.5+q.x)*1600,y:(.5-q.y)*900,h:q.height*900})).sort((a,b)=>a.x-b.x);
 const area=windows.map(()=>0);
 let full=0;
 for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i];
  if(b.x-a.x>64)continue;
  const top=(a.y+b.y)*.5,h=(a.h+b.h)*.5;
  full+=(b.x-a.x)*h;
  for(const [j,[left,right,sill]] of windows.entries()){
   const span=max(0,min(right,b.x)-max(left,a.x));
   area[j]+=span*max(0,min(h,sill-top));
  }
 }
 return {tip:min(...line.map(q=>q.y)),area,cover:full/(1600*900)};
}

test('The sweep shows above the foreground as the two northern shoulders trade height',t=>{
 const {show}=stage(t);
 for(const {name,point,windows} of sightlines)for(const quality of [0,1,2]){
  const {s,at}=bankPulse(...point),north=name==='north';
  const readings=[];
  for(const tick of [276,300,324,336]){
   const f=at(tick,quality),camera=view(f),tag=name+' '+tick+' Q'+quality;
   const profile=crestProfile(next=>show(next,s),f,camera);
   const {tip,area,cover}=exposedFront(profile,windows);
   const treeX=new T.Vector3(249.5,10.8,-166.5).project(camera).x*.5;
   const root=profile.filter(q=>abs(q.x-treeX)<.065);
   assert.ok(root.length && peak(root)<.027,'water obscures tree '+tag);
   assert.ok(cover<.1 && area.reduce((a,b)=>a+b,0)>6000,'exposed area '+area+' '+tag);
   if(quality===2 && (tick===276 || tick===324)){
    t.diagnostic(tag+' crest y '+tip.toFixed(0)+', exposed px² '+area.map(Math.round).join(' / '));
   }
   if(!north){
    assert.ok(tip>380 && tip<450,'low bank crest y '+tip+' '+tag);
    continue;
   }
   // The dark branches hide the centre-left. Look for an unbroken patch
   // of water both on their left and in the narrow gap next to the grass.
   assert.ok(area[0]>3200 && area[1]>1300,'wave behind the grass '+area+' '+tag);
   assert.ok(tip>410 && tip<466,'northern crest y '+tip+' '+tag);
   if(tick===324)assert.ok(tip>=435 && tip<=462,'crest missed the slope opening '+tag);
   const shoulder=sign=>min(...profile.filter(q=>sign*(q.x-treeX)>.065).map(q=>(.5-q.y)*900));
   const left=shoulder(-1),right=shoulder(1);
   assert.ok(max(left,right)<490,'missing shoulder '+tag);
   const base=root.reduce((sum,q)=>sum+(.5-q.y+q.height)*900,0)/root.length;
   readings.push({left,right,base});
  }
  if(!north)continue;
  const first=readings[0],last=readings.at(-1),waterline=readings.map(q=>q.base);
  assert.ok(first.left+8<first.right && last.right+4<last.left,'both shoulders moved together Q'+quality);
  assert.ok(max(...waterline)-min(...waterline)<14 && min(...waterline)>510,'moving waterline '+waterline);
 }
});

test('Field views reveal the wave over the slope and keep the tree clear in both orientations',t=>{
 const {scene,show}=stage(t);
 for(const {name,point,windows} of sightlines){
  const {s,at}=bankPulse(...point);
  for(const ratio of [16/9,430/932])for(const quality of [0,1,2]){
   const f=at(324,quality,ratio),camera=view(f);
   assert.ok(abs(f.sunrise.pulseRadius-49)<.1);
   const profile=crestProfile(next=>show(next,s),f,camera);
   const tag=name+' '+(ratio>1?'wide':'tall')+' Q'+quality;
   assert.ok(profile.length>=6,'missing front '+tag);
   const high=peak(profile);
   const tree=new T.Vector3(249.5,10.8,-166.5).project(camera);
   assert.ok(onScreen(tree),'elder out of frame '+tag);
   const water=scene.getObjectByName('SpringSurgeWater');
   const waterY=water.parent.position.y+water.geometry.attributes.position.getY(2);
   assert.ok(waterY<=(name==='north'?3:1),'waterline suspended above the valley '+waterY+' '+tag);
   const treeX=tree.x*.5,root=profile.filter(q=>abs(q.x-treeX)<.065);
   const layers=names.slice(1).map(name=>overlayRise(scene.getObjectByName(name),camera,waterY,treeX));
   const gap=max(peak(root),...layers.map(q=>q.gap));
   const {tip,cover}=exposedFront(profile,windows);
   if(quality===2)t.diagnostic(tag+' highest y '+tip.toFixed(0)+'/900, water area '+
    (100*cover).toFixed(1)+'%, tree rise '+(100*gap).toFixed(1)+'%');
   assert.ok(high>.01 && cover<.1,'water coverage '+cover+' '+tag);
   assert.ok(min(tip/900,...layers.map(q=>q.tip))>.4,'water obscures the skyline '+tag);
   assert.ok(gap<min(.025,high*.65),'water across the elder '+gap+' '+tag);
  }
  const late=sections(next=>show(next,s),at(456));
  assert.ok(late.every(q=>abs(q.foot.y+s.p.floor)<1),'wave still suspended at '+name);
 }
});

test('The two shoulders in the east view break in sequence',t=>{
 const {show}=stage(t),{s,at}=bankPulse(270,-77.1);
 const right=[],left=[];
 for(let tick=228;tick<=468;tick+=24){
  const rows=sections(next=>show(next,s),at(tick));
  // Compare broad, fixed world sectors. A pan, zoom or common rise in
  // water level must not count as a second crest overtaking the first.
  const shoulder=a=>max(0,peak(rows.filter(q=>q.opacity>.3 &&
   q.foot.x*cos(a)+q.foot.z*sin(a)>q.r*cos(.18))));
  right.push(shoulder(-1.08));
  left.push(shoulder(-2.06));
 }
 const first=right.indexOf(max(...right)),last=left.indexOf(max(...left));
 t.diagnostic('East shoulder peak times '+(1.9+.2*first).toFixed(1)+' / '+(1.9+.2*last).toFixed(1)+' s');
 assert.ok(last-first>=2,'the two shoulders rose together');
 assert.ok(right[first]>right[last]*1.12 && left[last]>left[first]*1.12,'no distinct rise and fall');
});

test('The spray, mist and both films share the near opening and track a moving traveller',t=>{
 const {show}=stage(t);
 for(const theta of [.16,PI-.16])for(const quality of [0,2]){
  const f=frame(1.26,12,quality,{theta}),q=f.sunrise;
  const p={x:q.x+.59,y:q.z-1.21,z:.33,floor:q.ground+.27};
  const layers=show(f,{...preview,p});
  for(const m of layers){
   const {traveller,opacity}=m.material.uniforms;
   const centre=traveller.value.clone().add(m.parent.position);
   assert.ok(abs(centre.x-p.x)<1e-6 && abs(centre.z-p.y)<1e-6);
   assert.ok(centre.y>p.floor+p.z+.5 && centre.y<p.floor+p.z+1.5);
   assert.equal(opacity.value,q.strength);
   const {position:v,flow}=m.geometry.attributes,n=extent(m.geometry);
   let near=0,far=0;
   for(let i=0;i<n;i++){
    const x=v.getX(i),z=v.getZ(i),side=(x*sin(theta)+z*cos(theta))/hypot(x,z);
    if(side>.94)near=max(near,flow.getW(i));
    if(side<-.7)far=max(far,flow.getW(i));
   }
   assert.ok(near<.15 && far>.15,m.name+' near '+near+' far '+far);
  }
 }
});

test('The visit, first clear and replay follow the pulse clock even when the valley stays lit',t=>{
 const {show}=stage(t),visit=visitGarden(214,{},{spring:true}),{s}=visit;
 const live=f=>show(f,s);
 const step=(dt,ratio=16/9)=>{
  s.now+=dt;
  watchSeason(s);
  const f=frame(0,0,2,{mode:'play',x:s.p.x,z:s.p.y,y:1.15+(s.p.floor||0)});
  springFrame(s,f,ratio);
  assert.deepEqual(f.sunrise,springSight(s).sunrise);
  return f;
 };
 const ledger=structuredClone(s.tide.ledger),cleared=[...s.tide.arc.cleared];
 assert.equal(visit.press('springSight'),true);
 const start=step(.38);
 assert.equal(start.sunrise.pulseRadius,0);
 assert.ok(peak(sections(live,start))>0);
 const early=step(1.12);
 assert.ok(early.sunrise.strength>0 && early.sunrise.radius===early.sunrise.pulseRadius);
 assert.ok(projected(live,early)>.04);
 assert.equal(live(step(7)).length,0);
 assert.deepEqual(s.tide.ledger,ledger);
 assert.deepEqual(s.tide.arc.cleared,cleared);

 // Feed the existing two-part rootReady condition, then close the letter.
 s.tide.ledger.undertowAurora='won';
 s.tide.arc.cleared.push('undertowAurora');
 s.panel={type:'talk'};
 assert.equal(live(step(.01)).length,0);
 s.panel=null;
 step(0);
 const first=step(1.5);
 assert.ok(springSight(s).home);
 assert.equal(first.sunrise.radius,first.sunrise.pulseRadius);
 assert.ok(projected(live,first)>.04);
 assert.equal(live(step(7)).length,0);
 assert.equal(callSpring(s),true);
 const again=step(.38);
 assert.equal(again.sunrise.radius,186);
 assert.equal(again.sunrise.pulseRadius,0);
 assert.ok(sections(live,again).every(q=>q.r<5),'the replay opened at the horizon');
 const replay=step(1.12,9/19);
 assert.equal(replay.sunrise.radius,186);
 assert.ok(abs(replay.sunrise.pulseRadius-first.sunrise.radius)<1e-6);
 assert.ok(sections(live,replay).every(q=>abs(q.r-replay.sunrise.pulseRadius)<.8));
 assert.ok(projected(live,replay)>.015);
 assert.equal(callSpring(s),true);
 assert.equal(live(step(.8)).length,0);
 assert.equal(springSight(s).bloom,1);
});

test('A held pulse keeps its uploaded vertices while the fade and traveller can move',t=>{
 const {show}=stage(t),f=frame(1.23,11.4);
 const layers=show(f),versions=()=>layers.flatMap(m=>Object.values(m.geometry.attributes).map(a=>a.version));
 const first=versions();
 const p={x:f.sunrise.x+2,y:f.sunrise.z-.5,floor:f.sunrise.ground};
 const paused={...f,sunrise:{...f.sunrise,strength:.37}};
 show(paused,{...preview,p,now:352});
 assert.deepEqual(versions(),first);
 for(const {material} of layers){
  assert.equal(material.uniforms.opacity.value,.37);
  assert.equal(material.uniforms.traveller.value.x,2);
  assert.equal(material.uniforms.traveller.value.z,-.5);
 }
 // A sideways camera move shifts the notch towards the trunk even when
 // the pulse clock, radius, heading and actor stay exactly the same.
 const water=layers.find(m=>m.name==='SpringSurgeWater').geometry.attributes.position;
 const facing=water.array.slice();
 show({...paused,x:f.x+5},{...preview,p});
 assert.ok(!isDeepStrictEqual(water.array,facing),'tree gap stayed at the old camera position');
 show(paused,{...preview,p});
 assert.ok(isDeepStrictEqual(water.array,facing),'return pan left a second notch');
 const beforeTurn=versions();
 show({...paused,theta:f.theta+.27});
 assert.ok(versions().every((n,i)=>n>beforeTurn[i]));
});

test('Inactive frames reset immediately and disposal leaves the scene geometry to its owner',t=>{
 const {show,draw,scene}=stage(t),f=frame();
 const meshes=show(f),before=snapshot(meshes),released=new Map(),freed=[];
 for(const m of meshes){
  m.geometry.addEventListener('dispose',()=>freed.push(m.name));
  released.set(m.material,0);
 }
 for(const mat of released.keys())mat.addEventListener('dispose',()=>released.set(mat,released.get(mat)+1));
 for(const [state,patch] of [
  [{spring:false},{}],[{spring:1},{}],[preview,{sunrise:null}],
  [preview,{sunrise:{...f.sunrise,strength:0}}],[preview,{reduced:true}],[preview,{wardrobe:true}]
 ]){
  assert.equal(show({...f,...patch},state).length,0);
  assert.ok(isDeepStrictEqual(snapshot(show(f)),before),'stale frame after '+Object.keys(patch));
 }
 assert.ok([...released.values()].every(n=>n===0));
 draw.dispose();
 draw.dispose();
 assert.equal(show(f).length,0);
 assert.ok([...released.values()].every(n=>n===1));
 assert.deepEqual(freed,[]);
 assert.ok(meshes.every(m=>scene.getObjectByName(m.name)===m));
});

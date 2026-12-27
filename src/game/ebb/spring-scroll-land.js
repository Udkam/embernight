import {Group,BufferAttribute} from '../../vendor/three.min.js';
import {ease,paperSurface} from './spring-scroll-sheet.js';
import {scrollFolds,foldScreens,courtCrease} from './spring-scroll-folds.js';
import {scrollWash} from './spring-scroll-wash.js';
import {islands} from './delta.js';
import {scrollSize as size,scrollAt,scrollRidge} from './spring-scroll-terrain.js';
import {pageBuffer,surveyPage,paperPage,weaveWritingPage,valleyPage} from './spring-scroll-land-pages.js';
import {mountainPage} from './spring-scroll-land-massif.js';
import {mountScrollPaper} from './spring-scroll-paper.js';

// Never turn the camera's cached copy of the court into an encounter.
// The fold clock is the master's leap. Only the stroke owns a crossing.
export function scrollBeat(s,f){
 const here=s.id==='Landscape'&&!f.atlas;
 const b=here&&s.fight?.key==='undertowLandscape'?s.fight:null;
 const master=b&&s.enemies.find(e=>e.hp>0&&e.model==='Shanshui');
 const quiet=!!(f.reduced||f.atlas);
 const intro=here&&s.cut?.name==='inkPrologue'&&f.paperMotion;
 const open=quiet||here&&s.fight?1:ease(-111,-128,s.p.y);
 const turn=master?.phase>1?quiet?1:ease(0,1.25,b.timer-(b.inkAt??0)):0;
 const unfurl=master?(quiet?1:ease(0,1.02,b.timer)):0;
 const earned=!!s.tide.arc?.inkFerry;
 const strokes=master&&!b.waiting&&!s.death&&!s.cut?(b.strokes||[]).filter(z=>
  z.kind==='ink'&&z.shape==='lane'&&!z.cut&&!z.hit&&!z.paperSafe&&
  z.t>=(z.veiled||0)&&z.t<z.life&&z.reach>0):[];
 return {open,turn,unfurl,earned,quiet,here,combat:!!b,master,strokes,
  crossed:!!b?.inkArt?.crossed,boat:intro?.boat??0,pleat:intro?.pleat??0,gap:intro?.inkGap??0};
}

// Keep the existing weir, paper actors, ferry and the letter marker. Save
// visibility only while this visit owns the set, even on a reused stage.
export function mountSpringScroll({o,court,batch,light}){
 if(o.id!=='Landscape')return court;
 const {group,draw,lamps}=court;
 const old=group.children.filter(q=>q.isMesh&&!q.name||
  ['PaperQuay','XuanCliff','XuanGate'].includes(q.name)||
  q.name==='XuanStone'&&o.props.some(([x,z])=>x===q.position.x&&z===q.position.z));
 const saved=[],unlit=[];
 let set,active=false;
 court.draw=function(s,t,f){
  const on=s.spring===true&&!f.frontGarden;
  if(active&&!on){
   old.forEach((q,i)=>q.visible=saved[i]);
   set.group.visible=false;
   court.lamps=lamps;
  }
  draw.call(court,s,t,f);
  if(on){
   if(!set){
    set=makeScroll(o,batch,light);
    group.add(set.group);
   }
   for(const [i,q] of old.entries()){
    if(!active)saved[i]=q.visible;
    q.visible=false;
   }
   court.lamps=unlit;
   set.group.visible=true;
   set.draw(s,t,f);
   if(active&&s.id==='Landscape'&&!f.atlas&&!s.fight&&!s.death)approach(light,batch,s.seed);
  }
  active=on;
 };
 return court;
}

function makeScroll(o,batch,light){
 const group=new Group(),wash=scrollWash(o,light);
 const floor=paperSurface(o,wash.paper),folds=scrollFolds(o,batch,wash.stone);
 group.name='SpringScroll';
 group.add(floor.mesh,folds.foot,folds.ridgeMesh,folds.screenMesh);
 return {group,draw(s,t,f){
  const q=scrollBeat(s,f);
  wash.draw(s,t,f,q);
  floor.draw(s,q);
  folds.draw(q);
 }};
}

const slot=k=>(k%3+3)%3;
const same=(a,seed,i,j)=>a.seed===seed&&a.i===i&&a.j===j;
function blank(){
 const root=new Group(),sheet=paperPage(null),rock=valleyPage(null);
 root.name='ScrollPage';root.add(sheet.mesh,rock.mesh);
 return {root,sheet,rock};
}
function wings(pass,i,j){
 return pass&&pass.i===i&&pass.j===j&&Math.max(Math.abs(i),Math.abs(j))>=2?pass.sides:0;
}
function print(tile,data,pass){
 const {seed,i,j,spines}=data;
 tile.spines=spines;tile.sides=wings(pass,i,j);
 tile.sheet.print(data);tile.rock.print(data,tile.sides);
 tile.ridge=scrollRidge(seed,i,j,spines);
 tile.summitReady=false;
 if(tile.summit)tile.summit.mesh.visible=false;
 tile.root.position.set(i*size,0,j*size);
 tile.i=i;tile.j=j;tile.seed=seed;
}

// The court and its valley share the stage's lighting, but never their
// scene graph. Weave one unmounted slot per frame on the way to the E
// prompt. A direct restore or early E can always finish in the first draw.
const landing=new WeakMap();
function approach(light,batch,seed){
 let deck=landing.get(light);
 if(deck===null||!Number.isInteger(seed))return;
 if(!deck||deck.seed!==seed){
  deck={seed,tiles:[],buffer:pageBuffer()};
  landing.set(light,deck);
 }
 const k=deck.tiles.length;
 if(k<9){
  const i=k%3,j=Math.floor(k/3),tile=blank();
  print(tile,surveyPage(deck.buffer,seed,i===2?-1:i,j===2?-1:j));
  deck.tiles.push(tile);
 }else if(!deck.screens)deck.screens=foldScreens(islands.Landscape,batch,null);
 else if(!deck.dam)deck.dam=courtCrease(islands.Landscape,batch,null);
}

// Nine reusable GPU slots. Approaching either edge surveys the next
// strip in CPU buffers, one leaf per frame. Crossing swaps only the
// distant row/column; a diagonal move needs at most five new leaves.
export function mountScrollLand({group,batch,light}){
 const deck=landing.get(light);
 landing.set(light,null);
 let state,centre,writing,pending,screens=deck?.screens,dam=deck?.dam;
 const sample=(x,z)=>scrollAt(state,x,z).floor+.005;
 const {material,stone,draw:colour}=mountScrollPaper({group,light,sample});
 const tiles=Array.from({length:9},(_,k)=>{
  const tile=deck?.tiles[k]||blank();
  tile.sheet.mesh.material=material;tile.rock.mesh.material=stone;
  group.add(tile.root);
  return tile;
 });
 const at=(i,j)=>tiles[slot(i)+3*slot(j)];
 const staging=Array.from({length:5},pageBuffer),buffer=deck?.buffer||pageBuffer();
 function visit(seed,i,j){
  const tile=at(i,j);
  if(same(tile,seed,i,j))return;
  print(tile,staging.find(a=>same(a,seed,i,j))||surveyPage(buffer,seed,i,j),state.pass);
 }
 function warm({seed,i,j,x,z}){
  const dx=x-i*size,dz=z-j*size;
  const a=Math.abs(dx)>16?Math.sign(dx):0,b=Math.abs(dz)>16?Math.sign(dz):0;
  if(!a&&!b)return;
  let k=0;
  for(let u=i+a-1;u<=i+a+1;u++)for(let v=j+b-1;v<=j+b+1;v++){
   if(same(at(u,v),seed,u,v))continue;
   const data=staging[k++];
   if(!same(data,seed,u,v)){surveyPage(data,seed,u,v);return;}
  }
 }
 const court=new Group(),o=islands.Landscape;
 court.name='ScrollMasterCourt';
 court.position.z=-size;group.add(court);
 // The camera needs this frame's rocks before the pose and the lighting
 // are composed, including the very frame on which the ridge splits.
 let prepared;
 function prepare(q,atlas=false,reduced=q.reduced){
  state=q.state;
  const {seed,i,j}=q;
  if(!centre||!same(centre,seed,i,j)){
   for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++)visit(seed,u,v);
   centre={seed,i,j};
  }else warm(q);
  // passFrame can disappear outside the encounter, on the map or in
  // battle. Only the saved wings own the terrain. Keep the sheet and
  // its supporting vertices untouched even when a slot is reoccupied.
  for(const tile of tiles){
   const sides=wings(state.pass,tile.i,tile.j);
   if(sides!==tile.sides){
    tile.rock.print(tile,sides);
    tile.sides=sides;
   }
   if(sides===3){
    const pass=!atlas&&!reduced&&!q.combat&&wings(q.pass,tile.i,tile.j)===3?q.pass:null;
    tile.rock.open(tile,pass,q.x,q.z);
   }
   // The open saddle belongs to the permanent rock, never to the
   // high cliffs. Survey that higher layer once on the approach. Its
   // outermost contact is already under the floodplain at this range.
   const a=tile.ridge;
   const close=a&&!atlas&&!q.combat&&(a.x-q.x)**2+(a.z-q.z)**2<64*64;
   if(close&&!tile.summitReady){
    if(!tile.summit){
     tile.summit=mountainPage(stone);
     tile.root.add(tile.summit.mesh);
    }
    tile.summit.print(tile);
    tile.summitReady=true;
   }
   if(tile.summit)tile.summit.mesh.visible=!!close;
  }
  prepared=q;
  return tiles;
 }
 function draw(s,t,f){
  const q=f.scroll;
  if(!q)return;
  if(q!==prepared||f.atlas)prepare(q,f.atlas,f.reduced||q.reduced);
  prepared=null;
  const {i,j,seed}=q;
  colour(s,t,f);
  const near=Math.abs(i)<=1&&Math.abs(j+1)<=1,leaf=at(0,-1).sheet.mesh;
  const writingNow=near&&!!q.combat;
  court.visible=near;
  leaf.visible=!writingNow;
  if(writing)writing.mesh.visible=writingNow;
  if(!near)return;
  if(!court.children.length){
   screens??=foldScreens(o,batch,stone);
   dam??=courtCrease(o,batch,stone);
   screens.mesh.material=dam.material=stone;
   for(const {geometry:g} of [screens.mesh,dam]){
    const a=new Float32Array(g.attributes.position.count*3);
    for(let k=2;k<a.length;k+=3)a[k]=-1;
    g.setAttribute('scrollCliff',new BufferAttribute(a,3));
   }
   court.add(screens.mesh,dam);
  }
  const beat=scrollBeat(s,f);
  // Beyond the last wash the paper and its creases already have exactly
  // the same colour. Keep the hidden crests out of depth outlines too.
  screens.mesh.visible=writingNow||o.props.some(([x,z,r])=>Math.hypot(q.x-x,q.z+size-z)<45+r);
  if(screens.mesh.visible)screens.draw(beat);
  dam.visible=writingNow;
  // Prepare the tighter net on the approach. Switching to the duel
  // replaces one sheet, never overlaying a second coincident surface.
  if((writingNow||!q.won&&j===-1&&i===0&&q.z< -26)&&writing?.seed!==seed){
   if(pending?.seed!==seed)pending={seed,plan:weaveWritingPage(o,leaf,seed)};
   let part=pending.plan.next();
   while(writingNow&&!part.done)part=pending.plan.next();
   if(!part.done)return;
   if(writing){
    court.remove(writing.mesh);
    writing.mesh.geometry.dispose();
   }
   writing=part.value;
   pending=null;
   writing.mesh.visible=writingNow;
   court.add(writing.mesh);
  }
  if(!writingNow)return;
  dam.scale.y=.19+.81*beat.unfurl;
  writing.draw(s,beat);
 };
 draw.prepare=prepare;
 return draw;
}

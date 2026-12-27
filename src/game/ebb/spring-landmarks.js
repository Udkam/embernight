import {BufferAttribute} from '../../vendor/three.min.js';
import {carpentry,interp} from './festival-joinery.js';
import {vertexTable} from './morning-vale-relief.js';

const {cos,sin,PI}=Math;
const clamp=u=>Math.min(1,Math.max(0,u));
const smooth=u=>{u=clamp(u);return u*u*(3-2*u);};

// Relative targets use the same springVertex path as the shadow and the
// canal mirror. Keep all three passes on the one clock, with no timer per prop.
function animate(mesh,high,clock){
 const weights=mesh.morphTargetInfluences;
 const traveller=mesh.material.uniforms?.passenger?.value;
 const previous=mesh.onBeforeRender;
 mesh.onBeforeRender=function(renderer,scene,camera,geometry,material,group){
  previous.call(this,renderer,scene,camera,geometry,material,group);
  const t=clock.value;
  if(!t){weights[0]=weights[1]=0;return;}
  const dx=traveller?traveller.x-(high?223:241.64):0;
  const dz=traveller?traveller.z+(high?102.7:99.5):0;
  const near=1-smooth((dx*dx+dz*dz-225)/400);
  if(high){
   const gust=near*(.68+.32*sin(.93*t+.42));
   const angle=2.09*t+.37*sin(.613*t);
   weights[0]=gust*sin(angle);
   weights[1]=gust*cos(angle);
  }else{
   // The bead hangs, accelerates into the jar, then contracts below the
   // waterline. Only after the wave has sunk can it reform at the lip.
   const u=t%2.26;
   const spread=u<1.53?smooth((u-.97)/.56):1-smooth((u-1.53)/.73);
   weights[0]=u<1.53?clamp((u-.54)/.43)**2:0;
   weights[1]=1-near*(1-spread);
  }
 };
}

// A batch is local to one tile. The stage may flip a face or omit a
// degenerate triangle, so look up actual baked vertices just once. Restore
// the original baker immediately and never patch the shared timber shader.
function motion(batch,material,clock,high){
 const bake=batch.bake;
 if(!bake||!clock||!material?.vertexShader?.includes('<morphtarget_vertex>'))return p=>p;
 const table=vertexTable();
 batch.bake=function(mat){
  batch.bake=bake;
  const mesh=bake.call(this,mat);
  if(!mesh?.isMesh||mat!==material)return mesh;
  const g=mesh.geometry,pos=g.attributes.position;
  const a=new Float32Array(pos.count*3),b=new Float32Array(a.length);
  for(let i=0;i<pos.count;i++){
   const d=table.get(pos.getX(i),pos.getY(i),pos.getZ(i));
   if(d){a.set(d[0],i*3);b.set(d[1],i*3);}
  }
  g.morphTargetsRelative=true;
  g.morphAttributes.position=[new BufferAttribute(a,3),new BufferAttribute(b,3)];
  mesh.updateMorphTargets();
  animate(mesh,high,clock);
  return mesh;
 };
 return (p,a,b)=>{table.set(p,[a,b]);return p;};
}

function seedBags({beam,face},move){
 const start=[222.588,3.287,-103.284],end=[223.461,3.487,-102.337];
 beam(start,end,.072,.087,'895234');
 beam([222.632,2.861,-103.232],interp(start,end,.56),.061,.061,'63412a');
 // Each folded envelope catches the wind a little later along the spar.
 // The two bases encode the phase in the vertices. Ties stay on the wood.
 function bag(t,thread,w,h,lean,colour,fold,seal){
  const [x,y,z]=interp(start,end,t);
  function at(u,v,depth){
   const drop=thread+h*v,along=drop/(thread+h);
   const p=[x+w*u+lean*along,y-drop,z+depth+.071*along+.029*u];
   const phase=-1.86*t-.42*along;
   const sway=.054*along,twist=(.018+.017*u)*along;
   return move(p,[sway*cos(phase),0,twist*sin(phase)],
    [sway*sin(phase),0,-twist*cos(phase)]);
  }
  const tl=at(-.83,seal==='branch'?.195:.04,0),tr=at(.81,0,0);
  const bl=at(-1,.935,.013),br=at(.922,1,.011);
  const ridge=at(.08,0,.053),hem=at(-.14,.988,.068);
  const back=at(.02,.107,-.049),gusset=at(.13,.918,-.053);
  face([[x-.017,y,z],[x+.017,y,z],at(.12,.093,.055),at(-.12,.093,.055)],'a17b46');
  face([tl,ridge,hem,bl],colour);
  face([ridge,tr,br,hem],fold);
  face([tl,back,gusset,bl],'994932');
  face([back,tr,br,gusset],'763625');
  face([tl,ridge,back],'b45d38');
  face([ridge,tr,back],'e79b56');
  face([bl,hem,gusset],'63332b');
  face([hem,br,gusset],'895130');
  const tip=at(.058,.322,.093);
  face([tl,ridge,tip],'efae68');
  face([ridge,tr,tip],'d48a45');
  face([at(-.21,.132,.083),at(.22,.107,.083),at(.132,.229,.096),at(-.134,.253,.096)],'833429');
  // A pressed leaf, old stock's crooked fork, and two seeds in soot ink.
  const stroke=(a,b,c,d)=>face([at(a-.074,b,.081),at(a+.074,b,.081),
   at(c+.054,d,.083),at(c-.054,d,.083)],'6c382c');
  const seed=(u,v,r,h)=>face([at(u-.57*r,v+h,.083),at(u-r,v,.082),at(u+.6*r,v-h,.081),
   at(u+r,v+.29*h,.081)],'813625');
  if(seal==='branch'){
   stroke(-.206,.848,.058,.629);
   stroke(.058,.629,-.088,.466);
   stroke(-.088,.466,.09,.365);
   stroke(.009,.672,.381,.549);
   stroke(-.062,.513,-.438,.472);
  }else if(seal==='leaf'){
   seed(.078,.569,.302,.174);
   stroke(-.285,.824,.06,.553);
  }else{
   seed(-.24,.654,.19,.134);
   seed(.227,.516,.158,.112);
  }
  face([at(-.932,.852,.024),at(-.12,.916,.078),hem,bl],'a14d30');
  face([at(-.12,.916,.078),at(.88,.923,.025),br,hem],'86442d');
 }
 bag(.128,.177,.126,.524,-.009,'da7840','a64729','leaf');
 bag(.502,.311,.157,.711,.012,'e19748','c36032','branch');
 bag(.875,.215,.128,.574,.018,'c95536','933929','seeds');
}

function waterJar({face,beam},move){
 const x=241.636,z=-99.516,level=.947;
 // A short shelf keys into the existing western post above the rock toe.
 beam([242.343,.064,-99.711],[241.278,.064,-99.498],.682,.213,'68402d');
 beam([242.26,-.71,-99.9],[241.519,-.023,-99.517],.127,.114,'533329');
 const n=10;
 const turn=(k,r,h)=>[x+r*cos(2*PI*k/n),h,z+r*sin(2*PI*k/n)];
 // A glaze line pools below the flared lip. A chip breaks both the lip
 // and its inside edge on the side facing the ferry, clear of the water.
 const profile=[[.278,.158],[.416,.483],[.443,.761],[.44,.823],[.407,1.053],[.354,1.064],[.348,.934]];
 const clay=['6d4232','396363','729880','306266','94af91','27484b'];
 for(let k=0;k<n;k++){
  const at=(i,j)=>{
   const [r,y]=profile[i],chip=j===3&&(i===4||i===5);
   const run=i===2?.047*sin((j%n)*2.42):0;
   return turn(j,r+(chip?.021:0),y-(chip?.083:0)+run);
  };
  for(let i=0;i<clay.length;i++){
   const broken=(k===2||k===3)&&i===4;
   face([at(i,k),at(i,k+1),at(i+1,k+1),at(i+1,k)],broken?'c1895c':clay[i],0,.931+.059*cos(k*2.31));
  }
  face([[x,level,z],turn(k,.353,level),turn(k+1,.353,level)],'285866');
 }
 // A split bamboo culm, with a dark open channel, a cut end and one node.
 // The water exits at the low end rather than through the supporting beam.
 const channel=(t,u,h)=>[242.333-.694*t+.48*u,2.051-.331*t+h,-99.917+.396*t+.877*u];
 beam([242.249,1.276,-99.881],channel(.739,0,-.046),.083,.089,'745239');
 const section=[[-.141,.129],[-.115,.024],[0,-.048],[.115,.024],[.141,.129],
  [.106,.134],[.076,.054],[0,.014],[-.076,.054],[-.106,.134]];
 const surface=['45624b','324937','4e7254','6b8a5a','ccb273',
  '85643d','544732','72623c','957847','d4b879'];
 const edge=(i,t,r=1)=>channel(t,section[i][0]*r,section[i][1]*r);
 for(let i=0;i<10;i++){
  const j=(i+1)%10;
  face([edge(i,0),edge(j,0),edge(j,1),edge(i,1)],surface[i]);
  if(i<4){
   face([edge(i,1),edge(j,1),edge(9-j,1),edge(9-i,1)],'d7b775');
   face([edge(i,.464,1.14),edge(j,.464,1.14),edge(j,.557,1.14),edge(i,.557,1.14)],'a79963');
  }
 }
 for(const i of [4,9]){
  const j=(i+1)%10;
  face([edge(i,.464,1.14),edge(j,.464,1.14),edge(j,.557,1.14),edge(i,.557,1.14)],'d3bc79');
 }
 face([channel(.03,-.076,.075),channel(.03,.076,.075),
  channel(1,.076,.075),channel(1,-.076,.075)],'68998b');

 // One bead and one capillary wave. The second target folds the bead
 // back into the spout and stretches the crest until it sinks.
 const lip=channel(1,0,-.024);
 function bead(u,h,v){
  const p=[lip[0]+u,lip[1]+h,lip[2]+v];
  return move(p,[0,-.786,0],[-u,-h,-v]);
 }
 const top=bead(0,.008,0),bottom=bead(0,-.154,0);
 const neck=[bead(.016,-.062,0),bead(0,-.052,.017),bead(-.019,-.059,0),bead(0,-.054,-.017)];
 const belt=[bead(.047,-.115,0),bead(0,-.117,.053),bead(-.052,-.11,0),bead(0,-.113,-.051)];
 for(let i=0;i<4;i++){
  const j=(i+1)%4,a=belt[i],b=belt[j];
  face([top,neck[i],neck[j]],'7cbeb0');
  face([neck[i],a,b,neck[j]],i===1?'c1d3b4':'83c4bd');
  face([bottom,a,b],'509ba2');
 }
 function wave(i,r){
  const a=i*PI/4,u=cos(a),v=sin(a);
  // At contact the bottom has fallen .595 of .786 metres. Bring the
  // crest above the water at precisely the same fraction of its stroke.
  return move([x+r*u,level-.042*.595/.786,z+r*v],[0,.042,0],[.247*u,-.018,.247*v]);
 }
 for(let i=0;i<8;i++)face([wave(i,.027),wave(i,.057),wave(i+1,.057),wave(i+1,.027)],'87bdb8');
}

// Both additions stay inside the existing eave boxes. The caller owns the
// spring gate and the lifetime of the batch, material and reduced-motion clock.
export function appendLandmark({id,batch,material,clock}){
 if(id!=='DryingHouse'&&id!=='WaterEaves')return;
 const high=id==='DryingHouse',tool=carpentry(batch),move=motion(batch,material,clock,high);
 if(high)seedBags(tool,move);
 else waterJar(tool,move);
}

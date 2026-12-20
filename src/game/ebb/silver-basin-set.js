import {Group} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {carpentry,frame,interp,stain} from './festival-joinery.js';
import {creeks,finished} from './delta.js';
import {ebbEstuarySurface as sea} from './depth.js';
import {moonMeridianModel,moonStation} from './moon-meridian-set.js';
import {basinGlaze} from './silver-basin-glaze.js';
import {silverCliffs} from './silver-basin-banks.js';
const {cos,sin,hypot,ceil,max,min,PI}=Math;

function openings(o){
 const roads=creeks[o.id].map(({path:{points,width}})=>{
  const [[x,y],[u,v]]=points;
  const n=hypot(u-x,v-y),dx=(u-x)/n,dy=(v-y)/n;
  return {x:x-o.x,y:y-o.y,dx,dy,r:width*.5};
 });
 return ([u,v])=>roads.some(({x,y,dx,dy,r})=>
  (u-x)*dx+(v-y)*dy>0&&Math.abs((u-x)*dy-(v-y)*dx)<r+.494);
}

// The lead gutter rolls over into a continuous slate revetment. Modelling
// the three openings from the old courses keeps every bridge mouth visible.
function bank(o,b){
 const {face}=carpentry(b),open=openings(o);
 for(const [i,p] of o.edge.entries()){
  const end=o.edge[(i+1)%o.edge.length],n=ceil(hypot(p[0]-end[0],p[1]-end[1])/.562);
  const row=t=>{
   const [x,z]=interp(p,end,t/n),bed=sin(.518*x+z)+.382*cos(2.11*z-.274*x);
   const lip=.007+.004*bed;
   const at=(w,h)=>[x*(1+w),h,z*(1+w)];
   return [at(0,.009),at(lip,.025+.021*bed),at(.017+lip,-.086),at(.044+lip*2,-.564+bed*.132),
    at(.044+lip,-.747+bed*.059),at(.083+lip*2,-1.154),at(.119+lip*3,-1.994)];
  };
  const colors=['826b54','645747','4e443c','3d3831','373d40','243336'];
  let prev=row(0);
  for(let k=1;k<=n;k++){
   const next=row(k);
   if([k-1,k-.5,k].some(t=>open(interp(p,end,t/n)))){
    // A bridge is a little lower than the lip. Keep only the buried wall.
    const heel=q=>[q[0],-1.95,q[2]];
    face([prev[0],next[0],heel(next[0]),heel(prev[0])],'3e3d3e');
   }else{
    for(let j=1;j<next.length;j++)face([prev[j-1],next[j-1],next[j],prev[j]],colors[j-1],
     j===1?.014:0,.782+.184*cos(i+k*.38+j*.52));
   }
   prev=next;
  }
 }
}

// A split circular mirror, still between the jaws of the hand grinder.
// Its backing and the supports are outside the north edge. The polished
// front falls away from the camera so it cannot cover the upper lane.
function grinder(b){
 const {face,beam,lathe}=carpentry(b);
 const at=frame(-1.743,1.437,-14.881,.134);
 const glass=(u,v,h)=>at(u,v*.951+h*.309,-v*.309+h*.951);
 const p=(a,r,h)=>glass(r*cos(a),r*sin(a),h);
 const bronze=['8d673f','93683c','8b6848','7c5e48','7c7052','876b4b'];
 const green=['496457','4f695d','455c55','4b6458'];
 // A single broken sector. The cut reveals the black backing, with a
 // thin tin coating only where a segment has actually been polished.
 // The submerged half still closes the space under the axle. Cutting
 // it away at a guessed ground height left daylight through both jaws.
 const sectors=[[1.467,2*PI+.826,85]];
 for(const [lo,hi,n] of sectors){
  const edge=a=>[p(a,.16,.311),p(a,2.91,.293),p(a,3.947,.18),p(a,4.142,.203),
   p(a,4.344,.117),p(a,4.413,.179),p(a,4.718,.218),p(a,4.807,.061),p(a,4.807,-.271),p(a,4.621,-.411)];
  for(let i=0;i<n;i++){
   const a=lo+(hi-lo)*i/n,q=lo+(hi-lo)*(i+1)/n;
   const left=edge(a),right=edge(q);
   const metal=bronze[i%bronze.length],oxide=green[i%4];
   const bands=['6d7973','818d80','b2a276',oxide,'ccb384',metal,'b2905d','514638','434a3d'];
   for(let j=1;j<left.length;j++)face([left[j-1],left[j],right[j],right[j-1]],bands[j-1],
    j===5?.052:0,j<=2?.838+.141*sin(2.87*a+.13*j):.92);
   face([left[9],right[9],p(q,.127,-.411),p(a,.127,-.411)],'474931');
   if(i===0)face([...left,p(a,.127,-.411)],'947246');
   if(i===n-1)face([...right,p(q,.127,-.411)],'675138');
  }
 }
 // The missing wedge has the tooth of a flaky casting, not a perfect slice.
 const missing=[[.826,4.795],[.936,3.617],[.899,3.371],[1.051,2.477],[1.136,2.17],[1.38,2.452],[1.34,3.64],[1.467,4.773]];
 for(let i=1;i<missing.length;i++){
  const [a,l]=missing[i-1],[z,r]=missing[i];
  const h=k=>.314-.011*k*k;
  face([p(a,l,h(l)),p(z,r,h(r)),glass(0,0,.311)],'798271');
  face([p(a,l,h(l)),p(z,r,h(r)),p(z,r,-.413),p(a,l,-.413)],'94734b');
 }
 // A worn polishing sweep high on the metal, and three fine cuts below it.
 for(const [a,z,r,w,c] of [[1.57,2.948,3.53,.103,'adb7a5'],[1.738,2.447,3.35,.034,'cfcf9c'],
   [2.131,2.514,2.83,.058,'464f47'],[-.181,.713,3.268,.076,'535f52']]){
  const h=.309-max(0,r-2.91)*.105;
  for(let i=0;i<20;i++){
   const u=a+(z-a)*i/20,v=u+(z-a)/20,m=w*sin((i+.5)*PI/20);
   face([p(u,r,h),p(v,r,h),p(v,r+m,h-.1*m),p(u,r+m,h-.1*m)],c,.061);
  }
 }
 // Timber shoe, diagonal brace and stone counterweight share an axle.
 for(const side of [-1,1]){
  beam(at(side*5.728,-1.73,.797),at(side*4.714,1.87,-1.841),.717,.719,'47372c');
  beam(at(side*4.975,-1.19,-1.231),at(side*5.718,-.052,1.22),.446,.579,'75553b');
  beam(at(side*5.173,.358,-.234),at(side*5.021,.747,-.514),.861,.889,'906f46');
 }
 beam(at(-6.381,-1.137,1.163),at(6.187,-1.137,1.163),.787,.671,'473d39');
 beam(at(-5.577,-.627,-1.331),at(5.577,-.627,-1.331),1,.761,'584837');
 lathe((x,y,z)=>glass(x,z,y),[[.303,1.029],[.456,.98,'846344'],[.523,.832,'b48a4b'],
  [.586,.671,'3b4c42'],[.511,.337,'916840'],[1.048,.327,'48342a'],[1.176,.279,'ba8d4d']],16);
 beam(glass(-1.502,-.647,.912),glass(4.987,2.028,.912),.347,.532,'66442b');
 beam(glass(1.529,.622,.89),glass(3.766,1.529,.89),.421,.582,'80633b');
 beam(glass(4.483,1.786,.85),glass(4.943,2.022,.85),.758,.71,'b79865');
 beam(glass(4.834,1.956,.864),glass(4.871,1.956,1.532),.368,.323,'5d482e');
 const tie=glass(4.853,1.967,1.508);
 const weight=[tie[0],1.561,tie[2]+.328];
 beam(tie,weight,.091,.093,'605337');
 const block=frame(weight[0],weight[1],weight[2],-.314);
 lathe(block,[[-.743,.611],[-.284,.751,'484739'],[.031,.57,'786451'],[.149,.418,'9a7351']],6);
}

// The single exposed eastern anvil occupies the round collision it replaces.
function planer(b,[x,z,r]){
 const {lathe,beam}=carpentry(b),at=frame(x,0,z,-.51);
 lathe(at,[[-.033,r*.863],[.142,r*.968,'50443a'],[.219,r*.864,'a38456'],
  [.578,r*.784,['504039','473b31','4d3931']],[.647,r*.771,'876041'],
  [.721,r*.926,'b88c54'],[.809,r*.903,'a4875a'],[.796,r*.663,'73624c'],
  [.854,r*.567,'96a698']],16);
 beam(at(-.583,.936,-.158),at(.622,.936,-.158),.231,.172,'563626');
 beam(at(-.21,.963,-.173),at(.28,.963,-.173),.32,.217,'857454');
 beam(at(.129,.837,-.116),at(.327,1.379,-.28),.154,.271,'aba992');
 beam(at(-.289,1.048,-.163),at(-.331,1.243,.007),.132,.147,'a85d39');
}

function cradle(o,b){
 // One continuous stone shoe. The two bevels are the trough collecting
 // polishing mud from the wheel, not a second path along the northern lip.
 const {face,beam}=carpentry(b),at=frame(-1.416,.593,-12.37,.096);
 const from=k=>[at(k,-.62,.51),at(k,0,.6),at(k,.083,.341),at(k,-.216,.191),
  at(k,-.096,-.519),at(k,.249,-.671),at(k,.232,-.865),at(k,-.861,-1.067)];
 const tints=['4b4039','b59661','665339','343831','82654c','ad8960','553d2c'];
 const p=from(-6.462),q=from(6.281);
 for(let i=0;i<tints.length;i++)face([p[i],q[i],q[i+1],p[i+1]],tints[i]);
 face(p,'554f44');face(q,'39372e');
 const sill=(k,deep)=>[at(k,-.54,.516),at(k,-.61,.688),at(k,-.748,.719),
  at(k,-.834,.846),at(k,-1.195,deep),at(k,-2.41,deep+.347),at(k,-2.41,-.911),at(k,-.843,-1.067)];
 const stones=['564134','776047','68513c','504237','383532','31343a','373732'];
 const a=sill(-6.462,1.684),z=sill(6.281,1.043);
 for(let i=0;i<stones.length;i++)face([a[i],z[i],z[i+1],a[i+1]],stones[i]);
 face(a,'493c36');face(z,'483a32');
 beam(at(-5.8,.16,.303),at(-4.954,2.36,-3.07),.361,.468,'916741');
 beam(at(5.716,.261,.338),at(4.969,2.365,-2.861),.361,.461,'845a41');
 for(const x of [-4.239,3.779,4.781]){
  beam(at(x,-.316,.429),at(x+.155,.297,-.813),.235,.166,'aa7841');
 }
 // The heavy shoe is mortised into the actual north edge. The exposed
 // part stops short of the walk. Its feet sit below the waterline.
 for(const [index,u,v] of [[1,.441,.755],[2,.577,.781]]){
  const start=o.edge[index],end=o.edge[index+1];
  const rock=t=>{
   const [x,z]=interp(start,end,t);
   return [[x,sea-.619,z-.112],[x,.061,z-.121],[x,.318,z-.653],
    [x,.554,z-1.409],[x,.468,z-2.533],[x,sea-.959,z-2.663]];
  };
  const left=rock(u),right=rock(v);
  const shades=['40352f','68583f','655442','594936','43352a'];
  for(let i=0;i<shades.length;i++)
   face([left[i],right[i],right[i+1],left[i+1]],shades[i]);
  face(left,'42382c');face(right,'483e35');
 }
}

// The cast outer lip broke in two. Preserve the 4.8 m radius and brass
// edge while tipping the fractures through the same sea as the inlet.
function brokenRim(b){
 const {face}=carpentry(b);
 function shard(x,z,yaw,span,rise,fall,heel){
  const to=frame(x,sea+rise,z,yaw);
  const at=(u,v,h=0)=>to(u,h+heel*u-fall*v,v);
  const point=(a,r,h)=>at(r*sin(a),4.15-r*cos(a),h);
  const rings=[4.807,4.718,4.413,4.344,4.142,3.716];
  const colors=['a89a78','81643e','afa26f','43594e','718679'];
  // The uncoated inner face breaks obliquely through the waterline.
  // Stitch every point of the curved lip, including the split corner.
  const split=[.28,.176,.232,.051,0,0,.019,0,.013,.047,.035,.19];
  const side=i=>rings.map((r,k)=>point(span*(2*i/11-1),r-split[i]*(1-.17*k),0));
  const tear=[.768,.691,.904,.862,1.071,1.349,1.233,1.722,1.012,1.101,.746,.662];
  const tooth=i=>at(3.716*sin(span*(2*i/11-1)),tear[i]);
  const drop=(p,q)=>face([p,q,[q[0],q[1]-.31,q[2]],[p[0],p[1]-.31,p[2]]],'67533c');
  let row=side(0);
  for(let i=1;i<=11;i++){
   const next=side(i);
   for(let k=1;k<row.length;k++)face([row[k-1],next[k-1],next[k],row[k]],colors[k-1],k===3?.044:0);
   const a=tooth(i-1),c=tooth(i);
   face([row[5],next[5],c,a],'677a6d');
   drop(a,c);
   face([row[0],next[0],[next[0][0],sea-.742,next[0][2]],[row[0][0],sea-.742,row[0][2]]],'54442d');
   if(i===1||i===2||i===10){
    const wet=(p,q)=>{const v=interp(p,q,.48);v[1]+=.012;return v;};
    face([row[0],next[0],wet(next[0],next[1]),wet(row[0],row[1])],'c1c4a7',.09);
   }
   row=next;
  }
  for(const k of [0,11]){
   const edge=side(k).concat([tooth(k)]);
   for(let i=1;i<edge.length;i++)drop(edge[i-1],edge[i]);
  }
 }
 shard(6.731,-14.147,-.531,.211,.386,.619,-.164);
 shard(8.947,-15.022,.783,.108,.137,.393,.42);
 for(const [x,z,yaw,r] of [[5.6,-13.148,-.684,.486],[8.662,-13.421,.312,.297],[7.995,-16.331,-1.041,.187]]){
  const at=frame(x,sea,z,yaw);
  const a=at(-r,.193,0),c=at(.916*r,-.063,.593*r),d=at(.517*r,-.154,-.997*r);
  face([a,c,d],'809a89');face([a,d,at(-r,-.371,0)],'62533d');
 }
}

function rubbing(o,note,batch,mat){
 const b=batch(),at=frame(note.x-o.x,.077,note.y-o.y,-.419);
 const {face,beam}=carpentry(b);
 // The old letter is a folded rubbing of the incomplete disc, pressed
 // flat by one bronze strip. This whole loose object leaves when taken.
 beam(at(-.376,.063,0),at(.376,.063,0),.63,.132,'4e382a');
 const paper=(x,y,z)=>at(x,y+.083*z,z);
 face([paper(-.359,.152,-.304),paper(.369,.152,-.304),paper(.369,.152,.304),paper(-.359,.152,.304)],'e6d7a4',.239);
 for(let i=0;i<19;i++){
  const a=.861+i*.277,z=a+.277;
  const p=(v,r)=>paper(-.06+r*cos(v),.161,r*sin(v));
  face([p(a,.25),p(z,.25),p(z,.179),p(a,.179)],'4c736c');
 }
 beam(paper(.261,.189,-.313),paper(.261,.189,.309),.114,.075,'986837');
 beam(paper(-.26,.189,.218),paper(-.136,.189,.218),.083,.016,'ad4939');
 const leaf=b.bake(mat);leaf.name='GrindingRubbing';
 return leaf;
}

export function mountSilverBasin(o,batch,light,note){
 const group=new Group(),glaze=basinGlaze(o,light),plain=light.material();
 plain.uniforms.printGain={value:0};
 group.position.set(o.x,0,o.y);
 const ground=batch(),fixings=batch(),mirror=batch();
 ground.cap(o.edge,.009,stain('475455'));
 const bed=ground.bake(glaze.mat);bed.name='SilverWashingBed';bed.layers.set(paintOnlyLayer);
 bank(o,fixings);planer(fixings,o.props.find(([x])=>x!==moonStation.x));
 grinder(mirror);cradle(o,mirror);brokenRim(mirror);
 const plate=mirror.bake(plain);plate.name='CrackedMirror';
 const letter=rubbing(o,note,batch,plain);
 group.add(bed,silverCliffs(o,batch,light),fixings.bake(plain),plate,moonMeridianModel(batch,plain),letter);
 return {group,lamps:[],draw(s,t,frame={}){
  const fight=s.id===o.id&&s.fight;
  letter.visible=!!(!fight&&finished(s,o.id)&&!s.tide.arc.readings.includes(o.id));
  glaze.draw(s,t,frame.reduced);
 }};
}

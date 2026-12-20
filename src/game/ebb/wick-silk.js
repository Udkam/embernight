import {frame,carpentry,stain} from './festival-joinery.js';
import {canvasApron,canvasBench,wingsFloor} from './canvas-yard.js';
import {shadeLampPosts} from './shade-lamp.js';
import {silkFinish,velvet} from './wick-screen.js';

const {cos,sin}=Math;

// Small rolls are seated in a shaped timber cradle, leaving the lever
// handle at its old position. During a real lamp fight these two folded
// housings are replaced by the actual ray lamps and their moving shutters.
function foldedFlats(b,x,z,r,side){
 const {face,beam}=carpentry(b),at=frame(x,0,z,side*.54);
 const toe=[[.98,.11],[.49,.78],[-.62,.725],[-.94,.053],[-.43,-.74],[.39,-.628]];
 const shoe=h=>toe.map(([u,v])=>at(r*u,h,r*v));
 const a=shoe(.004),d=shoe(.243);
 face(d,'74482f');
 for(const [i,v] of a.entries()){
  const j=(i+1)%a.length;
  face([v,a[j],d[j],d[i]],'3b2b26');
 }
 for(const t of [-1,1]){
  beam(at(t*.42,.24,.31),at(t*.457,.875,-.079),.131,.157,'663922');
  beam(at(t*.38,.17,-.37),at(t*.457,.89,-.082),.13,.183,'ac7546');
 }
 beam(at(-.629,.888,-.082),at(.629,.888,-.082),.171,.157,'9d6439');
 for(let i=0;i<9;i++){
  const t=(k,f)=>at((k/9-.5)*.806,.911-.656*f+.085*cos(k*1.76),-.031+.515*f+.057*sin(k*2.84));
  face([t(i,0),t(i+1,0),t(i+1,1),t(i,1)],i===2||i===7?'bb8a59':side>0?'926045':'516869');
 }
}

// The apprentice's unclaimed pair is fastened to the *underside* of
// the drying beam. It sits high on the rear wall, above the shop memo.
function shoes(b,at){
 const {beam,face,cord}=carpentry(b);
 const peg=at(-3.21,4.437,.823);
 beam(at(-3.21,4.48,.041),peg,.164,.151,'583a2a');
 for(const i of [-1,1]){
  const l=at(-3.21+i*.318,2.38+i*.214,.84);
  cord(peg,l,.111,.029,'9b422a');
  const pair=frame(...l,.188*i);
  const p=(x,h,d)=>pair(x,h+.38*x,d);
  const outline=[[-.291,.065],[-.31,-.13],[-.047,-.18],[.304,-.156],[.431,.051],[.269,.187],[-.04,.162]];
  const base=(v,h)=>p(v[0],h,v[1]);
  const shoe=outline.map(v=>base(v,-.215));
  face(shoe,'a98152');
  for(let k=0;k<outline.length;k++){
   const a=outline[k],q=outline[(k+1)%outline.length];
   face([base(a,-.214),base(q,-.214),base(q,-.044),base(a,-.044)],'8a5034');
  }
  face(outline.map(v=>base(v,-.052)),'462924');
  face([p(.04,-.024,-.146),p(.32,.064,-.148),p(.418,.024,.06),p(.25,.029,.184),p(.014,-.026,.168)],'d5ae78');
  beam(p(-.231,-.041,.153),l,.039,.035,'ae462a');
 }
}

function quayBrace(b,at){
 const {beam,face}=carpentry(b);
 // A pair of open knees reaches the measured rear wall of the gallery.
 // At the centre the sloping return sits just below the four old boards.
 for(const [index,a,bay] of [[1,.86,-4.354],[3,.086,2.28],[3,.947,9.59]]){
  const [x,z]=wingsFloor[index],d=wingsFloor[index+1];
  const lip=[x+(d[0]-x)*a,-.191,z+(d[1]-z)*a];
  const sill=at(bay,.194,-.181);
  beam(lip,sill,.387,.367,'5c4230');
  beam([sill[0],-1.39,sill[2]],lip,.254,.244,'3e382e');
  beam([lip[0],-1.583,lip[2]],lip,.232,.252,'463124');
 }
 for(let i=1;i<4;i++){
  const [x,z]=wingsFloor[i],[u,v]=wingsFloor[i+1];
  const low=[x,-.104,z-.122],high=[u,-.104,v-.122];
  beam(low,high,.237,.261,'744c2c');
  beam([x,-.313,z-.132],[u,-.313,v-.132],.245,.17,'443126');
 }
 // The western return hangs from the bank, south of the paper route.
 // It lies below the arm rather than covering the bend to Eaves.
 const [x,z]=wingsFloor[1],[u,v]=wingsFloor[2];
 const hem=t=>[x+(u-x)*t,.278+t*.464,z+(v-z)*t-.612];
 beam(hem(.177),hem(.96),.176,.169,'815633');
 for(const t of [.208,.937]){
  const foot=hem(t);
  beam([foot[0],-1.589,foot[2]],foot,.168,.151,'6d422b');
  beam([foot[0],-.243,foot[2]+.523],foot,.158,.14,'704329');
 }
 for(let i=0;i<18;i++){
  const q=(j,k)=>{
   const [x,h,z]=hem(.246+j*.037);
   return [x-.112*k,h-1.739*k+.085*sin(2*j)*k,z+.087+.149*sin(j*.892)*k];
  };
  face([q(i,0),q(i+1,0),q(i+1,1),q(i,1)],i===4?'a5754b':'7e4a3b',silkFinish);
 }
}

function flyHouse(b){
 const {face,beam,cord}=carpentry(b);
 const at=frame(-.712,0,-20.427,.067);
 quayBrace(b,at);
 const posts=[[-4.427,-.383,4.427],[-2.582,-.739,5.68],[.91,-1.41,6.317],[5.61,-1.133,5.82],[10.17,-.383,4.35]];
 const eave=x=>x< -3?.366:x<0?.713:1.53;
 for(let i=1;i<posts.length;i++){
  const [x,z,h]=posts[i-1],[u,d,k]=posts[i];
  face([at(x,-1.531,z),at(x,h,z),at(u,k,d),at(u,-1.531,d)],'43392e');
  face([at(x,h,z-eave(x)),at(x,h,z+.47),at(u,k,d+.47),at(u,k,d-eave(u))],'4c5043');
  beam(at(x,h,z+.524),at(u,k,d+.524),.227,.29,'89653e');
  beam(at(x,h-.14,z+.47),at(u,k,d+.47),.212,.084,'b68754');
  beam(at(x,.33,-.153),at(u,.33,-.12),1.352,.539,'3b2d24');
  beam(at(x,-1.59,z+.064),at(x,h,z+.064),.334,.277,'4b3529');
 }
 beam(at(-4.598,4.414,.089),at(9.8,4.414,.089),.441,.381,'8b5d34');
 beam(at(-4.598,4.264,.134),at(9.8,4.264,.134),.37,.058,'ca9054');
 for(const x of [-4.28,9.53]){
  beam(at(x,-1.54,.093),at(x,4.44,.093),.536,.478,'452b23');
  beam(at(x,2.8,.061),at(.827*x,4.53,.103),.213,.284,'754328');
 }
 // The middle is cut away so the shoes and the real folding table can
 // both be seen. The cloth lengths are fixed to the bearing, not the sky.
 velvet(b,at(-1.23,4.43,.379),at(3.69,4.43,.379),1.393,.327,'c3a17b',['9d744e','995240']);
 velvet(b,at(3.69,4.43,.379),at(9.11,4.43,.379),.147,.562,'8a6946',['495f58','2f473e']);
 shoes(b,at);
 // The heavy batten has been lowered to bench level. Only the return
 // runs over water. The hip of the canopy stays above the western door.
 const [u,z]=canvasBench;
 for(const side of [-1,1]){
  const x=u+side*1.418,high=[x,3.733,z-.811];
  beam([x,1.599,z-.73],high,.057,.047,'775738');
  cord(high,at(x+.672,4.31,.116),.177,.045,'805e36');
 }
 const left=frame(-12.87,0,1.89,-.163);
 beam(left(-1.73,-.199,-4.62),left(-1.73,-.199,5.44),1.131,1.721,'392b23');
 const roof=t=>left(-1.88+.68*sin(t*1.3),2.79+.872*sin(t*3.6),-4.19+9.14*t);
 for(let i=0;i<11;i++){
  const a=roof(i/11),d=roof((i+1)/11);
  const back=([x,h,z])=>[x-2.54,h-1.134,z+.296];
  face([a,back(a),back(d),d],i%2?'4b5148':'3c4a43');
  face([a,d,[d[0],-.4,d[2]],[a[0],-.4,a[2]]],i<3?'523529':'453227');
  beam(a,d,.24,.165,'825235');
 }
 // Connect the outside canopy to the sloping shore. Ahead of the
 // cloth, the narrow opening remains a water run, never a public way.
 const bank=[[-12.561,-2.686],[-11.68,2.384],[-11.17,5.504],[-10.668,7.116]];
 for(const [j,[x,z]] of bank.entries()){
  const e=roof(j/3),post=[e[0],-1.733,e[2]];
  beam(post,e,.285,.248,'503425');
  beam([x-.132,-.236,z],post,.33,.283,'513d2b');
  beam([x-.132,-.236,z],[e[0],.176,e[2]],.286,.231,'7e5633');
  if(j===0)continue;
  const [u,d]=bank[j-1];
  beam([x-.147,-.086,z],[u-.147,-.086,d],.212,.265,'795639');
 }
}

export function hangWings(o,b,group,batch,m,keepers){
 flyHouse(b);
 // Use the same table, folds and paper footprint with the atmospheric
 // timber coat rather than the original room-colour projection.
 canvasApron({cap:(p,h,c,...v)=>b.cap(p,h,stain(c),...v),
   facet:(p,c,...v)=>b.facet(p,stain(c),...v)});
 for(const [x,z,r] of o.props){
  if(x===canvasBench[0]&&z===canvasBench[1])continue;
  const i=shadeLampPosts.findIndex(a=>a.pole[0]===x&&a.pole[1]===z);
  if(i<0){
   const {beam,face}=carpentry(b),at=frame(x,0,z,.584);
   // A folded scenery cloth rests on a carved foot, distinct from the
   // two glazed lamps. Its low horizontal shadow leaves the hazard clear.
   beam(at(-.538,.168,0),at(.538,.168,0),.926,.328,'584436');
   for(let k=0;k<4;k++){
    const v=.326+k*.136;
    beam(at(-.538+k*.032,v,0),at(.538-k*.011,v,0),.799,.146,k%2?'886247':'77694e');
   }
   face([at(-.173,.834,-.391),at(.113,.834,-.391),at(.113,.834,.391),at(-.173,.834,.391)],'a77846');
   face([at(-.17,.837,.4),at(.113,.837,.4),at(.128,.201,.49),at(-.182,.191,.49)],'a67953');
   continue;
  }
  const folded=batch();foldedFlats(folded,x,z,r,i===0?1:-1);
  const mesh=folded.bake(m);
  mesh.name='Wings · 收灯'+i;
  group.add(mesh);keepers[i]=mesh;
 }
}

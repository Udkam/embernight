import {Group} from '../../vendor/three.min.js';
import {carpentry,frame,interp} from './festival-joinery.js';
import {scrollAt,scrollSize} from './spring-scroll-terrain.js';
import {sealTime} from './spring-scroll-space.js';
import {mountInkFerry} from './spring-scroll-boat-ferry.js';
import {mountFoldedKit} from './spring-scroll-boat-folds.js';
import {mountBorrowedShadow} from './spring-scroll-boat-shadow.js';

const {sin,cos,PI,min,max}=Math;
function ease(a,b,t){
 const u=min(1,max(0,(t-a)/(b-a)));
 return u*u*(3-2*u);
}

// A folded shell with a dark, empty well. Stations are Z, half breadth,
// gunwale, keel. The prow points along -Z, starboard faces the signer.
const stations=[
 [-1.275,0,.48,.48],[-1.105,.144,.404,.214],[-.897,.286,.319,.049],
 [-.732,.408,.257,-.011],[-.534,.493,.242,-.026],[-.327,.551,.223,-.031],
 [-.041,.58,.196,-.034],[.314,.567,.208,-.031],[.672,.47,.248,-.024],
 [.953,.324,.303,.03],[1.131,.181,.331,.156],[1.275,0,.344,.344]
];
function hull({face}){
 const colors=['24434a','30575a','647970','d8b887','e9d6ae','f4e5bf',
  'a9b49b','61817a','2e5553','203d44','3f6262','75978b'];
 for(const d of [-1,1]){
  const rows=stations.map(([z,w,h,y])=>{
   const p=(u,t)=>[u*d*w,y+(h-y)*t,z];
   return [p(0,0),p(.61,.08),p(.855,.36),p(.94,.61),p(.966,.71),
    p(1,.98),p(.97,1),p(.849,.79),p(.808,.516),p(.54,.364),
    p(.28,.326),p(.067,.351),p(0,.381)];
  });
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i],end=i<4||i>9;
   for(const [k,c] of colors.entries()){
    const color=end&&k===4?'f4e6c2':end&&k===7?'c3c7a8':c;
    face([a[k],a[k+1],b[k+1],b[k]],color,k===5?.111:0,d<0?.89:1);
   }
  }
  // Turn an entire corner back on itself at the stern. Two differently
  // pitched creases leave a long V of dark open water between the lips.
  const lip=rows[8][6],tail=rows[11][6],seam=rows[9][8];
  const dogEar=[d*.11,d<0?.416:.34,.675],end=[d*.026,.171,.838];
  face([lip,seam,dogEar],'6f8c83');
  face([dogEar,seam,tail],d<0?'ecd7aa':'d2c29e');
  face([dogEar,end,tail],'af9671');
  const hem=interp(lip,end,.11);
  face([hem,dogEar,end],d<0?'faeac5':'d8d6b4',.025);
  face([lip,hem,dogEar],'b58552');
  // A cinnabar return fold belongs to the bow paper, not to the letter.
  const nose=rows[0][6],clew=rows[3][6],ridge=[0,.294,-.758];
  const under=[d*.036,.169,-.755];
  const band=interp(nose,clew,.24);
  face([band,clew,ridge],d<0?'ba4d31':'dd6a3f',.05);
  face([clew,under,ridge],d<0?'82392d':'a24732');
  face([nose,band,ridge],'f2c077',.09);
 }
 // One reinforced fold spans the bow. Keep the press completely flat
 // through x=.28..58, z=-.71..-.35 for the actual palm in poseScrollSign.
 const outline=[[-.367,-.722],[.58,-.722],[.58,-.338],[-.252,-.338],[-.449,-.482]];
 const top=outline.map(([x,z])=>[x,.29,z]),base=outline.map(([x,z])=>[x,.267,z]);
 face(top,'f5e4c3',.046);
 face(base,'78694e');
 for(const [i,p] of top.entries()){
  const j=(i+1)%top.length;
  face([p,top[j],base[j],base[i]],i===1?'c59051':'99744d');
 }
 for(const i of [0,1]){
  const a=base[i],b=base[i?2:4],s=i?1:-1;
  const p=[s*stations[4][1]*.94,.242*.61-.026*.39,-.534];
  face([a,b,p],'c8af82');
  face([p,b,[s*.362,.122,-.347]],'a4906b');
 }
 face([[-.364,.291,-.716],[-.137,.291,-.716],[-.439,.291,-.49]],'b69e7c');
 face([[-.364,.295,-.716],[-.148,.294,-.713],[-.391,.339,-.546]],'e5cc9d');
 face([[-.391,.339,-.546],[-.148,.294,-.713],[-.438,.293,-.493]],'d1b37f');
}

function print({face}){
 // Five separate pads, with a narrower outer pair. The same impression
 // is scaled and turned for the child who once stood at the low clamp.
 function pad(x,z,w,h,angle){
  const at=frame(x,0,z,angle),edge=[];
  for(let j=0;j<14;j++){
   const a=2*PI*j/14;
   edge.push(at(w*cos(a)*(1+.08*sin(3*a)),0,h*sin(a)));
  }
  face(edge,'b33323',.056);
 }
 pad(0,.035,.084,.058,0);
 for(const i of [-2,-1,0,1,2]){
  const a=i*.656;
  pad(.114*sin(a),-.092*cos(a),.026-.002*Math.abs(i),.034,a*.56);
 }
}

// A seven-petal piece of celadon. The blue-grey bevel makes the white
// porcelain legible even on the unbleached paper of the letter.
function porcelain({face,lathe}){
 for(let j=0;j<7;j++){
  const a=j*PI*2/7,at=frame(0,0,0,a);
  const root=at(.01,.01,0),tip=at(.175,.074+.012*sin(j*3),0);
  const mid=at(.106,.032,0);
  for(const d of [-1,1]){
   const l=at(.084,.029,.037*d),r=at(.143,.054,.052*d),rim=at(.145,.067,.044*d);
   face([root,l,r],'456f70');
   face([root,r,tip],'557c77');
   face([root,l,rim,mid],'7eaba1');
   face([l,r,rim],'74a298');
   face([rim,r,tip],'9fc9bb');
   face([mid,rim,tip],d<0?'fff7da':'d7e7ce',.152);
  }
 }
 lathe(frame(0,0,0),[[0,.034],[.042,.049,'976536'],[.068,.027,'f2bb54',.17]],9);
}

// The invitation rides a sloping page before the river opens. Sample
// the actual triangles under both chines, keeping the keel on the
// director's centreline. The seal and departure court itself is level.
function floatBoat(boat,q,b,sway,t){
 const state=q.state||q;
 const c=cos(b.a),s=sin(b.a);
 const h=(u,v)=>scrollAt(state,b.x+c*u-s*v,b.z+s*u+c*v).floor;
 const y=h(0,0),level=Math.abs(b.x)<19&&Math.abs(b.z+scrollSize)<15;
 const pitch=level?0:Math.atan((h(.77,0)-h(-.77,0))/1.54);
 const roll=level?0:Math.atan((h(0,.51)-h(0,-.51))/1.02);
 boat.position.set(b.x,y+.009*sway*sin(2.11*t),b.z);
 boat.rotation.set(pitch+.013*sway*sin(1.71*t),-PI/2-b.a,roll+.024*sway*sin(2.44*t+.62),'YXZ');
}

export function mountScrollBoat({group,batch,light}){
 const mat=light.material();
 Object.assign(mat.uniforms,{printGain:{value:0},gardenSun:{value:0}});
 function model(parent,name,form){
  const b=batch();
  form(carpentry(b));
  const m=b.bake(mat);
  m.name=name;parent.add(m);
  return m;
 }
 const boat=new Group();
 boat.name='ScrollLetterBoat';boat.visible=false;group.add(boat);
 model(boat,'LetterKeel',hull);
 const paw=model(boat,'NewPaw',print),small=paw.clone();
 small.name='OldPaw';boat.add(small);
 small.position.set(.009,.293,-.546);
 small.scale.setScalar(.807);small.rotation.y=.276;
 paw.position.set(.43,.293,-.53);paw.rotation.y=-.134;
 const flower=model(boat,'WindowPorcelain',porcelain);
 flower.position.set(-.019,.291,-.53);
 const ferry=mountInkFerry(group,model);
 const kit=mountFoldedKit(group,model);
 const shadow=mountBorrowedShadow(group,light);
 return function draw(s,t,f){
  const q=s.spring&&f.scroll,b=q?.boat;
  const quiet=f.reduced||f.atlas;
  ferry(s,t,q,quiet);
  kit(q,t,quiet);
  shadow(f.atlas||s.cut||s.death?null:q,t,quiet);
  boat.visible=!!(b?.visible&&!q.combat);
  if(!boat.visible)return;
  const u=q.sign>=0?(t-q.sign)/sealTime:-1;
  const touched=u>=0?u>=.48-1e-9:!!q.signed;
  const lift=touched?(quiet||u<0?1:ease(.48,.64,u)):0;
  const held=u>=.22-1e-9&&u<=.82+1e-9;
  const sway=quiet||held?0:1-ease(0,.22,u)+ease(.82,1,u);
  floatBoat(boat,q,b,sway,t);
  small.visible=q.home==='return';
  paw.visible=touched;
  paw.scale.setScalar(.57+.43*lift);
  flower.visible=q.home==='archive';
  const spread=.64+.36*lift;
  flower.scale.set(spread,1.63-.63*lift,spread);
 };
}

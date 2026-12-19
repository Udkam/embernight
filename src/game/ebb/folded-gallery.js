import {proofEntry,hallReceipt,mountReceipt} from './receipt.js';
import {measureReady} from './measure-return.js';
import {foldRoom,foldWidth,foldView,measuring} from './folded-measure.js';
import {mountRuleCorridor} from './rule-corridor.js';

const slab=(b,loop,lo,hi,c,lit=0)=>{
 b.cap(loop,hi,c,lit);
 loop.forEach((q,i)=>b.side(q,loop[(i+1)%loop.length],lo,hi,c,1,lit));
};
const rect=(x,y,w,d)=>[[x-w,y-d],[x+w,y-d],[x+w,y+d],[x-w,y+d]];
const cut=(x,y,w,d)=>[[x-w*.65,y-d],[x+w*.65,y-d],[x+w,y-d*.45],[x+w,y+d*.45],
 [x+w*.65,y+d],[x-w*.65,y+d],[x-w,y+d*.45],[x-w,y-d*.45]];

// A surveyor in a flared waxed coat, with a split mask and a hinged,
// overlong measuring arm. All dimensions and pigments are made for this actor.
export function rulekeeperKit(T,batch,mat){
 const actor=new T.Group();actor.name='Rulekeeper';
 // The original mask, boots and measuring arm are authored towards -Z.
 // Keep the combat root on +Z like the other actors, and turn the kit
 // inside that root so the rule actually points down the locked lane.
 const facing=new T.Group();facing.rotation.y=Math.PI;actor.add(facing);
 const coat=new T.Group();coat.name='RuleCoat';coat.position.y=.72;facing.add(coat);
 const body=batch(),hem=cut(0,-.08,.73,.36),top=cut(0,0,.44,.27);
 hem.forEach((p,i)=>{
  const j=(i+1)%hem.length;
  body.facet([[p[0],.43,p[1]],[hem[j][0],.43,hem[j][1]],
    [top[j][0],1.59,top[j][1]],[top[i][0],1.59,top[i][1]]],
    i===3||i===4?'b4a17e':'544a45',false);
 });
 slab(body,cut(0,0,.49,.28),1.49,1.74,'8f7055');
 slab(body,cut(0,0,.276,.218),1.73,2.15,'4b514e');
 for(const k of [-1,1])slab(body,cut(k*.111,-.204,.091,.076),1.833,2.086,'dcd6ba',.055);
 slab(body,rect(-.24,-.306,.084,.03),.66,1.46,'52302a');
 const shell=body.bake(mat);shell.name='RulekeeperBody';shell.position.y=-.72;coat.add(shell);
 for(let k=0;k<2;k++){
  const b=batch();slab(b,cut(0,-.053,.133,.22),-.55,.056,'33343e');
  slab(b,rect(0,-.198,.149,.168),-.61,-.475,'534039');
  const pivot=new T.Group();pivot.name='RuleBoot'+k;pivot.position.set(k*.49-.244,.68,0);pivot.add(b.bake(mat));facing.add(pivot);
 }
 const beam=new T.Group();beam.name='RuleBeam';beam.position.set(.49,.49,-.219);coat.add(beam);
 const bar=batch();
 slab(bar,cut(0,-.65,.135,.79),-.045,.045,'b89059');
 for(let i=0;i<11;i++)bar.line([-.125,-.11-i*.113],[i%3===0?.127:.019,-.11-i*.113],.019,.05,'40352f');
 // The brass pin locates the hinge even when the ruler folds edge-on.
 slab(bar,cut(0,-1.24,.174,.174),-.08,.085,'523729');
 slab(bar,cut(0,-1.24,.093,.093),.085,.103,'e2be8b');
 beam.add(bar.bake(mat));
 const leaf=new T.Group();leaf.name='RuleLeaf';leaf.position.z=-1.24;beam.add(leaf);
 const end=batch();slab(end,cut(0,-.57,.099,.63),-.028,.028,'e1bc83');
 for(const z of [-.72,-.88])end.line([-.095,z],[.095,z],.051,.033,'563928');
 leaf.add(end.bake(mat));return actor;
}

function posts(b,x,c,depth=2.2){
 for(const y of [-3.58,3.58]){
  slab(b,cut(x,y,.23,depth*.16),0,2.68,c);
  slab(b,rect(x,y,.36,depth*.2),0,.27,'474941');
 }
 slab(b,rect(x,0,.29,4.0),2.66,2.88,c);
}
function marks(b,x,y,split,c,z=.07){
 const list=split?[-.38,.38]:[0];
 const side=split?-1:1;
 for(const d of list){
   b.line([x-.43*side+d,y-.60],[x+.19*side+d,y],.161,z,c,.145);
   b.line([x+.19*side+d,y],[x-.43*side+d,y+.60],.161,z,c,.145);
 }
}
export function proofNorthWall(wall,plug,header){
 const {first,last,mid,z,clear,width}=proofEntry;
 const north=(b,start,end)=>{
  slab(b,rect((start+end)*.5,z,(end-start)*.5,.42),-.69,1.33,'2a2d30');
  slab(b,rect((start+end)*.5,-13.11,(end-start)*.5,.12),1.33,1.42,'a48d69');
 };
 north(wall,-16.75,first);north(wall,last,16.75);north(plug,first,last);
 const upright=(b,x)=>{
  slab(b,cut(x,-13.5,.36,.49),-.18,2.38,'665a55');
  b.line([x,-13.11],[x+.82,-13.11],.16,1.43,'d4c087',.142);
 };
 for(const x of [-15.5,-9,-2.5,4,10.5,16])upright(x>first&&x<last?plug:wall,x);
 // Post and lintel coexist with the former wall, but only on the banks.
 // The lintel's underside is measured against the ready route's actual floor.
 for(const x of [first-.47,last+.51]){
  slab(header,cut(x,z,.42,.52),-.47,clear+.045,'625b4f');
  slab(header,rect(x,z,.61,.58),clear-.109,clear+.12,'a59476');
 }
 slab(header,rect(mid,z,width*.5+.42,.59),clear,clear+.39,'716052');
 header.line([first-.42,z+.44],[last+.41,z+.44],.105,clear+.47,'bc985d',.042);
}
export function mountRuleHall(T,batch,mat){
 const group=new T.Group(),floor=batch();
 for(const side of [-1,1]){
   const trim=side===-1?'ba9265':'d0d7d1';
   posts(floor,side*22.04,'554f47');
   for(let i=-1;i<=1;i++)marks(floor,side*foldWidth,i*1.76,side===-1,trim);
   for(const y of [-3.07,3.07]){
     floor.line([side*17.2,y],[side*20.62,y],.22,.056,'776a5f',.08);
     floor.line([side*19.18,y],[side*19.18,y*.15],.093,.063,trim,.13);
   }
 }
 floor.line([-18,-2.67],[18,-2.67],.12,.076,'86745c',.08);
 floor.line([-18,2.67],[18,2.67],.12,.076,'86745c',.08);
 const plug=batch(),header=batch();
 proofNorthWall(floor,plug,header);
 group.add(floor.bake(mat));
 const gate=plug.bake(mat),top=header.bake(mat);
 gate.name='ProofNorthClosed154';top.name='ProofNorthLintel154';
 const receipt=mountReceipt(batch,mat,hallReceipt.x-181,hallReceipt.y-129,hallReceipt.angle);
 group.add(gate,top,receipt.group);
 const forward=[];
 for(const copper of [true,false]){
   const shape=batch(),c=copper?'a88459':'9ba097';
   for(let i=-1;i<=1;i++)marks(shape,0,i*1.63,copper,'fff1cd',.085);
   for(const side of [-1,1])for(let i=0;i<5;i++){
      const tx=side*(22+4.2*i);
      posts(shape,tx,c,.86);
      slab(shape,rect(tx,0,2.17,3.14),-.36,-.33,c);
      const shadow=i%2?'37383a':'313a3d';
      slab(shape,rect(tx,-3.74,2.14,.48),-.36,-.27,shadow);
      slab(shape,rect(tx,3.74,2.14,.48),-.36,-.27,shadow);
   }
   const q=shape.bake(mat);q.visible=false;group.add(q);forward.push(q);
 }
 const corridor=mountRuleCorridor(T,batch,group,mat);
 return {group,draw(s,t,frame){
   const b=s.fight,fold=s.id===foldRoom&&measuring(b)?foldView(b.fold):null;
   const open=measureReady(s)&&!fold;
   gate.visible=!open;top.visible=open;receipt.group.visible=!fold;
   receipt.draw(s,t,frame?.reduced);
   corridor(s,open,frame?.reduced);
   forward[0].visible=fold?.arch==='copper';forward[1].visible=fold?.arch==='stone';
 }};
}

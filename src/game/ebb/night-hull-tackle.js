import * as T from '../../vendor/three.min.js';
import {rafts,painterCourse} from './night-hull-plan.js';
import {driftPos,axle} from './drift-layout.js';
import {frame,carpentry,stain} from './festival-joinery.js';
import {yardFinish} from './shipyard-wash.js';

const {sin,cos,PI}=Math;
// The hinge is a real running block in a low through mortise. The blade
// becomes copper only during the gameplay window, and stays below the
// on-screen knot. Pulling it leaves the empty socket in the same wood.
function slipKnot(group,r,batch,mat,foot){
 const {cord:{x,y},eye}=r,[dx,dz]=[eye[0]-x,eye[1]-y],a=Math.atan2(dz,dx);
 const to=frame(x,0,y,a),rope=batch(),hinge=batch(),flash=batch();
 const {beam,face}=carpentry(foot),{beam:lash,cord}=carpentry(rope);
 const {beam:pin}=carpentry(hinge),{beam:hot}=carpentry(flash);
 face([to(-.463,.032,-.264),to(.516,.032,-.287),to(.523,.032,.277),to(-.463,.032,.276)],'30242a');
 for(const k of [-1,1]){
  beam(to(-.342,.068,.25*k),to(.417,.068,.25*k),.067,.129,'997348');
  beam(to(.024,.126,.251*k),to(.202,.181,.251*k),.175,.139,'674634');
  const c=cord(to(.09,.227,.086*k),[eye[0],.474,eye[1]+k*.045],.191,.113,k>0?'98643c':'c09b68',9);
  for(const t of [.198,.293,.727,.799]){
    const [u,w,v]=c(t);
    lash([u-.093*sin(a),w+.062,v+.093*cos(a)],[u+.093*sin(a),w+.062,v-.093*cos(a)],.052,.044,'62523a');
  }
 }
 beam(to(-.379,.104,0),to(-.379,.134,.124),.063,.068,'71553c');
 pin([0,.048,-.321],[0,.048,.321],.126,.142,'946743');
 pin([0,.074,0],[-.54,.172,0],.232,.113,'a97941');
 for(const k of [-1,1])pin([-.035,.145,.081*k],[-.471,.23,.081*k],.052,.042,'ebbf6d',.16);
 hot([-.513,.243,-.159],[-.513,.243,.159],.137,.114,'ffdb71',.918);
 hot([-.338,.246,0],[-.153,.21,0],.136,.071,'e7b059',.69);
 const swivel=new T.Group(),joint=new T.Group(),line=rope.bake(mat),bright=flash.bake(mat);
 joint.add(hinge.bake(mat),bright);swivel.position.set(x,.103,y);swivel.rotation.y=-a;
 swivel.add(joint);group.add(swivel,line);
 const attr=line.geometry.attributes.position,rest=attr.array.slice();
 const len=dx*dx+dz*dz;
 let last=0;
 return (freed,ready,time,reduced)=>{
  line.visible=swivel.visible=!freed;
  bright.visible=ready;
  if(freed)return;
  const quiver=ready&&!reduced?sin(time*5.87+a):0;
  joint.rotation.z=ready?-.721+.061*quiver:0;
  const slack=ready?.22+.041*quiver:0;
  if(last===slack)return;
  last=slack;
  for(let j=0;j<rest.length;j+=3){
    const t=((rest[j]-x)*dx+(rest[j+2]-y)*dz)/len;
    const bow=slack*Math.max(0,4*t*(1-t));
    attr.array[j]=rest[j]-sin(a)*bow;
    attr.array[j+1]=rest[j+1]+.624*bow;
    attr.array[j+2]=rest[j+2]+cos(a)*bow;
  }
  attr.needsUpdate=true;
 };
}
function spindle(group,batch,mat,foot){
 const {x,y}=axle,base=frame(x,0,y,-.49),{beam,face}=carpentry(foot);
 const wheel=batch(),split=batch(),{lathe,beam:bar}=carpentry(wheel),{beam:chip}=carpentry(split);
 face([base(-.671,.041,-.392),base(.786,.041,-.391),base(.703,.041,.397),base(-.726,.041,.39)],'2b2225');
 for(const k of [-1,1]){
  beam(base(k*.562,.142,-.427),base(k*.562,.126,.41),.211,.214,'694436');
  beam(base(k*.562,.277,-.256),base(k*.562,.277,.213),.252,.116,'aa7346');
  chip(base(k*.698,.301,0),base(k*.283,.229,.096*k),.165,.212,'be8549');
  chip(base(k*.368,.276,.089*k),base(k*.273,.274,.41*k),.053,.099,'f4be64',.106);
 }
 const axis=(u,h,v)=>base(h,.444+u,v);
 lathe(axis,[[-.827,.085],[-.754,.158,'c28751'],[-.66,.158,'95643a'],[-.43,.115,'704638'],
  [-.39,.22,'be9154'],[.32,.227,'765037'],[.39,.211,'a46a35'],[.45,.136,'c69b62'],
  [.756,.126,'89643a'],[.835,.09,'c8803a']],12);
 for(let i=0;i<6;i++){
  const a=i*PI/3;
  bar(axis(.232*cos(a),-.294,.232*sin(a)),axis(.231*cos(a),.294,.231*sin(a)),.137,.123,'bf9148',.067);
 }
 bar(axis(-.23,-.249,0),axis(.421,-.227,0),.122,.151,'e6be6c',.184);
 bar(axis(.421,-.29,0),axis(.421,.417,0),.143,.147,'bf8444',.136);
 const live=wheel.bake(mat),broken=split.bake(mat);group.add(live,broken);
 return cut=>{live.visible=!cut;broken.visible=cut;};
}
export function runningLines(group,batch,mat){
 const fittings=batch(),catches=rafts.map(r=>slipKnot(group,r,batch,mat,fittings));
 const spin=spindle(group,batch,mat,fittings);
 group.add(fittings.bake(mat));
 return (q,actions,result,time,reduced)=>{
  const fast=q?!!q.axle:result==='fast';
  spin(fast);
  catches.forEach((set,i)=>set(fast||(q?!!(q.cords&(1<<i)):result==='lights'),
    actions.some(a=>a.n===i&&a.on),time,reduced));
 };
}

export function mountPainter(way,batch,light,anchor){
 const b=batch(),{beam,face,cord}=carpentry(b),{w,at,last}=painterCourse(way);
 const planks=['996842','9f724c','8b5c3c','ae8155','906441','9f7450'];
 // Fold the mitre at the surveyed turn. At the far end the last board
 // tucks 12 cm under both gunwale edges, below the moving skin.
 function pt(i,t,v,h=0){
   const fraction=(v+w)/(2*w);
   const end=i===0?1:last[0]+fraction*(last[1]-last[0])+.012;
   return at(i,t*end,v,h-(i===1?.027*t*t:0));
 }
 for(const i of [0,1]){
   const count=i?14:23;
   const dark='45312b';
   face([pt(i,0,-w,-.034),pt(i,1,-w,-.034),pt(i,1,w,-.034),pt(i,0,w,-.034)],dark);
   for(let j=0;j<count;j++){
    const p=(u,v,h=.004)=>pt(i,(j+u)/count,v,h);
    const c=planks[(i+j*5)%planks.length];
    face([p(.026,-w),p(.982,-w),p(.982,w),p(.026,w)],c,0,1-.067*sin(j*3.61));
    for(const k of [-1,1]){
     const o=w*k;
     face([p(.026,o,-.166),p(.982,o,-.166),p(.982,o),p(.026,o)],'74523d');
     if((j+2*i)%3===1)beam(p(.457,o-k*.342,.022),p(.538,o-k*.342,.022),.077,.042,'60452e');
    }
   }
   for(const k of [-1,1]){
    const v=w*k,num=i?3:5;
    const side=(t,h,a=0)=>pt(i,t,v-a*k,h);
    face([side(0,-.746),side(1,-.746),side(1,-.167),side(0,-.167)],'503730');
    beam(side(0,-.51,.033),side(1,-.51,.033),.137,.093,'78523b');
    beam(side(0,.043,.098),side(1,.043,.098),.176,.123,'60392b');
    beam(side(0,.114,.128),side(1,.114,.128),.059,.023,'c2925e');
    for(let j=0;j<num;j++){
     const a=j/num,z=(j+1)/num;
     const h=.349+sin((j+i)*2.01)*.096;
     beam(side(a,-.663),side(z,-.427),.175,.191,'604033');
     beam(side(a,-.332),side(a,h),.147,.151,'6b4b34');
     const first=i===0&&!j&&k===1;
     if(first)continue;
     cord(side(a,h),side(z,j+1===num?.262:.349+sin((j+i+1)*2.01)*.096),.171,.068,'92683c',5);
    }
   }
 }
 const hinge=at(0,1,0,.022);
 for(const k of [-1,1]){
  const v=k*(w-.591);
  beam(pt(0,.955,v,.013),pt(1,.075,v,.013),.274,.052,'6a472f');
  beam(pt(0,.962,v,.041),pt(1,.069,v,.041),.181,.023,'b5824b');
 }
 b.ring([hinge[0],hinge[2]],.219,.133,.041,stain('603c2f'),10,.018);
 const eye=at(0,.222,w,.316);
 beam(anchor,eye,.089,.082,'bf8c50');
 cord(eye,pt(0,.398,w,.43),.116,.066,'bd8846',5);
 const mesh=b.bake(yardFinish(light));
 mesh.position.set(driftPos[0],0,driftPos[1]);mesh.name='NightPainter';
 return mesh;
}

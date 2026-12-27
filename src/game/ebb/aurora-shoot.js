import {Group} from '../../vendor/three.min.js';
import {carpentry,frame} from './festival-joinery.js';
import {graftKind,graftCuttable,graftTip,graftCenter} from './grafted-bud.js';
const {sin,cos,PI,min,max}=Math;
const clip=n=>max(0,min(1,n));
const ease=t=>clip(t)**2*(3-2*clip(t));
// A successful ordinary cut in swordsman.js emits this mark at the neck.
// The stroke itself can already be gone when a display frame arrives.
export const graftBreak=f=>f.kind==='smash'&&f.tone==='mint'&&f.r===1.06&&f.t<f.time;

// Local +X is the direction of growth. The neck at x=0 sits on the
// exact cut point. The outer leaves can open without moving that target.
function bud(socket,left,right){
 const {lathe,beam}=carpentry(socket);
 lathe(frame(0,0,0),[[.026,.256],[.113,.302,'624331'],[.196,.149,'936440'],
  [.313,.112,'553922'],[.374,.148,'ddaf64'],[.437,.156,'d6f2b0',.396],
  [.548,.109,'91bc77',.231],[.621,.023,'e7f9ca',.327]],9);
 for(const s of [-1,1]){
  const {face}=carpentry(s<0?left:right);
  const rows=[];
  for(let i=0;i<=7;i++){
   const t=i/7,w=.231*max(0,sin(PI*t))**.69;
   const axis=.064+t*t*.347-.127*sin(t*PI);
   const at=(k,h)=>[axis+w*k,t*(s<0?.671:.79)+h,s*(t*.288+w*.41-.057*t*t)];
   rows.push([at(-1,0),at(0,.052),at(.219,.041),at(1,.01)]);
  }
  for(let i=1;i<rows.length;i++)for(let k=0;k<3;k++){
   const a=rows[i-1],b=rows[i];
   face([a[k],a[k+1],b[k+1],b[k]],k===1?'f5fac5':k?'86ad61':'99d895',k===1?.312:.154);
  }
  // Pale fresh graft at the cut: a single visible break in the neck.
  beam([-.058,.376,s*.133],[.053,.459,s*.115],.043,.031,'e9ffc9',.284);
 }
}

// Bake a tapering woody taproot once. Each row stores a fraction of the
// *visible* length plus lateral offset, so the branches cannot pop past the
// current front at a change of approach, frame rate or assist setting.
function radicle(b){
 const {face}=carpentry(b);
 const rows=[];
 for(let i=0;i<=28;i++){
  const u=i/28,wave=sin(PI*u),turn=.053*sin(13.21*u)*wave;
  const w=.181*(1-u**2)+.017;
  const at=(v,h)=>[u,.021+h*(.416+.193*sin(u*PI*2.7)**2)*(.267+.733*wave),turn+w*v];
  rows.push([at(-1,-.19),at(-.943,.597),at(-.251,1),at(.337,.912),at(.951,.599),at(1,-.15)]);
  if(!i)continue;
  const prev=rows[i-1],q=rows[i];
  for(const [k,c]of ['473022','89523a','b98956','69412b','39251c'].entries())
   face([prev[k],q[k],q[k+1],prev[k+1]],c,0,.947+.123*sin(i*1.193+k));
  if(i%3===1){
   const side=i%2?1:-1,tip=min(1,u+.093),lift=.056+.073*cos(i*.724)**2;
   const eye=q[side>0?3:2],toe=[tip,.063,.532*side],rib=[u,.117+lift,.323*side];
   face([eye,rib,toe,q[side>0?4:1]],'75442d');
   face([eye,rib,toe,[u,.157+lift,.301*side]],'d39a5a');
   face([eye,[min(1,u+.074),.166+lift,.23*side],rib],'99653c');
  }
 }
}
export function mountGraftedShoot(o,batch,mat,group){
 const base=new Group(),neck=batch(),west=batch(),east=batch(),runner=batch();
 base.name='PlantedGraft';base.visible=false;group.add(base);
 bud(neck,west,east);radicle(runner);
 const mount=(b,name)=>{const m=b.bake(mat);m.name=name;base.add(m);return m;};
 const socket=mount(neck,'GraftEye'),left=mount(west,'FirstLeaf'),right=mount(east,'SecondLeaf');
 const root=mount(runner,'GraftTaproot');
 root.frustumCulled=false;
 const positions=root.geometry?.attributes?.position;
 const source=positions?.array.slice();
 let owner,battle,mark,then,previous=-1;
 function stretch(z,length){
  if(!positions||previous===length)return;
  previous=length;
  const rise=ease(length/.641);
  for(let j=0;j<positions.count;j++){
   const u=source[j*3]*length;
   positions.setXYZ(j,u,source[j*3+1]*rise,source[j*3+2]*rise+graftCenter(z,u));
  }
  positions.needsUpdate=true;
  root.geometry.computeVertexNormals();
 }
 return (s,f)=>{
  const active=s.id===o.id&&s.fight&&!s.fight.waiting&&!s.death&&!s.ending&&!s.cut&&!f.frontGarden;
  if(!active||s!==owner||battle!==s.fight||then>s.now){
   mark=null;previous=-1;
  }
  owner=s;then=s.now;battle=s.fight;
  if(!active){base.visible=false;return;}
  const z=s.fight.strokes?.find(q=>q.kind===graftKind&&!q.cut&&!q.hit&&q.t<q.life);
  if(z&&z!==mark){mark=z;previous=-1;}
  const snap=!z&&mark?.cut&&!f.reduced&&s.fx?.find(v=>graftBreak(v)&&v.x===mark.x&&v.y===mark.y);
  // Never continue to extend a removed root or replay a cut on reload.
  // Use the age of the same effect as the flying splinters.
  if(!z&&(!snap||snap.t>=.334)){mark=null;base.visible=false;return;}
  const grown=ease(mark.t/.419),fade=snap?snap.t/.334:0;
  base.visible=true;base.position.set(mark.x-o.x,0,mark.y-o.y);base.rotation.y=-mark.a;
  const can=!!z&&graftCuttable(s,z);
  const strain=f.reduced?.86:ease((mark.t-.087)/mark.wind);
  const life=can?(f.reduced?1:.674+.326*grown):.271;
  const open=can?.128+.731*strain:snap?.831:.026;
  socket.scale.set(1-fade,life*(1-fade),1-fade);
  for(const [i,leaf]of [[-1,left],[1,right]]){
   const cut=4*fade*(1-fade);
   const size=snap?1-fade*fade:life;
   leaf.visible=can||!!snap;
   leaf.scale.setScalar(size);
   leaf.position.set(.273*fade,.387*size+.306*cut,i*(.086+.683*fade));
   leaf.rotation.set(i*(open+1.83*fade),i*(.241+.273*strain),-.172*strain-.67*fade,'YXZ');
  }
  const length=graftTip(mark);
  root.visible=length>.025&&!snap;
  if(root.visible)stretch(mark,length);
 };
}

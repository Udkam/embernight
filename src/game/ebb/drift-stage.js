import * as T from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {driftId,deckBoundary,roofs,roofSurvey,cables,axle,crankLocal,driftNoteLocal} from './drift-layout.js';
import {frame,interp,carpentry,stain} from './festival-joinery.js';
import {deckPose,driftActions} from './drift.js';
import {clamp} from '../land.js';

function ridge(r,mat){
  const verts=[],norm=[],uv=[],color=[];
  const step=24,left=r.x-r.w-r.side,top=r.y-r.top-r.ramp;
  const cell=(x,y)=>[left+2*(r.w+r.side)*x/step,top+2*(r.top+r.ramp)*y/step];
  const vertex=([x,z],t,coat)=>{
    const height=roofSurvey(r,x,z);
    const n=new T.Vector3(roofSurvey(r,x-.027,z)-roofSurvey(r,x+.027,z),.054,
      roofSurvey(r,x,z-.027)-roofSurvey(r,x,z+.027)).normalize();
    verts.push(x,height+.027,z);norm.push(n.x,n.y,n.z);uv.push(.79,.973);
    color.push(.053*coat+.128*t,.099*coat+.094*t,.116*coat+.073*t,1);
  };
  for(let y=0;y<step;y++)for(let x=0;x<step;x++){
    const a=cell(x,y),b=cell(x+1,y),c=cell(x+1,y+1),d=cell(x,y+1);
    const trim=x<2||x>step-3||y===0||y===step-1?.68:0,coat=(y%3?1:.82)*(x%6?.897:1);
    for(const p of [a,d,b,b,d,c])vertex(p,trim,coat);
  }
  const g=new T.BufferGeometry();
  for(const [k,v,n] of [['position',verts,3],['normal',norm,3],['uv',uv,2],['color',color,4]])
    g.setAttribute(k,new T.BufferAttribute(new Float32Array(v),n));
  return new T.Mesh(g,mat);
}

// One existing control pays out a physical line toward its real gated berth.
// Height .04 is a recessed deck groove, not a new walkable rail or obstacle.
export function berthRig(way,x,y){
 const local=([a,b])=>[a-x,b-y], [p,q]=way.points.map(local), dx=q[0]-p[0],dz=q[1]-p[1];
 const l=Math.hypot(dx,dz), n=[dz/l,-dx/l];
 const to=(u,v,h)=>[p[0]+dx*u/l+n[0]*v,h,p[1]+dz*u/l+n[1]*v];
 const spool=[crankLocal.x+.68,.78,crankLocal.y+.26], grooved=[4.61,.048,-2.03];
 const throat=to(-.49,1.29,.047),anchor=to(2.1,way.width*.5-.25,.18);
 return {spool,grooved,throat,anchor,open:[spool,[4.22,.087,-2.37],grooved,[5.23,.049,-.39],throat,anchor],
   closed:[spool,[4.18,.11,-2.32],grooved,[4.28,.027,-1.84],[4.04,.027,-1.98],
   [4.06,.027,-2.23],[4.32,.027,-2.46],[4.58,.027,-2.37]]};
}
function rigLine(b,points,open){
 const {beam}=carpentry(b);
 for(let i=1;i<points.length;i++){
  const a=points[i-1],z=points[i];
  const n=Math.max(1,Math.round(Math.hypot(z[0]-a[0],z[2]-a[2])/.228));
  for(let j=0;j<n;j++){
   const c=open?['e1b674','f6d68d','dab67a']:['986a39','ce9554','b98046'];
   beam(interp(a,z,j/n),interp(a,z,(j+1)/n),.122,.102,c[j%3],.036);
  }
 }
}
// The strop winds over a horizontal axle just above the service hatch.
// Both grips clear the player's body at the operating point. One rests
// high on the left cheek. The other hangs over the hauling eye.
function windlass(group,batch,mat){
 const a=.354,base=frame(crankLocal.x,0,crankLocal.y,a);
 const feet=batch(),drum=batch();
 const {beam,face}=carpentry(feet);
 const spin=carpentry(drum);
 for(const side of [-1,1]){
  const u=side*.933;
  for(const dz of [-.424,.424]){
   beam(base(u,.083,dz),base(u,.593,.0),.207,.218,'87512e');
   beam(base(u,.113,dz*1.064),base(u,.169,dz),.236,.245,'c59348');
  }
  beam(base(u,.172,-.565),base(u,.172,.565),.21,.209,'553320');
  beam(base(u,.619,-.231),base(u,.619,.231),.251,.192,'60432a');
  for(const offset of [-.105,.105]){
   const pt=(t,r)=>base(u+offset,.57+Math.cos(t)*r,Math.sin(t)*r);
   for(let k=0;k<6;k++){
    const t=2.48*(k/6-.5),n=t+2.48/6;
    face([pt(t,.213),pt(n,.213),pt(n,.143),pt(t,.143)],'d59745');
    if(offset>0)face([pt(t,.213),pt(n,.213),base(u-offset,.57+Math.cos(n)*.213,Math.sin(n)*.213),base(u-offset,.57+Math.cos(t)*.213,Math.sin(t)*.213)],'bb8143');
   }
  }
 }
 // Geometry in the moving component is relative to the spindle centre.
 const shaft=(u,t,r)=>[u,r*Math.cos(t),r*Math.sin(t)];
 spin.beam([-1.263,0,0],[1.264,0,0],.181,.183,'96663c');
 const barrel=(layers,n)=>{
  for(let k=0;k<n;k++){
   const t=2*Math.PI*k/n,p=2*Math.PI*(k+1)/n;
   for(let j=1;j<layers.length;j++){
    const [x,h]=layers[j-1],[y,r,c,lit=0]=layers[j];
    spin.face([shaft(x,t,h),shaft(y,t,r),shaft(y,p,r),shaft(x,p,h)],c,lit,.971+.095*Math.sin(2.31*k));
   }
  }
 };
 barrel([[-.829,.11],[-.829,.306,'714227'],[-.736,.311,'b58149'],[-.685,.182,'844625'],[.699,.182,'42281d'],[.734,.321,'7d4826'],[.826,.321,'d5a058'],[.826,.106,'56341d']],12);
 for(let j=0;j<12;j++){
  const x=j*.112-.664;
  barrel([[x,.185],[x+.035,.248,'7a542f'],[x+.093,.254,'d39e58'],[x+.111,.185,'966337']],12);
 }
 for(const side of [-1,1]){
  const u=side*1.186;
  const at=(t,r)=>shaft(u,t,r);
  for(let k=0;k<12;k++){
   const t=k*Math.PI/6,n=t+Math.PI/6;
   spin.beam(at(t,.462),at(n,.462),.097,.127,'d49744');
   if(k%2===0)spin.beam(at(t,.043),at(t,.439),.057,.066,'b4813e');
  }
  const handle=side<0?-.286:2.46;
  spin.beam(at(handle,.396),at(handle,.538),.093,.132,'704120');
  spin.beam(at(handle,.538),shaft(u+side*.471,handle,.538),.159,.151,'efb149',.127);
  spin.beam(shaft(u+side*.426,handle,.538),shaft(u+side*.538,handle,.538),.193,.188,'e7ca83',.31);
 }
 const cheeks=feet.bake(mat),spindle=drum.bake(mat),orientation=new T.Group();
 cheeks.name='WinchCheeks';spindle.name='HaulDrum';
 orientation.position.set(...base(0,.572,0));
 orientation.rotation.y=-a;orientation.add(spindle);
 group.add(cheeks,orientation);
 return spindle;
}

export function mountTrestleRig(o,group,mat,batch,way){
 const spindle=windlass(group,batch,mat);
 const at=berthRig(way,o.x,o.y),off=batch(),on=batch(),guide=batch(),eye=batch();
 rigLine(off,at.closed,false);rigLine(on,at.open,true);
 const plate=(b,[x,h,y],r)=>{
   b.ring([x,y],r,.067,h-.017,stain('c48852'),12,.035);
   b.line([x-r,y],[x+r,y],.072,h-.024,stain('605048'));
 };
 plate(guide,at.grooved,.23);plate(eye,at.throat,.26);
 // Only the eye in the actual landing can carry this strop. When the
 // berth is submerged there is no visible fitting suspended in the air.
 const [x,h,y]=at.anchor;
 eye.ring([x,y],.146,.062,h+.014,stain('b38b51'),12,.035);
 eye.ring([x,y],.146,.065,h-.082,stain('735139'),12);
 eye.line([x-.1,y],[x+.1,y],.084,h+.012,stain('d3aa73'),.064);
 const loose=off.bake(mat),taut=on.bake(mat),landing=eye.bake(mat);
 loose.name='CoiledPainter';taut.name='PaidPainter';landing.name='LandingEye';
 group.add(loose,taut,landing,guide.bake(mat));
 const attr=taut.geometry.attributes.position,rest=attr.array.slice();
 let last=0;
 return ({open,pull})=>{
   loose.visible=!open;taut.visible=landing.visible=open;
   spindle.rotation.x=open?-pull*(Math.PI*2+.697):0;
   // The slack is taken up along the length of the paid line. Pin both
   // ends, even halfway through a rapid input, and settle without drift.
   const slack=open?1-pull:0;
   if(slack===last)return;
   last=slack;
   for(let i=0;i<rest.length;i+=3){
    const t=clamp((rest[i+2]-at.grooved[2])/(at.anchor[2]-at.grooved[2]));
    const swing=4*t*(1-t)*slack;
    attr.array[i]=rest[i]-.59*swing;
    attr.array[i+1]=rest[i+1]+.39*swing;
   }
   attr.needsUpdate=true;
 };
}

export function driftNoteMode(s){
 const outcome=s.tide?.arc?.driftResult;
 if(s.id!==driftId||s.fight||!s.done?.[driftId]||!outcome)return null;
 return {outcome,paper:!s.tide.arc.driftMail};
}
function mountBerthNote(batch,mat){
 const tray=batch(),sheet=batch(),{x,y}=driftNoteLocal;
 // Clip it to the existing stern rail outside the walking line. This shared
 // reach point stays inboard; the cloth-backed paper isn't a floor decal.
 const at=(u,v,k)=>[x+u+.16*v,.925+v*.67,y+1.88-v*.48+k];
 function leaf(b,u,v,w,h,k,c,lit=0){
  const q=[at(u-w,v-h,k),at(u+w,v-h,k),at(u+w,v+h,k),at(u-w,v+h,k)];
  b.facet(q,c,false,lit);b.facet(q.toReversed(),c,false,lit);
 }
 leaf(tray,0,0,.71,.48,0,'4e3530');leaf(tray,0,0,.635,.409,.017,'715847');
 leaf(tray,0,.397,.54,.037,.061,'b48858',.21);
 leaf(sheet,0,-.02,.553,.342,.043,'e1b47a',.34);
 leaf(sheet,.012,-.016,.493,.285,.047,'f0cf98',.32);
 for(let i=0;i<4;i++)leaf(sheet,-.019,-.182+i*.091,.335-.045*(i&1),.016,.053,'6b5348');
 leaf(sheet,.346,.173,.098,.064,.058,'a15c4e',.06);
 return {base:tray.bake(mat),paper:sheet.bake(mat)};
}
export function mountDrift(o,group,put,mat,batch){
  if(o.id!==driftId)return null;
  const deck=new T.Group();group.add(deck);
  deck.add(put('DriftDeckSolid',0,0,1,0));
  const housetops=roofs.map(r=>ridge(r,mat));deck.add(...housetops);
  const tally=mountBerthNote(batch,mat);deck.add(tally.base,tally.paper);
  // Use the convex survey itself. The lightweight Three bundle deliberately
  // omits ShapeGeometry and its curve helpers.
  const fan=deckBoundary.flatMap(([x,z],i)=>{
    const [u,v]=deckBoundary[(i+1)%deckBoundary.length];
    return [0,0,0,u,0,v,x,0,z];
  });
  const surface=new T.BufferGeometry();
  surface.setAttribute('position',new T.BufferAttribute(new Float32Array(fan),3));
  const water=new T.Mesh(surface,new T.MeshBasicMaterial({
    color:0x216779,transparent:true,opacity:.50,depthWrite:false,side:T.DoubleSide,
  }));
  water.renderOrder=2;water.visible=false;water.layers.set(paintOnlyLayer);group.add(water);
  const knots=[];
  for(const {x,y} of [...cables,axle]){
    const shaft=knots.length===3;
    const p=put(shaft?'TurtleCounterweight':'DriftTideLead',x,y,shaft?.64:.93,0);
    deck.add(p);knots.push({p,lever:p.getObjectByName('DriftTideLeadLatch'),vane:p.getObjectByName('DriftTideLeadVane')});
  }
  return {deck,draw(s,frame){
    const pose=deckPose(s),q=s.id===driftId?s.fight?.drift:null;
    deck.position.y=pose?.lift||0;deck.rotation.z=pose?.angle||0;
    water.visible=!!pose&&pose.water>-.813;
    water.position.y=pose?.water||-1.37;
    const mark=driftNoteMode(s);tally.base.visible=!!mark;tally.paper.visible=!!mark?.paper;
    const ready=driftActions(s);
    for(const [i,{p:k,lever,vane}] of knots.entries()){
      k.visible=i<3?!(q?.cords&(1<<i))&&!(!q&&s.tide?.arc?.driftResult==='lights'):!q?.axle&&!(!q&&s.tide?.arc?.driftResult==='fast');
      k.rotation.y=i<3?-.425*i:.319;
      if(!lever)continue;
      const open=ready.some(x=>x.n===i&&x.on);
      const weight=clamp(-(q?.roll||0)*cables[i].side/.101);
      lever.rotation.x=open?-.683:-.274*weight;
      vane.visible=open;
      vane.rotation.x=frame?.reduced?0:.096*Math.sin((s.now||0)*5.319+i);
    }
  }};
}

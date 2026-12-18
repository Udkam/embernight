import * as T from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {mooringId,driftId,deckBoundary,roofs,roofSurvey,cables,axle,crankLocal,driftNoteLocal} from './drift-layout.js';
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
function rigLine(b,points,tint){
 const r=.064;
 for(let i=1;i<points.length;i++){
   const a=points[i-1],z=points[i],dx=z[0]-a[0],dy=z[2]-a[2],d=Math.hypot(dx,dy),x=-dy/d*r,y=dx/d*r;
   const a0=[a[0]+x,a[1],a[2]+y],a1=[a[0]-x,a[1],a[2]-y],z0=[z[0]+x,z[1],z[2]+y],z1=[z[0]-x,z[1],z[2]-y];
   b.facet([a0,z0,z1,a1],tint,true,.08,.98);
   b.facet([a1,z1,[z[0],z[1]-.056,z[2]],[a[0],a[1]-.056,a[2]]],'6b513e',false,0,.88);
 }
}
export function mountTrestleRig(o,group,put,mat,batch,way,isOpen){
 if(o.id!==mooringId)return ()=>{};
 const wheel=put('TurtleCounterweight',crankLocal.x,crankLocal.y,.91,-.359).getObjectByName('TurtleCounterweightLid');
 const at=berthRig(way,o.x,o.y), off=batch(),on=batch(),guide=batch();
 rigLine(off,at.closed,'c9a277');rigLine(on,at.open,'ecd39d');
 const plate=([x,h,y],r)=>{
   guide.ring([x,y],r,.067,h-.017,'b88d62',12,.15);
   guide.line([x-r,y],[x+r,y],.072,h-.024,'605048');
 };
 plate(at.grooved,.23);plate(at.throat,.26);
 // The line ends in a low forged cleat in the already rail-side part of
 // the landing, not in the air or across the clear walking centre.
 const [x,h,y]=at.anchor;
 guide.ring([x,y],.146,.062,h+.014,'a77c56',12,.07);
 guide.ring([x,y],.146,.065,h-.082,'625143',12);
 guide.line([x-.1,y],[x+.1,y],.084,h+.012,'d3aa73',.1);
 const loose=off.bake(mat),taut=on.bake(mat);group.add(loose,taut,guide.bake(mat));
 let before=null,start=0;
 return (s,frame)=>{
   const open=isOpen(s);if(before===false&&open)start=s.now;
   if(!open)start=0;
   before=open;loose.visible=!open;taut.visible=open;
   if(wheel){const u=start&&!frame.reduced?clamp((s.now-start)/.78):1;
     wheel.rotation.x=open?.88+(u*u*(3-2*u))*Math.PI*2:0;
   }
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

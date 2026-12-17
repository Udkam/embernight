import * as T from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {mooringId,driftId,deckBoundary,roofs,roofSurvey,cables,axle,crankLocal} from './drift-layout.js';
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

export function mountDrift(o,group,put,mat){
  if(o.id===mooringId){
    put('TurtleCounterweight',crankLocal.x,crankLocal.y,.91,-.359);
    return null;
  }
  if(o.id!==driftId)return null;
  const deck=new T.Group();group.add(deck);
  deck.add(put('DriftDeckSolid',0,0,1,0));
  const housetops=roofs.map(r=>ridge(r,mat));deck.add(...housetops);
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

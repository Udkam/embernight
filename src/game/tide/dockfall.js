// Rafts and falling loads are real, reusable Sculta assemblies. The same
// world coordinates drive the ink silhouettes and the player contact test.
import { sin, cos, dist, clear, areas, clamp } from '../land.js';
import {refugeLayout,setRefuge} from './keel-yard-raft.js';

export function rainPositions(a) {
  const drops=[];
  // Leave the floating buoys free, even where several fuse into a single
  // island of light. Positions never depend on the camera or RNG stream.
  for(let i=-2;i<=2;i++)for(let j=-3;j<=3;j++){
    const q={x:areas.Keel.x+3.867*j+cos(7*i+j)*.716,y:areas.Keel.y+3.76*i+sin(i+j*4)*.836};
    if(!clear(q,1.219,'Keel')||a.rafts.some(o=>dist(o,q)<o.r+1.273))continue;
    const id=(i+2)*7+j+3;
    drops.push({...q,ship:id%9===1,tun:id%9!==1 && id%3===0,yaw:.184*id,time:.58+.028*(id%4)});
  }
  return drops;
}

export function rigDock(make) {
  const fleet=[],crates=[],floats=[],drums=[];
  let storm=null, loads=[];
  const show=(list,i,key)=>{
    if(!list[i]){
      const {root,parts,mat}=make(key);
      root.userData.coat=mat;
      if(key!=='Raft'){mat.transparent=true;mat.side=0;}
      if(key==='ArkBarge')parts.ArkBoom.visible=false;
      list.push(root);
    }
    const m=list[i];
    m.visible=true;
    return m;
  };
  return function dock(s,t,frame){
    for(const list of [fleet,crates,floats,drums])for(const m of list)m.visible=false;
    const a=!frame.wardrobe && s.fight?.key==='ark' && s.enemies[0]?.attack;
    if(a?.id!=='holdfast'||a.stage==='recover'){storm=null;return [];}
    const fresh=storm!==a.rafts;
    if(fresh){loads=rainPositions(a);storm=a.rafts;}
    // The damage test runs through the last live tick (.425 on the
    // 120 Hz clock). Fade the cargo on its own clock, never the refuge.
    const remain=a.stage==='wind'?a.left:-a.live;
    for(const [i,layout] of refugeLayout(a.rafts).entries()){
      const board=show(floats,i,'Raft');
      if(fresh)setRefuge(board,layout);
      if(!layout){board.visible=false;continue;}
      const {q}=layout;
      const drift=frame.reduced?0:.008*sin(t*4.63);
      board.position.set(q.x,.031+drift,q.y);
      board.rotation.y=0;
      board.scale.setScalar(1);
    }
    let ship=0, cargo=0, tun=0;
    if(remain<.721)for(const q of loads){
      if(remain>q.time)continue;
      const m=q.ship?show(fleet,ship++,'ArkBarge'):q.tun?show(drums,tun++,'Tun'):show(crates,cargo++,'ArkLoad');
      const left=clamp(remain/q.time),hit=clamp(-remain/.382);
      const size=(q.ship?.873:q.tun?1.158:1.082+.321*sin(q.yaw)**2)*(1-hit*hit);
      m.scale.setScalar(Math.max(.014,size));
      m.rotation.set(-left*.54,q.yaw+left*.659,(q.ship?-.047:q.tun?3.421:1.314)*left+.437*hit);
      const z=(q.ship?.143:.763)+16.92*(1-(1-left)**2)-hit*1.42;
      m.position.set(q.x,z,q.y);
      // Falling silhouettes can cross a safe zone long before the cargo
      // arrives. Preserve the view along the actual orthographic sightline.
      const project={x:q.x,y:q.y-z/Math.tan(frame.phi)};
      const room=Math.min(dist(project,s.p)-1.06,...a.rafts.map(p=>dist(p,project)-p.r));
      m.userData.coat.uniforms.fade.value=.069+.89*clamp((room-.175)/1.181);
    }
    return loads;
  };
}

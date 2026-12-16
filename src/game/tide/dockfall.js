// Rafts and falling loads are real, reusable Sculta assemblies. The same
// world coordinates drive the ink silhouettes and the player contact test.
import { sin, cos, ahead, dist, clear, areas, clamp } from '../land.js';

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
  return function dock(s,t,frame,beams){
    for(const list of [fleet,crates,floats,drums])for(const m of list)m.visible=false;
    const a=!frame.wardrobe && s.fight?.key==='ark' && s.enemies[0]?.attack;
    if(a?.id!=='holdfast'){storm=null;return [];}
    if(storm!==a){loads=rainPositions(a);storm=a;}
    const remain=a.stage==='wind'?a.left:a.stage==='live'?-a.live:-1;
    if(remain<-.421)return [];
    for(const [i,q] of a.rafts.entries()){
      const u=clamp(a.winded/.367)*clamp((remain+.42)/.301);
      const board=show(floats,i,'Raft');
      board.position.set(q.x,.024+.01*sin(t*5.722+i)-.541*(1-u)**2,q.y);
      board.rotation.y=Math.PI-.124;
      board.scale.setScalar(.867+.133*u);
      for(const dir of [-1,1]){
        const pt=ahead(q,-board.rotation.y,dir*1.851);
        beams.push({...pt,z:1.06,w:-1.336});
      }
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

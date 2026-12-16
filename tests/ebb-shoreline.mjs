import {names,islands,crossings,heart,last,creeks} from '../src/game/ebb/delta.js';
import {areas,clear,inside,dist,lineDist,tideLand} from '../src/game/land.js';

export function shoreAudit(){
  const issues=[],apart=(a,b)=>a.bounds.some(p=>b.edge.every(q=>(q.x-p.x)*p.nx+(q.y-p.y)*p.ny<=-.46));
  const same=(a,b)=>a.street===b.street||a.street===b.end||a.end===b.street||a.end===b.end;
  const v=([x,y])=>({x,y});
  let at=0;
  const routes=Object.values(crossings);
  for(const [i,id] of names.entries()){
    const o=areas[id];
    const pts=o.edge;
    if(pts.some(p=>p.x<=151||p.x>=600||Math.abs(p.y)>205))issues.push([id,'outside playable/save coordinates']);
    for(const other of names.slice(i+1)){
      const b=areas[other];
      if(!apart(o,b)&&!apart(b,o))issues.push(['overlap',id,other]);
    }
  }
  for(const [i,q] of routes.entries()){
    const key=q.street+'→'+q.end,violations=new Set();
    const around=names.map(k=>areas[k]).filter(r=>![q.street,q.end].includes(r.id)&&dist(r,v(q.points[1]))<61);
    const near=routes.slice(i+1).filter(z=>!same(z,q)&&dist(v(q.points[1]),v(z.points[1]))<64);
    for(let j=1;j<q.points.length;j++)for(let k=0;k<=48;k++){
      const x=v(q.points[j-1]),y=v(q.points[j]),p={x:x.x+(y.x-x.x)*k/48,y:x.y+(y.y-x.y)*k/48,floor:0};at++;
      if(!tideLand.support(p,.478,p))violations.add('no support');
      for(const o of around)if(inside(o,p,-q.width*.52))violations.add('hits '+o.id);
      for(const r of near){
        for(let t=1;t<r.points.length;t++)if(lineDist(p,v(r.points[t-1]),v(r.points[t]))<(q.width+r.width)*.5+.2)violations.add('crosses '+r.street+'→'+r.end);
      }
    }
    if(violations.size)issues.push([key,...violations]);
  }
  return {islands:names.length,bridges:routes.length,points:at,issues};
}
if(process.argv[1]?.endsWith('ebb-shoreline.mjs'))console.log(shoreAudit());

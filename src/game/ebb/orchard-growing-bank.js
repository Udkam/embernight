import * as T from '../../vendor/three.min.js';
import {finished} from './delta.js';

export const orchardBed=q=>q.type==='DawnBower'||q.i===1&&q.type===0;

export function orchardSeedState(s){
  return finished(s,'Aurora')?'opened':'folded';
}

// Real growing trays occupy the bower's apparent doorway, beyond the
// retaining rail. Its arch survives as a vine support, not a usable exit.
export function mountOrchardBeds(o,q,batch,mat,group){
  const shell=batch(),lush=batch(),ox=q.type==='DawnBower'?-.18:.16;
  const point=(x,y,h)=>[q.cx+q.ny*x+q.nx*y,h,q.cy-q.nx*x+q.ny*y];
  const top=(b,l,f,r,k,h,c,glow=0)=>b.facet([point(l,f,h),point(r,f,h),point(r,k,h),point(l,k,h)],c,true,glow);
  const front=(b,l,f,r,h0,h,c)=>b.facet([point(l,f,h0),point(r,f,h0),point(r,f,h),point(l,f,h)],c,false,0,.91);
  const box=(x,z,w,depth)=>{
    const l=x-w/2,r=x+w/2,f=z-depth/2,k=z+depth/2;
    front(shell,l,f,r,-.281,.096,'705844');
    front(shell,r,k,l,-.281,.096,'826650');
    shell.facet([point(l,k,-.28),point(l,f,-.28),point(l,f,.096),point(l,k,.096)],'715340',false,0,.9);
    shell.facet([point(r,f,-.28),point(r,k,-.28),point(r,k,.096),point(r,f,.096)],'715340',false,0,.86);
    top(shell,l,f,r,k,.112,'a48862');
    top(shell,l+.075,f+.08,r-.075,k-.08,.123,'392e31');
    for(let i=0;i<Math.floor(w/.27);i++){
      const px=l+.17+i*.25,pz=z+.035*Math.cos(i*2.43),h=.25+.16*Math.sin(i*.948+z)**2;
      for(const sign of [-1,1]){
        const shape=[point(px-.075,pz,.129),point(px+.061,pz,.153),point(px+sign*.13,pz+(sign<0?.122:-.092),h)];
        const c=sign<0?'596b52':'758065';
        shell.facet(shape,c,false,0,.93);shell.facet(shape.toReversed(),c,false,0,.93);
      }
      if(i%3===1){
        const flower=[point(px-.053,pz-.055,h+.008),point(px+.079,pz-.02,h+.042),point(px+.012,pz+.068,h+.027)];
        lush.facet(flower,i%2?'ecb6bc':'e2c99d',true,.16,.96);
      }
    }
  };
  const bower=q.type==='DawnBower';
  if(bower){
    box(ox+.21,1.19,2.93,.71);
    box(ox,2.14,2.55,.56);
    box(ox+.11,3.22,2.78,.67);
    // The plant screen turns the old dark arch throat into a growing bay,
    // not a doorway. Keep its sides open and the original canopy silhouette.
    for(const h of [.47,.66,.84])
      front(shell,ox-1.22,3.67,ox+1.21,h,h+.082,'6d5746');
    for(let j=0;j<9;j++){
      const x=ox-1.095+j*.268;
      front(shell,x,3.69,x+.051,.29,1.06,'4d6754');
      const blade=[point(x-.11,3.607,.6),point(x+.08,3.565,.63),point(x+.14,3.72,.87+.17*Math.sin(j*1.87)**2)];
      shell.facet(blade,'69845f',false,0,.96);shell.facet(blade.toReversed(),'69845f',false,0,.96);
    }
  }else{
    box(ox,1.15,2.54,.84);
    box(ox-.26,2.31,2.16,.75);
    for(const h of [.31,.57])front(shell,ox-.95,2.58,ox+.87,h,h+.075,'9b785a');
  }
  const body=shell.bake(mat),bloom=lush.bake(mat);
  group.add(body,bloom);
  return s=>{
    bloom.visible=orchardSeedState(s)==='opened'&&!(s.id===o.id&&s.fight);
  };
}


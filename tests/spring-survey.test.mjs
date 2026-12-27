import test from 'node:test';
import assert from 'node:assert/strict';
import {OrthographicCamera,Scene,Vector3} from '../src/vendor/three.min.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {springSurvey} from '../src/game/ebb/spring-atlas.js';
import {springFields,springFieldAt} from '../src/game/ebb/spring-fields.js';
import {surveyRoute} from '../src/game/ebb/spring-survey-route.js';
import {springHorizon} from '../src/game/ebb/spring-horizon.js';

const desktop=[[1400,805],[1440,900],[1920,1080],[2560,1440],[2560,1080],[3440,1440]];

function cameraFor(survey){
  const {frame:f}=survey;
  const eye=new OrthographicCamera(-f.w*.5,f.w*.5,f.h*.5,-f.h*.5,.1,285);
  eye.position.set(f.x,f.y+126*Math.sin(f.phi),f.z+126*Math.cos(f.phi));
  eye.lookAt(f.x,f.y,f.z);
  eye.updateMatrixWorld();
  return eye;
}

test('both elevated routes and the position mark use the same projection as the live desktop chart',()=>{
  const j=visitGarden(214,{}, {spring:true}),s=j.s;
  j.press('map');
  assert.equal(s.panel.type,'folio');
  for(const field of springFields){
    const [x,y]=field.center;
    Object.assign(s.p,{x,y,floor:field.sample(x,y).floor});
    const path=surveyRoute(s,'Aurora');
    assert.ok(path.points.length>10);
    assert.deepEqual(path.points[0],[x,y,s.p.floor]);
    assert.deepEqual(path.stops,[field.id==='WindField'?'Petals':'Dewfall','Aurora']);
    for(const [w,h] of desktop)for(const detail of [false,true]){
      s.panel.detail=detail;
      const chart=springSurvey(s,{w,h,portrait:false});
      const eye=cameraFor(chart),pos=new Vector3();
      assert.equal(chart.frame.atlas,true);
      for(const [x,z,level] of path.points){
        const [u,v]=chart.project(x,z,level);
        pos.set(x,level,z).project(eye);
        assert.ok(Math.abs((pos.x+1)*w*.5-u)<1e-6);
        assert.ok(Math.abs((1-pos.y)*h*.5-v-chart.top)<1e-6);
        assert.ok(pos.z>-1&&pos.z<1);
        assert.ok(u>8&&u<chart.width-8&&v>8&&v<chart.height-8);
      }
    }
  }
  assert.equal(springSurvey({...s,spring:false},{w:1920,h:1080}),null);
});

test('the position ring stays fully inside the PC map on every walkable outer lip',()=>{
  const j=visitGarden(214,{}, {spring:true}),{s}=j;
  j.press('map');
  for(const f of springFields){
    let seen=0;
    const [x0,x1,z0,z1]=f.bounds;
    for(let x=x0;x<=x1;x+=.34)for(let z=z0;z<=z1;z+=.34){
      const q=f.sample(x,z);
      if(q.edge<s.p.r||q.edge>s.p.r+.43)continue;
      Object.assign(s.p,{x,y:z,floor:q.floor});
      seen++;
      for(const [w,h] of desktop)for(const detail of [false,true]){
        s.panel.detail=detail;
        const m=springSurvey(s,{w,h,portrait:false});
        const [u,v]=m.project(x,z,q.floor);
        assert.ok(Math.min(u,v,m.width-u,m.height-v)>12);
      }
    }
    assert.ok(seen>140);
  }
});

test('no cloud bank cuts through either field between neighbouring mesh columns',t=>{
  const scene=new Scene(),draw=springHorizon(scene);
  const horizon=scene.getObjectByName('SpringHorizon');
  t.after(()=>{draw.dispose();horizon.traverse(o=>o.geometry?.dispose());});
  scene.updateMatrixWorld();
  const mist=horizon.getObjectByName('CloudBanks');
  const p=mist.geometry.attributes.position,index=mist.geometry.index;
  const vertex=i=>new Vector3().fromBufferAttribute(p,index.getX(i)).applyMatrix4(mist.matrixWorld);
  assert.ok(index.count>100);
  for(let i=0;i<index.count;i+=6){
    // Sample the actual triangles. Neither an altitude at only one end
    // nor the radius of the centre is sufficient on a sloping shelf.
    const a=vertex(i),b=vertex(i+1),c=vertex(i+2),d=vertex(i+4);
    for(let step=0;step<=16;step++){
      const v=step/16,low=a.clone().lerp(b,v),high=c.clone().lerp(d,v);
      const q=springFieldAt(low.x,low.z);
      if(q)assert.ok(q.floor<low.y||q.floor>high.y,`mist crosses ${q.field.id} at ${low.x},${low.z}`);
    }
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Matrix4,OrthographicCamera,Vector3,Vector4} from '../src/vendor/three.min.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {strokeLayer} from '../src/game/ebb/brush.js';
import {springDuelGround} from '../src/game/ebb/spring-duel-ground.js';
import {springLens,springProject} from '../src/game/ebb/spring-lens.js';

const {cos,sin,PI}=Math;
const width=1920,height=1080,u=1.25;
const L={w:width/u,h:height/u,u};

// Rounded Graft input 274. The long red rush crosses the live seven-petal
// field and one end of its right rail is already behind the camera.
function duel(){
  const {s}=visitGarden(214,{},{spring:true});
  const flower={kind:'flower',shape:'petal',lobes:7,x:263.92286,y:-137.915,r:8.387,a:-.789035,
    spin:.361,t:2.425,wind:1.713,life:2.834,hole:2.364};
  const rush={id:'gild',red:true,stage:'wind',locked:true,origin:{x:262.39918,y:-136.38019},
    a:11.777336,left:.019,lock:.511,reach:10.981};
  const e={...rush.origin,id:25,model:'Orchardist',boss:true,hp:1040,size:1.453,r:1.203,z:0,attack:rush};
  Object.assign(s.p,{x:263.60111,y:-137.5909,r:.377,floor:0});
  Object.assign(s,{id:'Aurora',enemies:[e],fight:{id:'Aurora',clock:3,bells:[],waves:[[]],strokes:[flower]}});
  const root=new Group(),wash=springDuelGround(root);
  const pos=root.getObjectByName('SpringPetalWash').geometry.attributes.position;
  return {s,flower,rush,wash,pos};
}

function viewAt(turn,phi,poolInk){
  const boom=7.99284,h=boom*2*.523,w=h*width/height;
  const x=263.021,y=2.30736,z=-137.00656,theta=-3.42137+turn;
  const camera=new OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
  camera.position.set(x+32*sin(theta)*cos(phi),y+32*sin(phi),z+32*cos(theta)*cos(phi));
  camera.lookAt(x,y,z);
  camera.updateMatrixWorld();
  springLens(camera,{x,y,z,w,h,boom,vista:1,shoulder:true,clearance:y});
  const matrix=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  function project(x,z,y){
    const q=springProject(new Vector3(x,y,z),camera);
    return {x:(1+q.x)*width/2,y:(1-q.y)*height/2,w:q.w};
  }
  return {matrix,project,viewport:{shoulder:true,scaleX:width/w,scaleY:width/w*sin(phi),yaw:theta,tilt:phi,poolInk}};
}

function capture(s,view,reduced=false){
  const paths=[],noop=()=>{};
  const c={globalAlpha:1,save:noop,restore:noop,clip:noop,beginPath:noop,ellipse:noop,moveTo:noop,rect:noop};
  const d={c,segment:noop,diamond:noop,glow:noop,circle:noop,
    shape(pts,fill,line,width,close=true){if(pts.length)paths.push({pts,fill,line,close})}};
  strokeLayer(d,s,view,L,{reduced});
  return paths;
}

// Project the actual Float32 water mesh independently of the canvas path.
// Subpixel tolerance also covers vertices many screen widths off the bottom.
function aligned([x,y],q){
  const error=Math.hypot(x*u-(1+q.x/q.w)*width/2,y*u-(1-q.y/q.w)*height/2);
  assert.ok(error<.3,'water and canvas differ by '+error+' px');
}

test('the shoulder orbit keeps both rails and all seven edges on their own water meshes',()=>{
  const {s,flower,wash,pos}=duel(),poolInk=wash.draw(s);
  let clipped=0,behind=0,petalCuts=0;
  for(const phi of [.043,.32674,.52])for(let i=0;i<72;i++){
    const view=viewAt(i*PI/36,phi,poolInk),paths=capture(s,view);
    const vertex=k=>new Vector4(pos.getX(k),pos.getY(k),pos.getZ(k),1).applyMatrix4(view.matrix);
    const petals=paths.filter(q=>q.line==='#fff0bb');
    assert.equal(petals.length,flower.lobes);
    let offset=0;
    for(const {pts,close} of petals){
      assert.equal(close,false);
      assert.equal(pts.length,37);
      for(let k=0;k<pts.length;k++){
        const q=vertex(offset+1);
        offset+=2;
        if(q.z+q.w>=0)aligned(pts[k],q);
        else{
          // Each short segment touching the near plane must stay below
          // the frame. A negative perspective divide sends it into the sky.
          petalCuts++;
          for(const j of [k-1,k,k+1])if(pts[j])assert.ok(pts[j][1]>L.h);
        }
      }
    }
    const rails=paths.filter(q=>q.line==='#420c24e3');
    assert.equal(rails.length,2);
    for(const [side,{pts,close}] of rails.entries()){
      assert.equal(close,false);
      assert.equal(pts.length,2);
      const a=vertex(offset+side),b=vertex(offset+2+side);
      assert.ok(a.z+a.w>0);
      if(b.z+b.w<0){
        clipped++;
        if(b.w<0)behind++;
        const t=(b.z+b.w)/(b.z+b.w-a.z-a.w);
        b.lerp(a,t);
      }
      aligned(pts[0],a);
      aligned(pts[1],b);
    }
  }
  assert.ok(clipped>behind&&behind>0&&petalCuts>0);
});

test('the fallback wash and reduced arrows clip with the rails and clear at contact',()=>{
  const {s,rush,flower}=duel();
  s.fight.strokes=[];
  const view=viewAt(0,.32674,null);
  const ink=()=>capture(s,view,true);
  const paths=ink();
  const wash=paths.find(q=>q.fill==='#a5052253');
  assert.equal(wash.pts.length,5);
  assert.ok(paths.some(q=>q.line==='#7e1831'));
  for(const {pts} of paths)for(const q of pts)assert.ok(q.w>=.076-1e-10);
  rush.contact=true;
  assert.equal(ink().length,0);
  rush.contact=false;
  rush.locked=false;
  assert.equal(ink().length,0);
  s.fight.strokes=[flower];
  flower.hit=true;
  assert.equal(ink().length,0);
});

test('a charge entering from behind keeps its visible length and leaves no off-camera arrow',()=>{
  const {s,rush}=duel(),view=viewAt(0,.32674,null);
  s.fight.strokes=[];
  const {origin,a,reach}=rush;
  rush.a=a+PI;
  function entering(extra){
    rush.origin={x:origin.x+cos(a)*(reach+extra),y:origin.y+sin(a)*(reach+extra)};
    return capture(s,view);
  }
  const rails=entering(2).filter(q=>q.line==='#420c24e3');
  assert.equal(rails.length,2);
  for(const {pts:[start,end]} of rails){
    assert.ok(Math.abs(start.w-.076)<1e-10);
    assert.ok(end.w>.076);
  }
  assert.deepEqual(entering(15),[]);
});

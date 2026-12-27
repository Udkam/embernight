// Generate renderer-independent samples for the traveller's eyes, near
// reflection and camera. Sample the compressed candidate before changing the game.
// node scripts/studio/tern_projection.mjs [--glb absolute.glb] [absolute.js]
// Without --glb, read the installed bird. Omit the destination for a read-only check.
// PowerShell 7, repo root. Supply absolute paths to Blender 5.3, model.cmd,
// the right-facing colour study (ting-front.png) and an existing staging directory.
// & $blender -b --factory-startup --python-exit-code 1 -P "$PWD/scripts/studio/spring_reed_heron.py" -- $stage $profilePng --name TingNext --no-stills &&
// & $model optimize "$stage/TingNext.glb" "$stage/TingNext-packed.glb" &&
// node "$PWD/scripts/studio/tern_projection.mjs" --glb "$stage/TingNext-packed.glb" "$stage/TingNext-samples.js"
import {readFileSync,writeFileSync} from 'node:fs';
import {extname,isAbsolute} from 'node:path';
import {parseArgs} from 'node:util';
import {createHash} from 'node:crypto';
import * as T from '../../src/vendor/three.min.js';
import {reedLift} from '../../src/game/ebb/spring-scroll-tern.js';
globalThis.self??=globalThis;
const {values:{glb},positionals}=parseArgs({options:{glb:{type:'string'}},allowPositionals:true});
const [destination]=positionals;
if(positionals.length>1||destination!==undefined&&!isAbsolute(destination))
  throw Error('Pass at most one absolute destination');
if(glb!==undefined&&(!isAbsolute(glb)||extname(glb).toLowerCase()!=='.glb'))
  throw Error('Pass an absolute .glb path to --glb');
if(destination&&extname(destination).toLowerCase()==='.glb')
  throw Error('A sample table cannot replace a GLB');
const data=readFileSync(glb??new URL('../../src/game/ebb/spring-scroll-tern.glb',import.meta.url));
const bytes=data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength);
const asset=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).parseAsync(bytes,'');
const {scene,clip,skin,seek}=reedLift(asset);
const point=new T.Vector3(),left=new T.Vector3(),right=new T.Vector3(),values=[];
const count=skin.geometry.attributes.position.count;
const rate=60;
const frames=Math.floor(clip.duration*rate+.5);
const low=[];
for(let tick=0;tick<=frames;tick++){
  seek(tick/rate);
  scene.updateMatrixWorld(true);
  skin.skeleton.update();
  scene.getObjectByName('EyeL').getWorldPosition(left);
  scene.getObjectByName('EyeR').getWorldPosition(right);
  left.lerp(right,.5);
  let lo=Infinity,hi=-lo,heel=lo;
  for(let i=0;i<count;i++){
    skin.getVertexPosition(i,point).applyMatrix4(skin.matrixWorld);
    lo=Math.min(lo,point.x);
    hi=Math.max(hi,point.x);
    heel=Math.min(heel,point.y);
  }
  low.push(heel);
  values.push([...left.toArray(),hi-lo].map(v=>Math.round(1e4*v)));
}
const hash=createHash('sha256').update(data).digest('hex');
const source=`// Generated from ReedLift by scripts/studio/tern_projection.mjs
// Eye midpoint XYZ and the extent along X in 1/10000 model units, ${rate} Hz.
// sha256 ${hash}
const poses=new Int16Array([
${values.map((v,i)=>v.join(',')+','+(i%4===3?'\n':' ')).join('').trim()}
]);
export function heronSample(time){
  const x=Math.min(poses.length/4-1,Math.max(0,time*${rate}));
  const i=Math.floor(x),f=x-i,a=4*i,b=Math.min(a+4,poses.length-4);
  const get=n=>(poses[a+n]*(1-f)+poses[b+n]*f)/1e4;
  return {x:get(0),y:get(1),z:get(2),span:get(3)};
}
`;
if(destination)writeFileSync(destination,source,{encoding:'utf8'});
console.log(clip.name,frames,values[0],Math.max(...values.map(a=>a[3])),hash);
console.log('foot and wing lows between +0.3 and +1.5 s',
  low.slice(Math.round(1.3*rate),Math.round(2.5*rate)+1).map(v=>Number(v.toFixed(4))).join(' '));


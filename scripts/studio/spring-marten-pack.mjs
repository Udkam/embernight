// Reproduce the spring_marten.py short-haft export with Node 24,
// glTF Transform 4.4.1 and meshoptimizer 1.0.1 (included in the CLI).
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,readFileSync,realpathSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {delimiter,isAbsolute,join} from 'node:path';
import {parseArgs} from 'node:util';

const usage=[
  'node scripts/studio/spring-marten-pack.mjs --prefix <absolute-folder>/<name> [--out <new.glb> | --check <reference.glb>]',
  'Read <prefix>.source.glb and create <prefix>.glb without overwriting any file.',
  'Use absolute paths. --check compares bytes in memory and writes nothing.'
].join('\n');
const {values:{prefix,out,check,help}}=parseArgs({options:{
  prefix:{type:'string'},out:{type:'string'},check:{type:'string'},help:{type:'boolean',short:'h'}
}});
if(help){console.log(usage);process.exit(0)}
if(!prefix||!isAbsolute(prefix)||(out!==undefined&&check!==undefined)||
   [out,check].some(p=>p!==undefined&&(!isAbsolute(p)||!p.endsWith('.glb'))))throw Error(usage);

// Resolve the same toolchain from local modules or the installed CLI, without
// invoking a shell, running an installer or depending on a global npm prefix.
function* toolRoots(){
  yield import.meta.url;
  for(const dir of (process.env.PATH||'').split(delimiter)){
    if(!isAbsolute(dir))continue;
    const bin=join(dir,'gltf-transform');
    if(process.platform==='win32'){
      if(existsSync(bin+'.cmd')||existsSync(bin+'.ps1'))
        yield join(dir,'node_modules/@gltf-transform/cli/package.json');
    }else if(existsSync(bin))yield realpathSync(bin);
  }
}
function resolveTools(){
  for(const root of toolRoots()){
    const load=createRequire(root);
    try{
      for(const name of ['@gltf-transform/core','@gltf-transform/extensions','@gltf-transform/functions','meshoptimizer'])
        load.resolve(name);
      return load;
    }catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error}
  }
  throw Error('Expected glTF Transform 4.4.1 and meshoptimizer 1.0.1 locally or gltf-transform on PATH.');
}
const require=resolveTools();
const {NodeIO}=require('@gltf-transform/core');
const {ALL_EXTENSIONS,EXTMeshoptCompression}=require('@gltf-transform/extensions');
const {reorder,quantize}=require('@gltf-transform/functions');
const {MeshoptEncoder:encoder}=require('meshoptimizer');
await encoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':encoder});
const doc=await io.readBinary(readFileSync(prefix+'.source.glb'));
await doc.transform(reorder({encoder,target:'size'}));
const blade=doc.getRoot().listNodes().find(o=>o.getName()==='PruningHook');
assert.equal(blade?.getMesh()?.listPrimitives().length,1,'Expected one PruningHook primitive');
const pos=()=>blade.getMesh().listPrimitives()[0].getAttribute('POSITION');
const raw=pos().getArray().slice();

// Preserve the original quantization grid for the cutting edge. The old
// guard and pommel bounds live only in this grid, never in the shorter mesh.
const min=pos().getMin([]),max=pos().getMax([]);
min[0]=Math.min(min[0],Math.fround(-.15882933));
max[0]=Math.max(max[0],Math.fround(.15882933));
min[1]=Math.min(min[1],Math.fround(-.17926562));
min[2]=Math.fround(-.27);
const offset=min.map((x,k)=>(x+max[k])/2);
const scale=Math.max(...max.map((x,k)=>x-offset[k]));
const matrix=blade.getMatrix().slice();
for(let k=0;k<3;k++){
  matrix[12+k]+=offset[0]*matrix[k]+offset[1]*matrix[4+k]+offset[2]*matrix[8+k];
  for(let column=0;column<3;column++)matrix[4*column+k]*=scale;
}
const bits=15;
await doc.transform(quantize({
  quantizePosition:bits,quantizeTexcoord:14,quantizeColor:12,quantizeNormal:8,
  pattern:/^(POSITION|TEXCOORD|JOINTS|WEIGHTS|COLOR)(_\d+)?$/,
  patternTargets:/^(POSITION|TEXCOORD|JOINTS|WEIGHTS|COLOR|NORMAL|TANGENT)(_\d+)?$/
}));
assert.equal(pos().getCount()*3,raw.length);
const fixed=new Int16Array(raw.length);
for(let j=0;j<raw.length;j++){
  const f=Math.fround((raw[j]-offset[j%3])/scale);
  assert.ok(Math.abs(f)<=1,'PruningHook exceeds the reference grid');
  // Expand 14 magnitude bits to the signed normalized 16-bit accessor.
  const value=Math.round(Math.abs(f)*16383);
  fixed[j]=Math.sign(f)*((value<<1)|(value>>13));
}
pos().setArray(fixed).setNormalized(true);
blade.setMatrix(matrix);
doc.createExtension(EXTMeshoptCompression).setRequired(true)
  .setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});
const packed=Buffer.from(await io.writeBinary(doc));
const digest=createHash('sha256').update(packed).digest('hex');
if(check)assert.ok(packed.equals(readFileSync(check)),'GLB mismatch. Rebuilt SHA-256 '+digest);
else writeFileSync(out??prefix+'.glb',packed,{flag:'wx'});
console.log(check?'Matched':'Created',check??out??prefix+'.glb',packed.length,'bytes SHA-256',digest);

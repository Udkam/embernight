// Build the single offline ESM dependency with the existing local toolchain.
// Independent from the normal static copy build, no global module resolution.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { resolve, isAbsolute } from 'node:path';
const [three, esbuild, out] = process.argv.slice(2);
if (![three,esbuild,out].every(isAbsolute)) throw Error('Pass absolute three package, esbuild and output paths');
const pkg=JSON.parse(await readFile(resolve(three, 'package.json'),'utf8'));
if (pkg.name !== 'three' || pkg.version !== '0.183.2') throw Error('Use three@0.183.2');
const license=await readFile(resolve(three,'LICENSE'),'utf8');
const api='Scene OrthographicCamera WebGLRenderer ShaderMaterial Mesh MeshBasicMaterial DoubleSide FrontSide Color BufferGeometry BufferAttribute Matrix4 Vector2 Vector3 Vector4 Quaternion Euler Group BoxGeometry PlaneGeometry SphereGeometry IcosahedronGeometry RingGeometry CircleGeometry TorusGeometry CylinderGeometry AdditiveBlending NormalBlending InstancedMesh InstancedBufferAttribute WebGLRenderTarget DepthTexture NoColorSpace SRGBColorSpace LinearFilter NearestFilter RGBAFormat UnsignedIntType DynamicDrawUsage Float32BufferAttribute MathUtils Object3D CanvasTexture LinearSRGBColorSpace BackSide REVISION';
const entry=[
  'export { '+api.split(' ').join(', ')+' } from "./build/three.module.js"',
  'export { GLTFLoader } from "./examples/jsm/loaders/GLTFLoader.js"',
  'export { MeshoptDecoder } from "./examples/jsm/libs/meshopt_decoder.module.js"',
].join(';\n');
const js=execFileSync(esbuild,['--bundle','--format=esm','--platform=browser','--target=es2022','--minify','--legal-comments=none','--log-level=warning'],{input:entry,cwd:three,encoding:'utf8',maxBuffer:5000000});
const licenses=license.trim().replace('Copyright © 2010-2026 three.js authors','Copyright © 2010-2026 three.js authors\nMeshoptimizer decoder Copyright (c) 2016-2025 Arseny Kapoulkine');
await mkdir(out,{recursive:true});
await writeFile(resolve(out,'three.min.js'),'/*! Three.js r183.2 and meshoptimizer 1.0\n'+licenses+'\n*/\n'+js,'utf8');
console.log('Bundled',pkg.name,pkg.version, js.length, 'bytes');

import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const [src,dest,preset="seedhouse"]=process.argv.slice(2);
if(!src||!dest)throw new Error('use: node seedhouse-pack.mjs origin.glb dest.js');
const bytes=readFileSync(src),len=bytes.readUInt32LE(12);
if(bytes.readUInt32LE(0)!==0x46546c67||bytes.readUInt32LE(16)!==0x4e4f534a||bytes.readUInt32LE(24+len)!==0x004e4942)throw Error('a GLB with exactly one mesh buffer is required');
const doc=JSON.parse(bytes.toString('utf8',20,20+len)),bin=bytes.subarray(28+len);
const models={seedhouse:{source:'seedhouse146.sculta',roots:['cap_frame','crosscut','eave','pier','posts_mix','roof_north','roof_south']},receipt:{source:'receipt154.sculta',roots:['arm','armPins','base','hinge','lip','stem']},gillwheel:{source:'gillwheel171.sculta',roots:['arms','axle','drum','foundation','paddles','pins','rings','spokes']},watchgong:{source:'watchgong185.sculta',roots:['braces','button','cap','cloth','feet','handle','knots','pins','posts','rail','skin','skirt']},moonmeridian:{source:'moon-meridian194.sculta',roots:['feet','foundation','handle','plinth','rail','scope','scope_lens','scope_ring','shaft','ticks','truss']}};
if(!models[preset])throw Error('unknown authoring preset');
const {source,roots}=models[preset],allowed=new Set(roots);
const read=(i)=>{
 const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],n=(v.byteOffset||0)+(a.byteOffset||0);
 if(v.buffer!==0||v.byteStride||a.sparse||a.normalized)throw Error('explicit stride, sparse or normalized data is not supported');
 if(a.type==='SCALAR'&&a.componentType===5123)return [...Array(a.count)].map((_,k)=>bin.readUInt16LE(n+k*2));
 if(a.type==='VEC3'&&a.componentType===5126)return [...Array(a.count*3)].map((_,k)=>Math.round(bin.readFloatLE(n+k*4)*10000));
 throw Error('unsupported Sculta geometry accessor');
};
const hex=n=>{
 const c=n<=.0031308?12.92*n:1.055*n**(1/2.4)-.055;
 return Math.round(Math.max(0,Math.min(1,c))*255).toString(16).padStart(2,'0');
};
const data=doc.nodes.filter(n=>n.mesh!=null).map(n=>{
 if(!allowed.delete(n.name)||n.rotation||n.translation||n.scale||n.matrix||!n.extras?.sculta?.watertight)throw Error('unexpected transform, part or topology '+n.name);
 const part=doc.meshes[n.mesh],p=part.primitives[0];
 if(part.primitives.length!==1||p.mode!==4)throw Error('expected one indexed triangular primitive');
 const colour=doc.materials[p.material].pbrMetallicRoughness.baseColorFactor.slice(0,3).map(hex).join('');
 return {name:n.name,colour,points:read(p.attributes.POSITION),indices:read(p.indices)};
});
if(allowed.size)throw Error('missing semantic scene roots');
writeFileSync(dest,
 '// Generated from scripts/studio/'+source+' by seedhouse-pack.mjs.\n'+
 'export const '+preset+'SourceHash='+JSON.stringify(createHash('sha256').update(bytes).digest('hex'))+';\n'+
 'export const '+preset+'Kit='+JSON.stringify(data)+';\n');
console.log('Sculta parts/triangles:', data.length,data.reduce((n,p)=>n+p.indices.length/3,0));
// Compile the strict Sculta assemblies for draw calls at joint granularity.
// Source GLBs retain every named solid. This pass only bakes transforms of direct
// mesh children, never those of joint groups. Colour and glaze travel per vertex.
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { isAbsolute, resolve } from 'node:path';
import { plan } from '../../src/game/plan.js';
import { Matrix4, Quaternion, Vector3 } from '../../src/vendor/three.min.js';

const [folder, target, ...args] = process.argv.slice(2);
const option=args.indexOf('--overlay');
const overlay=option<0?null:args[option+1];
const extras=option<0?args:args.filter((_,j)=>j!==option&&j!==option+1);
if(option>=0&&(!overlay||!isAbsolute(overlay)))throw Error('Pass absolute replacement/output directory for --overlay');
const destination=overlay||folder;
const ebb = target === 'ebb';
const tide = target === 'tide' || ebb;
if (target && !tide) throw Error('Unexpected target ' + target);
if (!folder || !isAbsolute(folder)) throw Error('Pass absolute Sculta build directory');
const doc = {
  asset: {
    version: '2.0',
    generator: 'Embernight / Sculta 0.4.6',
    extras: { sculta_unit: 'm', sculta_yup: true },
  },
  scene: 0,
  scenes: [{ nodes: [] }],
  nodes: [],
  meshes: [],
  accessors: [],
  bufferViews: [],
  buffers: [],
  materials: [
    {
      name: 'Stoneware',
      doubleSided: true,
      pbrMetallicRoughness: { roughnessFactor: 0.69, metallicFactor: 0 },
    },
  ],
};
const actors = { name: 'Actors', children: [] };
const scenery = [...Object.keys(plan.areas), 'Crossings'];
const names = ebb ? extras : tide ? ['Station', ...extras] : [
  ...scenery,
  'Vista',
  'Keepsakes',
  'Nocturne',
  'Palimpsest',
  'Threshold',
  'Lamplighter',
  'KeepsakeChest',
  'Testament',
  'Engraving',
  'Pilgrim',
  'Keeper',
  'Beetle',
  'Moth',
  'Crane',
  'Shade',
  'Bastion',
  'Cantor',
  'Hound',
  'Warden',
];
let size = 0;
const blobs = [],
  manifest = {},
  groups = new Set();
const digest = (b) => createHash('sha256').update(b).digest('hex');
const pad = (n) => (4 - (n % 4)) % 4;

function data(array, dim = 1, extra = {}) {
  const buffer = Buffer.from(array.buffer, array.byteOffset, array.byteLength);
  const view =
    doc.bufferViews.push({
      buffer: 0,
      byteOffset: size,
      byteLength: buffer.length,
      target: dim === 1 ? 34963 : 34962,
    }) - 1;
  blobs.push(buffer, Buffer.alloc(pad(buffer.length)));
  size += buffer.length + pad(buffer.length);
  const componentType =
    array instanceof Float32Array
      ? 5126
      : array instanceof Uint8Array
        ? 5121
        : array instanceof Uint16Array
          ? 5123
          : 5125;
  return (
    doc.accessors.push({
      bufferView: view,
      componentType,
      type: dim === 1 ? 'SCALAR' : 'VEC' + dim,
      count: array.length / dim,
      ...extra,
    }) - 1
  );
}

async function compile(name) {
  // Changed solids use one small overlay; immutable assets and their original
  // receipts remain in the common cache instead of duplicating the city tree.
  const src=overlay&&existsSync(resolve(overlay,name+'.glb'))?overlay:folder;
  const bytes = await readFile(resolve(src, name + '.glb'));
  const checks = JSON.parse(await readFile(resolve(src, name + '-inspect.json'), 'utf8'));
  const len = bytes.readUInt32LE(12);
  const raw = JSON.parse(bytes.toString('utf8', 20, 20 + len)),
    start = 28 + len;
  if (
    raw.asset.generator !== 'sculta-core 0.4.6' ||
    raw.asset.extras.sculta_unit !== 'm' ||
    !raw.asset.extras.sculta_yup
  )
    throw Error('Expected Sculta, metres and glTF coordinates');
  if (
    !checks.ok ||
    !checks.invariants.watertight ||
    checks.parts.some(
      ({ invariants: i }) =>
        !i.watertight ||
        !i.consistent_winding ||
        i.boundary_edges ||
        i.non_manifold_edges ||
        i.non_manifold_verts ||
        i.degenerate_faces ||
        i.nan_verts,
    )
  )
    throw Error('Sculta geometry check failed for ' + name);

  function attr(id, n) {
    const a = raw.accessors[id],
      b = raw.bufferViews[a.bufferView];
    const C = { 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType];
    if (!C || b.byteStride || a.normalized || a.sparse) throw Error('Unexpected GLB layout');
    return new C(
      bytes.buffer,
      bytes.byteOffset + start + (b.byteOffset || 0) + (a.byteOffset || 0),
      a.count * n,
    );
  }
  const v = new Vector3(),
    tr = new Vector3(),
    rot = new Quaternion(),
    sc = new Vector3(),
    matrix = new Matrix4();
  let solids = 0,
    triangles = 0;
  function batch(group, leaves) {
    const p = [],
      n = [],
      c = [],
      uv = [],
      i = [];
    const lo = new Vector3(Infinity, Infinity, Infinity),
      hi = new Vector3(-Infinity, -Infinity, -Infinity);
    for (const solid of leaves) {
      if (
        solid.matrix ||
        solid.children?.length ||
        solid.extras?.sculta?.non_manifold_edges ||
        !solid.extras?.sculta?.watertight
      )
        throw Error(solid.name);
      solids++;
      tr.fromArray(solid.translation || [0, 0, 0]);
      rot.fromArray(solid.rotation || [0, 0, 0, 1]).normalize();
      sc.fromArray(solid.scale || [1, 1, 1]);
      matrix.compose(tr, rot, sc);
      if (matrix.determinant() <= 0) throw Error('Bad transform ' + solid.name);
      for (const prim of raw.meshes[solid.mesh].primitives) {
        if (prim.mode !== 4) throw Error('Only triangles are supported.');
        const positions = attr(prim.attributes.POSITION, 3),
          normals = attr(prim.attributes.NORMAL, 3);
        const indices = attr(prim.indices, 1),
          base = p.length / 3;
        const material = raw.materials[prim.material],
          m = material.pbrMetallicRoughness;
        const rgba = m.baseColorFactor.map((x) => Math.round(255 * x));
        const emission = Number(material.name.split('_').at(-1)) / 1000;
        if (!Number.isFinite(emission)) throw Error(material.name);
        for (let j = 0; j < positions.length; j += 3) {
          v.fromArray(positions, j).applyMatrix4(matrix);
          v.set(Math.fround(v.x), Math.fround(v.y), Math.fround(v.z));
          lo.min(v);
          hi.max(v);
          p.push(v.x, v.y, v.z);
          v.fromArray(normals, j).divide(sc).applyQuaternion(rot).normalize();
          n.push(v.x, v.y, v.z);
          c.push(...rgba);
          uv.push(m.roughnessFactor, 1 - emission);
        }
        for (const idx of indices) i.push(idx + base);
        triangles += indices.length / 3;
      }
    }
    const attributes = {
      POSITION: data(Float32Array.from(p), 3, { min: lo.toArray(), max: hi.toArray() }),
      NORMAL: data(Float32Array.from(n), 3),
      COLOR_0: data(Uint8Array.from(c), 4, { normalized: true }),
      TEXCOORD_0: data(Float32Array.from(uv), 2),
    };
    const indices = data(p.length / 3 > 65535 ? Uint32Array.from(i) : Uint16Array.from(i));
    group.mesh =
      doc.meshes.push({
        name: group.name + '_geometry',
        primitives: [{ attributes, indices, material: 0, mode: 4 }],
      }) - 1;
  }
  function nest(idx) {
    const node = raw.nodes[idx];
    if (node.mesh != null || !node.name || groups.has(node.name)) throw Error('Invalid joint ' + node.name);
    groups.add(node.name);
    const out = { name: node.name };
    for (const k of ['translation', 'rotation', 'scale']) if (node[k]) out[k] = node[k];
    const index = doc.nodes.push(out) - 1;
    const links = node.children.filter((id) => raw.nodes[id].mesh == null);
    const solids = node.children.map((id) => raw.nodes[id]).filter((n) => n.mesh != null);
    if (links.length) out.children = links.map(nest);
    if (solids.length) batch(out, solids);
    return index;
  }
  const roots = raw.scenes[raw.scene].nodes;
  if (roots.length !== 1 || raw.nodes[roots[0]].name !== name) throw Error(name + ' has an unexpected root');
  const root = nest(roots[0]);
  if (tide || scenery.includes(name)) {
    const site = plan.areas[name];
    if (site) doc.nodes[root].translation = [site.x, 0, site.y];
    doc.scenes[0].nodes.push(root);
  } else actors.children.push(root);
  if (triangles !== checks.invariants.tris || solids !== checks.parts.length)
    throw Error('Missing geometry ' + name);
  manifest[name] = {
    solids,
    triangles,
    sha256: digest(bytes),
    source: digest(await readFile(resolve(folder, name + '.sculta'))),
    dimensions: checks.invariants.size,
    boundaries: checks.invariants.boundary_edges,
    nonManifold: checks.invariants.non_manifold_edges,
  };
}

for (const name of names) await compile(name);
if (!tide) doc.scenes[0].nodes.push(doc.nodes.push(actors) - 1);
doc.buffers = [{ byteLength: size }];
const json = Buffer.from(JSON.stringify(doc), 'utf8');
const header = Buffer.alloc(20),
  bin = Buffer.alloc(8);
header.write('glTF');
header.writeUInt32LE(2, 4);
header.writeUInt32LE(28 + json.length + pad(json.length) + size, 8);
header.writeUInt32LE(json.length + pad(json.length), 12);
header.write('JSON', 16);
bin.writeUInt32LE(size);
bin.write('BIN\0', 4);
const result = Buffer.concat([header, json, Buffer.alloc(pad(json.length), 32), bin, ...blobs]);
await writeFile(resolve(destination, ebb ? 'city.glb' : tide ? 'tide.glb' : 'embernight.glb'), result);
await writeFile(
  resolve(destination, ebb ? 'ebb-parts.json' : tide ? 'tide-parts.json' : 'parts.json'),
  JSON.stringify({ manifest, combined: digest(result) }, null, 2) + '\n',
  'utf8',
);
console.log(
  'Sculta solids',
  Object.values(manifest).reduce((n, a) => n + a.solids, 0),
  ' / groups',
  groups.size,
  ' / meshes',
  doc.meshes.length,
  ' / bytes',
  result.length,
);

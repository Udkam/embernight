// Local file builds store exactly the released mesh and sound bytes. The
// loose web build never takes this branch. Audio stays in the document as
// opaque data until an instrument is requested, not a 43 MB JS literal.
// Paths are relative to game/. The same key selects the DOM block and URL.
export const modelFiles=Object.freeze({
  embernight:'embernight.glb', tide:'tide/tide.glb', ebb:'ebb/city.glb',
  keeper:'ebb/seed-keeper.glb', marten:'ebb/spring-marten.glb', tern:'ebb/spring-scroll-tern.glb',
});
export function stageModels(spring) {
  const common=['embernight','tide','ebb'];
  return spring ? [...common,'marten','tern'] : [...common,'keeper'];
}

export function rawBytes(text) {
  if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(text);
  const source=atob(text);
  const a=new Uint8Array(source.length);
  for(let i=0;i<a.length;i++)a[i]=source.charCodeAt(i);
  return a;
}
export async function meshBytes(element) {
  const src=rawBytes(element.textContent);
  if(element.dataset.codec!=='gzip')return src.buffer;
  if(typeof DecompressionStream!=='function')throw Error('MESH_CODEC');
  const stream=new Blob([src]).stream().pipeThrough(new DecompressionStream('gzip'));
  const bytes=await new Response(stream).arrayBuffer();
  if(bytes.byteLength!==Number(element.dataset.size))throw Error('MESH_LENGTH');
  return bytes;
}

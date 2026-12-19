import {CanvasTexture} from '../../vendor/three.min.js';

// One sheet under both shores. Keep the same uniform objects on every
// material so returning to the valley does not allocate a second copy.
export const rootInk={reedRoots:{value:null},rootsReady:{value:0}};
let loading=false;
export function loadRoots(){
 if(loading||typeof Image==='undefined')return;
 loading=true;
 const art=new Image();
 art.decoding='async';
 art.onload=()=>{
  const texture=new CanvasTexture(art);
  texture.anisotropy=3;
  rootInk.reedRoots.value=texture;
  rootInk.rootsReady.value=1;
 };
 art.onerror=()=>{rootInk.rootsReady.value=0;};
 art.src=new URL('./reed-roots.png',import.meta.url).href;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {woodcutPigment} from '../src/game/tide/woodcut-grain.js';
const {sin,floor}=Math;
function original(c,size,seed) {
  // Displace a little across and more along the grain, preserving antialiasing.
  const film=c.getImageData(0,0,size,size), dst=film.data, src=dst.slice();
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
  let skip=0;
  for(let y=4;y<size-4;y++){
    const ripple=sin(y*.21)*.57+(noise()-.5)*1.45;
    for(let x=4;x<size-4;x++){
      const j=(y*size+x)*4, delta=noise();
      if(!src[j+3] && delta>.68) continue;
      const xx=floor(.5+ripple+(.5-delta)*1.84),yy=floor(.5+(.5-noise())*1.48);
      const pos=j+4*(xx+yy*size);
      if(!src[pos+3]) { dst[j+3]=0;continue; }
      const light=1.025-(.09*noise()+.016*sin(.119*x-.063*y));
      dst[j]=src[pos]*light;dst[j+1]=src[pos+1]*light;dst[j+2]=src[pos+2]*light;
      if(noise()<.0028) skip=1+floor(7*delta);
      dst[j+3]=src[pos+3]*(skip>0?.45:1);
      if(skip)skip--;
    }
  }
  c.putImageData(film,0,0);
}

test('revision preserves every channel and conditional random draw for cold and shared-wave print renders',()=>{
 const size=384;
 for(const seed of [4949,2112,9107,4821,0,4294967295]){
  const src=new Uint8ClampedArray(size*size*4);
  let value=seed;
  for(let y=0,j=0;y<size;y++)for(let x=0;x<size;x++,j+=4){
   value=(Math.imul(value,747796405)+2891336453)>>>0;
   if(((x-183)**2+(y-194)**2)<22100&&((value>>>28)!==0||x%10===0)){
    src[j]=value>>>8&255;src[j+1]=value>>>16&255;src[j+2]=value>>>24;src[j+3]=x%11===0?212:255;
   }
  }
  const orig=src.slice(),got=src.slice();
  original({getImageData:()=>({data:orig}),putImageData:()=>{}},size,seed);
  woodcutPigment(got,size,seed);
  assert.deepEqual(got,orig);
 }
});

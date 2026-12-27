// UV0 remains roughness/emission. The glTF V-flip puts UV1 in the PNG's
// top-left coordinate system. Both the prepared colours and the new plate
// are sRGB when composited by lacquer.js. No second gamma transform here.
import { CanvasTexture } from '../../vendor/three.min.js';

// All three targets use the same scalar. A quick downstroke precedes
// a slower release. Staggered intervals keep this out of the walk cycle.
export function eyelidPose(seconds) {
  const cycle=seconds%10.37;
  const ramp=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
  const pulse=t=>ramp(t/.079)*(1-ramp((t-.098)/.126));
  return Math.max(pulse(cycle-2.28),pulse(cycle-5.88),pulse(cycle-8.637));
}

export function carrierPortrait() {
  const chart={value:null}, ready={value:0};
  const focus={value:0},blink={value:0},drift={value:0};
  let plate;
  function update(panel,reduced) {
    const close=panel?.lookAt;
    focus.value=close ? Math.min(1,Math.max(0,((reduced?panel.loupe:panel.focusDepth)||0)*1.72)) : 0;
    const time=panel?.elapsed||0;
    blink.value=close && !reduced ? eyelidPose(time) : 0;
    drift.value=close && !reduced ? .0021*Math.tanh(5*Math.sin(time*1.43-.391))+.00071*Math.sin(time*.85) : 0;
    if(close)inspect();
  }
  function inspect() {
    if (plate || typeof Image==='undefined') return;
    const inline=document.getElementById('carrier-portrait')?.textContent;
    if (!inline && window.embernightAsset) return;
    plate=new Image();
    plate.onload=()=>{
      const texture=new CanvasTexture(plate);
      texture.flipY=false;
      texture.anisotropy=4;
      chart.value=texture;
      ready.value=1;
    };
    // Keep the baked facial colours if a texture cannot be decoded. Never
    // block the entrance, a save, or the first frame on the detail layer.
    plate.src=inline ? 'data:image/png;base64,'+inline :
      new URL('./carrier-albedo.png',import.meta.url).href;
  }
  function dispose() {
    if (plate) plate.onload=null;
    chart.value?.dispose();
    chart.value=null;
    ready.value=0;
    plate=null;
  }
  return {inspect,update,dispose,uniforms:{portraitSheet:chart,portraitReady:ready,
    portraitFocus:focus,eyeClosed:blink,eyeDrift:drift}};
}

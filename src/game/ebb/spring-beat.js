// An index page may name Aurora before the pool has even been visited.
// Both renderers can key off the actual open page; null means no acted beat.
export function springPage(s,returned){
  const m=s?.panel;
  if(s?.spring!==true||m?.type!=='talk')return null;
  const id=m.leaf?.id??s.id,scene=m.leaf?.scene??'ward';
  const has=key=>m.items?.some(item=>item.key===key);
  if(scene==='ward'){
    if(id==='Petals'&&!has('nextRoad')&&(has('mail/seek/seedbed')||has('mail/address/seedbed')))return id;
    if(id==='Dewfall'&&has('nextRoad'))return id;
    if(id==='Aurora'&&has(returned?'nextRoad':'contest'))return id;
  }
  if(scene==='recognition'&&id==='Aurora'&&returned)return id;
  if(scene==='letter'&&id==='Dewfall')return id;
  return null;
}

// Seconds since the page opened. Frame numbers are staging marks at 24 fps,
// not a playback clock. All poses hold after one second, including reduced UI.
export function springBeat(scene,elapsed,returned,reduced=false){
  const time=reduced?1:Number.isFinite(elapsed)?Math.max(0,Math.min(1,elapsed)):0;
  // Summing 50 ticks of 1/120 s lands just beyond frame 10. Keep the
  // visibility switch exactly closed there, without quantizing the motion.
  const raw=time*24,nearest=Math.round(raw);
  const frame=Math.abs(raw-nearest)<1e-9?nearest:raw;
  const ease=(start,end)=>{
    const u=Math.max(0,Math.min(1,(frame-start)/(end-start)));
    return u*u*(3-2*u);
  };
  const knock=scene==='Aurora'&&!returned;
  const north=scene==='Petals',east=scene==='Dewfall',walk=scene==='Aurora'&&returned;
  return {
    hide:knock?(.55+.45*ease(0,5))*(1-ease(5,9)):0,
    open:knock?ease(5,9):0,
    reveal:knock?ease(10,12):0,
    glance:knock?ease(12,15):0,
    recoil:knock?ease(15,19):0,
    home:returned?1:0,
    shake:knock?ease(0,2)-ease(2,5):0,
    lift:knock?ease(8,13):0,
    // The bough gives under the child's weight before the older paw lifts.
    land:north?ease(0,4):0,
    bend:north?ease(3,7)-.56*ease(7,13):0,
    touch:north?ease(7,16):0,
    // Wet ink and the reflected blossom both follow their source by 3 frames.
    reach:east?ease(2,13):0,
    echo:east?ease(5,16):0,
    withdraw:east?ease(13,21):0,
    stride:walk?ease(2,11):0,
    step:walk?ease(3,14):0,
    follow:walk?ease(6,17):0
  };
}

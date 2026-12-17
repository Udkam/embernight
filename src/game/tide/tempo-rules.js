// Decide on real contact; the active attack supplies its own lock and tell.
// Mid-swing old saves carry no modern tempo bit and finish as originally armed.
export function commitHeld(swing,wide,e,guardWindow){
 const a=e.attack;
 return !!(swing.tempo39&&wide&&a?.stage==='wind'&&
   (a.locked||a.cue||Number.isFinite(a.left)&&a.left<=guardWindow));
}
export function edgeFocus(swing,{heavy,art},wounded,plates,hits,blocked,lower){
 const count=swing.tempo39?wounded:blocked?0:hits;
 if(!art&&count>0){
  const base=swing.key==='wheel'?(lower?2:3):heavy?(lower?5:7):(lower?3:5);
  return base+Math.min(4,(count-1)*2);
 }
 return (swing.tempo39?!wounded&&plates>0:blocked)?2:0;
}

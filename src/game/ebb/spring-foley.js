// Two cuts of the existing CC0 Vistula river recording in ironwork.mp3.
// The swell's loudest water arrives about 0.8 source seconds into the take.
// Shape its high band into a breath as the canopy passes overhead.
const cues=[
  {at:.067,sample:'breach',vol:.37,pitch:1.32,pan:-.04,filter:'highpass',hz:936,rise:.034,tail:.328,release:.172},
  {at:.49,sample:'swell',vol:.486,pitch:1.29,pan:.09,filter:'lowpass',hz:2460,rise:.081,tail:1.056,release:.392},
  {at:1.57,sample:'breach',vol:.334,pitch:.91,pan:.23,filter:'highpass',hz:842,rise:.129,tail:.786,release:.382},
  {at:2.61,sample:'swell',vol:.346,pitch:1.18,pan:-.194,filter:'highpass',hz:1310,rise:.197,tail:1.12,release:.494},
  {at:4.41,sample:'swell',vol:.269,pitch:1.027,pan:.074,filter:'lowpass',hz:1160,rise:.158,tail:1.156,release:.546},
  {at:6.18,sample:'breach',vol:.231,pitch:1.21,pan:0,filter:'lowpass',hz:2070,rise:.082,tail:.49,release:.274}
];
const visits=new WeakMap();
const freshness=.14; // longer than the longest normal simulation batch

// Called by the simulation only. The conductor consumes s.notes at paint
// time. Never schedule a future source or give a saved visit an audio clock.
export function springFoley(s,show,quiet=false){
  if(!Array.isArray(s.notes))return;
  let track=visits.get(s);
  if(!track){
    if(!show)return;
    track={last:-Infinity};
    visits.set(s,track);
  }
  const ended=!show||show.close!=null||!s.spring||!s.run||s.fight||s.cut||s.death||s.ending;
  const silent=quiet||s.panel||s.countdown||s.freeze>0;
  const changed=track.show!==show;
  const rewind=s.now<track.last;
  if(track.pending){
    // A second V or pause can land between the fixed step and the mixer.
    // Remove only our own unconsumed event, never a footstep or menu cue.
    const i=s.notes.indexOf(track.pending);
    if(i<0)track.pending=null;
    else if(ended||changed||silent||rewind||s.now-track.last>freshness){
      s.notes.splice(i,1);
      track.pending=null;
    }
  }
  if(rewind)track.last=-Infinity;
  if(changed){
    // Treat rapid open/close pairs as a single intake. Once held, the new
    // wave still swells on its own clock rather than the cancelled one.
    const gap=show&&track.show?show.at-track.show.at:Infinity;
    track.next=gap>=0&&gap<cues[1].at&&Number.isFinite(track.last)?1:0;
    track.show=show;
  }
  if(ended){track.next=cues.length;return;}
  const age=s.now-show.at;
  // Consume muted and missed crossings too. A skipped interval can produce
  // at most one recent cue, with no backlog on resume or unmute.
  let cue;
  while(track.next<cues.length&&cues[track.next].at<=age+1e-9)cue=cues[track.next++];
  if(!cue||silent||age-cue.at>freshness||s.now-track.last<.28)return;
  const {at,pan,vol,...sound}=cue;
  const dx=show.x-s.p.x,dz=show.z-s.p.y;
  const gain=1-.67*Math.min(1,Math.hypot(dx,dz)/13);
  track.last=s.now;
  track.pending={...sound,clip:'springWater',delay:0,vol:vol*gain,
    pan:Math.max(-.56,Math.min(.56,pan+dx*.047))};
  s.notes.push(track.pending);
}

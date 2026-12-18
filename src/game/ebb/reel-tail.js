// The two compatible theatre paths share a 150 BPM transport. Keep a
// departing layer alive until a two-beat boundary (plus its own fade),
// not a second copy when the player briefly steps back over the seam.
const local=new Set(['LampCinema','ReelFoyer','Cutcloud']);
const paths={restore:'filmLetterLift',stay:'filmSeatReturn'};
const twoBeats=.8,minimum=.56;
export function reelTail(previous,s,next,heard,now,origin){
 const owns=paths[s.tide?.arc?.reelStory];
 if(!owns||!local.has(s.id)||s.fight||s.cut||s.death||s.panel||!s.run||
    next!=='filmAfter'||heard!==owns||!Number.isFinite(origin))
  return {name:next,pending:null};
 const at=previous?.name===owns?previous.at:
   origin+Math.ceil((now-origin+minimum-1.e-8)/twoBeats)*twoBeats;
 return now<at?{name:owns,pending:{name:owns,at}}:{name:next,pending:null};
}

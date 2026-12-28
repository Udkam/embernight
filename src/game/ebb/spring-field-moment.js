import {primary} from '../layout.js';
import {kiteView} from './spring-kite.js';
import {driftView} from './spring-petal-drift.js';
import {fishHint} from './spring-scroll-fish-hint.js';
import {scrollFish} from './spring-scroll-space.js';

// One optional invitation, in the normal objective line. The real
// interaction label and the text reader use the same device binding.
export function fieldMoment(s,opts={},interaction){
  if(!s.spring||!s.run||s.fight||s.panel||s.death||s.cut||s.wick||interaction)return null;
  const kite=kiteView(s,opts);
  if(kite?.hint)return {id:'WindField',phase:kite.phase,choice:kite.choice,text:kite.hint};
  const flower=driftView(s);
  if(!flower?.visible||!flower.hint)return null;
  const key=flower.canTouch?(opts.touch?'交互':primary('interact',!!opts.pad))+'  ':'';
  return {id:'DyeFlat',phase:flower.phase,choice:flower.dye,text:key+flower.hint};
}

// describe() has already resolved nearby(s). Use its id to honour the
// same prompt priority as the HUD, including the way out of the scroll.
export function describeFieldMoment(text,s,opts={}){
  const id=text.tide?.signalHere,interaction=id?{id}:null;
  const fish=fishHint(s,opts,interaction);
  const note=fish?{id:'WhiteFerryShoal',phase:scrollFish(s).phase,text:fish}:fieldMoment(s,opts,interaction);
  if(!note)return;
  text.fieldStory=note;
  text.objective=note.text;
}

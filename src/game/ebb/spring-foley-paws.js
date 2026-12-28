import {areas} from '../land.js';
import {martenMotion,martenPlantAge} from './marten-motion.js';
import {springFieldAt} from './spring-fields.js';
import {scrollSample} from './spring-scroll-terrain.js';

const {sin,cos,hypot,abs,min,max}=Math;

// Only the distance counter's steps have these levels and no lead time.
// A small animal answers the player's tracks with a delayed foot3.
export function removeWalkBeats(events){
  let beat=false;
  for(let i=events.length-1;i>=0;i--){
    const q=events[i];
    if(q.delay!==0||q.pan!==0||!/^foot[0-3]$/.test(q.clip)||
      (q.vol!==.211&&q.vol!==.164&&q.vol!==.14))continue;
    const a=events[i+1];
    const paper=q.vol===.14&&a?.pan===0&&
      (a.clip==='keel'&&a.delay===.033||a.clip==='plume'&&a.delay===.019);
    events.splice(i,paper?2:1);
    beat=true;
  }
  return beat;
}

// Same pad centre as the stains. Low wooden walkways stay dry, even where
// the path happens to dip below the water level in the garden.
function surface(s,sheet,m,side){
  const u=m['x'+side]+.102*sin(m['toe'+side]),v=m['z'+side]+.102*cos(m['toe'+side]);
  const x=m.x+u*sin(m.yaw)+v*cos(m.yaw),z=m.y-u*cos(m.yaw)+v*sin(m.yaw);
  if(sheet)return scrollSample(sheet,x,z).water>.29?'wash':'paper';
  const field=springFieldAt(x,z);
  // Same wet lip as the visible dye trace. The dry boards over the
  // shallows must still sound like wood, even with water below them.
  if(field?.wet>.082&&abs(m.floor-field.floor)<.09)return 'wash';
  if(field?.wind||field?.floor>2.6)return 'grass';
  if(s.id==='Aurora'){
    const dx=x-areas.Aurora.x,dz=z-areas.Aurora.y;
    if(abs(m.floor)<.06&&hypot((dx-.372*dz+.552+.737*sin(dz*.56))*.125,(dz+3.43)*.112)<.84)return 'wash';
  }
  return s.id==='Registry'||s.id==='NameEaves'||s.id==='Dewfall'?'board':'clay';
}

// The accepted heel can precede the distance counter by 3 ticks, or miss
// it entirely during a guard step. Search only the last paint interval.
function contact(p,m,since,beat){
  for(const side of ['L','R']){
    const age=martenPlantAge(p,side,.14);
    if(m.t-age>=since-1e-7)return {m,side};
  }
  // A sprint can fit a whole support between two slow paints.
  if(m.t-since>.024){
    let later=m;
    for(let t=m.t-.016;t>=since-.016;t-=.016){
      const prev=martenMotion(p,m.t-max(t,since));
      for(const side of ['L','R'])if(later['load'+side]&&!prev['load'+side])return {m:later,side};
      later=prev;
      if(t<=since)break;
    }
  }
  if(beat&&m.start>.55&&(m.loadL||m.loadR))return {m,side:m.loadL?'L':'R'};
}

// One short contact per support. The water sample is a small sheet of
// spray. It must never trigger the long metal resonance or score duck.
export function pawNote(s,sheet,h,m,beat){
  if(!m.tracked||!m.moving||m.dash||m.z>.01||m.t<=h.t||m.t-h.t>.14||m.t-h.paw<.115)return;
  const hit=contact(s.p,m,h.t,beat);
  if(!hit)return;
  h.paw=m.t;
  const side=hit.side,ground=surface(s,sheet,hit.m,side);
  const run=min(1,m.speed/8.8),right=side==='R';
  const pitch=(right?1.12:1.03)+.065*run+.031*sin(s.p.walk*4);
  const vol=(s.fight?.094:.14)*(.68+.51*run);
  const note={clip:'paw'+side,ground,delay:0,pan:(right?.083:-.083)*sin(m.yaw),
    sample:right?'foot2':'foot0',vol,pitch,tail:.138,release:.068,filter:'lowpass',hz:2250};
  switch(ground){
    case 'wash':
      Object.assign(note,{sample:'breach',pitch:pitch*1.34,vol:vol*2.42,
        filter:'highpass',hz:572,tail:.174,rise:.009,release:.107});
      if(!sheet&&!s.fight){
        const drift=.061*(1+sin(s.p.walk*1.64));
        Object.assign(note,{sample:right?'swell':'breach',sampleOffset:(right?.593:.079)+drift,
          pitch:pitch*(right?1.24:1.02),vol:vol*(right?1.43:1.89),
          filter:'lowpass',hz:right?2250:1840,
          rise:right?.024:.012,tail:.145+.026*run});
      }
      break;
    case 'paper':
      // Keep the low wood click exclusive to the fold and the smaller
      // animal. A dry pad loses its bass, but keeps its own two attacks.
      Object.assign(note,{pitch:pitch*1.109,filter:'highpass',hz:640,tail:.114});
      break;
    case 'grass':
      Object.assign(note,{filter:'highpass',hz:right?341:244,tail:.118,vol:vol*.83,rise:.005});
      break;
    case 'board':
      Object.assign(note,{sample:'peg',pitch:pitch*.85,vol:vol*.82,hz:2380,tail:.149,
        sampleOffset:right?.198:0,rise:.004});
      break;
    case 'clay':
      if(!s.fight)Object.assign(note,{rise:.003,hz:1890,vol:vol*.91});
      break;
  }
  return note;
}

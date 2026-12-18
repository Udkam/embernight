import {gradeSupport} from '../tide/ground.js';
import {audienceUnderwalk,letterGantry} from './backstage.js';
import {silverPlate} from './silver-plate.js';

export function reelSounding(s){
 const choice=s.tide?.arc?.reelStory,p=s.p;
 if(!p||s.fight||s.cut||s.death||!['LampCinema','ReelFoyer','Cutcloud'].includes(s.id)||
   !['restore','stay'].includes(choice))return null;
 const z=gradeSupport(p,.07,p.floor);
 if(!z||Math.abs(z.floor-p.floor)>.078)return null;
 if(choice==='restore'&&z.way.slug===letterGantry&&p.floor>.13)return 'filmLetterLift';
 if(choice==='stay'&&z.way.slug===audienceUnderwalk&&p.floor<-.13)return 'filmSeatReturn';
 return null;
}

export function filmSilverBreath(b){
 return b.strokes?.some(z=>z.kind===silverPlate&&!z.cut&&z.t>=z.wind-.31&&z.t<=z.wind+.17);
}

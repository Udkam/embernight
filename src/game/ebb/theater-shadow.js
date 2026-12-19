import {dist} from '../land.js';
import {moves} from '../catalog.js';
import {effect,voice} from '../contact.js';
import {crossWays} from './delta.js';
import {clearHaul} from './market-haul.js';
import {brakeStroke} from './apron-brake.js';
import {shadowHandle,shadowRaised,shadowSeat} from './theater-yard.js';

const nearStroke=1.73,reach=nearStroke+moves.cleave.slide*.57;
export function besideScreen(s,approach=false){
 const p=s.p;
 if(!p||s.fight||!s.tide?.arc||s.death||s.cut||s.panel||!s.seen?.Judges||
    s.tide?.ledger?.undertowJudges!=='won'||shadowRaised(s)||p.y-shadowHandle.y<.046||
    dist(p,shadowHandle)>(approach?reach:nearStroke))return false;
 return clearHaul(s,shadowHandle);
}
export const handleLoad=s=>besideScreen(s,true)?Math.min(1,(reach-dist(s.p,shadowHandle))/.44):0;
export function liftShadow(s,g,d){
 if(!besideScreen(s)||!brakeStroke(s,g,d,shadowHandle))return false;
 // Only open the small timber platform over the pool. The high carrier
 // and the passage below it both work even when the player walks by.
 s.tide.arc.shadowRaised=true;
 s.p.openRoutes=crossWays(s);
 voice(s,'peg',.49,.78,shadowHandle);
 voice(s,'glide',.43,1.071,shadowSeat,.263);
 effect(s,'smash',shadowHandle,.91,{tone:'gold',a:g.a,r:.72,shadowRaise:true});
 return true;
}
export function shadowCue(d,s,project){
 if(!besideScreen(s,true)||s.p.swing||s.p.charge)return;
 const [x,y]=project(shadowHandle,shadowHandle.floor+2.09);
 d.text('短按重击，掀开排戏幕',x,y-14,13,'#f4ddb4','center');
}

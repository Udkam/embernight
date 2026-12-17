import {clamp,direction} from '../land.js';

export const dewCopyRoom='Dewfall';
export const dewCopyReply=.941;
export const dewCopyStraight=.234;
export const dewCopyRead=.731;
const ease=u=>{const t=clamp(u);return t*t*(3-2*t);};

export function dewCopyPath(note){
 // Offset west of the reader: in the real orthographic camera the work
 // must not sit behind the hero or the north-east flower stand.
 const desk={x:note.x-1.46,y:note.y-1.38};
 return {desk,trigger:note,facing:direction(desk,note)};
}
export function dewCopyPose(age,read,reduced=false){
 if(!read)return {fold:1.196,guide:-.123,word:false,settled:false};
 if(age==null||age>=dewCopyReply)return {fold:0,guide:.021,word:true,settled:true};
 // The guide moves before the new sheet can lie alongside it.
 const guide=ease(age/dewCopyStraight);
 const opening=ease((age-dewCopyStraight)/(dewCopyRead-dewCopyStraight));
 const word=age>=(reduced?.617:.563);
 return {fold:reduced?(opening<.85?1.196:0):1.196*(1-opening),
   guide:-.123+.144*(reduced?Number(guide>.995):guide),
   word,settled:age>=dewCopyRead};
}

// Completed outcomes, not directions, keys, held buttons or attack intents.
// The record lives on a fresh four-seal battle; it is never a campaign rating.
export const replies=Object.freeze(['approach','dodge','parry']);
export const openEar=()=>({history:[],used:false});
export function recordReply(s,e,form){
 const b=s.fight,h=b?.bellScore?.ear?.history;
 if(!h||b.waiting||s.death||e?.model!=='Anchorite'||!replies.includes(form))return false;
 const last=h.at(-1),now=b.timer;
 if(last&&now-last.at<(last.form===form?.24:.09))return false;
 h.push({form,at:now});
 if(h.length>5)h.shift();
 return true;
}
export function chooseReply(ear,now){
 if(!ear||ear.used)return null;
 const seen=ear.history.filter(q=>q.at<=now&&q.at>=now-15);
 return replies.find(form=>seen.filter(q=>q.form===form).length>=3)||null;
}
export function validEar(ear,timer){
 return ear==null||ear&&typeof ear.used==='boolean'&&Array.isArray(ear.history)&&ear.history.length<=5&&
  ear.history.every((q,i,h)=>q&&replies.includes(q.form)&&Number.isFinite(q.at)&&q.at>=0&&q.at<=timer&&(!i||q.at>h[i-1].at));
}

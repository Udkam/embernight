const clip=t=>Math.max(0,Math.min(1,t));
const ease=t=>{const u=clip(t);return u*u*(3-2*u);};
export const swallowLetterRoom='Eaves', swallowLetterTime=.81;
export const swallowLetterRack=Object.freeze([-5,5]);
export function swallowLetterMotion(age,reduced=false){
 if(age==null)return null;
 const open=ease((age-.49)/.26),feed=ease((age-.08)/.528);
 if(reduced)return {feed:age>.50?1:0,crease:age>.50?.03:.51,lift:0};
 return {feed,crease:.55*(1-open),lift:.235*Math.sin(Math.PI*feed)};
}

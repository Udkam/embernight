// Reserve high frequencies and the musical pocket for what the player can
// act on. Rapid ornament hits are one family, even when their clip IDs differ.
const struck=new Set(['cut0','cut1','cut2','iron','plume','clink','crush','split']);
const important=new Set(['perfect','break','finish','fracture','alarm','uncross','ready','glint','hatch','bell']);
export const maskFor=movement=>movement?.startsWith('wash')?{lowpass:3030,strike:.66,gap:.126}:
 movement?.startsWith('scale')?{lowpass:3380,strike:.638,gap:.123}:
 movement?.startsWith('hem')?{lowpass:3675,strike:.664,gap:.129}:
 movement?.startsWith('lionWatch')?{lowpass:3840,strike:.683,gap:.104}:{lowpass:5400,strike:.81,gap:.092};
export const scoreBreath=key=>key==='perfect'?.62:key==='break'?.71:key==='fracture'?.75:key==='bell'?.77:key==='lionWick'?.625:null;
export function routeCue(clip){
 if(clip==='clink')return {clip:'plate',metal:true,tail:.235,grade:.86};
 if(clip==='catch')return {clip:'stave',metal:false,tail:.22,grade:1};
 if(clip==='lionWick')return {clip:'stave',metal:false,tail:.183,grade:1.16};
 if(struck.has(clip)&&!important.has(clip))return {clip,metal:true,tail:clip==='crush'?.424:.273,grade:1};
 return {clip,metal:false,tail:Infinity,grade:1};
}
export function admitStrike(times,at,gap){
 for(let i=times.length-1;i>=0;i--)if(times[i]<at-.46)times.splice(i,1);
 if(times.some(t=>Math.abs(t-at)<gap)||times.filter(t=>Math.abs(t-at)<.285).length>=2)return false;
 times.push(at);
 return true;
}


const smooth=n=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t);};
const between=(t,a,b)=>smooth((t-a)/(b-a));
export const answerKeys=['XuanStone','SilkLight','CobaltJar','FrostLamp','BronzeHub','GiltLens'];
export const answerTimes=[.488,.783,1.078,1.373,1.668,1.963];
export const answerBell=2.862;
export const answerPads=[[-.635,.212],[0,.212],[.647,.212],[-.635,.704],[0,.704],[.647,.704]];
export const answerPivot={x:.12,y:1.782,z:-.33,angle:.53,length:.561};
export const answerAnvil={x:.12,y:1.30,z:-.612};
export function answerPose(t,reduced=false){
 const sockets=answerPads.map(([x,z],i)=>{
  const at=answerTimes[i],value=between(t,at-.360,at);
  const uplift=reduced?0:Math.sin(value*Math.PI)*(.178+(i%2)*.062);
  return {x:x+(i%3-1)*.112*(1-value),y:.97+uplift,z:z+.101*Math.sin(i*1.91)*(1-value),
    a:(.21+(i%3)*.27)*(1-value)*(i%2?1:-1),seated:t>=at,fraction:value};
 });
 const all=sockets.every(h=>h.seated),takeup=between(t,2.04,2.42),contact=between(t,2.39,answerBell);
 const age=Math.max(0,t-answerBell);
 const at=age>0?(.53*Math.cos(age*11.6)*Math.exp(-age*7.62)):-.36*takeup+.89*contact;
 const wave=t>=answerBell?Math.max(0,1-age/(reduced?.29:.54)):0;
 return {sockets,angle:reduced&&t<answerBell?-.12*takeup+.65*contact:at,all,wave,t,hit:t>=answerBell,home:t>=3.63};
}
export const restAnswer=answerPose(4.32,true);

export const lockCourt='FloodOffice',lockKey='undertow'+lockCourt,lockHarbor='WharfTrestle';
export const lockAt=Object.freeze([352,159.8]),watch=Object.freeze(['GateWeight','TideGaugeKeeper']);
export const lockSpawns=Object.freeze([[-5.9,-4.26],[5.72,-5.33]]);
export const lockGear=Object.freeze([[-8.7,1.55],[8.7,-1.55]].map(([x,y])=>[x,y]));
export const lockRails=Object.freeze([[-9.72,-1.87,1.10],[9.27,2.3,.94],[-5.58,7.91,1.18],[5.44,-7.47,.86]]);
export const lockPads=Object.freeze([[-6.18,-4.69,2.28,1.47],[5.7,-5.91,1.77,1.63],[-4.89,4.74,1.83,1.72],[5.91,5.84,2.31,1.51]]);
export const lockBounds=Object.freeze([10.93,8.43]);
export const lockBeats=Object.freeze({drop:1.391,dropWind:.24,flow:2.043,radius:2.028});
export const lockLedger=Object.freeze([.6,5.7]);
export const lockNames=Object.freeze(['提闸更夫','巡埠测潮人']);
export const lockLocal=([x,y])=>({x:x+lockAt[0],y:y+lockAt[1]});
export const onLockPad=(p,margin=0)=>lockPads.some(([x,y,w,h])=>
 Math.abs(p.x-lockAt[0]-x)<w-margin&&Math.abs(p.y-lockAt[1]-y)<h-margin);

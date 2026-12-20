import {layFold} from './wick-pave.js';

// The covered soaking bench runs behind the existing return spindle.
// Both ramps and the west lip open only with the same curtain as the
// washing lane. No decorative or solid floor exists here beforehand.
const south=(x,z)=>(z+25.795)*.256;
const north=(x,z)=>(-37.536-z)*.294;
const level=-.75;
export const rinseFloor=(z,x)=>Math.min(0,Math.max(level,south(x,z),north(x,z)));
const lines=[south,north,(x,z)=>south(x,z)-level,(x,z)=>north(x,z)-level];
function pave(b,rows,faceBank){
 layFold(b,rows,faceBank,this,lines,'635143',.033);
}
const outline=[[368.648,-39.165],[370.68,-39.427],[370.879,-37.378],
 [370.783,-35.541],[371.495,-34.114],[372.769,-33.217],[374.684,-33.243],
 [376.428,-32.482],[377.455,-30.327],[376.422,-28.535],[375.586,-26.689],
 [375.539,-23.444],[372.462,-22.931],[372.438,-26.013],[372.196,-27.99],
 [370.298,-28.473],[367.944,-29.407],[367.712,-30.624],[368.322,-33.342],
 [368.489,-36.468]];
export const soakingLoft={name:'泡纱阶',home:'Wings',outline,gate:4,
 finish:'wick',slope:rinseFloor,pave};

export const rinseWay=[[373.947,-22.156],[373.86,-24.788],[373.626,-26.928],
 [373.919,-28.867],[373.13,-30.21],[370.755,-31.231],[369.569,-32.731],
 [369.526,-35.166],[369.697,-37.687],[369.915,-40.329]];
export const rinseFeed=[rinseWay[4],[374.904,-31.067],[376.826,-32.255],[377.75,-33.56]];

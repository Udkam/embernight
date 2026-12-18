// Survey in metres relative to the playable Flue floor. Positive Y is south.
// The original tiles and movement hull remain authoritative.
export const mouthR=1.279;
export const flueMouths=Object.freeze([
 Object.freeze([1.66,-8.682,-.341]),
 Object.freeze([-1.07,1.27,.522]),
 Object.freeze([4.14,-1.138,1.18])
]);
export function mouthPoint(room,i){
 const [x,y]=flueMouths[i];
 return {x:room.x+x,y:room.y+y,r:mouthR,mouth:i};
}

export const flueSpawnSpot=room=>({x:room.x,y:room.y-6.61});

const [bowlX,bowlZ]=flueMouths[0];
export const flueBowlRest=Object.freeze({
 x:bowlX+.464,y:bowlZ-.217,height:.186,pitch:.624,yaw:.31,roll:.51
});
export const flueBowlReleased=beat=>beat?.fall>=1;

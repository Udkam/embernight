// The folded corridor has one physical arena. Two turns in opposite
// directions break its repetition; continuing forward cannot solve it.
export const foldStops=Object.freeze([
 Object.freeze({exit:-1,mark:'split',returnMark:'split',arch:'copper'}),
 Object.freeze({exit:1,mark:'notch',returnMark:'notch',arch:'stone'}),
]);
export const foldRest=.72;
export const foldRoom='MeasureHall';
export const foldBoss='Rulekeeper';
export const foldStun=1.65,foldWindCD=1.84;
// Both clocks start on the second real crossing. The fold's own rest
// freezes when the doors open, and a later combat stun must not replay it.
export function ruleReturn(e){
 if(e?.model!==foldBoss||e.phase!==2||!e.hp||e.phaseTime||e.stagger||e.attack||
    e.targetable===false||!(e.stun>0&&e.stun<=foldStun)||!(e.windCD>0))return null;
 const age=foldStun-e.stun;
 if(Math.abs(foldWindCD-e.windCD-age)>.00001)return null;
 return {age,left:e.stun};
}
export const foldFloor=[[-21.4,-10],[-18,-13],[17,-13],[21.4,-9.2],[21.4,9.2],[17,13],[-18,13],[-21.4,10]];
export function beginFold(){return {step:0,rest:0,turns:0,rejected:false};}
export function foldView(state){
 if(state.step===foldStops.length)return {open:true,arch:'daylight',mark:null};
 const {arch,mark,returnMark,exit}=foldStops[state.step];
 return {open:false,arch,mark,returnMark,splitSide:exit,wait:state.rest>0};
}
export function marchFold(state,seconds){
 state.rest=Math.max(0,state.rest-seconds);
}
export function foldThreshold(state,direction){
 if(state.rest>0||state.step>=foldStops.length||![-1,1].includes(direction))return null;
 const correct=foldStops[state.step].exit===direction;
 state.turns++;state.rest=foldRest;state.rejected=!correct;
 if(correct)state.step++;
 return {correct,open:state.step===foldStops.length};
}
export const validFold=q=>q!=null&&Number.isInteger(q.step)&&q.step>=0&&q.step<=foldStops.length&&
 Number.isFinite(q.rest)&&q.rest>=0&&q.rest<=foldRest&&Number.isInteger(q.turns)&&q.turns>=q.step&&
 (q.rejected==null||typeof q.rejected==='boolean');

// A crossed sill, not a held direction, advances the folds. The caller
// applies the returned position in the same simulation tick as the cue.
export const foldWidth=19.2;
export function crossFold(state,origin,before,after){
 const l=origin.x-foldWidth,r=origin.x+foldWidth;
 const side=before.x>l&&after.x<=l?-1:before.x<r&&after.x>=r?1:0;
 if(!side||Math.abs(after.y-origin.y)>3.1)return null;
 if(state.rest>0)return {blocked:true,x:origin.x+side*(foldWidth-.17),y:after.y};
 const result=foldThreshold(state,side);
 if(!result)return null;
 return {...result,x:result.open?origin.x:origin.x-side*(foldWidth-2.22),y:origin.y};
}

export const inMeasure=b=>b?.id===foldRoom;
export const measuring=b=>inMeasure(b)&&b.fold&&b.fold.step<foldStops.length;
export function validMeasure(s){
 const b=s.fight,q=b?.fold,e=s.enemies?.find(e=>e.model===foldBoss);
 if(!inMeasure(b))return q==null;
 if(!e)return q==null||validFold(q)&&q.step===foldStops.length;
 if(e.phase===1)return q==null;
 return validFold(q)&&Number.isFinite(b.foldFrom?.x)&&Number.isFinite(b.foldFrom?.y)&&
   (measuring(b)?e.phaseTime===1&&e.targetable===false:e.phaseTime===0&&e.targetable===true);
}

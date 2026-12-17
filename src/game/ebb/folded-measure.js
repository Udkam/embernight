// The folded corridor has one physical arena. Two turns in opposite
// directions break its repetition; continuing forward cannot solve it.
export const foldStops=Object.freeze([
 Object.freeze({exit:-1,mark:'split',returnMark:'split',arch:'copper'}),
 Object.freeze({exit:1,mark:'notch',returnMark:'notch',arch:'stone'}),
]);
export const foldRest=.72;
export function beginFold(){return {step:0,rest:0,turns:0};}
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
 state.turns++;state.rest=foldRest;
 if(correct)state.step++;
 return {correct,open:state.step===foldStops.length};
}
export const validFold=q=>q!=null&&Number.isInteger(q.step)&&q.step>=0&&q.step<=foldStops.length&&
 Number.isFinite(q.rest)&&q.rest>=0&&q.rest<=foldRest&&Number.isInteger(q.turns)&&q.turns>=q.step;

// A crossed sill, not a held direction, advances the folds. The caller
// applies the returned position in the same simulation tick as the cue.
export const foldWidth=19.2;
export function crossFold(state,origin,before,after){
 const l=origin.x-foldWidth,r=origin.x+foldWidth;
 const side=before.x>l&&after.x<=l?-1:before.x<r&&after.x>=r?1:0;
 if(!side||Math.abs(after.y-origin.y)>3.1)return null;
 const result=foldThreshold(state,side);
 if(!result)return null;
 return {...result,x:result.open?origin.x:origin.x-side*(foldWidth-2.22),y:origin.y};
}

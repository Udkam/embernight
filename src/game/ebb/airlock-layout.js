import {clamp,mix} from '../land.js';

export const airlockRoom='Airlock',airStart=12,airGoal=6,airSpacing=2.016;
export const airStops=Object.freeze([1,7,8]);
export const airPull=Object.freeze([[0,-1],[1,0],[0,1],[-1,0]].map(Object.freeze));
export const airDock=6.15;
export const airCell=k=>({x:((k%4)-1.5)*airSpacing,y:((k>>2)-1.5)*airSpacing});

export function slideFloat(v,which){
 const [dx,dy]=airPull[which];
 let x=v%4,y=v>>2;
 while(x+dx>=0&&y+dy>=0&&x+dx<4&&y+dy<4&&!airStops.includes(x+dx+4*(y+dy))){x+=dx;y+=dy;}
 return x+y*4;
}

export function airlockState(s){
 const a=s.tide?.arc;if(!a)return null;
 const sealed=a.workshops?.includes(airlockRoom)===true;
 return {slot:sealed?airGoal:a.inlays?.[airlockRoom]??airStart,
  steps:a.tries?.[airlockRoom]||0,sealed};
}

// The state transition is inferred only for rendering. Reloading any old
// journal puts the hull at its real resting slot, not at a guessed origin.
export function airMove(old,next,now,previous=null){
 if(!next||!old||next.slot===old.slot&&next.steps===old.steps&&next.sealed===old.sealed)return previous;
 const rollback=!next.sealed&&next.steps<old.steps;
 if(!rollback&&next.slot===old.slot)return {type:'strain',at:now,duration:.22,from:next.slot,to:next.slot};
 const pull=rollback?-1:airPull.findIndex((_,i)=>slideFloat(old.slot,i)===next.slot);
 return {type:pull>=0?'slide':'reset',pull,at:now,duration:pull>=0?.37:.27,from:old.slot,to:next.slot};
}

export function airPose(next,move,now,reduced=false){
 const settled=airCell(next.slot);
 if(!move||reduced)return {...settled,lift:0,roll:0,draw:true,settled:true};
 const p=clamp((now-move.at)/move.duration);
 if(p>=1)return {...settled,lift:0,roll:0,draw:true,settled:true};
 const start=airCell(move.from),done=move.type==='reset'?p>=.5:false;
 if(move.type==='strain')return {...settled,lift:.026*Math.sin(Math.PI*p),roll:.025*Math.sin(2*Math.PI*p),draw:true,settled:false};
 if(move.type==='reset')return {...(done?settled:start),lift:-.19*Math.sin(Math.PI*p),
  roll:0,draw:p<.42||p>.58,settled:false};
 const u=1-(1-p)**2;
 return {x:mix(start.x,settled.x,u),y:mix(start.y,settled.y,u),lift:.038*Math.sin(Math.PI*p),
  roll:.063*Math.sin(Math.PI*p)*Math.sign(settled.x-start.x||settled.y-start.y),draw:true,settled:false};
}

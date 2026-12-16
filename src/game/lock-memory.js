// A deliberate lock belongs to this running fight, never a save slot.
const memory=new WeakMap();
export const lockMemory=s=>memory.get(s);
export function bindLock(s,foe,prior=null){
 s.locked=foe?.id||0;
 if(!foe){memory.delete(s);return;}
 // The row identity is the manual action revision. Replacing it cancels any
 // battle step that happened to hold an older choice.
 const row=prior||{fight:s.fight,wave:s.fight.index,id:foe.id,serial:0,last:null};
 if(prior){
  row.last={from:row.id,to:foe.id,serial:++row.serial,at:s.now,reason:'kill'};
  row.id=foe.id;
  row.stroke=s.p.swing;
  row.dodge=s.p.dodge;
 }
 memory.set(s,row);
}
export const dropLock=s=>bindLock(s,null);
export const lockWitness=s=>lockMemory(s)?.last||null;
export function carriedMove(s,move){
 if(!move)return false;
 const row=lockMemory(s);
 return row?.stroke===move||row?.dodge===move;
}


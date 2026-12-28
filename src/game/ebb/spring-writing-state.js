// Canvas-only previews, a restored checkpoint and the next unrendered
// simulation tick all keep the old warning. No save fields are added.
const passes=new WeakMap();
const stamp=x=>x.t??x.age??x.left;
export function writingPass(s){
 let pass=passes.get(s.fight);
 if(!pass){
  pass={marks:new Map()};
  passes.set(s.fight,pass);
 }
 pass.marks.clear();pass.time=s.now;
 return record=>pass.marks.set(record,stamp(record));
}
export function writtenOnFloor(s,record){
 if(!s.spring||!s.fight||!record)return false;
 const pass=passes.get(s.fight);
 return !!pass&&pass.time===s.now&&pass.marks.has(record)&&pass.marks.get(record)===stamp(record);
}

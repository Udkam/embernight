import {areas} from '../land.js';

export const glassRoom='GlassShed';

// The mouth and bevel of the lined trough are also its catchment.
// Only the centre of a falling bead can enter. A splash or the
// traveller's shoulder across its rim cannot change another attack.
export function troughs(room=areas[glassRoom]){
 return room.props.map(([x,y,r])=>{
  const east=x>0,u=east?.41:-.564,v=Math.sqrt(1-u*u)*(east?-1:1);
  const start=r+.142,end=east?3.938:3.71,half=.739,bevel=.236;
  const at=(a,b)=>[x+a*u-b*v,y+a*v+b*u];
  const shape=(d=0)=>{
   const lo=start-d,hi=end+d,w=half+d;
   return [[lo,-w+bevel],[lo+bevel,-w],[hi-bevel,-w],[hi,-w+bevel],
    [hi,w-bevel],[hi-bevel,w],[lo+bevel,w],[lo,w-bevel]].map(([a,b])=>at(a,b));
  };
  const catches=p=>{
   const dx=p.x-room.x-x,dy=p.y-room.y-y;
   const a=dx*u+dy*v,b=Math.abs(dy*u-dx*v);
   return a>=start&&a<=end&&b<=half&&Math.min(a-start,end-a)+half-b>=bevel;
  };
  return {east,x,y,r,u,v,start,end,half,at,shape,catches};
 });
}

// Consume the existing crossbeam at creation. The two physical marks
// keep their original numbering, power and times. A running game loaded
// with its old refraction line must keep that line, even over water.
export function quenchLink(s,first,line){
 if(s.id!==glassRoom||!s.tide?.chronicle?.modern||!first||!line||
  first.kind!=='bead'||line.kind!=='refraction'||first.owner!==line.owner||
  first.t!==0||line.t!==0||first.hit||first.cut||line.hit||line.cut||
  line.x!==first.x||line.y!==first.y||line.id!==first.id+2)return false;
 if(!troughs().some(q=>q.catches(first)))return false;
 line.cut=true;
 return true;
}

export function beadPair(s,z){
 if(s.id!==glassRoom||z?.kind!=='bead')return null;
 const siblings=s.fight?.strokes||[];
 const next=siblings.find(q=>q.id===z.id+1&&q.kind==='bead'&&q.owner===z.owner&&q.wind>z.wind);
 if(!next)return null;
 const link=siblings.find(q=>q.id===z.id+2&&q.kind==='refraction'&&q.owner===z.owner&&!q.cut);
 const quenched=!link&&s.tide?.chronicle?.modern?troughs().find(q=>q.catches(z)):null;
 return {next,link,quenched};
}

export function glassCue(s){
 if(s.id!==glassRoom||!s.fight||s.fight.waiting)return null;
 const marks=s.fight.strokes?.filter(z=>!z.hit&&!z.cut&&z.t<z.life)||[];
 const tail=marks.find(z=>z.kind==='tailglint');
 if(tail&&tail.wind-tail.t<.472)return '尾光横扫，退到光带外';
 const bead=marks.find(z=>z.kind==='bead');
 const pair=bead&&beadPair(s,bead);
 if(pair)return pair.quenched?'折光已断，仍要躲两颗珠':'先躲亮珠，再让开两珠间的光';
 if(marks.some(z=>z.kind==='refraction'))return '离开光带，别踩另一颗珠';
 if(bead)return '还有一颗珠，离开亮圈';
 if(tail)return '光带要转，避开扫过的路';
 if(marks.some(z=>z.kind==='shadow'))return '扇面过去，身后还有一道影';
 const alive=m=>s.enemies.some(e=>e.model===m&&e.hp>0);
 if(alive('Bead')&&s.tide?.chronicle?.modern)return '引第一颗珠入槽，截住折光';
 if(alive('Dancer'))return '扇子开屏后，别急着绕背';
 if(alive('Gecko'))return '侧让扑击，贴身时留意尾尖';
 return null;
}

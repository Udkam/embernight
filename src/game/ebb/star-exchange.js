// Casting, visible landing, committed direction, then recoil. A place on the
// slab, not an input binding or the player's current facing, chooses the mark.
export const exchangeRoom='StarExchange';
export const exchangeBoss='StarSurveyor';
export const exchangeEntry='Epicycle';
export const exchangeAt=[178,-98];
export const exchangeFloor=[[-20,-8.4],[-16.5,-12.2],[16.1,-12.2],[20,-8.1],[20,8.1],[16.1,12.2],[-16.5,12.2],[-20,8.4]];
export const marks=[[-8.52,-5.6],[8.42,-4.69],[.89,7.36]];
export const setup=.88,landing=.26,rest=1.06;
export const newExchange=clock=>({state:'ready',index:-1,counter:0,shade:-1,due:clock+1.26,cut:null});
const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
export const markAt=(i,o)=>({x:o.x+marks[i][0],y:o.y+marks[i][1]});
export function committedMark(q,o,p,e){
 const count=marks.length;
 const options=marks.map((_,i)=>({i,point:markAt(i,o)})).filter(({i,point})=>i!==q.index&&distance(point,e)>2.3);
 return options.sort((a,b)=>{
  const priority=v=>Math.abs(distance(v.point,p)-7.4)+((v.i-q.counter+count)%count)*.041;
  return priority(a)-priority(b)||a.i-b.i;
 })[0]?.i??(q.index+1+count)%count;
}
export function previewExchange(q,clock,o,p,e,phase){
 const i=committedMark(q,o,p,e),fake=phase===2&&q.counter%2===1;
 q.state='forecast';q.index=i;q.shade=fake?(i+2)%marks.length:-1;
 q.due=clock+setup;q.counter++;q.cut=null;
 return i;
}
export function validExchange(s){
 const b=s.fight,q=b?.exchange;
 if(q==null)return true;
 return b.id===exchangeRoom&&['ready','forecast','landed','recover'].includes(q.state)&&
  Number.isSafeInteger(q.index)&&q.index>=-1&&q.index<marks.length&&Number.isSafeInteger(q.shade)&&q.shade>=-1&&q.shade<marks.length&&
  (q.shade===-1||q.shade!==q.index&&q.state==='forecast')&&Number.isSafeInteger(q.counter)&&q.counter>=0&&
  (q.index>=0?q.counter>0:q.counter===0&&q.state==='ready')&&
  (!['forecast','landed'].includes(q.state)||q.cut===null)&&
  Number.isFinite(q.due)&&q.due>=0&&q.due<=b.timer+5&&[null,'arc','line'].includes(q.cut);
}

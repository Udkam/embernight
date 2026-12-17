// One flow for both paint and hit regions. The footer consumes its measured
// height before any item height is assigned, regardless of mode/item count.
export function pauseLayout(d,m,L,opts){
 const {w,h,mx,portrait}=L,{min,max,ceil}=Math;
 const stacked=portrait||w<794;
 const two=!stacked&&(h<525||opts.touch&&h<755);
 const width=stacked?min(w-42,456):min(w*(two?.58:.326),two?778:472);
 const x=stacked?mx:w*(two?.307:.234);
 const count=m.items.length,lines=two?ceil(count/2):count;
 const font=max(28,min(54,h*.073));
 const rowText=max(19,min(26,h*.044));
 const copy=max(15.3,min(17.7,h*.029));
 const gutter=max(17,min(62,h*.062));
 const save=m.text||'';
 const guide=opts.touch?'点按选择':opts.pad?'十字键选择　·　A 确认　·　B 返回':
  '↑ ↓ 选择　·　Enter 确认　·　Esc 返回';
 const make=(message,weight)=>d.lines(message,width*.909,copy,'body',weight).map(str=>{
  const m=d.metrics(str,copy,'body',weight);
  return {str,weight,above:m.above,below:m.below,depth:max(copy*.98,m.above+m.below)+4};
 });
 const status=save?make(save,500):[],instructions=make(guide,480);
 const support=[...status,...instructions];
 const footer=support.reduce((n,q)=>n+q.depth,0)+(status.length&&instructions.length?6:0)+18;
 const title=14+9+max(font*1.1,d.metrics(m.title,font,'title',582).height)+17;
 const room=h-gutter*2-title-footer;
 const step=min(two?84:65,max(20,room/max(1,lines)));
 const pack=title+step*lines+footer;
 const top=max(9,(h-pack)*.5);
 const itemW=two?(width-22)*.5:width;
 const items=m.items.map((it,i)=>{
  const c=two?(i<lines?-1:1):0;
  return {it,i,x:x+c*(itemW+22)*.5,y:top+title+(i%lines+.5)*step,w:itemW,h:step,n:min(rowText,step*.55)};
 });
 let tail=top+title+step*lines+16;
 for(const q of support){
  q.y=tail+(q.depth+q.above-q.below)*.5;
  tail+=q.depth+(q===status.at(-1)?6:0);
 }
 return {stacked,two,width,x,top,font,copy,items,status,instructions};
}

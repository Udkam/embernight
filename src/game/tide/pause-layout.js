// One flow for both paint and hit regions. The footer consumes its measured
// height before any item height is assigned, regardless of mode/item count.
export function pauseLayout(d,m,L,opts){
 const {w,h,mx,portrait}=L,{min,max,ceil}=Math;
 const stacked=portrait||w<794;
 // A narrow but short landscape window still fits two Chinese labels
 // across. Keep the compact background, but do not stack eight tiny hits.
 const compact=stacked&&!portrait&&w>=420&&h<475;
 const two=compact||!stacked&&(h<525||opts.touch&&h<755);
 const width=stacked?min(w-42,compact?550:456):min(w*(two?.58:.326),two?778:472);
 const x=stacked?mx:w*(two?.307:.234);
 const count=m.items.length,lines=two?ceil(count/2):count;
 const font=max(28,min(54,h*.073));
 const rowText=max(19,min(26,h*.044));
 const copy=max(15.3,min(17.7,h*.029));
 const gutter=max(compact?13:17,min(62,h*(compact?.047:.062)));
 const save=m.text||'';
 const make=(message,weight)=>d.lines(message,width*.909,copy,'body',weight).map(str=>{
  const m=d.metrics(str,copy,'body',weight);
  return {str,weight,above:m.above,below:m.below,depth:max(copy*.98,m.above+m.below)+4};
 });
 const status=save?make(save,500):[];
 const footer=status.reduce((n,q)=>n+q.depth,0)+(status.length?16:0);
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
 for(const q of status){
  q.y=tail+(q.depth+q.above-q.below)*.5;
  tail+=q.depth;
 }
 return {stacked,two,width,x,top,font,copy,items,status};
}

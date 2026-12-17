export function mountWashCord(o,batch,group,mat,isOpen){
 if(o.id!=='Wings')return ()=>{};
 const coil=batch(),run=batch(),tone='a0725d',s=[.63,8.78],p=[-.32,8.54];
 coil.ring(s,.31,.08,.07,tone,19,.11);coil.line([s[0]-.18,s[1]+.21],p,.081,.063,tone,.13);
 const laid=[p,[.24,10.50],[.04,11.88],[-.21,12.48]];
 for(let i=1;i<laid.length;i++)run.line(laid[i-1],laid[i],.121,.071,tone,.12);
 const a=coil.bake(mat),b=run.bake(mat);group.add(a,b);
 return s=>{const open=isOpen(s);a.visible=!open;b.visible=open;};
}
// The side company's enclosed work end sits upstage, away from the three
// existing public mouths and the lower Album/Silk route.
export const wingsFloor=[
 [-13.60,-8.80],[-10.27,-14.66],[-4.47,-18.79],[1.56,-19.44],[8.31,-17.53],
 [12.73,-13.51],[13.6,-8.6],[11.608,3.153],[9.487,9.11],[8.2,12.7],[-2.843,12.873],
 [-9.5,11.3],[-11.17,5.504],
];
export const canvasBench=[2.3,-15.51,1.94];
export const wingsProps=[[5,5,.811],[-5.545,4.388,.811],[-5.381,-5.661,.811],canvasBench];
export const canvasSlip=[1.80,-12.88];
export const canvasMemo=Object.freeze({name:'晒幕台的改场纸',body:
 '染纱池回来的布要先收干，再从侧台送到百偶戏楼。小满把两个箭头画反了，末行改成：班的人从明廊走，洗布走贴水的暗巷。绳尾不在这儿，在回片廊。'});

export function canvasApron(b){
 const outline=[[-1.06,-14.43],[-.44,-16.82],[3.87,-17.48],[5.08,-16.36],[4.84,-13.76],[1.08,-13.49]];
 b.cap(outline,.018,'574d46',0,.899);
 const [x,z]=canvasBench,corner=(u,v,h)=>[x+u,h,z+v];
 const bowl=[corner(-1.65,-.69,.71),corner(1.55,-.69,.71),corner(1.66,.52,.71),corner(-1.53,.60,.71)];
 b.facet(bowl,'b59170',true,0,.96);
 for(let j=0;j<4;j++){
  const a=bowl[j],c=bowl[(j+1)%4],d=[c[0],.10,c[2]],e=[a[0],.10,a[2]];
  b.facet([a,c,d,e],'67473c',false,0,.84);
 }
 const shelf=[corner(-1.53,-.74,1.66),corner(1.43,-.74,1.66),corner(1.36,-.68,1.41),corner(-1.44,-.68,1.41)];
 b.facet(shelf,'a88666',false,0,.87);b.facet(shelf.toReversed(),'a88666',false,0,.87);
 for(const u of [-1.53,1.43]){
  const rail=[corner(u,-.78,.03),corner(u+.14,-.78,.03),corner(u+.14,-.78,1.68),corner(u,-.78,1.68)];
  b.facet(rail,'4f3c3a',false,0,.93);b.facet(rail.toReversed(),'4f3c3a',false,0,.93);
 }
 // One hanging drop blends the actual oak table with the rehearsal building.
 // Its folds sit entirely inside the blocking bench, not over the traveller.
 for(let i=0;i<10;i++){
  const u=-1.42+i*.274,v=u+.274;
  const a=(x,j)=>corner(x,-.64+.056*Math.sin(j*1.76),1.43),d=(x,j)=>corner(x,-.48+.11*Math.sin(j*1.76),.966+.093*Math.cos(j*.74));
  const drop=[a(u,i),a(v,i+1),d(v,i+1),d(u,i)];
  const color=i===1||i===8?'a78460':i%3?'9a554c':'8f4949';
  b.facet(drop,color,false,0,.787+.16*Math.cos(i*.668));b.facet(drop.toReversed(),color,false,0,.787+.16*Math.cos(i*.668));
 }
 const folds=[[-1.30,-.46],[-.53,-.13],[.38,-.38],[.98,-.05],[1.22,-.46]];
 for(let i=1;i<folds.length;i++){
  const [u,v]=folds[i-1],[w,k]=folds[i];
  b.facet([corner(u,v,.748),corner(w,k,.746),corner(w,.35,.759),corner(u,.36,.756)],
   i%2?'a77a70':'aa8a73',true,0,.944);
 }
 const [sx,sy]=canvasSlip;
 b.cap([[sx-.26,sy-.16],[sx+.34,sy-.12],[sx+.23,sy+.27],[sx-.30,sy+.22]],.043,'bda38a',0,.95);
}

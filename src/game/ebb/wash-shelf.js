// A continuous drift shelf, locally surveyed in metres. The old arena stays
// inside the outline. Main fork is open in the centre; work is on its banks.
export const washFloor=[
 [-18.94,-4.75],[-16.96,-10.36],[-10.5,-13.44],[-2.76,-14.25],[5.69,-14.0],
 [10.8,-11.81],[14.87,-7.12],[16.47,-1.11],[15.9,6.21],[13.61,9.88],
 [8.6,13.27],[1.61,15.62],[-6.7,15.42],[-14.1,12.67],[-18.68,7.31],[-19.81,2.74],
];
export const washPosts=[[6,-4,.811],[-6,4,.811],[-14.98,5.24,1.23]];
export const washShelf=[-14.19,3.36];
export const washRecord=Object.freeze({name:'筛纸石上的水账',body:
 '头一道水洗去官印，第二道水留下姓名。木筛旁的旧单写着：重的压去砚脊，轻的摊在百扇洄。没晾完的那张，只写了「等我」。'});
const {sin,cos}=Math;

export function washStone(x,y){
 // Wet silt collects on the side doing the work. The lighter walking apron
 // widens into the actual north fork without symbols painted across it.
 const delta=x-(.72*sin(y*.17)-.14*y),lane=4.17+Math.max(0,-y)*.315;
 return Math.abs(delta)<lane?(y<3?'827e65':'89806f'):
   delta<0?(y>2?'575848':'635d4d'):(y<-2?'737063':'655f54');
}
export function paintWashRunnels(b){
 // The stone shelf overlaps the broad drainage bay; the two old freestanding
 // props do not get new decorative rings or arrows.
 const bed=[[-18.82,.13],[-18.71,-2.45],[-16.72,-4.74],[-13.81,-4.31],
  [-11.71,-2.84],[-11.1,.38],[-11.32,5.81],[-14.97,7.94],[-17.96,5.87]];
 b.cap(bed,.019,'515d55',0,.92);
 const pad=[[-16.34,4.68],[-16.52,3.18],[-15.69,2.83],[-14.09,3.0],[-13.7,3.83],[-14.00,4.69]];
 b.cap(pad,.03,'807764',0,.97);
 b.cap([[-14.52,3.27],[-14.08,3.32],[-14.02,3.57],[-14.48,3.59]],.043,'b9a887',0,.97);
 for(let i=0;i<4;i++)b.line([-14.48,3.35+i*.045],[-14.18,3.36+i*.045],.014,.051,'625749',.04);
 const start=[-17.9,-1.91],bend=[-16.58,-1.38],end=[-15.19,4.59];
 for(const e of [[start,bend],[bend,end]])b.line(e[0],e[1],.472,.034,'353f39',.02);
 for(const k of [-1,1])for(const [a,z] of [[start,bend],[bend,end]]){
  const n=[k*.219,0];b.line([a[0]+n[0],a[1]],[z[0]+n[0],z[1]],.073,.045,'787861',.06);
 }
}
export function washVat(b,x,y){
 const loc=(u,v)=>[x+u,y+v],h=.61;
 const corners=[loc(-1.01,-.54),loc(.74,-.54),loc(.97,-.29),loc(.97,.39),loc(.7,.58),loc(-1.01,.58)];
 b.cap(corners,h,'8a7d67',0,.91);
 for(let i=0;i<corners.length;i++)b.side(corners[i],corners[(i+1)%corners.length],.0,h,'5a584a',.89);
 const pond=[loc(-.85,-.41),loc(.65,-.41),loc(.82,-.26),loc(.82,.30),loc(.58,.43),loc(-.85,.43)];
 b.cap(pond,h+.014,'484f43',0,.98);
 for(let i=0;i<6;i++){
  const u=-.77+i*.263;
  b.line(loc(u,-.38),loc(u,.42),.064,h+.057,'80674c',.04);
 }
 b.cap([loc(-.40,-.34),loc(.29,-.27),loc(.32,.37),loc(-.46,.32)],h+.079,'a39878',0,.92);
}
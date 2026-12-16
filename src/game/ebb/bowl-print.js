// Oxidised porcelain and six old strokes along the bank, not a luminous UI.
import {at,arc,tau as TAU} from './artboard.js';
export function underPorcelain(b){
 const {rect,grad,line,round,fill,range}=b;
 rect(0,0,1024,1024,grad(0,0,980,850,['#1d3239','#495754','#51514a','#2b4446','#1a313d']));
 for(let i=0;i<291;i++){
   const x=range(0,1024),y=range(0,1024),r=range(2.7,18.2);
   line([[x,y],[x+r*.722,y+r*.182],[x+r,y+r*.33]],i%5?'#939c8065':'#21323b80',range(.29,1.15));
 }
 for(const [r,c,width] of [[224,'#7b947571',3.2],[246,'#b5976b69',2.27],[384,'#8cb0a275',3.2],[406,'#ae986d66',2.5]])
   for(let i=0;i<5;i++)line(arc(512,512,r,i*1.24+.081,i*1.24+1.13,21),c,width);
 for(let k=0;k<6;k++){
   const bearing=TAU*k/6+.194;
   for(let i=0;i<3;i++){
     const q=bearing+(i-1)*.087;
     const a=at(512,512,264,q),b=at(512,512,376,q+.027),c=at(512,512,429,q+.017);
     line([a,b,c],i===1?'#a4b0936b':'#928b6c4c',i===1?2:1);
   }
   const c=at(512,512,384,bearing);
   round(c[0],c[1],16.3,1.5,'#d3ad6641');
 }
 const cracks=[[[202,487],[239,507],[255,496],[283,520],[323,511]],[[624,727],[645,700],[679,711],[692,681],[712,664]],[[699,321],[723,312],[754,338],[770,332],[793,358]]];
 for(const path of cracks){line(path,'#1a323aa8',4.089);line(path.map(([x,y])=>[x+2,y-.51]),'#c3995a81',2.09);}
}

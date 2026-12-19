import {carpentry,interp} from './festival-joinery.js';

// The four sections of the rising flue follow the surveyed inner and
// outer edges of the crown. From north to south the line reads as a
// low air intake, the travelled crown with its brass wheel, then the
// deep and partly flooded row of firing chambers facing the repair yard.
// All three levels share the abutments. Never put a cap over a footpath.
const north=[
 [415.53,51.033,.074],[416.11,51.22,.268],[416.8,51.4,.42],[418.4,51.84,.821],
 [419.2,52.06,.933],[422.4,52.58,1.271],[424.3,52.84,1.47],[425.37,52.78,1.508],
];
const south=[
 [411.81,54.31,-.193],[413.59,55.03,-.056],[415.2,55.44,.327],[417.12,55.97,.79],
 [418.4,56.3,.928],[420.66,56.69,1.16],[422.39,56.96,1.36],[424.06,57.21,1.48],
 [425.77,57.14,1.517],[427.14,57.18,1.55],
];
const {sin,cos,min,PI}=Math;

function sweep(b,rows,colours){
 const {face}=carpentry(b);
 for(let i=1;i<rows.length;i++){
  const p=rows[i-1],q=rows[i];
  for(let j=1;j<p.length;j++){
   face([p[j-1],q[j-1],q[j],p[j]],colours[j-1],0,.912+.074*cos(i*2.78+j*.53));
  }
 }
 // Fit the fan end of each section to its own submerged foundation.
 for(const row of [rows[0],rows.at(-1)]){
  const root=interp(row[0],row.at(-1),.495);
  root[1]=-.767;
  for(let i=1;i<row.length;i++)face([row[i-1],row[i],root],colours[i-1]);
 }
}

function windbox(b){
 const {face,beam}=carpentry(b);
 const section=north.map(([x,y,h])=>{
  const z=y-.43,cap=h+.867,back=min(z-.047,50.219);
  return [[x,-1.71,z],[x,h-.29,z],[x,h+.138,z],[x,h+.193,z-.066],
   [x,h+.351,z-.092],[x,h+.648,z-.092],[x,h+.724,z-.042],
   [x,cap,z-.032],[x,cap+.126,(back+z)*.5],[x,cap-.091,back],
   [x,-.063,back],[x,-1.71,back]];
 });
 sweep(b,section,['37362f','75523b','b68347','49362b','261f1d','61422d',
  '916239','bc8d5a','825437','4b362d','363832']);
 for(let i=2;i<section.length;i++){
  const a=section[i-1],z=section[i];
  const slot=(t,s)=>{
   const p=interp(interp(a[4],a[5],s),interp(z[4],z[5],s),t);
   p[2]+=.027;
   return p;
  };
  const n=Math.max(1,Math.round((z[0][0]-a[0][0])/.481));
  for(let j=0;j<n;j++){
   const t=j/n;
   face([slot(t,.01),slot(t,.989),slot(t+.243/n,.989),slot(t+.243/n,.01)],'8c633e');
   face([slot(t+.265/n,.116),slot(t+.262/n,.569),slot(t+.911/n,.578),slot(t+.924/n,.118)],
    'b65225',.219);
  }
  if(i===3||i===6)beam(a[7],a[9],.15,.072,'4a4638');
 }
}

function jacket(b){
 const rows=south.map(([x,z,h],i)=>{
  const y=z+.426,swale=min(1,(x-410.57)*.412,(428.01-x)*.57);
  const foot=y+2.48*swale,bed=h+.103;
  return [[x,-1.97,y],[x,h-.273,y],[x,bed,y+.129],
   [x,bed+.092,y+.296],[x,bed+.198,y+.608*swale],
   [x,bed+.13,y+1.236*swale],[x,bed-.041,foot-.368*swale],
   [x,bed-.173,foot-.191*swale],[x,bed-.266,foot],
   [x,bed-.523,foot],[x,bed-.616,foot-.039],[x,-.747,foot-.039],
   [x,-.891,foot+.061],[x,-1.011+.053*sin(i*2.21),foot+.122],[x,-1.84,foot+.233]];
 });
 sweep(b,rows,['343733','5b422d','b4824e','946039','72503e','85543a','ba8051',
  '6e432d','472d24','805338','5b382a','5a4532','766443','323e3a']);
 return rows;
}

function openings(b,rows){
 const {face}=carpentry(b);
 // Recessed arches of firebrick. The dark jamb faces and dry soot
 // remain after the pressure wheel has lowered the coals behind them.
 // The old turning abutment covers the foot of the last bay. Carry
 // the solid brick through the bend instead of cutting a window there.
 for(let i=3;i<rows.length-2;i++){
  const a=rows[i-1],z=rows[i];
  const at=(t,h,d)=>{
   const q=interp(a[8],z[8],.5+.442*t);
   return [q[0],-.936+h*(q[1]+.946),q[2]+d];
  };
  const crown=(j,r,d)=>at(r*cos(j*PI/16),.344+r*.496*sin(j*PI/16),d);
  for(let j=0;j<16;j++){
   face([crown(j,1,.061),crown(j+1,1,.061),crown(j+1,.772,.063),crown(j,.772,.063)],
    j%3?'ab7143':'8b5336',0,.877+.079*cos(j*4.309));
   face([crown(j,.784,.03),crown(j+1,.784,.03),at(0,.232,.013)],'2e241e');
  }
  for(const side of [-1,1])
   face([at(side,.344,.061),at(side*.766,.344,.061),at(side*.766,0,.061),at(side,0,.061)],'815136');
  face([at(-.78,-.024,.028),at(.78,-.024,.028),at(.78,.347,.028),at(-.78,.347,.028)],'31241f');
  for(let j=0;j<7;j++){
   const t=j*.197-.67,v=t+.173,h=.231+.129*sin(j*4.748+i*1.273)+.167*(1-t*t);
   face([at(t,.031,.05),at(v,.031,.05),at(v,h*.742,.05),at(t+.068,h,.05),at(t,h*.732,.05)],
    j%3?'ab431c':'ca702c',.273);
  }
 }
}

export function flueCrown(b){
 windbox(b);
 const rows=jacket(b);
 openings(b,rows);
}

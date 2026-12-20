import {carpentry,frame} from './festival-joinery.js';
import {clearSkin,fit} from './ink-quay-paint.js';
import {fanCue} from './ink-formation.js';
import {inkResidue} from './ink-borrow.js';
const {cos,sin,sqrt,min,max,floor}=Math;
const ribs=11,pitch=.114;
const ease=x=>x*x*(3-2*x);

// The stencil is in (pleat number, distance from rivet, paint depth).
// Both lips of each crease move as the angle closes. The paper between
// the lips keeps its width, so the painted bridge disappears into folds.
function blockPrint(b){
 const {face}=carpentry(b);
 const ink='3e3930',reed='68533c';
 for(let i=-ribs;i<ribs;i++){
   const j=i+1,shade=i%2?.824:1,crest=t=>6.86+.063*sin(2.143*t);
   const panel=(lo,hi,tone,d=0,light=0)=>face([[i,lo(i),d],[j,lo(j),d],[j,hi(j),d],[i,hi(i),d]],tone,light,shade);
   panel(()=>2.53,crest,i<0?'aa9369':'b89052',0,.032);
   panel(()=>2.644,t=>crest(t)-.18,i%7===3?'c4a974':'cead78',.008,.043);
   panel(t=>crest(t)-.29,t=>crest(t)-.257,'836042',.017);
   const arch=t=>5.61-.022*t*t;
   panel(arch,t=>arch(t)+.276,ink,.026);
   panel(t=>arch(t)+.327,t=>arch(t)+.419,reed,.027);
   if(i%2===0)face([[i,arch(i)+.13,.033],[i+.103,arch(i)+.13,.033],[i+.084,arch(i)+.652,.033],[i,arch(i)+.644,.033]],ink);
   if(i%3)panel(t=>3.111+.127*sin(t*1.09),t=>3.201+.127*sin(t*1.09),'73654c',.029);
 }
 for(let i=-ribs;i<=ribs;i+=2){
   const outer=i===-ribs||i===ribs,w=outer?.172:.082;
   const r=outer?6.951:2.731;
   face([[i-w,.093,.039],[i+w,.093,.039],[i+w,r,.039],[i-w,r,.039]],outer?'523c2c':'684e30');
   face([[i-w,.124,.046],[i,.124,.046],[i,r,.046],[i-w,r,.046]],'997042');
 }
}
function figure(b,t,lean,coat){
 const {face}=carpentry(b),p=(u,v)=>[t+lean*u,3.33+v,.058];
 face([p(-.67,0),p(.593,.054),p(.413,.719),p(.216,.957),p(-.232,.91),p(-.458,.66)],coat);
 face([p(-.411,1.009),p(-.366,1.26),p(.04,1.337),p(.411,1.218),p(.361,1.048),p(.084,.844)],'413529');
 face([p(.108,.663),p(.981,.619),p(1.308,.961),p(1.143,1.033),p(.832,.823),p(.13,.948)],coat);
 face([p(-.47,1.17),p(-.31,1.36),p(.249,1.381),p(.677,1.234)],'382e27');
}
function creases(mesh){
 const g=mesh.geometry,p=g.getAttribute('position'),uv=p.array.slice();
 // Cache the two endpoints of each pleat once per pose. The whole
 // painted sheet stays one draw call, with no per-articulation meshes.
 const turns=new Float32Array((ribs*2+3)*3);
 return openness=>{
   const step=pitch*openness;
   const tuck=sqrt(max(0,2*(cos(step)-cos(pitch))));
   for(let i=-ribs-1;i<=ribs+1;i++){
     const u=i*step+.13-.387*(1-openness),k=(i+ribs+1)*3;
     turns[k]=sin(u);turns[k+1]=cos(u);turns[k+2]=(i%2?-.5:.5)*tuck;
   }
   for(let j=0;j<uv.length;j+=3){
     const index=floor(uv[j]),k=(index+ribs+1)*3,a=uv[j]-index;
     for(let m=0;m<3;m++)p.array[j+m]=(turns[k+m]*(1-a)+turns[k+m+3]*a)*uv[j+1];
     p.array[j+2]+=uv[j+2];
   }
   p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
 };
}
function awning(b){
 const {face,beam,cord}=carpentry(b);
 const at=frame(-8.69,0,-14.058,-.041);
 const p=(u,h,v)=>at(u,h-.044*u,v+.019*u*u);
 for(const x of [-6.46,-2.31,2.37,5.98]){
   beam(p(x,-2,.166),p(x,1.218,-.481),.287,.326,'543824');
   beam(p(x,-1,-4.46),p(x,1.114,.144),.277,.299,'503524');
   beam(p(x,1.183,.461),p(x,1.64,-3.983),.212,.193,'704731');
 }
 for(const h of [.313,1.021])beam(p(-6.66,h,.114),p(6.16,h,.114),.249,.229,'583f2e');
 for(let i=-10;i<10;i++){
   const u=i*.684,v=u+.682,hem=.32+.187*sin(i*6.67);
   const edge=(x,z)=>p(x,1.31-.121*z,z);
   face([edge(u,-4.98),edge(v,-4.98),edge(v,hem),edge(u,hem)],i%3?'846343':'634633',0,.924+.114*cos(i*4.66));
   face([edge(u,hem),edge(v,hem),p(v,.697,hem+.117),p(u,.756,hem+.117)],'53392c');
 }
 for(const d of [-1,1]){
   beam(p(.113*d,1.258,-.744),p(2.74*d,3.41,-2.59),.176,.225,'66422f');
   cord(p(2.74*d,3.41,-2.59),p(5.97*d,1.373,-3.859),.11,.037,'b0925c');
 }
}
// A single sloping drainboard follows the angled north-west bank. Sheets
// on the left still trail in the canal. At the right they dry flat against
// the press, at the same height as its foot beam.
function workApron(b){
 const {face,beam,cord}=carpentry(b);
 const lip=x=>x<-6?-12.6+(-x-6)*5/8.1:-12.6-(x+6)*.1/13.5;
 const bed=(x,t,h=0)=>{
   const shore=lip(x)-.195;
   return [x,h+(1-t)*.027+(1.002+.049*(-x-8))*t,shore+(-14.13-shore)*t];
 };
 const a=-14.62,z=-2.977,N=23;
 for(let i=0;i<N;i++){
   const u=a+(z-a)*i/N,v=a+(z-a)*(i+1)/N;
   const joint=(x,t,h=0)=>bed(x,t,h+.018*sin(i*.51));
   face([joint(u,0),joint(v,0),joint(v,1),joint(u,1)],i%4?'764b32':'61402e',0,.92+.103*cos(i*1.77));
   face([joint(u,0),joint(v,0),bed(v,0,-1.76),bed(u,0,-1.81)],'533d2f');
   if(i%4===1){
     beam(bed(u,.05,-1.524),bed(u,.942,-.083),.271,.223,'4d3b2c');
     beam(bed(u,.024,.019),bed(u,.974,.036),.091,.084,'a17a42');
   }
 }
 // The bundle hangs over the *side* of the sloping board. Its torn
 // ends are at different depths, so the longest go below the water.
 const cloth=(i,k)=>{
   const x=-12.602-.408*k,y=.273+.041*i;
   const pt=bed(x,y,.129+.06*(i%2));
   const q=bed(-14.622,y,.123+.072*(i%2));
   if(k<5)return pt;
   const t=(k-5)/5;
   const h=q[1]-t*(1.86+.39*sin(i*2.762));
   return [q[0]-.621*sin(2.167*t)-.317*t,q[1]*(1-t)+h*t,
     q[2]+.238*t*t+.069*sin(t*4.643+i*.78)];
 };
 for(let i=0;i<12;i++)for(let k=0;k<10;k++){
   const tint=k>=8?'6e5b45':k>=6?'8c714b':i%2?'bda577':'a98a5e';
   face([cloth(i,k),cloth(i+1,k),cloth(i+1,k+1),cloth(i,k+1)],tint);
 }
 for(const side of [-1,1]){
   const u=side<0?-14.68:-2.91;
   beam(bed(u,.021,-1.81),bed(u,.021,.127),.196,.213,'543e2f');
   beam(bed(u,.043,.127),bed(u,1,.155),.212,.203,'916331');
   beam(bed(u,.041,-.061),bed(u,.981,-1.307),.211,.228,'5b422f');
 }
 const sheet=(x,y)=>{
   const p=bed(x,y,.109);
   p[1]+=.011*cos(7.314*x);
   return p;
 };
 for(let i=0;i<8;i++){
   const x=-10.106+i*.421;
   face([sheet(x,.681),sheet(x+.417,.69),sheet(x+.353,.18),sheet(x-.087,.189)],i%2?'85633c':'a98050');
 }
 beam(bed(-10.221,.272,.161),bed(-6.791,.289,.179),.173,.142,'4f392b');
 cord(bed(-14.68,.138,.201),bed(-9.893,.677,.292),.166,.047,'a07740',7);
}
export function mountFanSheet(group,batch,light){
 const fixed=batch(),sheet=batch(),other=batch(),paint=clearSkin(light);
 awning(fixed);workApron(fixed);blockPrint(sheet);
 figure(sheet,1.643,-1,'3b3832');
 figure(other,-1.433,1,'64402e');
 fit(group,fixed,paint,'SmokeDrier');
 const spread=fit(group,sheet,paint,'PleatedBridge'),lost=fit(group,other,paint,'LostFigure');
 for(const item of [spread,lost]){
   item.position.set(-8.69,1.393,-14.36);
   item.rotation.x=-.531;
 }
 const fold=creases(spread),second=creases(lost);
 let last=-1,unread=false,at=-Infinity,clock=-Infinity,owner;
 return (s,live,won,read,reduced)=>{
   const now=s.now;
   if(s!==owner||now<clock||s.id!=='Album'||!won)at=-Infinity;
   else if(unread&&read)at=now;
   owner=s;clock=now;unread=won&&!read;
   let amount=won?read?.253:.978:.727;
   if(!reduced&&live){
     const cue=fanCue(s);
     const stamp=s.fight.strokes?.find(z=>z.fanPrint&&z.t<z.life);
     amount=cue?.467+ease(cue.lockProgress)*(cue.wings.length===1?.308:.513):
       stamp?.942-.68*ease(min(1,stamp.t/.188)):inkResidue(s)?.kind==='stamp'?.262:.467;
   }else if(won&&read&&!reduced)amount=.978-.725*ease(min(1,max(0,(now-at)/.83)));
   lost.visible=amount>.41&&(!read||!won||now-at<.83);
   if(last===amount)return;
   last=amount;fold(amount);second(amount);
 };
}

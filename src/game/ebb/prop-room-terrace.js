import {layFold} from './wick-pave.js';

// The long dry ridge through the storage yard stays at the height of
// the old freight run. It serves both the soaking pit and the moulds.
// A second crease falls north, under the shoulder of the scenery sill.
const {max,min}=Math;
const fall=(x,z)=>(404.463-x)*.239;
const head=(x,z)=>(z+24.165)*.292;
const left=x=>(398.913-x)*.36;
const right=x=>(x-406.706)*.33;
const out=(x,z)=>(-11.268-z)*.327;
const wickStep=(x,z)=>max(-.776,head(x,z),fall(x,z));
const skirt=(x,z)=>max(-.687,left(x),right(x),out(x,z));
export const pressGrade=(z,x)=>min(0,wickStep(x,z),skirt(x,z));
function folds(rulers,foot){
 return rulers.flatMap((p,i)=>[p,(x,z)=>p(x,z)-foot,
  ...rulers.slice(i+1).map(q=>(x,z)=>p(x,z)-q(x,z))]);
}
const rails=[...folds([fall,head],-.776),...folds([left,right,out],-.687)];
function pave(b,rows,faceBank){
 // Tuck the end grain just under the two true bridge treads.
 layFold(b,rows,faceBank,this,rails,'795844',.019);
}

export const steamingPit=[[399.715,-23.691],[400.268,-25.966],[402.046,-26.527],
 [402.842,-25.266],[402.253,-21.871],[401.384,-20.149],[399.773,-20.623]];
const outline=[[395.748,-12.384],[396.154,-25.36],[399.213,-29.661],
 [401.716,-30.731],[405.216,-29.921],[409.45,-31.214],[412.716,-30.353],
 [414.41,-29.017],[413.985,-27.721],[412.158,-26.975],[409.546,-26.674],
 [406.231,-25.59],[405.539,-23.816],[405.886,-20.762],[406.618,-18.731],
 [409.774,-16.419],[410.274,-9.08],[406.236,-6.776],[403.764,-6.218],
 [401.678,-6.565],[399.484,-6.486],[396.47,-9.62]];
function sign(x,z){
 if(x<398.82&&z> -23.72||x>406.88&&z> -16.57)return null;
 if(z< -26.4&&x>405.3)return '出料坡';
 return z> -11.111?'贴水折板':'晒骨场';
}
export const steamingCourt={name:'晒骨场',home:'Props',finish:'press',slope:pressGrade,pave,sign,
 outline,holes:[steamingPit]};

export const pressRun=[[397.66,-15.247],[400.763,-15.278],[404.419,-14.786],[408.644,-12.816]];
export const lowTread=[[397.383,-11.154],[399.914,-10.134],[401.479,-8.793],
 [403.66,-8.136],[405.541,-8.733],[408.232,-10.502]];
export const steamWalk=[[398.212,-17.691],[398.49,-22.751],[398.169,-25.325],[399.777,-27.821],
 [402.819,-28.49],[404.311,-26.339],[404.367,-22.367],[404.818,-18.327]];
export const steamGrade=[steamWalk[4],[405.776,-28.111],[409.13,-28.477],[412.471,-28.79],[414.722,-29.507]];

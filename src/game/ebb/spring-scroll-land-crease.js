// The central seam and the banks have matching vertices before and
// after printing. Reuse the actual ridge and its index buffer. Neither
// the neighbouring mountains nor the load-bearing ledge need a copy.
export const ridgeFoldTime=.31;
const {min,max,abs}=Math;
function ease(t){
 t=max(0,min(1,t));
 return t*t*(3-2*t);
}
export function creaseRidge({from,end,xyz,ids,ridgeIndices,slices,bedding,ridge,size,side,openAt}){
 const across=bedding.length,verts=(slices+1)*across,start=ridge.index*verts;
 const tip=slices/2-1,cut=(ridge.index*slices+tip)*(across-1)*6;
 const dir=side===1?1:-1,reach=new Float32Array(across).fill(-Infinity);
 const x=ridge.x-ridge.i*size,z=ridge.z-ridge.j*size;
 for(let k=0;k<verts;k++){
  const l=k%across,n=k*3;
  const v=dir*((from[n]-x)*ridge.nx+(from[n+2]-z)*ridge.nz);
  const w=dir*((end[n]-x)*ridge.nx+(end[n+2]-z)*ridge.nz);
  // A triangle can meet a foot before either of its trailing vertices
  // does. Include both of the neighbouring strips in its clearance.
  for(let b=max(0,l-1);b<=min(across-1,l+1);b++)reach[b]=max(reach[b],v,w);
 }
 let front=Infinity,time=-1;
 function step(age,px,pz){
  const approach=dir*((px-ridge.x)*ridge.nx+(pz-ridge.z)*ridge.nz);
  // At the inner rim the hook can reach the crease on the last step,
  // and the face leads the body during the dash. Keep the centre of
  // the feather track outside the lead-in, even on the opening frame.
  const track=ridge.r+.55;
  const probe=approach-min(.24,max(0,ridge.r+1.02-approach));
  const wall=age<time?probe:min(front,probe);
  if(age===time&&front===wall)return false;
  time=age;front=wall;
  let previous=false;
  for(let l=0;l<across;l++){
   // An inward dash can enter the old wall in a single step. Press
   // that strip ahead of the foot, and leave it flat on a reversal.
   const edge=reach[l]+.46;
   const clear=1-ease((front-edge)/max(.03,min(.98,track-edge)));
   const wave=.5-.5*dir*bedding[l][0];
   let buried=true;
   for(let k=0;k<=slices;k++){
    const n=(k*across+l)*3,id=start*3+n;
    const wing=k<=tip?-1:1;
    const wedge=min(1,(abs(k-tip-.5)-.5)/4);
    const delay=.044*wave+.035*wedge+(wing===dir?.014:0);
    const amount=max(clear,ease((age-delay)/(.178+.039*wedge)));
    if(k===tip||k===tip+1)buried&&=amount===1;
    // Dropping the central lip ahead of the horizontal motion avoids
    // stretching a thin ridge into a bridge between the parting banks.
    const bend=amount*(1-amount)*(1-.76*wedge);
    const shift=amount-.49*bend,fall=amount+.69*bend;
    xyz[id]=from[n]+(end[n]-from[n])*shift;
    xyz[id+1]=from[n+1]+(end[n+1]-from[n+1])*fall;
    xyz[id+2]=from[n+2]+(end[n+2]-from[n+2])*shift;
   }
   if(l){
    const first=cut+6*(l-1);
    if(buried&&previous)ids.fill(start+tip*across,first,first+6);
    else for(let n=first;n<first+6;n++)ids[n]=ridgeIndices[n];
   }
   previous=buried;
  }
  return true;
 }
 return {step,openAt,side};
}

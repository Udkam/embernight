// The freight deck keeps its inherited trace and level. A narrower walk
// loops around the organ intake, with two independent, level landings.
export const gallerySlug='PendulaToBells';
export function galleryAxes(points){
 const [[x,y]]=points,[u,v]=points.at(-1),span=Math.hypot(u-x,v-y);
 const dx=(u-x)/span,dy=(v-y)/span;
 return {
  at:(d,k,h=0)=>[x+d*dx-k*dy,h,y+d*dy+k*dx],
  along:(a,b)=>[(a-x)*dx+(b-y)*dy,(b-y)*dx-(a-x)*dy],
  heading:Math.atan2(dy,dx),span
 };
}
export function gallerySurvey(trace,width){
 const {at}=galleryAxes(trace);
 const main=trace.map(([x,y])=>[x,y,0,width*.5]);
 // Distance along the old road, outward reach, rise and half-width.
 // Both bends clear the flat courts before the tread starts to rise.
 const walk=[
  [6.78,0,0,1.44],[6.91,3.78,0,1.49],[7.96,5.43,0,1.46],
  [10.41,6.94,.92,1.59],[11.55,7.29,1.2,1.82],[13.46,7.33,1.2,1.84],
  [14.57,7.03,.96,1.54],[17.06,5.11,0,1.35],[17.94,3.63,0,1.39],
  [18.19,0,0,1.47]
 ].map(([d,k,h,r])=>{const [x,,y]=at(d,k);return [x,y,h,r];});
 const balcony=[main[0],...walk,main.at(-1)];
 // Survey the closed circuit once. The grade sampler uses the nearest
 // span, retaining a real water opening between these two treads.
 const points=[...main,...balcony.slice(0,-1).reverse()];
 const extent=(i,f,sign)=>f(...points.map(p=>p[i]+sign*p[3]));
 return {kind:'reedGallery',points,main,balcony,
  bounds:[extent(0,Math.min,-1),extent(0,Math.max,1),extent(1,Math.min,-1),extent(1,Math.max,1)]};
}

// The survey travels back via the high bank. Reorient just that bank
// for guidance, never sending a traveller on a lap around the intake.
export function galleryTrail(survey,branch,p){
 // The two mouths also belong to the broad freight tread. Keep its line
 // until the player has physically stepped outside that original width.
 const {main,balcony,points}=survey;
 const [d,k]=galleryAxes(main).along(p.x,p.y);
 if(k<=main[0][3]){
  return {points:main,branch:d<Math.hypot(main[1][0]-main[0][0],main[1][1]-main[0][1])?1:2};
 }
 return {points:balcony,branch:points.length-branch};
}

import {stain} from '../ebb/festival-joinery.js';

export const beastCrossing=Object.freeze({id:'BeastEarthenNeck',ends:['Grove','Hunt'],shape:'forest-neck',
 points:[[-37.92,8.95,0,2.59],[-38.37,7.19,0,3.72],[-38.69,5.62,0,4.49],
 [-39.22,3.11,0,5.27],[-39.71,.83,0,5.24],[-40.07,-1.47,0,3.96],[-40.48,-3.33,0,2.91]]});
export const beastNeckLive=(s,f)=>!!(s.run&&s.tide?.voyage&&!f.wardrobe&&!f.home&&!f.river&&f.mode!=='title'&&!s.cut);
export const beastBounds=Object.freeze([-46.18,-32.88,-6.52,12.14]);
const {sin,cos,max,min,hypot}=Math;
const clamp=q=>min(1,max(0,q));
export function beastCutProfile(base,x,y){
 if(base.edge<-.06)return base;
 // Preserve the old bridge centre and all the old walkable lateral lanes.
 // Only the added east root ledge rises. It meets both courtyards on grade.
 const cs=-39.22+(y-3.11)*.197;
 const rise=clamp((x-cs-3.20)/1.54),span=clamp((y+.51)/2.21)*clamp((7.52-y)/2.62);
 return {...base,floor:.89*rise*span};
}
export function beastEarth(p){
 const w=clamp((5.71-p.edge)/4.26),v=clamp(.26+(.47+.43*cos(p.y*.86+p.x*1.12))*w);
 const dry=clamp((6.32-p.y)/6.48)*(.86+.14*cos(p.x+p.y*.78));
 const colour=dry>.64?'846a48':dry>.31?'695a43':v>.73?'565849':v>.42?'4d5950':'43544f';
 return {colour,shade:.868+.052*sin(p.x*.944+p.y*.824)+.025*cos(p.y*2.22-p.x*.13)};
}
export function beastCrownObstructs([left,bottom,near,right,top,far],project){
 if(right<-37.28||left>-31.23||far<-.83||near>8.04||top<1.93||bottom>5.2)return false;
 if((left+right)*.5<-38.74||(near+far)*.5>9.57)return false;
 for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){
  const x=max(-36.44,left)+i*(min(right,-31.80)-max(-36.44,left))/8,y=max(-.18,near)+j*(min(far,7.06)-max(-.18,near))/8;
  if(x>=left&&x<=right&&y>=near&&y<=far&&x>-36.45&&y>-.19&&y<7.07&&(project(x,y).edge>.385||project(x-.67,y-.84).edge>.452))return true;
 }
 return false;
}
export function buildBeastShoulder(b,project){
 // Ribs cut into the same stone seam; the west hull is left open so the old
 // north gate, and not a roof or direction label, sets the route.
 const sections=[
 [-35.10,6.35,.18],[-33.54,4.82,.81],[-33.57,2.31,1.07],[-33.84,.92,1.29],[-34.76,-.43,.83],[-35.88,-1.78,.20]
 ];
 for(let i=1;i<sections.length;i++){
  const p=sections[i-1],q=sections[i];
  if([.15,.34,.62,.88].some(t=>project(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t).edge>-.053))continue;
  const a=[p[0],p[2],p[1]],u=[q[0],q[2],q[1]],A=[p[0]+1.45,p[2]-.36,p[1]+.42],U=[q[0]+1.49,q[2]-.46,q[1]+.49];
  b.facet([[a[0],-2.14,a[2]],[u[0],-2.14,u[2]],u,a],stain('4c5244'),false,0,.901);
  b.facet([a,u,U,A],stain('636c51'),true,0,.856);
  b.facet([A,U,[U[0],-2.14,U[2]],[A[0],-2.14,A[2]]],stain('414d44'),false,0,.846);
  if(i%2===0){
   const [x,h,y]=u;
   for(let k=0;k<5;k++){
    const u=.19*k,t=.31+k*.11;
    b.facet([[x+u,h+.003,y+.09],[x+u+t,h+.036,y-.22],[x+u+.53,h-.02,y+.21]],stain(k%2?'697355':'7c7854'),true,0,.845);
   }
  }
 }
}

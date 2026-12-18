import {orchardRoom} from './aurora-bloom.js';
const {hypot,sin,cos,PI,min}=Math;

// The north bank has no mouth. Grow a single working trellis along the
// surveyed convex edge, not trees scattered over the combat floor.
export function orchardTrellis(site,b) {
 if(site.id!==orchardRoom)return 0;
 const edge=site.edge,front=edge.filter(p=>p[1]<-8.4);
 let planks=0;
 for(let i=1;i<front.length;i++){
  const [x,y]=front[i-1],[u,v]=front[i],l=hypot(u-x,v-y),dx=(u-x)/l,dy=(v-y)/l;
  const at=(s,out,h)=>[x+s*dx+out*dy,h,y+s*dy-out*dx];
  const mid=i===2;
  const brick='656b60',bark='5d4f3d',top='8c7560',leaf='617854';
  // A foot under the shore ties the raised wood to existing stone. Only
  // this below-grade seat crosses over the floor polygon.
  b.facet([at(0,-.34,-.54),at(l,-.34,-.54),at(l,.89,-.54),at(0,.89,-.54)],brick,true,0,.94);
  b.facet([at(0,.13,-.58),at(l,.13,-.58),at(l,.13,.19),at(0,.13,.19)],brick,false,0,.91);
  b.facet([at(0,.13,.19),at(l,.13,.19),at(l,.61,.23),at(0,.61,.23)],'7d8272',true,0,.92);
  const stair=mid?5:4;
  for(let j=0;j<=stair;j++){
    const s=.16+(l-.32)*j/stair,h=1.48+(mid?.22:.0)*sin(PI*j/stair);
    const right=min(l,s+.069),left=s-.069;
    const posts=[at(left,.43,.12),at(right,.43,.12),at(right,.48,h),at(left,.48,h)];
    b.facet(posts,bark,false,0,.89);
    b.facet([posts[1],at(right,.59,.12),at(right,.61,h),posts[2]],top,false,0,.8);
  }
  for(const h of [.63,1.27]){
   b.facet([at(0,.51,h-.055),at(l,.51,h-.055),at(l,.51,h+.055),at(0,.51,h+.055)],bark,false,0,.93);
   b.facet([at(0,.51,h+.055),at(l,.51,h+.055),at(l,.70,h+.063),at(0,.70,h+.063)],top,true,0,.91);
  }
  for(let j=0;j<stair*3;j++){
    const s=.21+(l-.42)*(j+.5)/(stair*3),sway=.094*sin(j*2.34+i);
    const h=1.11+.45*sin(j*.78+i*.73)**2,long=.26+.14*cos(j*2.02)**2;
    const f=[at(s-.142,.56,h-.132),at(s+sway,.66,h+long),at(s+.218,.80,h-.015),at(s+sway,.56,h-.226)];
    b.facet(f,leaf,false,0,.76+.12*cos(j*1.31+i));
    b.facet(f.toReversed(),leaf,false,0,.76+.12*cos(j*1.31+i));
    planks++;
  }
 }
 return planks;
}

// A quiet view may keep some of the garden in frame instead of centering
// the empty water. Never reframe the actual fight or any outgoing bridge.
export function orchardBankLead(s,site,portrait){
 const p=s.p;
 if(site?.id!==orchardRoom||s.fight||s.cut||s.death||Math.abs(p.floor)>.08)return 0;
 const v=Math.max(0,min(1,(site.y-7.4-p.y)/3.6));
 const side=Math.max(0,min(1,(12.5-Math.abs(p.x-site.x))/3.3));
 return (portrait?5.2:2.7)*v*v*(3-2*v)*side;
}

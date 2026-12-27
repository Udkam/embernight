const {PI,atan2,hypot}=Math;
const silver=[0x233c42,0x406565,0xf5f1d4,0xbbd6cc];
const wash=[0x1e393f,0x2f6569,0xb7e2d6,0x81b7ae];
const toe=[0x254848,0x254848,0xe1efd4,0x2f605b];
const fade=u=>1-u*u*(3-2*u);

// Let the edge rise, settle and unroll towards the ends. No arrowhead:
// the dry, continuous line between the prints belongs to the terrain.
function crease(pull,r,t,quiet){
 const out=quiet?.82:1-(1-t)**3;
 const lift=quiet?0:.161*4*t*(1-t)**2*1.68;
 const v=r+1.14-.31*out,k=fade(t*t);
 pull(-.32,v-.069,-.96-1.19*out,v+.22,.141,.089,silver,k,lift);
 pull(.17,v+.093,1.33+1.23*out,v+.13,.118,-.114,silver,k,.78*lift);
}

// Two broken rims answer from across the ridge. The outer one peels away
// faster. Their centre stays clear for the bird and the actual crossing.
function bank(pull,r,t,side,quiet,trim=0,slide=0){
 const out=quiet?.67:1-(1-t)**2;
 const k=fade(t*t),scale=1-.24*trim,bow=side*(1-.46*trim);
 const v=side*(r+1.05+out-(.27+.69*out)*trim);
 pull(slide-(.83+1.53*out)*scale,v,slide+(1.25+1.52*out)*scale,v+.13*bow,.147,.37*bow,silver,.93*k);
 pull(slide-(.68+1.77*out)*scale,v+.09*bow,slide+(.62+out)*scale,v+.32*bow,.087,.48*bow,wash,.87*k);
}

// One small companion print, fixed to the far lip even if the player
// turns straight back. The four toes point out of the pass.
function print({pen,pull},p,exit,t,quiet){
 const v=exit*(p.r+2.18),u=.71*exit;
 pen(p.x+u*p.ux+v*p.nx,p.z+u*p.uz+v*p.nz,atan2(exit*p.nz,exit*p.nx));
 const a=fade(t*t),s=quiet?1:1-.14*fade(t);
 pull(-.218*s,.014,.096*s,0,.166*s,.013,toe,a);
 for(const side of [-1,1]){
  pull(.121*s,.086*side,.292*s,.102*side,.065*s,0,toe,a);
  pull(.038*s,.201*side,.18*s,.234*side,.054*s,0,toe,a);
 }
}

// Only one acknowledgement is live. Read event times from the director
// rather than inferring a fold on page load or from the player's facing.
export function passWake(brush,q,now,quiet){
 const p=q.pass;
 if(!p||!p.sides||(q.i===0&&q.j===-1)||q.combat||q.signing)return false;
 const opened=p.sides===3,crossed=opened&&p.crossed;
 const at=crossed?p.crossAt:opened?p.openAt:p.halfAt;
 const age=now-at;
 if(!(at>=q.entry&&age>=0&&age<(crossed?.72:opened?.85:1.05))||
    hypot(q.x-p.x,q.z-p.z)>21)return false;
 if(crossed){
  print(brush,p,p.crossSide===1?-1:1,age/.72,quiet);
  return true;
 }
 const side=p.halfSide||p.sides;
 brush.pen(p.x,p.z,atan2(p.uz,p.ux)+(side===2?PI:0));
 if(age<.37)crease(brush.pull,p.r,age/.37,quiet);
 if(opened){
  if(age>=.13)bank(brush.pull,p.r,(age-.13)/.72,1,quiet);
  if(age>=.23)bank(brush.pull,p.r,(age-.23)/.62,-1,quiet);
 }else if(age>=.25){
  // A south-facing shore can project under the PC command strip. Carry
  // the answer along the uphill end of that same feather. The stamp is
  // anchored to the ridge, even if the player moves before the reply.
  const dir=side===2?-1:1;
  const south=-dir*p.nz*(p.r+1.65)*2;
  const trim=1-fade(Math.min(1,Math.max(0,(south-3.5)/2.7)));
  const slide=-dir*Math.min(1,Math.max(-1,p.uz*2))*1.69*trim;
  bank(brush.pull,p.r,(age-.25)/.8,-1,quiet,trim,slide);
 }
 return true;
}

import {springDistance} from './spring-lens.js';

const {min,max,abs,hypot,sin,cos,atan2,round}=Math;
const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x));
const profiles=new WeakMap(),moves=new WeakMap();

// Follow the actual indexed edges, including the two cheeks of the open
// pass. Reuse the profile until this slot is printed again. Only the
// highest point in a 25 cm column can raise the line of sight.
function silhouette(g){
  const {array:xyz,version}=g.attributes.position;
  const known=profiles.get(g);
  if(known?.version===version)return known;
  const ids=g.index.array,count=min(ids.length,g.drawRange.count);
  let west=Infinity,east=-Infinity,north=Infinity,south=-Infinity;
  for(let i=0;i<xyz.length;i+=3){
    west=min(west,xyz[i]);east=max(east,xyz[i]);
    north=min(north,xyz[i+2]);south=max(south,xyz[i+2]);
  }
  const left=round(west*4),back=round(north*4);
  const width=round(east*4)-left+1,rows=round(south*4)-back+1;
  const columns=new Float32Array(width*rows).fill(-Infinity);
  let used=0;
  for(let i=0;i<count;i++){
    const a=3*ids[i],b=3*ids[i%3===2?i-2:i+1];
    const x=xyz[a],y=xyz[a+1],z=xyz[a+2];
    const dx=xyz[b]-x,dz=xyz[b+2]-z,dy=xyz[b+1]-y;
    const steps=max(1,Math.ceil(max(abs(dx),abs(dz))*3));
    for(let j=0;j<steps;j++){
      const t=j/steps,u=round((x+dx*t)*4),v=round((z+dz*t)*4);
      const id=(u-left)+(v-back)*width;
      const value=y+dy*t;
      if(columns[id]===-Infinity)used++;
      if(columns[id]<value)columns[id]=value;
    }
  }
  const top=new Float32Array(used*3);
  let i=0;
  for(let id=0;id<columns.length;id++){
    if(columns[id]===-Infinity)continue;
    top[i++]=(id%width+left)*.25;
    top[i++]=(Math.floor(id/width)+back)*.25;
    top[i++]=columns[id];
  }
  const profile={version,top,west,east,north,south};
  profiles.set(g,profile);
  return profile;
}

// Tilt the camera over foreground stone instead of cutting away the rock.
// A soft outer band starts the move before the traveller rounds a corner.
// Damping is one-sided: never lag behind an approaching wall.
export function clearRidgeSight(f,q,p,tiles,ratio,time,reduced=false){
  const h=f.w/ratio,s=sin(f.theta),c=cos(f.theta);
  const floor=p.floor||0,dx=f.x-p.x,dz=f.z-p.y;
  const vista=f.vista||0,d=springDistance({h,vista});
  const lead=dx*s+dz*c,side=dx*c-dz*s;
  const inset=max(0,lead)*vista/d;
  let track=moves.get(q.state);
  if(!track){track={};moves.set(q.state,track);}
  const dt=time-track.t;
  const same=dt>=0&&dt<.26&&hypot(q.x-track.x,q.z-track.z)<5&&track.reduced===reduced;
  // A third of a second of the accepted motion, never the raw stick.
  // The advance estimate cannot pull the lens through a cliff on a turn.
  const headroom=same&&dt>0?min(.34/dt,3.4/max(.001,hypot(q.x-track.x,q.z-track.z))):0;
  const mx=headroom?(q.x-track.x)*headroom:0,mz=headroom?(q.z-track.z)*headroom:0;
  const toward=mx*s+mz*c,across=mx*c-mz*s;
  // A dash through the mouth brings the low stone beside the runner
  // before one update of the usual camera lag. Keep the soft shoulder
  // above both banks, but require a hard lift only over the torso. Scale
  // that extra clearance down on the stones right beside the feet.
  const pass=q.pass;
  let mouth=0;
  if(pass?.sides===3){
    const dx=q.x-pass.x,dz=q.z-pass.z;
    mouth=ease((2.46-abs(dx*pass.ux+dz*pass.uz))/.61)*
      ease((pass.r+2.84-abs(dx*pass.nx+dz*pass.nz))/1.29);
  }
  let limit=f.phi,needed=f.phi;
  function trace(mesh,x,z){
    if(!mesh?.visible||!mesh.geometry.drawRange.count)return;
    const {top,west,east,north,south}=silhouette(mesh.geometry);
    if(west-x>36||east-x< -36||north-z>36||south-z< -36)return;
    for(let i=0;i<top.length;i+=3){
      const u=top[i]-x,v=top[i+1]-z,t=u*s+v*c;
      if(t<=-6||t>=35.4)continue;
      const rise=top[i+2]-floor;
      if(rise<.04)continue;
      const lateral=u*c-v*s;
      if(abs(lateral)>8)continue;
      const core=.72+min(1.3,abs(side)*vista*max(0,rise+t)/d);
      const shoulder=1.16+min(1.84,rise*.16);
      for(let j=0;j<=(mx||mz?2:0);j++){
        const ahead=.5*j,along=t-toward*ahead;
        const edge=abs(lateral-across*ahead)-core;
        if(edge>=shoulder||along< -1.46||along>=32)continue;
        const a=max(.03,along-.55);
        const b=min(rise+.27,Math.sqrt(1024-along*along));
        const tilt=min(1.549,atan2(b,a)+inset);
        if(tilt<=f.phi)continue;
        const cover=ease(1-edge/shoulder)*ease((along+1.46)/1.83);
        limit=max(limit,f.phi+(tilt-f.phi)*cover-.23*ahead);
        if(!j&&edge<.02-.305*mouth&&along>.11){
          const above=.11-mouth*max(0,.11-.08*rise);
          const back=.28-mouth*max(0,.28-.12*along);
          needed=max(needed,min(tilt,atan2(rise+above,max(.01,along-back))+inset));
        }
      }
    }
  }
  for(const tile of tiles){
    const x=q.x-tile.root.position.x,z=q.z-tile.root.position.z;
    trace(tile.rock.mesh,x,z);
    trace(tile.summit?.mesh,x,z);
  }
  if(same){
    if(dt===0)limit=track.limit;
    else if(limit>track.limit)
      limit=max(needed,min(limit,track.limit+dt*(1.97+(p.dodge?1.27*mouth:0))));
    else if(track.limit>track.base+.001)
      limit=max(limit,track.limit-min(dt*1.72,(track.limit-limit)*(1-Math.exp(-dt*7.4))));
  }
  Object.assign(track,{x:q.x,z:q.z,t:time,limit,base:f.phi,reduced});
  if(limit-f.phi>.0001){
    const centre=ease((limit-f.phi)/.51)*ease((limit-.5)/.88);
    f.phi=limit;
    f.x-=dx*centre;f.z-=dz*centre;
    f.y+=(floor+.675-f.y)*centre;
    f.vista=vista*(1-centre);
  }
  // Reframe along the lens's up vector. A steep cliff can force a much
  // higher pitch than the flight director anticipated. Keep both the
  // crown and the walker's toes in view without ever rotating the stick.
  if(!q.pass&&!q.preview)return;
  const a=sin(f.phi),b=cos(f.phi),k=(f.vista||0)/springDistance({h,vista:f.vista});
  const rise=floor-f.y,run=(p.x-f.x)*s+(p.y-f.z)*c;
  const toes=rise*b-run*a+.284*h*(1-k*(rise*a+run*b));
  let push=0;
  const bird=q.pass?.bird;
  if(bird?.visible&&bird.age>0&&!reduced){
    const above=bird.head.y-f.y;
    const ahead=(bird.head.x+q.ox-f.x)*s+(bird.head.z+q.oz-f.z)*c;
    const head=above*b-ahead*a-.349*h*(1-k*(above*a+ahead*b));
    push=max(0,head)*ease((bird.age-.29)/.7)*(1-ease((bird.age-1.88)/.73))*
      (1-ease(((p.speed||0)-1)/8));
  }
  const shift=min(toes,push);
  f.x-=shift*a*s;f.z-=shift*a*c;
  f.y+=shift*b;
}


// Negative image, not a full-screen colour filter. The portrait is frozen
// at the instant of capture. Edges use the same gate as the signed test.
import {headAt,aperture} from './photometry.js';
import {mountLightAt} from './darkroom-cues.js';
import {clamp,PI,sin,cos} from '../land.js';
const cream='#fff4d4',black='#0a101c',light='#b4ffe6',teal='#175860',carmine='#fb6941';
function portrait(d,p,fade,side){
  const {shape,circle,segment,c}=d;
  c.save();c.globalAlpha*=fade;
  const u=side,at=(x,y)=>[p[0]+x*u,p[1]+y*u];
  shape([at(-12,-4),at(-6,-19),at(-3,-23),at(8,-22),at(14,-6),at(3,-10),at(0,-3)],'#195a63',cream,1.6);
  circle(...at(0,-24),6,black,cream,1.7);
  shape([at(-3,-18),at(-19,-22),at(-28,-16),at(-21,-17),at(-7,-14),at(6,-19)],'#ff7546',black,1.2);
  segment(...at(-3,-9),...at(-6,0),cream,2.1);
  segment(...at(3,-9),...at(5,0),cream,2.1);
  c.restore();
}
export function projectFilm(d,z,at,t,ready,thick,scale){
  if(z.shape!=='shade'&&z.shape!=='reel')return false;
  const {segment,circle,diamond,shape}=d;
  const glow=ready?cream:t>.763?'#ffcf87':carmine;
  const edge=(a,b,col,u)=>{segment(...a,...b,black,u+2);segment(...a,...b,col,u);};
  if(z.shape==='shade'){
    const k=z.reach,max=27;
    const source=at(-3.74,0),photo=at(0,0),to=(x,i)=>at(x,i*aperture(z,x));
    const prog=clamp((z.t-(z.veiled||0))/(z.wind-(z.veiled||0)));
    const corners=[to(k,-1),to(max,-1),to(max,1),to(k,1)];
    shape([source,corners[0],corners[3]],ready?'#fabb569c':'#ff792846',glow,1.21);
    shape(corners,z.rested?'#99fdd474':'#11465193',black,4);
    shape(corners,null,ready?cream:light,thick);
    for(const dir of [-1,1]){
      edge(source,to(k,dir),glow,1.94);
      for(let i=0;i<18;i++){
        const x=k+.36+i*.941,a=to(x,dir),b=to(x+.471,dir);
        edge(a,b,cream,1.26);
      }
    }
    for(let i=0;i<4;i++){
      const x=k+.386+i*.98+((z.t*1.247)%1)*.61;
      const p=[at(x,-.461),at(x+.43,0),at(x,.461)];
      shape(p,null,black,7.38,false);shape(p,null,light,3.83,false);
    }
    const v=clamp(scale/44,.736,1.237);
    portrait(d,photo,.917,v);
    const tangible=mountLightAt(z);
    circle(...source,tangible?11.264*v:14.48*v,tangible?null:black,glow,2.436);
    for(let i=0;i<(tangible?0:8);i++){
      const a=i*PI/4,h=(1-prog)*8.96*v+1.167;
      const foot=(l,r)=>[source[0]+r*cos(a+l),source[1]+r*sin(a+l)];
      shape([foot(-.4,11.31*v),foot(.32,11.31*v),foot(.87,h),foot(.045,h)],i%2?'#ab6640':'#f4d48b',black,.67);
    }
    if(z.take===2)for(const n of [-1,1])diamond(source[0]+n*6.4,source[1]-21,4.9,cream,black,1.2);
  }else{
    const u=headAt(z),w=z.r,c=z.door,g=z.gap,depth=z.reach;
    const end=z.span;
    shape([at(-end,c-g),at(end,c-g),at(end,c+g),at(-end,c+g)],'#3faf9436');
    for(const i of [-1,1]){
      const y=c+g*i;
      // White rails preview the notch even before the strip advances.
      edge(at(-end,y),at(end,y),light,3.287);
      const edgeA=at(u-w,y),edgeB=at(u+w,y);
      shape([edgeA,edgeB,at(u+w,depth*i),at(u-w,depth*i)],'#231921db',glow,thick);
      const count=Math.ceil((depth-i*y)/.482);
      for(let h=0;h<count;h++){
        const lip=y+i*(.194+.482*h);
        for(const dir of [-1,1]){
          const left=u+dir*w*.723;
          segment(...at(left,lip),...at(left,lip+i*.185),cream,2.84);
        }
        if(h%3===1)segment(...at(u-.524*w,lip),...at(u+.524*w,lip),'#f7be7469',1.43);
      }
      edge(edgeA,edgeB,light,3.28);diamond(...at(u,y),5.21,teal,cream,1.67);
    }
    const gate=at(0,c);
    diamond(...gate,12.8,teal,light,1.59);circle(...gate,5,cream,black,.8);
    for(const y of [c-g-1.181,c+g+1.181]){
      const x=u+.959+(ready?.387:t*1.473);
      const arrow=[at(x,y-.44),at(x+.47,y),at(x,y+.44)];
      shape(arrow,null,black,5.7,false);shape(arrow,null,glow,3,false);
    }
  }
  return true;
}
export function projectPose(e,root,g,t,pose,walk,move) {
  if(e.posture!=='shutter'&&e.posture!=='celluloid'&&e.posture!=='bellows')return;
  const {drive,load,release}=pose;
  const sprung=sin(walk*1.241)*move,breath=sin(t*3.73+e.id);
  for(const [sgn,side] of [[-1,'L'],[1,'R']]){
    const reel=g('Spindle'+side),ear=g('Ear'+side),hood=g('Hood'+side);
    if(ear)ear.rotation.set(-.26*sprung-.874*drive,-.27*sgn*load,
      sgn*(.116*breath-.478*load+.557*release));
    if(reel)reel.rotation.z=sgn*(e.walk*.841+t*(e.phase>1?1.914:.668)+load*4.331+drive*2.867);
    if(hood)hood.rotation.y=sgn*(.139+.511*load-.116*breath-.271*drive);
    if(g('Foot'+side))for(const [i,name] of ['Leg','Foot','Toe'].entries()){
      const kick=sgn*sin(walk*1.46+i*2.20);
      const joint=g(name+side);
      joint.rotation.set(.21+kick*move*.347,sgn*(.211*kick+.316*load),-.071+.354*move*kick-.42*sgn*drive);
      g('Strip'+i).rotation.set(.088*sin(t*4.82+.91*i)+.251*move+.391*load,.243*sin(t*4.2-i+.2*walk),0);
    }
  }
  const pupil=g('Aperture'),tube=g('Bellows');
  if(pupil)pupil.rotation.z=1.7*drive-2.78*load+.113*breath;
  if(e.posture==='shutter')root.position.y+=.424*Math.max(0,sprung)-.147*load+.116*drive;
  if(tube){
    tube.scale.z=1+.399*load-.273*drive+.035*breath;
    g('Bulb').rotation.x=.394*breath-.733*load;
    g('Rake').rotation.y=1.422*release-.65*load;
  }
}

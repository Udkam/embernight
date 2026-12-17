// Secondary motion for the six outlying roads. Only anatomical joints are
// addressed. Pose is sampled, never integrated, so pausing will not drift.
const {sin,cos,max,min,PI}=Math;
export function articulate(e,root,part,time,pose,walk,move){
  const b=part('Body'),h=part('Head'),a=e.attack;
  const {drive,load,twist,release,cast,follow}=pose;
  const t= time+e.id*.572,breath=sin(2.184*t),spring=sin(walk)*move;
  const active=a?.stage==='live'&&a.duration?sin(PI*min(1,a.live/a.duration)):0;
  const {posture:k}=e;
  switch(k){
    case 'scissorwing':
      b.rotation.x+=.467*load-.637*drive;root.position.y+=.277*sin(5.86*t)+.46*load-.342*active;break;
    case 'linotype':
      b.rotation.y+=.53*twist;h.rotation.x-=.437*drive;
      root.position.y+=.312*load-.129*active;break;
    case 'courier':
      h.rotation.z+=.123*sin(t*1.671)-.273*load;b.rotation.x+=.21*load+.1*follow;break;
    case 'lizardeau':
      b.rotation.z+=.127*spring;b.rotation.y+=.174*spring+.527*cast;
      part('Tail').rotation.y+=1.239*release*e.flank;break;
    case 'jeweller':
      part('Orbit').rotation.set(.281*sin(t*2.44)+1.247*load,t*.611+twist,.24*breath+.744*release);
      root.position.y+=.187*sin(t*3.147);break;
    case 'mirrorwing':
      b.rotation.x+=.168*load;h.rotation.z+=.328*twist;root.position.y+=.317+.261*sin(t*3.43)+.362*load;break;
    case 'paddler':
      b.scale.y*=1-.33*load+.268*active;b.scale.x*=1+.194*load-.119*active;
      root.position.y+=1.024*active-.083*load;part('Plate').rotation.set(.22*sin(t),t*.8,.139*breath);break;
    case 'steep':b.rotation.z-=.513*load-.372*drive;h.rotation.z+=.227*load;break;
    case 'kettle':
      b.rotation.z+=.497*drive-.163*load;
      h.rotation.x+=.294*load;h.rotation.y+=.546*twist;break;
    case 'porter':b.rotation.z+=.124*spring;root.position.y+=.139*load;break;
    case 'shark':{
      const low=a?.id==='finBack';
      b.rotation.x+=(low?.186:-.292)*load+(low?-.481:.326)*active;
      b.rotation.y+=.161*sin(7.831*t);
      b.rotation.z+=(low?-.365:.173)*load+active*.22;
      part('Tail').rotation.y+=(low?.27:.43)*sin(t*9.234);
      root.position.y+=(low?-.275:.346)*load+(low?-.53:.43)*active;
      break;
    }
    case 'whale':
      b.rotation.z+=.1*breath;b.rotation.x+=.162*sin(2.712*t)+.196*load;
      root.position.y+=.237*breath+.219*active;
      part('Wheel').rotation.set(0,0,2.169*t+1.377*release);break;
    case 'fuse':h.rotation.x+=.431*load-.113*drive;h.rotation.z+=.212*spring;break;
    case 'drum':b.rotation.y+=.146*breath+e.flank*.42*load;h.rotation.x-=.14*drive;break;
    case 'lion':
      part('Jaw').rotation.x=.103+.089*sin(t*7.46)+.647*load+.187*release;
      h.rotation.set(-.196*load+.47*drive+.086*sin(t*7.14),.503*twist+.123*spring,.164*sin(t*4.667)+.348*drive*e.flank);
      b.rotation.x+=.13*spring;root.position.y+=.17*max(0,spring)+.627*active;break;
    case 'mantis':h.rotation.z+=.176*breath-.24*twist;b.rotation.x+=.294*load;break;
    case 'dandelion':part('Orbit').rotation.set(.273*breath,t*1.279+1.413*load,.27*drive);break;
    case 'orchard':h.rotation.y+=.191*breath+.332*twist;h.rotation.z+=.164*follow;break;
    default:return;
  }
  for(const [i,side] of [[-1,'L'],[1,'R']]){
    const arm=part('Arm'+side),wing=part('Wing'+side),leg=part('Leg'+side);
    const step=i*spring;
    switch(k){
      case 'courier':
      case 'scissorwing':
        wing.rotation.set(.172*drive,.143*load,i*(sin(t*(k==='courier'?4.27:14.8))*.263+.564*load-.473*drive));
        if(arm)arm.rotation.set(-.36*load-.307*drive,twist*.639,i*(.138+.581*load));
        break;
      case 'linotype':arm.rotation.set(-.763*load+.906*drive,i*.19*twist,i*.095);break;
      case 'lizardeau':
      case 'paddler':
        arm.rotation.set(-.544*step-.467*load+.372*active,i*.18*drive,0);
        leg.rotation.x+=.81*active-.619*load;break;
      case 'mirrorwing':
        wing.rotation.set(.177*sin(t*3.864),i*(.373*breath+.822*load-.779*drive),i*.219*twist);
        arm.rotation.z+=i*.419*load;break;
      case 'steep':
      case 'kettle':
        arm.rotation.set((i>0?-.842:-.419)*load+.613*drive,i*.353*twist,i*.137*breath-.593*drive);
        break;
      case 'porter':
        arm.rotation.set(-.321*load-.51*drive,i*(.519*load-.644*drive),i*.272*step);
        leg.rotation.z=step*.418;break;
      case 'shark':
      case 'whale':{
        const ribs=part('Gill'+side);
        if(ribs)ribs.rotation.z=i*(.053+.121*breath+.33*load-.151*drive);
        arm.rotation.set(.218*sin(3.04*t),i*.17*drive,i*(.259*breath+.623*load-.314*active));
        break;
      }
      case 'drum':
        arm.rotation.x=-.917*load+.887*drive+.612*i*sin(t*8.63)*(drive+.074);
        break;
      case 'lion':arm.rotation.set(-.551*step-.449*load+.478*active,-i*.102*twist,.041*i);break;
      case 'mantis':{
        const strong=(a?.id==='mantisOut'?-1:1)===i;
        arm.rotation.set(-.191*load+.524*drive, i*(.436*load-.812*drive)*(strong?1:.4),-i*.274*twist);break;
      }
      case 'orchard':
        wing.rotation.set(.294*load,.283*breath,i*(.092+.413*load+.769*cast+.246*follow));
        arm.rotation.set(-.417*load+.147*drive,i*.642*twist,i*(.121*breath+.533*release));break;
    }
  }
}

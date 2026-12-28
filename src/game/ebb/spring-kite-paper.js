import {windFieldGust,windX,windZ} from './spring-wind-sample.js';

const {PI,sin,cos,min,max,abs,exp}=Math;
const ink=0x19253e,sea=0x207677,jade=0x5eb2a0,ivory=0xffefc9;
const gold=0xfbc465,red=0xda3525,light=0xff7952;
const ease=t=>{const a=min(1,max(0,t));return a*a*(3-2*a);};
const snap=t=>t<=0||t>=1.25?0:sin(t*24)*exp(-4.6*t);

// One paper skin on two angled bamboo spars. Split the painted bands
// at the elbow, so the ochre rim and the blue wing share one fold.
function pattern(){
  const pieces=[];
  for(const side of [-1,1]){
    let layer=0;
    function patch(c,...points){pieces.push([c,points.map(([a,b])=>[side*a,b]),layer++]);}
    const root=[.12,.21],joint=[.68,.39],tip=[1.42,.53],heel=[.54,-.34];
    patch(ink,root,[.56,.51],[1.01,.59],tip,[.83,-.09],heel,[.14,-.16]);
    patch(gold,root,[.56,.51],[1.01,.59],tip,[.86,.49],joint);
    patch(side>0?0x175360:0x216c74,root,joint,[.47,.01],[.14,-.12]);
    patch(sea,joint,tip,[.82,-.012],[.47,.01]);
    patch(ivory,[.28,.22],[.52,.37],[.45,.2],[.22,.035]);
    patch(jade,[.53,.24],[.75,.38],[.64,.15],[.5,.07]);
    patch(ivory,[.72,.15],[.86,.395],[1.29,.49],[1.03,.29]);
    patch(red,[.19,-.1],[.51,-.02],[.77,-.06],heel);
    patch(gold,[.27,-.122],[.59,-.083],[.52,-.24]);
    patch(ink,[0,-.26],[.21,-.15],[.69,-.96],[.12,-.62],[0,-.45]);
    patch(sea,[.035,-.35],[.2,-.26],[.58,-.85],[.17,-.576]);
    patch(ivory,[.17,-.42],[.54,-.81],[.31,-.64]);
    patch(red,[0,.27],[.18,.27],[.267,.004],[.135,-.37],[0,-.54]);
    patch(ivory,[0,.125],[.16,.08],[.172,-.097],[0,-.415]);
    patch(ink,[0,.68],[.19,.54],[.238,.32],[.12,.146],[0,.187]);
    patch(light,[0,.374],[.152,.25],[0,.133]);
    patch(gold,[0,.807],[.09,.617],[0,.551]);
    // A curled eye with a speck of unpainted paper.
    for(const [r,c,offset,n] of [[.083,ivory,0,9],[.047,ink,.007,7],[.017,ivory,-.005,5]]){
      patch(c,...Array.from({length:n},(_,j)=>[
        .118+offset+r*cos(2*PI*j/n),.443-offset+r*sin(2*PI*j/n)]));
    }
  }
  return pieces;
}
const paper=pattern();

// Lift along the same eastbound front as the meadow. At the moment of
// release both paths have the exact same centre, bank and tether length.
function kitePose(q,reduced){
  const t=reduced?0:q.t,age=q.done?q.age:0;
  const gust=reduced?.45:windFieldGust(q.x,q.z,t),loose=q.choice==='cut';
  const lift=ease(age/(loose?1.82:1.27)),run=loose?age*ease(age/.73):0;
  const kick=reduced?0:sin(PI*min(1,age/.84));
  const flutter=reduced?0:sin(t*2.83);
  const along=2.04+.41*gust+lift*.93+run*(reduced?.81:2.85);
  const drift=.11*flutter-(reduced?0:.51)*kick;
  const x=windX*along-windZ*drift,z=windZ*along+windX*drift;
  const y=3.04+.37*gust+.104*flutter+lift*(loose?(reduced?1.32:3.06):1.27)+.37*kick;
  const tilt=.21+.16*gust+.064*flutter+.19*kick+run*.086;
  const pitch=.42+.081*flutter-.13*lift,yaw=-.24+.045*flutter-.09*kick;
  const r=cos(tilt),s=sin(tilt),c=cos(pitch),h=sin(pitch),u=cos(yaw),v=sin(yaw);
  function place(a,b,layer=0){
    // Keep each half on its bamboo plane. Very thin raised strokes
    // retain their order while the paper writes the true wing depth.
    const span=abs(a),depth=span*(.11+.09*gust+.82/1.42*(.08+.07*flutter))+.00043*layer;
    const l=r*a+s*b,k=r*b-s*a,d=c*depth-h*k;
    return [x+u*l+v*d,y+c*k+h*depth,z+u*d-v*l];
  }
  return {t,gust,place,reduced,alpha:loose?1-ease((age-1.78)/.62):1};
}

function grass(q,pose,face){
  const {t,gust}=pose;
  const brush=!pose.reduced&&q.phase==='miss'?sin(PI*q.age/1.8):0;
  const open=q.done?ease(q.age/.69):0;
  const knot=[.068*gust,.53-.27*open,.02];
  for(let j=0;j<15;j++){
    const a=2.4*j,w=.23+.076*sin(j*17),r=.36+.163*cos(5*j)+.24*open;
    const x=w*cos(a),z=w*sin(a),height=.42+.126*sin(j*4.6)-.185*open;
    const root=[x,-.032,z],knee=[x+.04,height*.52,z];
    const tip=[r*cos(a)+.21+.14*gust,height,r*sin(a)-.08];
    face(j%2?0x495048:0x6e7965,[root,[x-.105,.024,z+.061],knee,tip]);
    face(j%3?0xc0be8d:0xfbe7b1,[knee,[x+.106,height*.54,z],tip]);
  }
  // A red bow traps the grass against the spool. When the stalks fan
  // back out the pressed flower beneath them can open around the loop.
  const [x,y,z]=knot;
  const spring=q.done&&!pose.reduced?snap(q.age):0;
  face(ink,[[-.07,0,0],[.07,0,0],[x+.041,y,z],[x-.041,y,z]]);
  for(const side of [-1,1]){
    const height=y+.17+.06*side+.09*brush+.043*sin(3*t+side)+.118*spring;
    const end=[x+side*(.48+.097*spring),height+spring*side*.19,z-.06-.11*spring];
    face(red,[knot,[x+side*.31,height+.065,z],end,[x+side*.362,y-.083,z+.02]]);
    face(light,[knot,[x+side*.31,height+.065,z],end]);
    face(red,[knot,[x+side*.15,y-.064,z],[x+side*.32,y-.247,z+.25],
      [x+side*.13,y-.17,z+.26]]);
  }
  face(gold,[[x-.108,y,z],[x,y+.109,z],[x+.108,y,z],[x,y-.112,z]]);
  if(open>0)for(let i=0;i<5;i++){
    const a=i*2*PI/5+1.05,r=.285*open;
    const petal=(v,k)=>[x+k*r*cos(v),y+.027+k*r*sin(v)*.69,z-k*r*sin(v)*.75];
    face(i%2?ivory:gold,[knot,petal(a-.51,.82),petal(a,1.07),petal(a+.51,.82)]);
  }
  return knot;
}

// Small folded trimmings shaken out of the bow and fork. Their launch
// points belong to the paper at that instant, even on a skipped frame.
const flecks=[light,ivory,jade,gold,red,ivory,0x65d6bf];
function trimmings(q,face){
  if(!q.done||q.age<=0||q.age>1.86)return;
  const loose=q.choice==='cut',n=loose?9:5;
  for(let j=0;j<n+(loose?5:3);j++){
    const high=j>=n,k=j-n,side=j%2?1:-1;
    const wait=high?.218+.063*k:.012*j,t=q.age-wait;
    const life=(loose?1.42:1.07)-.19*cos(j*7.5)-(high?.26:0);
    if(t<=0||t>=life)continue;
    const born=q.t-t,gust=windFieldGust(q.x,q.z,born);
    const seed=2.4*j,spin=seed+side*t*(8.1+2.6*cos(seed));
    const [a,b,c]=high?
      kitePose({...q,age:wait,t:born},false).place(side*.64,-.91):
      [.068*gust+.12*cos(seed),.53-.27*ease(wait/.69),.02+.06*sin(seed)];
    // The initial kick loses speed to the air. A longer sideways
    // drift follows the same wind as the grass and the kite.
    const glide=1-exp(-3.2*t),roll=sin(4.6*t+seed)*glide;
    const up=(high?.67:1.9)+(loose?.59:.3)*cos(1.71*j);
    const along=t*(1.48+.93*gust)+(high?-.32:side*1.14)*glide+.24*roll;
    const across=(high?.64:1.26)*sin(seed)*glide+.38*roll;
    const x=a+windX*along-windZ*across,y=b+up*glide-1.03*t+.122*roll;
    const z=c+windZ*along+windX*across;
    const size=(.082+.026*cos(j*17))*ease(t/.062)*(1-ease((t-life+.39)/.39));
    const yaw=seed+t*3.84,tilt=sin(spin),s=sin(yaw),d=cos(yaw),w=.54*size;
    const tip=[x+d*size,y+tilt*size,z+s*size],tail=[x-d*size,y-tilt*size,z-s*size];
    // Two facets catch opposite light as the paper rolls. No view axes.
    const l=cos(spin+.71),r=cos(spin-.71),colour=flecks[j%flecks.length];
    face(l>.38?ivory:colour,[tip,[x-s*w*l,y+w*sin(spin+.71),z+d*w*l],tail],.96);
    face(r<-.41?gold:colour,[tip,tail,[x+s*w*r,y-w*sin(spin-.71),z-d*w*r]],.87);
  }
}

export function paintKite(q,reduced,face){
  const pose=kitePose(q,reduced);
  const {place,t,alpha,gust}=pose,knot=grass(q,pose,face);
  if(!alpha)return;
  const cut=q.choice==='cut',age=q.done&&!reduced?q.age:0;
  const free=!cut?0:reduced?ease(q.age/.85):1-(1+8*age)*exp(-8*age);
  const [x,y,z]=place(0,-.06);
  let end;
  for(let i=0;i<=16;i++){
    const u=i/16,bow=4*u*(1-u),v=1-u;
    // Tension travels up from the knot. A held cord sends the pulse
    // back along the bowed middle, both endpoints still fixed.
    const pulse=age-.188*u,fling=cut?v*snap(pulse):
      bow*(snap(pulse)-.51*snap(age-.188*(2-u)));
    const curl=cut?v*snap(pulse-.042):bow*snap(pulse-.061);
    const strand=[knot[0]*v+x*u+(.17+.105*gust)*bow+(x-.34)*free*v+.55*fling,
      knot[1]*v+y*u-.18*bow+(y-2.33)*free*v+.49*curl-.18*fling,
      knot[2]*v+z*u+.083*bow+z*free*v+.54*curl];
    const flash=age>0?1-ease(abs(pulse-.051)/.042):0;
    const w=.021*(i%4===1?1.55:1)+.018*flash;
    const pair=[[strand[0]-w,strand[1]+w*.42,strand[2]],[strand[0]+w,strand[1]-w*.42,strand[2]]];
    if(end)face(flash>.2?gold:i%4===1?red:ivory,[end[0],end[1],pair[1],pair[0]],alpha);
    end=pair;
  }
  // The two fork ribbons respond after the paper. They taper toward
  // different tips and trail along the grass rather than hanging rigidly.
  for(const side of [-1,1]){
    const [a,b,c]=place(.64*side,-.91);
    let last;
    for(let i=0;i<=10;i++){
      const u=i/10,k=.87+.12*side;
      const ripple=(reduced?0:sin(t*4.6-5*u+side))*u;
      const kick=snap(age-.172-.136*u-.023*side)*u;
      const dx=a+u*k*(.76+.57*gust)+.079*ripple+.12*kick;
      const dy=b-.83*k*u+.15*ripple+.53*kick,dz=c-.41*u+.09*ripple+.38*kick*side;
      const w=(1.17-u)*.061;
      const pair=[[dx-w,dy-w,dz],[dx+w,dy+w,dz]];
      if(last)face(i===3||i===8?gold:side===1?red:jade,[last[0],last[1],pair[1],pair[0]],alpha);
      last=pair;
    }
  }
  if(!reduced)trimmings(q,face);
  for(const [colour,points,layer] of paper)face(colour,points.map(([a,b])=>place(a,b,layer)),alpha);
}

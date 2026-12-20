import {carpentry} from './festival-joinery.js';
const {cos,sin}=Math;
const roots=['41483a','414a40','57533d','405143','38483e'];
const plume=['ad9061','927554','cbab6b','a5986c','786347'];

// A marsh grows in patches: the short blades shed light onto the eggs,
// the longer hollow stems bend towards the open water in a single wind.
export function reedPatch(b){
 const {face}=carpentry(b);
 return (p,h,k,flower=0,eggs=false,n=8)=>{
  const [x,y,z]=p;
  const gust=.213+.319*sin(x*.931-z*.79)**2,lean=.146*sin(.363*x+.916*z);
  for(let j=0;j<n;j++){
   const a=2.4*j+k*.517,r=(.07+.254*(j*.339%1))*h;
   const head=j<flower;
   const length=h*(head?1.016+.234*cos(k+j):.439+.401*sin(k*3.46+j)**2);
   const q=(t,w=0,v=0)=>[x+r*cos(a)*(.301+t)+gust*h*t*t+w*.618+v,
    y+length*(t-.143*t*t*t),z+r*sin(a)*(.376+t)+lean*t*h+w];
   const foot=q(0),l=q(.396,-.041),r1=q(.417,.042),axis=q(.698,.002),tip=q(1);
   const stem=roots[(k+j)%5];
   face([foot,l,axis,r1],stem,0,.76);
   face([l,q(.683,-.038),tip,axis],stem);
   face([r1,axis,tip,q(.74,.032)],j%2?'807651':'627052');
   if(head){
    const c=plume[(k+j)%5];
    for(let i=0;i<5;i++){
     const t=.914+i*.062,w=(i%2?1:-1)*(.102-.012*i);
     const end=q(t+.17,w,.117+.064*cos(k+2.39*i));
     face([q(t),q(t+.086,w*.931,.038),end,q(t+.117,w*.2)],c,0,.697+.081*i);
    }
   }
   if(eggs&&j===0){
    for(let m=0;m<5;m++){
     const t=.424+m*.067;
     face([q(t-.031,0,.023),q(t,.049,.074),q(t+.029,.087,.04),q(t,.074,-.047)],m%2?'dcb96d':'cddc8d',.446);
    }
   }
  }
 };
}

export function swayReeds(m){
 const wind={value:0};
 m.uniforms.printGain={value:0};
 m.uniforms.reedDrift=wind;
 if(m.vertexShader)m.vertexShader='uniform float reedDrift;\n'+m.vertexShader.replace('world = q.xyz;',`
    float crown=max(0.,q.y+.42);
    float movement=.034*crown*crown*sin(q.x*.724+q.z*.481+reedDrift);
    q.x+=movement;
    q.z+=.382*movement;
    world=q.xyz;
 `);
 return (s,f)=>{wind.value=f.reduced?0:s.now*1.147;};
}

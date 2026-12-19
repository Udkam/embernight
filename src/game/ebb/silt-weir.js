import {Group} from '../../vendor/three.min.js';
import {carpentry,frame,interp,stain} from './festival-joinery.js';
import {mountReedBed,blindEarth,reedFan} from './reed-margin.js';
import {reedGateReady} from './reed-return.js';
import {sloughWater} from './slough-water.js';

const {PI,cos,sin}=Math;
const tau=2*PI;
function weirTeeth(b,[x,z,r]){
 const at=frame(x,0,z,-.346),{face,beam}=carpentry(b);
 const loop=(a,r,h)=>at(cos(a)*r,h,sin(a)*r);
 // The teeth of the duckweed trap are flush on the near side. The
 // crescent hood slopes up out of the water towards a broken back.
 for(let j=0;j<21;j++){
   const a=j*tau/21,t=(j+1)*tau/21;
   const lip=a=>.269-.134*sin(a)+.41*Math.max(0,-sin(a));
   const A=loop(a,r,.0),B=loop(t,r,.0),C=loop(t,r*.976,lip(t)),D=loop(a,r*.976,lip(a));
   const E=loop(t,r*.74,lip(t)+.061),F=loop(a,r*.74,lip(a)+.061);
   face([A,B,C,D],j%4===0?'665b48':'695a3b');
   face([C,D,F,E],j%3===2?'b09765':'937449');
   face([F,E,loop(t,r*.64,.024),loop(a,r*.64,.024)],'43392a');
   if(j>=12&&j<=19)face([D,C,loop(t,r*1.055,lip(t)*1.39),loop(a,r*1.055,lip(a)*1.39)],'575c41');
 }
 for(let j=-3;j<=3;j++){
  const t=j*.178,u=Math.sqrt(.799**2-t*t);
  beam(at(t,.114,u),at(t,.154,-u),.041,.083,'776449');
 }
 b.ring([x,z],.85,.85,.033,stain('14272a'),21);
 for(let j=0;j<42;j++){
  const a=j*2.4,rho=r+.083+(j%12)*.056+.41*sin(a+3.4);
  if(rho<=r*.96||cos(a*.91)<-.51)continue;
  const size=.06+.023*(j%4),leaf=frame(...loop(a,rho,.036+j*.0004),a+.5);
  face([leaf(-size,.016,-size*.7),leaf(size*.91,.0,-size*.83),leaf(size,.02,size*.33),leaf(.0,.046,size),leaf(-size,.024,size*.37)],j%5===0?'bcac56':'80883f',.064);
 }
}
function lostAnchor(b,[x,z,r]){
 const at=frame(x,0,z,-.429),{face,beam,cord}=carpentry(b);
 const points=[[.99,-.21],[.31,-.91],[-.48,-.82],[-.94,-.37],[-.81,.61],[-.23,.97],[.52,.83],[1,.27]];
 const ledge=points.map(([u,v],k)=>at(r*u*.86-.152,.673+.251*sin(k*1.40)+.13*u,r*v*.86));
 const brow=ledge.map(p=>interp(p,at(.215,1.23,-.32),.47));
 for(let i=0;i<points.length;i++){
  const j=(i+1)%points.length;
  const foot=k=>at(points[k][0]*r,-.21,points[k][1]*r);
  face([foot(i),foot(j),ledge[j],ledge[i]],i<3?'544b38':'37403a');
  face([ledge[i],ledge[j],brow[j],brow[i]],i%3?'6a684c':'8e7c5a');
 }
 face(brow,'897659');
 const shank=at(-.69,1.367,-.173);
 beam(at(.616,.28,.25),shank,.224,.174,'534333');
 beam(at(-.89,1.23,-.51),at(-.465,1.26,.332),.164,.11,'90714c');
 for(let j=0;j<4;j++)cord(at(-.66+.027*j,1.34,-.1),at(1.13-.084*j,.01,.59+.12*j),.26+.026*j,.052,j%2?'b29c67':'d5c18c',5);
 reedFan(b,at,1.03,414);
 reedFan(b,frame(x-.41,0,z-.65),1.25,416,true);
 reedFan(b,frame(x-.41,.02,z+.74),.583,48,false);
}

export function mountWeir(o,batch,light){
 const group=new Group(),water=batch(),rubble=batch(),surface=sloughWater(o,light);
 group.name='reed-weir';group.position.set(o.x,0,o.y);
 water.cap(o.edge,-.014,stain('284535'));
 lostAnchor(rubble,o.props[0]);weirTeeth(rubble,o.props[1]);
 const wetMat=light.material(),leaves=light.material(),breeze={value:0};
 if(leaves.vertexShader){
  leaves.uniforms.reedWind=breeze;
  leaves.vertexShader='uniform float reedWind;\n'+leaves.vertexShader.replace('vec4(position,','vec4(position+vec3(max(position.y,0.)*.072*sin(reedWind+position.x*.49+position.z*.28),0.,0.),');
 }
 for(const m of [leaves,wetMat])if(m.uniforms)m.uniforms.printGain={value:0};
 const closed=blindEarth(batch,leaves);
 group.add(water.bake(surface.mat),rubble.bake(wetMat),mountReedBed(batch,leaves,o.edge),closed);
 return {group,lamps:[],draw(s,t,f){
    closed.visible=!reedGateReady(s);
    surface.update(s,t,f.reduced);
    breeze.value=f.reduced?0:t*.96;
 }};
}

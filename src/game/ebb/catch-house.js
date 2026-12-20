import * as T from '../../vendor/three.min.js';
import {sightline} from '../tide/glints.js';
import {carpentry,frame} from './festival-joinery.js';
import {finished} from './delta.js';
import {mountEscapement} from './catch-gate.js';
import {mountSpringLoft} from './catch-well.js';

// The undercroft sits close to the north turn. The usual long-distance
// cut misses a player standing immediately behind the lower sill. Extend
// it along the camera ray without translating the building or its load.
const closeCut=`
 if(world.z<48.&&world.y>lockFoot.y+.058&&dot(world.xz-lockFoot.xz,v.xz)>.013){
   vec3 d=world-lockFoot-vec3(0.,.98,0.);
   vec2 q=(viewMatrix*vec4(d,0.)).xy;
   if(length(vec2(q.x,max(0.,abs(q.y)-.499)))<1.14)discard;
 }
`;

// Keep the original reachable paper, but let the receiving pan and
// charcoal rubbing be recognisable from the two approaches.
function slip(b,o,n,pan){
 const {face,beam}=carpentry(b),yard=o.id==='Catch';
 const p=frame(n.x,0,n.y,yard?-.05:-.47);
 if(pan){
  beam(p(-.71,.013,0),p(.71,.013,0),.794,.071,yard?'573e29':'43352a');
  for(const side of [-1,1]){
   beam(p(.68*side,.053,-.427),p(.68*side,.053,.414),.08,.106,'735337');
   beam(p(.24*side,.063,.23),p(.598*side,.063,.24),.043,.033,'987345');
  }
  if(yard)return;
  // A piece of charcoal and the two grooves the worker rubbed.
  beam(p(-.41,.12,-.052),p(-.538,.12,.273),.106,.083,'231f24');
  for(const q of [-.101,.127])beam(p(-.172,.056,q),p(.422,.056,q),.053,.041,'161b1d');
  return;
 }
 for(let i=0;i<2;i++){
  const s=.068*i,h=.114+i*.104,w=.314-i*.066;
  face([p(-w+s,h,-.242),p(w+s,h-.018,-.268),p(w+s,h+.037,.22),p(-w+s,h+.023,.217)],i?'eabc77':'a88351',.112);
  face([p(-w+s,h,-.242),p(s,h+.171,.116),p(w+s,h-.018,-.268)],i?'f3da9d':'ceac74',.201);
 }
 beam(p(.163,.266,-.197),p(.073,.408,.126),.049,.05,'704230');
}

export function mountCatchHouse(o,batch,light,note){
 const group=new T.Group(),mat=light.material(),lamps=[];
 mat.uniforms.printGain={value:0};
 const foot=new T.Vector3();
 mat.uniforms.lockFoot={value:foot};
 if(o.id==='Winder'&&mat.fragmentShader?.includes(sightline))
  mat.fragmentShader='uniform vec3 lockFoot;\n'+mat.fragmentShader.replace(sightline,sightline+closeCut);
 group.name=o.id==='Catch'?'EscapementHouse':'WindingRoom';
 const make=(name,build)=>{
  const b=batch();build(b);
  const m=b.bake(mat);
  m.name=name;group.add(m);
  return m;
 };
 const house=o.id==='Catch';
 const update=house?mountEscapement(make):mountSpringLoft(make);
 make(o.id+'Receiver',b=>slip(b,o,note,true));
 const paper=make(o.id+'Slips',b=>slip(b,o,note,false));
 return {group,lamps,draw(s,t,f){
  lamps.length=0;
  foot.set(s.p.x,s.p.floor||0,s.p.y);
  update(s,f);
  paper.visible=finished(s,o.id)&&!s.tide.arc.readings.includes(o.id)&&!(s.fight&&s.id===o.id);
  if(paper.visible&&!s.fight)lamps.push({...note,z:.56,w:.514});
 }};
}

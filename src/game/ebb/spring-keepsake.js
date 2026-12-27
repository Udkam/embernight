// At the far end of a paper bridge the answer belongs to the landscape.
// A scion takes the missing shard, or a smaller paw reaches through water.
import {Group} from '../../vendor/three.min.js';
import {paperStations,springReplyOffset} from './paper-home-layout.js';
import {paperHanded,paperLand} from './paper-home.js';
import {frame,stain} from './festival-joinery.js';

const {PI,min,max,sin,cos}=Math;
const tau=PI*2;
const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t);};
const point=(p,r,a,h)=>[p[0]+r*cos(a),h,p[1]+r*sin(a)];
const bark=['322925','59412e','87603d','ad8049','6b4932','3d3130','3a3830','463d30'];

// The root flattens towards the pool. Two seams in the bark continue up
// into the gold join on the broken earlobe instead of drawing a halo.
function limb(b,rows){
 let last;
 for(const [x,y,z,r,a,t] of rows){
  const ring=[];
  for(let j=0;j<8;j++){
   const u=tau*j/8+.25*t,w=r*(1+.08*cos(3*u));
   ring.push([x+cos(a)*w*cos(u)-sin(a)*sin(t)*w*sin(u),
    y+cos(t)*w*sin(u),z+sin(a)*w*cos(u)+cos(a)*sin(t)*w*sin(u)]);
  }
  if(last)for(let j=0;j<8;j++){
   const k=(j+1)%8;
   b.facet([last[j],ring[j],ring[k],last[k]],stain(bark[j]),true);
  }
  last=ring;
 }
 b.facet(last,stain('926e43'),true);
}

function branch(b){
 limb(b,[[-2.069,-.097,-1.14,.122,-1.4,0],[-1.48,-.048,-.873,.148,-.97,.07],
  [-1.08,.048,-.601,.139,-.972,.04],[-.81,.011,-.452,.122,-1.12,.13],
  [-.498,.112,-.428,.147,-1.453,.52],[-.327,.337,-.26,.102,-.826,.882],
  [-.218,.39,-.23,.081,-.563,.89],[-.096,.678,-.089,.081,-.86,1.2],[0,.823,0,.039,-.93,1.28]]);
 limb(b,[[-.57,.054,-.39,.064,-1.31,.2],[-.286,.125,-.522,.076,-1.56,.09],
  [.081,.201,-.607,.065,-1.71,.12],[.534,.398,-.562,.05,-1.37,.29],
  [.602,.556,-.47,.041,-1.29,.59],[.963,.742,-.49,.012,-1.91,.11]]);
 for(let i=0;i<7;i++){
  const k=i/7,at=frame(.235+.606*k,.293+.407*k,-.618+.13*k,.54+.75*i);
  const a=at(0,0,0),q=at(.231,.121,0),end=at(.433,.218-.23*sin(i*9),0);
  for(const d of [-1,1]){
   const side=at(.243,.047,.11*d);
   b.facet([a,q,side],stain(d===1?'435d3c':'617547'),true);
   b.facet([q,end,side],stain(d===1?'739245':'b19743'),true);
  }
 }
}
function water(b){
 for(let j=0;j<28;j++){
  const edge=i=>{const a=tau*i/28,r=1.18+.13*cos(3*a)+.076*cos(5*a);return [r*cos(a),r*.752*sin(a)];};
  b.cap([[0,0],edge(j),edge(j+1)],.026,stain('274749'));
  b.line(edge(j),edge(j+1),.033,.036,stain(j%11<6?'70775c':'384947'));
 }
 // A pair of shallow grooves in the wet stone catches the same water.
 for(const d of [-1,1]){
  b.line([-.41*d,-.65],[-.24*d,-1.11],.154,.023,stain('345254'));
  b.line([-.24*d,-1.11],[-.39*d,-1.67],.104,.027,stain('324346'));
 }
 for(let i=0;i<7;i++){
  const a=.417+.918*i;
  b.ring([0,0],.68+.174*sin(2.1*i),.021,.044,stain('69a4a3'),5,.07,a,a+.28);
 }
}

function pad(b,at,x,z,r,scale,tone,lit){
 const points=Array.from({length:12},(_,i)=>at(x+r*cos(i*tau/12),.059,z+scale*r*sin(i*tau/12)));
 b.facet(points,stain(tone),true,lit);
}

function paw(b,small){
 const at=small?frame(.423,.006,-.067,2.235):frame(-.494,0,.19,-.492);
 const k=small?.72:1;
 const toe=small?'c3d7c3':'c47a47';
 pad(b,at,0,0,.221*k,.76,toe,.11);
 for(let j=0;j<4;j++){
  const a=-2.63+.711*j;
  pad(b,at,k*.341*cos(a),k*.293*sin(a),.071*k,1.36,toe,.136);
 }
 // The large and little hand cut the same double return mark, at two sizes.
 for(const d of [1,.437]){
  const r=.097*k*d;
  const corners=[[-r,-r],[r,-r],[r,r],[-r,r]];
  for(let j=0;j<4;j++){
   const corner=n=>{const [u,v]=corners[n%4],p=at(u,.09,v);return [p[0],p[2]];};
   b.line(corner(j),corner(j+1),.015*k,.078,stain('523c31'));
  }
 }
}

// Each petal is a cup with a warm underside, folded midrib and a cut tip.
// The last petal has a gold break along its chipped edge.
function petal(b,index){
 const angle=index*tau/5-.51;
 const lip=index===4;
 const p=(u,v)=>{
  const r=.043+.731*u,across=.544*sin(PI*(.11+.814*u))*v;
  const y=.069+.218*u+.175*u*u+.061*v*v+.044*sin(u*PI+index);
  return point([0,0],r-(lip&&u>.87&&v>0?.123:0),angle+across,y);
 };
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){
  const a=i/5,q=(i+1)/5,l=j*.5-1,r=l+.5;
  const inner=i===0?'cd8054':i<2?'e8c899':j<2?'f2ead3':'fff8df';
  b.facet([p(a,l),p(q,l),p(q,r),p(a,r)],stain(lip&&i===4&&j===2?'d08a35':inner),true,i<2?.073:.132);
 }
}
function calyx(b){
 for(let i=0;i<15;i++){
  const u=tau*i/15,h=.282+.057*sin(i*7.27);
  const tip=point([0,0],.184,u,h);
  b.facet([[0,0,0],point([0,0],.13,u+.102,.076),tip,point([0,0],.127,u-.102,.089)],stain('c57f39'),true,.15);
  const [x,y,z]=tip;
  b.cap(Array.from({length:5},(_,k)=>[x+.031*cos(tau*k/5),z+.031*sin(tau*k/5)]),y,stain('ffe792'),.272);
 }
}
export function mountKeepsake(o,batch,material,parent,key){
 const high=key==='archive',at=paperStations[key].recipient;
 const root=new Group();
 root.name=high?'MendedSprig':'RipplePrint';
 const [dx,dz]=springReplyOffset[key];
 root.position.set(at[0]+dx,0,at[1]+dz);root.visible=false;parent.add(root);
 function add(name,build){
  const b=batch();build(b);
  const mesh=b.bake(material);mesh.name=name;
  root.add(mesh);return mesh;
 }
 add(high?'EarlobeBranch':'EarthenBasin',b=>{
  if(high){
   branch(b);
   limb(b,[[-.51,.058,-.476,.112,1.181,0],[-.116,.029,.047,.121,1.023,.17],
    [.508,.034,.241,.073,1.338,.044],[.785,.026,.607,.061,1.76,.18],
    [1.26,-.035,.857,.048,.821,0]]);
  }else{
   water(b);paw(b,false);
   for(let i=0;i<2;i++)pad(b,frame(1.07+i*.313,0,.635+.249*i,.273),0,0,.086,.672,'ae7243',.073);
  }
 });
 const answer=high?null:add('LittlePaw',b=>paw(b,true));
 const hearts=add('Pollen',calyx);
 const petals=Array.from({length:5},(_,j)=>add('Petal'+j,b=>petal(b,j)));
 const copy=add('CreasedParchment',b=>{
  const p=frame(high?-.65:.73,high?.218:.066,high?-.39:.363,high?-.43:.28);
  const corner=(x,z)=>p(x,.142*x*x-.134*z,z);
  for(const side of [-1,1]){
   b.facet([corner(0,-.216),corner(.256*side,-.216),corner(.249*side,.213),corner(0,.216)],
    stain(side>0?'e4ce9e':'c3ac80'),true,.038);
  }
  pad(b,p,.101,.049,.049,.89,'b3311a',.057);
 });
 let owner,last=-1,accepted=false,start=-Infinity;
 return (s,t,f)=>{
  const active=paperLand(s)===key;
  const visible=active&&s.run&&!s.fight&&!s.cut&&!s.death&&!f.wardrobe;
  const handed=active&&paperHanded(s)===key;
  const now=s.now||0;
  const here=s.id===o.id;
  if(s!==owner||now<last||!here||!active||f.reduced||!handed){
   accepted=handed;start=-Infinity;
  }else if(!s.panel&&!accepted){
   accepted=true;start=now;
  }
  owner=s;last=now;
  root.visible=!!visible;
  if(!root.visible)return;
  const age=accepted?now-start:-1;
  const open=ease((age-.14)/.88);
  if(answer){
   const k=ease(age/.54);
   answer.visible=k>0;
   answer.position.set(.301*(1-k),0,-.51*(1-k));
  }
  const lift=high?.818:.085,scale=high?1:.549;
  copy.visible=open<1;
  copy.scale.setScalar(1-.86*open);
  copy.position.y=.188*sin(PI*open);
  hearts.visible=open>.01;
  hearts.position.y=lift;
  hearts.scale.setScalar(scale*(.13+.87*open));
  petals.forEach((m,j)=>{
   const k=ease((age-.109*j)/.738);
   m.visible=high||k>0;
   const r=high?.241+.759*k:k;
   m.position.y=lift;
   m.scale.set(scale*r,scale*(high?.94-.19*k:k),scale*r);
  });
 };
}

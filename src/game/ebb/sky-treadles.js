import {carpentry} from './festival-joinery.js';

const {sin,cos,PI}=Math;
const cloth=['537980','785852','7f966e','9c6b4a','a19c85','446469','8e584d','624f58','ad8652'];
const welt='ccb18a',brass='a87943',black='2d2730';

// Toe left, two rows splayed a little at the inside toe. Small heel,
// rolled rim, low instep and a split between the tongue and the lining.
// Each last has a different proportion. The upper is hollow at the ankle.
export function shoeLast(b,at,material,kind){
 const {face}=carpentry(b);
 const r=kind%3===0?1.03:.93,h=kind%5===1?.96:1.1;
 const sole=[[-.93,.02],[-.84,-.125],[-.61,-.15],[-.34,-.103],[-.108,-.106],
  [-.018,-.058],[-.024,.094],[-.191,.118],[-.44,.105],[-.7,.148],[-.85,.134]];
 const p=(i,s,y=0)=>{const [x,z]=sole[i];return at(-.46+(x+.46)*s,y*h+.048*(x<-.81?1:0),z*r*s);};
 const collar=[[-.592,0],[-.535,-.071],[-.394,-.09],[-.313,-.092],[-.137,-.087],
  [-.068,-.046],[-.071,.06],[-.181,.087],[-.301,.087],[-.458,.082],[-.55,.065]];
 const top=(i,s=1,dh=0)=>{const [x,z]=collar[i];return at(-.32+(x+.32)*s,
  h*(.211+.063*cos(i*PI/2.9)+dh),z*r*s);};
 for(let i=0;i<sole.length;i++){
  const k=(i+1)%sole.length;
  face([p(i,1),p(k,1),p(k,1,.051),p(i,1,.051)],welt);
  face([p(i,1,.051),p(k,1,.051),top(k),top(i)],material,.021);
  face([top(i),top(k),top(k,.83,.006),top(i,.83,.006)],welt,.04);
  face([top(i,.83,.006),top(k,.83,.006),top(k,.73,-.08),top(i,.73,-.08)],'553833');
 }
 face(collar.map((_,i)=>top(i,.73,-.08)),black);
 face([top(1),top(9),top(10),top(0)],kind%4===3?'ca8145':material,.059);
 if(kind%3!==2)face([top(2),top(8),top(8,.83,.041),top(2,.83,.041)],brass);
}

// A walking beam turns four yokes on one collar. Six such gangs walk
// down the deck like a tide. Their return stroke passes under the next
// bank. Soles, straps and pedals all share the local hinge transform.
export const heelBanks=[[-21.58,.032],[-23.99,-.433]];
export const heelCount=24;
export const shoeLevel=(i,row=0)=>-11.144+.884*i+Math.floor(i/4)*.069+.282*row;
export function leverAngle(row,time,moving,gang=0){
 if(!moving)return -.097;
 const phase=time*2.552-gang*PI/3;
 return -.097+(.201*sin(phase)+.041*sin(2*phase))*(row?-1:1);
}
export function treadRack(group,batch,mat,base,brine){
 const {beam,lathe,face,cord}=carpentry(base),links=[];
 for(let row=0;row<2;row++){
  const [x,y]=heelBanks[row];
  const ax=(u,l,v)=>[x+u,y+v,l];
  lathe(ax,[[-12.05,.192],[10.76,.192,'4b3b38']],10);
  for(let gang=0;gang<heelCount/4;gang++){
   const rock=batch(),k=carpentry(rock);
   const first=gang*4,foot=shoeLevel(first,row),last=shoeLevel(first+3,row);
   const start=foot-.426,stop=last+.416;
   lathe(ax,[[start-.023,.233],[start+.056,.239,'ac7740']],8);
   k.beam([-.457,-.137,start],[-.457,-.137,stop],.16,.176,'473331');
   k.beam([.343,-.061,foot],[.343,-.061,last],.137,.167,'704735');
   for(let i=first;i<first+4;i++){
    const z=shoeLevel(i,row),which=(row*31+i*13+i*i)%47;
    const child=(i===5&&row===0)||(row===1&&(i===14||i===19));
    const length=child?.631:.932+.161*sin(i*4+row);
    const end=-.476-1.025*length+.047*cos(which);
    const shoe=(a,b,c)=>[a,b,z+c];
    k.beam(shoe(.404,-.022,0),shoe(end,.01,0),.741,.111,i%5?'704537':'965941');
    // Each board terminates in its own worn lip. Dark gaps expose the
    // water behind the smallest pair instead of a continuous shelf.
    k.beam(shoe(end,.019,-.368),shoe(end,.019,.369),.091,.123,i%3===0?'995b36':'b68246',.025);
    for(const s of [-1,1]){
     const height=.067+.015*cos(i);
     const tilt=.045*sin(i*7+s),mouth=child?.122:.175;
     shoeLast(rock,(u,h,v)=>shoe(-.298+u*length+.034*s*sin(z),height+h*length,
      (mouth-.031*u)*s+v*(child?.751:.937)+u*tilt),
      child?'af6842':cloth[which%cloth.length],which);
     const l=-.276-.607*length;
     k.face([shoe(l,.062+.172*length,mouth*s),shoe(l+.098,.071+.171*length,mouth*s),
      shoe(l+.079,.087,.376*s),shoe(l-.024,.073,.376*s)],child?'e2bc80':'b17a4e');
    }
    k.beam(shoe(-.035,.05,.361),shoe(-.035,.05,-.36),.143,.174,'926238');
   }
   const comb=rock.bake(mat);
   comb.name='SoleBank'+row+'-'+gang;
   comb.position.set(x,y,0);comb.userData.pairs=4;
   links.push({comb,row,gang});group.add(comb);
  }
 }
 // Curved boards tie the outer shaft to the inboard one. Their
 // spacing follows the bearing blocks. Below them the bronze tail
 // tapers away into the unwalkable dark, leaving air between its ribs.
 for(let i=0;i<=8;i++){
  const z=shoeLevel(i*3)-.445;
  const p=(u,h=0)=>[-18.41-7.685*u,-.645-.478*u*u+h,z+.043*u];
  beam(p(0),p(.37),.247,.273,'58413b');
  beam(p(.37),p(1),.219,.241,'614236');
  beam(p(.076,-1.23),p(.786),.156,.18,'755039');
  for(const [x,y] of heelBanks)beam([x,y-.13,z],[x,-.99,z],.148,.175,brass);
  if(i===0||i===8)cord(p(.082,.48),p(1,.112),.551,.057,'b38658');
 }
 // Two lobes of one fish tail. Split the rays at their free ends.
 // The inboard lip leads straight to the brackets, the lowered tips
 // return through the water so the sea breaks across just one lobe.
 const skirt=(u,t)=>{
  const notch=.63+.37*Math.abs(2*u-1)**.79;
  const x=-25.944-7.232*notch*t;
  const z=-11.594+22.115*u+2.088*(2*u-1)*t*t-2.277*t;
  return [x,-.824+(.238-1.009*u)*t+.422*sin(PI*t)*cos(u*PI*2.088)+1.169*t*t*(1-u)**3,z];
 };
 for(let i=0;i<32;i++){
  const u=i/32,v=(i+1)/32;
  for(let k=0;k<6;k++){
   const a=k/6,e=(k+1)/6;
   const ray=(b,n)=>skirt(b,n*(1-.048*(1-cos(b*16*PI))*n**3));
   const fin=[ray(u,a),ray(v,a),ray(v,e),ray(u,e)];
   face(fin,i%4===3?'365759':k===5?'446963':'27545a');brine.intersect(fin);
   if(i%4===0)beam(ray(u,a),ray(u,e),.093,.088,'966747');
   if(k===5)beam(ray(u,e),ray(v,e),.066,.055,'ab925e');
  }
  beam(skirt(u,0),skirt(v,0),.284,.262,'614339');
 }
 // Fore and aft the axles terminate in one bent wishbone. The two
 // rails rise above the toe tips but leave the operating deck clear.
 for(const s of [-1,1]){
  const p=t=>[-18.631-9.347*t,.278+2.067*t*t,s*(10.932+1.972*t+.706*sin(t*PI))-.347];
  for(let j=0;j<12;j++){
   const a=p(j/12),z=p((j+1)/12);
   beam(a,z,.252,.416,'654434');beam(a.map((q,i)=>q+(i===1?.212:0)),z.map((q,i)=>q+(i===1?.212:0)),.211,.053,'c39a61',.046);
  }
  for(let j=0;j<2;j++){
   const [x,y]=heelBanks[j],z=s===1?10.72:-11.98;
   beam([x,y,z],p(j?.58:.326),.248,.223,brass);
  }
  cord(p(.993),skirt(s>0?1:0,.837),.293,.062,'b87c42');
 }
 return (time,moving)=>{
  for(const {comb,row,gang} of links)comb.rotation.z=leverAngle(row,time,moving,gang);
 };
}

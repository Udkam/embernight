import {carpentry,frame} from './festival-joinery.js';

// The lamp beside the west slip is the only dark one. The other seven
// belong to three connected eaves. Coordinates are local to the chamber.
export const windows=[
 [-5.253,-4.821,-1.112,2.716],[-4.103,-7.157,-1.112,2.506],[-3.001,-9.394,-1.112,2.486],
 [4.873,.686,.304,2.329],[7.337,1.46,.304,2.837],
 [-4.172,2.631,.211,3.11],[-1.294,3.248,.211,2.775],[1.398,3.824,.211,2.686]
];
// A pressure fracture runs right past the slip of paper. Its boundary
// also controls the light. Crossing another pane cannot light the eighth.
export const floePlate=[[-1.091,-.387],[-.333,-.901],[.47,-.823],[1.37,-.287],
 [1.047,.708],[.379,1.074],[-.561,.88],[-1.109,.38]];
export function footOnPlate(p,note){
 if(Math.abs(p.floor||0)>.197)return 0;
 let margin=2;
 for(let i=0;i<floePlate.length;i++){
  const [x,y]=floePlate[i],[a,b]=floePlate[(i+1)%floePlate.length];
  const dx=a-x,dy=b-y;
  const d=(dx*(p.y-note.y-y)-dy*(p.x-note.x-x))/Math.hypot(dx,dy);
  if(d<=0)return 0;
  margin=Math.min(margin,d);
 }
 const t=Math.min(1,margin/.286);
 return t*t*(3-2*t);
}
export function floeLight(s,note){
 const read=s.tide.arc.readings.includes('Float');
 const pressure=s.id==='Float'?footOnPlate(s.p,note):0;
 return {read,pressure,light:read?1:pressure};
}

const {cos,sin}=Math;
const washed='385458',joist='806042',sill='634535',ink='192d32';
function casement(j){
 const [x,z,a]=windows[j],at=frame(x,0,z,a);
 const u=j<=2?.913:j<=4?1.062:.756;
 const shift=j%3===0?.201:j===5?-.242:-.028;
 const p=(v,h,t)=>at(v+shift,h,-.05+t);
 const w=u*.886;
 return {at,u,p,pane:[p(-w,-.923,.143),p(w,-.923,.143),p(w,-.324,-.153),p(-w,-.324,-.153)]};
}

// The position of a submerged window depends on the camera pitch. Raise
// just the overlapping prompt, including its tap area, by the least amount
// that keeps the connected row visible. A narrow screen can fit two panes
// behind the old label even when the lettering itself looks unobstructed.
const openings=windows.map((_,i)=>casement(i).pane);
export function floeCaption(o,id,pos,project,top){
 if(id!=='recall'&&id!=='letter')return pos;
 const spans=[];
 for(const corners of openings){
  const pts=corners.map(([x,y,z])=>project({x:x+o.x,y:z+o.y},y));
  if(pts.every(p=>p.x<pos.x-123)||pts.every(p=>p.x>pos.x+123))continue;
  const h=pts.map(p=>p.y);
  spans.push([Math.min(...h)-28,Math.max(...h)+28]);
 }
 let y=pos.y;
 for(const [lo,hi] of spans.sort((a,b)=>b[1]-a[1]))if(y>lo&&y<hi)y=lo;
 return y<top||y===pos.y?pos:{x:pos.x,y};
}

export function underLake(b){
 const {face,beam}=carpentry(b);
 // Slightly tilted doors and shutters extend behind the ice, with their
 // own depth. Long continuous aprons join them into a drowned street.
 for(const [j,[,,,width]] of windows.entries()){
  const {at,p,u,pane}=casement(j),w=width*.5;
  const panel=(l,r,h,k,v,c,lit=0)=>face([at(l,h,v),at(r,h,v),at(r,k,v-.21),at(l,k,v-.21)],c,lit);
  panel(-w,w,-1.037,-.272,-.171,ink);
  for(const sign of [-1,1]){
   const q=w*sign;
   face([at(q,-1.028,-.14),at(q,-1.028,-1.796),at(q,-.209,-1.796),at(q,-.27,-.349)],'233738');
  }
  const lit=j===0?.94:.638;
  // The pale oil-paper is angled towards the lake's clear central seam.
  face(pane,'e9ad63',lit);
  beam(p(-u,-.918,.179),p(u,-.918,.179),.146,.108,joist);
  for(const side of [-1,1]){
   const edge=side*u*.887;
   beam(p(edge,-.919,.178),p(edge,-.31,-.118),.107,.092,sill);
   if(j===4||j===6||j===0&&side<0){
    face([p(edge,-.934,.21),p(side*w,-.935,.514),p(side*w,-.378,.291),p(edge,-.321,-.074)],'503b2d');
   }
  }
  for(const r of j%3===0?[-.39,.118]:j===4||j===2?[-.29]:[-.453,.41]){
   beam(p(r,-.928,.163),p(r,-.314,-.12),.048,.063,'633e28');
  }
  if(j===0||j===2||j===5||j===6)beam(p(-u*.944,-.525,-.011),p(u*.944,-.525,-.011),.054,.048,'5b4533');
  // The lower halves of the doors are completely lost to the water.
  const q=(v,h,t)=>at(v,h,.128+t);
  const end=j===3?1.62:j===1?.96:j===6?1.46:1.121;
  face([q(-w,-.978,.037),q(w,-.978,.037),q(w,-1.016,end),q(-w,-1.033,end-.178)],washed);
  beam(q(-w,-.961,.049),q(w,-.961,.049),.19,.103,'68553c');
  for(const n of [-.57,.17])beam(q(w*n,-.94,.043),q(w*n+.107,-.998,end-.172),.105,.043,'4e483a');
 }
 // The roof across the street is fractured in two places. Its long seam
 // pitches toward the camera, and single rafters continue over the breaks.
 for(const [i,[x,z,a,l,r,d]] of [[...windows[1].slice(0,3),-4.02,3.841,2.646],
  [4.873,.686,.304,-1.317,4.067,2.113],[-1.294,3.248,.211,-4.612,4.199,2.348]].entries()){
  const at=frame(x,0,z,a),parts=[12,9,11][i];
  const ridge=(v,t)=>at(v,-.107-.156*t-.012*cos(v*3.14),-d+(d-.228)*t);
  for(let k=0;k<parts;k++){
   const b=l+(r-l)*k/parts,e=l+(r-l)*(k+1)/parts;
   const breakAt=i===0&&k===6||i===2&&k===1;
   const t=breakAt?.526:1;
   const dark=i===0?'385659':i===2?'495451':'556866';
   face([ridge(b,0),ridge(e,0),ridge(e,t),ridge(b,t)],dark,0,.92+.129*cos(k*3.11));
   beam(ridge(b,0),ridge(b,t),.118,.062,'778474');
   if(!breakAt)beam(ridge(b,1),ridge(e,1),.127,.126,'724934');
  }
  beam(ridge(l,0),ridge(r,0),.202,.141,'759183');
  for(const side of [l+.19,r-.19])beam(ridge(side,.98),at(side,-.951,.076),.11,.113,'694934');
 }
 // A tilted footbridge below the ice connects both halves of the alley.
 const link=frame(-3.562,0,-3.79,1.272);
 for(const [a,d,h,c] of [[0,1.753,-.818,'785233'],[1.79,3.066,-.853,'63462f'],[3.194,4.055,-.939,'664635']]){
  face([link(a,h,-.753),link(d,h-.072,-.714),link(d,h-.097,.761),link(a,h-.063,.74)],c);
  beam(link(a,h+.022,-.43),link(d,h-.048,-.461),.133,.042,'826544');
  beam(link(a,h-.018,.448),link(d,h-.052,.388),.084,.042,'654c37');
 }
 beam(link(-.051,-.826,-.754),link(2.286,-.677,-.753),.085,.12,joist);
 beam(link(2.283,-.677,-.753),link(3.707,-.911,-.753),.086,.12,sill);
}

export function foldedNote(b,letter,o){
 const at=frame(letter.x-o.x,0,letter.y-o.y,-.41);
 const {face,beam}=carpentry(b);
 face([at(-.487,.049,.224),at(.442,.042,.307),at(.454,.102,-.291),at(-.453,.067,-.177)],'9b6e4a');
 face([at(-.32,.099,.253),at(.32,.113,.288),at(.301,.151,-.257),at(-.319,.143,-.246)],'ecd09e',.312);
 face([at(-.31,.143,-.243),at(.306,.154,-.255),at(.064,.293,.091)],'f4dda5',.442);
 beam(at(.057,.117,.304),at(.073,.25,-.25),.063,.046,'954529');
}

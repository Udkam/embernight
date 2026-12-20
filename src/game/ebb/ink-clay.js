import {carpentry,frame,interp} from './festival-joinery.js';

// Local X points downstream, Z runs across the clay plug. The two halves
// share one irregular fracture and a strip of paper across the split.
function plug(at,tools,side,k){
 const {face,beam}=tools;
 const split=[.055,.104,-.069,.003,-.126,.04];
 const arc=[[-.247,.046],[-.196,.174],[-.091,.339],[.012,.367],[.241,.219],[.27,.043]];
 const earth=['7a3628','a94a34','c97443','bd5534','733323'];
 const edge=['9e6241','d49054','c3704e'];
 let last;
 for(const [i,d] of [0,.244,.471,.764].entries()){
  const row=arc.map(([x,h],j)=>{
   const u=d+.019*Math.sin(22.13*d+1.27*j+k);
   const rip=split[j]*(1.-Math.min(1,d*2));
   const z=side*(u+.018)+rip;
   const y=.86+.097*Math.cos(k+.64*i+side*1.6)-.45*d*d;
   return at(x-.103*z*z,h*y+.027,z);
  });
  if(last)for(let l=1;l<row.length;l++){
   face([last[l-1],last[l],row[l],row[l-1]],l===3?edge[k]:earth[l-1],0,.942+.087*i);
  }
  if(!i){
   face(row,'492e2b');
   for(let l=1;l<5;l++)beam(row[l-1],row[l],.024,.014,'ebb982',.074);
  }else if(i===3)face(row,'71362c');
  last=row;
 }
}

export function clayDam(b,q,k,open){
 const craft=carpentry(b),{face,beam}=craft;
 const at=frame(q.x,q.floor,q.y,q.direction);
 const glazes=['93765b','87756a','876f57'];
 for(const side of [-1,1]){
  const edge=(u,h,v)=>at(u,h,.84*side+v*side);
  // A pair of low ceramic rebates sit flush in the channel bed. Open
  // outlets retain a wet edge and the two ends of the torn slip.
  const foot=[[-.49,-.1],[-.27,-.276],[.272,-.17],[.471,.073],[.172,.216],[-.31,.17]];
  const low=foot.map(([u,v])=>edge(u,.016,v)),lip=foot.map(([u,v])=>edge(u*.877,.131,v*.928));
  face(lip,glazes[k]);
  for(let i=0;i<foot.length;i++){
   const t=(i+1)%foot.length;
   face([low[i],low[t],lip[t],lip[i]],i===0?'997049':'413438');
  }
  beam(edge(-.327,.123,.076),edge(.26,.131,.076),.043,.045,'bc9767');
  if(!open)plug(at,craft,side,k);
  else{
   const a=edge(-.316,.156,.013),d=edge(-.106,.143,-.213);
   const corner=edge(.13,.22,-.164);
   face([a,corner,edge(-.08,.112,-.384),d],'a0523b');
   beam(interp(a,corner,.64),d,.074,.026,'f1bd85');
  }
 }
 if(open)return;
 // Torn cinnabar band. The slash cuts across a real gap in the two
 // shoulders, visible even when the player stands on the red thread.
 const slip=[[-.318,.114,-.437],[-.213,.245,-.314],[-.096,.382,-.163],
  [.023,.394,.071],[.214,.267,.413],[.33,.144,.562]];
 let row;
 for(const [x,h,z] of slip){
  const p=at(x,h,z),a=at(x-.041,h+.008,z+.103),d=at(x+.037,h+.008,z-.126);
  if(row){
   face([a,d,row.d,row.a],'d02e1b',.214);
   beam(row.a,a,.024,.017,'f5cb8c',.133);
   beam(row.p,p,.023,.019,'ff8253',.249);
  }
  row={p,a,d};
 }
 for(const side of [-1,1]){
  const knot=(d,h,x=0)=>at(x-.046,h+.401,side*d);
  const r=knot(.237,.092,-.08);
  face([knot(0,0),r,knot(.242,.079,-.204),knot(.066,.001,-.112)],'de3521',.393);
  beam(r,knot(.053,.036,-.074),.048,.035,'ff9b53',.186);
  beam(r,knot(.188,.051,-.178),.078,.046,'ff5431',.169);
 }
}

export function foldedWick(b){
 const {face,beam}=carpentry(b);
 // One paper blossom drifting end-on. Its dark wick and doubled paper
 // keel, rather than a floating beacon, define the direction of travel.
 for(const side of [-1,1]){
  const a=[-.431,.162,side*.137],d=[.462,.122,0],keel=[-.112,.015,0];
  const top=[.073,.214,side*.226];
  face([keel,a,top,d],side===1?'c7833b':'b2713a');
  face([a,[-.212,.344,side*.173],top,d],side===1?'f3be7c':'fcc970',.113);
  face([a,[-.293,.224,0],d,top],'e39541',.167);
  beam(top,d,.024,.024,'ffe0a3',.273);
 }
 beam([0,.122,0],[.016,.243,0],.033,.039,'5c3027');
 const flame=[[.013,.388,.034],[.022,.246,.097],[.033,.222,0],[.004,.252,-.071]];
 for(const a of [flame,flame.map(([x,h,y])=>[y-.066,h,x])])face(a,'ffe39c',.84);
}

// Two grounded work fixtures replace generic obstruction lamps in the old
// prop room. Keep the actual collision/routing source in delta.js.
export const propRoom='Props';
export const loosePropGate=(o,q)=>o.id===propRoom&&q.i===1;

export function buildPropRoomPiece(b,[cx,cy,r],side){
 const rotate=side<0?-.32:.36,c=Math.cos(rotate),s=Math.sin(rotate);
 const p=([x,y,z])=>[cx+(x*c-z*s)*r,y*r,cy+(x*s+z*c)*r];
 const face=(q,tone,top=false,shade=.92)=>b.facet(q.map(p),tone,top,0,shade);
 const panel=(q,tone)=>{
  face(q,tone);face(q.toReversed(),tone,false,.86);
 };
 const box=(x,u,z,v,lo,hi,tone)=>{
  const a=[[x,hi,z],[x,hi,v],[u,hi,v],[u,hi,z]];
  face(a,tone,true);
  a.forEach((q,i)=>{
   const h=a[(i+1)%4];
   face([q,h,[h[0],lo,h[2]],[q[0],lo,q[2]]],tone,false,.83+i%3*.048);
  });
 };
 const wood=side<0?'6d514a':'604950';
 for(const x of [-.61,.52])box(x,x+.095,-.30,.30,0,.14,'4a383d');
 box(-.62,.62,-.25,.25,.11,.225,wood);
 if(side<0){
  // Fan bones are nested in order of length, hinged at three common heels.
  for(const x of [-.61,.54])box(x,x+.074,-.19,-.098,.15,1.51,wood);
  box(-.62,.62,-.194,-.101,1.32,1.406,'98775d');
  box(-.62,.62,.135,.201,.43,.515,'7b6358');
  for(let j=0;j<3;j++){
   const heel=[-.39+j*.376,.325,.083-j*.049],arc=1.55-j*.287;
   for(let i=0;i<8;i++){
    const d=(i-3.5)*.091;
    const x=heel[0]+d*(1-j*.12),y=Math.sqrt(1-(d/.59)**2)*(arc-heel[1])+heel[1],z=-.089+j*.044;
    panel([heel,[x-.012,y,z],[x+.012,y-.012,z]],i%3===0?'a69275':'c0a782');
   }
   const [x,y,z]=heel;
   box(x-.058,x+.057,z-.042,z+.04,y-.049,y+.046,'a38562');
  }
 }else{
  // Folded painted masks and two half-repaired lengths of cloth in a shelf.
  for(const x of [-.61,.52])box(x,x+.095,-.25,.25,.16,1.32,wood);
  for(const [y,col] of [[.596,'806455'],[1.21,'8f6c56']])
   box(-.62,.62,-.246,.238,y,y+.07,col);
  for(let i=0;i<4;i++){
   const x=-.49+i*.256,h=.31-(i%2)*.07,z=.119+i*.012;
   panel([[x,h+.56,z],[x-.077,h+.45,z-.014],[x-.06,h+.26,z],
    [x+.06,h+.24,z+.025],[x+.113,h+.45,z],[x+.067,h+.54,z]],i===1?'a19079':'675462');
   panel([[x-.03,h+.434,z+.023],[x+.020,h+.453,z+.026],[x+.091,h+.441,z+.023],
    [x+.03,h+.409,z+.04]],'3e323e');
  }
  for(let j=0;j<5;j++){
   const x=-.54+j*.211,z=.21+Math.sin(j*.9)*.045,next=.21+Math.sin((j+1)*.9)*.045;
   panel([[x,1.243,z],[x+.211,1.243,next],[x+.211,.92+Math.sin(j*1.1)*.11,next],[x,.83+Math.sin((j-1)*1.1)*.091,z]],j>2?'9a6a68':'826572');
  }
 }
}
export function putPropRoomPiece(o,part,batch,group,mat){
 if(o.id!==propRoom)return false;
 const b=batch();buildPropRoomPiece(b,part,Math.sign(part[0]));group.add(b.bake(mat));return true;
}

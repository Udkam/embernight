// The layered paper is only a view of the court. Its passenger exists on the
// actual ferry sprite only after the live borrow-and-cross reward is earned.
export function mountInkWitness(put,skiff){
 const sheet=put('InkOpenSheet60',0,0),ink=put('InkAcrossTheFold60',0,0);
 const waiting=put('InkUnlistedWitness60',-2.271,1.479,1.443,-.921,.092);
 const ticket=put('InkBlankPass60',-1.689,1.935,1.037,-.516,.101);
 const rider=put('InkUnlistedWitness60',0,0,.71,.438);
 skiff.add(rider);rider.position.set(.074,.164,.227);
 const side=['Near','Far'].map((name,i)=>{
   const leaf=ink.getObjectByName('InkFoldLip'+name+'60'),sign=i===0?-1:1;
   return [leaf,leaf.position.x,leaf.position.z,sign];
 });
 return (cut,earned)=>{
  sheet.visible=ink.visible=waiting.visible=ticket.visible=!!cut;
  rider.visible=!!(cut||earned);
  rider.rotation.y=.438-.405*(cut?.boat??0);
  if(!cut)return;
  for(const [leaf,x,z,d] of side){
    leaf.position.x=x+d*.7407*cut.inkGap*1.047;
    leaf.position.z=z-d*.6720*cut.inkGap*1.047;
    leaf.rotation.x=d*cut.inkGap*.201;
  }
  waiting.rotation.y=-.921+.283*cut.look;

 };
}

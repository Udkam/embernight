// Linear swatches for the authored bronze, blue enamel and polished
// rims. Leave the material itself alone: the hit flash, parry light and
// firing contact are still evaluated on the actual moving surfaces.
const blue=[.012,.061,.067],teal=[.028,.124,.122];
const bronze=[.144,.075,.036],high=[.327,.191,.071];
const verdigris=[.058,.164,.141],soot=[.011,.023,.026];
const charcoal=[.023,.038,.038],silver=[.243,.307,.226];
const mouth=[.995,.493,.126],coal=[.684,.143,.029];
const shade=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

function hull(key,r,g,b,y,z){
 if(key==='Body'){
  if(z>1.45&&r>.94)return [mouth,.29,.273];
  if(g>.78&&b>.55)return [silver,.48,.113];
  if(r>.94)return [high,.41,.063];
  if(b>r*3)return [shade(blue,teal,Math.max(0,y)),.373,0];
  if(r>.74)return [y>1.3?high:shade(bronze,high,.34+.27*y),.324,0];
  if(r>.42)return [high,.302,0];
  if(r>.25)return [verdigris,.432,0];
  if(r>.18)return [bronze,.531,0];
  return [soot,.451,0];
 }
 if(key.startsWith('Arm')||key==='Tail')return [b>r?teal:shade(bronze,high,.38),.381,0];
 if(key.startsWith('Gill'))return [r>.82?shade(verdigris,silver,Math.max(0,y+.55)):high,.321,0];
 if(key==='Wheel')return [r>.74?high:bronze,.314,0];
}

function pipes(key,r,g,b,y){
 if(key.startsWith('Wing')){
  if(g>.86)return [verdigris,.376,.046];
  if(r>.74)return [high,.306,0];
  if(r<.041)return [soot,.604,0];
  const light=Math.max(0,Math.min(1,.43+y*.477));
  return [g>.321?shade(blue,verdigris,light):shade(charcoal,bronze,light),.369,0];
 }
 if(key.startsWith('Arm')){
  if(r>.53&&g<.09)return [coal,.352,.077];
  if(r>.73&&g<.53)return [[.496,.285,.092],.306,0];
 }
 if(key==='Pendulum'&&r>.72)return [high,.312,.042];
 if((key==='Head'||key==='Body')&&r>.77&&g<.53)return [high,.311,0];
 if(key==='Head'&&g>.8&&b>.5)return [silver,.423,.097];
}

// The prototype is also used by the inspection room. Never paint the
// prototype, swap the shared shader or turn off a joint's metal response.
export function coatInstruments(root,name){
 const tone=name==='BrassWhale'?hull:name==='Carillon'?pipes:null;
 if(!tone)return;
 root.traverse(mesh=>{
  if(!mesh.isMesh||!mesh.name.startsWith(name))return;
  const key=mesh.name.slice(name.length).replace(/_surface$/,'');
  const {color,uv,position:p}=mesh.geometry.attributes;
  if(!color||!uv||!p)return;
  let copy;
  for(let i=0;i<p.count;i++){
   const row=tone(key,color.getX(i),color.getY(i),color.getZ(i),p.getY(i),p.getZ(i));
   if(!row)continue;
   copy??=mesh.geometry.clone();
   const [rgb,rough,glow]=row;
   copy.attributes.color.setXYZ(i,...rgb);
   copy.attributes.uv.setXY(i,rough,1-glow);
  }
  if(copy)mesh.geometry=copy;
 });
}

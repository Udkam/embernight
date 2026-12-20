import {carpentry,frame} from './festival-joinery.js';

// The inkstone's divider is an alternative shell on the pooled Prism. It
// uses the same skin shader, actor layers and root (including gather/death).
// Nothing is cut out of the shared city GLB or its copies in the other rooms.
function shoe({face,beam,lathe}){
 const at=frame(0,0,-.065);
 lathe(at,[[.027,.378],[.158,.453,'293937'],[.186,.472,'9c7443'],[.234,.46,'604323'],
  [.301,.326,['51514a','425556']],[.416,.279,'233137'],[.496,.31,'b28a53'],[.532,.25,'473225']],8);
 // A single balancing spur behind the two measuring legs.
 const spur=[[0,.034,-.818],[.225,.059,-.342],[0,.359,-.195],[-.225,.059,-.342]];
 face(spur.slice(0,3),'765539');face([spur[0],spur[2],spur[3]],'b98e4b');
 beam([0,.327,-.244],[0,.067,-.773],.066,.079,'d2aa59');
}

function tine({face,lathe,beam},side){
 // Local Z runs along the original print. The elbow bows away so that
 // the two points can be identified even as the upper lens turns back.
 const elbow=[side*.237,-.146,.435];
 beam([side*.019,0,-.07],elbow,.144,.164,'64472b');
 beam([side*.018,.067,-.049],[elbow[0],-.08,.43],.091,.042,'d9ae61');
 const pin=(u,h,v)=>[elbow[0]+side*h,elbow[1]+u,elbow[2]+v];
 lathe(pin,[[-.116,.128],[.114,.137,'302d28'],[.137,.118,'dda95c'],[.158,.056,'785036']],10);
 const base=[0,-.499,.841];
 beam(elbow,base,.163,.159,'404c4a');
 beam([elbow[0],-.09,.492],[0,-.442,.898],.112,.032,'bb8845');
 const point=[0,-.646,.897],heel=[0,-.453,.735],left=[-.119,-.469,.851],right=[.119,-.469,.851];
 face([point,left,heel],'7a5339');face([point,heel,right],'bd8043');
 face([point,right,left],'f4ce78',.14);
 // The later striker has two ivory cuts. Match the marks on the ink.
 for(const k of side>0?[0]:[-.08,.062]){
  const at=t=>[side*(.119+k)+t,-.237-k*1.49,.684+k*1.73];
  beam(at(-.071),at(.071),.045,.035,'fff1bc',.075);
 }
}

function compass({face,beam,lathe}){
 // Retain one cut stone at an inclined angle, with a brass sight below.
 // The pointed nose faces the projectile bearing, not either foot.
 lathe((x,h,z)=>[x,h,z],[[.392,.217],[.52,.354,'35413f'],[.588,.368,'bc8d4e'],
  [.707,.362,'524131'],[.744,.311,'d5ac65'],[.782,.241,'3d4851']],10);
 const girdle=[],crown=[];
 for(let i=0;i<6;i++){
  const a=Math.PI*i/3,c=Math.cos(a),s=Math.sin(a);
  girdle.push([.292*c,.792,.316*s-.036]);
  crown.push([.241*c,1.073+.093*s,.214*s-.124]);
 }
 for(let k=0;k<6;k++){
  const t=(k+1)%6;
  face([girdle[k],girdle[t],crown[t],crown[k]],['628597','947a9b','474373','3f5379','5d6084','86a4ac'][k]);
  face([crown[k],crown[t],[.036,1.343,-.217]],['e2d4bc','bcaecd','8b95be','7293b1','a9ccd0','ceecdf'][k],.043);
 }
 for(const side of [-1,1]){
  beam([side*.21,.722,-.173],[side*.213,1.049,-.23],.055,.073,'b0824a');
  beam([side*.221,.694,.201],[side*.062,.648,.591],.093,.113,'f1c270',.042);
 }
 face([[-.121,.701,.302],[.121,.701,.302],[0,.656,.624]],'fff0ac',.19);
}

export function fitDivider(item,batch){
 const piece=(name,build)=>{
  const b=batch();build(carpentry(b));
  const mesh=b.bake(item.mat);mesh.name=name;
  mesh.layers.mask=item.parts.PrismBody.layers.mask;
  item.root.add(mesh);
  return mesh;
 };
 return {
  foot:piece('RiverShoe',shoe),head:piece('RiverCompass',compass),
  first:piece('RiverTineOne',kit=>tine(kit,1)),
  second:piece('RiverTineTwo',kit=>tine(kit,-1))
 };
}

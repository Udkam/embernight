import {Group,Mesh} from '../../vendor/three.min.js';
import {carving,curve,copper,gold,tau} from './pruner-carving.js';

const {sin,cos}=Math;
const fittings=new WeakMap();
const cane=[0x462826,0x95603a,0xf3bb65,0xb77539,0x653523];

function grip(b){
  b.stem([[-.116,0,0,.011],[-.105,0,0,.019],[.105,0,0,.019],[.116,0,0,.011]],cane,8);
  b.stem([[-.078,0,0,.02],[.078,0,0,.02]],copper,8);
  for(const s of [-1,1])b.stem([[s*.081,0,0,.022],[s*.09,0,0,.022]],gold,8,.38);
}

// A folded calyx, ribbed rice-paper diffuser and two bamboo ears. The
// bail's hinge is the centre of the wrapped bar, not the light source.
function calyx(b,blue){
  for(const d of [-1,1]){
    b.stem(curve([[d*.104,0,0,.012],[d*.113,-.039,0,.009],
      [d*.095,-.086,0,.008],[d*.057,-.139,0,.009]],3),cane,5);
  }
  const paper=blue?[0x46858b,0x88e3c8,0xe2fff0,0xb4ffeb,0x53918c]:
    [0xc54820,0xffad39,0xffefaa,0xffcf61,0xd66627];
  const rows=[[-.405,.013],[-.369,.089],[-.286,.14],[-.205,.133],[-.148,.06]];
  b.fabric(4,24,(t,u,i,j)=>{
    const [y,r]=rows[i],a=tau*u,k=(j%4===0?.94:1);
    return [r*k*sin(a),y,r*k*cos(a),paper[i],k,.47,i===0||i===4?.12:.78];
  },true);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    b.stem(rows.map(([y,r])=>[r*.95*sin(a),y,r*.95*cos(a),.0046]),cane,4);
    // Split the dark cap into six scallops with a fine gilt vein.
    b.fabric(2,4,(t,u)=>{
      const f=a+u*tau/6,r=.04+t*(.068+.018*sin(u*Math.PI));
      return [r*sin(f),-.124-.045*t-.011*t*sin(u*Math.PI),r*cos(f),
        t===1?0xffbc60:u===.5?0x975126:0x3b2424,.97,.4,.09];
    });
  }
  b.stem([[0,-.146,0,.056],[0,-.129,0,.063],[0,-.115,0,.041]],cane,12,.36);
  b.stem([[0,-.413,0,.024],[0,-.396,0,.057],[0,-.37,0,.092]],gold,12,.36);
}

function fringe(b){
  b.stem([[0,0,0,.012],[0,-.021,0,.023],[0,-.035,0,.012]],copper,6);
  for(const s of [-1,1])b.stem([[0,-.029,0,.009],[.014*s,-.081,s*.006,.014],
    [.018*s,-.108+.009*s,0,.006]],copper,5);
}

function clasp(b){
  b.stem([[0,0,0,.011],[0,.08,0,.021],[0,.16,0,.014],
    [0,.82,0,.014],[0,.92,0,.024],[0,1,0,.017]],cane,6);
}

function assemble(part,skin,blue){
  const model=new Group();
  model.name='MartenLantern';
  function add(parent,name,build){
    const b=carving();
    build(b,blue);
    const mesh=new Mesh(b.finish(),skin.material);
    mesh.name=name;
    // The occluded-player pass must see the lamp as part of the carrier.
    // Otherwise the thigh behind a lit paper panel is painted over it.
    mesh.layers.enable(1);
    mesh.layers.enable(2);
    parent.add(mesh);
    return mesh;
  }
  add(model,'LampGrip',grip);
  const bowl=add(model,'LampCalyx',calyx);
  const silk=add(bowl,'LampFringe',fringe);
  silk.position.y=-.404;
  const loop=add(model,'LampClasp',clasp);
  loop.position.x=.074;
  part.add(model);
  const kit={model,skin,bowl,silk,loop};
  fittings.set(part,kit);
  return kit;
}

export function lampModel(part,blue){
  const skin=part.getObjectByName(part.name+'_skin');
  if(!skin?.isMesh)return null;
  const kit=fittings.get(part)||assemble(part,skin,blue);
  skin.visible=false;
  kit.model.visible=true;
  return kit;
}

// The stage owns the pivot and may reuse it for a cut or a legacy voyage.
export function resetLamp(part){
  const kit=fittings.get(part);
  if(!kit?.model.visible)return;
  kit.model.visible=false;
  kit.skin.visible=true;
}

import {Float32BufferAttribute,Vector3} from '../../vendor/three.min.js';

// Mark the ground faces in the aligned hilt frame. The pommel, wrap and
// bronze collar have independent finishes. A travelling blade gets shorter
// in the joint transform, so the burnish always stays registered to the tip.
export function markSteel(mesh){
 const g=mesh.geometry;
 if(g.hasAttribute('steelPath'))return;
 const {position,uv}=g.attributes,p=new Vector3();
 const path=new Float32BufferAttribute(new Float32Array(position.count*2),2);
 mesh.updateMatrix();
 for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i).applyMatrix4(mesh.matrix);
   if(p.z<.391||uv.getX(i)>.316)continue;
   const along=Math.min(1,Math.max(0,(p.z-.404)/1.397));
   // An offset of one separates the heel from the default attribute.
   path.setXY(i,1+along,p.x/.069);
 }
 g.setAttribute('steelPath',path);
}

// A turn catches a broad reflection of the garden horizon on the flat,
// and a narrower, brighter one on the ground edge. No animation clock.
export const polish=`
      if(steel.x>.5){
        float station=steel.x-1.;
        vec3 skyRay=reflect(-v,n);
        float horizon=skyRay.y+.31*skyRay.z-.12*skyRay.x;
        float plane=smoothstep(-.18,.32,horizon);
        float edgeBand=1.-smoothstep(.164,.204,rough);
        float porcelain=smoothstep(.43,.81,dye.b);
        float spineBlue=smoothstep(-.02,.127,dye.b-dye.r);
        float skimAngle=station-.51+.545*skyRay.x-.246*skyRay.z+.076*steel.y;
        float small=.071+abs(steel.y)*.014;
        float streak=1.-smoothstep(.0,small,abs(skimAngle));
        float gleam=1.-smoothstep(.018,.19,abs(horizon-.28));
        vec3 vault=mix(vec3(.34,.47,.61),vec3(.96,.903,.732),plane);
        vec3 iron=dye*(vec3(.43,.493,.59)+vault*.42+day*.13);
        iron+=vec3(.019,.058,.088)*spineBlue*(.26+.74*plane);
        iron+=vec3(.282,.163,.067)*warm+vec3(.037,.154,.228)*cold;
        iron+=vec3(.83,.966,1.)*(gleam*.19+streak*(.098+.35*edgeBand))*(.44+.56*h);
        iron=mix(iron,max(iron,dye*.93+vec3(.071,.062,.045)),porcelain*edgeBand);
        c=mix(c,iron,.79);
      }
`;

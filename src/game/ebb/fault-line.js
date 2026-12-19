import {carpentry,frame,interp,stain} from './festival-joinery.js';
import {Group} from '../../vendor/three.min.js';

// All four outcrops follow the same oblique cleavage. The last contour
// of each tongue pitches under the fog rather than tracing the arena.
const {sin,cos,abs}=Math;
export function talus(rock,o){
 const {face}=carpentry(rock);
 // Close the thin lip. Suppress the even bright border on the old steps.
 for(let i=0;i<o.edge.length;i++){
   const p=o.edge[i],q=o.edge[(i+1)%o.edge.length];
   rock.side(p,q,-1.45,-.019,stain('292838'));
 }
 function wedge(edge,k){
   const rows=edge.map(([x,z,X,Z,h],i)=>{
     const top=[x,-.047,z],bottom=[X,-1.35,Z];
     const tilt=(n,y,off)=>{const v=interp(top,bottom,n);v[0]+=off;v[1]=y;return v;};
     return [top,tilt(.19,.037+h*.31,.087),tilt(.48,h,.314),tilt(.64,h-.126,.019),
             tilt(.69,h*.59-.317,.157),tilt(.84,-.513+.311*h,.54),bottom];
   });
   for(let i=1;i<rows.length;i++){
     const a=rows[i-1],z=rows[i];
     for(let j=0;j<6;j++){
       const c=['534e5e','605467','584e66','262839','38364c','292a40'][j];
       face([a[j],z[j],z[j+1],a[j+1]],c,0,.82+.091*cos(i*.61)+.068*sin(k*7.279));
     }
   }
 }
 wedge([
   [-20.31,-5.63,-26.41,-5.85,.675],[-19.7,-8.12,-27.37,-9.54,1.48],[-18.68,-9.55,-22.76,-12.24,.85],
   [-16.11,-11.92,-21.84,-14.56,1.17],[-11.81,-11.86,-13.48,-17.5,1.71],[-10.3,-12.07,-5.71,-18.7,1.23],
   [-7.3,-11.91,.74,-20.14,.49],[-4.31,-11.94,.413,-18.7,.118],[-2.21,-12.02,-1.77,-13.38,-.03],
 ],1);
 wedge([
   [-3.48,-11.88,-2.37,-13.27,.029],[1.33,-11.63,5.68,-15.68,.29],[3.2,-12.09,12.62,-18.31,.446],
   [5.33,-12.23,11.33,-15.54,.071],[8.4,-11.87,13,-15.61,.096],[10.96,-11.99,17.33,-17.41,.411],
   [14.82,-11.75,19.7,-17.27,.842],[15.85,-11.84,24.19,-18.41,1.164],[17.92,-9.58,26.21,-15.5,.871],
   [19.83,-7.8,27.43,-10.17,.561],[19.83,-2.6,24.66,-3.7,.72],[19.73,2.2,22.51,1.31,.347],
   [19.71,7.83,23.61,6.14,.73],[15.71,12.16,22.74,9.33,.48],[12.45,11.91,19.53,12.22,.41],
   [8.84,12.02,14.66,15.87,.137],[7.54,12.11,12.49,17.63,-.09]
 ],2);
 wedge([
   [-19.77,-7.94,-24.6,-5.77,.24],[-19.8,-4.46,-24.81,.24,.684],[-19.62,-.53,-24.12,5.35,1.06],
   [-19.8,5.92,-26.42,8.51,.801],[-19.9,8.16,-25.63,12.11,.363],[-16.39,11.87,-24.44,16.16,.297],
   [-12.5,12.06,-23.67,18.7,.174],[-7.48,12.02,-16.11,18.77,.371],[-2.2,12.17,-12.09,19.74,.176],
   [1.55,12.31,-7.22,19.91,.31],[1.81,12.24,-.312,18.52,.061],[2,12.18,1.93,14.64,.024]
 ],3);
}

// The eaves are one drowned section of the old observatory. The ridge
// does not repeat around the playable area. A long collapse exposes its
// beams at the waterline opposite the leaning sweep of natural shale.
function drownedEaves(draw){
 const {face,beam}=carpentry(draw);
 const place=frame(9.43,.58,-23.61,-.265);
 const at=(u,h,v)=>place(u,.263*u+h+.021*u*u,v);
 const x=[-9.16,-7.54,-5.27,-.25,5.61,8.24,9.66];
 const row=(i,line)=>{
    const u=x[i],k=abs(u)/9.66;
    const [z,h]=[[0,3.87],[.84,3.15],[2.85,1.374],[4.13,.537],[5.32,.34],[5.88,.456]][line];
    return at(u,h+1.12*k*k*(line/5),z*(1-.097*k*k));
 };
 for(let j=1;j<x.length;j++){
   for(let n=1;n<6;n++){
    const a=row(j-1,n-1),z=row(j,n-1),p=row(j,n),q=row(j-1,n);
    face([a,z,p,q],n===5?'445669':'263747');
    const count=Math.ceil((x[j]-x[j-1])/.395);
    for(let i=0;i<count;i++){
      const m=i/count;
      beam(interp(a,z,m),interp(q,p,m),.072,.116,i%3?'3b4750':'4b5b62');
    }
   }
   const a=row(j-1,5),p=row(j,5);
   beam(a,p,.24,.293,'40353a');
   beam(row(j-1,0),row(j,0),.33,.501,'4d5255');
   const lower=v=>[v[0],v[1]-.39,v[2]+.03];
   beam(lower(a),lower(p),.55,.423,'3b2c2d');
 }
 for(const u of [-4.1,1.64,6.08]){
   const knee=at(u,-.34,3.74);
   beam(at(u,-5.82,3.63),knee,.571,.61,'312831');
   beam(at(u,-1.68,3.66),at(u+1.71,.14,5.11),.244,.287,'413537');
   beam(at(u,-.03,3.67),at(u,.18,5.68),.31,.28,'494241');
 }
 // The bronze sighting beam that held the index is all that still spans
 // the torn half of the roof. Its bottom disappears into the fog.
 beam(at(-11.22,-1.18,3.13),at(-3.27,2.37,1.38),.341,.563,'53484a');
 beam(at(-11.22,-.941,3.17),at(-3.27,2.62,1.42),.116,.104,'92795a');
}

const sea=`
 {
   vec2 shore=world.xz-crown.xy;
   float veil=grit(shore*vec2(.145,.303)+vec2(crown.z*.018,.0));
   float strip=grit(shore*vec2(.54,2.16)+vec2(crown.z*.04,0.));
   float curl=smoothstep(.15,.961,.61*veil+.24*strip+.234*grit(shore*.33));
   vec3 smoke=mix(vec3(.118,.143,.204),vec3(.361,.434,.482),curl);
   float surf=smoothstep(-1.1,.25,world.y);
   float crest=smoothstep(.14,4.3,world.y);
   c=mix(smoke,c*vec3(.574,.66,.86),surf*.64+.34*crest);
 }
`;
// Fog sits above the common sea. Dissolve its outer edge into the sea
// instead of putting a visible rectangular plane behind the summit.
export function mountFault(o,batch,light,crown){
 const g=new Group(),shelf=batch(),roof=batch(),mist=batch();
 talus(shelf,o);drownedEaves(roof);
 mist.cap([[-34,-40],[31,-40],[30,-13],[24,6],[-26,6],[-33,-13]],-.966,stain('242c42'));
 const distant=light.material(),tide=light.material(),rim=light.material();
 for(const m of [distant,tide,rim])if(m.fragmentShader){
   Object.assign(m.uniforms,{crown,printGain:{value:0}});
   const film=m===rim?sea.replace('c=mix(smoke,c*vec3(.574,.66,.86),surf*.64+.34*crest);',
      'c=mix(smoke,c*vec3(.605,.571,.72),.32+.68*surf);'):sea;
   m.fragmentShader='uniform vec4 crown;\n'+m.fragmentShader.replace('if(wick.w>.001)',film+'if(wick.w>.001)');
 }
 if(tide.fragmentShader){
   tide.transparent=true;tide.depthWrite=false;
   tide.fragmentShader=tide.fragmentShader.replace('vec4(c,cutaway*fade*','vec4(c,(1.-smoothstep(16.,30.,abs(world.x-crown.x)))*smoothstep(3.,14.,crown.y-world.z)*(1.-smoothstep(31.,38.,crown.y-world.z))*cutaway*fade*');
 }
 const seaMist=mist.bake(tide);
 seaMist.renderOrder=1;
 g.add(shelf.bake(rim),roof.bake(distant),seaMist);
 return g;
}

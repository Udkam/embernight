import {BufferAttribute,BufferGeometry,DynamicDrawUsage,Vector3} from '../../vendor/three.min.js';

const {cos,sin,min,max,PI}=Math;
const clamp=t=>max(0,min(1,t));
const up=[0,1,0],across=[1,0,0];
const chest=0,visor=1,brush=2,ribbon=3,hook=4,offHand=5,right=6,left=7;

// The little shadow borrows the proportions of spring_marten.py. In the
// travelling frame +Z faces forward and the hook is on -X. Only the visor
// retains its original handedness (the chip in the +X ear).
export function carveInk(){
 const points=[],indices=[],parts=[],wash=[],reach=[];
 function sweep(part,n,rows,tint=0,axis=across,run=null){
  const ring=(path,j)=>{
   const row=path[j],v=new Vector3(...row);
   const tangent=new Vector3(...path[min(j+1,path.length-1)])
     .sub(new Vector3(...path[max(j-1,0)])).normalize();
   const b=tangent.clone().cross(new Vector3(...axis)).normalize();
   const a=b.clone().cross(tangent).multiplyScalar(row[3]);
   b.multiplyScalar(row[4]??row[3]);
   return k=>v.clone().addScaledVector(a,cos(2*PI*k/n)).addScaledVector(b,sin(2*PI*k/n));
  };
  let previous=0;
  for(const [j,row] of rows.entries()){
   const at=ring(rows,j),wind=run&&ring(run,j),start=points.length/3;
   for(let k=0;k<(row[3]?n:1);k++){
    const point=at(k),stretched=wind?wind(k):point;
    points.push(point.x,point.y,point.z);
    reach.push(stretched.x-point.x,stretched.y-point.y,stretched.z-point.z);
    wash.push(row[5]??tint);parts.push(part);
   }
   if(j)for(let k=0;k<n;k++){
    const next=(k+1)%n;
    if(!row[3])indices.push(previous+k,previous+next,start);
    else if(!rows[j-1][3])indices.push(previous,start+next,start+k);
    else indices.push(previous+k,previous+next,start+k,previous+next,start+next,start+k);
   }
   previous=start;
  }
 }
 // Porcelain dissolves to indigo at the cheek. A recessed eye mask and
 // two raised crescent eyes remain readable through the warm lamp pool.
 sweep(visor,16,[[0,1.34,-.388,0],[0,1.34,-.317,.289,.273],
  [0,1.34,-.176,.435,.409],[0,1.34,.04,.505,.474],
  [0,1.34,.252,.47,.425],[0,1.32,.398,.392,.301],
  [0,1.29,.456,.365,.233,.375],[0,1.29,.461,.334,.205,-.38],
  [0,1.29,.489,.216,.178,-.55],[0,1.29,.498,0,0,-.55]],.087);
 for(const d of [-1,1]){
  const face=d>0;
  sweep(visor,8,[[d*.26,1.55,-.004,0],[d*.292,1.626,-.022,.159,.094],
   [d*.35,1.795,-.046,.14,.082],[d*(face?.438:.391),1.912,-.061,face?.054:.104,.058],
   [d*.424,1.946,-.078,.077,.044,.2],[d*.475,face?2.013:2.081,-.085,0,0,.59]],.046);
  sweep(visor,5,[[d*.067,1.305,.503,0],[d*.117,1.342,.499,.033,.017],
   [d*.165,1.351,.496,.04,.019],[d*.208,1.346,.492,.029,.015],
   [d*.248,1.315,.486,0]],1,up);
  const arm=d<0?hook:offHand,leg=d<0?right:left;
  sweep(arm,7,[[d*.156,.924,.008,0],[d*.239,.874,.003,.101],
   [d*.305,.721,.06,.081],[d*.356,.635,.17,.077],
   [d*.378,.605,.246,.097,.087,.127],[d*.385,.581,.325,0]]);
  sweep(leg,7,[[d*.12,.567,-.03,0],[d*.15,.451,-.044,.13,.142],
   [d*.186,.302,.041,.118,.114],[d*.197,.172,-.025,.084],[d*.202,.055,.034,0]]);
  sweep(leg,7,[[d*.201,.087,-.098,0],[d*.201,.103,-.041,.107,.084],
   [d*.205,.093,.08,.125,.075],[d*.205,.073,.18,.091,.063],
   [d*.205,.065,.214,0]],.078);
 }
 sweep(chest,10,[[0,.34,-.035,0],[0,.476,-.033,.226,.201],
  [0,.616,-.047,.227,.187],[0,.769,.006,.217,.169],[0,.884,.032,.232,.177],
  [0,1.012,.058,.156],[0,1.091,.064,0]]);
 sweep(chest,10,[[0,.81,.038,0],[0,.873,.035,.222,.201],
  [0,.959,.026,.271,.235],[0,1.026,.049,.225,.195],[0,1.074,.044,0]],.35);
 sweep(ribbon,5,[[.08,.948,-.041,0],[.179,1.012,-.219,.084,.037],
  [.243,.973,-.524,.081,.033],[.211,1.033,-.827,.101,.028],
  [.206,1.051,-.972,.06,.016],[.156,1.044,-1.029,0]],.24);
 // The hilt, spine and upturned, tapering tip travel with the same wrist.
 sweep(hook,6,[[-.319,.592,.103,0],[-.382,.592,.251,.046],
  [-.423,.568,.31,.077,.061,.53],[-.451,.553,.362,.047,.041,.42],
  [-.508,.514,.499,.061,.028,.373],[-.593,.492,.696,.077,.038,.484],
  [-.65,.527,.822,.057,.02,.54],[-.672,.591,.91,.033,.014,.66],
  [-.68,.691,.959,0,0,.85]],.12,up);
 // One continuous swept brush. Morph the whole cross-section when the
 // runner straightens her tail, so the white tip can't trail on its own.
 sweep(brush,9,[[0,.5,-.049,0],[.045,.418,-.288,.096],
  [.186,.412,-.521,.132],[.374,.442,-.711,.162],[.567,.583,-.824,.199],
  [.643,.804,-.816,.211],[.609,1.048,-.712,.196,.189,.506],
  [.489,1.168,-.557,.146,.147,.573],[.344,1.158,-.515,.077,.081,.567],
  [.288,1.056,-.44,0,0,.49]],.027,across,
  [[0,.5,-.049,0],[.051,.439,-.272,.098],[.082,.467,-.506,.12],
   [.125,.586,-.754,.158],[.157,.727,-1.004,.184],[.091,.827,-1.262,.215],
   [-.011,.779,-1.488,.189],[-.077,.662,-1.695,.146],
   [-.124,.653,-1.847,.089],[-.155,.744,-1.966,0]]);
 const geometry=new BufferGeometry(),xyz=new Float32Array(points);
 const position=new BufferAttribute(xyz,3).setUsage(DynamicDrawUsage);
 geometry.setAttribute('position',position);
 geometry.setAttribute('dye',new BufferAttribute(new Float32Array(wash),1));
 geometry.setIndex(indices);
 geometry.computeVertexNormals();
 geometry.getAttribute('normal').setUsage(DynamicDrawUsage);

 // Pose directly from fixed-step history. No integration or per-draw
 // easing: a skipped render, a pause or seeking to a step yields one pose.
 function pose(run,stride,phase,roll,upward,drift,reduced,answer,heading){
  const fly=sin(PI*roll),lift=upward+(reduced?0:.069*run*stride*stride);
  const lean=.043+.189*run+.604*fly,aim=sin(drift),ahead=cos(drift);
  const stream=clamp(run*.88+1.21*fly),sway=sin(phase-.67)*run*(reduced?.08:.209);
  const bank=cos(phase)*run*(reduced?.016:.047);
  const turn=-cos(heading)*(.316+.126*answer),cx=cos(turn),sx=sin(turn);
  const tilt=.121+.217*answer,cy=cos(tilt),sy=sin(tilt);
  for(let i=0,k=0;i<parts.length;i++,k+=3){
   const part=parts[i];
   let x=points[k],y=points[k+1],z=points[k+2];
   if(part===visor){
    const dx=x,dy=y-1.337,dz=z*cx-dx*sx;
    x=dx*cx+z*sx;
    y=1.337+dy*cy+dz*sy;
    z=dz*cy-dy*sy;
   }else if(part===brush){
    const rear=clamp((-z-.085)*1.54);
    x+=reach[k]*stream+rear*(sway+.36*aim*run);
    y+=reach[k+1]*stream-.23*fly*rear;
    z+=reach[k+2]*stream;
   }else if(part===ribbon){
    const u=clamp(-z);
    y+=u*(.044*stride-.064*fly);
    x+=u*(.093*stride+.23*aim*run);
   }else if(part===hook||part===offHand){
    const arm=part===hook?-1:1,wrist=clamp((.898-y)*3.35);
    // Forward and lateral counter-swing, including a stop on the sill.
    const blade=part===hook?clamp((z-.307)*1.52):0;
    const reachUp=part===offHand?answer*wrist:0;
    z+=arm*stride*.185*ahead*wrist*(1-reachUp)-.146*fly*wrist-.33*blade*run;
    x-=arm*stride*.071*aim*wrist+.246*blade*run;
    y+=.094*run*wrist+.079*fly*blade;
    // Catch the lamp on the free palm as the red hem comes up.
    x+=reachUp*.188;
    y+=reachUp*.394;
    z+=reachUp*.184;
   }else if(part===right||part===left){
    const dir=part===right?-1:1,sock=clamp((.484-y)*2.94);
    const step=dir*stride*.298*sock;
    z-=step*ahead+.167*fly*sock;
    x+=step*aim;
    y+=sock*(max(0,dir*cos(phase))*run*.139+fly*.131);
   }
   if(part<right&&part!==brush){
    const reachY=max(0,min(y,1.417)-.491),neck=part===visor;
    z+=reachY*lean;
    x+=bank*reachY;
    y-=lean*(.17*reachY+.41*z);
    if(neck)y+=.049*run;
   }
   xyz[k]=x;xyz[k+1]=y+lift;xyz[k+2]=z;
  }
  position.needsUpdate=true;
  geometry.computeVertexNormals();
 }
 return {geometry,pose};
}

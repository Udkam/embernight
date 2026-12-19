import {carpentry} from './festival-joinery.js';
import {masonry} from './porcelain-forms.js';
import {kilnBack} from './porcelain-yard.js';
import {draftPhase} from './kiln-spine.js';
import {finished} from './delta.js';

const {PI,sin,cos,max,min}=Math;
const mouth=421.131;

// Separate radial sections of an asymmetrical updraft kiln. The left
// shoulder gradually pinches to a scorched lip. There is no flue stack
// to confuse with the wheel on the old, genuinely walkable kiln crown.
function cover(b){
 const {face}=carpentry(b);
 const bed=[
  [418.83,17.41,3.704,11.45,4.812],
  [418.72,17.56,3.971,11.867,5.181,'4c362d'],
  [418.71,17.57,4.139,11.974,5.286,'b6794c'],
  [418.75,17.69,4.308,11.946,5.227,'513426'],
  [418.65,17.61,4.537,11.872,5.239,'6e4432'],
  [418.31,17.43,5.513,11.397,4.981,'975132'],
  [417.93,17.37,6.274,10.382,4.471,'905236'],
  [417.76,17.38,6.344,10.433,4.492,'483126'],
  [417.71,17.36,6.427,10.499,4.546,'a67752'],
  [417.58,17.31,6.548,10.211,4.411,'574333'],
  [417.12,17.17,7.427,8.676,3.857,'654332'],
  [416.86,17.14,7.951,7.376,3.361,'583e30'],
  [416.42,16.88,8.555,5.014,2.728,'45362d'],
  [416.01,16.72,8.847,3.756,2.148,'392f28'],
  [415.89,16.64,9.182,3.458,1.876,'4d4336'],
  [415.82,16.59,9.274,3.549,1.981,'634d3b'],
  [415.79,16.56,9.617,3.581,1.999,'81513a'],
  [415.77,16.54,9.699,3.467,1.874,'a5764b'],
  [415.76,16.53,9.697,2.742,1.369,'b48456'],
  [415.81,16.58,9.431,2.566,1.208,'48291b'],
  [415.86,16.63,8.927,2.459,1.158,'5e301c'],
  [415.94,16.65,8.392,2.164,1.052,'9f4520',.217],
  [415.96,16.67,8.171,1.983,.906,'d97032',.483],
 ];
 const at=(j,a,pad=0)=>{
  const [x,z,h,u,v]=bed[j],high=min(1,j/14);
  const gap=high*high*max(0,cos(a*3+.29))**14;
  const offset=.081*sin(a*5.0+.033*j)+.074*high*sin(a*2+.11*j);
  return [x+(u+pad+offset)*cos(a),h+high*(.391*cos(a-.22)-.612*gap)+.021*sin(7*a),
   z+(v+pad+offset*.69)*sin(a)];
 };
 const n=64;
 for(let i=0;i<n;i++){
  const a=i*2*PI/n,z=a+2*PI/n;
  for(let j=1;j<bed.length;j++){
   const [,,,,,c,lit]=bed[j];
   face([at(j-1,a),at(j-1,z),at(j,z),at(j,a)],c,lit||0,
    .917+.071*cos(i*.83+j*.49)+.033*sin(i*5.114));
   if((j===5||j===6||j===10)&&i%4!==0){
    const da=(z-a)*.042;
    face([at(j-1,a,.005),at(j-1,a+da,.009),at(j,a+da*.893,.011),
     at(j,a,.009)],'462f24');
   }
  }
 }
 const inner=bed.length-1;
 for(let i=0;i<n;i++){
  const a=i*2*PI/n,z=a+2*PI/n;
  face([at(inner,a),at(inner,z),[415.94,7.65,16.64]],'9c3c16',.347);
 }
 // Continuously tensioned dark hoops run from the large shoulder to
 // the throat. Worn copper survives at the expansion joint alone.
 for(const a of [.161,.746,1.468,2.18,2.87,3.604,4.481,5.631]){
  for(let j=5;j<15;j++){
   const edge=(i,k)=>at(i,a+k*.121/bed[i][3],.045);
   face([edge(j-1,-1),edge(j-1,1),edge(j,1),edge(j,-1)],j===8?'bc874d':'393329');
   face([edge(j-1,.63),edge(j-1,1),edge(j,1),edge(j,.63)],j===8?'e1ad5b':'6c593e');
  }
 }
}

// The low section remains after the dome is cut away. Tapered channels
// converge into the two cheeks on either side of the actual firing mouth.
function firebox(b){
 const {face}=carpentry(b);
 masonry(b,kilnBack,[[.012],[.058,'322620']]);
 const tongue=(a,n,h)=>[418.81+10.96*n*cos(a),h,17.64+3.92*n*sin(a)];
 for(let i=0;i<72;i++){
  const a=i*PI/36,v=(i+1)*PI/36;
  if(i>=9&&i<=17)continue;
  const slab=(t,u,h,c,glow=0)=>face([tongue(a,t,h),tongue(v,t,h),tongue(v,u,h),tongue(a,u,h)],c,glow);
  slab(.947,1,.081,'92603f');
  slab(.692,.94,.074,i%4===1?'372a22':'60422e');
  slab(.651,.687,.079,'be6f36',.072);
  if(i%4===1){
   slab(.183,.623,.087,'171a1b');
   if(i%8===1)slab(.307,.472,.093,'993f1f',.126);
  }
 }
}

function arch(b){
 const {face,beam}=carpentry(b);
 firebox(b);
 const throat=kilnBack.slice();
 // Recess the live coals and the moving door INTO the wall, retaining
 // the exact load-bearing jambs and the low sill at the surveyed face.
 throat.splice(9,0,[422.83,19.669],[419.44,19.669]);
 masonry(b,throat,[[-1.43],[-.489,'293330'],[.097,'43312a'],[.273,'78513a'],
  [.431,'50362b'],[1.623,'79472e'],[1.797,'442c22'],[2.085,'9e5933'],
  [3.481,'6f4030'],[3.596,'9a5b39'],[3.79,'4a2b24']]);
 // The animal stands in front of a recessed firing mouth. The two
 // low jambs rest on either side of the walkable notch, never across it.
 for(const side of [-1,1]){
  const stone=[[-.08,.994],[.31,1.064,'76513b'],[.42,1.089,'bf874c'],
   [.563,.94,'753c24'],[2.047,.868,'784630'],[2.141,.961,'ac7546']];
  const band=(w,h)=>[[0,0],[1,0],[1,1],[0,1]].map(([k,j])=>
   [mouth+side*(1.716+j*(side<0?1.477:1.326)+k*w),h,20.112+j*1.995]);
  for(let i=1;i<stone.length;i++){
   const [lo,l]=stone[i-1],[hi,u,c]=stone[i],a=band(l,lo),z=band(u,hi);
   for(let j=0;j<4;j++){
    const v=(j+1)%4;face([a[j],a[v],z[v],z[j]],c);
   }
  }
  beam([mouth+side*1.798,2.207,22.112],[mouth+side*4.067,2.207,22.112],.466,.222,'a66035');
 }
 const tile=(a,r,z)=>[mouth+r*cos(a),2.131+r*sin(a),z];
 for(let i=0;i<23;i++){
  const a=i*PI/23,v=a+PI/23;
  const tip=(a,r)=>tile(a,r,22.317+.042*sin(i*.811));
  const shades=['a76036','8e583a','b87248','a06840','9f5933'];
  const r=i===11?2.926:2.781;
  face([tip(a,1.726),tip(v,1.726),tip(v,r),tip(a,r)],shades[i%5]);
  face([tip(a,1.726),tile(a,1.726,20.08),tile(v,1.726,20.08),tip(v,1.726)],'854123',.171);
  face([tip(a,r),tile(a,r,20.08),tile(v,r,20.08),tip(v,r)],'653e2c');
  face([tip(a,1.726),tip(v,1.726),tile(v,1.809,22.398),tile(a,1.809,22.398)],'d18b4d',.172);
  face([tip(a,1.726),tip(a,r),tile(a+.011,r,22.382),tile(a+.013,1.73,22.371)],'503326');
 }
 // Long horizontal draught vents in the solid shoulder. Their dark
 // surrounds ground the bright firing mouth against the distant wall.
 for(const [x,z,w] of [[414.36,22.211,5.78],[425.77,22.189,2.78]]){
  const wall=(u,h,d=0)=>[x+u*w,h,z+d];
  face([wall(-.5,.741),wall(.5,.741),wall(.5,1.495),wall(-.5,1.495)],'311f19');
  beam(wall(-.512,.655,.037),wall(.512,.655,.037),.34,.153,'482b21');
  for(let j=0;j<7;j++){
   const u=j/7-.47,v=u+.084;
   face([wall(u,.883,.034),wall(v,.883,.034),wall(v,1.224,.034),wall(u,1.224,.034)],
    j%3?'ac5321':'833c1e',.283);
  }
 }
}

function embers(b){
 const {face}=carpentry(b);
 const bed=(a,h)=>[a,h,.069+.016*sin(a*4.233)];
 face([bed(-1.66,.016),bed(1.66,.016),bed(1.63,2.7),bed(-1.63,2.7)],'8a321f',.531);
 for(let i=0;i<17;i++){
  const x=(i-8)*.189,h=.888+.262*sin(i*1.98)+.386*cos(i*.813);
  const flame=(u,t,z=.158)=>[x+u+.134*sin(i*3.38+t*4.21),.063+t*h,z+.021*t];
  const h0=1.13+.21*sin(i*.44);
  face([flame(-.193,0),flame(.184,0),flame(.102,.741),flame(.038,h0),flame(-.093,.589)],
   i%3?'ce4e1b':'e16220',.653);
  face([flame(-.146,0,.224),flame(.129,0,.224),flame(.139,.211,.224),
   flame(-.035,.694,.224),flame(-.078,.429,.224)],i%3?'fe8f28':'ffc054',.784);
  const clay=(u,h)=>[x+u,h,.246+.034*cos(i*4.87)];
  const coal=.093+.04*sin(i*2.91);
  face([clay(-.096,0),clay(.09,0),clay(.118,coal),clay(-.08,coal+.094)],
   i%3?'452d22':'712a1f',.135);
 }
}

function shutter(b){
 const {beam}=carpentry(b);
 for(let k=0;k<6;k++){
  const y=.286+.493*k,w=1.66-.426*max(0,k-4);
  beam([-w,y,0],[w,y,0],.161,.463,k%2?'542d1d':'673721');
 }
 for(const x of [-1.091,1.091])beam([x,.051,.107],[x,2.927,.107],.166,.181,'8a6840');
}

export function mountOxKiln(make){
 make('KilnShoulder',cover);
 make('FirebrickMouth',arch);
 const coals=make('FiringBed',embers),lid=make('FurnaceDamper',shutter);
 coals.position.set(mouth,0,19.834);
 lid.position.set(mouth,0,20.157);
 return (s,t,still)=>{
  const vent=s.tide?.arc?draftPhase(s):0;
  const working=s.id==='Flue'&&s.fight?.furnace;
  const won=s.tide?.ledger&&finished(s,'Flue');
  const opening=won?1.66-1.46*vent:working?1.36:.819;
  lid.position.y=opening;
  coals.scale.y=still?.91:.946+.043*sin(t*4.21)+.036*sin(t*7.36);
  const heat=max(.163,opening*.668);
  return [{x:mouth,y:22.174,z:1.127,w:heat}];
 };
}

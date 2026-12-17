export const groveBank=Object.freeze({id:'GroveRootBank',ends:['Grove','Grove'],shape:'wood-root',
 points:[
 [-47.84,25.51,0,1.65],[-50.84,25.88,0,1.93],[-54.74,25.44,0,2.34],
 [-57.85,23.52,.72,2.56],[-59.10,20.03,1.22,2.94],[-59.08,16.06,1.18,2.53],
 [-57.42,12.75,.63,2.16],[-54.11,11.73,0,1.99],[-50.68,12.42,0,1.66],
]});
export const groveAllowed=s=>s.tide?.ledger?.shoal==='won';
export function applyGroveAccess(s){
 const allowed=groveAllowed(s);
 if(s.p&&s.p.groveRoot!==allowed)
  Object.defineProperty(s.p,'groveRoot',{value:allowed,writable:true,configurable:true,enumerable:false});
}
export const groveBankBounds=Object.freeze([-62.42,-45.94,8.96,28.41]);
const {sin,cos,min,max,PI,hypot}=Math;
export function groveStone(p){
 const edge=max(0,1-p.edge/1.46),ridge=max(0,.49+.28*sin(p.y*.733-p.x*.674));
 return {colour:edge>.53?'40463a':ridge>.54?'505a46':'4b5649',shade:.886+.067*sin(p.x*.67+p.y*1.142)+.025*cos(p.y*2.73)};
}
function slipRock(b,o,project){
 const q=o.points,site=(i,n,h)=>{
  const a=q[max(0,i-1)],z=q[min(q.length-1,i+1)],p=q[i],dx=z[0]-a[0],dy=z[1]-a[1],d=hypot(dx,dy);
  return [p[0]+dy/d*(p[3]+n),p[2]+h,p[1]-dx/d*(p[3]+n)];
 };
 const rim=[2,3,4,5,6,7];
 for(const [k,i] of rim.slice(1).entries()){
  const j=rim[k],g=k===1?1.58:k===2?1.88:k===3?1.44:.18;
  const h=k===0?.24:k===1?1.58:k===2?1.88:k===3?1.44:.39;
  const p=site(j,.69,h),r=site(i,.69,g);
  if([.14,.32,.55,.72,.9].some(t=>project(p[0]+(r[0]-p[0])*t,p[2]+(r[2]-p[2])*t).edge>.018))continue;
  const mid=(p,q,t)=>p.map((x,m)=>x+(q[m]-x)*t);
  const A=site(j,2.58,h-.38),R=site(i,2.49,g-.39);
  b.facet([site(j,.69,-2.74),site(i,.69,-2.74),r,p],'4e4d3e',false,0,.92);
  const pier=mid(p,A,.43),end=mid(r,R,.527);
  b.facet([p,r,end,pier],'525849',true,0,.885);
  b.facet([pier,end,R,A],'626853',true,0,.817);
  b.facet([A,R,site(i,2.49,-2.74),site(j,2.58,-2.74)],'4c5242',false,0,.93);
  const groove=(i,p,t)=>{
   const a=site(i,.687,-2.72);return mid(p,a,t);
  };
  b.facet([groove(j,p,.38),groove(i,r,.57),groove(i,r,.60),groove(j,p,.42)],'736c54',false,0,.87);
 }
}
function bent(b,curve,colours){
 const rings=curve.map(([x,h,y,r,w],i)=>Array.from({length:9},(_,j)=>{
   const a=2*PI*j/9,m=1+.13*cos(j*2.773+.29*i);
   return [x+cos(a)*r*m,h+sin(a)*r*.136,y+sin(a)*r*m*w];
 }));
 for(let k=1;k<rings.length;k++)for(let j=0;j<9;j++){
  const a=rings[k-1],z=rings[k],i=(j+1)%9;
  b.facet([a[j],a[i],z[i],z[j]],colours[(j+2*(k%3))%colours.length],false,0,.84+.137*cos((j+1)*.9));
 }
 b.facet(rings.at(-1),'624d3c',true,0,.92);
}
function cedarCrown(b,x,y,h,r){
 const palette=['384e3e','456049','576c4c','4e634c'];
 for(let arm=0;arm<6;arm++){
  const ang=arm*2.13+.27,nx=cos(ang),ny=sin(ang),c=[x,h+(arm%3)*.372,y];
  for(let i=0;i<3;i++){
   const L=r*(.61+i*.238),s=r*(.32-.036*i),z=.39+.132*i,w=arm%2?.85:1.1;
   const p=[x+nx*L,h-z-i*.32,y+ny*L];
   const a=[x+nx*L*.54+ny*s*w,h+.551-i*.19,y+ny*L*.54-nx*s*w],
    q=[x+nx*L*.73-ny*s,h-.35-i*.18,y+ny*L*.73+nx*s];
   b.facet([c,a,p,q],palette[(arm+i)%palette.length],true,0,.90+(arm%3)*.051);
  }
 }
}
export function buildRootOverlook(b,project){
 slipRock(b,groveBank,project);
 // One ancient cedar frames the outer turnout with a hooked trunk and two
 // roots. It rises on its own stone outcrop behind the traversable shoulder.
 const bark=['514538','5c4939','625541','72624b','594a3d'];
 bent(b,[[-65.62,-2.22,19.26,1.64,.85],[-64.87,1.36,19.08,1.31,.87],
  [-64.19,3.34,18.83,1.01,.91],[-64.62,4.91,18.60,.73,.91],
  [-64.95,6.76,18.2,.45,.89],[-64.81,8.90,17.83,.16,.92]],bark);
 bent(b,[[-64.11,2.38,19.01,.71,.67],[-63.49,2.28,20.23,.59,.53],
  [-63.37,1.68,21.32,.38,.50],[-63.85,.39,22.69,.08,.53]],bark);
 bent(b,[[-64.71,3.25,18.61,.44,.82],[-64.47,4.09,17.34,.33,.76],[-65.18,5.62,16.52,.19,.74]],bark);
 cedarCrown(b,-64.79,17.92,7.5,2.4);cedarCrown(b,-65.28,16.48,5.17,1.9);
}

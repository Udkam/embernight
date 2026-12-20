import {orchardRoom} from './aurora-bloom.js';
const {hypot,sin,cos,min}=Math;

// The old north wattle buckled where the stock struck it. Expose only
// scattered bound lengths above an irregular silt cap, with roots spilling
// over the rest. No straight stair cuts through to a rear platform.
export function orchardTrellis(site,b) {
 if(site.id!==orchardRoom)return 0;
 const front=site.edge.filter(p=>p[1]<-8.4);
 let withes=0;
 for(let i=1;i<front.length;i++){
  const [x,y]=front[i-1],[u,v]=front[i],l=hypot(u-x,v-y),dx=(u-x)/l,dy=(v-y)/l;
  const at=(s,out,h)=>[x+s*dx+out*dy,h,y+s*dy-out*dx];
  const n=i===2?15:12;
  let prev;
  for(let j=0;j<=n;j++){
   const k=j+i*17,s=j*l/n,wet=.54+.27*sin(k*1.363)+.176*cos(k*.872);
   const h=.073+.253*wet;
   const row=[at(s,.112,-.431),at(s,.102+.163*wet,h*.583),at(s,.513+.154*wet,h),
    at(s,1.43+.347*wet,h*.641),at(s,1.958,-.377)];
   if(prev){
    for(const [m,c]of ['473e36','615039','483e2d','3d3b2e'].entries())
     b.facet([prev[m],row[m],row[m+1],prev[m+1]],c,true,0,.713+.246*wet);
    for(let h=0;h<2;h++){
     const p=prev[2],q=row[2];
     const sink=wet<.317||j===3?.146:.014;
     const reed=(a,d)=>[a[0]+dy*.063*h,a[1]+d+.053*h-sink,a[2]-dx*.063*h];
     b.facet([reed(p,.04),reed(q,.04),reed(q,.103),reed(p,.103)],h?'7f6949':'523921',false,0,.91);
    }
    if(j%4===1){
     const mid=s-l/n*.53;
     b.facet([at(mid-.06,.419,h-.139),at(mid+.057,.413,h-.122),
      at(mid+.116,.463,h+.181),at(mid-.023,.47,h+.153)],'403227',false);
    }
    for(let v=0;v<4;v++){
     const t=s-l/n*(v+1)/5,a=sin(k*1.637+v*2.148),tip=at(t+.163*a,.117+.043*v,h+.111*a);
     b.facet([at(t-.082,.76,h+.046),at(t+.044,.626,h+.089),tip,at(t-.139,.381,h+.044)],
      v%2?'61663b':'42583a',true,0,.88);
    }
    withes++;
   }
   prev=row;
  }
 }
 return withes;
}

// A quiet view may keep some of the garden in frame instead of centering
// the empty water. Never reframe the actual fight or any outgoing bridge.
export function orchardBankLead(s,site,portrait){
 const p=s.p;
 if(site?.id!==orchardRoom||s.fight||s.cut||s.death||Math.abs(p.floor)>.08)return 0;
 const v=Math.max(0,min(1,(site.y-7.4-p.y)/3.6));
 const side=Math.max(0,min(1,(12.5-Math.abs(p.x-site.x))/3.3));
 return (portrait?5.2:2.7)*v*v*(3-2*v)*side;
}

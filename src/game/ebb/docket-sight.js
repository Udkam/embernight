// Both footprints are vertices from the exact same local slit as collision.
export function docketNotice(d,z,path,t,ready,thick){
 const gap=z.docketGap;
 if(gap==null)return false;
 const w=z.r;
 for(const [u,v] of [[-w,-gap],[gap,w]]){
   const rect=[path(u,-w),path(v,-w),path(v,w),path(u,w)];
   d.shape(rect,ready?'#c5351da0':'#a738286b',ready?'#ffe79b':'#762f27',thick+.866);
   for(let j=0;j<3;j++){
     const n=u+(v-u)*(.197+.284*j);
     d.segment(...path(n,-.744*w),...path(n,w*(.413+.29*t)),ready?'#782914':'#feac8f93',1.3);
   }
 }
 for(const n of [-1,1]){
   d.segment(...path(n*gap,-w),...path(n*gap,w),'#fff4d9',2.966);
   d.shape([path(-gap,n*w*.89),path(0,n*w*1.153),path(gap,n*w*.89)],null,'#ffdeb2',1.37,false);
 }
 return true;
}

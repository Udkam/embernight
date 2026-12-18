// The paper wave depends only on the raster coordinate, not the die or
// its seed. Share those exact terms across all cutouts, not across pixels.
const sheets=new Map();
const {sin,floor,imul}=Math;
const norm=1/16777216;
function grain(size){
 let q=sheets.get(size);
 if(!q){q=new Float64Array(size*size);sheets.set(size,q);}
 return q;
}

export function woodcutPigment(dst,size,seed){
 const src=dst.slice(),shared=grain(size),stride=size*4;
 let skip=0;
 for(let y=4,row=4*stride;y<size-4;y++,row+=stride){
  seed=(imul(seed,1664525)+1013904223)>>>0;
  const ripple=sin(y*.21)*.57+((seed>>>8)*norm-.5)*1.45;
  for(let x=4,j=row+16;x<size-4;x++,j+=4){
   seed=(imul(seed,1664525)+1013904223)>>>0;
   const delta=(seed>>>8)*norm;
   if(!src[j+3]&&delta>.68)continue;
   seed=(imul(seed,1664525)+1013904223)>>>0;
   const xx=floor(.5+ripple+(.5-delta)*1.84),yy=floor(.5+(.5-(seed>>>8)*norm)*1.48);
   const pos=j+4*xx+yy*stride,alpha=src[pos+3];
   if(!alpha){dst[j+3]=0;continue;}
   const i=j>>>2, wave=shared[i]||(shared[i]=.016*sin(.119*x-.063*y));
   seed=(imul(seed,1664525)+1013904223)>>>0;
   const light=1.025-(.09*((seed>>>8)*norm)+wave);
   dst[j]=src[pos]*light;dst[j+1]=src[pos+1]*light;dst[j+2]=src[pos+2]*light;
   seed=(imul(seed,1664525)+1013904223)>>>0;
   if((seed>>>8)*norm<.0028)skip=1+floor(7*delta);
   dst[j+3]=alpha*(skip>0?.45:1);
   if(skip)skip--;
  }
 }
}

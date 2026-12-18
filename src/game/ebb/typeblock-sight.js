// A Cutcloud type block has the exact projected box used for collision.
export function paintTypeBlock(d, z, path, project, scale, progress, live, reduced) {
  if (z.kind !== 'syllable' || z.shape !== 'box') return false;
  const {shape,text,segment}=d, r=z.r;
  const corner=[[-1,-1],[1,-1],[1,1],[-1,1]];
  const world=(i,gain=1)=>path(corner[i][0]*r*gain,corner[i][1]*r*gain);
  const outline=corner.map((_,i)=>world(i));
  const ink=live?'#fff6cb':'#ffd2a2';
  shape(outline,live?'#a5291cb8':'#71312248','#281e1bdc',live?5.2:3.4);
  shape(outline,null,ink,live?2.7:1.65);
  // Brass registration marks show that this is a plate, not a flowing wire.
  for(let i=0;i<4;i++){
    const at=world(i),[x,y]=corner[i],u=path(x*r*.68,y*r),v=path(x*r,y*r*.68);
    segment(...u,...at,'#fff1c6',2.52);segment(...at,...v,'#fff1c6',2.52);
  }
  const [x,y]=project(z),size=Math.max(16,r*scale*1.03);
  const glyph=z.side<0?'日':'月';
  text(glyph,x+1,y+1,size,'#29150f','center','serif',860,size*1.55,.92);
  text(glyph,x,y,size,live?'#fff8de':'#ffcb9b','center','serif',860,size*1.55,1);
  // In normal motion a shallow ink smear pushes inward before stamping.
  // With reduced motion leave the same opaque footprint and fixed corners.
  if(!live&&!reduced){
    const x0=r*(1-1.92*progress);
    segment(...path(x0,-r*.92),...path(x0,r*.92),'#ffd2a287',1.56);
  }
  return true;
}

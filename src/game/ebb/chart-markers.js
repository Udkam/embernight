// Place names live on the plate surface; marker coordinates never move.
export function plateLabels(entries,bounds){
  const {width,top,end}=bounds,themes=new Map(),taken=[];
  const ranked=[...entries].filter(q=>q.label).sort((a,b)=>b.rank-a.rank);
  for(const o of ranked){
    const size=o.rank===4?19.4:15.8;
    const w=o.label.length*size+18,h=size+9;
    for(const [dx,dy] of [[0,-25],[0,24],[25,-26],[-25,26],[0,48],[0,-48]]){
      const x=Math.max(w*.5+5,Math.min(width-w*.5-5,o.x+dx));
      const y=o.y+dy;
      if(x-w*.5<4||x+w*.5>width-4||y-h*.5<top+3||y+h*.5>end-2||
        taken.some(q=>Math.abs(x-q.x)<(w+q.w)*.5+4&&Math.abs(y-q.y)<(h+q.h)*.5+2)||
        entries.some(q=>Math.abs(x-q.x)<w*.5+q.r+2&&Math.abs(y-q.y)<h*.5+q.r+2))continue;
      const put={x,y,w,h,size};
      taken.push(put);themes.set(o.id,put);break;
    }
  }
  return themes;
}

// Mid points follow the measured bridge bends, not arrows aimed across water.
export function onPlate(points,t){
  const lens=points.slice(1).map(([x,y],i)=>Math.hypot(x-points[i][0],y-points[i][1]));
  let along=lens.reduce((sum,n)=>sum+n,0)*t;
  for(const [i,L] of lens.entries()){
    if(!L)continue;
    if(along<=L||i===lens.length-1){
      const [x,y]=points[i],[a,b]=points[i+1],k=Math.max(0,Math.min(1,along/L));
      return {x:x+(a-x)*k,y:y+(b-y)*k,angle:Math.atan2(b-y,a-x)};
    }
    along-=L;
  }
  return null;
}

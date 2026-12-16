// Carved paper and unlit window lattice, not the live lion-dance print.
export function unlitLedger(b){
  const {rect,line,fill,round,oval,grad,group,range,rand}=b;
  rect(0,0,1024,1024,grad(0,0,0,1024,['#231c21','#323638','#3c3540','#242426','#382d2b']));
  for(let n=0;n<472;n++){
    const x=range(0,1024),y=range(0,1024),w=range(5,39);
    line([[x,y],[x+w,y+range(-1,4)]],n%7?'#edcc9530':'#1c223449',range(.39,1.31));
  }
  const inner=[[105,161],[921,161],[921,862],[105,862]];
  line(inner,'#89765d',3.12,true);
  line([[132,182],[891,182],[891,838],[132,838]],'#775d526b',2.47,true);
  for(const x of [171,853])for(let k=0;k<11;k++){
    const y=223+k*51.3;
    line([[x-20,y],[x-20,y-13],[x+20,y-13],[x+20,y]],'#97745e',2.12);
    line([[x-9,y-10],[x-9,y+13],[x+9,y+13],[x+9,y-10]],'#746151',1.2);
  }
  for(const [i,x] of [315,512,713].entries()){
    // Three closed shop windows. Their stamp-like paper corners make the
    // open playable centre feel walked-in without impersonating a live cue.
    group(x,274,0,1,()=>{
      const leaf=[[-73,-48],[71,-48],[77,48],[-78,48]];
      fill(leaf,i===1?'#283638':'#292b33');
      line(leaf,'#a98a683c',3.4,true);
      for(let j=-2;j<=2;j++){
        line([[j*21,-42],[j*21,44]],'#514d484f',1.66);
      }
      for(let j=-1;j<=1;j++)line([[-68,j*26],[72,j*26]],'#5f534a60',1.69);
      line([[-90,-56],[-14,-82],[22,-83],[91,-55]],'#8e796255',4.1);
      line([[-90,-56],[-95,-45],[91,-45],[91,-55]],'#7661527c',2.4);
    });
  }
  for(const [i,x] of [263,511,769].entries())group(x,744,i*.035-.032,1,()=>{
    const ink=i===1?'#aa493d79':'#98524645';
    line([[-25,-27],[23,-27],[27,24],[-23,28]],ink,6.86,true);
    for(let j=0;j<4;j++){
      const u=-15+j*9;
      line([[u,-18],[u+.81,5],[u-3.9,12],[u+1.98,14]],ink,3.72);
    }
  });
  round(510,506,177,2.19,'#ada28a23',.13,6.153);
  round(510,506,183,1.19,'#8f836f24',.44,2.83);
  for(let i=0;i<81;i++)oval(range(213,803),range(396,624),.67+rand()*1.35,.28+rand()*.65,'#dfcec027');
}

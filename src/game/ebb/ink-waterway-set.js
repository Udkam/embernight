import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';

const {hypot,sin,cos,min,max}=Math;
const lowerPalette=['4e5658','625951','7d7664'];
const pressPalette=['636658','6a6154','96896e'];
const postalPalette=['424e53','656a60','8a7e69'];
export function buildInkWaterway(b,way,finish){
 const o=way.ink,post=o.kind==='post sorting',low=o.kind==='lower'||post,pal=post?postalPalette:low?lowerPalette:pressPalette;
 const [a,c,y,z]=o.bounds;
 contourSkin(b,{bounds:[a-.23,c+.23,y-.23,z+.23],pitch:.178,footer:pal[0],drop:1.89,
   sample:(x,y)=>{
    const p=gradeProfile(o,x,y);
    if(way.slug==='DrownedReturn'&&y>-114.714){
      // The low channel reaches the deck slightly diagonally. Sink
      // only the flat overlap into the two sides of its northern tip.
      const dx=x-336.563,rim=-114.714+(dx<0?-dx*.0928:dx*.02631);
      // contourSkin takes a further .035 off this sample. After the
      // overlap the finished surface is .033 below the room floor.
      return {...p,floor:p.floor+.033-.031*min(1,max(0,(y-rim-.015)*4.3))};
    }
    return {...p,floor:p.floor+.033};
   },
   paint(arr){
    const p=arr[0],warm=min(1,max(0,(p.edge-.32)/1.28));
    if(post){
      // A worn transfer surface runs up both ramps from the widened floor.
      // Fade to older material at the two thresholds; no painted direction.
      const deck=o.points,k=max(1,p.branch),a=deck[k-1],z=deck[k],dx=z[0]-a[0],dy=z[1]-a[1];
      const side=Math.abs((p.x-a[0])*dy-(p.y-a[1])*dx)/hypot(dx,dy);
      const tread=min(1,max(0,(1.83-side)/1.17));
      const south=min(1,max(0,(-105-p.y)/14.05));
      const fade=min(1,max(0,(Math.abs(p.floor-.033)-.035)/.48));
      const rough=.021*sin(p.x*.81+p.y*.43)+.009*cos(p.y*1.335);
      const stone=[104,111,104].map((c,i)=>{
        const ash=[31,19,12][i]*south+[16,10,5][i]*tread;
        return Math.round(c+ash+[8,4,1][i]*fade).toString(16).padStart(2,'0');
      }).join('');
      return {colour:stone,shade:.89+.048*tread+rough};
    }
    return {colour:warm>.35?pal[2]:pal[1],shade:.9+.078*warm+.025*sin(p.x*.348+p.y*.697)+.019*cos(p.x*.876-p.y*.392)};
   },
 });
 if(finish)return finish(b,way);
 // One folded retaining lip follows the actual low trough. The higher
 // press path has a narrow receiving rim instead, away from its clay tread.
 const q=o.points;
 for(const sign of low?[-1,1]:[-1])for(let i=1;i<q.length;i++){
  const a=q[i-1],b0=q[i],r=hypot(b0[1]-a[1],b0[0]-a[0]);
  if(r<.36||Math.abs((a[2]+b0[2])*.5)<.385)continue;
  const u=sign*(b0[1]-a[1])/r,v=sign*(a[0]-b0[0])/r;
  const profile=(p,k)=>[p[0]+u*(p[3]+k),p[1]+v*(p[3]+k)];
  const a0=profile(a,.135),a1=profile(a,.467),f0=profile(b0,.135),f1=profile(b0,.467);
  const height=low?.458:.151,lip=([x,y],h)=>[x,h,y];
  b.facet([lip(a0,a[2]-.19),lip(f0,b0[2]-.19),lip(f0,b0[2]+height),lip(a0,a[2]+height)],pal[0],false);
  b.facet([lip(a0,a[2]+height),lip(f0,b0[2]+height),lip(f1,b0[2]+height+.076),lip(a1,a[2]+height+.076)],pal[1],true,0,.877);
 }
}
export function mountInkWaterway(way,batch,light,finish){
 const b=batch(),mat=light.material();buildInkWaterway(b,way,finish);
 const q=b.bake(mat),root=new T.Group();root.add(q);
 root.name='InkWay105_'+way.slug;root.userData.drawInk=()=>[];
 return root;
}

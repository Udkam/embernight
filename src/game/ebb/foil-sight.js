import {foilStage,counterPositions} from './foil.js';
import {receiptNames} from './foil-layout.js';
import {ahead,clamp,dist} from '../land.js';

const paper=(x,y,tear=false)=>tear?
  [[x-18,y-13],[x+15,y-13],[x+13,y-3],[x+19,y+3],[x+14,y+12],[x-19,y+12]]:
  [[x-18,y-13],[x+17,y-13],[x+19,y+11],[x-20,y+13]];
export function foilSights(d,s,project){
  const q=foilStage(s);if(!q)return;
  const b=s.fight,o=q.order,plates=counterPositions();
  const recent=Array(3-q.actions.length).fill('blank').concat(q.actions);
  const cards=o?.list||recent;
  for(const [i,at] of plates.entries()){
    if(dist(at,s.p)>15.3)continue;
    const [x,y]=project(at,.422),cut=o?.cut===i,held=o?.idx===i&&cards[i]!=='blank';
    const edge=held?'#fff1b7':cut?'#ad8365':'#a5ad92';
    d.shape(paper(x,y,cut),held?'#ce9f61f2':'#dec9988e',edge,held?2.663:1.23);
    d.segment(x-13,y-8,x+12,y-8,cut?'#4c534830':'#86633d',1.51);
    if(held){
      d.diamond(x,y-20,5.38,'#ffde88','#602822',1.81);
      d.segment(x-16,y+9,x-16+32*clamp(1-(b.timer-o.at)/1.101),y+9,'#752831',2.12);
    }
    d.text(cut?'已撕':receiptNames[cards[i]],x,y+2,13.9,'#25262e','center','serif',660,29,1.29);
  }
  if(q.last&&q.last.key!=='blank'&&q.last.key!=='empty'&&b.timer-q.last.at<.347){
    const from=q.last,nose=ahead(from,from.a,3.16);
    d.segment(...project(from,.531),...project(nose,.531),'#edccaab8',2.13);
    d.diamond(...project(nose,.54),5.02,'#a74e40','#faced1',1.74);
  }
}

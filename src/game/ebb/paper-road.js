// The optional rehearsal uses the very same negative space as a combat stroke.
import {local,dist} from '../land.js';
import {profile,through} from './quill.js';

export const pageMark=Object.freeze(local('Proof',[-6.95,6.92]));
export const dryStroke=Object.freeze({kind:'ink',book:0,brush:1,r:.416,reach:4.51,margin:2.332,aperture:.673});
export const dryPadding=.144;
export const paperPractice=s=>s.tide?.chronicle?.paper;
export const paperScore=s=>s.tide?.chronicle?.modern;
export function unfoldPaper(s){
 if(!paperScore(s)||s.id!=='Proof'||!s.seen.Proof||s.fight||s.cut||paperPractice(s)||
    dist(s.p,pageMark)>.971)return false;
 s.tide.chronicle.paper={opened:true,crossed:false};
 return true;
}
export function paperSignal(s){
 if(!paperScore(s)||s.id!=='Proof'||paperPractice(s)||s.fight||s.cut||s.panel||
    dist(s.p,pageMark)>.971)return null;
 return {id:'drySheet',name:'一条没画满的河',action:'展纸试渡',pos:pageMark};
}
const x0=pageMark.x-dryStroke.reach*.517;
export function drySide(p){return {x:p.x-x0,y:p.y-pageMark.y};}
export function dryPosition(x,y){return {x:x0+x,y:pageMark.y+y};}
export function crossedPaper(s,prev){
 const q=paperPractice(s);
 if(!q||q.crossed||s.id!=='Proof'||prev.id!==s.id||s.fight||s.cut||s.panel||s.death||
    dist(prev,s.p)>.609)return false;
 const a=drySide(prev),b=drySide(s.p);
 if(a.y===b.y||a.x<0||a.x>dryStroke.reach||b.x<0||b.x>dryStroke.reach)return false;
 const before=a.y-profile(dryStroke,a.x).c,after=b.y-profile(dryStroke,b.x).c;
 if(before*after>0||Math.abs(before-after)<.0001)return false;
 const k=before/(before-after),x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k;
 if(!through(dryStroke,x,y,dryPadding))return false;
 q.crossed=true;
 return true;
}
export function validPaper(s){
 const p=paperPractice(s);
 return !p||paperScore(s)===true&&s.seen.Proof===true&&p.opened===true&&
   typeof p.crossed==='boolean'&&Object.keys(p).length===2;
}
export const paperLines=s=>s.spring?[
 [s.tide.chronicle?.paperHanded==='return'?'水车边那一大一小，我都看见了。':s.tide.chronicle?.paperHanded==='archive'?'那朵瓷花，船上也有一朵。':'想把画送到山上去？','水墨大师'],
 ['给船留一条水路。给我留几个落脚的地方。','阿缺'],
]:[
 [paperPractice(s)?.crossed?'你已从那道白纸走了过去。船也得等那一道白。':'笔锋一合，船便停住。你看岸上还等着一个。','水墨大师'],
 ['这格不是漏写。有人没有号牌，也得替他留个位置。','卷边的字'],
];

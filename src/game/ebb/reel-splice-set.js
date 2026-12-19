// A small splicing board in the original back row. The missing image
// belongs to the theatre, not to one of the fight's rotating shutters.
import {finished} from './delta.js';

export const spliceRoom='LampCinema';
export const spliceAt=Object.freeze({x:465.03,y:-112.43});
export const spliceDuration=1.09;
const frameHeight=.045,filmScale=.77;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>t*t*(3-2*t);
const spliceNearFeet=p=>{
 if(!p)return false;
 // Bounds cover both raised pieces and their entire travel, not the
 // larger fixed inlay. The same footprint rule applies to either choice.
 const x=p.x-spliceAt.x,y=p.y-spliceAt.y;
 return Math.hypot(Math.max(-.57-x,0,x-.92),Math.max(-.86-y,0,y-.34))<p.r+.06;
};

export function spliceMode(s){
 if(!s.run||s.id!==spliceRoom||s.fight||s.cut||s.death||!finished(s,spliceRoom))return null;
 const side=s.tide.arc?.reelStory;
 return side==='restore'||side==='stay'?side:'pending';
}
export function spliceClock(){
 let state,seen,start;
 return (s,reduced=false)=>{
   const mode=spliceMode(s);
   if(!mode){state=null;seen=null;start=null;return null;}
   if(state!==s){state=s;seen=mode;start=null;}
   else if(seen!==mode){
     start=seen==='pending'?s.now:null;
     seen=mode;
   }
   // Both choices yield to feet crossing the shallow board. The completed
   // marks stay visible, but no moving paper goes through the actor's shoes.
   if(reduced||spliceNearFeet(s.p))start=null;
   const u=start==null?1:clamp((s.now-start)/spliceDuration);
   if(u>=1)start=null;
   return {mode,u:ease(u)};
 };
}
const loop=(x,y,w,d)=>[[x-w,y-d],[x+w,y-d],[x+w,y+d],[x-w,y+d]];
export function buildSplice(b,strip){
 // All fixed work is a recessed, nonblocking floor inlay, without an edge
 // that looks like a lock or a way through the surrounding stage wall.
 b.cap(loop(0,0,.754,.346),frameHeight,'343846');
 b.cap(loop(-.17,0,.398,.262),.048,'635541');
 b.cap(loop(-.17,0,.342,.204),.049,'292c38');
 b.cap(loop(.467,.052,.238,.204),.048,'4e4450');
 b.cap(loop(.467,.052,.188,.155),.049,'302c3b');
 for(const side of [-1,1]){
   b.line([-.535,side*.258],[.175,side*.258],.026,.052,'a68a69');
   b.cap(loop(-.54,side*.214,.065,.031),.053,'8d765d');
   b.cap(loop(.207,side*.214,.077,.031),.053,'8d765d');
 }
 b.line([.28,.245],[.652,.245],.021,.052,'786576');
 // Positive image fragment. It has perforated stock edges, not a beacon
 // or a silhouette of the absent person returning from elsewhere.
 strip.cap(loop(0,0,.334,.191),.003,'a39176');
 strip.cap(loop(0,0,.267,.136),.006,'444c5b');
 strip.cap(loop(-.013,0,.193,.096),.008,'6f757a');
 for(let k=0;k<7;k++)for(const side of [-1,1])
   strip.cap(loop((k-3)*.083,side*.165,.018,.013),.007,'312f39');
}
export function mountReelSplice(o,put,batch,mat,group){
 if(o.id!==spliceRoom)return ()=>{};
 const x=spliceAt.x-o.x,y=spliceAt.y-o.y,board=batch(),negative=batch();
 buildSplice(board,negative);
 const shell=board.bake(mat),image=negative.bake(mat);
 shell.name='ReelSharedSplicingBoard';image.name='ReelReturnedFilmCell';
 shell.position.set(x,0,y);group.add(shell,image);
 const ticket=put('ReelWaitingBench',x,y,filmScale,.18);
 ticket.name='ReelSavedTicketAtSplice';
 const pair=ticket.getObjectByName('ReelFoldedPair');
 shell.visible=image.visible=ticket.visible=false;
 if(pair){
   pair.material=mat;
   for(const node of ticket.children)node.visible=node===pair;
 }
 const reveal=spliceClock();
 return (s,frame)=>{
   const q=reveal(s,frame.reduced);
   shell.visible=!!q;image.visible=q?.mode==='restore';ticket.visible=!!pair&&q?.mode==='stay';
   if(!q)return;
   const end=q.u,travel=1-end,arc=travel*.084;
   if(image.visible){
     image.position.set(x-.17,frameHeight+.014+arc,y-.59*travel);
     image.rotation.x=-.34*travel;
   }else if(ticket.visible){
     const h=frameHeight+.011+arc-pair.position.y*filmScale;
     ticket.position.set(x+.367+travel*.18,h,y+.052-.59*travel);
     ticket.rotation.y=.18+.36*travel;
   }
 };
}

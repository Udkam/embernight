import {surveyWay} from './graded-path.js';
import {gallerySlug,gallerySurvey} from './reed-gallery.js';

export const starShaft='CounterToSight';
export const rookTailrace='GillsToTurret';
export const shaftRooms=Object.freeze(['Counter','Sight']);
export const serviceSlug='WeightService',serviceGate=65536;
export const serviceHome='Winder',serviceEnd='Counter';
export const serviceHandle=Object.freeze({x:245.34,y:28.34,floor:0});
export const serviceNote=Object.freeze({
 name:'配重槽检修闩',
 shut:'开闩让井底卸压',
 open:'看看对岸的齿标',
 body:'锁舌脱开时，发条井西边的架脚一起降下来了。走外面的桥还能原样回去；贴槽走，则能从坊墙下绕回井侧。',
});
export const serviceOpen=s=>s.tide.arc?.weightService===true;
export function serviceNarration(s){
 const m=s.panel;
 return s.id===serviceEnd&&m?.type==='talk'&&m.title===serviceNote.name&&m.text===serviceNote.body
   ? m.title+'。'+m.text:null;
}
const cameraEase=v=>{const x=Math.max(0,Math.min(1,v));return x*x*(3-2*x);};
export function serviceChoiceLead(s,portrait){
 if(s.id!==serviceEnd||s.fight||s.cut||s.death||!s.tide?.voyage||!serviceOpen(s))return null;
 const p=s.p,r=Math.hypot(p.x-serviceHandle.x,p.y-serviceHandle.y);
 // Every original valid press is inside the zero region; the motion is
 // driven by position, not by opening the menu or the route flag.
 const amount=2.4*cameraEase((r-1.74)/1.86)*(1-cameraEase((r-4.6)/3.6))
   *cameraEase((p.y-26.60)/.95)*(1-cameraEase((p.y-30.75)/1.27));
 return amount>0?(portrait?{x:amount,z:0}:{x:0,z:amount}):null;
}
export function machineWay(slug,points,width){
 if(slug===gallerySlug)return gallerySurvey(points,width);
 if(slug===rookTailrace)return surveyWay({kind:'rookTailrace',rise:[
  [0,0,0],[4.92,0,0],[6.54,-.24,.32],[8.09,-.59,.91],[9.63,-.59,.91],
  [11.31,-.12,.27],[12.03,0,0],[24,0,0],
 ]},points,width);
 if(slug===starShaft)return surveyWay({kind:'starShaft',rise:[
  [0,0,0],[4.06,0,0],[5.73,-.20,.33],[8.8,-.936,.64],[10.87,-.969,.721],
  [12.65,-.936,.69],[16.43,-.27,.43],[18.02,0,.16],[23,0,0],
 ]},points,width);
 if(slug!==serviceSlug)return null;
 return surveyWay({kind:'countercut',rise:[
  [0,0,0],[5.44,0,.36],[8.05,-.81,.32],[10.38,-1.24,.49],[12.76,-1.24,.39],
  [15.37,-.50,.20],[17.64,0,.36],[27,0,.30],[45,0,0],
 ]},points,width);
}
// The new service bay is a wing of the working floor, not a decorative
// block outside it. The old north-south public exits all stay on this floor.
export const winderBay=[[-13.09,-5.69],[-11.6,-11.17],[-10.07,-12.7],[10.07,-12.7],
 [14.66,-10.48],[17.17,-6.35],[18.67,.77],[18.53,8.98],[16.07,14.23],
 [10.03,16.71],[-5.19,16.26],[-11.6,11.17],[-13.09,5.69]];

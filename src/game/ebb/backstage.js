import {surveyWay} from './graded-path.js';

// The public approach rises to the fly tower; laundry leaves by a lower
// zig-zag off the back of the same company. No salt quay or paper bank here.
export const juryPass='WingsToJudges';
export const paperSilkPass='AlbumToWings';
export const letterGantry='LetterReturn';
export const audienceUnderwalk='UnrolledCinema';
export const flyPass='ApronToReelFoyer';
export const postalCut='EavesToCutcloud';
export const rigSill='JudgesToProps',sceneCarrier='PropsToApron';
const walks={
 [rigSill]:{kind:'rigSill',rise:[[0,0,0],[7.1,0,.18],[9.8,-.25,.43],[12.9,-.70,.89],
  [15.63,-.785,1.14],[18.23,-.781,1.27],[20.83,-.63,1.19],[23.03,-.14,.46],[24.35,0,.27],[30,0,0]]},
 [sceneCarrier]:{kind:'sceneCarrier',rise:[[0,0,0],[6.7,0,.22],[9.0,.14,.51],[13.3,.67,1.19],
  [17.44,1.13,1.47],[20.52,1.22,1.74],[24.46,1.22,1.82],[29.26,.97,1.67],[33.53,.41,.84],
  [36.19,0,.32],[43.8,0,0]]},
 [postalCut]:{kind:'postalCut',rise:[[0,0,0],[5.2,0,0],[7.6,-.19,.45],[10.3,-.74,1.08],
  [12.8,-.97,1.43],[16.2,-.97,1.66],[19.1,-.82,1.52],[21.5,-.43,.98],[24.4,0,.30],[27.3,0,0],[32,0,0]]},
 [audienceUnderwalk]:{kind:'audienceUnderwalk',rise:[[0,0,0],[3.39,0,0],[5.21,-.38,.74],[6.88,-.62,1.32],
  [9.75,-.62,1.56],[11.62,-.39,.91],[13.61,0,.21],[15.33,0,0],[22,0,0]]},
 [letterGantry]:{kind:'returnGantry',rise:[[0,0,0],[9.8,0,0],[13.14,.59,.63],[16.42,1.33,1.56],
  [20.22,1.43,2.01],[24.26,1.43,2.16],[28.05,1.39,1.77],[32.82,.53,1.12],[36.45,0,.22],[40.35,0,0],[49,0,0]]},
 [flyPass]:{kind:'flyloft',rise:[[0,0,0],[5.36,0,.49],[8.95,0,1.19],[10.34,.12,1.42],
  [11.38,.43,1.63],[13.15,1.12,1.72],[15.07,1.12,1.47],[18.01,.36,.60],[20.23,0,.16],[30,0,0]]},
 [paperSilkPass]:{kind:'paperSilk',rise:[[0,0,0],[5.98,0,0],[7.31,-.29,.17],[9.33,-.93,.53],
  [10.49,-1.10,.89],[11.15,-1.1,1.09],[12.43,-.82,.87],[14.27,-.18,.47],[14.78,0,0],[27,0,0]]},
 [juryPass]:{kind:'proscenium',rise:[[0,0,0],[4.65,0,0],[6.61,.49,.54],[8.74,.96,1.03],
  [10.39,.97,1.12],[11.36,.61,.93],[13.37,0,.53],[19.2,0,.24],[30,0,0]]},
 WickToWings:{kind:'rig',rise:[[0,0,0],[6.17,0,0],[8.87,.802,.22],[11.43,1.16,.87],[13.12,1.16,.69],[16.08,0,0],[32,0,0]]},
 TintToSpin:{kind:'dyePress',rise:[[0,0,0],[4.76,0,.28],[5.8,0,.61],[7.07,.21,1.17],[8.4,.48,1.61],
  [9.65,.66,1.84],[10.39,.66,1.84],[11.48,.63,1.59],[12.75,.41,1.25],[13.88,.21,.79],
  [14.88,.034,.47],[15.64,0,.36],[17.36,0,.12],[21,0,0]]},
 WingWashLane:{kind:'cloth',rise:[[0,0,0],[6.37,0,0],[8.71,-.746,.47],[12.35,-.746,.96],[15.37,-.746,.88],[19.36,0,0],[40,0,0]]},
};
export function backstageWay(slug,points,width){
 const q=walks[slug];return q?surveyWay(q,points,width):null;
}

// Jury hall wings stay passable behind the old mask stanchions. Do not
// reach through the adjoining dressing rooms and do not move the exits.
export const juryFloor=[[-19.02,-4.17],[-17.73,-8.43],[-14.94,-12.57],[-7.93,-14.38],[-1.67,-14.52],
 [6.87,-14.07],[12.23,-13.39],[15.67,-11.16],[18.66,-7.14],[19.41,-2.54],
 [18.44,5.54],[16.49,8.21],[13.54,11.61],[10.21,13.74],[3.92,14.44],[-5.91,14.12],
 [-12.31,13.55],[-15.83,11.26],[-18.42,7.36],[-19.27,3.13]];

// The public street widens towards the entrance stalls and hides the far
// fly gallery behind a turn; the original north approach keeps its grade.
export const wickFloor=[[-14.31,.07],[-12.71,-7.52],[-9.6,-12.5],[5.51,-10.32],
 [11.82,-9.45],[13.36,-5.13],[13.64,4.11],[13,13.23],[10.11,17.42],
 [5.88,20.37],[-4.61,19.14],[-11.45,14.64],[-14.17,7.02]];
export const audienceSeat=Object.freeze([4.68,17.43]);
export const wickRoster=Object.freeze({name:'末排座下的班牌',body:
 '班牌没有写谁领唱，只写洗布的。小满在背面画了一条贴水巷，把侧台和染纱池拴在同一根绳上；绳尾留给愿意回片廊的人。'});

const {min,max,abs,sin}=Math;
const clip=(v,a,b)=>min(b,max(a,v));
export function juryFrame(o,p,g,aspect,beacon=null){
 const dx=g.x-p.x,dy=g.y-p.y;
 if(aspect<.928){
  let x=p.x+clip(dx*.447,-6.7,6.7),z=p.y+clip(dy*.399,-5.9,5.9)-.43;
  let w=clip(max(18.91,abs(dx)+6.47,(abs(dy)+7.17)*aspect),18.91,29.47);
  if(beacon?.shape==='wedge'){
   // The fan starts at the middle of the boards, even when the
   // judge has charged all the way down beside a mask. Keep its
   // mouth just inside the frame without shrinking either actor.
   const aim=clip(x,beacon.x-w*.394,beacon.x+w*.394);
   const low=max(p.x-w*.376,g.x-w*.397),high=min(p.x+w*.376,g.x+w*.397);
   if(low<=high)x=clip(aim,low,high);
  }else if(beacon){
   const l=min(p.x-2.45,g.x-2.08,beacon.x-2.61),r=max(p.x+2.45,g.x+2.08,beacon.x+2.61);
   // Recenter only as far as the bright source needs; the player keeps a
   // side margin to read and step out instead of inviting a zoom.
   w=max(w,(r-l)/.865);
   x=clip(x,r-.444*w,l+.444*w);
   const low=min(p.y-3.3,g.y-2.8,beacon.y-1.6),high=max(p.y+3.3,g.y+2.8,beacon.y+1.6);
   const depth=w/(aspect*1.69);
   z=clip(z,high-depth,low+depth);
  }
  return {phi:.982,x,z,w};
 }
 // Look north along the grain of the press. If the player moves down to
 // the drain, release the high framing before their feet reach the seals.
 const phi=.737,w=max(41.14,aspect*22.94,abs(dx)+8.92);
 const x=o.x+clip(((p.x+g.x)*.5-o.x)*.357,-2.63,2.63);
 const z=o.y+clip(((p.y+g.y)*.5-o.y)*.436,-3.3,2.97)-1.74;
 const front=p.y-(.293*w/aspect-1.2)/sin(phi);
 const rear=p.y+(.32*w/aspect-1.3)/sin(phi);
 return {phi,x,z:clip(z,front,rear),w};
}

export function paperSilkStone(x){
 const t=Math.min(1,Math.max(0,(x-350.7)/9.1));
 const smooth=t*t*(3-2*t),a=[.412,.514,.49],b=[.444,.238,.277];
 return a.map((v,i)=>Math.round(255*(v+(b[i]-v)*smooth)).toString(16).padStart(2,'0')).join('');
}

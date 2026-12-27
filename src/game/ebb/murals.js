// One authored painting per ward. Draw once in paper coordinates and sample it
// in the light pass; highlights, cast shadows and actor masks stay physical.
import {CanvasTexture} from '../../vendor/three.min.js';
import {brush} from './artboard.js';
import {landscape} from './wanli.js';
import {playhouse} from './shadowplay.js';
import {porcelain,winter} from './underice.js';
import {escapement,observatory,drowned,rookEscapement} from './afterhours.js';
import {post,glass} from './printshop.js';
import {harvest,blueprint} from './waterprint.js';
import {silver} from './filmprint.js';
import {wake,daybreak} from './newyear.js';
import {unlitLedger} from './ledger-print.js';
import {counterRoom,counterEntry} from './foil-layout.js';
import {doubleId} from './pair-layout.js';
import {foldPrint} from './fold-print.js';
import {lockCourt} from './lock-layout.js';
import {sluicePrint} from './sluice-print.js';
import {underPorcelain} from './bowl-print.js';
import {yearWatchMat} from './year-watch-print.js';
import {mayflyMat} from './mayfly-print.js';
import {gillraceMat} from './gillrace-print.js';
import {mayflyRoom} from './mayfly-plan.js';

const scenes=[landscape,playhouse,porcelain,winter,escapement,observatory,drowned,
  post,glass,harvest,blueprint,wake,daybreak,silver,unlitLedger,foldPrint,sluicePrint,underPorcelain,yearWatchMat,mayflyMat,gillraceMat,rookEscapement];
export const roomPlate=id=>id==='Gills'?20:id===mayflyRoom?19:id==='LongWatch'?18:id==='Sounding'?17:id===lockCourt?16:id===counterRoom||id===counterEntry?14:id===doubleId?15:null;
// Texture-only room variant: the main domain lighting remains the old escapement.
export const roomWorkPrint=id=>id==='Turret'?21:null;
const canvases=new Map();
export function board(plate){
  if(!scenes[plate])return null;
  if(canvases.has(plate))return canvases.get(plate);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1280;
  const c=canvas.getContext('2d',{alpha:false});
  c.scale(canvas.width/1024,canvas.height/1024);
  const b=brush(c,291819+859*(plate===21?4:plate));
  scenes[plate](b);
  for(let i=0;i<5929;i++){
    const x=1024*b.rand(),y=1024*b.rand(),a=b.range(.433,2.712);
    b.rect(x,y,a,.384+b.rand()*.931,i%3?'#e9dbbf12':'#13141211');
  }
  canvases.set(plate,canvas);
  return canvas;
}
export function gallery(){
  const cache=new Map();
  return {
    take(k){
      if(cache.has(k))return cache.get(k);
      const canvas=board(k);if(!canvas)return null;
      const plate=new CanvasTexture(canvas);plate.anisotropy=2;
      if(cache.size>3){
        const first=cache.keys().next().value;
        cache.get(first).dispose();cache.delete(first);
      }
      cache.set(k,plate);
      return plate;
    },
    dispose(){for(const item of cache.values())item.dispose();cache.clear();canvases.clear();}
  };
}

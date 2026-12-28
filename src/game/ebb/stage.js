import {juryRoom,juryLights} from './jury-director.js';
import {mountMorningVale} from './morning-vale.js';
import {mountGardenVfx} from './garden-vfx.js';
import {eclipseSill} from './observatory-way.js';
import {gradeProfile as quayGrade} from './graded-path.js';
import {mountSilverBasin} from './silver-basin-set.js';
import {mountFallenBeach} from './fallen-beach.js';
import {silverApproach} from './silver-basin-banks.js';
import {mountSwallowLetter} from './swallow-letter-set.js';
import {posthouseLetter} from './posthouse-letter-set.js';
import {swallowLetterRoom,swallowLetterRack} from './swallow-letter.js';
import {watchGongModel} from './watchgong-set.js';
import {setEnsemble} from './lion-ensemble.js';
import {drumRoom,layHourDrum} from './hour-drum.js';
import {layReceiptSill} from './receipt-sill.js';
import {mountRehearsalFixture} from './rehearsal-plate.js';
import {mountGillWheel} from './gillwheel-set.js';
import {mountGillHouse,gillRoom,gillLanding} from './gill-house.js';
import {mountKeelStrand} from './keel-strand.js';
import {mountLung,mountWhaleSlip} from './whale-slip.js';
import {mountWolfCairn} from './wolf-cairn.js';
import {mountFloe} from './floe-stage.js';
import {mountFloeRoad} from './floe-road.js';
import {mountSummitRoad} from './summit-road.js';
import {mountMoraine} from './summit-stage.js';
import {mountCairnSpur} from './wolf-cairn-spurs.js';
import {mountHeadgate} from './reed-return-set.js';
import {debtReceipt,mountReceipt} from './receipt.js';
import {mountCounterReturn} from './measure-return-set.js';
import {canvasBench,mountWashCord} from './canvas-yard.js';
import {washStone,paintWashRunnels,washVat} from './wash-shelf.js';
import * as T from '../../vendor/three.min.js';
import {foldRoom,foldBoss,measuring} from './folded-measure.js';
import {rulekeeperKit,mountRuleHall} from './folded-gallery.js';
import {huntRoom,huntBoss} from './reed-hunt.js';
import {reedActor} from './reed-set.js';
import {mountWeir} from './silt-weir.js';
import {mountOuterBank} from './escarpment.js';
import {exchangeRoom,exchangeBoss} from './star-exchange.js';
import {surveyor} from './star-set.js';
import {mountSummit} from './night-summit.js';
import { areas, lineDist, clamp, dist } from '../land.js';
import { names, islands, heart, last, finished, crossings, books, creeks, roadAllowed, crossWays } from './delta.js';
import {fitCrossing} from './parcel.js';
import {mountLanding} from '../tide/firstbell-stage.js';
import {firstForkSet} from '../tide/first-fork-set.js';
import {mountPipeEcho} from '../tide/pipe-echo-set.js';
import {mountGroveSnag} from '../tide/haul-set.js';
import {mountWharf} from '../tide/wharf-set.js';
import {mountTown} from '../tide/town-stage.js';
import {drawRopewalk} from '../tide/ropewalk.js';
import {mountTownClearance} from '../tide/town-clearance.js';
import {mountGoods} from '../tide/port-quarter-stage.js';
import {mountTownForecourts} from '../tide/town-threshold-stage.js';
import {mountUpperProcession} from '../tide/upper-procession.js';
import {mountUpperYard} from '../tide/upper-yard.js';
import {mountMillYard} from './mill-yard-set.js';
import {mountCatchHouse} from './catch-house.js';
import {mountSpringSplice} from './catch-float.js';
import {teaRooms} from './tea-yard.js';
import {teaFixture,ashFlues} from './tea-fixtures.js';
import {teaCoat,teaApproach} from './tea-atlas.js';
import {mountTeaYard} from './tea-yard-set.js';
import {mountTeaCut} from './tea-cellar.js';
import {mountTerrain} from '../terrain-stage.js';
import {mountMarket} from './market-set.js';
import {oldBanks,oldDecks,inApron} from '../terrain.js';
import {mountPierWatch} from '../tide/pier-watch-stage.js';
import {mountDawnMarket} from '../tide/market-dawn-set.js';
import {mountEastDyke} from '../tide/east-dyke-set.js';
import {mountInspection} from '../tide/dyke-inspection-set.js';
import {basinNote,underLedger,basinWitness} from './under-ledger.js';
import {mountTideMarket} from './sounding-market.js';
import {mountMarketStreet} from './sounding-street.js';
import {mountWickStage} from './wick-stage.js';
import {mountCatchLanding} from './catch-sill.js';
import {mountProof,proofLanes} from './proof-stage.js';
import {mountInkWitness} from './ink-witness-set.js';
import {mountWake} from './farewell-set.js';
import {mountFlueFloor} from './flue-floor-set.js';
import {mountKilnWay} from './kiln-way-set.js';
import {mountKilnTrace} from './kiln-trace-set.js';
import {scrollHem} from './landscape-sheet.js';
import {mountInkWaterway} from './ink-waterway-set.js';
import {mountBackstageWay,paintWickRoster} from './backstage-set.js';
import {mountCompany} from './wick-company.js';
import {mountDyeRun} from './wick-freight.js';
import {mountPropHouse} from './prop-room-stage.js';
import {propLights} from './prop-room-lamps.js';
import {mountPorcelainYard,putClayFixture} from './porcelain-yard-set.js';
import {paperSilkStone} from './backstage.js';
import {layRookFloor,mountRook,settleRookHub} from './rook-set.js';
import {layRookBastion,mountRookBastion} from './rook-bastion.js';
import {rookRoom} from './rook-yard.js';
import {mountSilverReturn} from './silver-return-set.js';
import {mountNursery} from './nursery-set.js';
import {mountTeaKiln} from './tea-kiln-way.js';
import {mountClockBank,mountClockBackchannel} from './clock-backchannel-set.js';
import {mountLanternArcade} from './lantern-arcade-set.js';
import {mountObservatory} from './observatory-set.js';
import {mountMachineWay,mountWeightYard} from './machine-set.js';
import {mountReedHall,reedRoom} from './reed-hall.js';
import {reedLanding} from './reed-hall-ways.js';
import {mountJury} from './jury-set.js';
import {mountGlasshouse,glassLanding} from './glasshouse-set.js';
import {glassRoom} from './glass-runnel.js';
import {orreryRoom} from './orrery-harbor.js';
import {mooringPoints} from './orrery-mooring.js';
import {mountRiverTable} from './river-table.js';
import {quarryOutlet} from './quarry-outlets.js';
import {mountInkFlow} from './ink-flow.js';
import {mountMoonPool} from './moon-pool.js';
import {mountSkyKeel} from './sky-keel.js';
import {hingedSill,springSill} from './folding-sill.js';
import {mountApronPleats} from './working-curtain.js';
import {mountTheaterYard} from './theater-set.js';
import {mountPulpYard} from './paper-yard.js';
import {mountEgret} from './egret-screen.js';
import {apronAnswerBoard,apronPlank} from './apron-workboards.js';
import {mountWinterWay,mountWinterControl,chapelStone} from './winter-set.js';
import {mountSaltRite,mountSaltObstruction,saltRiteRoom} from './salt-rite-set.js';
import {mountKiteYard,kiteYard} from './kite-yard-set.js';
import {potsRoom} from './pots-layout.js';
import {mountPots} from './pots-set.js';
import {mountSpillMouth,spillSlug} from './warm-tail.js';
import {kettleRim,kettleStone,kettleSettlingBed} from './kettle-yard.js';
import {teaPassStone,saddleBanks,saddleRim} from './tea-saddle.js';
import {mountGlazeCourt} from './glaze-court-set.js';
import {mountDarkroomWitness} from './darkroom-set.js';
import {mountPendulaRite} from './pendula-rite-set.js';
import {mountClappers} from './clapper-shed.js';
import {ferryLights} from './pendula-pull.js';
import {pendulaRoom} from './pendula-rite.js';
import {fittingProp,kilnPlaces,kilnTrace} from './kiln-trace.js';
import {wakeMode,wakeDesk,wakeHome,wakeSkiff} from './farewell.js';
import {docketBench,docketChoice} from './docket.js';
import {paperHomeRoom,paperRack,paperGates} from './paper-home-layout.js';
import {mountPaperHome,paperEavesGlow} from './paper-home-set.js';
import {mountDrift,mountTrestleRig,nightPainter} from './drift-stage.js';
import {mountFilmSlit} from './film-aperture-set.js';
import {mountShadeLamps} from './shade-lamp-set.js';
import {mountReelExit} from './reel-exit-set.js';
import {mountReelSplice} from './reel-splice-set.js';
import {mountWarehouse,bathSightline} from './reel-warehouse.js';
import {mountBackwash} from '../tide/backwash-set.js';
import {shadeRoom,shadeLampPosts} from './shade-lamp.js';
import {driftId,mooringId} from './drift-layout.js';
import {quayAction} from './drift.js';
import {counterEntry,counterRoom,ticketPoint} from './foil-layout.js';
import {ticketFurniture,ticketWorkingFloor} from './ticket-furniture.js';
import {mountLedger} from './foil-stage.js';
import {doubleId} from './pair-layout.js';
import {lockCourt} from './lock-layout.js';
import {mountLockYard} from './lock-yard.js';
import {lockApproach,mountLockApproach,mountLockMouth} from './lock-approach.js';
import {mountLockGear} from './lock-gear-seat.js';
import {mountLockCraft} from './lock-craft.js';
import {mountLockWater} from './lock-water.js';
import {mountLockDesk} from './lock-desk.js';
import {mountSkySight,mountSkyBridge} from './sky-sight-set.js';
import {mountIceHearth} from './ice-hearth-set.js';
import {mountSnowChapel} from './snow-chapel.js';
import {chapelTrack,mountChapelTrack} from './snow-chapel-tracks.js';
import {mountWhaleBaffles} from './whale-baffle-set.js';
import {mountAirlock} from './airlock-set.js';
import {mountTrialBasin} from './trial-basin.js';
import {mountShipwright,lightPaper} from './shipwright-quay.js';
import {mountLungLetter} from './lung-letter-set.js';
import {stitchRoom,stitchFoot} from './lung-letter.js';
import {lionCourt} from './lion-watch.js';
import {mountAuroraBloom} from './aurora-bloom-set.js';
import {mountDawnGarden,gardenPool} from './aurora-garden.js';
import {orchardTrellis} from './aurora-trellis.js';
import {orchardRoom} from './aurora-bloom.js';
import {orchardBed,mountOrchardBeds} from './orchard-growing-bank.js';
import {mountPetalWorkshop} from './petal-workbench-set.js';
import {mountPetalGarden} from './petal-garden.js';
import {dewWays} from './dew-walkways.js';
import {mountDewPavilion} from './dew-pavilion.js';
import {mountSightMill} from './sight-mill.js';
import {mountGlassTow} from './sight-mill-floor.js';
import {mountWhiteTrace} from './wash-landing.js';
import {washFork} from './wash-fork.js';
import {mountWashShelf} from './wash-terrace.js';
import {inkQuayRoad} from './ink-quay-lanes.js';
import {mountInkQuay} from './ink-quay.js';
import {dewCopyRoom} from './dew-copy.js';
import {mountDewCopy} from './dew-copy-set.js';
import {mayflyRoom,lampFoot} from './mayfly-plan.js';
import {mountMayfly} from './mayfly-set.js';
import {mountMayflyFerry,mountReedCauseway,ferryMouth} from './mayfly-ferry.js';
import {mountSpringPath,mountSpringScarp,springPanorama} from './spring-paths-set.js';
import {mountSpringFields,openFieldGate} from './spring-field-set.js';
import {fieldJoinSurface} from './spring-field-joins.js';
import {springSites,isSpringAtlasSite} from './spring-story.js';
import {rootReady,seedReturn,sunCopy} from './nursery-way.js';
import {mountSpringInkyard} from './spring-inkyard.js';
import {mountSpringWick} from './spring-wick-view.js';
import {mountSpringScroll,mountScrollLand} from './spring-scroll-land.js';
import {mountScrollSky} from './spring-scroll-sky.js';
import {mountScrollBoat} from './spring-scroll-boat.js';
import {mountScrollWake} from './spring-scroll-wake.js';
import {mountScrollFish} from './spring-scroll-fish-view.js';
import {mountScrollTern} from './spring-scroll-tern.js';
import {mountSpringNameEaves} from './spring-letterhouse.js';
import {inkMargin,beyondScroll,settleLetterLane} from './spring-ink-bridge.js';
import {dressScrollBridge} from './spring-scroll-bridge.js';
import {mountDawnSpan} from './spring-dawn-span.js';
import {airlockRoom} from './airlock-layout.js';
import {mountBellThreshold} from './bell-threshold-set.js';
import {mountCounterScale} from './counter-scale-sight.js';
import {scaleRoom,scaleFoot} from './counter-scale.js';
import {stoneAt,thresholdLive} from './bell-threshold.js';
import {banks,apron,shoreProps} from './banks.js';
import { puzzle,letter } from './passage.js';
import { bellPlan,stations,openingGate,finalKey,darkKey,projectionFloor } from './courts.js';

// A single static shadow-casting mesh per court. Tiling is clipped to the same
// convex survey used for movement; there is no second, approximate walk mesh.
const {sin,cos,min,max,PI,ceil,hypot}=Math;
const tau=2*PI;
const palettes=[
 ['XuanGate','XuanCliff','XuanStone','69837d','293f43','b4c4a2','da4d25','98ecce'],
 ['SilkStage','SilkGate','SilkLight','713c46','3b202f','ba7350','cd3042','ffb88b'],
 ['CobaltKiln','CobaltRack','CobaltJar','874a37','352c36','c4874b','6cadcf','ffc570'],
 ['FrostBoat','FrostPine','FrostLamp','82a9c3','304563','c1e2eb','cb4432','ccf9ff'],
 ['BronzeLock','BronzeMill','BronzeHub','476065','2a3b42','b08746','ec9b36','fae995'],
 ['GiltArc','GiltSpire','GiltLens','484866','232238','8870ae','e4aa51','e4c4ff'],
 ['DrownedTower','DrownedChime','DrownedCairn','3f606b','192d45','c48a44','2c9a83','ffe091'],
];
const margins=[
 ['XuanGate','XuanStone','PillarPost','92634a','4e3733','e1b071','bc4e34','f4d67b'],
 ['SilkGate','GiltSpire','PrismBeacon','23475a','202837','b6ab92','94b991','fee0a3'],
 ['CobaltRack','FrostPine','TeaCup','456c54','233635','c7bb72','7c9e45','ffcf8c'],
 ['FrostBoat','BronzeMill','TideGauge','214361','183741','89baca','bd8331','9afbd9'],
 ['SilkStage','SilkLight','GardenDrum','7b3438','381825','ce8331','ea6d36','ffe096'],
 ['GiltArc','FrostPine','DawnPot','674561','262839','d68a87','d1876e','ffe9c4'],
];
const sluice=['BronzeLock','BronzeMill','BronzeHub','365762','24343b','cdb88a','d59055','d9ead5'];
const eaves=['XuanGate','XuanStone','XuanCliff','536b66','323d42','a48969','b07a55','d0e3cb'];
// The festival's old palette is retained in Firetrail and HourDrum.
// On the one fighting mat, darken the cloth and draw the eye to the stage.
const yearWatch=['YearWatchStage85','SilkLight','YearWatchDrum85','473a48','302735','8b6760','aa6456','dbb080'];
const puppetHouse=['SilkStage','SilkLight','GardenDrum','170906','090305','39190a','503212','805220'];
const mayfly=['GiltArc','FrostPine','DawnPot','53686b','253c41','809382','877850','ccc69d'];
const kilnWorks=o=>['Biscuit','Flue','Vitrify'].includes(o.id);
const kilnClay=['CobaltKiln','CobaltRack','CobaltJar','765f4b','51453b','9d8767','a18d6d','b1a188'];
const measureStone=[null,null,null,'4d5456','242b31','76756a','b29363','e8cb95'];
const reedStone=['ReedFerry','XuanStone','TideGauge','50665a','273b40','6d7970','baa47f','dad6b7'];
const starStone=['GiltArc','XuanStone','GiltLens','494553','2d2b3a','7d7983','aa967e','d5c3ab'];
const scheme=o=>o.id===foldRoom?measureStone:o.id===huntRoom?reedStone:o.id===exchangeRoom?starStone:kilnWorks(o)?kilnClay:o.id===mayflyRoom?mayfly:o.id===lionCourt?yearWatch:o.id===lockCourt?sluice:o.id===paperHomeRoom?eaves:o.outer?margins[o.book]:palettes[o.book]||palettes[6];
const number=c=>typeof c==='string'?parseInt(c,16):c;
const mix=(a,b,n)=>[0,1].map(i=>a[i]+(b[i]-a[i])*n);
const local=(a,b,r)=>[a+r[0],b+r[1]];
const at=(rad,a,p=[0,0])=>[p[0]+rad*cos(a),p[1]+rad*sin(a)];
const rnd=seed=>()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
export {batch as deltaBatch};
function batch(){
  const position=[],normal=[],uv=[],color=[];
  function vert(pt,y,n,c,lit,t){
    position.push(pt[0],y,pt[1]);normal.push(...n);uv.push(lit?.36:.78,1-lit);
    const u=number(c);
    color.push(((u>>16)&255)*t/255,((u>>8)&255)*t/255,(u&255)*t/255,1);
  }
  const up=[0,1,0];
  function cap(points,y,c,lit=0,t=1){
    if(points.length<3)return;
    const reverse=(points[1][0]-points[0][0])*(points[2][1]-points[0][1])>
      (points[2][0]-points[0][0])*(points[1][1]-points[0][1]);
    for(let j=1;j<points.length-1;j++){
      vert(points[0],y,up,c,lit,t);vert(points[j+(+reverse)],y,up,c,lit,t);
      vert(points[j+1-(+reverse)],y,up,c,lit,t);
    }
  }
  function side(a,b,bottom,top,c,t=1,lit=0){
    const dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz);
    if(len<.001)return;
    const n=[dz/len,0,-dx/len];
    for(const [p,h] of [[a,bottom],[a,top],[b,top],[a,bottom],[b,top],[b,bottom]])
      vert(p,h,n,c,lit,t);
  }
  function line(a,b,w,y,c,lit=0){
    const dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz)||1,x=-dz*w/(2*len),z=dx*w/(2*len);
    cap([local(x,z,a),local(x,z,b),local(-x,-z,b),local(-x,-z,a)],y,c,lit);
  }
  function ring(p,r,w,y,c,k=48,lit=0,a0=0,a1=tau){
    for(let j=0;j<k;j++){
      const a=a0+(a1-a0)*j/k,b=a0+(a1-a0)*(j+1)/k;
      cap([at(r,a,p),at(r,b,p),at(r-w,b,p),at(r-w,a,p)],y,c,lit);
    }
  }
  function stone(p,r,h,c,lamp,dark,k=6){
    const v=Array.from({length:k},(_,j)=>at(r,tau*j/k,p));
    v.forEach((a,j)=>{
      const b=v[(j+1)%k];side(a,b,-1.81,h*.807,dark,.86+j%3*.086);
      side(a,b,h*.81,h,c,1,lamp?.363:0);
    });
    cap(v,h,c,lamp?.711:0);
  }
  function facet(points,c,up,lit=0,shade=1){
    const a=points[0];
    for(let i=1;i<points.length-1;i++){
      let b=points[i],d=points[i+1];
      const u=b.map((p,j)=>p-a[j]),v=d.map((p,j)=>p-a[j]);
      let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const len=hypot(...n);if(len<.00001)continue;
      if(up&&n[1]<0){[b,d]=[d,b];n=n.map(q=>-q);}
      n=n.map(q=>q/len);
      for(const [x,y,z] of [a,b,d])vert([x,z],y,n,c,lit,shade);
    }
  }
  return {cap,side,line,ring,stone,facet,bake(material){
    const geo=new T.BufferGeometry();
    for(const [key,items,stride] of [['position',position,3],['normal',normal,3],['uv',uv,2],['color',color,4]])
      geo.setAttribute(key,new T.BufferAttribute(new Float32Array(items),stride));
    return new T.Mesh(geo,material);
  }};
}
function clip(poly,axis,low,high){
  for(const edge of [low,high]){
    const out=[];
    for(let i=0;i<poly.length;i++){
      const p=poly[i],q=poly[(i+1)%poly.length];
      const A=edge===low?p[axis]>=edge:p[axis]<=edge,B=edge===low?q[axis]>=edge:q[axis]<=edge;
      if(A)out.push(p);
      if(A!==B)out.push(mix(p,q,(edge-p[axis])/(q[axis]-p[axis])));
    }
    poly=out;
  }
  return poly;
}
function court(o,mat,colors,axleRails=null){
  const [,,,floor,side,trim,gilt,lamp]=colors;
  const b=batch(),edge=o.edge,seed=rnd(379+o.book*71+o.slot*23);
  if(oldBanks.has(o.id)){
    // The plot owns the continuous floor. Retain only marks used by a
    // mechanism in this room, not a generic arena, compass or rim.
    layRookFloor(o,b);
    if(o.id==='Wick')paintWickRoster(b);
    if(o.id===counterEntry)ticketWorkingFloor(b);
    if(o.id===drumRoom)layHourDrum(b);
    if(teaRooms.includes(o.id)){
      if(o.id!==potsRoom)for(const [x,z,r] of o.props)teaFixture(b,o.id,x,z,r);
      if(axleRails)ashFlues(b);
    }
    return b.bake(mat);
  }
  const sheet=o.id==='Landscape',puppet=o.id==='Apron';
  const threshold=creeks[o.id].find(({path})=>path.slug===eclipseSill)?.path.observatory??
    creeks[o.id].find(({path})=>path.machine?.balcony)?.path.machine??
    creeks[o.id].find(({path})=>path.lantern?.unload)?.path.lantern;
  const thresholdTread=threshold?p=>quayGrade(threshold,o.x+p[0],o.y+p[1]).edge>.08:
   puppet||o.id==='Judges'?p=>inApron(o,p):null;
  b.cap(edge,-.035,side);
  edge.forEach((p,i)=>{
    const q=edge[(i+1)%edge.length],n=ceil(hypot(p[0]-q[0],p[1]-q[1])/2.39);
    for(let j=0;j<n;j++){
      const a=mix(p,q,j/n),v=mix(p,q,(j+1)/n);
      if(saddleRim(o,mix(a,v,.5)))continue;
      b.side(a,v,-2.4,-.327,side,.71+seed()*.41);
      b.side(a,v,-.327,-.156,trim,.746);
      b.side(a,v,-.156,0,floor,.91);
      if(!thresholdTread)b.line(a,v,.129,.014,trim,.08);
      else for(let k=0;k<7;k++){
        const x=mix(a,v,k/7),y=mix(a,v,(k+1)/7);
        if(![x,mix(x,y,.5),y].some(thresholdTread))b.line(x,y,.129,.014,trim,.08);
      }
      if(j===0&&o.id!==foldRoom&&!sheet&&!puppet&&!kilnWorks(o)){
        const u={x:o.x+p[0],y:o.y+p[1]};
        if(!creeks[o.id].some(({path})=>lineDist(u,...path.points.slice(0,2).map(([x,y])=>({x,y})))<path.width*.5+1))
          {const h=.34+seed()*.564;if(!thresholdTread?.(p))b.stone(p,.197,h,trim,true,side);}
      }
    }
  });
  const style=o.book,wash=o.id==='Washbank',gap=wash?.008:style===3?.018:.034,w=wash?4.53:style===1?1.127:style===5?3.257:2.277+.26*o.variant;
  const h=wash?3.87:style===1?4.43:style===4?2.298:1.378+.196*(o.variant%3);
  const xmax=max(...edge.map(([x])=>Math.abs(x))), ymax=max(...edge.map(([,y])=>Math.abs(y)));
  if(sheet){
    b.cap(edge,.0015,'aaa082');
    scrollHem(b);
  }
  else for(let row=-ceil(ymax/h);row<=ceil(ymax/h);row++){
    const y=(row-.5)*h,strip=clip(edge,1,y+gap*.5,y+h-gap*.5);
    if(!strip.length)continue;
    for(let col=-ceil(xmax/w);col<=ceil(xmax/w);col++){
      const x=(col+(row%2?0:-.5))*w;
      const tile=clip(strip,0,x+gap*.5,x+w-gap*.5);
      if(tile.length<3)continue;
      const t=.856+.125*seed()+.039*cos(row*.791+col*.516);
      // The widened kiln bays are paved continuations of the same working
      // floor. A broad charcoal sweep and cold rim, not individual blocks
      // or lit arrows, distinguish the working lane from the side returns.
      const coal=o.id==='Flue'&&Math.abs(x+w*.53+.91*cos(y*.168))>12.86;
      const sp={x:x+w*.5,y:y+h*.5};
      const sill=(o.id==='Album'&&sp.x>4.5||o.id==='Wings'&&sp.x< -5.2)&&Math.abs(sp.y-sp.x*.56)<2.58;
      const coldFringe=saddleBanks(o.id)&&(o.id==='Wither'?sp.x< -6.1:sp.x>6.5)&&Math.abs(sp.y-(o.id==='Wither'?-1.7:2.4))<4.15;
      const worn=puppet?apronPlank(sp.x,sp.y):kettleRim(o.id)?kettleStone(sp.x,sp.y):coldFringe?teaPassStone(o.x+sp.x,o.y+sp.y):sill?paperSilkStone(o.x+sp.x):o.id==='Washbank'?washStone(x+w*.5,y+h*.5):coal?(x<0?'62594c':'705b4a'):floor;
      b.cap(tile,.003*seed(),worn,puppet?.085:0,t);
      if(style===1&&!puppet&&tile.length===4&&seed()>.51)b.line(mix(tile[0],tile[1],.12),mix(tile[0],tile[1],.69),.024,.009,trim);
      if(style===2&&seed()>.645){
        const mid=mix(tile[0],tile[2],.453);
        b.line(tile[0],mid,.028,.009,trim,.17);b.line(mid,tile[1],.031,.011,trim,.21);
      }
    }
  }
  chapelStone(o,b);layRookFloor(o,b);
  if(puppet)apronAnswerBoard(b);
  if(o.id===counterEntry)ticketWorkingFloor(b);
  if(o.id==='Washbank')paintWashRunnels(b);
  if(kettleRim(o.id))kettleSettlingBed(b);
  // In the ferry court the open wet center and pale turn tiles, not a
  // borrowed astronomical diagram, establish the path divided by bank.
  if(o.id===drumRoom)layHourDrum(b);
  else if(!puppet&&o.id!==counterEntry&&o.id!==counterRoom&&o.id!=='Arcade'&&o.id!==foldRoom&&o.id!==huntRoom&&o.id!==exchangeRoom&&o.id!==mayflyRoom&&o.id!=='Washbank'&&!saddleBanks(o.id)&&!kettleRim(o.id)&&!sheet&&!kilnWorks(o)){
  const radius=o.boss?7.62:4.131, origin=[0,0];
  const n=style===1?12:style===4?8:style===3?6:style===5?10:8;
  b.ring(origin,radius,.091,.012,trim,style===4?8:64,.093);
  b.ring(origin,radius+.26,.025,.014,trim,style===4?8:64);
  b.ring(origin,1.671,.118,.014,trim,48,.058);
  b.ring(origin,1.433,.035,.016,gilt,48,.19);
  for(let i=0;i<n;i++){
    const a=tau*i/n+(o.variant%2)*.113-PI/2;
    const out=at(radius,a),inn=at(1.28,a);
    if(style===3||style===5||style===4)b.line(inn,out,.047,.016,trim);
    if(style===3)for(const j of [-1,1]){
      b.line(at(radius*.668,a),at(radius*.797,a+.137*j),.073,.019,lamp);
      b.line(at(radius*.799,a),at(radius*.913,a+.151*j),.022,.019,lamp);
    }
    if(style===4)b.ring(origin,radius+.154,.576,.019,trim,2,.043,a-.15,a+.15);
    if(style===1){
      b.cap([at(1.406,a),at(radius*.653,a-.146),at(radius,a),at(radius*.653,a+.146)],.016,'993d50');
      b.line(at(1.72,a),at(radius-.282,a),.033,.02,trim);
    }
    if(style===5){
      b.ring(at(radius*.811,a),.389,.072,.019,trim,12,.3);
      b.line(at(radius*.811,a),at(radius*.811,a+tau*3/n),.03,.019,trim);
    }
    if(style===0){
      const k=at(radius*.82,a),j=at(radius*.64,a+.087);
      b.cap([k,at(radius*.753,a+.084),j,at(radius*.728,a-.021)],.016,'45675e');
      b.ring(origin,radius-.472,.048,.017,'334c4e',11,.071,a+.029,a+.419);
    }
    b.cap([at(radius-.276,a),at(radius,a+.033),at(radius+.272,a),at(radius,a-.033)],.022,gilt,.28);
  }
  }
  for(const [x,y,r] of o.props){
    if(o.id==='Washbank'&&x<-14||o.id==='Wings'&&x===canvasBench[0]&&y===canvasBench[1])continue;
    if(puppet){b.ring([x,y],r+.061,.062,.03,'281209',24,.116);continue;}
    b.ring([x,y],r+.257,.083,.03,trim,24,.154);
    if(o.design){
      // The four notches show the real extent under the sculpture, even
      // when a tall rig hides its rear. Keep these out of hazard colors.
      for(let k=0;k<4;k++){
        const z=k*PI/2+.318;
        b.line(at(r+.258,z,[x,y]),at(r+.795,z,[x,y]),.043,.035,gilt,.182);
      }
    }
  }
  if(o.id===last){
    for(const k of stations){
      const c=[k.x-o.x,k.y-o.y],z=k.a;
      b.ring(c,1.121,.115,.041,trim,28,.15);
      b.ring(c,1.331,.039,.04,gilt,32,.182);
      b.ring(c,.521,.204,.039,'245970',32,.089);
      for(const side of [-1,1]){
        b.line(at(bellPlan.inner+.264,z+side*.076),at(14.31,z+side*.076),.079,.046,trim,.13);
        b.line(at(17.17,z+side*.083),at(18.073,z+side*.083),.076,.045,gilt,.085);
      }
      b.ring([0,0],bellPlan.inner,.118,.043,trim,8,.09,z-.334,z+.334);
      b.ring([0,0],bellPlan.inner-.287,.043,.04,gilt,8,.16,z-.313,z+.313);
    }
  }
  for(const {path} of creeks[o.id]){
    const p=path.points[0],end=path.points[1],a=Math.atan2(end[1]-p[1],end[0]-p[0]);
    const q=[p[0]-o.x,p[1]-o.y];
    for(const j of [-1,1])b.line(q,at(.647,a+PI+j*.678,q),.086,.026,lamp,.386);
  }
  orchardTrellis(o,b);
  if(o.id!==foldRoom&&o.id!==huntRoom&&o.id!==exchangeRoom&&!kilnWorks(o))apron(o,b,colors,thresholdTread,axleRails);
  return b.bake(mat);
}
function walkway(link,mat,colors,light,spring){
  if(spring&&(link.slug==='MayflyToPetals'||link.slug==='MayflyToDewfall'||link.slug==='DewfallToPetals'))
    return mountSpringPath(link,batch,light);
  if(link.slug==='TintToProps'||link.slug==='TintToJudges')return mountDyeRun(link,batch,light);
  const landing=link.end==='Wick'?mountWickStage:link.end==='Catch'?mountCatchLanding:null;
  const street=mountMarketStreet(link,batch,light,landing);
  if(street)return street;
  const silver=silverApproach(link,batch,light);
  if(silver)return silver;
  if(hingedSill(link))return springSill(link,batch,light);
  const ice=mountCairnSpur(link,batch,light);
  if(ice)return ice;
  if(link.slug==='CrustToFloat'||link.slug==='MoraineToFloat')return mountFloeRoad(link,batch,light);
  if(link.slug==='BiscuitToMoraine'||link.slug==='MoraineToSnowdrift')return mountSummitRoad(link,batch,light);
  if(link.slug==='FloatToWinder')return mountSpringSplice(link,batch,light);
  if(link.slug==='MayflyToPetals')return mountReedCauseway(link,batch,light);
  if(link.slug==='SoundingToWashbank')return mountWhiteTrace(link,batch,light);
  const dryPass=washFork(link,batch,light);if(dryPass)return dryPass;
  const paperPass=inkQuayRoad(link,batch,light);if(paperPass)return paperPass;
  const pressed=proofLanes(link,batch,light);if(pressed)return pressed;
  if(link.slug==='DustToSight')return mountGlassTow(link,batch,light);
  const sounding=reedLanding(link,batch,mat);
  if(sounding)return sounding;
  const [,,,floor,side,trim,gilt,lamp]=colors,b=batch(),seed=rnd(178);
  const beach=ferryMouth(link,batch,light);
  const outlet=quarryOutlet(link,batch,light,beach);
  if(outlet)return outlet;
  const lettering=dewWays(link,batch,light,beach,spring);
  if(lettering)return lettering;
  for(let i=1;i<link.points.length;i++){
    if(beach?.leg===i)continue;
    const p=link.points[i-1],q=link.points[i];
    const dx=q[0]-p[0],dy=q[1]-p[1],length=hypot(dx,dy);
    const at=(z,off)=>[p[0]+(dx*z-dy*off)/length,p[1]+(dy*z+dx*off)/length];
    const w=link.width*.5,n=ceil(length/.743);
    b.cap([at(-.23,-w),at(length+.23,-w),at(length+.23,w),at(-.23,w)],-.26,side);
    for(let j=0;j<n;j++){
      const u=j*length/n,v=(j+1)*length/n-.042;
      b.cap([at(u,-w),at(v,-w),at(v,w),at(u,w)],-.076,floor,0,.744+.272*seed());
      if(j%3===0)b.line(at(u+.062,-w+.211),at(u+.062,w-.211),.061,-.063,trim);
      if(link.slug==='UnlitConstellation'&&j>1&&(j%3===1||j===n-2)){
        const p=at((u+v)*.5,j%2?.417:-.417);
        const decal=(r,a)=>[p[0]+r*cos(a),p[1]+r*sin(a)];
        b.cap([decal(.22,0),decal(.181,PI*.5),decal(.25,PI),decal(.18,-PI*.5)],-.052,'8dbebf',.47);
      }
    }
    for(const k of [-1,1]){
      const a=at(0,w*k),c=at(length,w*k);
      b.side(k<0?a:c,k<0?c:a,-1.913,-.056,side);
      b.line(a,c,.123,-.054,trim);
      b.line(at(0,(w-.29)*k),at(length,(w-.29)*k),.047,-.053,gilt,.117);
      const num=ceil(length/3.931);
      for(let n=0;n<num;n++){
        const z=(n+.197)*length/num,pt=at(z,(w+.027)*k);
        if((i===1&&z<4.93)||(i===2&&length-z<4.93))continue;
        if(link.slug==='PendulaToFiretrail')continue;
        // The opening sheet already covers the first two pairs of jetsam.
        if(spring&&link.slug==='LandscapeToKiteYard'&&i===1&&z<13.1)continue;
        b.stone(pt,.176,.566+.147*(n%2),lamp,true,side);
      }
    }
  }
  layReceiptSill(b,link);
  const bed=b.bake(mat);
  if(beach)bed.add(beach.mesh);
  return bed;
}
function mountCourt(o,colors,parts,mat,spliceMat,light){
  const group=new T.Group(), ornaments=[], anim=[],lamps=[];
  group.position.set(o.x,0,o.y);
  const axleWay=crossings.AxleLanding;
  const axleRails=o.id===axleWay.end;
  const glass=mountGlasshouse(o,batch,mat,group,clip,creeks[o.id]);
  const slip=o.id===stitchRoom&&mountWhaleSlip(o,group,batch,light);
  if(o.id===rookRoom)group.add(layRookBastion(o,batch(),light,layRookFloor));
  else if(o.id!==heart&&!glass&&!slip&&o.id!==driftId&&o.id!==lockCourt&&o.id!==airlockRoom&&o.id!==mooringId)group.add(court(o,mat,colors,axleRails));
  const axleMouth=axleRails&&mountLockMouth(o,batch,light);
  if(axleMouth){
    axleMouth[0].name='AxleRimClosedRail';axleMouth[1].name='AxleRimOpenRail';
    axleMouth[1].visible=false;group.add(...axleMouth);
  }
  let sheet;
  if(o.boss&&!slip&&!oldBanks.has(o.id)&&o.id!==driftId&&!['Apron',lockCourt].includes(o.id)){
    const fine=batch();fine.cap(o.edge,.027,colors[3],0,.9);
    sheet=fine.bake(mat);sheet.visible=false;group.add(sheet);
  }
  const put=(id,x,z,size=1,yaw=0,h=0)=>{
    const asset=parts[id];
    if(!asset)throw Error('Missing set part '+id+' in '+o.id);
    const item=asset.clone(true);item.visible=true;
    item.position.set(x,h,z);item.rotation.y=yaw;item.scale.setScalar(size);
    group.add(item);item.traverse(q=>{
      if(q.isMesh)q.material=slip?slip.mat:mat;
      if(/(Doll[LR]|Tongue|Cog[0-3]|Ring[0-2]|Vane|Baton[LR]|Lid)$/.test(q.name))anim.push(q);
    });
    return item;
  };
  if(o.id===heart)return mountTideMarket(o,group,put,batch,light,mat);
  const prop=o.id==='Washbank'?'PaperDryer':o.id==='Album'?'FanPress':kilnWorks(o)?'KilnAshTrough100':colors[2],side=(o.slot+o.book)%2?1:-1;
  if(o.id===airlockRoom){
    lightPaper();
    const water=mountTrialBasin(o,group,batch,light),pull=mountAirlock(o,put,group,batch,light);
    return {group,lamps,draw(s,t,f){water(s,f);pull(s,f);}};
  }
  if(o.id===mooringId){
    const yard=mountShipwright(o,group,batch,light);
    const renderTrestle=mountTrestleRig(o,group,yard.wood,batch,crossings.DriftMooring);
    return {group,lamps,draw(s,t,f){
      const action=quayAction(s,roadAllowed(s,crossings.DriftMooring),f.reduced);
      renderTrestle(action);yard.draw(s,f,action);
    }};
  }
  const clockGate=mountClockBank(o,group,batch,mat);
  if(o.id===counterEntry)
    for(const q of ticketFurniture)put(q.asset,q.x,q.y,q.scale,q.yaw);
  if(o.id===counterRoom){
    put('NightTillParcels',ticketPoint.x,ticketPoint.y,.613,-.293);
  }
  const renderLedger=mountLedger(o,put,batch,group,mat),renderSplice=mountReelSplice(o,put,batch,spliceMat,group);
  const renderSaltRite=mountSaltRite(o,group,batch,mat),renderKiteYard=mountKiteYard(o,group,batch,mat);
  const renderRook=mountRookBastion(o,group,batch,light,mountRook(o,put));
  const renderWeight=mountWeightYard(o,group,put,batch,mat);
  const renderJury=mountJury(o,batch,mat,group,(x,y,r)=>put(prop,x,y,1.137*r,.317*side));
  const renderWashCord=mountWashCord(o,batch,group,mat,s=>roadAllowed(s,crossings.WingWashLane));
  const renderWinterControl=mountWinterControl(o,group,batch,mat),renderPots=mountPots(o,group,batch,mat);
  const spill=crossings[spillSlug],renderSpill=mountSpillMouth(o,group,batch,mat,spill,s=>roadAllowed(s,spill));
  const renderLockGear=mountLockGear(o,put,batch,mat,group);
  const renderLockDesk=mountLockDesk(o,put,batch,mat,group),renderLockCraft=mountLockCraft(o,put),drawLockWater=mountLockWater(o,group);
  const renderLockYard=mountLockYard(o,group,batch,light);
  const pairs=o.id===doubleId?
    [put('FanPress',-10.01,-.59,.61,.342),put('EchoShutter',10.28,-.19,.81,-.177)]:[];
  const renderPendula=mountPendulaRite(o,group,batch,light);
  const drawWarehouse=o.id==='ReelFoyer'&&mountWarehouse(o,group,batch,light);
  const renderDarkroom=mountDarkroomWitness(o,put),renderGlazeCourt=mountGlazeCourt(o,put,batch,group,spliceMat||mat),renderKilnTrace=mountKilnTrace(o,put),renderFlue=mountFlueFloor(o,put,batch,group,spliceMat||mat),renderWake=mountWake(o,put,mat,batch),renderPaper=mountPaperHome(o,put),renderFilm=mountFilmSlit(o,put),renderReelExit=mountReelExit(o,put),renderRehearsal=mountRehearsalFixture(o,put,batch,mat,group);
  let weir=null,docketPress=null,spyglass=null,paperScale=null,lungValve=null,mayflyLamps=null;
  const debt=o.id===debtReceipt.id?mountReceipt(batch,mat,debtReceipt.x-o.x,debtReceipt.y-o.y,debtReceipt.angle):null;
  if(debt)group.add(debt.group);
  const localGong=o.id===lionCourt?watchGongModel(batch,mat):null;
  if(localGong)group.add(localGong.group);
  const playDrums=localGong?setEnsemble(group,batch,mat):null;
  const shadeKeepers=[];
  const drawCompany=mountCompany(o,group,batch,light,lamps,shadeKeepers);
  const drawProps=mountPropHouse(o,group,batch,light);
  const docket=o.id==='Registry'?put('DocketReceipt',docketBench.x-o.x,docketBench.y-o.y,1.07,-.221,.027):null;
  for(const [x,y,r] of [paperHomeRoom,glassRoom,lockCourt].includes(o.id)||teaRooms.includes(o.id)?[]:o.props){
    if(drawCompany||drawProps||o.id===pendulaRoom)continue;
    if(o.id===rookRoom)continue;
    if(slip){
      if(x===stitchFoot[0]&&y===stitchFoot[1])lungValve=slip.valve;
      continue;
    }
    if(o.id===saltRiteRoom){mountSaltObstruction(group,batch,mat,x,y,r);continue;}
    if(putClayFixture(o,[x,y,r],batch,group,spliceMat||mat))continue;
    if(o.id==='Apron'){
      // A single low oil lamp behind each shadow player, never on a brake.
      if(y<0)lamps.push({x:o.x+x,y:o.y+y+.416,z:1.77,w:1.146});
      continue;
    }
    if(debt&&dist({x:o.x+x,y:o.y+y},debtReceipt)<.02)continue;
    if(localGong)continue; // three struck drums and one swinging gong
    if(o.id===swallowLetterRoom&&x===swallowLetterRack[0]&&y===swallowLetterRack[1])continue;
    if(o.id==='Shardgate'&&x===fittingProp[0]&&y===fittingProp[1])continue;
    if(o.id==='Wings'&&x===canvasBench[0]&&y===canvasBench[1])continue;
    if(o.id===juryRoom&&(r===.83||juryLights.some(([u,v])=>x===u&&y===v)))continue;
    if(o.id==='Washbank'&&x<-14){const vat=batch();washVat(vat,x,y);group.add(vat.bake(mat));continue;}
    const special=o.id==='Landscape'&&x<-9&&y<0;
    const solid=special?(weir=put('RiverPaperWeir',x,y,.619,-.53)):
      o.id==='Registry'&&Math.abs(x)<.02&&y<-7?(docketPress=put('DocketPrintingPress',x,y,1.16,-.159)):
      o.id==='Sight'&&x>0?(spyglass=put('SpyglassCrown',x,y,1.04,-.387)):
      o.id===scaleRoom&&dist({x:o.x+x,y:o.y+y},scaleFoot)<.015?(paperScale=put('CounterPaperScale',x,y,.492,.134,.015)):
      o.id===mayflyRoom&&x===lampFoot[0]&&y===lampFoot[1]?(mayflyLamps=put('MayflySixLamps91',x,y,1,-.55)):
      put(prop,x,y,1.137*r,.317*side);
    if(o.id===shadeRoom){const i=shadeLampPosts.findIndex(b=>b.pole[0]===x&&b.pole[1]===y);if(i>=0)shadeKeepers[i]=solid;}
    if(solid===mayflyLamps)lamps.push({x:o.x+x,y:o.y+y,z:1.02,w:.721});
    else if(solid!==paperScale&&o.id!==pendulaRoom&&!kilnWorks(o))lamps.push({x:o.x+x,y:o.y+y,z:o.id===lionCourt?1.224:1.696,
      w:o.id===lionCourt?.563:o.book===3||o.book===5?-1.773:1.311});
  }
  const renderSpyglass=mountSkySight(o,put,spyglass),renderIceHearth=mountIceHearth(o,put),renderThreshold=mountBellThreshold(o,put),renderScale=mountCounterScale(o,paperScale),renderShade=mountShadeLamps(o,put,shadeKeepers);
  const renderBaffles=mountWhaleBaffles(o,put),renderBloom=mountAuroraBloom(o,put),renderPetals=mountPetalWorkshop(o,put,group,batch,mat);
  const shore=banks[o.id];
  const shoreArt=slip||oldBanks.has(o.id)||o.id===lockCourt?[]:shoreProps(o);
  const orchardBeds=[];
  for(const q of kilnWorks(o)||[huntRoom,exchangeRoom].includes(o.id)?[]:shoreArt){
    if(o.id==='Apron'&&q.type==='LyricQuay')continue; // The rear stage owns this bay.
    const id=typeof q.type==='string'?q.type:colors[q.type];
    if(o.id===orchardRoom&&orchardBed(q)){
      orchardBeds.push(mountOrchardBeds(o,q,batch,mat,group));
      if(q.type!=='DawnBower')continue; // replace the unrelated standing orrery
    }
    put(id,q.x,q.y,q.scale,q.yaw,-.14);
    lamps.push({x:o.x+q.x-1.713*q.nx,y:o.y+q.y-1.713*q.ny,z:2.167,w:o.id===lionCourt?1.56:o.book===3?-2.33:1.994});
  }
  // A bare shelf is water or clear sky. Only an authored quay receives
  // buildings and lights. Never spawn a tower to fill an empty survey.
  // This former berth is now inside the lowered loading court. The skiff
  // here was only decoration, not a route or collision shape.
  const barge=!slip&&!oldBanks.has(o.id)&&!kilnWorks(o)&&o.id!==huntRoom&&o.id!==lockCourt&&o.id!=='Crystal'&&shore.boat&&put('ReedFerry',shore.boat.x,shore.boat.y,.863,shore.boat.yaw,-1.614);
  const skiff=o.id==='Landscape'&&put('ScrollKeel',4.23,6.41,.89,-.49,.051);
  const inkWitness=skiff?mountInkWitness(put,skiff):null;
  const gallery=[];
  const movieSets=[];
  let threshold,screen;
  if(o.id===last){
    const fence=batch();
    for(let i=0;i<64;i++){
      const q=at(bellPlan.inner,tau*i/64),r=at(bellPlan.inner,tau*(i+1)/64);
      fence.side(q,r,.064,.399,'e7a871',.35,.33);
    }
    threshold=fence.bake(mat);group.add(threshold);
    const curtains=batch();
    projectionFloor.forEach((a,i)=>{
      const b=projectionFloor[(i+1)%projectionFloor.length];
      curtains.side(a,b,.045,.577,'507c8b',.63,.137);
      curtains.line(a,b,.196,.051,'b6ecd9',.37);
    });
    screen=curtains.bake(mat);screen.visible=false;group.add(screen);
    for(const k of stations){
      const u=at(bellPlan.inner,k.a);
      gallery.push(put('EchoShutter',u[0],u[1],1,-k.a+PI/2));
      for(const v of [-.177,.177]){
        const p=at(bellPlan.inner,k.a+v);
        gallery.push(put('EchoPier',p[0],p[1],.725,k.a+v));
      }
    }
  }
  if(o.id==='LampCinema')for(let i=0;i<8;i++){
    const a=i*tau/8, xy=at(12.32,a);
    movieSets.push({mesh:put('EchoShutter',xy[0],xy[1],.84,PI*.5-a),a,height:0});
  }
  // A room centre is an address for an encounter. Keep a prop here only
  // when the script actually operates it.
  const focus=o.id===last?'DrownedCairn':
    o.id===rookRoom?colors[2]:null;
  const central=focus?put(focus,0,0,o.boss?1.132:.884,.171):null;
  const rookHubCog=o.id===rookRoom?central?.getObjectByName('BronzeHubCog3'):null;
  const c=letter(o.id),drawLungLetter=mountLungLetter(o,put,c,lungValve),drawDewCopy=mountDewCopy(o,put,c);
  const renderMayfly=mountMayfly(o,put,creeks[o.id],c,mayflyLamps);
  const swallowLetter=mountSwallowLetter(o,c,batch,mat,group);
  const drawClappers=mountClappers(o,c,group,batch,light);
  if(c&&!drawClappers&&o.id!==stitchRoom&&o.id!==dewCopyRoom&&o.id!==mayflyRoom&&o.id!==swallowLetterRoom){
    const note=o.id==='Posthouse'?posthouseLetter(group,batch,mat,c.x-o.x,c.y-o.y):
      put('XuanStone',c.x-o.x,c.y-o.y,.427,-.416);
    ornaments.push({part:note,type:'note'});
  }
  const renderApronPleats=mountApronPleats(o,group,batch,mat);
  const clearMoon=o.id==='Apron'&&bathSightline(group,light);
  return {group,lamps,gong:localGong?.inspect,swallowLetter:swallowLetter.inspect,draw(s,t,frame){
    if(glass)glass(s,t,frame);
    if(drawClappers)drawClappers(s,frame,lamps);
    if(slip)slip.draw(s,t,frame);
    if(drawCompany)drawCompany(s,t,frame);
    if(drawProps)drawProps(s,frame);
    if(drawWarehouse)drawWarehouse(s,frame);
    if(clearMoon)clearMoon(s);
    if(axleMouth){
      const open=roadAllowed(s,axleWay);
      axleMouth[0].visible=!open;axleMouth[1].visible=open;
    }
    renderApronPleats(s,frame);orchardBeds.forEach(draw=>draw(s));
    renderPendula(s,frame);renderFlue(s,frame);renderKilnTrace(s,frame);renderGlazeCourt(s,t,frame);renderDarkroom(s,frame);renderWake(s,t,frame);renderPaper(s,t,frame);renderFilm(s,frame);renderShade(s,frame);renderReelExit(s,frame);renderSplice(s,frame);renderRehearsal(s,frame);renderLockDesk(s,frame);renderLockCraft(s);drawLockWater(s,frame);renderSpyglass(s);renderIceHearth(s,frame);renderBaffles(s,frame);renderPots(s,frame);renderSpill(s);drawLungLetter(s,t,frame);renderThreshold(s,frame);renderScale(s);
    if(docket){
      docket.visible=!!s.tide.chronicle?.modern&&finished(s,'Registry')&&!(s.id==='Registry'&&s.fight);
      const sheet=docket.getObjectByName('DocketProofPaper');
      if(sheet)sheet.visible=docketChoice(s)!=='return';
    }
    if(docketPress){
      const z=s.id==='Registry'&&s.fight?.strokes?.find(z=>z.docketGap!=null&&z.t>=(z.veiled||0)&&z.t<z.wind+.173);
      const block=docketPress.getObjectByName('DocketMovingSeal'), lever=docketPress.getObjectByName('DocketPointer');
      const p=z?clamp(z.t/z.wind):0;
      if(block)block.position.y=.898-.47*p;
      if(lever)lever.rotation.z=.348*p;
    }
    if(weir){
      const f=frame.paperMotion;
      for(let i=0;i<3;i++){
        const sheet=weir.getObjectByName('WeirSheet'+i);
        if(sheet)sheet.rotation.x=f ? .39*f.pleat*(i-1) : .072*sin(t*.913+i*.61);
      }
    }
    renderBloom(s,frame);renderPetals(s,frame);drawDewCopy(s,frame);renderMayfly(s,t,frame);
    const here=s.id===o.id,combat=here&&!!s.fight;
    clockGate(s);
    renderLockGear(combat?s.fight.lockWatch?.scene:null,here?frame.lockShift:null);
    renderLockYard(s,frame);
    for(const [i,part] of pairs.entries()){
      const pair=combat?s.fight.pair:null;
      part.position.y=pair?.scene&&!(i?pair.scene.light:pair.scene.ink)?.275:0;
      part.rotation.y=(i?-.177:.342)+(pair?.scene?.style?(i?.092:-.081):0);
    }
    if(barge){
      const tide=t*.667+o.variant;
      barge.position.x=shore.boat.x+cos(shore.boat.yaw)*.478*sin(tide);
      barge.position.z=shore.boat.y-sin(shore.boat.yaw)*.478*sin(tide);
      barge.position.y=-1.545+.087*sin(t*1.641+o.x);
      barge.rotation.y=shore.boat.yaw+.048*sin(tide*.84);
      barge.rotation.x=.053*sin(tide*1.361);barge.rotation.z=.026*cos(tide*1.71);
    }
    if(skiff){
      const intro=here&&s.cut?.name==='inkPrologue',f=intro?clamp((s.cut.elapsed-1.4)/2.3):1;
      skiff.visible=!!(intro||s.tide.arc.inkFerry);
      const cut=intro&&frame.paperMotion;
      inkWitness(cut,!!s.tide.arc.inkFerry);
      skiff.position.x=cut?-2.551+6.781*cut.boat:intro?-1.36+3.38*f:4.23;
      skiff.position.z=cut?-1.06+7.47*cut.boat:intro?-1.34+2.76*f:6.41;
      skiff.rotation.y=cut?-.833+.16*sin(PI*cut.boat):-.49;
      if(cut)skiff.scale.setScalar(1.108);else skiff.scale.setScalar(.89);
      skiff.position.y=.051+.076*(intro?sin((cut?cut.boat:f)*PI):.17*sin(t*1.571));
    }
    for(let i=0;i<movieSets.length;i++){
      const q=movieSets[i],take=combat&&s.fight.cutReel;
      q.mesh.visible=!take||take.frame!==i;
      q.mesh.position.y=take&&((take.frame+1)&7)===i?.12:q.height;
      q.mesh.rotation.y=PI*.5-q.a+(take&&(take.frame&1)?.065:0);
    }
    if(sheet)sheet.visible=combat;
    renderLedger(s,frame);renderSaltRite(s);renderKiteYard(s);renderWinterControl(s);renderJury(s,frame);renderWashCord(s);renderWeight(s);renderRook(s,frame.reduced);
    if(threshold){
      const lock=combat&&s.fight.key===finalKey&&!openingGate(s);
      threshold.visible=lock;
      screen.visible=!!(combat&&s.fight.key===darkKey);
      const lift=lock?0:clamp((s.fight?.timer-(s.fight?.courtRaised??-3))/1.189);
      for(const q of gallery){
        q.visible=!!(lock||(combat&&s.fight.key===finalKey&&lift<1));
        q.position.y=-2.718*(lift*lift*(3-2*lift));
      }
    }
    if(central)central.visible=o.id!==paperHomeRoom&&!combat&&!frame.juryTheatre&&(!o.quiet||finished(s,o.id));
    if(debt)debt.draw(s,t);
    if(localGong){
      localGong.draw(s,frame.reduced);
      playDrums(s,frame.reduced);
    }
    swallowLetter.draw(s,frame);
    if(central?.visible){
      if(o.id===rookRoom)settleRookHub(s,central,rookHubCog,t,!!frame.reduced);
      else central.rotation.y=.231*sin(t*.76);
    }
    for(const {part} of ornaments)part.visible=!combat&&finished(s,o.id)&&!s.tide.arc.readings.includes(o.id);
    for(const q of anim){
      if(q===rookHubCog)continue;
      if(q.name.includes('Doll'))q.rotation.z=.26*sin(t*2.311+(q.name.endsWith('L')?0:PI));
      else if(q.name.endsWith('Vane'))q.rotation.y=.798*sin(t*1.246)+t*.541;
      else if(q.name.endsWith('Lid'))q.rotation.z=.075*Math.pow(Math.max(0,sin(t*3.726)),2);
      else if(q.name.includes('Baton'))q.rotation.x=.264+.328*sin(t*3.464+(q.name.endsWith('R')?PI:0));
      else if(q.name.endsWith('Tongue'))q.rotation.z=.164*sin(t*.983);
      else if(q.name.includes('Ring'))q.rotation.y=t*(.126+Number(q.name.slice(-1))*.123);
      else if(q.name.endsWith('Cog3'))q.rotation.y=t*.568;
      else q.rotation.z=t*(q.name.endsWith('Cog0')?.366:-.892);
    }
  }};
}
export function mountDelta(scene,kit,light,stage,tern=null){
  const mat=light.material();
  stage.actorBatch=batch;
  stage.parts[foldBoss]=rulekeeperKit(T,batch,mat);
  stage.parts[huntBoss]=reedActor(T,batch,mat);
  stage.parts[exchangeBoss]=surveyor(T,batch,mat);
  const replaced=new Set();
  kit.traverse(o=>{
    if(o.name)stage.parts[o.name]=o;
    if(o.isMesh){replaced.add(o.material);o.material=mat;}
  });
  for(const m of replaced)m.dispose();
  const fittings=fitCrossing(scene,stage.parts,mat),landing=mountLanding(scene,stage.parts),pier=mountPierWatch(scene,stage.parts),dawn=mountDawnMarket(scene,stage.parts);
  // Own the old north facade's exact route/cutaway anchor. Its original mesh
  // remains in the upper kit for older versions, but is never layered here.
  const {FallsFront,FallsBuildings,FallsRavine58}=stage.parts;
  FallsBuildings.visible=false;
  FallsFront.add(FallsRavine58.clone(true));
  const mail=mountBackwash(scene,stage.parts),east=mountEastDyke(scene,stage.parts),renderFirstFork=firstForkSet(scene,stage.parts);
  const echo=mountPipeEcho(scene,stage.parts),showGroveSnag=mountGroveSnag(scene,stage.parts,batch,light);
  const drawUpper=mountUpperProcession(scene,light,batch,stage.parts);
  const drawOil=mountUpperYard(scene,batch,light);
  const drawTerrain=mountTerrain(scene,batch,light);
  const drawForecourts=mountTownForecourts(scene,light,batch),drawGoods=mountGoods(scene,light,batch),drawWharf=mountWharf(scene,stage.parts,light,batch),drawTown=mountTown(scene,light,batch),seeTown=mountTownClearance(stage.parts,light);
  const drawInspection=mountInspection(scene,light,batch,stage.parts);
  stage.pipeScene=echo.inspect;
  const root=new T.Group(),built=new Map(),previous=stage.draw;
  // The painting has its own origin and a bounded set of resident surfaces.
  // Build only on the first crossing. The quay never shares its render root.
  const heron=tern?mountScrollTern(tern,scene,light):null;
  let painting;
  function mountPainting(){
    if(!painting){
      const group=new T.Group();
      group.name='WhiteRiver';scene.add(group);
      const ctx={group,batch,light},sky=mountScrollSky(ctx),land=mountScrollLand(ctx);
      painting={group,land,draw:[sky,land,mountScrollBoat(ctx),mountScrollWake(ctx),mountScrollFish(ctx)]};
    }
    return painting;
  }
  stage.scrollTiles=q=>mountPainting().land.prepare(q);
  function drawPainting(s,f){
    heron?.(s,f);
    if(!f.scroll){if(painting)painting.group.visible=false;return;}
    mountPainting();
    painting.group.visible=true;
    painting.group.position.set(f.scroll.ox,0,f.scroll.oz);
    for(const draw of painting.draw)draw(s,s.now,f);
  }
  const inkFlow=mountInkFlow(root,batch,light);
  const drawVale=mountMorningVale({root,batch,light,parts:stage.parts});
  const drawFields=mountSpringFields(root,batch,light);
  const drawGardenFx=mountGardenVfx({root,batch,light,parts:stage.parts});
  const pool=gardenPool(islands[orchardRoom]);
  if(light.springWater)pool.spring=light.springWater;
  root.visible=false;scene.add(root);
  const drawMill=mountMillYard(root,batch,light);
  const drawTheaterYard=mountTheaterYard(root,batch,light);
  const drawPulp=mountPulpYard(root,batch,light);
  const drawPorcelain=mountPorcelainYard(root,batch,light);
  const drawTea=mountTeaYard(root,batch,light);
  const drawEgret=mountEgret(root,light);
  const drawMarket=mountMarket(root,batch,light);
  const gillwheel=mountGillWheel(root,batch,light);stage.gillScene=gillwheel.inspect;
  stage.swallowLetter=()=>{const o=built.get(swallowLetterRoom);return o?.group.visible?o.swallowLetter?.()||null:null;};
  stage.watchGong=()=>{const o=built.get(lionCourt);return o?.group.visible?o.gong?.()||null:null;};
  // Descriptor-only until a surveyed, reachable bridge enters the existing
  // view envelope. Do not bake the whole lower town during the first descent.
  // Keep already visited meshes for an immediate turn back with no re-bake.
  const paths=Object.values(crossings).map(way=>{
    const a=islands[way.street],b=islands[way.end];
    return {way,a,b,x:(a.x+b.x)/2,z:(a.y+b.y)/2,v:null,render:null};
  });
  const [exitX,exitZ]=crossings.DewfallToRegistry.points[0];
  let bridgeCount=0,visibleBridges=0;
  stage.locality=()=>({bridgeCount,visibleBridges,bridgeTotal:paths.length,courtCount:built.size});
  stage.juryLamps=()=>built.get(juryRoom)?.group.children.filter(o=>o.name==='JuryHood209').map(o=>o.userData.juryLamp)||[];
  stage.answerScene=()=>built.get(last)?.group.getObjectByName("AnswerAssembly157")?.userData.answer||null;
  stage.kilnScene=()=>paths.filter(q=>q.way.kiln&&q.v?.visible)
    .map(q=>({id:q.way.slug,...q.v.userData.receipt}));
  stage.petalScene=()=>{
    const group=built.get('Petals')?.group;
    if(!group)return null;
    const angles=group.children.filter(q=>q.name==='PetalFrame88')
      .map(q=>q.getObjectByName('PetalTurnLeaf88')?.rotation.z);
    const dew=group.children.filter(q=>q.name.startsWith('PetalDew208_')&&q.visible)
      .map(q=>({name:q.name,position:q.position.toArray()}));
    return {angles,dew,seed:!!group.getObjectByName('PetalCollectorSeed88')?.visible};
  };
  stage.dewCopyScene=()=>{
    const g=built.get(dewCopyRoom)?.group;
    if(!g)return null;
    const leaf=g.getObjectByName('DewReturningLeaf89'),word=g.getObjectByName('DewReturnInk89'),guide=g.getObjectByName('DewCopyGuide89');
    return {desk:!!g.getObjectByName('DewCopyDesk89')?.visible,angle:leaf?.rotation.x,word:!!word?.visible,
      guide:guide?.position.toArray()};
  };
  stage.mayflyScene=()=>{
    const g=built.get(mayflyRoom)?.group;if(!g)return null;
    const lamps=Array.from({length:6},(_,i)=>g.getObjectByName('MayflyWick91_'+i));
    const points=['MayflyNetRack91','MayflyPetalSill91','MayflyPaperSill91','MayflyLampSlip91'];
    return {parts:Object.fromEntries(points.map(k=>[k,g.getObjectByName(k)?.position.toArray()])),
      lamps:lamps.map(x=>x?.rotation.z)};
  };
  const build=(id,spring)=>{
    const o=islands[id];
    if(spring&&id===paperHomeRoom){
      const obj=mountSpringNameEaves({o,batch,light,creeks:creeks[id]});
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id==='Arcade'){
      const obj=mountRiverTable(o,batch,light);
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id===orreryRoom){
      const obj=mountSkyKeel(o,batch,light,letter(id));
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id==='Umbra'){
      const obj=mountMoonPool(o,batch,light,letter(id));
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id==='Dust'){const obj=mountFallenBeach(o,batch,light,letter(id));built.set(id,obj);root.add(obj.group);return obj;}
    if(id==='Catch'||id==='Winder'){
      const obj=mountCatchHouse(o,batch,light,letter(id));
      built.set(id,obj);root.add(obj.group);return obj;
    }
    if(id==='Moonpool'){
      const obj=mountSilverBasin(o,batch,light,letter(id));
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id==='Sight'){
      const obj=mountSightMill(o,batch,light,stage.parts,letter(id));
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id==='Washbank'){
      const obj=mountWashShelf(o,batch,light,letter(id));
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id==='Blotter'||id==='Album'){
      const obj=mountInkQuay(o,batch,light,letter(id));
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id==='Proof'){
      const obj=mountProof(o,batch,light,stage.parts);
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id==='Petals'){
      const obj=mountPetalGarden(o,batch,light,stage.parts);
      if(spring)fieldJoinSurface(obj.group.getObjectByName('WetClayFloor').material,id);
      if(spring)for(const name of ['MorningTerraces','GloryVines'])
        openFieldGate(obj.group.getObjectByName(name),o.x,o.y);
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id===mayflyRoom){
      const obj=mountMayflyFerry(o,batch,light,stage.parts,creeks[id],letter(id));
      if(spring)fieldJoinSurface(obj.group.getObjectByName('RushLanding').material,id);
      if(spring)openFieldGate(obj.group.getObjectByName('ReedEggs'),o.x,o.y);
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id===orchardRoom){
      const obj=mountDawnGarden(o,batch,light,stage.parts,letter(id),pool);
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id===dewCopyRoom){
      const obj=mountDewPavilion(o,batch,light,stage.parts,letter(id),spring);
      if(spring)fieldJoinSurface(obj.group.getObjectByName('WritingSlate').material,id);
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id==='Moraine'){const obj=mountMoraine(o,batch,light,letter(id));built.set(id,obj);root.add(obj.group);return obj;}
    if(id==='Float'){const obj=mountFloe(o,batch,light,letter(id));built.set(id,obj);root.add(obj.group);return obj;}
    if(id==='Muzzle'){
      const obj=mountWolfCairn(o,batch,light,letter(id));
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id===driftId){
      const obj=mountDrift(o,batch,light,[crossings.DriftMooring,crossings.RoofLanding,crossings.AxleLanding],roadAllowed);
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id==='Crystal'){
      const obj=mountSnowChapel(o,batch,light,stage.parts,letter(id));
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id==='Keelbone'){
      const obj=mountKeelStrand(o,batch,light,letter(id));
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id===gillRoom){
      const obj=mountGillHouse(o,batch,light,letter(id),gillwheel.inspect);
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id===reedRoom){
      const obj=mountReedHall(o,batch,light,letter(id));
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id===huntRoom||id===exchangeRoom){
      const obj=id===huntRoom?mountWeir(o,batch,light):mountSummit(o,batch,light);
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    if(id===foldRoom){
      const gallery=mountRuleHall(T,batch,mat);
      gallery.group.position.set(o.x,0,o.y);
      gallery.group.add(court(o,mat,scheme(o)));
      const obj={group:gallery.group,draw:gallery.draw,lamps:[]};
      built.set(id,obj);root.add(obj.group);
      return obj;
    }
    // The theatre's printed floor otherwise stains paper laid low on its deck.
    // Keep this private material's cutout out of the global floor overlay.
    const spliceMat=['LampCinema','Silt','Spin','Biscuit','Flue','Shardgate','Vitrify'].includes(id)?light.material():null;
    if(spliceMat)spliceMat.uniforms.printGain={value:0};
    // The old paper print projects masks and footlights through the
    // working ropes. Keep the shared scene lighting and real cast shadows.
    const puppet=id==='Apron',watch=id===drumRoom||id===lionCourt;
    const tea=teaRooms.includes(id),surface=puppet||id===glassRoom||watch||tea||id===lockCourt?light.material():mat;
    if(tea)teaCoat(surface);
    if(watch||id===lockCourt)surface.uniforms.printGain={value:0};
    if(id===glassRoom){
      surface.uniforms.printGain={value:0};
      surface.uniforms.bakedClay={value:.311};
      surface.uniforms.quay={value:.425};
    }
    if(puppet){
      surface.uniforms.printGain={value:0};
      surface.uniforms.bakedClay={value:.28};
      surface.uniforms.quay={value:.53};
    }
    const finish=spring&&id==='Landscape'?inkMargin(light.material()):surface;
    const obj=mountCourt(o,puppet?puppetHouse:scheme(o),stage.parts,finish,spliceMat,light);
    if(id==='Registry')mountSpringInkyard({o,court:obj,batch,light});
    if(id==='Wick')mountSpringWick({court:obj,batch,light});
    if(id==='Landscape')mountSpringScroll({o,court:obj,batch,light});
    built.set(id,obj);root.add(obj.group);
    return obj;
  };
  stage.draw=(s,t,f)=>{
    const original=previous(s,t,f);
    fittings(s,t);
    landing(s,t,f,original);pier(s,t,f,original);dawn(s,t,f,original);mail(s,t,f,original);drawInspection(s,f);east(s,t,f,original);renderFirstFork(s,t,f);echo.draw(s,f);showGroveSnag(s,f);drawWharf(s,t,f,original);drawTown(s,t,f,original);seeTown(s);drawGoods(s,t,f,original);drawForecourts(s,t,f);
    drawUpper(s,t,f,original);
    drawOil(s,t,f,original);
    drawPainting(s,f);
    root.visible=!f.scroll&&!!islands[s.id]&&s.run&&f.mode!=='title'&&!f.wardrobe;
    drawTerrain(s,f,root.visible,root.visible&&measuring(s.fight));
    stage.keel?.(s,t,f,original,batch);
    drawRopewalk(scene,stage.parts,light,batch,s,f,original);
    visibleBridges=0;
    gillwheel.draw(s,t,f);
    if(f.scroll)return [];
    if(!root.visible)return original;
    drawEgret(f);
    const {x,z,w,depth}=f.center,kilnLamps=[],folded=measuring(s.fight);
    inkFlow(s,t,f,folded);
    pool.update(s,f);
    drawVale(s,t,f);
    drawFields(s,f);
    drawGardenFx(s,t,f);
    const spring=s.spring===true&&!f.frontGarden;
    const panorama=spring&&f.vista>0&&!folded?springPanorama(f):null;
    // The split inkstone overhangs its own island by 23 m. From the
    // shallow bath this unrelated quarry used to rise behind the vats.
    // None of its spans connects to a garden landing.
    const inGarden=spring&&springSites.includes(s.id);
    // The east bridge already carries feet before a first win. Reveal both
    // ends as we reach the slate, even if the tracker still says Dewfall.
    // Distant atlas pages use discovery, never this camera-distance test.
    const approaching=spring&&(inGarden||s.id==='Registry');
    const paper=approaching?crossWays(s)&(paperGates.reaching|paperGates.returning|paperGates.keeping):0;
    const atSill=inGarden&&hypot(Math.min(0,s.p.x-exitX),s.p.y-exitZ)<=12.8;
    const hideDocket=inGarden&&!atSill&&!rootReady(s)&&!paper&&s.pin!=='Registry';
    const hidePaper=approaching&&!paper&&s.pin!==paperHomeRoom;
    const hideScroll=spring&&(inGarden||beyondScroll(s));
    for(const q of paths){
      if(oldDecks.has(q.way.slug))continue;
      const near=Math.abs(q.x-x)<w*.5+25&&Math.abs(q.z-z)<depth+25;
      const outlying=hideScroll&&(q.way.street==='Landscape'||q.way.end==='Landscape')||
        inGarden&&(q.way.street==='Blotter'||q.way.end==='Blotter'||
        hideDocket&&(q.way.street==='Registry'||q.way.end==='Registry'));
      const visible=!folded&&(f.atlas?isSpringAtlasSite(s,q.way.street)&&isSpringAtlasSite(s,q.way.end):
        !outlying&&(panorama?panorama.road(q.way,near):near))&&roadAllowed(s,q.way);
      if(!visible){if(q.v)q.v.visible=false;continue;}
      if(!q.v){
        const {a,b,way}=q;
        const nursery=spring&&way.slug===sunCopy?mountDawnSpan:mountNursery;
        const scroll=spring&&way.slug==='RegistryToLandscape';
        q.v=way.slug==='DriftMooring'?nightPainter(way,batch,light):chapelTrack(way)?mountChapelTrack(way,batch,light):lockApproach(way)?mountLockApproach(way,batch,light):way.slug===spillSlug?mountTeaCut(way,batch,light):way.lung?mountLung(way,batch,light,islands[way.end]):way.clock?mountClockBackchannel(way,batch,light):way.supply?mountTeaKiln(way,batch,light):way.reed?mountHeadgate(way,batch,light):way.measure?mountCounterReturn(way,batch,light):way.lantern?mountLanternArcade(way,batch,light):way.silver?mountSilverReturn(way,batch,light):way.nursery?nursery(way,batch,light,pool):way.observatory?mountObservatory(way,batch,light,stage.parts,mat):way.machine?mountMachineWay(way,batch,light):way.kiln?mountKilnWay(way,batch,light,stage.parts):way.ink?mountInkWaterway(way,batch,light,scroll?dressScrollBridge:null):way.silk?mountBackstageWay(way,batch,light):way.winter?mountWinterWay(way,batch,light):
          way.bank?mountOuterBank(way,batch,light):way.slug==='KeelboneToGills'?gillLanding(way,batch,light):
          glassLanding(way,batch,light)||walkway(way,mat,scheme(a.outer||!b.outer&&a.book>=0?a:b),light,spring);
        q.render=way.lung||way.clock?(()=>[]):way.supply?(q.v.userData.drawTea||(()=>[])):way.reed?q.v.userData.drawReedBank:way.measure?q.v.userData.drawMeasure:way.lantern?q.v.userData.drawLantern:way.silver?q.v.userData.drawSilver:way.nursery?(q.v.userData.drawNursery||(()=>[])):way.observatory?q.v.userData.drawObservatory:way.machine?q.v.userData.drawMachine:way.kiln?q.v.userData.drawKiln:way.ink?q.v.userData.drawInk:way.silk?q.v.userData.drawBackstage:way.winter?q.v.userData.drawWinter:mountSkyBridge(way,q.v,stage.parts,mat);
        if(['WitherToSnowdrift','ShardgateToTeaBarges','VitrifyToTeaBarges'].includes(way.slug)){
          teaApproach(q.v,way.slug==='WitherToSnowdrift');
        }
        if(scroll)inkMargin(q.v.children[0].material,true);
        if(spring&&way.slug===seedReturn)settleLetterLane(q.v,way,batch);
        if(way.slug==='PetalsToAurora'&&spring)
          q.v.add(mountSpringScarp(batch,light));
        root.add(q.v);
        bridgeCount++;
      }
      visibleBridges++;
      q.v.visible=true;
      const lights=q.render(s,f);
      if(lights?.length&&(q.way.kiln||q.way.observatory||q.way.lantern?.unload||
        q.way.machine?.kind==='reedGallery'||q.way.ink||q.way.silk))kilnLamps.push(...lights);
    }
    const lamps=[...kilnLamps,...drawMill(s,t,f),...drawMarket(s,t,f),...drawTheaterYard(s,f),...drawPulp(s,f),...drawPorcelain(s,t,f),...drawTea(s,t,f)];
    for(const id of names){
      const o=islands[id],near=id==='Registry'&&atSill||
        Math.abs(o.x-x)<w*.5+(id==='ReelFoyer'?33:21)&&Math.abs(o.y-z)<depth+23;
      // Several distant rooms carry tall scenery across the field.
      // The old southbound bridge retains Mayfly's room id right
      // up to the landing. Reveal its destination while still on the bridge.
      const outside=id==='Registry'&&hideDocket||id===paperHomeRoom&&hidePaper||id==='Landscape'&&hideScroll||
        inGarden&&(id==='Blotter'||id==='Moonpool'||id===exchangeRoom||id==='Arcade'&&(s.p.y< -78||s.p.x>243));
      const visible=f.atlas?isSpringAtlasSite(s,id):!outside&&(!folded||id===foldRoom)&&(panorama?panorama.shore(o,near):near);
      if(!visible){const q=built.get(id);if(q)q.group.visible=false;continue;}
      const q=built.get(id)||build(id,spring);
      q.group.visible=true;q.draw(s,t,f);
      lamps.push(...q.lamps);
    }
    const star=s.id===orreryRoom&&s.fight?.strokes?.find(z=>z.orreryPort!=null&&!z.cut&&!z.hit);
    if(star){const [x,y]=mooringPoints[star.orreryPort];lamps.unshift({x:areas[s.id].x+x,y:areas[s.id].y+y,z:.29,w:.81});}
    const furnace=s.id==='Flue'?s.fight?.furnace:null;
    if(furnace?.mouth!=null)lamps.unshift({...furnace,z:.39,w:1.12});
    if(f.flueAct)lamps.unshift({...f.flueAct.mouth,z:.52,w:1.02+.71*f.flueAct.heat});
    if(s.cut?.name==='kilnJoin')lamps.unshift({...kilnPlaces.bench,z:2.87,w:.957});
    if(s.id==='Flue'&&!s.fight&&finished(s,'Flue')&&!kilnTrace(s))
       lamps.unshift({...kilnPlaces.grate,z:.376,w:.626});
    if(!s.fight){
      const o=islands[s.id];
      if(o.id===heart||o.id===last||o.id===rookRoom)
       lamps.push({x:o.x,y:o.y,z:1.76,w:1.14+.167*sin(t*2)});
      const paperLight=paperEavesGlow(s);if(paperLight)lamps.unshift(paperLight);
      if(s.id===heart&&underLedger(s)){
        const m=basinWitness(s);
        lamps.push({x:basinNote.x,y:basinNote.y,z:.553,w:.64});
        if(m)lamps.push({...m.pos,z:1.05,w:s.cut?.name==='bowlDown'?.96:.693});
      }
      if(thresholdLive(s))lamps.push({x:stoneAt.x+.316,y:stoneAt.y+.18,z:.75,w:1.09});
      if(s.id===paperHomeRoom){
        lamps.unshift({x:o.x+paperRack.x+.114,y:o.y+paperRack.y-.054,z:1.61,w:1.47});
        lamps.push({x:o.x-.603,y:o.y-4.37,z:2.03,w:1.18});
      }
      const wake=wakeMode(s);
      if(s.id===heart&&wake==='home')lamps.unshift({x:wakeHome.x+.44,y:wakeHome.y+.332,z:1.481,w:1.95});
      if(s.id===last&&(wake==='remember'||wake==='answer'))lamps.unshift({x:wakeDesk.x-.31,y:wakeDesk.y-.481,z:1.89,w:1.459});
      if(s.id===last&&f.wake?.kind==='letgo'){
        const v=wakeSkiff(f.wake.depart);lamps.unshift({x:o.x+v.x-.32,y:o.y+v.z,z:.51,w:2.08});
        if(f.wake.beat===0)lamps.unshift({x:o.x+4.224,y:o.y+17.562,z:1.173,w:1.912});
      }
      if(o.id===pendulaRoom)lamps.push(...ferryLights(s));
      else if(o.id==='Props')lamps.push(...propLights(s));
      else if(o.id==='Arcade'){
        const slot=puzzle(s),next=slot?.posts[slot.order[slot.step]];
        if(next)lamps.push({x:next.x,y:next.y,z:.319,w:next.k?.165:-.124});
      }else if(o.id!=='Proof')for(const p of puzzle(s)?.posts||[])lamps.push({x:p.x,y:p.y,z:.747,w:p.k?1.83:-2.018});
    }
    lamps.sort((a,b)=>dist(a,s.p)-dist(b,s.p));
    return lamps.slice(0,9);
  };
  return stage;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { createRun, enterRoom, plannedExitGates, roomBounds } from '../src/engine.js';
import { loadArt, render, assetStatus, directionColumn, BOSS_ANIMATIONS, AUDIO, pixelFrame } from '../src/renderer.js';

// Pixel dimensions are read from the actual PNG headers. This catches bad source
// rectangles and atlas substitutions; it is not a replacement for browser QA.
const manifest = JSON.parse(readFileSync(new URL('../src/assets/manifest.json', import.meta.url), 'utf8'));
const ordinaryTypes = ['slime','shooter','charger','caster','sniper','orbiter','brood','meteor','weaver','bomber','trapper','summoner','leech','shieldbearer','prism','boomerang','burrower','medic','frost','duelist','vanguard','cinderfly'];
test('curated files retain their original hashes and PNG dimensions', () => {
  for (const row of manifest.files) {
    const bytes = readFileSync(new URL(`../src/assets/${row.file}`, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), row.sha256, row.file);
    if (row.dimensions) assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], row.dimensions, row.file);
  }
});

test('ordinary creatures and dedicated bosses use distinct original images', () => {
  const ordinary = ordinaryTypes.map(type => manifest.files.find(row => row.file === `${type}.png`));
  assert.equal(ordinary.length, 22); assert.ok(ordinary.every(Boolean));
  assert.equal(new Set(ordinary.map(row => row.sha256)).size, 22);
  assert.equal(new Set(ordinary.map(row => row.original.split('/Actor/Monster/')[1]?.split('/')[0])).size, 22);
  const bosses = Object.keys(BOSS_ANIMATIONS).map(type => manifest.files.find(row => row.file === `${type}-idle.png`));
  assert.equal(bosses.length, 10); assert.ok(bosses.every(Boolean));
  assert.equal(new Set(bosses.map(row => row.sha256)).size, 10);
  assert.ok(bosses.every(row => row.original.includes('/Actor/Boss/')));
  for (const [type, poses] of Object.entries(BOSS_ANIMATIONS)) for (const [pose, [w,h,count]] of Object.entries(poses)) {
    const row = manifest.files.find(item => item.file === `${type}-${pose}.png`);
    assert.deepEqual(row.dimensions, [w * count, h], `${type}/${pose} must use its actual rectangular cells`);
  }
  assert.equal(Object.values(AUDIO).filter(url => url.endsWith('.ogg')).length, 4);
});
test('sprite directions map to source columns, not animation rows', () => {
  assert.deepEqual([Math.PI / 2, -Math.PI / 2, Math.PI, 0].map(directionColumn), [0, 1, 2, 3]);
});
test('actor source texels use integer backing-store pixels in both axes',()=>{
  for(const dpr of [1,1.25,2])for(const scale of [.56,.73,.84,1,1.163636,1.309091,1.6])for(const [w,h,size]of[[16,16,40],[68,68,138],[76,79,152],[96,48,176]]){
    const scaleX=scale*dpr,scaleY=.93*dpr;
    const frame=pixelFrame(w,h,size,scaleX,scaleY);
    assert.equal(Number.isInteger(frame.factor),true);assert.ok(frame.factor>=1);
    assert.ok(Math.abs(frame.w*scaleX/w-frame.factor)<1e-8);assert.ok(Math.abs(frame.h*scaleY/h-frame.factor)<1e-8);
    if(w===16)assert.ok(Math.abs(frame.w*scaleX-size*scaleX)<=8,'normal creatures stay within half a texel scale step of their target backing-store size');
  }
});
test('every actor phase uses valid rectangles and title never mutates the run', async () => {
  const oldImage = globalThis.Image, oldDocument = globalThis.document;
  let checked = 0;
  let backdropCount = 0;
  let geometry = [];
  let floorOpacity = [];
  const context = new Proxy({
    setTransform(...args) { geometry.push(['setTransform', ...args]); },
    fillRect(...args) { geometry.push(['fillRect', ...args]); },
    strokeRect(...args) { geometry.push(['strokeRect', ...args]); },
    rect(...args) { geometry.push(['rect', ...args]); },
    transform(...args) { geometry.push(['transform', ...args]); },
    fillText(...args) { geometry.push(['fillText', ...args]); },
    lineTo(...args) { geometry.push(['lineTo', ...args]); },
    arc(...args) { geometry.push(['arc', ...args]); },
    ellipse(...args) { geometry.push(['ellipse', ...args]); },
    drawImage(image, ...args) {
      assert.ok(args.every(Number.isFinite), `non-finite drawImage ${image.src || 'canvas'}`);
      geometry.push(['drawImage',image.src||'cached-scene',...args]);
      if (args.length === 8 && image.src) {
        const [x, y, w, h] = args;
        if(image.src.endsWith('/floor.png')&&x>=256&&y>=208&&w===16&&h===16)floorOpacity.push({x:args[4]+16,y:args[5]+16,alpha:this.globalAlpha});
        assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= image.width && y + h <= image.height, `out-of-range ${image.src}: ${args}`);
        checked++;
      }
    },
    createRadialGradient() { return { addColorStop() {} }; },
    createLinearGradient() { return { addColorStop() {} }; },
    measureText(text) { return { width: text.length * 7 }; },
  }, { get(target, key) { return target[key] ?? (() => {}); }, set(target, key, value) { target[key] = value; return true; } });
  globalThis.Image = class {
    set src(value) {
      this._src = value; const bytes = readFileSync(fileURLToPath(value));
      this.width = bytes.readUInt32BE(16); this.height = bytes.readUInt32BE(20);
      queueMicrotask(() => this.onload());
    }
    get src() { return this._src; }
  };
  globalThis.document = { createElement() { backdropCount++; return { width: 0, height: 0, getContext: () => context }; } };
  try {
    await loadArt(); assert.equal(assetStatus.ready, true); assert.deepEqual(assetStatus.failed, []);
    const state = createRun({ seed: 14 });
    state.enemies = [...ordinaryTypes,'tiny',...Object.keys(BOSS_ANIMATIONS),'refractor'].map((type,index) => ({ id:index,type,boss:Boolean(BOSS_ANIMATIONS[type]||type==='refractor'),x:100+index%8*110,y:170+Math.floor(index/8)*110,r:BOSS_ANIMATIONS[type]||type==='refractor'?29:14,hp:50,maxHp:60,vx:10,vy:0,angle:.7,stage:2,burnTime:1,coldTime:1,coreOpen:true,coreAngle:.7 }));
    state.effects = ['nova','lightning','meteor-impact','lightning-impact','leech','heal','rewind','death','discovery'].map((type,index) => ({type,x:150+index*80,y:350,x2:220+index*70,y2:360,radius:44,life:.3,maxLife:.5}));
    state.hazards=[{kind:'meteor',x:180,y:220,radius:44,remaining:.2,maxTime:1},{kind:'lightning',x:450,y:300,radius:36,remaining:.5,maxTime:1},{kind:'mine',x:600,y:320,armTime:0,radius:14}];
    state.bullets=['flame','prism','dark-orb','frost','weave','boomerang','pause'].map((style,index)=>({id:1000+index,owner:'enemy',style,motion:style,paused:style==='pause',slowDuration:style==='frost'?1:0,x:110+index*110,y:410,r:5,vx:120,vy:90}));
    state.interactables=['traveler','lamp','offering','cracked-wall','chest','ghost'].map((kind,index)=>({kind,x:80+index*135,y:500,r:18,status:kind==='cracked-wall'?'sealed':'ready',order:2,hits:2}));
    state.obstacles.push({x:500,y:230,w:40,h:40,kind:'thorn'});
    state.obstacles.push({x:330,y:350,w:65,h:70,kind:'pit'});
    state.floorZones=['stone-path','court','mud','grate','bridge','rune'].map((kind,index)=>({id:`zone-${index}`,kind,x:55+index*125,y:145,w:104,h:72}));
    state.landmarks=['arch','brazier','roots','chain','obelisk','broken-column'].map((kind,index)=>({id:`mark-${index}`,kind,x:60+index*130,y:100,r:12,variant:index%3}));
    for (const phase of ['spawn','chase','windup','charge','recover','burst','blink']) {
      for (const e of state.enemies) Object.assign(e, { phase, windup: .4, windupMax: .8, telegraph: { kind: e.id % 2 ? 'line' : 'fan', angle: .7, range: 180, width: 30, spread: .8 } });
      for (const time of [0, .11, .42, .93, 1.77, 4.1]) {
        state.time = time; render(context, state, { width: 1440, height: 900 });
        render(context, state, { width: 390, height: 844, reduceMotion: true });
      }
    }
    const beforeBiomes = backdropCount; state.room++;
    for (const biome of ['hollow','mire','cinder','storm','void','rift']) { state.biome=biome; render(context,state,{width:1440,height:900}); }
    assert.equal(backdropCount - beforeBiomes, 6, 'each distinct biome needs its own backdrop cache entry');
    const beforeGeometry=backdropCount;
    state.floorZones[0].x+=5;render(context,state,{width:1440,height:900});
    assert.equal(backdropCount-beforeGeometry,1,'changed map geometry must invalidate the floor cache without a room change');
    const terrainRoom=createRun({seed:20261114,mapVersion:5});
    const terrainBounds=roomBounds(terrainRoom);
    const pit={x:330,y:350,w:65,h:70,kind:'pit'};
    const wall={x:520,y:200,w:90,h:170,kind:'wall'};
    terrainRoom.obstacles=[pit,wall];
    geometry=[];render(context,terrainRoom,{width:1440,height:900});
    const floorTiles=geometry.filter(([method,source,sx,sy])=>method==='drawImage'&&source.endsWith('/floor.png')&&sx>=240&&sy>=192);
    assert.ok(floorTiles.length>0,'the walkable ground uses the archived floor atlas');
    const floorRows=new Map();
    for(const [, , sx,sy,sw,sh,x,y,w,h] of floorTiles) {
      assert.ok([256,272].includes(sx)&&[208,224].includes(sy)&&sw===16&&sh===16,'every cluster stays inside a complete interior atlas cell');
      assert.ok(w===32&&h===32,'a stone cluster keeps the same two-pixel scale on both axes');
      if(!floorRows.has(y))floorRows.set(y,[]);
      floorRows.get(y).push({x,w,h});
    }
    let nextY=Math.round(terrainBounds.top);
    for(const [y,row] of floorRows) {
      assert.equal(y,nextY,'stone courses meet vertically across the room');
      assert.ok(row[0].x<=Math.round(terrainBounds.left),'each stone course reaches the left wall');
      for(let i=1;i<row.length;i++)assert.equal(row[i].x,row[i-1].x+row[i-1].w,'atlas clusters meet horizontally');
      assert.ok(row.at(-1).x+row.at(-1).w>=terrainBounds.right,'each stone course reaches the right wall');
      nextY+=row[0].h;
    }
    assert.ok(nextY>=terrainBounds.bottom,'the same material reaches the south wall');
    assert.ok(geometry.some(([method,x,y,w,h])=>method==='rect'&&x===pit.x&&y===pit.y&&w===pit.w&&h===pit.h),'the pit clips every interior face to its collision rectangle');
    assert.ok(geometry.some(([method,source,sx,sy,sw,sh,x,y])=>method==='drawImage'&&source.endsWith('/relief.png')&&x===pit.x&&y===pit.y),'a rock face descends from the pit rim');
    assert.ok(geometry.some(([method,x,y,w,h])=>method==='rect'&&x===wall.x&&y===wall.y&&w===wall.w&&h===wall.h),'raised masonry stays inside the solid collision rectangle');
    assert.ok(geometry.some(([method,x,y])=>method==='lineTo'&&x===wall.x+wall.w&&y>wall.y&&y<wall.y+wall.h),'the stone cap meets a receding side face');
    assert.ok(geometry.some(([method,x,y,w,h])=>method==='fillRect'&&x===wall.x&&y===wall.y+wall.h&&w===wall.w&&h>0&&h<=12),'the narrow contact shadow starts at the wall foot');
    const walkRoom=createRun({seed:20261114,mapVersion:5});
    const walkBounds=roomBounds(walkRoom);
    const entryX=walkBounds.left+(walkBounds.right-walkBounds.left)*.32;
    floorOpacity=[];render(context,walkRoom,{width:1440,height:900});
    assert.ok(floorOpacity.some(({x,y,alpha})=>Math.abs(x-entryX)<20&&y-walkBounds.top<96&&alpha>.28),'the door approach has a recognizable stretch of polished stone');
    assert.ok(floorOpacity.some(({x,y,alpha})=>Math.abs(x-walkBounds.left-120)<32&&Math.abs(y-walkRoom.height/2)<32&&alpha<.12),'open combat floor keeps its texture quiet');
    const beforeFurnaceChange=backdropCount;
    Object.assign(walkRoom.furnaces[0],{status:'spent',charge:0});
    render(context,walkRoom,{width:1440,height:900});
    assert.equal(backdropCount,beforeFurnaceChange,'temporary furnace state stays out of the static floor cache');
    const fixtureFrame=(kind,used,reduced=true)=>{
      walkRoom.floorFeature={kind,x:553,y:328,used};
      geometry=[];
      render(context,walkRoom,{width:1440,height:900,reduceMotion:reduced});
      return geometry;
    };
    const fixtureRect=(frame,dx,dy,w,h)=>frame.some(([method,x,y,width,height])=>method==='fillRect'&&x===553+dx&&y===328+dy&&width===w&&height===h);
    assert.ok(fixtureRect(fixtureFrame('cache',false),-4,-11,8,7),'the unused cache shows a visible lock');
    assert.ok(fixtureRect(fixtureFrame('cache',true),-17,-12,34,12),'the opened cache exposes its empty interior');
    const resting=fixtureFrame('camp',false);
    assert.ok(fixtureRect(resting,7,-1,22,8),'a low timber seat identifies the rest hearth');
    const campFire=frame=>frame.filter(([method,x,y,w,h])=>method==='fillRect'&&Math.abs(x-544)<14&&y>302&&y<320&&w<5&&h<5);
    assert.ok(campFire(resting).length>0,'reduced motion keeps a visible campfire');
    assert.equal(campFire(fixtureFrame('camp',true)).length,0,'the used camp keeps coals in place of a flame');
    const stairs=fixtureFrame('stairs',false);
    assert.ok([44,40,36,32,28].every((w,index)=>fixtureRect(stairs,-w/2,10-index*5,w,5)),'the stairway treads descend toward a receding opening');
    assert.equal(backdropCount,beforeFurnaceChange,'floor fixtures update without rebuilding the static floor');
    const bossRoom=createRun({seed:20261114,width:460,height:1000});
    while(bossRoom.room<3) {
      bossRoom.phase='exit';
      enterRoom(bossRoom,'hunt');
    }
    assert.ok(bossRoom.floorZones.filter(z=>z.id.startsWith('boss-court-')).length>1,'arena seal fixture needs multiple pieces');
    geometry=[];render(context,bossRoom,{width:390,height:844,reduceMotion:true});
    const seals=geometry.filter(([method,source,sx,sy,sw,sh])=>method==='drawImage'&&source.endsWith('/floor.png')&&sx===240&&sy===96&&sw===64&&sh===64);
    assert.equal(seals.length,1,'one original seal spans all clipped arena pieces');
    const {left,right,bottom}=roomBounds(bossRoom);
    assert.ok(geometry.some(([method,x,y,w,h])=>method==='fillRect'&&x===left-10&&y===bottom&&w===right-left+20&&h===3),'the lower wall starts at the portrait movement boundary');
    const beforeDpr=backdropCount;
    bossRoom.shake=.65;bossRoom.time=.46;
    geometry=[];
    const offset=render(context,bossRoom,{width:390,height:844,dpr:1.25,backingWidth:488,backingHeight:1055});
    assert.equal(backdropCount-beforeDpr,1,'changing backing-store dimensions rebuilds the floor cache');
    const blend=geometry.find(command=>command[0]==='drawImage'&&command[1]==='cached-scene');
    const [, , dx, dy]=blend;
    assert.ok(Number.isInteger(dx)&&Number.isInteger(dy)&&(dx||dy),'camera shake copies the floor without subpixel sampling');
    const transform=geometry.find(command=>command[0]==='setTransform'&&command[5]===dx&&command[6]===dy);
    assert.deepEqual(transform,['setTransform',488/bossRoom.width,0,0,1055/bossRoom.height,dx,dy],'actors and floor share the same snapped camera');
    assert.deepEqual(offset,{x:dx/transform[1],y:dy/transform[4]},'mouse aim gets the inverse of the visible camera translation');
    state.phase='exit'; state.gates=[{route:'refuge',x:180,y:170,r:28},{route:'hunt',x:500,y:170,r:28},{route:'rift',riftRule:'glass',x:780,y:170,r:28}]; render(context,state,{width:390,height:844});
    const doorBefore = JSON.stringify(state);
    const doorFrame = options => {
      geometry = [];
      render(context, state, { width: 390, height: 844, ...options });
      return JSON.stringify(geometry);
    };
    const closed = doorFrame({doors:{refuge:0,hunt:0,rift:0}});
    const open = doorFrame({doors:{refuge:1,hunt:1,rift:1}});
    assert.notEqual(closed, open, 'gate leaves retract between the closed and open frames');
    assert.ok(open.includes('["fillRect",-9,-23,18,19]'),'opening a gate reveals a narrow rear landing');
    assert.ok(open.includes('["fillRect",-26,18,52,2]'),'the sill extends to the crossing center');
    assert.ok(open.includes('["fillRect",-2,13,4,2]')&&!closed.includes('["fillRect",-2,13,4,2]'),'the sill points inward only while opening');
    const arrival = {route:'refuge',exitX:.68,progress:.25};
    assert.notEqual(doorFrame({arrival}), open, 'an arrival paints a visual transition');
    assert.equal(doorFrame({doors:{refuge:0},arrival,reduceMotion:true}), doorFrame({reduceMotion:true}), 'reduced motion shows open gates and skips the arrival overlay');
    assert.equal(JSON.stringify(state), doorBefore, 'door and arrival painting leave the world unchanged');
    const cardinal = createRun({ seed:14, mapVersion:6, width:390, height:1000 });
    cardinal.phase = 'exit';
    cardinal.gates = plannedExitGates(cardinal);
    const sideVectors = { north:[0,1], east:[-1,0], south:[0,-1], west:[1,0] };
    const frame = { width:390, height:844, src:'outgoing-frame' };
    const cardinalBefore = JSON.stringify(cardinal);
    for (const gate of cardinal.gates) {
      const [x,y] = sideVectors[gate.side];
      geometry=[];
      const roomOffset = render(context, cardinal, { width:390, height:844,
        arrival:{side:gate.side,route:gate.route,progress:.5,previousFrame:frame} });
      const wallX = Math.round(gate.x-x*18), wallY = Math.round(gate.y-y*18);
      assert.ok(geometry.some(([cmd,,,inX,inY,atX,atY]) => cmd==='transform' && inX===x && inY===y && atX===wallX && atY===wallY),
        'the cutout is mounted to the same edge as the crossing');
      assert.equal(Math.sign(roomOffset.x), x || 0);
      assert.equal(Math.sign(roomOffset.y), y || 0);
      assert.ok(geometry.some(([cmd,src,dx,dy]) => cmd==='drawImage' && src===frame.src && Math.sign(dx)===-x && Math.sign(dy)===-y),
        'the old canvas moves in the same direction as the new world from the adjacent viewport');
      assert.ok(geometry.filter(([cmd])=>cmd==='fillText').length >= cardinal.gates.length, 'open doors have upright route labels');
    }
    geometry=[];
    assert.deepEqual(render(context, cardinal, { width:390, height:844, reduceMotion:true,
      arrival:{side:'west',route:'hunt',progress:0,previousFrame:frame} }), { x:0, y:0 });
    assert.ok(!geometry.some(([cmd,src])=>cmd==='drawImage'&&src===frame.src), 'the slide also respects reduced motion');
    assert.equal(JSON.stringify(cardinal), cardinalBefore, 'cardinal drawing leaves gameplay state untouched');
    state.enemies=[{id:1,type:'shooter',x:300,y:280,r:14,hp:30,maxHp:30,phase:'windup',windup:.4,windupMax:.8,angle:.2}];
    render(context,state,{width:1440,height:900}); // Populate the backdrop cache before comparing commands.
    geometry=[]; render(context,state,{width:1440,height:900}); const without=JSON.stringify(geometry);
    state.enemies[0].telegraph={kind:'line',visible:true,angle:.2,range:400,width:60};
    geometry=[]; render(context,state,{width:1440,height:900}); assert.equal(JSON.stringify(geometry),without,'ordinary telegraphs must not create ground geometry');
    state.enemies.forEach(e => e.hitFlash = .06); render(context, state, { width: 1440, height: 900 });
    state.enemies=[{id:9,type:'chronarch',boss:true,x:500,y:350,r:29,hp:900,maxHp:1150,phase:'burst',hitFlash:.06}];
    geometry=[];render(context,state,{width:1440,height:900});
    const spiritSources=geometry.filter(command=>command[0]==='drawImage').map(command=>command[1]);
    assert.ok(spiritSources.some(source=>source.endsWith('/chronarch-idle.png')),'time spirit keeps its blue-white body while hurt');
    assert.ok(!spiritSources.some(source=>source.endsWith('/chronarch-hit.png')),'orange hurt frames must not disguise the time spirit as Kiln');
    assert.ok(spiritSources.some(source=>source.endsWith('/impact.png')),'hits retain their separate impact feedback');
    const hearthRoom=createRun({seed:20261114});
    hearthRoom.enemies=[];hearthRoom.interactables=[];
    geometry=[];
    render(context,hearthRoom,{width:1280,height:800});
    const hearthCache=backdropCount;
    const {left:hearthLeft,top:hearthTop,bottom:hearthBottom}=roomBounds(hearthRoom);
    const hearthX=Math.round(hearthLeft-3),hearthY=Math.round(hearthTop+(hearthBottom-hearthTop)*.23);
    const hearthRect=(dx,dy,width,height)=>geometry.some(([method,x,y,w,h])=>method==='fillRect'&&x===hearthX+dx&&y===hearthY+dy&&w===width&&h===height);
    assert.ok(hearthRect(-17,13,34,16)&&hearthRect(-13,-5,26,8),'the hearth has both a thick wall mount and a recessed charcoal bed');
    function hearthFrame(time,reduceMotion) {
      hearthRoom.time=time;geometry=[];
      render(context,hearthRoom,{width:1280,height:800,reduceMotion});
      return geometry;
    }
    const calmHearth=hearthFrame(0,true);
    assert.ok(calmHearth.some(([method,x,y,w,h])=>method==='fillRect'&&Math.abs(x-hearthX)<16&&y<hearthY&&y>hearthY-26&&w<4&&h<4),'reduced effects keeps the flame visible at the wall mount');
    assert.deepEqual(hearthFrame(.15,true),calmHearth,'reduced effects pins the flame pose and removes sparks');
    assert.notDeepEqual(hearthFrame(.15,false),hearthFrame(0,false),'normal effects advance the hearth animation');
    assert.equal(backdropCount,hearthCache,'hearth animation does not rebuild the room backdrop');
    const furnaceRoom = createRun({ seed: 20261114, mapVersion: 5 });
    const furnace = furnaceRoom.furnaces[0], x = Math.round(furnace.x), y = Math.round(furnace.y);
    furnaceRoom.time = 1;
    render(context, furnaceRoom, { width: 390, height: 844, reduceMotion: true });
    const furnaceFrame = (status, charge) => {
      Object.assign(furnace, { status, charge, fuse: .6, flashUntil: 2 });
      geometry = [];
      render(context, furnaceRoom, { width: 390, height: 844, reduceMotion: true });
      return geometry.filter(([type, left, top]) => type === 'fillRect' && left >= x && left <= x + 28 && top >= y - 14 && top <= y + 28);
    };
    const cold = furnaceFrame('cold', 0), charged = furnaceFrame('cold', 2), lit = furnaceFrame('lit', 3), spent = furnaceFrame('spent', 3);
    assert.notDeepEqual(cold, charged, 'charge meter is readable without hit flashes');
    assert.notDeepEqual(charged, lit, 'the reduced-motion pose includes the flame');
    assert.ok(spent.length < cold.length, 'spent core leaves a low-profile remnant');
    const before = JSON.stringify(state); render(context, state, { width: 1440, height: 900, title: true });
    assert.equal(JSON.stringify(state), before); assert.ok(checked > 1000);
    for(const [width,height] of [[1440,900],[390,844],[844,390]]) {
      for(const titleWeapon of ['cinder','scatter','needle'])for(const titleAct of [1,2,3,4,5]) {
        const options={width,height,title:true,titleWeapon,titleAct};
        render(context,state,options);const cached=backdropCount;
        state.time=1;geometry=[];render(context,state,options);const moving=JSON.stringify(geometry);
        const titleBefore=JSON.stringify(state);render(context,state,options);assert.equal(JSON.stringify(state),titleBefore,'title must never mutate a real run');
        state.time=8;geometry=[];render(context,state,options);assert.notEqual(JSON.stringify(geometry),moving,'title uses the supplied clock for animation');
        assert.equal(backdropCount,cached,'title cannot allocate a large background canvas per animation frame');
        state.time=1;geometry=[];render(context,state,{...options,reduceMotion:true});const frozen=JSON.stringify(geometry);
        assert.ok(geometry.filter(command=>command[0]==='fillRect').length<=28,'title has at most 24 particles plus three fill/halo operations');
        state.time=90;geometry=[];render(context,state,{...options,reduceMotion:true});assert.equal(JSON.stringify(geometry),frozen,'reduced motion freezes every title decoration and sprite');
      }
    }
  } finally { globalThis.Image = oldImage; globalThis.document = oldDocument; }
});

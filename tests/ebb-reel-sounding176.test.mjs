import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {parts,scoreClock,cycleLength} from '../src/game/tide/music.js';
import {waterMusic} from '../src/game/ebb/program.js';
import {filmSilverBreath,reelSounding} from '../src/game/ebb/reel-sounding.js';
const fixture=process.env.EAVES_FIXTURE;
const base='../src/assets/audio/tide/';
const ledger=JSON.parse(readFileSync(new URL(base+'ledger.json',import.meta.url)));
test('both original real-sample replies keep the 32 second 150 BPM theatre transport',()=>{
 for(const k of ['filmSeat','filmLetter']){
  const d=ledger.parts[k],bytes=readFileSync(new URL(base+k+'.mp3',import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),d.sha256);
  assert.equal(d.seconds,32);assert.equal(d.bpm,150);assert.equal(d.channels,2);
  assert(d.peakDB<=-8&&d.rmsDB>-33);assert.equal(d.tracks,3);
 }
 for(const k of ['filmWay','filmAfter','filmStill','filmLetterLift','filmSeatReturn']){
  assert.equal(scoreClock(k),150);assert.equal(cycleLength(k),32);assert('veilBank' in parts[k]);
 }
 assert.notEqual(ledger.parts.filmSeat.sha256,ledger.parts.filmLetter.sha256);
});
test('the right existing plot choice on the right verified grade adds a part; the shutters briefly duck the bank',{skip:!fixture},()=>{
 const read=k=>JSON.parse(readFileSync(fixture+'/'+k+'.json')).state;
 const low=read('175-actual-stay-low'),high=read('174-actual-raised-final'),arm=read('172-actual-silver-final');
 assert.equal(waterMusic(low),'filmSeatReturn');assert.equal(waterMusic(high),'filmLetterLift');
 assert.equal(reelSounding({...low,p:{...low.p,floor:0}}),null);
 assert.equal(reelSounding({...high,tide:{...high.tide,arc:{...high.tide.arc,reelStory:'stay'}}}),null);
 assert.equal(waterMusic(arm),'filmStorm');
 const z=arm.fight.strokes.find(z=>z.kind==='silverPlate');
 z.t=z.wind-.22;assert.equal(waterMusic(arm),'filmStill');assert(filmSilverBreath(arm.fight));
 z.t=z.wind+.179;assert.equal(waterMusic(arm),'filmStorm');
});

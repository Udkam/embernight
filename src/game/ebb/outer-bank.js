import {surveyWay} from './graded-path.js';

// Old flat ends stay inside the original rooms. In between, a narrow
// weaving shed's towpath fans into a broad low tide, while the mountain
// road climbs past the head of the cliff then drops behind the spur.
const profiles={
 AirlockToWharfTrestle:{kind:'bending slip',rise:[
  [0,0,1.37],[3.41,0,1.7],[5.14,.093,1.52],[7.96,.663,1.81],[10.44,1.138,2.98],
  [12.76,1.241,3.25],[15.76,1.087,2.68],[18.43,.534,1.61],[21.6,.033,2.14],
  [22.39,0,2.36],[28,0,1.1]
 ]},
 CrystalToAirlock:{kind:'meltwater cut',rise:[
  [0,0,0],[11.78,0,.1],[14.61,0,1.57],[16.8,.198,1.78],[21.66,.821,2.19],
  [24.92,.772,2.02],[28.47,.243,1.322],[30.84,0,1.41],[37,0,.69]
 ]},
 KeelboneToAirlock:{kind:'rib ramp',rise:[
  [0,0,.54],[5.1,0,1.76],[7.25,.379,2.786],[12.82,1.384,3.127],
  [15.73,1.295,2.15],[18.32,.641,1.728],[21.92,.044,1.47],[22.52,0,1.495],[30,0,1.08]
 ]},
 GillsToAirlock:{kind:'mill gutter',rise:[
  [0,0,.423],[5.11,0,.93],[7.39,.135,.76],[13.83,.698,1.91],[16.58,.425,2.07],
  [20.68,.169,1.76],[25.15,.438,1.137],[28.37,.582,1.429],[36.02,0,.97],[42,0,.24]
 ]},
 ReedTowpath:{kind:'sedge beach',rise:[
  [0,0,0],[6.06,0,.16],[8.12,.274,1.23],[10.91,.623,2.77],
  [13.8,.431,3.03],[16.48,.132,2.24],[17.25,0,1.58],[21.43,0,.48],[34,0,0]
 ]},
 CalibrationWalk:{kind:'mica saddle',rise:[
  [0,0,0],[10.87,0,.05],[13.83,.751,.762],[17.85,1.759,2.116],[19.95,1.932,2.53],
  [22.14,1.709,1.84],[25.4,.926,1.43],[28.23,.207,.86],[29.12,0,.473],[38,0,0]
 ]}
};
export function outerBank(slug,points,width){
 const profile=profiles[slug];
 return profile?surveyWay(profile,points,width):null;
}

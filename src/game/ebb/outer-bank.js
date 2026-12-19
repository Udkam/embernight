import {surveyWay} from './graded-path.js';

// Old flat ends stay inside the original rooms. In between, a narrow
// weaving shed's towpath fans into a broad low tide, while the mountain
// road climbs past the head of the cliff then drops behind the spur.
const profiles={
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

import {surveyWay} from './graded-path.js';

// Two distinct passages in the same ink shore. Each row owns its walking
// section, exact render profile, and optional story gate; no extra room IDs.
export const postSortingWay='CutcloudToPosthouse';
const profiles={
 [postSortingWay]:{kind:'post sorting',rise:[
  [0,0,0],[4.44,0,0],[7.68,-.64,.21],[9.98,-1.079,1.47],
  [12.05,-1.114,1.64],[13.94,-1.076,1.54],[15.8,-.695,.69],
  [18.31,0,0],[24,0,0]
 ]},
 RegistryToLandscape:{kind:'press',rise:[[0,0,0],[7.35,0,0],[9.61,.662,.12],[11.98,1.04,.69],[12.81,1.04,.78],[15.27,0,0],[28,0,0]]},
 DrownedReturn:{kind:'lower',rise:[[0,0,0],[11.83,0,0],[14.16,-.865,.14],[17.09,-1.443,.48],[20.30,-1.443,.54],[23.26,-.889,.09],[26.54,0,0],[37,0,0]]},
};
export function inkWay(id,points,width){
 const profile=profiles[id];if(!profile)return null;
 return surveyWay(profile,points,width);
}

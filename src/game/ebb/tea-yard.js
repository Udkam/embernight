// The old thresholds stay level. The picking row bends uphill behind them,
// so a save on either side of the old plank path has the original footing.
// The furthest row is a branch. The bare compacted track remains the way through.
export const teaRooms=['TeaBarges','Wither','TwinPots','Simmer'];
export const terraceHeight=y=>Math.min(2.04,Math.max(0,(102.1-y)*.282));
export const hedge=[[391.54,101.27],[395.2,98.86],[400.63,98.29],[405.36,100.4],
 [406.82,101.52],[404.3,101.62],[399.78,100.27],[395.96,100.66],[392.34,102.16]];
const terrace={
 name:'春梢垄',home:'TeaBarges',slope:terraceHeight,
 outline:[[384.72,103.76],[386.98,102.68],[389.17,98.18],[392.77,94.42],[397.31,93.17],
  [402.66,93.41],[407.76,95.46],[412.93,99.43],[416.61,102.54],[419.44,105.37],
  [419.3,108.33],[411.42,110.89],[402.36,109.22],[396.11,110.12],[390.44,109.76],[384.1,108.02]],
 blocks:[hedge],
};
const rake={
 name:'摊青棚',home:'Wither',
 outline:[[364.4,108.37],[368.43,108.8],[372.88,111.24],[379.13,112.61],[381.8,114.99],
  [382.87,117.79],[385.66,121.73],[386.98,125.67],[390.01,129.57],[389.51,134.31],
  [377.02,138.05],[367.42,136.39],[364.17,133.12],[364.78,128.64],[368.71,125.56],
  [368.88,121.64],[366.43,117.29],[364.16,113.74]],
 blocks:[[[369.37,117.32],[371.08,117.32],[372.56,119.47],[372.1,122.47],[370.54,122.86],[370.46,120.12]]],
};
const melt={
 name:'泉眼',home:'TwinPots',
 outline:[[414.87,113.46],[421.11,110.88],[429.43,108.08],[436.36,109.76],
  [439.6,114.51],[438.83,118.41],[436.64,121.77],[435.49,125.45],[436.91,132.15],
  [435.56,139.65],[432.34,146.12],[425.3,145.69],[416.31,139.05],[412.88,135.86],
  [410.21,132.14],[411.6,129.49],[407.44,126.65],[409.24,123.54],[415.62,121.89],[416.98,118.13]],
 holes:[[[432.32,118.57],[429.59,122.46],[428.72,128.17],[431.78,134.23],
  [433.88,135.47],[433.91,130.89],[432.76,128.19],[433.41,124.93],[434.87,119.39]]],
};
// Keep both lips of the gated channel free. The steam well and the pots
// share this dry apron even before the ice cellar has been drained.
const trough={
 name:'汤渠',home:'Simmer',
 outline:[[391.1,134.34],[395.69,132.69],[400.76,135.36],[404.45,137.61],
  [408.92,140.42],[412.34,142.44],[415.51,142.59],[417.34,148.8],[413.72,152.14],
  [408.27,152.1],[400.81,149.22],[395.76,147.74],[391.77,146.51]],
};
const lots=[terrace,rake,melt,trough].map(q=>({finish:'tea',floor:0,...q}));
const lanes=['TeaBargesToWither','TeaBargesToTwinPots','WitherToSimmer','TwinPotsToSimmer'];
export const teaYard={id:'tea',rooms:teaRooms,retired:teaRooms,lanes,lots,cuts:lots.map(q=>q.outline)};

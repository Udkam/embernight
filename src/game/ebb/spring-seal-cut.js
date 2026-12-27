// Widths are half extents in the coordinates of the engraved underside.
// One cut serves the metal relief, the warning and the impression on paper.
export const sealRadius=.341;
const strokes=[
  [0,0,.023,.261],[.136,.237,.119,.024],[.234,.126,.021,.094],
  [.126,.046,.111,.023],[.13,-.084,.113,.024],[.132,-.233,.114,.024],
  [-.143,.143,.021,.111],[-.171,.069,.089,.023],[-.151,-.062,.11,.021],
  [-.234,-.168,.024,.086],[-.132,-.229,.104,.023]
];
export function sealCuts(side,cut){
  for(const k of [-1,1]){
    cut(.321*k,0,.02,sealRadius);
    cut(0,.321*k,.301,.02);
  }
  for(const [x,z,w,d] of strokes)cut(side*x,z,w,d);
}

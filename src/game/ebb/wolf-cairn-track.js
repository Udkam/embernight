// Long runners pass through both grades of the old hauling lane. Only
// the central tow bed is timber at the crest. The extra width is ice.
export const haulingTrack=Object.freeze({
 bend:291.692,z:99.321,west:-.542/10.141,east:2.816/9.757,
 apron:285.7656985311384,tip:294.95409508119496,bed:1.42
});
export function haulingWood(x,y){
 const {apron,tip,bend,z,west,east,bed}=haulingTrack;
 if(x<=apron)return true;
 if(x>=tip)return false;
 const k=x<bend?west:east;
 return Math.abs(y-z-(x-bend)*k)<bed*Math.hypot(1,k);
}

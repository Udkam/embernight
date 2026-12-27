// West to east, in metres. The dry lips overlap the two existing shores.
// Keep the western throat clear of the widest unlocked lantern-net profile.
const center=[258,-74.3];
const points=[
 [236.2,-87.6,0,1.80],[238.25,-85.4,0,1.81],
 [241.1,-81.78,-.16,1.93],[245.6,-78.2,-.29,2.46],
 [252.85,-74.3,-.46,7.98],[...center,-.46,8.08],[264,-74.24,-.46,7.92],
 [270,-77.1,-.26,3.15],[274.1,-81.28,0,1.95],
 [274.35,-85.5,0,1.86],[274.8,-89.45,0,1.86]
];

function lift(x,z,q){
 const u=Math.min(1,Math.max(0,1-q.edge/2.14));
 return Math.min(.22,Math.max(0,-q.floor*.48))*u*u*(3-2*u);
}

// Use the same two dye plumes as the detailed bed shader, so the
// mineral deposits stay put on a plain ground material as well.
function paint(x,z,{edge,floor}){
 const u=x-center[0],v=z-center[1];
 const wash=.56*Math.sin(.51*u+.39*v)+.31*Math.cos(.24*u-.97*v)+.18*Math.sin(1.1*u-1.43*v);
 const rim=edge+.32*wash;
 if(rim<.21)return '786548';
 if(rim<.92)return 'ae9b76';
 if(floor>-.19+.04*wash)return wash<-.24?'988e71':'b3a58b';

 const blue=(.32*(u+7.4)+.29*v)**2+(.246*(v+5.5)-.078*u)**2;
 const red=(.222*(u-12.9)+.24*v)**2+(.293*(v-1.9)-.115*(u-12.9))**2;
 const stain=Math.min(blue,red)+.16*wash;
 if(stain<.47)return blue<red?'31558c':'b45640';
 if(stain<.91)return blue<red?'488383':'b57759';
 if(stain<1.23&&wash>-.36)return 'ecdec0';
 if(stain<1.52||rim<1.39)return 'b3a58b';
 return wash<-.39?'6f928c':wash>.53?'8da99a':'7e9d90';
}

export const lowField={
 id:'DyeFlat',slug:'DyeFlat',name:'晒色滩',street:'Mayfly',end:'Dewfall',
 center,points,lift,paint
};

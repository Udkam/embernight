export const potsRoom='TwinPots';
// Keep the original usable control spots for anyone paused partway through
// the workshop. The two tanks occupy new ground beyond the old south edge.
export const jugDocks=[
 {x:-4.91,y:-1.87,name:'装满大壶'},
 {x:0,y:4.7,name:'大壶倒小壶'},
 {x:4.91,y:-1.87,name:'倒空小壶'}
];
export const tankDocks=jugDocks.map((p,k)=>({...p,y:[10.34,10.02,10.46][k]}));
export const jugTanks=[
 {x:-4.83,y:12.91,r:1.48,units:5,h:2.28},
 {x:4.88,y:13.11,r:1.22,units:3,h:1.73}
];
export const potsProps=jugTanks.map(q=>[q.x,q.y,q.r]);
export const potsFloor=[
 [-10.25,-4.94],[-8.28,-8.84],[-4.34,-10.42],[2.43,-10.43],
 [6.89,-9.27],[9.82,-6.38],[11.22,-1.37],[11.87,5.64],
 [10.97,10.18],[8.14,14.76],[4.55,17.30],[-1.40,17.93],
 [-7.01,16.96],[-10.87,12.81],[-12.06,8.43],[-11.21,3.19],
];
export const potsVolumes=s=>{
 const a=s.tide?.arc;
 if(a?.workshops?.includes(potsRoom))return [4,3];
 return jugVolume(a?.inlays?.[potsRoom]??0);
};
export const jugVolume=n=>[n>>2,n&3];
export const fluidLine=(units,capacity)=>.20+.775*Math.max(0,Math.min(1,units/capacity));

export const onTankSide=(p,o)=>p.y-o.y>7.38;

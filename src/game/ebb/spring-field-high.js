// Both ends meet the old clay of the Petals island. Follow the south
// shoulder around the sea cave, broaden into the field, then descend
// on the far side of the seed loft. Coordinates are X, Z, floor, radius.
const top=4.6;
const points=[
 [214.8,-126.4,0,2.13],[212.1,-126.4,0,2.13],[207.2,-125.02,1.65,2.06],
 [202,-125.38,3.2,2.03],[196.25,-125.68,4.31,2.02],[193.15,-126.53,top,2.08],
 [190.3,-129.8,top,2.45],[188.8,-134,top,3.1],[189.85,-141.17,top,7.08],
 [195,-146.8,top,10.87],[200.2,-147.4,top,9.75],[206,-149.7,top,5.11],
 [211.3,-148.4,top,2.24],[216.9,-148,4.35,2.16],[221.9,-146.4,3.13,2.08],
 [224.2,-142.7,1.68,2.12],[222.8,-137.9,0,2.21],[222.8,-135,0,2.21]
];
const {sin,cos,min,max}=Math;
const smooth=t=>{const u=max(0,min(1,t));return u*u*(3-2*u);};

// Only the north shoulder rises. The centre stays level for a running
// turn, with no cross slope where either path joins the field.
function lift(x,z){
 const t=smooth((-z-150.25)/6.45);
 return t*(1.05+.131*cos(.43*(x-194))+.087*sin(.81*(x-194)));
}

function paint(x,z,{floor,edge}){
 const grain=.31*sin(1.21*x+.53*z)+.19*cos(2.4*z-.73*x);
 const rim=edge+.31*grain;
 if(rim<.16)return '403952';
 if(rim<.53)return '574967';
 if(floor>5.48&&grain>.15)return 'e1eafa';
 if(floor>5.04+grain*.24)return 'd1c8da';
 if(floor<1.4)return grain>.13?'897d80':'766a78';
 if(rim<1.09)return grain<.17?'736681':'83758c';
 return grain<-.19?'847990':grain>.29?'a498a8':'92899d';
}

export const highField={
 id:'WindField',slug:'WindField',name:'风骨坪',street:'Petals',end:'Petals',
 center:[195,-146.8],points,lift,paint
};

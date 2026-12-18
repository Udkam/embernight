// The original letter interaction supplies the anchor and taken state.
// This low folio belongs on the courier's existing painted floor, not a new plinth.
export function posthouseLetter(group,batch,mat,x,z){
 const b=batch(),theta=-.26,c=Math.cos(theta),s=Math.sin(theta);
 const at=(u,v)=>[x+(u*c-v*s)*1.27,z+(u*s+v*c)*1.27];
 const cap=(corners,h,ink,shade=.95)=>b.cap(corners.map(([x,y])=>at(x,y)),h,ink,0,shade);
 const line=(a,d,w,h,ink)=>b.line(at(...a),at(...d),w,h,ink);
 cap([[-.67,-.405],[.51,-.39],[.67,-.245],[.62,.397],[-.6,.44]],.031,'423535');
 cap([[-.575,-.35],[.535,-.354],[.591,.331],[-.551,.369]],.058,'dec28a');
 cap([[-.575,-.35],[.535,-.354],[.025,.012]],.063,'f4e4b7');
 line([-.55,-.344],[.02,.011],.026,.068,'9e7653');
 line([.02,.011],[.513,-.342],.026,.068,'9e7653');
 // The letter's text says Xiaoman drew A-Fu's bowl instead of a name.
 // A cobalt rim and an open foot, large enough to read without a label.
 line([-.163,.067],[.163,.067],.041,.075,'1c3b50');
 cap([[-.145,.098],[.145,.098],[.082,.216],[-.085,.216]],.072,'345d71');
 line([-.074,.25],[.078,.25],.031,.075,'345d71');
 const note=b.bake(mat);
 note.name='PosthouseBowlAddress';
 group.add(note);
 return note;
}

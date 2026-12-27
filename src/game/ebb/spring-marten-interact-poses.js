// Poses are in the fitted marten's axes (+Z forward, +Y up). xyz is
// the desired shoulder-to-wrist vector, not an offset to the model.
const {min,max}=Math;
export const ease=(a,b,t)=>{
 const x=max(0,min(1,(t-a)/(b-a)));
 return x*x*(3-2*x);
};
const mix=(a,b,w)=>a+(b-a)*w;
const arc=(a,b,c,d,t)=>ease(a,b,t)*(1-ease(c,d,t));
function reach(g,x,y,z,pitch,tx,roll,grip){
 Object.assign(g,{x,y,z,pitch,tx,roll,grip});
}
function bow(g,bend,dip,nod,tilt){
 Object.assign(g,{bend,dip,nod,tilt});
}

// The first and last keys of every phrase are supplied by the
// underlying gait. The middle of the phrase depends on what was touched.
export function gesture(kind,t,release,side,quiet){
 const sweep=ease(.38,.78,t),pinch=arc(.32,.49,.64,.89,t);
 const g={yaw:side,contact:0,at:.51,ear:.27,tail:.115,work:true};
 switch(kind){
  case 'drawing': {
   // Trace along the little branch, then check the missing porcelain.
   const star=ease(.54,.9,t);
   g.yaw=-.33+.48*sweep;
   bow(g,.18,.034,.38-.32*star,-.133+.207*star);
   reach(g,-.196+.174*sweep,-.088+.082*star,.268,-.81,.29*sweep,.27,.086+.27*pinch);
   break;
  }
  case 'lift':case 'proof': {
   // Fold a low corner into the collar after the pad has closed.
   const rise=ease(.52,.93,t);
   const home=kind==='lift';
   bow(g,mix(.495,.059,rise),mix(.148,.014,rise),mix(.28,.193,rise),home?-.115:.157);
   g.yaw=home?-.236:.087;g.at=.50;
   reach(g,-.132+.097*rise,-.286+.165*rise+.029*ease(.498,.589,t),.142+.136*rise,
    .359-1.21*rise,.24,.29,.04+.383*ease(.39,.6,t));
   break;
  }
  case 'offer': {
   // Keep the hook to one side and offer the blank face, then nod.
   const trust=ease(.435,.746,t);
   bow(g,.112+.14*pinch,.056,-.167+.207*pinch,.043);
   reach(g,-.025-.11*trust,-.112+.134*trust,.326,-.72+.47*trust,-.31,.64,.42-.457*trust);
   g.yaw=.165-.189*trust;g.at=.58;
   break;
  }
  case 'compare': {
   g.yaw=-.48+.95*ease(.38,.66,t)-.287*ease(.76,.99,t);
   bow(g,.119,.037,.293,.106-.19*sweep);
   reach(g,-.21+.192*sweep,-.123,.278,-.12,.63*sweep-.296,-.41+.8*sweep,.263-.21*pinch);
   break;
  }
  case 'clip':case 'tie':case 'empty': {
   // The player can wait at the rack indefinitely. Only the real
   // release of the menu sends the sheet along its 1.32 s flight.
   const high=kind==='clip',empty=kind==='empty';
   const releaseHand=ease(.01,.25,release);
   const follow=ease(.065,.61,release);
   bow(g,-.046-.053*sweep,.028*(1-sweep),.059-(high?.324:.21)*sweep-.12*follow,.104);
   g.yaw=-.39+.253*sweep+.42*follow;g.at=.68;
   if(!empty)g.chest=side*(1-.56*follow);
   if(!empty)g.hem=kind;
   g.contact=ease(.36,.69,t)*(1-releaseHand);
   reach(g,-.278-.033*follow,(high?.154:-.019)+.116*releaseHand,.181,
    -.64-.34*releaseHand,.362,-.27,.064+.403*g.contact);
   if(empty)g.work=false;
   break;
  }
  case 'water':case 'bark': {
   const low=kind==='water',answer=ease(.55,.9,t);
   g.at=low?.50:.60;g.yaw=low?.22-.395*answer:-.36+.278*answer;g.chest=side*(low?1.08-.13*answer:.92);
   bow(g,low?.777-.377*answer:.118,low?.21-.117*answer:.024,low?.275:-.135-.196*answer,low?.151:.137);
   reach(g,low?-.095:-.276,low?-.298+.031*ease(.496,.611,t):.096,(low?.189:.16)+.059*answer,
    low?.29:-.79,.255,low?.127:-.429,.338-.414*ease(.26,g.at,t));
   break;
  }
  case 'reverse':case 'pair': {
   // Squat over the track. For the paired print show the pad to the eye.
   const check=kind==='pair'?ease(.51,.86,t):.16*sweep;
   bow(g,.463-.31*check,.146-.084*check,.337,-.184+.13*check);
   g.at=.50;g.yaw=-.162+.215*side;
   reach(g,-.09-.07*check,-.296+.239*check+.023*ease(.498,.594,t),.162+.097*check,
    .474-1.57*check,.158,.302+.61*check,.298-.346*pinch);
   break;
  }
  case 'shelter':case 'flower': {
   const lift=ease(.463,.77,t),startle=kind==='shelter'?arc(.455,.637,.685,.956,t):0;
   g.at=.46;g.ear+=.31*startle;g.tail+=.23*startle;
   bow(g,.407-.237*lift-.212*startle,.117-.087*lift,.272-.16*startle,-.137);
   reach(g,-.13-.127*lift,-.265+.29*lift,.183+.042*lift,.178-.996*lift,.24,-.447*lift,.022+.37*pinch);
   break;
  }
  case 'ford':case 'shadow':case 'seat': {
   // Turn back to the last wet step. The delayed shadow gets a quiet
   // invitation; its seat takes the weight a beat later than the feet.
   const look=kind==='ford',sit=kind==='seat',later=ease(.419,.794,t);
   g.yaw=look?1.08*side:.68*side;g.at=look?.56:.58;
   g.tail=-.192*side;
   bow(g,sit?.084:look?.019:.227,sit?.031+.082*later:.068,.233+.136*later,.137*side);
   reach(g,look?-.3:-.201,look?-.093:-.146,.204+.089*later,-.54-.519*pinch,-.35,.414,.076+.332*pinch);
   if(sit)g.work=false;
   break;
  }
  case 'chip': {
   // The broken rim is on the hook side. Incline it into view and
   // inspect the chip in the free hand, never pass through the head.
   bow(g,.077,.032,.237,.398*pinch-.098);
   g.yaw=-.381;g.ear=-.325;g.at=.531;
   reach(g,-.285,.113,.173,-.635,.37,.672,.315);
   break;
  }
  case 'write': {
   const line=ease(.416,.82,t);
   bow(g,.405,.118,.285,-.121+.092*line);
   g.yaw=-.393+.619*line;g.at=.425;
   reach(g,-.217+.289*line,-.213,.196,.204,.54*line-.266,.357,.147);
   break;
  }
  case 'light':case 'ticket': {
   const high=kind==='ticket';
   bow(g,high?-.082:.046,.033,high?-.32:.157,high?.12:-.109);
   g.at=high?.669:.572;
   reach(g,high?-.296:-.162,high?.175:-.104,.185+.053*sweep,-.297-.517*sweep,.14,-.55+.37*sweep,.114+.157*sweep);
   break;
  }
  case 'hull': {
   bow(g,.39,.099,.245,.328-.117*sweep);
   reach(g,-.182,-.15,.257,-.419,.26,.25,.046);
   g.yaw=.423*side;break;
  }
  case 'listen': {
   bow(g,.016,.019,-.124-.181*sweep,.117*side);
   g.ear=.424;g.at=.594;g.yaw=side;
   reach(g,-.26,.104,.184,-.742,-.258,.051,.13);
   break;
  }
 }
 if(quiet){g.tilt*=.62;g.tail=0;g.ear=0;}
 return g;
}

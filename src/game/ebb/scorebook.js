// Timing vocabulary. Every action has a tell, a live interval and a recovery.
export const mob=(zh,hp,poise,r,speed,turn,model,reward,book,posture,traits={})=>({
  delta:true,zh,hp,poise,r,speed,turn,model,reward,book,posture,...traits,
});
export const boss=(zh,epithet,hp,poise,r,speed,turn,model,book,posture,part,traits={})=>({
  ...mob(zh,hp,poise,r,speed,turn,model,38+book,book,posture,traits),
  epithet,boss:true,second:part,threshold:.562,
});

export const arc=(name,wind,recovery,reach,spread,power,extra={})=>({name,type:'arc',wind,release:.162,recovery,reach,spread,power,...extra});
export const lunge=(name,wind,recovery,reach,width,power,extra={})=>({name,type:'line',wind,release:.367,recovery,reach,width,power,...extra});
export const blast=(name,wind,recovery,reach,power,extra={})=>({name,type:'burst',wind,recovery,release:.149,reach,power,red:true,...extra});
export const fan=(name,wind,recovery,shots,angle,speed,power,extra={})=>({name,type:'fan',wind,recovery,release:.146,shots,angle,speed,power,reach:13,...extra});


// Presentation only: outgoing variants are assigned after collision/armor,
// then shaped by the actual result, never an input prediction.
const paper=new Set(['Tadpole','Kite','Moth','Postmistress','Lampcutter','Reelrunner','Tassel','Stilt','WingFan','Pinhole']);
const china=new Set(['Snail','Twins','Inkstone','Glazier','WhiteWolf','SnowBride','Frost','Porcelain','Ceramic']);
const wood=new Set(['Hound','Hauler','NailSeal','Warden','Carillon','GateWeight','TideGaugeKeeper','Strings','Dancer']);
export function materialFor(model){
 return paper.has(model)?'paper':china.has(model)?'china':wood.has(model)?'wood':'metal';
}
export function readImpact(v,blocked,amount,opened){
 if(blocked||!amount)return 'glance';
 if(v.execute&&opened)return 'break';
 if(v.heavy)return 'weight';
 return v.cast?'cast':'edge';
}
const pack=(width,blur,glow,parts)=>Object.freeze({width,blur,glow,parts});
export const rings=Object.freeze({
 glance:pack(.58,.228,.176,2),edge:pack(.76,.296,.195,3),cast:pack(.91,.353,.204,4),
 weight:pack(1.03,.473,.327,6),break:pack(1.21,.561,.406,7),
 guard:pack(.96,.449,.302,7),perfect:pack(1.239,.556,.42,10),
 chip:pack(.733,.259,.181,2),wound:pack(.855,.292,.287,4),
});
export const reactionLook=f=>Object.hasOwn(rings,f?.response)?rings[f.response]:null;
export function keepTell(s){
 const p=s.p;
 if(s.enemies.some(e=>e.hp&&e.attack?.cue&&Math.hypot(e.x-p.x,e.y-p.y)<13.2))return true;
 return !!s.fight?.strokes?.some(z=>!z.cut&&z.wind-z.t<.265&&z.wind>z.t&&z.t>=(z.veiled||0)&&
   Math.hypot(z.x-p.x,z.y-p.y)<Math.min(14.9,z.r+3.44));
}

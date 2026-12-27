export const paperHomeRoom='NameEaves';
export const paperHomeAt=Object.freeze([290,-128]);
export const paperGates=Object.freeze({reaching:2048,returning:4096,keeping:8192});
export const paperRack=Object.freeze({x:-1.231,y:-1.871});
export const paperCourtyard=Object.freeze([[-5.22,-3.98,.58],[-5.13,3.971,.62],[5.74,-3.859,.56],[5.877,4.271,.62]]);
export const paperStations=Object.freeze({
 return:{desk:[-2.93,3.74],recipient:[3.11,-4.92],yaw:-.434,pigment:'c3e5d5'},
 archive:{desk:[-4.08,-2.18],recipient:[5.77,3.65],yaw:.349,pigment:'efd29a'},
});
// Mount the spring tray on the existing mooring, clear of the return
// path. The earlier paper court keeps its own bench and fixture positions.
export const springPaperStations=Object.freeze({
 archive:paperStations.archive,
 return:Object.freeze({...paperStations.return,desk:Object.freeze(paperCourtyard[1].slice(0,2)),yaw:-.246})
});
export const paperDesk=(s,key)=>(s.spring?springPaperStations:paperStations)[key].desk;
// Keep the response beyond the reaching paw so the body stays clear.
export const springReplyOffset=Object.freeze({
 archive:Object.freeze([-1.34,-.96]),return:Object.freeze([-1.61,-1.13])
});
export const paperRoutes=Object.freeze({
 return:{to:'Dewfall',verb:'把原纸投入归家灯架',gate:paperGates.returning,tone:'#d0f1df',receiver:'低凳上的原纸',hand:'她把原纸藏进凳底的槽，留了半截纸角在外。那不是退一封信：孩子以后回来，得有地方把自己的名字接住。',relayLine:'原纸穿过矮窗，夹上灯架。它朝低凳那边去，纸角露出来，家里的人就认得。',line:'她摸了摸纸角，先没有看名字。家里有一张低凳，孩子够不到，所以凳脚一直没换。'},
 archive:{to:'Aurora',verb:'把城簿副页夹到晴窗',gate:paperGates.keeping,tone:'#ffe1aa',receiver:'晴窗下的存页',hand:'看窗的人把自己的名字移到靠下那一格。小孩不用再踮脚报给旧值闸人听；从今天起，路过的人都能看到这一行。',relayLine:'副页穿进晴窗。纸边有一处刻意没写满，正好留给亲口报出自己名字的人。',line:'你把副页挂起来。风只吹乱了最左一列，其余人第一次按照自己报的名字站在一起。'},
});

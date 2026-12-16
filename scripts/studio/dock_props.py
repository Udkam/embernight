"""Opening miniature: medicine parcel, sibling rain-capes and a folded boat.
Every origin belongs to a physical joint in the existing quayside scene.
"""
from pottery import *

def paper_boat():
    root=Group('PaperFerry')
    b=Batch('FoldUnder',root)
    b.box((0,0,-.022),(.329,.185,.073),PORCELAIN,.018)
    for side in (-1,1):
        with b.at((0,side*.095,.008),(pi/2-.36*side,0,0)):
            b.plate([(-.286,.113),(.151,-.085),(-.172,-.085)],-.009,.009,RED if side==-1 else GOLD)
            b.plate([(-.182,-.084),(.146,-.089),(.289,.119)],-.022,-.007,PORCELAIN)
        b.rod((side*.213,0,-.019),(side*.278,0,.121),.017,BRASS,5,.008)
    with b.at(ZERO,(pi/2,0,0)):
        b.plate([(-.219,.023),(.151,.014),(.04,.226)],-.019,.018,GOLD)
        b.plate([(-.021,.017),(.194,.014),(.04,.226)],-.02,.025,WHITE,glow=.187)
    b.tube([(-.271,0,.098),(-.14,0,-.065),(.133,0,-.069),(.289,0,.104)],.018,COPPER,5)
    b.facade((.101,-.128,.021),.029,.028,RED,8)
    return root

def remedy():
    root=Group('MedicineSeal')
    b=Batch('ReceiptWrap',root)
    # Replacement straw cushion and two cross-tied glazed pill jars.
    b.box((0,0,.838),(.864,.579,.125),WOOD,.038)
    b.box((.005,-.063,.919),(.752,.495,.096),PORCELAIN,.024)
    for i,x in enumerate([-.183,.183]):
        with b.at((x,-.029,.956),(0,(-1 if i else 1)*.048,0)):
            b.turn(ZERO,[(0,.12),(.034,.139),(.207,.143),(.234,.123),(.281,.078),(.332,.08)],'477d67' if i else 'f2d89b',12)
            b.disk((0,0,.35),.088,.069,WOOD,10,.007)
            b.disk((0,0,.296),.093,.023,GOLD,12)
            b.facade((0,-.138,.134),.084,.02,RED,8)
            b.rod((-.042,-.155,.16),(.042,-.155,.16),.013,LIGHT,5)
            b.rod((0,-.155,.076),(0,-.155,.173),.014,LIGHT,5)
    for sign in (-1,1):
        b.tube([(sign*.455,-.027,.248),(sign*.485,-.01,.887),(sign*.392,-.029,.981),(sign*.262,-.064,1.328),
                 (sign*.187,-.029,1.402),(.026,-.052,1.393)],.026,RED,7)
    b.box((0,-.415,.519),(.063,.043,.957),RED,.012)
    b.tube([(0,-.41,.929),(0,-.278,1.083),(0,-.238,1.367),(.021,-.072,1.394),(0,.17,1.271),
            (.023,.377,.956),(.018,.403,.08)],.024,RED,7)
    b.facade((0,-.443,.427),.145,.052,RED,12)
    b.facade((0,-.477,.427),.089,.018,GOLD,12)
    b.box((0,-.489,.427),(.119,.027,.031),RED)
    for sign in (-1,1):
        with b.at((0,-.212,1.371)):
            b.tube([(0,0,0),(sign*.159,.001,.089),(sign*.228,.012,.048),(sign*.199,-.044,-.035),
                    (sign*.064,-.021,-.011)],.021,RED,6)
    badge=Batch('MedicineTag',root,(.042,-.235,1.386))
    with badge.at((.135,-.071,-.359),(-.29,-.361,0)):
        badge.box(ZERO,(.211,.025,.749),WHITE,.008)
        badge.box((0,-.017,.297),(.168,.028,.057),COPPER)
        for i in range(3):
            badge.box((-.015,-.017,.154-i*.115),(.116-i*.018,.024,.021),BLUE)
        badge.facade((.02,-.032,-.268),.059,.022,RED,8)
    return root

def cape(i):
    root=Group('CatCape' if i==0 else 'PlumCape')
    b=Batch('CapeTrim'+str(i),root)
    tint=BLUE if not i else COAL
    with b.at((0,.01,.521)):
        b.turn(ZERO,[(0,.244),(.071,.242),(.14,.159)],tint,10)
        b.disk((0,0,.012),.245,.033,GOLD,10)
        b.ball((0,-.244,.039),.059,COPPER,7,5)
        b.ball((0,-.276,.039),.042,SEA if not i else LIGHT,7,5,glow=.45)
    if not i:
        for j in (-1,1):
            with b.at((j*.177,0,1.027),(pi/2,0,0)):
                b.plate([(-.086,-.016),(.1,-.026),(j*.091,.194)],-.053,.051,GOLD)
                b.plate([(-.043,.02),(.069,.004),(j*.086,.153)],.05,.057,COAL)
        b.rod((-.227,-.245,.919),(.227,-.245,.922),.016,PORCELAIN,6)
    else:
        for a in ring(5):
            b.ball((.139+.056*cos(a),-.207,1.027+.062*sin(a)),(.045,.039,.046),RED,7,5,glow=.1)
        b.ball((.139,-.246,1.027),.041,LIGHT,7,4)
        for j in (-1,1):
            b.tube([(j*.229,-.049,.856),(j*.297,-.032,.791),(j*.289,-.121,.645)],.034,COAL,6)
            b.ball((j*.289,-.121,.645),.043,RED,7,4)
    return root

def cord():
    root=Group('WinchThread')
    b=Batch('Hemp',root)
    # Pivot on the crate knot. One end loops over the nearest spoke.
    points=[(-.012,-.197,.016),(-.133,-.334,.018),(-.373,-.586,-.149),(-.547,-.867,-.136),
            (-.623,-1.222,.038),(-.658,-1.39,.046),(-.682,-1.441,-.084),(-.622,-1.383,-.151),
            (-.48,-1.302,-.302)]
    b.tube(points,.034,RED,7)
    b.tube([(x+.031,y,z+.007) for x,y,z in points],.011,LIGHT,5)
    b.ball((-.48,-1.302,-.302),.078,GOLD,8,5)
    return root

def models():
    return [paper_boat(),remedy(),cord(),cape(0),cape(1)]

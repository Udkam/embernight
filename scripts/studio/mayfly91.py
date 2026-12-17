"""Mayfly: a tidal net rack, the six night lamps and two actual river routes."""
from pottery import *

REED='a68b58'
BAMBOO='727956'
STONE='3c5654'
WET='253c3d'
LIME='b8aa80'
ROPE='a69977'
BRASS='b69b6a'
COTTON='917d65'

def rack():
    root=Group('MayflyNetRack91')
    timber=Batch('MayflyBentReedStand91',root)
    for i,x in enumerate((-2.79,-.91,.87,2.76)):
        top=2.31+.11*cos(i*1.3)
        timber.rod((x,-.63,-1.67),(x-.067,-.55,1.95),.078,STONE,9,.051)
        timber.rod((x,.67,-1.41),(x-.084,.57,1.39),.072,BAMBOO,9,.045)
        timber.tube([(x-.08,.58,1.39),(x-.064,.42,1.78),(x-.01,.02,top),
                     (x,-.29,2.22),(x+.053,-.62,1.97)],.046,BAMBOO,8)
        timber.rod((x-.12,-.56,.39),(x+.045,-.548,1.28),.027,REED,7)
        for j in range(3):
            timber.rod((x-.097,-.72,1.58+j*.032),(x+.087,-.783,1.582+j*.031),.0128,ROPE,6)
    timber.tube([(-3.11,-.498,1.91),(-.95,-.432,2.009),(1.02,-.52,1.98),(3.02,-.54,1.85)],.055,BAMBOO,8)
    timber.tube([(-3.04,.42,1.73),(-.89,.482,1.85),(1.03,.438,1.791),(2.92,.41,1.68)],.047,BAMBOO,8)
    # Scalloped reeds make a partial roof over the drying net. Their ends
    # are deliberately irregular so the silhouette isn't a rectangular block.
    for j in range(12):
        x=-2.9+.517*j
        d=cos(j*1.38)
        timber.tube([(x,-.48,1.98+.061*d),(x+.047,-.19,2.253+.058*d),
                     (x+.072,.105,2.223+.076*d),(x+.155,.41,1.841+.138*d)],
                    .029+(.007 if j%3==0 else 0),REED if j%4 else BAMBOO,7)
    tarp=Batch('MayflyRainCape91',root)
    # One canvas strip held above the mend, not a tiled wall. Leave a third
    # of the bent bamboo and the sagged net fully exposed to the bank.
    with tarp.at((-.66,-.212,2.237),(.36,0,0)):
        tarp.plate([(-2.17,-.321),(-1.63,-.358),(-.27,-.347),(.536,-.322),
                    (1.866,-.239),(1.728,.234),(.748,.313),(-.225,.352),(-1.534,.279),(-2.211,.22)],
                   -.017,.029,'b9a671')
        tarp.plate([(1.15,-.282),(1.863,-.242),(1.715,.228),(1.246,.269)],
                   .024,.042,'8e8670')
        tarp.tube([(-2.18,-.321,.036),(-1.63,-.352,.033),(-.28,-.337,.048),
                   (.56,-.312,.038),(1.857,-.238,.039)],.018,'ede0ae',7)
        tarp.tube([(-2.17,.21,.04),(-1.54,.276,.038),(-.2,.346,.043),(.745,.308,.038),(1.727,.229,.038)],
                   .013,'5e644f',7)
        for j in range(8):
            x=-1.973+.5*j
            tarp.tube([(x,-.247,.033),(x-.032,-.096,.04),(x+.021,.062,.041),(x+.039,.234,.036)],
                      .009,'7e7561' if j%3 else 'f1daa5',5)
    cloth=Batch('MayflyMendedNet91',root)
    for i in range(17):
        x=-2.83+i*.348
        k=sin(i*.93)
        cloth.tube([(x,-.51,1.94+.062*k),(x-.037,-.575,1.66-.073*k),(x+.082,-.604,1.25),
                   (x+.163,-.619,.86+.098*k),(x+.17,-.603,.59+.1*k)],.009+(.003 if i%4==0 else 0),ROPE,5)
    for j in range(6):
        z=1.65-j*.196
        cloth.tube([(-2.77,-.594,z+.039),(-1.27,-.62,z-.045),(.097,-.65,z-.11),
                    (1.58,-.625,z-.04),(2.86,-.581,z+.059)],.013 if j in (1,5) else .009,COTTON,6)
    cloth.plate([(-1.0,-.617),(-.25,-.668),(-.26,-.521),(-1.02,-.52)],1.11,1.132,'ad886b')
    for j,x in enumerate((-2.66,-1.81,-.17,.38,1.36,2.71)):
        cloth.ball((x,-.613,.54+.067*cos(j*.931)),(.062,.067,.11),'b0885a' if j%3==0 else WET,8,5)
    for x,z in [(-2.39,1.22),(2.48,1.414)]:
        cloth.rod((x,-.584,z+.511),(x,-.608,z+.17),.017,BRASS,7)
        cloth.ball((x,-.625,z-.11),(.151,.154,.065),'5d5850',10,5)
        cloth.ball((x,-.625,z+.035),(.126,.128,.179),'e0b67a',11,7,glow=.29)
        cloth.ball((x,-.625,z+.181),(.155,.148,.065),'85744d',10,5)
    # A few long wet blades grow from the pile feet, not from the walkable deck.
    reed=Batch('MayflyRushCurve91',root)
    for j in range(11):
        x=2.12+j*.093
        y=.432+.112*sin(j*2.13)
        h=.397+.289*cos(j*.62)
        reed.tube([(x,y,-.4),(x+.048,y,.10),(x+.153,y-.073,.31+h*.39),(x+.31,y-.13,.58+h)],.012,
                 BAMBOO if j%3 else REED,6)
    return root

def lamps():
    root=Group('MayflySixLamps91')
    b=Batch('MayflyStoneLampStand91',root)
    b.plate([(-.68,-.31),(-.47,-.53),(.49,-.59),(.66,-.28),(.58,.34),(.38,.48),(-.55,.39),(-.65,.16)],
            0,.155,STONE)
    b.plate([(-.58,-.31),(-.43,-.47),(.45,-.5),(.56,-.26),(.49,.3),(.35,.411),(-.46,.32),(-.56,.14)],
            .148,.279,WET)
    b.rod((-.55,.29,.264),(.52,.27,.264),.018,LIME,6)
    marks=((-0.45,-.31,.751),(-.17,-.36,.889),(.168,-.36,1.039),(.462,-.268,.827),
           (.264,.271,.763),(-.292,.267,.506))
    for i,(x,y,z) in enumerate(marks):
        b.rod((x*.69,y*.76,.23),(x,y,z-.13),.029,BRASS,7,.021)
        b.ball((x,y,z-.158),(.107,.101,.055),'785945',9,5)
        lantern=Batch('MayflyWick91_'+str(i),root,(x,y,z))
        lantern.ball((0,0,.015),(.089,.087,.148),'f1b66e' if i<5 else 'efdc9c',10,6,glow=.44 if i<5 else .59)
        lantern.rod((0,0,.155),(0,0,.21),.021,COTTON,7)
        for j in (-1,1):
            lantern.tube([(j*.084,0,-.094),(j*.106,0,-.008),(j*.084,0,.086),(j*.024,0,.157)],.014,BRASS,6)
        lantern.ball((0,0,-.101),(.103,.097,.042),BRASS,9,5)
    b.tube([(-.64,.239,.214),(-.52,.38,.373),(-.43,.423,.51),(-.14,.406,.691)],
           .039,BAMBOO,8)
    b.tube([(-.43,.43,.42),(-.35,.418,.535),(-.249,.362,.621)],.024,BAMBOO,7)
    return root

def slip():
    root=Group('MayflyLampSlip91')
    b=Batch('MayflyLampSlipStone91',root)
    b.plate([(-.387,-.249),(.379,-.298),(.421,.094),(.209,.271),(-.37,.187)],0,.081,STONE)
    b.plate([(-.292,-.224),(.253,-.246),(.29,.141),(.148,.216),(-.298,.131)],.074,.101,LIME)
    for i,(x,y) in enumerate(((-.21,-.14),(-.049,-.143),(.112,-.144),(.182,-.042),(.079,.056),(-.098,.047))):
        b.ball((x,y,.104),(.035,.036,.015), '6c6149' if i<5 else 'b7885f',8,4)
    b.tube([(-.266,.013,.108),(-.182,.105,.108),(-.049,.067,.108),(.097,.157,.106),(.236,.08,.106)],.009,WET,5)
    return root

def sill(top):
    root=Group('Mayfly'+('Petal' if top else 'Paper')+'Sill91')
    b=Batch(root.name+'Inlay',root)
    b.plate([(-.553,-.228),(.5,-.244),(.536,.159),(.437,.239),(-.534,.228)],-.017,0,WET)
    if top:
        for j in range(7):
            t=j*6.2831853/7
            n=(cos(t),sin(t))
            b.rod((.067*n[0],.067*n[1],.002),(.177*n[0],.177*n[1],.006),.014,BRASS,6)
        b.ball((0,0,.002),(.043,.044,.012),LIME,8,4)
    else:
        b.plate([(-.233,-.093),(.26,-.105),(.25,.088),(-.186,.101)],-.001,.006,LIME)
        b.rod((-.192,-.065,.008),(.296,-.044,.008),.011,REED,6)
        b.rod((-.159,.049,.008),(.199,.067,.008),.010,STONE,6)
    return root

def models():
    yield rack()
    yield lamps()
    yield slip()
    yield sill(True)
    yield sill(False)

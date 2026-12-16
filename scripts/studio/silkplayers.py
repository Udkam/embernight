"""Theater of rain: enamel performer, street parasol and captive rain carp."""
from inlets import *

PEONY='da285d'
VERMILION='fc4753'
VELVET='51133c'
MIDNIGHT='24214c'
TURQ='29adbb'
JADELINE='70fff3'
SAKE='ffd69e'
BLOSSOM='ffb7bc'

def spokes(b,r,n,double=False):
    # Alternating silk gores on a folded, conical canopy.
    with b.at(scale=(r,r,r)):
        for j,a in enumerate(ring(n)):
            colors=(PEONY,VELVET,'942654',MIDNIGHT) if double else ('273d76','3d69a1',TURQ,MIDNIGHT)
            with b.at(rot=(0,0,a)):
                half=pi/n
                with b.at(rot=(0,.39,0)):
                    b.plate([(.004,0),(1.033,-1.033*sin(half)),(.982,0),(1.033,1.033*sin(half))],
                            -.024,.008,colors[j%4])
                    b.plate([(.681,-.682*sin(half)),(.758,-.626*sin(half)),(.919,0),(.766,.61*sin(half)),(.681,.682*sin(half)),(.799,0)],
                            .009,.02,BLOSSOM if double and j%2 else JADELINE,glow=.536)
                    b.rod((.129,0,.012),(.981,0,.01),.016,SAKE,6,.006)
                    if j%2==0:
                        b.plate([(.391,0),(.579,-.092),(.731,0),(.493,.089)],.013,.026,'f86880' if double else '3e2675')
                q=(.956,.956*sin(half),-.387)
                b.rod((0,0,-.028),q,.016,GOLD,6)
                b.rod((0,0,-.48),(.49,.5*sin(half),-.222),.014,MIDNIGHT,6)
                b.ball(q,.031,WHITE,7,4,glow=.43)
                if j%2:
                    b.rod(q,(q[0],q[1],-.537),.008,SAKE,6)
                    b.rod((q[0],q[1],-.538),(q[0],q[1],-.677),.031,PEONY if double else JADELINE,7,.015,glow=.608)
        b.disk((0,0,.019),.149,.082,GOLD,11,.023)
        b.turn(ZERO,[(.043,.097),(.102,.059),(.144,.087),(.245,.014)],MIDNIGHT,10)
        b.ball((0,0,.217),.047,JADELINE,9,5,glow=.821)

def brolly():
    root=Group('Brolly')
    b=Batch('BrollyGrip',root,(0,0,.886))
    b.rod((0,0,-.611),(0,0,.53),.043,BRASS)
    b.tube([(0,0,-.511),(0,-.04,-.717),(0,-.187,-.786),(0,-.308,-.707),(0,-.279,-.507)],.05,GOLD,8)
    b.turn(ZERO,[(-.381,.072),(-.277,.231),(.017,.226),(.12,.193)],MIDNIGHT,12)
    for z in [-.312,.041]:
        b.disk((0,0,z),.232,.056,PEONY,11)
    b.ball((0,-.159,-.126),(.136,.12,.136),GOLD)
    b.ball((0,-.243,-.126),(.093,.076,.093),PEONY,9,5,glow=1.62)
    spokes(Batch('BrollySilk',b.node,(0,0,.562)),.843,12)
    return root

def koi():
    root=Group('Koi')
    b=Batch('KoiGill',root,(0,-.174,.897))
    b.ball(ZERO,(.376,.617,.361),'23476e',14,9)
    b.ball((.009,-.258,-.012),(.363,.423,.343),SAKE)
    b.ball((.007,-.412,.209),(.246,.211,.129),PEONY,11,7)
    for side in [-1,1]:
        b.ball((side*.279,-.434,.027),.118,MIDNIGHT,10,7)
        b.ball((side*.333,-.492,.048),.074,JADELINE,9,6,glow=.983)
        b.tube([(side*.094,-.59,-.048),(side*.228,-.798,-.065),(side*.373,-.781,.059),(side*.483,-.641,.097)],.012,GOLD,6)
        for j in range(4):
            for i in range(3):
                h=.065+i*.091
                with b.at((side*(.356-h*h*1.711-j*j*.0056),-.099+j*.123-i*.017,h),(0,side*(1.473-i*.356),.26*j*side)):
                    b.disk((0,0,0),.081,.025,[PEONY,GOLD,JADELINE][(i+j)%3],8)
        f=Batch('KoiFin'+('R' if side>0 else 'L'),b.node,(.262*side,-.106,-.084))
        with f.at(rot=(0,.391*side,0)):
            f.plate([(0,0),(.15*side,-.043),(.543*side,.237),(.662*side,.602),(.34*side,.471),(.076*side,.293)],-.021,.025,PEONY)
            for i in range(3):
                f.rod((0,0,.03),((.363+i*.126)*side,.298+i*.117,.033),.015,BLOSSOM,6,.008,glow=.28)
    with b.at((0,0,.244),(0,pi/2,0)):
        b.plate([(0,-.296),(-.221,.053),(-.295,.495),(-.189,.392),(-.166,.6),(.05,.362)],-.04,.04,'f2727c')
    b.facade((0,-.645,-.067),.089,.144,VERMILION)
    tail=Batch('KoiTail',b.node,(0,.337,-.017))
    tail.rod(ZERO,(0,.648,0),.295,'365f76',12,.067)
    for i in range(3):
        tail.facade((0,i*.176+.15,0),.28-i*.066,.062,GOLD,11)
    rudder=Batch('KoiFan',tail.node,(0,.592,0))
    for side in [-1,1]:
        with rudder.at(rot=(0,side*1.128,0)):
            rudder.plate([(-.036,0),(.042,-.084),(.297,.203),(.426,.731),(.253,.588),(.118,.659),(.022,.341)],-.035,.018,JADELINE,glow=.395)
            rudder.plate([(.027,0),(.224,.168),(.346,.481),(.153,.321),(.067,.451)],.019,.033,'33729e')
    return root

def weaver():
    root=Group('Weaver')
    torso=Batch('WeaverWaist',root,(0,0,1.479))
    b=torso
    b.turn(ZERO,[(-.201,.334),(.085,.224),(.428,.438),(.532,.353),(.598,.211)],MIDNIGHT,12)
    b.turn(ZERO,[(-.041,.303),(.052,.312),(.159,.296)],PEONY,12)
    for i in [-1,1]:
        b.tube([(i*.093,-.248,.166),(-i*.163,-.331,.374),(-i*.223,-.273,.512),(-i*.212,.039,.581)],.042,SAKE,6)
    b.ball((0,-.312,.103),(.101,.079,.126),JADELINE,8,5,glow=1.054)
    # Overlapping embroidered lapels. Long skirt has a dark lining.
    b.turn(ZERO,[(-1.073,.627),(-.923,.59),(-.468,.391),(-.126,.274)],VELVET,12)
    for j,a in enumerate(ring(10)):
        with b.at(rot=(0,0,a)):
            r=.221 if j%2 else .176
            with b.at((0,-.314,-.112),(1.218,0,0)):
                b.plate([(-.092,0),(-.091,-.226),(0,-.25),(.091,-.226),(.092,0)],-.042,.017,PEONY)
            with b.at((0,-.319,-.121),(1.218,0,0)):
                b.plate([(-.081,0),(-r,-.817),(.014,-1.27),(r,-.819),(.071,0)],-.024,.023,
                        '7a2857' if j%2 else MIDNIGHT)
                b.plate([(-r,-.826),(.008,-1.248),(r,-.826),(.016,-1.04)],.024,.048,JADELINE if j%2 else PEONY,glow=.674)
                b.plate([(-.017,-.231),(-.091,-.829),(.06,-.689)],.027,.039,SAKE)
    # The lacquer opera mask rests above a scalloped collar.
    h=Batch('WeaverMask',torso.node,(0,0,.624))
    h.ball((0,.093,.363),(.509,.474,.483),MIDNIGHT)
    h.ball((0,-.243,.327),(.419,.347,.411),SAKE,16,10)
    with h.at((0,-.558,.272),(pi/2,0,0)):
        for i in (-1,1):
            h.plate([(i*x,z) for x,z in [(.021,.066),(.223,.149),(.379,.213),(.261,.028),(.107,-.018)]],-.044,.04,MIDNIGHT)
            h.plate([(i*x,z) for x,z in [(.067,.067),(.274,.121),(.185,.032),(.093,.028)]],.041,.056,PEONY,glow=.884)
            h.plate([(i*x,z) for x,z in [(.149,-.025),(.256,.009),(.106,-.147)]],-.056,.008,PEONY)
        h.plate([(-.061,.212),(0,.301),(.059,.212),(0,.131)],-.045,.046,VERMILION)
    for side in (-1,1):
        h.ball((side*.429,.067,.613),.261,MIDNIGHT,11,7)
        h.tube([(side*.311,-.275,.622),(side*.545,-.226,.762),(side*.755,-.169,1.151)],.042,GOLD,7)
        for j in range(4):
            h.ball((side*(.49+.112*cos(j*1.57)),-.228,.613+.119*sin(j*1.57)),.111,PEONY if j%2 else BLOSSOM,8,5)
        h.ball((side*.482,-.304,.619),.087,GOLD,8,5)
        h.rod((side*.594,-.196,.614),(side*.635,-.196,-.023),.016,GOLD,6)
        h.turn((side*.635,-.196,.082),[(-.24,.061),(-.056,.03),(.028,.071),(.083,.031)],JADELINE,8,glow=.662)
    # Folding parasol above the left shoulder. Umbrella shaft remains at full length as it closes.
    parasol=Batch('WeaverStave',torso.node,(-.689,-.675,.057))
    parasol.rod((0,0,-.608),(0,0,2.921),.057,BRASS)
    parasol.disk((0,0,-.618),.1,.118,JADELINE,10)
    spokes(Batch('WeaverSilk',parasol.node,(0,0,2.913)),1.482,16,True)
    for side in [-1,1]:
        suf='R' if side==1 else 'L'
        arm=Batch('WeaverArm'+suf,torso.node,(side*.327,0,.442))
        arm.ball(ZERO,.203,PEONY,12,6)
        arm.rod(ZERO,(side*.362,-.154,-.556),.151,MIDNIGHT,9,.242)
        sleeve=Batch('Cuff'+suf,arm.node,(side*.362,-.154,-.556))
        sleeve.rod(ZERO,(0,-.418,.127),.223,PEONY,10,.275)
        sleeve.rod((0,-.384,.103),(0,-.452,.132),.294,GOLD,10)
        sleeve.ball((0,-.521,.171),.159,MIDNIGHT,10,6)
        with sleeve.at((0,-.436,.136),rot=(pi/2,0,0)):
            sleeve.plate([(-.21,-.12),(-.11,-.926),(-.187,-1.227),(.041,-1.013),(.224,-.442),(.118,-.048)],-.031,.02,VELVET)
            sleeve.plate([(-.11,-.916),(-.177,-1.194),(.032,-.99),(.198,-.458)],.027,.038,PEONY)
            for j in [-1,0,1]:
                sleeve.rod((.046*j,-.171,.041),(.126*j,-.721+.231*j,.048),.016,SAKE,6,.006)
        if side==1:
            sleeve.rod((0,-.463,.159),(0,-1.829,.291),.051,JADELINE,8,.006,glow=.91)
            sleeve.rod((0,-.537,.172),(0,-.315,.116),.068,GOLD,8)
            with sleeve.at((0,-.256,.097),(0,pi*.5,0)):
                sleeve.hoop(ZERO,.122,.032,GOLD,11)
        ribbon=Batch('Pennon'+suf,torso.node,(side*.217,.236,.432))
        with ribbon.at(rot=(0,side*.38,side*.819)):
            ribbon.plate([(-.047,-.05),(-.247,.9),(-.114,1.541),(-.174,2.004),(.066,1.864),(.212,2.13),(.116,1.219),(.145,.54),(.027,-.057)],-.036,.034,PEONY)
            ribbon.plate([(-.039,.329),(-.101,.923),(.043,1.782),(.041,1.405)],.035,.049,SAKE)
    return root

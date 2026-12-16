"""Original metre-scale silhouettes for the cross-bank edition.
Rig names match the runtime and every leaf can be inspected in Sculta.
"""
from pottery import *

LACQUER="293542"
PAPER="e9d6af"
WAX="ab5c49"
RIME="6e93a1"
BRASS="b9a373"
FELT="5f4c55"
INK="1d2b34"
JUNIPER="4b7264"


def binder():
    root=Group("MountBinder")
    b=Batch("MountBinderBody",root,(0,0,1.011))
    b.turn(ZERO,[(-.83,.668),(-.64,.552),(-.21,.337),(.34,.488),(.45,.316)],JUNIPER,12)
    b.box((0,-.296,.06),(.423,.179,.76),PAPER,b=.043)
    for side,n in [(-1,"L"),(1,"R")]:
        f=Batch("MountBinderLeg"+n,b.node,(side*.238,0,-.632))
        f.box((0,-.15,-.239),(.291,.522,.193),INK,b=.045)
        a=Batch("MountBinderArm"+n,b.node,(side*.432,.014,.256))
        a.rod(ZERO,(side*.371,-.384,-.18),.161,JUNIPER,10,.062)
        a.ball((side*.386,-.403,-.191),.133,PAPER,10,6)
        for j in range(3):
            a.rod((side*(.428+j*.029),-.435,-.409),(side*(.453+j*.029),-.457,.351),.061-j*.009,BRASS,8,.024)
        rr=Batch("MountBinderTail"+n,b.node,(side*.23,.378,.169))
        rr.rod((0,0,-.532),(0,0,.939),.143,PAPER,12,.039)
        rr.rod((0,0,-.6),(0,0,-.427),.157,WAX,12,.022)
        rr.rod((0,0,.851),(0,0,.983),.177,INK,12,.031)
    h=Batch("MountBinderHead",b.node,(0,0,.586))
    h.ball((0,-.059,.13),.311,PAPER,10,8)
    h.disk((0,0,.335),.484,.125,INK,10,.039)
    h.box((0,-.299,.161),(.279,.085,.063),RIME,b=.015)
    return root


def tailor():
    root=Group("ShadeTailor")
    b=Batch("ShadeTailorBody",root,(0,0,1.171))
    b.turn(ZERO,[(-.928,.443),(-.752,.64),(-.34,.302),(.2,.396),(.433,.284)],FELT,14)
    for side,n in [(-1,"L"),(1,"R")]:
        f=Batch("ShadeTailorLeg"+n,b.node,(side*.169,-.01,-.58))
        f.rod((0,0,.07),(side*.097,0,-.388),.119,LACQUER,8,.043)
        f.box((side*.101,-.173,-.391),(.194,.467,.123),INK,b=.03)
        a=Batch("ShadeTailorArm"+n,b.node,(side*.395,.028,.287))
        a.rod(ZERO,(side*.28,-.385,-.118),.147,FELT,12,.044)
        a.rod((side*.28,-.385,-.118),(side*.455,-.592,.112),.094,RIME,10,.047)
        a.ball((side*.455,-.592,.112),.113,PAPER,10,6)
        r=Batch("ShadeTailorTail"+n,b.node,(side*.161,.283,.17))
        r.plate([(0,0),(.313*side,.42),(.294*side,1.278),(.072*side,.995)],.004,.048,LACQUER)
        r.rod((.041*side,.032,.022),(.204*side,1.033,.027),.025,BRASS,7)
        for j in range(4):
            a.rod((side*.453,-.511,.13+j*.073),(side*.541,-.59,.13+j*.073),.017,BRASS,6)
    h=Batch("ShadeTailorHead",b.node,(0,-.053,.561))
    h.ball((0,0,.133),.277,PAPER,12,7)
    h.disk((0,0,.319),.353,.159,FELT,12,.04)
    h.box((0,-.26,.179),(.326,.071,.053),INK,b=.022)
    h.rod((-.302,0,.33),(.31,0,.416),.042,BRASS,8,.03)
    return root


def cutter():
    root=Group("Lampcutter")
    b=Batch("LampcutterBody",root,(0,0,1.478))
    b.turn(ZERO,[(-1.33,.72),(-.93,.638),(-.27,.324),(.495,.556),(.613,.333)],LACQUER,14)
    for side,n in [(-1,"L"),(1,"R")]:
        a=Batch("LampcutterArm"+n,b.node,(side*.511,0,.414))
        a.rod(ZERO,(side*.479,-.51,-.209),.207,FELT,12,.085)
        a.ball((side*.521,-.552,-.11),.159,PAPER,12,7)
        a.rod((side*.521,-.552,-.11),(side*.721,-1.043,.321),.105,INK,9,.035)
        a.plate([(side*.71,-1.032),(side*.915,-1.82),(side*.979,-1.498),(side*.852,-.967)],.303,.361,BRASS)
        b.rod((side*.35,-.244,.311),(side*.439,-.03,-1.041),.078,BRASS,8)
        r=Batch("LampcutterTail"+n,b.node,(side*.301,.316,.303))
        r.plate([(0,0),(.667*side,.301),(.88*side,1.61),(.209*side,1.51)],-.041,.074,WAX)
        f=Batch("LampcutterLeg"+n,b.node,(side*.313,0,-1.017))
        f.box((0,-.231,-.32),(.331,.739,.198),INK,b=.034)
    h=Batch("LampcutterHead",b.node,(0,-.045,.762))
    h.ball((0,-.076,.133),.422,PAPER,12,8)
    h.disk((0,0,.433),.682,.125,INK,14,.042)
    h.box((0,-.446,.195),(.511,.116,.075),WAX,b=.027)
    r=Batch("LampcutterPlate",b.node,(0,.365,.33))
    with r.at((0,0,0),(pi/2,0,0)):r.hoop(ZERO,.538,.111,BRASS,16,7)
    for j in range(8):
        a=j*pi/4
        r.rod((0,.003,0),(.51*cos(a),0,.51*sin(a)),.029,PAPER,6)
    return root


def models():
    return [binder(),tailor(),cutter()]

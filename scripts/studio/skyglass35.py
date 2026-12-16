"""Stone-blue observatory glass, bronze ecliptic rails and a sealed-way station."""
from pottery import *
STONE='355464'
SHALE='283b52'
TEAK='6d4a39'
BRASS='bb925a'
GOLD='ebc787'
MICA='b5d2cb'
DEEP='193344'
INK='151f29'
VIOLET='566484'
LIGHT='6acfc3'
WASH='79a6ac'
SALT='e2dac2'

def scope():
    root=Group('SpyglassCrown')
    body=Batch('SpyglassWallBracket',root)
    # On the existing east pier radius; everything wide is above feet.
    body.turn(ZERO,[(.012,.609),(.131,.713),(.245,.562),(.69,.355),(1.16,.273),(1.74,.219),(2.043,.32)],STONE,18)
    for z,r,m in [(.126,.647,SHALE),(.32,.508,BRASS),(.79,.31,DEEP),(1.41,.246,BRASS),(1.91,.345,GOLD)]:
        body.hoop((0,0,z),r,.031,m,21,8)
    for a in [0,2.0943,4.1888]:
        from math import sin,cos
        x,y=cos(a),sin(a)
        body.tube([(x*.58,y*.58,.112),(x*.469,y*.469,.429),(x*.28,y*.28,1.18),(x*.23,y*.23,1.835)],.064,BRASS,10)
    yoke=Batch('SpyglassYoke',root,(0,0,1.99))
    for s in [-1,1]:
        yoke.tube([(s*.32,.05,-.102),(s*.552,.063,.287),(s*.472,.076,.617)],.08,BRASS,10)
        yoke.ball((s*.472,.076,.617),.104,GOLD,10,7)
    tube=Batch('SpyglassPivot',root,(0,.075,2.6))
    with tube.at(ZERO,(pi/2-.19,0,0)):
        rims=[(-.83,.197),(-.58,.25),(-.34,.244),(-.313,.316),(.51,.338),(.728,.444),(.945,.479),(1.07,.49)]
        tube.turn(ZERO,rims,BRASS,20)
        tube.turn(ZERO,[(-.813,.188),(-.448,.225),(-.34,.225)],INK,17)
        tube.turn(ZERO,[(-.31,.318),(-.159,.323),(.403,.327),(.50,.348)],DEEP,19)
        for k,r in [(-.85,.218),(-.35,.264),(.31,.342),(.723,.457),(1.026,.493)]:
            tube.hoop((0,0,k),r,.031,GOLD,22,8)
        tube.turn(ZERO,[(1.061,.421),(1.095,.416),(1.113,.342),(1.121,.102)],WASH,25)
        tube.rod((-.425,0,1.126),(.424,0,1.126),.013,STONE,8)
    mica=Batch('SpyglassLamp',tube.node)
    with mica.at(ZERO,(pi/2-.19,0,0)):
        mica.turn(ZERO,[(1.079,.414),(1.111,.426),(1.124,.334),(1.135,.15)],LIGHT,23)
        mica.hoop((0,0,1.127),.349,.017,MICA,25,7)
    return root

def sill():
    root=Group('SightMirrorSill')
    g=Batch('SightMirrorInlay',root)
    g.turn(ZERO,[(.008,.597),(.063,.784),(.131,.688),(.165,.522)],DEEP,20)
    g.hoop((0,0,.159),.621,.033,BRASS,25,8)
    for side in [-1,1]:
        x=side*.612
        g.rod((x,-.314,.13),(x,.19,.246),.045,STONE,9)
        g.rod((x,-.11,.196),(x*.526,-.1,.177),.033,GOLD,9)
    cover=Batch('SightSillCover',root,(0,.196,.185))
    cover.plate([(-.473,-.479),(.38,-.477),(.482,-.296),(.422,.056),(-.356,.066),(-.503,-.202)],-.031,.033,TEAK)
    cover.rod((-.34,-.4,.027),(.337,-.389,.027),.026,BRASS,10)
    dial=Batch('SightSillEmber',root)
    dial.turn((0,-.008,.08),[(.064,.201),(.1,.245),(.123,.232)],LIGHT,20)
    dial.hoop((0,0,.206),.451,.016,MICA,24,7)
    dial.rod((-.295,.055,.178),(.327,-.07,.174),.016,GOLD,9)
    return root

def tally():
    root=Group('StarTallyStand')
    b=Batch('StarTallyBracket',root)
    b.turn(ZERO,[(.005,.328),(.091,.303),(.182,.212),(.26,.144),(.93,.096),(1.13,.108)],STONE,13)
    b.tube([(-.06,.23,.164),(-.035,.234,.511),(.013,.12,.857),(.058,.097,1.117)],.043,BRASS,11)
    b.rod((0,0,.92),(.02,-.21,1.163),.068,TEAK,11,.058)
    with b.at((.02,-.177,1.15),(.44,.016,0)):
        p=[(-.389,-.251),(.27,-.263),(.407,-.1),(.386,.213),(.202,.324),(-.208,.285),(-.431,.088)]
        b.plate(p,-.04,.043,TEAK)
        b.plate([(-.332,-.171),(.25,-.183),(.32,-.061),(.313,.168),(.122,.236),(-.228,.196),(-.335,.067)],.035,.057,BRASS)
        for i in range(6):
            x=-.231+i*.079
            if i!=4:b.rod((x,-.12,.06),(x-.014,.152+i*.007,.064),.012,INK,8)
        b.hoop((.082,.096,.057),.104,.014,STONE,17,6)
        b.ball((.082,.096,.069),.025,LIGHT,10,7)
    flame=Batch('StarTallyFlame',root,(-.024,.18,1.537))
    flame.turn(ZERO,[(-.132,.062),(-.067,.137),(.068,.126),(.12,.061)],GOLD,15)
    flame.turn(ZERO,[(-.106,.083),(-.016,.091),(.075,.073)],MICA,12)
    return root

def roof():
    root=Group('StarRoofGallery')
    b=Batch('EphemerisArch',root)
    # Long vault with a serrated but soft front lip, ample open bays at night.
    for y in [-1.65,1.77]:
        arch=[(-3.99,y,.16),(-3.64,y,1.25),(-2.84,y,2.68),(-1.68,y,3.64),(-.43,y,3.96),(1.08,y,3.815),
            (2.41,y,3.297),(3.36,y,2.37),(3.82,y,1.404),(4.14,y,.15)]
        b.tube(arch,.127,BRASS,12)
        b.tube([(x,y+.086,z+.16) for x,y,z in arch],.085,STONE,11)
        for x in [-3.98,3.98]:
            b.turn((x,y,0),[(0,.288),(.079,.362),(.194,.31),(.261,.196),(.823,.189)],SHALE,16)
            b.hoop((x,y,.279),.208,.026,GOLD,17,7)
    ridge=[(-4.03,1.62),(-3.44,2.13),(-2.63,3.04),(-1.45,3.79),(-.07,4.03),(1.17,3.73),(2.43,3.106),(3.41,2.221),(4.07,1.75)]
    for k,(a,c) in enumerate(zip(ridge[:-1],ridge[1:])):
        x,z=a;xx,zz=c
        profile=[(x,z),(xx,zz),(xx-.006,zz-.072),(x-.043,z-.085)]
        with b.at(ZERO,(pi/2,0,0)):
            b.plate(profile,-1.88,1.92,[VIOLET,WASH,STONE,DEEP][k%4])
        b.rod((x,-2.0,z+.016),(x,1.98,z+.1),.041,BRASS,8)
        b.rod((x,-1.995,z+.024),(xx,-2.03,zz+.045),.05,GOLD,8)
    # Door intent is in a rounded central sight, not dense rows of boxes.
    with b.at((0,-1.93,2.13),(pi/2,0,0)):
        b.hoop(ZERO,.87,.06,BRASS,29,9)
        b.hoop(ZERO,.651,.028,MICA,25,8)
        b.rod((-.615,0,.014),(.615,0,.014),.027,STONE,10)
        b.rod((0,-.55,.012),(0,.55,.012),.027,STONE,10)
    b.rod((-3.6,-1.641,1.164),(-3.22,1.713,1.243),.088,TEAK,9)
    b.rod((3.25,-1.693,.91),(3.67,1.698,1.034),.084,TEAK,9)
    for i,x in enumerate([-2.79,-.81,1.94,3.2]):
        b.rod((x,-1.57,3.19-abs(x)*.19),(x,-1.57,2.52-abs(x)*.15),.023,BRASS,8)
        b.turn((x,-1.57,2.38-abs(x)*.19),[(-.103,.1),(-.02,.162),(.148,.12),(.192,.07)],GOLD if i%2 else MICA,12)
    return root

def models():
    return [scope(),sill(),tally(),roof()]

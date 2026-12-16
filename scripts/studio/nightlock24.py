"""Night lock: two original characters and the physical handoff hardware, metres/Z up."""
from pottery import *

BRONZE="99794b"
PATINA="466566"
HOT="df8552"
DARK="152d35"
BONE="eddbc1"
SALT="bac6bf"
MAROON="773e35"
WICK="dcad66"
SLATE="3e505a"
TEAL="69a9a2"
INDIGO="324b64"

def caller():
    r=Group("GateWeight")
    b=Batch("GateWeightBody",r,(0,0,1.545))
    # Offset rope coils and a rectangular counterweight cage make the wide
    # silhouette; no other lower-ward enemy has these shoulders or crown.
    b.turn((0,.028,-.245),[(-.966,.673),(-.708,.626),(-.233,.59),(.282,.518),(.468,.36)],'5d4741',16)
    b.box((0,.175,.331),(1.456,.314,.227),PATINA,b=.067)
    b.box((-.19,.39,.234),(.876,.282,.918),DARK,b=.072)
    b.box((-.19,.478,.242),(.718,.208,.707),MAROON,b=.061)
    b.box((-.19,.61,.295),(.533,.115,.125),HOT,b=.031)
    for side,mark in [(-1,"L"),(1,"R")]:
        a=Batch("GateWeightArm"+mark,b.node,(.571*side,-.003,.31))
        a.rod(ZERO,(.264*side,-.181,-.488),.228,SLATE,12,.104)
        a.box((.13*side,-.177,-.117),(.42,.311,.237),BRONZE,b=.047)
        a.rod((.26*side,-.198,-.48),(.22*side,-.735,-.405),.148,BRONZE,12,.102)
        a.ball((.215*side,-.742,-.387),.139,BONE,11,7)
        p=Batch("GateWeightLeg"+mark,b.node,(.327*side,.004,-.708))
        p.rod(ZERO,(.074*side,-.033,-.56),.188,DARK,12,.117)
        p.box((.083*side,-.227,-.652),(.413,.653,.291),MAROON,b=.065)
        p.box((.083*side,-.458,-.689),(.332,.219,.119),PATINA,b=.038)
        d=Batch("GateWeightTail"+mark,b.node,(side*.29,.414,.09))
        with d.at((0,0,-.43),(pi/2+.20*side,0,.23*side)):
            d.plate([(-.181,0),(.191,-.05),(.329,.33),(.233,.79),(-.005,.527)],-.055,.045,MAROON)
            d.rod((.142,.159,.051),(.208,.597,.051),.018,BRONZE,8,.011)
        for k in range(3):
            x=side*(.191-.046*k)
            b.rod((x,-.493,-.459),(x+side*.18,-.499,.167),.036,BRONZE,8,.024)
    h=Batch("GateWeightHead",b.node,(0,-.028,.603))
    h.box((0,-.027,.12),(.491,.403,.392),BONE,b=.079)
    h.box((0,-.251,.158),(.403,.095,.076),DARK,b=.021)
    h.rod((-.206,-.29,.151),(.204,-.29,.151),.021,HOT,10,.021)
    h.box((-.071,.036,.319),(.713,.492,.137),DARK,b=.060)
    h.box((-.122,.096,.411),(.542,.318,.103),PATINA,b=.031)
    h.box((.227,.02,.397),(.178,.189,.306),BRONZE,b=.034)
    for k in range(3):
        h.box((-.205+.124*k,-.225,.325),(.073,.052,.07),WICK,b=.014)
    clutch=Batch("GateWeightPlate",b.node,(.44,.295,.42))
    clutch.rod((0,0,-.514),(0,0,.73),.103,BRONZE,12)
    clutch.box((.004,.017,.441),(.387,.459,.469),DARK,b=.063)
    clutch.box((0,-.17,.48),(.283,.127,.197),HOT,b=.027)
    clutch.rod((0,0,.652),(0,0,.912),.033,BONE,10)
    return r

def gauge():
    r=Group("TideGaugeKeeper")
    b=Batch("TideGaugeKeeperBody",r,(0,0,1.58))
    # Tall split waxcloth and an open graduated bow: deliberately thin when
    # read from the right end of the lock, with two moving articulated rods.
    b.turn((0,.008,.003),[(-.858,.466),(-.637,.377),(-.315,.307),(.246,.334),(.462,.25)],INDIGO,14)
    b.box((0,-.281,.066),(.25,.054,.749),SALT,b=.021)
    for i in range(5):
        b.box((.052,-.327,-.218+i*.117),(.127-i*.011,.03,.029),BRONZE,b=.006)
    for side,mark in [(-1,"L"),(1,"R")]:
        a=Batch("TideGaugeKeeperArm"+mark,b.node,(.283*side,-.042,.319))
        a.rod(ZERO,(.242*side,-.12,-.295),.106,INDIGO,12,.075)
        a.rod((.242*side,-.12,-.295),(.37*side,-.53,-.12),.076,TEAL,10,.066)
        a.ball((.37*side,-.548,-.121),.093,SALT,10,7)
        v=Batch("TideGaugeKeeperLeg"+mark,b.node,(.26*side,0,-.672))
        v.rod(ZERO,(.029*side,-.05,-.636),.117,DARK,12,.087)
        v.box((.026*side,-.202,-.747),(.254,.496,.178),PATINA,b=.037)
        q=Batch("TideGaugeKeeperTail"+mark,b.node,(side*.199,.263,.103))
        with q.at((side*.15,.018,-.698),(pi/2+side*.2,-.11,.142*side)):
            q.plate([(-.12,0),(.121,.037),(.266,.559),(.201,1.114),(-.022,.793)],-.035,.038,TEAL if side>0 else INDIGO)
            q.rod((.079,.213,.039),(.197,.819,.039),.023,BONE,9,.014)
    h=Batch("TideGaugeKeeperHead",b.node,(0,0,.589))
    h.turn(ZERO,[(-.126,.173),(-.029,.246),(.215,.246),(.31,.164)],SALT,14)
    h.box((.034,-.218,.124),(.331,.082,.079),INDIGO,b=.027)
    h.box((.102,-.259,.121),(.067,.027,.027),TEAL,b=.008)
    h.box((-.111,-.235,.183),(.079,.093,.215),MAROON,b=.017)
    h.box((-.021,.045,.344),(.417,.268,.123),PATINA,b=.053)
    h.rod((.088,.095,.388),(.199,.18,.686),.051,BRONZE,10,.017)
    crown=Batch("TideGaugeKeeperSpool",h.node,(0,.021,.512))
    crown.ball((.183,.13,.208),.067,HOT,11,7)
    scale=Batch("TideGaugeKeeperPlate",b.node,(-.472,-.368,-.12))
    outline=[(-.086,0,-.583),(-.418,0,-.404),(-.543,0,-.12),(-.523,0,.172),(-.382,0,.422),(-.083,0,.573)]
    for i in range(len(outline)-1):
        scale.rod(outline[i],outline[i+1],.044,BRONZE,10,.041)
        x,y,z=outline[i+1];scale.rod((x,y,z),(x+.128,y,z),.021,BONE,9,.015)
    scale.rod(outline[0],outline[-1],.029,TEAL,10)
    scale.rod((.15,-.05,-.58),(.15,-.05,1.047),.046,PATINA,11,.037)
    scale.turn((.15,-.05,-.753),[(.0,.123),(.097,.131),(.31,.109)],HOT,12)
    return r

def counter():
    r=Group("NightSluiceWorks")
    b=Batch("NightSluiceFoot",r)
    b.box((0,0,.19),(2.46,1.88,.366),PATINA,b=.112)
    for side in [-1,1]:
        b.box((side*.702,0,.564),(.246,1.263,.758),DARK,b=.062)
        b.box((side*.702,0,1.206),(.229,.639,1.341),SLATE,b=.045)
        b.box((side*.703,0,1.731),(.38,.762,.161),BRONZE,b=.04)
        b.rod((side*.699,-.49,.34),(side*.699,.47,1.43),.069,HOT,9,.049)
    b.box((0,0,1.803),(1.842,.358,.212),MAROON,b=.055)
    arm=Batch("NightSluiceSpool",r,(0,-.377,.989))
    with arm.at(ZERO,(0,pi/2,0)):
        arm.hoop(ZERO,.401,.069,BRONZE,22,8)
    arm.rod((-.57,0,0),(.57,0,0),.141,PATINA,14)
    for y,z in [(0,.39),(-.338,-.195),(.338,-.195)]:
        arm.rod((0,0,0),(0,y,z),.087,HOT,10)
    return r

def models():
    return [caller(),gauge(),counter()]

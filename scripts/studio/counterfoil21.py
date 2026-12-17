"""Original time-dealer and pawnbroker stalls, built in metre-scale solids."""
from pottery import *

JUTE="664d43"
GILD="ac8754"
PARCH="dcca9c"
CINN="ad513d"
SAPP="394e62"
SILT="1b3038"
ASH="a5b4b0"
CHALK="e8deab"

def guest():
    root=Group("DebtGuest")
    b=Batch("DebtGuestBody",root,(0,0,1.392))
    b.turn(ZERO,[(-1.269,.701),(-.867,.603),(-.326,.342),(.289,.39),(.457,.296)],JUTE,16)
    b.box((0,-.32,-.041),(.28,.141,.879),SAPP,b=.055)
    for side,mark in [(-1,"L"),(1,"R")]:
        a=Batch("DebtGuestArm"+mark,b.node,(side*.363,.009,.295))
        a.rod(ZERO,(side*.356,-.414,-.276),.219,SAPP,13,.062)
        a.rod((side*.356,-.414,-.276),(side*.51,-.629,-.068),.139,ASH,11,.059)
        a.ball((side*.524,-.623,-.056),.143,CHALK,11,7)
        a.rod((side*.126,-.142,-.178),(side*.396,-.521,-.383),.069,CINN,11,.019)
        v=Batch("DebtGuestLeg"+mark,b.node,(side*.244,.032,-1.058))
        v.box((0,-.172,-.231),(.245,.512,.183),SILT,b=.043)
        ribbon=Batch("DebtGuestTail"+mark,b.node,(side*.15,.429,.312))
        ribbon.plate([(0,0),(side*.438,.448),(side*.502,.92),(side*.17,1.355),(side*.052,.827)],-.033,.034,PARCH)
        for k in range(3):
            y=.397+k*.244
            ribbon.rod((side*.147,y,.039),(side*.311,y+.023,.039),.021,SILT,7,.004)
    h=Batch("DebtGuestHead",b.node,(0,-.006,.563))
    h.ball((0,-.056,.158),.311,PARCH,14,8)
    h.box((0,-.27,.205),(.426,.116,.103),SILT,b=.027)
    h.box((0,-.218,.023),(.253,.16,.101),CINN,b=.029)
    h.turn((0,.026,.301),[(.05,.632),(.143,.591),(.329,.289),(.356,.186)],SAPP,16)
    pin=Batch("DebtGuestSpool",h.node,(0,0,.423))
    pin.rod((-.561,0,0),(.561,0,0),.042,GILD,11)
    pin.ball((-.581,0,0),.067,CINN,10,6)
    pin.ball((.581,0,0),.067,CINN,10,6)
    scale=Batch("DebtGuestPlate",b.node,(.15,.219,.085))
    scale.rod((-.288,0,.317),(.288,0,.319),.042,GILD,10)
    for x,g in [(-.26,.15),(.26,.07)]:
        scale.rod((x,0,.319),(x,0,g),.027,GILD,8)
        scale.turn((x,0,g),[(-.051,.11),(.004,.148)],SAPP,12)
        scale.box((x,0,g+.026),(.12,.098,.132),PARCH,b=.012)
    return root

def counter():
    root=Group("ReceiptCounter")
    core=Batch("ReceiptCounterBench",root)
    core.box((0,0,.244),(2.249,1.179,.471),SAPP,b=.112)
    core.box((0,0,.507),(2.38,1.281,.123),GILD,b=.046)
    core.box((0,-.524,.371),(2.078,.115,.183),CINN,b=.035)
    for x in [-.638,0,.638]:
        core.box((x,0,.577),(.541,.736,.074),JUTE,b=.023)
        core.box((x,-.334,.632),(.449,.057,.056),GILD,b=.012)
    for x in [-.89,.89]:
        core.box((x,.389,.233),(.148,.39,.492),SILT,b=.034)
    # An in-world brass type press with rounded keeper horns and two torn
    # halves. All mover sockets are measured in the same coordinates.
    for x in [-.876,.876]:
        core.turn((x,.213,.57),[(0,.17),(.17,.144),(.489,.119),(.584,.064)],GILD,12)
        core.ball((x,.213,1.172),.087,CHALK,10,6)
    core.rod((-.908,.213,1.055),(.908,.213,1.055),.069,SAPP,11,.018)
    clamp=Batch("ReceiptCounterClamp",root,(0,.213,1.04))
    clamp.rod((-.655,0,.011),(.655,0,.011),.071,SAPP,11,.024)
    clamp.rod((0,0,.018),(0,-.44,.374),.087,GILD,11,.017)
    clamp.turn((0,-.45,.352),[(-.167,.111),(-.109,.16),(.052,.099)],CINN,13)
    clamp.ball((0,-.5,.419),.102,PARCH,11,7)
    ticket=Group("ReceiptCounterTicket",root,(0,-.146,.68))
    for side,tag in [(-1,"L"),(1,"R")]:
        leaf=Batch("ReceiptCounterLeaf"+tag,ticket,(side*.008,0,0))
        jag=[(0,-.335),(side*.564,-.343),(side*.61,.346),(side*.074,.334),
             (side*.033,.15),(side*.066,.023),(-side*.021,-.078)]
        if side>0:
            jag.reverse()
        leaf.plate(jag,-.021,.033,PARCH)
        leaf.rod((side*.133,.257,.039),(side*.469,.257,.039),.023,CINN,8,.006)
        for z in [-.258,-.208]:
            leaf.rod((side*.368,z,.035),(side*.516,z+.008,.035),.009,JUTE,6,.002)
    return root

def bell():
    root=Group("NightTillParcels")
    base=Batch("NightTillParcelsFoot",root)
    base.box((0,0,.034),(1.73,1.123,.068),SAPP,b=.022)
    for n,(x,y,w,h) in enumerate([(-.424,.057,.593,.47),(.293,.031,.628,.358),(.259,.035,.36,.251)]):
        z=h/2+.095+(.358 if n==2 else 0)
        with base.at((x,y,z),(0,0,[-.17,.188,-.321][n])):
            base.box((0,0,0),(w,.406,h),PARCH if n%2 else JUTE,b=.042)
            base.box((0,0,0),(.053,.416,h+.012),CINN,b=.014)
            base.box((0,0,h*.5),(.178,.131,.031),GILD,b=.007)
    return root

def models():
    return [guest(),counter(),bell()]

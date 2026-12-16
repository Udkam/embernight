"""Night Watch desk: a warped ash cradle, signed card and a real copper gauge."""
from pottery import *
ASH='715542'
CUT='b08354'
SALT='e1d1b3'
IRON='25404b'
TRACE='62848c'
COPPER='c18a4f'
SEAL='a74127'
TAR='3a2c29'
WICK='ebba73'

def register():
    root=Group('LockShiftRegister')
    base=Batch('LockShiftSandedWood',root)
    # It has two bowed legs that carry the top, not a box posing as one.
    for side in [-1,1]:
        profile=[(.728*side,-.28,.014),(.738*side,-.26,.23),(.566*side,-.202,.518),(.607*side,-.174,.879),(.657*side,-.145,.955)]
        base.tube(profile,.084,ASH,10)
        base.tube([(x+.045*side,y+.052,z-.012) for x,y,z in profile],.038,CUT,9)
        base.rod((.788*side,-.32,.075),(.526*side,.3,.101),.086,IRON,10,.042)
        base.rod((.675*side,-.136,.884),(.621*side,.461,.383),.058,ASH,10,.046)
        for i in range(4):
            base.rod((side*.609,-.16,.708+i*.028),(side*.615,-.20,.703+i*.028),.015,TRACE,7)
    platform=[(-1.03,-.42),(-.712,-.55),(-.22,-.53),(.244,-.462),(.774,-.44),(1.011,-.287),(.958,.196),(.712,.403),(.27,.436),(-.232,.381),(-.743,.403),(-.968,.251)]
    base.plate(platform,.895,1.025,ASH)
    base.tube([(x,y,1.032) for x,y in platform],.017,CUT,8)
    base.rod((*platform[-1],1.032),(*platform[0],1.032),.017,CUT,8)
    base.plate([(-.833,-.195),(-.251,-.355),(.499,-.268),(.835,-.096),(.671,.212),(-.13,.229),(-.696,.295),(-.831,.156)],1.028,1.050,'324c54')
    # Two marked stops share one curved guide the small pointer really follows.
    for a,c in [(0,TRACE),(1,COPPER)]:
        way=[(-.994+.183*i,.012+.157*sin(i*.35)+a*.093,1.065) for i in range(11)]
        base.tube(way,.017,c,7)
        for i in [2,4,5,7,9]:
            x,y,z=way[i]
            base.rod((x,y-.026,z),(x-.012,y+.043,z),.012,SALT,7)
    base.hoop((-.682,.132,1.065),.109,.016,COPPER,18,7)
    base.hoop((.629,.209,1.065),.106,.016,TRACE,16,7)
    for x in [-.846,.749]:
        base.ball((x,-.176,1.052),.024,COPPER,8,6)
    pin=Batch('LockShiftNeedle',root,(-.689,.132,1.11))
    pin.plate([(-.061,-.052),(.544,-.034),(.622,0),(.511,.045),(-.061,.061)],-.009,.02,COPPER)
    pin.hoop(ZERO,.061,.016,IRON,17,7)
    pin.ball((.519,0,.013),.028,WICK,9,6)
    card=Batch('LockShiftCard',root,(-.459,.031,1.11))
    card.plate([(-.169,-.123),(.112,-.153),(.225,-.069),(.215,.098),(.067,.137),(-.161,.114)],-.008,.046,SALT)
    for i,(x,y,w) in enumerate([(-.098,.065,.212),(-.121,.032,.254),(-.105,-.005,.185),(-.131,-.042,.138)]):
        card.rod((x,y,.053),(x+w,y+(.009 if i%2 else -.003),.053),.008,TAR,7)
    card.plate([(.096,-.101),(.167,-.099),(.17,-.038),(.099,-.035)],.048,.055,SEAL)
    card.tube([(.196,.019,.035),(.26,.03,.056),(.329,.01,.039),(.327,-.051,.03),(.238,-.054,.032)],.015,SEAL,8)
    return root

def models():
    return [register()]

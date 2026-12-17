"""A low, airy pier bell frame and a directional harbour lamp, metre/Z up."""
from pottery import *

PATINA="3b6869"
INDIGO="365270"
DARK="202e3a"
CEDAR="64483f"
BONE="e0ca97"
GILD="ae8051"
BRASS="d6ae68"
SOOT="333334"
CINN="a84b37"
LAMP="f8be72"

def shore_gong():
    r=Group("PierWatchGong")
    frame=Batch("PierWatchGongFrame",r)
    # Split toes and a shallow cambered crown, not a roof over the player.
    for side in [-1,1]:
        x=side*1.14
        frame.box((x,0,.052),(.447,.72,.107),DARK,b=.061)
        frame.turn((x,0,.106),[(0,.192),(.157,.161),(.235,.139)],GILD,12)
        frame.rod((x,0,.20),(x*1.075,.041,1.832),.106,CEDAR,12,.067)
        frame.rod((x,-.037,.302),(side*.879,.018,1.876),.054,INDIGO,10,.023)
        frame.rod((x,.063,1.018),(side*.742,.077,1.83),.045,PATINA,9,.019)
        frame.hoop((x,.019,.448),.113,.032,BRASS,18,8)
        frame.hoop((x*1.059,.026,1.675),.126,.032,GILD,16,8)
        for z in [.338,.848,1.38]:
            frame.ball((x,-.102,z),.038,PATINA,9,6)
        # Small rope tassels stay out of the player's collision plane.
        for k in range(3):
            q=x+side*.108
            frame.rod((x,.111+.019*k,1.31-.031*k),(q,.208+.033*k,1.10-.068*k),.024,BONE,7,.004)
    frame.tube([(-1.277,.036,1.824),(-.853,.029,1.99),
      (0,.061,2.131),(.813,.053,1.99),(1.243,.045,1.824)],.088,INDIGO,12)
    frame.tube([(-1.166,.03,1.873),(-.737,.021,2.028),
      (0,.048,2.165),(.745,.028,2.027),(1.144,.041,1.87)],.027,BRASS,9)
    weight=Batch("PierWatchGongSwing",r,(0,.051,2.103))
    for side in [-1,1]:
        weight.tube([(side*.134,.014,-.02),(side*.092,.021,-.12),(0,.005,-.23)],.032,BONE,8)
    weight.rod((0,0,-.167),(0,0,-.362),.074,GILD,10,.027)
    weight.turn((0,0,-.707),[(-.16,.478),(-.088,.52),(-.032,.52),(.029,.454),
      (.221,.376),(.336,.28),(.373,.166)],PATINA,26)
    weight.hoop((0,0,-.775),.527,.028,BRASS,32,8)
    weight.hoop((0,0,-.701),.488,.017,GILD,32,8)
    weight.hoop((0,0,-.518),.397,.018,GILD,30,7)
    weight.rod((0,0,-.493),(0,0,-.964),.037,DARK,8)
    weight.ball((0,0,-.942),.08,CINN,11,7)
    for k in range(9):
        a=k*2*pi/9
        weight.rod((cos(a)*.398,sin(a)*.398,-.543),(cos(a)*.444,sin(a)*.444,-.65),.024,GILD,8,.006)
    return r

def harbour_lantern():
    r=Group("PierReturnLamp")
    body=Batch("PierReturnLampStand",r)
    body.box((0,.022,.069),(.63,.876,.14),CEDAR,b=.079)
    core=Batch("PierReturnLampFinial",r,(0,0,.141))
    core.turn(ZERO,[(0,.238),(.1,.194),(.45,.086),(.726,.108),(.801,.117)],PATINA,12)
    core.turn((0,0,.821),[(0,.123),(.04,.239),(.12,.268),(.158,.097)],INDIGO,15)
    core.turn((0,0,1.247),[(0,.241),(.039,.288),(.112,.241),(.178,.075)],GILD,17)
    cage=Batch("PierReturnLampSlides",r,(0,0,.975))
    for side in [-1,1]:
        cage.rod((side*.207,-.028,-.062),(side*.18,0,.296),.037,SOOT,9,.014)
        cage.rod((0,side*.198,-.061),(0,side*.178,.292),.051,BRASS,10,.017)
    bar=Batch("PierReturnLampLight",r,(0,0,1.095))
    bar.turn(ZERO,[(-.116,.084),(-.049,.169),(.055,.155),(.138,.079)],LAMP,14,glow=.2)
    fin=Batch("PierReturnLampFlag",r,(0,0,.697))
    fin.plate([(0,0),(.234,.164),(.483,.042),(.41,-.093),(.607,-.161),(.475,-.234),(.08,-.197)],-.029,.029,CINN)
    fin.rod((.06,-.153,.032),(.42,-.181,.034),.014,BONE,7,.004)
    core.hoop((0,0,.16),.182,.024,GILD,16,8)
    return r

def models():
    return [shore_gong(),harbour_lantern()]

"""Two actual paper recipients and a hand-folded transfer slip; metre/Z up."""
from pottery import *

HEARTWOOD="674333"
ENDGRAIN="916751"
SOAP="3d5255"
BRONZE="b78a55"
CANE="bdad82"
BONE="efddaf"
INK="273443"
DYE="893e39"
JADE="688986"

def cradle():
 r=Group("EavesLowCradle")
 b=Batch("EavesCradleFrame",r)
 for side in [-1,1]:
    b.tube([(side*.52,-.28,.052),(side*.49,-.099,.212),(side*.48,.041,.57)],.075,HEARTWOOD,11)
    b.tube([(side*.62,.383,.057),(side*.55,.25,.263),(side*.48,.11,.58)],.064,ENDGRAIN,10)
    b.plate([(side*.68,.31),(side*.44,.32),(side*.39,.58),(side*.57,.63)],.031,.091,SOAP)
    b.rod((side*.522,-.086,.122),(side*.54,.372,.165),.031,CANE,9,.005)
    b.hoop((side*.494,.082,.403),.079,.019,SOAP,14,7)
 base=[(-.534,-.226),(-.424,-.327),(.489,-.277),(.592,.115),(.383,.384),(-.482,.346)]
 b.plate(base,.526,.623,HEARTWOOD)
 for x in [-.38,-.20,0,.20,.38]:
    b.rod((x,-.198,.632),(x+.042,.254,.638),.033,CANE,8)
    b.rod((x,-.158,.663),(x+.025,.239,.669),.016,BONE,8)
 b.tube([(-.556,.048,.623),(-.483,.244,.763),(-.018,.394,.838),(.452,.239,.742),(.556,.04,.621)],.038,BRONZE,11)
 for x in [-.401,-.216,.216,.401]:
    b.rod((x,.192,.637),(x,.346,.74),.015,JADE,7)
 lid=Batch("EavesCradleSlide",r,(0,.298,.64))
 lid.plate([(-.467,0),(-.321,-.476),(.416,-.477),(.509,-.121),(.431,.055)],-.025,.029,ENDGRAIN)
 lid.rod((-.098,-.362,.038),(.104,-.37,.044),.026,BRONZE,10)
 lamp=Batch("EavesCradleEmber",r,(.487,.276,.815))
 lamp.turn(ZERO,[(-.091,.081),(-.024,.144),(.026,.151),(.064,.101)],JADE,13,glow=.23)
 lamp.hoop((0,0,-.075),.084,.018,SOAP,16,7)
 return r

def window():
 r=Group("EavesTallWindow")
 b=Batch("EavesWindowCase",r)
 for side in [-1,1]:
    x=side*.686
    b.box((x,0,.057),(.40,.49,.12),SOAP,b=.041)
    b.rod((x,.022,.107),(x*.94,-.037,1.68),.075,HEARTWOOD,12,.025)
    b.rod((x,.09,.31),(x+.217*side,.24,.103),.035,BRONZE,9,.013)
    b.turn((x*.943,-.042,1.672),[(0,.118),(.046,.19),(.13,.137),(.199,.043)],BRONZE,15)
    for z in [.207,.591,.986,1.339]:
        b.ball((x,-.091,z),.043,ENDGRAIN,8,5)
 b.tube([(-.827,-.032,1.653),(-.438,-.036,1.752),(0,-.082,1.921),(.424,-.04,1.768),(.807,-.035,1.648)],.091,SOAP,13)
 b.tube([(-.817,-.075,1.693),(-.428,-.077,1.8),(.003,-.128,1.965),(.441,-.082,1.802),(.81,-.079,1.689)],.026,BRONZE,11)
 for z in [.456,1.47]:
    b.rod((-.68,0,z),(.662,0,z),.062,ENDGRAIN,10,.036)
 b.rod((-.611,-.021,.232),(.612,-.021,.232),.061,HEARTWOOD,10,.025)
 for side,tag in [(-1,'L'),(1,'R')]:
    leaf=Batch("EavesWindowLeaf"+tag,r,(side*.627,-.071,.481))
    for mid in [-.54,-.261,-.075]:
        a=side*mid
        leaf.rod((a,0,-.001),(a,.009,.949),.025 if mid!=-.54 else .034,ENDGRAIN,9)
    for h in [.024,.248,.48,.733,.943]:
        leaf.rod((0,.019,h),(side*-.552,.022,h),.036 if h>.9 else .021,HEARTWOOD,8)
    leaf.rod((0,.013,.044),(side*-.552,.001,.902),.014,BRONZE,8)
    leaf.ball((side*-.487,-.039,.488),.047,DYE,10,6)
 light=Batch("EavesWindowEmber",r,(.421,-.071,1.235))
 light.turn(ZERO,[(-.089,.046),(-.018,.107),(.073,.117),(.136,.055)],BONE,14,glow=.23)
 return r

def slip():
 r=Group("EavesCarriedSlip")
 p=Batch("EavesSlipCloth",r)
 outlines=[(-.29,-.21),(.311,-.206),(.285,.156),(.186,.196),(-.32,.205)]
 p.plate(outlines,-.013,.023,BONE)
 p.rod((.296,.157,.013),(.218,.209,.091),.025,CANE,10,.007)
 p.rod((-.226,-.147,.028),(.204,-.13,.028),.011,DYE,7,.002)
 for x in [-.24,-.11,.028,.162]:
    p.tube([(x,-.103,.028),(x+.038,-.026,.036),(x+.016,.044,.034),(x+.039,.106,.029)],.011,INK,8)
 p.rod((.134,.129,.04),(.213,.139,.041),.023,DYE,8,.003)
 return r

def models():return [cradle(),window(),slip()]

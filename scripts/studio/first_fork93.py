"""The first bridge forks: a practice gong, a package knot and a stair sill."""
from pottery import *

IRON='566260'
DARK='33454a'
OCHRE='b7945b'
COPPER='937454'
FIBER='b7a481'
JADE='86b5ae'
SALT='b7cab2'

def practice():
    root=Group('PierPracticeSeal93')
    b=Batch('PierPracticeFitting93',root)
    b.plate([(-.505,-.297),(.49,-.291),(.555,.153),(.31,.312),(-.49,.258)],-.025,.014,DARK)
    b.tube([(-.436,-.218,.018),(-.216,-.231,.015),(.172,-.232,.014),(.433,-.196,.021)],.012,IRON,6)
    b.hoop((0,0,.021),.139,.012,OCHRE,19,5)
    b.ball((0,0,.028),(.062,.057,.014),'7f754c',8,5)
    for k in (-1,1):
        b.rod((k*.25,-.07,.022),(k*.382,-.028,.021),.011,FIBER,7)
        b.rod((k*.254,.072,.024),(k*.388,.099,.02),.01,FIBER,7)
    return root

def wheelTag():
    root=Group('FerryKnotTag93')
    b=Batch('FerryKnotIronSlip93',root,(0,0,.68))
    with b.at(rot=(.91,0,.12)):
        b.plate([(-.251,-.195),(.232,-.206),(.274,.093),(.164,.273),(-.265,.23)],-.033,.016,COPPER)
        b.plate([(-.21,-.154),(.193,-.164),(.198,.125),(.123,.216),(-.215,.185)],.009,.025,'b4ab80')
        picture=[(-.14,-.061,.029),(-.093,.018,.029),(-.027,.091,.028),(.072,.082,.03),(.118,.022,.031),(.05,-.049,.029)]
        b.tube(picture,.012,OCHRE,7)
        b.tube([(-.152,-.087,.033),(-.04,-.048,.033),(.071,.081,.029),(.154,.125,.029)],.011,DARK,6)
    b.tube([(-.19,.017,.26),(-.121,-.027,.379),(-.011,-.04,.388),(.122,-.029,.347)],.021,FIBER,7)
    b.tube([(.122,-.029,.347),(.148,-.038,.224),(.067,-.021,.19),(-.086,.012,.254)],.018,FIBER,7)
    b.rod((-.033,.048,.41),(.076,-.067,.197),.023,OCHRE,7)
    return root

def stairSill():
    root=Group('FerryReedStair93')
    b=Batch('FerryReedStoneInset93',root)
    b.plate([(-.64,-.235),(.61,-.257),(.637,.2),(.451,.254),(-.589,.245)],-.031,.013,DARK)
    for j in (-1,0,1):
        x=.25*j
        b.tube([(x-.063,-.144,.017),(x-.013,-.084,.022),(x+.036,.018,.019),
                (x+.084,.15,.021)],.016,JADE if j else SALT,7)
    b.rod((-.51,-.184,.016),(.54,-.197,.02),.009,IRON,7)
    return root

def models():
    yield practice()
    yield wheelTag()
    yield stairSill()

"""A seated record-keeper and hand tools for the empty line of the dawn book."""
from pottery import *

ROBE='405361'
FOLD='303d45'
LINEN='a49277'
NIGHT='242b34'
PAPER='efe1b5'
SKIN='aa8067'
LIGHT='c59472'
STEEL='446767'
COPPER='a98561'
INK='753d39'
WOOD='5b3e38'


def oval(x,y,z,rx,ry,n=14):
    return [(x+rx*cos(a),y+ry*sin(a),z) for a in ring(n)]


def clerk():
    r=Group('WakeBookClerk76')
    stool=Batch('WakeClerkReedSeat76',r)
    stool.plate([(-.313,-.239),(.246,-.275),(.325,-.123),(.324,.218),(.21,.297),(-.287,.254)],
                .432,.519,WOOD)
    stool.rod((-.248,-.19,.455),(-.27,-.162,.055),.044,WOOD,10)
    stool.rod((.266,-.178,.457),(.278,-.133,.065),.044,WOOD,10)
    stool.rod((-.235,.204,.458),(-.254,.235,.061),.045,FOLD,10)
    stool.rod((.238,.208,.455),(.278,.231,.061),.043,FOLD,10)
    stool.rod((-.26,-.139,.187),(-.254,.211,.199),.035,STEEL,9)
    stool.rod((.266,-.139,.187),(.264,.208,.193),.035,STEEL,9)
    drape=Batch('WakeClerkKnees76',r)
    for x,y in [(-.131,-.043),(.125,-.074)]:
        drape.loft([oval(x,y-.179,.039,.09,.135),oval(x,y-.16,.108,.097,.156),oval(x+.016,y-.093,.149,.076,.106)],NIGHT)
        drape.tube([(x,y-.103,.127),(x*.982,y-.125,.339),(x*.922,y-.051,.469),(x*.918,y+.117,.521)],.109,FOLD,12)
    robe=Batch('WakeClerkFoldedJacket76',r,(0,.016,.512))
    robe.loft([oval(0,.022,-.034,.221,.15),oval(-.015,.029,.073,.253,.158),
               oval(.009,-.013,.254,.224,.134),oval(.026,-.062,.428,.284,.144),
               oval(.013,-.093,.514,.154,.117)],ROBE)
    for side in [-1,1]:
        robe.tube([(side*.212,-.071,.423),(side*.225,-.088,.337),
                   (side*.174,-.11,.261)],.036,FOLD,11)
    robe.tube([(-.104,-.172,.463),(-.065,-.22,.334),(.032,-.169,.288),
               (.126,-.169,.222)],.022,LINEN,9)
    robe.tube([(.139,-.143,.46),(.052,-.205,.404),(-.144,-.151,.365)],.026,COPPER,11)
    robe.tube([(-.184,-.074,.094),(-.106,-.154,.115),(.027,-.167,.108),(.151,-.136,.101)],.029,FOLD,10)
    # The other hand rests at the edge of the book; the writing sleeve moves.
    robe.tube([(.225,-.093,.417),(.285,-.142,.289),(.23,-.286,.297),
               (.157,-.347,.304)],.066,FOLD,13)
    robe.rod((.188,-.321,.303),(.144,-.367,.303),.054,LINEN,11)
    robe.ball((.133,-.393,.307),(.058,.042,.036),SKIN,12,8)
    head=Batch('WakeClerkPrintHead76',robe.node,(.021,-.105,.569))
    head.loft([oval(0,-.01,-.117,.071,.084),oval(0,-.002,-.078,.105,.104),
               oval(.012,-.003,.032,.119,.108),oval(.013,.006,.086,.111,.093)],SKIN)
    head.ball((.004,-.097,-.016),(.026,.039,.027),LIGHT,13,9)
    head.tube([(-.079,-.087,-.057),(-.044,-.104,-.07),(.006,-.107,-.064)],.012,'73524a',9)
    head.loft([oval(.02,.015,-.066,.138,.12),oval(.02,.018,.078,.151,.132),
               oval(.01,.034,.153,.128,.12),oval(-.004,.054,.198,.086,.068),
               oval(-.034,.061,.221,.037,.038)],NIGHT)
    head.tube([(-.138,.037,.041),(-.084,-.076,.102),(.029,-.079,.114),(.155,.02,.075)],.023,LINEN,12)
    head.rod((-.137,.053,.131),(-.2,.08,.197),.015,COPPER,9)
    return r


def brush():
    r=Group('WakeBookBrush76')
    tip=Batch('WakeBookNib76',r)
    # Pivot at the contact on paper so the mesh, gesture and authored ink
    # stroke all agree. The other end curves back into a grasped hand.
    tip.tube([(0,0,.002),(.028,-.014,.048),(.054,-.034,.104),
              (.112,-.071,.214),(.197,-.146,.433)],.018,WOOD,12)
    tip.tube([(0,0,0),(.012,-.006,.025),(.027,-.014,.047),(.053,-.028,.095)],.025,INK,10)
    tip.rod((.06,-.036,.123),(.082,-.053,.167),.024,COPPER,12)
    hand=Batch('WakeBookFingers76',r)
    hand.loft([oval(.152,-.101,.18,.038,.043),oval(.175,-.124,.225,.06,.049),
               oval(.213,-.153,.269,.047,.046),oval(.244,-.17,.299,.044,.034)],SKIN)
    for i in range(3):
        u=i*.021
        hand.tube([(.196+u,-.151,.276-u),(.152+u*.61,-.112,.238-u),
                   (.112+u*.73,-.074,.209-u),(.124+u*.92,-.068,.178-u)],
                  .013 if i!=2 else .011,LIGHT if i==0 else SKIN,10)
    hand.tube([(.139,-.092,.249),(.094,-.067,.228),(.101,-.052,.194),(.126,-.061,.207)],.015,LIGHT,11)
    hand.rod((.216,-.151,.279),(.263,-.185,.309),.062,LINEN,12)
    return r


def sleeve():
    r=Group('WakeBookForearm76');s=Batch('WakeBookWool76',r)
    s.loft([oval(0,0,0,.12,.104),oval(.011,.01,.132,.127,.096),
             oval(-.033,0,.293,.104,.079),oval(-.016,-.011,.482,.085,.069),
             oval(0,0,.58,.06,.058)],ROBE)
    s.tube([(-.08,-.051,.124),(-.076,-.072,.247),(-.083,-.04,.376),(-.06,-.024,.515)],.02,FOLD,9)
    s.hoop((0,0,.549),.067,.019,LINEN,16,7)
    return r


def tab():
    r=Group('WakeBookSlip76')
    leaf=Batch('WakeBookUnnumbered76',r)
    leaf.plate([(-.285,-.13),(.263,-.119),(.292,-.061),(.274,.115),(.155,.141),(-.276,.120)],
               .001,.03,PAPER)
    leaf.tube([(-.282,-.126,.022),(-.248,-.133,.031),(.228,-.119,.032),(.268,-.084,.025)],.011,LINEN,9)
    for a in ring(11)[:6]:
        leaf.rod((-.182+.072*cos(a),.028+.072*sin(a),.036),
                 (-.182+.072*cos(a+.41),.028+.072*sin(a+.41),.036),.013,INK,9,.009)
    leaf.rod((-.066,.067,.036),(.211,.065,.037),.01,LINEN,9)
    return r


def stroke():
    r=Group('WakeBookLayInk76');p=Batch('WakeBookCinnabar76',r)
    # One taper reused at the three authored geometric stroke lengths. +Z
    # at runtime points from the nib's start toward the written end.
    p.plate([(-.026,0),(.027,.0),(.031,-.194),(.024,-.712),(.013,-.971),
             (-.007,-1),(-.026,-.736),(-.029,-.293)],0,.006,INK)
    p.rod((.003,-.028,.007),(-.006,-.139,.007),.011,"986050",9,.004)
    return r


def page():
    r=Group('WakeBookOpenFolio76');leaf=Batch('WakeBookPaleFolio76',r)
    corners=[(.144,-.333),(.793,-.304),(.82,.301),(.167,.356)]
    leaf.plate(corners,1.032,1.057,PAPER)
    leaf.rod((.147,-.324,1.059),(.162,.338,1.061),.011,COPPER,10)
    # Quiet old rulings leave a full clear band where the nib will touch.
    for y,length in [(-.239,.407),(-.124,.472),(-.018,.39),(.289,.46)]:
        leaf.rod((.235,y,1.060),(.235+length,y+.009,1.06),
                 .008,LINEN if y<0 else "a39983",9,.005)
    leaf.rod((.23,.302,1.06),(.23,.194,1.061),.009,COPPER,8)
    return r

def models():
    return [clerk(),brush(),sleeve(),tab(),stroke(),page()]

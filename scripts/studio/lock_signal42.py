"""Night lock reading room: tidal cleat, hung plummet, and pale refuge."""
from pottery import *
from math import pi

SILT='314651'
IRON='324048'
AGED='634942'
BRASS='b68960'
COPPER='ad5d3e'
ASH='2f3b3d'
SALT='b3c0ae'
LIME='ded4b0'
WHITE='f0e4c0'
VIRIDIAN='62a49c'

def refuge():
    r=Group('SluiceSaltTread')
    stone=Batch('SluiceSaltStone',r)
    border=[(-.987,-.883),(-.884,-.983),(.912,-.981),(.985,-.896),
            (.982,.892),(.873,.987),(-.904,.984),(-.988,.873)]
    stone.plate(border,-.104,-.007,SILT)
    stone.plate([(x*.991,y*.991) for x,y in border],-.027,.013,SALT)
    for i,(lo,hi,c) in enumerate([(-.916,-.298,'c7c6ab'),(-.280,.319,'c4c5b0'),(.337,.925,'d0c9ab')]):
        stone.plate([(lo,-.831),(hi,-.851),(hi+.013,.786),(hi-.057,.905),(lo+.029,.896),(lo-.006,.797)],.015,.027+(i%2)*.003,c)
        for k in (-1,1):
            stone.rod((lo+.059,k*.657,.028),(hi-.083,k*.652,.029),.012,LIME,8)
    for q in [-1,1]:
        stone.rod((-.849,q*.951,.015),(.843,q*.951,.015),.019,IRON,9)
        for x in [-.862,.845]:
            stone.ball((x,q*.851,.052),(.051,.051,.02),BRASS,10,6)
    tag=Batch('SluiceSaltGlyph',r)
    # An open saddle boundary, repeated only at usable refuge surfaces.
    # It tiles the dry footprint; its slope and gaps are readable in greyscale.
    for x in [-.61,.61]:
        tag.tube([(x,-.334,.039),(x*.74,-.425,.04),(x*.39,-.416,.04)],.019,ASH,8)
        tag.tube([(x,.332,.039),(x*.74,.423,.04),(x*.39,.419,.04)],.019,ASH,8)
    tag.rod((-.16,-.013,.037),(.16,-.013,.037),.021,AGED,9)
    return r

def dial():
    r=Group('SluiceFieldDial')
    mount=Batch('FieldDialMount',r)
    mount.turn(ZERO,[(.02,.474),(.116,.534),(.177,.505),(.223,.415),(.426,.33),(.46,.27)],SILT,28)
    mount.hoop((0,0,.201),.438,.03,IRON,24,8)
    mount.hoop((0,0,.423),.317,.024,BRASS,25,8)
    for a in ring(6):mount.ball(xy(a,.479,.162),(.042,.042,.034),SALT,10,6)
    rotor=Batch('SluiceDialHandle',r,(0,0,.601))
    rotor.hoop(ZERO,.485,.048,LIME,28,9)
    for a in ring(3):
        with rotor.at(rot=(0,0,a)):
            rotor.rod((.111,0,0),(.459,0,.018),.043,BRASS,11)
            rotor.ball((.354,0,.082),(.08,.048,.038),SALT,12,6)
    rotor.turn(ZERO,[(-.102,.099),(-.04,.143),(.074,.165),(.139,.126)],IRON,16)
    rotor.rod((.024,0,.138),(.32,0,.152),.025,VIRIDIAN,10)
    rotor.plate([(.282,-.064),(.421,0),(.283,.066)],.141,.171,WHITE)
    return r

def hanging():
    r=Group('SluiceFieldPlummet')
    cage=Batch('SluicePlummetCage',r)
    cage.turn(ZERO,[(-.461,.237),(-.367,.364),(-.207,.406),(.247,.334),(.356,.212)],IRON,12)
    for z,rim in [(-.203,.396),(.166,.347)]:
        cage.hoop((0,0,z),rim,.026,BRASS,24,8)
    for a in ring(5):
        cage.rod(xy(a,.378,-.28),xy(a,.302,.287),.036,AGED,9)
    cage.hoop((0,0,.481),.132,.037,COPPER,19,7)
    cage.rod((0,0,.57),(0,0,1.14),.029,IRON,9)
    for x,y in [(0,-.36),(0,.36)]:
        cage.ball((x,y,.07),(.08,.044,.049),COPPER,12,8)
    arrest=Batch('SluiceJamFork',r)
    arrest.tube([(-.423,0,-.279),(-.413,0,.127),(-.253,0,.373)],.046,SALT,10)
    arrest.tube([(.423,0,-.279),(.413,0,.127),(.253,0,.373)],.046,SALT,10)
    return r

def models():
    return [refuge(),dial(),hanging()]

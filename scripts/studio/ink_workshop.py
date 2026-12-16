"""Hand-designed metre-scale parts for the ink ward, strict to Sculta.
Two existing gameplay pillar footprints are skinned; the skiff is a low,
walkable return landmark unlocked by actually crossing the player's bridge.
"""
from pottery import *

CREAM="d9cd9f"
WET="5e8178"
WOOD="453e31"
COAL="203134"
TIN="bca576"
RUST="9a4939"

def dryer():
    root=Group("PaperDryer")
    b=Batch("DryerStone",root)
    b.disk((0,0,.031),.679,.12,COAL,12,.031)
    b.disk((0,0,.132),.568,.087,WET,12,.019)
    for side in [-1,1]:
        b.rod((.42*side,0,.171),(.395*side,0,1.725),.079,WOOD,8,.023)
        b.box((.204*side,0,.328),(.352,.451,.106),WET,b=.028)
        b.rod((.444*side,0,.902),(.184*side,0,1.379),.046,TIN,6)
    b.rod((-.522,0,1.709),(.522,0,1.709),.059,WOOD,8,.023)
    for i in range(4):
        x=(i-1.5)*.190
        h=1.6-.028*(i%2)
        fold=Batch("DryerLeaf"+str(i),root,(x,0,h))
        fold.box((0,0,-.441),(.158,.027,.946),CREAM,b=.009)
        fold.box((0,-.018,-.775),(.114,.018,.101),RUST,b=.006)
        fold.rod((-.081,.024,-.441),(.085,.027,-.441),.023,TIN,6)
    return root

def press():
    root=Group("FanPress")
    base=Batch("PressPlinth",root)
    base.disk((0,0,.045),.658,.181,COAL,10,.039)
    base.box((0,0,.405),(.781,.79,.419),WOOD,b=.074)
    base.box((0,0,.651),(.758,.785,.081),TIN,b=.024)
    for side in [-1,1]:
        base.rod((.299*side,-.291,.503),(.314*side,.193,1.58),.077,WOOD,8)
        base.disk((.277*side,-.22,.737),.147,.102,TIN,8,.021)
    arm=Batch("FanLid",root,(0,.193,1.462))
    arm.rod((0,0,-.213),(0,0,.112),.093,TIN,10)
    arm.box((0,-.202,-.179),(.555,.617,.112),RUST,b=.041)
    for i in range(7):
        a=pi*(i-3)/11
        x,y=.48*sin(a),-.34-.26*cos(a)
        arm.rod((0,-.22,.044),(x,y,.026),.027,TIN,6)
        arm.box((x,y,-.003),(.124,.213,.028),CREAM,b=.009)
    return root

def boat():
    root=Group("ScrollKeel")
    b=Batch("KeelFold",root)
    b.plate([(-1.64,0),(-.74,-.496),(.697,-.46),(1.55,0),(.81,.496),(-.71,.516)],-.046,.072,CREAM)
    b.rod((-1.6,0,.111),(1.54,0,.111),.063,TIN,8)
    for xy in [-1,1]:
        b.rod((-1.57,0,.122),(-.71,.51*xy,.108),.044,WET,8)
        b.rod((-.71,.51*xy,.108),(.808,.483*xy,.102),.048,WOOD,8)
        b.rod((.808,.483*xy,.102),(1.53,0,.13),.044,WET,8)
    b.box((-.227,0,.153),(.231,.857,.073),WOOD,b=.012)
    b.box((.536,0,.191),(.096,.919,.068),TIN,b=.012)
    b.rod((-.944,.215,.132),(-.9,.22,.515),.034,WOOD,7)
    b.disk((-.9,.22,.51),.147,.116,RUST,9,.026)
    return root

def models():
    return [dryer(),press(),boat()]

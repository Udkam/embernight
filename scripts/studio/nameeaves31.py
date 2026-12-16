"""The folded eaves and paper rack, local Sculta originals for the northern lane."""
from pottery import *
WETWOOD="433d39"
INKSTONE="393d50"
WOOD_DRY="88583e"
RIBBON="b86d45"
PAPER="d7d4ac"
PARCH="b6ba9f"
TEAL="477671"
SALTPALE="c6bc98"
BRONZE="aa8559"

def eaves():
 r=Group('NameEavesArch')
 posts=Batch('WetTimbers',r)
 for side in [-1,1]:
    x=side*1.992+.081
    posts.turn((x,.041,0),[(0,.257),(.048,.348),(.125,.348),(.194,.279)],TEAL,20)
    posts.tube([(x,0,.136),(x*.953,-.011,.812),(x*.929,.017,1.337),(x*.973,.119,1.955)],.139,WETWOOD,12)
    posts.tube([(x*.969,.062,1.431),(x*.884,-.072,1.618),(x*.734,-.143,1.803)],.072,WOOD_DRY,10)
    posts.hoop((x*.979,.056,.251),.156,.022,BRONZE,22,8)
    posts.rod((x,.502,.204),(x*.957,.086,.647),.057,INKSTONE,10)
 crown=Batch('EavesSplitEave',r,(0,.116,1.933))
 for k,yy in enumerate([-.619,.08,.652]):
    # Exposed bamboo strips tie into the support beams instead of appearing as
    # floating planes. The three cross sections read differently from each bridge.
    ends=[(-2.787,yy,.030),(-1.881,yy,.161),(-.517,yy,.309),(.713,yy,.28),(1.802,yy,.191),(2.782,yy,.092)]
    crown.tube(ends,.096 if k==1 else .071,INKSTONE if k!=2 else TEAL,14)
    for j in [-1,1]:
       crown.rod((j*2.62,yy,.086),(j*2.91,yy+.07,.252),.048,BRONZE,10,.031)
 for k,(u,v,w) in enumerate([(-1.331,-.31,.59),(.026,-.358,.624),(1.316,-.359,.547)]):
    roof=Batch('WindLeaf'+str(k),r,(u,v,1.919))
    leaf=[(-w,-.642),(w*.931,-.664),(w*.992,.489),(.432,.73),(-.403,.696),(-w,.408)]
    roof.plate(leaf,-.03,.032,TEAL if k!=1 else SALTPALE)
    roof.rod((-w*.94,-.488,.033),(w*.935,-.469,.034),.018,BRONZE,8)
 drape=Batch('HangingName',r,(-.487,-.282,1.886))
 drape.rod((-.312,-.014,0),(.321,.071,0),.024,WOOD_DRY,9)
 drape.plate([(-.331,-.042),(.337,-.041),(.345,.072),(-.316,.059)],-.688,-.065,PARCH)
 for a,z in enumerate([-.361,-.22,-.155]):
    drape.rod((z,-.053,-.162),(z+.049,-.043,-.59+a*.061),.017,WETWOOD,8,.012)
 return r

def stand():
 r=Group('NameEavesRack')
 table=Batch('RackLegsAndRope',r)
 for x in [-.775,.792]:
    pol=[(x-.218,-.362),(x+.193,-.366),(x+.232,.204),(x+.02,.318),(x-.222,.246)]
    table.plate(pol,0,.135,INKSTONE)
    table.tube([(x,.094,.108),(x*.928,-.027,.383),(x*.901,-.018,.714)],.062,WOOD_DRY,10)
    table.hoop((x*.938,-.006,.295),.066,.013,BRONZE,18,7)
 tray=[(-.99,-.382),(-.689,-.469),(.66,-.421),(.998,-.251),(.92,.353),(-.66,.464),(-1.03,.269)]
 table.plate(tray,.657,.731,WETWOOD)
 p=Batch('PaperRackFlap',r,(-.19,.032,.75))
 p.plate([(-.403,-.24),(.44,-.196),(.397,.241),(-.067,.286),(-.418,.201)],0,.033,PAPER)
 for j in range(4):
    x=-.298+j*.16
    p.rod((x,-.166,.039),(x+.102,.16+.025*j,.042),.012,INKSTONE if j!=3 else RIBBON,8,.008)
 def beads():
    for x in [-.596,.591]:
       table.rod((x-.098,-.352,.73),(x+.104,-.298,.745),.045,BRONZE,9,.029)
    table.tube([(-.845,.24,.712),(-.742,.409,.788),(-.196,.53,.869),(.36,.473,.816),(.848,.281,.733)],.022,BRONZE,9)
 beads()
 return r

def lantern():
 r=Group('NameEavesMarker')
 b=Batch('MarkerBody',r)
 b.turn((0,0,0),[(0,.197),(.042,.315),(.104,.292),(.232,.12),(.548,.113),(.64,.209),(.705,.254)],INKSTONE,20)
 b.turn((0,0,.69),[(0,.237),(.096,.259),(.334,.312),(.412,.234),(.433,.171)],PAPER,20)
 b.hoop((0,0,.785),.277,.028,WOOD_DRY,20,8)
 b.hoop((0,0,1.055),.276,.022,RIBBON,20,8)
 b.turn((0,0,1.118),[(0,.324),(.064,.347),(.131,.22),(.181,.105)],TEAL,24)
 return r

def models():return [eaves(),stand(),lantern()]

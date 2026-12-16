"""Palm-sized models. Their solids, not a collision ring decal, mark cover."""
from rim_margins import *

def sign(i,name):
    r,b=stage(name)
    band(b,(0,0,.086),.698,.186,IRON,10)
    band(b,(0,0,.182),.672,.072,GOLD,10)
    if i==0:
        b.turn((0,0,.21),[(0,.431),(.228,.449),(.343,.344),(1.126,.467)],CIN,8)
        b.disk((0,0,1.394),.553,.132,BRASS,8)
        with b.at((.071,-.452,.915),(-.238,0,.081)):
            b.box(ZERO,(.673,.097,.393),PAPER)
            for j in [-1,1]:b.rod((j*.316,-.049,.181),(0,-.05,-.096),.026,BRASS,6)
            b.facade((0,-.071,-.071),.084,.061,CIN,7)
        b.turn((0,0,1.467),[(0,.579),(.148,.341),(.211,.107)],JADE,8)
        gem(b,(0,0,1.738),.102,FLAME)
    elif i==1:
        timber(b,(0,0,.229),.559,.864,JADE)
        jewel=Batch(name+'Vane',r,(0,0,1.098))
        for j,a in enumerate(ring(8)):
            jewel.sector(ZERO,.034,.519,a+.041,a+.756,-.38,.456,[AZURE,EMERALD,SUN,IRIS][j%4],2,glow=.626)
            jewel.rod(xy(a,.517,-.38),xy(a,.517,.456),.033,INK,6)
        for z in [-.391,.478]:band(jewel,(0,0,z),.549,.119,BRASS,8)
        jewel.turn((0,0,.553),[(0,.53),(.193,.132)],IRON,8)
        gem(jewel,(0,0,.776),.108,SUN)
    elif i==2:
        b.turn((0,0,.224),[(0,.391),(.14,.413),(.877,.622),(.931,.645)],'3f8162',14)
        band(b,(0,0,1.174),.656,.066,PEARL,14)
        b.disk((0,0,1.218),.571,.031,'b7803f',14)
        for j in range(3):
            with b.at((0,0,1.242),(0,0,2.09*j)):
                b.ball((.221,0,0),(.223,.068,.021),JADE,7,4)
        with b.at((-.211,.214,1.388),(.381,-.366,0)):
            b.disk(ZERO,.047,.954,WOOD,7);b.ball((0,0,.386),(.133,.095,.163),GOLD,8,5)
    elif i==3:
        b.disk((0,0,.973),.376,1.562,IRON,12)
        for z in [.276,.587,1.399,1.714]:band(b,(0,0,z),.488,.116,BRASS,10)
        b.facade((0,-.382,1.005),.343,.215,GOLD,14)
        b.facade((0,-.504,1.005),.292,.054,EMERALD,14,glow=.532)
        b.rod((0,-.551,1.01),(.131,-.551,1.179),.038,CIN,6,.021)
        b.disk((0,0,1.957),.091,.542,BRASS,8)
        gear(b,(0,0,2.211),.362,.114,8,CIN)
    elif i==4:
        with b.at((0,0,.261)):
            b.turn(ZERO,[(0,.412),(.326,.58),(.633,.574),(.876,.435)],'b7301a',16)
            for z in [.061,.862]:band(b,(0,0,z),.491,.121,INK,14)
            b.disk((0,0,.927),.438,.05,PAPER,14)
            b.disk((0,0,.967),.208,.06,CIN,14)
            for a in ring(10):gem(b,xy(a,.566,.352),.045,SUN)
            for i in [-1,1]:
                b.rod((-.44,i*.42,1.042),(.49,-i*.43,1.207),.052,GOLD,6)
                b.ball((.48,-i*.43,1.207),.09,CIN,8,5)
    elif i==5:
        b.turn((0,0,.206),[(0,.323),(.661,.53),(.72,.521)],PLUM,9)
        band(b,(0,0,.921),.591,.128,GOLD,9)
        b.disk((0,0,.988),.497,.067,INK,9)
        with b.at((0,0,.952),(.273,-.181,0)):
            vine(b,ZERO,1.048,PINK)
        vine(b,(.231,.169,.984),.657,IRIS)
    return r

def models():
    for i,name in enumerate(['PillarPost','PrismBeacon','TeaCup','TideGauge','GardenDrum','DawnPot']):
        yield sign(i,name)


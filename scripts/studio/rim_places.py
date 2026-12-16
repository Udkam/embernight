"""Houses between the six estuaries. Metres; keep the wall footprint within
banks.sizes. The tall hanging signs have their own hinge and shading group."""
from lacquer_quays import *

def post():
    r,b=stage('SwallowPost')
    base(b,7.961,4.661,BRASS)
    house(b,0,2.683,1.026,2.019,CIN,'efc782',PAPER)
    pitched(b,2.028,3.177,1.645,.94,'174a49','517369')
    house(b,2.759,1.417,.919,1.847,'946341','f0b468','ab3d29')
    pitched(b,4.583,2.109,1.44,1.241,'102f36','819879')
    for j in [-1,1]:
        # Letter drawers, covered sorting shelf and hanging bell.
        for k in range(4):
            x=j*(.867+k*.51)
            b.box((x,-1.703,.687),(.487,.676,1.356),'964331',.026)
            for z in [.341,.723,1.093]:
                b.box((x,-2.034,z),(.384,.094,.11),SOOT)
                b.box((x,-2.09,z-.12),(.123,.066,.071),PAPER)
        b.box((1.659*j,-1.749,1.44),(2.191,.816,.121),INK)
        b.disk((3.245*j,-.283,1.72),.072,3.577,GOLD,8)
        b.rod((3.268*j,-.281,3.511),(3.104*j,-1.113,3.688),.059,BRASS,6)
        lit_silk(b,(3.151*j,-1.044,2.889),.921,RED)
    b.rod((0,0,5.637),(0,0,6.661),.067,BRASS,7)
    vane=Batch('SwallowPostVane',r,(0,0,6.486))
    with vane.at(ZERO,(pi/2,0,0)):
        vane.plate([(-1.419,-.146),(-.568,.143),(-.147,.129),(.949,.791),(.576,.064),
                    (1.003,-.09),(.373,-.18),(-.389,-.124),(-1.286,-.69),(-.738,-.081)],-.041,.043,GOLD)
        vane.rod((-.317,.021,-.062),(.667,.031,-.062),.071,CIN,6)
    return r

def roseglass():
    r,b=stage('GlassArcade')
    base(b,8.174,4.711,'35617a')
    b.box((0,.442,1.834),(5.732,2.853,3.583),'273547',.1)
    for j in [-1,1]:
        x=j*2.918
        b.disk((x,0,2.28),.549,4.57,'2d6574',8)
        b.turn((x,0,4.502),[(0,.791),(.176,.803),(.932,.433),(1.941,.067)],'133b55',8)
        gem(b,(x,0,6.388),.172,SUN)
        for k in range(5):
            for i in [-1,1]:
                with b.at((x,-.112,0),(0,0,i*.603)):
                    b.box((0,-.466,.563+k*.807),(.344,.146,.614),[EMERALD,SUN,AZURE,IRIS,FLAME][k],.045,glow=.519)
        b.rod((x,-.77,1.748),(j*3.779,-1.553,.102),.171,GOLD,6)
        b.box((j*2.83,-1.316,.264),(1.426,1.134,.731),JADE,.092)
    b.facade((0,-.292,3.273),2.456,2.754,IRON,32)
    for z in [.131,.428,.727]:b.box((0,-1.991,z),(4.73,(1.04-z*.74),.296),JADE)
    with b.at((0,-1.7,3.289),(pi/2,0,0)):
        for rr in [1.982,2.233,2.424]:b.hoop(ZERO,rr,.051,GOLD,32,6)
        for i,a in enumerate(ring(16)):
            b.sector(ZERO,1.202,1.941,a+.019,a+.371,.012,.071,[IRIS,AZURE,EMERALD,SUN][i%4],4,glow=.532)
            b.rod(xy(a,1.148),xy(a,2.254),.053,'1c3541',7)
            gem(b,xy(a+.19,2.132,.014),.129,GOLD)
    rose=Batch('GlassArcadeCog0',r,(0,-1.854,3.289))
    with rose.at(ZERO,(pi/2,0,0)):
        for i,a in enumerate(ring(8)):
            with rose.at(xy(a,.665),(0,0,a)):
                rose.ball(ZERO,(.533,.18,.063),[FLAME,LIGHT,EMERALD,PINK][i%4],10,6,glow=.729)
        rose.hoop(ZERO,1.21,.051,BRASS,28,6)
        gem(rose,(0,0,.037),.269,PEARL)
    return r

def tea():
    r,b=stage('TeaGrotto')
    base(b,8.393,4.869,'375d45')
    house(b,0,2.736,1.023,1.916,'693b21','f8b456','b3af82')
    pitched(b,1.941,3.118,1.816,.892,'254433','72864a',False)
    # A green-ware teapot whose handle is an actual opening.
    with b.at((.055,.102,2.514)):
        b.turn(ZERO,[(0,1.064),(.153,1.255),(.649,1.595),(1.42,1.66),(1.769,1.451),(2.216,1.033)],'306344',24)
        for z,rad in [(.53,1.573),(.694,1.632),(1.916,1.362),(2.192,1.17)]:band(b,(0,0,z),rad,.071,'b9c88b',22)
        with b.at((1.643,0,1.37),(pi/2,0,0),(1.15,1,1)):
            b.hoop(ZERO,.919,.148,'568263',24,7)
        b.rod((-.87,0,.627),(-2.168,0,1.093),.423,JADE,12,.311)
        b.rod((-2.125,0,1.073),(-2.737,0,2.132),.311,JADE,12,.178)
        b.rod((-2.61,0,1.931),(-2.731,0,2.213),.221,BRASS,12,.24)
        for a in ring(8):
            with b.at(xy(a,1.63,1.3),(0,0,a)):
                b.ball(ZERO,(.051,.423,.126),SUN,8,5)
    lid=Batch('TeaGrottoLid',r,(.055,.102,4.77))
    lid.turn(ZERO,[(0,1.153),(.042,1.222),(.23,1.118),(.45,.143)],'658846',18)
    lid.ball((0,0,.556),.217,GOLD,12,7)
    for side in [-1,1]:
        for j in range(3):
            x=side*(.954+j*.912)
            b.disk((x,-1.977,.424),.421,.943,WOOD,9)
            band(b,(x,-1.977,.702),.45,.074,BRASS,10)
            b.disk((x,-1.977,.912),.397,.103,'a5a549',12)
            vessel(b,(x,-1.96,.942),.421,PAPER)
        cypress(b,(3.468*side,.651,0),1.121,'527444')
    return r

def models():
    for build in [post,roseglass,tea]:yield build()


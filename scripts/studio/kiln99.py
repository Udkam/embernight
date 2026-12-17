"""Original clay kiln sections measured to the shared Embernight road profile.
No copied imagery: arch structure, dragged glaze and vessel shapes are authored."""
from pottery import *

BRICK='8d5948'
SHADE='5e4843'
COAL='403b38'
PUTTY='a8795a'
BISQUE='bda280'
TRANS='776652'
BONE='d7bf95'
SLIP='817d64'
JADE='47786d'

def arch(b,z0,z1,inside,outer,colors,count=11):
    spring=.96
    rx,ry=inside; x1,y1=outer
    for i in range(count):
        a=pi*i/count+.006; c=pi*(i+1)/count-.006
        out=[(x1*cos(a+(c-a)*j/4),y1*sin(a+(c-a)*j/4)) for j in range(5)]
        inn=[(rx*cos(a+(c-a)*j/4),ry*sin(a+(c-a)*j/4)) for j in reversed(range(5))]
        with b.at((0,0,spring),(pi*.5,0,0)):
            b.plate(out+inn,z0,z1,colors[(i*5+count)%len(colors)])
    return b

def portal():
    g=Group('KilnPortal99')
    f=Batch('KilnPortalVoussoirs99',g)
    arch(f,-.33,.34,(2.37,2.02),(2.79,2.46),[BRICK,PUTTY,SHADE,BRICK,BISQUE])
    arch(f,-.392,-.319,(2.39,2.041),(2.48,2.138),[TRANS,PUTTY,BRICK],13)
    for side in [-1,1]:
        x=side*2.62
        f.loft([[(x+u,y,z) for u,y in [(-.327,-.58),(.38,-.49),(.41,.55),(-.39,.64)]]
          for z in [-.302,.081,.916]],BRICK if side<0 else SHADE)
        f.plate([(x-.44,-.587),(x+.417,-.545),(x+.435,.568),(x-.442,.638)],-.253,-.025,COAL)
        f.tube([(side*2.46,-.419,.289),(side*2.52,.019,.284),(side*2.48,.46,.316)],.042,PUTTY,8)
        f.tube([(side*2.54,-.42,.641),(side*2.58,.19,.627),(side*2.54,.46,.679)],.035,TRANS,7)
    return g

def vault():
    g=Group('KilnBarrel99')
    f=Batch('KilnFusedBarrel99',g)
    arch(f,-2.83,2.88,(2.382,2.041),(2.69,2.351),[BRICK,SHADE,BRICK,PUTTY,SHADE],15)
    # Three surface courses have different thermal firing marks and lengths.
    for i,(t,a,c,k) in enumerate([(.44,-2.31,1.27,.056),(.92,-1.17,2.53,.081),(2.11,-2.32,2.13,.066),(2.7,-.857,2.43,.067)]):
        f.tube([(2.7*cos(t+sin(j)*.018),a+(c-a)*j/9,.949+2.357*sin(t+sin(j)*.018))
          for j in range(10)],k,PUTTY if i%2 else TRANS,7)
    return g

def vessel():
    g=Group('KilnColdBowl99')
    b=Batch('KilnColdStack99',g)
    b.plate([(-.41,-.27),(.327,-.337),(.405,.22),(.33,.31),(-.343,.35),(-.443,.108)],.012,.158,COAL)
    b.plate([(-.43,-.241),(.31,-.347),(.437,.25),(.13,.35),(-.39,.24)],.158,.211,SHADE)
    b.turn((0,0,.207),[(0,.099),(.056,.106),(.116,.244),(.236,.287),(.246,.264),
                        (.217,.252),(.151,.224),(.077,.1),(.064,.012)],BONE,45)
    b.turn((0,0,.215),[(0,.073),(.025,.073),(.026,.019)],TRANS,25)
    b.tube([(-.246,-.03,.41),(-.316,-.014,.365),(-.329,.006,.27),(-.225,.024,.341)],.037,SLIP,12)
    b.tube([(.250,-.054,.419),(.308,-.022,.386),(.294,.008,.335),(.227,.027,.345)],.036,BISQUE,11)
    b.tube([(-.036,-.056,.293),(-.079,-.034,.303),(-.014,.007,.283),(.042,.027,.289),(.073,.014,.297)],.01,JADE,8)
    return g

def windcap():
    g=Group('KilnWindCap99')
    b=Batch('KilnOuterFlue99',g)
    b.loft([[(-1.04,-.609,z),(.98,-.538,z),(.93,.61,z),(-.719,.737,z)] for z in [-1.064,-.291,-.091]],SHADE)
    b.turn((0,0,-.09),[(0,.616),(.19,.67),(.279,.59),(.674,.414),(1.16,.378),
                        (1.263,.424),(1.323,.368),(1.32,.293),(.899,.274),(.447,.476),(.124,.507)],BRICK,36)
    for z,r in [(.238,.598),(.569,.484),(.921,.398),(1.16,.39)]:
        b.hoop((0,0,z),r,.029,PUTTY if z<.8 else COAL,32,6)
    b.tube([(-.502,-.453,.19),(-.473,-.348,.402),(-.453,-.247,.545),(-.303,-.239,.618)],.036,SLIP,7)
    b.tube([( .325,-.390,.212),(.369,-.335,.34),(.391,-.31,.518)],.027,SLIP,7)
    return g

def models():return [portal(),vault(),vessel(),windcap()]

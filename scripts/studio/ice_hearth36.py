"""A low salt-glazed furnace, left by the night watch in the snow chapel."""
from pottery import *
from math import sin,cos
SNOW='93baca'
SALT='d5ded1'
BASALT='294153'
GLAZE='3d7580'
COPPER='98684d'
BRASS='e0ac71'
SOOT='272632'
EMBER='ed924e'
LIGHT='f8d194'

def brazier():
    root=Group('SnowChapelHearth')
    stone=Batch('SnowHearthPlinth',root)
    # Curved, deliberately uneven stratification and lip. All stone stays
    # well below the boot: this is an inset heating grate, not an obstacle.
    stone.turn(ZERO,[(-.095,.569),(-.022,.643),(.016,.618),(.049,.55),(.058,.439)],BASALT,24)
    stone.turn(ZERO,[(.033,.518),(.053,.547),(.079,.524),(.079,.469)],GLAZE,24)
    stone.hoop((0,0,.065),.542,.019,SALT,24,7)
    metal=Batch('SnowHearthGrate',root)
    metal.turn(ZERO,[(.016,.478),(.036,.479),(.05,.456),(.054,.422),(.044,.397)],COPPER,28)
    metal.turn(ZERO,[(.028,.414),(.044,.413),(.046,.076)],SOOT,26)
    metal.hoop((0,0,.06),.437,.014,BRASS,26,7)
    for i in range(8):
        a=i*2*pi/8+.131;x,y=cos(a),sin(a);v=(-y,x)
        metal.tube([(.42*x,.42*y,.062),(.301*x+v[0]*.092,.301*y+v[1]*.092,.066),
          (.185*x+v[0]*.112,.185*y+v[1]*.112,.071),(.102*x,.102*y,.072)],.012,BRASS,7)
        if i%2==1:
            metal.ball((.49*x,.49*y,.061),.026,SALT,9,6)
    heat=Batch('SnowHearthEmber',root)
    heat.turn(ZERO,[(.042,.37),(.057,.368),(.059,.075)],EMBER,25)
    heat.hoop((0,0,.077),.355,.013,LIGHT,25,7)
    heat.ball((0,0,.071),.085,BRASS,12,7)
    return root

def models():
    return [brazier()]

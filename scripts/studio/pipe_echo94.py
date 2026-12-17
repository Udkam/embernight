"""The original three-knock pipe, with separately jointed tongues and palm lever.
Everything is attached to the old fixed copper fitting; this is not a new wall.
"""
from pottery import *

OXIDE='404f50'
DARK='384449'
COPPER='987a55'
BRASS='c39858'
SALT='d4ded0'
JADE='91bcb4'
IRON='616f64'
FIBER='81584b'

def models():
    root=Group('SpeakingTube94')
    c=Batch('TubeManifold94',root)
    c.plate([(-.84,-.258),(-.742,-.365),(.667,-.341),(.82,-.191),(.823,.147),
             (.628,.269),(-.69,.27),(-.835,.174)],.035,.132,DARK)
    c.tube([(-.712,-.286,.157),(-.323,-.295,.157),(.295,-.284,.159),(.671,-.273,.156)],.029,IRON,7)
    c.tube([(-.757,.159,.433),(-.799,.137,.303),(-.624,.121,.228),(.645,.119,.223),
            (.759,.078,.272),(.782,.065,.489)],.071,OXIDE,9)
    for j,(x,h) in enumerate([(-.536,1.20),(0,1.435),(.536,1.687)]):
        c.tube([(x,.126,.213),(x-.059,.124,.48),(x-.041,.073,.688),
                (x+.026,.009,h-.367),(x,0,h-.115)],.126,COPPER,10)
        c.disk((x,.067,.316),.164,.13,OXIDE,14,.019)
        c.disk((x+.004,.023,h-.311),.158,.088,BRASS,14,.017)
        c.disk((x,0,h-.097),.183,.192,OXIDE,16,.032)
        c.hoop((x,0,h+.003),.151,.024,BRASS,16,6)
        for k in (-1,1):
            c.ball((x+k*.147,-.039,h+.004),(.033,.032,.028),'b8a986',8,5)
        tab=Batch('TubeTongue94_'+str(j),root,(x,-.027,h+.026))
        edge=.24 if j==2 else .211
        reach=.755 if j==2 else .535
        silhouette=[(-.13,-.018),(-edge,-reach*.44),(-edge*.92,-reach*.75),
                    (-.036,-reach),(.037,-reach*.984),(edge*.92,-reach*.759),(edge,-reach*.48),(.137,-.015)]
        tab.plate(silhouette,-.027,.017,BRASS if j==2 else IRON)
        tab.plate([(a*.835,b*.873-.027) for a,b in silhouette],.014,.037,SALT if j==2 else JADE,
                  glow=.13 if j==2 else .067)
        # When raised, the camera sees the back of the tongue. These insets
        # are the pale underside, not an exposure change to the whole room.
        tab.plate([(a*.839,b*.878-.025) for a,b in silhouette],-.044,-.025,
                  'e2d2a3' if j==2 else 'aad0c2',glow=.23 if j==2 else .17)
        tab.tube([(-.099,-reach*.67,-.047),(0,-reach*.81,-.051),(.099,-reach*.67,-.047)],
                 .016,'89704f' if j==2 else OXIDE,6)
        # Notches make first, second and reply readable in grey as well.
        for k in range(j+1):
            xx=(k-j*.5)*.091
            tab.rod((xx,-.113,-.051),(xx,-.205,-.051),.015,DARK,6)
    grip=Batch('TubePalm94',root,(.37,-.146,.884))
    grip.rod((-.173,.009,0),(.175,.009,0),.029,BRASS,9)
    grip.tube([(.012,.0,.01),(.02,-.128,.061),(.013,-.275,.098)],.048,IRON,8)
    with grip.at((.013,-.304,.102),rot=(.68,0,.3)):
        grip.plate([(-.119,-.124),(.131,-.116),(.122,.096),(.081,.136),(-.129,.091)],-.031,.035,FIBER)
        grip.rod((-.088,-.072,.038),(.094,-.064,.038),.014,SALT,6)
    yield root

"""The four shared last-lantern props, from measured silhouettes not cubes."""
from pottery import *
CEDAR="4e3c33"
WALNUT="714b3a"
ORANGE="a83e28"
GOLDLEAF="c89368"
SLATEBLUE="576d73"
CLAY="857a67"
IVORY="e5d8b4"
BRONZEWET="426865"
OXIDE="8a4433"

def desk():
    root=Group('WakeDesk')
    stone=Batch('WakeDeskPillar',root)
    stone.turn((0,0,0),[(0,.807),(.064,.946),(.132,.947),(.202,.623),(.374,.498),(.741,.599),(.803,.719),(.852,.843)],SLATEBLUE,30)
    stone.hoop((0,0,.746),.622,.04,GOLDLEAF,25,8)
    stone.plate([(-.987,-.629),(.845,-.651),(.996,-.462),(.957,.475),(.676,.632),(-.799,.598),(-1,.366)],.846,.949,CLAY)
    board=Batch('WakeLedger',root,(.104,-.028,.942))
    panels=[
        [(-.714,-.35),(-.07,-.335),(-.011,.367),(-.708,.275)],
        [(.045,-.369),(.74,-.333),(.682,.26),(.037,.367)]]
    for i,leaf in enumerate(panels):
        board.plate(leaf,0,.081,WALNUT)
        board.plate([(x*.93,y*.93) for x,y in leaf],.081,.1,IVORY)
        for y in range(5):
            width=.489-(.138 if y==4 else 0)-.077*(y%3)
            x=.138 if i else -.565
            board.rod((x,-.216+y*.092,.104),(x+width,-.23+y*.097,.106),.011,[BRONZEWET,OXIDE,SLATEBLUE][y%3],8)
    board.rod((-.014,-.342,.082),(.014,.357,.103),.027,ORANGE,9)
    name=Batch('WakeWrittenName',board.node,(.491,.194,.101))
    name.rod((-.114,-.016,.008),(.147,-.039,.008),.019,ORANGE,10)
    name.rod((-.038,-.039,.006),(.019,.024,.008),.017,OXIDE,10)
    name.rod((.082,-.063,.009),(.103,.016,.004),.014,OXIDE,9)
    rack=Batch('WakeClapperRack',root,(0,0,.939))
    for x in [-.536,.499]:
        z=.76 if x<0 else .83
        rack.tube([(x,.307,0),(x-.03,.318,.408),(x-.068,.29,z)],.069,WALNUT,12)
    rack.tube([(-.657,.301,.711),(-.331,.296,.84),(.166,.327,.857),(.555,.309,.78)],.068,CEDAR,12)
    tongue=Batch('WakeClapper',rack.node,(.12,.33,.843))
    tongue.rod((0,0,0),(0,0,-.527),.03,OXIDE,11)
    tongue.turn((0,0,-.561),[(0,.14),(.05,.164),(.1,.151),(.132,.11)],GOLDLEAF,16)
    return root

def keel():
    root=Group('WakeSkiff')
    hull=Batch('WakeSkiffShell',root)
    planks=[
      (-.206,[(-.889,0),(-.593,-.282),(.715,-.284),(1.209,.026),(.637,.336),(-.591,.339)]),
      (.034,[(-1.871,0),(-1.026,-.387),(.807,-.413),(1.772,.008),(.811,.505),(-1.09,.492)]),
      (.317,[(-2.206,-.014),(-1.04,-.534),(.915,-.523),(2.013,.025),(.883,.586),(-1.1,.592)])]
    hull.loft([[(x,y,z) for x,y in row] for z,row in planks],CEDAR)
    for z,row in planks[1:]:
        for ((x,y),(u,v)) in zip(row,row[1:]+row[:1]):
            hull.rod((x,y,z+.045),(u,v,z+.044),.038,GOLDLEAF if z>.2 else BRONZEWET,10,.028)
    for x in [-.73,-.08,.67]:
        hull.rod((x,-.39,.334),(x+.052,.475,.359),.069,WALNUT,10,.052)
    c=Batch('WakeLantern',root,(-.377,.102,.337))
    c.turn((0,0,0),[(0,.106),(.078,.137),(.277,.126),(.312,.114)],ORANGE,18)
    c.hoop((0,0,.118),.126,.019,CEDAR,18,8)
    c.hoop((0,0,.248),.116,.016,GOLDLEAF,18,8)
    c.rod((-.03,0,.281),(-.029,0,.494),.029,IVORY,10)
    return root

def table():
    root=Group('WakeTable')
    s=Batch('WakeTableOak',root)
    for x in [-1.37,1.35]:
      for y in [-.493,.481]:
        s.tube([(x,y,.033),(x*.943,y*.894,.18),(x*.84,y*.814,.58)],.085,CEDAR,12)
        s.hoop((x*.941,y*.899,.19),.088,.013,BRONZEWET,13,8)
    top=[(-1.899,-.475),(-1.589,-.852),(.356,-.809),(1.578,-.661),(1.947,-.328),(1.866,.389),(1.442,.682),(-1.438,.71),(-1.793,.482)]
    s.plate(top,.545,.696,WALNUT)
    for k in [-3,-2,-1,0,1,2,3]:
      t=k*.176
      s.rod((-1.516,t,.699),(1.421,t+.083,.706),.011,CEDAR,8)
    for i in range(7):
        x=[-1.284,-.703,-.169,.394,1.012,1.462,.24][i]
        y=[-.26,.307,-.316,.207,-.277,.317,-.566][i]
        cup=Batch('WakeBowl'+str(i),root,(x,y,.709))
        cup.solid('revolve([(0,0),(.112,0),(.203,.045),(.238,.111),(.245,.166),(.219,.172),(.199,.123),(.177,.067),(.102,.036),(0,.036)],segs=27) | smooth(53)',IVORY if i==6 else [CLAY,SLATEBLUE,BRONZEWET][i%3])
        cup.hoop((0,0,.174),.226,.012,ORANGE if i==6 else GOLDLEAF,22,8)
    return root

def models():
    return [desk(),keel(),table()]

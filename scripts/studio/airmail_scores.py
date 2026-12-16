"""Six banks, leaves I and II. Original acoustic chamber scores.
Both rooms have a melody that changes meaning in the second half: a lift
becomes a falling kite; an answer in the glass turns back on its source.
"""
from river_scores import ensemble,tune,series,toll


def post():
    """燕过四更 / Paper-swallow post: 28 bars of 6/8 grouped 4+3+4+3 pairs."""
    a,b,c=ensemble('post',126,21,'燕过四更')
    kite=a.stave('FluteSusNV',-24.7,-.13,.197,183,8566)
    reed=a.stave('ClarinetSus',-27,.14,.173,124,6964)
    tail=a.stave('Harp',-25,.207,.172,103,8396)
    boy=a.stave('CelloEnsPizz',-25.3,-.139,.148,67,5789)
    mail=b.stave('ViolaEnsSpic',-24.8,-.174,.139,107,7245)
    roll=b.stave('BassoonStac',-26,.103,.135,77,5716)
    wood=b.stave('GM-StylePerc',-28,.212,.083,66,6874)
    sky=c.stave('ViolinEnsSusVib',-24.3,-.197,.213,124,7959)
    brass=c.stave('FHornStac',-26,.238,.16,88,5439)
    wide=c.stave('ContrabassSpic',-25.8,-.047,.148,36,3282)
    drum=c.stave('Timpani',-26.1,.13,.209,33,3041)
    # Inhalations between these five phrases let the cable and stamp speak.
    for t,line in [
      (.485,[(69,.491),(74,.496),(76,.623),(79,.858),(81,1.461),(79,.432),(76,.249),(74,.681),(69,1.011),(67,1.42),(69,1.599)]),
      (12.531,[(67,.482),(69,.482),(72,1.524),(74,1.431),(76,.511),(72,.756),(69,.718),(67,.513),(65,.521),(62,2.16)]),
      (24.467,[(69,.492),(74,.519),(76,.481),(79,.998),(81,.97),(84,.566),(81,1.36),(76,1.107),(74,.413),(72,.483),(74,2.624)]),
      (43.279,[(76,.246),(79,.511),(81,1.419),(83,.561),(84,1.941),(86,1.029),(81,.482),(76,2.134),(74,.563),(76,.412),(79,2.348)]),
      (63.478,[(84,.517),(81,.517),(79,.619),(76,.804),(74,1.461),(76,.433),(79,.291),(81,.74),(76,1.28),(72,1.332),(69,2.424)]),
      (77.89,[(67,.44),(69,.486),(74,.697),(72,.813),(69,1.09),(67,.717),(64,1.427)])]:
        tune(kite,t,line,.582 if t<41 else .681)
    for t,p in [(6,[57,62,65,67,65,64,62]),(18,[60,65,67,69,72,69,65]),
       (33,[57,62,64,67,72,74,72]),(38.99,[69,67,64,62,60,57,55]),
       (54,[59,64,67,69,67,65,64]),(60,[57,62,65,69,72,69,67]),
       (72,[60,62,64,67,69,65,64])]:
        tune(reed,t+.086,list(zip(p,[1,.526,.757,.716,1.035,.478,1.427])),.549)
    harmony=[(38,57,62,65),(36,55,60,64),(34,53,58,62),(33,55,60,64),
      (38,57,62,65),(41,57,60,65),(36,55,62,64),(43,59,62,67),
      (45,60,65,69),(43,59,64,67),(41,57,60,65),(38,57,62,65),
      (36,55,60,64),(33,55,61,64)]
    for i,(r,low,m,hi) in enumerate(harmony):
        z=i*6;lift=i in (3,6,10,13);q=.711 if i in (0,4,7,11) else .586
        boy(z+.029,r+12,1.143,q);boy(z+3.091,r+19,.779,.548)
        series(tail,z+.508,[low,m,hi,m+12],.488,.552,.022,.951)
        if not lift:series(tail,z+3.528,[hi+12,m+12,low+12,m,hi],.489,.511,.027,.842)
        series(mail,z,[low,m,hi,-1,hi,m,low,hi,-1,m,low,m],.499,.693,.006,.62)
        for off,n in [(0,r+12),(1.476,low),(3.472,r+19),(4.477,r+12)]:roll(z+off,n,.484,q)
        toll(wood,z,[(.015,77,.87),(1.534,76,.639),(2.546,75,.403),(3.01,77,.87),(5.01,76,.715)],.671)
        if lift:toll(wood,z,[(4.496,54,.714),(5.413,40,.523),(5.733,40,.786)],.693)
        # The horns shift to groups of two while the kite is still in three.
        for j in range(3):
            brass(z+2*j,[low,m,hi][j],.625,q+.016*j)
            wide(z+2*j+.008,r if j!=1 else r+7,.679,q+.01)
        drum(z,r+12,1.139,q)
        if i%2==1:drum(z+4.518,r+12,.754,.619)
        if i not in (3,10):
            tune(sky,z+.127,[(hi+12,1.821),(m+12,1.023),(low+12,1.621),(m+12,1.191)],q-.043)
    return a,b,c


def glass():
    """两扇窗 / Mirrored market: four seventeen-beat panes. The solo
    violin answers the treble keys around D, delayed by a dotted beat.
    """
    a,b,c=ensemble('pane',102,17,'两扇窗')
    keys=a.stave('UprightPiano',-24.9,-.171,.238,88,8283)
    prism=a.stave('Glockenspiel',-31.7,.342,.313,413,9181)
    held=a.stave('ViolaEnsSusVib-Quiet',-26.6,.232,.252,104,5138)
    low=a.stave('CelloEnsSusVib-Quiet',-25.6,-.098,.263,58,4634)
    bow=b.stave('SViolinVib',-24.9,.078,.211,165,6848)
    crack=b.stave('Xylophone',-29.8,-.293,.128,246,7488)
    walk=b.stave('ContrabassPizz',-23.9,-.117,.119,53,3344)
    lower=b.stave('CelloEnsSpic',-26.9,.223,.148,69,5201)
    crown=c.stave('FluteExpVib',-26.1,-.27,.232,187,8178)
    press=c.stave('ViolinEnsSpic',-25.4,.202,.178,134,6984)
    blow=c.stave('FHornSus',-25.6,-.125,.227,72,5771)
    tread=c.stave('GM-StylePerc',-27.3,.041,.119,41,7976)
    # Neither mirror line is a looped sample. A different last bar turns
    # each pane's cadence toward the next room.
    phrases=[
      [74,77,76,74,69,70,72,77,81,79,76,74,72],
      [69,72,70,69,65,67,69,74,77,76,72,70,69],
      [74,77,79,81,83,84,81,76,74,69,72,76,77],
      [81,79,77,76,74,72,70,69,65,64,69,72,73]]
    bass=[[38,34,36,33],[41,36,34,33],[43,36,38,41],[34,38,40,33]]
    scale=[57,58,60,62,64,65,67,69,70,72,74,76,77,79,81,83,84,86,88,89,91]
    for i,p in enumerate(phrases):
        z=17*i
        lengths=[1.041,.484,1.512,.917,1.481,.547,.93,1.144,1.371,.596,1.513,1.432,1.681]
        reflected=[75 if n==73 else scale[20-scale.index(n)] for n in p]
        tune(keys,z+.058,list(zip(p,lengths)),.653,legato=.831)
        tune(bow,z+1.52,list(zip(reflected,lengths)),.647 if i==2 else .596)
        for k in (0,3,7,10):
            prism(z+sum(lengths[:k])+.076,p[k]+7,1.214,.395+.041*i)
        tune(crown,z+5.113,[(p[3]+7,1.74),(p[6]+7,1.282),(p[7]+7,.65),
             (p[5]+7,1.762),(p[9]+7,.47),(p[11]+7,1.625),(p[12]+7,2.96)],.611)
        for j,r in enumerate(bass[i]):
            y=z+4*j;span=4 if j<3 else 5
            m=r+19;h=r+24
            low(y+.029,r+12,span-.193,.522)
            held(y+.239,m,span-.481,.513);walk(y,r,.728,.692)
            walk(y+2.45,r+7,.674,.559)
            series(crack,y+.496,[h,h+7,-1,h+12,-1,h+7],.496,.514,.017,.569)
            series(lower,y,[r+12,-1,m,h,m,r+12,-1,m],.501,.672,.011,.631)
            series(press,y+.017,[h,h+7,h+12,h+7,h+12,h+7,h,h+7],.463,.675,.009,.642)
            blow(y+.16,r+12,span-.364,.62 if j%2 else .682)
            toll(tread,y,[(0,36,.92),(.744,76,.51),(1.99,40,.88),(2.486,75,.513),(3.264,77,.706)],.653)
        toll(tread,z+16,[(.013,78,.921),(.53,36,.644)],.684)
    return a,b,c

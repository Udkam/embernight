"""Fenestrated dock rail and unfinished stamp. Local Sculta art, metres."""
from pottery import *
from math import pi

def tally():
    r=Group('DockReceiptTally')
    oak, cut, salt, brass, dark, rope, wax, ivory = (
        '574441','8f634c','90a29c','ba885f','29383c','96674d','a83732','e8d7ac')
    base=Batch('DockReceiptMount',r)
    # A pair of tapered elbows, open underneath. Cross-sections and exposed
    # bolts are on the load path; the salt line is only on the river-facing foot.
    for x, h in [(-.381,.894),(.393,.927)]:
        base.turn((x,.178,0),[(.02,.112),(.108,.133),(.172,.11),(.737,.078),(h,.084)],oak,9)
        base.rod((x,.178,.24),(x,-.211,.746),.048,cut,9,r2=.039)
        base.hoop((x,.178,.144),.108,.014,salt,16,7)
        base.ball((x,-.22,.753),.031,brass,12,7)
    # The panel faces the walk. An asymmetrical step at the top aligns the
    # docket; the outer wear brightens the cut edge, not the entire stand.
    pane=Batch('DockReceiptPlate',r,(0,-.026,.936))
    with pane.at(ZERO,(pi*.42,0,.007)):
        profile=[(-.59,-.399),(.562,-.399),(.633,-.253),(.597,.265),(.317,.382),
          (.171,.369),(.126,.321),(-.195,.325),(-.309,.401),(-.586,.305)]
        pane.plate(profile,-.065,.044,oak)
        pane.tube([(-.571,-.37,.054),(-.569,.286,.054),(-.309,.381,.054),
          (-.195,.305,.054),(-.115,.309,.054)],.021,cut,8)
        pane.tube([(.127,.297,.059),(.331,.351,.059),(.577,.249,.059),
          (.602,-.234,.059),(.541,-.372,.059)],.021,cut,8)
        for x in [-.483,.481]:
            pane.rod((x,-.364,.08),(x+.031,-.499,-.129),.027,brass,10)
            pane.ball((x,-.308,.052),.043,brass,12,7)
        pane.sector((.239,-.189,.059),.127,.151,-pi*.5,pi*.5,0,.009,dark,19)
        for y in [-.18,-.076,.034]:
            pane.rod((-.385,y,.051),(-.312,y,.051),.009,salt,7)
    card=Batch('DockReceiptLeaf',r,(0,-.026,.936))
    with card.at(ZERO,(pi*.42,0,.007)):
        card.plate([(-.235,-.284),(.316,-.248),(.33,.169),(.201,.262),
          (-.196,.257),(-.251,.174)],.06,.076,ivory)
        for x,l in [(-.115,.201),(-.056,.147),(.004,.113)]:
            card.rod((x,l,.078),(x+.004,-.192,.078),.012,oak,7)
        # Broken half-seal aligns with the stain left after lifting the page.
        with card.at((.236,-.189,.076)):
            card.plate([xy(pi*.5+pi*k/22,.131)[:2] for k in range(23)],0,.02,wax)
        card.rod((-.234,.239,.085),(.2,.259,.085),.022,rope,8)
    return r

def models():
    return [tally()]

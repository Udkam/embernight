// Sculta and the journey both read these coordinates. Positive Y is south.
export const inlets = {
  "Keel":{"x":-43.35,"y":51.6,"zh":"泊潮坞","en":"The Drydock","role":"anchorage","tone":3,"edge":[[-15,-4],[-11,-10],[-4,-12],[7,-11],[13,-7],[15,1],[12,8],[5,11],[-8,11],[-15,5]],"props":[[-8.6,3.2,0.91,"capstan"],[7.65,-4.6,0.91,"capstan"]],"jars":[],"spot":[0,0],"foot":0.692},
  "Ink":{"x":-73.1,"y":26.2,"zh":"洗月汀","en":"The Ink Wash","role":"marsh","tone":2,"edge":[[-16,-1],[-13,-7],[-5,-12],[5,-12],[12,-8],[15,-2],[14,5],[8,10],[0,13],[-9,10],[-15,5]],"props":[[-9.08,-2.64,1.08,"inkstone"],[8.1,2.6,1.08,"inkstone"]],"jars":[],"spot":[0,0],"foot":0.692},
  "Loom":{"x":46.38,"y":21.845,"zh":"听雨楼","en":"The Rain Loom","role":"loom","tone":1,"edge":[[-15,-4],[-12,-9],[-6,-12],[7,-12],[13,-8],[16,-2],[16,4],[9,11],[2,12],[-9,12],[-15,5]],"props":[[-9.12,-4,0.8,"spool"],[9.12,-4,0.8,"spool"],[6.49,6.91,0.8,"spool"]],"jars":[],"spot":[0,0],"foot":0.692}
};
export const ferries = {
  "Basin":{"width":4.06,"street":"Docks","end":"Keel","points":[[-22.86,50.62],[-30.42,50.62]]},
  "Lintel":{"width":4.05,"street":"Steps","end":"Loom","points":[[21.91,21.845],[32.71,21.845]]},
  "Parchment":{"width":4.12,"street":"Grove","end":"Ink","points":[[-53.6,21.52],[-60.31,23.64]]},
  "Track":{"width":3.86,"street":"Ink","end":"Keel","points":[[-65.2,34.08],[-60.45,39.51],[-60.45,43.88],[-53.34,46.03]]},
  "Viaduct":{"width":4.26,"street":"Docks","end":"Loom","points":[[13.44,56.83],[23.15,56.83],[32.86,49.34],[32.86,41.82],[40.62,35.41],[40.62,32.145]]}
};

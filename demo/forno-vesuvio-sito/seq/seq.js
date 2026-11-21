/* Forno Vesuvio · sequenza della scena principale (video generato con l'IA, 168 fotogrammi da 7 s)
   d = computer 1440x810, m = telefono ritaglio quadrato 680x680 centrato sulla pizza (un fotogramma su due).
   mappa: [tempo locale della scena, frazione del video] per dare più scorrimento ai passaggi.
   etichette: quando compare ogni ingrediente (avanzamento della storia 0-1). */
window.FVS_SEQ = {
  bg: "#BF422F",
  d: { frames: 168, path: "seq/d/f{n}.webp", w: 1440, h: 810, cx: 715.9, cy: 401.6, dia: 618.8, dia0: 364.5, x0: 700.5, y0: 386.3 },
  m: { frames: 84, path: "seq/m/f{n}.webp", w: 680, h: 680, cx: 339.7, cy: 339.7, dia: 561, dia0: 330.5, x0: 325.7, y0: 325.7 },
  mappa: [[0, 0], [0.15, 0.156], [0.325, 0.347], [0.525, 0.515], [0.7, 0.599], [0.925, 0.958], [1, 1]],
  etichette: [0.215, 0.255, 0.325, 0.407, 0.508]
};

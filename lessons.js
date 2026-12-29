// Lezioni "Allenati": ogni passo ha una frase da seguire e le linee da disegnare (foglio 400x400).
const LESSONS = (() => {
  const c = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const e = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
  const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`;
  const p = d => `<path d="${d}"/>`;
  const r = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`;
  const m = s => s + `<g transform="translate(400 0) scale(-1 1)">${s}</g>`;
  const star = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -10L3 -3L10 -3L4 2L6 9L0 5L-6 9L-4 2L-10 -3L-3 -3Z"/>`;
  const L = (id, name, level, color, steps) => ({ id, name, level, color, steps });
  return [
    L('pesce', 'Pesciolino', 'Facile', '#6CCBFF', [
      ['Disegna un grande ovale sdraiato al centro del foglio: è il corpo.', e(180, 200, 110, 75)],
      ['A destra attacca la coda: due linee che si aprono, chiuse da una curva.', p('M286 182L360 130Q340 200 360 270L286 218')],
      ['Fai l’occhio: un cerchio a sinistra con un puntino dentro.', c(120, 180, 16) + dot(116, 180, 6)],
      ['Sotto l’occhio disegna un sorriso.', p('M88 222Q108 240 128 226')],
      ['Separa la testa dal corpo con una linea curva.', p('M160 130Q188 200 160 270')],
      ['Aggiungi una pinna sopra e una più piccola sotto.', p('M140 131Q185 70 240 138M150 272Q180 320 220 270')],
      ['Riempi il corpo di squame: tante piccole U.', p('M196 165q10 16 20 0q10 16 20 0M200 200q10 16 20 0q10 16 20 0q10 16 20 0M196 235q10 16 20 0q10 16 20 0')],
      ['Per finire, tre bolle che salgono dalla bocca.', c(56, 160, 10) + c(40, 125, 7) + c(60, 95, 13)]
    ]),
    L('gatto', 'Gattino', 'Facile', '#FFB454', [
      ['Disegna un cerchio grande nella parte alta del foglio: è la testa.', c(200, 150, 85)],
      ['Aggiungi due triangoli in alto: le orecchie.', m(p('M128 105L130 40L178 68'))],
      ['A metà della testa fai due occhi ovali, tutti neri.', m('<ellipse cx="170" cy="145" rx="9" ry="13" fill="currentColor"/>')],
      ['Al centro disegna un nasino a triangolo e, sotto, una bocca a forma di W.', p('M191 172H209L200 183ZM200 183V190M200 190Q186 206 174 192M200 190Q214 206 226 192')],
      ['Fai due baffi per lato.', m(p('M125 165L66 155M125 180L66 190'))],
      ['Sotto la testa disegna il corpo: due curve che si allargano e una linea dritta in basso.', p('M150 219Q100 290 120 370H280Q300 290 250 219')],
      ['Dentro il corpo, due linee per lato formano le zampe davanti.', m(p('M160 370V318M196 370V318'))],
      ['Aggiungi la coda che si arriccia sulla destra.', p('M284 344Q362 344 344 262Q332 236 316 256Q330 312 288 312')]
    ]),
    L('fiore', 'Fiore felice', 'Facile', '#FF9CB4', [
      ['In alto al centro disegna un cerchio piccolo.', c(200, 140, 32)],
      ['Intorno al cerchio metti sei petali ovali.', [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="200" cy="78" rx="27" ry="30" transform="rotate(${a} 200 140)"/>`).join('')],
      ['Dentro il cerchio fai una faccina: due puntini e un sorriso.', dot(190, 135, 4) + dot(210, 135, 4) + p('M188 148Q200 160 212 148')],
      ['Scendi con due linee vicine: è il gambo.', p('M194 232V370M206 232V370')],
      ['A sinistra del gambo disegna una foglia.', p('M194 330Q135 325 122 272Q182 272 194 330M194 330L145 290')],
      ['Fai una foglia uguale a destra, un po’ più in alto.', p('M206 305Q265 300 278 247Q218 247 206 305M206 305L255 265')],
      ['Chiudi con il prato: una linea lunga e qualche filo d’erba.', p('M30 370H370M70 370l-6 -20M80 370v-26M90 370l6 -20M310 370l-6 -20M320 370v-26M330 370l6 -20')]
    ]),
    L('casa', 'Casetta', 'Facile', '#F3B08C', [
      ['Disegna un rettangolo nella metà bassa del foglio: sono i muri.', p('M100 190H300V360H100Z')],
      ['Sopra metti un triangolo largo: è il tetto.', p('M80 190L200 80L320 190Z')],
      ['In basso al centro fai la porta, tonda in alto, con la maniglia.', p('M175 360V285Q200 255 225 285V360') + dot(215, 322, 4)],
      ['Aggiungi una finestra quadrata per lato.', m(r(116, 215, 42, 42))],
      ['Fai una croce dentro ogni finestra.', m(p('M137 215V257M116 236H158'))],
      ['Sul lato destro del tetto disegna il camino.', p('M255 130V85H285V158')],
      ['Dal camino esce il fumo: una linea a riccioli.', p('M270 74Q250 60 268 48Q288 38 272 22Q264 12 278 6')],
      ['In alto a sinistra disegna un sole con i raggi.', c(65, 65, 24) + p('M65 30V16M65 100V114M30 65H16M100 65H114M40 40L30 30M90 40L100 30M40 90L30 100M90 90L100 100')]
    ]),
    L('gelato', 'Gelato', 'Facile', '#D3A4FF', [
      ['Nella metà bassa disegna un triangolo a testa in giù: è il cono.', p('M130 200L200 370L270 200Z')],
      ['Sopra il cono fai la prima pallina: un mezzo cerchio.', p('M130 200A70 70 0 0 1 270 200')],
      ['Appoggia sopra la seconda pallina, un po’ più piccola.', p('M150 151A58 58 0 1 1 250 151')],
      ['In cima metti una ciliegia con il picciolo.', c(200, 50, 14) + p('M202 36Q206 18 226 14')],
      ['Riga il cono con linee incrociate: è la cialda.', p('M155 200L222 317M200 200L246 258M245 200L178 317M200 200L154 258')],
      ['Fai una faccina sulla pallina in alto.', dot(182, 115, 5) + dot(218, 115, 5) + p('M190 128Q200 140 210 128')],
      ['Decora l’altra pallina con tante righette: gli zuccherini.', p('M152 180l12 6M180 168l-6 12M200 182h13M226 165l8 10M244 186l10 -6')]
    ]),
    L('barca', 'Barca a vela', 'Facile', '#5FDCC4', [
      ['In basso disegna lo scafo: una linea dritta sopra e una curva sotto, come una ciotola.', p('M70 270H330Q310 340 270 340H130Q90 340 70 270Z')],
      ['Dal centro dello scafo sali con una linea dritta: è l’albero.', p('M200 270V56')],
      ['A sinistra dell’albero fai una vela grande a triangolo.', p('M190 90V255H82Q160 190 190 90Z')],
      ['A destra fai una vela più piccola.', p('M210 120V255H300Q240 200 210 120Z')],
      ['In cima metti una bandierina.', p('M200 56L240 70L200 84')],
      ['Sullo scafo disegna tre oblò rotondi.', c(145, 304, 11) + c(200, 304, 11) + c(255, 304, 11)],
      ['Sotto la barca fai le onde.', p('M20 350q22 -20 45 0t45 0t45 0t45 0t45 0t45 0t45 0t45 0M60 380q20 -16 40 0t40 0M230 380q20 -16 40 0t40 0')]
    ]),
    L('coniglio', 'Coniglietto', 'Medio', '#FFDA4A', [
      ['Disegna un ovale un po’ largo a metà foglio: è la testa.', e(200, 190, 80, 70)],
      ['In alto aggiungi due orecchie lunghe.', m(p('M165 127Q128 30 160 25Q196 30 190 120'))],
      ['Dentro ogni orecchio ripeti la stessa forma, più piccola.', m(p('M172 112Q150 48 163 44Q180 50 181 108'))],
      ['Fai due occhi tondi neri con un puntino bianco.', m('<path fill="currentColor" fill-rule="evenodd" d="M156 185a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM168 180a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z"/>')],
      ['Al centro disegna il nasino, la bocca e due dentoni.', p('M192 204H208L200 213ZM200 213V219M200 219Q188 230 180 220M200 219Q212 230 220 220M192 226V240H208V226M200 224V240')],
      ['Sotto la testa fai il corpo, come una pera.', p('M145 241Q90 320 130 370H270Q310 320 255 241')],
      ['In basso aggiungi due piedini tondi.', p('M146 370Q146 338 172 338Q198 338 198 370M202 370Q202 338 228 338Q254 338 254 370')],
      ['A destra fai la codina: un batuffolo.', p('M288 308A20 20 0 1 1 284 342')]
    ]),
    L('razzo', 'Razzo', 'Medio', '#9AA8FF', [
      ['Disegna il corpo del razzo: due curve che si toccano in alto a punta e una linea dritta sotto.', p('M200 40Q270 120 250 290H150Q130 120 200 40Z')],
      ['Separa la punta con una piccola curva.', p('M171 86Q200 100 229 86')],
      ['Al centro fai l’oblò: due cerchi uno dentro l’altro.', c(200, 150, 28) + c(200, 150, 19)],
      ['Aggiungi un’ala per lato, come due pinne.', m(p('M146 205Q95 250 95 325L150 290'))],
      ['Sotto l’oblò decora con due strisce.', p('M145 222Q200 238 255 222M147 248Q200 264 253 248')],
      ['Sotto il razzo disegna una fiamma grande.', p('M165 290Q160 340 200 378Q240 340 235 290')],
      ['Dentro fai una fiamma più piccola.', p('M184 290Q180 322 200 346Q220 322 216 290')],
      ['Intorno metti stelle e un pianeta con l’anello.', star(70, 80, 1.4) + star(330, 230, 1.4) + star(60, 220, 1) + c(325, 90, 22) + p('M304 97Q282 114 292 118Q316 118 346 82Q356 66 340 72')]
    ]),
    L('farfalla', 'Farfalla', 'Medio', '#86DB8C', [
      ['Al centro disegna un ovale lungo e stretto: è il corpo.', e(200, 210, 14, 75)],
      ['Sopra appoggia un cerchio per la testa.', c(200, 115, 20)],
      ['Dalla testa partono due antenne con una pallina in punta.', m(p('M192 97Q185 65 162 56') + c(155, 53, 7))],
      ['Disegna le due ali grandi in alto. Prova a farle uguali!', m(p('M188 172Q110 50 55 105Q25 200 186 205'))],
      ['Sotto fai due ali più piccole.', m(p('M187 225Q75 225 88 300Q128 350 191 268'))],
      ['Decora le ali in alto con un cerchio grande e uno piccolo.', m(c(95, 130, 20) + c(138, 162, 10))],
      ['Metti una goccia in ogni ala in basso.', m(p('M150 255Q105 260 115 295Q140 300 150 255Z'))],
      ['Fai la faccina e tre righe sul corpo.', dot(193, 112, 3) + dot(207, 112, 3) + p('M193 121Q200 128 207 121M187 185H213M186 210H214M187 235H213')]
    ]),
    L('gufo', 'Gufetto', 'Medio', '#FF8F80', [
      ['Disegna la parte alta della testa: due punte ai lati e una curva in mezzo.', p('M120 130Q105 90 115 50Q150 60 165 75Q200 62 235 75Q250 60 285 50Q295 90 280 130')],
      ['Continua verso il basso con una grande U: è il corpo.', p('M120 130Q105 350 200 350Q295 350 280 130')],
      ['Fai due cerchi grandi vicini per gli occhi.', m(c(164, 140, 34))],
      ['Dentro ogni cerchio disegna una pupilla nera.', m(dot(168, 140, 14))],
      ['In mezzo agli occhi, un piccolo becco a triangolo.', p('M188 168H212L200 190Z')],
      ['Aggiungi un’ala curva per lato.', m(p('M119 185Q70 250 126 300Q160 250 121 200'))],
      ['Sulla pancia fai file di piccole U: le piume.', p('M170 220q10 14 20 0q10 14 20 0q10 14 20 0M170 250q10 14 20 0q10 14 20 0q10 14 20 0M180 280q10 14 20 0q10 14 20 0')],
      ['Metti le zampette e un ramo su cui stare seduto.', m(p('M165 348v16M176 350v16M187 350v16')) + p('M30 368Q200 356 370 368M30 384Q200 372 370 384M330 366Q340 330 372 326Q370 356 330 366')]
    ]),
    L('balena', 'Balena', 'Medio', '#6CCBFF', [
      ['Disegna la schiena: una grande curva che scende e poi risale a destra.', p('M50 230Q55 130 170 130Q260 130 290 205Q320 215 335 170')],
      ['In cima fai la coda, come un cuore aperto.', p('M335 170Q300 150 305 115Q340 115 348 145Q362 112 392 118Q392 155 356 172')],
      ['Chiudi il corpo con una curva larga in basso.', p('M356 172Q350 310 200 310Q60 310 50 230')],
      ['Traccia la linea della pancia.', p('M50 230Q180 280 328 260')],
      ['Fai le righe sulla pancia.', p('M95 248Q98 276 112 294M140 260Q146 288 160 306M190 267Q196 292 208 309M240 269Q244 288 252 303')],
      ['Aggiungi l’occhio e un piccolo sorriso.', dot(105, 200, 9) + p('M66 216Q80 228 94 218')],
      ['A metà del corpo disegna una pinna.', p('M185 225Q200 262 240 258Q240 222 215 212')],
      ['Sopra la testa fai lo spruzzo d’acqua.', p('M160 122V90M160 90Q150 55 118 66Q104 76 116 90M160 90Q170 55 202 66Q216 76 204 90')]
    ]),
    L('unicorno', 'Unicorno', 'Difficile', '#D3A4FF', [
      ['Disegna un ovale grande al centro: è la testa.', e(200, 200, 85, 80)],
      ['In alto aggiungi due orecchie a punta.', m(p('M135 148L120 95L170 125'))],
      ['Tra le orecchie fai un corno lungo e stretto.', p('M184 121L200 32L216 121')],
      ['Decora il corno con tre righe storte.', p('M187 104L212 96M190 84L209 77M194 64L205 59')],
      ['Fai il muso: un ovale largo in basso, con due narici e un sorriso.', e(200, 240, 48, 26) + dot(184, 234, 4) + dot(216, 234, 4) + p('M188 248Q200 258 212 248')],
      ['Disegna due occhi chiusi e felici, con le ciglia.', m(p('M142 190Q158 208 174 190M144 198L136 206M153 203L149 213M164 202L167 212'))],
      ['Aggiungi il ciuffo che scende dal corno.', p('M184 122Q152 130 150 166Q176 164 190 142Q196 164 216 166Q222 140 214 122')],
      ['Fai la criniera ai lati, con tre onde per parte.', m(p('M118 179Q66 186 84 226Q52 250 80 274Q70 306 112 300Q134 286 130 246'))],
      ['Riempi il cielo di stelline.', star(60, 80, 1.6) + star(340, 80, 1.6) + star(100, 40, 1) + star(300, 40, 1) + star(200, 340, 1.6) + star(140, 355, 1) + star(260, 355, 1)]
    ])
  ];
})();
// disegno del passo: prima le linee già fatte (chiare), poi quelle nuove
function lessonSVG(l, step, { guide = false } = {}) {
  const old = l.steps.slice(0, step).map(s => s[1]).join(''), now = l.steps[step]?.[1] || '';
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="1400" height="1400"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g color="${guide ? '#D9D4E8' : '#2B1B4D'}" stroke="currentColor" stroke-width="${guide ? 2 : 5}">${old}</g><g color="${guide ? '#A98CFF' : '#E0218A'}" stroke="currentColor" stroke-width="${guide ? 3 : 7}"${guide ? ' stroke-dasharray="7 7"' : ''}>${now}</g></g></svg>`);
}

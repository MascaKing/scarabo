// Lezioni "Allenati": ogni passo ha una frase da seguire e le linee da disegnare (foglio 400x400).
const LESSONS = (() => {
  const c = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const e = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
  const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`;
  const p = d => `<path d="${d}"/>`;
  const r = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`;
  const m = s => s + `<g transform="translate(400 0) scale(-1 1)">${s}</g>`;
  const star = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -10L3 -3L10 -3L4 2L6 9L0 5L-6 9L-4 2L-10 -3L-3 -3Z"/>`;
  // ombre: sfumate (sh) o piatte (sh0)
  const sh0 = (d, o) => `<path d="${d}" fill="currentColor" fill-opacity="${o}" stroke="none"/>`;
  const sh = (d, o) => sh0(d, o).replace('/>', ' filter="url(#b)"/>');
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
    ]),
    // --- facili ---
    L('stella', 'Stella sorridente', 'Facile', '#FFDA4A', [
      ['In alto al centro disegna una punta, come una montagna stretta.', p('M163.600 149.800L200 60L236.400 149.800')],
      ['Ai lati aggiungi due punte larghe: una guarda a destra, l’altra a sinistra.', m(p('M236.400 149.800L333 156.700L259 219.200'))],
      ['Chiudi la stella con due punte in basso.', p('M259 219.200L282.300 313.300L200 262L117.700 313.300L141 219.200')],
      ['Fai due occhi neri al centro.', m(dot(180, 180, 9))],
      ['Sotto gli occhi metti un bel sorriso.', p('M182 204Q200 226 218 204')],
      ['Aggiungi due guance rotonde.', m(c(158, 200, 9))],
      ['Intorno disegna qualche stellina piccola.', star(70, 80, 1.3) + star(330, 80, 1.3) + star(60, 260, 1) + star(340, 260, 1)]
    ]),
    L('sole', 'Sole e nuvola', 'Facile', '#FFC928', [
      ['In alto a sinistra disegna un cerchio: è il sole.', c(130, 130, 55)],
      ['Tutto intorno fai otto raggi dritti.', [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M130 62V34" transform="rotate(${a} 130 130)"/>`).join('')],
      ['Fai una faccina felice: due occhi e un sorriso.', dot(112, 122, 6) + dot(148, 122, 6) + p('M112 142Q130 162 148 142')],
      ['In basso a destra inizia la nuvola: una linea dritta.', p('M200 330H320')],
      ['Chiudi la nuvola con quattro gobbe, da un capo all’altro della linea.', p('M200 330Q150 330 158 288Q168 256 204 268Q216 222 262 236Q300 246 298 276Q346 274 346 306Q344 330 320 330')],
      ['Metti una faccina anche sulla nuvola.', dot(230, 290, 5) + dot(272, 290, 5) + p('M238 302Q251 314 264 302')],
      ['Aggiungi due uccellini lontani: due piccole V morbide.', p('M260 90q14 -16 24 0q10 -16 24 0M310 140q10 -12 18 0q8 -12 18 0')]
    ]),
    L('fungo', 'Funghetto', 'Facile', '#FF8F80', [
      ['Disegna una cupola grande: è il cappello.', p('M80 220C80 60 320 60 320 220')],
      ['Chiudila sotto con una linea leggermente curva.', p('M80 220Q200 256 320 220')],
      ['Sotto il cappello fai il gambo, un po’ più largo in basso.', p('M160 236Q166 300 144 350H256Q234 300 240 236')],
      ['Riempi il cappello di cerchi di grandezze diverse.', c(200, 140, 26) + c(134, 178, 18) + c(266, 178, 18) + c(200, 204, 10)],
      ['Sul gambo disegna una faccina.', dot(184, 284, 6) + dot(216, 284, 6) + p('M188 300Q200 312 212 300')],
      ['Ai lati aggiungi ciuffi d’erba.', p('M40 350H144M256 350H360M70 350l-8 -26M82 350v-34M94 350l8 -26M306 350l-8 -26M318 350v-34M330 350l8 -26')]
    ]),
    L('pulcino', 'Pulcino', 'Facile', '#FFDA4A', [
      ['Disegna un cerchio grande: è tutto il corpo.', c(200, 210, 105)],
      ['In cima metti tre piccole piume.', p('M200 105Q176 80 186 64Q198 74 200 105M200 105Q196 70 210 56Q220 76 200 105M200 105Q214 80 232 78Q228 96 200 105')],
      ['Fai due occhi grandi con un puntino bianco.', m('<path fill="currentColor" fill-rule="evenodd" d="M148 180a12 12 0 1 0 24 0a12 12 0 1 0 -24 0ZM160 175a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z"/>')],
      ['In mezzo agli occhi disegna il becco: un rombo tagliato a metà.', p('M180 200L200 186L220 200L200 220ZM180 200H220')],
      ['Aggiungi due alucce ai lati.', m(p('M97 192Q56 214 70 250Q90 262 104 252'))],
      ['Fai due zampette con tre dita.', m(p('M170 311V340M170 340L154 352M170 340V356M170 340L186 352'))],
      ['Sulla pancia aggiungi qualche piuma a forma di V.', p('M160 262l10 10l10 -10M220 262l10 10l10 -10M190 284l10 10l10 -10')]
    ]),
    L('auto', 'Automobile', 'Facile', '#FF9CB4', [
      ['Disegna due cerchi in basso, ben distanti: sono le ruote.', c(115, 275, 30) + c(285, 275, 30)],
      ['Dentro ogni ruota fai un cerchio più piccolo.', c(115, 275, 14) + c(285, 275, 14)],
      ['Unisci le ruote con linee dritte in basso.', p('M50 270H85M145 270H255M315 270H350')],
      ['Disegna la carrozzeria: sali, fai il tetto e scendi dall’altra parte.', p('M50 270V225Q55 206 100 200L130 152Q137 140 150 140H240Q254 140 262 152L300 200Q345 206 350 230V270')],
      ['Fai due finestrini.', p('M120 200L142 158H188V200ZM202 200V158H242L276 200Z')],
      ['Aggiungi la portiera con la maniglia.', p('M195 200V270M208 218H226')],
      ['Metti i fari, e la strada sotto le ruote.', c(336, 236, 8) + r(52, 228, 12, 18) + p('M20 305H380M60 325H110M170 325H230M290 325H340')]
    ]),
    L('fantasma', 'Fantasmino', 'Facile', '#D3A4FF', [
      ['Disegna una cupola alta con i lati dritti, come una campana.', p('M110 340V170C110 40 290 40 290 170V340')],
      ['Chiudi il fondo con una linea a onde.', p('M110 340Q128 312 145 332Q160 355 180 334Q200 310 222 332Q240 355 255 335Q275 310 290 340')],
      ['Fai due occhi grandi e ovali, tutti neri.', m('<ellipse cx="170" cy="150" rx="13" ry="19" fill="currentColor"/>')],
      ['Sotto, una bocca aperta: un ovale.', e(200, 200, 14, 19)],
      ['Aggiungi due braccine ai lati.', m(p('M110 190Q66 180 62 220Q80 238 110 230'))],
      ['Metti le guance e la luna.', m(c(146, 186, 10)) + p('M340 40Q300 60 316 100Q334 124 364 108Q330 96 340 40Z')]
    ]),
    L('cupcake', 'Cupcake', 'Facile', '#FF9CB4', [
      ['Disegna il pirottino: un bicchiere più largo in alto.', p('M125 240H275L252 355H148Z')],
      ['Riempilo di righe dall’alto al basso.', p('M155 240L170 355M185 240L190 355M215 240L210 355M245 240L230 355')],
      ['Sopra, il primo strato di crema: un cuscino largo.', p('M125 240Q90 236 100 208Q108 190 134 192H266Q292 190 300 208Q310 236 275 240')],
      ['Aggiungi un secondo strato, più stretto.', p('M134 192Q112 176 130 156Q140 148 156 150H244Q260 148 270 156Q288 176 266 192')],
      ['In cima fai la punta di crema.', p('M156 150Q140 128 166 114Q190 104 200 78Q212 104 234 114Q260 128 244 150')],
      ['Metti la ciliegina con il picciolo.', c(200, 62, 16) + p('M202 46Q206 26 226 22')],
      ['Aggiungi una faccina e tanti zuccherini.', dot(184, 212, 5) + dot(216, 212, 5) + p('M190 222Q200 232 210 222M130 212l10 6M258 218l10 -8M160 172l10 -6M226 168l10 6M192 130l12 -4')]
    ]),
    L('cactus', 'Cactus', 'Facile', '#86DB8C', [
      ['Disegna un vaso: un rettangolo sottile e sotto un bicchiere.', p('M130 290H270V312H130ZM140 312H260L248 375H152Z')],
      ['Dal vaso fai salire il cactus: due linee dritte chiuse da una cupola.', p('M160 290V130A40 40 0 0 1 240 130V290')],
      ['A sinistra aggiungi un braccio che va in su.', p('M160 240H130Q100 240 100 210V170A15 15 0 0 1 130 170V205Q130 212 137 212H160')],
      ['A destra un altro braccio, un po’ più alto.', p('M240 215H268Q300 215 300 185V145A15 15 0 0 0 270 145V178Q270 187 262 187H240')],
      ['Fai la faccina.', dot(184, 160, 6) + dot(216, 160, 6) + p('M188 174Q200 186 212 174')],
      ['Decora con piccole spine a V.', p('M172 212l6 8l6 -8M214 226l6 8l6 -8M190 252l6 8l6 -8M190 118l6 8l6 -8M108 192l6 8l6 -8M280 166l6 8l6 -8')],
      ['In cima metti un fiorellino.', c(200, 72, 7) + [0, 72, 144, 216, 288].map(a => `<circle cx="200" cy="56" r="9" transform="rotate(${a} 200 72)"/>`).join('')]
    ]),
    L('topolino', 'Topolino', 'Facile', '#9AA8FF', [
      ['Disegna un cerchio in alto: è la testa.', c(200, 150, 85)],
      ['Aggiungi due orecchie rotonde e molto grandi.', m(p('M125 110A46 46 0 1 1 172 70'))],
      ['Dentro ogni orecchio fai un cerchio.', m(c(116, 66, 24))],
      ['Disegna gli occhi neri e il nasino tondo.', m(dot(172, 142, 9)) + dot(200, 170, 10)],
      ['Fai il sorriso e due baffi per lato.', p('M200 180V190M200 190Q186 206 174 194M200 190Q214 206 226 194') + m(p('M140 172L84 162M140 184L86 192'))],
      ['Sotto disegna il corpo, a forma di pera.', p('M150 219Q100 290 130 365H270Q300 290 250 219')],
      ['Aggiungi una coda lunga e sottile.', p('M279 340Q350 360 340 300Q330 250 366 240')]
    ]),
    // --- medie ---
    L('orsetto', 'Orsetto', 'Medio', '#F3B08C', [
      ['Disegna un cerchio grande per la testa.', c(200, 150, 85)],
      ['In alto appoggia due orecchie a mezzaluna.', m(p('M121 118A32 32 0 1 1 163 73'))],
      ['Dentro ogni orecchio ripeti una curva più piccola.', m(p('M130 104A16 16 0 1 1 150 82'))],
      ['In basso sulla testa fai il muso: un ovale con naso e bocca.', e(200, 185, 36, 27) + '<ellipse cx="200" cy="174" rx="12" ry="8" fill="currentColor"/>' + p('M200 182V192M200 192Q190 204 180 194M200 192Q210 204 220 194')],
      ['Aggiungi due occhi tondi.', m(dot(166, 142, 9))],
      ['Disegna il corpo morbido.', p('M150 219Q100 290 120 370H280Q300 290 250 219')],
      ['Fai le braccia, appoggiate ai fianchi.', m(p('M126 262Q84 276 90 322Q108 330 116 304'))],
      ['Sulla pancia un ovale e un cuore.', e(200, 306, 50, 46) + p('M200 334C160 308 176 282 200 298C224 282 240 308 200 334Z')]
    ]),
    L('cane', 'Cagnolino', 'Medio', '#FFB454', [
      ['Disegna un cerchio per la testa.', c(200, 150, 85)],
      ['Ai lati fai due orecchie lunghe che pendono.', m(p('M135 95Q80 78 74 150Q74 208 104 202Q124 194 118 172'))],
      ['Metti due occhi tondi. Intorno a uno disegna una macchia.', m(dot(168, 140, 9)) + c(232, 140, 24)],
      ['Fai il naso, la bocca e la lingua.', p('M188 168H212Q210 182 200 184Q190 182 188 168ZM200 184V194M200 194Q184 210 172 196M200 194Q216 210 228 196M192 201V214Q200 226 208 214V201')],
      ['Sotto la testa disegna il collare con la medaglietta.', p('M152 220H248V236H152Z') + c(200, 248, 11)],
      ['Aggiungi il corpo seduto.', p('M152 236Q104 300 122 370H278Q296 300 248 236')],
      ['Fai le zampe davanti e i piedi.', p('M170 290V370M230 290V370M200 330V370M178 358V370M222 358V370')],
      ['Per finire, la coda che scodinzola.', p('M284 340Q340 330 336 270Q318 262 314 292Q308 318 287 318M352 262q10 12 6 28M352 244q18 14 18 40')]
    ]),
    L('panda', 'Panda', 'Medio', '#B9BCC6', [
      ['Disegna una testa rotonda e un po’ larga.', e(200, 150, 92, 82)],
      ['Aggiungi le orecchie a mezzaluna e colorale di nero.', m('<path fill="currentColor" d="M119 111A30 30 0 1 1 158 77Q134 88 119 111Z"/>')],
      ['Fai due macchie ovali e storte: ci andranno gli occhi.', m('<ellipse cx="160" cy="146" rx="20" ry="27" transform="rotate(28 160 146)"/>')],
      ['Dentro le macchie disegna le pupille.', m(dot(164, 146, 9))],
      ['Al centro metti naso e bocca.', '<ellipse cx="200" cy="178" rx="11" ry="7" fill="currentColor"/>' + p('M200 185V194M200 194Q190 206 180 196M200 194Q210 206 220 196')],
      ['Disegna il corpo tondo.', p('M148 218Q92 290 124 370H276Q308 290 252 218')],
      ['Fai le braccia che tengono un bambù.', m(p('M128 256Q150 300 182 300Q192 286 178 276Q156 270 146 236')) + p('M190 380V262H210V380M190 290H210M190 335H210')],
      ['Aggiungi due foglie in cima al bambù.', p('M200 262Q174 262 164 244Q190 238 200 262M200 262Q226 262 236 244Q210 238 200 262')]
    ]),
    L('volpe', 'Volpe', 'Medio', '#FF8A1F', [
      ['Disegna la testa: larga in alto e a punta in basso, come uno scudo.', p('M110 120Q110 75 200 75Q290 75 290 120Q290 190 200 235Q110 190 110 120Z')],
      ['Fai due orecchie a triangolo.', m(p('M114 104L104 35L168 77'))],
      ['Dentro ogni orecchio un triangolino.', m(p('M124 88L118 58L146 76'))],
      ['Separa il muso bianco con due curve che scendono al centro.', p('M110 130Q165 140 200 200Q235 140 290 130')],
      ['Metti due occhi a mandorla e il naso in punta.', m('<path fill="currentColor" d="M148 128Q162 112 176 128Q162 138 148 128Z"/>') + dot(200, 224, 10)],
      ['Disegna il corpo seduto.', p('M159 212Q108 300 130 370H270Q292 300 241 212')],
      ['Fai il petto peloso con una linea a zig zag.', p('M160 250L176 282L188 266L200 296L212 266L224 282L240 250')],
      ['Aggiungi la coda folta con la punta bianca.', p('M280 344Q376 356 366 254Q350 212 320 244Q304 292 284 302M324 262L336 276L346 262L364 276')]
    ]),
    L('pinguino', 'Pinguino', 'Medio', '#6CCBFF', [
      ['Disegna un ovale alto: è il corpo.', e(200, 210, 95, 140)],
      ['Dentro, fai il muso e la pancia bianca: in alto somiglia a un cuore.', p('M200 130Q165 92 138 140Q128 180 142 215Q126 300 200 330Q274 300 258 215Q272 180 262 140Q235 92 200 130Z')],
      ['Aggiungi gli occhi e il becco.', m(dot(174, 148, 8)) + p('M184 168H216L200 188Z')],
      ['Fai due ali ai lati.', m(p('M108 180Q58 220 76 280Q100 270 107 240'))],
      ['Disegna i piedi larghi.', m(p('M150 329Q128 372 164 374Q194 374 190 349'))],
      ['Mettigli una sciarpa sotto il becco.', p('M116 200Q200 240 284 200M110 224Q200 264 290 224M230 246L244 304H218L208 248')],
      ['Aggiungi fiocchi di neve e il ghiaccio.', star(50, 80, 1.2) + star(350, 100, 1.2) + star(330, 40, .9) + star(70, 160, .9) + p('M20 376H150M250 376H380')]
    ]),
    L('rana', 'Ranocchia', 'Medio', '#5CCB3F', [
      ['Disegna un ovale largo: è la testa.', e(200, 190, 110, 80)],
      ['Sopra fai due gobbe rotonde per gli occhi.', m(p('M118 137A36 36 0 1 1 178 112'))],
      ['Dentro ogni gobba, una pupilla con un riflesso.', m('<path fill="currentColor" fill-rule="evenodd" d="M126 102a16 16 0 1 0 32 0a16 16 0 1 0 -32 0ZM142 96a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/>')],
      ['Fai un sorriso larghissimo e due narici.', p('M120 200Q200 262 280 200') + dot(190, 178, 3) + dot(210, 178, 3)],
      ['Disegna il corpo sotto la testa.', p('M130 252Q90 330 140 360H260Q310 330 270 252')],
      ['Aggiungi le zampe dietro, piegate.', m(p('M114 294Q52 286 58 340Q50 350 40 360H130'))],
      ['Fai le zampe davanti con le dita tonde.', m(p('M168 300V350M190 300V350M168 350q-10 14 2 14q8 0 9 -10q1 10 10 10q12 0 1 -14'))],
      ['Mettila su una ninfea.', p('M30 366Q200 410 370 366')]
    ]),
    L('elefante', 'Elefantino', 'Medio', '#9AA8FF', [
      ['Disegna la testa: un cerchio aperto in basso, dove andrà la proboscide.', p('M180 227.500A80 80 0 1 1 220 227.500')],
      ['Ai lati fai due orecchie enormi.', m(p('M132 108Q36 56 36 160Q48 244 138 200'))],
      ['Dentro ripeti la curva più piccola.', m(p('M122 126Q62 92 60 160Q70 214 124 184'))],
      ['Dal centro fai scendere la proboscide, girata a destra.', p('M180 170V262Q184 322 238 316M220 170V250Q224 284 244 282Q258 298 238 316')],
      ['Aggiungi le righe sulla proboscide e gli occhi.', p('M181 196H219M181 220H219M182 244H220M188 280L222 266') + m(dot(166, 136, 8))],
      ['Disegna il corpo.', p('M150 213Q104 280 120 370H280Q296 280 250 213')],
      ['Fai le zampe con le unghie.', m(p('M168 370V326M128 370q8 -14 14 0q8 -14 14 0')) + p('M168 326Q178 318 186 324M232 326Q226 320 222 322')],
      ['Aggiungi una codina a destra.', p('M284 330Q316 336 318 306M312 306l6 -14l6 14')]
    ]),
    L('coccinella', 'Coccinella', 'Medio', '#FF5A4E', [
      ['Disegna un cerchio grande: è il guscio.', c(200, 220, 100)],
      ['Sopra appoggia la testa, più piccola.', p('M145 136A58 58 0 1 1 255 136')],
      ['Dividi il guscio con una linea dal centro in alto fino in basso.', p('M200 120V320')],
      ['Disegna tre macchie nere per lato.', m(dot(156, 178, 15) + dot(140, 232, 18) + dot(172, 280, 14))],
      ['Fai gli occhi e il sorriso.', m(dot(180, 96, 8)) + p('M186 112Q200 124 214 112')],
      ['Aggiungi due antenne.', m(p('M176 66Q170 34 146 30') + c(140, 28, 6))],
      ['Fai tre zampette per lato.', m(p('M106 186L70 170M100 226H58M110 264L74 286'))]
    ]),
    L('ape', 'Ape', 'Medio', '#FFC928', [
      ['Disegna un ovale sdraiato.', e(210, 220, 95, 65)],
      ['Fai due strisce curve sul corpo.', p('M180 158Q206 220 180 282M230 156Q256 220 230 284')],
      ['Sopra il corpo aggiungi due ali a goccia.', p('M190 156Q136 80 184 70Q224 76 205 155M215 155Q224 82 272 86Q304 112 240 158')],
      ['Dietro metti il pungiglione.', p('M303 208L332 220L303 232')],
      ['Davanti fai l’occhio, il sorriso e la guancia.', dot(150, 206, 9) + p('M134 230Q148 246 162 234') + c(134, 220, 7)],
      ['Aggiungi le antenne.', p('M150 170Q140 130 116 128M166 163Q164 126 144 112') + c(110, 128, 6) + c(139, 108, 6)],
      ['Colora di nero le strisce e disegna la scia tratteggiata.', '<path fill="currentColor" d="M180 158Q206 220 180 282L230 284Q256 220 230 156Z" fill-opacity=".8"/>' + p('M340 240q8 6 8 14M344 270q-6 12 -18 16M306 292q-12 2 -20 10M270 314q-2 14 10 20M300 340q16 0 26 -8')]
    ]),
    L('lumaca', 'Lumaca', 'Medio', '#D3A4FF', [
      ['Disegna un cerchio per il guscio.', c(215, 190, 80)],
      ['Dentro fai una spirale, partendo dal centro.', p('M215 190Q230 176 240 196Q244 224 212 228Q174 224 176 186Q184 146 222 146Q266 152 268 196Q260 246 210 254')],
      ['Sotto e a sinistra disegna il corpo lungo.', p('M160 248Q118 258 120 200Q120 176 95 175Q72 176 70 200L58 310Q54 330 74 330H334Q312 288 283 233')],
      ['In cima alla testa fai due antenne con la pallina.', p('M84 177L68 130M106 177L118 130') + c(66, 122, 8) + c(121, 122, 8)],
      ['Aggiungi occhio e sorriso.', dot(92, 206, 7) + p('M74 228Q86 240 100 230')],
      ['Disegna il prato e una fogliolina.', p('M20 330H58M334 330H380M340 330Q330 290 364 276Q372 312 340 330M340 330L356 296')]
    ]),
    L('tartaruga', 'Tartaruga', 'Medio', '#86DB8C', [
      ['Disegna il guscio: una cupola con la base dritta.', p('M80 270A115 110 0 0 1 310 270Z')],
      ['A destra fai la testa.', p('M306 238Q326 196 366 210Q398 236 372 264Q346 280 310 270')],
      ['Aggiungi occhio e sorriso.', dot(356, 230, 7) + p('M350 252Q364 256 374 246')],
      ['Sotto metti due zampe tozze.', p('M112 270V312H156V270M236 270V312H280V270')],
      ['A sinistra una piccola coda.', p('M81 256L48 276L80 270')],
      ['Al centro del guscio disegna un esagono.', p('M170 200L195 186L220 200V230L195 244L170 230Z')],
      ['Dai suoi angoli fai partire le linee fino al bordo.', p('M195 186V160M170 200L112 194M220 200L278 194M170 230L140 270M220 230L250 270')],
      ['Aggiungi il prato.', p('M20 312H112M156 312H236M280 312H384M40 312l-6 -18M50 312v-24M60 312l6 -18')]
    ]),
    L('polpo', 'Polpo', 'Medio', '#FF9CB4', [
      ['Disegna la testa: una grande cupola.', p('M110 210C84 40 316 40 290 210')],
      ['Fai i due tentacoli esterni, arricciati verso l’alto.', m(p('M110 210Q104 288 56 284Q36 300 56 318Q140 326 150 240'))],
      ['Aggiungi i due tentacoli in mezzo.', m(p('M150 240Q154 330 112 340Q96 358 118 372Q190 366 196 250')) + p('M196 250Q200 256 204 250')],
      ['Disegna occhi grandi con il riflesso.', m('<path fill="currentColor" fill-rule="evenodd" d="M150 170a14 14 0 1 0 28 0a14 14 0 1 0 -28 0ZM164 164a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"/>')],
      ['Fai un sorriso e le guance.', p('M184 200Q200 216 216 200') + m(c(138, 198, 9))],
      ['Decora i tentacoli con le ventose.', m(c(112, 276, 5) + c(96, 296, 5) + c(166, 310, 5) + c(150, 336, 5) + c(176, 284, 5))],
      ['Metti macchie sulla testa e bolle intorno.', c(160, 110, 9) + c(186, 92, 6) + c(236, 110, 8) + c(60, 120, 11) + c(44, 84, 7) + c(346, 140, 11) + c(362, 100, 7)]
    ]),
    L('robot', 'Robot', 'Medio', '#B9BCC6', [
      ['Disegna una testa rettangolare.', r(130, 70, 140, 95)],
      ['Dentro fai due occhi tondi e la bocca a griglia.', m(c(168, 105, 15) + dot(168, 105, 6)) + r(162, 134, 76, 16) + p('M181 134V150M200 134V150M219 134V150')],
      ['Sopra l’antenna, ai lati le orecchie.', p('M200 70V42') + c(200, 32, 10) + m(r(114, 100, 16, 34))],
      ['Fai il collo e il corpo quadrato.', r(182, 165, 36, 16) + r(110, 181, 180, 120)],
      ['Sul petto disegna uno schermo e tre pulsanti.', r(134, 204, 80, 50) + p('M142 232h14l8 -16l12 28l8 -12h20') + c(248, 212, 8) + c(248, 236, 8) + c(248, 260, 8)],
      ['Aggiungi le braccia con le pinze.', m(p('M110 200H86Q70 200 70 216V258M54 290V270Q54 258 70 258Q86 258 86 270V290'))],
      ['Fai le gambe e i piedi.', m(r(138, 301, 32, 40) + p('M120 370Q120 341 154 341Q188 341 188 370Z'))]
    ]),
    L('mongolfiera', 'Mongolfiera', 'Medio', '#5FDCC4', [
      ['Disegna un grande pallone, tondo sopra e stretto sotto.', p('M160 270C130 236 80 210 80 145C80 75 130 35 200 35S320 75 320 145C320 210 270 236 240 270Z')],
      ['Dividilo in spicchi con due curve.', p('M200 35C140 80 136 190 180 270M200 35C260 80 264 190 220 270')],
      ['Aggiungi una fascia con le onde.', p('M80 145Q106 166 128 150Q152 130 176 150Q200 168 224 150Q248 130 272 150Q296 166 320 145')],
      ['Sotto, fai scendere quattro corde.', p('M164 270L176 318M186 270L190 318M214 270L210 318M236 270L224 318')],
      ['Disegna la cesta con l’intreccio.', p('M170 318H230L224 364H176ZM172 333H228M174 348H226M190 318V364M210 318V364')],
      ['Aggiungi due nuvole.', p('M40 270Q22 270 26 254Q34 242 48 248Q58 232 74 242Q88 246 84 262Q82 270 72 270ZM320 330Q302 330 306 314Q314 302 328 308Q338 292 354 302Q368 306 364 322Q362 330 352 330Z')]
    ]),
    L('castello', 'Castello', 'Medio', '#FFB454', [
      ['Al centro disegna un muro basso e largo.', p('M130 220V350H270V220')],
      ['Fai le merlature in alto: su, avanti, giù, avanti.', p('M130 220V206H150V220H170V206H190V220H210V206H230V220H250V206H270V220')],
      ['Ai lati aggiungi due torri più alte.', m(p('M80 350V160H130V350'))],
      ['Metti un tetto a punta su ogni torre.', m(p('M70 160L105 90L140 160Z'))],
      ['Al centro fai il portone ad arco.', p('M170 350V300Q200 258 230 300V350M200 280V350M170 316H230')],
      ['Disegna le finestre delle torri.', m(p('M96 220V196Q105 184 114 196V220ZM96 280V256Q105 244 114 256V280Z'))],
      ['Sopra il muro sale la torre centrale.', p('M176 206V130H224V206M166 130L200 60L234 130ZM192 176V156Q200 146 208 156V176Z')],
      ['Aggiungi le bandierine e il terreno.', p('M200 60V34L222 42L200 50M105 90V66L124 73L105 80M295 90V66L314 73L295 80M20 350H380')]
    ]),
    // --- difficili ---
    L('dinosauro', 'Dinosauro', 'Difficile', '#86DB8C', [
      ['A sinistra in alto disegna un ovale: è la testa.', e(100, 110, 42, 30)],
      ['Fai scendere il collo: due curve lunghe che si allargano.', p('M125 134Q150 200 130 250M139 121Q176 186 200 205')],
      ['Continua la schiena e arriva fino alla punta della coda.', p('M200 205Q290 186 316 256Q336 296 388 288')],
      ['Chiudi il sotto della coda e la pancia.', p('M388 288Q346 332 296 312M245 322H175M130 250Q120 290 140 312')],
      ['Aggiungi due zampe grosse con le unghie.', p('M140 312V364H175V322M245 322V364H284V314L296 312M146 364q6 -10 11 0q6 -10 12 0M252 364q6 -10 11 0q6 -10 12 0')],
      ['Fai occhio, narice e sorriso.', dot(98, 100, 7) + dot(66, 106, 3) + p('M66 124Q84 134 104 124')],
      ['Lungo collo e schiena disegna le placche: tanti triangoli.', p('M146 132L170 128L160 152L186 154L178 178L206 180L202 205L230 176L240 200L268 178L272 208L300 196L300 228L326 228L320 262')],
      ['Riempi il corpo di macchie e ombreggia la pancia.', c(190, 240, 11) + c(226, 230, 9) + c(260, 246, 12) + c(214, 268, 8) + c(150, 200, 7) + sh('M132 256Q124 290 142 310L175 320H245L294 310Q220 306 160 280Z', .3)]
    ]),
    L('sfera', 'Sfera 3D', 'Difficile', '#6CCBFF', [
      ['Disegna un cerchio preciso. Puoi aiutarti con un bicchiere.', c(200, 180, 100)],
      ['Decidi da dove arriva la luce: segna un piccolo ovale chiaro in alto a sinistra.', '<ellipse cx="162" cy="136" rx="20" ry="13" transform="rotate(-36 162 136)"/>'],
      ['Con la matita leggera scurisci tutto il lato in basso a destra.', sh('M290 136A100 100 0 1 1 116 234Q230 260 290 136Z', .16)],
      ['Ripassa una zona più stretta: l’ombra diventa più scura vicino al bordo.', sh('M298 160A100 100 0 0 1 140 260Q258 270 298 160Z', .2)],
      ['Ancora più scuro in basso a destra, lasciando un filo chiaro sul bordo.', sh('M286 206A92 92 0 0 1 180 266Q262 262 286 206Z', .3)],
      ['Sfuma i passaggi con un dito o un fazzoletto. L’ombra per terra è un ovale scuro.', '<ellipse cx="236" cy="294" rx="110" ry="17" fill="currentColor" fill-opacity=".32" stroke="none" filter="url(#b)"/>'],
      ['Traccia la linea del tavolo dietro la sfera.', p('M20 236H116M286 236H380')]
    ]),
    L('cubo', 'Cubo 3D', 'Difficile', '#FFDA4A', [
      ['Al centro disegna una linea verticale: è lo spigolo più vicino a te.', p('M200 180V320')],
      ['Dalla cima fai due linee che salgono, una a sinistra e una a destra.', p('M200 180L80 130M200 180L320 130')],
      ['Fai lo stesso dal basso, parallele a quelle di prima.', p('M200 320L80 264M200 320L320 264')],
      ['Chiudi i lati con due linee verticali.', p('M80 130V264M320 130V264')],
      ['Completa il coperchio con altre due linee.', p('M80 130L200 84L320 130')],
      ['La luce viene da sinistra: scurisci bene il lato destro.', sh0('M200 180L320 130V264L200 320Z', .38)],
      ['Il lato sinistro prende un grigio leggero. Il coperchio resta bianco.', sh0('M200 180L80 130V264L200 320Z', .14)],
      ['Aggiungi l’ombra per terra, verso destra.', sh('M200 322L322 266L388 290L270 346Z', .3)]
    ]),
    L('mela', 'Mela realistica', 'Difficile', '#FF5A4E', [
      ['Disegna il lato sinistro: una grande curva che rientra in alto e in basso.', p('M200 126C160 84 74 100 76 200C80 290 140 350 176 344Q190 342 200 344')],
      ['Fai il lato destro, quasi uguale.', p('M200 126C240 84 326 100 324 200C320 290 260 350 224 344Q210 342 200 344')],
      ['In alto segna la conca con una curva e fai il picciolo.', p('M158 122Q200 154 242 122M196 138Q190 90 212 56L224 62Q206 96 206 138')],
      ['Aggiungi una foglia con le venature.', p('M212 88C236 48 290 44 318 64C300 104 250 112 212 88ZM212 88Q266 82 318 64M242 82l8 -18M266 78l8 -16M248 82l14 12')],
      ['Lascia bianco il riflesso: una mezzaluna in alto a sinistra.', p('M108 190C108 156 126 138 146 138C128 156 120 180 118 208C110 206 108 200 108 190Z')],
      ['Ombreggia leggero il lato destro e il fondo.', sh('M296 130C340 220 280 340 220 342Q170 344 130 310Q270 330 296 130Z', .2)],
      ['Scurisci di più il bordo destro, in basso e dentro la conca.', sh('M312 170C330 260 260 344 214 340Q290 300 312 170Z', .3) + sh('M162 124Q200 154 238 124Q200 136 162 124Z', .5)],
      ['Fai qualche linea curva che segue la forma, poi l’ombra per terra.', p('M96 240Q110 296 146 322M128 260Q136 300 164 328M250 150Q276 180 272 230') + '<ellipse cx="226" cy="350" rx="118" ry="14" fill="currentColor" fill-opacity=".32" stroke="none" filter="url(#b)"/>']
    ]),
    L('occhio', 'Occhio realistico', 'Difficile', '#9B5CFF', [
      ['Disegna una mandorla larga: la curva sopra è più alta di quella sotto.', p('M40 210C100 110 290 100 360 214C290 290 110 296 40 210Z')],
      ['Al centro fai l’iride: un cerchio con la cima nascosta dalla palpebra.', p('M149 145A66 66 0 1 0 256 144')],
      ['Dentro disegna la pupilla nera e lascia un riflesso bianco.', '<path fill="currentColor" fill-rule="evenodd" d="M172 190a30 30 0 1 0 60 0a30 30 0 1 0 -60 0ZM206 176a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z"/>'],
      ['Fai tante linee sottili dalla pupilla verso il bordo dell’iride.', Array.from({ length: 20 }, (_, i) => `<path stroke-width="2.500" d="M202 ${226 + (i % 2) * 6}V${246 + (i % 3) * 3}" transform="rotate(${i * 13.5 - 128} 202 190)"/>`).join('')],
      ['Sopra segna la piega della palpebra e nell’angolo la caruncola.', p('M52 176C120 78 280 74 346 170M40 210Q58 200 66 214Q56 224 48 218')],
      ['Aggiungi le ciglia: curve, più lunghe verso l’esterno.', p('M84 162Q66 146 60 126M112 140Q98 120 96 98M146 124Q136 102 138 80M182 116Q178 94 184 72M218 116Q222 94 232 74M254 124Q264 102 278 86M288 142Q304 122 320 110M318 166Q338 150 354 144M110 264q-6 12 -16 18M146 278q-4 12 -12 20M186 284q0 12 -4 20M226 282q4 12 6 20M266 272q8 10 14 18M300 256q10 8 18 14')],
      ['Ombreggia sotto la palpebra e agli angoli dell’occhio.', sh('M46 204C104 112 288 104 354 208C286 138 116 138 46 204Z', .34) + sh('M44 210Q80 250 130 266Q90 236 78 200Z', .2) + sh('M356 214Q320 252 276 266Q316 236 326 200Z', .2)],
      ['Scurisci il bordo dell’iride e la piega. Finisci con il sopracciglio.', sh('M140 170A66 66 0 1 0 264 170Q256 236 202 240Q148 236 140 170Z', .26) + p('M50 92q14 -14 24 -24M72 78q14 -14 26 -20M98 66q14 -12 28 -16M126 58q16 -10 30 -12M156 52q16 -8 32 -8M188 48q18 -4 32 -2M220 48q18 0 32 4M252 54q16 2 30 10M282 64q14 4 26 14M308 78q12 6 22 16')]
    ]),
    L('rosa', 'Rosa con ombre', 'Difficile', '#FF4FA3', [
      ['In alto al centro parti da una piccola spirale: è il cuore della rosa.', p('M202 124Q190 114 198 102Q214 94 222 110Q226 132 204 138Q178 136 178 110Q184 82 212 82')],
      ['Intorno disegna un bicciolo a forma di tulipano.', p('M212 82Q250 84 252 124Q252 176 204 204Q156 180 154 128Q158 88 186 82Q198 78 212 82')],
      ['Aggiungi un petalo davanti che si apre da sinistra a destra.', p('M154 128Q176 176 226 160Q246 150 252 124')],
      ['Fai un petalo grande a sinistra e uno a destra.', p('M154 122Q112 104 102 142Q108 206 204 236Q150 210 154 140M252 122Q296 104 304 142Q300 206 204 236Q256 210 252 140')],
      ['Sotto aggiungi i sepali e il gambo con le spine.', p('M150 214Q160 240 204 246Q248 240 258 214M196 246Q190 310 200 384M210 246Q204 310 212 384M194 300l-14 -8l13 -8M208 340l14 -8l-13 -8')],
      ['Disegna due foglie con il bordo seghettato.', p('M195 330Q176 330 168 320L160 326L148 312L138 316L124 298L108 292Q120 280 136 282L148 278L160 290L172 290L180 306Q192 314 195 330ZM195 330L108 292M209 300Q226 298 236 288L246 292L256 278L268 280L280 262L296 256Q282 246 268 250L256 246L244 258L232 260L224 276Q212 284 209 300ZM209 300L296 256')],
      ['Ombreggia dove i petali si toccano: lì arriva meno luce.', sh('M156 140Q160 210 204 234Q130 214 118 180Q140 180 156 140Z', .3) + sh('M250 140Q246 210 206 234Q280 214 290 180Q268 180 250 140Z', .3) + sh('M180 112Q180 140 206 140Q224 134 224 112Q230 150 200 150Q172 144 180 112Z', .4)],
      ['Scurisci il fondo del bocciolo, il gambo e metà di ogni foglia.', sh('M170 166Q204 196 240 156Q236 190 204 202Q178 188 170 166Z', .26) + sh('M204 250Q200 310 208 382L212 382Q204 310 210 248Z', .5) + sh('M195 330L108 292Q130 312 150 314L166 324Z', .3) + sh('M209 300L296 256Q280 270 262 280L240 292Z', .3)]
    ]),
    L('labbra', 'Labbra', 'Difficile', '#FF4FA3', [
      ['Disegna la linea in mezzo: un’onda lunga, come una M molto bassa.', p('M70 200Q130 190 170 198Q200 212 230 198Q270 190 330 200')],
      ['Sopra segna l’arco di Cupido: due collinette al centro.', p('M168 142Q200 164 232 142')],
      ['Unisci le collinette agli angoli con due linee morbide.', p('M168 142Q120 156 70 200M232 142Q280 156 330 200')],
      ['Sotto fai il labbro inferiore, più pieno.', p('M70 200Q130 276 200 278Q270 276 330 200')],
      ['Aggiungi piccole linee curve che seguono la forma.', p('M140 172Q136 184 138 194M166 160Q162 178 164 194M234 160Q238 178 236 194M260 172Q264 184 262 194M130 214Q136 234 146 250M164 214Q168 240 172 262M236 214Q232 240 228 262M270 214Q264 234 254 250')],
      ['Ombreggia tutto il labbro superiore: è sempre più scuro.', sh('M74 198Q124 158 168 144Q200 166 232 144Q276 158 326 198Q270 188 230 196Q200 210 170 196Q130 188 74 198Z', .32)],
      ['Scurisci gli angoli e il bordo in basso. Lascia bianco il centro del labbro inferiore.', sh('M74 204Q130 272 200 274Q270 272 326 204Q280 244 200 252Q120 244 74 204Z', .26) + sh('M72 200Q110 192 140 200Q110 216 72 200ZM328 200Q290 192 260 200Q290 216 328 200Z', .4)],
      ['Sfuma un’ombra leggera sotto le labbra.', sh('M140 290Q200 306 260 290Q200 326 140 290Z', .28)]
    ]),
    L('montagne', 'Paesaggio con lago', 'Difficile', '#5FDCC4', [
      ['Traccia una linea orizzontale a metà foglio: lì finisce il lago.', p('M20 220H380')],
      ['Sopra disegna tre montagne con i bordi irregolari.', p('M20 200L60 150L80 166L120 90L150 130L166 116L200 170L216 156L270 70L306 128L322 116L380 196')],
      ['Dalle cime fai scendere linee spezzate: dividono luce e ombra.', p('M120 90L112 124L130 146L118 180L134 220M270 70L262 110L282 136L268 176L288 220M60 150L58 176L70 220')],
      ['Aggiungi il sole e due nuvole sottili.', c(196, 72, 22) + p('M40 70Q70 58 100 70M56 82Q80 74 110 82M310 50Q340 38 370 50')],
      ['In primo piano a destra disegna due pini alti.', p('M330 360V340M330 220L310 256H320L300 296H314L290 340H370L346 296H360L340 256H350ZM280 366V350M280 270L266 296H273L258 324H268L250 350H310L292 324H302L287 296H294Z')],
      ['Nell’acqua fai i riflessi: linee orizzontali corte.', p('M40 244H120M150 236H240M60 268H100M130 262H220M30 296H140M170 290H230M50 326H200')],
      ['Ombreggia il lato destro di ogni montagna.', sh0('M120 90L150 130L166 116L200 170L212 220H134L118 180L130 146L112 124Z', .3) + sh0('M270 70L306 128L322 116L380 196V220H288L268 176L282 136L262 110Z', .3) + sh0('M60 150L80 166L98 134L112 124L130 146L118 180L134 220H70L58 176Z', .16)],
      ['Scurisci i pini e fai il riflesso delle montagne nel lago, più chiaro.', sh0('M330 220L310 256H320L300 296H314L290 340H370L346 296H360L340 256H350Z', .55) + sh0('M280 270L266 296H273L258 324H268L250 350H310L292 324H302L287 296H294Z', .45) + sh('M90 222H214L170 300L150 280L122 330Z', .16) + sh('M228 222H300L268 300Z', .16)]
    ]),
    L('gattoreale', 'Muso di gatto', 'Difficile', '#FF8A1F', [
      ['Disegna la testa: larga sulle guance e più stretta sul mento.', p('M120 110Q160 92 200 92Q240 92 280 110Q326 170 310 230Q280 300 200 316Q120 300 90 230Q74 170 120 110Z')],
      ['Fai le orecchie a punta, con una seconda linea dentro.', m(p('M92 158Q80 90 92 40Q136 62 160 96M104 124Q98 90 104 64Q126 78 140 100'))],
      ['Disegna gli occhi a mandorla, un po’ inclinati.', m(p('M124 178Q144 150 178 186Q152 204 124 178Z'))],
      ['Dentro ogni occhio fai la pupilla sottile, con un riflesso.', m('<path fill="currentColor" d="M152 162Q162 178 153 195Q144 178 152 162Z"/>')],
      ['Fai il naso: un triangolo morbido, con due linee che salgono agli occhi.', p('M182 226Q200 220 218 226Q214 242 200 246Q186 242 182 226ZM182 226Q176 206 178 190M218 226Q224 206 222 190')],
      ['Aggiungi bocca, mento e baffi lunghi.', p('M200 246V260M200 260Q180 280 156 266M200 260Q220 280 244 266M180 288Q200 298 220 288') + m(p('M150 250Q90 240 40 250M150 260Q90 264 44 284M152 270Q104 290 66 314') + dot(160, 248, 2) + dot(168, 256, 2) + dot(158, 260, 2))],
      ['Disegna il pelo tigrato: ciuffi e strisce sulla fronte e sulle guance.', p('M200 98V140M182 98Q186 122 190 138M218 98Q214 122 210 138M160 104Q170 124 174 140M240 104Q230 124 226 140') + m(p('M88 196Q106 200 118 208M90 220Q108 220 120 224M100 246Q114 242 126 242M130 292l-6 14M146 302l-4 14'))],
      ['Ombreggia dentro le orecchie, sotto le guance e ai lati del naso.', m(sh('M104 124Q98 90 104 64Q126 78 140 100Z', .4) + sh('M92 220Q110 290 196 312Q130 280 116 224Z', .28) + sh('M178 190Q172 210 182 226Q190 206 186 186Z', .3) + sh('M124 178Q144 150 178 186Q150 166 124 178Z', .4))]
    ])
  ];
})();
// disegno del passo: prima le linee già fatte (chiare), poi quelle nuove
function lessonSVG(l, step, { guide = false } = {}) {
  const old = l.steps.slice(0, step).map(s => s[1]).join(''), now = l.steps[step]?.[1] || '';
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="1400" height="1400"><defs><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter></defs><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g color="${guide ? '#D9D4E8' : '#2B1B4D'}" stroke="currentColor" stroke-width="${guide ? 2 : 5}">${old}</g><g color="${guide ? '#A98CFF' : '#E0218A'}" stroke="currentColor" stroke-width="${guide ? 3 : 7}"${guide ? ' stroke-dasharray="7 7"' : ''}>${now}</g></g></svg>`);
}

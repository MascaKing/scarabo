// Streak, premi, avventure e personaggio. Qui ci sono solo dati e disegni: l'app li usa da app.js.
const SLOTS = { skin: 'Matita', hat: 'Cappello', eyes: 'Occhiali', acc: 'Accessorio', bg: 'Sfondo' };

/* day = giorni di streak per sbloccarlo, adv = avventure completate; senza niente è già tuo */
const ITEMS = (() => {
  const l = [];
  const add = (slot, id, name, svg, more = {}) => l.push({ slot, id, name, svg, ...more });
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  // matite: colore, disegno sul legno (zona 64..136 x 78..172), colore della mina
  const skin = (id, name, color, svg, lead, more) => add('skin', id, name, svg, { color, lead, ...more });
  const lines = '<path d="M88 78V172M112 78V172" stroke="#000" stroke-opacity=".12" stroke-width="3"/>';
  skin('sole', 'Classica', '#FFC928', lines, '#2B1B4D');
  skin('cielo', 'Cielo', '#5BB8FF', lines, '#1746C7');
  skin('menta', 'Menta', '#4FD6A8', lines, '#0B7D55');
  skin('rosa', 'Bubblegum', '#FF8CC6', lines, '#C2189A');
  skin('fragola', 'Fragola', '#FF5A5A', many(12, i => `<path d="M${72 + (i % 3) * 25 + (i / 3 | 0) % 2 * 10} ${88 + (i / 3 | 0) * 22}q4 5 0 9q-4 -4 0 -9Z" fill="#FFE9A8"/>`), '#1E8E3E', { day: 1 });
  skin('caramella', 'Caramella', '#FFFFFF', many(6, i => `<path d="M50 ${74 + i * 22}L150 ${44 + i * 22}V${55 + i * 22}L50 ${85 + i * 22}Z" fill="${i % 2 ? '#FF6FB5' : '#6CCBFF'}"/>`), '#FF4FA3', { day: 4 });
  skin('tigre', 'Tigre', '#FF9A3D', many(5, i => `<path d="M64 ${84 + i * 19}L88 ${90 + i * 19}L64 ${93 + i * 19}ZM136 ${84 + i * 19}L112 ${90 + i * 19}L136 ${93 + i * 19}Z" fill="#2B1B4D"/>`), '#2B1B4D', { day: 7 });
  skin('arcobaleno', 'Arcobaleno', '#FFFFFF', many(6, i => `<rect x="64" y="${78 + i * 15.8}" width="72" height="16" fill="${['#FF5A4E', '#FF9A3D', '#FFD91F', '#4FD07A', '#3FA9F5', '#A06BFF'][i]}"/>`), '#A06BFF', { day: 12 });
  skin('ghiaccio', 'Ghiaccio', '#C9F1FF', '<path d="M64 100L90 78H64ZM136 120L104 172H136ZM64 172L84 130L64 118Z" fill="#8FDDF8"/><path d="M100 96v26M89 102l22 14M111 102l-22 14" stroke="#fff" stroke-width="4"/>', '#2FA8F5', { day: 18 });
  skin('galassia', 'Galassia', '#3B2A8C', '<path d="M64 150Q100 90 136 100V78H64Z" fill="#7A4DF3"/><path d="M64 172Q90 130 136 140V172Z" fill="#C2189A" fill-opacity=".7"/>' + many(9, i => `<circle cx="${70 + (i * 29) % 62}" cy="${84 + (i * 37) % 84}" r="${1.6 + i % 3}" fill="#fff"/>`), '#FFD91F', { day: 30 });
  skin('lava', 'Lava', '#4A1D1D', '<path d="M64 96L84 104L78 122L100 128L94 150L118 142L136 160V172H64Z" fill="#FF5A1F"/><path d="M64 126L80 134L84 156L104 172H64Z" fill="#FFC928"/><path d="M112 78L106 98L122 110L136 104" stroke="#FF5A1F" stroke-width="5"/>', '#FF5A1F', { day: 50 });
  skin('oro', 'Oro leggendario', '#FFC933', '<path d="M64 78H80V172H64Z" fill="#FFE98A"/><path d="M122 78H136V172H122Z" fill="#D99A0B"/><path d="M100 92l5 11l12 1l-9 8l3 12l-11 -6l-11 6l3 -12l-9 -8l12 -1Z" fill="#fff"/>', '#D99A0B', { day: 100 });
  // cappelli (la testa finisce a y=42)
  add('hat', 'no', 'Niente', '');
  add('hat', 'basco', 'Basco da pittore', '<path d="M52 50Q48 18 100 20Q156 20 150 46Q128 56 100 48Q74 58 52 50Z" fill="#E03A5C"/><path d="M100 20Q100 10 108 8"/>');
  add('hat', 'fiocco', 'Fiocco', '<path d="M100 40L64 20V56ZM100 40L136 20V56Z" fill="#FF6FB5"/><circle cx="100" cy="40" r="9" fill="#FF9CD0"/>', { adv: 1 });
  add('hat', 'pirata', 'Cappello da pirata', '<path d="M42 56Q46 22 78 26Q100 2 122 26Q154 22 158 56Q100 36 42 56Z" fill="#2B1B4D"/><circle cx="100" cy="31" r="8" fill="#fff"/><path d="M88 44L112 38M88 38L112 44" stroke="#fff"/>', { adv: 3 });
  add('hat', 'mago', 'Cappello da mago', '<path d="M66 50Q88 10 122 -6Q116 14 134 50Z" fill="#6A3DE8"/><path d="M48 54Q100 34 152 54Q100 68 48 54Z" fill="#8A62FF"/><path d="M98 24l3 6l7 1l-5 5l1 7l-6 -4l-6 4l1 -7l-5 -5l7 -1Z" fill="#FFD91F" stroke="none"/>', { adv: 6 });
  add('hat', 'cuffie', 'Cuffie', '<path d="M60 78Q58 26 100 26T140 78" stroke-width="13"/><path d="M60 78Q58 26 100 26T140 78" stroke="#22C08A" stroke-width="6"/><rect x="48" y="68" width="20" height="34" rx="9" fill="#22C08A"/><rect x="132" y="68" width="20" height="34" rx="9" fill="#22C08A"/>', { adv: 9 });
  add('hat', 'unicorno', 'Corno da unicorno', '<path d="M90 44L104 -4L114 44Z" fill="#FFE27A"/><path d="M94 28L110 24M97 14L107 11" /><path d="M72 46Q64 24 82 28Q84 14 94 30" fill="#D3A4FF"/><path d="M128 46Q140 26 122 28" fill="#8FEBE0"/>', { adv: 12 });
  add('hat', 'corona', 'Corona', '<path d="M62 48L56 12L80 28L100 4L120 28L144 12L138 48Z" fill="#FFC928"/><circle cx="100" cy="34" r="5" fill="#FF5A4E"/><circle cx="78" cy="38" r="4" fill="#3FA9F5"/><circle cx="122" cy="38" r="4" fill="#3FA9F5"/>', { adv: 16 });
  // occhiali (occhi a y=112, x=84 e 116)
  add('eyes', 'no', 'Niente', '');
  add('eyes', 'tondi', 'Occhialoni', '<circle cx="84" cy="112" r="14" fill="#fff" fill-opacity=".35"/><circle cx="116" cy="112" r="14" fill="#fff" fill-opacity=".35"/><path d="M98 111H102"/>');
  add('eyes', 'sole', 'Occhiali da sole', '<path d="M66 102H98V112Q96 126 82 126T66 112ZM102 102H134V112Q134 126 118 126T102 112Z" fill="#2B1B4D"/><path d="M98 105H102"/><path d="M74 108L82 118M110 108L118 118" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>', { adv: 2 });
  add('eyes', 'benda', 'Benda da pirata', '<path d="M64 94L136 110" /><path d="M104 101H130V114Q128 126 117 126T104 114Z" fill="#2B1B4D"/>', { adv: 5 });
  add('eyes', 'eroe', 'Maschera da eroe', '<path fill-rule="evenodd" d="M62 100Q82 92 100 102Q118 92 138 100Q142 124 118 126Q104 124 100 116Q96 124 82 126Q58 124 62 100ZM75 112a9 9 0 1 0 18 0a9 9 0 1 0 -18 0ZM107 112a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z" fill="#FF5A4E"/>', { adv: 8 });
  add('eyes', 'stelle', 'Occhiali a stella', [84, 116].map(x => `<path transform="translate(${x} 112)" d="M0 -18L5 -6L18 -5L8 4L11 16L0 9L-11 16L-8 4L-18 -5L-5 -6Z" fill="#FFD91F" fill-opacity=".75"/>`).join(''), { adv: 13 });
  // accessori: back sta dietro al corpo
  add('acc', 'no', 'Niente', '');
  add('acc', 'sciarpa', 'Sciarpa', '<path d="M60 142Q100 158 140 142V158Q100 174 60 158Z" fill="#FF5A4E"/><path d="M114 160L122 192L104 194L100 163Z" fill="#FF5A4E"/>');
  add('acc', 'papillon', 'Papillon', '<path d="M100 152L76 140V164ZM100 152L124 140V164Z" fill="#7A4DF3"/><circle cx="100" cy="152" r="6" fill="#FFC928"/>', { adv: 4 });
  add('acc', 'mantello', 'Mantello', '<path d="M64 146Q100 158 136 146" stroke-width="7" stroke="#C81E4A"/>', { back: '<path d="M68 142Q34 180 26 220Q62 206 100 216Q138 206 174 220Q166 180 132 142Z" fill="#FF3B5C"/>', adv: 7 });
  add('acc', 'pennello', 'Pennello magico', '<path d="M158 172L170 96" stroke-width="9"/><path d="M158 172L170 96" stroke="#B8703A" stroke-width="4"/><path d="M162 98L180 100Q184 76 172 62Q158 78 162 98Z" fill="#3FA9F5"/><path d="M186 58l3 6l6 2l-6 3l-3 6l-3 -6l-6 -3l6 -2Z" fill="#FFD91F" stroke="none"/>', { adv: 10 });
  add('acc', 'ali', 'Ali di fata', '', { back: '<path d="M66 130Q10 70 8 112Q10 146 60 148Q20 158 30 180Q46 196 70 156Z" fill="#D9F7FF"/><path d="M134 130Q190 70 192 112Q190 146 140 148Q180 158 170 180Q154 196 130 156Z" fill="#D9F7FF"/>', adv: 14 });
  add('acc', 'razzo', 'Zaino a razzo', '<path d="M70 140L78 170M130 140L122 170" stroke-width="5" stroke="#5F6780"/>', { back: '<path d="M34 196L46 226L58 196ZM142 196L154 226L166 196Z" fill="#FF8A1F"/><path d="M32 130Q46 96 60 130V196H32ZM140 130Q154 96 168 130V196H140Z" fill="#C9D3E6"/><path d="M32 150H60M140 150H168"/>', adv: 18 });
  // sfondi (400x240)
  const hill = (c, y) => `<path d="M0 ${y}Q100 ${y - 40} 200 ${y - 8}T400 ${y - 16}V240H0Z" fill="${c}"/>`;
  add('bg', 'stanza', 'Cameretta', '<rect width="400" height="240" fill="#FFE3C2"/><rect y="180" width="400" height="60" fill="#E9B384"/><rect x="40" y="34" width="86" height="78" rx="6" fill="#BFE6FF" stroke="#fff" stroke-width="8"/><path d="M83 34V112M40 73H126" stroke="#fff" stroke-width="6"/><rect x="290" y="96" width="80" height="84" fill="#D6338A"/><path d="M290 124H370M290 152H370" stroke="#A21E66" stroke-width="5"/><rect x="284" y="40" width="50" height="40" fill="#FFF" stroke="#7A4DF3" stroke-width="5"/>');
  add('bg', 'prato', 'Prato', '<rect width="400" height="240" fill="#BDEBFF"/><circle cx="336" cy="52" r="28" fill="#FFD91F"/>' + hill('#8CDB7A', 190) + hill('#5FC25A', 212) + many(8, i => `<circle cx="${24 + i * 50}" cy="${206 + i % 3 * 10}" r="5" fill="${i % 2 ? '#FF6FB5' : '#fff'}"/>`));
  add('bg', 'mare', 'Fondo del mare', '<rect width="400" height="240" fill="#2C8FE0"/><path d="M60 0L20 240H90L120 0ZM240 0L260 240H330L290 0Z" fill="#fff" fill-opacity=".12"/>' + hill('#F2D28B', 214) + '<path d="M40 220Q30 180 44 150Q58 184 54 220ZM350 214Q340 164 356 130Q374 170 366 212Z" fill="#22C08A"/><path d="M310 74q16 -16 34 0q-18 16 -34 0l-12 -9v18Z" fill="#FF9A3D"/>' + many(6, i => `<circle cx="${70 + i * 48}" cy="${40 + i * 31 % 90}" r="${4 + i % 3 * 3}" fill="#fff" fill-opacity=".45"/>`), { adv: 11 });
  add('bg', 'spazio', 'Spazio', '<rect width="400" height="240" fill="#1D1550"/><circle cx="326" cy="64" r="32" fill="#FF9A6B"/><ellipse cx="326" cy="64" rx="56" ry="12" fill="none" stroke="#FFD9A8" stroke-width="6"/><circle cx="60" cy="70" r="18" fill="#6CCBFF"/>' + hill('#8A7BD8', 214) + many(22, i => `<circle cx="${(i * 73) % 400}" cy="${(i * 41) % 170}" r="${1 + i % 3}" fill="#fff"/>`), { adv: 15 });
  add('bg', 'castello', 'Castello', '<rect width="400" height="240" fill="#FFC2D9"/><path d="M260 200V90H288V200ZM330 200V70H360V200ZM284 200V118H336V200Z" fill="#B79BFF"/><path d="M254 90L274 48L294 90ZM324 70L345 24L366 70Z" fill="#7A4DF3"/><path d="M300 200V170Q310 156 320 170V200Z" fill="#2B1B4D"/>' + hill('#7CD08A', 214) + '<path d="M40 60q8 -20 28 -12q14 -16 30 0q22 0 16 18H46Q36 70 40 60Z" fill="#fff"/>', { adv: 17 });
  add('bg', 'vulcano', 'Vulcano', '<rect width="400" height="240" fill="#5A1E48"/><path d="M200 220L280 80H320L400 220Z" fill="#3A1030"/><path d="M280 80H320L330 104Q318 118 312 100Q304 140 296 104Q286 116 276 98Z" fill="#FF7A1F"/><circle cx="300" cy="52" r="7" fill="#FFC928"/><circle cx="326" cy="38" r="5" fill="#FF7A1F"/><circle cx="276" cy="36" r="5" fill="#FF7A1F"/>' + hill('#2A0B24', 218) + '<path d="M0 226Q100 210 200 228T400 222V240H0Z" fill="#FF5A1F"/>', { adv: 19 });
  return l;
})();
const itemOf = (slot, id) => ITEMS.find(i => i.slot === slot && i.id === id) || ITEMS.find(i => i.slot === slot);

/* il personaggio: una matita viva. mood: ok | wow | hmm */
function buddySVG(b, mood = 'ok') {
  const s = itemOf('skin', b.skin), h = itemOf('hat', b.hat), e = itemOf('eyes', b.eyes), a = itemOf('acc', b.acc);
  const mouth = { ok: '<path d="M90 128Q100 138 110 128"/>', wow: '<path d="M88 126H112Q111 144 100 144T88 126Z" fill="#8A1538"/>', hmm: '<path d="M92 133Q98 127 108 132"/>' }[mood];
  const arms = mood === 'wow' ? '<path d="M64 138Q40 126 36 100M136 138Q160 126 164 100"/>' : '<path d="M64 138Q40 146 38 168M136 138Q156 146 158 168"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -14 200 250" width="400" height="500"><style>.o{animation:o 4.5s infinite;transform-origin:100px 112px}@keyframes o{0%,95%,100%{transform:none}97.500%{transform:scaleY(.1)}}</style><defs><clipPath id="k"><rect x="64" y="78" width="72" height="94"/></clipPath></defs><g fill="none" stroke="#2B1B4D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
  ${a.back || ''}<g stroke-width="7">${arms}</g>
  <path d="M64 170H136L105 220Q100 227 95 220Z" fill="#F6D3A4"/><path d="M89 211L111 211L105 220Q100 227 95 220Z" fill="${s.lead}"/>
  <g clip-path="url(#k)" stroke="none"><rect x="64" y="78" width="72" height="94" fill="${s.color}"/>${s.svg}</g><path d="M64 78H136V172Q124 162 112 172Q100 162 88 172Q76 162 64 172Z"/>
  <path d="M66 64V52Q66 40 82 40H118Q134 40 134 52V64Z" fill="#FF9CB4"/><rect x="62" y="62" width="76" height="17" rx="3" fill="#C9D3E6"/><path d="M80 62V79M100 62V79M120 62V79" stroke-width="2.500"/>
  <rect x="70" y="96" width="60" height="50" rx="22" fill="#fff" fill-opacity=".86" stroke="none"/>
  <g class="o" fill="#2B1B4D" stroke="none"><circle cx="84" cy="112" r="7"/><circle cx="116" cy="112" r="7"/><circle cx="87" cy="109" r="2.500" fill="#fff"/><circle cx="119" cy="109" r="2.500" fill="#fff"/></g>
  <g fill="#FF8FB8" stroke="none"><circle cx="76" cy="126" r="5"/><circle cx="124" cy="126" r="5"/></g>${mouth}
  ${e.svg}${a.svg}${h.svg}</g></svg>`;
}
const svgSrc = s => 'data:image/svg+xml,' + encodeURIComponent(s);
const buddySrc = (b, mood) => svgSrc(buddySVG(b, mood));
const sceneSrc = id => svgSrc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240" width="800" height="480" preserveAspectRatio="xMidYMax slice"><g fill="none" stroke-linecap="round">${itemOf('bg', id).svg}</g></svg>`);

/* foto profilo speciali */
const PICS = [['fenice', '🐦‍🔥', '🔥', 'Fuoco vivo', '#FF7A1F', '#FFC928', 2], ['stella', '🌟', '', 'Super stella', '#7A4DF3', '#B58CFF', 5], ['drago', '🐲', '', 'Drago verde', '#0E8A62', '#4FD6A8', 9], ['diamante', '💎', '', 'Diamante', '#1877D2', '#8FDDF8', 16], ['ufo', '🛸', '', 'Viaggiatore', '#1D1550', '#6A3DE8', 25], ['mago', '🧙', '', 'Grande mago', '#C2189A', '#FFB3D6', 40], ['re', '👑', '', 'Re del disegno', '#D99A0B', '#FFE98A', 75]]
  .map(([id, e, alt, name, a, b, day]) => ({ slot: 'pic', id, name, day, src: svgSrc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="360" height="360"><rect width="200" height="200" fill="${a}"/>${Array.from({ length: 12 }, (_, i) => `<path d="M100 100L84 -40H116Z" fill="${b}" transform="rotate(${i * 30} 100 100)"/>`).join('')}<circle cx="100" cy="100" r="66" fill="#fff"/><text x="100" y="104" font-size="82" text-anchor="middle" dominant-baseline="central" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">${alt || e}</text></svg>`) }));

/* tutti i premi della streak, in ordine */
const PRIZES = [...ITEMS.filter(i => i.day), ...PICS, ...TEMPLATES.filter(t => t.day).map(t => ({ slot: 'tpl', id: t.id, name: t.name, day: t.day }))].sort((a, b) => a.day - b.day);
const KIND = { skin: 'Skin matita', pic: 'Foto profilo', tpl: 'Disegno esclusivo', hat: 'Cappello', eyes: 'Occhiali', acc: 'Accessorio', bg: 'Sfondo' };

/* avventure: una al giorno. ok(rec) dice se il disegno finito basta */
const inCat = (...c) => r => c.includes(byId[r.tpl]?.cat);
const ADVENTURES = [
  ['In fondo al mare', 'è finito nel mare profondo! Finisci un disegno della sezione Mare per farlo risalire.', inCat('Mare'), { cat: 'Mare' }],
  ['Il drago affamato', 'ha incontrato un drago con la pancia vuota. Finisci un disegno della sezione Cibo per dargli la merenda.', inCat('Cibo'), { cat: 'Cibo' }],
  ['La mappa misteriosa', 'non riesce a leggere una mappa. Completa una lezione di “Allenati” per aiutarlo a seguirla.', r => r.kind === 'lesson', { go: 'learn' }],
  ['Perso nello spazio', 'gira intorno a un pianeta sconosciuto. Finisci un disegno della sezione Spazio per portarlo a casa.', inCat('Spazio'), { cat: 'Spazio' }],
  ['Il bosco senza colori', 'è in un bosco tutto grigio. Finisci un disegno della sezione Natura per ridargli vita.', inCat('Natura'), { cat: 'Natura' }],
  ['Lo zoo addormentato', 'vuole svegliare gli animali. Finisci un disegno della sezione Animali per fare il primo ruggito.', inCat('Animali'), { cat: 'Animali' }],
  ['La porta magica', 'è davanti a una porta che si apre solo con la fantasia. Finisci un disegno libero su foglio bianco.', r => r.kind === 'free', { act: 'blank' }],
  ['La grande gara', 'corre in una gara pazza. Finisci un disegno della sezione Veicoli per dargli un mezzo veloce.', inCat('Veicoli'), { cat: 'Veicoli' }],
  ['Viaggio nella preistoria', 'è tornato indietro di milioni di anni! Finisci un disegno della sezione Dinosauri per trovargli un amico.', inCat('Dinosauri'), { cat: 'Dinosauri' }],
  ['Il castello incantato', 'cerca aiuto in un castello. Finisci un disegno di Fantasia o Personaggi per mandargli un alleato.', inCat('Fantasia', 'Personaggi'), { cat: 'Fantasia' }],
  ['La festa a sorpresa', 'organizza una festa ma mancano le decorazioni. Finisci un disegno della sezione Feste.', inCat('Feste'), { cat: 'Feste' }],
  ['Il concerto', 'deve salire sul palco tra poco. Finisci un disegno della sezione Sport e musica per scaldare il pubblico.', inCat('Sport e musica'), { cat: 'Sport e musica' }],
  ['L’allenamento del maestro', 'ha trovato un vecchio maestro di disegno. Completa una lezione di “Allenati” per superare la prova.', r => r.kind === 'lesson', { go: 'learn' }],
  ['Il labirinto tondo', 'è dentro un labirinto a cerchi. Finisci un Mandala per mostrargli l’uscita.', inCat('Mandala'), { cat: 'Mandala' }]
].map(([title, text, ok, to]) => ({ title, text, ok, to }));

/* giorni: scritti come 2026-12-29, nell'ora del dispositivo */
const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dayNum = k => { const [y, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
function streakOf(days, today = dayKey()) { // giorni di fila fino a oggi (o a ieri: oggi hai ancora tempo)
  const s = new Set(days.map(dayNum)); let n = dayNum(today), c = 0;
  if (!s.has(n)) n--;
  while (s.has(n)) { c++; n--; }
  return c;
}
function longest(days) { const l = [...new Set(days.map(dayNum))].sort((a, b) => a - b); let best = 0, c = 0; l.forEach((n, i) => { c = i && n === l[i - 1] + 1 ? c + 1 : 1; best = Math.max(best, c); }); return best; }

const TIPS = ['Appoggia un dito in più: con due dita torni indietro di un passo.', 'Allarga due dita per vedere i dettagli piccoli.', 'Per le ombre prova la matita con un colore un po’ più scuro.', 'Il secchiello riempie una zona intera con un tocco.', 'Con “Resta nei bordi” il colore non esce mai dalle linee.', 'Lo spray con poca intensità è perfetto per sfumare.', 'Colori vicini nella tavolozza stanno quasi sempre bene insieme.', 'Tieni il contagocce su un colore che ti piace per riusarlo.', 'Un puntino bianco negli occhi li fa sembrare vivi.', 'Parti dai colori chiari: scurire dopo è più facile.'];

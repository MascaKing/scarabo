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
  // --- dalle casse: c = comune, r = raro, l = leggendario ---
  const c = { box: 'c' }, r = { box: 'r' }, g = { box: 'l' };
  add('hat', 'berretto', 'Berretto', '<path d="M64 50Q64 18 100 18T136 50Z" fill="#3FA9F5"/><path d="M118 40Q160 38 166 54Q140 58 116 52Z" fill="#1877D2"/><circle cx="100" cy="17" r="5" fill="#FFC928"/>', c);
  add('hat', 'paglia', 'Cappello di paglia', '<path d="M68 48Q66 16 100 16T132 48Z" fill="#FFDf8A"/><path d="M36 52Q100 34 164 52Q150 64 100 60T36 52Z" fill="#FFDF8A"/><path d="M67 42Q100 34 133 42" stroke="#FF5A4E" stroke-width="7"/>', c);
  add('hat', 'lana', 'Cuffia di lana', '<path d="M62 48Q60 14 100 14T138 48Z" fill="#FF6FB5"/><rect x="58" y="42" width="84" height="16" rx="8" fill="#fff"/><circle cx="100" cy="10" r="11" fill="#fff"/><path d="M80 22L74 40M100 22V40M120 22L126 40" stroke-width="3"/>', c);
  add('hat', 'fiore', 'Fiore', Array.from({ length: 6 }, (_, i) => `<circle cx="126" cy="22" r="10" fill="#FF8CC6" transform="rotate(${i * 60} 126 36)"/>`).join('') + '<circle cx="126" cy="36" r="8" fill="#FFC928"/>', c);
  add('hat', 'orecchie', 'Orecchie da gatto', '<path d="M66 50L62 14L92 38ZM134 50L138 14L108 38Z" fill="#5F4B8B"/><path d="M71 42L69 26L82 37ZM129 42L131 26L118 37Z" fill="#FF9CB4" stroke="none"/>', c);
  add('hat', 'cuoco', 'Cappello da cuoco', '<path d="M68 52V34Q44 30 54 12Q66 0 80 8Q100 -10 120 8Q134 0 146 12Q156 30 132 34V52Z" fill="#fff"/><path d="M68 42H132" stroke-width="3"/>', r);
  add('hat', 'cowboy', 'Cappello da cowboy', '<path d="M70 48Q66 8 88 14Q100 22 112 14Q134 8 130 48Z" fill="#B8703A"/><path d="M28 38Q44 62 100 58T172 38Q160 40 134 46Q100 54 66 46Q40 40 28 38Z" fill="#B8703A"/><path d="M69 42Q100 50 131 42" stroke="#FFC928" stroke-width="5"/>', r);
  add('hat', 'vichingo', 'Elmo vichingo', '<path d="M64 52Q62 14 100 14T136 52Z" fill="#C9D3E6"/><path d="M64 44Q38 44 34 10Q50 26 68 28ZM136 44Q162 44 166 10Q150 26 132 28Z" fill="#FFF3D6"/><rect x="60" y="44" width="80" height="12" rx="5" fill="#D99A0B"/>', r);
  add('hat', 'aureola', 'Aureola', '<ellipse cx="100" cy="16" rx="34" ry="10" stroke-width="13"/><ellipse cx="100" cy="16" rx="34" ry="10" stroke="#FFE27A" stroke-width="6"/>', r);
  add('hat', 'drago', 'Corna di drago', '<path d="M70 48Q40 34 44 -4Q60 20 86 38ZM130 48Q160 34 156 -4Q140 20 114 38Z" fill="#FF5A1F"/><path d="M88 42L100 8L112 42Z" fill="#FFC928"/><path d="M52 18L60 14M60 30L68 24M148 18L140 14M140 30L132 24" stroke-width="3"/>', g);
  add('hat', 'diamante', 'Corona di diamanti', '<path d="M60 50L52 14L78 30L88 2L100 24L112 2L122 30L148 14L140 50Z" fill="#BFF3FF"/><path d="M100 24l8 9l-8 12l-8 -12Z" fill="#2FA8F5"/><path d="M72 34l5 6l-5 7l-5 -7ZM128 34l5 6l-5 7l-5 -7Z" fill="#B58CFF"/><path d="M160 4l2 6l6 2l-6 2l-2 6l-2 -6l-6 -2l6 -2Z" fill="#FFD91F" stroke="none"/>', g);
  add('eyes', 'cuori', 'Occhiali a cuore', [84, 116].map(x => `<path transform="translate(${x} 112)" d="M0 16C-30 -4 -14 -20 0 -8C14 -20 30 -4 0 16Z" fill="#FF4FA3" fill-opacity=".8"/>`).join('') + '<path d="M97 106H103"/>', c);
  add('eyes', 'baffi', 'Baffi finti', '<path d="M100 126Q88 116 72 130Q62 138 54 128Q60 148 80 144Q94 142 100 132Q106 142 120 144Q140 148 146 128Q138 138 128 130Q112 116 100 126Z" fill="#7A3E1D"/>', c);
  add('eyes', 'monocolo', 'Monocolo', '<circle cx="116" cy="112" r="15" fill="#fff" fill-opacity=".35" stroke="#D99A0B" stroke-width="5"/><path d="M130 118Q146 134 136 156" stroke="#D99A0B" stroke-width="3"/>', r);
  add('eyes', 'sub', 'Maschera da sub', '<path d="M64 98Q64 92 72 92H128Q136 92 136 98V116Q136 126 124 126H112L100 118L88 126H76Q64 126 64 116Z" fill="#8FEBE0" fill-opacity=".55" stroke="#FF8A1F" stroke-width="6"/><path d="M144 126V70" stroke-width="11"/><path d="M144 126V70" stroke="#FF8A1F" stroke-width="5"/>', r);
  add('eyes', 'laser', 'Visore laser', '<rect x="60" y="100" width="80" height="24" rx="12" fill="#2B1B4D"/><path d="M70 112H130" stroke="#FF3B5C" stroke-width="7"/><path d="M74 111H92" stroke="#fff" stroke-width="3"/>', g);
  add('acc', 'medaglia', 'Medaglia', '<path d="M76 142L98 166L122 142" stroke="#3FA9F5" stroke-width="7"/><circle cx="99" cy="170" r="13" fill="#FFC928"/><path d="M99 162l2.500 5l5.500 1l-4 4l1 5.500l-5 -2.500l-5 2.500l1 -5.500l-4 -4l5.500 -1Z" fill="#fff" stroke="none"/>', c);
  add('acc', 'collana', 'Collana di perle', Array.from({ length: 9 }, (_, i) => `<circle cx="${66 + i * 8.5}" cy="${144 + Math.sin(i / 8 * Math.PI) * 15}" r="5.500" fill="${i % 2 ? '#fff' : '#FFB3D6'}" stroke-width="2.500"/>`).join(''), c);
  add('acc', 'palloncino', 'Palloncino', '<path d="M158 168Q148 120 166 84" stroke-width="3"/><path d="M166 14Q194 14 192 46Q188 74 166 80Q144 74 142 46Q140 14 166 14Z" fill="#FF5A4E"/><path d="M160 86L166 78L172 86Z" fill="#FF5A4E"/><path d="M152 34Q154 24 162 23" stroke="#fff"/>', c);
  add('acc', 'zaino', 'Zainetto', '<path d="M72 80V172M128 80V172" stroke="#0E8A62" stroke-width="8"/>', { back: '<path d="M44 118Q44 96 64 96H136Q156 96 156 118V176Q156 190 142 190H58Q44 190 44 176Z" fill="#22C08A"/><path d="M44 140H64M136 140H156"/>', ...c });
  add('acc', 'chitarra', 'Chitarra', '<path d="M118 158L176 92" stroke-width="12"/><path d="M118 158L176 92" stroke="#7A3E1D" stroke-width="5"/><path d="M168 84L186 92L190 76L176 72Z" fill="#7A3E1D"/><path d="M122 146Q136 158 128 170Q132 192 108 200Q80 206 76 186Q74 170 92 166Q98 148 122 146Z" fill="#FF8A1F"/><circle cx="110" cy="172" r="8" fill="#2B1B4D"/>', r);
  add('acc', 'bacchetta', 'Bacchetta magica', '<path d="M158 170L170 104" stroke-width="8"/><path d="M158 170L170 104" stroke="#fff" stroke-width="3"/><path d="M172 66l8 16l18 2l-13 12l4 18l-17 -9l-16 9l3 -18l-13 -12l18 -2Z" fill="#FFD91F"/><path d="M146 52l2 5l5 2l-5 2l-2 5l-2 -5l-5 -2l5 -2Z" fill="#FF6FB5" stroke="none"/>', r);
  add('acc', 'scudo', 'Scudo e spada', '<path d="M22 138H70V168Q66 196 46 206Q26 196 22 168Z" fill="#3FA9F5"/><path d="M46 140V204M24 162H68" stroke="#fff" stroke-width="5"/><path d="M152 174H172V166H152ZM162 174V190M157 166V90L162 76L167 90V166Z" fill="#E8EEF8"/>', r);
  add('acc', 'polpo', 'Amico polpo', '<path d="M136 74Q134 46 158 46T180 74Q184 92 176 94Q170 92 170 86Q166 96 158 94Q150 96 148 86Q146 94 140 94Q132 92 136 74Z" fill="#B58CFF"/><circle cx="151" cy="68" r="4" fill="#2B1B4D" stroke="none"/><circle cx="166" cy="68" r="4" fill="#2B1B4D" stroke="none"/><path d="M154 77Q158 81 163 77" stroke-width="3"/>', r);
  add('acc', 'fuoco', 'Ali di fuoco', '', { back: '<path d="M68 138Q50 70 6 60Q22 82 12 96Q22 102 14 120Q28 122 26 140Q40 138 44 154Q56 148 70 156ZM132 138Q150 70 194 60Q178 82 188 96Q178 102 186 120Q172 122 174 140Q160 138 156 154Q144 148 130 156Z" fill="#FF5A1F"/><path d="M68 144Q56 100 30 84Q38 104 32 112Q46 120 42 134Q56 134 68 148ZM132 144Q144 100 170 84Q162 104 168 112Q154 120 158 134Q144 134 132 148Z" fill="#FFC928" stroke="none"/>', ...g });
  add('acc', 'nuvola', 'Nuvola volante', '<path d="M46 214Q24 214 30 196Q38 184 54 192Q62 174 82 184Q100 170 116 184Q136 174 146 192Q164 186 170 198Q174 214 154 214Q146 228 128 220Q114 232 98 222Q80 232 68 220Q54 226 46 214Z" fill="#fff"/>', g);
  skin('leopardo', 'Leopardo', '#FFC56B', many(11, i => `<circle cx="${70 + (i * 31) % 62}" cy="${86 + i * 7.8}" r="5" fill="#B8703A" stroke="#4A2A12" stroke-width="3" stroke-dasharray="7 4"/>`), '#4A2A12', c);
  skin('anguria', 'Anguria', '#4FB85A', '<path d="M72 78q8 12 0 24t0 24t0 24t0 24M100 78q8 12 0 24t0 24t0 24t0 24M128 78q8 12 0 24t0 24t0 24t0 24" stroke="#1E6E33" stroke-width="9"/>', '#FF5A6E', c);
  skin('circuito', 'Robot', '#1F3B57', '<path d="M72 78V104H88V130M128 78V96H112V120M72 172V148H92M128 172V140H112V152" stroke="#4FE3C1" stroke-width="4"/><circle cx="88" cy="132" r="4" fill="#4FE3C1"/><circle cx="94" cy="148" r="4" fill="#4FE3C1"/><circle cx="112" cy="154" r="4" fill="#4FE3C1"/>', '#4FE3C1', r);
  skin('unicorno', 'Unicorno', '#FFE3F3', '<path d="M50 96Q90 74 150 100V120Q90 96 50 116Z" fill="#C9B3FF"/><path d="M50 128Q90 106 150 132V150Q90 126 50 146Z" fill="#A8ECE2"/><path d="M50 158Q90 138 150 162V180H50Z" fill="#FFD6A0"/><path d="M76 88l2 5l5 2l-5 2l-2 5l-2 -5l-5 -2l5 -2ZM124 152l2 5l5 2l-5 2l-2 5l-2 -5l-5 -2l5 -2Z" fill="#fff"/>', '#B58CFF', g);
  add('bg', 'citta', 'Città di notte', '<rect width="400" height="240" fill="#2B2266"/><circle cx="330" cy="50" r="24" fill="#FFE98A"/><path d="M0 220V120H50V90H100V140H140V70H190V130H230V100H280V150H320V110H370V140H400V220Z" fill="#4A3BA0"/>' + many(24, i => `<rect x="${12 + (i * 37) % 370}" y="${148 + (i % 4) * 15}" width="8" height="9" fill="#FFD91F"/>`) + hill('#1D1550', 222), c);
  add('bg', 'neve', 'Neve', '<rect width="400" height="240" fill="#BFE3FF"/><path d="M0 200L90 80L170 200ZM140 200L250 60L380 200Z" fill="#8FB9E6"/><path d="M90 80L66 112L90 122L112 112ZM250 60L218 100L250 114L284 98Z" fill="#fff"/>' + hill('#fff', 206) + many(18, i => `<circle cx="${(i * 67) % 400}" cy="${(i * 43) % 190}" r="${3 + i % 3}" fill="#fff"/>`), c);
  add('bg', 'dolci', 'Mondo dei dolci', '<rect width="400" height="240" fill="#FFD6EC"/><path d="M60 210V120M330 210V100" stroke="#fff" stroke-width="10"/><circle cx="60" cy="96" r="34" fill="#FF6FB5"/><path d="M60 96m-20 0a20 20 0 1 1 20 20a11 11 0 1 1 2 -21" stroke="#fff" stroke-width="7"/><circle cx="330" cy="76" r="38" fill="#6CCBFF"/><path d="M330 76m-22 0a22 22 0 1 1 22 22a12 12 0 1 1 2 -23" stroke="#fff" stroke-width="7"/>' + hill('#C98B5B', 208) + '<path d="M0 202Q100 164 200 194T400 186V200Q380 216 360 200T310 204T260 202T200 208T140 200T80 196T30 206T0 206Z" fill="#fff"/>', r);
  add('bg', 'aurora', 'Aurora boreale', '<rect width="400" height="240" fill="#0E1F4D"/><path d="M0 90Q80 30 160 80T320 60T400 50V120Q320 110 240 140T80 130T0 160Z" fill="#2BE3A0" fill-opacity=".6"/><path d="M0 60Q100 10 200 50T400 20V60Q300 60 200 90T0 100Z" fill="#B58CFF" fill-opacity=".6"/>' + many(16, i => `<circle cx="${(i * 59) % 400}" cy="${(i * 29) % 110}" r="2" fill="#fff"/>`) + hill('#DCEBFF', 212), g);
  return l;
})();
const RARE = { c: ['Comune', '#5BB8FF'], r: ['Raro', '#A06BFF'], l: ['Leggendario', '#FFB300'] };
const BOXES = [ // probabilità in percentuale, mai doppioni
  { id: 'legno', name: 'Cassa di legno', cost: 50, odds: { c: 75, r: 22, l: 3 }, col: ['#C98B5B', '#8A5530', '#C9D3E6'] },
  { id: 'argento', name: 'Cassa d’argento', cost: 110, odds: { c: 35, r: 50, l: 15 }, col: ['#C9D3E6', '#8592AD', '#6CCBFF'] },
  { id: 'oro', name: 'Cassa d’oro', cost: 220, odds: { c: 0, r: 55, l: 45 }, col: ['#FFC928', '#C98A00', '#FF5A4E'] }
];
const boxSrc = (b, open) => svgSrc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 180" width="400" height="360"><g stroke="#2B1B4D" stroke-width="5" stroke-linejoin="round" fill="${b.col[0]}">${open ? `<path d="M100 96L40 -20H160Z" fill="#FFF3B0" stroke="none" opacity=".8"/><path d="M24 84L38 34H162L176 84Z" fill="${b.col[1]}"/><path d="M34 84H166L154 96H46Z" fill="#FFE98A"/>` : '<path d="M24 90V70Q24 32 62 32H138Q176 32 176 70V90Z"/><path d="M56 33V90M144 33V90" fill="none"/>'}<rect x="24" y="88" width="152" height="76" rx="8"/><path d="M56 88V164M144 88V164" fill="none"/><path d="M24 90H176" fill="none"/><rect x="84" y="78" width="32" height="38" rx="7" fill="${b.col[2]}"/><circle cx="100" cy="94" r="5" fill="#2B1B4D"/><path d="M100 96V106"/></g></svg>`);
function pickItem(box, left, rnd = Math.random) { // left = oggetti che non hai ancora
  const tiers = Object.entries(box.odds).filter(([k, v]) => v && left.some(i => i.box === k));
  const use = tiers.length ? tiers : [...new Set(left.map(i => i.box))].map(k => [k, 1]);
  let x = rnd() * use.reduce((a, t) => a + t[1], 0), tier = use[0][0];
  for (const [k, v] of use) { tier = k; if ((x -= v) < 0) break; }
  const l = left.filter(i => i.box === tier); return l[Math.floor(rnd() * l.length)];
}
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
const COIN = svgSrc('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="96" height="96"><circle cx="24" cy="24" r="21" fill="#FFC928" stroke="#B87A00" stroke-width="4"/><path d="M24 11l4 8.500l9 1l-6.700 6.200l1.800 9l-8.100 -4.500l-8.100 4.500l1.800 -9l-6.700 -6.200l9 -1Z" fill="#FFF3B0" stroke="#B87A00" stroke-width="2.500" stroke-linejoin="round"/></svg>');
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

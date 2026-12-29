'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const toBlob = (c, t = 'image/png', q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('blob')), t, q));
const CATS = { Animali: '#FFB454', Mare: '#6CCBFF', Fantasia: '#D3A4FF', Natura: '#86DB8C', Cibo: '#FF9CB4', Veicoli: '#FFDA4A', Spazio: '#9AA8FF', Feste: '#FF8F80', Mandala: '#5FDCC4', 'Casa e giochi': '#F3B08C', Personaggi: '#FFA6D5', 'Sport e musica': '#8CD3A0', Dinosauri: '#B6D94C', Esclusivi: '#FFC928' };
const LEVELS = ['Facile', 'Medio', 'Difficile'], LV = { Facile: 'Facili', Medio: 'Medi', Difficile: 'Difficili' };
const lessonById = Object.fromEntries(LESSONS.map(l => [l.id, l]));
const byId = Object.fromEntries(TEMPLATES.map(t => [t.id, t]));
const tplSrc = t => t.src ||= 'data:image/svg+xml,' + encodeURIComponent(t.svg);

/* ---------- archivio sul dispositivo ---------- */
const dbReady = new Promise((ok, no) => {
  const r = indexedDB.open('scarabo', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('drawings', { keyPath: 'id' }); r.result.createObjectStore('meta', { keyPath: 'id' }); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
async function db(store, op, arg) {
  const d = await dbReady;
  return new Promise((ok, no) => {
    const t = d.transaction(store, op.startsWith('get') ? 'readonly' : 'readwrite');
    const r = arg === undefined ? t.objectStore(store)[op]() : t.objectStore(store)[op](arg);
    t.oncomplete = () => ok(r.result); t.onabort = t.onerror = () => no(t.error);
  });
}

/* ---------- stato ---------- */
const THEMES = ['#7A4DF3', '#D6338A', '#1877D2', '#0E8A62', '#D4461F', '#2B1B4D'];
const EMOJI = ['🦊', '🐱', '🐶', '🐼', '🦄', '🐸', '🐙', '🦖', '🐰', '🐯', '🐨', '🐧', '🦋', '🐝', '👽', '🤖', '👻', '🧜', '🧚', '🦸', '🌈', '🍓', '🚀', '🎨'];
let profile = { id: 'profile', name: '', motto: '', avatar: '🦊', theme: THEMES[0] };
let drawings = [], page = 'home', cat = 'Tutti', lvl = '', query = '', mineTab = 'progress';
const prefs = Object.assign({ tool: 'pen', color: '#FF5A4E', size: {}, op: {}, inside: true, penOnly: false, stamp: '⭐' }, (() => { try { return JSON.parse(localStorage.scaraboPrefs); } catch { return {}; } })());
const savePrefs = () => { try { localStorage.scaraboPrefs = JSON.stringify(prefs); } catch {} };

let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

// finestra di dialogo: restituisce il valore del pulsante premuto (o il testo scritto)
function ask({ title, text = '', html = '', input, buttons }) {
  const d = $('#dlg');
  d.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2>${html}${text ? `<p>${esc(text)}</p>` : ''}${input !== undefined ? `<input id="dlgIn" maxlength="40" aria-label="${esc(title)}" value="${esc(input)}">` : ''}<div class="list">${buttons.map(b => `<button class="btn ${b[2] || ''}" value="${b[0]}">${esc(b[1])}</button>`).join('')}</div></form>`;
  d.returnValue = '';
  d.showModal();
  return new Promise(ok => d.addEventListener('close', () => ok(input !== undefined && d.returnValue === 'ok' ? $('#dlgIn').value.trim() : d.returnValue), { once: true }));
}

/* ---------- pagine ---------- */
const avatarHTML = () => profile.avatar.startsWith('data:image/') ? `<img src="${esc(profile.avatar)}" alt="La tua foto profilo">` : esc(profile.avatar);
const sorted = st => drawings.filter(d => d.status === st).sort((a, b) => b.updated - a.updated);
const drawCard = d => `<div class="wrap"><button class="card" data-open="${esc(d.id)}" style="--c:${CATS[byId[d.tpl]?.cat] || lessonById[d.lesson]?.color || '#FFC928'}"><img src="${esc(d.thumb)}" alt="" loading="lazy"><span>${esc(d.title)}</span></button><button class="more" data-more="${esc(d.id)}" aria-label="Opzioni per ${esc(d.title)}"><svg viewBox="0 0 24 24"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="4"/></svg></button></div>`;

function gridHTML() {
  const q = query.toLowerCase().trim();
  const l = TEMPLATES.filter(t => (cat === t.cat && !q || (q || cat === 'Tutti') && unlocked(t)) && (!lvl || t.level === lvl) && (!q || (t.name + ' ' + t.cat).toLowerCase().includes(q)));
  return l.length ? l.map(t => `<button class="card${unlocked(t) ? '' : ' lock'}" data-tpl="${t.id}" style="--c:${CATS[t.cat]}"><img src="${tplSrc(t)}" alt="" loading="lazy" decoding="async"><span>${esc(t.name)}</span>${unlocked(t) ? '' : `<small>Streak ${giorni(t.day)}</small>`}</button>`).join('') : '<p>Nessun disegno trovato. Prova con un altro livello o un’altra categoria.</p>';
}
function render() {
  document.documentElement.style.setProperty('--p', profile.theme);
  document.querySelector('meta[name=theme-color]').content = profile.theme;
  document.querySelectorAll('#tabs button').forEach(b => b.dataset.go === page ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  const v = $('#view'), prog = sorted('progress'), done = sorted('done');
  if (page === 'home') {
    const cr = ['#FF5A4E', '#FF9A3D', '#FFC928', '#22C08A', '#2FA8F5', '#B58CFF', '#FF6FB5', '#FFFFFF', '#8CE05F', '#FF7B54', '#4FD8E8', '#FFE27A'];
    v.innerHTML = `<header class="hero"><div class="hero-top"><button class="avatar" data-go="me" aria-label="Apri il profilo">${avatarHTML()}</button><div><h1>Ciao${profile.name ? ' ' + esc(profile.name) : ''}!</h1><p>${esc(profile.motto || 'Cosa coloriamo oggi?')}</p></div><button class="purse" data-act="purse" aria-label="Hai ${game.coins} monete: vai alle casse">${coinHTML(game.coins)}</button></div><div class="crayons" aria-hidden="true">${[...cr, ...cr].map((c, i) => `<i style="--c:${c};--h:${[72, 92, 60, 84, 100, 66, 88, 74, 96, 62, 86, 70, 90][i % 13]}px"></i>`).join('')}</div></header>
    ${todayHTML()}
    <div class="starts"><button class="start a" data-act="blank"><svg viewBox="0 0 24 24"><path d="M5 3h10l4 4v14H5z"/><path d="M12 10v7M8.500 13.500h7"/></svg><span>Foglio bianco<small>Disegna quello che vuoi</small></span></button><button class="start b" data-act="photo"><svg viewBox="0 0 24 24"><path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.500" r="3.500"/></svg><span>Da una foto<small>Diventa un disegno in bianco e nero</small></span></button></div>
    ${prog.length ? `<div class="row"><h2>Continua a colorare</h2><button class="link" data-go="mine">Vedi tutti</button></div><div class="strip">${prog.slice(0, 8).map(drawCard).join('')}</div>` : ''}
    <div class="row"><h2>${TEMPLATES.length} disegni da colorare</h2></div>
    <input class="search" id="q" type="search" placeholder="Cerca: unicorno, pizza, razzo…" aria-label="Cerca un disegno" value="${esc(query)}">
    <div class="chips">${['Tutti', ...Object.keys(CATS)].map(c => `<button data-cat="${c}" aria-pressed="${c === cat}" style="--c:${CATS[c] || '#FFC928'}">${c}</button>`).join('')}</div>
    <div class="chips lvl">${['', ...LEVELS].map(c => `<button data-lvl="${c}" aria-pressed="${c === lvl}">${LV[c] || 'Ogni livello'}</button>`).join('')}</div>
    <div class="grid" id="grid">${gridHTML()}</div>`;
  } else if (page === 'learn') {
    v.innerHTML = `<div class="row"><h1>Allenati a disegnare</h1></div><p>Scegli un disegno: ti dico cosa fare sul foglio, un passo alla volta. Puoi disegnare qui o su un foglio vero.</p>${LEVELS.map(k => `<div class="row"><h2>${{ Facile: 'Facili', Medio: 'Medie', Difficile: 'Difficili, con ombre e sfumature' }[k]}</h2></div><div class="grid">${LESSONS.filter(l => l.level === k).map(l => `<button class="card" data-lesson="${l.id}" style="--c:${l.color}"><img src="${lessonSVG(l, l.steps.length)}" alt="" loading="lazy"><span>${l.name}</span><span class="lv">${l.steps.length} passi${game.votes[l.id] ? `, record ${game.votes[l.id]}%` : ''}</span></button>`).join('')}</div>`).join('')}`;
  } else if (page === 'mine') {
    const l = mineTab === 'done' ? done : prog;
    v.innerHTML = `<div class="row"><h1>I miei disegni</h1></div><div class="seg"><button data-mine="progress" aria-pressed="${mineTab === 'progress'}">In corso (${prog.length})</button><button data-mine="done" aria-pressed="${mineTab === 'done'}">Finiti (${done.length})</button></div><br>
    ${l.length ? `<div class="grid">${l.map(drawCard).join('')}</div>` : `<div class="empty"><h2>${mineTab === 'done' ? 'Ancora nessun capolavoro' : 'Niente in corso'}</h2><p>${mineTab === 'done' ? 'Quando premi “Finito!” il disegno arriva qui.' : 'Quello che inizi si salva da solo e lo ritrovi qui.'}</p><button class="btn" data-go="home">Scegli un disegno</button></div>`}`;
  } else if (page === 'bag') {
    v.innerHTML = bagHTML();
  } else {
    v.innerHTML = `<div class="row"><h1>Il tuo profilo</h1></div>
    <div class="panel"><div class="me-top"><div class="avatar">${avatarHTML()}</div><div class="acts"><button class="btn" data-act="avatar">Carica una foto</button>${drawings.length ? '<button class="btn alt" data-act="avatar-draw">Usa un mio disegno</button>' : ''}</div></div>
    <div class="stats"><div style="background:var(--mint)"><b>${done.length}</b>finiti</div><div style="background:var(--sun)"><b>${prog.length}</b>in corso</div><div style="background:var(--pink)"><b>${drawings.filter(d => d.kind === 'photo').length}</b>da foto</div></div></div>
    <div class="panel"><label class="field">Nome<input id="pName" maxlength="24" autocomplete="off" value="${esc(profile.name)}" placeholder="Come ti chiami?"></label><label class="field">La tua bio<input id="pMotto" maxlength="60" autocomplete="off" value="${esc(profile.motto)}" placeholder="Cosa coloriamo oggi?"></label></div>
    <div class="panel"><h2>Oppure scegli un personaggio</h2><div class="emo">${EMOJI.map(e => `<button data-emo="${e}" aria-label="Usa ${e} come profilo">${e}</button>`).join('')}</div><p></p><div class="acts"><button class="btn alt" data-act="bag-pics">Foto profilo speciali</button></div></div>
    <div class="panel"><h2>Come funziona l’app</h2><div class="acts"><button class="btn alt" data-act="intro">Rivedi l’introduzione</button></div></div>
    <div class="panel"><h2>Colore dell’app</h2><div class="themes">${THEMES.map((c, i) => `<button data-theme="${c}" style="--c:${c}" aria-label="Colore ${i + 1}" aria-pressed="${c === profile.theme}"></button>`).join('')}</div></div>
    <div class="panel"><h2>Copia di sicurezza</h2><p>Foto e disegni restano solo su questo dispositivo: nessuno li vede. Salva una copia per non perderli o per spostarli su un altro dispositivo.</p><div class="acts"><button class="btn" data-act="backup">Salva una copia</button><button class="btn alt" data-act="restore">Ripristina una copia</button></div></div>`;
  }
}
async function setProfile(o) { Object.assign(profile, o); try { await db('meta', 'put', profile); } catch { toast('Non riesco a salvare il profilo'); } }


/* ---------- streak, premi, avventure, personaggio ---------- */
let game = { id: 'gioco', days: [], best: 0, adv: 0, advDay: '', seen: [], votes: {}, coins: 50, own: [], paid: { day: '', got: {} }, pen: true, help: true, buddy: { name: 'Matì', skin: 'sole', hat: 'basco', eyes: 'no', acc: 'no', bg: 'prato' } }, bagTab = 'skin', newDay = false, advWon = '';
const saveGame = () => db('meta', 'put', game).catch(() => toast('Non riesco a salvare i premi'));
const unlocked = i => (!i.day || game.best >= i.day) && (!i.adv || game.adv >= i.adv) && (!i.box || game.own.includes(i.slot + ':' + i.id));
const howTo = i => i.day ? `Streak ${i.day} ${i.day > 1 ? 'giorni' : 'giorno'}` : i.box ? 'Nelle casse' : `Avventura ${i.adv}`;
const giorni = n => n === 1 ? '1 giorno' : n + ' giorni';
const adventure = () => ADVENTURES[dayNum(dayKey()) % ADVENTURES.length];
const advOpen = () => game.advDay !== dayKey();
function markDay() {
  const k = dayKey(); if (game.days.includes(k)) return;
  game.days.push(k); game.best = Math.max(game.best, longest(game.days)); newDay = true; saveGame();
}
function advCheck(rec) { if (advOpen() && adventure().ok(rec)) { game.adv++; game.advDay = dayKey(); advWon = adventure().title; saveGame(); } }
const prizeSrc = i => i.slot === 'pic' ? i.src : i.slot === 'tpl' ? tplSrc(byId[i.id]) : i.slot === 'bg' ? sceneSrc(i.id) : buddySrc({ ...game.buddy, [i.slot]: i.id });
function equip(i) {
  if (i.slot === 'pic') setProfile({ avatar: i.src }); else if (i.slot !== 'tpl') { game.buddy[i.slot] = i.id; saveGame(); }
}
/* ---------- monete e casse ---------- */
const keyOf = i => i.slot + ':' + i.id;
const coinHTML = n => `<span class="coin"><img src="${COIN}" alt="monete">${n}</span>`;
const PAY = { tpl: { Facile: 30, Medio: 45, Difficile: 60 }, lesson: { Facile: 40, Medio: 60, Difficile: 80 } }; // monete con il 100%
let payDay = null; // riepilogo da mostrare quando torni alle pagine
function earn(key, amount) { // ogni disegno paga una volta al giorno; se migliori, prendi la differenza
  if (game.paid.day !== dayKey()) game.paid = { day: dayKey(), got: {} };
  const had = game.paid.got[key] || 0, add = Math.max(0, Math.round(amount) - had);
  if (add) { game.paid.got[key] = had + add; game.coins += add; saveGame(); }
  return add;
}
function colored(d) { // quanta parte del foglio ha colore, senza contare le linee nere
  const N = 220, c = mk(N, N), x = c.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingQuality = 'high'; x.drawImage(d.paint, 0, 0, N, N);
  const p = x.getImageData(0, 0, N, N).data; let on = 0, tot = 0;
  for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) {
    if (d.lineA && d.lineA[((y + .5) * d.H / N | 0) * d.W + ((z + .5) * d.W / N | 0)] > 110) continue;
    tot++; if (p[(y * N + z) * 4 + 3] > 40) on++;
  }
  const v = on / Math.max(1, tot) * 100; return on ? clamp(Math.round(v > 97 ? 100 : v), 1, 100) : 0;
}
async function lessonVote(d) { // stesso voto della foto, ma sul disegno fatto nell'app
  const c = mk(1000, 1000), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1000, 1000); x.drawImage(d.paint, 50, 50, 900, 900);
  try { const r = await checkDrawing(c, lessonById[d.rec.lesson]); return r.ok ? r.total : 0; } catch (e) { console.error(e); return 0; }
}
async function stepVote(d) { const v = await lessonVote(d); if (doc === d && v) { d.vote = Math.max(d.vote || 0, v); $('#coNum').textContent = `Hai finito tutti i passi! Voto: ${v}%`; } }
async function payFor(d) {
  const r = d.rec, l = lessonById[r.lesson];
  if (l) {
    const v = Math.max(d.vote || 0, await lessonVote(d));
    if (v > (game.votes[l.id] || 0)) { game.votes[l.id] = v; saveGame(); }
    payDay = { pct: v, what: v ? 'Somiglianza con il modello' : 'Non riconosco ancora il disegno: segui i passi e riprova', add: v ? earn('l:' + l.id, v / 100 * PAY.lesson[l.level]) : 0 };
  } else {
    const p = colored(d); payDay = { pct: p, what: p ? 'Disegno colorato' : 'Non hai ancora messo colore', add: p ? earn(r.tpl ? 't:' + r.tpl : r.kind, p / 100 * PAY.tpl[byId[r.tpl]?.level || 'Facile']) : 0 };
  }
}
const chestLeft = () => ITEMS.filter(i => i.box && !unlocked(i));
function boxesHTML() {
  const left = chestLeft();
  return `<div class="panel"><div class="b-head"><h2>Casse</h2>${coinHTML(game.coins)}</div><p>${left.length ? `Dentro c’è sempre qualcosa che non hai. Te ne mancano ${left.length}.` : 'Hai trovato tutto quello che c’era nelle casse!'}</p><div class="boxes">${BOXES.map(b => `<div><img src="${boxSrc(b)}" alt=""><b>${b.name}</b><small>${Object.entries(b.odds).filter(o => o[1]).map(o => `${RARE[o[0]][0]} ${o[1]}%`).join('<br>')}</small><button class="btn" data-box="${b.id}"${left.length && game.coins >= b.cost ? '' : ' disabled'} aria-label="Apri ${b.name} per ${b.cost} monete">${coinHTML(b.cost)}</button></div>`).join('')}</div>
  <p class="b-how">Le monete si guadagnano disegnando: nelle lezioni conta il voto, nei disegni quanta parte hai colorato. Più è difficile, più monete.</p></div>`;
}
async function openBox(b) {
  const left = chestLeft(); if (!left.length || game.coins < b.cost || $('#dlg').open) return;
  const i = pickItem(b, left); game.coins -= b.cost; game.own.push(keyOf(i)); saveGame(); // prima salva, poi l'animazione
  const y = scrollY; render(); scrollTo(0, y);
  if (!calm()) setTimeout(() => { if ($('#dlg').open) party(); }, 1500);
  const again = chestLeft().length && game.coins >= b.cost;
  const a = await ask({ title: b.name, html: `<div class="open" style="--c:${RARE[i.box][1]}"><img class="o1" src="${boxSrc(b)}" alt=""><img class="o2" src="${boxSrc(b, true)}" alt=""><img class="o3" src="${prizeSrc(i)}" alt=""></div><div class="o4"><b style="background:${RARE[i.box][1]}">${RARE[i.box][0]}</b><strong>${KIND[i.slot]}: ${esc(i.name)}</strong></div>`, buttons: [['use', 'Usalo subito'], ...(again ? [['again', `Apri un’altra (${b.cost} monete)`, 'alt']] : []), ['', 'Chiudi', 'alt']] });
  if (a === 'use') { equip(i); bagTab = i.slot; render(); scrollTo(0, 0); }
  if (a === 'again') openBox(b);
}
let rewarding = false;
async function checkRewards() { // quando torni alle pagine: niente finestre mentre disegni
  if (rewarding || intro || doc || paper || !$('#photo').hidden || $('#dlg').open) return;
  rewarding = true;
  try {
    if (payDay) {
      const p = payDay; payDay = null;
      const a = await ask({ title: p.pct >= 80 ? 'Che capolavoro!' : p.pct ? 'Bel lavoro!' : 'Disegno salvato', html: `<div class="pay"><b class="p-n">${p.pct}%</b><i><u style="--w:${p.pct}%;--d:.1s;--c:${p.pct >= 80 ? '#22C08A' : p.pct >= 50 ? '#FFC928' : '#FF6FB5'}"></u></i><span>${p.what}</span>${p.add ? `<strong>+${coinHTML(p.add)}</strong>` : ''}</div>`, text: p.add ? `Ora hai ${game.coins} monete.` : p.pct ? 'Per oggi hai già preso le monete di questo disegno. Se migliori la percentuale ne prendi altre.' : '', buttons: [['', 'Continua'], ...(chestLeft().length && game.coins >= BOXES[0].cost ? [['box', 'Vai alle casse', 'alt']] : [])] });
      if (a === 'box') { page = 'bag'; }
      render(); if (a === 'box') $('.boxes').scrollIntoView({ block: 'center' });
    }
    const key = i => i.slot + ':' + i.id, fresh = [...PRIZES, ...ITEMS.filter(i => i.adv)].filter(i => unlocked(i) && !game.seen.includes(key(i)));
    if (newDay) { newDay = false; toast(`🔥 Streak: ${giorni(streakOf(game.days))}!`); }
    const won = advWon; advWon = '';
    if (won && !fresh.some(i => i.adv)) toast(`Avventura completata: ${won}`);
    game.seen.push(...fresh.map(key)); if (fresh.length) { saveGame(); party(); }
    if (fresh.length > 3) { await ask({ title: `Hai sbloccato ${fresh.length} premi!`, html: `<div class="prize many">${fresh.slice(0, 9).map(i => `<img src="${prizeSrc(i)}" alt="">`).join('')}</div>`, text: 'Hai già disegnato tanto: li trovi tutti nell’Inventario.', buttons: [['', 'Che bello!']] }); }
    else for (const i of fresh) {
      const a = await ask({ title: i.adv ? 'Avventura completata!' : `Streak di ${giorni(i.day)}!`, html: `<div class="prize"><img src="${prizeSrc(i)}" alt=""></div>`, text: `${KIND[i.slot]}: ${i.name}`, buttons: [['use', i.slot === 'tpl' ? 'Coloralo subito' : 'Usalo subito'], ['', 'Più tardi', 'alt']] });
      if (a === 'use') { if (i.slot === 'tpl') { rewarding = false; openTpl(byId[i.id]); return; } equip(i); }
    }
    if (fresh.length) render();
  } finally { rewarding = false; }
}
const later = () => setTimeout(checkRewards, 350);
function weekHTML() {
  const t = dayNum(dayKey()), s = new Set(game.days.map(dayNum));
  return Array.from({ length: 7 }, (_, i) => { const n = t - 6 + i, w = new Date(n * 864e5).getUTCDay(); return `<i class="${s.has(n) ? 'on' : ''}${n === t ? ' now' : ''}"><b>${s.has(n) ? '🔥' : ''}</b>${'DLMMGVS'[w]}</i>`; }).join('');
}
function todayHTML() {
  const n = streakOf(game.days), done = game.days.includes(dayKey()), next = PRIZES.find(i => !unlocked(i)), a = adventure(), open = advOpen();
  return `<div class="today"><button class="t-streak" data-go="bag"><div class="t-n"><span>🔥</span><b>${n}</b><div><strong>${n === 1 ? 'giorno di fila' : 'giorni di fila'}</strong><small>${done ? 'Oggi hai già disegnato, bravissimo!' : n ? 'Disegna oggi per non perderla' : 'Disegna oggi per accenderla'}</small></div></div><div class="week" aria-hidden="true">${weekHTML()}</div>${next ? `<small>Prossimo premio a ${giorni(next.day)}: ${esc(next.name)}</small>` : '<small>Hai vinto tutti i premi!</small>'}</button>
  <div class="t-adv" style="background-image:url('${sceneSrc(game.buddy.bg)}')"><img src="${buddySrc(game.buddy, open ? 'ok' : 'wow')}" alt=""><div><small>Avventura di oggi</small><h2>${a.title}</h2><p>${open ? `${esc(game.buddy.name)} ${a.text}` : `Missione compiuta! ${esc(game.buddy.name)} ti aspetta domani con una nuova avventura.`}</p>${open ? '<button class="btn" data-act="adv-go">Aiutalo</button>' : ''}</div></div></div>`;
}
function bagHTML() {
  const b = game.buddy, tabs = { ...SLOTS, pic: 'Foto profilo', tpl: 'Disegni' };
  const list = bagTab === 'pic' ? [{ slot: 'pic', id: 'io', name: 'Il mio personaggio' }, ...PICS] : bagTab === 'tpl' ? PRIZES.filter(i => i.slot === 'tpl') : ITEMS.filter(i => i.slot === bagTab);
  const on = i => i.slot === 'pic' ? profile.avatar === i.src : i.slot !== 'tpl' && b[i.slot] === i.id;
  return `<div class="row"><h1>Inventario</h1>${coinHTML(game.coins)}</div>
  <div class="bag"><div class="scene" style="background-image:url('${sceneSrc(b.bg)}')"><img src="${buddySrc(b)}" alt="Il tuo personaggio"><label><span>Nome</span><input id="bName" maxlength="14" autocomplete="off" value="${esc(b.name)}"></label></div>
  <div class="bag-r"><div class="chips">${Object.entries(tabs).map(([k, n]) => `<button data-bag="${k}" aria-pressed="${k === bagTab}" style="--c:var(--sun)">${n}</button>`).join('')}</div>
  <div class="items">${list.map(i => { const ok = unlocked(i); return `<button data-item="${i.slot}:${i.id}" class="${ok ? '' : 'lock'}" aria-pressed="${on(i)}"${ok ? '' : ' aria-label="' + esc(i.name) + ', bloccato: ' + howTo(i) + '"'}><img src="${i.id === 'io' ? picSrc() : prizeSrc(i)}" alt="" loading="lazy"><span>${esc(i.name)}</span>${ok ? '' : `<small>${howTo(i)}</small>`}</button>`; }).join('')}</div></div></div>
  ${boxesHTML()}
  <div class="panel"><h2>Premi della streak</h2><p>Il tuo record è ${giorni(game.best)}. I premi vinti restano tuoi anche se salti un giorno.</p><div class="road">${PRIZES.map(i => `<div class="${unlocked(i) ? 'on' : ''}"><img src="${prizeSrc(i)}" alt="" loading="lazy"><b>${unlocked(i) ? 'Vinto' : giorni(i.day)}</b><span>${esc(i.name)}</span></div>`).join('')}</div></div>
  <div class="panel"><h2>Avventure completate: ${game.adv}</h2><p>Ogni giorno ce n’è una nuova. Ogni avventura sblocca un pezzo per il tuo personaggio${game.adv < 19 ? `: il prossimo è “${esc(ITEMS.find(i => i.adv === game.adv + 1).name)}”` : ', e li hai già tutti'}.</p></div>
  <div class="panel"><h2>Mentre disegni</h2><div class="acts"><button class="tog" data-act="g-pen" aria-pressed="${game.pen}">Matita che segue il tratto</button><button class="tog" data-act="g-help" aria-pressed="${game.help}">${esc(b.name)} ti dà consigli</button></div></div>`;
}
const picSrc = () => svgSrc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="360" height="360"><svg viewBox="100 40 200 200" width="200" height="200" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke-linecap="round">${itemOf('bg', game.buddy.bg).svg}</g></svg><svg viewBox="0 -14 200 250" x="14" y="16" width="172" height="215">${buddySVG(game.buddy).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></svg>`);
function openTpl(t) {
  if (!unlocked(t)) { toast(`Si sblocca con una streak di ${giorni(t.day)}`); return; }
  openEditor(newRec({ title: t.name, tpl: t.id, kind: 'tpl', w: 1400, h: 1400 }));
}
/* l'aiutante sul tavolo da disegno e la matita che segue il tratto */
let tipT, tipN = Math.random() * 10 | 0;
function bubble(html, ms = 7000) { const b = $('#bubble'); b.innerHTML = html; b.hidden = false; clearTimeout(tipT); tipT = setTimeout(() => { b.hidden = true; }, ms); }
function drawHelper() {
  $('#helper').hidden = !game.help; $('#bubble').hidden = true; $('#sprite').hidden = true;
  $('#helper img').src = buddySrc(game.buddy); $('#sprite').src = buddySrc(game.buddy);
  if (game.help && doc.rec.status !== 'done' && advOpen() && adventure().ok(doc.rec)) bubble(`Questo disegno vale per “${adventure().title}”: finiscilo e mi salvi!`, 6000);
}
function tip() {
  tipN++;
  if (tipN % 3 === 0) { const c = COLORS[4 + Math.random() * (COLORS.length - 4) | 0]; bubble(`Che ne dici di questo colore? <button data-color="${c}" style="--c:${c}" aria-label="Usa il colore ${c}"></button>`); }
  else bubble(TIPS[tipN % TIPS.length]);
}
const SPRITE = ['pen', 'pencil', 'marker', 'rainbow', 'air'];
function sprite(e) {
  const s = $('#sprite'), on = game.pen && SPRITE.includes(prefs.tool) && (e.pointerType === 'mouse' || (st && st.id === e.pointerId));
  s.hidden = !on; if (on) { const p = pos(e); s.style.transform = `translate(${p.x - 42}px,${p.y - 101}px) rotate(34deg)`; }
}

/* ---------- editor ---------- */
const TOOLS = {
  pen: ['Penna', '<path d="M4 20l1.500-5L16 4.500l3.500 3.500L9 18.500z"/>', 24, 100],
  pencil: ['Matita', '<path d="M12 2l4 6v13H8V8z"/><path d="M8 9h8M10.500 4.500h3"/>', 26, 100],
  marker: ['Pennarello', '<path d="M9 3h6v5l2 3v10H7V11l2-3z"/><path d="M7 13h10"/>', 55, 60],
  air: ['Spray', '<rect x="8" y="9" width="8" height="12" rx="2"/><path d="M10 9V6h4v3M4 4h.01M4 8h.01M7 6h.01"/>', 65, 80],
  rainbow: ['Arcobaleno', '<path d="M3 18a9 9 0 0 1 18 0M7 18a5 5 0 0 1 10 0"/>', 45, 100],
  bucket: ['Secchiello', '<path d="M5 11l7-7 8 8-8 8z"/><path d="M5 11h14M21 16v4"/>', 0, 100],
  stamp: ['Timbri', '<path d="M12 3l2.600 5.800 6.400.700-4.800 4.300 1.400 6.200L12 16.800 6.400 20l1.400-6.200L3 9.500l6.400-.700z"/>', 60, 100],
  eraser: ['Gomma', '<path d="M4 15L14 5l6 6-9 9H8z"/><path d="M9 10l6 6"/>', 50, 100],
  picker: ['Contagocce', '<path d="M4 20l1-4 8-8 3 3-8 8z"/><path d="M13 5l6 6M16 8l3-3"/>', 0, 100]
};
const COLORS = ['#111111', '#6B6B78', '#B9BCC6', '#FFFFFF', '#7A3E1D', '#B8703A', '#E9B384', '#FFDCC0', '#B3122A', '#FF3B30', '#FF7A66', '#FF8A1F', '#FFB52E', '#FFD91F', '#FFF08A', '#C5E63A', '#5CCB3F', '#1E8E3E', '#0B5D3B', '#2BC9A8', '#8FEBE0', '#6CCBFF', '#1E90FF', '#1746C7', '#0E1F66', '#5A2DDB', '#9B5CFF', '#D3B2FF', '#C2189A', '#FF4FA3', '#FFB3D6'];
const STAMPS = ['⭐', '❤️', '🌸', '🦋', '🌈', '☀️', '☁️', '⚡', '🍀', '🎈', '👑', '💎', '🐾', '🐱', '🦄', '🐠', '🍓', '🍩', '🚀', '😎', '😂', '🔥', '❄️', '🎵'];
let doc = null, view = { x: 0, y: 0, s: 1 }, st = null, saving = Promise.resolve(), saveT, lastTool = 'pen';
const sizePx = () => { const v = (prefs.size[prefs.tool] ?? TOOLS[prefs.tool][2]) / 100; return 2 + v * v * 150 * (doc ? Math.max(doc.W, doc.H) / 1400 : 1); };
const opac = () => (prefs.op[prefs.tool] ?? TOOLS[prefs.tool][3]) / 100;

function drawTools() {
  $('#tools').innerHTML = Object.entries(TOOLS).map(([k, t]) => `<button data-tool="${k}" aria-pressed="${k === prefs.tool}"><svg viewBox="0 0 24 24">${t[1]}</svg>${t[0]}</button>`).join('');
  $('#palette').innerHTML = prefs.tool === 'stamp'
    ? STAMPS.map(s => `<button class="st" data-stamp="${s}" aria-label="Timbro ${s}" aria-pressed="${s === prefs.stamp}">${s}</button>`).join('')
    : `<label title="Scegli un colore qualsiasi"><input type="color" id="custom" aria-label="Colore personalizzato" value="${prefs.color}"></label>` + (COLORS.includes(prefs.color.toUpperCase()) ? '' : `<button data-color="${prefs.color}" style="--c:${prefs.color}" aria-label="Colore scelto" aria-pressed="true"></button>`) + COLORS.map(c => `<button data-color="${c}" style="--c:${c}" aria-label="Colore ${c}" aria-pressed="${c === prefs.color.toUpperCase()}"></button>`).join('');
  $('#size').value = prefs.size[prefs.tool] ?? TOOLS[prefs.tool][2];
  $('#opacity').value = prefs.op[prefs.tool] ?? TOOLS[prefs.tool][3];
  $('#tInside').setAttribute('aria-pressed', prefs.inside);
  $('#tPen').setAttribute('aria-pressed', prefs.penOnly);
}
/* allenamento passo per passo */
function drawCoach() {
  const l = lessonById[doc.rec.lesson], n = doc.rec.step | 0;
  $('#coach').hidden = !l;
  if (!l) return;
  const end = n >= l.steps.length;
  $('#coImg').src = lessonSVG(l, n);
  $('#coNum').textContent = end ? 'Hai finito tutti i passi!' : `Passo ${n + 1} di ${l.steps.length}`;
  $('#coText').textContent = end ? 'Bravissimo lavoro! Ora coloralo come vuoi e poi premi “Finito!”.' : l.steps[n][0];
  $('#coPrev').disabled = !n; $('#coPrev').style.opacity = n ? 1 : .4;
  $('#coNext').hidden = end;
  $('#coGuide').hidden = end; $('#coGuide').setAttribute('aria-pressed', prefs.guide !== false);
  doc.guide.hidden = end || prefs.guide === false;
  doc.guide.src = lessonSVG(l, n, { guide: true });
}
function goStep(k) {
  const l = lessonById[doc.rec.lesson]; if (!l) return;
  doc.rec.step = clamp((doc.rec.step | 0) + k, 0, l.steps.length); window.speechSynthesis?.cancel();
  if (drawings.includes(doc.rec)) { doc.dirty = true; save(); }
  drawCoach();
  if (k > 0 && doc.rec.step === l.steps.length) stepVote(doc);
}
// lezione su carta: solo i passaggi, senza strumenti
let paper = null, wake = null;
function drawPaper() {
  const { l, n } = paper, end = n >= l.steps.length;
  $('#ppTitle').textContent = l.name; $('#ppNum').textContent = end ? 'Finito!' : `Passo ${n + 1} di ${l.steps.length}`;
  $('#ppImg').src = lessonSVG(l, n); $('#ppBar').style.width = n / l.steps.length * 100 + '%';
  $('#ppText').textContent = end ? 'Bravissimo lavoro! Fai una foto al foglio: ti do un voto e ti dico dove migliorare. La foto resta sul tuo dispositivo.' : l.steps[n][0];
  $('#ppSkip').hidden = !end;
  $('#ppPrev').disabled = !n; $('#ppPrev').style.opacity = n ? 1 : .4;
  $('#ppNext').textContent = end ? 'Fai la foto' : n === l.steps.length - 1 ? 'Ho finito' : 'Avanti';
}
async function openPaper(l) {
  paper = { l, n: 0 }; $('#onpaper').hidden = false; document.body.style.overflow = 'hidden'; history.pushState({ ed: 1 }, ''); drawPaper();
  try { wake = await navigator.wakeLock.request('screen'); if (!paper) wake.release(); } catch {} // lo schermo resta acceso mentre disegni
}
function closePaper() { if (paper.done) { const y = scrollY; render(); scrollTo(0, y); } paper = null; later(); $('#vote').hidden = true; $('#voteBody').innerHTML = ''; window.speechSynthesis?.cancel(); wake?.release?.().catch(() => {}); wake = null; $('#onpaper').hidden = true; document.body.style.overflow = ''; }
/* ---------- voto con la foto ---------- */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
function lessonDone() { if (paper && !paper.done) { paper.done = true; markDay(); advCheck({ kind: 'lesson' }); } }
const cm = (dx, dy) => [Math.abs(dx) > 8 && (dx > 0 ? 'a destra' : 'a sinistra'), Math.abs(dy) > 8 && (dy > 0 ? 'in basso' : 'in alto')].filter(Boolean).join(' e ');
function voteNotes(r, l) { // [peso, passo, titolo, consiglio]
  const n = [];
  for (const s of r.steps) {
    const p = `Passo ${s.k + 1}`;
    if (s.kind === 'manca') n.push([3 - s.b, s.k, `${p}: non lo trovo`, 'Nella foto questa parte manca o è molto diversa dal modello. Riguarda il passo e riprovala.']);
    if (s.kind === 'spostato') { const d = Math.hypot(s.dx, s.dy); n.push([1.6 - s.a, s.k, `${p}: fuori posto`, `È ${d > 26 ? 'parecchio' : 'un po’'} troppo ${cm(s.dx, s.dy)}. Prima di ripassarlo, segna un puntino dove deve iniziare.`]); }
    if (s.kind === 'forma') n.push([1.5 - s.a, s.k, `${p}: forma da sistemare`, 'C’è, ma la linea non segue bene il modello. Rifalla piano, guardando dove curva.']);
  }
  const SH = { senza: [1.9, 'manca la sfumatura', 'Qui il foglio è ancora chiaro. Usa la matita inclinata e passa più volte, leggero.'], chiara: [1.2, 'sfumatura troppo chiara', 'L’ombra c’è ma si vede poco. Ripassa ancora, partendo dal punto più scuro.'], scura: [1.1, 'sfumatura troppo scura', 'Alleggerisci la mano e sfuma il bordo con un dito.'] };
  for (const k in SH) { const l = r.shades.filter(s => s.kind === k).map(s => s.k + 1); if (l.length) n.push([SH[k][0], l[0] - 1, `Pass${l.length > 1 ? 'i' : 'o'} ${l.join(', ')}: ${SH[k][1]}`, SH[k][2]]); }
  for (const s of r.shades) {
    if (s.kind === 'posto') n.push([1.3, null, 'Ombre nel posto sbagliato', 'Hai sfumato, ma non dove serve. Nel modello guarda da che parte arriva la luce: l’ombra va dal lato opposto.']);
    if (s.kind === 'sporco') n.push([.9, null, 'Grigio anche dove deve restare bianco', 'Lascia pulite le zone in luce: è il contrasto che dà volume.']);
  }
  if (Math.abs(r.aspect) > .13) n.push([1.25, null, r.aspect > 0 ? 'Un po’ troppo largo' : 'Un po’ troppo alto', 'Le proporzioni sono stirate. Se il disegno ti sembra giusto, scatta la foto più dritta dall’alto.']);
  if (r.extra > .16) n.push([1, null, 'Linee in più', 'Ci sono segni che nel modello non ci sono. Cancella le prove con la gomma.']);
  return n.sort((a, b) => b[0] - a[0]);
}
const voteWord = t => t >= 92 ? 'Spettacolare!' : t >= 80 ? 'Bravissimo lavoro!' : t >= 65 ? 'Molto bene!' : t >= 45 ? 'Ci sei quasi!' : 'Buon inizio, riprova!';
async function checkPhoto(file) {
  const job = paper; if (!job) return;
  const alive = () => paper === job && job.file === file;
  job.file = file; const v = $('#voteBody');
  let img; try { img = await blobImg(file); } catch { toast('Non riesco a leggere questa immagine'); return; }
  if (!alive()) return;
  $('#vote').hidden = false; $('#vote').scrollTop = 0; $('#voteTitle').textContent = job.l.name;
  v.innerHTML = `<div class="v-scan"><div class="v-pic"><img src="${img.src}" alt="La tua foto"><i></i></div><div class="v-who"><img src="${buddySrc(game.buddy)}" alt=""><b id="vMsg" aria-live="polite">Cerco le tue linee…</b></div></div>`;
  const say = ['Le confronto con il modello…', 'Guardo le proporzioni…', job.l.steps.some(s => s[1].includes('fill-opacity')) ? 'Controllo le sfumature…' : 'Controllo ogni passo…'];
  const tick = setInterval(() => { const m = $('#vMsg'); if (m && say.length) m.textContent = say.shift(); }, 750);
  let r; try { const t = wait(calm() ? 300 : 3000); await wait(60); r = await checkDrawing(img, job.l); await t; } catch (e) { console.error(e); r = { ok: false, why: 'errore' }; }
  clearInterval(tick); if (!alive()) return;
  if (!r.ok) {
    const [h, p] = { vuoto: ['Non vedo il disegno', 'Le linee sono troppo chiare oppure il foglio è vuoto. Ripassale un po’ e scatta con più luce.'], errore: ['Qualcosa è andato storto', 'Non sono riuscito ad analizzare la foto. Prova a rifarla.'] }[r.why];
    v.innerHTML = `<div class="v-top"><img class="v-buddy" src="${buddySrc(game.buddy, 'hmm')}" alt=""><h2>${h}</h2><p>${p}</p><div class="acts"><button class="btn" data-act="vote-photo">Rifai la foto</button><button class="btn alt" data-act="vote-skip">Salta</button></div></div>`;
    return;
  }
  lessonDone();
  const won = earn('l:' + job.l.id, r.total / 100 * PAY.lesson[job.l.level]);
  const old = game.votes[job.l.id] || 0; if (r.total > old) { game.votes[job.l.id] = r.total; saveGame(); }
  const notes = voteNotes(r, job.l), good = r.steps.filter(s => s.kind === 'ok' && !r.shades.some(x => x.k === s.k && x.kind !== 'ok')).map(s => s.k + 1);
  const col = r.total >= 80 ? '#22C08A' : r.total >= 55 ? '#FFC928' : '#FF6FB5', C = 2 * Math.PI * 86;
  v.innerHTML = `<div class="v-top">
    <div class="v-ring" style="--c:${col}"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="86"/><circle id="vArc" cx="100" cy="100" r="86" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><b><span id="vNum">0</span><small>%</small></b></div>
    <img class="v-buddy" src="${buddySrc(game.buddy, r.total >= 65 ? 'wow' : 'ok')}" alt="">
    <h2 id="vWord">${voteWord(r.total)}</h2><p>${r.total > old && old ? `Nuovo record! Prima era ${old}%.` : old > r.total ? `Il tuo record è ${old}%.` : 'È il tuo primo voto in questa lezione.'}</p>${won ? `<strong class="v-coin">+${coinHTML(won)}</strong>` : '<p>Le monete di oggi per questo voto le hai già prese.</p>'}</div>
    ${r.weak ? `<div class="panel v-weak"><p>Per ora somiglia poco al modello, ma si comincia così! Riprova partendo dal passo 1. Se invece hai fotografato un altro disegno, rifai la foto.</p></div>` : ''}<div class="panel v-bars">${r.parts.map((p, i) => `<div><span>${p.name}</span><b>${p.v}%</b><i><u style="--w:${p.v}%;--d:${.5 + i * .25}s;--c:${p.v >= 80 ? '#22C08A' : p.v >= 55 ? '#FFC928' : '#FF6FB5'}"></u></i></div>`).join('')}</div>
    <div class="panel v-map"><h2>Il tuo disegno sul modello</h2><div id="vMap"></div><p><span class="g"></span>qui combacia <span class="r"></span>qui da rivedere</p></div>
    <div class="panel"><h2>${notes.length ? 'Dove migliorare' : 'Niente da correggere'}</h2>${notes.length ? `<ul class="v-notes">${notes.slice(0, 6).map(n => `<li>${n[1] == null ? `<img src="${lessonSVG(job.l, job.l.steps.length)}" alt="">` : `<img src="${lessonSVG(job.l, n[1])}" alt="">`}<div><b>${n[2]}</b><p>${n[3]}</p>${n[1] == null ? '' : `<small>${esc(job.l.steps[n[1]][0])}</small>`}</div></li>`).join('')}</ul>` : '<p>Ogni parte è al suo posto. Prova una lezione più difficile!</p>'}
    <p class="v-good">${good.length ? `Ben fatto: pass${good.length > 1 ? 'i' : 'o'} ${good.join(', ')}.` : r.steps.length ? `La parte che ti è riuscita meglio è il passo ${r.steps.reduce((a, s) => s.a + s.e > a.a + a.e ? s : a).k + 1}: continua così!` : ''}</p><p>Il voto confronta linee, posizioni e ombre con il modello. È un aiuto per allenarti: se hai cambiato qualcosa apposta, va bene così!</p></div>
    <div class="acts v-end"><button class="btn" data-act="pp-close">Fine</button><button class="btn alt" data-act="vote-photo">Rifai la foto</button><button class="btn alt" data-act="vote-color">Coloralo nell’app</button></div>`;
  r.overlay.setAttribute('role', 'img'); r.overlay.setAttribute('aria-label', 'Il tuo disegno con sopra il modello'); $('#vMap').append(r.overlay);
  const arc = $('#vArc'), num = $('#vNum'), T = calm() ? 1 : 2200, t0 = performance.now();
  const step = () => {
    if (!num.isConnected) return;
    const k = Math.min(1, (performance.now() - t0) / T), e = 1 - (1 - k) ** 3;
    num.textContent = Math.round(r.total * e); arc.style.strokeDashoffset = C * (1 - r.total / 100 * e);
    if (k < 1) setTimeout(step, 16); else { $('.v-ring').classList.add('pop'); if (r.total >= 65) party(); }
  };
  step();
}
async function startLesson(l) {
  const a = await ask({ title: l.name, text: 'Dove vuoi disegnare?', buttons: [['app', 'Qui sull’app'], ['paper', 'Sul mio foglio'], ['', 'Annulla', 'alt']] });
  if (a === 'app') openEditor(newRec({ title: l.name, kind: 'lesson', lesson: l.id, step: 0, w: 1400, h: 1400 }));
  if (a === 'paper') openPaper(l);
}
function say() {
  if (!window.speechSynthesis) { toast('Questo browser non sa leggere ad alta voce'); return; }
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance($(paper ? '#ppText' : '#coText').textContent); u.lang = 'it-IT'; u.rate = .95; speechSynthesis.speak(u);
}
function drawTop() {
  $('#edTitle').textContent = doc.rec.title;
  $('#bUndo').disabled = !doc.undo.length; $('#bRedo').disabled = !doc.redo.length;
  $('#bDone').textContent = doc.rec.status === 'done' ? 'Continua' : 'Finito!';
}
const state = s => { $('#edState').textContent = s; };

const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('img')); i.src = src; });
async function blobImg(b) { const u = URL.createObjectURL(b); try { return await loadImg(u); } finally { setTimeout(() => URL.revokeObjectURL(u), 5000); } }

async function openEditor(rec, lineCanvas) {
  const { w: W, h: H } = rec;
  const c = n => { const e = mk(W, H); e.className = n; return e; };
  const d = { rec, W, H, paint: c('p'), live: c('v'), base: mk(W, H), lines: null, lineA: null, undo: [], redo: [], bytes: 0, dirty: false, region: null };
  d.pc = d.paint.getContext('2d', { willReadFrequently: true });
  d.bc = d.base.getContext('2d', { willReadFrequently: true });
  d.lc = d.live.getContext('2d');
  try {
    let src = lineCanvas;
    if (!src && rec.lines) src = await blobImg(rec.lines);
    if (!src && rec.tpl) src = await loadImg(tplSrc(byId[rec.tpl]));
    if (src) {
      d.lines = c('l');
      const x = d.lines.getContext('2d', { willReadFrequently: true });
      x.drawImage(src, 0, 0, W, H);
      const im = x.getImageData(0, 0, W, H), p = im.data;
      d.lineA = new Uint8Array(W * H);
      for (let i = 0, j = 0; j < d.lineA.length; i += 4, j++) {
        const a = p[i + 3] * (255 - (p[i] + p[i + 1] + p[i + 2]) / 3) / 255;
        d.lineA[j] = a; p[i] = p[i + 1] = p[i + 2] = 0; p[i + 3] = a;
      }
      x.putImageData(im, 0, 0);
    }
    if (rec.paint) d.pc.drawImage(await blobImg(rec.paint), 0, 0);
  } catch (e) { console.error(e); toast('Non riesco ad aprire questo disegno'); return; }
  doc = d; st = null; pts.clear(); pinch = null;
  const p = $('#paper'); p.style.width = W + 'px'; p.style.height = H + 'px';
  d.guide = new Image(); d.guide.alt = ''; d.guide.width = W; d.guide.height = H; d.guide.hidden = true;
  p.replaceChildren(d.guide, d.paint, d.live, ...(d.lines ? [d.lines] : []));
  $('#editor').hidden = false; $('#photo').hidden = true; document.body.style.overflow = 'hidden';
  $('#tInside').hidden = !d.lines;
  drawTools(); drawTop(); drawCoach(); state('Si salva da solo'); fit(); drawHelper();
  if (history.state?.ed !== 1) history.pushState({ ed: 1 }, '');
}
const newRec = o => ({ id: 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), status: 'progress', created: Date.now(), updated: Date.now(), tpl: null, kind: 'free', paint: null, lines: null, thumb: '', ...o });

function flat(d, max, type) {
  const k = Math.min(1, max / Math.max(d.W, d.H)), c = mk(Math.round(d.W * k), Math.round(d.H * k)), x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
  x.drawImage(d.paint, 0, 0, c.width, c.height);
  if (d.lines) x.drawImage(d.lines, 0, 0, c.width, c.height);
  return c;
}
function save() {
  clearTimeout(saveT);
  const d = doc;
  if (!d || !d.dirty) return saving;
  d.dirty = false;
  saving = saving.then(async () => {
    try {
      d.rec.paint = await toBlob(d.paint);
      d.rec.thumb = flat(d, 420).toDataURL('image/jpeg', .85);
      d.rec.updated = Date.now();
      await db('drawings', 'put', d.rec);
      if (!drawings.includes(d.rec)) { drawings = drawings.filter(x => x.id !== d.rec.id); drawings.push(d.rec); }
      if (doc === d) state(d.rec.lesson ? 'Salvato' : `Colorato ${colored(d)}%`);
    } catch (e) { console.error(e); d.dirty = true; if (doc === d) state('Non salvato'); toast('Salvataggio non riuscito: forse lo spazio è finito'); }
  });
  return saving;
}
function touched() { doc.dirty = true; markDay(); state('Salvo…'); clearTimeout(saveT); saveT = setTimeout(save, 900); drawTop(); }
async function closeEditor() {
  if (!doc) return;
  if (st) endStroke();
  const d = doc; await save();
  if (d.dirty && await ask({ title: 'Il disegno non è salvato', text: 'Se esci adesso perdi le ultime modifiche.', buttons: [['stay', 'Resta qui'], ['go', 'Esci lo stesso', 'bad']] }) !== 'go') { history.pushState({ ed: 1 }, ''); return; }
  window.speechSynthesis?.cancel(); doc = null; $('#editor').hidden = true; $('#paper').replaceChildren(); document.body.style.overflow = '';
  for (const c of [d.paint, d.live, d.base, d.lines]) if (c) c.width = c.height = 0;
  render(); later();
}
addEventListener('popstate', () => { if (paper) closePaper(); else if (!$('#photo').hidden) closePhoto(); else closeEditor(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (st) endStroke(); save(); } });
addEventListener('pagehide', () => save());

/* annulla / ripeti: si ricordano solo i rettangoli modificati */
function pushUndo(b, before) {
  const e = { x: b.x, y: b.y, before, after: doc.pc.getImageData(b.x, b.y, b.w, b.h) };
  doc.undo.push(e); doc.redo = [];
  let tot = 0;
  for (let i = doc.undo.length - 1; i >= 0; i--) { tot += doc.undo[i].before.data.length * 2; if (tot > 180e6 && i < doc.undo.length - 1) { doc.undo.splice(0, i + 1); break; } }
  touched();
}
function undo() { if (st) return; const e = doc.undo.pop(); if (e) { doc.pc.putImageData(e.before, e.x, e.y); doc.redo.push(e); touched(); } }
function redo() { if (st) return; const e = doc.redo.pop(); if (e) { doc.pc.putImageData(e.after, e.x, e.y); doc.undo.push(e); touched(); } }

/* zona chiusa dalle linee (e, per il secchiello, dal colore) */
function flood(sx, sy, useColor) {
  const { W, H, lineA } = doc, LIM = 110;
  sx = clamp(sx | 0, 0, W - 1); sy = clamp(sy | 0, 0, H - 1);
  if (lineA && lineA[sy * W + sx] > LIM) {
    let best = null;
    for (let r = 1; r < 16 && !best; r++) for (let a = 0; a < 16; a++) {
      const x = Math.round(sx + r * Math.cos(a * Math.PI / 8)), y = Math.round(sy + r * Math.sin(a * Math.PI / 8));
      if (x >= 0 && y >= 0 && x < W && y < H && lineA[y * W + x] <= LIM) { best = [x, y]; break; }
    }
    if (!best) return null;
    [sx, sy] = best;
  }
  const m = new Uint8Array(W * H), s0 = sy * W + sx;
  let px, r0, g0, b0;
  const on = (i, k) => 255 - (255 - px[i + k]) * px[i + 3] / 255;
  if (useColor) { px = doc.pc.getImageData(0, 0, W, H).data; r0 = on(s0 * 4, 0); g0 = on(s0 * 4, 1); b0 = on(s0 * 4, 2); }
  const ok = i => !m[i] && !(lineA && lineA[i] > LIM) && (!px || (Math.abs(on(i * 4, 0) - r0) < 42 && Math.abs(on(i * 4, 1) - g0) < 42 && Math.abs(on(i * 4, 2) - b0) < 42));
  const stack = [s0]; let x0 = W, y0 = H, x1 = 0, y1 = 0;
  while (stack.length) {
    let i = stack.pop(); if (!ok(i)) continue;
    const y = (i / W) | 0, row = y * W;
    while (i > row && ok(i - 1)) i--;
    if (i - row < x0) x0 = i - row; if (y < y0) y0 = y; if (y > y1) y1 = y;
    let up = false, dn = false;
    for (; i < row + W && ok(i); i++) {
      m[i] = 1;
      if (y > 0) { const o = ok(i - W); if (o && !up) stack.push(i - W); up = o; }
      if (y < H - 1) { const o = ok(i + W); if (o && !dn) stack.push(i + W); dn = o; }
    }
    if (i - 1 - row > x1) x1 = i - 1 - row;
  }
  // allarga sotto il bordo della linea per non lasciare aloni bianchi
  for (let k = 0; k < 5; k++) {
    x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(W - 1, x1 + 1); y1 = Math.min(H - 1, y1 + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (!m[i] && ((lineA && lineA[i] > 12) || (useColor && k < 2)) && ((x && m[i - 1]) || (x < W - 1 && m[i + 1]) || (y && m[i - W]) || (y < H - 1 && m[i + W]))) add.push(i);
    }
    for (const i of add) m[i] = 1;
  }
  return { m, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
function maskCanvas(f, rgb, a = 255) {
  const c = mk(f.w, f.h), x = c.getContext('2d'), im = x.createImageData(f.w, f.h), p = im.data;
  for (let y = 0; y < f.h; y++) for (let q = 0; q < f.w; q++) if (f.m[(y + f.y) * doc.W + q + f.x]) { const i = (y * f.w + q) * 4; p[i] = rgb[0]; p[i + 1] = rgb[1]; p[i + 2] = rgb[2]; p[i + 3] = a; }
  x.putImageData(im, 0, 0); return c;
}
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function bucket(p) {
  const f = flood(p.x, p.y, true); if (!f) return;
  const before = doc.pc.getImageData(f.x, f.y, f.w, f.h);
  doc.pc.drawImage(maskCanvas(f, hex(prefs.color), Math.round(255 * opac())), f.x, f.y);
  pushUndo(f, before);
}
function pick(p) {
  const x = clamp(p.x | 0, 0, doc.W - 1), y = clamp(p.y | 0, 0, doc.H - 1), d = doc.pc.getImageData(x, y, 1, 1).data;
  const c = doc.lineA && doc.lineA[y * doc.W + x] > 128 ? [17, 17, 17] : [0, 1, 2].map(k => Math.round(255 - (255 - d[k]) * d[3] / 255));
  prefs.color = '#' + c.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  prefs.tool = lastTool; savePrefs(); drawTools(); toast('Colore preso!');
}

/* tratti */
function softTip(color, r, grain) {
  const n = Math.max(4, Math.ceil(r * 2)), c = mk(n, n), x = c.getContext('2d'), [a, b, d] = hex(color);
  if (!grain) { const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); for (const [o, v] of [[0, .22], [.5, .1], [1, 0]]) g.addColorStop(o, `rgba(${a},${b},${d},${v})`); x.fillStyle = g; x.fillRect(0, 0, n, n); return c; }
  const im = x.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let q = 0; q < n; q++) { const e = 1 - Math.hypot(q + .5 - n / 2, y + .5 - n / 2) / (n / 2); if (e > 0) im.data.set([a, b, d, Math.min(1, e * 3) * (Math.random() < .55 ? 150 : 18)], (y * n + q) * 4); }
  x.putImageData(im, 0, 0); return c;
}
function startStroke(p) {
  const t = prefs.tool, size = sizePx();
  st = { t, size, color: prefs.color, op: t === 'air' ? Math.max(.2, opac()) : opac(), last: p, mid: p, hue: Math.random() * 360, left: 0, w: null, box: null, mask: null };
  doc.bc.globalCompositeOperation = 'copy'; doc.bc.drawImage(doc.paint, 0, 0);
  if (doc.lineA && prefs.inside && t !== 'eraser' && t !== 'stamp') {
    const i = clamp(p.y | 0, 0, doc.H - 1) * doc.W + clamp(p.x | 0, 0, doc.W - 1);
    if (!doc.region || !doc.region.m[i] || doc.lineA[i] > 110) { const f = flood(p.x, p.y, false); doc.region = f && Object.assign(f, { c: maskCanvas(f, [0, 0, 0]) }); }
    st.mask = doc.region;
  }
  if (t === 'pencil') st.tip = softTip(st.color, size * .5, true);
  if (t === 'air') st.tip = softTip(st.color, size, false);
  doc.live.style.opacity = t === 'eraser' ? 1 : st.op;
  extend(p, true);
}
function grow(b, x, y, r) { b.x0 = Math.min(b.x0, x - r); b.y0 = Math.min(b.y0, y - r); b.x1 = Math.max(b.x1, x + r); b.y1 = Math.max(b.y1, y + r); }
function clip(b) { const x = clamp(Math.floor(b.x0), 0, doc.W), y = clamp(Math.floor(b.y0), 0, doc.H); return { x, y, w: clamp(Math.ceil(b.x1), 0, doc.W) - x, h: clamp(Math.ceil(b.y1), 0, doc.H) - y }; }
function extend(p, first, finish) {
  const s = st, er = s.t === 'eraser', x = er ? doc.pc : doc.lc;
  const mid = first || finish ? p : { x: (s.last.x + p.x) / 2, y: (s.last.y + p.y) / 2 };
  const a = s.mid, c = s.last, len = Math.hypot(c.x - a.x, c.y - a.y) + Math.hypot(mid.x - c.x, mid.y - c.y);
  const tilt = p.pen ? Math.min(1, p.tilt / 60) : 0;
  let want = s.size;
  if (p.pen && (s.t === 'pen' || s.t === 'rainbow')) want *= .3 + 1.4 * p.pr;
  if (p.pen && s.t === 'eraser') want *= .5 + p.pr;
  if (s.t === 'pencil') want *= (p.pen ? .7 + .5 * p.pr : 1) * (1 + 3 * tilt * tilt);
  if (s.t === 'air') want *= p.pen ? 1.4 + 1.2 * p.pr : 2;
  s.w = s.w == null ? want : s.w + (want - s.w) * .35;
  const b = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }, R = s.w * (s.t === 'stamp' ? 1.6 : .75) + 3;
  for (const q of [a, c, mid]) grow(b, q.x, q.y, R);
  x.save();
  if (er) x.globalCompositeOperation = 'destination-out';
  if (er) x.globalAlpha = 1;
  if (['pen', 'marker', 'rainbow', 'eraser'].includes(s.t)) {
    if (s.t === 'rainbow') s.hue = (s.hue + len * .6) % 360;
    x.strokeStyle = x.fillStyle = s.t === 'rainbow' ? `hsl(${s.hue},95%,58%)` : s.color;
    x.lineWidth = s.w; x.lineCap = x.lineJoin = 'round';
    x.beginPath();
    if (len < .01) { x.arc(p.x, p.y, s.w / 2, 0, 7); x.fill(); } else { x.moveTo(a.x, a.y); x.quadraticCurveTo(c.x, c.y, mid.x, mid.y); x.stroke(); }
  } else {
    const gap = s.t === 'stamp' ? s.size * 2 + 10 : Math.max(1, s.w * (s.t === 'air' ? .08 : .16));
    let d = first ? 0 : gap - s.left;
    for (; d <= len; d += gap) {
      const t = len ? d / len : 0, u = 1 - t, X = u * u * a.x + 2 * u * t * c.x + t * t * mid.x, Y = u * u * a.y + 2 * u * t * c.y + t * t * mid.y;
      if (s.t === 'stamp') { const z = s.size * 1.6 + 16; x.font = `${z}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(prefs.stamp, X, Y); grow(b, X, Y, z); }
      else { x.globalAlpha = s.t === 'air' ? (p.pen ? .4 + .6 * p.pr : 1) : clamp((p.pen ? .15 + p.pr : .6) * (1 - .5 * tilt), .05, 1); x.translate(X, Y); if (s.t === 'pencil') x.rotate(Math.random() * 6.3); x.drawImage(s.tip, -s.w / 2, -s.w / 2, s.w, s.w); x.setTransform(1, 0, 0, 1, 0, 0); }
    }
    s.left = len - (d - gap);
  }
  x.restore();
  if (s.mask) { // tiene solo quello che è dentro la zona
    const k = clip(b);
    if (k.w > 0 && k.h > 0) { x.save(); x.beginPath(); x.rect(k.x, k.y, k.w, k.h); x.clip(); x.globalCompositeOperation = 'destination-in'; x.drawImage(s.mask.c, s.mask.x, s.mask.y); x.restore(); }
  }
  if (!s.box) s.box = b; else { s.box.x0 = Math.min(s.box.x0, b.x0); s.box.y0 = Math.min(s.box.y0, b.y0); s.box.x1 = Math.max(s.box.x1, b.x1); s.box.y1 = Math.max(s.box.y1, b.y1); }
  s.last = p; s.mid = mid;
}
function endStroke() {
  const s = st; if (!s) return;
  if (s.t !== 'stamp' && Math.hypot(s.last.x - s.mid.x, s.last.y - s.mid.y) > .5) extend(s.last, false, true);
  st = null;
  if (s.t !== 'eraser') { doc.pc.save(); doc.pc.globalAlpha = s.op; doc.pc.drawImage(doc.live, 0, 0); doc.pc.restore(); doc.lc.clearRect(0, 0, doc.W, doc.H); }
  const k = clip(s.box);
  if (k.w > 0 && k.h > 0) pushUndo(k, doc.bc.getImageData(k.x, k.y, k.w, k.h));
}
function cancelStroke() {
  if (!st) return;
  if (st.t === 'eraser') { doc.pc.save(); doc.pc.globalCompositeOperation = 'copy'; doc.pc.drawImage(doc.base, 0, 0); doc.pc.restore(); }
  doc.lc.clearRect(0, 0, doc.W, doc.H); st = null;
}

/* dita, mouse e Apple Pencil */
const stage = $('#stage'), pts = new Map(); let pinch = null, penSeen = 0;
const place = () => { $('#paper').style.transform = `translate(${view.x}px,${view.y}px) scale(${view.s})`; };
function fit() { if (!doc) return; const r = stage.getBoundingClientRect(), s = Math.min((r.width - 24) / doc.W, (r.height - 24) / doc.H); view = { s, x: (r.width - doc.W * s) / 2, y: (r.height - doc.H * s) / 2 }; place(); }
new ResizeObserver(fit).observe(stage);
const pos = e => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
function toDoc(e) {
  const p = pos(e), pen = e.pointerType === 'pen';
  return { x: (p.x - view.x) / view.s, y: (p.y - view.y) / view.s, pen, pr: pen ? e.pressure || .3 : .5, tilt: Math.max(0, Math.max(Math.abs(e.tiltX || 0), Math.abs(e.tiltY || 0)) - 25) };
}
function zoomAt(p, k) { const s = clamp(view.s * k, .05, 12); k = s / view.s; view.x = p.x - (p.x - view.x) * k; view.y = p.y - (p.y - view.y) * k; view.s = s; place(); }
function startPinch() { const [a, b] = [...pts.values()]; pinch = { d: b ? Math.hypot(a.x - b.x, a.y - b.y) : 0, x: b ? (a.x + b.x) / 2 : a.x, y: b ? (a.y + b.y) / 2 : a.y, t: pinch?.t ?? Date.now(), moved: pinch?.moved ?? 0, two: pinch?.two || !!b }; }
stage.addEventListener('pointerdown', e => {
  if (!doc || e.button > 0) return;
  e.preventDefault(); try { stage.setPointerCapture(e.pointerId); } catch {}
  if (e.pointerType === 'pen') {
    if (!penSeen && !prefs.penOnly && !prefs.penAsked) { prefs.penOnly = prefs.penAsked = true; savePrefs(); drawTools(); toast('Apple Pencil attiva: le dita spostano il foglio'); }
    penSeen = Date.now(); pts.clear(); pinch = null; if (st) cancelStroke();
  } else if (e.pointerType === 'touch') {
    if (st && st.pen) return; // palmo appoggiato
    pts.set(e.pointerId, pos(e));
    if (pts.size === 2) { cancelStroke(); startPinch(); return; }
    if (pts.size > 2) return;
    if (prefs.penOnly) { startPinch(); return; }
  }
  const p = toDoc(e), t = prefs.tool;
  if (t === 'bucket' || t === 'picker') {
    if (p.x < 0 || p.y < 0 || p.x >= doc.W || p.y >= doc.H) return;
    st = { tap: true, p, id: e.pointerId, pen: p.pen, t }; return; // agisce al rilascio, così il pizzico non colora
  }
  startStroke(p); st.id = e.pointerId; st.pen = p.pen; sprite(e); $('#bubble').hidden = true;
});
stage.addEventListener('pointermove', e => {
  if (!doc) return;
  const c = $('#cursor');
  if (e.pointerType === 'touch' || ['bucket', 'picker'].includes(prefs.tool)) c.hidden = true;
  else { const p = pos(e), r = Math.max(6, sizePx() * view.s * (prefs.tool === 'air' ? 2 : 1)); c.hidden = false; c.style.width = c.style.height = r + 'px'; c.style.transform = `translate(${p.x - r / 2}px,${p.y - r / 2}px)`; }
  sprite(e);
  if (pts.has(e.pointerId)) pts.set(e.pointerId, pos(e));
  if (pinch && pts.has(e.pointerId)) {
    const o = pinch; startPinch();
    pinch.moved = o.moved + Math.hypot(pinch.x - o.x, pinch.y - o.y) + Math.abs(pinch.d - o.d);
    view.x += pinch.x - o.x; view.y += pinch.y - o.y;
    if (o.d && pinch.d) zoomAt(pinch, pinch.d / o.d); else place();
    return;
  }
  if (!st || st.id !== e.pointerId || st.tap) return;
  let l = e.getCoalescedEvents?.() || []; if (!l.length) l = [e];
  for (const q of l) { const p = toDoc(q); if (Math.hypot(p.x - st.last.x, p.y - st.last.y) > .4) extend(p); }
});
function up(e) {
  if (!doc) return;
  if (e.pointerType !== 'mouse') $('#sprite').hidden = true;
  pts.delete(e.pointerId);
  if (pinch) {
    if (pts.size) { const was = pinch; startPinch(); pinch.two = was.two; return; }
    const o = pinch; pinch = null;
    if (o.two && o.moved < 14 && Date.now() - o.t < 320) undo(); // tocco con due dita
    return;
  }
  if (!st || st.id !== e.pointerId) return;
  if (e.type === 'pointercancel') { if (st.tap) st = null; else cancelStroke(); return; }
  if (st.tap) { const s = st; st = null; s.t === 'bucket' ? bucket(s.p) : pick(s.p); return; }
  endStroke();
}
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
stage.addEventListener('pointerleave', () => { $('#cursor').hidden = $('#sprite').hidden = true; });
stage.addEventListener('wheel', e => { e.preventDefault(); zoomAt(pos(e), Math.exp(-e.deltaY * .0018)); }, { passive: false });
for (const ev of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu', 'dblclick']) stage.addEventListener(ev, e => e.preventDefault(), { passive: false });
addEventListener('keydown', e => {
  if (!doc || $('#dlg').open || !(e.ctrlKey || e.metaKey)) return;
  if (e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); } else if (e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
});

/* condividi */
async function share(blob, name) {
  const f = new File([blob], name, { type: blob.type });
  if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
}
const fname = t => (t.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'disegno') + '.png';
async function recBlob(rec) {
  const d = { W: rec.w, H: rec.h, paint: mk(rec.w, rec.h), lines: null };
  if (rec.paint) d.paint.getContext('2d').drawImage(await blobImg(rec.paint), 0, 0);
  const l = rec.lines ? await blobImg(rec.lines) : rec.tpl ? await loadImg(tplSrc(byId[rec.tpl])) : null;
  if (l) { d.lines = mk(rec.w, rec.h); const x = d.lines.getContext('2d'); x.drawImage(l, 0, 0, rec.w, rec.h); if (rec.tpl) { const c = mk(rec.w, rec.h), y = c.getContext('2d'); y.fillStyle = '#fff'; y.fillRect(0, 0, rec.w, rec.h); y.drawImage(d.paint, 0, 0); y.globalCompositeOperation = 'multiply'; y.drawImage(d.lines, 0, 0); return toBlob(c); } }
  return toBlob(flat(d, 4000));
}

/* ---------- foto → disegno ---------- */
let ph = null, phT;
function blur(src, w, h, r) {
  r = Math.round(r); if (r < 1) return src;
  let a = src;
  for (let pass = 0; pass < 2; pass++) {
    const b = new Float32Array(w * h), n = 2 * r + 1;
    for (let y = 0; y < h; y++) { const o = y * w; let s = 0; for (let k = -r; k <= r; k++) s += a[o + clamp(k, 0, w - 1)]; for (let x = 0; x < w; x++) { b[o + x] = s / n; s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } }
    const c = new Float32Array(w * h);
    for (let x = 0; x < w; x++) { let s = 0; for (let k = -r; k <= r; k++) s += b[clamp(k, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { c[y * w + x] = s / n; s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; } }
    a = c;
  }
  return a;
}
function sketch(img, max, style, detail, strength) {
  const iw = img.naturalWidth, ih = img.naturalHeight, z = Math.min(max / Math.max(iw, ih), 3), w = Math.max(1, Math.round(iw * z)), h = Math.max(1, Math.round(ih * z)), N = w * h, k = Math.max(w, h) / 1000;
  const c = mk(w, h), x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, w, h);
  const im = x.getImageData(0, 0, w, h), p = im.data, g = new Float32Array(N), hist = new Uint32Array(256);
  for (let i = 0; i < N; i++) { const v = p[i * 4] * .3 + p[i * 4 + 1] * .59 + p[i * 4 + 2] * .11; g[i] = v; hist[v | 0]++; }
  let lo = 0, hi = 255, s = 0; for (; lo < 255 && (s += hist[lo]) < N * .01; lo++); s = 0; for (; hi > lo + 1 && (s += hist[hi]) < N * .01; hi--);
  for (let i = 0; i < N; i++) g[i] = clamp((g[i] - lo) / Math.max(30, hi - lo), 0, 1);
  const A = new Uint8Array(N);
  if (style === 'outline') {
    const r = k * (4 - 3 * detail), a = blur(g, w, h, Math.max(1, r)), b = blur(g, w, h, Math.max(2, r * 2 + 2 * k)), t = .05 - .035 * detail, gain = 10 + 30 * strength;
    for (let i = 0; i < N; i++) A[i] = 255 * clamp((1 - (a[i] + .08) / (b[i] + .08) - t) * gain, 0, 1);
    // toglie i puntini isolati
    const min = 90 * k * k * (1.6 - detail), seen = new Uint8Array(N);
    for (let i = 0; i < N; i++) if (A[i] > 40 && !seen[i]) {
      const q = [i]; seen[i] = 1;
      for (let j = 0; j < q.length; j++) { const e = q[j], X = e % w; for (const n of [X ? e - 1 : -1, X < w - 1 ? e + 1 : -1, e - w, e + w]) if (n >= 0 && n < N && !seen[n] && A[n] > 40) { seen[n] = 1; q.push(n); } }
      if (q.length < min) for (const e of q) A[e] = 0;
    } else if (A[i] <= 40) A[i] = 0;
  } else {
    const a = blur(g, w, h, .7 * k), b = blur(g, w, h, k * (18 - 12 * detail));
    for (let i = 0; i < N; i++) A[i] = 255 * clamp((1 - (a[i] + .05) / (b[i] + .05) - .02) * (1.6 + 4 * strength) + Math.max(0, .45 - a[i]) * .9 * strength, 0, 1);
  }
  for (let i = 0; i < N; i++) { p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = 0; p[i * 4 + 3] = A[i]; }
  x.putImageData(im, 0, 0); return c;
}
function phOpts() { return [ph.style, $('#phDetail').value / 100, $('#phStrength').value / 100]; }
function phDraw() {
  if (!ph) return;
  document.querySelectorAll('#phStyle button').forEach(b => b.setAttribute('aria-pressed', b.dataset.ph === ph.style));
  const s = sketch(ph.img, 900, ...phOpts()), c = $('#phCanvas'); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0);
}
async function openPhoto(file) {
  try { ph = { img: await blobImg(file), style: 'outline' }; } catch { toast('Non riesco a leggere questa immagine'); return; }
  if (paper) closePaper(); else history.pushState({ ed: 1 }, '');
  $('#photo').hidden = false; document.body.style.overflow = 'hidden'; phDraw();
}
function closePhoto() { ph = null; $('#photo').hidden = true; document.body.style.overflow = ''; later(); }
async function photoOk() {
  if (!ph || ph.busy) return; ph.busy = true;
  const c = sketch(ph.img, 1500, ...phOpts()), lines = await toBlob(c);
  ph = null;
  await openEditor(newRec({ title: 'La mia foto', kind: 'photo', w: c.width, h: c.height, lines }), c);
  if (doc) { doc.dirty = true; save(); }
}

/* ---------- azioni ---------- */
function party() {
  const e = ['🎉', '⭐', '🌈', '🎨', '💖', '✨'];
  for (let i = 0; i < 28; i++) { const s = document.createElement('div'); s.className = 'conf'; s.textContent = e[i % 6]; s.style.left = Math.random() * 100 + 'vw'; s.style.animationDelay = Math.random() * .7 + 's'; document.body.append(s); setTimeout(() => s.remove(), 3400); }
}
async function finish() {
  if (doc.rec.status === 'done') { doc.rec.status = 'progress'; doc.dirty = true; await save(); drawTop(); toast('Di nuovo in corso: continua pure!'); return; }
  const d = doc; if (d.paying) return; d.paying = true;
  if (d.undo.length || drawings.includes(d.rec)) await payFor(d);
  if (doc !== d) return;
  doc.rec.status = 'done'; doc.dirty = true; mineTab = 'done'; page = 'mine';
  if (doc.undo.length || drawings.includes(doc.rec)) { markDay(); advCheck(doc.rec); }
  party(); history.back();
}
async function rename(rec) {
  const t = await ask({ title: 'Come si chiama?', input: rec.title, buttons: [['ok', 'Salva'], ['', 'Annulla', 'alt']] });
  if (!t) return; rec.title = t;
  if (doc) { drawTop(); if (drawings.includes(rec)) { doc.dirty = true; save(); } } else { await db('drawings', 'put', rec); render(); }
}
async function moreMenu(rec) {
  const a = await ask({ title: rec.title, buttons: [['share', 'Salva o condividi immagine'], ['avatar', 'Usa come foto profilo', 'alt'], ['rename', 'Cambia nome', 'alt'], ['dup', 'Fai una copia', 'alt'], ['del', 'Elimina', 'bad'], ['', 'Chiudi', 'alt']] });
  if (a === 'share') share(await recBlob(rec), fname(rec.title));
  if (a === 'avatar') { await setProfile({ avatar: await square(await loadImg(rec.thumb)) }); toast('Foto profilo cambiata'); render(); }
  if (a === 'rename') rename(rec);
  if (a === 'dup') { const n = { ...rec, ...(({ id, created, updated }) => ({ id, created, updated }))(newRec({})), title: rec.title.slice(0, 32) + ' (copia)', status: 'progress' }; await db('drawings', 'put', n); drawings.push(n); toast('Copia creata'); render(); }
  if (a === 'del' && await ask({ title: `Eliminare “${rec.title}”?`, text: 'Non si può recuperare.', buttons: [['', 'No, tienilo', 'alt'], ['yes', 'Elimina', 'bad']] }) === 'yes') { await db('drawings', 'delete', rec.id); drawings = drawings.filter(d => d !== rec); render(); }
}
async function edMenu() {
  const a = await ask({ title: 'Altre opzioni', buttons: [['share', 'Salva o condividi immagine'], ['clear', 'Cancella tutti i colori', 'alt'], ['rename', 'Cambia nome', 'alt'], ['', 'Chiudi', 'alt']] });
  if (a === 'share') share(await toBlob(flat(doc, 4000)), fname(doc.rec.title));
  if (a === 'rename') rename(doc.rec);
  if (a === 'clear') { const b = { x: 0, y: 0, w: doc.W, h: doc.H }, before = doc.pc.getImageData(0, 0, doc.W, doc.H); doc.pc.clearRect(0, 0, doc.W, doc.H); pushUndo(b, before); toast('Cancellato. Puoi tornare indietro con Annulla'); }
}
async function square(img) { const s = Math.min(img.naturalWidth, img.naturalHeight), c = mk(360, 360), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 360, 360); x.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, 360, 360); return c.toDataURL('image/jpeg', .88); }
const b64 = b => b ? new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); }) : null;
async function backup() {
  toast('Preparo la copia…');
  const l = []; for (const d of drawings) l.push({ ...d, paint: await b64(d.paint), lines: await b64(d.lines) });
  share(new Blob([JSON.stringify({ app: 'scarabo', v: 1, profile, game, drawings: l })], { type: 'application/json' }), 'scarabo-copia.json');
}
async function restore(file) {
  try {
    const j = JSON.parse(await file.text()); if (j.app !== 'scarabo' || !Array.isArray(j.drawings)) throw 0;
    const img = s => typeof s === 'string' && s.startsWith('data:image/'), blob = async s => img(s) ? (await fetch(s)).blob() : null;
    let n = 0;
    for (const d of j.drawings) {
      if (!d.id || !img(d.thumb) || !(d.w > 0 && d.w <= 4000 && d.h > 0 && d.h <= 4000) || (d.tpl && !byId[d.tpl])) continue;
      const r = newRec({ id: String(d.id), title: String(d.title).slice(0, 40), tpl: d.tpl || null, kind: String(d.kind), w: d.w | 0, h: d.h | 0, status: d.status === 'done' ? 'done' : 'progress', created: +d.created || Date.now(), updated: +d.updated || Date.now(), lesson: lessonById[d.lesson] ? d.lesson : undefined, step: d.step | 0, thumb: d.thumb, paint: await blob(d.paint), lines: await blob(d.lines) });
      const old = drawings.find(o => o.id === r.id); if (old && old.updated >= r.updated) continue;
      await db('drawings', 'put', r); drawings = drawings.filter(o => o.id !== r.id); drawings.push(r); n++;
    }
    const q = j.profile; if (q && !profile.name) await setProfile({ name: String(q.name || '').slice(0, 24), motto: String(q.motto || '').slice(0, 60), avatar: img(q.avatar) || EMOJI.includes(q.avatar) ? q.avatar : '🦊', theme: THEMES.includes(q.theme) ? q.theme : THEMES[0] });
    const g = j.game;
    if (g && Array.isArray(g.days)) {
      game.days = [...new Set([...game.days, ...g.days.filter(d => /^\d{4}-\d\d-\d\d$/.test(d))])]; game.best = Math.max(game.best, longest(game.days)); game.adv = Math.max(game.adv, clamp(g.adv | 0, 0, 9999));
      for (const k in g.votes || {}) if (lessonById[k]) game.votes[k] = Math.max(game.votes[k] || 0, clamp(g.votes[k] | 0, 0, 100));
      if (Array.isArray(g.own)) game.own = [...new Set([...game.own, ...g.own.filter(k => ITEMS.some(i => i.box && keyOf(i) === k))])]; game.coins = Math.max(game.coins, clamp(g.coins | 0, 0, 1e6));
      if (Array.isArray(g.seen)) game.seen = [...new Set([...game.seen, ...g.seen.map(String)])];
      if (g.buddy) { for (const k in SLOTS) { const i = itemOf(k, g.buddy[k]); if (unlocked(i)) game.buddy[k] = i.id; } game.buddy.name = String(g.buddy.name || 'Matì').slice(0, 14); }
      await saveGame(); later();
    }
    toast(`Disegni ripristinati: ${n}`); render();
  } catch { toast('Questo file non è una copia di Scarabò'); }
}
const openFile = id => { const f = $(id); f.value = ''; f.click(); };
const ACT = {
  blank() { const r = innerWidth / innerHeight > 1 ? [1500, 1100] : [1100, 1500]; openEditor(newRec({ title: 'Disegno libero', w: r[0], h: r[1] })); },
  photo: () => openFile('#filePhoto'), avatar: () => openFile('#fileAvatar'), restore: () => openFile('#fileBackup'), backup,
  'avatar-draw'() { page = 'mine'; mineTab = sorted('done').length ? 'done' : 'progress'; render(); scrollTo(0, 0); toast('Tocca ••• su un disegno e scegli “Usa come foto profilo”'); },
  close: () => history.back(), 'ph-close': () => history.back(), 'ph-ok': photoOk, undo, redo, fit, finish, menu: edMenu, rename: () => rename(doc.rec),
  'pp-close': () => history.back(), 'pp-say': say,
  'pp-prev'() { window.speechSynthesis?.cancel(); if (paper.n) { paper.n--; drawPaper(); } },
  'pp-next'() { window.speechSynthesis?.cancel(); if (paper.n < paper.l.steps.length) { paper.n++; drawPaper(); } else openFile('#fileCheck'); },
  'pp-skip'() { lessonDone(); toast('Lezione completata, bravo!'); history.back(); },
  'vote-photo': () => openFile('#fileCheck'), 'vote-skip': () => ACT['pp-skip'](), 'vote-color': () => openPhoto(paper.file),
  intro: openIntro, helper: tip, purse() { page = 'bag'; render(); $('.boxes').scrollIntoView({ block: 'center' }); }, 'bag-pics'() { page = 'bag'; bagTab = 'pic'; render(); scrollTo(0, 0); },
  'g-pen'() { game.pen = !game.pen; saveGame(); const y = scrollY; render(); scrollTo(0, y); }, 'g-help'() { game.help = !game.help; saveGame(); const y = scrollY; render(); scrollTo(0, y); },
  'adv-go'() { const t = adventure().to; if (t.act) return ACT[t.act](); if (t.go) { page = t.go; render(); scrollTo(0, 0); return; } cat = t.cat; query = ''; lvl = ''; render(); $('#q').scrollIntoView({ block: 'start' }); },
  'co-prev': () => goStep(-1), 'co-next': () => goStep(1), 'co-say': say,
  'co-guide'() { prefs.guide = prefs.guide === false; savePrefs(); drawCoach(); toast(prefs.guide ? 'Segui le linee tratteggiate' : 'Aiuto nascosto: prova da solo!'); },
  inside() { prefs.inside = !prefs.inside; savePrefs(); drawTools(); toast(prefs.inside ? 'Il colore resta nei bordi' : 'Colori ovunque'); },
  penonly() { prefs.penOnly = !prefs.penOnly; prefs.penAsked = true; savePrefs(); drawTools(); toast(prefs.penOnly ? 'Disegna la Pencil, le dita spostano il foglio' : 'Puoi disegnare anche con le dita'); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.closest('dialog')) return;
  const d = b.dataset;
  if (d.go) { page = d.go; render(); scrollTo(0, 0); }
  else if (d.act) ACT[d.act]();
  else if (d.tpl) openTpl(byId[d.tpl]);
  else if (d.bag) { bagTab = d.bag; const y = scrollY, x = b.parentNode.scrollLeft; render(); scrollTo(0, y); $('.bag .chips').scrollLeft = x; }
  else if (d.item) {
    const [slot, id] = d.item.split(':'), i = id === 'io' ? { slot, id, src: picSrc() } : slot === 'pic' ? PICS.find(p => p.id === id) : slot === 'tpl' ? { slot, id, day: byId[id].day } : itemOf(slot, id);
    if (!unlocked(i)) { if (i.box) { toast('Si trova nelle casse'); $('.boxes').scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); return; } toast(i.day ? `Si sblocca con una streak di ${giorni(i.day)}` : `Si sblocca con ${i.adv === 1 ? 'la prima avventura' : i.adv + ' avventure'}`); return; }
    if (slot === 'tpl') { openTpl(byId[id]); return; }
    equip(i); if (slot === 'pic') toast('Foto profilo cambiata');
    const y = scrollY, x = $('.bag .chips').scrollLeft; render(); scrollTo(0, y); $('.bag .chips').scrollLeft = x;
  }
  else if (d.box) openBox(BOXES.find(x => x.id === d.box));
  else if (d.lesson) startLesson(lessonById[d.lesson]);
  else if ('lvl' in d) { lvl = d.lvl; document.querySelectorAll('.lvl button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#grid').innerHTML = gridHTML(); }
  else if (d.open) openEditor(drawings.find(x => x.id === d.open));
  else if (d.more) moreMenu(drawings.find(x => x.id === d.more));
  else if (d.cat) { cat = d.cat; query = ''; $('#q').value = ''; document.querySelectorAll('[data-cat]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#grid').innerHTML = gridHTML(); }
  else if (d.mine) { mineTab = d.mine; render(); }
  else if (d.emo) { setProfile({ avatar: d.emo }); render(); scrollTo(0, 0); }
  else if (d.theme) { const y = scrollY; setProfile({ theme: d.theme }); render(); scrollTo(0, y); }
  else if (d.tool) { if (d.tool === 'picker' && prefs.tool !== 'picker') lastTool = ['bucket', 'pen', 'pencil', 'marker', 'air'].includes(prefs.tool) ? prefs.tool : 'pen'; prefs.tool = d.tool; savePrefs(); drawTools(); }
  else if (d.color) { $('#bubble').hidden = true; prefs.color = d.color; if (['eraser', 'rainbow', 'picker'].includes(prefs.tool)) prefs.tool = 'pen'; savePrefs(); const l = $('#palette').scrollLeft; drawTools(); $('#palette').scrollLeft = l; }
  else if (d.stamp) { prefs.stamp = d.stamp; savePrefs(); const l = $('#palette').scrollLeft; drawTools(); $('#palette').scrollLeft = l; }
  else if (d.ph) { ph.style = d.ph; phDraw(); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { query = t.value; $('#grid').innerHTML = gridHTML(); }
  else if (t.id === 'size') { prefs.size[prefs.tool] = +t.value; savePrefs(); }
  else if (t.id === 'opacity') { prefs.op[prefs.tool] = +t.value; savePrefs(); }
  else if (t.id === 'custom') { prefs.color = t.value; savePrefs(); }
  else if (t.id === 'phDetail' || t.id === 'phStrength') { clearTimeout(phT); phT = setTimeout(phDraw, 90); }
  else if (t.id === 'pName') setProfile({ name: t.value.trim() });
  else if (t.id === 'bName') { game.buddy.name = t.value.trim() || 'Matì'; saveGame(); }
  else if (t.id === 'pMotto') setProfile({ motto: t.value.trim() });
});
document.addEventListener('change', async e => {
  const t = e.target, f = t.files?.[0];
  if (t.id === 'custom') drawTools();
  if (!f) return;
  if (t.id === 'filePhoto') openPhoto(f);
  if (t.id === 'fileCheck') checkPhoto(f);
  if (t.id === 'fileBackup') restore(f);
  if (t.id === 'fileAvatar') { try { await setProfile({ avatar: await square(await blobImg(f)) }); render(); toast('Foto profilo cambiata'); } catch { toast('Non riesco a leggere questa immagine'); } }
});

(async () => {
  if (history.state?.ed) history.replaceState(null, '');
  try { profile = { ...profile, ...(await db('meta', 'get', 'profile')) }; drawings = await db('drawings', 'getAll');
    const g = await db('meta', 'get', 'gioco');
    if (g) game = { ...game, ...g, buddy: { ...game.buddy, ...g.buddy } };
    else { game.days = [...new Set(drawings.flatMap(d => [dayKey(d.created), dayKey(d.updated)]))]; game.best = longest(game.days); if (game.best) saveGame(); } // conta anche i giorni già disegnati
  }
  catch (e) { console.error(e); toast('Questo browser non permette di salvare i disegni'); }
  render();
  if (!game.intro && !profile.name && !drawings.length) openIntro(); else later(); // solo la prima volta
  navigator.storage?.persist?.();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();

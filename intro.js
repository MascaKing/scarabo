/* Introduzione del primo ingresso: animazione, tutorial, poi nome, bio e matita.
   Usa le funzioni di game.js e app.js, ma solo quando parte. */
let intro = null; // { n: passo, name, motto, buddy, slot }

const TOUR = [
  ['Colora più di 200 disegni', 'Scegli un disegno e coloralo con il dito o con l’Apple Pencil. Ci sono penne, spray, secchiello e timbri. Quando hai finito premi “Finito!”.', '#FFC928',
    () => `<div class="i-color"><img src="${tplSrc(TEMPLATES[0])}" alt=""><i></i><img class="i-pen" src="${buddySrc(intro.buddy)}" alt=""></div>`],
  ['Le tue foto diventano disegni', 'Tocca “Da una foto”: l’app la trasforma in un disegno in bianco e nero da colorare. Oppure parti da un foglio bianco.', '#FF6FB5',
    () => `<div class="i-photo"><div><img src="${tplSrc(TEMPLATES[3])}" alt=""><i></i></div><b>→</b><div><img src="${tplSrc(TEMPLATES[3])}" alt=""></div></div>`],
  ['Allenati passo per passo', 'Scegli se seguire la lezione nell’app o sul tuo foglio. Sul foglio, alla fine puoi fare una foto: ti do un voto e ti dico dove migliorare.', '#7ED6C1',
    () => { const l = lessonById.gatto, t = l.steps.length; return `<div class="i-steps">${[1, Math.ceil(t / 3), Math.ceil(t * 2 / 3), t].map((k, i) => `<img src="${lessonSVG(l, k)}" alt="" style="--d:${.3 + i * .45}s">`).join('')}<b>95%</b></div>`; }],
  ['Guadagna monete e apri le casse', 'Più il voto è alto, o più parte del disegno colori, più monete prendi. Con le monete apri le casse e trovi accessori per la tua matita.', '#B58CFF',
    () => `<div class="i-box"><img class="i-chest" src="${boxSrc(BOXES[2], true)}" alt="">${['drago', 'cowboy', 'diamante'].map((h, i) => `<img class="i-gift" style="--x:${(i - 1) * 105}%;--d:${.5 + i * .25}s" src="${buddySrc({ ...intro.buddy, hat: h })}" alt="">`).join('')}</div>`],
  ['Disegna ogni giorno', 'Ogni giorno in cui disegni la tua streak cresce e vinci skin, foto profilo e disegni esclusivi. C’è anche un’avventura nuova al giorno.', '#FF9A4D',
    () => `<div class="i-week">${[...'LMMGVSD'].map((d, i) => `<i style="--d:${.2 + i * .2}s"><b>🔥</b>${d}</i>`).join('')}</div>`],
  ['I disegni si salvano da soli', 'Li ritrovi in “I miei”, sia finiti sia da finire. Restano solo su questo dispositivo: dal Profilo puoi farne una copia di sicurezza.', '#6CCBFF',
    () => `<div class="i-saved">${[0, 1, 2].map(i => `<div style="--d:${.2 + i * .3}s"><img src="${tplSrc(TEMPLATES[i + 5])}" alt=""><b>✓</b></div>`).join('')}</div>`]
];
const STEP = { name: TOUR.length + 1, bio: TOUR.length + 2, pencil: TOUR.length + 3, pname: TOUR.length + 4, end: TOUR.length + 5 };

function openIntro() {
  intro = { n: 0, name: profile.name, motto: profile.motto, buddy: { ...game.buddy }, slot: 'skin' };
  if (!game.intro) intro.buddy.name = '';
  $('#intro').hidden = false; $('#view').inert = $('#tabs').inert = true; document.body.style.overflow = 'hidden';
  drawIntro();
}
async function closeIntro(save) {
  const i = intro; intro = null;
  if (save) {
    Object.assign(game.buddy, i.buddy); await setProfile({ name: i.name.trim(), motto: i.motto.trim() });
  }
  game.intro = 1; saveGame();
  $('#intro').hidden = true; $('#intro').innerHTML = ''; $('#view').inert = $('#tabs').inert = false; document.body.style.overflow = '';
  page = 'home'; render(); scrollTo(0, 0); later();
}
function introItems() {
  return ITEMS.filter(i => i.slot === intro.slot && unlocked(i)).map(i => `<button data-in-item="${i.id}" aria-pressed="${intro.buddy[i.slot] === i.id}"><img src="${i.slot === 'bg' ? sceneSrc(i.id) : buddySrc({ ...intro.buddy, [i.slot]: i.id })}" alt=""><span>${esc(i.name)}</span></button>`).join('');
}
function introReady() { return intro.n === STEP.name ? !!intro.name.trim() : intro.n === STEP.pname ? !!intro.buddy.name.trim() : true; }

function drawIntro() {
  const el = $('#intro'), { n, buddy } = intro, me = mood => `<img class="i-me" src="${buddySrc(buddy, mood)}" alt="">`;
  const go = (label, skip = '') => `<div class="i-foot">${n ? '<button class="btn alt" data-in="back">Indietro</button>' : ''}${skip}<button class="btn" data-in="next"${introReady() ? '' : ' disabled'}>${label}</button></div>`;
  const close = game.intro ? '<button class="i-x" data-in="close" aria-label="Chiudi l’introduzione">✕</button>' : '';
  el.className = n === 0 ? 'hi' : '';
  let h;
  if (n === 0) {
    const path = 'M-50 90C40 -10 90 210 170 130S250 40 320 165', still = calm();
    h = `<svg class="i-draw" viewBox="0 0 400 230" aria-hidden="true">${['#FF5A4E', '#FFC928', '#22C08A', '#2FA8F5'].map((c, i) => `<path d="${path}" pathLength="1" stroke="${c}" transform="translate(0 ${i * 9 - 27})"/>`).join('')}<g${still ? ' transform="translate(320 165)"' : ''}><image href="${buddySrc(buddy, 'wow')}" x="-52" y="-125" width="104" height="130"/>${still ? '' : `<animateMotion dur="2.2s" path="${path}" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .3 1"/>`}</g></svg>
    <h1 tabindex="-1" aria-label="Scarabò">${[...'Scarabò'].map((c, i) => `<span aria-hidden="true" style="--d:${1.5 + i * .09}s;--c:${['#FFC928', '#FF8CC6', '#8FEBE0', '#fff'][i % 4]}">${c}</span>`).join('')}</h1>
    <p class="i-late">Il tuo mondo di disegni da colorare.<br>Ti faccio vedere come funziona?</p>
    <div class="i-foot i-late"><button class="btn" data-in="next">Iniziamo!</button></div>
    <div class="crayons" aria-hidden="true">${['#FF5A4E', '#FF8A1F', '#FFC928', '#22C08A', '#2FA8F5', '#B58CFF', '#FF6FB5', '#fff', '#8CDB5A', '#FF5A4E', '#4FD0E3', '#FFC928'].map((c, i) => `<i style="--c:${c};--h:${62 + (i * 37) % 42}px;--d:${i * .05}s"></i>`).join('')}</div>`;
  } else if (n <= TOUR.length) {
    const [t, p, c, art] = TOUR[n - 1];
    h = `<div class="i-art" style="background:${c}">${art()}</div><h1 tabindex="-1">${t}</h1><p>${p}</p>${go(n === TOUR.length ? 'Ho capito!' : 'Avanti', n < TOUR.length ? '<button class="link" data-in="skip">Salta il tutorial</button>' : '')}`;
  } else if (n === STEP.name) {
    h = `${me('wow')}<h1 tabindex="-1">Come ti chiami?</h1><p>Lo uso per salutarti quando apri l’app.</p><input id="inName" maxlength="24" autocomplete="off" aria-label="Il tuo nome" placeholder="Il tuo nome" value="${esc(intro.name)}">${go('Avanti')}`;
  } else if (n === STEP.bio) {
    h = `${me('ok')}<h1 tabindex="-1">Ciao ${esc(intro.name.trim())}! Vuoi scrivere una bio?</h1><p>Una frase su di te, che compare sotto il tuo nome. Non è obbligatoria.</p><input id="inBio" maxlength="60" autocomplete="off" aria-label="La tua bio, facoltativa" placeholder="Es. Adoro disegnare i gatti" value="${esc(intro.motto)}">${go(intro.motto.trim() ? 'Avanti' : 'Salta')}`;
  } else if (n === STEP.pencil) {
    h = `<div class="i-scene" style="background-image:url('${sceneSrc(buddy.bg)}')"><img src="${buddySrc(buddy)}" alt="La tua matita"></div><h1 tabindex="-1">Crea la tua matita</h1><p>Ti accompagna mentre disegni. Altri pezzi li vinci giocando.</p><div class="chips">${Object.entries(SLOTS).map(([k, v]) => `<button data-in-slot="${k}" aria-pressed="${k === intro.slot}" style="--c:var(--sun)">${v}</button>`).join('')}</div><div class="items">${introItems()}</div>${go('Avanti')}`;
  } else if (n === STEP.pname) {
    h = `${me('ok')}<h1 tabindex="-1">Che nome le dai?</h1><p>Scrivilo tu o scegline uno.</p><input id="inPen" maxlength="14" autocomplete="off" aria-label="Il nome della matita" placeholder="Nome della matita" value="${esc(buddy.name)}"><div class="i-names">${['Matì', 'Pastello', 'Gommina', 'Scarabeo'].map(x => `<button class="tog" data-in-name="${x}">${x}</button>`).join('')}</div>${go('Avanti')}`;
  } else {
    h = `${me('wow')}<h1 tabindex="-1">Tutto pronto, ${esc(intro.name.trim())}!</h1><p>${esc(buddy.name.trim())} non vede l’ora di disegnare con te.${game.intro ? '' : ' Per cominciare hai 50 monete: bastano per la tua prima cassa!'}</p>${go('Comincia a disegnare')}`;
  }
  const dots = n && n < STEP.end ? `<div class="i-dots" role="img" aria-label="Passo ${n} di ${STEP.end - 1}">${Array.from({ length: STEP.end - 1 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>` : '';
  el.innerHTML = `${close}<div class="i-in">${dots}${h}</div>`;
  el.scrollTop = 0; el.querySelector('h1').focus({ preventScroll: true });
  if (n === STEP.end) party();
}
function introNext() {
  if (!introReady()) return;
  if (intro.n === STEP.end) { intro.buddy.name = intro.buddy.name.trim(); closeIntro(true); return; }
  intro.n++; drawIntro();
}
document.addEventListener('click', e => {
  const b = intro && e.target.closest('#intro button'); if (!b) return;
  const d = b.dataset;
  if (d.in === 'next') introNext();
  else if (d.in === 'back') { intro.n--; drawIntro(); }
  else if (d.in === 'skip') { intro.n = STEP.name; drawIntro(); }
  else if (d.in === 'close') closeIntro(false);
  else if (d.inName) { intro.buddy.name = d.inName; $('#inPen').value = d.inName; $('#intro [data-in=next]').disabled = false; }
  else if (d.inSlot || d.inItem) {
    if (d.inSlot) { intro.slot = d.inSlot; $('#intro .items').innerHTML = introItems(); document.querySelectorAll('[data-in-slot]').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
    intro.buddy[intro.slot] = d.inItem;
    document.querySelectorAll('[data-in-item]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('.i-scene').style.backgroundImage = `url('${sceneSrc(intro.buddy.bg)}')`; $('.i-scene img').src = buddySrc(intro.buddy, 'wow');
  }
});
document.addEventListener('input', e => {
  if (!intro) return; const v = e.target.value, next = $('#intro [data-in=next]');
  if (e.target.id === 'inName') intro.name = v;
  else if (e.target.id === 'inPen') intro.buddy.name = v;
  else if (e.target.id === 'inBio') { intro.motto = v; next.textContent = v.trim() ? 'Avanti' : 'Salta'; }
  else return;
  next.disabled = !introReady();
});
document.addEventListener('keydown', e => { if (intro && e.key === 'Enter' && e.target.matches('#intro input')) { e.preventDefault(); introNext(); } });

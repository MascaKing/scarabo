// Confronta la foto di un disegno su carta con la lezione. Tutto avviene sul dispositivo.
// 1) trova le linee nella foto  2) le sovrappone al modello (anche se la foto è storta)
// 3) guarda ogni passo: c'è? è al posto giusto?  4) misura le ombre.
const checkDrawing = (() => {
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const SHADE = /<(path|ellipse)[^>]*fill-opacity[^>]*stroke="none"[^>]*\/>/g;
  const shadeOf = s => (s.match(SHADE) || []).length;

  async function raster(body) { // 400x400, buio = 0..1
    const im = new Image();
    im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400"><g fill="none" stroke="currentColor" color="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`);
    await im.decode();
    const c = canvas(400, 400), x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff'; x.fillRect(0, 0, 400, 400); x.drawImage(im, 0, 0, 400, 400);
    const p = x.getImageData(0, 0, 400, 400).data, o = new Float32Array(160000);
    for (let i = 0; i < o.length; i++) o[i] = 1 - p[i * 4] / 255;
    return o;
  }
  // un punto ogni cella di k pixel, così linee e macchie pesano in modo simile
  function points(on, W, H, k) {
    const out = [];
    for (let y = 0; y < H; y += k) for (let x = 0; x < W; x += k) {
      let n = 0, sx = 0, sy = 0;
      for (let j = y; j < Math.min(H, y + k); j++) for (let i = x; i < Math.min(W, x + k); i++) if (on[j * W + i]) { n++; sx += i; sy += j; }
      if (n >= k / 2) out.push([sx / n, sy / n]);
    }
    return out;
  }
  const thin = (a, n) => { if (a.length <= n) return a; const s = a.length / n; return Array.from({ length: n }, (_, i) => a[i * s | 0]); };
  function distance(on, W, H) { // distanza dalla linea più vicina
    const d = new Float32Array(W * H), D = 1.4142;
    for (let i = 0; i < d.length; i++) d[i] = on[i] ? 0 : 1e4;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; let v = d[i];
      if (x) v = Math.min(v, d[i - 1] + 1);
      if (y) { v = Math.min(v, d[i - W] + 1); if (x) v = Math.min(v, d[i - W - 1] + D); if (x < W - 1) v = Math.min(v, d[i - W + 1] + D); }
      d[i] = v;
    }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
      const i = y * W + x; let v = d[i];
      if (x < W - 1) v = Math.min(v, d[i + 1] + 1);
      if (y < H - 1) { v = Math.min(v, d[i + W] + 1); if (x) v = Math.min(v, d[i + W - 1] + D); if (x < W - 1) v = Math.min(v, d[i + W + 1] + D); }
      d[i] = v;
    }
    return d;
  }
  function boxMean(g, W, H, r) {
    const S = new Float64Array((W + 1) * (H + 1)), o = new Float32Array(W * H);
    for (let y = 0; y < H; y++) { let s = 0; for (let x = 0; x < W; x++) { s += g[y * W + x]; S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + s; } }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const a = Math.max(0, x - r), b = Math.min(W, x + r + 1), c = Math.max(0, y - r), d = Math.min(H, y + r + 1);
      o[y * W + x] = (S[d * (W + 1) + b] - S[c * (W + 1) + b] - S[d * (W + 1) + a] + S[c * (W + 1) + a]) / ((b - a) * (d - c));
    }
    return o;
  }
  function components(on, W, H, fn) { // fn(lista pixel, tocca il bordo)
    const seen = new Uint8Array(W * H), q = new Int32Array(W * H);
    for (let s = 0; s < on.length; s++) {
      if (!on[s] || seen[s]) continue;
      let a = 0, b = 0, edge = false; q[b++] = s; seen[s] = 1;
      while (a < b) {
        const i = q[a++], x = i % W, y = i / W | 0;
        if (x < 2 || y < 2 || x > W - 3 || y > H - 3) edge = true;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const X = x + dx, Y = y + dy, j = Y * W + X;
          if (X >= 0 && Y >= 0 && X < W && Y < H && on[j] && !seen[j]) { seen[j] = 1; q[b++] = j; }
        }
      }
      fn(q.subarray(0, b), edge);
    }
  }
  function paperMask(g, W, H) { // il foglio: la zona chiara più grande, buchi compresi
    const hist = new Float64Array(256); for (const v of g) hist[v | 0]++;
    let sum = 0, tot = g.length, wb = 0, sb = 0, best = -1, th = 0; hist.forEach((n, i) => { sum += n * i; });
    for (let i = 0; i < 256; i++) { wb += hist[i]; if (!wb || wb === tot) continue; sb += i * hist[i]; const d = sb / wb - (sum - sb) / (tot - wb), v = wb * (tot - wb) * d * d; if (v > best) { best = v; th = i; } }
    const on = new Uint8Array(tot); for (let i = 0; i < tot; i++) on[i] = g[i] > th ? 1 : 0;
    let big = null; components(on, W, H, l => { if (!big || l.length > big.length) big = l.slice(); });
    let hi = 0, lo = 0, nh = 0; for (const v of g) v > th ? (hi += v, nh++) : lo += v;
    if (!big || big.length < tot * .15 || hi / nh - lo / (tot - nh) < 28) return null;
    const out = new Uint8Array(tot).fill(1); for (const i of big) out[i] = 0;
    const m = new Uint8Array(tot).fill(1); components(out, W, H, (l, edge) => { if (edge) for (const i of l) m[i] = 0; });
    const away = distance(m.map(v => 1 - v), W, H), pad = Math.max(W, H) * .012;
    for (let i = 0; i < tot; i++) m[i] = away[i] > pad ? 1 : 0;
    return m;
  }
  // T porta i punti del modello (0..400) nella foto: p = [cx, cy, log scala, angolo, larghezza/altezza, inclinazione, prospettiva x, y]
  function matrix(p) {
    const [cx, cy, ls, t, a, h, u, v] = p, s = Math.exp(ls), c = Math.cos(t), n = Math.sin(t), ax = Math.exp(a / 2), ay = Math.exp(-a / 2);
    const A = s * c * ax, B = s * (c * h - n * ay), C = s * n * ax, D = s * (n * h + c * ay);
    const m = [A + cx * u, B + cx * v, cx, C + cy * u, D + cy * v, cy, u, v, 1]; // su coordinate normalizzate (x-200)/200
    return [m[0] / 200, m[1] / 200, m[2] - m[0] - m[1], m[3] / 200, m[4] / 200, m[5] - m[3] - m[4], m[6] / 200, m[7] / 200, 1 - m[6] - m[7]];
  }
  const apply = (m, x, y) => { const w = m[6] * x + m[7] * y + m[8]; return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w]; };
  function invert(m) {
    const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, k = 1 / (a * A + b * B + c * C);
    return [A * k, (c * h - b * i) * k, (b * f - c * e) * k, B * k, (a * i - c * g) * k, (c * d - a * f) * k, C * k, (b * g - a * h) * k, (a * e - b * d) * k];
  }
  // direzione della linea in ogni punto (0..pi), -1 se è un angolo o una macchia
  function angles(P, r) {
    const cell = new Map(), key = (x, y) => (x / r | 0) * 4096 + (y / r | 0);
    for (const p of P) { const k = key(p[0], p[1]); cell.has(k) ? cell.get(k).push(p) : cell.set(k, [p]); }
    return P.map(([x, y]) => {
      const q = []; let mx = 0, my = 0;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of cell.get(((x / r | 0) + i) * 4096 + (y / r | 0) + j) || []) if (Math.hypot(p[0] - x, p[1] - y) <= r) { q.push(p); mx += p[0]; my += p[1]; }
      if (q.length < 3) return -1;
      mx /= q.length; my /= q.length; let a = 0, b = 0, c = 0;
      for (const p of q) { const u = p[0] - mx, v = p[1] - my; a += u * u; b += u * v; c += v * v; }
      return Math.hypot(a - c, 2 * b) / (a + c || 1) < .55 ? -1 : (Math.atan2(2 * b, a - c) / 2 + Math.PI) % Math.PI;
    });
  }
  const NA = 8, bin = a => Math.floor(a / Math.PI * NA) % NA;
  function layers(P, A, W, H) { // una mappa delle distanze per direzione (con le due vicine)
    return Array.from({ length: NA }, (_, k) => {
      const on = new Uint8Array(W * H);
      P.forEach(([x, y], i) => { const b = A[i] < 0 ? k : bin(A[i]), d = Math.abs(b - k); if (Math.min(d, NA - d) <= 1) on[Math.round(y) * W + Math.round(x)] = 1; });
      return distance(on, W, H);
    });
  }
  const look = (d, W, H, x, y) => { const X = Math.round(x), Y = Math.round(y); return X < 0 || Y < 0 || X >= W || Y >= H ? 1e4 : d[Y * W + X]; };

  function register(R, dR, U, dU, W, H) {
    const cost = (p, cap) => {
      const m = matrix(p), im = invert(m), k = 200 / Math.exp(p[2]); let a = 0, b = 0;
      for (const [x, y] of R) { const q = apply(m, x, y); a += Math.min(cap, look(dU, W, H, q[0], q[1]) * k); }
      for (const [x, y] of U) { const q = apply(im, x, y); b += Math.min(cap, look(dR, 400, 400, q[0], q[1])); }
      const reg = 2.5 * (p[4] ** 2 + p[5] ** 2 + p[6] ** 2 + p[7] ** 2) * 4;
      return (.55 * a / R.length + .45 * b / U.length) + reg;
    };
    const stat = P => { const s = k => { const v = P.map(q => q[k]).sort((a, b) => a - b); return [v[v.length * .02 | 0], v[v.length * .98 | 0]]; }; const [a, b] = s(0), [c, d] = s(1); return { x: (a + b) / 2, y: (c + d) / 2, r: Math.hypot(b - a, d - c) / 2 }; };
    const sr = stat(R), su = stat(U), tries = [];
    for (let i = 0; i < 24; i++) for (const k of [.82, 1, 1.2]) for (const f of [0, 1]) {
      const t = (i > 12 ? i - 24 : i) * Math.PI / 12, s = su.r / sr.r * k * 200;
      if (f && Math.abs(t) > 1) continue;
      const nx = (sr.x - 200) / 200, ny = (sr.y - 200) / 200, a = f ? .2 : 0;
      const p = [su.x - s * (Math.cos(t) * nx - Math.sin(t) * ny), su.y - s * (Math.sin(t) * nx + Math.cos(t) * ny), Math.log(s), t, a, 0, 0, 0];
      tries.push([cost(p, 50) + Math.abs(t) * .5, p]);
    }
    tries.sort((a, b) => a[0] - b[0]);
    let best = null;
    for (const [, p0] of tries.slice(0, 7)) {
      const p = p0.slice(), S = Math.exp(p[2]), step = [S * .1, S * .1, .1, .12, .08, .06, .05, .05], lim = [1e9, 1e9, 9, 9, .4, .25, .22, .22];
      for (const cap of [45, 26]) {
        let c = cost(p, cap); const st = step.map(v => cap === 45 ? v : v * .4);
        for (let it = 0; it < 26; it++) {
          let moved = false;
          for (let k = 0; k < 8; k++) for (const d of [1, -1]) {
            const old = p[k], nv = old + d * st[k]; if (Math.abs(nv) > lim[k]) continue;
            p[k] = nv; const n = cost(p, cap); if (n < c - 1e-5) { c = n; moved = true; break; } p[k] = old;
          }
          if (!moved) { for (let k = 0; k < 8; k++) st[k] *= .55; if (st[2] < .003) break; }
        }
      }
      const c = cost(p, 26) + Math.abs(Math.atan2(Math.sin(p[3]), Math.cos(p[3]))) * .4;
      if (!best || c < best.c) best = { c, p };
    }
    return best;
  }
  const near = d => clamp(1 - (d - 3) / 18);
  const NUDGE = []; for (const a of [36, 60, 84]) for (let i = 0; i < 8; i++) NUDGE.push([a * Math.cos(i * Math.PI / 4), a * Math.sin(i * Math.PI / 4)]);

  return async function (img, lesson) {
    // --- modello
    const lineSvg = lesson.steps.map(s => s[1].replace(SHADE, '')), steps = [];
    const refOn = new Uint8Array(160000);
    for (let k = 0; k < lineSvg.length; k++) {
      const shade = shadeOf(lesson.steps[k][1]) ? await raster(lesson.steps[k][1].match(SHADE).join('').replace(/ filter="[^"]*"/g, '')) : null;
      // gli specchi m(...) avvolgono anche le ombre: se il passo ha un gruppo, disegna tutto e basta
      const sh = shade && /<g /.test(lesson.steps[k][1]) ? await raster(lesson.steps[k][1].replace(/<(path|circle|ellipse|rect)(?![^>]*fill-opacity)[^>]*\/>/g, '').replace(/ filter="[^"]*"/g, '')) : shade;
      const on = (await raster(lineSvg[k])).map(v => v > .4 ? 1 : 0); let n = 0;
      for (let i = 0; i < on.length; i++) if (on[i]) { refOn[i] = 1; n++; }
      steps.push({ k, pts: n > 20 ? points(on, 400, 400, 5) : [], shade: sh ? boxMean(sh, 400, 400, 6) : null });
    }
    const R = points(refOn, 400, 400, 5), dR = distance(refOn, 400, 400);
    const hasShade = steps.some(s => s.shade), shadeAll = new Float32Array(160000);
    for (const s of steps) if (s.shade) for (let i = 0; i < 160000; i++) shadeAll[i] = 1 - (1 - shadeAll[i]) * (1 - s.shade[i]);

    // --- foto
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, z = Math.min(1, 720 / Math.max(iw, ih));
    const W = Math.round(iw * z), H = Math.round(ih * z), pc = canvas(W, H), px = pc.getContext('2d', { willReadFrequently: true });
    px.fillStyle = '#fff'; px.fillRect(0, 0, W, H); px.imageSmoothingQuality = 'high'; px.drawImage(img, 0, 0, W, H);
    const rgba = px.getImageData(0, 0, W, H).data, g0 = new Float32Array(W * H);
    for (let i = 0; i < g0.length; i++) g0[i] = .3 * rgba[i * 4] + .59 * rgba[i * 4 + 1] + .11 * rgba[i * 4 + 2];
    const g = boxMean(g0, W, H, 1), mean = boxMean(g0, W, H, Math.round(Math.max(W, H) / 26));

    function ink(mask) {
      const on = new Uint8Array(W * H), D = []; // contrasto locale
      for (let i = 0; i < on.length; i += 3) if (!mask || mask[i]) D.push((mean[i] - g[i]) / Math.max(40, mean[i]));
      if (D.length < 500) return null;
      D.sort((a, b) => a - b); const th = clamp(D[D.length * .992 | 0] * .34, .045, .2);
      for (let i = 0; i < on.length; i++) on[i] = (!mask || mask[i]) && (mean[i] - g[i]) / Math.max(40, mean[i]) > th ? 1 : 0;
      let tot = 0, cut = 0; const kill = [];
      components(on, W, H, (l, edge) => { tot += l.length; if (l.length < 14) { for (const i of l) on[i] = 0; tot -= l.length; } else if (edge) { cut += l.length; kill.push(l.slice()); } });
      if (cut < tot * .8) { for (const l of kill) for (const i of l) on[i] = 0; tot -= cut; }
      return tot < 160 ? null : on;
    }
    const mask = paperMask(g, W, H), inside = mask && ink(mask);
    const doubt = mask && !inside; // forse è solo il bordo del tavolo: serve una somiglianza forte
    const tries = [ink(null), inside].filter(Boolean);
    if (!tries.length) return { ok: false, why: 'vuoto' };
    let fit = null;
    for (const on of tries) {
      const all = points(on, W, H, Math.max(3, Math.round(Math.max(W, H) / 150))); if (all.length < 25) continue;
      const dU = distance(on, W, H), f = register(thin(R, 420), dR, thin(all, 420), dU, W, H);
      if (!fit || f.c < fit.c) fit = { ...f, on, dU, U: all, cell: Math.max(3, Math.round(Math.max(W, H) / 150)) };
    }
    if (!fit) return { ok: false, why: 'vuoto' };
    await new Promise(r => setTimeout(r));

    // --- linee, passo per passo
    const m = matrix(fit.p), im = invert(m), unit = 200 / Math.exp(fit.p[2]);
    const aU = angles(fit.U, fit.cell * 3.6), LU = layers(fit.U, aU, W, H), aR = angles(R, 18), LR = layers(R, aR, 400, 400);
    const turn = (M, x, y, a) => { const p = apply(M, x - Math.cos(a), y - Math.sin(a)), q = apply(M, x + Math.cos(a), y + Math.sin(a)); return (Math.atan2(q[1] - p[1], q[0] - p[0]) + 2 * Math.PI) % Math.PI; };
    const slack = fit.cell * .5; // i punti sono radi: metà passo di tolleranza
    const dist = (x, y, a = -1) => { const q = apply(m, x, y); return (a < 0 ? look(fit.dU, W, H, q[0], q[1]) : Math.max(0, look(LU[bin(turn(m, x, y, a))], W, H, q[0], q[1]) - slack)) * unit; };
    const score = (P, dx, dy) => { let s = 0; for (const [x, y, a] of P) s += near(dist(x + dx, y + dy, a)); return s / P.length; };
    // misura morbida, per chi sta imparando: la parte può essere spostata, girata o di un'altra grandezza
    const soft = d => clamp(1 - (d - 5) / 22);
    const gentle = P => {
      const Q = thin(P, 70), cx = Q.reduce((a, p) => a + p[0], 0) / Q.length, cy = Q.reduce((a, p) => a + p[1], 0) / Q.length; let top = 0;
      for (const z of [1, .78, 1.25]) for (const r of [0, .22, -.22]) {
        const c = Math.cos(r) * z, n = Math.sin(r) * z, T = Q.map(([x, y, a]) => [cx + (x - cx) * c - (y - cy) * n, cy + (x - cx) * n + (y - cy) * c, a < 0 ? a : (a + r + Math.PI) % Math.PI]);
        for (let e = 0; e <= 48; e += 12) for (let i = 0; i < (e ? 8 : 1); i++) {
          const dx = e * Math.cos(i * Math.PI / 4), dy = e * Math.sin(i * Math.PI / 4); let s = 0;
          for (const [x, y, a] of T) s += soft(dist(x + dx, y + dy, a));
          top = Math.max(top, s / T.length - e * .0025 - (z !== 1) * .03 - (r !== 0) * .03);
        }
      }
      return top;
    };
    const res = [];
    let wSum = 0, sFound = 0, sPlace = 0, sSoft = 0;
    for (const s of steps) {
      if (!s.pts.length) continue;
      const an = angles(s.pts, 18), P = thin(s.pts.map((p, i) => [p[0], p[1], an[i]]), 260), chance = Math.min(.6, NUDGE.reduce((a, [x, y]) => a + score(P, x, y), 0) / NUDGE.length), fix = v => clamp((v - chance) / (1 - chance));
      const here = score(P, 0, 0); let best = { v: here, dx: 0, dy: 0 };
      for (let r = 6; r <= 42; r += 6) for (let i = 0; i < 12; i++) {
        const dx = r * Math.cos(i * Math.PI / 6), dy = r * Math.sin(i * Math.PI / 6), v = score(P, dx, dy) - r * .003;
        if (v > best.v) best = { v, dx, dy };
      }
      const a = fix(here), b = Math.max(a, fix(best.v)), w = Math.sqrt(s.pts.length) + 3;
      const e = gentle(P); sSoft += w * e;
      wSum += w; sFound += w * b; sPlace += w * a;
      const far = Math.hypot(best.dx, best.dy);
      res.push({ k: s.k, a, b, dx: best.dx, dy: best.dy, e, kind: b < .5 && e < .8 ? 'manca' : a < .72 && far >= 12 && b - a > .12 ? 'spostato' : a < .66 ? 'forma' : 'ok' });
    }
    // precisione e linee in più
    let err = 0, n = 0, extra = 0;
    for (let z = 0; z < fit.U.length; z++) {
      const [x, y] = fit.U[z], q = apply(im, x, y), d = aU[z] < 0 ? look(dR, 400, 400, q[0], q[1]) : Math.max(0, look(LR[bin(turn(im, x, y, aU[z]))], 400, 400, q[0], q[1]) - 2), i = clamp(Math.round(q[1]), 0, 399) * 400 + clamp(Math.round(q[0]), 0, 399);
      if (d > 12 && shadeAll[i] > .04) continue; // tratteggio delle ombre
      if (d > 26) extra++; else { err += d; n++; }
    }
    const extraK = extra / Math.max(1, n + extra), line = clamp(1.08 - (n ? err / n : 20) / 12) * clamp(1.1 - extraK * 1.2);
    const aspect = Math.max(0, Math.abs(fit.p[4]) - .07);
    // due disegni qualsiasi si somigliano sempre un po': quel "po'" non vale punti
    const raw = sFound / wSum, kind = sSoft / wSum, help = clamp((kind - .7) / .2) * clamp((raw - .3) / .25), hard = clamp((raw - .36) / .56);
    // chi è alle prime armi prende punti anche se le parti sono storte: "help" è un minimo garantito
    const found = Math.max(hard, .78 * help), place = Math.max(clamp((sPlace / wSum - .28) / .62 - aspect * .9), .55 * help), prec = Math.max(line * clamp(hard * 1.6), .5 * help);
    if (doubt && raw < .75) return { ok: false, why: 'vuoto', found: raw, line };

    // --- ombre: quanto è più scuro del foglio, lontano dalle linee del modello
    let shade = null; const sres = [];
    if (hasShade) {
      const N = 50, cells = [];
      for (let cy = 0; cy < N; cy++) for (let cx = 0; cx < N; cx++) {
        let t = 0, c = 0, s = 0; const per = steps.map(() => 0);
        for (let j = 1; j < 8; j += 2) for (let i = 1; i < 8; i += 2) {
          const X = cx * 8 + i, Y = cy * 8 + j, k = Y * 400 + X; if (dR[k] < 7) continue;
          const q = apply(m, X, Y), v = look(g, W, H, q[0], q[1]); if (v > 999) continue;
          t += v; c++; s += shadeAll[k]; steps.forEach((e, z) => { if (e.shade) per[z] += e.shade[k]; });
        }
        if (c >= 4) cells.push({ x: cx / N - .5, y: cy / N - .5, t: t / c, s: s / c, per: per.map(v => v / c) });
      }
      // luce del foglio: superficie liscia adattata alle zone che devono restare bianche
      let base = cells.filter(c => c.s < .015), w = null;
      const F = c => [1, c.x, c.y, c.x * c.x, c.x * c.y, c.y * c.y], at = c => F(c).reduce((a, v, i) => a + v * w[i], 0);
      for (let it = 0; it < 5 && base.length > 30; it++) {
        const A = Array.from({ length: 6 }, () => new Float64Array(7));
        for (const c of base) { const f = F(c); for (let i = 0; i < 6; i++) { for (let j = 0; j < 6; j++) A[i][j] += f[i] * f[j]; A[i][6] += f[i] * c.t; } }
        for (let i = 0; i < 6; i++) A[i][i] += .01;
        for (let i = 0; i < 6; i++) { let b = i; for (let j = i + 1; j < 6; j++) if (Math.abs(A[j][i]) > Math.abs(A[b][i])) b = j; [A[i], A[b]] = [A[b], A[i]]; for (let j = 0; j < 6; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let k = i; k < 7; k++) A[j][k] -= f * A[i][k]; } }
        w = A.map((r, i) => r[6] / r[i]);
        const keep = base.filter(c => c.t > at(c) * .955); if (keep.length < 30 || keep.length === base.length) break; base = keep;
      }
      if (w) {
        for (const c of cells) c.d = clamp(1 - c.t / Math.max(30, at(c)), -.1, 1);
        const avg = (l, f) => l.length ? l.reduce((a, c) => a + f(c), 0) / l.length : 0;
        const clean = avg(cells.filter(c => c.s < .015), c => c.d);
        for (const e of steps) if (e.shade) {
          const z = steps.indexOf(e), l = cells.filter(c => c.per[z] > .06); if (l.length < 4) continue;
          const want = avg(l, c => c.s), got = avg(l, c => c.d) - Math.max(0, clean);
          sres.push({ k: e.k, want, got, v: got < .02 ? 0 : clamp(got / (want * .5)) * (got > want * 2.4 ? .7 : 1), kind: got < .025 ? 'senza' : got < want * .35 ? 'chiara' : got > want * 2.4 ? 'scura' : 'ok' });
        }
        const zone = cells.filter(c => c.s > .03), ms = avg(cells, c => c.s), md = avg(cells, c => c.d); let sxy = 0, sxx = 0, syy = 0;
        for (const c of cells) { sxy += (c.s - ms) * (c.d - md); sxx += (c.s - ms) ** 2; syy += (c.d - md) ** 2; }
        const corr = syy > 1e-6 ? sxy / Math.sqrt(sxx * syy) : 0, amount = avg(sres, r => r.v);
        shade = sres.length && zone.length ? clamp(amount * .55 + clamp(corr / .75) * .45 * clamp(amount * 3)) : null;
        if (shade != null && clean > .07) sres.push({ kind: 'sporco', k: -1 });
        if (shade != null && amount > .5 && corr < .25) sres.push({ kind: 'posto', k: -1 });
      }
    }

    const parts = [['Parti disegnate', found, .32], ['Posizione e proporzioni', place, .3], ['Precisione delle linee', prec, .18]];
    if (shade != null) parts.push(['Sfumature', shade, .2]);
    const tw = parts.reduce((a, p) => a + p[2], 0), pct = v => Math.round(100 * clamp(v));
    const total = clamp(Math.round(parts.reduce((a, p) => a + p[1] * p[2], 0) / tw * 100), 1, 100);

    // --- immagine: il tuo disegno raddrizzato, con sopra il modello (verde = giusto, rosso = da rivedere)
    const o = canvas(800, 800), ox = o.getContext('2d'), od = ox.createImageData(800, 800), bad = new Set(res.filter(r => r.kind !== 'ok').map(r => r.k));
    for (let y = 0; y < 800; y++) for (let x = 0; x < 800; x++) {
      const q = apply(m, x / 2, y / 2), X = Math.round(q[0]), Y = Math.round(q[1]), j = (y * 800 + x) * 4, i = (Y * W + X) * 4, inn = X >= 0 && Y >= 0 && X < W && Y < H;
      for (let k = 0; k < 3; k++) od.data[j + k] = inn ? rgba[i + k] : 255; od.data[j + 3] = 255;
    }
    ox.putImageData(od, 0, 0);
    for (const s of steps) for (const [x, y] of s.pts) { ox.fillStyle = bad.has(s.k) && dist(x, y) > 9 ? 'rgb(255 60 60 / .85)' : 'rgb(20 180 120 / .5)'; ox.beginPath(); ox.arc(x * 2, y * 2, 4.5, 0, 7); ox.fill(); }

    return { ok: true, total, parts: parts.map(p => ({ name: p[0], v: pct(p[1]) })), steps: res, shades: sres, raw, soft: kind, weak: raw < .45 || kind < .78, extra: extraK, aspect: fit.p[4], overlay: o };
  };
})();

// Cenário com os sprites do pacote: troca o desenho dos móveis por imagens, enche as salas
// e redesenha a parte alta dos objetos por cima dos bonecos (quem passa atrás fica atrás).
(() => {
'use strict';
const S = window.SALINHA; if (!S || !S.MAPS) return;
const FLOOR = 0, WALL = 1, DESK = 2, CHAIR = 3, TABLE = 4, PLANT = 5, SOFA = 6, RUG = 7, COUNTER = 8, SHELF = 9, WINDOW = 10, BOARD = 11, TV = 12, PICTURE = 13, COOLER = 14, PRINTER = 15, CABINET = 16, LAMP = 17, PUFF = 18, MAT = 19, VENDING = 20;
const PLANTS = ['plant_F', 'plant_B', 'pl1', 'plant_F', 'pl4', 'plant_B', 'pl5', 'pl8', 'pl2'];
const LET = { up: 'B', down: 'F', left: 'L', right: 'R' };
const hash = (x, y) => (Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663)) >>> 0;
const pick = (a, x, y) => a[hash(x, y) % a.length];
const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
let img = null, AT = null, D = 64, ok = false;

/* ---------- carga do atlas ---------- */
const ready = new Promise((res) => {
  const t = setTimeout(res, 6000), done = () => { clearTimeout(t); res(); };
  fetch('atlas.json').then((r) => r.json()).then((j) => {
    const i = new Image();
    i.onload = () => { AT = j.s; D = j.d; img = i; ok = true; done(); try { const gm = document.querySelector('#game'); if (gm && !gm.hidden) window.dispatchEvent(new Event('resize')); } catch (e) {} };
    i.onerror = done; i.src = 'atlas.webp';
  }).catch(done);
});

/* ---------- edição dos mapas (vale para todo mundo, porque muda onde dá para andar e sentar) ---------- */
function editor(m) {
  const g = m.g, c = m.cena = { extra: [], floor: [], wall: [], hang: [], glow: [], skip: new Set(), objs: null };
  return {
    clear(x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = FLOOR; },
    fill(x, y, w, h, t) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = t; },
    // objeto extra: ocupa fw quadradinhos a partir de x, na linha y (e fh linhas para cima)
    put(k, x, y, fw, fh, t, o) {
      fw = fw || 1; fh = fh || 1;
      for (let j = y - fh + 1; j <= y; j++) for (let i = x; i < x + fw; i++) { g[j][i] = t == null ? CABINET : t; c.skip.add(i + ',' + j); }
      c.extra.push(Object.assign({ k, x: x + fw / 2, y, fh }, t === SOFA ? { nofg: 1 } : null, o));
    },
    floor(k, x, y, w, h, o) { c.floor.push(Object.assign({ k, x, y, w, h }, o)); },
    wall(k, x, y, o) { c.wall.push(Object.assign({ k, x: x + 0.5, y }, o)); },
    hang(x, y) { c.hang.push({ x: x + 0.5, y }); c.glow.push([x + 0.5, y + 0.2, 1.5]); },
    glow(x, y, r) { c.glow.push([x, y, r]); }
  };
}
function sede(m) {
  const E = editor(m);
  // Escritórios de cima
  [0, 16, 32, 49].forEach((x0, i) => {
    E.put(['server', 'locker', 'shelf_F', 'cart'][i], x0 + 2, 1);
    E.put('shelf_F', x0 + 14, 1);
    E.put('bins', x0 + 13, 10, 2); E.put(['shred', 'purifier', 'shred', 'purifier'][i], x0 + 2, 10);
    E.floor(['rteal', 'rcoral', 'rteal', 'rcoral'][i], x0 + 5, 5, 6, 2, { nine: 1 });
    E.wall('clock', x0 + 1, 0); E.wall(['wshelf', 'trophy', 'neon', 'cal'][i], x0 + 14, 0);
  });
  // Corredor de cima: bancos, plantas e utilidades encostados na parede
  [[2, 12], [27, 12], [34, 12], [60, 12]].forEach(([x, y]) => E.put('wbench_F', x, y, 2, 1, SOFA));
  E.put('umb', 5, 12); E.put('pl4', 12, 12); E.put('cooler_F', 19, 12); E.put('vend_F', 18, 12); E.put('coat_F', 37, 12); E.put('pl8', 44, 12); E.put('aqua', 51, 12, 2);
  E.wall('exting_F', 10, 11); E.wall('exting_F', 42, 11);
  // Reuniões
  E.floor('rteal', 2, 18, 9, 4, { nine: 1 }); E.put('pl2', 1, 17); E.put('cred', 10, 17, 2); E.put('flip', 1, 21); E.hang(6, 19);
  E.floor('rcoral', 2, 24, 9, 4, { nine: 1 }); E.put('flip', 1, 23); E.put('cred', 5, 28, 2); E.put('pl6', 11, 28); E.hang(6, 25);
  // Praça: recepção, jardim com fonte e bichos
  E.put('coat_F', 25, 17); E.put('umb', 33, 17);
  E.floor('grass', 20, 26, 19, 3, { tile: 1 });
  E.put('fountain', 28, 28, 3, 2); E.put('tree', 21, 28); E.put('tree', 37, 28); E.put('bush', 23, 28); E.put('bush', 35, 28); E.put('flowers', 25, 28, 2); E.put('flowers', 32, 28, 2);
  E.put('wbench_F', 25, 26, 2, 1, SOFA); E.put('wbench_F', 32, 26, 2, 1, SOFA);
  E.put('post', 23, 26); E.put('post', 35, 26); E.glow(23.5, 24.8, 1.6); E.glow(35.5, 24.8, 1.6);
  E.put('cat', 23, 22, 1, 1, CABINET, { dy: 0.2 }); E.put('dog', 35, 22, 1, 1, CABINET, { dy: 0.2 });
  E.hang(29, 21); E.hang(19, 20); E.hang(39, 20);
  // Auditório refeito: palco em cima, plateia olhando para o palco
  E.clear(47, 17, 18, 12); E.fill(57, 16, 7, 1, WALL);
  E.wall('chart', 55, 16, { x: 56, w: 1.3 }); E.wall('neon', 50, 16); E.wall('wmap', 61, 16); E.wall('lights', 53, 16, { w: 1.9 }); E.wall('lights', 58, 16, { x: 59, w: 1.9 });
  E.floor('stage', 51, 17, 10, 2.0, { three: 1 });
  E.put('screen', 55, 17, 2); E.put('podium', 53, 18); E.put('mic', 58, 18); E.put('speaker', 49, 17); E.put('speaker', 62, 17);
  E.fill(47, 17, 1, 1, PLANT); E.fill(64, 17, 1, 1, PLANT); E.fill(47, 28, 1, 1, PLANT); E.fill(64, 28, 1, 1, PLANT);
  [20, 22, 24, 26].forEach((y) => { E.fill(49, y, 6, 1, CHAIR); E.fill(57, y, 6, 1, CHAIR); });
  E.floor('runner', 55, 20, 2, 8, { rot: 1 });
  // Corredor de baixo
  E.put('mbench_F', 5, 30, 2, 1, SOFA); E.put('pl5', 8, 30); E.put('coat_F', 3, 30); E.put('ccart_F', 10, 30); E.put('mbench_F', 57, 30, 2, 1, SOFA); E.put('planter', 48, 30, 2);
  // Café
  E.put('trash_F', 1, 34); E.put('fridge', 12, 34); E.put('rack_F', 13, 34, 2); E.put('barcart', 1, 42);
  [3, 5, 7].forEach((x) => E.fill(x, 37, 1, 1, CHAIR));
  E.wall('cupboard', 3, 33, { x: 4, w: 1.5 }); E.wall('cupboard', 7, 33, { x: 8, w: 1.5 });
  // Lounge: jogos e música
  E.put('arcade', 28, 34); E.put('juke', 30, 34); E.put('guitar', 34, 34); E.put('tv_F', 37, 34, 2); E.put('vinyl', 40, 34);
  E.put('foos', 23, 42, 2); E.put('pool', 39, 42, 3, 2); E.put('egg', 26, 42); E.put('chess', 34, 42, 2);
  E.wall('darts', 28, 33); E.wall('neon', 34, 33); E.hang(32, 38);
  // Escritório 5
  E.put('server', 62, 34); E.put('shelf_F', 63, 34); E.put('bins', 45, 42, 2); E.put('cart', 63, 42);
  E.floor('rcoral', 52, 38, 4, 2, { nine: 1 }); E.wall('clock', 51, 33); E.wall('trophy', 62, 33);
}
function desks(m) {
  const g = m.g, c = m.cena; c.off = new Set(); c.fillr = new Set();
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    if (g[y][x] !== DESK || g[y][x - 1] === DESK || c.skip.has(x + ',' + y)) continue;
    let n = 1; while (g[y][x + n] === DESK && !c.skip.has((x + n) + ',' + y)) n++;
    for (let i = 1; i < n; i += 2) {
      c.off.add((x + i) + ',' + y); if (n % 2 === 0 && i === n - 1) c.fillr.add((x + i) + ',' + y);
      [y - 1, y + 1].forEach((j) => { if ((g[j] || [])[x + i] === CHAIR) g[j][x + i] = FLOOR; });
    }
  }
}
function faces(m) {
  const g = m.g, c = m.cena, at = (x, y) => (g[y] || [])[x], soft = (x, y) => { const v = at(x, y); return v === RUG || v === TABLE || v === PUFF; };
  c.face = {};
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    if (g[y][x] !== SOFA || c.face[x + ',' + y]) continue;
    if (c.skip.has(x + ',' + y)) { c.face[x + ',' + y] = 'down'; continue; }
    let n = 1; while (at(x + n, y) === SOFA && !c.skip.has((x + n) + ',' + y)) n++;
    let dn = 0, up = 0, lf = 0, rt = 0;
    for (let i = 0; i < n; i++) { if (soft(x + i, y + 1)) dn++; if (soft(x + i, y - 1)) up++; }
    if (soft(x - 1, y)) lf++; if (soft(x + n, y)) rt++;
    let d = null;
    if (n > 1) d = dn > up ? 'down' : up > dn ? 'up' : null;
    else d = rt && !lf ? 'right' : lf && !rt ? 'left' : dn > up ? 'down' : up > dn ? 'up' : null;
    if (!d) d = at(x, y - 1) === WALL ? 'down' : at(x, y + 1) === WALL ? 'up' : 'down';
    for (let i = 0; i < n; i++) c.face[(x + i) + ',' + y] = d;
  }
}
S.MAPS.forEach((m) => { try { if (m.id === 'sede') sede(m); else editor(m); } catch (e) { console.warn('cenario', m.id, e); editor(m); } desks(m); faces(m); });

/* ---------- para onde vira quem senta ---------- */
function seat(m, x, y, t) {
  if (t === SOFA) return (m.cena && m.cena.face[x + ',' + y]) || 'down';
  const at = (a, b) => (m.g[b] || [])[a], f = (a, b) => { const v = at(a, b); return v === DESK || v === TABLE || v === COUNTER; };
  if (f(x, y - 1)) return 'up'; if (f(x, y + 1)) return 'down'; if (f(x - 1, y)) return 'left'; if (f(x + 1, y)) return 'right';
  const z = m.zones.find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
  return z && /^Audit/.test(z.name) ? 'up' : 'down';
}
function chairKey(m, x, y) {
  const at = (a, b) => (m.g[b] || [])[a], near = (t) => at(x, y - 1) === t || at(x, y + 1) === t || at(x - 1, y) === t || at(x + 1, y) === t, d = seat(m, x, y, CHAIR);
  if (near(COUNTER)) return 'bstool';
  if (near(DESK)) return 'ochair_' + LET[d];
  if (near(TABLE)) return 'dchair_' + LET[d];
  return d === 'up' ? 'audB' : 'dchair_F';
}

/* ---------- lista do que desenhar em cada mapa ---------- */
function scene(m) {
  const c = m.cena; if (c.objs) return c;
  const g = m.g, at = (x, y) => (g[y] || [])[x], objs = c.extra.slice(), wall = c.wall.slice(), floor = [], tables = [], seen = new Set();
  const key = (x, y) => x + ',' + y, free = (x, y) => !c.skip.has(key(x, y)) && !seen.has(key(x, y));
  const add = (k, x, y, o) => objs.push(Object.assign({ k, x, y }, o));
  const cafe = !!m.theme && m.theme.wallTop === '#553a2c';
  const zone = (x, y) => m.zones.find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
  // tapetes: cada mancha de tapete (com os móveis encostados nela) vira um tapete só
  const rg = (x, y) => { const v = at(x, y); return v === RUG || ((v === SOFA || v === TABLE || v === PUFF) && (at(x, y - 1) === RUG || at(x, y + 1) === RUG || at(x - 1, y) === RUG || at(x + 1, y) === RUG)); };
  const rs = new Set();
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    if (!rg(x, y) || rs.has(key(x, y))) continue;
    let x0 = x, x1 = x, y0 = y, y1 = y; const st = [[x, y]]; rs.add(key(x, y));
    while (st.length) {
      const [a, b] = st.pop(); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([i, j]) => { if (rg(a + i, b + j) && !rs.has(key(a + i, b + j))) { rs.add(key(a + i, b + j)); st.push([a + i, b + j]); } });
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    floor.push(w === 1 || h === 1 ? { k: 'runner', x: x0, y: y0, w, h, rot: w === 1 } : { k: h <= 4 ? pick(['rteal', 'rcoral'], x0, y0) : 'rteal', x: x0, y: y0, w, h, nine: 1 });
  }
  c.floor.forEach((f) => floor.push(f));
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const t = g[y][x]; if (!free(x, y)) continue;
    const run = () => { let n = 1; while (at(x + n, y) === t && free(x + n, y)) n++; for (let i = 0; i < n; i++) seen.add(key(x + i, y)); return n; };
    if (t === DESK) {
      if (!c.off.has(key(x, y))) add(pick(['deskpc', 'deskpc', 'desklap'], x, y) + (at(x, y - 1) === CHAIR && at(x, y + 1) !== CHAIR ? '_B' : '_F'), x + 0.5, y);
      else if (c.fillr.has(key(x, y))) add(pick(['file2', 'pl3', 'file4'], x, y), x + 0.62, y);
    }
    else if (t === CHAIR) { const ck = chairKey(m, x, y); add(ck, x + 0.5, y, /_B$/.test(ck) ? { dy: 0.12, fgLow: 0.5 } : { dy: 0.12, nofg: 1 }); }
    else if (t === PLANT) add(pick(PLANTS, x, y), x + 0.5, y);
    else if (t === PUFF) add('puff', x + 0.5, y, { dy: 0.14, nofg: 1 });
    else if (t === COOLER) add('cooler_F', x + 0.5, y);
    else if (t === PRINTER) add('copier_F', x + 0.5, y);
    else if (t === CABINET) add(pick(['file4', 'locker', 'file2', 'shelf_F'], x, y), x + 0.5, y);
    else if (t === VENDING) add('vend_F', x + 0.5, y);
    else if (t === LAMP) { add('lamp_F', x + 0.5, y); c.glow.push([x + 0.5, y - 0.1, 1.4]); }
    else if (t === SOFA) {
      const d = c.face[key(x, y)] || 'down', n = run(), o = d === 'up' ? { fgLow: 0.55 } : { nofg: 1 }; let i = 0;
      if (n > 1) while (n - i >= 2) { add('sofa_' + (d === 'up' ? 'B' : 'F'), x + i + 1, y, o); i += 2; }
      if (i < n) add('armch_' + LET[d], x + i + 0.5, y, o);
    } else if (t === COUNTER) {
      const n = run(), z = zone(x, y);
      if (cafe || n >= 6 || (z && /Caf/.test(z.name))) {
        let stools = false; for (let i = 0; i < n; i++) if (at(x + i, y + 1) === CHAIR) stools = true;    // quem senta fica do lado de cá: mostra o lado liso do balcão
        let i = 0; while (n - i >= 2) { add('sinkc_' + (stools ? 'B' : 'F'), x + i + 1, y); i += 2; }
        if (i < n) add('fridge', x + i + 0.5, y);
      } else if (n >= 3) {
        const l = Math.floor((n - 3) / 2); add('recep_F', x + n / 2, y);
        for (let i = 0; i < n; i++) if (i < l || i >= l + 3) add('plant_F', x + i + 0.5, y, { w: 0.6 });
      } else if (n === 2) add('recep_F', x + 1, y, { w: 1.95 }); else add('rtable_F', x + 0.5, y);
    } else if (t === SHELF) {
      const n = run(); let i = 0;
      while (i < n) { add(cafe && i % 2 ? 'rack_F' : 'shelf_F', x + i + 0.5, y, { w: 1.02 }); i++; }
    } else if (t === BOARD) { const n = run(); wall.push({ k: 'cork', x: x + n / 2, y }); }
    else if (t === TV) {
      const n = run(); wall.push({ k: 'chart', x: x + n / 2, y });
      if (n >= 5) { wall.push({ k: 'wmap', x: x + 1, y }); wall.push({ k: 'clock', x: x + n - 1, y }); }
    } else if (t === PICTURE) { seen.add(key(x, y)); wall.push({ k: pick(['mount', 'geo', 'wmap', 'mirror'], x, y), x: x + 0.5, y }); }
    else if (t === TABLE) {
      let w = 1, h = 1; while (at(x + w, y) === TABLE && free(x + w, y)) w++;
      for (;;) { let all = true; for (let i = 0; i < w; i++) if (at(x + i, y + h) !== TABLE || !free(x + i, y + h)) all = false; if (!all) break; h++; }
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) seen.add(key(x + i, y + j));
      if (w === 1 && h === 1) {
        const ch = at(x - 1, y) === CHAIR || at(x + 1, y) === CHAIR || at(x, y - 1) === CHAIR || at(x, y + 1) === CHAIR;
        add('rtable_F', x + 0.5, y, ch ? null : { w: 0.8 });
      } else if (w === 2 && h === 2) {
        add('rtable_F', x + 1, y + 1, { w: 1.9, fh: 2 }); add(pick(['succ', 'cake', 'fruit', 'mug'], x, y), x + 1, y, { b: y + 0.95, prop: 1 });
      } else {
        tables.push({ x, y, w, h });
        const top = y + 0.05 + (h - 0.1) * 0.42;            // linha de baixo do tampo
        if (w >= 3) for (let i = 0; i < w; i += 2) add(pick(['laptop', 'papers', 'mug', 'books', 'succ', 'penc', 'laptop'], x + i, y), x + i + 0.5 + (hash(x + i, y + 3) % 5 - 2) * 0.06, y, { b: top - (h > 1 ? 0.06 + (hash(x + i, y + 9) % 3) * 0.14 : 0.03), prop: 1 });
        else add(pick(['succ', 'mug', 'books', 'cake', 'fruit'], x, y), x + w / 2, y, { b: top - 0.05, prop: 1 });
        if (w >= 5 && h > 1) add('phone', x + w / 2, y, { b: top - 0.2, prop: 1 });
      }
    }
  }
  objs.forEach((o) => { o.bot = o.b != null ? o.b + 0.6 : o.y + 1; });
  objs.sort((a, b) => a.bot - b.bot || a.x - b.x);
  // mapa "limpo" para o desenho de base: só piso, paredes, janelas e capachos
  const g2 = g.map((r) => r.map((t) => t === WALL || t === WINDOW || t === MAT ? t : t === BOARD || t === TV || t === PICTURE ? WALL : FLOOR));
  c.objs = objs; c.walls = wall; c.floors = floor; c.tables = tables;
  c.strip = { id: m.id, w: m.w, h: m.h, g: g2, theme: m.theme, zones: m.zones };
  return c;
}

/* ---------- desenho ---------- */
function rect(o) {
  const r = AT[o.k]; if (!r) return null;
  const w = o.w || r[2] / D, h = w * r[3] / r[2], b = o.b != null ? o.b : o.y + 1 - (o.dy == null ? 0.07 : o.dy);
  return { r, l: o.x - w / 2, t: b - h, w, h };
}
function sprite(c, o) { const q = rect(o); if (q) c.drawImage(img, q.r[0], q.r[1], q.r[2], q.r[3], q.l, q.t, q.w, q.h); }
function nine(c, r, x, y, w, h) {
  const si = Math.round(Math.min(r[2], r[3]) * 0.24), di = Math.min(0.62, w / 2.2, h / 2.2), sx = [r[0], r[0] + si, r[0] + r[2] - si], sw = [si, r[2] - 2 * si, si], sy = [r[1], r[1] + si, r[1] + r[3] - si], sh = [si, r[3] - 2 * si, si];
  const dx = [x, x + di, x + w - di], dw = [di, w - 2 * di, di], dy = [y, y + di, y + h - di], dh = [di, h - 2 * di, di];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) c.drawImage(img, sx[i], sy[j], sw[i], sh[j], dx[i] - 0.004, dy[j] - 0.004, dw[i] + 0.008, dh[j] + 0.008);
}
function floorPiece(c, f) {
  const r = AT[f.k]; if (!r) return;
  if (f.tile) {
    c.save(); c.beginPath(); if (c.roundRect) c.roundRect(f.x, f.y, f.w, f.h, 0.35); else c.rect(f.x, f.y, f.w, f.h); c.clip();
    for (let j = 0; j < f.h; j += 2) for (let i = 0; i < f.w; i += 2) c.drawImage(img, r[0] + 1, r[1] + 1, r[2] - 2, r[3] - 2, f.x + i - 0.004, f.y + j - 0.004, 2.008, 2.008);
    c.restore(); c.strokeStyle = 'rgba(38,55,70,.55)'; c.lineWidth = 0.06; c.beginPath(); if (c.roundRect) c.roundRect(f.x, f.y, f.w, f.h, 0.35); else c.rect(f.x, f.y, f.w, f.h); c.stroke();
  } else if (f.rot) {
    c.save(); c.translate(f.x + f.w / 2, f.y + f.h / 2); c.rotate(Math.PI / 2); c.drawImage(img, r[0], r[1], r[2], r[3], -f.h / 2 + 0.1, -f.w / 2 + 0.08, f.h - 0.2, f.w - 0.16); c.restore();
  } else if (f.three) {
    const k = f.h / (r[3] / D), a = Math.round(r[2] * 0.3), mid = (r[2] - 2 * a) / D * k, side = (f.w - mid) / 2;
    c.drawImage(img, r[0], r[1], a, r[3], f.x, f.y, side + 0.01, f.h);
    c.drawImage(img, r[0] + a, r[1], r[2] - 2 * a, r[3], f.x + side, f.y, mid, f.h);
    c.drawImage(img, r[0] + r[2] - a, r[1], a, r[3], f.x + side + mid - 0.01, f.y, side + 0.01, f.h);
  } else if (f.nine) nine(c, r, f.x + 0.06, f.y + 0.06, f.w - 0.12, f.h - 0.12);
  else c.drawImage(img, r[0], r[1], r[2], r[3], f.x, f.y, f.w, f.h);
}
function table(c, t) {
  const r = AT.mtable_F;
  if (r) {
    const H = t.h - 0.1, k = H / (r[3] / D), a = Math.round(r[2] * 0.2), cap = Math.min(a / D * k, t.w / 2 - 0.05), x0 = t.x + 0.02, W = t.w - 0.04, y0 = t.y + 0.05;
    c.fillStyle = 'rgba(22,32,48,.17)'; c.beginPath(); c.ellipse(t.x + t.w / 2, y0 + H - 0.03, W * 0.48, 0.14, 0, 0, 7); c.fill();
    c.drawImage(img, r[0], r[1], a, r[3], x0, y0, cap + 0.01, H);
    c.drawImage(img, r[0] + a, r[1], r[2] - 2 * a, r[3], x0 + cap, y0, W - 2 * cap, H);
    c.drawImage(img, r[0] + r[2] - a, r[1], a, r[3], x0 + W - cap - 0.01, y0, cap + 0.01, H);
    return;
  }
  const x = t.x + 0.06, y = t.y + 0.08, w = t.w - 0.12, h = t.h - 0.5, rr = (a, b, ww, hh, r, col) => { c.fillStyle = col; c.beginPath(); if (c.roundRect) c.roundRect(a, b, ww, hh, r); else c.rect(a, b, ww, hh); c.fill(); };
  rr(x + 0.06, t.y + t.h - 0.3, w, 0.26, 0.08, 'rgba(25,35,50,.2)');
  c.fillStyle = '#3d4b5b'; [x + 0.1, x + w - 0.22].forEach((a) => c.fillRect(a, y + h, 0.12, 0.34));
  rr(x - 0.02, y - 0.02, w + 0.04, h + 0.26, 0.1, '#263746');
  rr(x, y + h - 0.04, w, 0.24, 0.06, '#8c6a4c'); rr(x, y, w, h, 0.07, '#c69a6c');
  c.fillStyle = '#b98b5d'; for (let a = y + 0.34; a < y + h - 0.08; a += 0.34) c.fillRect(x + 0.04, a, w - 0.08, 0.03);
  c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x + 0.06, y + 0.04, w - 0.12, 0.05);
}
function compose(m, P, isWall) {
  const sc = scene(m), base = window.SALINHA_ARTE.render(sc.strip, 16, isWall);
  const bg = mk(m.w * P, m.h * P), fg = mk(m.w * P, m.h * P), c = bg.getContext('2d'), f = fg.getContext('2d');
  c.imageSmoothingEnabled = false; c.drawImage(base, 0, 0, bg.width, bg.height);
  [c, f].forEach((q) => { q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.setTransform(P, 0, 0, P, 0, 0); });
  sc.floors.forEach((p) => floorPiece(c, p));
  sc.walls.forEach((o) => {
    const r = AT[o.k]; if (!r) return;
    let w = o.w || r[2] / D, h = w * r[3] / r[2]; if (h > 0.9) { w *= 0.9 / h; h = 0.9; }
    c.drawImage(img, r[0], r[1], r[2], r[3], o.x - w / 2, o.y + 0.52 - h / 2, w, h);
  });
  sc.tables.forEach((t) => table(c, t));
  sc.objs.forEach((o) => {
    const q = rect(o); if (!q) return;
    if (!o.prop) { c.fillStyle = 'rgba(22,32,48,.17)'; c.beginPath(); c.ellipse(o.x, q.t + q.h - 0.04, q.w * 0.46, Math.min(0.16, q.w * 0.12), 0, 0, 7); c.fill(); }
    c.drawImage(img, q.r[0], q.r[1], q.r[2], q.r[3], q.l, q.t, q.w, q.h);
    const cut = o.y + 1 - (o.fh || 1);
    if (o.fgLow) { const k = o.fgLow; f.drawImage(img, q.r[0], q.r[1] + q.r[3] * (1 - k), q.r[2], q.r[3] * k, q.l, q.t + q.h * (1 - k), q.w, q.h * k); }
    else if (!o.nofg && !o.prop && q.t < cut - 0.02) { const k = Math.min(1, (cut - q.t) / q.h); f.drawImage(img, q.r[0], q.r[1], q.r[2], q.r[3] * k, q.l, q.t, q.w, q.h * k); }
  });
  sc.hang.forEach((o) => { const r = AT.pendant; if (r) { const w = 0.65, h = w * r[3] / r[2]; f.drawImage(img, r[0], r[1], r[2], r[3], o.x - w / 2, o.y - 1.3, w, h); } });
  return { bg, fg };
}
let cur = null;                                           // camadas do mapa em que se está
function render(m, px, isWall) {
  if (!ok || !window.SALINHA_ARTE || !m.cena) return null;
  try {
    if (px >= 32) { if (!cur || cur.id !== m.id || cur.P !== px) { const L = compose(m, px, isWall); cur = { id: m.id, P: px, bg: L.bg, fg: L.fg }; } return cur.bg; }
    const L = cur && cur.id === m.id ? cur : compose(m, 32, isWall), o = mk(m.w * px, m.h * px), c = o.getContext('2d');
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(L.bg, 0, 0, o.width, o.height); c.drawImage(L.fg, 0, 0, o.width, o.height);
    return o;
  } catch (e) { console.warn('cenario', e); return null; }
}
// Quantos pixels por quadradinho o mapa é pré-desenhado (sempre um divisor inteiro do zoom da tela)
function px(m, s) { if (!ok || !m.cena) return 0; return m.w * m.h * s * s > 9e6 ? (s % 48 === 0 ? 48 : 32) : s; }
// Parte alta dos objetos, por cima dos bonecos
function over(c, m, ox, oy, s, zone) {
  if (!ok || !cur || cur.id !== m.id) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.imageSmoothingEnabled = false;
  if (zone) { c.beginPath(); c.rect(ox + zone.x * s, oy + (zone.y - 1) * s, zone.w * s, (zone.h + 1) * s); c.clip(); }
  c.drawImage(cur.fg, ox, oy, m.w * s, m.h * s); c.restore();
}
function animate(c, m, t, x0, y0, x1, y1, people) {
  if (!ok || !m.cena) return window.SALINHA_ARTE.animate(c, m, t, x0, y0, x1, y1, people);
  const at = (x, y) => (m.g[y] || [])[x];
  for (let ty = Math.max(0, y0); ty < Math.min(m.h, y1); ty++) for (let tx = Math.max(0, x0); tx < Math.min(m.w, x1); tx++) {
    if (at(tx, ty) !== WINDOW) continue; const b = at(tx, ty + 1); if (b === WALL || (b >= WINDOW && b <= PICTURE)) continue;
    c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(tx + (2 + (Math.floor(t / 420) + tx * 7 + ty * 13) % 11) / 16, ty + 0.5, 0.125, 0.0625);
  }
  m.cena.glow.forEach(([x, y, r], i) => {
    if (x < x0 - 2 || x > x1 + 2 || y < y0 - 2 || y > y1 + 2) return;
    const a = 0.2 + 0.05 * Math.sin(t / 520 + i * 1.7), gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,224,150,' + a.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,224,150,0)');
    c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  });
}
window.SALINHA_CENA = { ready, render, px, over, animate, seat, on: () => ok };
})();

// Décima primeira rodada: zoom e câmera que arrasta, correr (Shift) e pular (Espaço), círculo de voz e marcador de
// destino novos, prévia do boneco em alta resolução, botões de canto (zoom, tela cheia, pulo).
const R = String.raw;
export const app = [
// ---- estado ----
[R`let map, mapCv, prePx = 0, cv, ctx, dpr = 1, S = 48, cam = { ox: 0, oy: 0 }, mm = null;`,
 R`let map, mapCv, prePx = 0, cv, ctx, dpr = 1, S = 48, cam = { ox: 0, oy: 0 }, mm = null;
let zoomN = null, runKey = false, joyRun = false, dragging = false;
const pan = { x: 0, y: 0 }, ZOOMS = [32, 48, 64, 96, 144], RUN_MS = 85;
const digitando = () => { const a = document.activeElement; return !!a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || a.isContentEditable); };
const correndo = () => (runKey && !digitando()) || joyRun;
function pular() {
  const a = document.activeElement; if (a && a.tagName === 'BUTTON') a.blur();
  if (!me || !map || $('#game').hidden) return;
  const t = performance.now(), tl = (map.g[me.y] || [])[me.x];
  if ((me.jump && t - me.jump < 430) || (!me.moving && (tl === CHAIR || tl === SOFA || tl === PUFF))) return;
  me.jump = t; send({ k: 'jump' });
}
function zoomBy(d) {
  const i = clamp(ZOOMS.indexOf(S) + d, 0, ZOOMS.length - 1); if (ZOOMS[i] === S) return;
  zoomN = i; store.set('zoom', i); resize();
}
API.zoom = zoomBy; API.jump = pular;`],
// ---- zoom escolhido pela pessoa (fica guardado no aparelho) ----
[R`S = raw < 56 ? 48 : raw < 80 ? 64 : 96;`,
 R`const S0 = raw < 56 ? 48 : raw < 80 ? 64 : 96; if (zoomN == null) zoomN = store.get('zoom', null);
  S = (zoomN == null ? S0 : ZOOMS[clamp(zoomN, 0, ZOOMS.length - 1)]) || S0;`],
// ---- câmera: segue o boneco, mas dá para arrastar; quando ele anda, ela volta ----
[R`  const cx = map.w <= vw ? map.w / 2 : clamp(me.rx + 0.5, vw / 2, map.w - vw / 2);
  const cy = map.h <= vh ? map.h / 2 : clamp(me.ry + 0.5, vh / 2 - 1, map.h - vh / 2 + 2);`,
 R`  if (me.moving && !dragging) { pan.x *= 0.86; pan.y *= 0.86; if (Math.abs(pan.x) + Math.abs(pan.y) < 0.02) pan.x = pan.y = 0; }
  const bx = map.w <= vw ? map.w / 2 : clamp(me.rx + 0.5, vw / 2, map.w - vw / 2), by = map.h <= vh ? map.h / 2 : clamp(me.ry + 0.5, vh / 2 - 1, map.h - vh / 2 + 2);
  const cx = map.w <= vw ? bx : clamp(bx + pan.x, vw / 2, map.w - vw / 2), cy = map.h <= vh ? by : clamp(by + pan.y, vh / 2 - 1, map.h - vh / 2 + 2);
  pan.x = cx - bx; pan.y = cy - by;`],
// ---- círculo do alcance da voz: disco suave, borda que respira e um brilho girando; fica verde em conversa ----
[R`    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 0.035; c.setLineDash([0.16, 0.16]);
    c.beginPath(); c.arc(me.rx + 0.5, me.ry + 0.5, R_IN, 0, 7); c.stroke(); c.setLineDash([]);`,
 R`    let conv = false; for (const q of peers.values()) if (q.linked) { conv = true; break; }
    const gx = me.rx + 0.5, gy = me.ry + 0.5, cor = conv ? '95,211,156' : '190,205,255', gr = c.createRadialGradient(gx, gy, R_IN * 0.5, gx, gy, R_IN);
    gr.addColorStop(0, 'rgba(' + cor + ',0)'); gr.addColorStop(0.8, 'rgba(' + cor + ',.06)'); gr.addColorStop(1, 'rgba(' + cor + ',.17)');
    c.fillStyle = gr; c.beginPath(); c.arc(gx, gy, R_IN, 0, 7); c.fill();
    c.strokeStyle = 'rgba(' + cor + ',' + (0.42 + 0.14 * Math.sin(now / 800)).toFixed(3) + ')'; c.lineWidth = 0.035; c.beginPath(); c.arc(gx, gy, R_IN, 0, 7); c.stroke();
    const a0 = (now / 1500) % 6.2832; c.lineCap = 'round'; c.lineWidth = 0.06;
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(gx, gy, R_IN, a0, a0 + 0.55); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(gx, gy, R_IN, a0 + 3.1416, a0 + 3.5); c.stroke(); c.lineCap = 'butt';`],
// ---- marcador de destino: brilho no chão, anéis pulsando e uma setinha quicando ----
[R`  if (me.goal) { c.fillStyle = 'rgba(242,184,75,' + (0.35 + 0.2 * Math.sin(now / 150)) + ')'; c.beginPath(); c.ellipse(me.goal[0] + 0.5, me.goal[1] + 0.6, 0.3, 0.2, 0, 0, 7); c.fill(); }`,
 R`  if (me.goal) {
    const gx = me.goal[0] + 0.5, gy = me.goal[1] + 0.62, ph = (now % 1100) / 1100, up = 0.5 + 0.09 * Math.sin(now / 170);
    c.save(); c.translate(gx, gy); c.scale(1, 0.55);
    const g2 = c.createRadialGradient(0, 0, 0, 0, 0, 0.55); g2.addColorStop(0, 'rgba(242,184,75,.5)'); g2.addColorStop(1, 'rgba(242,184,75,0)');
    c.fillStyle = g2; c.beginPath(); c.arc(0, 0, 0.55, 0, 7); c.fill();
    c.lineWidth = 0.055; c.strokeStyle = 'rgba(255,214,128,.95)'; c.beginPath(); c.arc(0, 0, 0.27, 0, 7); c.stroke();
    c.lineWidth = 0.04; c.strokeStyle = 'rgba(242,184,75,' + (0.85 * (1 - ph)).toFixed(3) + ')'; c.beginPath(); c.arc(0, 0, 0.27 + ph * 0.34, 0, 7); c.stroke();
    c.restore();
    c.fillStyle = '#f2b84b'; c.strokeStyle = 'rgba(35,26,5,.55)'; c.lineWidth = 0.03; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(gx, gy - up + 0.2); c.lineTo(gx - 0.14, gy - up); c.lineTo(gx + 0.14, gy - up); c.closePath(); c.fill(); c.stroke();
  }`],
// ---- pulo e corrida no desenho de cada boneco ----
[R`    const fx = p.rx + 0.5, fy = p.ry + 0.9;`,
 R`    const fx = p.rx + 0.5, fy = p.ry + 0.9, jt = p.jump ? (now - p.jump) / 430 : 2, jy = jt < 1 ? Math.sin(jt * Math.PI) * 0.62 : 0;`],
[R`    drawAvatar(c, fx, fy, p.look, sit ? seatDir(p.x, p.y, tl) : p.dir, now, p.moving, sit);`,
 R`    if (jy > 0) { c.fillStyle = 'rgba(0,0,0,' + (0.24 * (1 - jy)).toFixed(3) + ')'; c.beginPath(); c.ellipse(fx, fy + 0.02, 0.3 * (1 - jy * 0.4), 0.1 * (1 - jy * 0.4), 0, 0, 7); c.fill(); }
    drawAvatar(c, fx, fy - jy, p.look, sit ? seatDir(p.x, p.y, tl) : p.dir, p.run ? now * 1.75 : now, p.moving, sit);`],
// ---- passo mais curto quando corre ----
[R`    const k = (now - me.step.t0) / STEP_MS;`, R`    const k = (now - me.step.t0) / (me.step.ms || STEP_MS);`],
[R`me.step = { fx: me.x, fy: me.y, t0: now };`, R`me.run = correndo(); me.step = { fx: me.x, fy: me.y, t0: now, ms: me.run ? RUN_MS : STEP_MS };`],
[R`  me.moving = !!me.step;`, R`  me.moving = !!me.step; if (!me.moving) me.run = false;`],
// ---- os outros ficam sabendo de quem corre e de quem pula ----
[R`scr: !!scrTrack, spk: me.spk });`, R`scr: !!scrTrack, spk: me.spk, r: me.run ? 1 : 0 });`],
[R`  p.x = m.x; p.y = m.y; if (DV[m.d]) p.dir = m.d;`, R`  p.x = m.x; p.y = m.y; if (DV[m.d]) p.dir = m.d; p.run = !!m.r;`],
[R`const k = Math.min(1, (dt / STEP_MS) * 1.1 / d);`, R`const k = Math.min(1, (dt / (p.run ? RUN_MS : STEP_MS)) * 1.1 / d);`],
[R`  else emit('msg', m, p);`, R`  else if (m.k === 'jump') { if (p) p.jump = performance.now(); }
  else emit('msg', m, p);`],
// ---- teclado: nada disso vale enquanto a pessoa digita ----
[R`    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    const d = KEYS[e.code]; if (!d) return; e.preventDefault();`,
 R`    if (digitando() || e.ctrlKey || e.metaKey || e.altKey) return;
    runKey = e.shiftKey;
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) pular(); return; }
    if (e.code === 'Equal' || e.code === 'NumpadAdd') { zoomBy(1); return; }
    if (e.code === 'Minus' || e.code === 'NumpadSubtract') { zoomBy(-1); return; }
    const d = KEYS[e.code]; if (!d) return; e.preventDefault();`],
[R`  addEventListener('keyup', (e) => { const d = KEYS[e.code], i = held.indexOf(d); if (i >= 0) held.splice(i, 1); });`,
 R`  addEventListener('keyup', (e) => { runKey = e.shiftKey; const d = KEYS[e.code], i = held.indexOf(d); if (i >= 0) held.splice(i, 1); });`],
[R`  addEventListener('blur', () => { held.length = 0; });`, R`  addEventListener('blur', () => { held.length = 0; runKey = false; });`],
// ---- toque curto anda; arrastar move a câmera; dois dedos ou a rodinha dão zoom ----
[R`  cv.addEventListener('pointerdown', (e) => {
    const r = cv.getBoundingClientRect();`,
 R`  const tap = (e) => {
    const r = cv.getBoundingClientRect();`],
[R`    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  });`,
 R`    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  };
  const pts = new Map(); let pinch = 0, moved = false;
  cv.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, [e.clientX, e.clientY, e.clientX, e.clientY]); moved = pts.size > 1; pinch = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p[2], dy = e.clientY - p[3]; p[2] = e.clientX; p[3] = e.clientY;
    if (pts.size === 1) {
      if (!moved && Math.hypot(e.clientX - p[0], e.clientY - p[1]) < 8) return;
      moved = dragging = true; cv.style.cursor = 'grabbing'; pan.x -= dx * dpr / S; pan.y -= dy * dpr / S;
    } else if (pts.size === 2) {
      const v = [...pts.values()], d = Math.hypot(v[0][2] - v[1][2], v[0][3] - v[1][3]); moved = true;
      if (!pinch) pinch = d; else if (d > pinch * 1.3) { zoomBy(1); pinch = d; } else if (d < pinch / 1.3) { zoomBy(-1); pinch = d; }
    }
  });
  const solta = (e) => {
    if (!pts.delete(e.pointerId) || pts.size) return;
    const foi = moved; moved = dragging = false; cv.style.cursor = ''; if (!foi && e.type === 'pointerup') tap(e);
  };
  cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta);
  let roda = 0;
  cv.addEventListener('wheel', (e) => { e.preventDefault(); const t = performance.now(); if (t - roda < 170) return; roda = t; zoomBy(e.deltaY < 0 ? 1 : -1); }, { passive: false });`],
// ---- controle do celular: empurrar até a borda corre ----
[R`    joy = len < 12 ? null : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');`,
 R`    joy = len < 12 ? null : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    joyRun = len > 52; j.classList.toggle('corre', joyRun);`],
[R`  const end = () => { joy = null; knob.style.transform = ''; };`, R`  const end = () => { joy = null; joyRun = false; j.classList.remove('corre'); knob.style.transform = ''; };`],
// ---- botões de canto ----
[R`  j.addEventListener('pointerup', end); j.addEventListener('pointercancel', end);`,
 R`  j.addEventListener('pointerup', end); j.addEventListener('pointercancel', end);
  const canto = el('div'); canto.id = 'canto';
  const bt = (id, tt, svg, fn) => { const b = el('button'); b.id = id; b.type = 'button'; b.title = tt; b.setAttribute('aria-label', tt); b.innerHTML = "<svg viewBox='0 0 24 24'>" + svg + '</svg>'; b.onclick = () => { fn(); b.blur(); }; canto.append(b); };
  bt('bZin', 'Aproximar (tecla +)', "<circle cx='11' cy='11' r='7'/><path d='M21 21l-4.3-4.3M8 11h6M11 8v6'/>", () => zoomBy(1));
  bt('bZout', 'Afastar (tecla -)', "<circle cx='11' cy='11' r='7'/><path d='M21 21l-4.3-4.3M8 11h6'/>", () => zoomBy(-1));
  const raiz = document.documentElement, entra = raiz.requestFullscreen || raiz.webkitRequestFullscreen;
  if (entra) bt('bFull', 'Tela cheia', "<path d='M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'/>", () => { const d = document; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else { const r = entra.call(raiz); if (r && r.catch) r.catch(() => {}); } });
  bt('bPulo', 'Pular (Espaço)', "<path d='M12 19V6M6 11l6-6 6 6'/>", pular);
  $('#game').append(canto);
  if (!store.get('dicaMover', 0)) { store.set('dicaMover', 1); setTimeout(() => toast(matchMedia('(pointer: coarse)').matches ? 'Dica: arraste a tela para olhar em volta, use dois dedos para o zoom e empurre o controle até a borda para correr.' : 'Dica: Shift corre, Espaço pula, a rodinha do mouse dá zoom e arrastar move a câmera.', 7000), 2500); }`],
// ---- prévia do boneco na entrada: o dobro da resolução ----
[R`  const cv = $('#avPrev'), c = cv.getContext('2d');`, R`  const cv = $('#avPrev'), c = cv.getContext('2d'); if (cv.width !== 384) { cv.width = 384; cv.height = 480; }`],
[R`  c.setTransform(120, 0, 0, 120, 96, 224); drawAvatar(`, R`  c.setTransform(240, 0, 0, 240, 192, 448); drawAvatar(`]
];

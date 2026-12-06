// Sinuca e totó da sala de jogos. Usa a base de jogos.js (mesas, lugares, janela). Física própria, escrita aqui.
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS; if (!S || !J || J.TIPOS.pool) return;
const { el } = S, { TIPOS, publica, manda, faixa, bt, sentar, vivo, lugar, vezTxt, anuncia, final, efeito } = J;
const eu = () => S.me(), raiz = Math.sqrt;
const css = el('style');
css.textContent = `
.jg-duo{display:grid;grid-template-columns:1fr 1fr;gap:10px}.jg-duo .jg-jog{min-width:0}
.jg-mesa{position:relative;align-self:center;width:min(100%,calc((100dvh - 345px)*var(--prop,1.7)));min-width:min(100%,300px);border-radius:18px;overflow:hidden;box-shadow:0 18px 40px rgba(0,0,0,.5);touch-action:none;user-select:none;-webkit-user-select:none;line-height:0}
.jg-mesa canvas{width:100%;display:block}
.jg-jog .jg-placar{font:900 24px "Bricolage Grotesque",Nunito,system-ui,sans-serif;color:#f3f1ea}
.jg-bolas{display:flex;gap:3px;flex-wrap:wrap;justify-content:flex-end;max-width:92px}.jg-bolas s{width:10px;height:10px;border-radius:50%;box-shadow:inset 0 -2px 0 rgba(0,0,0,.28)}
.tt-chute{align-self:center;display:none}@media (pointer:coarse){.tt-chute{display:block;padding:15px 34px;font-size:17px}}
@media (max-width:560px){.jg-duo{gap:6px}.jg-jog{padding:6px 8px}.jg-jog canvas,.jg-jog .pc{display:none}}
`;
document.head.append(css);
// canvas nítido: devolve o contexto já na escala lógica (lw x lh)
function tela(cv, lw, lh) {
  const w = cv.clientWidth || 300, d = Math.min(2, window.devicePixelRatio || 1), pw = Math.round(w * d), ph = Math.round(w * lh / lw * d);
  if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  const c = cv.getContext('2d'); c.setTransform(pw / lw, 0, 0, pw / lw, 0, 0); return c;
}
const ponto = (cv, e, lw) => { const r = cv.getBoundingClientRect(), k = lw / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
function madeira(c, lw, lh, raio) {
  const g = c.createLinearGradient(0, 0, 0, lh); g.addColorStop(0, '#6b4226'); g.addColorStop(0.5, '#4f2f1a'); g.addColorStop(1, '#3a2112');
  c.fillStyle = g; c.beginPath(); c.roundRect(0, 0, lw, lh, raio); c.fill();
}

// =====================================================================================================
// SINUCA — 7 lisas, 7 listradas e a bola 8. Encaçape as suas e depois a 8.
// =====================================================================================================
const W = 200, H = 100, R = 3.1, P = 13, LW = W + 2 * P, LH = H + 2 * P;
const CACA = [[1.2, 1.2, 6.2], [W / 2, 0, 5.6], [W - 1.2, 1.2, 6.2], [1.2, H - 1.2, 6.2], [W / 2, H, 5.6], [W - 1.2, H - 1.2, 6.2]];
const BOCA = [[0, 0, 6.3], [W / 2, -2, 5.2], [W, 0, 6.3], [0, H, 6.3], [W / 2, H + 2, 5.2], [W, H, 6.3]];
const TINTA = ['#f4f5e5', '#fed201', '#002cc9', '#fd2a19', '#483a78', '#fc8916', '#009959', '#a30b1a', '#161513'];      // branca, 1 a 7, preta (cores do pacote de arte)
const grupo = (i) => (i === 0 ? 'c' : i <= 7 ? 'a' : i <= 14 ? 'b' : 'k'), NOME = { a: 'lisas', b: 'listradas' };
// posições 1-7 são as lisas (1 a 7), 8-14 as listradas (9 a 15) e a 15 é a bola 8
const numero = (i) => (i === 0 ? 0 : i <= 7 ? i : i <= 14 ? i + 1 : 8), tinta = (i) => (i === 0 ? TINTA[0] : i === 15 ? TINTA[8] : TINTA[((numero(i) - 1) % 8) + 1]);
function arruma() {
  const ordem = 'ABAAKBBABAABABB', A = [], B = []; let K = null, n = 0;
  for (let i = 0; i < 5; i++) for (let q = 0; q <= i; q++) { const p = [146 + i * R * 1.76, 50 + (q - i / 2) * (R * 2 + 0.3)], t = ordem[n++]; if (t === 'A') A.push(p); else if (t === 'B') B.push(p); else K = p; }
  return [[50, 50]].concat(A, B, [K]);
}
// ---- bolas em 3D: esfera com faixa e dois selos numerados, que gira de verdade conforme rola ----
// Os selos (números) e as cores vêm das texturas de https://github.com/Nocturnus-Media/billiards_assets (licença MIT, ver licencas-arte.txt).
const SELO = 40, PAL = [[244, 245, 229], [254, 210, 1], [0, 44, 201], [253, 42, 25], [72, 58, 120], [252, 137, 22], [0, 153, 89], [163, 11, 26], [22, 21, 19]];
let selos = null;
{ const im = new Image(); im.onload = () => { try { const t = document.createElement('canvas'); t.width = im.width; t.height = im.height; const c = t.getContext('2d', { willReadFrequently: true }); c.drawImage(im, 0, 0); if (im.width === 8 * SELO) selos = c.getImageData(0, 0, im.width, im.height).data; } catch (e) {} }; im.src = 'sinuca-bolas.webp'; }
const LUZ = (() => { const l = [-0.42, -0.55, 0.72], n = Math.hypot(l[0], l[1], l[2]), L = l.map((v) => v / n), h = [L[0], L[1], L[2] + 1], hn = Math.hypot(h[0], h[1], h[2]); return { L, H: h.map((v) => v / hn) }; })();
// gira a matriz M (mundo = M·local, em linhas) em torno do eixo (ax, ay, 0) pelo ângulo t
function gira(M, ax, ay, t) {
  const c = Math.cos(t), s = Math.sin(t), k = 1 - c, G = [c + k * ax * ax, k * ax * ay, s * ay, k * ax * ay, c + k * ay * ay, -s * ax, -s * ay, s * ax, c], o = new Array(9);
  for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) o[r * 3 + q] = G[r * 3] * M[q] + G[r * 3 + 1] * M[3 + q] + G[r * 3 + 2] * M[6 + q];
  return o;
}
// posição de descanso: selo virado para quem olha, com uma inclinação diferente em cada bola
const giroInicial = (i) => gira(gira([0, 0, -1, 0, 1, 0, 1, 0, 0], 1, 0, ((i * 37) % 11 - 5) * 0.09), 0, 1, ((i * 53) % 9 - 4) * 0.1);
// pinta a esfera da bola i (diâmetro D em pixels, raio Rp) no canvas pequeno dela
function pintaBola(e, i, D, Rp) {
  if (e.cv.width !== D) { e.cv.width = D; e.cv.height = D; }
  const c = e.cv.getContext('2d'), img = e.img && e.img.width === D ? e.img : (e.img = c.createImageData(D, D)), d = img.data, M = e.M, L = LUZ.L, Hh = LUZ.H;
  const n = numero(i), cor = PAL[i === 0 ? 0 : i === 15 ? 8 : ((n - 1) % 8) + 1], cre = PAL[0], lis = i >= 8 && i <= 14, sx = ((n - 1) % 8) * SELO, sy = n > 8 ? SELO : 0, h = D / 2;
  let p = 0;
  for (let j = 0; j < D; j++) for (let q = 0; q < D; q++, p += 4) {
    let x = (q + 0.5 - h) / Rp, y = (j + 0.5 - h) / Rp; const rr = Math.sqrt(x * x + y * y), al = (1 - rr) * Rp + 0.5;
    if (al <= 0) { d[p + 3] = 0; continue; }
    if (rr > 1) { x /= rr; y /= rr; }
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y)), lx = M[0] * x + M[3] * y + M[6] * z, ly = M[1] * x + M[4] * y + M[7] * z, lz = M[2] * x + M[5] * y + M[8] * z;
    let r = cor[0], g = cor[1], b = cor[2];
    if (lis && (ly > 0.5 || ly < -0.5)) { r = cre[0]; g = cre[1]; b = cre[2]; }
    if (i > 0 && (lx > 0.885 || lx < -0.885)) {
      const u = (lx > 0 ? -lz : lz) / 0.4656, v = ly / 0.4656, tx = Math.min(SELO - 1, Math.max(0, Math.floor((0.5 + u * 0.4875) * SELO))), ty = Math.min(SELO - 1, Math.max(0, Math.floor((0.5 + v * 0.4875) * SELO))), t = ((sy + ty) * 8 * SELO + sx + tx) * 4;
      r = selos[t]; g = selos[t + 1]; b = selos[t + 2];
    }
    const sh = 0.5 + 0.62 * Math.max(0, x * L[0] + y * L[1] + z * L[2]), sp = Math.pow(Math.max(0, x * Hh[0] + y * Hh[1] + z * Hh[2]), 42) * 200;
    d[p] = r * sh + sp; d[p + 1] = g * sh + sp; d[p + 2] = b * sh + sp; d[p + 3] = al >= 1 ? 255 : al * 255;
  }
  c.putImageData(img, 0, 0);
}
// um tique da física (120 por segundo); devolve se ainda tem bola rolando. Só usa + - * / e raiz, para dar igual em todo aparelho.
function passo(s) {
  for (let sub = 0; sub < 2; sub++) {
    for (let i = 0; i < 16; i++) {
      const q = s.b[i]; if (!q) continue; q[0] += q[2] * 0.5; q[1] += q[3] * 0.5;
      let caiu = false; for (const k of CACA) { const dx = q[0] - k[0], dy = q[1] - k[1]; if (dx * dx + dy * dy < k[2] * k[2]) { caiu = true; break; } }
      if (caiu) { if (s.ev) s.ev.push([3, i, q[0], q[1]]); s.b[i] = null; s.caiu.push(i); continue; }
      if (q[0] < R) { q[0] = R; if (q[2] < 0) { if (s.ev) s.ev.push([2, -q[2]]); q[2] = -q[2] * 0.8; } } else if (q[0] > W - R) { q[0] = W - R; if (q[2] > 0) { if (s.ev) s.ev.push([2, q[2]]); q[2] = -q[2] * 0.8; } }
      if (q[1] < R) { q[1] = R; if (q[3] < 0) { if (s.ev) s.ev.push([2, -q[3]]); q[3] = -q[3] * 0.8; } } else if (q[1] > H - R) { q[1] = H - R; if (q[3] > 0) { if (s.ev) s.ev.push([2, q[3]]); q[3] = -q[3] * 0.8; } }
    }
    for (let i = 0; i < 16; i++) { const a = s.b[i]; if (!a) continue; for (let j = i + 1; j < 16; j++) {
      const b = s.b[j]; if (!b) continue; const dx = b[0] - a[0], dy = b[1] - a[1], d2 = dx * dx + dy * dy; if (d2 >= 4 * R * R || d2 === 0) continue;
      const d = raiz(d2), nx = dx / d, ny = dy / d, sob = (2 * R - d) / 2; a[0] -= nx * sob; a[1] -= ny * sob; b[0] += nx * sob; b[1] += ny * sob;
      const rel = (a[2] - b[2]) * nx + (a[3] - b[3]) * ny; if (rel > 0) { const imp = rel * 0.98; a[2] -= nx * imp; a[3] -= ny * imp; b[2] += nx * imp; b[3] += ny * imp; if (i === 0 && s.prim == null) s.prim = j; if (s.ev) s.ev.push([1, rel]); }
    } }
  }
  let mexe = false;
  for (const q of s.b) { if (!q) continue; q[2] *= 0.9905; q[3] *= 0.9905; if (q[2] * q[2] + q[3] * q[3] < 0.0009) { q[2] = 0; q[3] = 0; } else mexe = true; }
  return mexe;
}
// resultado da tacada, pelas regras simples da casa
function apura(st, s, quem) {
  const nome = st.j[quem] ? st.j[quem].n : 'Alguém', outro = 1 - quem, falta = s.caiu.includes(0), cores = s.caiu.filter((i) => i >= 1 && i <= 14);
  st.b = s.b.map((q) => (q ? [q[0], q[1]] : 0));
  if (falta) { let x = 50; while (st.b.some((q, i) => i && q && (q[0] - x) * (q[0] - x) + (q[1] - 50) * (q[1] - 50) < 4 * R * R + 1)) x += 1.5; st.b[0] = [x, 50]; }
  if (!st.g[quem] && cores.length && !falta) { st.g[quem] = grupo(cores[0]); st.g[outro] = st.g[quem] === 'a' ? 'b' : 'a'; }
  const meu = st.g[quem], restam = meu ? st.b.filter((q, i) => q && grupo(i) === meu).length : 7, minhas = cores.filter((i) => !meu || grupo(i) === meu).length;
  st.bom = !falta && minhas ? quem : -1;
  if (s.caiu.includes(15)) { const ganhou = !falta && meu && restam === 0; st.fim = ganhou ? quem : outro; st.msg = ganhou ? nome + ' encaçapou a bola 8 e venceu!' : nome + ' derrubou a bola 8 antes da hora e perdeu.'; return; }
  if (falta) st.msg = 'Falta: a branca caiu. ' + (cores.length ? 'As bolas encaçapadas valem.' : '');
  else if (minhas) st.msg = nome + ' encaçapou ' + minhas + (minhas > 1 ? ' bolas' : ' bola') + ' e continua.';
  else st.msg = cores.length ? nome + ' encaçapou bola do adversário.' : s.prim == null ? nome + ' não acertou nenhuma bola.' : '';
  if (falta || !minhas) st.vez = outro;
}
// tacada do computador: procura a bola e a caçapa com o corte mais fácil
function miraCpu(st, quem) {
  const cue = st.b[0], meu = st.g[quem], alvoOk = (i) => { if (!st.b[i] || i === 0) return false; const g = grupo(i); if (g === 'k') return !!meu && !st.b.some((q, n) => q && grupo(n) === meu); return !meu || g === meu; };
  let melhor = null, nota = 1e9;
  for (let i = 1; i < 16; i++) { if (!alvoOk(i)) continue; const b = st.b[i];
    for (const k of BOCA) {
      const tx = k[0] - b[0], ty = k[1] - b[1], td = raiz(tx * tx + ty * ty) || 1, gx = b[0] - tx / td * 2 * R, gy = b[1] - ty / td * 2 * R, cx = gx - cue[0], cy = gy - cue[1], cd = raiz(cx * cx + cy * cy) || 1;
      const cos = (cx * tx + cy * ty) / (cd * td); if (cos < 0.35) continue;
      let livre = true; for (let n = 1; n < 16 && livre; n++) { const o = st.b[n]; if (!o || n === i) continue; const t = Math.max(0, Math.min(cd, ((o[0] - cue[0]) * cx + (o[1] - cue[1]) * cy) / cd)), px = cue[0] + cx / cd * t - o[0], py = cue[1] + cy / cd * t - o[1]; if (px * px + py * py < 4 * R * R) livre = false; }
      const v = (1 - cos) * 220 + cd * 0.25 + td * 0.35 + (livre ? 0 : 400); if (v < nota) { nota = v; melhor = [cx / cd, cy / cd, Math.min(2.7, 1.15 + (cd + td) / 150)]; }
    } }
  if (!melhor) { let i = 1; while (i < 16 && !alvoOk(i)) i++; const b = st.b[i] || [150, 50], cx = b[0] - cue[0], cy = b[1] - cue[1], cd = raiz(cx * cx + cy * cy) || 1; melhor = [cx / cd, cy / cd, 1.8]; }
  const erro = (Math.random() - 0.5) * 0.035, c = Math.cos(erro), s = Math.sin(erro);
  return [(melhor[0] * c - melhor[1] * s) * melhor[2], (melhor[0] * s + melhor[1] * c) * melhor[2]];
}
TIPOS.pool = {
  nome: 'Sinuca', icone: '🎱', acao: 'Jogar sinuca', comSom: true, sub: 'Arraste para trás e solte para dar a tacada. Encaçape as suas (lisas ou listradas) e depois a bola 8.', largura: 900, raio: 3.1,
  novo: () => ({ j: [null, null], b: arruma(), vez: 0, g: [null, null], fim: -1, msg: '', n: 0 }),
  msg(m, d) { const a = J.aberto(); if (!a || a.m !== m) return; if (d.t === 'tiro' && a.ui.tiro) a.ui.tiro(d); else if (d.t === 'mira' && a.ui.miraDe) a.ui.miraDe(d); },
  monta(corpo, m) {
    const duo = el('div', 'jg-duo'), box = el('div', 'jg-mesa'), cv = el('canvas'), nota = el('div', 'jg-nota'), status = el('div', 'jg-status'), acoes = el('div', 'jg-acoes');
    box.append(cv); box.style.setProperty('--prop', String(LW / LH)); corpo.append(duo, box, status, nota, acoes);
    const esf = [], fx = [];
    let golpe = null, cpuMira = null, nVisto = -1, sim = null, mira = null, dele = null, envioMira = 0, vezAntes = -1, fimVisto = false, vivoUI = true, cpuT = 0, antes = 0, resto = 0, chave = '';
    const st = () => m.st, jog = () => st().j.map((q) => (vivo(q) ? q : null));
    const minhaVez = () => { const j = jog(); return st().fim < 0 && !sim && j[0] && j[1] && j[st().vez].id === eu().id; };
    function atira(vx, vy) {
      const s0 = st(), quem = s0.vez; dele = null; manda(m, { t: 'tiro', v: m.v, vx, vy }); bate(s0.b[0], vx, vy);
      sim = { b: s0.b.map((q) => (q ? [q[0], q[1], 0, 0] : null)), caiu: [], ev: [], prim: null, meu: true, quem, v: m.v }; sim.b[0][2] = vx; sim.b[0][3] = vy;
    }
    function bate(q, vx, vy) { const v = raiz(vx * vx + vy * vy) || 1; golpe = { x: q[0], y: q[1], ux: vx / v, uy: vy / v, f: Math.min(1, v / 3), t: performance.now() }; efeito('taco', 0.35 + v / 4.5); }      // a estocada do taco, vista por todos
    function miraDe(d) { dele = d.x || !isFinite(d.dx) || !isFinite(d.dy) ? null : { dx: d.dx, dy: d.dy, t: performance.now() }; }      // o outro jogador mexendo o taco
    function tiro(d) {            // tacada de outra pessoa: repete a mesma física aqui
      dele = null; if ((sim && !sim.fim) || !st().b[0] || !isFinite(d.vx) || !isFinite(d.vy) || d.vx * d.vx + d.vy * d.vy > 12) return;
      bate(st().b[0], d.vx, d.vy); sim = { b: st().b.map((q) => (q ? [q[0], q[1], 0, 0] : null)), caiu: [], ev: [], prim: null, meu: false, v: m.v }; sim.b[0][2] = d.vx; sim.b[0][3] = d.vy;
    }
    function acabou() {
      if (sim.meu) { const s = sim; sim = null; if (m.v === s.v) { apura(m.st, s, s.quem); m.st.n++; publica(m); } }
      else if (sim.sai) sim = null; else sim.fim = true;          // espera o resultado oficial de quem deu a tacada (ou já chegou)
    }
    function cpu() {
      clearTimeout(cpuT); const s0 = st(), j = jog(); if (sim || s0.fim >= 0 || !j[0] || !j[1] || j[s0.vez].id !== 'cpu' || j[1 - s0.vez].id !== eu().id) return;
      const v = m.v; cpuT = setTimeout(() => { if (vivoUI && !sim && !cpuMira && m.v === v && m.st.b[0]) { const t = miraCpu(m.st, m.st.vez), f = raiz(t[0] * t[0] + t[1] * t[1]); cpuMira = { vx: t[0], vy: t[1], ux: t[0] / f, uy: t[1] / f, f: Math.min(1, f / 3), t: performance.now(), v, envio: 0 }; } }, 600);
    }
    // ---- mira: arrasta para trás (estilingue) em qualquer lugar da mesa ----
    cv.onpointerdown = (e) => { if (!minhaVez() || !st().b[0]) return; cv.setPointerCapture(e.pointerId); const p = ponto(cv, e, LW); mira = { x0: p[0], y0: p[1], dx: 0, dy: 0 }; };
    cv.onpointermove = (e) => { if (!mira) return; const p = ponto(cv, e, LW); mira.dx = mira.x0 - p[0]; mira.dy = mira.y0 - p[1]; const t = performance.now(); if (t - envioMira > 90) { envioMira = t; manda(m, { t: 'mira', dx: Math.round(mira.dx * 10) / 10, dy: Math.round(mira.dy * 10) / 10 }); } };
    cv.onpointerup = cv.onpointercancel = (e) => {
      if (!mira) return; const a = mira; mira = null; const d = raiz(a.dx * a.dx + a.dy * a.dy); if (e.type === 'pointercancel' || d < 5 || !minhaVez()) { manda(m, { t: 'mira', x: 1 }); return; }
      const f = Math.min(1, (d - 3) / 62) * 3; atira(a.dx / d * f, a.dy / d * f);
    };
    function bola(c, x, y, i) {
      const cor = tinta(i), lis = i >= 8 && i <= 14;
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + 0.8, y + 1.2, R, R * 0.9, 0, 0, 7); c.fill();
      c.save(); c.beginPath(); c.arc(x, y, R, 0, 7); c.clip();
      c.fillStyle = lis ? TINTA[0] : cor; c.fillRect(x - R, y - R, 2 * R, 2 * R);
      if (lis) { c.fillStyle = cor; c.fillRect(x - R, y - R * 0.58, 2 * R, R * 1.16); }
      const gr = c.createRadialGradient(x - R * 0.4, y - R * 0.45, R * 0.08, x, y, R * 1.08); gr.addColorStop(0, 'rgba(255,255,255,.6)'); gr.addColorStop(0.32, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.42)');
      c.fillStyle = gr; c.fillRect(x - R, y - R, 2 * R, 2 * R); c.restore();
      if (i > 0) { c.fillStyle = TINTA[0]; c.beginPath(); c.arc(x, y, R * 0.47, 0, 7); c.fill(); c.fillStyle = '#16171c'; c.font = '900 ' + (R * 0.7).toFixed(2) + 'px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(numero(i)), x, y + R * 0.05); }
    }
    function taco(c, q, ux, uy, f) {        // taco recuado atrás da branca; f de 0 a 1 é a força
      const rec = R + 2 + f * 16; c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(q[0] - ux * rec + 1, q[1] - uy * rec + 1.6); c.lineTo(q[0] - ux * (rec + 62) + 1, q[1] - uy * (rec + 62) + 1.6); c.stroke();
      c.strokeStyle = '#2a1a0e'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(q[0] - ux * rec, q[1] - uy * rec); c.lineTo(q[0] - ux * (rec + 62), q[1] - uy * (rec + 62)); c.stroke(); c.strokeStyle = '#e2b56a'; c.lineWidth = 1.7; c.stroke();
      c.strokeStyle = '#7a3b1c'; c.beginPath(); c.moveTo(q[0] - ux * (rec + 40), q[1] - uy * (rec + 40)); c.lineTo(q[0] - ux * (rec + 62), q[1] - uy * (rec + 62)); c.stroke();
      c.strokeStyle = '#f4f1e8'; c.beginPath(); c.moveTo(q[0] - ux * rec, q[1] - uy * rec); c.lineTo(q[0] - ux * (rec + 4), q[1] - uy * (rec + 4)); c.stroke(); c.strokeStyle = '#4d9bff'; c.beginPath(); c.moveTo(q[0] - ux * rec, q[1] - uy * rec); c.lineTo(q[0] - ux * (rec + 0.9), q[1] - uy * (rec + 0.9)); c.stroke(); c.lineCap = 'butt';
    }
    function desenha() {
      const c = tela(cv, LW, LH), bs = sim ? sim.b : st().b;
      madeira(c, LW, LH, 9);
      c.fillStyle = '#e6c06a'; for (let i = 1; i < 8; i++) { if (i === 4) continue; for (const y of [P * 0.42, LH - P * 0.42]) { c.beginPath(); c.arc(P + W * i / 8, y, 0.9, 0, 7); c.fill(); } }
      for (let i = 1; i < 4; i++) for (const x of [P * 0.42, LW - P * 0.42]) { c.beginPath(); c.arc(x, P + H * i / 4, 0.9, 0, 7); c.fill(); }
      c.translate(P, P);
      const g = c.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * 0.62); g.addColorStop(0, '#1f9a6c'); g.addColorStop(1, '#0d6146');
      c.fillStyle = '#0a4a36'; c.beginPath(); c.roundRect(-3.2, -3.2, W + 6.4, H + 6.4, 3); c.fill(); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(50, 0); c.lineTo(50, H); c.stroke(); c.beginPath(); c.arc(50, 50, 9, Math.PI / 2, Math.PI * 1.5); c.stroke();
      const somb = [[0, 0, W, 5, 0, 1], [0, H - 5, W, 5, 0, -1], [0, 0, 5, H, 1, 0], [W - 5, 0, 5, H, -1, 0]];      // sombra das tabelas no pano
      for (const [x, y, w, h, hx, hy] of somb) { const gs = hx ? c.createLinearGradient(hx > 0 ? x : x + w, 0, hx > 0 ? x + w : x, 0) : c.createLinearGradient(0, hy > 0 ? y : y + h, 0, hy > 0 ? y + h : y); gs.addColorStop(0, 'rgba(0,0,0,.3)'); gs.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gs; c.fillRect(x, y, w, h); }
      for (const k of BOCA) { c.fillStyle = '#3a2413'; c.beginPath(); c.arc(k[0], k[1], k[2] + 1.3, 0, 7); c.fill(); c.strokeStyle = '#c9963c'; c.lineWidth = 0.5; c.stroke(); const gp = c.createRadialGradient(k[0], k[1], 1, k[0], k[1], k[2]); gp.addColorStop(0, '#000'); gp.addColorStop(1, '#14161c'); c.fillStyle = gp; c.beginPath(); c.arc(k[0], k[1], k[2], 0, 7); c.fill(); }
      if (mira && bs[0]) {          // linha de mira, bola-fantasma e taco
        const d = raiz(mira.dx * mira.dx + mira.dy * mira.dy);
        if (d >= 5) {
          const ux = mira.dx / d, uy = mira.dy / d, q = bs[0]; let t = 400, alvo = null;
          if (ux > 0) t = Math.min(t, (W - R - q[0]) / ux); else if (ux < 0) t = Math.min(t, (R - q[0]) / ux);
          if (uy > 0) t = Math.min(t, (H - R - q[1]) / uy); else if (uy < 0) t = Math.min(t, (R - q[1]) / uy);
          for (let i = 1; i < 16; i++) { const b = bs[i]; if (!b) continue; const ox = b[0] - q[0], oy = b[1] - q[1], pr = ox * ux + oy * uy; if (pr <= 0) continue; const h2 = ox * ox + oy * oy - pr * pr; if (h2 >= 4 * R * R) continue; const tt = pr - raiz(4 * R * R - h2); if (tt < t) { t = tt; alvo = b; } }
          const gx = q[0] + ux * t, gy = q[1] + uy * t, f = Math.min(1, (d - 3) / 62);
          c.setLineDash([2.2, 2.2]); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(gx, gy); c.stroke(); c.setLineDash([]);
          c.strokeStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(gx, gy, R, 0, 7); c.stroke();
          if (alvo) { const ax = alvo[0] - gx, ay = alvo[1] - gy, ad = raiz(ax * ax + ay * ay) || 1; c.strokeStyle = 'rgba(255,214,102,.9)'; c.beginPath(); c.moveTo(alvo[0], alvo[1]); c.lineTo(alvo[0] + ax / ad * 16, alvo[1] + ay / ad * 16); c.stroke(); }
          taco(c, q, ux, uy, f);
          c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.roundRect(W / 2 - 31, H + 4.4, 62, 3.6, 1.8); c.fill(); c.fillStyle = f > 0.8 ? '#f0504f' : '#ffd24a'; c.beginPath(); c.roundRect(W / 2 - 31, H + 4.4, 62 * f, 3.6, 1.8); c.fill();
        }
      }
      if (!selos) { for (let i = 15; i >= 0; i--) { const q = bs[i]; if (q) bola(c, q[0], q[1], i); } }
      else {
        const kpx = cv.width / LW, Rp = R * kpx, D = Math.ceil(Rp * 2) + 2, lado = D / kpx;
        c.fillStyle = 'rgba(0,0,0,.3)'; for (let i = 15; i >= 0; i--) { const q = bs[i]; if (q) { c.beginPath(); c.ellipse(q[0] + 0.9, q[1] + 1.3, R, R * 0.9, 0, 0, 7); c.fill(); } }
        for (let i = 15; i >= 0; i--) {
          const q = bs[i]; let e = esf[i]; if (!q) { if (e) e.x = null; continue; }
          if (!e) e = esf[i] = { cv: document.createElement('canvas'), M: giroInicial(i), x: null, y: 0, D: 0, suja: true };
          if (e.x != null) { const dx = q[0] - e.x, dy = q[1] - e.y, dd = raiz(dx * dx + dy * dy); if (dd > 0.0005 && dd < 12) { e.M = gira(e.M, -dy / dd, dx / dd, dd / R); e.suja = true; } }
          e.x = q[0]; e.y = q[1];
          if (e.suja || e.D !== D) { pintaBola(e, i, D, Rp); e.D = D; e.suja = false; }
          c.drawImage(e.cv, q[0] - lado / 2, q[1] - lado / 2, lado, lado);
        }
      }
      const agora = performance.now();
      if (golpe) { const p = (agora - golpe.t) / 260; if (p >= 1) golpe = null; else { c.globalAlpha = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4; taco(c, [golpe.x, golpe.y], golpe.ux, golpe.uy, p < 0.3 ? golpe.f * (1 - p / 0.3) - 0.1 * (p / 0.3) : -0.1); c.globalAlpha = 1; } }
      for (let n = fx.length - 1; n >= 0; n--) {          // bola caindo na caçapa: anel dourado, a bola sumindo e o aviso subindo
        const e = fx[n], p = (agora - e.t) / 1000; if (p >= 1) { fx.splice(n, 1); continue; }
        c.strokeStyle = 'rgba(255,208,102,' + (1 - p).toFixed(2) + ')'; c.lineWidth = 1.4 * (1 - p) + 0.3; c.beginPath(); c.arc(e.x, e.y, 5 + p * 13, 0, 7); c.stroke();
        if (p < 0.35) { const k = 1 - p / 0.35; c.globalAlpha = k; c.fillStyle = tinta(e.i); c.beginPath(); c.arc(e.x, e.y, R * k, 0, 7); c.fill(); c.globalAlpha = 1; }
        const tx = Math.max(16, Math.min(W - 16, e.x)), ty = Math.max(12, Math.min(H - 6, e.y + (e.y < H / 2 ? 13 : -9))) - p * 6, txt = e.i === 0 ? 'Branca caiu!' : e.i === 15 ? 'Bola 8!' : 'Caiu a ' + numero(e.i) + '!';
        c.globalAlpha = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3; c.font = '900 5.2px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 1.4; c.strokeStyle = '#10241b'; c.strokeText(txt, tx, ty); c.fillStyle = e.i === 0 ? '#ff8a7d' : '#ffd066'; c.fillText(txt, tx, ty); c.globalAlpha = 1;
      }
      // o taco do outro jogador (sem a linha de mira, que é só de quem joga)
      if (dele && !mira && !sim && bs[0]) { if (performance.now() - dele.t > 2600) dele = null; else { const d = raiz(dele.dx * dele.dx + dele.dy * dele.dy); if (d >= 5) taco(c, bs[0], dele.dx / d, dele.dy / d, Math.min(1, (d - 3) / 62)); } }
    }
    function quadro(t) {
      if (!vivoUI) return; requestAnimationFrame(quadro);
      const dt = Math.min(0.1, (t - (antes || t)) / 1000); antes = t;
      if (cpuMira) {          // o computador recua o taco aos poucos, para dar para ver, e só então bate
        const p = Math.min(1, (t - cpuMira.t) / 1000), d = 6 + p * cpuMira.f * 62 + 3 * p;
        if (sim || m.v !== cpuMira.v) cpuMira = null;
        else if (p >= 1 && t - cpuMira.t > 1250) { const k = cpuMira; cpuMira = null; atira(k.vx, k.vy); }
        else { dele = { dx: cpuMira.ux * d, dy: cpuMira.uy * d, t }; if (t - cpuMira.envio > 100) { cpuMira.envio = t; manda(m, { t: 'mira', dx: Math.round(dele.dx * 10) / 10, dy: Math.round(dele.dy * 10) / 10 }); } }
      }
      if (sim && !sim.fim) {
        const s = sim; resto += dt * 120; let n = Math.min(40, Math.floor(resto)); resto -= Math.floor(resto); while (n-- > 0) { if (!passo(s)) { acabou(); break; } }
        if (s.ev && s.ev.length) {          // sons e efeitos do que aconteceu neste quadro
          let bola = 0, tab = 0; for (const e of s.ev) { if (e[0] === 1) bola = Math.max(bola, e[1]); else if (e[0] === 2) tab = Math.max(tab, e[1]); else { let k = BOCA[0], bd = 1e9; for (const b of BOCA) { const dd = (b[0] - e[2]) * (b[0] - e[2]) + (b[1] - e[3]) * (b[1] - e[3]); if (dd < bd) { bd = dd; k = b; } } fx.push({ x: k[0], y: k[1], i: e[1], t }); efeito('cacapa'); } }
          if (bola > 0.06) efeito('bola', 0.15 + bola / 2.2); if (tab > 0.25) efeito('tabela', 0.15 + tab / 2.5); s.ev.length = 0;
        }
      }
      desenha();
      const k = m.v + '|' + (sim ? 1 : 0) + '|' + st().j.map((q) => (vivo(q) ? q.id : '')).join(); if (k !== chave) { chave = k; hud(); }
    }
    function hud() {
      const s0 = st(), j = jog(), meu = lugar(s0);
      duo.textContent = '';
      [0, 1].forEach((i) => {
        const g0 = s0.g[i], bolas = el('div', 'jg-bolas'); if (g0) s0.b.forEach((q, n) => { if (q && grupo(n) === g0) { const p = el('s'); p.style.background = tinta(n); if (g0 === 'b') p.style.boxShadow = 'inset 0 0 0 2.5px ' + TINTA[0]; bolas.append(p); } });
        duo.append(faixa(j[i], s0.fim < 0 && !!j[0] && !!j[1] && s0.vez === i, g0 ? 'Bolas ' + NOME[g0] : 'Mesa aberta', bolas));
      });
      const solo = j[0] && j[1] && j[0].id === j[1].id, minha = s0.fim < 0 && !sim && j[0] && j[1] && j[s0.vez].id === eu().id;
      nota.textContent = s0.fim >= 0 ? '' : s0.msg || '';
      if (s0.fim >= 0) {
        const nome = j[s0.fim] ? j[s0.fim].n : 'Alguém', ganhei = meu >= 0 && !solo && s0.j[s0.fim] && s0.j[s0.fim].id === eu().id, perdi = meu >= 0 && !solo && !ganhei;
        vezTxt(status, 'forte', s0.msg || 'Fim de jogo.'); final(box, { titulo: ganhei ? 'Você venceu!' : nome + ' venceu!', sub: (s0.msg || 'Fim de jogo.') + (perdi ? ' Peça a revanche!' : ''), venceu: ganhei, perdeu: perdi }, !fimVisto); fimVisto = true;
      } else {
        final(box, null); fimVisto = false;
        if (!j[0] || !j[1]) vezTxt(status, '', !j[0] && !j[1] ? 'Sente para jogar: chame alguém, treine sozinho ou enfrente o computador.' : 'Falta um jogador. Quem estiver na sala pode sentar.');
        else if (sim) vezTxt(status, 'dele', 'Bolas rolando…');
        else if (minha) vezTxt(status, 'minha', solo ? 'Sua tacada' : 'Sua vez');
        else vezTxt(status, 'dele', 'Vez de ' + j[s0.vez].n);
        if (!sim) { if (minha && vezAntes >= 0 && vezAntes !== s0.vez && !solo) anuncia(box, 'Sua vez'); else if (minha && nVisto >= 0 && s0.n !== nVisto && s0.bom === s0.vez) anuncia(box, 'Encaçapou!', true); vezAntes = s0.vez; nVisto = s0.n; }
      }
      acoes.textContent = '';
      if (meu < 0) { const livre = j.findIndex((q) => !q); if (livre >= 0) acoes.append(bt('Sentar para jogar', 'ouro', () => sentar(m, livre))); }
      else {
        const livre = j.findIndex((q) => !q);
        if (livre >= 0) acoes.append(bt('Contra o computador', 'ouro', () => { m.st.j[livre] = { id: 'cpu', n: 'Computador' }; publica(m); }), bt('Treinar sozinho', '', () => { m.st.j[livre] = { id: eu().id, n: eu().name }; publica(m); }));
        if (s0.n > 0 || s0.fim >= 0) acoes.append(bt('Arrumar as bolas', s0.fim >= 0 ? 'ouro' : '', () => { const jj = m.st.j; m.st = TIPOS.pool.novo(); m.st.j = jj; publica(m); }));
        acoes.append(bt('Levantar', 'verm', () => { m.st.j = m.st.j.map((q) => (q && (q.id === eu().id || q.id === 'cpu') ? null : q)); publica(m); }));
      }
      cpu();
    }
    requestAnimationFrame(quadro);
    return { tiro, miraDe, espia: () => ({ dele: dele && { dx: dele.dx, dy: dele.dy }, fx: fx.length }), pinta() { if (sim && !sim.meu && sim.v !== m.v) { if (sim.fim) sim = null; else sim.sai = true; } chave = ''; }, fecha() { vivoUI = false; clearTimeout(cpuT); } };
  }
};

// =====================================================================================================
// TOTÓ — quem senta à esquerda comanda a física; o outro lado manda só a posição das barras.
// =====================================================================================================
const FW = 200, FH = 110, FP = 10, FLW = FW + 2 * FP, FLH = FH + 2 * FP, BR = 2.7, GOL0 = 37, GOL1 = 73, MW = 2.6, MH = 5.2;
// barras: [x, time, quantidade de bonecos]
const BARRAS = [[14, 0, 1], [40, 0, 2], [66, 1, 3], [92, 0, 4], [108, 1, 4], [134, 0, 3], [160, 1, 2], [186, 1, 1]];
const folga = (n) => (n === 1 ? 17 : FH / (n + 1) - MH - 1.5), baseY = (n, i) => (n === 1 ? FH / 2 : FH * (i + 1) / (n + 1));
const CORT = [['#4d9bff', '#1f5fc4'], ['#ff6b5e', '#c2352b']];
function saida(f, para) { f.b = [FW / 2, FH / 2, (para ? 1 : -1) * 0.9, (Math.random() - 0.5) * 1.4]; f.pausa = 55; f.parada = 0; }
// um tique (60 por segundo) da física do totó
function tique(f) {
  if (f.pausa > 0) { f.pausa--; return 0; }
  const b = f.b; let gol = 0;
  for (let sub = 0; sub < 2; sub++) {
    b[0] += b[2] * 0.5; b[1] += b[3] * 0.5;
    if (b[1] < BR) { b[1] = BR; f.bateu = Math.max(f.bateu || 0, Math.abs(b[3])); b[3] = Math.abs(b[3]) * 0.9; } else if (b[1] > FH - BR) { b[1] = FH - BR; f.bateu = Math.max(f.bateu || 0, Math.abs(b[3])); b[3] = -Math.abs(b[3]) * 0.9; }
    const naBoca = b[1] > GOL0 + BR * 0.4 && b[1] < GOL1 - BR * 0.4;
    if (b[0] < BR) { if (naBoca) { if (b[0] < -BR) { gol = 2; break; } } else { b[0] = BR; b[2] = Math.abs(b[2]) * 0.9; } }
    else if (b[0] > FW - BR) { if (naBoca) { if (b[0] > FW + BR) { gol = 1; break; } } else { b[0] = FW - BR; b[2] = -Math.abs(b[2]) * 0.9; } }
    for (const [x, time, n] of BARRAS) {
      if (Math.abs(b[0] - x) > MW + BR + 0.2) continue; const dir = time ? -1 : 1, des = f.u[time] * folga(n), chute = f.k[time] > 0;
      for (let i = 0; i < n; i++) {
        const my = baseY(n, i) + des, cx = Math.max(x - MW, Math.min(x + MW, b[0])), cy = Math.max(my - MH, Math.min(my + MH, b[1])), dx = b[0] - cx, dy = b[1] - cy, d2 = dx * dx + dy * dy;
        if (d2 >= BR * BR) continue;
        const forca = chute ? 3.3 : Math.max(1.25, Math.abs(b[2]) * 0.92);
        b[2] = dir * forca; b[3] = b[3] * 0.4 + (b[1] - my) * 0.16 + (f.vu[time] || 0) * folga(n) * 0.5; b[0] = x + dir * (MW + BR + 0.1);
        if (b[3] > 2.6) b[3] = 2.6; else if (b[3] < -2.6) b[3] = -2.6; f.toque = 6; f.chutou = Math.max(f.chutou || 0, forca); break;
      }
    }
  }
  if (gol) return gol;
  b[2] *= 0.996; b[3] *= 0.996;
  if (b[2] * b[2] + b[3] * b[3] < 0.02) { if (++f.parada > 70) { b[2] = (Math.random() - 0.5) * 1.6; b[3] = (Math.random() - 0.5) * 1.6; f.parada = 0; } } else f.parada = 0;
  if (f.k[0] > 0) f.k[0]--; if (f.k[1] > 0) f.k[1]--; if (f.toque > 0) f.toque--;
  return 0;
}
TIPOS.foos = {
  nome: 'Totó', icone: '⚽', acao: 'Jogar totó', comSom: true, sub: 'Mova as barras com o mouse, o dedo ou W/S. Espaço dá o chute forte. Vence quem fizer 5.', largura: 900, raio: 2.7,
  novo: () => ({ j: [null, null], g: [0, 0], fim: -1 }),
  msg(m, d) { const a = J.aberto(); if (a && a.m === m && a.ui.rede) a.ui.rede(d); },
  monta(corpo, m) {
    const duo = el('div', 'jg-duo'), box = el('div', 'jg-mesa'), cv = el('canvas'), status = el('div', 'jg-status'), chute = bt('Chutar', 'ouro tt-chute', () => chuta()), acoes = el('div', 'jg-acoes');
    box.append(cv); box.style.setProperty('--prop', String(FLW / FLH)); corpo.append(duo, box, chute, status, acoes);
    const f = { b: [FW / 2, FH / 2, 0, 0], u: [0, 0], vu: [0, 0], k: [0, 0], pausa: 0, parada: 0, toque: 0 };
    let vivoUI = true, antes = 0, resto = 0, chave = '', meuU = 0, tecl = 0, envio = 0, alvoU = [0, 0], festa = 0, fimVisto = false, golsVistos = -1;
    const st = () => m.st, jog = () => st().j.map((q) => (vivo(q) ? q : null));
    const souHost = () => { const j = jog(); return !!j[0] && j[0].id === eu().id; };
    const valendo = () => { const j = jog(); return st().fim < 0 && !!j[0] && !!j[1]; };
    function chuta() { const i = lugar(st()); if (i < 0 || !valendo()) return; f.k[i] = 12; if (!souHost()) manda(m, { t: 'u', u: meuU, c: 1 }); if (souHost() && st().j[1] && st().j[1].id === eu().id) f.k[1] = 12; }
    function rede(d) {
      if (d.t === 'u' && souHost()) { if (isFinite(d.u)) alvoU[1] = Math.max(-1, Math.min(1, d.u)); if (d.c) f.k[1] = 12; }
      else if (d.t === 'f' && !souHost() && Array.isArray(d.b) && d.b.length === 4 && d.b.every(isFinite) && Array.isArray(d.u)) {
        const meu = lugar(st());
        f.b[0] += (d.b[0] - f.b[0]) * 0.65; f.b[1] += (d.b[1] - f.b[1]) * 0.65; f.b[2] = d.b[2]; f.b[3] = d.b[3]; f.pausa = d.p | 0;
        if (Math.abs(d.b[0] - f.b[0]) > 30) { f.b[0] = d.b[0]; f.b[1] = d.b[1]; }
        alvoU[0] = d.u[0]; if (meu !== 1) alvoU[1] = d.u[1]; if (Array.isArray(d.c)) { if (d.c[0]) f.k[0] = 10; if (d.c[1] && meu !== 1) f.k[1] = 10; }
      }
    }
    cv.onpointerdown = cv.onpointermove = (e) => { if (lugar(st()) < 0) return; if (e.type === 'pointerdown') { try { cv.setPointerCapture(e.pointerId); } catch (x) {} } const p = ponto(cv, e, FLW); meuU = Math.max(-1, Math.min(1, ((p[1] - FP) / FH - 0.5) * 2.5)); };
    function tecla(e) {
      const on = e.type === 'keydown';
      if (e.code === 'KeyW' || e.code === 'ArrowUp') { tecl = on ? -1 : tecl === -1 ? 0 : tecl; e.preventDefault(); }
      else if (e.code === 'KeyS' || e.code === 'ArrowDown') { tecl = on ? 1 : tecl === 1 ? 0 : tecl; e.preventDefault(); }
      else if (e.code === 'Space') { e.preventDefault(); if (on && !e.repeat) chuta(); }
    }
    function cpu() {          // o computador leva a barra mais próxima da bola até ela, sem pressa
      let melhor = null, bd = 1e9; for (const [x, time, n] of BARRAS) { if (time !== 1) continue; const d = Math.abs(x - f.b[0]) + (f.b[0] > x ? 12 : 0); if (d < bd) { bd = d; melhor = [x, n]; } }
      const [x, n] = melhor; let alvo = 0, md = 1e9; for (let i = 0; i < n; i++) { const d = f.b[1] - baseY(n, i); if (Math.abs(d) < Math.abs(md)) md = d; } alvo = Math.max(-1, Math.min(1, md / folga(n)));
      alvoU[1] += Math.max(-0.045, Math.min(0.045, alvo - alvoU[1])); if (Math.abs(f.b[0] - x) < 9 && f.b[0] < x + 2 && Math.random() < 0.08) f.k[1] = 12;
    }
    function desenha() {
      const c = tela(cv, FLW, FLH); madeira(c, FLW, FLH, 9); c.translate(FP, FP);
      for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#2f9a54' : '#37a85d'; c.fillRect(i * FW / 10, 0, FW / 10 + 0.3, FH); }
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.8; c.strokeRect(0.4, 0.4, FW - 0.8, FH - 0.8); c.beginPath(); c.moveTo(FW / 2, 0); c.lineTo(FW / 2, FH); c.stroke(); c.beginPath(); c.arc(FW / 2, FH / 2, 13, 0, 7); c.stroke();
      c.strokeRect(0.4, GOL0 - 10, 24, GOL1 - GOL0 + 20); c.strokeRect(FW - 24.4, GOL0 - 10, 24, GOL1 - GOL0 + 20);
      c.fillStyle = '#0c0e14'; c.fillRect(-FP + 2.5, GOL0, FP - 2.5, GOL1 - GOL0); c.fillRect(FW, GOL0, FP - 2.5, GOL1 - GOL0);
      c.fillStyle = CORT[0][0]; c.fillRect(-1.2, GOL0, 1.2, GOL1 - GOL0); c.fillStyle = CORT[1][0]; c.fillRect(FW, GOL0, 1.2, GOL1 - GOL0);
      const b = f.b; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(b[0] + 0.8, b[1] + 1.2, BR, BR * 0.9, 0, 0, 7); c.fill();
      const gb = c.createRadialGradient(b[0] - 1, b[1] - 1, 0.4, b[0], b[1], BR); gb.addColorStop(0, '#ffffff'); gb.addColorStop(1, '#cfd3dc'); c.fillStyle = gb; c.beginPath(); c.arc(b[0], b[1], BR, 0, 7); c.fill();
      for (const [x, time, n] of BARRAS) {
        const des = f.u[time] * folga(n), dir = time ? -1 : 1, kk = f.k[time] > 0 ? 2.2 : 0;
        const gm = c.createLinearGradient(x - 1, 0, x + 1, 0); gm.addColorStop(0, '#f1f3f8'); gm.addColorStop(1, '#8e94a6'); c.fillStyle = gm; c.fillRect(x - 0.9, -FP, 1.8, FLH);
        c.fillStyle = '#20232e'; c.beginPath(); c.roundRect(x - 1.8, time ? FH + 3 : -FP + 0.5, 3.6, FP - 3.5, 1.4); c.fill();
        for (let i = 0; i < n; i++) {
          const y = baseY(n, i) + des;
          c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.roundRect(x - MW + 0.9, y - MH + 1.2, MW * 2, MH * 2, 2); c.fill();
          c.fillStyle = CORT[time][1]; c.beginPath(); c.roundRect(x - MW + dir * kk, y - MH, MW * 2, MH * 2, 2); c.fill();
          c.fillStyle = CORT[time][0]; c.beginPath(); c.roundRect(x - MW + dir * kk, y - MH, MW * 2, MH * 2 - 1.6, 2); c.fill();
          c.fillStyle = '#f2d2b0'; c.beginPath(); c.arc(x + dir * kk * 0.4, y, 1.9, 0, 7); c.fill();
        }
      }
      if (festa > 0) { c.fillStyle = 'rgba(12,14,24,' + Math.min(0.55, festa / 40) + ')'; c.fillRect(0, 0, FW, FH); c.fillStyle = '#ffd24a'; c.font = '900 26px "Bricolage Grotesque", Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GOOOL!', FW / 2, FH / 2); }
    }
    function quadro(t) {
      if (!vivoUI) return; requestAnimationFrame(quadro);
      const dt = Math.min(0.1, (t - (antes || t)) / 1000); antes = t; resto += dt * 60; let n = Math.min(8, Math.floor(resto)); resto -= Math.floor(resto);
      const meu = lugar(st()), host = souHost(), joga = valendo();
      while (n-- > 0) {
        if (tecl) meuU = Math.max(-1, Math.min(1, meuU + tecl * 0.06));
        if (host) { alvoU[0] = meuU; const j1 = st().j[1]; if (j1 && j1.id === 'cpu') cpu(); else if (j1 && j1.id === eu().id) alvoU[1] = meuU; } else if (meu === 1) alvoU[1] = meuU;
        for (const i of [0, 1]) { const a = f.u[i]; f.u[i] += Math.max(-0.11, Math.min(0.11, alvoU[i] - a)); f.vu[i] = f.u[i] - a; }
        if (festa > 0) festa--;
        if (!joga) continue;
        const gol = tique(f);
        if (gol && host) { const s0 = m.st; s0.g[gol - 1]++; festa = 50; efeito('gol'); golsVistos = s0.g[0] + s0.g[1]; if (s0.g[gol - 1] >= 5) s0.fim = gol - 1; saida(f, gol === 2); publica(m); }
        else if (gol) { f.b[0] = Math.max(-BR, Math.min(FW + BR, f.b[0])); f.b[2] = 0; f.b[3] = 0; }
      }
      if (f.chutou) { efeito('chute', f.chutou / 3.3); f.chutou = 0; } if (f.bateu) { if (f.bateu > 0.3) efeito('parede', f.bateu / 2.5); f.bateu = 0; }
      if (joga && t - envio > 115) { envio = t; if (host) manda(m, { t: 'f', b: f.b.map((v) => Math.round(v * 100) / 100), u: [Math.round(f.u[0] * 100) / 100, Math.round(alvoU[1] * 100) / 100], c: [f.k[0] > 6 ? 1 : 0, f.k[1] > 6 ? 1 : 0], p: f.pausa }); else if (meu === 1) manda(m, { t: 'u', u: Math.round(meuU * 100) / 100 }); }
      desenha();
      const k = m.v + '|' + st().j.map((q) => (vivo(q) ? q.id : '')).join(); if (k !== chave) { const gs = st().g[0] + st().g[1]; if (golsVistos >= 0 && gs > golsVistos) { festa = 45; efeito('gol'); } golsVistos = gs; chave = k; hud(); }
    }
    function hud() {
      const s0 = st(), j = jog(), meu = lugar(s0);
      duo.textContent = '';
      [0, 1].forEach((i) => { const cor = el('span', 'cor'), pl = el('span', 'jg-placar', String(s0.g[i])); cor.style.background = CORT[i][0]; duo.append(faixa(j[i], false, i ? 'Vermelho, ataca para a esquerda' : 'Azul, ataca para a direita', [cor, pl])); });
      if (s0.fim >= 0) {
        const nome = j[s0.fim] ? j[s0.fim].n : s0.fim ? 'Vermelho' : 'Azul', placar = s0.g[s0.fim] + ' a ' + s0.g[1 - s0.fim], ganhei = meu === s0.fim, perdi = meu >= 0 && !ganhei;
        vezTxt(status, 'forte', nome + ' venceu por ' + placar + '!'); final(box, { titulo: ganhei ? 'Você venceu!' : nome + ' venceu!', sub: 'Placar final: ' + placar + (perdi ? '. Peça a revanche!' : ''), venceu: ganhei, perdeu: perdi }, !fimVisto); fimVisto = true;
      } else {
        final(box, null); fimVisto = false;
        if (!j[0] && !j[1]) vezTxt(status, '', 'Sente para jogar: chame alguém ou enfrente o computador.');
        else if (!j[0] || !j[1]) vezTxt(status, '', 'Falta um jogador. Quem estiver na sala pode sentar.');
        else vezTxt(status, 'dele', meu < 0 ? 'Assistindo a partida' : meu === 0 ? 'Você é o AZUL · ataque para a direita →' : '← Você é o VERMELHO · ataque para a esquerda');
      }
      acoes.textContent = '';
      if (meu < 0) { const livre = j.findIndex((q) => !q); if (livre >= 0) acoes.append(bt('Sentar para jogar', 'ouro', () => { if (livre === 1 && !j[0]) sentar(m, 0); else sentar(m, livre); })); }
      else {
        if (!j[1] && meu === 0) acoes.append(bt('Contra o computador', 'ouro', () => { m.st.j[1] = { id: 'cpu', n: 'Computador' }; m.st.g = [0, 0]; m.st.fim = -1; saida(f, Math.random() < 0.5); publica(m); }));
        if (s0.fim >= 0 || s0.g[0] + s0.g[1] > 0) acoes.append(bt('Nova partida', s0.fim >= 0 ? 'ouro' : '', () => { m.st.g = [0, 0]; m.st.fim = -1; saida(f, Math.random() < 0.5); publica(m); }));
        acoes.append(bt('Levantar', 'verm', sair));
      }
      if (souHost() && valendo() && f.b[2] === 0 && f.b[3] === 0 && !f.pausa) saida(f, Math.random() < 0.5);
    }
    // quem levanta ou fecha a janela libera o lugar; se era quem comandava a física, o outro passa para a esquerda
    function sair() {
      const s0 = m.st, i = lugar(s0); if (i < 0) return;
      s0.j = s0.j.map((q) => (q && (q.id === eu().id || q.id === 'cpu') ? null : q)); if (!s0.j[0] && s0.j[1]) { s0.j = [s0.j[1], null]; s0.g = [0, 0]; s0.fim = -1; }
      publica(m);
    }
    requestAnimationFrame(quadro);
    return { rede, tecla, espia: () => ({ u: f.u.slice(), b: f.b.slice() }), pinta() { chave = ''; }, fecha() { vivoUI = false; sair(); } };
  }
};
})();

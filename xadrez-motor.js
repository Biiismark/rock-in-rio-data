// Adversário de xadrez da Salinha: roda num "worker" (fora da tela, sem travar o jogo).
// Busca alfa-beta com aprofundamento progressivo, tabelas de posição por peça, lances de captura até a posição acalmar
// e níveis: 1 fácil, 2 médio, 3 difícil. As regras vêm do chess.js (BSD), o mesmo arquivo do tabuleiro.
import { Chess } from './xadrez-regras.js';

const VAL = { p: 100, n: 320, b: 335, r: 500, q: 920, k: 0 };
// tabelas do ponto de vista das brancas, linha 0 = 8ª fileira
const T = {
  p: [0, 0, 0, 0, 0, 0, 0, 0, 60, 60, 60, 60, 60, 60, 60, 60, 14, 16, 24, 32, 32, 24, 16, 14, 6, 8, 12, 26, 26, 12, 8, 6, 2, 2, 6, 22, 22, 6, 2, 2, 4, -2, -6, 4, 4, -6, -2, 4, 4, 8, 8, -18, -18, 8, 8, 4, 0, 0, 0, 0, 0, 0, 0, 0],
  n: [-50, -38, -30, -30, -30, -30, -38, -50, -38, -18, 0, 4, 4, 0, -18, -38, -30, 4, 12, 16, 16, 12, 4, -30, -30, 6, 16, 22, 22, 16, 6, -30, -30, 2, 16, 22, 22, 16, 2, -30, -30, 6, 12, 16, 16, 12, 6, -30, -38, -18, 2, 6, 6, 2, -18, -38, -50, -36, -30, -30, -30, -30, -36, -50],
  b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 6, 10, 10, 6, 0, -10, -10, 6, 6, 12, 12, 6, 6, -10, -10, 0, 12, 12, 12, 12, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 6, 0, 0, 0, 0, 6, -10, -20, -10, -12, -10, -10, -12, -10, -20],
  r: [0, 0, 0, 0, 0, 0, 0, 0, 6, 12, 12, 12, 12, 12, 12, 6, -4, 0, 0, 0, 0, 0, 0, -4, -4, 0, 0, 0, 0, 0, 0, -4, -4, 0, 0, 0, 0, 0, 0, -4, -4, 0, 0, 0, 0, 0, 0, -4, -4, 0, 0, 0, 0, 0, 0, -4, 0, 0, 2, 8, 8, 4, 0, 0],
  q: [-20, -10, -10, -4, -4, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 4, 4, 4, 4, 0, -10, -4, 0, 4, 4, 4, 4, 0, -4, 0, 0, 4, 4, 4, 4, 0, -4, -10, 4, 4, 4, 4, 4, 0, -10, -10, 0, 4, 0, 0, 0, 0, -10, -20, -10, -10, -4, -4, -10, -10, -20],
  k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 16, 16, 0, -6, -6, 0, 16, 16, 18, 28, 10, -4, 0, 8, 30, 18],
  kf: [-50, -36, -28, -20, -20, -28, -36, -50, -28, -18, -6, 0, 0, -6, -18, -28, -28, -6, 18, 26, 26, 18, -6, -28, -28, -6, 26, 36, 36, 26, -6, -28, -28, -6, 26, 36, 36, 26, -6, -28, -28, -6, 18, 26, 26, 18, -6, -28, -28, -28, 0, 0, 0, 0, -28, -28, -50, -30, -30, -30, -30, -30, -30, -50]
};
let nos = 0, limite = 0, parou = false;
function avalia(g) {
  const B = g.board(); let s = 0, mat = 0, bisW = 0, bisB = 0;
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const c = B[r][f]; if (c && c.type !== 'p' && c.type !== 'k') mat += VAL[c.type]; }
  const final = mat < 2600;
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const c = B[r][f]; if (!c) continue;
    const i = c.color === 'w' ? r * 8 + f : (7 - r) * 8 + f, tab = c.type === 'k' && final ? T.kf : T[c.type];
    let v = VAL[c.type] + tab[i];
    if (c.type === 'b') { if (c.color === 'w') bisW++; else bisB++; }
    s += c.color === 'w' ? v : -v;
  }
  if (bisW >= 2) s += 30; if (bisB >= 2) s -= 30;
  return g.turn() === 'w' ? s : -s;
}
const ordem = (ms) => ms.sort((a, b) => ((b.captured ? VAL[b.captured] * 10 - VAL[b.piece] : 0) + (b.promotion ? 800 : 0)) - ((a.captured ? VAL[a.captured] * 10 - VAL[a.piece] : 0) + (a.promotion ? 800 : 0)));
function quieta(g, a, b, q) {
  if ((++nos & 255) === 0 && performance.now() > limite) parou = true;
  if (parou) return 0;
  const fica = avalia(g); if (fica >= b) return b; if (fica > a) a = fica; if (q <= 0) return a;
  const ms = ordem(g.moves({ verbose: true }).filter((m) => m.captured || m.promotion));
  for (const m of ms) { g.move(m); const v = -quieta(g, -b, -a, q - 1); g.undo(); if (parou) return 0; if (v >= b) return b; if (v > a) a = v; }
  return a;
}
function busca(g, d, a, b, q) {
  if ((++nos & 255) === 0 && performance.now() > limite) parou = true;
  if (parou) return 0;
  if (d <= 0) return q ? quieta(g, a, b, q) : avalia(g);
  const ms = g.moves({ verbose: true });
  if (!ms.length) return g.inCheck() ? -99999 + (20 - d) : 0;
  if (g.isDraw()) return 0;
  ordem(ms); let best = -1e9;
  for (const m of ms) { g.move(m); const v = -busca(g, d - 1 + (g.inCheck() && d < 3 ? 1 : 0), -b, -a, q); g.undo(); if (parou) return 0; if (v > best) best = v; if (v > a) a = v; if (a >= b) break; }
  return best;
}
function pensa(fen, nivel) {
  const g = new Chess(fen), ms = g.moves({ verbose: true }); if (!ms.length) return null;
  if (ms.length === 1) return ms[0];
  const cfg = { 1: { d: 1, q: 1, ruido: 90, tempo: 300, chute: 0.18 }, 2: { d: 3, q: 3, ruido: 18, tempo: 1100, chute: 0 }, 3: { d: 5, q: 6, ruido: 4, tempo: 2600, chute: 0 } }[nivel] || { d: 3, q: 3, ruido: 18, tempo: 1500, chute: 0 };
  if (Math.random() < cfg.chute) return ms[Math.floor(Math.random() * ms.length)];
  const lances = Number(fen.split(' ')[5] || 1), ruido = cfg.ruido + (lances <= 4 ? 14 : 0);    // na abertura varia mais, para cada partida ser diferente
  nos = 0; parou = false; limite = performance.now() + cfg.tempo;
  let melhor = ms[0], lista = ordem(ms).map((m) => ({ m, v: 0 }));
  for (let d = 1; d <= cfg.d; d++) {
    let a = -1e9; const vistos = [];
    for (const x of lista) { g.move(x.m); const v = -busca(g, d - 1, -1e9, -a + ruido, cfg.q); g.undo(); if (parou) break; x.v = v + Math.random() * ruido; vistos.push(x); if (x.v > a) a = x.v; }
    if (parou && vistos.length < lista.length) { if (vistos.length) { vistos.sort((p, q) => q.v - p.v); if (vistos[0].v > -1e8) melhor = vistos[0].m; } break; }
    lista.sort((p, q) => q.v - p.v); melhor = lista[0].m;
    if (Math.abs(lista[0].v) > 90000) break;
  }
  return melhor;
}
self.onmessage = (e) => {
  const { id, fen, nivel } = e.data || {};
  let mv = null; try { mv = pensa(fen, nivel); } catch (err) {}
  self.postMessage({ id, mv: mv && { from: mv.from, to: mv.to, promotion: mv.promotion }, n: mv ? mv.lan || mv.san : '', nos });
};

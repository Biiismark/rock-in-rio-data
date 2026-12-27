// Sinuca e totó da sala de jogos. Usa a base de jogos.js (mesas, lugares, janela). Física própria, escrita aqui.
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS; if (!S || !J || J.TIPOS.pool) return;
const { el } = S, { TIPOS, publica, manda, faixa, bt, sentar, vivo, lugar, vezTxt, anuncia, final, efeito } = J;
const eu = () => S.me(), raiz = Math.sqrt;
const css = el('style');
css.textContent = `
.jg-duo{display:grid;grid-template-columns:1fr 1fr;gap:10px}.jg-duo .jg-jog{min-width:0}
.jg-mesa{position:relative;align-self:center;width:min(100%,calc((100dvh - var(--sobra,375px))*var(--prop,1.7)));min-width:min(100%,300px);border-radius:18px;overflow:hidden;box-shadow:0 18px 40px rgba(0,0,0,.5);touch-action:none;user-select:none;-webkit-user-select:none;line-height:0}
.jg-mesa canvas{width:100%;display:block}
.jg-jog .jg-placar{font:900 24px "Bricolage Grotesque",Nunito,system-ui,sans-serif;color:#f3f1ea}
.jg-bolas{display:flex;gap:4px}.jg-bolas s{width:14px;height:14px;border-radius:50%;background:var(--c);box-shadow:inset 0 -2px 0 rgba(0,0,0,.28);transition:opacity .3s,transform .3s}.jg-bolas s.lis{background:linear-gradient(#f4f5e5 26%,var(--c) 27% 73%,#f4f5e5 74%)}.jg-bolas s.foi{opacity:.16;transform:scale(.7)}.jg-bolas s.esp{opacity:.4}
.pl-cmd{display:flex;align-items:center;gap:14px;align-self:center;width:min(100%,520px);transition:opacity .25s}.pl-cmd[hidden]{display:none}.pl-cmd.dorme{opacity:.35;pointer-events:none}
.pl-alvo{flex:none;width:52px;height:52px;padding:0;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 36% 30%,#fff,#e8e6d8 60%,#b9b6a4);box-shadow:0 4px 10px rgba(0,0,0,.4);touch-action:none;cursor:pointer}.pl-alvo i{width:12px;height:12px;border-radius:50%;background:#e5484d;pointer-events:none}
.pl-forca{position:relative;flex:1;height:44px;border-radius:14px;overflow:hidden;background:rgba(0,0,0,.34);touch-action:none;cursor:ew-resize;user-select:none;-webkit-user-select:none}.pl-forca b{position:absolute;inset:0 auto 0 0;width:0;background:linear-gradient(90deg,#5fd39c,#ffd066)}.pl-forca b.max{background:linear-gradient(90deg,#ffd066,#f0504f)}.pl-forca span{position:absolute;inset:0;display:grid;place-items:center;font:900 13.5px Nunito,system-ui,sans-serif;color:#f3f1ea;text-shadow:0 1px 3px rgba(0,0,0,.6);pointer-events:none}
.tt-3d{display:block}.jg-mesa.tem3d{--prop:1.667;border-radius:20px;background:radial-gradient(ellipse at 50% 35%,#394468,#1a1f33 75%)}.jg-mesa.tem3d>canvas:first-child{position:absolute;inset:0;height:100%;opacity:0}.tt-chute{align-self:center;display:none}@media (pointer:coarse){.tt-chute{display:block;padding:15px 34px;font-size:17px}}
@media (max-width:560px){.jg-bolas{flex-wrap:wrap;gap:3px;max-width:66px}.jg-bolas s{width:12px;height:12px}.jg-duo{gap:6px}.jg-jog{padding:6px 8px}.jg-jog canvas,.jg-jog .pc{display:none}}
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
const TINTA = ['#f4f5e5', '#fed201', '#002cc9', '#fd2a19', '#483a78', '#fc8916', '#009959', '#a30b1a', '#161513'];      // branca, 1 a 7, preta (cores do pacote de arte)
const grupo = (i) => (i === 0 ? 'c' : i <= 7 ? 'a' : i <= 14 ? 'b' : 'k'), NOME = { a: 'lisas', b: 'listradas' };
// posições 1-7 são as lisas (1 a 7), 8-14 as listradas (9 a 15) e a 15 é a bola 8
const numero = (i) => (i === 0 ? 0 : i <= 7 ? i : i <= 14 ? i + 1 : 8), tinta = (i) => (i === 0 ? TINTA[0] : i === 15 ? TINTA[8] : TINTA[((numero(i) - 1) % 8) + 1]);
function arruma() {
  const ordem = 'ABAAKBBABAABABB', A = [], B = []; let K = null, n = 0;
  for (let i = 0; i < 5; i++) for (let q = 0; q <= i; q++) { const p = [148 + i * (R * 1.7321 + 0.05) + (Math.random() - 0.5) * 0.04, 50 + (q - i / 2) * (R * 2 + 0.06) + (Math.random() - 0.5) * 0.04], t = ordem[n++]; if (t === 'A') A.push(p); else if (t === 'B') B.push(p); else K = p; }
  for (const L of [A, B]) for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = L[i]; L[i] = L[j]; L[j] = t; }      // cada saída é diferente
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
// ---- mesa: tabelas com "bicos" nas caçapas (a bola pode bater no bico e não cair, como na mesa de verdade) ----
const BC = 7, BM = 6;                                       // abertura da caçapa do canto e da do meio
const CACA = [[-0.8, -0.8, 5], [W / 2, -2.4, 4.3], [W + 0.8, -0.8, 5], [-0.8, H + 0.8, 5], [W / 2, H + 2.4, 4.3], [W + 0.8, H + 0.8, 5]];
const BOCA = [[-1.4, -1.4, 5.6], [W / 2, -3.6, 5], [W + 1.4, -1.4, 5.6], [-1.4, H + 1.4, 5.6], [W / 2, H + 3.6, 5], [W + 1.4, H + 1.4, 5.6]];
const ALVO = [[0.6, 0.6], [W / 2, -0.4], [W - 0.6, 0.6], [0.6, H - 0.6], [W / 2, H + 0.4], [W - 0.6, H - 0.6]];
// cada tabela é um trapézio: [face de dentro (x1,y1,x2,y2), fundo (x3,y3,x4,y4)]
const TABELAS = (() => {
  const e = 4.2, o = [], a = [[BC, 0], [W / 2 - BM, 0], [W / 2 - BM + 1.5, -e], [BC - e, -e]], b = [[W / 2 + BM, 0], [W - BC, 0], [W - BC + e, -e], [W / 2 + BM - 1.5, -e]], l = [[0, BC], [0, H - BC], [-e, H - BC + e], [-e, BC - e]];
  o.push(a, b, a.map((p) => [p[0], H - p[1]]), b.map((p) => [p[0], H - p[1]]), l, l.map((p) => [W - p[0], p[1]])); return o;
})();
const SEG = []; TABELAS.forEach((t) => { for (const [i, j] of [[0, 1], [1, 2], [3, 0]]) { const a = t[i], b = t[j], dx = b[0] - a[0], dy = b[1] - a[1]; SEG.push([a[0], a[1], dx, dy, dx * dx + dy * dy]); } });
const parada = (q) => (q ? [q[0], q[1], 0, 0, 0, 0, 0] : null);      // x, y, velocidade (2), giro de rolagem (2) e giro lateral
// Um tique da física (120 por segundo); devolve se ainda tem bola rolando. Só usa + - * / e raiz, para dar igual em todo aparelho.
// A bola começa escorregando e aos poucos passa a rolar: é daí que saem, sozinhos, o "puxar" e o "seguir" da branca.
const AT_DESLIZA = 0.0125, AT_ROLA = 0.0017, AT_AR = 0.0008;
function passo(s) {
  const B = s.b;
  for (let sub = 0; sub < 2; sub++) {
    for (let i = 0; i < 16; i++) {
      const q = B[i]; if (!q) continue; if (q[2] === 0 && q[3] === 0) continue; q[0] += q[2] * 0.5; q[1] += q[3] * 0.5;
      if (q[0] > R + 4.5 && q[0] < W - R - 4.5 && q[1] > R && q[1] < H - R) continue;
      let caiu = q[0] < -7 || q[0] > W + 7 || q[1] < -7 || q[1] > H + 7;
      for (const k of CACA) { const dx = q[0] - k[0], dy = q[1] - k[1]; if (dx * dx + dy * dy < k[2] * k[2]) { caiu = true; break; } }
      if (caiu) { if (s.ev) s.ev.push([3, i, q[0], q[1], q[2], q[3]]); B[i] = null; s.caiu.push(i); continue; }
      for (const g of SEG) {
        let t = ((q[0] - g[0]) * g[2] + (q[1] - g[1]) * g[3]) / g[4]; if (t < 0) t = 0; else if (t > 1) t = 1;
        let nx = q[0] - g[0] - g[2] * t, ny = q[1] - g[1] - g[3] * t; const d2 = nx * nx + ny * ny; if (d2 >= R * R || d2 === 0) continue;
        const d = raiz(d2); nx /= d; ny /= d; q[0] += nx * (R - d); q[1] += ny * (R - d);
        const vn = q[2] * nx + q[3] * ny; if (vn >= 0) continue; if (s.ev) s.ev.push([2, -vn]); s.tab = (s.tab || 0) + 1;
        const tx = -ny, ty = nx; let vt = q[2] * tx + q[3] * ty; const esc = vt - q[6]; vt -= 0.24 * esc; q[6] += 0.5 * esc;      // o giro lateral muda o ângulo de saída
        const vo = -vn * 0.84; q[2] = nx * vo + tx * vt; q[3] = ny * vo + ty * vt;
        const sn = q[4] * nx + q[5] * ny; q[4] -= nx * sn * 0.85; q[5] -= ny * sn * 0.85;
      }
    }
    for (let i = 0; i < 15; i++) { const a = B[i]; if (!a) continue; for (let j = i + 1; j < 16; j++) {
      const b = B[j]; if (!b) continue; const dx = b[0] - a[0]; if (dx > 2 * R || dx < -2 * R) continue; const dy = b[1] - a[1], d2 = dx * dx + dy * dy; if (d2 >= 4 * R * R || d2 === 0) continue;
      const d = raiz(d2), nx = dx / d, ny = dy / d, sob = (2 * R - d) / 2; a[0] -= nx * sob; a[1] -= ny * sob; b[0] += nx * sob; b[1] += ny * sob;
      const rel = (a[2] - b[2]) * nx + (a[3] - b[3]) * ny; if (rel > 0) { const imp = rel * 0.985; a[2] -= nx * imp; a[3] -= ny * imp; b[2] += nx * imp; b[3] += ny * imp; if (i === 0 && s.prim == null) s.prim = j; if (s.ev) s.ev.push([1, rel]); }
    } }
  }
  let mexe = false;
  for (const q of B) {
    if (!q) continue; const ex = q[2] - q[4], ey = q[3] - q[5], e2 = ex * ex + ey * ey, v2 = q[2] * q[2] + q[3] * q[3]; if (e2 === 0 && v2 === 0) continue;
    if (e2 > 0.0004) { const e = raiz(e2), d = Math.min(AT_DESLIZA, e * 2 / 7); q[2] -= ex / e * d; q[3] -= ey / e * d; q[4] += ex / e * d * 2.5; q[5] += ey / e * d * 2.5; mexe = true; }
    else { const v = raiz(v2), n = v - AT_ROLA - AT_AR * v; if (n < 0.004) { q[2] = q[3] = q[4] = q[5] = q[6] = 0; continue; } q[2] *= n / v; q[3] *= n / v; q[4] = q[2]; q[5] = q[3]; mexe = true; }
    q[6] *= 0.995;
  }
  return mexe;
}
// a tacada: direção e força (vx, vy), e onde o taco pega na branca (ex para os lados, ey para cima ou para baixo, de -1 a 1)
function tacada(q, vx, vy, ex, ey) { const v = raiz(vx * vx + vy * vy); q[2] = vx; q[3] = vy; q[4] = vx * 1.2 * ey; q[5] = vy * 1.2 * ey; q[6] = -ex * v * 1.1; }
const cabe = (b, x, y) => x >= R && x <= W - R && y >= R && y <= H - R && !b.some((q, i) => i && q && (q[0] - x) * (q[0] - x) + (q[1] - y) * (q[1] - y) < 4 * R * R + 0.2);
const restam = (st, g) => st.b.filter((q, i) => q && i && grupo(i) === g).length;
// quais bolas este jogador pode acertar primeiro
function podeAcertar(st, quem, i) { if (!i || !st.b[i]) return false; const g = grupo(i), meu = st.g[quem]; if (!meu) return g !== 'k'; return restam(st, meu) ? g === meu : g === 'k'; }
// resultado da tacada: acertar primeiro uma bola que não é sua, não acertar nada ou derrubar a branca é falta, e o outro joga com a branca na mão
function apura(st, s, quem) {
  const nome = st.j[quem] ? st.j[quem].n : 'Alguém', outro = 1 - quem, saida = !st.n, branca = s.caiu.includes(0), cores = s.caiu.filter((i) => i >= 1 && i <= 14), livre8 = !!st.g[quem] && restam(st, st.g[quem]) === 0;
  const errada = s.prim != null && !podeAcertar(st, quem, s.prim), falta = branca || s.prim == null || errada, motivo = branca ? 'a branca caiu' : s.prim == null ? 'não acertou nenhuma bola' : s.prim === 15 ? 'acertou a bola 8 primeiro' : 'acertou primeiro uma bola do outro';
  st.b = s.b.map((q) => (q ? [q[0], q[1]] : 0)); st.mao = 0;
  if (branca) { let x = 50; while (!cabe(st.b, x, 50) && x < 190) x += 1.5; st.b[0] = [x, 50]; }
  if (s.caiu.includes(15)) {
    if (saida) { let x = 150; while (!cabe(st.b, x, 50) && x > 10) x -= 1.5; st.b[15] = [x, 50]; }                      // 8 na saída volta para a mesa
    else { const ganhou = !falta && livre8; st.fim = ganhou ? quem : outro; st.w = st.w || [0, 0]; st.w[st.fim]++; st.bom = -1; st.msg = ganhou ? nome + ' encaçapou a bola 8 e venceu!' : nome + (livre8 ? ' derrubou a 8, mas ' + motivo + '.' : ' derrubou a bola 8 antes da hora.'); return; }
  }
  if (!saida && !st.g[quem] && cores.length && !falta) { st.g[quem] = grupo(cores[0]); st.g[outro] = st.g[quem] === 'a' ? 'b' : 'a'; }
  const meu = st.g[quem], minhas = cores.filter((i) => !meu || grupo(i) === meu).length;
  st.bom = !falta && minhas ? quem : -1;
  if (falta) { st.mao = 1; st.msg = 'Falta: ' + nome + ' ' + (branca ? 'derrubou a branca' : motivo) + '. Branca na mão para o outro.'; }
  else if (minhas) st.msg = nome + (saida ? ' abriu bem e continua. A mesa segue aberta.' : ' encaçapou ' + minhas + (minhas > 1 ? ' bolas' : ' bola') + ' e continua.' + (meu && !restam(st, meu) ? ' Agora só falta a 8!' : ''));
  else st.msg = cores.length ? nome + ' encaçapou bola do adversário.' : '';
  if (falta || !minhas) st.vez = outro;
}
// ---- computador: imagina várias tacadas na própria física, escolhe a melhor e erra um pouco, conforme o nível ----
const NIVEL = { 1: { n: 'fácil', erro: 0.05, forca: 0.16, max: 14 }, 2: { n: 'médio', erro: 0.017, forca: 0.08, max: 40 }, 3: { n: 'difícil', erro: 0.0045, forca: 0.03, max: 110 } };
function ensaia(st, quem, c) {      // nota de uma tacada
  const s = { b: st.b.map(parada), caiu: [], ev: null, prim: null }; if (c.x != null) { s.b[0][0] = c.x; s.b[0][1] = c.y; } tacada(s.b[0], c.ux * c.f, c.uy * c.f, 0, c.ey || 0); let n = 1500; while (n-- > 0 && passo(s));
  if (s.caiu.includes(0) || s.prim == null || !podeAcertar(st, quem, s.prim)) return -200 - (s.caiu.includes(0) ? 40 : 0);
  const meu = st.g[quem], ult = !!meu && !restam(st, meu); if (s.caiu.includes(15)) return ult ? 1000 : -1000;
  const bons = s.caiu.filter((i) => i && (!meu || grupo(i) === meu)).length, ruins = s.caiu.filter((i) => i && meu && grupo(i) !== meu).length; let v = bons * 100 - ruins * 45;
  const w = s.b[0]; let perto = 0; for (let i = 1; i < 16; i++) { const q = s.b[i]; if (!q || (meu ? grupo(i) !== meu : i === 15)) continue; for (const k of ALVO) { const tx = k[0] - q[0], ty = k[1] - q[1], td = raiz(tx * tx + ty * ty) || 1, cx = q[0] - w[0], cy = q[1] - w[1], cd = raiz(cx * cx + cy * cy) || 1, co = (cx * tx + cy * ty) / (cd * td); if (co > 0.6) perto = Math.max(perto, co * 40 - (cd + td) * 0.09); } }
  return v + (bons ? perto : -perto * 0.6);
}
function segura(st, quem, c, erro) { for (const g of [-0.7, 0.7]) { const co = Math.cos(g * erro), se = Math.sin(g * erro); if (ensaia(st, quem, Object.assign({}, c, { ux: c.ux * co - c.uy * se, uy: c.ux * se + c.uy * co })) <= -900) return false; } return true; }
function ideias(st, quem) {         // tacadas que valem a pena imaginar, das mais simples para as mais difíceis
  const l = [], pos = [[st.b[0][0], st.b[0][1], false]];
  const linha = (x, y, i, k) => { const b = st.b[i], tx = k[0] - b[0], ty = k[1] - b[1], td = raiz(tx * tx + ty * ty) || 1, gx = b[0] - tx / td * 2 * R, gy = b[1] - ty / td * 2 * R, cx = gx - x, cy = gy - y, cd = raiz(cx * cx + cy * cy) || 1, co = (cx * tx + cy * ty) / (cd * td); if (co < 0.22) return null;
    const limpa = (x0, y0, ux, uy, d, fora) => { for (let n = 1; n < 16; n++) { const o = st.b[n]; if (!o || n === fora) continue; const t = Math.max(0, Math.min(d, (o[0] - x0) * ux + (o[1] - y0) * uy)), px = x0 + ux * t - o[0], py = y0 + uy * t - o[1]; if (px * px + py * py < 4 * R * R * 0.97) return false; } return true; };
    const ok = limpa(x, y, cx / cd, cy / cd, cd, i) && limpa(b[0], b[1], tx / td, ty / td, td, i); return { ux: cx / cd, uy: cy / cd, d: cd / Math.max(0.3, co) + td, dif: (1 - co) * 160 + cd * 0.2 + td * 0.4 + (ok ? 0 : 300) }; };
  for (let i = 1; i < 16; i++) { if (!podeAcertar(st, quem, i)) continue; for (const k of ALVO) {
    if (st.mao) { const b = st.b[i], tx = k[0] - b[0], ty = k[1] - b[1], td = raiz(tx * tx + ty * ty) || 1; for (const q of [22, 38]) { const x = b[0] - tx / td * q, y = b[1] - ty / td * q; if (cabe(st.b, x, y)) { const r = linha(x, y, i, k); if (r) l.push(Object.assign(r, { x, y })); } } }
    const r = linha(pos[0][0], pos[0][1], i, k); if (r) l.push(r); } }
  l.sort((a, b) => a.dif - b.dif); const o = [];
  l.slice(0, 26).forEach((r) => { const f = Math.min(3, 0.75 + r.d / 135); for (const [m, ey] of [[1, 0], [1.25, -0.7], [0.85, 0.5], [1.6, 0]]) o.push({ ux: r.ux, uy: r.uy, f: Math.min(3.2, f * m), ey, x: r.x, y: r.y, dif: r.dif }); });
  for (let i = 1; i < 16; i++) if (podeAcertar(st, quem, i)) { const b = st.b[i], cx = b[0] - pos[0][0], cy = b[1] - pos[0][1], cd = raiz(cx * cx + cy * cy) || 1; for (const g of [-0.06, 0, 0.06]) { const c = Math.cos(g), s = Math.sin(g); o.push({ ux: (cx * c - cy * s) / cd, uy: (cx * s + cy * c) / cd, f: 1.3, ey: 0, dif: 900 }); } }
  for (let a = 0; a < 40; a++) o.push({ ux: Math.cos(a * 0.157), uy: Math.sin(a * 0.157), f: 1.9, ey: 0, dif: 999 });      // último recurso: procurar por tabela
  return o;
}
TIPOS.pool = {
  nome: 'Sinuca', icone: '🎱', pix: 0, acao: 'Jogar sinuca', comSom: true, sub: 'Encaçape as suas (lisas ou listradas) e depois a bola 8.', largura: 940, raio: 3.1,
  novo: () => ({ j: [null, null], b: arruma(), vez: 0, g: [null, null], fim: -1, msg: '', n: 0, mao: 0, w: [0, 0] }),
  msg(m, d) { const a = J.aberto(); if (!a || a.m !== m) return; if (d.t === 'tiro' && a.ui.tiro) a.ui.tiro(d); else if (d.t === 'mira' && a.ui.miraDe) a.ui.miraDe(d); else if (d.t === 'poe' && a.ui.poeDe) a.ui.poeDe(d); },
  monta(corpo, m) {
    const TOQUE = matchMedia('(pointer:coarse)').matches, duo = el('div', 'jg-duo'), box = el('div', 'jg-mesa'), cv = el('canvas'), nota = el('div', 'jg-nota'), status = el('div', 'jg-status'), acoes = el('div', 'jg-acoes');
    // comandos: onde pegar na branca (efeito) e a força
    const cmd = el('div', 'pl-cmd'), alvoB = el('button', 'pl-alvo'), pt = el('i'), forca = el('div', 'pl-forca'), cheia = el('b'), rot = el('span', null, ''); alvoB.type = 'button'; alvoB.title = 'Onde o taco pega na branca. Arraste o ponto; dois toques voltam para o meio.'; alvoB.append(pt); forca.append(cheia, rot); cmd.append(alvoB, forca);
    box.append(cv); box.style.setProperty('--prop', String(LW / LH)); box.style.setProperty('--sobra', '452px'); corpo.append(duo, box, cmd, status, nota, acoes);
    const esf = [], fx = [];
    let golpe = null, cpuMira = null, pensa = null, nVisto = -1, sim = null, dele = null, envioMira = 0, vezAntes = -1, fimVisto = false, vivoUI = true, cpuT = 0, antes = 0, resto = 0, chave = '', camada = null, treme = 0;
    let dir = [1, 0], puxa = 0, modo = null, ef = [0, 0], pega = null, tcl = {}, carga = 0, solto = 0, mira1 = 0;
    const st = () => m.st, jog = () => st().j.map((q) => (vivo(q) ? q : null));
    const minhaVez = () => { const j = jog(); return st().fim < 0 && !sim && j[0] && j[1] && j[st().vez].id === eu().id; };
    const forte = (p) => 0.12 + Math.pow(p, 1.7) * 4.08;                       // começo do curso bem fino, fim bem forte
    function mostraForca() { cheia.style.width = (puxa * 100).toFixed(1) + '%'; cheia.classList.toggle('max', puxa > 0.86); rot.textContent = puxa > 0.02 ? Math.round(puxa * 100) + '%' : TOQUE ? 'Arraste aqui para a força e solte' : 'Força'; }
    function efeitoEm(x, y) { const d = raiz(x * x + y * y); if (d > 1) { x /= d; y /= d; } ef = [x, y]; pt.style.transform = 'translate(' + (x * 16).toFixed(1) + 'px,' + (-y * 16).toFixed(1) + 'px)'; }
    // aponta sozinho para a bola boa mais fácil no começo da vez, para ninguém começar do zero
    function sugere() { const s0 = st(), w = s0.b[0]; if (!w) return; let bd = 1e9; for (let i = 1; i < 16; i++) if (podeAcertar(s0, s0.vez, i)) { const b = s0.b[i], dx = b[0] - w[0], dy = b[1] - w[1], d = raiz(dx * dx + dy * dy); if (d < bd) { bd = d; dir = [dx / d, dy / d]; } } }
    function contaMira(fim) { const t = performance.now(); if (!fim && t - envioMira < 80) return; envioMira = t; const d = 5 + puxa * 60; manda(m, fim ? { t: 'mira', x: 1 } : { t: 'mira', dx: Math.round(dir[0] * d * 100) / 100, dy: Math.round(dir[1] * d * 100) / 100 }); }
    function lanca(s0, vx, vy, ex, ey, extra) { bate(s0.b[0], vx, vy); sim = Object.assign({ b: s0.b.map(parada), caiu: [], ev: [], prim: null, v: m.v }, extra); tacada(sim.b[0], vx, vy, ex, ey); }
    function atira(vx, vy, ex, ey) { const s0 = st(); dele = null; const p = s0.b[0]; manda(m, { t: 'tiro', v: m.v, vx, vy, ex: ex || 0, ey: ey || 0, p: [p[0], p[1]] }); lanca(s0, vx, vy, ex || 0, ey || 0, { meu: true, quem: s0.vez }); }
    function dispara() { const p = puxa; modo = null; puxa = 0; carga = 0; mostraForca(); if (p < 0.03 || !minhaVez() || !st().b[0]) { contaMira(true); return; } const f = forte(p), e = ef; efeitoEm(0, 0); atira(dir[0] * f, dir[1] * f, e[0], e[1]); }
    function bate(q, vx, vy) { const v = raiz(vx * vx + vy * vy) || 1; golpe = { x: q[0], y: q[1], ux: vx / v, uy: vy / v, f: Math.min(1, v / 4), t: performance.now() }; efeito('taco', 0.3 + v / 4.2); if (v > 2.5) treme = 5; }
    function miraDe(d) { dele = d.x || !isFinite(d.dx) || !isFinite(d.dy) ? null : { dx: d.dx, dy: d.dy, t: performance.now() }; }
    function poeDe(d) { if (sim || !st().mao || !isFinite(d.x) || !isFinite(d.y) || !cabe(st().b, d.x, d.y)) return; st().b[0] = [d.x, d.y]; }
    function tiro(d) {            // tacada de outra pessoa: repete a mesma física aqui
      dele = null; if ((sim && !sim.fim) || !st().b[0] || !isFinite(d.vx) || !isFinite(d.vy) || d.vx * d.vx + d.vy * d.vy > 18) return;
      if (Array.isArray(d.p) && isFinite(d.p[0]) && isFinite(d.p[1])) st().b[0] = [Math.max(R, Math.min(W - R, d.p[0])), Math.max(R, Math.min(H - R, d.p[1]))];
      const lim = (v) => (isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0); lanca(st(), d.vx, d.vy, lim(d.ex), lim(d.ey), { meu: false });
    }
    function acabou() {
      if (sim.meu) { const s = sim; sim = null; if (m.v === s.v) { apura(m.st, s, s.quem); m.st.n++; publica(m); } }
      else if (sim.sai) sim = null; else sim.fim = true;          // espera o resultado oficial de quem deu a tacada (ou já chegou)
    }
    // ---- computador ----
    function cpu() {
      clearTimeout(cpuT); const s0 = st(), j = jog(); if (sim || pensa || cpuMira || s0.fim >= 0 || !j[0] || !j[1] || j[s0.vez].id !== 'cpu' || j[1 - s0.vez].id !== eu().id) return;
      const v = m.v, N = NIVEL[s0.nv] || NIVEL[2]; pensa = v;
      cpuT = setTimeout(() => {
        const quem = m.st.vez, op = !m.st.n ? [{ ux: 1, uy: (Math.random() - 0.5) * 0.03, f: 4.15, ey: 0 }] : ideias(m.st, quem).slice(0, N.max * 2 + 40); let best = null, i = 0, bons = 0;
        const roda = () => {
          if (!vivoUI || sim || m.v !== v) { pensa = null; return; } const t0 = performance.now();
          while (i < op.length && performance.now() - t0 < 9) { const c = op[i++]; c.nota = op.length === 1 ? 1 : ensaia(m.st, quem, c) - c.dif * 0.03; if (!best || c.nota > best.nota) best = c; if (c.nota > 60) bons++; if (i >= N.max && best.nota > -100) i = op.length; if (bons >= (s0.nv === 3 ? 30 : 6)) i = op.length; }
          if (i < op.length) { cpuT = setTimeout(roda, 0); return; }
          // confere o risco: se um errinho de mira derruba a 8 antes da hora, fica com a próxima ideia
          if (s0.nv !== 1 && op.length > 1) for (const c of op.filter((c) => c.nota != null && c.nota > -100).sort((a, b) => b.nota - a.nota).slice(0, 8)) if (segura(m.st, quem, c, N.erro)) { best = c; break; }
          pensa = null; const c = best; if (c.x != null) { m.st.b[0] = [c.x, c.y]; manda(m, { t: 'poe', x: c.x, y: c.y }); }
          const g = (Math.random() + Math.random() - 1) * N.erro, co = Math.cos(g), se = Math.sin(g), f = Math.min(4.2, c.f * (1 + (Math.random() - 0.5) * 2 * N.forca)); cpuMira = { ux: c.ux * co - c.uy * se, uy: c.ux * se + c.uy * co, f, ey: c.ey || 0, t: performance.now(), v, envio: 0, de: dir.slice() };
        }; roda();
      }, 450);
    }
    // ---- mira: o taco aponta para onde está o mouse; aperta, puxa para trás e solta. No toque, arrasta para girar e usa a barra de força ----
    const naMao = () => minhaVez() && st().mao && st().b[0];
    const aponta = (p) => { const w = st().b[0], dx = p[0] - P - w[0], dy = p[1] - P - w[1], d = raiz(dx * dx + dy * dy); if (d > R * 1.3) { dir = [dx / d, dy / d]; contaMira(); } };
    cv.onpointerdown = (e) => {
      if (!minhaVez() || !st().b[0]) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} const p = ponto(cv, e, LW), w = st().b[0], dw = raiz((p[0] - P - w[0]) ** 2 + (p[1] - P - w[1]) ** 2);
      if (naMao() && dw < R * (e.pointerType === 'mouse' ? 1.6 : 3.2)) { modo = 'mao'; return; }
      if (e.pointerType === 'mouse') { if (e.button) return; aponta(p); modo = 'puxa'; pega = p; }
      else { modo = 'gira'; pega = { a: Math.atan2(p[1] - P - w[1], p[0] - P - w[0]), p, foi: false, base: dir.slice() }; }
    };
    cv.onpointermove = (e) => {
      if (!minhaVez() || !st().b[0]) return; const p = ponto(cv, e, LW), w = st().b[0];
      if (modo === 'mao') { const x = Math.max(R, Math.min(W - R, p[0] - P)), y = Math.max(R, Math.min(H - R, p[1] - P)); if (cabe(st().b, x, y)) { st().b[0] = [x, y]; const t = performance.now(); if (t - envioMira > 80) { envioMira = t; manda(m, { t: 'poe', x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 }); } } return; }
      if (modo === 'puxa') { puxa = Math.max(0, Math.min(1, ((pega[0] - p[0]) * dir[0] + (pega[1] - p[1]) * dir[1] - 1.5) / 52)); mostraForca(); contaMira(); return; }
      if (modo === 'gira') { let da = Math.atan2(p[1] - P - w[1], p[0] - P - w[0]) - pega.a; if (raiz((p[0] - pega.p[0]) ** 2 + (p[1] - pega.p[1]) ** 2) > 2) pega.foi = true; if (pega.foi) { const c = Math.cos(da), s = Math.sin(da); dir = [pega.base[0] * c - pega.base[1] * s, pega.base[0] * s + pega.base[1] * c]; contaMira(); } return; }
      if (e.pointerType === 'mouse' && !modo && !tcl.Space) { const w2 = raiz((p[0] - P - w[0]) ** 2 + (p[1] - P - w[1]) ** 2); cv.style.cursor = st().mao && w2 < R * 1.6 ? 'grab' : 'crosshair'; aponta(p); }
    };
    cv.onpointerup = cv.onpointercancel = (e) => {
      const q = modo; if (q === 'puxa') { if (e.type === 'pointercancel') { puxa = 0; } dispara(); } else if (q === 'gira') { modo = null; if (!pega.foi && e.type === 'pointerup' && minhaVez()) aponta(ponto(cv, e, LW)); } else if (q === 'mao') { modo = null; publica(m); }
    };
    forca.onpointerdown = (e) => { if (!minhaVez()) return; e.preventDefault(); try { forca.setPointerCapture(e.pointerId); } catch (x) {} modo = 'barra'; pega = e.clientX; puxa = 0; };
    forca.onpointermove = (e) => { if (modo !== 'barra') return; puxa = Math.max(0, Math.min(1, (e.clientX - pega) / Math.min(230, forca.clientWidth * 0.62))); mostraForca(); contaMira(); };
    forca.onpointerup = forca.onpointercancel = (e) => { if (modo !== 'barra') return; if (e.type === 'pointercancel') puxa = 0; dispara(); };
    { let on = false; const poe = (e) => { const r = alvoB.getBoundingClientRect(); efeitoEm((e.clientX - r.left - r.width / 2) / 17, -(e.clientY - r.top - r.height / 2) / 17); }; alvoB.onpointerdown = (e) => { on = true; try { alvoB.setPointerCapture(e.pointerId); } catch (x) {} poe(e); }; alvoB.onpointermove = (e) => { if (on) poe(e); }; alvoB.onpointerup = alvoB.onpointercancel = () => { on = false; }; alvoB.ondblclick = () => efeitoEm(0, 0); }
    function tecla(e) {        // setas giram a mira (Shift = bem fino); espaço segurado carrega a força e solta a tacada
      if (/^Arrow|^Space$/.test(e.code)) e.preventDefault(); else return; const on = e.type === 'keydown'; tcl.fino = e.shiftKey; if (e.repeat) return; if (e.code === 'Space') { if (on && minhaVez() && !modo) { tcl.Space = true; carga = 0; } else if (!on && tcl.Space) { tcl.Space = false; dispara(); } return; } tcl[e.code] = on;
    }
    // ---- desenho ----
    function bola(c, x, y, i) {
      const cor = tinta(i), lis = i >= 8 && i <= 14; c.save(); c.beginPath(); c.arc(x, y, R, 0, 7); c.clip(); c.fillStyle = lis ? TINTA[0] : cor; c.fillRect(x - R, y - R, 2 * R, 2 * R); if (lis) { c.fillStyle = cor; c.fillRect(x - R, y - R * 0.58, 2 * R, R * 1.16); }
      const gr = c.createRadialGradient(x - R * 0.4, y - R * 0.45, R * 0.08, x, y, R * 1.08); gr.addColorStop(0, 'rgba(255,255,255,.6)'); gr.addColorStop(0.32, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.42)'); c.fillStyle = gr; c.fillRect(x - R, y - R, 2 * R, 2 * R); c.restore();
      if (i > 0) { c.fillStyle = TINTA[0]; c.beginPath(); c.arc(x, y, R * 0.47, 0, 7); c.fill(); c.fillStyle = '#16171c'; c.font = '900 ' + (R * 0.7).toFixed(2) + 'px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(numero(i)), x, y + R * 0.05); }
    }
    function pintaMesa(c) {          // madeira, pano, tabelas e caçapas: pintadas uma vez só
      const g = c.createLinearGradient(0, 0, 0, LH); g.addColorStop(0, '#8a4f2a'); g.addColorStop(0.5, '#6d3a1d'); g.addColorStop(1, '#4a2511'); c.fillStyle = g; c.beginPath(); c.roundRect(0, 0, LW, LH, 11); c.fill();
      c.save(); c.clip(); let sd = 7; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; for (let i = 0; i < 90; i++) { c.strokeStyle = r() < 0.5 ? 'rgba(40,16,6,.16)' : 'rgba(255,190,130,.09)'; c.lineWidth = 0.25 + r() * 0.5; const y = r() * LH, k = (r() - 0.5) * 3; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(LW * 0.3, y + k, LW * 0.7, y - k, LW, y + k); c.stroke(); } c.restore();
      c.strokeStyle = 'rgba(255,214,160,.35)'; c.lineWidth = 0.7; c.beginPath(); c.roundRect(0.7, 0.7, LW - 1.4, LH - 1.4, 10.4); c.stroke(); c.strokeStyle = 'rgba(30,10,2,.5)'; c.lineWidth = 0.9; c.beginPath(); c.roundRect(P - 5.1, P - 5.1, W + 10.2, H + 10.2, 4); c.stroke();
      const los = (x, y) => { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(x, y - 1.5); c.lineTo(x + 1.05, y + 0.25); c.lineTo(x, y + 2); c.lineTo(x - 1.05, y + 0.25); c.fill(); c.fillStyle = '#f7ecd6'; c.beginPath(); c.moveTo(x, y - 1.7); c.lineTo(x + 0.95, y); c.lineTo(x, y + 1.7); c.lineTo(x - 0.95, y); c.fill(); }; for (let i = 1; i < 8; i++) if (i !== 4) { los(P + W * i / 8, 3.9); los(P + W * i / 8, LH - 3.9); } for (let i = 1; i < 4; i++) { los(3.9, P + H * i / 4); los(LW - 3.9, P + H * i / 4); }
      c.translate(P, P); c.fillStyle = '#0c5a45'; c.fillRect(-4.6, -4.6, W + 9.2, H + 9.2);
      const p = c.createRadialGradient(W / 2, H * 0.45, 8, W / 2, H / 2, W * 0.6); p.addColorStop(0, '#27a87a'); p.addColorStop(0.55, '#168761'); p.addColorStop(1, '#0c5f47'); c.fillStyle = p; c.fillRect(-4.2, -4.2, W + 8.4, H + 8.4);
      for (let i = 0; i < 2600; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.028)' : 'rgba(0,40,25,.05)'; c.fillRect(r() * W, r() * H, 0.9 + r(), 0.32); }
      c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 0.45; c.beginPath(); c.moveTo(50, 0); c.lineTo(50, H); c.stroke(); c.beginPath(); c.arc(50, 50, 10, Math.PI / 2, Math.PI * 1.5); c.stroke(); c.fillStyle = 'rgba(255,255,255,.32)'; for (const x of [50, 150]) { c.beginPath(); c.arc(x, 50, 0.8, 0, 7); c.fill(); }
      BOCA.forEach((k) => { c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(k[0], k[1] + 0.7, k[2] + 1.5, 0, 7); c.fill(); const a = c.createLinearGradient(k[0], k[1] - k[2], k[0], k[1] + k[2]); a.addColorStop(0, '#5a5f6e'); a.addColorStop(1, '#23262f'); c.fillStyle = a; c.beginPath(); c.arc(k[0], k[1], k[2] + 1.2, 0, 7); c.fill(); const q = c.createRadialGradient(k[0], k[1] + 1.4, 0.5, k[0], k[1], k[2]); q.addColorStop(0, '#000'); q.addColorStop(0.75, '#07080b'); q.addColorStop(1, '#1b1e26'); c.fillStyle = q; c.beginPath(); c.arc(k[0], k[1], k[2], 0, 7); c.fill(); });
      TABELAS.forEach((t, i) => { const cam = (dx, dy, cor) => { c.fillStyle = cor; c.beginPath(); t.forEach((q, n) => (n ? c.lineTo(q[0] + dx, q[1] + dy) : c.moveTo(q[0] + dx, q[1] + dy))); c.closePath(); c.fill(); }; const k = [[0, 1.5], [0, 1.5], [0, -0.2], [0, -0.2], [1.2, 0.5], [-0.4, 0.5]][i]; cam(k[0], k[1], 'rgba(0,25,15,.4)'); cam(0, 0, i === 2 || i === 3 ? '#1fa076' : i > 3 ? '#148260' : '#0f7455'); c.strokeStyle = 'rgba(190,255,225,.4)'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(t[0][0], t[0][1]); c.lineTo(t[1][0], t[1][1]); c.stroke(); });
    }
    function taco(c, q, ux, uy, f, al) {        // taco afinado, recuado atrás da branca; f de 0 a 1 é a força
      const a = R + 1.3 + f * 19, L = 86, px = -uy, py = ux, pol = (d0, d1, w0, w1, cor, ox, oy) => { c.fillStyle = cor; c.beginPath(); c.moveTo(q[0] - ux * d0 + px * w0 + ox, q[1] - uy * d0 + py * w0 + oy); c.lineTo(q[0] - ux * d1 + px * w1 + ox, q[1] - uy * d1 + py * w1 + oy); c.lineTo(q[0] - ux * d1 - px * w1 + ox, q[1] - uy * d1 - py * w1 + oy); c.lineTo(q[0] - ux * d0 - px * w0 + ox, q[1] - uy * d0 - py * w0 + oy); c.fill(); };
      const w = (d) => 0.62 + 0.95 * d / L; c.globalAlpha = al; pol(a, a + L, w(0), w(L), 'rgba(0,0,0,.28)', 1.8, 3); pol(a, a + 0.9, w(0), w(1), '#3d8bff', 0, 0); pol(a + 0.9, a + 3.4, w(1), w(3), '#f7f1e2', 0, 0); pol(a + 3.4, a + 50, w(3), w(47), '#e9bd77', 0, 0); pol(a + 50, a + 52, w(47), w(49), '#f7f1e2', 0, 0); pol(a + 52, a + 80, w(49), w(77), '#7b2d26', 0, 0); pol(a + 56, a + 74, w(53) * 0.45, w(71) * 0.45, '#f2b84b', 0, 0); pol(a + 80, a + L, w(77), w(L), '#1d1f28', 0, 0);
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 0.35; c.beginPath(); c.moveTo(q[0] - ux * (a + 3.4) + px * w(3) * 0.4, q[1] - uy * (a + 3.4) + py * w(3) * 0.4); c.lineTo(q[0] - ux * (a + 80) + px * w(77) * 0.4, q[1] - uy * (a + 80) + py * w(77) * 0.4); c.stroke(); c.globalAlpha = 1;
    }
    function linhaMira(c, bs, ux, uy) {
      const q = bs[0]; let t = 400, alvo = null, qual = 0, nx = 0, ny = 0;
      if (ux > 0 && (W - R - q[0]) / ux < t) { t = (W - R - q[0]) / ux; nx = -1; ny = 0; } else if (ux < 0 && (R - q[0]) / ux < t) { t = (R - q[0]) / ux; nx = 1; ny = 0; } if (uy > 0 && (H - R - q[1]) / uy < t) { t = (H - R - q[1]) / uy; nx = 0; ny = -1; } else if (uy < 0 && (R - q[1]) / uy < t) { t = (R - q[1]) / uy; nx = 0; ny = 1; }
      for (let i = 1; i < 16; i++) { const b = bs[i]; if (!b) continue; const ox = b[0] - q[0], oy = b[1] - q[1], pr = ox * ux + oy * uy; if (pr <= 0) continue; const h2 = ox * ox + oy * oy - pr * pr; if (h2 >= 4 * R * R) continue; const tt = pr - raiz(4 * R * R - h2); if (tt < t) { t = tt; alvo = b; qual = i; } }
      const gx = q[0] + ux * t, gy = q[1] + uy * t, ok = !alvo || podeAcertar(st(), st().vez, qual), cor = ok ? '255,255,255' : '255,120,105'; c.lineCap = 'round';
      c.strokeStyle = 'rgba(' + cor + ',.85)'; c.lineWidth = 0.55; c.beginPath(); c.moveTo(q[0] + ux * (R + 0.6), q[1] + uy * (R + 0.6)); c.lineTo(gx - ux * R, gy - uy * R); c.stroke(); c.lineWidth = 0.5; c.beginPath(); c.arc(gx, gy, R - 0.2, 0, 7); c.stroke(); c.fillStyle = 'rgba(' + cor + ',.14)'; c.fill();
      if (alvo) { const ax = (alvo[0] - gx) / (2 * R), ay = (alvo[1] - gy) / (2 * R), co = Math.max(0, ux * ax + uy * ay), sx = ux - ax * co, sy = uy - ay * co, sd = raiz(sx * sx + sy * sy); if (!ok) { c.strokeStyle = 'rgba(255,120,105,.95)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(gx - 1.5, gy - 1.5); c.lineTo(gx + 1.5, gy + 1.5); c.moveTo(gx + 1.5, gy - 1.5); c.lineTo(gx - 1.5, gy + 1.5); c.stroke(); c.lineCap = 'butt'; return; }
        c.strokeStyle = 'rgba(255,214,102,.95)'; c.lineWidth = 0.75; c.beginPath(); c.moveTo(alvo[0] + ax * (R + 0.4), alvo[1] + ay * (R + 0.4)); c.lineTo(alvo[0] + ax * (R + 4 + 22 * co), alvo[1] + ay * (R + 4 + 22 * co)); c.stroke(); if (sd > 0.05) { c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(gx + sx / sd * R, gy + sy / sd * R); c.lineTo(gx + sx / sd * (R + 14 * sd), gy + sy / sd * (R + 14 * sd)); c.stroke(); } }
      else { const vn = ux * nx + uy * ny, rx = ux - 2 * vn * nx, ry = uy - 2 * vn * ny; c.strokeStyle = 'rgba(255,255,255,.35)'; c.setLineDash([1.6, 1.8]); c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + rx * 20, gy + ry * 20); c.stroke(); c.setLineDash([]); } c.lineCap = 'butt';
    }
    function desenha() {
      const c = tela(cv, LW, LH), bs = sim ? sim.b : st().b, agora = performance.now(), kpx = cv.width / LW;
      if (!camada || camada.width !== cv.width || camada.height !== cv.height) { camada = document.createElement('canvas'); camada.width = cv.width; camada.height = cv.height; const q = camada.getContext('2d'); q.scale(kpx, kpx); pintaMesa(q); }
      c.clearRect(0, 0, LW, LH); if (treme > 0.1) { c.translate((Math.random() - 0.5) * treme * 0.16, (Math.random() - 0.5) * treme * 0.16); treme *= 0.86; } c.drawImage(camada, 0, 0, LW, LH); c.translate(P, P);
      const minha = minhaVez(); if (minha && bs[0] && !golpe) {
        if (st().mao) { const p = 0.5 + 0.5 * Math.sin(agora / 260); c.strokeStyle = 'rgba(255,208,102,' + (0.5 + p * 0.5) + ')'; c.lineWidth = 0.7; c.setLineDash([1.8, 1.5]); c.beginPath(); c.arc(bs[0][0], bs[0][1], R + 2.4 + p * 0.8, 0, 7); c.stroke(); c.setLineDash([]); }
        if (modo !== 'mao') linhaMira(c, bs, dir[0], dir[1]);
      }
      const Rp = R * kpx, D = Math.ceil(Rp * 2) + 2, lado = D / kpx; c.fillStyle = 'rgba(0,28,16,.34)'; for (let i = 15; i >= 0; i--) { const q = bs[i]; if (q) { c.beginPath(); c.ellipse(q[0] + (q[0] - W / 2) * 0.013, q[1] + 1.1 + (q[1] - H / 2) * 0.018, R * 1.04, R * 0.98, 0, 0, 7); c.fill(); } }
      for (let i = 15; i >= 0; i--) {
        const q = bs[i]; let e = esf[i]; if (!q) { if (e) e.x = null; continue; } if (!selos) { bola(c, q[0], q[1], i); continue; }
        if (!e) e = esf[i] = { cv: document.createElement('canvas'), M: giroInicial(i), x: null, y: 0, D: 0, suja: true };
        if (e.x != null) { const dx = q[0] - e.x, dy = q[1] - e.y, dd = raiz(dx * dx + dy * dy); if (dd > 0.0005 && dd < 12) { e.M = gira(e.M, -dy / dd, dx / dd, dd / R); e.suja = true; } }
        e.x = q[0]; e.y = q[1]; if (e.suja || e.D !== D) { pintaBola(e, i, D, Rp); e.D = D; e.suja = false; } c.drawImage(e.cv, q[0] - lado / 2, q[1] - lado / 2, lado, lado);
      }
      if (minha && bs[0] && !golpe && modo !== 'mao') { if (ef[0] || ef[1]) { c.fillStyle = '#e5484d'; c.beginPath(); c.arc(bs[0][0], bs[0][1], 0.5, 0, 7); c.fill(); } taco(c, bs[0], dir[0], dir[1], solto, 1); }
      if (golpe) { const p = (agora - golpe.t) / 420; if (p >= 1) golpe = null; else taco(c, [golpe.x, golpe.y], golpe.ux, golpe.uy, p < 0.16 ? golpe.f * (1 - p / 0.16) - 0.12 * (p / 0.16) : -0.12 - 0.1 * Math.min(1, (p - 0.16) * 3), p < 0.5 ? 1 : 1 - (p - 0.5) / 0.5); }
      for (let n = fx.length - 1; n >= 0; n--) {          // bola caindo na caçapa: escorrega para dentro, encolhe e o aviso sobe
        const e = fx[n], p = (agora - e.t) / 1100; if (p >= 1) { fx.splice(n, 1); continue; }
        if (p < 0.26) { const k = p / 0.26, z = 1 - k * 0.55, x = e.bx + (e.x - e.bx) * Math.min(1, k * 1.5), y = e.by + (e.y - e.by) * Math.min(1, k * 1.5); c.save(); c.beginPath(); c.arc(e.x, e.y, 5.4 + (1 - k) * 3, 0, 7); c.clip(); const q = esf[e.i]; if (q && selos) c.drawImage(q.cv, x - lado * z / 2, y - lado * z / 2, lado * z, lado * z); c.fillStyle = 'rgba(0,0,0,' + k * 0.75 + ')'; c.beginPath(); c.arc(x, y, R * z + 0.2, 0, 7); c.fill(); c.restore(); }
        const cor = e.i === 0 ? '#ff8a7d' : '#ffd066'; c.strokeStyle = cor; c.globalAlpha = Math.max(0, 1 - p * 1.7); c.lineWidth = 1; c.beginPath(); c.arc(e.x, e.y, 6 + p * 12, 0, 7); c.stroke();
        const tx = Math.max(18, Math.min(W - 18, e.x)), ty = Math.max(13, Math.min(H - 7, e.y + (e.y < H / 2 ? 14 : -10))) - p * 5, txt = e.i === 0 ? 'Branca caiu!' : e.i === 15 ? 'Bola 8!' : 'Bola ' + numero(e.i); c.globalAlpha = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3; c.font = '900 5.4px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 1.6; c.strokeStyle = '#0b2219'; c.strokeText(txt, tx, ty); c.fillStyle = cor; c.fillText(txt, tx, ty); c.globalAlpha = 1;
      }
      if (dele && !minha && !sim && bs[0]) { if (agora - dele.t > 2600) dele = null; else { const d = raiz(dele.dx * dele.dx + dele.dy * dele.dy); if (d >= 4) taco(c, bs[0], dele.dx / d, dele.dy / d, Math.max(0, Math.min(1, (d - 5) / 60)), 1); } }
    }
    function quadro(t) {
      if (!vivoUI) return; requestAnimationFrame(quadro);
      const dt = Math.min(0.1, (t - (antes || t)) / 1000); antes = t;
      if (minhaVez()) {
        const gi = (tcl.ArrowRight || tcl.ArrowDown ? 1 : 0) - (tcl.ArrowLeft || tcl.ArrowUp ? 1 : 0); if (gi) { mira1 = Math.min(1, mira1 + dt * 1.6); const a = gi * dt * (tcl.fino ? 0.05 : 0.12 + mira1 * 1.1), c = Math.cos(a), s = Math.sin(a); dir = [dir[0] * c - dir[1] * s, dir[0] * s + dir[1] * c]; contaMira(); } else mira1 = 0;
        if (tcl.Space) { carga += dt * 0.75; const k = carga % 2; puxa = k < 1 ? k : 2 - k; mostraForca(); contaMira(); }
      } else if (modo || puxa) { modo = null; puxa = 0; tcl.Space = false; mostraForca(); }
      solto += (puxa - solto) * Math.min(1, dt * 22);
      if (cpuMira) {          // o computador vira o taco até a linha, respira, recua e só então bate
        const k = cpuMira, p = (t - k.t) / 1000, g = Math.max(0, Math.min(1, p / 0.8)), e = g * g * (3 - 2 * g), r = p < 1 ? 0 : Math.min(1, (p - 1) / 0.55), fo = Math.pow(Math.min(1, k.f / 4.1), 0.6) * r;
        if (sim || m.v !== k.v) cpuMira = null; else if (p > 1.68) { cpuMira = null; dir = [k.ux, k.uy]; atira(k.ux * k.f, k.uy * k.f, 0, k.ey); }
        else { let x = k.de[0] + (k.ux - k.de[0]) * e, y = k.de[1] + (k.uy - k.de[1]) * e, n = raiz(x * x + y * y); if (n < 0.05) { x = k.ux; y = k.uy; n = 1; } const d = 5 + fo * 60; dele = { dx: x / n * d, dy: y / n * d, t }; if (t - k.envio > 90) { k.envio = t; manda(m, { t: 'mira', dx: Math.round(dele.dx * 100) / 100, dy: Math.round(dele.dy * 100) / 100 }); } }
      }
      if (sim && !sim.fim) {
        const s = sim; resto += dt * 120; let n = Math.min(40, Math.floor(resto)); resto -= Math.floor(resto); while (n-- > 0) { if (!passo(s)) { acabou(); break; } }
        if (s.ev && s.ev.length) {          // sons e efeitos do que aconteceu neste quadro
          let bo = 0, tab = 0; for (const e of s.ev) { if (e[0] === 1) bo = Math.max(bo, e[1]); else if (e[0] === 2) tab = Math.max(tab, e[1]); else { let k = BOCA[0], bd = 1e9; for (const b of BOCA) { const dd = (b[0] - e[2]) ** 2 + (b[1] - e[3]) ** 2; if (dd < bd) { bd = dd; k = b; } } fx.push({ x: k[0], y: k[1], bx: e[2], by: e[3], i: e[1], t }); efeito('cacapa'); } }
          if (bo > 0.04) efeito('bola', 0.12 + bo / 2); if (tab > 0.18) efeito('tabela', 0.12 + tab / 2.4); s.ev.length = 0;
        }
      }
      desenha();
      const k = m.v + '|' + (sim ? 1 : 0) + '|' + st().j.map((q) => (vivo(q) ? q.id : '')).join(); if (k !== chave) { chave = k; hud(); }
    }
    function hud() {
      const s0 = st(), j = jog(), meu = lugar(s0), w = s0.w || [0, 0];
      duo.textContent = '';
      [0, 1].forEach((i) => {
        const g0 = s0.g[i], bolas = el('div', 'jg-bolas'); if (g0) { const l0 = g0 === 'a' ? 1 : 8; for (let n = l0; n < l0 + 7; n++) { const p = el('s', s0.b[n] ? '' : 'foi'); p.style.setProperty('--c', tinta(n)); if (g0 === 'b') p.classList.add('lis'); bolas.append(p); } const p = el('s', restam(s0, g0) ? 'esp' : ''); p.style.setProperty('--c', TINTA[8]); bolas.append(p); }
        const dirt = [bolas]; if (w[0] + w[1]) dirt.push(el('span', 'jg-placar', String(w[i]))); const solo2 = j[0] && j[1] && j[0].id === j[1].id; duo.append(faixa(solo2 && i ? Object.assign({}, j[1], { n: 'Treino (você também)' }) : j[i], s0.fim < 0 && !!j[0] && !!j[1] && s0.vez === i, g0 ? 'Bolas ' + NOME[g0] : 'Mesa aberta', dirt));
      });
      const solo = j[0] && j[1] && j[0].id === j[1].id, minha = s0.fim < 0 && !sim && j[0] && j[1] && j[s0.vez].id === eu().id;
      cmd.classList.toggle('dorme', !minha); cmd.hidden = meu < 0; nota.textContent = s0.fim >= 0 ? '' : s0.msg || (minha && !s0.n ? (TOQUE ? 'Arraste o dedo na mesa para mirar. Depois puxe a barra de força e solte.' : 'Mire com o mouse, aperte, puxe para trás e solte.') : '');
      if (s0.fim >= 0) {
        const nome = j[s0.fim] ? j[s0.fim].n : 'Alguém', ganhei = meu >= 0 && !solo && s0.j[s0.fim] && s0.j[s0.fim].id === eu().id, perdi = meu >= 0 && !solo && !ganhei;
        vezTxt(status, 'forte', s0.msg || 'Fim de jogo.'); final(box, { titulo: ganhei ? 'Você venceu!' : nome + ' venceu!', sub: (s0.msg || 'Fim de jogo.') + (perdi ? ' Peça a revanche!' : ''), venceu: ganhei, perdeu: perdi }, !fimVisto); fimVisto = true;
      } else {
        final(box, null); fimVisto = false;
        if (!j[0] || !j[1]) vezTxt(status, '', !j[0] && !j[1] ? 'Sente para jogar: chame alguém, treine sozinho ou enfrente o computador.' : 'Falta um jogador. Quem estiver na sala pode sentar.');
        else if (sim) vezTxt(status, 'dele', 'Bolas rolando…');
        else if (minha) vezTxt(status, 'minha', s0.mao ? 'Branca na mão: arraste e jogue' : solo ? 'Sua tacada' : 'Sua vez');
        else vezTxt(status, 'dele', 'Vez de ' + j[s0.vez].n);
        if (!sim) { if (minha && nVisto !== s0.n) sugere(); if (minha && vezAntes >= 0 && vezAntes !== s0.vez && !solo) anuncia(box, s0.mao ? 'Branca na mão!' : 'Sua vez'); else if (minha && nVisto >= 0 && s0.n !== nVisto && s0.bom === s0.vez) anuncia(box, 'Boa! Continue', true); vezAntes = s0.vez; nVisto = s0.n; }
      }
      acoes.textContent = '';
      if (meu < 0) { const livre = j.findIndex((q) => !q); if (livre >= 0) acoes.append(bt('Sentar para jogar', 'ouro', () => sentar(m, livre))); }
      else {
        const livre = j.findIndex((q) => !q);
        if (livre >= 0) { [1, 2, 3].forEach((n) => acoes.append(bt('Computador ' + NIVEL[n].n, n === 2 ? 'ouro' : '', () => { m.st.nv = n; m.st.j[livre] = { id: 'cpu', n: 'Computador (' + NIVEL[n].n + ')' }; publica(m); }))); acoes.append(bt('Treinar sozinho', '', () => { m.st.j[livre] = { id: eu().id, n: eu().name }; publica(m); })); }
        if ((s0.n > 0 || s0.fim >= 0) && !sim) acoes.append(bt(s0.fim >= 0 ? 'Revanche' : 'Arrumar as bolas', s0.fim >= 0 ? 'ouro' : '', () => { const o = m.st; m.st = TIPOS.pool.novo(); m.st.j = o.j; m.st.nv = o.nv; if (o.fim >= 0) { m.st.w = o.w || [0, 0]; m.st.vez = 1 - o.fim; } publica(m); }));
        acoes.append(bt('Levantar', 'verm', () => { m.st.j = m.st.j.map((q) => (q && (q.id === eu().id || q.id === 'cpu') ? null : q)); m.st.w = [0, 0]; publica(m); }));
      }
      cpu();
    }
    mostraForca(); requestAnimationFrame(quadro);
    return { tiro, miraDe, poeDe, tecla, espia: () => ({ dele: dele && { dx: dele.dx, dy: dele.dy }, fx: fx.length, sim: !!sim, dir: dir.slice(), puxa }), pinta() { if (sim && !sim.meu && sim.v !== m.v) { if (sim.fim) sim = null; else sim.sai = true; } if (pensa !== m.v) pensa = null; chave = ''; }, fecha() { vivoUI = false; clearTimeout(cpuT); } };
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
function pintaCampo(c) {          // mesa do totó: madeira, gramado em faixas, linhas e a rede dos gols
  const g = c.createLinearGradient(0, 0, 0, FLH); g.addColorStop(0, '#c58a4e'); g.addColorStop(0.5, '#a96d35'); g.addColorStop(1, '#7d4a20'); c.fillStyle = g; c.beginPath(); c.roundRect(0, 0, FLW, FLH, 9); c.fill(); let sd = 5; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  c.save(); c.clip(); for (let i = 0; i < 70; i++) { c.strokeStyle = r() < 0.5 ? 'rgba(70,35,10,.16)' : 'rgba(255,225,170,.14)'; c.lineWidth = 0.3 + r() * 0.4; const y = r() * FLH; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(FLW * 0.3, y + r() * 2, FLW * 0.7, y - r() * 2, FLW, y); c.stroke(); } c.restore(); c.strokeStyle = 'rgba(255,235,200,.5)'; c.lineWidth = 0.7; c.beginPath(); c.roundRect(0.6, 0.6, FLW - 1.2, FLH - 1.2, 8.6); c.stroke();
  c.translate(FP, FP); c.fillStyle = 'rgba(50,25,8,.55)'; c.fillRect(-1.4, -1.4, FW + 2.8, FH + 2.8); for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#3fae57' : '#4cbb62'; c.fillRect(i * FW / 10, 0, FW / 10 + 0.3, FH); } for (let i = 0; i < 1500; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,200,.07)' : 'rgba(0,50,15,.09)'; c.fillRect(r() * FW, r() * FH, 0.4, 1.3); }
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 0.8; c.strokeRect(0.6, 0.6, FW - 1.2, FH - 1.2); c.beginPath(); c.moveTo(FW / 2, 0); c.lineTo(FW / 2, FH); c.stroke(); c.beginPath(); c.arc(FW / 2, FH / 2, 13, 0, 7); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(FW / 2, FH / 2, 1.1, 0, 7); c.fill(); c.strokeRect(0.6, GOL0 - 11, 25, GOL1 - GOL0 + 22); c.strokeRect(FW - 25.6, GOL0 - 11, 25, GOL1 - GOL0 + 22); c.strokeRect(0.6, GOL0 - 1, 10, GOL1 - GOL0 + 2); c.strokeRect(FW - 10.6, GOL0 - 1, 10, GOL1 - GOL0 + 2);
  for (const [x, y, w, h, a] of [[0, 0, FW, 4, 1], [0, 0, 4, FH, 0]]) { const q = a ? c.createLinearGradient(0, 0, 0, 4) : c.createLinearGradient(0, 0, 4, 0); q.addColorStop(0, 'rgba(0,40,12,.3)'); q.addColorStop(1, 'rgba(0,40,12,0)'); c.fillStyle = q; c.fillRect(x, y, w, h); }
  [[-FP + 2, 0], [FW, 1]].forEach(([x, i]) => { c.fillStyle = '#141824'; c.fillRect(x, GOL0, FP - 2, GOL1 - GOL0); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 0.35; c.beginPath(); for (let k = GOL0; k <= GOL1; k += 2.4) { c.moveTo(x, k); c.lineTo(x + FP - 2, k); } for (let k = 0; k <= FP - 2; k += 2.4) { c.moveTo(x + k, GOL0); c.lineTo(x + k, GOL1); } c.stroke(); c.fillStyle = CORT[i][0]; const px = i ? FW - 0.4 : -1.2; c.fillRect(px, GOL0 - 1.4, 1.6, 2.2); c.fillRect(px, GOL1 - 0.8, 1.6, 2.2); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(px + 0.3, GOL0, 0.7, GOL1 - GOL0); });
}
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
        const lado = (f.vu[time] || 0) * folga(n), frente = (b[0] - x) * dir > -MW * 0.4;
        if (chute && f.k[time] > 3) {          // chute: o boneco gira e manda a bola para a frente; pegar na beirada ou com a barra andando dá ângulo
          const forca = frente ? 3.9 : 2.4; b[2] = dir * forca; b[3] = b[3] * 0.25 + (b[1] - my) * 0.2 + lado * 0.85; b[0] = x + dir * (MW + BR + 0.1); f.chutou = Math.max(f.chutou || 0, forca);
        } else {                               // boneco parado: a bola bate e amortece, como no totó de verdade
          let nx, ny; if (d2 > 0) { const d = raiz(d2); nx = dx / d; ny = dy / d; b[0] = cx + nx * (BR + 0.02); b[1] = cy + ny * (BR + 0.02); } else { nx = b[0] >= x ? 1 : -1; ny = 0; b[0] = x + nx * (MW + BR + 0.1); }
          const vn = b[2] * nx + (b[3] - lado * 0.9) * ny; if (vn < 0) { b[2] -= 1.78 * vn * nx; b[3] -= 1.78 * vn * ny; f.bateu = Math.max(f.bateu || 0, -vn); }
          f.preso = (f.preso || 0) + 1; if (f.preso > 9 && b[2] * b[2] + b[3] * b[3] < 0.8) { b[2] = dir * 1.35; b[3] = (b[1] - my) * 0.12 + (Math.random() - 0.5) * 0.7; if (frente) b[0] = x + dir * (MW + BR + 0.1); f.preso = 0; f.chutou = Math.max(f.chutou || 0, 1.2); }
        }
        if (b[3] > 2.8) b[3] = 2.8; else if (b[3] < -2.8) b[3] = -2.8; f.toque = 6; f.junto = 3; break;
      }
    }
  }
  if (gol) return gol;
  b[2] *= 0.9982; b[3] *= 0.9982; if (f.junto > 0) f.junto--; else f.preso = 0;
  if (b[2] * b[2] + b[3] * b[3] < 0.05) { if (++f.parada > 40) { b[2] = (Math.random() < 0.5 ? -1 : 1) * 0.9; b[3] = b[1] < FH / 2 ? 0.7 : -0.7; f.parada = 0; } } else f.parada = 0;
  if (f.k[0] > 0) f.k[0]--; if (f.k[1] > 0) f.k[1]--; if (f.toque > 0) f.toque--;
  return 0;
}
TIPOS.foos = {
  nome: 'Totó', icone: '⚽', pix: 1, acao: 'Jogar totó', comSom: true, sub: 'Mova as barras com o mouse ou o dedo. Clique ou espaço chuta. Vence quem fizer 5.', largura: 900, raio: 2.7,
  novo: () => ({ j: [null, null], g: [0, 0], fim: -1 }),
  msg(m, d) { const a = J.aberto(); if (a && a.m === m && a.ui.rede) a.ui.rede(d); },
  monta(corpo, m) {
    const duo = el('div', 'jg-duo'), box = el('div', 'jg-mesa'), cv = el('canvas'), status = el('div', 'jg-status'), chute = bt('Chutar', 'ouro tt-chute', () => chuta()), acoes = el('div', 'jg-acoes');
    box.append(cv); box.style.setProperty('--prop', '1.667'); box.style.setProperty('--sobra', '318px'); corpo.append(duo, box, chute, status, acoes);
    const f = { b: [FW / 2, FH / 2, 0, 0], u: [0, 0], vu: [0, 0], k: [0, 0], pausa: 0, parada: 0, toque: 0 };
    let vivoUI = true, dtq = 0.016, antes = 0, resto = 0, chave = '', meuU = 0, tecl = 0, envio = 0, alvoU = [0, 0], festa = 0, fimVisto = false, golsVistos = -1;
    const st = () => m.st, jog = () => st().j.map((q) => (vivo(q) ? q : null));
    const souHost = () => { const j = jog(); return !!j[0] && j[0].id === eu().id; };
    const valendo = () => { const j = jog(); return st().fim < 0 && !!j[0] && !!j[1]; };
    let gVisto = [0, 0]; function gritaGol(lado) { gVisto = st().g.slice(); if (v3) { v3.gol(lado); anuncia(box, 'GOOOL!', true); } }
    function chuta() { const i = lugar(st()); if (i < 0 || !valendo() || f.k[i] > 0) return; f.k[i] = 12; if (!souHost()) manda(m, { t: 'u', u: meuU, c: 1 }); if (souHost() && st().j[1] && st().j[1].id === eu().id) f.k[1] = 12; }
    function rede(d) {
      if (d.t === 'u' && souHost()) { if (isFinite(d.u)) alvoU[1] = Math.max(-1, Math.min(1, d.u)); if (d.c) f.k[1] = 12; }
      else if (d.t === 'f' && !souHost() && Array.isArray(d.b) && d.b.length === 4 && d.b.every(isFinite) && Array.isArray(d.u)) {
        const meu = lugar(st());
        f.b[0] += (d.b[0] - f.b[0]) * 0.65; f.b[1] += (d.b[1] - f.b[1]) * 0.65; f.b[2] = d.b[2]; f.b[3] = d.b[3]; f.pausa = d.p | 0;
        if (Math.abs(d.b[0] - f.b[0]) > 30) { f.b[0] = d.b[0]; f.b[1] = d.b[1]; }
        alvoU[0] = d.u[0]; if (meu !== 1) alvoU[1] = d.u[1]; if (Array.isArray(d.c)) { if (d.c[0]) f.k[0] = 10; if (d.c[1] && meu !== 1) f.k[1] = 10; }
      }
    }
    box.onpointerdown = box.onpointermove = (e) => { if (lugar(st()) < 0) return; if (e.type === 'pointerdown') { try { box.setPointerCapture(e.pointerId); } catch (x) {} } const q = box.getBoundingClientRect(); meuU = Math.max(-1, Math.min(1, ((e.clientY - q.top) / q.height - 0.5) * 2.3)); if (e.type === 'pointerdown' && e.pointerType === 'mouse') chuta(); };
    function tecla(e) {
      const on = e.type === 'keydown';
      if (e.code === 'KeyW' || e.code === 'ArrowUp') { tecl = on ? -1 : tecl === -1 ? 0 : tecl; e.preventDefault(); }
      else if (e.code === 'KeyS' || e.code === 'ArrowDown') { tecl = on ? 1 : tecl === 1 ? 0 : tecl; e.preventDefault(); }
      else if (e.code === 'Space') { e.preventDefault(); if (on && !e.repeat) chuta(); }
    }
    function cpu() {          // o computador leva a barra mais próxima da bola até ela, sem pressa
      let melhor = null, bd = 1e9; for (const [x, time, n] of BARRAS) { if (time !== 1) continue; const d = Math.abs(x - f.b[0]) + (f.b[0] > x ? 12 : 0); if (d < bd) { bd = d; melhor = [x, n]; } }
      const [x, n] = melhor; let alvo = 0, md = 1e9; for (let i = 0; i < n; i++) { const d = f.b[1] - baseY(n, i); if (Math.abs(d) < Math.abs(md)) md = d; } alvo = Math.max(-1, Math.min(1, md / folga(n)));
      alvoU[1] += Math.max(-0.045, Math.min(0.045, alvo - alvoU[1])); if (Math.abs(f.b[0] - x) < 9 && f.b[0] < x + 2 && Math.random() < 0.16) f.k[1] = 12;
    }
    let v3 = null, fechado = false; import(new URL('toto-3d.js', document.baseURI).href).then((L) => { if (fechado) return; try { v3 = L.cria(box, { BARRAS, folga, baseY, GOL0, GOL1 }); } catch (e) { v3 = null; } if (v3) box.classList.add('tem3d'); }).catch(() => {});      // sem 3D no aparelho, segue o desenho de cima
    let camada = null; const rastro = [], conf = []; let giroB = 0;
    function desenha() {
      if (v3 && v3.mede(dtq) && !box.dataset.fica3d) { v3.destroi(); v3 = null; box.classList.remove('tem3d'); }
      if (v3) { v3.quadro(f, dtq, st().g); return; }
      const c = tela(cv, FLW, FLH), kpx = cv.width / FLW, b = f.b;
      if (!camada || camada.width !== cv.width || camada.height !== cv.height) { camada = document.createElement('canvas'); camada.width = cv.width; camada.height = cv.height; const q = camada.getContext('2d'); q.scale(kpx, kpx); pintaCampo(q); }
      c.clearRect(0, 0, FLW, FLH); if (festa > 30) c.translate((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2); c.drawImage(camada, 0, 0, FLW, FLH); c.translate(FP, FP);
      const vb = raiz(b[2] * b[2] + b[3] * b[3]); rastro.push([b[0], b[1]]); if (rastro.length > 9) rastro.shift(); if (vb > 1.4) rastro.forEach((q, i) => { c.fillStyle = 'rgba(255,255,255,' + (i / 9 * 0.22 * Math.min(1, vb / 3)).toFixed(3) + ')'; c.beginPath(); c.arc(q[0], q[1], BR * (0.4 + i / 15), 0, 7); c.fill(); });
      c.fillStyle = 'rgba(0,30,12,.36)'; c.beginPath(); c.ellipse(b[0] + 0.9, b[1] + 1.5, BR, BR * 0.85, 0, 0, 7); c.fill();
      giroB += vb / BR; c.save(); c.beginPath(); c.arc(b[0], b[1], BR, 0, 7); c.clip(); c.fillStyle = '#f8f6ee'; c.fillRect(b[0] - 3, b[1] - 3, 6, 6); { const ux = vb > 0.01 ? b[2] / vb : 1, uy = vb > 0.01 ? b[3] / vb : 0; c.fillStyle = '#2b2f3c'; for (let i = 0; i < 3; i++) { const fz = giroB + i * 2.094, zz = Math.cos(fz); if (zz < -0.15) continue; const o = Math.sin(fz) * BR, l = (i - 1) * 1.1; c.beginPath(); c.arc(b[0] + ux * o - uy * l, b[1] + uy * o + ux * l, 0.75 * Math.max(0.35, zz), 0, 7); c.fill(); } } const gb = c.createRadialGradient(b[0] - 1, b[1] - 1.1, 0.3, b[0], b[1], BR); gb.addColorStop(0, 'rgba(255,255,255,.75)'); gb.addColorStop(0.5, 'rgba(255,255,255,0)'); gb.addColorStop(1, 'rgba(30,40,60,.4)'); c.fillStyle = gb; c.fillRect(b[0] - 3, b[1] - 3, 6, 6); c.restore();
      for (const [x, time, n] of BARRAS) {
        const des = f.u[time] * folga(n), dir = time ? -1 : 1, kf = f.k[time], g = kf > 8 ? (12 - kf) / 4 * 5.2 : kf > 0 ? kf / 8 * 5.2 : 0;      // o pé vai à frente rápido e volta devagar
        c.fillStyle = 'rgba(0,25,10,.25)'; c.fillRect(x + 0.6, -FP, 1.8, FLH); const gm = c.createLinearGradient(x - 1, 0, x + 1, 0); gm.addColorStop(0, '#aab0c0'); gm.addColorStop(0.35, '#ffffff'); gm.addColorStop(1, '#7c8296'); c.fillStyle = gm; c.fillRect(x - 0.9, -FP - 1 + des * 0.5, 1.8, FLH + 2);
        const my = time ? FH + 3 + des * 0.35 : -FP + 0.5 + des * 0.35; c.fillStyle = CORT[time][1]; c.beginPath(); c.roundRect(x - 2.1, my, 4.2, FP - 3, 1.6); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x - 1.3, my + 0.6, 0.9, FP - 4.4);
        for (let i = 0; i < n; i++) {
          const y = baseY(n, i) + des, px = x + dir * g; c.fillStyle = 'rgba(0,30,12,.32)'; c.beginPath(); c.roundRect(x - MW + 1 + dir * g * 0.6, y - MH + 1.6, MW * 2, MH * 2, 2.2); c.fill();
          c.fillStyle = '#1d2130'; c.beginPath(); c.roundRect(Math.min(px, x) - 1.9, y - 3.3, Math.abs(px - x) + 3.8, 2.6, 1.2); c.roundRect(Math.min(px, x) - 1.9, y + 0.7, Math.abs(px - x) + 3.8, 2.6, 1.2); c.fill();
          c.fillStyle = CORT[time][1]; c.beginPath(); c.roundRect(x - MW - dir * g * 0.12, y - MH + 0.3, MW * 2, MH * 2, 2.4); c.fill(); c.fillStyle = CORT[time][0]; c.beginPath(); c.roundRect(x - MW - dir * g * 0.12, y - MH, MW * 2, MH * 2 - 1, 2.4); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x - MW + 0.7 - dir * g * 0.12, y - MH + 1.2, 1, MH * 2 - 3.4);
          const hx = x - dir * g * 0.3; c.fillStyle = ['#4a2f1d', '#2a1c14', '#8a5a2c', '#1c1a1f'][(i + (x | 0)) % 4]; c.beginPath(); c.arc(hx - dir * 0.3, y, 2.15, 0, 7); c.fill(); c.fillStyle = ['#f2d2b0', '#c98d5f', '#8d5a3a', '#e8b98e'][(i * 3 + (x | 0)) % 4]; c.beginPath(); c.arc(hx + dir * 0.55, y, 1.6, 0, 7); c.fill();
        }
      }
      for (let i = conf.length - 1; i >= 0; i--) { const q = conf[i]; q[0] += q[2]; q[1] += q[3]; q[3] += 0.03; q[4]--; if (q[4] <= 0) { conf.splice(i, 1); continue; } c.fillStyle = q[5]; c.globalAlpha = Math.min(1, q[4] / 20); c.fillRect(q[0], q[1], 1.6, 1); c.globalAlpha = 1; }
      if (festa > 0) { if (festa > 40 && conf.length < 60) for (let i = 0; i < 6; i++) conf.push([FW / 2 + (Math.random() - 0.5) * 120, FH * 0.3 + Math.random() * 20, (Math.random() - 0.5) * 1.6, -Math.random() * 1.4, 40 + Math.random() * 30, ['#ffd24a', '#ff6b5e', '#4d9bff', '#fff'][i % 4]]); const k = Math.min(1, (50 - festa) / 9), z = 0.5 + 0.5 * k + Math.sin(k * 3.14) * 0.22; c.save(); c.globalAlpha = Math.min(1, festa / 10); c.translate(FW / 2, FH / 2); c.scale(z, z); c.font = '900 30px "Bricolage Grotesque", Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = '#14361f'; c.strokeText('GOOOL!', 0, 0); c.fillStyle = '#ffd24a'; c.fillText('GOOOL!', 0, 0); c.restore(); }
    }
    function quadro(t) {
      if (!vivoUI) return; requestAnimationFrame(quadro);
      const dt = Math.min(0.1, (t - (antes || t)) / 1000); antes = t; dtq = dt; resto += dt * 60; let n = Math.min(8, Math.floor(resto)); resto -= Math.floor(resto);
      const meu = lugar(st()), host = souHost(), joga = valendo();
      while (n-- > 0) {
        if (tecl) meuU = Math.max(-1, Math.min(1, meuU + tecl * 0.06));
        if (host) { alvoU[0] = meuU; const j1 = st().j[1]; if (j1 && j1.id === 'cpu') cpu(); else if (j1 && j1.id === eu().id) alvoU[1] = meuU; } else if (meu === 1) alvoU[1] = meuU;
        for (const i of [0, 1]) { const a = f.u[i]; f.u[i] += Math.max(-0.11, Math.min(0.11, alvoU[i] - a)); f.vu[i] = f.u[i] - a; }
        if (festa > 0) festa--;
        if (!joga) continue;
        const gol = tique(f);
        if (gol && host) { const s0 = m.st; s0.g[gol - 1]++; festa = 50; efeito('gol'); gritaGol(gol - 1); golsVistos = s0.g[0] + s0.g[1]; if (s0.g[gol - 1] >= 5) s0.fim = gol - 1; saida(f, gol === 2); publica(m); }
        else if (gol) { f.b[0] = Math.max(-BR, Math.min(FW + BR, f.b[0])); f.b[2] = 0; f.b[3] = 0; }
      }
      if (f.chutou) { efeito('chute', f.chutou / 3.3); if (v3 && f.chutou > 2) { v3.bate(f.chutou / 3.9); v3.faisca(f.b[0], f.b[1], 5); } f.chutou = 0; } if (f.bateu) { if (f.bateu > 0.3) efeito('parede', f.bateu / 2.5); f.bateu = 0; }
      if (joga && t - envio > 115) { envio = t; if (host) manda(m, { t: 'f', b: f.b.map((v) => Math.round(v * 100) / 100), u: [Math.round(f.u[0] * 100) / 100, Math.round(alvoU[1] * 100) / 100], c: [f.k[0] > 6 ? 1 : 0, f.k[1] > 6 ? 1 : 0], p: f.pausa }); else if (meu === 1) manda(m, { t: 'u', u: Math.round(meuU * 100) / 100 }); }
      desenha();
      const k = m.v + '|' + st().j.map((q) => (vivo(q) ? q.id : '')).join(); if (k !== chave) { const gs = st().g[0] + st().g[1]; if (golsVistos >= 0 && gs > golsVistos) { festa = 45; efeito('gol'); gritaGol(st().g[0] > gVisto[0] ? 0 : 1); } gVisto = st().g.slice(); golsVistos = gs; chave = k; hud(); }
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
    return { rede, tecla, espia: () => ({ u: f.u.slice(), b: f.b.slice() }), pinta() { chave = ''; }, fecha() { vivoUI = false; fechado = true; if (v3) { v3.destroi(); v3 = null; } sair(); } };
  }
};
})();

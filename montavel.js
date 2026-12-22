// Boneco montável em pixel art: cabeça no tom de pele escolhido + roupa + cabelo, cada camada tingida na cor escolhida.
// As camadas vêm prontas em montavel.webp (12 quadros por linha, no mesmo formato dos bonecos prontos):
// cabeça nos 8 tons de pele, braços, roupas, cabelos, acessórios, barbas e, no fim, a calça e o sapato de cada roupa
// separados (para ter cor própria), todos em cinza para receber a cor.
// O desenho no mapa usa o mesmo caminho dos bonecos prontos (bonecos.js), inclusive sentado.
(() => {
const S = window.SALINHA; if (!S || window.SALINHA_MONTAVEL) return;
const { $, el } = S;
let img = null, M = null; const cache = new Map(), camadas = new Map();
const rnd = (n) => Math.floor(Math.random() * n);
const AVp = () => window.SALINHA_AVATAR;
const parte = (k) => { const A = AVp(); return A && A.parts.find((p) => p.k === k); };
const cor = (arr, v) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : arr[v | 0] || arr[0]);

// paletas maiores (as cores novas entram no fim, para quem já escolheu continuar com a mesma cor)
const MAIS = {
  h: ['#3a2a1f', '#6e4a2f', '#8a5a36', '#c08a4e', '#e8c27a', '#c9c9cf', '#ffffff', '#ff7a59', '#2fb3c9', '#9be15d', '#1d2a5c', '#5c1d3a'],
  c: ['#ffffff', '#c9cfd8', '#6b7280', '#0f172a', '#14532d', '#84cc16', '#facc15', '#fb923c', '#be123c', '#7c2d12', '#c2a383', '#0ea5e9', '#1e3a8a', '#a855f7', '#f472b6', '#99f6e4'],
  p: ['#0f172a', '#334155', '#94a3b8', '#1e3a8a', '#0ea5e9', '#14532d', '#84cc16', '#facc15', '#fb923c', '#be123c', '#a855f7', '#f472b6', '#ffffff', '#c2a383'],
  f: ['#6b7280', '#0f172a', '#ffffff', '#c2a383', '#14532d', '#a855f7', '#f472b6', '#facc15', '#0ea5e9', '#be123c'],
  e: ['#0f172a', '#ffffff', '#c2a383', '#7c2d12', '#14532d', '#84cc16', '#fb923c', '#0ea5e9', '#a855f7', '#9ca3af']
};
const LUZES = { k: 'm', label: 'Luzes no cabelo', names: ['Sem luzes', 'Nas pontas', 'Mechas'] };
const COR_LUZES = { k: 'n', label: 'Cor das luzes', colors: ['#f2e6c9', '#e8c27a', '#ff7a59', '#e58fb8', '#7d5ba6', '#3b5ba9', '#2fb3c9', '#4fae93', '#b23a48', '#ffffff'], custom: true };
const ESTAMPA = { k: 'z', label: 'Estampa', names: ['Lisa', 'Listras', 'Xadrez', 'Bolinhas', 'Degradê'] };
const OCULOS = { k: 'o', label: 'Óculos', names: ['Sem óculos', 'Óculos', 'Óculos escuros'] };
const COR_OCULOS = { k: 'g', label: 'Cor dos óculos', colors: ['#20222c', '#7a5234', '#b23a48', '#3b5ba9', '#d9b25f', '#e56b9f', '#4fae93', '#f3f1ea'], custom: true };
let BARBA = { k: 'b', label: 'Barba', names: ['Nenhuma'] };
// acessório de cabeça: índice no editor -> linha de acessório no atlas
const CABECA = ['Nenhum', 'Chapéu', 'Fone', 'Boné', 'Gorro', 'Turbante', 'Hijab'], CAB = [-1, 0, 1, 2, 3, 6, 7];

// ---- encaixe das peças na cabeça (cabelo, acessórios, óculos e barba) ----
// Nos quadros de passo a cabeça anda 1 a 2 pontos para o lado, mas as peças eram desenhadas paradas: o cabelo, o chapéu,
// o fone, os óculos e a barba "escorregavam" da cabeça enquanto o boneco andava. Aqui cada peça acompanha a cabeça.
const PASSO = [0, 0, -2, 0, -1, -2, 0, 1, 2, 0, 2, 0];
// De lado, os cabelos curtos e volumosos ficavam para trás e para cima da cabeça (pareciam um capacete solto, com a nuca
// aparecendo embaixo): puxa o cabelo para a frente, para abraçar a cabeça. Pontos para o lado do rosto.
const LADO_CABELO = { 'Cacheado curto': 4, 'Afro curto': 4, 'Black power': 4, 'Moicano': 4, 'Espetado': 4, 'Social': 4, 'Twists': 2 };
// Chapéu: ficava em cima da cabeça, sem "vestir" (de lado, a aba da frente ficava alta e o chapéu inclinado para trás,
// parecendo flutuar). Desce o chapéu e, de lado, endireita a aba. O gorro, de lado, também ficava com a dobra da frente
// levantada, solta da testa: desce um pouco e endireita. (índice do acessório: 0 chapéu, 3 gorro)
const VESTE = { 0: { desce: 6, lado: 6, inclina: 0.14 }, 3: { desce: 0, lado: 2, inclina: 0.08 } }, EIXO = 72;
// Fone: as conchas ficavam em cima do rosto (encostando nos olhos) em vez de nas orelhas, e o arco ficava colado na careca,
// atravessando o cabelo. Abre as conchas para as orelhas e, com cabelo, o arco sobe até o topo do cabelo.
const FONE = { abre: 6, desce: 3, centro: 72, corte: 70, corteLado: 71, afunda: 2, rente: ['Moicano'] };
const brutas = new Map();
// endireita a aba do chapéu de lado: cada coluna desce um pouco mais quanto mais perto do rosto (sem borrar o pixel art)
function inclinaQuadro(px, W, x0, w, h, k, cx) {
  const q = new Uint8ClampedArray(w * h * 4);
  for (let x = 0; x < w; x++) { const d = Math.round(k * (cx - x)); for (let y = 0; y < h; y++) { const ys = y - d; if (ys < 0 || ys >= h) continue; const i = (ys * W + x0 + x) * 4, j = (y * w + x) * 4; q[j] = px[i]; q[j + 1] = px[i + 1]; q[j + 2] = px[i + 2]; q[j + 3] = px[i + 3]; } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * W + x0 + x) * 4, j = (y * w + x) * 4; px[i] = q[j]; px[i + 1] = q[j + 1]; px[i + 2] = q[j + 2]; px[i + 3] = q[j + 3]; }
}
// abre o fone de frente e de costas: metade esquerda para a esquerda, metade direita para a direita, o meio do arco esticado
function abreQuadro(px, W, x0, w, h, e, c) {
  const q = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const xs = x <= c - e ? x + e : x >= c + 1 + e ? x - e : (x <= c ? c : c + 1); if (xs < 0 || xs >= w) continue;
    const i = (y * W + x0 + xs) * 4, j = (y * w + x) * 4; q[j] = px[i]; q[j + 1] = px[i + 1]; q[j + 2] = px[i + 2]; q[j + 3] = px[i + 3];
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * W + x0 + x) * 4, j = (y * w + x) * 4; px[i] = q[j]; px[i + 1] = q[j + 1]; px[i + 2] = q[j + 2]; px[i + 3] = q[j + 3]; }
}
// sobe o arco do fone d pontos: tudo acima da linha "corte" sobe e o pedaço reto das hastes (a linha do corte) é repetido
function sobeArco(px, W, x0, w, h, d, corte) {
  if (d <= 0) return;
  for (let y = 0; y < corte; y++) for (let x = 0; x < w; x++) {
    const i = (y * W + x0 + x) * 4, ys = y + d, j = (ys < corte ? ys * W + x0 + x : corte * W + x0 + x) * 4;
    px[i] = px[j]; px[i + 1] = px[j + 1]; px[i + 2] = px[j + 2]; px[i + 3] = px[j + 3];
  }
}
// a linha do atlas já com as peças no lugar (sem cor)
function bruta(linha) {
  let t = brutas.get(linha); if (t) return t;
  const W = M.cw * 12, H = M.ch; t = document.createElement('canvas'); t.width = W; t.height = H; const g = t.getContext('2d');
  const peca = linha >= M.cabelo && (M.calca == null || linha < M.calca);
  if (!peca) { g.drawImage(img, 0, linha * H, W, H, 0, 0, W, H); return t; }
  const cab = linha - M.cabelo, ac = linha - M.acess, nome = cab >= 0 && cab < M.nCabelo ? M.cabelos[cab] : '';
  const veste = M.acess != null && VESTE[ac], fone = ac === 1, lado = LADO_CABELO[nome] || 0;
  for (let f = 0; f < 12; f++) {
    const de = f >= 3 && f <= 5 ? -1 : f >= 6 && f <= 8 ? 1 : 0;   // de lado: para que lado fica o rosto
    const dx = PASSO[f] + de * lado, dy = veste ? (de ? veste.lado : veste.desce) : fone && !de ? FONE.desce : 0;
    g.save(); g.beginPath(); g.rect(f * M.cw, 0, M.cw, H); g.clip();
    g.drawImage(img, f * M.cw, linha * H, M.cw, H, f * M.cw + dx, dy, M.cw, H); g.restore();
  }
  if (veste || fone) {
    const d = g.getImageData(0, 0, W, H), px = d.data;
    for (let f = 0; f < 12; f++) {
      const de = f >= 3 && f <= 5 ? -1 : f >= 6 && f <= 8 ? 1 : 0;
      if (veste && de) inclinaQuadro(px, W, f * M.cw, M.cw, H, -de * veste.inclina, EIXO + PASSO[f]);
      if (fone && !de) abreQuadro(px, W, f * M.cw, M.cw, H, FONE.abre, FONE.centro + PASSO[f]);
    }
    g.putImageData(d, 0, 0);
  }
  if (brutas.size > 14) brutas.delete(brutas.keys().next().value);
  brutas.set(linha, t); return t;
}
// o fone em cima desse cabelo: em cada quadro o arco sobe até encostar no topo do cabelo (afundando um pouquinho), sem passar
// do contorno do cabelo em nenhum ponto (conta pela coluna em que o cabelo está mais baixo, ignorando pontinhos soltos)
function foneNoCabelo(fc, y) {
  const nome = M.cabelos[y]; if (y >= M.nCabelo || FONE.rente.includes(nome)) return fc;
  const W = M.cw * 12, H = M.ch, ha = alfa(M.cabelo + y), fa = alfa(M.acess + 1), sobe = [];
  for (let f = 0; f < 12; f++) {
    const de = f >= 3 && f <= 8, corte = de ? FONE.corteLado : FONE.corte + FONE.desce, dif = [], topo = new Int16Array(M.cw).fill(-1);
    for (let x = 0; x < M.cw; x++) for (let yy = 0; yy < corte; yy++) if (fa[yy * W + f * M.cw + x] > 100) { topo[x] = yy; break; }
    // de frente e de costas conta só a parte de cima do arco (as hastes dos lados descem junto do rosto)
    let alto = H; for (let x = 0; x < M.cw; x++) if (topo[x] >= 0 && topo[x] < alto) alto = topo[x];
    for (let x = 0; x < M.cw; x++) {
      let ht = -1; const X = f * M.cw + x, bt = topo[x];
      if (bt < 0 || (!de && bt > alto + 8)) continue;
      for (let yy = 0; yy < H; yy++) if (ha[yy * W + X] > 100) { ht = yy; break; }
      dif.push(ht < 0 ? 0 : bt - ht);
    }
    dif.sort((a, b) => a - b); sobe.push(dif.length ? Math.max(0, dif[Math.floor(dif.length * 0.1)] - FONE.afunda) : 0);
  }
  if (!sobe.some((v) => v > 0)) return fc;
  fc = copia(fc); const g = fc.getContext('2d'), d = g.getImageData(0, 0, W, H);
  for (let f = 0; f < 12; f++) sobeArco(d.data, W, f * M.cw, M.cw, H, sobe[f], f >= 3 && f <= 8 ? FONE.corteLado : FONE.corte + FONE.desce);
  g.putImageData(d, 0, 0); return fc;
}
// uma linha do atlas, tingida (multiplica a cor sobre o cinza e devolve a transparência original). Guardada para reaproveitar.
function camada(linha, tinta) {
  const ch = linha + '|' + (tinta || ''); let t = camadas.get(ch); if (t) return t;
  const W = M.cw * 12; t = document.createElement('canvas'); t.width = W; t.height = M.ch; const g = t.getContext('2d');
  g.drawImage(bruta(linha), 0, 0);
  if (tinta) {
    // mapa de tons: o tom mais comum da camada vira exatamente a cor escolhida, as sombras escurecem e o brilho clareia um pouco
    // (antes a cor era multiplicada sobre o cinza, e tudo saía escuro e apagado; a manga saía mais clara que a camisa)
    const d = g.getImageData(0, 0, W, M.ch), px = d.data, m = tomRef(linha, px), c = [1, 3, 5].map((i) => parseInt(tinta.slice(i, i + 2), 16)), sobe = 255 / m - 1;
    for (let i = 0; i < px.length; i += 4) {
      if (!px[i + 3]) continue;
      const k = (px[i] + px[i + 1] + px[i + 2]) / 3 / m;
      if (k <= 1) { px[i] = c[0] * k; px[i + 1] = c[1] * k; px[i + 2] = c[2] * k; }
      else { const t = Math.min(1, (k - 1) / sobe) * 0.4; px[i] = c[0] + (255 - c[0]) * t; px[i + 1] = c[1] + (255 - c[1]) * t; px[i + 2] = c[2] + (255 - c[2]) * t; }
    }
    g.putImageData(d, 0, 0);
  }
  if (camadas.size > 28) camadas.delete(camadas.keys().next().value);
  camadas.set(ch, t); return t;
}
// tom de referência de cada linha (o tom que fica igual à cor escolhida): 3/4 dos pontos opacos são mais escuros que ele
const refs = new Map();
function tomRef(linha, px) {
  if (refs.has(linha)) return refs.get(linha);
  const h = new Uint32Array(256); let n = 0;
  for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 200) { h[((px[i] + px[i + 1] + px[i + 2]) / 3) | 0]++; n++; }
  let r = 128; if (n) { let acc = 0; for (let v = 0; v < 256; v++) { acc += h[v]; if (acc >= n * 0.75) { r = v; break; } } }
  r = Math.max(40, Math.min(235, r)); refs.set(linha, r); return r;
}
// alfa de uma linha do atlas (para recortar o cabelo pelo contorno do chapéu e achar o rosto)
const alfas = new Map();
function alfa(linha) {
  let a = alfas.get(linha); if (a) return a;
  const W = M.cw * 12, t = document.createElement('canvas'); t.width = W; t.height = M.ch; const g = t.getContext('2d');
  g.drawImage(bruta(linha), 0, 0); const px = g.getImageData(0, 0, W, M.ch).data; a = new Uint8Array(W * M.ch);
  for (let i = 0; i < a.length; i++) a[i] = px[i * 4 + 3]; alfas.set(linha, a); return a;
}
const CONT = 3, ESCURO = 22;   // contorno do cabelo onde ele é cortado (3 pontos, quase preto, como o resto do desenho)
// chapéu, boné e gorro: em cada coluna, o cabelo some acima da borda de baixo do chapéu; fora do chapéu o corte desce
// em diagonal (o cabelo sai de baixo da aba), e o que sobra ganha contorno escuro em cima. Antes era um corte reto,
// que deixava o cabelo comprido com um topo quadrado sobrando dos lados.
function cortaChapeu(hc, cab) {
  const W = M.cw * 12, H = M.ch, g = hc.getContext('2d'), d = g.getImageData(0, 0, W, H), px = d.data, ch = alfa(M.acess + cab);
  for (let f = 0; f < 12; f++) {
    const x0 = f * M.cw, fundo = new Int16Array(M.cw).fill(-1); let xl = -1, xr = -1;
    for (let x = 0; x < M.cw; x++) { for (let y = H - 1; y >= 0; y--) if (ch[y * W + x0 + x] > 40) { fundo[x] = y; break; } if (fundo[x] >= 0) { if (xl < 0) xl = x; xr = x; } }
    if (xl < 0) continue;
    for (let x = 0; x < M.cw; x++) {
      const corte = fundo[x] >= 0 ? fundo[x] - 2 : x < xl ? fundo[xl] + Math.floor(1.1 * (xl - x)) : fundo[xr] + Math.floor(1.1 * (x - xr));
      for (let y = 0; y < Math.min(H, corte); y++) px[(y * W + x0 + x) * 4 + 3] = 0;
      if (fundo[x] < 0) for (let y = Math.max(0, corte); y < H; y++) { const i = (y * W + x0 + x) * 4; if (px[i + 3] > 40) { for (let k = 0; k < CONT && y + k < H; k++) { const j = i + k * W * 4; if (px[j + 3] > 40) px[j] = px[j + 1] = px[j + 2] = ESCURO; } break; } }
    }
  }
  g.putImageData(d, 0, 0);
}
// de lado, o cabelo ondulado caía na frente do rosto e tapava olho e boca: libera a parte da frente do rosto, com contorno
const ROSTO_LIVRE = ['Ondulado'];
function liberaRosto(hc, s) {
  const W = M.cw * 12, H = M.ch, g = hc.getContext('2d'), d = g.getImageData(0, 0, W, H), px = d.data, pele = alfa(M.pele + s);
  for (let f = 3; f < 9; f++) {
    const x0 = f * M.cw; let b0 = M.cw, b1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < M.cw; x++) if (pele[y * W + x0 + x] > 200) { if (x < b0) b0 = x; if (x > b1) b1 = x; }
    if (b1 < 0) continue;
    const w = b1 - b0, za = f < 6 ? b0 : b1 - Math.floor(0.42 * w), zb = f < 6 ? b0 + Math.floor(0.42 * w) : b1, zona = new Uint8Array(M.cw * H);
    for (let y = 80; y < 118; y++) for (let x = za; x <= zb; x++) if (pele[y * W + x0 + x] > 200) { zona[y * M.cw + x] = 1; px[(y * W + x0 + x) * 4 + 3] = 0; }
    for (let y = 80 - CONT; y < 118 + CONT; y++) for (let x = za - CONT; x <= zb + CONT; x++) {
      if (x < 0 || x >= M.cw || y < 0 || y >= H || zona[y * M.cw + x]) continue;
      const i = (y * W + x0 + x) * 4; if (px[i + 3] <= 40) continue;
      let perto = false; for (let dy = -CONT; dy <= CONT && !perto; dy++) for (let dx = -CONT; dx <= CONT; dx++) { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < H && xx >= 0 && xx < M.cw && zona[yy * M.cw + xx]) { perto = true; break; } }
      if (perto) px[i] = px[i + 1] = px[i + 2] = ESCURO;
    }
  }
  g.putImageData(d, 0, 0);
}
function copia(cv) { const t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height; t.getContext('2d').drawImage(cv, 0, 0); return t; }
// estampa por cima da roupa (só onde já tem tecido)
function estampa(cv, z) {
  if (!z) return cv; cv = copia(cv); const g = cv.getContext('2d'), W = cv.width, H = cv.height; g.globalCompositeOperation = 'source-atop';
  if (z === 1) { g.fillStyle = 'rgba(255,255,255,.34)'; for (let y = 0; y < H; y += 8) g.fillRect(0, y, W, 3); }
  else if (z === 2) { g.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < H; y += 12) g.fillRect(0, y, W, 5); for (let x = 0; x < W; x += 12) g.fillRect(x, 0, 5, H); g.fillStyle = 'rgba(255,255,255,.14)'; for (let y = 6; y < H; y += 12) g.fillRect(0, y, W, 2); }
  else if (z === 3) { g.fillStyle = 'rgba(255,255,255,.5)'; for (let y = 0, r = 0; y < H; y += 7, r++) for (let x = (r % 2) * 4; x < W; x += 8) g.fillRect(x, y, 3, 3); }
  else if (z === 4) { const gr = g.createLinearGradient(0, 105, 0, 175); gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(0,0,0,.38)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  return cv;
}
// tira os pedacinhos soltos de cabelo que sobram depois do corte do chapéu (pontas que ficavam parecendo chifres)
function soltos(cv) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, d = g.getImageData(0, 0, W, H), px = d.data, seen = new Uint8Array(W * H), pilha = [];
  for (let i = 0; i < W * H; i++) {
    if (seen[i] || px[i * 4 + 3] < 40) continue;
    const comp = []; pilha.push(i); seen[i] = 1;
    while (pilha.length) { const j = pilha.pop(); comp.push(j); const x = j % W, y = (j / W) | 0;
      for (const k of [x > 0 && (x % M.cw) ? j - 1 : -1, x < W - 1 && ((x + 1) % M.cw) ? j + 1 : -1, y > 0 ? j - W : -1, y < H - 1 ? j + W : -1]) if (k >= 0 && !seen[k] && px[k * 4 + 3] >= 40) { seen[k] = 1; pilha.push(k); } }
    if (comp.length < 450) comp.forEach((j) => { px[j * 4 + 3] = 0; });
  }
  g.putImageData(d, 0, 0);
}
// o que a pessoa escolheu, já resolvido (aceita o formato antigo, em que óculos e chapéu dividiam a mesma lista)
function resolve(L) {
  const A = AVp(), P = (k) => (A.parts.find((p) => p.k === k) || { colors: ['#888888'] }).colors, na = M.nAcess || 0;
  const r = { s: Math.abs(L.s | 0) % 8, y: Math.abs(L.y | 0) % (M.nCabelo + 1), t: Math.abs(L.t | 0) % M.nRoupa, cab: -1, ros: -1 };
  if (L.v === 2) { r.cab = CAB[Math.abs(L.a | 0) % CAB.length]; r.ros = (L.o | 0) === 1 ? 4 : (L.o | 0) === 2 ? 5 : -1; }
  else { const ac = Math.abs(L.a | 0) % (na + 1) - 1; if (ac === 4 || ac === 5) r.ros = ac; else r.cab = ac; }
  r.ch = cor(P('h'), L.h); r.cr = cor(P('c'), L.c); r.ce = cor(P('e'), L.e);
  r.cp = cor(P('p'), L.p); r.cf = cor(P('f'), L.f);
  r.cg = L.v === 2 ? cor(COR_OCULOS.colors, L.g) : r.ce;
  r.m = Math.abs(L.m | 0) % 3; r.cn = cor(COR_LUZES.colors, L.n); r.z = Math.abs(L.z | 0) % ESTAMPA.names.length;
  r.b = M.barba != null ? Math.abs(L.b | 0) % ((M.barbas || []).length + 1) : 0;
  r.calca = L.v === 2 && M.calca != null;      // calça e sapato com cor própria só no formato novo (o antigo seguia a cor da roupa)
  return r;
}
// os 12 quadros do boneco desse visual, no formato de uma linha de bonecos.webp
function tira(L) {
  if (!img || !L || !AVp()) return null;
  const r = resolve(L), chave = [r.s, r.y, r.ch, r.t, r.cr, r.cab, r.ros, r.ce, r.cg, r.b, r.m, r.cn, r.z, r.calca ? r.cp + r.cf : ''].join('|');
  let cv = cache.get(chave); if (cv) { cache.delete(chave); cache.set(chave, cv); return cv; }
  const W = M.cw * 12, linha = (n) => [img, 0, n * M.ch, W, M.ch, 0, 0, W, M.ch];
  cv = document.createElement('canvas'); cv.width = W; cv.height = M.ch; const g = cv.getContext('2d');
  g.drawImage(...linha(M.pele + r.s));
  const curta = (M.mangaCurta || []).includes(r.t);
  // de lado, o braço de fora só aparece com manga curta (nas outras a manga cobre)
  if (M.braco != null && curta) g.drawImage(...linha(M.braco + r.s));
  g.drawImage(estampa(camada(M.roupa + r.t, r.cr), r.z), 0, 0);
  if (r.calca) { if (r.t !== 0) g.drawImage(camada(M.calca + 2 * r.t, r.cp), 0, 0); g.drawImage(camada(M.calca + 2 * r.t + 1, r.cf), 0, 0); }
  // de lado, manga comprida: o braço que balança, com a manga na cor da roupa e a mão na cor da pele
  if (M.manga != null && !curta) { g.drawImage(estampa(camada(M.manga, r.cr), r.z), 0, 0); g.drawImage(...linha(M.mao + r.s)); }
  if (r.b > 0) g.drawImage(camada(M.barba + r.b - 1, r.ch), 0, 0);
  // óculos: de lado e de costas ficam por baixo do cabelo (a haste não passa por cima do cabelo comprido); de frente, por cima
  const oc = r.ros >= 0 ? camada(M.acess + r.ros, r.cg) : null, F3 = 3 * M.cw;
  if (oc) g.drawImage(oc, F3, 0, W - F3, M.ch, F3, 0, W - F3, M.ch);
  const cobre = r.cab >= 0 && (M.cobreCabelo || []).includes(r.cab);
  if (r.y < M.nCabelo && !cobre) {
    let hc = camada(M.cabelo + r.y, r.ch);
    if (r.m) {   // luzes: a mesma mecha numa segunda cor, nas pontas (degradê) ou em faixas
      hc = copia(hc); const lz = copia(camada(M.cabelo + r.y, r.cn)), q = lz.getContext('2d'); q.globalCompositeOperation = 'destination-in';
      if (r.m === 1) { const fx = (M.cabeloFaixa || [])[r.y] || [20, 110], y0 = fx[0] + (fx[1] - fx[0]) * 0.45, gr = q.createLinearGradient(0, y0, 0, fx[1]); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); q.fillStyle = gr; q.fillRect(0, 0, W, M.ch); }
      else { q.fillStyle = 'rgba(0,0,0,.9)'; for (let x = 0; x < W; x += 9) q.fillRect(x, 0, 3, M.ch); }
      hc.getContext('2d').drawImage(lz, 0, 0);
    }
    if (ROSTO_LIVRE.includes(M.cabelos[r.y])) { if (hc === camada(M.cabelo + r.y, r.ch)) hc = copia(hc); liberaRosto(hc, r.s); }
    // chapéu, boné e gorro: o cabelo acompanha o contorno do chapéu (antes o black power e o moicano vazavam e o liso ficava quadrado)
    const corte = r.cab >= 0 && M.chapeuCorte && M.chapeuCorte[r.cab];
    if (corte) { if (hc === camada(M.cabelo + r.y, r.ch)) hc = copia(hc); const q = hc.getContext('2d');
      // cabelo curto: embaixo do chapéu só fica o que está dentro do contorno da cabeça (o volume dos lados some)
      const fx = (M.cabeloFaixa || [])[r.y]; if (fx && fx[1] < 112) { q.globalCompositeOperation = 'destination-in'; q.drawImage(img, 0, (M.pele + r.s) * M.ch, W, M.ch, 0, 0, W, M.ch); q.globalCompositeOperation = 'source-over'; }
      cortaChapeu(hc, r.cab); soltos(hc); }
    g.drawImage(hc, 0, 0);
  }
  if (r.cab >= 0) g.drawImage(r.cab === 1 ? foneNoCabelo(camada(M.acess + 1, r.ce), cobre ? M.nCabelo : r.y) : camada(M.acess + r.cab, r.ce), 0, 0);
  if (oc) g.drawImage(oc, 0, 0, F3, M.ch, 0, 0, F3, M.ch);
  if (cache.size > 48) cache.delete(cache.keys().next().value);
  cache.set(chave, cv); return cv;
}

// personagem sorteado com cara de pronto: cabelo de cor natural (às vezes uma cor divertida), roupa com cores que combinam
// (combinações escolhidas a dedo, não cores soltas), acessório e óculos de vez em quando, nunca tudo junto
const CABELO_NATURAL = ['#1b1512', '#3a2a1f', '#5a3a26', '#6e4a2f', '#8a5a36', '#a8743f', '#c08a4e', '#e8c27a', '#d9b88a', '#9e9ea6'];
const CABELO_DIVERTIDO = ['#ff7a59', '#2fb3c9', '#e58fb8', '#7d5ba6', '#3b5ba9', '#b23a48'];
const LOOKS = [   // [roupas que combinam, cor de cima, calça ou saia, sapato]
  [[5, 4, 2], '#f3f1ea', '#1e3a8a', '#0f172a'], [[5, 2, 4], '#0f172a', '#334155', '#ffffff'], [[4, 1, 5], '#14532d', '#c2a383', '#7c2d12'],
  [[5, 2, 1], '#be123c', '#0f172a', '#ffffff'], [[2, 5, 4], '#facc15', '#334155', '#0f172a'], [[4, 5, 1], '#0ea5e9', '#f3f1ea', '#c2a383'],
  [[0, 2, 1], '#a855f7', '#0f172a', '#f472b6'], [[1, 4, 3], '#c2a383', '#14532d', '#7c2d12'], [[5, 2], '#fb923c', '#1e3a8a', '#ffffff'],
  [[5, 0, 2], '#99f6e4', '#334155', '#ffffff'], [[0, 5, 1], '#f472b6', '#f3f1ea', '#ffffff'], [[3], '#1e3a8a', '#1e3a8a', '#0f172a'],
  [[3], '#334155', '#334155', '#0f172a'], [[3], '#0f172a', '#0f172a', '#7c2d12'], [[3, 1], '#7c2d12', '#c2a383', '#0f172a'],
  [[0], '#be123c', '#0f172a', '#0f172a'], [[0], '#14532d', '#0f172a', '#c2a383'], [[2, 4], '#6b7280', '#0f172a', '#ffffff'],
  [[1, 4], '#1e3a8a', '#0f172a', '#c2a383'], [[2, 5], '#84cc16', '#334155', '#ffffff']
];
const ENFEITE = ['#0f172a', '#ffffff', '#be123c', '#0ea5e9', '#facc15', '#14532d', '#c2a383', '#a855f7', '#fb923c'];
const umDe = (a) => a[rnd(a.length)];
function sorteia() {
  const nC = M ? M.nCabelo : 12, cabelos = M ? M.cabelos : [];
  const lk = umDe(LOOKS), t = umDe(lk[0]) % (M ? M.nRoupa : 6), y = Math.random() < 0.06 ? nC : rnd(nC);
  const L = { v: 2, s: rnd(8), y, h: Math.random() < 0.16 ? umDe(CABELO_DIVERTIDO) : umDe(CABELO_NATURAL), m: 0, n: 0, t, c: lk[1], p: lk[2], f: lk[3], z: 0, a: 0, e: 0, o: 0, g: 0, b: 0 };
  if (t !== 3 && Math.random() < 0.18) L.z = 1 + rnd(3);                                   // listras, xadrez ou bolinhas, nunca no terno
  if (y < nC && Math.random() < 0.1) { L.m = 1 + rnd(2); L.n = umDe(COR_LUZES.colors); }   // luzes de vez em quando
  const r = Math.random();
  if (r < 0.22) { L.a = 1 + rnd(4); L.e = umDe(ENFEITE.filter((c) => c !== lk[1])); }       // chapéu, fone, boné ou gorro numa cor diferente da roupa
  else if (r < 0.27) { L.a = 5 + rnd(2); L.e = umDe(ENFEITE.filter((c) => c !== lk[1])); }  // turbante ou hijab
  if (!L.a && Math.random() < 0.25) { L.o = 1 + rnd(2); L.g = umDe(['#20222c', '#7a5234', '#b23a48', '#3b5ba9', '#d9b25f']); }
  const curto = /curto|Moicano|Espetado|Social|Twists/.test(cabelos[y] || '') || y === nC;
  if (curto && Math.random() < 0.3) L.b = 1 + rnd((M && M.barbas || ['', '']).length);
  return L;
}
// troca as opções do editor de boneco
function ajusta() {
  const A = AVp(); if (!A || !M) return;
  const pele = parte('s'), cab = parte('y'), corCab = parte('h'), roupa = parte('t'), corRoupa = parte('c'), calca = parte('p'), sapato = parte('f'), ace = parte('a'), corAce = parte('e');
  if (!pele || !cab || !corCab || !roupa || !corRoupa) return;
  const mais = (pt) => { if (pt && MAIS[pt.k] && !pt._mais) { pt._mais = 1; pt.colors = pt.colors.concat(MAIS[pt.k].filter((c) => !pt.colors.includes(c))); pt.custom = true; } };
  [corCab, corRoupa, calca, sapato, corAce].forEach(mais);
  cab.names = M.cabelos.concat('Careca'); roupa.names = M.roupas.slice(); corRoupa.label = 'Cor da roupa';
  const lista = [pele, cab, corCab, LUZES, COR_LUZES];
  if (M.barbas) { BARBA = A.parts.find((p) => p.k === 'b') || BARBA; BARBA.names = ['Nenhuma'].concat(M.barbas); lista.push(BARBA); }
  lista.push(roupa, corRoupa, ESTAMPA);
  if (M.calca != null && calca && sapato) { calca.label = 'Cor da calça ou saia'; sapato.label = 'Cor do sapato'; lista.push(calca, sapato); }
  if (ace && corAce && M.acessorios) { ace.label = 'Na cabeça'; ace.names = CABECA.slice(); corAce.label = 'Cor do acessório'; lista.push(ace, corAce, OCULOS, COR_OCULOS); }
  A.parts.splice(0, A.parts.length, ...lista);
  A.randLook = sorteia;
  refazLobby();
}
// botão de sortear: nome claro e destaque (o clique continua sendo o da tela de entrada, que chama A.randLook)
function botaoSortear() {
  const b = $('#rnd'); if (!b || b.dataset.sorteio) return; b.dataset.sorteio = '1';
  b.textContent = '🎲 Sortear personagem'; b.title = 'Monta um personagem pronto, com cores que combinam. Clique de novo para outro.';
  if (!$('#sorteioCss')) { const c = el('style'); c.id = 'sorteioCss'; c.textContent = '#rnd[data-sorteio]{background:#f2b84b;color:#231a05;font-weight:900;font-size:14px;white-space:nowrap;box-shadow:0 3px 0 #b97f1c;padding:10px 14px;border-radius:12px}#rnd[data-sorteio]:hover{filter:brightness(1.06)}#rnd[data-sorteio]:active{transform:translateY(2px);box-shadow:0 1px 0 #b97f1c}'; document.head.append(c); }
}
// visual do formato antigo vira o novo (óculos saem da lista de chapéus; calça e sapato passam a ter cor própria, iguais à roupa)
function novo(L) {
  if (!L || L.v === 2 || L.pre != null) return L;
  const N = Object.assign({}, L, { v: 2 }), ac = (L.a | 0) - 1;
  if (ac === 4 || ac === 5) { N.o = ac - 3; N.a = 0; N.g = L.e; } else { N.a = Math.max(0, CAB.indexOf(ac)); N.o = 0; }
  N.p = L.c; N.f = L.c; const pc = parte('p'), pr = parte('c');
  if (pc && pr) { const c = cor(pr.colors, L.c); N.p = c; N.f = c; }
  return N;
}
// clique nas opções: aplica no próximo quadro (mexer no seletor de cor livre não trava a tela)
let pend = null, raf = 0;
function aplica(k, v) {
  pend = Object.assign(pend || novo(Object.assign({}, S.look())), { [k]: v, v: 2 }); delete pend.pre;
  // turbante e hijab cobrem o cabelo inteiro: quem mexe no cabelo (corte, cor ou luzes) quer ver o cabelo, então eles saem
  if (/^[yhmn]$/.test(k) && M && (M.cobreCabelo || []).includes(CAB[pend.a | 0])) {
    const nome = CABECA[pend.a | 0] || 'acessório'; pend.a = 0;
    try { S.toast('Tiramos o ' + nome.toLowerCase() + ' para mostrar o cabelo. Ele volta pela opção "Na cabeça".', 4500); } catch (e) {}
  }
  if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const L = pend; pend = null; S.look(L); visiveis(); });
}
function opcoes(box, pt) {
  box.textContent = '';
  (pt.colors || pt.names).forEach((v, i) => {
    const b = el('b', pt.names ? 'txt' : null, pt.names ? v : null); if (pt.colors) { b.style.background = v; b.title = v; }
    b.onclick = () => aplica(pt.k, i); box.append(b);
  });
  if (pt.custom) { const ci = el('input', 'cc'); ci.type = 'color'; ci.title = 'Escolher outra cor'; ci.oninput = () => aplica(pt.k, ci.value); box.append(ci); }
}
// linhas que só fazem sentido com outra escolha (cor das luzes, do acessório, dos óculos, da calça no vestido) ficam escondidas
function visiveis() {
  const lob = $('#lobby'); if (!lob || !S.look) return; const L = S.look() || {};
  const mostra = (k, sim) => { const box = lob.querySelector('.sw[data-k="' + k + '"]'); if (!box) return; box.hidden = !sim; const lab = box.previousElementSibling; if (lab && lab.classList.contains('swl')) lab.hidden = !sim; };
  mostra('n', (L.m | 0) > 0); mostra('e', (L.a | 0) > 0); mostra('g', (L.o | 0) > 0); mostra('p', (L.t | 0) !== 0);
}
function refazLobby() {
  const lob = $('#lobby'); if (!lob || !S.look) return;
  try { if (S.look() && S.look().v !== 2 && S.look().pre == null) S.look(novo(S.look())); } catch (e) {}
  lob.querySelectorAll('.sw[data-k]').forEach((box) => {
    const pt = AVp().parts.find((p) => p.k === box.dataset.k);
    if (pt) { opcoes(box, pt); const lab = box.previousElementSibling; if (lab && lab.classList.contains('swl')) lab.textContent = pt.label; return; }
    const lab = box.previousElementSibling; if (lab && lab.classList.contains('swl')) lab.remove(); box.remove();
  });
  AVp().parts.forEach((pt, i) => {
    if (lob.querySelector('.sw[data-k="' + pt.k + '"]')) return;
    const ant = AVp().parts[i - 1], ref = ant && lob.querySelector('.sw[data-k="' + ant.k + '"]'); if (!ref) return;
    const lab = el('div', 'swl', pt.label), box = el('div', 'sw'); box.dataset.k = pt.k; opcoes(box, pt); ref.after(lab, box);
  });
  botaoSortear();
  // abas que ficaram vazias somem
  const tabs = lob.querySelector('.tabs'), opts = lob.querySelector('.opts');
  if (tabs && opts) [...opts.children].forEach((g, i) => { if (tabs.children[i]) tabs.children[i].hidden = !g.querySelector('.sw') && !g.querySelector('.pb'); });
  try { S.look(S.look()); } catch (e) { setTimeout(refazLobby, 400); return; }   // o desenho do boneco do jogo ainda não estava pronto: tenta de novo logo depois
  visiveis();
}

fetch('montavel.json').then((r) => r.json()).then((j) => {
  const i = new Image(); i.onload = () => { M = j; img = i; ajusta(); }; i.src = 'montavel.webp';
}).catch(() => {});
// quando a tela de entrada é montada depois que o atlas já chegou
S.on && S.on('lobby', () => setTimeout(() => { if (M) refazLobby(); }, 60));
window.SALINHA_MONTAVEL = { tira, pronto: () => !!img, novo };
})();

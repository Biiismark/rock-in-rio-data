// Viagem do prédio: o dono leva todo mundo para outro mapa (praia, restaurante, lan house) com um toque, e traz de volta.
// O servidor guarda para onde o prédio foi (salinha_viagem); quem entra durante a viagem já cai no destino.
// Para trocar de mapa a página recarrega; a animação cobre a troca e a entrada é refeita sozinha, sem passar pela tela inicial.
(() => {
'use strict';
const S = window.SALINHA; if (!S || window.SALINHA_VIAGEM) return; window.SALINHA_VIAGEM = true;
const CFG = window.SALINHA_CONFIG || {}, AV = window.SALINHA_AVATAR, { $, el } = S;
const online = !!(CFG.supabaseUrl && CFG.supabaseKey);
const pid = () => (S.predioId && S.predioId()) || new URLSearchParams(location.search).get('p') || '';
const DEST = {
  praia: { nome: 'Praia', art: 'a', indo: 'Partiu, praia', cor: '#178fb8', veiculo: 'aviao', ceu: ['#3fb6e3', '#78d2ef', '#b9eaf6'] },
  restaurante: { nome: 'Restaurante', art: 'o', indo: 'Bora jantar fora', cor: '#a8482a', veiculo: 'van', ceu: ['#33264f', '#a8482a', '#f0a358'] },
  lanhouse: { nome: 'Lan house', art: 'a', indo: 'Partiu, lan house', cor: '#3a2a78', veiculo: 'van', ceu: ['#10102a', '#1f1846', '#3a2a78'] },
  casa: { nome: 'casa', art: '', indo: 'Voltando para casa', cor: '#2c3554', veiculo: 'van', ceu: ['#5f9fdb', '#96c4ee', '#cfe5f7'] },
};
const nomeMapa = (id) => { const m = (S.MAPS || []).find((q) => q.id === id); return m ? m.name : id; };
const casa = () => (S.predio && S.predio() && S.predio().mapa) || '';
const emViagem = () => (S.predio && S.predio() && S.predio().viagem) || null;
const destinos = () => Object.keys(DEST).filter((k) => k !== 'casa' && k !== casa() && k !== (S.map() && S.map().id) && (S.MAPS || []).some((m) => m.id === k));
const semMov = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

const css = el('style'); css.textContent =
  '#bViagem{background:linear-gradient(160deg,#2aa7d1,#1b7fb0)!important;color:#fff!important}#bViagem.on{background:linear-gradient(160deg,#f2b84b,#e0902a)!important;color:#2a1c05!important}' +
  '#viagemPop{max-width:340px}#viagemPop h3{margin-bottom:4px}#viagemPop p{margin:0 14px 10px;font:600 12.5px/1.45 Nunito,system-ui,sans-serif;opacity:.78}' +
  '#viagemPop .dest{display:flex;flex-direction:column;gap:8px;padding:0 10px 10px}#viagemPop .dest button{display:flex;align-items:center;gap:11px;text-align:left;padding:8px;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.05);color:inherit;font:inherit;cursor:pointer}' +
  '#viagemPop .dest button:hover{background:rgba(255,255,255,.1)}#viagemPop .dest canvas{width:86px;height:56px;border-radius:9px;object-fit:cover;flex:none;image-rendering:pixelated;background:#0003}' +
  '#viagemPop .dest strong{display:block;font:800 14.5px Nunito,system-ui,sans-serif}#viagemPop .dest span{font:600 12px Nunito,system-ui,sans-serif;opacity:.72}' +
  '#viagemPop .dest button.volta{background:linear-gradient(160deg,#f2b84b,#e0902a);color:#2a1c05;border-color:transparent;justify-content:center;text-align:center;padding:12px;font:800 14.5px Nunito,system-ui,sans-serif}' +
  '#viagemPop .linha{display:flex;gap:8px;margin:6px 10px 10px}#viagemPop .linha button{flex:1;padding:11px;border-radius:12px;border:0;font:800 14px Nunito,system-ui,sans-serif;cursor:pointer}' +
  '#viagemPop .linha .vai{background:linear-gradient(160deg,#2aa7d1,#1b7fb0);color:#fff}#viagemPop .linha .nao{background:rgba(255,255,255,.1);color:inherit}' +
  '#viagemTela{position:fixed;inset:0;z-index:99998;overflow:hidden;background:#0b0d16;opacity:0;transition:opacity .28s}#viagemTela.on{opacity:1}' +
  '#viagemTela canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges}' +
  '#viagemTela .txt{position:absolute;left:0;right:0;top:9%;text-align:center;color:#fff;padding:0 20px;text-shadow:0 3px 0 rgba(0,0,0,.28),0 0 22px rgba(0,0,0,.25)}' +
  '#viagemTela .txt b{display:block;font:900 clamp(28px,6vw,62px)/1.05 Nunito,system-ui,sans-serif;transform:translateY(14px);opacity:0;transition:transform .5s cubic-bezier(.2,.9,.3,1.2),opacity .4s}' +
  '#viagemTela .txt i{display:block;margin-top:8px;font:700 clamp(13px,2vw,19px) Nunito,system-ui,sans-serif;font-style:normal;opacity:0;transition:opacity .5s .25s}' +
  '#viagemTela.on .txt b{transform:none;opacity:1}#viagemTela.on .txt i{opacity:.92}' +
  '#viagemTela .fim{position:absolute;inset:0;transform:translateX(150%) skewX(-8deg) scaleX(1.25);transition:transform .62s cubic-bezier(.7,0,.2,1)}#viagemTela .fim.on{transform:none}';
document.head.append(css);

/* ---------- a cena em pixel art (tela pequena, ampliada sem suavizar) ---------- */
const lerp = (a, b, t) => a + (b - a) * t;
function passageiros() {
  const v = []; const cor = (p) => { try { return AV && AV.color ? AV.color(p.look) : '#f2b84b'; } catch (e) { return '#f2b84b'; } };
  try { v.push(cor(S.me())); S.peers.forEach((p) => { if (p && p.known !== false) v.push(cor(p)); }); } catch (e) {}
  return v;
}
function nuvem(g, x, y, s) { g.fillRect(x, y + 3 * s, 22 * s, 5 * s); g.fillRect(x + 4 * s, y, 9 * s, 4 * s); g.fillRect(x + 11 * s, y + s, 7 * s, 3 * s); }
function aviao(g, x, y, gente, cor) {
  x = Math.round(x); y = Math.round(y);
  g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 5; i++) g.fillRect(x - 12 - i * 9, y + 8, 6, 2 - (i > 2 ? 1 : 0));     // rastro
  g.fillStyle = '#c9d3df'; g.fillRect(x + 22, y + 14, 22, 3); g.fillRect(x + 26, y + 17, 14, 3); g.fillRect(x + 30, y + 20, 7, 2);      // asa
  g.fillStyle = cor; g.fillRect(x, y - 8, 4, 10); g.fillRect(x + 4, y - 5, 4, 7); g.fillRect(x + 8, y - 2, 3, 4);                          // leme
  g.fillStyle = '#ffffff'; g.fillRect(x + 2, y + 2, 66, 13); g.fillRect(x + 68, y + 4, 4, 10); g.fillRect(x + 72, y + 6, 3, 7); g.fillRect(x, y + 4, 2, 8);
  g.fillStyle = '#e3e9f1'; g.fillRect(x + 2, y + 12, 70, 3);
  g.fillStyle = cor; g.fillRect(x + 2, y + 10, 70, 2);
  g.fillStyle = '#26324a'; g.fillRect(x + 66, y + 5, 6, 3);                                                                                 // cabine
  for (let i = 0; i < 8; i++) { g.fillStyle = '#26324a'; g.fillRect(x + 12 + i * 6, y + 4, 5, 5); g.fillStyle = gente[i] || '#8fd3ee'; g.fillRect(x + 13 + i * 6, y + 5, 3, gente[i] ? 4 : 3); }
  g.fillStyle = '#9aa7b8'; g.fillRect(x + 30, y + 16, 9, 4); g.fillStyle = '#26324a'; g.fillRect(x + 39, y + 17, 2, 2);                    // motor
}
function van(g, x, y, gente, cor, t) {
  x = Math.round(x); y = Math.round(y + (Math.sin(t * 34) > 0.6 ? -1 : 0));
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 4, y + 25, 54, 2);
  g.fillStyle = '#8a5a2b'; g.fillRect(x + 12, y - 6, 12, 5); g.fillStyle = '#d9534f'; g.fillRect(x + 26, y - 7, 10, 6); g.fillStyle = '#3f8f6b'; g.fillRect(x + 38, y - 5, 9, 4);   // malas no teto
  g.fillStyle = '#3b4257'; g.fillRect(x + 9, y - 1, 42, 1);
  g.fillStyle = '#fff6e0'; g.fillRect(x + 4, y, 52, 12); g.fillRect(x + 56, y + 3, 4, 9);
  g.fillStyle = cor; g.fillRect(x + 2, y + 12, 60, 10); g.fillRect(x + 60, y + 9, 2, 3);
  g.fillStyle = '#ffffff'; g.fillRect(x + 2, y + 11, 60, 1);
  for (let i = 0; i < 4; i++) { g.fillStyle = '#26324a'; g.fillRect(x + 8 + i * 11, y + 2, 9, 8); g.fillStyle = gente[i] || '#8fd3ee'; g.fillRect(x + 10 + i * 11, y + 4, 5, gente[i] ? 6 : 3); }
  g.fillStyle = '#26324a'; g.fillRect(x + 53, y + 4, 6, 6);                                                                                  // para-brisa
  g.fillStyle = '#ffe27a'; g.fillRect(x + 61, y + 14, 2, 3); g.fillStyle = '#d9534f'; g.fillRect(x + 1, y + 14, 2, 3);
  [14, 48].forEach((wx) => { g.fillStyle = '#1d2233'; g.fillRect(x + wx - 4, y + 19, 9, 7); g.fillRect(x + wx - 5, y + 21, 11, 3); g.fillStyle = '#c9d3df'; g.fillRect(x + wx - 1, y + 21, 3, 3); });
}
function cena(g, W, H, k, t, gente) {      // t: 0..1
  const d = DEST[k], c = d.ceu, T = t * 9;
  g.fillStyle = c[0]; g.fillRect(0, 0, W, H); g.fillStyle = c[1]; g.fillRect(0, 62, W, H); g.fillStyle = c[2]; g.fillRect(0, 104, W, H);
  if (k === 'lanhouse') { g.fillStyle = '#ffffff'; for (let i = 0; i < 46; i++) { const sx = (i * 73 + 11) % W, sy = (i * 37) % 96; if ((i + Math.floor(T * 2)) % 7) g.fillRect(sx, sy, 1, 1); } g.fillStyle = '#e9e4ff'; g.fillRect(W - 58, 24, 18, 14); g.fillRect(W - 56, 22, 14, 18); g.fillStyle = '#cfc8f2'; g.fillRect(W - 53, 27, 3, 3); g.fillRect(W - 47, 32, 4, 3); }      // lua cheia
  else { g.fillStyle = k === 'restaurante' ? '#ffd27a' : '#ffe27a'; const sy = k === 'restaurante' ? 92 : 26; g.fillRect(W - 62, sy, 22, 22); g.fillRect(W - 65, sy + 4, 28, 14); g.fillRect(W - 58, sy - 3, 14, 28); }
  g.fillStyle = k === 'lanhouse' ? 'rgba(120,110,200,.35)' : 'rgba(255,255,255,.9)';
  [[0.25, 18, 2], [0.4, 44, 1], [0.6, 30, 1], [0.3, 70, 2], [0.5, 84, 1]].forEach(([v, y, s], i) => { const x = W + 40 - ((T * v * 60 + i * 97) % (W + 120)); nuvem(g, Math.round(x), y, s); });
  if (d.veiculo === 'aviao') {
    g.fillStyle = '#1479a6'; g.fillRect(0, 132, W, H - 132); g.fillStyle = '#1f9ec4'; g.fillRect(0, 132, W, 10);
    g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 16; i++) { const x = (i * 43 - T * 30) % (W + 40), y = 140 + (i % 4) * 9; g.fillRect(Math.round(x < -20 ? x + W + 40 : x), y, 12, 1); }
    const ix = Math.round(W + 60 - ((T * 26) % (W + 180)));                                                                              // ilha com coqueiro
    g.fillStyle = '#f0d9a0'; g.fillRect(ix, 128, 54, 6); g.fillRect(ix + 6, 125, 42, 3); g.fillStyle = '#7a4f2a'; g.fillRect(ix + 26, 104, 3, 22);
    g.fillStyle = '#2f9e5b'; g.fillRect(ix + 16, 100, 22, 4); g.fillRect(ix + 12, 103, 8, 4); g.fillRect(ix + 34, 103, 8, 4); g.fillRect(ix + 22, 96, 10, 4);
    const px = lerp(-96, W + 20, t + 0.6 * Math.sin(2 * Math.PI * t) / (2 * Math.PI));
    aviao(g, px, 72 + Math.sin(T * 2.2) * 4, gente, '#f2b84b');
  } else {
    const fundo = k === 'lanhouse' ? '#191338' : k === 'restaurante' ? '#2a1d3f' : '#5d9a5a', luz = k === 'casa' ? null : (k === 'lanhouse' ? ['#59e0ff', '#ff5fd2', '#ffe27a'] : ['#ffd27a', '#ffb35c']);
    for (let i = 0; i < 12; i++) {                                                                                                         // prédios (ou morros) passando ao fundo
      const bw = 26 + (i * 13) % 22, bh = 26 + (i * 29) % 46, x = Math.round(((i * 47 - T * 16) % (W + 80) + W + 80) % (W + 80) - 40);
      g.fillStyle = fundo; if (k === 'casa') { g.fillRect(x, 132 - bh / 2, bw + 20, bh); g.fillRect(x + 6, 128 - bh / 2, bw + 8, 6); }
      else { g.fillRect(x, 136 - bh, bw, bh); for (let wy = 0; wy < bh - 10; wy += 8) for (let wx = 4; wx < bw - 5; wx += 7) { if ((wx + wy + i) % 3) { g.fillStyle = luz[(wx + wy + i) % luz.length]; g.fillRect(x + wx, 140 - bh + wy, 3, 4); } } }
    }
    g.fillStyle = k === 'casa' ? '#6fb36a' : '#1b1628'; g.fillRect(0, 136, W, 8);
    g.fillStyle = '#3a3f52'; g.fillRect(0, 144, W, H - 144); g.fillStyle = '#4a5068'; g.fillRect(0, 144, W, 2);
    g.fillStyle = '#f4f1ea'; for (let i = 0; i < 12; i++) { const x = ((i * 40 - T * 150) % (W + 40) + W + 40) % (W + 40) - 20; g.fillRect(Math.round(x), 160, 20, 2); }
    const px = lerp(-80, W + 16, t + 0.6 * Math.sin(2 * Math.PI * t) / (2 * Math.PI));
    van(g, px, 128, gente, d.cor === '#2c3554' ? '#2aa7d1' : d.cor, T);
  }
}
/* ---------- a cena com a arte pronta: paisagem ao fundo, nuvens passando e o veículo com os passageiros nas janelas ---------- */
const ARTE = {
  fundo: { praia: 'viagem-praia.webp', restaurante: 'viagem-restaurante.webp', lanhouse: 'viagem-lanhouse.webp', casa: 'viagem-casa.webp' },
  aviao: { src: 'viagem-aviao.webp', w: 1361, h: 429, jan: [[0.2528,0.4569,0.036,0.1119],[0.3262,0.4569,0.0353,0.1119],[0.399,0.4569,0.036,0.1119],[0.4724,0.4569,0.036,0.1119],[0.5459,0.4569,0.036,0.1119],[0.6187,0.4569,0.036,0.1119],[0.6914,0.4569,0.0353,0.1119],[0.7634,0.4569,0.036,0.1119]] },
  van: { src: 'viagem-van.webp', w: 955, h: 540, jan: [[0.1623,0.4148,0.112,0.1333],[0.3236,0.4148,0.1089,0.1333],[0.4796,0.4148,0.1068,0.1333],[0.6346,0.4148,0.111,0.1333]] },
  nuvens: { src: 'viagem-nuvens.webp', r: [[21,21,324,161],[382,59,230,120],[665,95,152,80],[21,200,327,162],[380,235,237,122],[665,269,155,85],[21,383,328,159],[380,418,234,119],[666,451,154,81]] },      // 3 linhas (dia, pôr do sol, noite) x 3 tamanhos
};
const IMG = {};
const carrega = (src) => IMG[src] || (IMG[src] = new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }));
function carregaArte(k) {
  const d = DEST[k]; if (!d || !ARTE.fundo[k]) return Promise.resolve(null);
  return Promise.all([carrega(ARTE.fundo[k]), carrega(ARTE[d.veiculo].src), carrega(ARTE.nuvens.src)]).then(([f, v, n]) => (f && v ? { f, v, n } : null));
}
function cenaArte(g, W, H, k, t, gente, A) {
  const d = DEST[k], V = ARTE[d.veiculo], T = t * 9, p = t + 0.6 * Math.sin(2 * Math.PI * t) / (2 * Math.PI);
  const s = Math.max(W / A.f.width, H / A.f.height) * 1.07, dw = A.f.width * s, dh = A.f.height * s, y0 = H - dh;      // a paisagem cobre a tela, presa embaixo (a estrada nunca some) e desliza devagar
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium';
  if (!g.fundo) { const f = g.fundo = document.createElement('canvas'); f.width = Math.ceil(dw); f.height = Math.ceil(dh); const q = f.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(A.f, 0, 0, f.width, f.height); }      // a paisagem é ampliada uma vez só; nos quadros ela só desliza
  g.drawImage(g.fundo, -(dw - W) * (0.1 + 0.8 * t), y0);
  const linha = k === 'restaurante' ? 1 : k === 'lanhouse' ? 2 : 0;
  const nuvem = (i, yy, alt, vel, fase) => { if (!A.n) return; const r = ARTE.nuvens.r[linha * 3 + i], h = H * alt, w = h * r[2] / r[3], x = W + w - ((T * W * vel + fase * W) % (W + 2 * w)); g.drawImage(A.n, r[0], r[1], r[2], r[3], x - w, H * yy, w, h); };
  g.globalAlpha = k === 'lanhouse' ? 0.78 : 0.94; nuvem(1, 0.05, 0.1, 0.05, 0.2); nuvem(2, 0.2, 0.07, 0.035, 0.75); nuvem(0, 0.1, 0.15, 0.07, 1.25); g.globalAlpha = 1;
  let vw, vh, x, y;
  if (d.veiculo === 'aviao') {
    vw = Math.min(W * 0.52, dh * 0.56); vh = vw * V.h / V.w; x = lerp(-vw * 1.05, W + vw * 0.05, p); y = H * 0.44 - vh / 2 + Math.sin(T * 2.2) * H * 0.012;
    for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.5 - i * 0.065).toFixed(2) + ')'; const r = vh * (0.07 + i * 0.012); g.beginPath(); g.arc(x - vw * (0.02 + i * 0.07), y + vh * (0.56 + 0.02 * Math.sin(T * 3 + i)), r, 0, 7); g.fill(); }      // rastro
  } else {
    vw = Math.min(W * 0.6, dh * 0.3); vh = vw * V.h / V.w; x = lerp(-vw * 1.05, W + vw * 0.05, p); y = y0 + dh * 0.95 - vh + (Math.sin(t * 60) > 0.55 ? -vh * 0.012 : 0);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x + vw / 2, y + vh * 0.985, vw * 0.44, vh * 0.045, 0, 0, 7); g.fill();
  }
  g.drawImage(A.v, x, y, vw, vh);
  V.jan.forEach((j, i) => {                                                                                              // um passageiro em cada janela, com a cor do boneco
    const cor = gente[d.veiculo === 'aviao' ? V.jan.length - 1 - i : i]; if (!cor) return;
    const jx = x + j[0] * vw, jy = y + j[1] * vh, jw = j[2] * vw, jh = j[3] * vh, cx = jx + jw / 2, r = Math.min(jw, jh) * 0.27;
    g.save(); g.beginPath(); g.rect(jx + jw * 0.06, jy + jh * 0.06, jw * 0.88, jh * 0.88); g.clip();
    g.fillStyle = cor; g.beginPath(); g.ellipse(cx, jy + jh * 1.02, r * 1.7, r * 1.5, 0, 0, 7); g.fill();
    g.fillStyle = '#f2c9a3'; g.beginPath(); g.arc(cx, jy + jh * 0.5, r, 0, 7); g.fill();
    g.fillStyle = 'rgba(40,30,30,.85)'; g.beginPath(); g.arc(cx, jy + jh * 0.5 - r * 0.25, r * 1.02, Math.PI, 0); g.fill();
    g.restore();
  });
  if (d.veiculo === 'aviao') { g.globalAlpha = 0.96; nuvem(0, 0.62, 0.2, 0.13, 0.55); g.globalAlpha = 1; }                  // uma nuvem grande passa na frente do avião
}
function som() {
  try {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const a = new A(); if (a.state === 'suspended') a.resume();
    [[523, 0], [659, 0.11], [784, 0.22], [1047, 0.36]].forEach(([f, t]) => { const o = a.createOscillator(), gn = a.createGain(), t0 = a.currentTime + t; o.type = 'triangle'; o.frequency.value = f; gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(0.11, t0 + 0.02); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.3); o.connect(gn); gn.connect(a.destination); o.start(t0); o.stop(t0 + 0.32); });
    setTimeout(() => { try { a.close(); } catch (e) {} }, 1500);
  } catch (e) {}
}

/* ---------- a partida: animação, guarda o bilhete e recarrega ---------- */
let partindo = false;
function partida(k, quem) {
  if (partindo || !DEST[k]) return; partindo = true; window.SALINHA_PARTINDO = true;
  const d = DEST[k], nomeD = k === 'casa' ? nomeMapa(casa()) : d.nome, nomeP = (S.predio && S.predio() && S.predio().nome) || '';
  const titulo = d.indo, chegando = k === 'casa' ? 'Chegando em casa' : 'Chegando n' + d.art + ' ' + d.nome;
  try { S.closePops(); } catch (e) {}
  const tela = el('div'); tela.id = 'viagemTela'; tela.setAttribute('role', 'status'); tela.setAttribute('aria-live', 'polite');
  const cv = el('canvas'), txt = el('div', 'txt'), fim = el('div', 'fim'); fim.style.background = d.cor;
  txt.append(el('b', null, titulo), el('i', null, (quem ? quem + ' está levando todo mundo' + (k === 'casa' ? ' de volta' : '') : 'Todo mundo junto') + (k === 'casa' && nomeD ? ' · ' + nomeD : '') + (nomeP ? ' · ' + nomeP : '')));
  const ft = el('div'); ft.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:24px;color:#fff;font:800 clamp(22px,4.4vw,40px) Nunito,system-ui,sans-serif';
  const fs = el('div', null, nomeP); fs.style.cssText = 'font-size:.42em;font-weight:700;opacity:.85'; ft.append(el('div', null, chegando), fs); fim.append(ft);
  tela.append(cv, txt, fim); document.body.append(tela);
  const g = cv.getContext('2d'), gente = passageiros(), dur = semMov() ? 900 : 2600; let acabou = false, W = 0, H = 0;
  const vai = () => {
    if (acabou) return; acabou = true;
    try { sessionStorage.setItem('salinha.viagem', JSON.stringify({ p: pid(), t: Date.now(), cor: d.cor, txt: chegando, sub: nomeP, k, s: window.__salinhaSenha || '' })); } catch (e) {}
    location.reload();
  };
  const roda = (A) => {
    if (A) { const dpr = Math.min(1, 1500 / innerWidth); W = cv.width = Math.round(innerWidth * dpr); H = cv.height = Math.round(innerHeight * dpr); cv.style.imageRendering = 'auto'; g.fundo = null; }
    else { H = 180; W = Math.max(200, Math.min(520, Math.round(H * innerWidth / Math.max(1, innerHeight)))); cv.width = W; cv.height = H; g.imageSmoothingEnabled = false; }
    const pinta = (t) => { try { if (A) cenaArte(g, W, H, k, t, gente, A); else cena(g, W, H, k, t, gente); } catch (e) {} };
    const t0 = performance.now(), quadro = (agora) => { const t = Math.min(1, (agora - t0) / dur); pinta(t); if (t < 1) requestAnimationFrame(quadro); else { fim.classList.add('on'); setTimeout(vai, 700); } };
    pinta(0); requestAnimationFrame(() => { tela.classList.add('on'); setTimeout(() => { window.SALINHA_PARTINDO = 2; }, 320); requestAnimationFrame(quadro); });
  };
  Promise.race([carregaArte(k), new Promise((r) => setTimeout(() => r(null), 1500))]).then(roda, () => roda(null));
  setTimeout(vai, dur + 4200);      // se a aba estiver em segundo plano (sem quadros de animação), vai assim mesmo
  som();
}

/* ---------- a chegada: refaz a entrada sozinho e abre a cena ---------- */
function bilhete() { try { const v = JSON.parse(sessionStorage.getItem('salinha.viagem') || 'null'); return v && Date.now() - v.t < 45000 && v.p && v.p === new URLSearchParams(location.search).get('p') ? v : null; } catch (e) { return null; } }
function rasga() { try { sessionStorage.removeItem('salinha.viagem'); } catch (e) {} }
function chegada() {
  const v = bilhete(); if (!v) { rasga(); const c0 = $('#viagemCapa'); if (c0) c0.remove(); return; }
  const capa = $('#viagemCapa'); let n = 0, clicou = false;
  const desiste = () => { rasga(); if (capa) capa.remove(); };
  const iv = setInterval(() => {
    n++; const jogo = $('#game'), b = $('#enter');
    if (jogo && !jogo.hidden) { clearInterval(iv); return; }
    if (!clicou && b && !b.disabled && n > 2 && S.predio && S.predio()) { const sp = $('#bpass'); if (sp && v.s) sp.value = v.s; clicou = true; b.click(); }
    else if (clicou && b && !b.disabled && n > 20) { clearInterval(iv); desiste(); }      // a entrada falhou (senha trocada, portaria...): a pessoa entra pela tela normal
    if (n > 110) { clearInterval(iv); desiste(); }
  }, 150);
  S.on('enter', () => {
    clearInterval(iv); rasga(); if (!capa) return;
    const nome = nomeMapa(S.map().id);      // o texto sai do mapa em que a pessoa caiu de verdade, não do bilhete
    if (capa.firstChild) capa.firstChild.textContent = (emViagem() ? 'Chegamos: ' : 'De volta: ') + nome;
    const abre = () => {
      // a cortina só desliza para fora (a placa de vídeo faz isso sozinha): antes a máscara redonda redesenhava a tela inteira a cada quadro
      const dur = semMov() ? 1 : 620; capa.style.willChange = 'transform'; capa.style.transition = 'transform ' + dur + 'ms cubic-bezier(.7,0,.2,1)';
      requestAnimationFrame(() => requestAnimationFrame(() => { capa.style.transform = 'translateX(-125%) skewX(-8deg)'; })); setTimeout(() => capa.remove(), dur + 250);
    };
    // espera o mapa novo ficar desenhado e o navegador folgar, para a cortina abrir lisa
    const t0 = performance.now(); let bons = 0, ant = t0; const ve = (n) => { bons = n - ant < 40 ? bons + 1 : 0; ant = n; if ((bons > 8 && n - t0 > 350) || n - t0 > 2200) abre(); else requestAnimationFrame(ve); }; requestAnimationFrame(ve); setTimeout(() => { if (document.hidden) abre(); }, 2500);
  });
}
chegada();

/* ---------- o botão do dono ---------- */
const souAdm = () => !!window.SALINHA_EU_ADM || !!(window.SALINHA_MODERACAO && window.SALINHA_MODERACAO.souAdm && window.SALINHA_MODERACAO.souAdm());      // só mostra o botão; quem confere é o servidor
const posso = () => !!(S.dono && S.dono()) || souAdm();
async function pede(destino) {
  if (!online) { try { const v = S.store.get('viagemDemo', {}) || {}; if (destino) v[pid()] = destino; else delete v[pid()]; S.store.set('viagemDemo', v); } catch (e) {} return { ok: true }; }
  const token = (S.store.get('donos', {}) || {})[pid()] || null;
  let jwt = null; if (souAdm()) try { jwt = window.SALINHA_CONTA && (await window.SALINHA_CONTA.token()); } catch (e) {}
  const r = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/salinha_viagem', { method: 'POST', headers: { apikey: CFG.supabaseKey, authorization: 'Bearer ' + (jwt || CFG.supabaseKey), 'content-type': 'application/json' }, body: JSON.stringify({ p_id: pid(), p_token: token, p_destino: destino || null }) });
  if (!r.ok) throw new Error('rpc ' + r.status); return r.json();
}
let ocupado = false;
async function leva(k) {
  if (ocupado || partindo) return; ocupado = true;
  try {
    const r = await pede(k === 'casa' ? null : k);
    if (!r || !r.ok) { S.toast(r && r.erro === 'dono' ? 'Só o dono do prédio pode levar todo mundo.' : 'Não consegui começar a viagem. Tente de novo.', 4500); ocupado = false; return; }
    try { S.send({ k: 'viagem', d: k }); S.send({ k: 'reload' }); } catch (e) {}      // o segundo aviso é para quem está com a versão antiga aberta: recarrega e já cai no destino
    partida(k, (S.me() && S.me().name) || '');
  } catch (e) { console.warn('viagem', e); S.toast('Sem conexão com o servidor. A viagem não começou.', 4500); ocupado = false; }
}
function miniatura(id) {
  const m = (S.MAPS || []).find((q) => q.id === id), c = el('canvas'); c.width = 86; c.height = 56;
  const poe = (th) => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; const e = Math.max(86 / th.width, 56 / th.height), w = th.width * e, h = th.height * e; g.drawImage(th, (86 - w) / 2, (56 - h) / 2, w, h); };
  try { if (m && S.mini) S.mini(m, poe); else if (m) poe(m.thumb || S.renderMap(m, 6)); } catch (e) {}
  return c;
}
function botao() {
  if (!posso() || $('#bViagem') || !$('#bar')) return;
  if (!destinos().length && !emViagem()) return;
  const b = el('button'); b.id = 'bViagem'; b.type = 'button'; b.title = 'Levar todo mundo para outro lugar'; b.setAttribute('aria-label', 'Viagem do prédio');
  b.innerHTML = "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M4 8h16v11H4zM9 8V5h6v3M9 12v3M15 12v3'/></svg>";      // mala de viagem, no traço dos outros botões
  b.append(el('small', null, emViagem() ? 'Voltar' : 'Viagem')); if (emViagem()) b.classList.add('on');
  const pp = el('div', 'pop'); pp.id = 'viagemPop'; pp.hidden = true; $('#game').append(pp);
  const lista = () => {
    pp.innerHTML = ''; const n = 1 + (S.peers ? [...S.peers.values()].filter((p) => p && p.known !== false).length : 0);
    pp.append(el('h3', null, emViagem() ? 'Vocês estão em viagem' : 'Viagem do prédio'), el('p', null, emViagem() ? 'O prédio está n' + (DEST[emViagem()] ? DEST[emViagem()].art + ' ' + DEST[emViagem()].nome : 'um passeio') + '. Quem entrar agora cai aqui também.' : 'Leve todo mundo que está no prédio para outro lugar, de uma vez. Depois é só voltar.'));
    const ds = el('div', 'dest'); pp.append(ds);
    if (emViagem()) { const v = el('button', 'volta', 'Voltar todo mundo para casa (' + nomeMapa(casa()) + ')'); v.type = 'button'; v.onclick = () => confirma('casa', n); ds.append(v); }
    destinos().forEach((k) => { const a = el('button'); a.type = 'button'; const t = el('div'); t.append(el('strong', null, DEST[k].nome), el('span', null, 'Levar ' + (n > 1 ? 'as ' + n + ' pessoas' : 'você') + ' para lá')); a.append(miniatura(k), t); a.onclick = () => confirma(k, n); ds.append(a); });
  };
  const confirma = (k, n) => {
    pp.innerHTML = ''; const nome = k === 'casa' ? nomeMapa(casa()) : DEST[k].nome; try { carregaArte(k); } catch (e) {}
    pp.append(el('h3', null, k === 'casa' ? 'Voltar para casa?' : 'Ir para ' + nome + '?'), el('p', null, (n > 1 ? 'As ' + n + ' pessoas do prédio vão juntas. ' : '') + 'As chamadas caem por alguns segundos e voltam na chegada.'));
    const l = el('div', 'linha'), s = el('button', 'vai', k === 'casa' ? 'Voltar agora' : 'Levar todo mundo'), c = el('button', 'nao', 'Cancelar'); s.type = c.type = 'button';
    s.onclick = () => { s.disabled = true; s.textContent = 'Saindo…'; leva(k); }; c.onclick = lista; l.append(s, c); pp.append(l);
  };
  b.onclick = () => { const era = pp.hidden; S.closePops(); if (era) { lista(); pp.hidden = false; } };
  const ref = $('#bLink'); if (ref && ref.parentNode === $('#bar')) $('#bar').insertBefore(b, ref); else $('#bar').append(b);
}
document.addEventListener('salinha-adm', () => { const g = $('#game'); if (g && !g.hidden) botao(); });
S.on('msg', (m, p) => { if (m && m.k === 'viagem' && DEST[m.d]) partida(m.d, p && p.name ? String(p.name).slice(0, 18) : 'O dono'); });
S.on('enter', () => {
  setTimeout(botao, 600); setTimeout(botao, 3000); setTimeout(botao, 8000);
  const v = emViagem(); if (v && DEST[v]) setTimeout(() => { try { S.sys('O prédio está em viagem: ' + DEST[v].nome + '. ' + (posso() ? 'Use o botão Voltar para trazer todo mundo de volta.' : 'O dono traz todo mundo de volta quando quiser.')); } catch (e) {} }, 1600);
});
})();

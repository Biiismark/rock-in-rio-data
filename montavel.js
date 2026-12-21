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

// uma linha do atlas, tingida (multiplica a cor sobre o cinza e devolve a transparência original). Guardada para reaproveitar.
function camada(linha, tinta) {
  const ch = linha + '|' + (tinta || ''); let t = camadas.get(ch); if (t) return t;
  const W = M.cw * 12; t = document.createElement('canvas'); t.width = W; t.height = M.ch; const g = t.getContext('2d');
  g.drawImage(img, 0, linha * M.ch, W, M.ch, 0, 0, W, M.ch);
  if (tinta) {
    g.globalCompositeOperation = 'multiply'; g.fillStyle = tinta; g.fillRect(0, 0, W, M.ch);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, linha * M.ch, W, M.ch, 0, 0, W, M.ch);
  }
  if (camadas.size > 28) camadas.delete(camadas.keys().next().value);
  camadas.set(ch, t); return t;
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
  const cobre = r.cab >= 0 && (M.cobreCabelo || []).includes(r.cab);
  if (r.y < M.nCabelo && !cobre) {
    let hc = camada(M.cabelo + r.y, r.ch);
    if (r.m) {   // luzes: a mesma mecha numa segunda cor, nas pontas (degradê) ou em faixas
      hc = copia(hc); const lz = copia(camada(M.cabelo + r.y, r.cn)), q = lz.getContext('2d'); q.globalCompositeOperation = 'destination-in';
      if (r.m === 1) { const fx = (M.cabeloFaixa || [])[r.y] || [20, 110], y0 = fx[0] + (fx[1] - fx[0]) * 0.45, gr = q.createLinearGradient(0, y0, 0, fx[1]); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); q.fillStyle = gr; q.fillRect(0, 0, W, M.ch); }
      else { q.fillStyle = 'rgba(0,0,0,.9)'; for (let x = 0; x < W; x += 9) q.fillRect(x, 0, 3, M.ch); }
      hc.getContext('2d').drawImage(lz, 0, 0);
    }
    // chapéu, boné e gorro: o cabelo que ficaria por cima da aba some (antes o black power e o moicano vazavam)
    const corte = r.cab >= 0 && M.chapeuCorte && M.chapeuCorte[r.cab];
    if (corte) { if (hc === camada(M.cabelo + r.y, r.ch)) hc = copia(hc); const q = hc.getContext('2d'); corte.forEach((y, f) => q.clearRect(f * M.cw, 0, M.cw, Math.max(0, y - 3)));
      // cabelo curto: embaixo do chapéu só fica o que está dentro do contorno da cabeça (o volume dos lados some)
      const fx = (M.cabeloFaixa || [])[r.y]; if (fx && fx[1] < 112) { q.globalCompositeOperation = 'destination-in'; q.drawImage(img, 0, (M.pele + r.s) * M.ch, W, M.ch, 0, 0, W, M.ch); q.globalCompositeOperation = 'source-over'; }
      soltos(hc); }
    g.drawImage(hc, 0, 0);
  }
  if (r.cab >= 0) g.drawImage(camada(M.acess + r.cab, r.ce), 0, 0);
  if (r.ros >= 0) g.drawImage(camada(M.acess + r.ros, r.cg), 0, 0);
  if (cache.size > 48) cache.delete(cache.keys().next().value);
  cache.set(chave, cv); return cv;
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
  A.randLook = () => ({ v: 2, s: rnd(8), y: rnd(M.nCabelo + 1), h: rnd(corCab.colors.length), m: Math.random() < 0.15 ? 1 + rnd(2) : 0, n: rnd(COR_LUZES.colors.length), t: rnd(M.nRoupa), c: rnd(corRoupa.colors.length), z: Math.random() < 0.3 ? 1 + rnd(4) : 0, p: rnd(calca ? calca.colors.length : 1), f: rnd(sapato ? sapato.colors.length : 1), a: Math.random() < 0.3 ? 1 + rnd(CABECA.length - 1) : 0, e: corAce ? rnd(corAce.colors.length) : 0, o: Math.random() < 0.25 ? 1 + rnd(2) : 0, g: rnd(COR_OCULOS.colors.length), b: M.barbas && Math.random() < 0.2 ? 1 + rnd(M.barbas.length) : 0 });
  refazLobby();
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

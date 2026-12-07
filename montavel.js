// Boneco montável em pixel art: cabeça no tom de pele escolhido + roupa + cabelo, cada camada tingida na cor escolhida.
// As camadas vêm prontas em montavel.webp (12 quadros por linha, no mesmo formato dos bonecos prontos):
// linhas 0-7 = cabeça nos 8 tons de pele, depois as roupas e depois os cabelos, todos em cinza para receber a cor.
// O desenho no mapa usa o mesmo caminho dos bonecos prontos (bonecos.js), inclusive sentado.
(() => {
const S = window.SALINHA; if (!S || window.SALINHA_MONTAVEL) return;
const { $, el } = S;
let img = null, M = null, BARBA = { k: 'b', label: 'Barba', names: ['Nenhuma'] }; const cache = new Map();
const rnd = (n) => Math.floor(Math.random() * n);
const AVp = () => window.SALINHA_AVATAR;
const parte = (k) => { const A = AVp(); return A && A.parts.find((p) => p.k === k); };
const cor = (arr, v) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : arr[v | 0] || arr[0]);

// uma linha do atlas, tingida (multiplica a cor sobre o cinza e devolve a transparência original)
function camada(linha, tinta) {
  const W = M.cw * 12, t = document.createElement('canvas'); t.width = W; t.height = M.ch; const g = t.getContext('2d');
  g.drawImage(img, 0, linha * M.ch, W, M.ch, 0, 0, W, M.ch);
  if (tinta) {
    g.globalCompositeOperation = 'multiply'; g.fillStyle = tinta; g.fillRect(0, 0, W, M.ch);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, linha * M.ch, W, M.ch, 0, 0, W, M.ch);
  }
  return t;
}
// os 12 quadros do boneco desse visual, no formato de uma linha de bonecos.webp
function tira(L) {
  if (!img || !L) return null;
  const pc = parte('h'), pr = parte('c'), pe = parte('e'); if (!pc || !pr) return null;
  const s = Math.abs(L.s | 0) % 8, y = Math.abs(L.y | 0) % (M.nCabelo + 1), t = Math.abs(L.t | 0) % M.nRoupa;
  const na = M.nAcess || 0, av = Math.abs(L.a | 0) % (na + 1), ac = M.acess != null && av > 0 ? av - 1 : -1, ca = pe ? cor(pe.colors, L.e) : '#d9463d';
  const ch = cor(pc.colors, L.h), cr = cor(pr.colors, L.c), chave = [s, y, ch, t, cr, ac, ca, L.b | 0].join('|');
  let cv = cache.get(chave); if (cv) return cv;
  const W = M.cw * 12; cv = document.createElement('canvas'); cv.width = W; cv.height = M.ch; const g = cv.getContext('2d');
  g.drawImage(img, 0, (M.pele + s) * M.ch, W, M.ch, 0, 0, W, M.ch);
  // de lado, o braço de fora só aparece com manga curta (nas outras a manga cobre)
  if (M.braco != null && (M.mangaCurta || []).includes(t)) g.drawImage(img, 0, (M.braco + s) * M.ch, W, M.ch, 0, 0, W, M.ch);
  g.drawImage(camada(M.roupa + t, cr), 0, 0);
  // de lado, manga comprida: o braço que balança, com a manga na cor da roupa e a mão na cor da pele
  if (M.manga != null && !(M.mangaCurta || []).includes(t)) { g.drawImage(camada(M.manga, cr), 0, 0); g.drawImage(img, 0, (M.mao + s) * M.ch, W, M.ch, 0, 0, W, M.ch); }
  const bv = M.barba != null ? Math.abs(L.b | 0) % ((M.barbas || []).length + 1) : 0;
  if (bv > 0) g.drawImage(camada(M.barba + bv - 1, ch), 0, 0);
  const cobre = ac >= 0 && (M.cobreCabelo || []).includes(ac);
  if (y < M.nCabelo && !cobre) g.drawImage(camada(M.cabelo + y, ch), 0, 0);
  if (ac >= 0) g.drawImage(camada(M.acess + ac, ca), 0, 0);
  if (cache.size > 80) cache.delete(cache.keys().next().value);
  cache.set(chave, cv); return cv;
}

// troca as opções do editor de boneco: pele, cabelo, cor do cabelo, roupa e cor da roupa
function ajusta() {
  const A = AVp(); if (!A || !M) return;
  const pele = parte('s'), cab = parte('y'), corCab = parte('h'), roupa = parte('t'), corRoupa = parte('c'), ace = parte('a'), corAce = parte('e');
  if (!pele || !cab || !corCab || !roupa || !corRoupa) return;
  cab.names = M.cabelos.concat('Careca'); roupa.names = M.roupas.slice();
  const lista = [pele, cab, corCab];
  if (M.barbas) { let bb = A.parts.find((p) => p.k === 'b') || BARBA; bb.names = ['Nenhuma'].concat(M.barbas); BARBA = bb; lista.push(bb); }
  lista.push(roupa, corRoupa);
  if (ace && corAce && M.acessorios) { ace.names = ['Nenhum'].concat(M.acessorios); lista.push(ace, corAce); }
  A.parts.splice(0, A.parts.length, ...lista);
  const na = M.nAcess || 0;
  A.randLook = () => ({ s: rnd(8), y: rnd(M.nCabelo + 1), h: rnd(corCab.colors.length), t: rnd(M.nRoupa), c: rnd(corRoupa.colors.length), p: 0, f: 0, a: na && Math.random() < 0.4 ? 1 + rnd(na) : 0, e: corAce ? rnd(corAce.colors.length) : 0, b: M.barbas && Math.random() < 0.2 ? 1 + rnd(M.barbas.length) : 0 });
  refazLobby();
}
// a tela de entrada já pode ter montado as opções antigas (e separado em abas): troca o conteúdo de cada linha
function opcoes(box, pt) {
  box.textContent = '';
  (pt.colors || pt.names).forEach((v, i) => {
    const b = el('b', pt.names ? 'txt' : null, pt.names ? v : null); if (pt.colors) b.style.background = v;
    b.onclick = () => { const L = Object.assign({}, S.look()); L[pt.k] = i; S.look(L); }; box.append(b);
  });
  if (pt.custom) { const ci = el('input', 'cc'); ci.type = 'color'; ci.title = 'Escolher outra cor'; ci.oninput = () => { const L = Object.assign({}, S.look()); L[pt.k] = ci.value; S.look(L); }; box.append(ci); }
}
function refazLobby() {
  const lob = $('#lobby'); if (!lob || !S.look) return;
  const ks = AVp().parts.map((p) => p.k);
  lob.querySelectorAll('.sw[data-k]').forEach((box) => {
    const pt = AVp().parts.find((p) => p.k === box.dataset.k);
    if (pt) { opcoes(box, pt); return; }
    const lab = box.previousElementSibling; if (lab && lab.classList.contains('swl')) lab.remove(); box.remove();
  });
  AVp().parts.forEach((pt, i) => {
    if (lob.querySelector('.sw[data-k="' + pt.k + '"]')) return;
    const ant = AVp().parts[i - 1], ref = ant && lob.querySelector('.sw[data-k="' + ant.k + '"]'); if (!ref) return;
    const lab = el('div', 'swl', pt.label), box = el('div', 'sw'); box.dataset.k = pt.k; opcoes(box, pt); ref.after(lab, box);
  });
  // abas que ficaram vazias (calça, sapato e acessório ainda não têm arte nova) somem
  const tabs = lob.querySelector('.tabs'), opts = lob.querySelector('.opts');
  if (tabs && opts) [...opts.children].forEach((g, i) => { if (!g.querySelector('.sw') && !g.querySelector('.pb') && tabs.children[i] && g.childElementCount === 0) tabs.children[i].hidden = true; });
  if (ks.length) S.look(S.look());
}

fetch('montavel.json').then((r) => r.json()).then((j) => {
  const i = new Image(); i.onload = () => { M = j; img = i; ajusta(); }; i.src = 'montavel.webp';
}).catch(() => {});
window.SALINHA_MONTAVEL = { tira, pronto: () => !!img };
})();

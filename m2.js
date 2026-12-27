// Montador novo: o boneco é montado em camadas sobre o manequim (pele), com uma cor para cada peça.
// As peças vêm em folhas de 24 poses (m2-<peça>.webp) guardadas em tons de cinza: alfa 255 = cor principal,
// 254 = detalhe, 253 = cor fixa (contorno, lente, metal). O visual viaja no campo "m2" do boneco, num texto curto:
//   "1|s3|cabelo_curto_liso.3a2a1f|cima_camiseta.d33f49.efe9dc|..."
// Quem já tinha boneco do montador antigo ou boneco pronto continua igual: o "m2" só vale quando não há "pre".
(() => {
const S = window.SALINHA; if (!S || window.SALINHA_M2) return;
const { $, el } = S;
let J = null, vem = null; const imgs = new Map(), tiras = new Map(), quer = new Set();

// ordem de desenho (de trás para a frente) e as abas do editor
const ORDEM = ['pe', 'baixo', 'inteira', 'cima', 'corpo', 'rosto', 'barba', 'oculos', 'cabelo', 'cabeca'];
const ABAS = [
  { k: 'pele', nome: 'Pele' }, { k: 'cabelo', nome: 'Cabelo', nada: 'Sem cabelo' }, { k: 'barba', nome: 'Barba', nada: 'Sem barba' },
  { k: 'rosto', nome: 'Rosto', varios: true, nada: 'Nada' }, { k: 'oculos', nome: 'Óculos', nada: 'Sem óculos' },
  { k: 'cabeca', nome: 'Na cabeça', nada: 'Nada' }, { k: 'cima', nome: 'Parte de cima' }, { k: 'baixo', nome: 'Parte de baixo' },
  { k: 'inteira', nome: 'Peça única', nada: 'Nenhuma' }, { k: 'pe', nome: 'Calçado', nada: 'Descalço' }, { k: 'corpo', nome: 'Acessórios', varios: true, nada: 'Nenhum' }
];
const CABELO = ['#1d1410', '#3a2a1f', '#6e4a2f', '#8a5a36', '#c08a4e', '#e8c27a', '#c9c9cf', '#f3f1ea', '#b23a48', '#ff7a59', '#e58fb8', '#7d5ba6', '#2fb3c9', '#4fae93'];
const ROUPA = ['#ffffff', '#c9cfd8', '#6b7280', '#1f2937', '#111111', '#1e3a8a', '#2f6fd6', '#0ea5e9', '#99f6e4', '#14532d', '#4d7c0f', '#84cc16', '#facc15', '#f59e0b', '#fb923c', '#d33f49', '#be123c', '#7c2d12', '#c2a383', '#a855f7', '#f472b6', '#e88fb5'];
const ROSTO = ['#c2185b', '#e57373', '#b23a48', '#7b2d26', '#f472b6', '#d9b25f', '#c9c9cf', '#1d1410', '#2f6fd6'];
const paleta = (cat) => (cat === 'cabelo' || cat === 'barba' ? CABELO : cat === 'rosto' ? ROSTO : ROUPA);
const corOk = (c) => /^[0-9a-f]{6}$/i.test(c || '');

function carrega() {
  if (!vem) vem = fetch('m2.json').then((r) => r.json()).then((j) => { J = j; J.por = {}; j.pecas.forEach((p) => { J.por[p.id] = p; }); return true; }).catch(() => { vem = null; return false; });
  return vem;
}
function imagem(nome) {
  let e = imgs.get(nome); if (e) return e;
  e = { img: null, vem: null }; imgs.set(nome, e);
  e.vem = new Promise((res) => { const i = new Image(); i.onload = () => { e.img = i; res(i); }; i.onerror = () => { imgs.delete(nome); res(null); }; i.src = 'm2-' + nome + '.webp'; });
  return e;
}
// ---- o texto do visual ----
function le(txt) {
  const o = { s: 3, p: [] }; if (typeof txt !== 'string') return o;
  txt.split('|').forEach((x, i) => {
    if (i === 0) return; if (/^s[1-8]$/.test(x)) { o.s = +x[1]; return; }
    const [id, c, d] = x.split('.'); if (!/^[a-z_]{3,40}$/.test(id || '')) return;
    o.p.push({ id, c: corOk(c) ? c.toLowerCase() : null, d: corOk(d) ? d.toLowerCase() : null });
  });
  return o;
}
function escreve(o) { return ['1', 's' + o.s].concat(o.p.map((p) => p.id + (p.c ? '.' + p.c : '') + (p.c && p.d ? '.' + p.d : ''))).join('|'); }
const catDe = (id) => (J && J.por[id] ? J.por[id].cat : id.split('_')[0]);
// ---- cor ----
function hex(c) { return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
function tabela(c, lm) {
  const C = hex(c), t = new Uint8ClampedArray(256 * 3); lm = Math.max(40, lm || 150);
  for (let L = 0; L < 256; L++) for (let k = 0; k < 3; k++) t[L * 3 + k] = L <= lm ? C[k] * Math.pow(L / lm, 0.9) : C[k] + (255 - C[k]) * ((L - lm) / (255 - lm)) * 0.55;
  return t;
}
function corPadrao(p, cat) { if (p && p.cor) return p.cor.slice(1); return cat === 'cabelo' || cat === 'barba' ? '3a2a1f' : '2f6fd6'; }
function tinge(d, peca, c, dc) {
  const a = tabela(c || corPadrao(peca, peca.cat), peca.lm), b = tabela(dc || 'efe9dc', peca.ld);
  for (let i = 0; i < d.length; i += 4) {
    const al = d[i + 3]; if (!al) continue;
    if (al === 255) { const L = d[i] * 3; d[i] = a[L]; d[i + 1] = a[L + 1]; d[i + 2] = a[L + 2]; }
    else if (al === 254) { const L = d[i] * 3; d[i] = b[L]; d[i + 1] = b[L + 1]; d[i + 2] = b[L + 2]; d[i + 3] = 255; }
    else if (al === 253) d[i + 3] = 255;
  }
}
// ---- a folha completa (24 poses) do boneco ----
function ordenadas(o) { return o.p.filter((p) => J.por[p.id]).sort((x, y) => ORDEM.indexOf(catDe(x.id)) - ORDEM.indexOf(catDe(y.id))); }
function compoe(o) {
  const W = J.cw * 24, H = J.ch, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); g.drawImage(imagem('pele' + o.s).img, 0, 0);
  const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const t = tmp.getContext('2d', { willReadFrequently: true });
  ordenadas(o).forEach((p) => {
    const e = imagem(p.id); if (!e.img) return;
    t.clearRect(0, 0, W, H); t.drawImage(e.img, 0, 0); const id = t.getImageData(0, 0, W, H);
    tinge(id.data, J.por[p.id], p.c, p.d); t.putImageData(id, 0, 0); g.drawImage(tmp, 0, 0);
  });
  return cv;
}
// devolve a folha pronta, ou null enquanto carrega (e começa a carregar)
function tira(L) {
  const txt = L && L.m2; if (typeof txt !== 'string') return null;
  const pronta = tiras.get(txt); if (pronta) return pronta;
  if (!J) { carrega(); return null; }
  if (quer.has(txt)) return null;
  const o = le(txt), nomes = ['pele' + o.s].concat(ordenadas(o).map((p) => p.id)), es = nomes.map(imagem);
  if (es.every((e) => e.img)) {
    const cv = compoe(o); tiras.set(txt, cv);
    if (tiras.size > 60) tiras.delete(tiras.keys().next().value);
    return cv;
  }
  quer.add(txt);
  Promise.all(es.map((e) => e.vem)).then(() => { quer.delete(txt); try { if (S.look && S.look() && S.look().m2 === txt && S.look().pre == null) S.look(S.look()); } catch (e) {} });
  return null;
}
// ---- boneco inicial / sorteado ----
const um = (a) => a[Math.floor(Math.random() * a.length)];
function sorteia() {
  const de = (cat) => J.pecas.filter((p) => p.cat === cat).map((p) => p.id), o = { s: 1 + Math.floor(Math.random() * 8), p: [] };
  const cab = um(CABELO.slice(0, 8)); o.p.push({ id: um(de('cabelo')), c: cab.slice(1) });
  if (Math.random() < 0.22) o.p.push({ id: um(de('inteira')), c: um(ROUPA).slice(1), d: um(ROUPA).slice(1) });
  else { o.p.push({ id: um(de('cima')), c: um(ROUPA).slice(1), d: um(ROUPA).slice(1) }); o.p.push({ id: um(de('baixo')), c: um(ROUPA).slice(1), d: um(ROUPA).slice(1) }); }
  o.p.push({ id: um(de('pe')), c: um(ROUPA).slice(1), d: um(ROUPA).slice(1) });
  if (Math.random() < 0.28) o.p.push({ id: um(de('barba')), c: cab.slice(1) });
  if (Math.random() < 0.2) o.p.push({ id: um(de('oculos')), c: um(['1d1410', '7a5234', 'b23a48', '3b5ba9', 'd9b25f']) });
  if (Math.random() < 0.15) o.p.push({ id: um(de('cabeca')), c: um(ROUPA).slice(1), d: um(ROUPA).slice(1) });
  return escreve(o);
}
function padrao() { return '1|s3|cabelo_curto_liso.3a2a1f|cima_camiseta.2f6fd6.efe9dc|baixo_calca_jeans.1e3a8a.efe9dc|pe_tenis.ffffff.d33f49'; }

// ---- editor ----
const css = el('style');
css.textContent = '.m2ed{display:flex;flex-direction:column;gap:10px}.m2ab{display:flex;flex-wrap:wrap;gap:6px}.m2ab button{padding:7px 11px;border-radius:999px;background:rgba(255,255,255,.07);color:inherit;border:1px solid rgba(255,255,255,.12);font:800 13px Nunito,sans-serif;cursor:pointer}'
  + '.m2ab button.on{background:var(--acc,#f2b84b);color:#231a05;border-color:transparent}.m2gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:7px;max-height:250px;overflow-y:auto;padding:2px}'
  + '.m2op{position:relative;background:rgba(255,255,255,.06);border:2px solid transparent;border-radius:13px;padding:3px 2px 4px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:66px;color:inherit;font:800 11.5px Nunito,sans-serif}'
  + '.m2op canvas{width:100%;height:auto;display:block;image-rendering:pixelated}.m2op.on{border-color:var(--acc,#f2b84b);background:rgba(242,184,75,.16)}.m2op span{display:block;max-width:100%;text-align:center;font-size:10.5px;line-height:1.15;opacity:.85;pointer-events:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
  + '.m2op.nada{font-size:12px;padding:6px;text-align:center}.m2cor{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.m2cor b{width:24px;height:24px;border-radius:8px;cursor:pointer;border:2px solid rgba(255,255,255,.25)}.m2cor b.on{outline:3px solid var(--acc,#f2b84b);outline-offset:1px}'
  + '.m2cor input{width:30px;height:26px;padding:0;border:0;background:none;cursor:pointer}.m2lab{font:800 13px Nunito,sans-serif;opacity:.8;margin-top:2px}.m2pele b{width:30px;height:30px;border-radius:50%}'
  + '.m2topo{display:flex;gap:8px;flex-wrap:wrap}.m2topo button{padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:inherit;font:800 13px Nunito,sans-serif;cursor:pointer}';
document.head.append(css);

// miniatura: manequim + a peça na primeira pose, com a cor atual
function miniatura(o, id, c, d, cat) {
  const cv = el('canvas'); cv.width = 96; cv.height = 96; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const zoom = /^(cabelo|barba|rosto|oculos|cabeca)$/.test(cat) ? [24, 4, 112, 112] : cat === 'pe' ? [30, 80, 100, 100] : cat === 'baixo' ? [20, 50, 120, 120] : [10, 20, 140, 140];
  const desenha = () => {
    const pele = imagem('pele' + o.s).img; if (!pele) return; g.clearRect(0, 0, 96, 96);
    const t = document.createElement('canvas'); t.width = 160; t.height = 160; const x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(pele, 0, 0, 160, 160, 0, 0, 160, 160);
    const e = id && imagem(id);
    if (e && e.img) {
      const q = document.createElement('canvas'); q.width = 160; q.height = 160; const y = q.getContext('2d', { willReadFrequently: true }); y.drawImage(e.img, 0, 0, 160, 160, 0, 0, 160, 160);
      const dd = y.getImageData(0, 0, 160, 160); tinge(dd.data, J.por[id], c, d); y.putImageData(dd, 0, 0); x.drawImage(q, 0, 0);
    }
    g.drawImage(t, zoom[0], zoom[1], zoom[2], zoom[3], 0, 0, 96, 96);
  };
  Promise.all([imagem('pele' + o.s).vem, id ? imagem(id).vem : null]).then(desenha);
  return cv;
}
// monta o editor dentro de "caixa"; "muda(txt)" recebe o novo visual
function editor(caixa, txt0, muda) {
  let o = le(txt0 || padrao()), aba = 'cabelo';
  const raiz = el('div', 'm2ed'), topo = el('div', 'm2topo'), abas = el('div', 'm2ab'), corpo = el('div');
  const sorte = el('button', null, 'Sortear'); sorte.type = 'button';
  sorte.onclick = () => { o = le(sorteia()); aplica(); pinta(); };
  topo.append(sorte); raiz.append(topo, abas, corpo); caixa.textContent = ''; caixa.append(raiz);
  const daCat = (cat) => o.p.filter((p) => catDe(p.id) === cat);
  function aplica() { muda(escreve(o)); }
  function troca(cat, id, varios) {
    const tem = o.p.find((p) => p.id === id);
    if (varios) { if (tem) o.p = o.p.filter((p) => p !== tem); else if (id) o.p.push({ id, c: corPadrao(J.por[id], cat) }); }
    else {
      const ant = daCat(cat)[0]; o.p = o.p.filter((p) => catDe(p.id) !== cat);
      // barba nova nasce da cor do cabelo (e o contrário)
      const par = !ant && (cat === 'barba' || cat === 'cabelo') ? daCat(cat === 'barba' ? 'cabelo' : 'barba')[0] : null;
      if (id) o.p.push({ id, c: (ant && ant.c) || (par && par.c) || corPadrao(J.por[id], cat), d: (ant && ant.d) || null });
      // peça única no lugar da roupa de cima e de baixo (e o contrário)
      if (id && cat === 'inteira') o.p = o.p.filter((p) => !/^(cima|baixo)$/.test(catDe(p.id)));
      if (id && (cat === 'cima' || cat === 'baixo')) o.p = o.p.filter((p) => catDe(p.id) !== 'inteira');
    }
    aplica(); pinta();
  }
  function linhaCor(rotulo, cores, atual, poe) {
    const lab = el('div', 'm2lab', rotulo), box = el('div', 'm2cor');
    cores.forEach((c) => { const b = el('b'); b.style.background = c; b.title = c; if (atual && c.slice(1) === atual) b.classList.add('on'); b.onclick = () => poe(c.slice(1)); box.append(b); });
    const ci = el('input'); ci.type = 'color'; ci.title = 'Outra cor'; ci.value = '#' + (atual || '888888'); ci.oninput = () => poe(ci.value.slice(1)); box.append(ci);
    return [lab, box];
  }
  function pinta() {
    abas.textContent = ''; corpo.textContent = '';
    ABAS.forEach((a) => { const b = el('button', a.k === aba ? 'on' : null, a.nome); b.type = 'button'; b.onclick = () => { aba = a.k; pinta(); }; abas.append(b); });
    const A = ABAS.find((a) => a.k === aba);
    if (aba === 'pele') {
      const box = el('div', 'm2cor m2pele');
      J.tons.forEach((t, i) => { const b = el('b'); b.style.background = t; if (o.s === i + 1) b.classList.add('on'); b.onclick = () => { o.s = i + 1; aplica(); pinta(); }; box.append(b); });
      corpo.append(el('div', 'm2lab', 'Tom de pele'), box); return;
    }
    const sel = daCat(aba), gr = el('div', 'm2gr');
    if (A.nada) { const b = el('button', 'm2op nada' + (sel.length ? '' : ' on'), A.nada); b.type = 'button'; b.onclick = () => { if (A.varios) { o.p = o.p.filter((p) => catDe(p.id) !== aba); aplica(); pinta(); } else troca(aba, null); }; gr.append(b); }
    J.pecas.filter((p) => p.cat === aba).forEach((p) => {
      const s = sel.find((q) => q.id === p.id), ref = s || sel[0], b = el('button', 'm2op' + (s ? ' on' : '')); b.type = 'button'; b.title = p.nome;
      b.append(miniatura(o, p.id, (ref && ref.c) || corPadrao(p, aba), ref && ref.d, aba), el('span', null, p.nome)); b.onclick = () => troca(aba, p.id, A.varios); gr.append(b);
    });
    corpo.append(gr);
    // cores da peça escolhida (no "vários", da última escolhida)
    const alvo = sel[sel.length - 1];
    if (alvo) {
      corpo.append(...linhaCor(A.varios ? 'Cor: ' + J.por[alvo.id].nome : 'Cor', paleta(aba), alvo.c, (c) => { alvo.c = c; aplica(); pinta(); }));
      if (J.por[alvo.id].det) corpo.append(...linhaCor('Cor do detalhe', ROUPA, alvo.d || 'efe9dc', (c) => { alvo.d = c; aplica(); pinta(); }));
    }
  }
  carrega().then((ok) => { if (ok) { o.p = o.p.filter((p) => J.por[p.id]); pinta(); } });
}

// ---- tela de entrada: aba "Montar" (o montador antigo sai da tela, mas quem já tinha boneco dele continua igual) ----
async function montaLobby() {
  if (!(await carrega())) return;
  const lob = $('#lobby'), tabs = lob && lob.querySelector('.tabs'), opts = lob && lob.querySelector('.opts');
  if (!tabs || !opts || !S.look || tabs.querySelector('.tm2')) return;
  lob.classList.add('m2on');
  const b = el('button', 'tm2', 'Montar'), g = el('div', 'grp m2g'); b.type = 'button'; b.style.order = 0;
  const show = () => { [...tabs.children].forEach((q) => q.classList.toggle('on', q === b)); [...opts.children].forEach((q) => { q.hidden = q !== g; }); };
  b.onclick = show;
  const L0 = S.look() || {}; let txt = typeof L0.m2 === 'string' ? L0.m2 : padrao();
  editor(g, txt, (t) => { txt = t; const L = Object.assign({}, S.look(), { m2: t }); if (L.pre != null) S.store.set('preAntes', L.pre); delete L.pre; S.look(L); try { S.store.set('look', L); } catch (e) {} lob.querySelectorAll('.prontos .pb.on').forEach((q) => q.classList.remove('on')); });
  // aba Prontos fica primeiro; Montar logo depois
  tabs.append(b); opts.append(g);
  if (!(S.look() && (S.look().pre != null || typeof S.look().m2 === 'string'))) { const L = Object.assign({}, S.look() || {}, { m2: txt }); delete L.pre; S.look(L); }
}
S.on('lobby', () => setTimeout(montaLobby, 120));
if ($('#lobby') && !$('#lobby').hidden) setTimeout(montaLobby, 120);
const css2 = el('style');
css2.textContent = '#lobby.m2on .tabs>.tm2,#lobby.m2on .tabs>.tp{display:inline-flex!important}#lobby.m2on .tabs>:not(.tp):not(.tm2){display:none!important}#lobby.m2on .opts>:not(.prontos):not(.m2g){display:none!important}#lobby.m2on #rnd{display:none!important}'
  + '.tm2.on{}.m2modal{position:fixed;inset:0;z-index:80;display:grid;place-items:center;background:rgba(8,10,18,.6)}.m2modal .cx{width:min(560px,calc(100vw - 20px));max-height:calc(100vh - 30px);overflow:auto;background:#1d2133;color:#f3f1ea;border-radius:18px;padding:16px;box-shadow:0 20px 60px rgba(0,0,0,.5)}'
  + '.m2modal .cab{display:flex;align-items:center;gap:12px;margin-bottom:10px}.m2modal .cab h3{margin:0;flex:1;font:800 19px "Bricolage Grotesque",Nunito,sans-serif}.m2modal .cab canvas{width:72px;height:90px}.m2modal .fim{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}'
  + '.m2modal .fim button{padding:10px 16px;border-radius:12px;font:800 14px Nunito,sans-serif;cursor:pointer;border:0}.m2modal .fim .ok{background:#f2b84b;color:#231a05}.m2modal .fim .no{background:rgba(255,255,255,.08);color:inherit}';
document.head.append(css2);

const nomePre = (id) => { if (id === 'pmuse') return 'Muse'; const P = window.SALINHA_PESSOAS; return (P && P.M && P.M.nomes && P.idx && P.idx[id] != null && P.M.nomes[P.idx[id]]) || 'o anterior'; };
// dentro do mapa: editar o boneco montado (abre pelo cartão do próprio boneco)
function abreEditor() {
  const me = S.me && S.me(); if (!me) return;
  const fundo = el('div', 'm2modal'), cx = el('div', 'cx'), cab = el('div', 'cab'), h = el('h3', null, 'Montar meu boneco'), prev = el('canvas'), box = el('div'), fim = el('div', 'fim');
  const no = el('button', 'no', 'Cancelar'), ok = el('button', 'ok', 'Usar este boneco'); no.type = ok.type = 'button';
  prev.width = 144; prev.height = 180; cab.append(prev, h); fim.append(no, ok); cx.append(cab, box, fim); fundo.append(cx); document.body.append(fundo);
  let txt = typeof me.look.m2 === 'string' ? me.look.m2 : padrao(), anda = 0; const Lp = { m2: txt };
  const desenha = () => {
    const c = prev.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 144, 180); c.setTransform(72, 0, 0, 72, 72, 166);
    try { Lp.m2 = txt; window.SALINHA_AVATAR.draw(c, 0, 0, Lp, 'down', performance.now(), false); } catch (e) {}
    anda = requestAnimationFrame(desenha);
  };
  desenha();
  editor(box, txt, (t) => { txt = t; });
  const fecha = () => { cancelAnimationFrame(anda); fundo.remove(); };
  no.onclick = fecha; fundo.onclick = (e) => { if (e.target === fundo) fecha(); };
  const tinha = me.look.pre; if (tinha != null) { const n = el('p', null, 'Você está usando o personagem pronto ' + nomePre(tinha) + '. Se confirmar aqui, ele dá lugar ao boneco montado. Para voltar, clique no seu boneco e escolha "Voltar para ' + nomePre(tinha) + '".'); n.style.cssText = 'margin:0 0 10px;padding:10px 12px;border-radius:12px;background:rgba(242,184,75,.14);color:#ffe2a6;font:700 13.5px/1.4 Nunito,sans-serif'; box.before(n); ok.textContent = 'Trocar pelo montado'; no.textContent = 'Ficar com ' + nomePre(tinha); }
  ok.onclick = () => { const L = Object.assign({}, me.look, { m2: txt }); if (L.pre != null) S.store.set('preAntes', L.pre); delete L.pre; me.look = L; if (S.look) S.look(L); S.store.set('look', L); S.retrack(); fecha(); };
}
S.on('person', (p) => {
  if (p !== S.me()) return;
  setTimeout(() => {
    const pop = $('#pcard'), box = pop && pop.querySelector('.meuBoneco'); if (!box || box.querySelector('.m2bt')) return;
    const b = el('button', 'ghost m2bt', 'Montar meu boneco peça por peça'); b.type = 'button'; b.style.margin = '4px 0 10px';
    b.onclick = () => { pop.remove(); carrega().then(abreEditor); };
    const swl = box.querySelector('.swl'); if (swl) swl.before(b); else box.append(b);
    const pa = S.store.get('preAntes', null), eu = S.me(); if (pa != null && eu.look.pre == null) { const v = el('button', 'ghost', 'Voltar para ' + nomePre(pa)); v.type = 'button'; v.style.margin = '0 0 10px'; v.onclick = () => { const L = Object.assign({}, eu.look, { pre: pa }); eu.look = L; if (S.look) S.look(L); S.store.set('look', L); S.store.set('preAntes', null); S.retrack(); pop.remove(); S.toast('Pronto, você voltou para ' + nomePre(pa) + '.', 3500); }; b.after(v); }
  }, 30);
});
S.on('enter', () => { carrega(); });
window.SALINHA_M2 = { carrega, tira, le, escreve, sorteia, padrao, editor, get M() { return J; } };
})();

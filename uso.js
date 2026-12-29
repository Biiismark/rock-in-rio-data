// O que antes era só enfeite passa a funcionar: elevador (leva direto para qualquer sala), quadro branco (todo mundo
// desenha junto), TV (vídeo do YouTube para quem está na sala) e a jukebox da sala de jogos. E clicar em qualquer
// objeto que funciona leva o boneco até ele e já abre, sem precisar chegar perto e apertar E.
(() => {
const S = window.SALINHA, J = window.SALINHA_JOGOS; if (!S || !J || window.SALINHA_USO) return; window.SALINHA_USO = 1;
const { $, el } = S, { TIPOS, bt, publica, manda } = J;
const css = el('style'); css.textContent = `
.us-salas{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.us-salas button{display:flex;flex-direction:column;gap:2px;align-items:flex-start;padding:12px 14px;border:1px solid rgba(255,255,255,.1);border-radius:12px;background:#262b40;color:#f3f1ea;font:800 14.5px Nunito,system-ui,sans-serif;text-align:left;cursor:pointer}
.us-salas button:hover,.us-salas button:focus-visible{background:#343b5a;outline:2px solid #f2b84b}.us-salas small{color:#aab0c8;font-weight:700}.us-salas .aqui{opacity:.55}
.us-q{position:relative;background:#fbfaf6;border-radius:10px;border:8px solid #b9c0cc;box-shadow:inset 0 0 0 1px #8d95a5}.us-q canvas{display:block;width:100%;aspect-ratio:16/10;touch-action:none;cursor:crosshair;border-radius:3px}
.us-barra{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}.us-barra .c{width:32px;height:32px;border-radius:50%;border:3px solid transparent;cursor:pointer;padding:0}.us-barra .c.on{border-color:#f2b84b;box-shadow:0 0 0 2px #171a26 inset}
.us-barra .p{min-width:44px;height:36px;border:0;border-radius:10px;background:#2b3048;color:#f3f1ea;font:800 13px Nunito,system-ui,sans-serif;cursor:pointer;padding:0 11px}.us-barra .p.on{background:#f2b84b;color:#231a05}
#usTv{position:absolute;left:0;top:0;z-index:8;box-sizing:border-box;border-radius:12px;overflow:hidden;background:#0d0f16;border:2px solid #3a3f52;box-shadow:0 10px 26px rgba(0,0,0,.5)}#usTv.solta{transition:left .18s,top .18s}#usTv.leva{border-color:#f2b84b;opacity:.92}
#usTv>.tb{display:flex;gap:5px;align-items:center;height:42px;box-sizing:border-box;padding:0 5px 0 8px;color:#f3f1ea;font:800 13px Nunito,system-ui,sans-serif;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}#usTv.leva>.tb{cursor:grabbing}#usTv>.tb:focus-visible{outline:2px solid #f2b84b;outline-offset:-2px}
#usTv>.tb>svg{flex:none;width:12px;height:18px;fill:#8b91aa}#usTv>.tb span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#usTv button{flex:none;display:grid;place-items:center;border:0;border-radius:9px;width:34px;height:34px;padding:0;background:rgba(255,255,255,.1);color:#f3f1ea;font:900 13px Nunito,system-ui,sans-serif;cursor:pointer}#usTv button:hover{background:rgba(255,255,255,.2)}#usTv button:focus-visible{outline:2px solid #f2b84b}#usTv button svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
#usTv .vd{overflow:hidden}#usTv.leva .vd{pointer-events:none}#usTv iframe{display:block;border:0}#usTv.min .tam{display:none}@media (prefers-reduced-motion:reduce){#usTv.solta{transition:none}}
.us-lk{display:flex;gap:8px;flex-wrap:wrap}.us-lk input{flex:1;min-width:200px;border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:11px 13px;background:rgba(0,0,0,.3);color:#f3f1ea;font:700 15px Nunito,system-ui,sans-serif}.us-nota{margin:10px 0 0;color:#aab0c8;font:700 13px/1.45 Nunito,system-ui,sans-serif}`;
document.head.append(css);
const nome = (n) => { try { return (window.SALINHA_NOME_SALA && window.SALINHA_NOME_SALA(n)) || n; } catch (e) { return n; } };

// ---------- elevador ----------
TIPOS.elev_F = {
  nome: 'Elevador', icone: '🛗', acao: 'Chamar o elevador', sub: 'Escolha a sala: você chega lá na hora.', largura: 560, novo: () => ({}),
  monta(corpo) {
    const g = el('div', 'us-salas'), me = S.me(), aqui = S.areaOf(me.x, me.y);
    S.map().zones.forEach((z) => {
      const n = [...S.peers.values()].filter((p) => p.known && S.areaOf(p.x, p.y) === z).length, b = el('button', z === aqui ? 'aqui' : ''); b.type = 'button';
      b.append(nome(z.name), el('small', null, z === aqui ? 'você está aqui' : n ? n + (n === 1 ? ' pessoa' : ' pessoas') : 'vazia'));
      b.onclick = () => { if (z === aqui) return; if (S.levaPara(z)) { J.fechar(); J.efeito('porta'); S.toast('🛗 ' + nome(z.name), 2200); } else S.toast('Esta sala está trancada para você. Peça ao dono do prédio para liberar.', 5000); }; g.append(b);
    });
    corpo.append(g); return {};
  }
};

// ---------- quadro branco ----------
const CORES = ['#1f2430', '#c62f2f', '#1c62c4', '#1d8a4e', '#d9791a', '#7a3fb0'], TETO = 14000;      // teto de pontos: a mensagem precisa caber
const novoId = () => S.me().id.slice(0, 6) + Date.now().toString(36);
const tracoOk = (s) => s && typeof s.i === 'string' && s.i.length < 40 && /^#[0-9a-f]{6}$/.test(s.c) && s.w > 0 && s.w < 60 && Array.isArray(s.p) && s.p.length >= 2 && s.p.length <= 1200 && s.p.every((v) => Number.isInteger(v) && v >= 0 && v <= 1600);
const poda = (l) => { let n = 0, i = l.length; while (i > 0 && n + l[i - 1].p.length <= TETO) n += l[--i].p.length; return i ? l.slice(i) : l; };
TIPOS.flip2 = {
  nome: 'Quadro branco', icone: '✏️', acao: 'Abrir o quadro branco', sub: 'Desenhe e escreva: quem estiver com o quadro aberto vê na hora.', largura: 860, novo: () => ({ l: [] }),
  chegou(m) { if (!Array.isArray(m.st.l)) m.st.l = []; if (!m.st.ok) { m.st.l = m.st.l.filter(tracoOk); m.st.ok = 1; } },
  msg(m, d) {
    if (d.t === 'tr' && tracoOk(d.s)) { if (!m.st.l.some((q) => q.i === d.s.i)) { m.st.l = poda(m.st.l.concat([d.s])); m.v++; } }
    else if (d.t === 'ap') { m.st.l = m.st.l.filter((q) => q.i !== d.i); m.v++; } else return;
    const a = J.aberto(); if (a && a.m === m && a.ui.pinta) a.ui.pinta();
  },
  monta(corpo, m) {
    const q = el('div', 'us-q'), cv = el('canvas'), bar = el('div', 'us-barra'), c = cv.getContext('2d'); cv.width = 1600; cv.height = 1000; q.append(cv); corpo.append(q, bar);
    let cor = CORES[0], larg = 7, borr = false, atual = null; const meus = [];
    const risca = (s) => { c.strokeStyle = c.fillStyle = s.c; c.lineWidth = s.w; c.lineCap = c.lineJoin = 'round'; const p = s.p; if (p.length === 2) { c.beginPath(); c.arc(p[0], p[1], s.w / 2, 0, 7); c.fill(); return; } c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length - 2; i += 2) c.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2); c.lineTo(p[p.length - 2], p[p.length - 1]); c.stroke(); };
    const pinta = () => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, 1600, 1000); (m.st.l || []).forEach(risca); if (atual) risca(atual); };
    const xy = (e) => { const r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(1600, Math.round((e.clientX - r.left) / r.width * 1600))), Math.max(0, Math.min(1000, Math.round((e.clientY - r.top) / r.height * 1000)))]; };
    const fecha = () => { if (!atual) return; const s = atual; atual = null; m.st.l = poda((m.st.l || []).concat([s])); m.v++; m.de = S.me().id; meus.push(s.i); manda(m, { t: 'tr', s }); J.guarda(); pinta(); };
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} atual = { i: novoId(), c: borr ? '#fbfaf6' : cor, w: borr ? 46 : larg, p: xy(e) }; pinta(); });
    cv.addEventListener('pointermove', (e) => { if (!atual) return; const p = atual.p, [x, y] = xy(e); if (Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) < 5) return; p.push(x, y); if (p.length >= 1200) { const ult = [x, y], w = atual.w, k = atual.c; fecha(); atual = { i: novoId() + 'b', c: k, w, p: ult }; } pinta(); });
    cv.addEventListener('pointerup', fecha); cv.addEventListener('pointercancel', fecha);
    const barra = () => {
      bar.textContent = ''; CORES.forEach((k, i) => { const b = el('button', 'c' + (!borr && k === cor ? ' on' : '')); b.type = 'button'; b.style.background = k; b.title = ['Preto', 'Vermelho', 'Azul', 'Verde', 'Laranja', 'Roxo'][i]; b.setAttribute('aria-label', b.title); b.onclick = () => { cor = k; borr = false; barra(); }; bar.append(b); });
      const p = (t, on, fn) => { const b = el('button', 'p' + (on ? ' on' : ''), t); b.type = 'button'; b.onclick = () => { fn(); barra(); }; bar.append(b); };
      p('Fino', !borr && larg === 7, () => { larg = 7; borr = false; }); p('Grosso', !borr && larg === 18, () => { larg = 18; borr = false; }); p('Borracha', borr, () => { borr = true; });
      p('Desfazer', false, () => { const i = meus.pop(); if (!i) { S.toast('Não há traço seu para desfazer.'); return; } m.st.l = m.st.l.filter((s) => s.i !== i); m.v++; manda(m, { t: 'ap', i }); J.guarda(); pinta(); });
      p('Salvar imagem', false, () => { const a = el('a'); a.href = cv.toDataURL('image/png'); a.download = 'quadro-branco.png'; a.click(); });
      p('Limpar tudo', false, () => { if (!m.st.l.length || !confirm('Apagar o quadro para todo mundo?')) return; m.st = { l: [] }; publica(m); });
    };
    barra(); pinta(); return { pinta };
  }
};

// ---------- TV ----------
const ytId = (t) => { const s = String(t || '').trim(), a = s.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/); return a ? a[1] : ''; };
let tv = null, tvDe = '', tvFora = '';
// Janela da TV: pequena, média ou grande, minimizada (o som continua) e em qualquer lugar da tela. A escolha fica neste aparelho.
// O lugar escolhido é guardado; se um botão, um quadradinho ou o mapa estiver ali, a janela vai para o ponto livre mais perto.
const NTAM = { p: 'pequeno', m: 'médio', g: 'grande' }, sv = (d) => "<svg viewBox='0 0 24 24' aria-hidden='true'>" + d + '</svg>';
const tvCfg = () => { const c = S.store.get('tv', null) || {}; return { t: NTAM[c.t] ? c.t : innerWidth < 761 ? 'p' : 'm', min: !!c.min, x: c.x >= 0 && c.x <= 1 ? c.x : 0, y: c.y >= 0 && c.y <= 1 ? c.y : 0 }; };
const tvSalva = (o) => S.store.set('tv', Object.assign(tvCfg(), o));
let tvLeva = null;
function tvMede() {
  const W = innerWidth, H = innerHeight, vis = (e) => e && !e.hidden && e.offsetParent !== null, R = (e) => e.getBoundingClientRect(), g = R($('#game')), obst = [];
  document.querySelectorAll('#tiles .tile:not(.big),#canto,#stBt,#zone,#joy,#rdChip,#cvLig,#gtOuve,#jgPerto,#spDoca,#cvMudo').forEach((e) => { if (vis(e)) { const r = R(e); if (r.width > 4 && r.height > 4) obst.push([r.left - g.left, r.top - g.top, r.right - g.left, r.bottom - g.top]); } });
  const m = S.map(); if (m && m.w > 40) { const w = W < 760 ? 112 : 180, h = w * m.h / m.w, y = W < 760 ? H - h - 84 : 12; obst.push([W - w - 15, y - 3, W - 9, y + h + 3]); }
  const bar = $('#bar'), b = vis(bar) ? R(bar).top - g.top : H; let t = 8; document.querySelectorAll('#tiles .tile:not(.big)').forEach((e) => { if (vis(e)) t = Math.max(t, R(e).bottom - g.top + 8); });
  return { W, H, x0: 8, x1: W - 8, y0: t, y1: b - 8, obst };
}
function tvPoe() {
  if (!tv || tvLeva) return; const c = tvCfg(), a = tvMede(), cel = a.W < 761 || a.H < 501, util = a.x1 - a.x0, L = cel ? { p: 200, m: 280, g: 900 } : { p: 260, m: 380, g: 640 };
  const ls = (n, m) => { const l = []; for (let i = n; i < m; i += 8) l.push(i); l.push(Math.max(n, m)); return l; };
  // se não couber no tamanho pedido sem tapar nada, encolhe um pouco até caber
  let w = Math.round(Math.min(L[c.t], util, Math.max(170, (a.y1 - a.y0 - 46) * 16 / 9))), lw, lh, vh, mx, my, bd;
  for (;; w -= 12) {
    vh = Math.round((w - 4) * 9 / 16); lw = c.min ? 206 : w; lh = 46 + (c.min ? 3 : vh); bd = 1e9; const mxx = Math.max(a.x0, a.x1 - lw), myy = Math.max(a.y0, a.y1 - lh), px = a.x0 + c.x * (mxx - a.x0), py = a.y0 + c.y * (myy - a.y0);
    const tapa = (x, y) => a.obst.reduce((n, o) => { const i = Math.min(x + lw, o[2] + 4) - Math.max(x, o[0] - 4), j = Math.min(y + lh, o[3] + 4) - Math.max(y, o[1] - 4); return n + (i > 0 && j > 0 ? 40 + i * j / 60 : 0); }, 0);
    mx = px; my = py; const t0 = tapa(px, py); let livre = !t0;
    if (t0) for (const y of ls(a.y0, myy)) for (const x of ls(a.x0, mxx)) { const t = tapa(x, y), d = Math.hypot(x - px, y - py) + t * 1e4; if (d < bd) { bd = d; mx = x; my = y; livre = !t; } }
    if (livre || c.min || w <= 172) break;
  }
  const f = tv.querySelector('iframe'), vd = tv.querySelector('.vd'); if (!c.min || !f.style.width) if (f.style.width !== w - 4 + 'px') { f.style.width = w - 4 + 'px'; f.style.height = vh + 'px'; }
  vd.style.height = (c.min ? 3 : vh) + 'px'; tv.classList.toggle('min', c.min); tv.style.width = lw + 'px';
  tv.style.left = Math.round(mx) + 'px'; tv.style.top = Math.round(my) + 'px'; tvBotoes(c);
}
function tvBotoes(c) {
  const t = tv.querySelector('.tam'), m = tv.querySelector('.mi'), k = c.t + c.min; if (tv.dataset.k === k) return; tv.dataset.k = k;
  t.textContent = c.t.toUpperCase(); t.title = 'Tamanho ' + NTAM[c.t] + '. Toque para mudar'; t.setAttribute('aria-label', t.title);
  m.innerHTML = c.min ? sv("<path d='M6 15l6-6 6 6'/>") : sv("<path d='M6 18h12'/>"); m.title = c.min ? 'Mostrar o vídeo' : 'Minimizar (o som continua)'; m.setAttribute('aria-label', m.title);
}
function tvBarra(nome, some) {
  const b = el('div', 'tb'), bt2 = (cl, f) => { const q = el('button', cl); q.type = 'button'; q.onclick = f; b.append(q); return q; }; b.innerHTML = "<svg viewBox='0 0 12 18' aria-hidden='true'><circle cx='3' cy='3' r='1.700'/><circle cx='9' cy='3' r='1.700'/><circle cx='3' cy='9' r='1.700'/><circle cx='9' cy='9' r='1.700'/><circle cx='3' cy='15' r='1.700'/><circle cx='9' cy='15' r='1.700'/></svg>";
  b.append(el('span', null, nome)); b.tabIndex = 0; b.setAttribute('role', 'group'); b.setAttribute('aria-label', nome + '. Arraste ou use as setas para mudar de lugar'); b.title = 'Arraste para mudar de lugar';
  bt2('tam', () => { const o = ['p', 'm', 'g']; tvSalva({ t: o[(o.indexOf(tvCfg().t) + 1) % 3] }); tvPoe(); }); bt2('mi', () => { tvSalva({ min: !tvCfg().min }); tvPoe(); });
  const x = bt2('x', some); x.innerHTML = sv("<path d='M6 6l12 12M18 6L6 18'/>"); x.title = 'Fechar só para mim'; x.setAttribute('aria-label', x.title);
  const guarda = (l, t) => { const a = tvMede(), fx = a.x1 - a.x0 - tv.offsetWidth, fy = a.y1 - a.y0 - tv.offsetHeight; tvSalva({ x: fx > 0 ? Math.max(0, Math.min(1, (l - a.x0) / fx)) : 0, y: fy > 0 ? Math.max(0, Math.min(1, (t - a.y0) / fy)) : 0 }); };
  b.onpointerdown = (e) => { if (e.button || e.target.closest('button')) return; tvLeva = { x: e.clientX - tv.offsetLeft, y: e.clientY - tv.offsetTop, id: e.pointerId }; try { b.setPointerCapture(e.pointerId); } catch (z) {} tv.classList.remove('solta'); tv.classList.add('leva'); };
  b.onpointermove = (e) => { if (!tvLeva || e.pointerId !== tvLeva.id) return; const a = tvMede(); tv.style.left = Math.max(0, Math.min(a.W - tv.offsetWidth, e.clientX - tvLeva.x)) + 'px'; tv.style.top = Math.max(0, Math.min(a.y1 - tv.offsetHeight, e.clientY - tvLeva.y)) + 'px'; };
  const solta = () => { if (!tvLeva) return; tvLeva = null; tv.classList.remove('leva'); tv.classList.add('solta'); guarda(tv.offsetLeft, tv.offsetTop); tvPoe(); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = solta;
  b.onkeydown = (e) => { const d = { ArrowLeft: [-48, 0], ArrowRight: [48, 0], ArrowUp: [0, -48], ArrowDown: [0, 48] }[e.key]; if (!d || e.target !== b) return; e.preventDefault(); e.stopPropagation(); guarda(tv.offsetLeft + d[0], tv.offsetTop + d[1]); tvPoe(); };
  return b;
}
addEventListener('resize', () => setTimeout(tvPoe, 60)); setInterval(() => { if (tv) tvPoe(); }, 800);
const salaTv = (id) => { const q = /@([\d.]+),(\d+)/.exec(id); return q ? S.areaOf(Math.floor(+q[1]), +q[2]) : null; };
TIPOS.tv_F = {
  nome: 'TV da sala', icone: '📺', acao: 'Ligar a TV', sub: 'Cole um link do YouTube: quem estiver na sala assiste junto.', largura: 500, novo: () => ({ v: '', t: 0, por: '' }),
  ronda(me) {
    const z = S.areaOf(me.x, me.y); let m = null; if (z) (S.map().cena.extra || []).forEach((o) => { if (o.k !== 'tv_F') return; const id = 'tv_F@' + o.x + ',' + o.y; if (salaTv(id) !== z) return; const q = J.mesa(id); if (q && /^[A-Za-z0-9_-]{11}$/.test(q.st.v || '')) m = q; });
    const k = m ? m.id + m.st.v + m.st.t : ''; if (k === tvDe) return; tvDe = k; if (tv) { tv.remove(); tv = null; } if (!m || tvFora === k) return;
    tvLeva = null; tv = el('div', 'solta'); tv.id = 'usTv'; const vd = el('div', 'vd'), f = document.createElement('iframe'), s = Math.max(0, Math.min(86400, Math.floor((Date.now() - Number(m.st.t || 0)) / 1000)));
    const topo = tvBarra('TV' + (m.st.por ? ', por ' + String(m.st.por).slice(0, 18) : ''), () => { tvFora = k; tvLeva = null; tv.remove(); tv = null; S.toast('Para ver de novo, abra a TV da sala.', 4000); });
    f.src = 'https://www.youtube-nocookie.com/embed/' + m.st.v + '?autoplay=1&playsinline=1&rel=0' + (s > 4 ? '&start=' + s : ''); f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.title = 'TV da sala';
    vd.append(f); tv.append(topo, vd); $('#game').append(tv); tvPoe();
  },
  monta(corpo, m) {
    const i = el('input'), l = el('div', 'us-lk'), ac = el('div', 'jg-acoes'), nota = el('p', 'us-nota'); i.placeholder = 'Link do YouTube'; i.setAttribute('aria-label', 'Link do YouTube'); i.maxLength = 200;
    const poe = () => { const v = ytId(i.value); if (!v) { S.toast('Este link não é de um vídeo do YouTube. Abra o vídeo, toque em Compartilhar e copie o link.', 5500); return; } tvFora = ''; m.st = { v, t: Date.now(), por: S.me().name }; publica(m); J.fechar(); S.toast('📺 Vídeo na TV. Se não começar sozinho, toque no ▶ dele.', 5000); };
    i.addEventListener('keydown', (e) => { if (e.key === 'Enter') poe(); }); l.append(i, bt('Colocar na TV', 'ouro', poe)); corpo.append(l, nota, ac);
    const pinta = () => { ac.textContent = ''; nota.textContent = m.st.v ? 'Ligada por ' + (m.st.por || 'alguém') + '. Quem entra na sala pega o vídeo no ponto em que ele está.' : 'A TV está desligada.'; if (m.st.v) { ac.append(bt('Mostrar de novo para mim', '', () => { tvFora = ''; tvDe = ''; J.fechar(); }), bt('Desligar a TV', 'verm', () => { m.st = { v: '', t: 0, por: '' }; publica(m); })); } };
    pinta(); return { pinta };
  }
};
TIPOS.jukebox2 = Object.assign({}, TIPOS.juke, { nome: 'Música da sala', ronda: null });

// ---------- clicar no objeto: vai até ele e abre ----------
let indo = null;
const perto = (p) => { const me = S.me(); return Math.hypot(p.x - (me.rx + 0.5), p.y - (me.ry + 0.5)) < (TIPOS[p.k].raio || 2.4) - 0.15; };
S.on('toque', (t) => {
  indo = null; if (J.aberto()) return false; const me = S.me(), m = S.map(); let best = null, bd = 9;
  for (const p of J.pontos()) {
    if (p.k === 'caixa') continue;                                                    // clicar na mesa de trabalho continua sendo sentar nela
    const dx = Math.abs(t.x - p.x), alto = p.ty - 0.95, baixo = p.ty + (p.fh || 1); if (dx > Math.max(0.55, (p.fw || 1) / 2) || t.y < alto || t.y > baixo) continue;
    const d = dx + Math.abs(t.y - p.y) * 0.3; if (d < bd) { bd = d; best = p; }
  }
  if (!best) return false; if (perto(best)) { J.abrir(best); return true; }
  const R = TIPOS[best.k].raio || 2.4, z = S.areaOf(best.tx, best.ty) || S.areaOf(best.tx, best.ty + 1); let alvo = null, ad = 99;
  for (let y = Math.floor(best.y - R); y <= best.y + R; y++) for (let x = Math.floor(best.x - R); x <= best.x + R; x++) {
    const g = (m.g[y] || [])[x]; if (g !== 0 && g !== 7) continue; const h = Math.hypot(best.x - x - 0.5, best.y - y - 0.5); if (h > R - 0.4) continue;
    if (best.k !== 'agenda' && z && S.areaOf(x, y) !== z) continue; const d = h + Math.hypot(me.x - x, me.y - y) * 0.15; if (d < ad) { ad = d; alvo = [x, y]; }
  }
  if (!alvo) return false; S.goTo(alvo[0], alvo[1]); S.closePops(); indo = { p: best, ate: Date.now() + 25000 }; return true;
});
setInterval(() => { if (!indo) return; const me = S.me(); if (!me || J.aberto() || Date.now() > indo.ate) { indo = null; return; } if (!me.path || !me.path.length) { const p = indo.p; indo = null; if (perto(p)) J.abrir(p); } }, 150);
addEventListener('keydown', (e) => { if (/^(Arrow|Key[WASD])/.test(e.code)) indo = null; }, true);
})();

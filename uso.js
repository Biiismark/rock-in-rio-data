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
#usTv .amp,#usTv .nt[hidden]{display:none}#usTv.natv{z-index:2;border:0;border-radius:3px;box-shadow:none;background:#000;overflow:visible;transition:none}#usTv.natv>.tb{display:none}#usTv.natv .vd{width:100%;height:100%;border-radius:3px}#usTv.natv iframe{transform-origin:0 0}#usTv.natv .amp{display:grid;position:absolute;right:0;top:calc(100% + 3px);width:28px;height:28px;background:rgba(15,17,26,.88)}
.us-ac{display:flex;flex-wrap:wrap;gap:8px}.us-ac:empty{display:none}.us-ac button:disabled{opacity:.4;cursor:default}.us-fila:empty{display:none}.us-it{display:flex;align-items:center;gap:10px;padding:7px 9px;border-radius:12px;background:rgba(255,255,255,.05)}.us-it>div{flex:1;min-width:0}.us-it button{flex:none;width:34px;height:34px;border:0;border-radius:9px;background:rgba(255,255,255,.08);color:#cfd3e4;cursor:pointer}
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
let tv = null;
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
  if (!tv || tvLeva || tv.classList.contains('natv')) return; const c = tvCfg(), a = tvMede(), cel = a.W < 761 || a.H < 501, util = a.x1 - a.x0, L = cel ? { p: 200, m: 280, g: 900 } : { p: 260, m: 380, g: 640 };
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
// ---------- YouTube em grupo: TVs, telões e a cabine do DJ ----------
// Quem está na mesma área ouve e vê a mesma coisa no mesmo segundo: o estado guarda a fila e a hora (do servidor) em que o vídeo
// começou, e cada aparelho se acerta por ela. O vídeo aparece na própria tela da TV do mapa; dá para abrir maior numa janela.
const TELAS = { tv_F: [0.155, 0.055, 0.69, 0.44], tv_rodinhas_F: [0.059, 0.055, 0.888, 0.398], tv_rack2_F: [0.115, 0.057, 0.774, 0.435], telao_tripe_F: [0.074, 0.12, 0.852, 0.5], jogo_videogame_F: [0.139, 0.023, 0.722, 0.507] };
const COSTAS = ['tv_rodinhas_B', 'tv_rodinhas_L', 'tv_rodinhas_R', 'tv_rack2_B', 'tv_rack2_L', 'tv_rack2_R', 'telao_tripe_B', 'telao_tripe_L', 'telao_tripe_R'];
const ehFonte = (k) => k === 'n_dj' || !!TELAS[k] || COSTAS.includes(k), VID = /^[A-Za-z0-9_-]{11}$/, FILA = 40;
const vazio = () => ({ l: [], t: 0, p: null, r: 1, sp: '', por: '' });
const lista = (m) => (m && m.st && Array.isArray(m.st.l) ? m.st.l : []).filter((q) => q && VID.test(q.v) && typeof q.i === 'string');
const areaDe = (p) => S.areaOf(p.tx, p.ty) || S.areaOf(p.tx, p.ty + 1);
const perto7 = (p, q) => Math.hypot(p.x - (q.rx == null ? q.x : q.rx) - 0.5, p.y - (q.ry == null ? q.y : q.ry) - 0.5) < 8;
const ouve = (p, q) => { const z = areaDe(p), mz = S.areaOf(q.x, q.y); return z ? z === mz : !S.zoneOf(q.x, q.y) && perto7(p, q); };
const fontes = () => J.pontos().filter((p) => ehFonte(p.k));
const daCabine = (p) => { if (p.k === 'n_dj') return p; const z = areaDe(p); return (z && fontes().find((q) => q.k === 'n_dj' && areaDe(q) === z)) || p; };      // telão na área do DJ mostra o que o DJ toca
// relógio: a hora de cada computador pode estar errada; todos usam a do servidor
let dif = 0, difOk = 0; const agora = () => Date.now() + dif;
async function acertaHora() {
  const C = window.SALINHA_CONFIG || {}; if (!C.supabaseUrl || !S.online) return; let melhor = 1e9;
  for (let i = 0; i < 4; i++) { const a = Date.now(); try { const r = await fetch(C.supabaseUrl + '/rest/v1/rpc/salinha_hora', { method: 'POST', headers: { apikey: C.supabaseKey, authorization: 'Bearer ' + C.supabaseKey, 'content-type': 'application/json' }, body: '{}' }), v = Number(await r.json()), b = Date.now(); if (r.ok && v > 1.6e12 && b - a < melhor) { melhor = b - a; dif = Math.round(v - (a + b) / 2); difOk = b; } } catch (e) {} }
}
S.on('enter', () => setTimeout(acertaHora, 1500));
// nome do vídeo
const tit = new Map(); async function buscaTit(v) { if (tit.has(v)) return; tit.set(v, ''); try { const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + v)); if (r.ok) { const j = await r.json(); if (j && j.title) { tit.set(v, String(j.title).slice(0, 90)); repinta(); } } } catch (e) {} }
const nomeV = (q) => tit.get(q.v) || (q.n ? String(q.n).slice(0, 90) : 'Vídeo de ' + (String(q.por || '').slice(0, 18) || 'alguém'));
let painel = null; const repinta = () => { if (painel) painel(); };
// peça do YouTube que deixa controlar o tocador
let apiP = null; const api = () => apiP || (apiP = new Promise((ok, no) => { if (window.YT && window.YT.Player) return ok(window.YT); const ant = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { if (ant) ant(); ok(window.YT); }; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { apiP = null; no(new Error('youtube')); }; document.head.append(s); }));
let vol = Math.max(0, Math.min(100, Number(S.store.get('tvVol', 40)))), at = null, fora = '', janela = !!S.store.get('tvJanela', 0), alvoTela = null, camAt = null;
const poeVol = (v) => { vol = Math.max(0, Math.min(100, Math.round(v))); S.store.set('tvVol', vol); if (at && at.pl && at.ok) { try { at.pl.setVolume(vol); if (vol) at.pl.unMute(); else at.pl.mute(); } catch (e) {} } };
function some() { if (at) { at.fim = 1; clearInterval(at.tm); try { if (at.pl && at.pl.destroy) at.pl.destroy(); } catch (e) {} at = null; } if (tv) { tv.remove(); tv = null; } tvLeva = null; alvoTela = null; }
const muda = (m, st) => { m.st = Object.assign(vazio(), m.st, st); publica(m); repinta(); if (TIPOS.n_dj.ronda && S.me()) TIPOS.n_dj.ronda(S.me()); };
function proxima(m, id, tira) {      // a de agora acabou (ou foi pulada): sobe a seguinte; repetindo, ela volta para o fim
  const l = lista(m); if (!l.length || (id && l[0].i !== id)) return; const a = l.shift(); if (m.st.r && !tira) l.push(Object.assign({}, a, { i: novoId() })); muda(m, { l, t: agora(), p: null });
}
function acabou(quem, tira) {      // um só troca por todos (o de menor número); se ele sumir, outro troca logo depois
  const id = quem.id, m = quem.m; if (quem.trocando === id) return; quem.trocando = id; const eu = S.me().id, meu = [...S.peers.values()].filter((p) => p.known && !p.ghost && ouve(quem.p, p)).every((p) => String(p.id) > String(eu));
  setTimeout(() => { if (at === quem && quem.id === id && quem.trocando === id) { quem.trocando = ''; proxima(m, id, tira); } }, meu ? 250 : 3000 + Math.random() * 2500);
}
function acerta(a) {      // confere se este aparelho está no mesmo ponto dos outros
  if (at !== a || !a.ok) return; const st = a.m.st; let e, c, d, ao = false; try { e = a.pl.getPlayerState(); c = a.pl.getCurrentTime() || 0; d = a.pl.getDuration() || 0; const q = a.pl.getVideoData && a.pl.getVideoData(); ao = !!(q && q.isLive); if (q && q.title && q.video_id === a.v && tit.get(a.v) !== q.title) { tit.set(a.v, String(q.title).slice(0, 90)); repinta(); } } catch (x) { return; }
  if (st.p != null) { a.eu = Date.now(); if (e === 1 || e === 3) a.pl.pauseVideo(); if (Math.abs(c - st.p) > 1.5) a.pl.seekTo(st.p, true); return; }
  const alvo = (agora() - st.t) / 1000; if (!ao && d > 1 && alvo > d + 1) return acabou(a); if (a.so) return;
  if (e === 2 || e === 5 || e === -1) { a.eu = Date.now(); a.pl.playVideo(); a.tenta = (a.tenta || 0) + 1; if (a.tenta === 3) S.toast('Toque no vídeo para ouvir: o navegador segurou o som.', 6000); }
  if (e !== 1 || ao) return; a.tenta = 0; const f = c - alvo; if (Math.abs(f) > 0.6 && Date.now() - (a.pulo || 0) > 5000) { a.adianta = Math.max(0, Math.min(2.5, (a.adianta || 0) - (a.pulo && Math.abs(f) < 4 ? f : 0))); a.pulo = Date.now(); a.pl.seekTo(Math.max(0, alvo + a.adianta), true); }
}
function toca(p, m) {
  some(); const q = lista(m)[0], a = at = { p, m, id: q.i, v: q.v, t: m.st.t }, s = Math.max(0, Math.floor(m.st.p != null ? m.st.p : (agora() - m.st.t) / 1000));
  tv = el('div', 'solta'); tv.id = 'usTv'; const vd = el('div', 'vd'), f = document.createElement('iframe'), amp = el('button', 'amp'); amp.type = 'button'; amp.title = 'Abrir maior'; amp.setAttribute('aria-label', 'Abrir maior'); amp.innerHTML = sv("<path d='M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7'/>"); amp.onclick = () => { janela = true; S.store.set('tvJanela', 1); lugar(true); };
  const topo = tvBarra(nomeV(q), () => { fora = m.id; some(); S.toast('Parou só para você. Para voltar, abra a TV ou a cabine do DJ.', 4500); }), nt = el('button', 'nt'); nt.type = 'button'; nt.title = 'Ver na TV do mapa'; nt.setAttribute('aria-label', nt.title); nt.innerHTML = sv("<rect x='3' y='5' width='18' height='12' rx='2'/><path d='M9 21h6M12 17v4'/>"); nt.onclick = () => { janela = false; S.store.set('tvJanela', 0); lugar(true); }; topo.insertBefore(nt, topo.querySelector('.tam'));
  f.src = 'https://www.youtube-nocookie.com/embed/' + q.v + '?enablejsapi=1&origin=' + encodeURIComponent(location.origin) + '&autoplay=' + (m.st.p != null ? 0 : 1) + '&playsinline=1&rel=0&start=' + s; f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.title = 'Vídeo do YouTube';
  vd.append(f); tv.append(topo, vd, amp); $('#game').append(tv); lugar(true); buscaTit(q.v);
  api().then((Y) => { if (at !== a) return; a.pl = new Y.Player(f, { host: 'https://www.youtube-nocookie.com', events: {
    onReady: () => { if (at !== a) return; a.ok = 1; poeVol(vol); acerta(a); },
    onStateChange: (e) => { if (at !== a) return; if (e.data === 0) return acabou(a); if (e.data === 1) { a.so = 0; setTimeout(() => acerta(a), 400); } if (e.data === 2 && a.m.st.p == null && Date.now() - (a.eu || 0) > 1500) setTimeout(() => { try { if (at === a && a.pl.getPlayerState() === 2) a.so = 1; } catch (x) {} }, 500); },
    onError: (e) => { if (at !== a || ![2, 5, 100, 101, 150].includes(e.data)) return; S.toast('O dono desse vídeo não deixa tocar fora do YouTube. Pulando.', 4500); acabou(a, true); }
  } }); }).catch(() => {});
  a.tm = setInterval(() => acerta(a), 1500);
}
// onde o vídeo aparece: na tela da TV do mapa (se ela está à vista) ou na janelinha
function telaDe(p) { const c = window.SALINHA_CENA && window.SALINHA_CENA.edicao; if (!c || !c.onde || !S.map().cena) return null; const z = areaDe(p), l = (S.map().cena.extra || []).filter((o) => TELAS[o.k]).map((o) => ({ o, x: o.x, y: o.y, id: o.k + '@' + o.x + ',' + o.y })); let b = l.find((q) => q.id === p.id);
  if (!b && p.k === 'n_dj') b = l.filter((q) => S.areaOf(Math.floor(q.x), q.y) === z).sort((q, w) => Math.hypot(q.x - p.x, q.y - p.y) - Math.hypot(w.x - p.x, w.y - p.y))[0] || l.filter((q) => !S.zoneOf(Math.floor(q.x), q.y) && Math.hypot(q.x - p.x, q.y - p.y) < 16).sort((q, w) => Math.hypot(q.x - p.x, q.y - p.y) - Math.hypot(w.x - p.x, w.y - p.y))[0];
  if (!b) return null; const r = c.onde(b.o), t = TELAS[b.o.k]; return r && { l: r.l + t[0] * r.w, t: r.t + t[1] * r.h, w: t[2] * r.w, h: t[3] * r.h }; }
function lugar(forca) {
  if (!tv || !at) return; alvoTela = janela ? null : telaDe(at.p); const c = camAt; let na = false;
  if (alvoTela && c) { const w = alvoTela.w * c.S / c.k, h = alvoTela.h * c.S / c.k, l = (c.ox + alvoTela.l * c.S) / c.k, t = (c.oy + alvoTela.t * c.S) / c.k, vw = Math.min(l + w, innerWidth) - Math.max(l, 0), vh = Math.min(t + h, innerHeight - 70) - Math.max(t, 0), v = Math.max(0, vw) * Math.max(0, vh) / (w * h); na = w > 64 && v > (tv.classList.contains('natv') ? 0.35 : 0.8); }
  if (na !== tv.classList.contains('natv') || forca) { tv.classList.toggle('natv', na); const f = tv.querySelector('iframe'), vd = tv.querySelector('.vd'); if (na) { tv.classList.remove('min'); const W = 480; f.style.width = W + 'px'; f.style.height = Math.round(W * alvoTela.h / alvoTela.w) + 'px'; vd.style.height = '100%'; tv.style.left = tv.style.top = '0'; } else { f.style.transform = tv.style.transform = tv.style.height = f.style.width = ''; tv.dataset.k = ''; const nt = tv.querySelector('.nt'); nt.hidden = !telaDe(at.p); tvPoe(); } gruda(); }
}
function gruda() {
  if (!tv || !camAt || !alvoTela || !tv.classList.contains('natv')) return; const c = camAt, k = c.S / c.k, w = alvoTela.w * k, h = alvoTela.h * k;
  tv.style.transform = 'translate(' + ((c.ox + alvoTela.l * c.S) / c.k).toFixed(1) + 'px,' + ((c.oy + alvoTela.t * c.S) / c.k).toFixed(1) + 'px)'; const lw = w.toFixed(1) + 'px', lh = h.toFixed(1) + 'px'; if (tv.style.width !== lw || tv.style.height !== lh) { tv.style.width = lw; tv.style.height = lh; tv.querySelector('iframe').style.transform = 'scale(' + (w / 480).toFixed(4) + ')'; }
}
S.naCamera = (ox, oy, s, k) => { camAt = { ox, oy, S: s, k }; gruda(); }; setInterval(() => { if (tv) lugar(); }, 300);
S.on('enter', some);
function rondaTv(me) {
  const g = $('#game'); if (!g || g.hidden) { if (tv) some(); return; }
  let p = null, m = null; for (const q of fontes()) { const d = daCabine(q); if (d !== q || !ouve(q, me)) continue; const n = J.mesa(q.id); if (n && lista(n).length && !n.st.sp && (!p || Math.hypot(q.x - me.rx, q.y - me.ry) < Math.hypot(p.x - me.rx, p.y - me.ry))) { p = q; m = n; } }
  if (fora && !(fontes().some((q) => q.id === fora && ouve(q, me)))) fora = '';
  if (!m || fora === m.id) { if (tv) some(); return; }
  if (!difOk && S.online && !rondaTv.h) { rondaTv.h = 1; acertaHora(); }
  if (at && at.m === m && at.id === lista(m)[0].i) { if (at.t !== m.st.t || at.pp !== m.st.p) { at.t = m.st.t; at.pp = m.st.p; at.pulo = 0; at.so = 0; acerta(at); } return; } toca(p, m); at.pp = m.st.p;
}
const souChefe = () => (S.dono && S.dono()) || (S.ehAdm && S.ehAdm(S.me()));
function montaTv(corpo, m0) {
  const p0 = J.pontos().find((q) => q.id === m0.id), p = p0 ? daCabine(p0) : null, m = p ? J.mesa(p.id) : m0, dj = m.k === 'n_dj'; if (fora === m.id) fora = '';
  const ag = el('div', 'rd-toca'), abas = el('div', 'rd-abas'), yt = el('div', 'rd-pag'), sp = el('div', 'rd-pag'), i = el('input', 'rd-busca'), l = el('div', 'rd-linha'), fila = el('div', 'rd-lista us-fila'), ac = el('div', 'us-ac'), vl = el('label', 'rd-vol', 'Volume'), rg = el('input'), nota = el('p', 'rd-nota');
  i.placeholder = 'Cole o link do YouTube'; i.setAttribute('aria-label', 'Link do YouTube'); i.maxLength = 1500; i.autocomplete = 'off';
  const pega = () => { const v = [...new Set(i.value.split(/[\s,]+/).map(ytId).filter(Boolean))]; if (!v.length) { S.toast('Este link não é de um vídeo do YouTube. Abra o vídeo, toque em Compartilhar e copie o link.', 5500); return null; } i.value = ''; return v.map((x) => ({ i: novoId() + Math.random().toString(36).slice(2, 5), v: x, por: S.me().name })); };
  const poe = () => { const n = pega(); if (!n) return; fora = ''; const a = lista(m), novo = a.concat(n).slice(0, FILA); if (a.length + n.length > FILA) S.toast('A fila tem lugar para ' + FILA + ' vídeos.', 4000); muda(m, a.length ? { l: novo, sp: '' } : { l: novo, t: agora() + 600, p: null, sp: '' }); S.toast(a.length ? 'Entrou na fila.' : 'Tocando para todo mundo daqui.', 3500); };
  i.addEventListener('keydown', (e) => { if (e.key === 'Enter') poe(); }); const add = bt('Tocar', 'ouro', poe); l.append(i, add); yt.append(l, fila, nota);
  nota.textContent = 'Quem está nesta área ouve a mesma parte ao mesmo tempo. Quem sai para de ouvir, e quem chega pega do ponto em que está. Dá para colar vários links de uma vez.';
  rg.type = 'range'; rg.min = 0; rg.max = 100; rg.value = vol; rg.oninput = () => { poeVol(+rg.value); vl.firstChild.textContent = 'Volume só para você · ' + vol + '%'; }; vl.append(rg); vl.firstChild.textContent = 'Volume só para você · ' + vol + '%';
  corpo.append(ag, ac, vl); if (dj) corpo.append(abas); corpo.append(yt, sp); let aba = dj && m.st.sp ? 'sp' : 'yt';
  if (dj) {
    const b1 = el('button', null, 'YouTube'), b2 = el('button', null, 'Spotify'), vai = (a) => { aba = a; b1.classList.toggle('on', a === 'yt'); b2.classList.toggle('on', a === 'sp'); yt.hidden = a !== 'yt'; sp.hidden = a !== 'sp'; }; b1.type = b2.type = 'button'; b1.onclick = () => vai('yt'); b2.onclick = () => vai('sp'); abas.append(b1, b2);
    const si = el('input', 'rd-busca'), sl = el('div', 'rd-linha'), sg = el('div', 'rd-lista'), poeSp = (v) => { J.spDeNovo(); muda(m, { l: [], p: null, sp: v, por: S.me().name }); J.fechar(); S.toast('O tocador do Spotify apareceu no canto da tela: aperte ▶ nele.', 6000); }; si.placeholder = 'Cole o link do Spotify'; si.maxLength = 200; si.autocomplete = 'off';
    const vaiSp = () => { const v = J.linkSpotify(si.value); if (!v) { S.toast('Cole um link do Spotify: abra a música ou playlist, toque em Compartilhar e em Copiar link.', 6000); return; } poeSp(v); }; si.addEventListener('keydown', (e) => { if (e.key === 'Enter') vaiSp(); }); sl.append(si, bt('Colocar', 'ouro', vaiSp));
    J.SUGESTOES.forEach(([n, v]) => { const b = el('button'), t = el('div'); b.type = 'button'; t.append(el('b', null, n), el('span', null, 'Playlist do Spotify')); b.append(el('i', null, '▶'), t); b.onclick = () => poeSp(v); sg.append(b); });
    sp.append(sl, el('p', 'rd-nota', 'A mesma playlist aparece para todo mundo daqui, mas cada pessoa aperta ▶ na conta dela: o Spotify não deixa outro site tocar no mesmo segundo para todos. Para isso, use o YouTube.'), sg); vai(aba);
  } else sp.hidden = true;
  const pinta = () => {
    const a = lista(m), q = a[0], st = m.st, z = p && S.areaOf(p.tx, p.ty); ag.textContent = ''; ac.textContent = ''; fila.textContent = ''; ag.className = 'rd-toca' + (q && st.p == null ? '' : ' mudo'); const eq = el('div', 'eq'), t = el('div'), n = el('b', null, q ? nomeV(q) : st.sp ? 'Seleção do Spotify' : 'Nada tocando'); eq.append(el('s'), el('s'), el('s'), el('s')); if (q) n.setAttribute('translate', 'no');
    t.append(n, el('span', null, q ? (st.p != null ? 'Pausado para todos' : 'Tocando para todos daqui') : st.sp ? 'Cada um dá o play no tocador do canto' : 'Cole um link para começar')); ag.append(eq, t); add.textContent = q ? 'Pôr na fila' : 'Tocar'; vl.hidden = !!st.sp;
    const presente = q && [...S.peers.values()].some((x) => x.name === q.por && p && ouve(p, x)), pode = !q || q.por === S.me().name || souChefe() || !presente;
    if (q) { const x = (tx, cl, f) => { const b = bt(tx, cl, f); if (!pode) { b.disabled = true; b.title = 'Quem colocou o vídeo, o dono e os ADMs controlam'; } ac.append(b); };
      x(st.p != null ? 'Continuar' : 'Pausar', '', () => { if (m.st.p != null) muda(m, { t: agora() - m.st.p * 1000, p: null }); else muda(m, { p: Math.max(0, Math.round((agora() - m.st.t) / 100) / 10) }); }); if (a.length > 1) x('Próximo', '', () => proxima(m, a[0].i)); x('Parar', 'verm', () => muda(m, { l: [], p: null }));
      const rp = bt(st.r ? 'Repetindo a fila' : 'Repetir a fila', st.r ? 'ouro' : '', () => muda(m, { r: m.st.r ? 0 : 1 })); rp.setAttribute('aria-pressed', String(!!st.r)); ac.append(rp);
    } else if (st.sp) ac.append(bt('Parar', 'verm', () => muda(m, { sp: '' })));
    a.slice(1).forEach((y, k) => { const d = el('div', 'us-it'), w = el('div'), nn = el('b', null, nomeV(y)); nn.setAttribute('translate', 'no'); w.append(nn, el('span', null, 'por ' + String(y.por || 'alguém').slice(0, 18))); d.append(el('i', null, String(k + 1)), w); if (y.por === S.me().name || souChefe()) { const b = el('button', null, '✕'); b.type = 'button'; b.title = 'Tirar da fila'; b.setAttribute('aria-label', b.title); b.onclick = () => muda(m, { l: lista(m).filter((u) => u.i !== y.i) }); d.append(b); } fila.append(d); }); a.forEach((y) => buscaTit(y.v));
  };
  painel = pinta; pinta(); return { pinta, fecha() { painel = null; } };
}
const BASE_TV = { icone: '📺', largura: 500, novo: vazio, monta: montaTv, chegou(m) { if (!Array.isArray(m.st.l)) m.st = vazio(); repinta(); } };
Object.keys(TELAS).concat(COSTAS).forEach((k) => { const tl = /^telao/.test(k); if (!TIPOS[k]) TIPOS[k] = Object.assign({}, BASE_TV, { nome: tl ? 'Telão' : 'TV', acao: tl ? 'Passar um vídeo' : 'Ligar no YouTube', sub: 'O vídeo aparece na tela para todo mundo que está perto.' }); });
TIPOS.n_dj = Object.assign({}, BASE_TV, { icone: '🎧', nome: 'Cabine do DJ', acao: 'Escolher a música', sub: 'Todo mundo na pista ouve a mesma música ao mesmo tempo.', raio: 3, ronda: rondaTv });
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

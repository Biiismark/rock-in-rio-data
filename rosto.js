// Rosto: a carinha de cada pessoa (foto, ou o rosto do boneco) no minimapa e no mapa grande, a etiqueta de status em cima do
// boneco e o botão de status sempre à vista.
(() => {
const S = window.SALINHA; if (!S || window.SALINHA_ROSTO) return; window.SALINHA_ROSTO = 1;
const { $, el } = S, CFG = window.SALINHA_CONFIG || {}, PREF = (CFG.supabaseUrl || '') + '/storage/v1/object/public/salinha-fotos/';
const STATUS = [['Disponível', '#5fd39c'], ['Focado', '#f2b84b'], ['Em reunião', '#ef5b5b'], ['Volto já', '#9aa0b8']], CHAMEM = '#5aa9e6', PRIV = '#8b7cf6', MUDO = '#e5484d';
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const hora = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const metaDe = (p) => (p === S.me() ? S.meta : (p && p.meta) || {}), stDe = (p) => Math.min(3, Math.max(0, ((metaDe(p).perfil || {}).st) | 0));
const fotoOk = (u) => typeof u === 'string' && u.length < 320 && (/^\/perfil-[a-z]{2,16}\.webp$/.test(u) || (!!CFG.supabaseUrl && u.indexOf(PREF) === 0 && !/["'<>\s\\]/.test(u)));
// estado que vale agora, do mais importante para o menos
function estado(p) {
  const m = metaDe(p); if (p.bot) return ['Demonstração', '#9aa0b8', 0];
  if (m.priv) return ['Em ligação', PRIV, 1];
  if (m.pl && m.pl.f) return ['Não me chamem' + (m.pl.fa ? ' até ' + hora(m.pl.fa) : ''), CHAMEM, 1];
  const s = stDe(p); return [STATUS[s][0], STATUS[s][1], s ? 1 : 0];
}
S.estadoDe = estado;
// (o texto do status saiu de cima do boneco: ali fica só a bolinha colorida; o nome do status está no cartão, na lista e no minimapa)

// ---------- emoji do chat em cima da cabeça ----------
// mensagem só de emoji: aparece grande, saltando, sem balão. Texto com emoji: o balão continua e o emoji sobe em cima dele.
const EMO = /\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?)*|\p{Regional_Indicator}{2}/gu;
S.emojiGrande = (c, p, sx, sy, dpr, now) => {
  const b = p.bubble; if (b.emo === undefined) { const l = String(b.text).match(EMO) || []; b.emo = l.slice(0, 3); b.so = !!l.length && !String(b.text).replace(EMO, '').trim(); b.t0 = now; }
  if (!b.emo.length) return false; const e = now - b.t0, q = Math.min(1, e / 300), pula = calmo ? 1 : q < 1 ? 1 + 2.7 * Math.pow(q - 1, 3) + 1.7 * Math.pow(q - 1, 2) : 1, sai = Math.max(0, Math.min(1, (b.until - now) / 300)), T = (b.so ? 38 : 26) * dpr * pula, y = sy - (b.so ? 24 : 44) * dpr - T * 0.42 - (calmo ? 0 : Math.abs(Math.sin(e / 260)) * 5 * dpr);
  const f = c.font, g = c.globalAlpha; c.globalAlpha = g * sai; c.fillStyle = '#fff'; c.font = Math.max(1, Math.round(T)) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",system-ui,sans-serif'; c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 6 * dpr; b.emo.forEach((x, i) => c.fillText(x, sx + (i - (b.emo.length - 1) / 2) * T * 1.12, y)); c.shadowBlur = 0; c.shadowColor = 'transparent'; c.font = f; c.globalAlpha = g; return b.so;
};

// ---------- carinhas ----------
const fotos = new Map(), rostos = new Map(), LADO = 72;
function foto(u) {
  let f = fotos.get(u); if (f) return f.ok ? f.i : null; f = { i: new Image(), ok: false }; fotos.set(u, f); if (fotos.size > 160) fotos.delete(fotos.keys().next().value);
  f.i.crossOrigin = 'anonymous'; f.i.onload = () => { f.ok = true; }; f.i.src = u; return null;
}
// sem foto: o rosto do próprio boneco, achado pelo desenho (primeira linha pintada = topo da cabeça)
function bonecoRosto(p) {
  const k = JSON.stringify(p.look || {}), g = rostos.get(k), t = Date.now(); if (g && (g.fim || t - g.t < 1500)) return g.c;
  const a = el('canvas'); a.width = 96; a.height = 168; const c = a.getContext('2d', { willReadFrequently: true }); c.setTransform(80, 0, 0, 80, 48, 156);
  try { window.SALINHA_AVATAR.draw(c, 0, 0, p.look, 'down', 0, false); } catch (e) {} c.setTransform(1, 0, 0, 1, 0, 0);
  let y0 = -1, d = null; try { d = c.getImageData(0, 0, 96, 168).data; } catch (e) {}
  if (d) for (let y = 0; y < 168 && y0 < 0; y++) { let n = 0; for (let x = 0; x < 96; x++) if (d[(y * 96 + x) * 4 + 3] > 120) n++; if (n > 5) y0 = y; }
  const o = el('canvas'); o.width = o.height = LADO; const q = o.getContext('2d'), L = 66; if (y0 >= 0) q.drawImage(a, 48 - L / 2, Math.max(0, y0 - 4), L, L, 0, 0, LADO, LADO);
  rostos.set(k, { c: o, t, fim: y0 >= 0 && (!g || g.n > 3), n: ((g && g.n) || 0) + 1 }); if (rostos.size > 120) rostos.delete(rostos.keys().next().value); return o;
}
// desenha a carinha redonda, com o anel na cor do status
function carinha(c, p, x, y, r, anel, lw) {
  const m = metaDe(p), f = fotoOk(m.foto) ? foto(m.foto) : null; c.save();
  c.fillStyle = '#10131f'; c.beginPath(); c.arc(x, y, r + lw * 1.7, 0, 7); c.fill(); c.fillStyle = anel; c.beginPath(); c.arc(x, y, r + lw, 0, 7); c.fill();
  c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.fillStyle = '#39415f'; c.fillRect(x - r, y - r, r * 2, r * 2);
  if (f) { const l = Math.min(f.naturalWidth, f.naturalHeight); c.drawImage(f, (f.naturalWidth - l) / 2, (f.naturalHeight - l) / 2, l, l, x - r, y - r, r * 2, r * 2); } else c.drawImage(bonecoRosto(p), x - r, y - r, r * 2, r * 2);
  c.restore();
}
S.carinha = carinha;

// ---------- minimapa ----------
let rato = null, marcas = [];
// quem está colado vira um grupo com o número; você fica sempre separado, por cima e em amarelo
function grupos(lista, me, r) {
  const g = []; lista.forEach((p) => { if (p.p === me) return; const q = g.find((o) => Math.hypot(o.x - p.x, o.y - p.y) < r * 1.5); if (q) { q.l.push(p.p); } else g.push({ x: p.x, y: p.y, l: [p.p] }); }); return g;
}
function nome(c, t, x, y, mm, dpr) {
  c.font = '800 ' + Math.round(11.5 * dpr) + 'px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(t).width + 14 * dpr, h = 20 * dpr;
  const cx = Math.max(6 * dpr + w / 2, Math.min(c.canvas.width - 6 * dpr - w / 2, x)), cy = y; c.fillStyle = 'rgba(15,17,26,.95)'; c.beginPath(); if (c.roundRect) c.roundRect(cx - w / 2, cy - h / 2, w, h, 6 * dpr); else c.rect(cx - w / 2, cy - h / 2, w, h); c.fill(); c.fillStyle = '#fff'; c.fillText(t, cx, cy + 0.5 * dpr);
}
S.miniMapa = (c, mm, lista, me, map, dpr, now) => {
  const r = (mm.w / dpr < 140 ? 6.5 : mm.w / dpr > 300 ? 11 : 8.5) * dpr, lw = 1.8 * dpr, pr = r + 2 * dpr, pos = lista.filter((p) => p && !p.ghost || p === me).map((p) => ({ p, x: Math.max(mm.x + pr, Math.min(mm.x + mm.w - pr, mm.x + (p.rx + 0.5) / map.w * mm.w)), y: Math.max(mm.y + pr, Math.min(mm.y + mm.h - pr, mm.y + p.ry / map.h * mm.h)) }));
  botoes(mm, dpr);
  c.save(); const gs = grupos(pos, me, r), eu = pos.find((q) => q.p === me); marcas = [];
  // grupo escondido atrás de você: sai para o lado
  if (eu) gs.forEach((g) => { const d = Math.hypot(g.x - eu.x, g.y - eu.y), q = r * 2.1; if (d < q) { const a = d > 1 ? Math.atan2(g.y - eu.y, g.x - eu.x) : 0; g.x = eu.x + Math.cos(a) * q; g.y = eu.y + Math.sin(a) * q; if (g.x > mm.x + mm.w - pr) g.x = eu.x - q; if (g.x < mm.x + pr) g.x = eu.x + q; if (g.y > mm.y + mm.h - pr) g.y = eu.y - q; if (g.y < mm.y + pr) g.y = eu.y + q; } });
  gs.forEach((g) => {
    carinha(c, g.l[0], g.x, g.y, r, estado(g.l[0])[1], lw); marcas.push({ x: g.x, y: g.y, r: r + 4 * dpr, t: g.l.length > 3 ? g.l.slice(0, 2).map((p) => p.name).join(', ') + ' e mais ' + (g.l.length - 2) : g.l.map((p) => p.name).join(', ') });
    if (g.l.length > 1) { const bx = g.x + r * 0.95, by = g.y - r * 0.8, br = 5.6 * dpr; c.fillStyle = '#10131f'; c.beginPath(); c.arc(bx, by, br + dpr, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(bx, by, br, 0, 7); c.fill(); c.fillStyle = '#14161f'; c.font = '900 ' + Math.round(8.5 * dpr) + 'px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(g.l.length > 9 ? '9+' : g.l.length, bx, by + 0.4 * dpr); }
  });
  if (eu) { if (!calmo) { const k = (now % 1800) / 1800; c.strokeStyle = 'rgba(255,208,102,' + (0.75 * (1 - k)).toFixed(3) + ')'; c.lineWidth = 2 * dpr; c.beginPath(); c.arc(eu.x, eu.y, r + 3 * dpr + k * 8 * dpr, 0, 7); c.stroke(); } carinha(c, me, eu.x, eu.y, r, '#ffc83d', lw * 1.25); marcas.push({ x: eu.x, y: eu.y, r: r + 4 * dpr, t: 'Você' }); }
  const x = rato && rato.x * dpr, y = rato && rato.y * dpr; if (rato && x >= mm.x - pr && x <= mm.x + mm.w + pr && y >= mm.y - pr && y <= mm.y + mm.h + pr) { const m = marcas.map((q) => [Math.hypot(q.x - x, q.y - y), q]).filter(([d, q]) => d < q.r + 3 * dpr).sort((a, b) => a[0] - b[0])[0]; if (m) nome(c, m[1].t, m[1].x, m[1].y + r + 15 * dpr, mm, dpr); }
  c.restore();
};
// três tamanhos: um toque no pequeno aumenta; no aumentado, o toque leva você até o lugar. Os botões − e + trocam quando quiser.
const TAM = [[180, 112], [320, 210], [480, 330]]; let nivel = Math.max(0, Math.min(2, (S.store && S.store.get('miniTam', 0)) | 0)), nitido = null;
const mudaTam = (n) => { nivel = Math.max(0, Math.min(2, n)); if (S.store) S.store.set('miniTam', nivel); };
S.miniLarg = (cel, map) => { const alt = innerHeight * (cel ? 0.42 : 0.56), l = TAM[nivel][cel ? 1 : 0]; return Math.round(Math.max(cel ? 112 : 180, Math.min(l, innerWidth - (cel ? 24 : 90), nivel ? alt * map.w / map.h : l))); };
S.miniImg = (map, w) => {      // aumentado: o desenho é refeito mais fino, uma vez por mapa
  if (!nivel || w <= map.thumb.width * 1.15) return null; if (nitido && nitido.m === map) return nitido.cv; if (!nitido || nitido.m !== map) { nitido = { m: map, cv: null }; setTimeout(() => { try { nitido.cv = S.renderMap(map, Math.min(20, Math.ceil(480 * Math.min(2, devicePixelRatio || 1) / map.w))); } catch (e) {} }, 60); } return null;
};
S.miniPos = (mm, dpr, cel) => {      // aumentado: sai de cima dos botões da direita e das câmeras
  if (!nivel) return; if (cel) { mm.y -= 214 * dpr; return; } mm.x -= 60 * dpr;
  document.querySelectorAll('#tiles .tile').forEach((t) => { const r = t.getBoundingClientRect(), a = mm.x / dpr - 8, y = mm.y / dpr; if (r.width && r.right > a && r.left < a + mm.w / dpr + 16 && r.bottom + 10 > y && r.top < innerHeight * 0.4 && r.bottom < innerHeight * 0.45) mm.y = (r.bottom + 10) * dpr; });
};
S.miniToque = () => { if (nivel) return false; mudaTam(1); return true; };
let bts = null;
function botoes(mm, dpr) {
  const G = $('#game'); if (!G) return;
  if (!bts) { bts = el('div'); bts.id = 'mmBt'; [['Diminuir o minimapa', 'M5 12h14', -1], ['Aumentar o minimapa', 'M12 5v14M5 12h14', 1]].forEach(([t, d, q]) => { const b = el('button'); b.type = 'button'; b.title = t; b.setAttribute('aria-label', t); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; b.onclick = (e) => { e.stopPropagation(); mudaTam(nivel + q); b.blur(); }; bts.append(b); }); G.append(bts); }
  const k = [mm.x / dpr, (mm.y + mm.h) / dpr, nivel].map(Math.round).join(); if (bts.dataset.k === k) return; bts.dataset.k = k;
  bts.style.left = Math.round(mm.x / dpr + 5) + 'px'; bts.style.top = Math.round((mm.y + mm.h) / dpr - 33) + 'px'; bts.children[0].disabled = nivel === 0; bts.children[1].disabled = nivel === 2;
}
addEventListener('pointermove', (e) => { const cv = $('#cv'); if (e.pointerType === 'touch' || !cv || e.target !== cv) { rato = null; return; } const b = cv.getBoundingClientRect(); rato = { x: e.clientX - b.left, y: e.clientY - b.top }; }, { passive: true });

// ---------- botão de status ----------
const css = el('style'); css.textContent = `
#stBt{position:absolute;left:12px;bottom:66px;z-index:10;display:flex;align-items:center;gap:9px;min-height:40px;padding:0 13px 0 12px;border:1.5px solid var(--c);border-radius:12px;background:rgba(20,22,31,.92);color:#f3f1ea;font:800 14px Nunito,system-ui,sans-serif;cursor:pointer}
#stBt i{width:12px;height:12px;border-radius:50%;background:var(--c)}#stBt svg{width:13px;height:13px;fill:none;stroke:#aab0c8;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}#stBt:hover{background:#262b40}#stBt:focus-visible,#stMenu button:focus-visible{outline:2px solid #f2b84b;outline-offset:1px}
#stMenu{position:absolute;z-index:27;left:12px;bottom:114px;width:272px;padding:8px;border-radius:14px;background:#171a27;border:1px solid rgba(255,255,255,.13);box-shadow:0 16px 40px rgba(0,0,0,.55);font-family:Nunito,system-ui,sans-serif;color:#f3f1ea}
#stMenu button{border:0;color:inherit;font:800 14.5px Nunito,system-ui,sans-serif;cursor:pointer}#stMenu .op{display:flex;align-items:center;gap:11px;width:100%;min-height:42px;padding:0 11px;border-radius:10px;background:transparent;text-align:left}#stMenu .op:hover{background:rgba(255,255,255,.07)}#stMenu .op.on{background:rgba(255,255,255,.1)}#stMenu .op i{flex:none;width:12px;height:12px;border-radius:50%;background:var(--c)}#stMenu .op.on::after{content:"";margin-left:auto;width:6px;height:11px;border:solid #f2b84b;border-width:0 2.5px 2.5px 0;transform:rotate(45deg) translate(-2px,-2px)}
#stMenu .nc{margin-top:6px;padding:10px 11px 8px;border-top:1px solid rgba(255,255,255,.1)}#stMenu .nc b{display:block;font-size:14px;font-weight:800}#stMenu .nc small{display:block;margin:2px 0 8px;color:#aab0c8;font-size:12.5px;font-weight:700;line-height:1.35}#stMenu .nc div{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}#stMenu .nc button{min-height:36px;border-radius:9px;background:#2b3048;font-size:12.5px;padding:0 4px}#stMenu .nc button:hover{background:#5aa9e6;color:#0d1a26}#stMenu .nc.on div{grid-template-columns:1fr}
#game:has(#pcard:not([hidden])) #stBt{visibility:hidden}
#pcard,#people,#plist,#chat,#msgs,#game .pop,#jogo .jg,#jogo .rd-lista,#gtMenu,#anTela>div{scrollbar-width:thin;scrollbar-color:#4a5170 transparent}
#mmBt{position:absolute;z-index:8;display:flex;gap:4px}#mmBt button{width:28px;height:28px;padding:0;border:0;border-radius:8px;display:grid;place-items:center;background:rgba(15,17,26,.86);color:#fff;cursor:pointer}#mmBt button:hover{background:#39415f}#mmBt button:disabled{display:none}#mmBt svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2.8;stroke-linecap:round}#game:has(.pop:not([hidden])) #mmBt{visibility:hidden}
@media (max-width:760px){#stBt svg{display:none}#zone{left:auto!important;right:10px;transform:none!important;max-width:calc(100vw - 170px);box-sizing:border-box;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#stBt{left:10px;bottom:auto;top:96px;min-height:36px;font-size:13px}#stMenu{left:10px;bottom:auto;top:138px}#game:has(.pop:not([hidden])) #stBt{visibility:hidden}}
@media (pointer:coarse) and (min-width:761px){#stBt{bottom:214px}#stMenu{bottom:262px}}`; document.head.append(css);
const fecha = () => { const m = $('#stMenu'); if (m) m.remove(); };
function menu() {
  if ($('#stMenu')) { fecha(); return; } S.closePops(); const m = el('div'), F = S.foco, on = F && F.on(), s = stDe(S.me()); m.id = 'stMenu'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Meu status');
  STATUS.forEach(([t, c], i) => { const b = el('button', 'op' + (!on && i === s ? ' on' : '')); b.type = 'button'; b.style.setProperty('--c', c); b.append(el('i'), t); b.onclick = () => { if (on) F.desliga(); if (S.mudaStatus) S.mudaStatus(i); fecha(); pinta(); }; m.append(b); });
  if (F) {
    const n = el('div', 'nc' + (on ? ' on' : '')), d = el('div'), ate = on && F.ate(); n.append(el('b', null, on ? 'Não me chamem' + (ate ? ' até ' + hora(ate) : '') : 'Não me chamem'), el('small', null, on ? 'Ninguém fala com você nem te chama até você liberar.' : 'A voz não liga com quem chegar perto. Quem precisar bate na porta.'), d); m.append(n);
    const b = (t, f) => { const q = el('button', null, t); q.type = 'button'; q.onclick = () => { f(); fecha(); pinta(); }; d.append(q); };
    if (on) b('Já podem me chamar', () => F.desliga()); else [['30 min', 30], ['1 h', 60], ['2 h', 120], ['Sem fim', 0]].forEach(([t, k]) => b(t, () => F.liga(k)));
  }
  $('#game').append(m); m.querySelector('button').focus();
}
function pinta() {
  const g = $('#game'), me = S.me && S.me(); if (!g || g.hidden || !me) return; let b = $('#stBt');
  if (!b) { b = el('button'); b.id = 'stBt'; b.type = 'button'; b.append(el('i'), el('span')); b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg>'); b.onclick = (e) => { e.stopPropagation(); menu(); }; g.append(b); }
  const e = estado(me); if (b.dataset.t === e[0]) return; b.dataset.t = e[0]; b.querySelector('span').textContent = e[0]; b.style.setProperty('--c', e[1]); b.title = 'Mudar meu status'; b.setAttribute('aria-label', 'Meu status: ' + e[0] + '. Toque para mudar');
}
S.pintaStatus = pinta;
document.addEventListener('pointerdown', (e) => { const m = $('#stMenu'); if (m && !m.contains(e.target) && !(e.target.closest && e.target.closest('#stBt'))) fecha(); }, true);
addEventListener('keydown', (e) => { if (e.key === 'Escape') fecha(); });
S.on('enter', () => setTimeout(pinta, 600)); setInterval(pinta, 1000);
})();

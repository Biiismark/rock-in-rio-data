// Objetos vivos do mapa: a base que põe no mapa (e faz funcionar) a máquina de café, a planta do time, o relógio de
// sprint, o termômetro de meta, a agenda da porta e o escaninho das mesas. Cada coisa fica no seu arquivo e se
// cadastra em SALINHA_OBJ.defs; aqui ficam o lugar de cada uma no mapa, o desenho (por baixo dos bonecos, com o
// escurecer das salas) e o botão que aparece quando você chega perto.
// Cuidado com o mapa: um objeto que ocupa chão só entra num quadradinho livre (chão comum, longe de porta e capacho)
// e esse quadradinho vira "móvel" para todo mundo, igual aos outros móveis.
(() => {
const S = window.SALINHA; if (!S || window.SALINHA_OBJ_OK) return; window.SALINHA_OBJ_OK = 1;
const O = window.SALINHA_OBJ = window.SALINHA_OBJ || { defs: {} };
const FLOOR = 0, WALL = 1, CABINET = 16, MAT = 19, WINDOW = 10, PICTURE = 13;
const parede = (v) => v === WALL || (v >= WINDOW && v <= PICTURE);

// ---------- ajudas de desenho (coordenadas do mapa: 1 = um quadradinho) ----------
O.escala = (c) => { const T = c.getTransform(); return T.a; };
// texto com tamanho em quadradinhos, desenhado em pixels de tela (fica nítido em qualquer zoom)
O.texto = (c, txt, x, y, o) => {
  o = o || {}; const T = c.getTransform(), s = T.a, px = Math.max(o.min || 7, (o.tam || 0.22) * s);
  if (o.minZoom && s < o.minZoom) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.font = (o.peso || 800) + ' ' + px.toFixed(1) + 'px Nunito, system-ui, "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif'; c.textAlign = o.alinha || 'center'; c.textBaseline = 'middle';
  const X = T.a * x + T.e, Y = T.d * y + T.f;
  if (o.fundo) { const w = c.measureText(txt).width + px * 0.9, h = px * 1.55; c.fillStyle = o.fundo; O.redondo(c, X - (o.alinha === 'left' ? px * 0.45 : w / 2), Y - h / 2, w, h, h / 2); c.fill(); if (o.borda) { c.strokeStyle = o.borda; c.lineWidth = Math.max(1, px * 0.1); c.stroke(); } }
  if (o.contorno) { c.lineWidth = px * 0.28; c.strokeStyle = o.contorno; c.lineJoin = 'round'; c.strokeText(txt, X, Y); }
  c.fillStyle = o.cor || '#fff'; c.fillText(txt, X, Y); c.restore();
};
O.redondo = (c, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
O.sombra = (c, x, y, w, a) => { c.fillStyle = 'rgba(22,32,48,' + (a || 0.22) + ')'; c.beginPath(); c.ellipse(x, y, w / 2, Math.max(0.06, w * 0.14), 0, 0, 7); c.fill(); };
O.pid = () => new URLSearchParams(location.search).get('p') || '';
O.conta = () => (window.SALINHA_CONTA && window.SALINHA_CONTA.uid) || '';
O.zonaDe = (m, x, y) => (m.zones || []).find((z) => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h) || null;
O.minhaZona = () => { const me = S.me(), m = S.map(); return me && m ? O.zonaDe(m, Math.floor(me.x), Math.floor(me.y)) : null; };
O.hora = (d) => new Date(d).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
// chamadas ao banco (com a conta da pessoa quando ela entrou com conta)
const CFG = window.SALINHA_CONFIG || {}, URL0 = CFG.supabaseUrl, KEY = CFG.supabaseKey;
O.online = !!(URL0 && KEY);
O.jwt = async () => { const C = window.SALINHA_CONTA; if (!C || !C.token) return null; try { return await C.token(); } catch (e) { return null; } };
O.rpc = async (fn, args, comConta) => {
  const t = comConta ? await O.jwt() : null;
  const r = await fetch(URL0 + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, authorization: 'Bearer ' + (t || KEY), 'content-type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error('rpc ' + r.status); return r.json();
};
O.dono = () => !!(S.dono && S.dono());
O.token = () => ((S.store.get('donos', {}) || {})[O.pid()] || '');
// pessoas conhecidas (com conta): quem tem cargo, quem está no prédio agora e eu
O.pessoas = () => {
  const mapa = new Map(), E = window.SALINHA_EQUIPE;
  try { ((E && E.pessoas && E.pessoas()) || []).forEach((q) => { if (q.conta) mapa.set(q.conta, q.nome); }); } catch (e) {}
  const eu = S.me(); if (eu && O.conta()) mapa.set(O.conta(), eu.name);
  S.peers.forEach((p) => { const c = p.meta && p.meta.cid; if (!p.bot && c && !mapa.has(c)) mapa.set(c, p.name); });
  return [...mapa.entries()].map(([conta, nome]) => ({ conta, nome })).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
};
// som curtinho (sino, fanfarra)
let ac = null;
O.som = (notas) => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t0 = ac.currentTime + 0.02; notas.forEach(([f, t, d, v]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0 + t); g.gain.exponentialRampToValueAtTime(v || 0.18, t0 + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + t + (d || 0.5)); o.connect(g); g.connect(ac.destination); o.start(t0 + t); o.stop(t0 + t + (d || 0.5) + 0.05); }); } catch (e) {} };
// aviso no alto da tela com botões (um por vez; some sozinho)
let aviso = null;
O.aviso = (txt, botoes, ms, cor) => {
  const game = document.querySelector('#game'); if (!game || game.hidden) return; O.tiraAviso();
  aviso = document.createElement('div'); aviso.id = 'objAviso'; if (cor) aviso.style.borderColor = cor;
  const sp = document.createElement('span'); sp.textContent = txt; aviso.append(sp);
  (botoes || []).forEach(([t, f, cls]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (cls) b.className = cls; b.onclick = () => { O.tiraAviso(); f(); }; aviso.append(b); });
  const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = '✕'; x.setAttribute('aria-label', 'Fechar'); x.onclick = O.tiraAviso; aviso.append(x);
  game.append(aviso); clearTimeout(O.aviso.t); O.aviso.t = setTimeout(O.tiraAviso, ms || 16000);
};
O.tiraAviso = () => { if (aviso) { aviso.remove(); aviso = null; } };
O.irPara = (x, y, nome) => { const J = window.SALINHA_JOGOS; if (J && J.aberto && J.aberto()) J.fechar(); S.goTo(Math.floor(x), Math.floor(y)); if (nome) S.toast('Indo para ' + nome + '…', 2500); };
// confete na tela inteira (para metas)
O.confete = (n) => {
  const box = document.createElement('div'); box.className = 'obj-confete'; const cores = ['#ffd066', '#ff5a5a', '#5aa9ff', '#7dff8a', '#ff8ad1', '#ffffff'];
  for (let i = 0; i < (n || 90); i++) { const s = document.createElement('i'); s.style.left = Math.random() * 100 + '%'; s.style.background = cores[i % cores.length]; s.style.animationDelay = (Math.random() * 0.9).toFixed(2) + 's'; s.style.animationDuration = (2.4 + Math.random() * 1.8).toFixed(2) + 's'; s.style.transform = 'rotate(' + Math.round(Math.random() * 360) + 'deg)'; box.append(s); }
  document.body.append(box); setTimeout(() => box.remove(), 5200);
};
const css = document.createElement('style'); css.textContent = `
#objAviso{position:absolute;left:50%;top:76px;transform:translateX(-50%);z-index:23;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 24px);padding:10px 10px 10px 16px;border-radius:20px;background:rgba(20,22,31,.95);border:2px solid rgba(242,184,75,.6);color:#f3f1ea;font:800 14px/1.35 Nunito,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);animation:objCai .3s cubic-bezier(.2,1.3,.4,1) both}
#objAviso span{max-width:460px}#objAviso button{border:0;border-radius:12px;padding:8px 13px;font:900 13.5px Nunito,system-ui,sans-serif;cursor:pointer;background:rgba(255,255,255,.1);color:#f3f1ea}#objAviso button.ok{background:#f2b84b;color:#231a05;box-shadow:0 3px 0 #b97f1c}#objAviso button.x{background:none;color:#9aa0b8;padding:6px 8px}
@keyframes objCai{from{opacity:0;transform:translate(-50%,-14px)}to{opacity:1;transform:translate(-50%,0)}}
.obj-confete{position:fixed;inset:0;z-index:80;pointer-events:none;overflow:hidden}.obj-confete i{position:absolute;top:-20px;width:10px;height:16px;border-radius:2px;animation:objCaiConf linear both}
@keyframes objCaiConf{to{top:105%;transform:rotate(720deg) translateX(40px)}}
@media (prefers-reduced-motion:reduce){#objAviso{animation:none}.obj-confete{display:none}}
.ob-linha{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.ob-op{border:0;border-radius:11px;padding:8px 12px;background:rgba(255,255,255,.07);color:#e6e7ee;font:800 13px Nunito,system-ui,sans-serif;cursor:pointer}.ob-op.on{background:#f2b84b;color:#231a05}
.ob-campo{display:flex;flex-direction:column;gap:5px;font:900 13px Nunito,system-ui,sans-serif;color:#e6e7ee;min-width:0;flex:1}
.ob-campo small{color:#9aa0b8;font-weight:700}
.ob-campo input,.ob-campo textarea,.ob-campo select{border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:10px 12px;font:700 14.5px Nunito,system-ui,sans-serif;background:rgba(0,0,0,.3);color:#f3f1ea;outline:none;min-width:0}
.ob-campo textarea{min-height:84px;resize:vertical}.ob-campo input:focus,.ob-campo textarea:focus{box-shadow:0 0 0 2px #f2b84b}
.ob-card{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:16px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}
.ob-card>b{font:900 15px "Bricolage Grotesque",Nunito,system-ui,sans-serif}
.ob-nota{margin:0;color:#9aa0b8;font-size:12.5px;font-weight:700;line-height:1.45}
.ob-item{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05)}
.ob-item>div{flex:1;min-width:0}.ob-item b{display:block;font-weight:900;font-size:14px}.ob-item small{color:#9aa0b8;font-weight:700;font-size:12.5px}
.ob-item.novo{background:rgba(242,184,75,.12);border:1px solid rgba(242,184,75,.4)}
.ob-grande{font:900 34px/1 "Bricolage Grotesque",Nunito,system-ui,sans-serif;color:#ffd066}
`;
document.head.append(css);
// teclas digitadas nos campos não andam com o boneco
O.campo = (rot, inp, sub) => { const l = document.createElement('label'); l.className = 'ob-campo'; l.append(rot); if (sub) { const s = document.createElement('small'); s.textContent = sub; l.append(s); } l.append(inp); ['keydown', 'keyup'].forEach((e) => inp.addEventListener(e, (ev) => ev.stopPropagation())); return l; };

// ---------- lugares ----------
// chão livre encostado numa parede de cima, com os vizinhos livres (não fecha passagem) e longe de porta/capacho
O.livreEncostado = (m, z, usados) => {
  const g = m.g, at = (x, y) => (g[y] || [])[x], C = window.SALINHA_CENA, P = C && C.portasDe ? C.portasDe(m) : [];
  const perto = (x, y) => P.some((d) => (d.v ? Math.abs(d.x - x) <= 1 && y >= d.y - 2 && y <= d.y + d.n + 1 : Math.abs(d.y - y) <= 2 && x >= d.x - 2 && x <= d.x + d.n + 1));
  const L = [];
  for (let y = z.y; y < z.y + z.h - 1; y++) for (let x = z.x + 1; x < z.x + z.w - 1; x++) {
    if (at(x, y) !== FLOOR || !parede(at(x, y - 1)) || at(x - 1, y) !== FLOOR || at(x + 1, y) !== FLOOR || at(x, y + 1) !== FLOOR) continue;
    if (m.cena && m.cena.skip && m.cena.skip.has(x + ',' + y)) continue;
    if (perto(x, y) || (usados || []).some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 3)) continue;
    let ruim = false; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (at(x + i, y + j) === MAT) ruim = true; if (ruim) continue;
    L.push([x, y]);
  }
  return L;
};
// um quadradinho de chão só vira móvel se ainda estiver livre
function ocupa(m, x, y) {
  if ((m.g[y] || [])[x] !== FLOOR) return false;
  m.g[y][x] = CABINET; if (m.cena && m.cena.skip) m.cena.skip.add(x + ',' + y); return true;
}
O.lista = (m) => {
  if (!m || !m.g) return [];
  const chave = Object.keys(O.defs).sort().join(',');
  if (m._objs && m._objsK === chave) return m._objs;
  const L = (m._objs || []).filter((o) => O.defs[o.k]); const ja = new Set(L.map((o) => o.k));
  for (const k of Object.keys(O.defs)) {
    if (ja.has(k)) continue; const D = O.defs[k]; let ls = [];
    try { ls = D.lugares(m) || []; } catch (e) { console.warn('objeto', k, e); }
    for (const o of ls) { if (o.bloqueia && !ocupa(m, o.x, o.y)) continue; L.push(Object.assign({ k, id: k + '@' + o.x + ',' + o.y }, o)); }
  }
  m._objs = L; m._objsK = chave; return L;
};
O.acha = (id) => { const m = S.map(); return m ? O.lista(m).find((o) => o.id === id) : null; };

// ---------- botão de chegar perto (jogos.js chama isto) ----------
O.pontos = (m) => O.lista(m).filter((o) => O.defs[o.k].tipo).map((o) => ({ k: O.defs[o.k].tipo, id: O.defs[o.k].tipo + '@' + o.x + ',' + o.y, x: o.px != null ? o.px : o.x + 0.5, y: o.py != null ? o.py : o.y + 0.5, tx: o.x, ty: o.y, obj: o }));

// ---------- desenho ----------
function animado(c, m, t, x0, y0, x1, y1) {
  const L = O.lista(m); if (!L.length) return;
  for (const o of L) {
    if (o.x < x0 - 3 || o.x > x1 + 3 || o.y < y0 - 3 || o.y > y1 + 4) continue;
    const D = O.defs[o.k]; if (!D || !D.desenha) continue;
    try { c.save(); D.desenha(c, m, o, t); } catch (e) { if (!O._erro) { O._erro = 1; console.warn('objeto', o.k, e); } } finally { c.restore(); }
  }
}
function sobre(c, m, ox, oy, s) {
  for (const k in O.defs) { const D = O.defs[k]; if (D.sobre) try { c.save(); D.sobre(c, m, ox, oy, s); } catch (e) {} finally { c.restore(); } }
}
function gancho() {
  const C = window.SALINHA_CENA; if (!C || C._obj) return !!(C && C._obj); C._obj = 1;
  const a0 = C.animate; C.animate = function (c, m, t, x0, y0, x1, y1) { const r = a0.apply(this, arguments); try { animado(c, m, t, x0, y0, x1, y1); } catch (e) {} return r; };
  const o0 = C.over; C.over = function (c, m, ox, oy, s) { o0.apply(this, arguments); try { sobre(c, m, ox, oy, s); } catch (e) {} };
  return true;
}
if (!gancho()) { const t = setInterval(() => { if (gancho()) clearInterval(t); }, 300); }
// cada arquivo de objeto avisa quando entra (o mapa recalcula os lugares)
O.mudou = () => { S.MAPS && S.MAPS.forEach((m) => { m._objsK = null; if (m._jg) m._jgN = -1; }); };
O.mudou();
})();

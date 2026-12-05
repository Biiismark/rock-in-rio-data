// Sala de jogos e música do lounge. Chegando perto de uma mesa (xadrez, sinuca, totó) ou da jukebox aparece um botão;
// o estado de cada mesa viaja pelo mesmo canal do prédio (mensagens k:'jg'), então todo mundo vê a mesma partida.
(() => {
const S = window.SALINHA; if (!S || window.SALINHA_JOGOS) return;
const { $, el, store } = S;
const TIPOS = {}, mesas = new Map();
let aberto = null, perto = null, botao = null;
const eu = () => S.me();
const vivo = (j) => !!j && (j.id === 'cpu' || (eu() && j.id === eu().id) || S.peers.has(j.id));
const lugar = (st) => st.j.findIndex((j) => j && eu() && j.id === eu().id);
const quem = (id) => (eu() && id === eu().id ? eu() : S.peers.get(id));

const css = el('style');
css.textContent = `
#jgPerto{position:absolute;left:50%;bottom:98px;transform:translateX(-50%);z-index:21;display:flex;align-items:center;gap:10px;padding:12px 18px 12px 14px;border-radius:999px;background:linear-gradient(160deg,#ffd066,#f2a23c);color:#231a05;font:900 15px Nunito,system-ui,sans-serif;box-shadow:0 5px 0 #b97f1c,0 16px 34px rgba(0,0,0,.45);animation:jgSobe .28s cubic-bezier(.2,1.4,.4,1) both;white-space:nowrap}
#jgPerto:active{transform:translateX(-50%) translateY(4px);box-shadow:0 1px 0 #b97f1c,0 8px 18px rgba(0,0,0,.4)}
#jgPerto kbd{font:900 12px Nunito,system-ui,sans-serif;background:#231a05;color:#ffd066;border-radius:7px;padding:3px 8px}
#jgPerto i{font-style:normal;font-size:19px;line-height:1}
@media (pointer:coarse){#jgPerto kbd{display:none}#jgPerto{bottom:88px}}
@keyframes jgSobe{from{opacity:0;transform:translateX(-50%) translateY(16px) scale(.92)}to{opacity:1;transform:translateX(-50%)}}
#jogo{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:14px;background:radial-gradient(ellipse at 50% 30%,rgba(34,40,66,.72),rgba(8,9,14,.9));backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);animation:jgFundo .2s ease both;font-family:Nunito,system-ui,sans-serif;color:#f3f1ea}
@keyframes jgFundo{from{opacity:0}to{opacity:1}}
.jg{width:min(100%,var(--jgw,520px));max-height:calc(100dvh - 28px);overflow:auto;border-radius:26px;background:linear-gradient(170deg,#232842,#14161f 70%);border:1px solid rgba(255,255,255,.1);box-shadow:0 0 0 6px rgba(242,184,75,.07),0 30px 80px rgba(0,0,0,.6);animation:jgEntra .3s cubic-bezier(.2,1.2,.4,1) both}
@keyframes jgEntra{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:none}}
.jg>header{display:flex;align-items:center;gap:12px;padding:16px 18px 12px}
.jg>header i{font-style:normal;flex:none;width:42px;height:42px;border-radius:14px;display:grid;place-items:center;font-size:23px;background:linear-gradient(160deg,#ffd066,#f2a23c);box-shadow:0 4px 0 #b97f1c}
.jg>header b{display:block;font:900 20px/1.1 "Bricolage Grotesque",Nunito,system-ui,sans-serif;letter-spacing:-.01em}
.jg>header small{display:block;color:#9aa0b8;font-weight:700;font-size:12.5px;margin-top:2px}
.jg>header button{margin-left:auto;flex:none;width:38px;height:38px;border-radius:12px;background:rgba(255,255,255,.07);color:#cfd3e4;font-size:18px;font-weight:900}
.jg>header button:hover{background:rgba(255,255,255,.14)}
.jg-corpo{padding:4px 18px 18px;display:flex;flex-direction:column;gap:12px}
.jg-acoes{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.jg-bt{border-radius:13px;padding:11px 15px;font:900 14px Nunito,system-ui,sans-serif;background:rgba(255,255,255,.08);color:#f3f1ea;transition:transform .12s,background .15s}
.jg-bt:hover{background:rgba(255,255,255,.15)}.jg-bt:active{transform:translateY(2px)}
.jg-bt.ouro{background:linear-gradient(160deg,#ffd066,#f2a23c);color:#231a05;box-shadow:0 4px 0 #b97f1c}.jg-bt.ouro:active{box-shadow:0 1px 0 #b97f1c;transform:translateY(3px)}
.jg-bt.verm{color:#ff9a8f}
.jg-jog{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:16px;background:rgba(255,255,255,.05);border:2px solid transparent;min-height:54px;transition:border-color .2s,background .2s}
.jg-jog.vez{border-color:#5fd39c;background:rgba(95,211,156,.1)}
.jg-jog canvas{width:34px;height:42px;flex:none;image-rendering:auto}
.jg-jog .pc{width:34px;height:34px;flex:none;border-radius:11px;display:grid;place-items:center;background:#2c3352;font-size:18px}
.jg-jog b{font-weight:900;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jg-jog span{color:#9aa0b8;font-size:12.5px;font-weight:700}
.jg-jog .dir{margin-left:auto;display:flex;align-items:center;gap:8px;font-weight:900}
.jg-jog .cor{width:16px;height:16px;border-radius:50%;flex:none;box-shadow:inset 0 -2px 0 rgba(0,0,0,.25)}
.jg-status{text-align:center;font-weight:800;font-size:14.5px;color:#cfd3e4;min-height:21px}
.jg-status.forte{color:#ffd066;font-size:17px}
.xq-tab{align-self:center;width:min(100%,47vh,460px);aspect-ratio:1;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);border-radius:12px;overflow:hidden;border:7px solid #2a1c12;box-shadow:0 0 0 2px #c9963c,0 16px 34px rgba(0,0,0,.5);container-type:inline-size;touch-action:manipulation}
.xq-tab button{position:relative;display:grid;place-items:center;padding:0;border-radius:0;font:400 9.6cqw/1 "Segoe UI Symbol","Noto Sans Symbols2","Apple Symbols","DejaVu Sans",sans-serif;background:#f1e3c4;color:#fffaf0;cursor:default}
.xq-tab button.e{background:#a9794c}
.xq-tab button.w{color:#fffaf0;text-shadow:0 0 1px #1c130b,1px 0 0 #1c130b,-1px 0 0 #1c130b,0 1px 0 #1c130b,0 -1px 0 #1c130b,0 3px 3px rgba(0,0,0,.35)}
.xq-tab button.b{color:#20232e;text-shadow:0 0 1px rgba(255,255,255,.55),0 3px 3px rgba(0,0,0,.3)}
.xq-tab button.pode{cursor:pointer}
.xq-tab button.ult{background:#f0cf6b}.xq-tab button.ult.e{background:#d4a63f}
.xq-tab button.sel{background:#8fd9b4!important}
.xq-tab button.xeque{background:radial-gradient(circle,#ff6b5e 15%,#c93b30 80%)!important}
.xq-tab button.alvo::after{content:"";width:28%;height:28%;border-radius:50%;background:rgba(28,40,34,.34);position:absolute}
.xq-tab button.alvo.w::after,.xq-tab button.alvo.b::after{width:86%;height:86%;background:none;border:.9cqw solid rgba(28,40,34,.4)}
.xq-tab button em{position:absolute;font:900 2.3cqw Nunito,system-ui,sans-serif;font-style:normal;color:rgba(42,28,18,.55);text-shadow:none;pointer-events:none}
.xq-tab button em.l{left:3%;top:3%}.xq-tab button em.c{right:4%;bottom:2%}
.xq-cap{font:400 15px/1 "Segoe UI Symbol","Noto Sans Symbols2","Apple Symbols","DejaVu Sans",sans-serif;color:#cfd3e4;letter-spacing:-1px}
.rd-toca{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;background:linear-gradient(120deg,rgba(242,184,75,.18),rgba(95,211,156,.12));border:1px solid rgba(242,184,75,.35)}
.rd-toca .eq{display:flex;align-items:flex-end;gap:3px;height:26px;flex:none}
.rd-toca .eq s{width:5px;border-radius:3px;background:#ffd066;animation:rdEq .9s ease-in-out infinite}
.rd-toca .eq s:nth-child(2){animation-delay:-.3s}.rd-toca .eq s:nth-child(3){animation-delay:-.6s}.rd-toca .eq s:nth-child(4){animation-delay:-.15s}
.rd-toca.mudo .eq s{animation:none;height:5px}
@keyframes rdEq{0%,100%{height:6px}50%{height:26px}}
.rd-toca div{min-width:0;flex:1}.rd-toca b{display:block;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rd-toca span{color:#9aa0b8;font-size:12.5px;font-weight:700}
.rd-vol{display:flex;align-items:center;gap:10px;color:#9aa0b8;font-weight:800;font-size:13px}.rd-vol input{flex:1;accent-color:#f2b84b}
.rd-chips{display:flex;gap:7px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}
.rd-chips button{flex:none;border-radius:999px;padding:8px 14px;font:900 13.5px Nunito,system-ui,sans-serif;background:rgba(255,255,255,.07);color:#cfd3e4}
.rd-chips button.on{background:#f2b84b;color:#231a05}
.rd-busca{width:100%;border-radius:13px;padding:11px 14px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.1);color:#f3f1ea;font:700 15px Nunito,system-ui,sans-serif}
.rd-lista{display:flex;flex-direction:column;gap:6px;max-height:min(38vh,320px);overflow-y:auto;padding-right:2px}
.rd-lista button{display:flex;align-items:center;gap:11px;text-align:left;padding:9px 12px;border-radius:14px;background:rgba(255,255,255,.05);color:#f3f1ea}
.rd-lista button:hover{background:rgba(255,255,255,.11)}.rd-lista button.on{background:rgba(242,184,75,.2);box-shadow:inset 0 0 0 1.5px #f2b84b}
.rd-lista i{font-style:normal;flex:none;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:#2c3352;font-size:15px}
.rd-lista b{display:block;font-weight:800;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rd-lista span{color:#9aa0b8;font-size:12px;font-weight:700}
.rd-lista div{min-width:0}.rd-vazio{color:#9aa0b8;text-align:center;font-weight:700;padding:18px 6px;font-size:14px}
#rdChip{position:absolute;left:12px;top:64px;z-index:15;display:flex;align-items:center;gap:8px;max-width:min(260px,60vw);padding:7px 12px;border-radius:999px;background:rgba(20,22,31,.86);border:1px solid rgba(242,184,75,.4);color:#f3f1ea;font:800 12.5px Nunito,system-ui,sans-serif}
#rdChip span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#rdChip i{font-style:normal;color:#ffd066}
@media (prefers-reduced-motion:reduce){#jogo,.jg,#jgPerto,.rd-toca .eq s{animation:none}}
`;
document.head.append(css);

// ---------- estado das mesas ----------
function mesa(id) {
  let m = mesas.get(id); const k = String(id).split('@')[0];
  if (!m && TIPOS[k]) { m = { id, k, v: 0, de: '', st: TIPOS[k].novo() }; mesas.set(id, m); }
  return m;
}
function mudou(m) { const T = TIPOS[m.k]; if (T.chegou) T.chegou(m); if (aberto && aberto.m === m && aberto.ui.pinta) aberto.ui.pinta(); }
function publica(m) { if (!eu()) return; m.v++; m.de = eu().id; S.send({ k: 'jg', m: m.id, t: 'st', v: m.v, st: m.st }); mudou(m); }
function manda(m, d) { S.send(Object.assign({ k: 'jg', m: m.id }, d)); }
S.on('msg', (d, p) => {
  if (!d || d.k !== 'jg') return;
  if (d.t === '?') { setTimeout(() => mesas.forEach((m) => { if (m.v > 0 && Date.now() - (m.visto || 0) > 1300) S.send({ k: 'jg', m: m.id, t: 'st', v: m.v, st: m.st, r: 1 }); }), 150 + Math.random() * 900); return; }
  const m = mesa(d.m); if (!m) return;
  if (d.t === 'st') {
    m.visto = Date.now();
    if (!d.st || typeof d.st !== 'object' || !(d.v > m.v || (d.v === m.v && String(d.f) > String(m.de)))) return;
    m.v = d.v; m.de = String(d.f); m.st = d.st; mudou(m);
  } else if (TIPOS[m.k].msg) TIPOS[m.k].msg(m, d, p);
});

// ---------- chegar perto ----------
function pontos() {
  const mp = S.map(); if (!mp || !mp.cena || !mp.cena.extra) return [];
  const n = Object.keys(TIPOS).length;
  if (!mp._jg || mp._jgN !== n) { mp._jgN = n; mp._jg = mp.cena.extra.filter((o) => TIPOS[o.k]).map((o) => ({ k: o.k, id: o.k + '@' + o.x + ',' + o.y, x: o.x, y: o.y + 1 - (o.fh || 1) / 2, tx: Math.floor(o.x), ty: o.y })); }
  return mp._jg;
}
function ronda() {
  const me = eu(), game = $('#game'); if (!me || !game || game.hidden) { if (botao) { botao.remove(); botao = null; perto = null; } return; }
  let best = null, bd = 0;
  for (const p of pontos()) { const d = Math.hypot(p.x - (me.rx + 0.5), p.y - (me.ry + 0.5)) - (TIPOS[p.k].raio || 2.4); if (d < bd) { bd = d; best = p; } }
  if (aberto) best = null;
  if ((best && best.id) !== (perto && perto.id)) {
    perto = best; if (botao) { botao.remove(); botao = null; }
    if (best) {
      const T = TIPOS[best.k]; botao = el('button'); botao.id = 'jgPerto'; botao.type = 'button';
      botao.append(el('i', null, T.icone), T.acao, el('kbd', null, 'E')); botao.onclick = () => abrir(best); game.append(botao);
    }
  }
  for (const k in TIPOS) if (TIPOS[k].ronda) TIPOS[k].ronda(me);
}
setInterval(ronda, 220);

// ---------- janela do jogo ----------
function fechar() { if (!aberto) return; const a = aberto; aberto = null; try { if (a.ui.fecha) a.ui.fecha(); } catch (e) {} a.box.remove(); }
function abrir(p) {
  fechar(); S.closePops(); const T = TIPOS[p.k], m = mesa(p.id); if (!m) return;
  const box = el('div'); box.id = 'jogo';
  const jan = el('div', 'jg'), head = el('header'), x = el('button', null, '✕'), tt = el('div'), corpo = el('div', 'jg-corpo');
  jan.style.setProperty('--jgw', (T.largura || 520) + 'px'); x.type = 'button'; x.title = 'Fechar (Esc)'; x.onclick = fechar;
  tt.append(el('b', null, T.nome), el('small', null, T.sub || '')); head.append(el('i', null, T.icone), tt, x); jan.append(head, corpo); box.append(jan);
  box.addEventListener('pointerdown', (e) => { if (e.target === box) fechar(); });
  document.body.append(box);
  aberto = { m, T, box, ui: {} }; aberto.ui = T.monta(corpo, m, tt.lastChild) || {};
  if (aberto.ui.pinta) aberto.ui.pinta();
}
// enquanto um jogo está aberto, o teclado é dele (o boneco não anda nem pula)
const tecla = (e) => {
  if (!aberto) { if (e.type === 'keydown' && e.code === 'KeyE' && perto && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { const a = document.activeElement; if (!(a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || a.isContentEditable))) { e.preventDefault(); e.stopPropagation(); abrir(perto); } } return; }
  e.stopPropagation();
  if (e.type === 'keydown' && e.code === 'Escape') { fechar(); return; }
  const a = document.activeElement; if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) return;
  if (aberto.ui.tecla) aberto.ui.tecla(e);
};
addEventListener('keydown', tecla, true); addEventListener('keyup', tecla, true);
S.on('enter', () => { fechar(); mesas.clear(); setTimeout(() => S.send({ k: 'jg', t: '?' }), 2200); setTimeout(() => { if (![...mesas.values()].some((m) => m.v > 0)) S.send({ k: 'jg', t: '?' }); }, 7000); });

// ---------- peças comuns ----------
function rosto(j) {
  if (!j || j.id === 'cpu') return el('div', 'pc', j ? '🤖' : '·');
  const p = quem(j.id), cv = el('canvas'); cv.width = 68; cv.height = 84;
  try { const c = cv.getContext('2d'); c.setTransform(58, 0, 0, 58, 34, 80); window.SALINHA_AVATAR.draw(c, 0, 0, p ? p.look : null, 'down', 0, false); } catch (e) {}
  return cv;
}
// faixa de um jogador: rosto, nome, texto pequeno e algo à direita
function faixa(j, vez, sub, dir) {
  const f = el('div', 'jg-jog' + (vez ? ' vez' : '')), t = el('div'); t.style.minWidth = '0';
  t.append(el('b', null, j ? j.n : 'Lugar vago')); if (sub) t.append(el('span', null, sub)); t.firstChild.style.display = 'block';
  f.append(rosto(j), t); if (dir) { const d = el('div', 'dir'); d.append(...[].concat(dir)); f.append(d); }
  return f;
}
const bt = (txt, cls, fn) => { const b = el('button', 'jg-bt' + (cls ? ' ' + cls : ''), txt); b.type = 'button'; b.onclick = fn; return b; };
const sentar = (m, i) => { m.st.j[i] = { id: eu().id, n: eu().name }; publica(m); };

window.SALINHA_JOGOS = { TIPOS, mesa, publica, manda, abrir, fechar, vivo, lugar, quem, faixa, bt, sentar, rosto, aberto: () => aberto };

// =====================================================================================================
// XADREZ — regras pela biblioteca chess.js (BSD), tabuleiro e adversário de computador feitos aqui
// =====================================================================================================
const INICIO = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const PECA = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }, VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
let Chess = null, cpuT = 0;
const regras = () => Chess ? Promise.resolve() : import(new URL('xadrez-regras.js', document.baseURI).href).then((L) => { Chess = L.Chess; });
function avalia(g) {
  let s = 0; const B = g.board();
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const c = B[r][f]; if (!c) continue;
    let v = VAL[c.type]; const centro = 3.5 - Math.max(Math.abs(f - 3.5), Math.abs(r - 3.5));
    if (c.type === 'p') v += (c.color === 'w' ? 6 - r : r - 1) * 7 + centro * 4; else if (c.type !== 'k' && c.type !== 'r') v += centro * 9;
    s += c.color === 'w' ? v : -v;
  }
  return s;
}
function busca(g, d, a, b) {
  if (d === 0) return avalia(g) * (g.turn() === 'w' ? 1 : -1);
  const ms = g.moves({ verbose: true }); if (!ms.length) return g.isCheckmate() ? -99999 - d : 0;
  ms.sort((x, y) => (y.captured ? VAL[y.captured] : 0) - (x.captured ? VAL[x.captured] : 0));
  let best = -1e9;
  for (const mv of ms) { g.move({ from: mv.from, to: mv.to, promotion: mv.promotion }); const v = -busca(g, d - 1, -b, -a); g.undo(); if (v > best) best = v; if (v > a) a = v; if (a >= b) break; }
  return best;
}
function melhorLance(fen) {
  const g = new Chess(fen), ms = g.moves({ verbose: true }); if (!ms.length) return null;
  const roda = (d) => { let best = null, bv = -1e9; for (const mv of ms) { g.move({ from: mv.from, to: mv.to, promotion: mv.promotion }); const v = -busca(g, d, -1e9, 1e9) + Math.random() * 14; g.undo(); if (v > bv) { bv = v; best = mv; } } return best; };
  const t = performance.now(); let best = roda(1); if (performance.now() - t < 70) best = roda(2);
  return best;
}
function lanca(m, mv) {
  const g = new Chess(m.st.fen); let r; try { r = g.move({ from: mv.from, to: mv.to, promotion: mv.promotion || 'q' }); } catch (e) { return false; }
  if (!r) return false;
  m.st.fen = g.fen(); m.st.ult = [r.from, r.to]; m.st.n = (m.st.n || 0) + 1; publica(m); return true;
}
// o computador joga no aparelho de quem está sentado contra ele
function cpuPensa(m) {
  clearTimeout(cpuT); if (!Chess) return;
  const st = m.st, g = new Chess(st.fen), vez = g.turn() === 'w' ? 0 : 1, outro = st.j[1 - vez];
  if (!st.j[vez] || st.j[vez].id !== 'cpu' || !outro || !eu() || outro.id !== eu().id || g.isGameOver()) return;
  cpuT = setTimeout(() => { if (m.st !== st && m.st.fen !== st.fen) return; const mv = melhorLance(m.st.fen); if (mv) lanca(m, mv); }, 520);
}
TIPOS.chess = {
  nome: 'Xadrez', icone: '♞', acao: 'Jogar xadrez', sub: 'Brancas começam. Toque na peça e depois na casa.', largura: 520,
  novo: () => ({ fen: INICIO, ult: null, n: 0, j: [null, null] }),
  chegou(m) { regras().then(() => cpuPensa(m)).catch(() => {}); },
  monta(corpo, m) {
    const topo = el('div'), tab = el('div', 'xq-tab'), base = el('div'), status = el('div', 'jg-status'), acoes = el('div', 'jg-acoes');
    corpo.append(topo, tab, base, status, acoes);
    let sel = null, alvos = [];
    regras().then(() => { pinta(); cpuPensa(m); }).catch(() => { status.textContent = 'Não consegui carregar as regras do xadrez. Feche e abra de novo.'; });
    function capturadas(g, cor) {           // peças da cor "cor" que já saíram do tabuleiro
      const tem = { p: 0, n: 0, b: 0, r: 0, q: 0 }; g.board().forEach((row) => row.forEach((c) => { if (c && c.color === cor && tem[c.type] != null) tem[c.type]++; }));
      const ini = { q: 1, r: 2, b: 2, n: 2, p: 8 }; let s = ''; for (const t in ini) for (let i = tem[t]; i < ini[t]; i++) s += PECA[t] + '︎';
      return s;
    }
    function pinta() {
      if (!Chess) { status.textContent = 'Arrumando as peças…'; return; }
      const st = m.st, g = new Chess(st.fen), meu = lugar(st), viro = meu === 1 && !(st.j[0] && st.j[0].id === eu().id), vez = g.turn() === 'w' ? 0 : 1;
      const j = st.j.map((q) => (vivo(q) ? q : null)), fim = g.isGameOver(), minhaVez = !fim && j[vez] && j[vez].id === eu().id;
      if (sel && (!minhaVez || !g.get(sel))) { sel = null; alvos = []; }
      const rei = g.inCheck() ? g.board().flat().find((c) => c && c.type === 'k' && c.color === g.turn()) : null;
      tab.textContent = '';
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const f = viro ? 7 - c : c, rk = viro ? r + 1 : 8 - r, sq = 'abcdefgh'[f] + rk, pc = g.get(sq), b = el('button'); b.type = 'button';
        let cl = (f + rk) % 2 ? '' : 'e'; if (pc) cl += ' ' + pc.color; if (st.ult && st.ult.includes(sq)) cl += ' ult'; if (sel === sq) cl += ' sel';
        if (alvos.includes(sq)) cl += ' alvo'; if (rei && rei.square === sq) cl += ' xeque';
        if (minhaVez && ((pc && pc.color === g.turn()) || alvos.includes(sq))) cl += ' pode';
        b.className = cl.trim(); if (pc) b.append(PECA[pc.type] + '︎');
        if (c === 0) b.append(el('em', 'l', String(rk))); if (r === 7) b.append(el('em', 'c', 'abcdefgh'[f]));
        b.onclick = () => {
          if (!minhaVez) return;
          if (sel && alvos.includes(sq)) { const de = sel; sel = null; alvos = []; lanca(m, { from: de, to: sq }); return; }
          if (pc && pc.color === g.turn()) { sel = sq; alvos = g.moves({ square: sq, verbose: true }).map((x) => x.to); } else { sel = null; alvos = []; }
          pinta();
        };
        tab.append(b);
      }
      const linha = (i) => { const cap = el('span', 'xq-cap', capturadas(g, i === 0 ? 'b' : 'w')), cor = el('span', 'cor'); cor.style.background = i === 0 ? '#fffaf0' : '#20232e'; return faixa(j[i], !fim && vez === i && !!j[i], i === 0 ? 'Brancas' : 'Pretas', [cap, cor]); };
      topo.textContent = ''; base.textContent = ''; topo.append(linha(viro ? 0 : 1)); base.append(linha(viro ? 1 : 0));
      status.className = 'jg-status' + (fim ? ' forte' : '');
      if (g.isCheckmate()) status.textContent = 'Xeque-mate! ' + (j[1 - vez] ? j[1 - vez].n : (vez ? 'Brancas' : 'Pretas')) + ' venceu.';
      else if (fim) status.textContent = 'Empate.';
      else if (!j[0] && !j[1]) status.textContent = 'Sente para jogar: chame alguém ou enfrente o computador.';
      else if (!j[0] || !j[1]) status.textContent = 'Falta um jogador. Quem estiver na sala pode sentar.';
      else status.textContent = (minhaVez ? 'Sua vez' : 'Vez de ' + j[vez].n) + (g.inCheck() ? ' — xeque!' : '');
      acoes.textContent = '';
      if (meu < 0) {
        if (!j[0]) acoes.append(bt('Sentar de brancas', 'ouro', () => sentar(m, 0)));
        if (!j[1]) acoes.append(bt('Sentar de pretas', j[0] ? 'ouro' : '', () => sentar(m, 1)));
      } else {
        const livre = j.findIndex((q) => !q);
        if (livre >= 0) acoes.append(bt('Contra o computador', 'ouro', () => { m.st.j[livre] = { id: 'cpu', n: 'Computador' }; publica(m); }), bt('Jogar dos dois lados', '', () => { m.st.j[livre] = { id: eu().id, n: eu().name }; publica(m); }));
        if (st.n > 0 || fim) acoes.append(bt('Nova partida', fim ? 'ouro' : '', () => { m.st.fen = INICIO; m.st.ult = null; m.st.n = 0; publica(m); }));
        acoes.append(bt('Levantar', 'verm', () => { m.st.j = m.st.j.map((q) => (q && (q.id === eu().id || q.id === 'cpu') ? null : q)); publica(m); }));
      }
    }
    return { pinta };
  }
};

// =====================================================================================================
// MÚSICA DO LOUNGE — rádios do catálogo aberto Radio Browser; toca só para quem está na sala da jukebox
// =====================================================================================================
const ESTILOS = [['Lo-fi', 'lofi', ''], ['MPB', 'mpb', 'BR'], ['Sertanejo', 'sertanejo', 'BR'], ['Pagode e samba', 'samba', 'BR'], ['Pop', 'pop', 'BR'], ['Rock', 'rock', 'BR'], ['Funk', 'funk', 'BR'], ['Gospel', 'gospel', 'BR'], ['Eletrônica', 'electronic', ''], ['Jazz', 'jazz', ''], ['Clássica', 'classical', ''], ['Relax', 'chillout', '']];
const som = new Audio(); som.preload = 'none';
let srvs = null, vol = Math.min(1, Math.max(0, Number(store.get('radioVol', 0.4)) || 0)), tocando = '', travado = false, chip = null, falhou = '';
const cacheRd = new Map();
async function servidores() {
  if (srvs) return srvs;
  try { const r = await fetch('https://all.api.radio-browser.info/json/servers'); const l = await r.json(); srvs = [...new Set(l.map((x) => x.name).filter((n) => /^[a-z0-9.-]+\.radio-browser\.info$/.test(n)))].sort(() => Math.random() - 0.5); } catch (e) { srvs = []; }
  ['de1.api.radio-browser.info', 'de2.api.radio-browser.info', 'fi1.api.radio-browser.info'].forEach((n) => { if (!srvs.includes(n)) srvs.push(n); });
  return srvs;
}
async function radios(q) {
  const chave = JSON.stringify(q); if (cacheRd.has(chave)) return cacheRd.get(chave);
  const par = new URLSearchParams(Object.assign({ limit: '40', hidebroken: 'true', is_https: 'true', order: 'clickcount', reverse: 'true' }, q));
  for (const s of await servidores()) {
    try {
      const r = await fetch('https://' + s + '/json/stations/search?' + par); if (!r.ok) continue;
      const vistos = new Set(), l = (await r.json()).filter((x) => x && x.url_resolved && /^https:/.test(x.url_resolved) && !x.hls && /^(mp3|aac|aac\+)$/i.test(x.codec || '') && !vistos.has(x.name.trim().toLowerCase()) && vistos.add(x.name.trim().toLowerCase()))
        .slice(0, 24).map((x) => ({ u: x.url_resolved, n: String(x.name).trim().slice(0, 60), id: x.stationuuid, d: [x.countrycode, x.bitrate ? x.bitrate + ' kbps' : ''].filter(Boolean).join(' · '), s }));
      cacheRd.set(chave, l); return l;
    } catch (e) {}
  }
  throw new Error('sem rádio');
}
const naSala = (p, me) => { const z = S.zoneOf(p.tx, p.ty), mz = S.zoneOf(me.x, me.y); return z ? z === mz : Math.hypot(p.x - me.rx, p.y - me.ry) < 7; };
som.addEventListener('error', () => { if (tocando && falhou !== tocando) { falhou = tocando; S.toast('Essa rádio não respondeu. Escolha outra na jukebox.', 5000); } });
TIPOS.juke = {
  nome: 'Música do lounge', icone: '♫', acao: 'Escolher a música', sub: 'O que você escolher toca para todo mundo que estiver na sala.', largura: 480,
  novo: () => ({ u: '', n: '', por: '' }),
  chegou(m) { if (m.st.u && m.de !== (eu() && eu().id) && m.avisei !== m.st.u) { m.avisei = m.st.u; const p = pontos().find((q) => q.id === m.id); if (p && eu() && naSala(p, eu())) S.toast('♫ ' + (m.st.por || 'Alguém') + ' colocou ' + m.st.n, 4500); } },
  // liga e desliga o som conforme a pessoa entra e sai da sala
  ronda(me) {
    let alvo = null; for (const p of pontos()) if (p.k === 'juke') { const m = mesas.get(p.id); if (m && m.st.u && /^https:\/\//.test(m.st.u) && naSala(p, me)) alvo = m; }
    const u = alvo ? alvo.st.u : '';
    if (u !== tocando) { tocando = u; falhou = ''; travado = false; if (u) { som.src = u; som.volume = 0; som.play().catch(() => { travado = true; }); } else { som.pause(); som.removeAttribute('src'); som.load(); } }
    if (u) { const d = vol - som.volume; som.volume = Math.max(0, Math.min(1, Math.abs(d) < 0.05 ? vol : som.volume + Math.sign(d) * 0.05)); }
    const game = $('#game');
    if (u && !chip && game) { chip = el('button'); chip.id = 'rdChip'; chip.type = 'button'; chip.append(el('i', null, '♫'), el('span')); chip.onclick = () => { if (travado) { som.play().then(() => { travado = false; }).catch(() => {}); } else { const p = pontos().find((q) => q.k === 'juke'); if (p) abrir(p); } }; game.append(chip); }
    if (!u && chip) { chip.remove(); chip = null; }
    if (chip) chip.lastChild.textContent = travado ? 'Toque aqui para ouvir a música' : alvo.st.n;
  },
  monta(corpo, m) {
    const agora = el('div', 'rd-toca'), volu = el('label', 'rd-vol', 'Volume'), rg = el('input'), chips = el('div', 'rd-chips'), busca = el('input', 'rd-busca'), lista = el('div', 'rd-lista');
    rg.type = 'range'; rg.min = '0'; rg.max = '100'; rg.value = String(Math.round(vol * 100)); rg.oninput = () => { vol = rg.value / 100; store.set('radioVol', vol); }; volu.append(rg);
    busca.placeholder = 'Buscar rádio pelo nome'; busca.maxLength = 40; busca.autocomplete = 'off';
    corpo.append(agora, volu, chips, busca, lista);
    let atual = store.get('radioEstilo', 0) | 0, pedido = 0, espera = 0, itens = [];
    function carrega(q) {
      const n = ++pedido; lista.textContent = ''; lista.append(el('div', 'rd-vazio', 'Procurando rádios…'));
      radios(q).then((l) => { if (n !== pedido) return; itens = l; desenha(); }).catch(() => { if (n !== pedido) return; lista.textContent = ''; lista.append(el('div', 'rd-vazio', 'Não consegui falar com o catálogo de rádios agora. Tente de novo em instantes.')); });
    }
    function desenha() {
      lista.textContent = ''; if (!itens.length) { lista.append(el('div', 'rd-vazio', 'Nenhuma rádio encontrada. Tente outro estilo ou nome.')); return; }
      itens.forEach((r) => {
        const b = el('button', m.st.u === r.u ? 'on' : ''), t = el('div'); b.type = 'button'; t.append(el('b', null, r.n), el('span', null, r.d || 'Rádio online')); b.append(el('i', null, m.st.u === r.u ? '♫' : '▶'), t);
        b.onclick = () => { m.st = { u: r.u, n: r.n, por: eu().name }; publica(m); try { fetch('https://' + r.s + '/json/url/' + encodeURIComponent(r.id)).catch(() => {}); } catch (e) {} };
        lista.append(b);
      });
    }
    ESTILOS.forEach(([nome, tag, pais], i) => { const b = el('button', i === atual ? 'on' : '', nome); b.type = 'button'; b.onclick = () => { atual = i; store.set('radioEstilo', i); busca.value = ''; [...chips.children].forEach((q, k) => q.classList.toggle('on', k === i)); carrega(Object.assign({ tag }, pais ? { countrycode: pais } : null)); }; chips.append(b); });
    busca.oninput = () => { clearTimeout(espera); const v = busca.value.trim(); espera = setTimeout(() => { if (v.length >= 2) { [...chips.children].forEach((q) => q.classList.remove('on')); carrega({ name: v }); } else if (!v) chips.children[atual].click(); }, 450); };
    const E0 = ESTILOS[atual] || ESTILOS[0]; carrega(Object.assign({ tag: E0[1] }, E0[2] ? { countrycode: E0[2] } : null));
    function pinta() {
      agora.textContent = ''; agora.className = 'rd-toca' + (m.st.u ? '' : ' mudo');
      const eq = el('div', 'eq'), t = el('div'); eq.append(el('s'), el('s'), el('s'), el('s'));
      t.append(el('b', null, m.st.u ? m.st.n : 'Nada tocando'), el('span', null, m.st.u ? 'Escolhida por ' + (m.st.por || 'alguém') : 'Escolha uma rádio na lista'));
      agora.append(eq, t); if (m.st.u) agora.append(bt('Parar', 'verm', () => { m.st = { u: '', n: '', por: '' }; publica(m); }));
      if (itens.length) desenha();
    }
    return { pinta };
  }
};

// sinuca e totó, e o telão de vendas, ficam em outros arquivos, carregados depois deste
['jogos2.js', 'telao.js'].forEach((f) => { const mais = document.createElement('script'); mais.src = f; mais.onerror = () => {}; document.head.append(mais); });
})();

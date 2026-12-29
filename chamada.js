// Chamada: botões claros em cada quadradinho de vídeo (ampliar, voltar ao normal, tela cheia) e som por pessoa
// (aumentar, diminuir ou silenciar alguém só para mim). Nada disso muda o que as outras pessoas ouvem.
(() => {
'use strict';
const S = window.SALINHA; if (!S || window.SALINHA_CHAMADA) return; window.SALINHA_CHAMADA = true;
const { $, el, store } = S;
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const css = el('style');
css.textContent = `
.tile .fs{display:none!important}.tile.big .nm::before{content:none!important}.tile.scr:not(.big)::before{content:none!important}
.tile .tc{position:absolute;top:5px;right:5px;z-index:3;display:flex;gap:4px;align-items:center;opacity:0;transition:opacity .15s}
.tile:hover .tc,.tile:focus-within .tc,.tile.big .tc,.tile.scr .tc,.tile.calado .tc,.tile.forte .tc{opacity:1}
@media (hover:none){.tile .tc{opacity:1}}
.tile .tc button{flex:none;margin:0;display:flex;align-items:center;justify-content:center;gap:6px;min-width:26px;height:26px;padding:0 5px;border-radius:9px;background:rgba(15,17,26,.82);color:#f3f1ea;border:1px solid rgba(255,255,255,.16);font:800 12px Nunito,system-ui,sans-serif;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.tile .tc button:hover{background:rgba(40,46,72,.95)}.tile .tc button:focus-visible{outline:2px solid #f2b84b;outline-offset:1px}
.tile .tc svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.tile .tc span{display:none}
.tile .tc .volta,.tile .tc .cheia{display:none}
.tile.scr:not(.big) .tc .amp{background:#f2b84b;color:#231a05;border-color:transparent}
.tile.calado .tc .vol{background:#e5484d;color:#fff;border-color:transparent}.tile.forte:not(.calado) .tc .vol{background:#3fbf86;color:#06281a;border-color:transparent}
.tile.calado .nm::after{content:" · silenciado por você"!important;color:#ff8d8d}
.tile.big .tc{top:12px;left:12px;right:12px;gap:8px}
.tile.big .tc button{height:40px;min-width:40px;padding:0 14px;border-radius:13px;font-size:14px}.tile.big .tc svg{width:18px;height:18px}
.tile.big .tc span{display:inline}.tile.big .tc .amp{display:none}.tile.big .tc .volta,.tile.big .tc .cheia{display:flex}
.tile.big .tc .volta{margin:0 auto 0 0;background:#f2b84b;color:#231a05;border-color:transparent;font-weight:900;box-shadow:0 3px 0 #b97f1c}
.tile.big .tc .volta:hover{background:#ffd066}
.tile:fullscreen{inset:0!important;border-radius:0!important;border:0!important}.tile:fullscreen video{object-fit:contain}
#tcVol{position:fixed;z-index:60;width:250px;padding:14px;border-radius:16px;background:linear-gradient(170deg,#262c4a,#171a27);border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 44px rgba(0,0,0,.55);color:#f3f1ea;font-family:Nunito,system-ui,sans-serif;cursor:default}
.tile #tcVol{position:absolute;top:62px;right:66px}
#tcVol b{display:block;font:900 15px "Bricolage Grotesque",Nunito,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#tcVol small{display:block;margin-top:2px;color:#b8bdd4;font-weight:700;font-size:12px}
#tcVol .lin{display:flex;align-items:center;gap:10px;margin-top:12px}#tcVol input[type=range]{flex:1;min-width:0;accent-color:#f2b84b;height:28px}
#tcVol output{flex:none;width:46px;text-align:right;font-weight:900;font-size:14px;font-variant-numeric:tabular-nums}
#tcVol .bt{display:flex;gap:8px;margin-top:12px}#tcVol .bt button{flex:1;height:38px;border-radius:11px;background:rgba(255,255,255,.1);color:#f3f1ea;font:900 13.5px Nunito,system-ui,sans-serif;cursor:pointer}
#tcVol .bt button:hover{background:rgba(255,255,255,.16)}#tcVol .bt .mudo.on{background:#e5484d;color:#fff}
/* tamanhos para ver um quadradinho ampliado: pequena (cantinho, dá para andar e jogar), média e grande (a de antes) */
.tile .tc .tams{display:none}.tile.big .tc .tams{display:flex;gap:2px;padding:2px;border-radius:13px;background:rgba(15,17,26,.82);border:1px solid rgba(255,255,255,.16)}
.tile.big .tc .tams button{height:34px;min-width:0;padding:0 12px;border:0;border-radius:10px;background:transparent;font-weight:900;font-size:13.5px}
.tile.big .tc .tams button[aria-pressed=true]{background:#f3f1ea;color:#14161f}
.tile.big.tam-m{inset:72px 16vw auto 16vw!important;height:auto;aspect-ratio:16/9;max-height:calc(100vh - 190px);max-height:calc(100dvh - 190px)}
.tile.big.tam-p{inset:auto 72px 100px auto!important;width:min(420px,44vw)!important;height:auto;aspect-ratio:16/9}
.tile.big.tam-p .tc{top:6px;left:6px;right:6px;gap:5px}.tile.big.tam-p .tc button{height:30px;min-width:30px;padding:0 8px;font-size:12.5px}.tile.big.tam-p .tc span{display:none}
.tile.big.tam-p .tc .tams button{height:26px;padding:0 9px}.tile.big.tam-p .tc .volta{box-shadow:none}
@media (max-width:760px){.tile.big .tc button{padding:0 11px;font-size:13px}.tile.big .tc .cheia span{display:none}.tile.big .tc .volta span{display:none}
  .tile.big.tam-m{inset:64px 8px auto 8px!important}.tile.big.tam-p{width:min(300px,62vw)!important;inset:auto 58px 96px auto!important}}
/* computador: com até 5 pessoas os quadradinhos ficam maiores */
#tiles:not(:has(.tile:nth-child(6))) .tile:not(.big){width:184px}
/* celular: a faixa de vídeos rola de lado (com um pedaço do próximo aparecendo), sem botões em cima dos quadradinhos pequenos;
   ampliado, os outros somem para não ficar um por cima do outro; e o selo de afiliado sai do caminho durante a chamada */
@media (max-width:760px){
  #tiles{pointer-events:auto;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;padding:0 10px 4px;gap:6px;justify-content:flex-start;-webkit-overflow-scrolling:touch}
  #tiles::-webkit-scrollbar{display:none}
  #tiles .tile:not(.big){width:92px!important;scroll-snap-align:start}
  #tiles .tile:not(.big) .tc{display:none!important}
  #tiles:has(.tile.big:not(.tam-p)) .tile:not(.big){visibility:hidden}
  .tile.big.tam-m{inset:10px 8px auto 8px!important}
  body:has(#tiles .tile) #afilBtn{display:none!important}
}
`;
document.head.append(css);
const svg = (d) => "<svg viewBox='0 0 24 24' aria-hidden='true'>" + d + '</svg>';
const I = {
  vol: svg("<path d='M4 9v6h4l5 4V5L8 9H4z'/><path d='M16.5 8.5a5 5 0 0 1 0 7'/>"),
  mudo: svg("<path d='M4 9v6h4l5 4V5L8 9H4z'/><path d='M17 9.5l4 5M21 9.5l-4 5'/>"),
  amp: svg("<path d='M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'/>"),
  volta: svg("<path d='M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5'/>"),
  cheia: svg("<path d='M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'/>"),
};

/* ---------- som por pessoa ---------- */
const chave = (p) => String((p && p.name) || '').trim().toLowerCase().slice(0, 24);
const conf = (p) => { const c = (store.get('vol', {}) || {})[chave(p)] || {}; return { g: typeof c.g === 'number' ? clamp(c.g, 0, 2) : 1, m: !!c.m }; };
function guarda(p, c) {
  const t = store.get('vol', {}) || {}, k = chave(p); if (!k) return;
  if (c.g === 1 && !c.m) delete t[k]; else t[k] = { g: c.g, m: c.m ? 1 : 0 };
  const ks = Object.keys(t); if (ks.length > 80) delete t[ks[0]]; store.set('vol', t);
}
// acima de 100% o som passa por um amplificador do navegador; até 100% é o volume normal do quadradinho
let ctx = null; const nos = new Map(), ult = new Map();
const desfaz = (id) => { const n = nos.get(id); if (!n) return; try { n.src.disconnect(); n.gain.disconnect(); } catch (e) {} nos.delete(id); };
function cadeia(p, a) {
  const st = a.srcObject; if (!st || !st.getAudioTracks || !st.getAudioTracks().length) return null;
  let n = nos.get(p.id); if (n && n.st === st) return n; desfaz(p.id);
  try {
    const AC = window.AudioContext || window.webkitAudioContext; ctx = ctx || new AC(); if (ctx.state !== 'running') ctx.resume().catch(() => {});
    const src = ctx.createMediaStreamSource(st), gain = ctx.createGain(); src.connect(gain); gain.connect(ctx.destination);
    n = { st, src, gain }; nos.set(p.id, n); return n;
  } catch (e) { return null; }
}
S.somDe = (p, a, v) => {
  ult.set(p.id, v); const c = conf(p);
  if (c.m) { desfaz(p.id); return 0; }
  if (c.g > 1 && !IOS) {
    const n = cadeia(p, a);
    if (n && ctx.state === 'running') { n.gain.gain.value = a.muted ? 0 : v * c.g; return 0; }
    if (n) { n.gain.gain.value = 0; ctx.resume().catch(() => {}); }      // ainda sem permissão para tocar: fica no volume normal até liberar
  } else desfaz(p.id);
  return v * Math.min(1, c.g);
};
function aplica(p) {
  const a = p.tile && p.tile.a, t = p.tile && p.tile.t; if (!a || !t) return; const c = conf(p);
  a.dataset.calado = c.m ? '1' : ''; t.classList.toggle('calado', c.m); t.classList.toggle('forte', !c.m && c.g > 1.001);
  if (window.SALINHA_SOM) window.SALINHA_SOM(); else a.muted = c.m;
  if (!IOS) { try { a.volume = clamp(S.somDe(p, a, ult.has(p.id) ? ult.get(p.id) : 1), 0, 1); } catch (e) {} }
  const b = t.querySelector('.tc .vol'); if (b) { b.innerHTML = (c.m ? I.mudo : I.vol) + '<span>' + (c.m ? 'Silenciado' : 'Som') + '</span>'; b.title = c.m ? 'Você silenciou esta pessoa. Toque para mudar.' : 'Som desta pessoa, só para você'; b.setAttribute('aria-label', b.title); }
}
setInterval(() => { nos.forEach((n, id) => { const p = S.peers.get(id); if (!p || !p.tile || !p.tile.a || p.tile.a.srcObject !== n.st) desfaz(id); }); }, 3000);

S.som = { iphone: IOS, le: conf, muda: (p, c) => { guarda(p, c); aplica(p); } };      // o cartão da pessoa usa o mesmo volume
let pop = null, popDe = null;
const fechaPop = () => { if (pop) pop.remove(); pop = null; popDe = null; };
function abrePop(p, t, bt) {
  if (pop && popDe === p.id) return fechaPop(); fechaPop();
  pop = el('div'); pop.id = 'tcVol'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Som de ' + p.name); popDe = p.id;
  const c = conf(p), lin = el('div', 'lin'), r = el('input'), o = el('output'), bts = el('div', 'bt'), mudo = el('button', 'mudo'), padrao = el('button', null, 'Voltar a 100%');
  r.type = 'range'; r.min = '0'; r.max = '200'; r.step = '5'; r.value = String(Math.round(c.g * 100)); r.setAttribute('aria-label', 'Volume de ' + p.name); mudo.type = padrao.type = 'button';
  const pinta = () => { const k = conf(p); o.textContent = Math.round(k.g * 100) + '%'; mudo.textContent = k.m ? 'Voltar a ouvir' : 'Silenciar'; mudo.classList.toggle('on', k.m); r.disabled = k.m; };
  r.oninput = () => { const k = conf(p); k.g = clamp(+r.value / 100, 0, 2); guarda(p, k); aplica(p); pinta(); };
  mudo.onclick = () => { const k = conf(p); k.m = !k.m; guarda(p, k); aplica(p); pinta(); };
  padrao.onclick = () => { guarda(p, { g: 1, m: false }); r.value = '100'; aplica(p); pinta(); };
  pop.append(el('b', null, 'Som de ' + p.name), el('small', null, 'Só muda o que você ouve. ' + p.name + ' não fica sabendo.'));
  if (!IOS) { lin.append(r, o); pop.append(lin); bts.append(mudo, padrao); } else { pop.append(el('small', null, 'No iPhone o volume é o do aparelho; aqui dá para silenciar.')); bts.append(mudo); }
  pop.append(bts); pop.onclick = (e) => e.stopPropagation(); pinta();
  if (t.classList.contains('big')) t.append(pop);
  else { $('#game').append(pop); const q = bt.getBoundingClientRect(); pop.style.top = Math.round(q.bottom + 10) + 'px'; pop.style.left = Math.round(clamp(q.right - 250, 8, innerWidth - 258)) + 'px'; }
  setTimeout(() => (IOS ? mudo : r).focus(), 30);
}
document.addEventListener('pointerdown', (e) => { if (pop && !pop.contains(e.target) && !(e.target.closest && e.target.closest('.tc .vol'))) fechaPop(); }, true);

/* ---------- botões de cada quadradinho ---------- */
const donoDe = (t) => { for (const p of S.peers.values()) if (p.tile && p.tile.t === t) return p; return null; };
const cheio = () => document.fullscreenElement || document.webkitFullscreenElement || null;
const saiCheio = () => { try { const f = document.exitFullscreen || document.webkitExitFullscreen; if (cheio() && f) f.call(document); } catch (e) {} };
function veste(t) {
  if (!t || !t.classList || !t.classList.contains('tile') || t.querySelector('.tc')) return;
  const bar = el('div', 'tc'), bt = (cls, rotulo, html, f) => { const b = el('button', cls); b.type = 'button'; b.title = rotulo; b.setAttribute('aria-label', rotulo); b.innerHTML = html; b.onclick = (e) => { e.stopPropagation(); f(b); }; return b; };
  const volta = bt('volta', 'Voltar ao tamanho normal (Esc)', I.volta + '<span>Voltar ao normal</span>', () => { fechaPop(); saiCheio(); t.classList.remove('big'); });
  const vol = bt('vol', 'Som desta pessoa, só para você', I.vol + '<span>Som</span>', (b) => { const p = donoDe(t); if (p) abrePop(p, t, b); });
  const amp = bt('amp', 'Ampliar', I.amp, () => { fechaPop(); t.classList.add('big'); });
  const cheia = bt('cheia', 'Tela cheia', I.cheia + '<span>Tela cheia</span>', () => {
    if (cheio()) return saiCheio();
    const v = t.querySelector('video'), f = t.requestFullscreen || t.webkitRequestFullscreen;
    try { if (f) { const r = f.call(t); if (r && r.catch) r.catch(() => {}); } else if (v && v.webkitEnterFullscreen) v.webkitEnterFullscreen(); } catch (e) {}
  });
  const tams = el('div', 'tams'); tams.setAttribute('role', 'group'); tams.setAttribute('aria-label', 'Tamanho da tela');
  [['p', 'P', 'Tela pequena, no canto'], ['m', 'M', 'Tela média'], ['g', 'G', 'Tela grande']].forEach(([k, txt, rot]) => { const b = bt('tm' + k, rot, txt, () => { fechaPop(); poeTam(t, k, true); }); b.dataset.k = k; tams.append(b); });
  const p = donoDe(t); bar.append(volta, tams); if (p) bar.append(vol); bar.append(amp, cheia); t.append(bar);
  // ao ampliar (pelo botão ou tocando no quadradinho) entra no último tamanho escolhido; ao voltar, perde o tamanho
  new MutationObserver(() => { const g = t.classList.contains('big'); if (g && !/\btam-/.test(t.className)) poeTam(t, store.get('telaTam', 'm')); else if (!g && /\btam-/.test(t.className)) t.classList.remove('tam-p', 'tam-m', 'tam-g'); }).observe(t, { attributes: true, attributeFilter: ['class'] });
  bar.addEventListener('pointerdown', (e) => e.stopPropagation());
  if (p) aplica(p);
}
function poeTam(t, k, guarda) {
  if (!/^[pmg]$/.test(k)) k = 'm'; t.classList.remove('tam-p', 'tam-m', 'tam-g'); t.classList.add('tam-' + k);
  t.querySelectorAll('.tc .tams button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'));
  if (guarda) store.set('telaTam', k);
}
const todos = () => { const c = $('#tiles'); if (c) [...c.children].forEach(veste); };
document.addEventListener('fullscreenchange', () => { document.querySelectorAll('.tile .tc .cheia span').forEach((s) => { s.textContent = cheio() ? 'Sair da tela cheia' : 'Tela cheia'; }); });
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || cheio()) return;
  if (pop) { fechaPop(); return; }
  const g = document.querySelector('.tile.big'); if (g) { e.stopPropagation(); g.classList.remove('big'); }
}, true);
S.on('enter', () => {
  const c = $('#tiles'); if (!c) return; todos();
  new MutationObserver((ms) => { ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) setTimeout(() => veste(n), 0); })); if (pop && !pop.isConnected) fechaPop(); }).observe(c, { childList: true });
  setInterval(todos, 4000);
});

/* ---------- celular no modo economia de bateria ----------
   No modo economia (e no iPhone em Modo de Pouca Energia) o navegador deixa o som parado até um toque, não deixa
   vídeo tocar sozinho e a tela apaga em 30 segundos, o que derruba a chamada. Então: todo toque religa o som e os
   vídeos parados; se algo continuar parado, aparece um botão grande para tocar; e a tela fica acesa enquanto a
   pessoa está numa chamada. */
const AUDIOS = new Set();
['AudioContext', 'webkitAudioContext'].forEach((k) => {
  const Orig = window[k]; if (!Orig || Orig._salinha) return;
  try { const Novo = class extends Orig { constructor(...a) { super(...a); AUDIOS.add(this); } }; Novo._salinha = 1; window[k] = Novo; } catch (e) {}
});
const naChamada = () => { const g = $('#game'); return !!(g && !g.hidden && document.querySelectorAll('#tiles .tile').length > 1); };
const parados = () => {
  const r = [];
  document.querySelectorAll('#tiles audio, #tiles video').forEach((m) => { const st = m.srcObject; if (st && st.getTracks && st.getTracks().some((t) => t.readyState === 'live') && m.paused) r.push(m); });
  return r;
};
function religa() {
  AUDIOS.forEach((c) => { try { if (c.state === 'closed') AUDIOS.delete(c); else if (c.state !== 'running') c.resume().catch(() => {}); } catch (e) {} });
  if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
  parados().forEach((m) => { try { m.play().catch(() => {}); } catch (e) {} });
}
['pointerdown', 'touchend', 'keydown', 'click'].forEach((ev) => addEventListener(ev, () => { religa(); setTimeout(religa, 60); setTimeout(confere, 600); }, true));
function confere() {
  const b = $('#unlock'); if (!b) return;
  const audioParado = [...AUDIOS].some((c) => c.state === 'suspended' || c.state === 'interrupted'), mudo = parados().some((m) => m.tagName === 'AUDIO');
  const precisa = naChamada() && !document.hidden && (mudo || audioParado);
  if (precisa) { if (b.hidden || !b.dataset.energia) { b.dataset.energia = '1'; b.textContent = 'Toque aqui para ouvir e falar na chamada'; b.hidden = false; } }
  else if (b.dataset.energia) { b.hidden = true; delete b.dataset.energia; }
}
setInterval(() => { if (naChamada()) { religa(); confere(); } }, 2500);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { religa(); setTimeout(confere, 800); } segura(); });
// tela acesa durante a chamada (onde o navegador deixa): evita que o celular apague a tela e corte a conversa
let trava = null, pedindo = false;
async function segura() {
  const quer = naChamada() && !document.hidden;
  if (!quer) { if (trava) { try { trava.release(); } catch (e) {} trava = null; } return; }
  if (trava || pedindo || !navigator.wakeLock || !navigator.wakeLock.request) return;
  pedindo = true;
  try { trava = await navigator.wakeLock.request('screen'); trava.addEventListener('release', () => { trava = null; }); } catch (e) { trava = null; }
  pedindo = false;
}
setInterval(segura, 5000); addEventListener('pagehide', () => { if (trava) { try { trava.release(); } catch (e) {} trava = null; } });
})();

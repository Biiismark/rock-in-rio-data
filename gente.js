// Gente: achar e chamar pessoas, saber quem está ouvindo você, "não me chamem" com hora para acabar, e gestos do boneco.
// Os gestos são feitos pela Canequinha, mascote própria da Salinha (gestos.png).
(() => {
const S = window.SALINHA; if (!S || window.SALINHA_GENTE) return; window.SALINHA_GENTE = 1;
const { $, el } = S, ESTADO = [['Disponível', '#5fd39c'], ['Focado', '#f2b84b'], ['Em reunião', '#ef5b5b'], ['Volto já', '#9aa0b8']];
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const hora = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const sala = (z) => { try { return (window.SALINHA_NOME_SALA && window.SALINHA_NOME_SALA(z.name)) || z.name; } catch (e) { return z.name; } };
const css = el('style'); css.textContent = `
#people{width:340px;max-height:min(620px,calc(100dvh - 120px))}#people>h3{display:none}#plist{max-height:none;flex:1;min-height:0;padding:4px 10px 10px}
.gt-topo{display:flex;flex-direction:column;gap:9px;padding:12px 12px 8px;border-bottom:1px solid var(--line)}.gt-topo input{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:inherit;font:700 16px Nunito,system-ui,sans-serif;outline:0}.gt-topo input:focus{border-color:#f2b84b}
.gt-ouve{font:700 13px/1.35 Nunito,system-ui,sans-serif;color:#aab0c8}.gt-ouve b{color:#7fe0b2}.gt-foco{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.gt-foco span{flex:1 1 100%;font:800 13px Nunito,system-ui,sans-serif}
.gt-foco button{flex:1;min-height:34px;border:0;border-radius:10px;background:#2b3048;color:#f3f1ea;font:800 12.5px Nunito,system-ui,sans-serif;cursor:pointer;padding:0 8px;white-space:nowrap}.gt-foco button:hover{background:#3a4164}.gt-foco.on{padding:9px 10px;border-radius:12px;background:rgba(90,169,230,.18);border:1px solid #5aa9e6}.gt-foco.on span{flex:1}.gt-foco.on button{flex:none}
#plist div.gt-p{display:grid;grid-template-columns:38px 1fr auto;gap:2px 10px;align-items:center;padding:8px 4px;border-radius:12px;cursor:pointer}#plist div.gt-p:hover{background:rgba(255,255,255,.05)}
#plist .gt-f{position:relative;grid-row:1/3;width:38px;height:38px;padding:0;border-radius:50%;background:var(--c,#444) center/cover;display:grid;place-items:center;font:900 16px Nunito,system-ui,sans-serif;color:#fff}#plist .gt-f i{position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border:2px solid #1b1f2e;border-radius:50%}
#plist .gt-p b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:800 14.5px Nunito,system-ui,sans-serif}#plist .gt-p small{margin:0;grid-column:2;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#aab0c8;font-weight:700;font-size:12.5px}
#plist .gt-ac{grid-column:3;grid-row:1/3;display:flex;gap:5px;padding:0}#plist .gt-ac button{min-width:40px;height:34px;border:0;border-radius:10px;padding:0 9px;background:#2b3048;color:#f3f1ea;font:800 12.5px Nunito,system-ui,sans-serif;cursor:pointer}#plist .gt-ac button:hover{background:#f2b84b;color:#231a05}
#plist h4{margin:10px 4px 2px;font:800 12.5px Nunito,system-ui,sans-serif;color:#aab0c8}#plist p{margin:14px 6px;color:#aab0c8;font:700 13.5px Nunito,system-ui,sans-serif}
#gtOuve{position:absolute;left:12px;bottom:18px;z-index:10;max-width:min(300px,calc(50vw - 390px));min-width:150px;padding:8px 13px;border:1px solid rgba(95,211,156,.45);border-radius:12px;background:rgba(20,22,31,.88);color:#dff7ea;font:800 13px/1.25 Nunito,system-ui,sans-serif;text-align:left;cursor:pointer}#gtOuve.mudo{border-color:rgba(255,255,255,.18);color:#c3c8da}
@media (pointer:coarse),(max-width:1100px){#gtOuve{display:none}}
#gtMenu{position:absolute;right:66px;z-index:14;display:grid;grid-template-columns:repeat(3,88px);gap:6px;padding:8px;border-radius:14px;background:rgba(20,22,31,.97);border:1px solid rgba(255,255,255,.12);box-shadow:0 14px 34px rgba(0,0,0,.5)}
#gtMenu button{display:flex;flex-direction:column;align-items:center;gap:5px;padding:8px 2px 7px;border:0;border-radius:10px;background:#262b40;color:#f3f1ea;font:800 12px Nunito,system-ui,sans-serif;cursor:pointer}#gtMenu button:hover,#gtMenu button:focus-visible{background:#3a4164;outline:2px solid #f2b84b}#gtMenu i{width:68px;height:68px;background:url(gestos.png) 0 var(--l)/544px 408px;animation:gtAnda .84s steps(8) infinite}@keyframes gtAnda{from{background-position-x:0}to{background-position-x:-544px}}@media (prefers-reduced-motion:reduce){#gtMenu i{animation:none}}
#gtMenu{max-height:calc(100dvh - 24px);overflow-y:auto}#gtMenu em{grid-column:1/-1;font:900 13px Nunito,system-ui,sans-serif;color:#ffd066;padding:4px 4px 0}#gtMenu canvas,#gtDanca canvas{width:72px;height:72px;display:block}
#gtDanca{position:absolute;left:50%;bottom:96px;transform:translateX(-50%);z-index:26;width:min(360px,calc(100vw - 20px));box-sizing:border-box;padding:12px;border-radius:20px;background:rgba(22,25,38,.98);border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 44px rgba(0,0,0,.6);color:#f3f1ea;font:800 14px Nunito,system-ui,sans-serif;text-align:center}#gtDanca .tt{display:flex;align-items:center;justify-content:space-between;margin-bottom:9px;font-size:16.5px}#gtDanca .x{width:36px;height:36px;border:0;border-radius:10px;background:rgba(255,255,255,.1);color:#f3f1ea;font-weight:900}#gtDanca .ln{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#gtDanca .dn{display:flex;flex-direction:column;align-items:center;gap:3px;padding:9px 2px 10px;border:0;border-radius:14px;background:#2b3150;color:#f3f1ea;font:800 14.5px Nunito,system-ui,sans-serif;cursor:pointer}#gtDanca .dn:active{background:#f2b84b;color:#231a05}#gtDanca small{display:block;margin-top:9px;color:#aab0c8;font-size:13px}#gtDanca .pr{width:100%;min-height:42px;margin-top:9px;border:0;border-radius:12px;background:#4a2734;color:#ffb3b8;font:800 14.5px Nunito,system-ui,sans-serif}
#people .gt-tr{min-height:42px;border:0;border-radius:12px;background:linear-gradient(135deg,#ffe08a,#f2b84b);color:#3a2500;font:900 14px Nunito,system-ui,sans-serif;cursor:pointer}#people .gt-tr[hidden]{display:none}
#bGesto{background:linear-gradient(160deg,#7fd3e8,#3a8fc4)!important;color:#fff!important}
#gtChama{position:absolute;left:50%;top:76px;transform:translateX(-50%);z-index:24;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 24px);padding:12px 12px 12px 16px;border-radius:16px;background:rgba(34,26,10,.97);border:2px solid #f2b84b;box-shadow:0 18px 40px rgba(0,0,0,.5);color:#f3f1ea;font:800 14.5px Nunito,system-ui,sans-serif}#gtChama button{min-height:36px;border:0;border-radius:10px;padding:0 13px;background:#3a3f52;color:#f3f1ea;font:800 13.5px Nunito,system-ui,sans-serif;cursor:pointer}#gtChama button.s{background:#f2b84b;color:#231a05}`;
document.head.append(css);

// ---------- gestos ----------
// a Canequinha, mascote própria da Salinha: gestos.png tem 6 linhas (gestos) por 8 quadros de 136 px
const TAM = 136, QUADROS = 8, PASSO = 105, folha = new Image(); let folhaOk = false; folha.onload = () => { folhaOk = true; }; folha.src = 'gestos.png';
const GESTOS = [['oi', 'Acenar'], ['danca', 'Dançar'], ['festa', 'Confete'], ['amor', 'Amei'], ['riso', 'Rindo'], ['duvida', 'Dúvida']], DUR = 3200, LINHA = {}; GESTOS.forEach(([k], i) => { LINHA[k] = i; });
// três passos de dança: usam as próprias poses do boneco (virar, andar no lugar, pular) e seguem até a pessoa andar ou tocar de novo
const DANCAS = [['danca1', 'Passinho'], ['danca2', 'Giro'], ['danca3', 'Pulinho']], ehDanca = (e) => /^danca[123]$/.test(e), DUR_D = 60000, BATIDA = 480;
function passo(e, ms) {      // devolve lado, altura, giro, amassar, direção e se mexe as pernas
  const b = ms / BATIDA, n = Math.floor(b), f = b - n, salto = Math.sin(f * Math.PI);
  if (e === 'danca1') { const v = n % 4, d = v < 2 ? 1 : -1, x = v === 0 ? f : v === 1 ? 1 : v === 2 ? 1 - f : 0; return { x: (x - 0.5) * 0.62, y: salto * 0.09, g: d * 0.09 * salto, s: 1 + 0.05 * salto, dir: v % 2 ? 'down' : d > 0 ? 'right' : 'left', anda: true }; }
  if (e === 'danca2') { const v = n % 4; if (v < 2) { const q = Math.floor((v + f) * 4) % 4; return { x: 0, y: 0.07 * salto, g: 0, s: 1.03, dir: ['down', 'right', 'up', 'left'][q], anda: false }; } return { x: (v === 2 ? -0.1 : 0.1) * salto, y: 0.2 * salto, g: (v === 2 ? -0.13 : 0.13) * salto, s: 1 + 0.08 * salto, dir: 'down', anda: v === 3 }; }
  const v = n % 4; return { x: [0, 0.16, 0, -0.16][v] * salto, y: 0.34 * salto, g: [0, 0.16, 0, -0.16][v] * salto, s: f < 0.14 || f > 0.9 ? 0.88 : 1.07, dir: v === 1 ? 'right' : v === 3 ? 'left' : 'down', anda: true };
}
const temGesto = (e) => ehDanca(e) || typeof e === 'string' && Object.prototype.hasOwnProperty.call(LINHA, e);
let ultimo = 0;
function mostra(p, e) { p._gesto = { e, t: performance.now() }; if (e === 'festa' && S.festa && !calmo) S.festa(p, 'gesto', ''); }
function faz(e) {
  const me = S.me(); if (!me || !temGesto(e)) return; const t = Date.now(); if (t - ultimo < (ehDanca(e) ? 350 : 1200)) return; ultimo = t;
  if (ehDanca(e) && me.sit) { S.toast('Levante primeiro para dançar.', 3000); }
  mostra(me, e); if (!me.ghost) S.send({ k: 'gst', e }); fechaMenu();
}
// a dança mexe só o desenho do boneco (não o lugar dele), em passos marcados
const antes = S.antesBoneco, depois = S.depoisBoneco;
S.antesBoneco = function (c, p, fx, fy, now) {
  if (antes) { try { antes.apply(this, arguments); } catch (x) {} }
  const g0 = p._gesto; p._girou = 0; p._dir0 = null;
  if (g0 && ehDanca(g0.e)) {
    const ms = now - g0.t; if (p.moving || ms > DUR_D) { p._gesto = null; return; } if (arguments[5]) return; const q = passo(g0.e, Math.max(0, ms)); p._dir0 = [p.dir, p.moving]; p.dir = q.dir; p.moving = q.anda && !calmo; if (calmo) return;
    c.save(); p._girou = 1; c.translate(fx + q.x, fy - q.y); c.rotate(q.g); c.scale(2 - q.s, q.s); c.translate(-fx, -fy); return;
  }
  const g = p._gesto; if (!g || g.e !== 'danca' || calmo || p.moving) return; const k = Math.floor((now - g.t) / 130); if (now - g.t > DUR) return;
  const lado = [0, 1, 0, -1][k % 4], alto = k % 2 ? 0.1 : 0; c.save(); p._girou = 1; c.translate(fx + lado * 0.07, fy - alto); c.rotate(lado * 0.11); c.scale(k % 2 ? 0.96 : 1.05, k % 2 ? 1.05 : 0.95); c.translate(-fx, -fy);
};
S.depoisBoneco = function (c, p, fx, fy, now) {
  if (p._dir0) { p.dir = p._dir0[0]; p.moving = p._dir0[1]; p._dir0 = null; } if (p._girou) { c.restore(); p._girou = 0; } if (depois) { try { depois.apply(this, arguments); } catch (x) {} }
  const g = p._gesto; if (!g) return; const e = now - g.t; if (ehDanca(g.e)) { notas(c, fx, fy, e); return; } if (e > DUR) { p._gesto = null; return; }
  if (!folhaOk) return;
  // figurinha grande ao lado do boneco: salta ao aparecer, fica animando e some
  const q = Math.min(1, e / 260), pula = calmo ? 1 : q < 1 ? 1 + 2.2 * Math.pow(q - 1, 3) + 1.2 * Math.pow(q - 1, 2) : 1, sai = Math.min(1, (DUR - e) / 220), z = 1.5 * pula, x = fx + 0.98, y = fy - 0.42, n = calmo ? 3 : Math.floor(e / PASSO) % QUADROS;
  c.save(); c.globalAlpha *= sai; c.fillStyle = 'rgba(15,17,26,.22)'; c.beginPath(); c.ellipse(x, y - 0.03, 0.42 * pula, 0.1, 0, 0, 7); c.fill(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(folha, n * TAM, LINHA[g.e] * TAM, TAM, TAM, x - z / 2, y - z * 0.93, z, z); c.restore();
};
// notinhas em pixel que sobem enquanto dança
const NOTA = ['0110', '0111', '0101', '0100', '1100', '1100'];
function notas(c, fx, fy, ms) {
  if (calmo) return; const u = 0.045; for (let i = 0; i < 2; i++) { const k = (ms / 1500 + i * 0.5) % 1, l = i ? 1 : -1, x = fx + l * (0.52 + 0.1 * Math.sin(k * 7)), y = fy - 0.7 - k * 0.9; c.save(); c.globalAlpha *= k < 0.15 ? k / 0.15 : 1 - Math.max(0, k - 0.6) / 0.4; NOTA.forEach((r, j) => { for (let q = 0; q < 4; q++) if (r[q] === '1') { c.fillStyle = '#1b1530'; c.fillRect(x + q * u + u * 0.5, y + j * u + u * 0.5, u, u); } }); c.fillStyle = i ? '#ff8ad6' : '#7fe3ff'; NOTA.forEach((r, j) => { for (let q = 0; q < 4; q++) if (r[q] === '1') c.fillRect(x + q * u, y + j * u, u * 1.02, u * 1.02); }); c.restore(); }
}
// escolha da dança: o seu próprio boneco dançando em cada botão
let gira = 0;
function amostra(cv, e) { const c = cv.getContext('2d'), t0 = performance.now(), roda = () => { if (!cv.isConnected) return; const me = S.me(), t = performance.now(); if (me) { const q = passo(e, calmo ? 0 : t - t0), v = S.visualAdm && S.visualAdm(me), PS = window.SALINHA_PESSOAS; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(78, 0, 0, 78, 80, 146); c.translate(q.x * 0.8, -q.y); c.rotate(q.g); c.scale(2 - q.s, q.s); try { if (!(v && PS && PS.adm && PS.adm(c, 0, 0, me.look || {}, q.dir, t, q.anda, false, v))) window.SALINHA_AVATAR.draw(c, 0, 0, me.look, q.dir, t, q.anda, false); } catch (x) {} } requestAnimationFrame(roda); }; requestAnimationFrame(roda); }
const dancando = () => { const m = S.me(); return !!(m && m._gesto && ehDanca(m._gesto.e)); };
const paraDanca = () => { const m = S.me(); if (!dancando()) return; m._gesto = null; if (!m.ghost) S.send({ k: 'gst', e: 'para' }); };
const cartoes = () => DANCAS.map(([k, n], i) => { const q = el('button', 'dn'), cv = el('canvas'); cv.width = cv.height = 160; q.type = 'button'; q.title = n + ' (tecla ' + (i + 7) + ')'; q.append(cv, n); q.onclick = () => { faz(k); const d = $('#gtDanca'); if (d) d.remove(); }; amostra(cv, k); return q; });
S.dancas = () => {
  const v = $('#gtDanca'); if (v) { v.remove(); return; } fechaMenu(); S.closePops(); const d = el('div'), t = el('div', 'tt'), l = el('div', 'ln'), x = el('button', 'x', '✕'); d.id = 'gtDanca'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Escolha uma dança'); x.type = 'button'; x.setAttribute('aria-label', 'Fechar'); x.onclick = () => d.remove();
  t.append(el('b', null, 'Escolha uma dança'), x); l.append(...cartoes()); d.append(t, l, el('small', null, 'Você dança até andar.')); if (dancando()) { const p = el('button', 'pr', 'Parar de dançar'); p.type = 'button'; p.onclick = () => { paraDanca(); d.remove(); }; d.append(p); } $('#game').append(d);
};
document.addEventListener('pointerdown', (e) => { const d = $('#gtDanca'); if (d && !d.contains(e.target) && !(e.target.closest && e.target.closest('.dancar'))) d.remove(); }, true);
const fechaMenu = () => { const m = $('#gtMenu'); if (m) m.remove(); };
function menu() {
  if ($('#gtMenu')) { fechaMenu(); return; } S.closePops(); const m = el('div'), b = $('#bGesto'), G = $('#game').getBoundingClientRect(), r = b.getBoundingClientRect(); m.id = 'gtMenu'; m.setAttribute('role', 'menu');
  GESTOS.forEach(([k, n], i) => { const q = el('button'), c = el('i'); q.type = 'button'; q.setAttribute('role', 'menuitem'); q.title = n + ' (tecla ' + (i + 1) + ')'; c.style.setProperty('--l', -i * 68 + 'px'); q.append(c, n); q.onclick = () => faz(k); m.append(q); }); m.append(el('em', null, 'Danças'), ...cartoes());
  $('#game').append(m); m.style.right = Math.round(G.right - r.left + 10) + 'px'; m.style.top = Math.round(Math.max(8, Math.min(G.height - m.offsetHeight - 8, r.top - G.top + r.height / 2 - m.offsetHeight / 2))) + 'px'; const p = m.querySelector('button'); if (p) p.focus();
}
function botao() {
  const canto = $('#canto'); if (!canto || $('#bGesto')) return; const b = el('button'); b.id = 'bGesto'; b.type = 'button'; b.title = 'Gestos e danças (1 a 9)'; b.dataset.rotulo = 'Gestos'; b.setAttribute('aria-label', 'Gestos do boneco');
  b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11M11 11V4.8a1.5 1.5 0 0 1 3 0V11M14 11V6.5a1.5 1.5 0 0 1 3 0V14a6.5 6.5 0 0 1-6.5 6.5c-2.6 0-4-1.2-5.2-3.3L3.4 13.6a1.5 1.5 0 0 1 2.6-1.5L8 14.6"/></svg>';
  b.onclick = (e) => { e.stopPropagation(); menu(); }; const s = $('#bSoco'), aj = $('#bAjuda'); if (s) s.after(b); else if (aj) aj.before(b); else canto.append(b);
}
document.addEventListener('pointerdown', (e) => { const m = $('#gtMenu'); if (m && !m.contains(e.target) && !(e.target.closest && e.target.closest('#bGesto'))) fechaMenu(); }, true);
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') fechaMenu(); const g = $('#game'); if (!g || g.hidden || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !/^Digit[1-9]$/.test(e.code)) return;
  const a = document.activeElement; if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) return; const J = window.SALINHA_JOGOS; if (J && J.aberto && J.aberto()) return; { const n = +e.code.slice(5) - 1; faz((n < 6 ? GESTOS[n] : DANCAS[n - 6])[0]); }
});

// ---------- quem me ouve ----------
const ouvem = () => [...S.peers.values()].filter((p) => p.known && !p.bot && p.linked && !p.parado);
const micLigado = () => { const b = $('#bMic'); return !!b && !b.classList.contains('off'); };
const junta = (l) => { const n = l.map((p) => p.name); return n.length < 3 ? n.join({ en: ' and ', es: ' y ' }[window.SALINHA_IDIOMA] || ' e ') : n.slice(0, 2).join(', ') + ' e mais ' + (n.length - 2); };
function frase() { const l = ouvem(); if (!l.length) return ['', 'Ninguém está perto para ouvir você.']; return micLigado() ? [(l.length === 1 ? 'Ouve você agora: ' : 'Ouvem você agora: ') + junta(l), ''] : ['', junta(l) + (l.length === 1 ? ' está' : ' estão') + ' na conversa, mas o seu microfone está desligado.']; }
let chip = null;
function atualizaChip() {
  const g = $('#game'); if (!g || g.hidden) return; const l = ouvem(); if (!l.length) { if (chip) { chip.remove(); chip = null; } }
  else { if (!chip) { chip = el('button'); chip.id = 'gtOuve'; chip.type = 'button'; chip.onclick = () => { const b = $('#bPpl'); if (b) b.click(); }; g.append(chip); } const f = frase(), t = f[0] || f[1]; if (chip.textContent !== t) chip.textContent = t; chip.classList.toggle('mudo', !micLigado()); }
  const o = $('.gt-ouve'); if (o && !$('#people').hidden) { const f = frase(), k = f.join('|'); if (o.dataset.k !== k) { o.dataset.k = k; o.textContent = ''; o.append(f[0] ? el('b', null, f[0]) : f[1]); } }
}

// ---------- não me chamem ----------
let boxFoco = null, focoK = '';
function pintaFoco() {
  if (!boxFoco || !S.foco) return; const on = S.foco.on(), ate = S.foco.ate(), k = on + '|' + ate; if (k === focoK) return; focoK = k; boxFoco.textContent = ''; boxFoco.classList.toggle('on', on); const b = (t, fn) => { const q = el('button', null, t); q.type = 'button'; q.onclick = () => { fn(); focoK = ''; pintaFoco(); }; boxFoco.append(q); };
  if (on) { boxFoco.append(el('span', null, 'Não me chamem' + (ate ? ' até ' + hora(ate) : ' (até você desligar)'))); b('Desligar', () => S.foco.desliga()); }
  else { boxFoco.append(el('span', null, 'Não me chamem por')); [['30 min', 30], ['1 hora', 60], ['2 horas', 120], ['Sem fim', 0]].forEach(([t, m]) => b(t, () => S.foco.liga(m))); }
}

// ---------- lista de pessoas ----------
let busca = null;
function topo() {
  const pop = $('#people'); if (!pop || pop.querySelector('.gt-topo')) return; const t = el('div', 'gt-topo'); busca = el('input'); busca.type = 'search'; busca.placeholder = 'Buscar pessoa ou sala'; busca.setAttribute('aria-label', busca.placeholder); busca.maxLength = 40; busca.oninput = () => lista();
  busca.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') S.closePops(); if (e.key === 'Enter') { const p = $('#plist .gt-ac button'); if (p) p.click(); } });
  boxFoco = el('div', 'gt-foco'); const bT = el('button', 'gt-tr', 'Trazer todos até mim'); bT.type = 'button'; bT.onclick = () => { if (!bT.dataset.s) { bT.dataset.s = 1; bT.textContent = 'Toque de novo para trazer todos'; setTimeout(() => { delete bT.dataset.s; bT.textContent = 'Trazer todos até mim'; }, 4000); return; } S.puxa(null); }; t.append(busca, el('div', 'gt-ouve'), boxFoco, bT); pop.prepend(t); focoK = ''; pintaFoco();
}
function lista() {
  topo(); const L = $('#plist'); if (!L) return; const bT = $('#people .gt-tr'); if (bT) bT.hidden = !souAdm(); const me = S.me(), q = norm(busca && busca.value), y = L.scrollTop; L.textContent = ''; atualizaChip(); pintaFoco();
  const todos = [me, ...S.peers.values()].filter(Boolean).map((p) => { const eu = p === me, m = eu ? S.meta : p.meta || {}, z = eu || p.known ? S.areaOf(p.x, p.y) : null, pf = m.perfil || {}, f = m.pl && m.pl.f; return { p, eu, m, lugar: z ? sala(z) : eu || p.known ? 'Corredor' : 'Chegando…', cargo: pf.cargo || '', st: p.bot ? ['Demonstração', '#9aa0b8'] : S.mudoTodos && S.mudoTodos(p) ? ['Silenciado pelo dono', '#e5484d'] : m.priv ? ['Em ligação', '#8b7cf6'] : f ? ['Em foco' + (m.pl.fa ? ' até ' + hora(m.pl.fa) : ''), '#5aa9e6'] : ESTADO[Math.min(3, Math.max(0, pf.st | 0))] }; });
  const acha = todos.filter((o) => !q || norm(o.p.name + ' ' + o.cargo + ' ' + o.lugar).includes(q)).sort((a, b) => b.eu - a.eu || norm(a.p.name).localeCompare(norm(b.p.name)));
  acha.forEach(({ p, eu, m, lugar, st, cargo }) => {
    const r = el('div', 'gt-p'), f = el('div', 'gt-f'), d = el('i'), ac = el('div', 'gt-ac'); r.tabIndex = 0; r.setAttribute('role', 'button'); f.style.setProperty('--c', window.SALINHA_AVATAR && window.SALINHA_AVATAR.color ? window.SALINHA_AVATAR.color(p.look) : '#4a5170');
    if (typeof m.foto === 'string' && (/^https:\/\/[^"'()\s\\]+$/.test(m.foto) || /^\/perfil-[a-z]{2,16}\.webp$/.test(m.foto))) f.style.backgroundImage = 'url("' + m.foto + '")'; else f.append((p.name || '?').trim().charAt(0).toUpperCase());
    d.style.background = st[1]; f.append(d); r.append(f, el('b', null, p.name + (eu ? ' (você)' : '')), el('small', null, [st[0], lugar, cargo].filter(Boolean).join(', ')));
    if (!eu && p.known) { const bt = (t, l, fn) => { const b = el('button', null, t); b.type = 'button'; b.title = l; b.setAttribute('aria-label', l); b.onclick = (e) => { e.stopPropagation(); fn(); }; ac.append(b); }; bt('Ir', 'Ir até ' + p.name, () => { S.goTo(p.x, p.y); S.closePops(); }); if (!p.bot) { if (souAdm()) bt('Trazer', 'Trazer ' + p.name + ' até você agora', () => S.puxa(p)); else bt('Chamar', 'Chamar ' + p.name + ' até você', () => chama(p)); } r.append(ac); }
    r.onclick = () => S.abreCartao(p); r.onkeydown = (e) => { if (e.target === r && e.key === 'Enter') S.abreCartao(p); }; L.append(r);
  });
  const salas = q ? S.map().zones.filter((z) => norm(sala(z) + ' ' + z.name).includes(q)).slice(0, 8) : []; if (salas.length) L.append(el('h4', null, 'Salas'));
  salas.forEach((z) => { const n = todos.filter((o) => (o.eu || o.p.known) && S.areaOf(o.p.x, o.p.y) === z).length, r = el('div', 'gt-p'), f = el('div', 'gt-f', '⌂'), ac = el('div', 'gt-ac'), b = el('button', null, 'Ir'); f.style.setProperty('--c', '#3a4164'); f.style.borderRadius = '10px'; b.type = 'button'; const vai = () => { S.goToZone(z); S.closePops(); }; b.onclick = (e) => { e.stopPropagation(); vai(); }; ac.append(b); r.append(f, el('b', null, sala(z)), el('small', null, n ? n + (n === 1 ? ' pessoa' : ' pessoas') : 'Vazia'), ac); r.onclick = vai; L.append(r); });
  if (!acha.length && !salas.length) L.append(el('p', null, 'Nada com esse nome neste mapa.')); else if (acha.length === 1 && acha[0].eu && !q) L.append(el('p', null, 'Só você está aqui agora. Use Convidar para mandar o link.'));
  L.scrollTop = y;
}
S.listaPessoas = lista;
S.chama = (p) => chama(p);

// ---------- chamar alguém ----------
const jaChamei = {}; let cartao = null, ultCh = {};
function chama(p) {
  const t = Date.now(), o = p.meta && p.meta.pl; if (o && o.f && !(Array.isArray(o.lib) && o.lib.includes(S.me().id))) { S.toast(p.name + ' pediu para ninguém chamar' + (o.fa ? ' até ' + hora(o.fa) : ' agora') + '. Vá até lá e bata na porta, se for importante.', 6000); return; }
  if (t - (jaChamei[p.id] || 0) < 20000) { S.toast(p.name + ' já recebeu o seu chamado. Espere um pouco.'); return; } jaChamei[p.id] = t; S.send({ k: 'chm', to: p.id }); S.toast('Você chamou ' + p.name + '.', 3500); S.closePops();
}
// ---------- ADM traz pessoas para onde ele está ----------
// quem recebe confere se o pedido veio mesmo de um ADM (a prova é checada no servidor por foto.js). "Trazer todos" não tira ninguém de ligação privada nem de foco.
const souAdm = () => !!(S.ehAdm && S.ehAdm(S.me())); let ultPux = 0;
S.puxa = (p) => {
  const me = S.me(); if (!me) return; if (me.ghost) return S.toast('Você está invisível. Fique visível para trazer as pessoas.', 4500); if (!souAdm()) return; const t = Date.now(); if (t - ultPux < 1500) return; ultPux = t; const n = [...S.peers.values()].filter((q) => q.known && !q.bot && !q.ghost).length; if (!p && !n) return S.toast('Não tem mais ninguém aqui agora.', 3500);
  S.send({ k: 'pux', to: p ? p.id : 'todos', x: me.x, y: me.y }); S.toast(p ? 'Você trouxe ' + p.name + ' até aqui.' : 'Você trouxe todo mundo até aqui. Quem está em foco ou em ligação privada fica onde está.', 4000); S.closePops();
};
function vemPara(x, y, todos, adm) {      // lugar livre mais perto, na mesma sala do ADM
  const m = S.map(), z = S.areaOf(x, y), g = new Set([...S.peers.values()].map((p) => p.x + ',' + p.y)), l = []; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const a = x + i, b = y + j, v = (m.g[b] || [])[a]; if ((v !== 0 && v !== 7) || (!i && !j) || (!todos && g.has(a + ',' + b)) || S.areaOf(a, b) !== z) continue; l.push([Math.hypot(i, j * 1.15) + (todos ? 0 : Math.random() * 1.1), a, b]); }
  l.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  // todos ao mesmo tempo: cada um pega o lugar da sua vez na fila (a mesma em todas as telas); se mesmo assim dois caírem juntos, um deles dá um passo
  if (todos) {
    const me = S.me(), fila = [...S.peers.values()].filter((p) => p.id !== adm && !p.bot).map((p) => String(p.id)).concat(String(me.id)).sort(), k = fila.indexOf(String(me.id)), q = l.splice(k, 1)[0]; if (q) l.unshift(q);
    [900, 2200].forEach((t) => setTimeout(() => { const e = S.me(); if (!e || e.path && e.path.length || Math.hypot(e.x - x, e.y - y) > 8) return; const J = [...S.peers.values()].filter((p) => !p.ghost && p.x === e.x && p.y === e.y); if (J.some((p) => p.id === adm || p.bot || String(p.id) < String(e.id))) vemPara(x, y); }, t));
  }
  return l.some(([, a, b]) => S.poeEm(a, b)) || S.poeEm(x, y);
}
S.on('msg', (d, p) => {
  if (!d || !p) return; const me = S.me(); if (!me) return;
  if (d.k === 'pux') {
    if ((d.to !== me.id && d.to !== 'todos') || !(S.ehAdm && S.ehAdm(p)) || !Number.isInteger(d.x) || !Number.isInteger(d.y) || Date.now() - (ultCh['x' + p.id] || 0) < 1000) return; if (d.to === 'todos' && (me.ghost || souAdm() || S.meta.priv || (S.foco && S.foco.on()))) return; ultCh['x' + p.id] = Date.now();
    const J = window.SALINHA_JOGOS; if (J && J.aberto && J.aberto()) J.fechar(); if (vemPara(d.x, d.y, d.to === 'todos', p.id)) { if (J && J.efeito) J.efeito('porta'); const z = S.areaOf(d.x, d.y); S.toast(p.name + ' (ADM) trouxe você até ' + (z ? sala(z) : 'aqui') + '.', 5000); } return;
  }
  if (d.k === 'gst') { if (d.e === 'para') { if (p._gesto && ehDanca(p._gesto.e)) p._gesto = null; return; } if (temGesto(d.e) && (!p._gesto || performance.now() - p._gesto.t > (ehDanca(d.e) ? 250 : 900))) mostra(p, d.e); return; }
  if (d.k === 'chmr' && d.to === me.id) { S.toast(d.r === 'vou' ? p.name + ' está indo até você.' : d.r === 'foco' ? p.name + ' está em foco e pediu para ninguém chamar agora.' : p.name + ' não pode agora.', 5000); return; }
  if (d.k !== 'chm' || d.to !== me.id || Date.now() - (ultCh[p.id] || 0) < 15000) return; ultCh[p.id] = Date.now();
  if (S.foco && S.foco.on() && !S.foco.livre(p.id)) { S.send({ k: 'chmr', to: p.id, r: 'foco' }); return; }
  if (cartao) cartao.remove(); const c = cartao = el('div'), tx = el('span'), b = (t, cl, fn) => { const q = el('button', cl, t); q.type = 'button'; q.onclick = () => { c.remove(); if (cartao === c) cartao = null; fn(); }; c.append(q); }; c.id = 'gtChama'; c.setAttribute('role', 'alert'); tx.append(el('b', null, p.name), ' está chamando você'); c.append(tx);
  b('Ir até lá', 's', () => { S.send({ k: 'chmr', to: p.id, r: 'vou' }); if (S.peers.has(p.id)) S.goTo(p.x, p.y); }); b('Agora não', '', () => S.send({ k: 'chmr', to: p.id, r: 'nao' })); $('#game').append(c);      // fica na tela até a pessoa responder
  const J = window.SALINHA_JOGOS; try { if (J && J.efeito) J.efeito('porta'); } catch (e) {}
});
S.on('enter', () => { fechaMenu(); if (cartao) { cartao.remove(); cartao = null; } setTimeout(botao, 700); setTimeout(botao, 2500); });
setInterval(() => { atualizaChip(); if ($('#people') && !$('#people').hidden) pintaFoco(); }, 700);
})();

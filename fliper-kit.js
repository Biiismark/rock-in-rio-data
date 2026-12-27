// Base única do Fliperama da Salinha: placar, tela de início, pausa, fim, som, controles e efeitos iguais em todos os jogos.
// Cada jogo (fliper-*.html) só diz o próprio cenário, as regras e como desenhar. Feito para a Salinha (código próprio).
(function () {
  'use strict';
  var TOQUE = matchMedia('(pointer:coarse)').matches;
  var css = document.createElement('style');
  css.textContent = [
    '*{box-sizing:border-box}html,body{height:100%}',
    'body{margin:0;overflow:hidden;color:#f3f1ea;font:700 14px Nunito,system-ui,sans-serif;user-select:none;-webkit-user-select:none;background:radial-gradient(ellipse at 50% 0%,var(--f1),var(--f2) 72%);display:flex;flex-direction:column;touch-action:none}',
    'button{font:inherit;color:inherit;border:0;cursor:pointer}button:focus-visible{outline:3px solid #fff;outline-offset:2px}',
    '#topo{flex:none;display:flex;align-items:center;gap:8px;padding:10px 12px 8px}',
    '#topo .n{display:flex;flex-direction:column;line-height:1;min-width:62px;padding:7px 12px;border-radius:12px;background:rgba(0,0,0,.28)}',
    '#topo .n small{font-size:11px;color:rgba(255,255,255,.62);margin-bottom:4px}#topo .n b{font:900 19px "Bricolage Grotesque",Nunito,system-ui,sans-serif;font-variant-numeric:tabular-nums}',
    '#topo .n.p b{color:var(--cor)}#topo .n.sobe b{animation:sobe .28s ease}',
    '#topo i{flex:1}#topo button{width:40px;height:40px;border-radius:12px;background:rgba(0,0,0,.28);display:grid;place-items:center}#topo button:hover{background:rgba(0,0,0,.45)}#topo svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}',
    '@keyframes sobe{40%{transform:scale(1.28)}}',
    '#palco{flex:1;min-height:0;position:relative;display:grid;place-items:center;padding:0 10px 10px}',
    '#c{display:block;border-radius:18px;touch-action:none;box-shadow:0 16px 40px rgba(0,0,0,.38)}',
    '#ctl{flex:none;display:none;justify-content:space-between;align-items:flex-end;gap:10px;padding:0 14px 14px}',
    '#ctl div{display:flex;gap:8px}#ctl .cruz{display:grid;grid-template-columns:repeat(3,56px);gap:6px;margin:0 auto}',
    '#ctl button{min-width:56px;height:52px;padding:0 12px;border-radius:16px;background:rgba(255,255,255,.14);font:900 17px Nunito,system-ui,sans-serif;touch-action:none}',
    '#ctl button.on{background:var(--cor);color:#14161f;transform:translateY(2px)}#ctl button.f{min-width:96px;background:var(--cor);color:#14161f}',
    '@media (pointer:coarse){#ctl.tem{display:flex}}',
    '#cartao{position:absolute;inset:0;display:grid;place-items:center;padding:14px;z-index:5}#cartao[hidden]{display:none}',
    '#cartao>div{width:min(340px,100%);max-height:100%;overflow:auto;padding:22px 22px 20px;border-radius:24px;text-align:center;background:rgba(18,20,30,.93);box-shadow:0 24px 60px rgba(0,0,0,.5);animation:entra .3s cubic-bezier(.2,1.3,.4,1) both}',
    '@keyframes entra{from{opacity:0;transform:translateY(14px) scale(.95)}}',
    '#cartao h1{margin:0;font:900 30px/1.05 "Bricolage Grotesque",Nunito,system-ui,sans-serif;color:var(--cor)}',
    '#cartao p{margin:8px 0 0;font-size:14.5px;line-height:1.4;color:#cfd3e4}#cartao .pt{font:900 54px/1 "Bricolage Grotesque",Nunito,system-ui,sans-serif;margin:12px 0 2px;font-variant-numeric:tabular-nums}',
    '#cartao .nv{display:inline-block;margin-top:10px;padding:5px 14px;border-radius:999px;background:var(--cor);color:#14161f;font-weight:900}',
    '#cartao .bs{display:flex;flex-direction:column;gap:8px;margin-top:18px}#cartao .bs button{padding:14px;border-radius:15px;background:rgba(255,255,255,.1);font:900 16px Nunito,system-ui,sans-serif}#cartao .bs button:first-child{background:var(--cor);color:#14161f}#cartao .bs button:active{transform:translateY(2px)}',
    '#cartao kbd{font:900 12px Nunito,system-ui,sans-serif;padding:2px 8px;border-radius:7px;background:rgba(255,255,255,.14)}',
    '#topo .n{white-space:nowrap}#topo button{flex:none}',
    '@media (max-width:440px){#topo{gap:5px;padding:8px 8px 6px}#topo .n{min-width:0;padding:6px 9px;border-radius:10px}#topo .n b{font-size:16px}#topo .n.r{display:none}#topo button{width:38px;height:38px}#ctl{padding:0 8px 10px;gap:14px}#ctl>div:not(.cruz){flex:1;gap:6px}#ctl>div:not(.cruz) button{flex:1;min-width:0;padding:0 4px}#ctl button.f{flex:2!important}}',
    '@media (prefers-reduced-motion:reduce){#cartao>div,#topo .n.sobe b{animation:none}}'
  ].join('');
  document.head.appendChild(css);
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  var ICO = { som: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>', mudo: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/></svg>', pausa: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>' };

  window.Fliper = function (J) {
    var K = { est: 'inicio', p: 0, rec: 0, t: 0, toque: TOQUE, modo: null, teclas: {}, mouse: { x: J.w / 2, y: J.h / 2, on: false, ja: false } };
    var chave = J.chave, predio = null, extras = {}, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
    try { K.rec = +localStorage.getItem(chave) || 0; } catch (e) {}
    document.title = J.nome + ' · Fliperama da Salinha';
    var R = document.documentElement.style; R.setProperty('--cor', J.cor); R.setProperty('--f1', J.fundo[0]); R.setProperty('--f2', J.fundo[1]);
    // ---------- topo ----------
    var topo = el('div'); topo.id = 'topo';
    function numero(nome, cl) { var n = el('div', 'n' + (cl ? ' ' + cl : '')), b = el('b', null, '0'); n.append(el('small', null, nome), b); topo.append(n); return { n: n, b: b, v: null }; }
    var nP = numero('Pontos', 'p'); (J.hud || []).forEach(function (h) { extras[h] = numero(h); }); var nR = numero('Recorde', 'r');
    topo.append(el('i'));
    var bS = el('button'), bP = el('button'); bS.type = bP.type = 'button'; bP.innerHTML = ICO.pausa; bP.title = 'Pausar (P)'; bP.setAttribute('aria-label', 'Pausar'); topo.append(bS, bP);
    var palco = el('div'); palco.id = 'palco'; var cv = el('canvas'); cv.id = 'c'; var cartao = el('div'); cartao.id = 'cartao'; palco.append(cv, cartao);
    var ctl = el('div'); ctl.id = 'ctl'; document.body.append(topo, palco, ctl);
    var g = cv.getContext('2d'); K.g = g; K.cv = cv;
    function mostra(o, v) { v = typeof v === 'number' ? v.toLocaleString('pt-BR') : v; if (o.v === v) return; o.v = v; o.b.textContent = v; }
    K.hud = function (n, v) { mostra(extras[n], v); };
    K.pontos = function (n) { if (!n) return; K.p += n; mostra(nP, K.p); nP.n.classList.remove('sobe'); void nP.n.offsetWidth; nP.n.classList.add('sobe'); if (K.p > K.rec) mostra(nR, K.p); };
    function avisa(fim) { try { parent.postMessage({ fliper: J.id, pontos: K.p, fim: !!fim }, '*'); } catch (e) {} }
    K.avisa = avisa;
    // ---------- tamanho: o desenho sempre cabe inteiro e fica nítido ----------
    var esc = 1;
    function mede() { var r = palco.getBoundingClientRect(), w = Math.max(80, r.width - 20), h = Math.max(80, r.height - 10), k = Math.min(w / J.w, h / J.h), d = Math.min(2, devicePixelRatio || 1); cv.style.width = J.w * k + 'px'; cv.style.height = J.h * k + 'px'; cv.width = Math.round(J.w * k * d); cv.height = Math.round(J.h * k * d); esc = cv.width / J.w; K.esc = esc; if (J.mediu) J.mediu(K); }
    addEventListener('resize', mede);
    // ---------- som (feito na hora, sem arquivo) ----------
    var AC = null, ruido = null, mudo = false; try { mudo = localStorage.getItem('salinhaFliperMudo') === '1'; } catch (e) {}
    function pintaSom() { bS.innerHTML = mudo ? ICO.mudo : ICO.som; bS.title = (mudo ? 'Ligar' : 'Desligar') + ' o som (M)'; bS.setAttribute('aria-label', bS.title); }
    function trocaSom() { mudo = !mudo; try { localStorage.setItem('salinhaFliperMudo', mudo ? '1' : '0'); } catch (e) {} pintaSom(); if (!mudo) S.nota(660, 0.1); }
    function ac() { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; }
    var S = K.som = {
      nota: function (f, d, tipo, v, f2, at) { if (mudo) return; try { var a = ac(), o = a.createOscillator(), n = a.createGain(), t = a.currentTime + (at || 0); o.type = tipo || 'triangle'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); n.gain.setValueAtTime(0.0001, t); n.gain.exponentialRampToValueAtTime(v || 0.09, t + 0.008); n.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(n); n.connect(a.destination); o.start(t); o.stop(t + d + 0.02); } catch (e) {} },
      batida: function (f, d, v, tipo) { if (mudo) return; try { var a = ac(), t = a.currentTime; if (!ruido) { ruido = a.createBuffer(1, a.sampleRate, a.sampleRate); var q = ruido.getChannelData(0); for (var i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; } var s = a.createBufferSource(), b = a.createBiquadFilter(), n = a.createGain(); s.buffer = ruido; b.type = tipo || 'lowpass'; b.frequency.value = f; n.gain.setValueAtTime(v || 0.2, t); n.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(n); n.connect(a.destination); s.start(t, Math.random() * 0.5, d + 0.02); } catch (e) {} },
      ponto: function (n) { S.nota(520 * Math.pow(1.0595, Math.min(14, n || 0)), 0.12, 'triangle', 0.1); },
      ganho: function () { [523, 659, 784, 1047].forEach(function (f, i) { S.nota(f, 0.18, 'triangle', 0.09, 0, i * 0.075); }); },
      perde: function () { [392, 330, 262].forEach(function (f, i) { S.nota(f, 0.26, 'triangle', 0.1, 0, i * 0.15); }); S.batida(300, 0.3, 0.22); }
    };
    pintaSom(); bS.onclick = function () { trocaSom(); bS.blur(); };
    // ---------- efeitos: partículas, texto que sobe e tremida ----------
    var pt = [], tx = [], treme = 0;
    K.solta = function (x, y, cor, n, o) { o = o || {}; for (var i = 0; i < (n || 10) && pt.length < 260; i++) { var a = Math.random() * 6.283, v = (o.v || 120) * (0.3 + Math.random()); pt.push({ x: x, y: y, vx: Math.cos(a) * v + (o.vx || 0), vy: Math.sin(a) * v + (o.vy || 0), g: o.g == null ? 260 : o.g, r: (o.r || 3) * (0.5 + Math.random()), t: 0, d: (o.d || 0.6) * (0.6 + Math.random() * 0.8), cor: Array.isArray(cor) ? cor[i % cor.length] : cor, q: !!o.q, a: a }); } };
    K.texto = function (x, y, s, cor, tam) { tx.push({ x: Math.max(30, Math.min(J.w - 30, x)), y: Math.max(24, y), s: s, cor: cor || '#fff', tam: tam || 18, t: 0 }); };
    K.treme = function (f) { if (!calmo) treme = Math.max(treme, f); };
    function efeitos(dt) { var i, p; for (i = pt.length - 1; i >= 0; i--) { p = pt[i]; p.t += dt; if (p.t >= p.d) { pt.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; } for (i = tx.length - 1; i >= 0; i--) { tx[i].t += dt; if (tx[i].t > 0.95) tx.splice(i, 1); } treme = Math.max(0, treme - dt * 26); }
    function pintaEfeitos() {
      pt.forEach(function (p) { g.globalAlpha = Math.min(1, (1 - p.t / p.d) * 1.6); g.fillStyle = p.cor; if (p.q) { g.save(); g.translate(p.x, p.y); g.rotate(p.a + p.t * 7); g.fillRect(-p.r, -p.r * 0.7, p.r * 2, p.r * 1.4); g.restore(); } else { g.beginPath(); g.arc(p.x, p.y, p.r * (1 - p.t / p.d * 0.5), 0, 7); g.fill(); } });
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      tx.forEach(function (o) { var k = Math.min(1, o.t / 0.12); g.globalAlpha = o.t > 0.6 ? Math.max(0, 1 - (o.t - 0.6) / 0.35) : 1; g.font = '900 ' + o.tam * (0.6 + 0.4 * k) + 'px Nunito, system-ui, sans-serif'; g.lineWidth = 4; g.strokeStyle = 'rgba(12,14,22,.75)'; g.strokeText(o.s, o.x, o.y - o.t * 30); g.fillStyle = o.cor; g.fillText(o.s, o.x, o.y - o.t * 30); });
      g.globalAlpha = 1;
    }
    // utilidades de desenho
    K.rr = function (x, y, w, h, r, cor) { if (cor) g.fillStyle = cor; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    K.mistura = function (a, b, k) { var n = function (h, i) { return parseInt(h.substr(1 + i * 2, 2), 16); }, o = [0, 1, 2].map(function (i) { return Math.round(n(a, i) + (n(b, i) - n(a, i)) * k); }); return 'rgb(' + o.join() + ')'; };
    K.camada = function (w, h, pinta) { var c = document.createElement('canvas'), d = Math.max(1, Math.min(3, esc)); c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); var q = c.getContext('2d'); q.scale(d, d); pinta(q); return c; };   // desenho que não muda: pinta uma vez só
    // ---------- início, pausa e fim ----------
    function abreCartao(monta) { cartao.textContent = ''; var d = el('div'); monta(d); cartao.append(d); cartao.hidden = false; }
    function botoes(d, lista) { var b = el('div', 'bs'); lista.forEach(function (o) { var q = el('button', null, o[0]); q.type = 'button'; q.onclick = o[1]; b.append(q); }); d.append(b); return b; }
    var modos = J.modos || [['Jogar', null]];
    function rotRec(d) { if (predio && predio.p) d.append(el('p', null, 'Recorde do prédio: ' + predio.p.toLocaleString('pt-BR') + ' (' + predio.n + ')')); else if (K.rec) d.append(el('p', null, 'Seu recorde: ' + K.rec.toLocaleString('pt-BR'))); }
    function inicio() { K.est = 'inicio'; abreCartao(function (d) { d.append(el('h1', null, J.nome), el('p', null, TOQUE ? J.comoToque || J.como : J.como)); rotRec(d); botoes(d, modos.map(function (m) { return [m[0], function () { comeca(m[1]); }]; })); }); }
    function comeca(modo) { if (modo !== undefined) K.modo = modo; K.p = 0; K.t = 0; pt = []; tx = []; treme = 0; K.teclas = {}; nP.v = null; mostra(nP, 0); mostra(nR, K.rec); cartao.hidden = true; K.est = 'jogando'; ult = null; J.novo(K); S.nota(440, 0.1); S.nota(660, 0.14, 'triangle', 0.09, 0, 0.09); try { document.activeElement.blur(); } catch (e) {} }
    function pausa() { if (K.est !== 'jogando') return; K.est = 'pausa'; K.teclas = {}; solta(); abreCartao(function (d) { d.append(el('h1', null, 'Pausado')); botoes(d, [['Continuar', volta], ['Começar de novo', function () { comeca(); }]]); }); }
    function volta() { if (K.est !== 'pausa') return; cartao.hidden = true; K.est = 'jogando'; ult = null; acc = 0; }
    K.fim = function (titulo, sub) {
      if (K.est !== 'jogando') return; K.est = 'acabando'; var novo = K.p > K.rec; if (novo) { K.rec = K.p; try { localStorage.setItem(chave, K.rec); } catch (e) {} } avisa(true); if (novo) setTimeout(S.ganho, 500); else S.perde();
      setTimeout(function () { K.est = 'fim'; fimEm = performance.now(); solta(); abreCartao(function (d) { var pp = el('div', 'pt', '0'); d.append(el('h1', null, titulo || 'Fim de jogo'), pp, el('p', null, sub || (K.p === 1 ? 'ponto' : 'pontos'))); if (novo && K.p) d.append(el('span', 'nv', 'Novo recorde seu!')); else rotRec(d); botoes(d, [['Jogar de novo', function () { comeca(); }]].concat(modos.length > 1 ? [['Trocar o modo', inicio]] : [])); var t0 = performance.now(), alvo = K.p; (function sobe() { var k = calmo ? 1 : Math.min(1, (performance.now() - t0) / 600); pp.textContent = Math.round(alvo * (1 - Math.pow(1 - k, 3))).toLocaleString('pt-BR'); if (k < 1 && pp.isConnected) requestAnimationFrame(sobe); })(); }); }, J.atrasoFim == null ? 750 : J.atrasoFim);
    };
    var fimEm = 0;
    bP.onclick = function () { bP.blur(); if (K.est === 'pausa') volta(); else pausa(); };
    addEventListener('blur', pausa); document.addEventListener('visibilitychange', function () { if (document.hidden) pausa(); });
    // o prédio conta o recorde dele para a tela de início e de fim
    addEventListener('message', function (e) { var d = e.data; if (e.source !== parent || !d || !d.salinhaRecorde) return; predio = { p: d.salinhaRecorde.p | 0, n: String(d.salinhaRecorde.n || '').slice(0, 24) }; if (K.est === 'inicio') inicio(); });
    // ---------- teclado, toque e mouse ----------
    var MAPA = { ArrowLeft: 'esq', ArrowRight: 'dir', ArrowUp: 'cima', ArrowDown: 'baixo', KeyA: 'esq', KeyD: 'dir', KeyW: 'cima', KeyS: 'baixo', Space: 'a', Enter: 'a', KeyC: 'b', ShiftLeft: 'b', ShiftRight: 'b' };
    function tecla(n, on, repete) { if (K.est !== 'jogando') { K.teclas[n] = false; return; } K.teclas[n] = on; if (J.tecla) J.tecla(K, n, on, !!repete); }
    addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'KeyM') { if (!e.repeat) trocaSom(); return; }
      if (e.code === 'KeyP' || e.code === 'Escape') { if (e.repeat) return; if (K.est === 'pausa') volta(); else pausa(); return; }
      var n = (J.mapa && J.mapa[e.code]) || MAPA[e.code]; if (!n) return; e.preventDefault();
      if (K.est === 'inicio' || K.est === 'fim' || K.est === 'pausa') { if (e.repeat || (K.est === 'fim' && performance.now() - fimEm < 350)) return; if (n === 'a' || modos.length < 2) { if (document.activeElement && document.activeElement.tagName === 'BUTTON' && n === 'a') document.activeElement.click(); else if (K.est === 'pausa') volta(); else comeca(K.est === 'inicio' ? modos[0][1] : undefined); if (n !== 'a') tecla(n, true); } return; }
      tecla(n, true, e.repeat);
    });
    addEventListener('keyup', function (e) { var n = (J.mapa && J.mapa[e.code]) || MAPA[e.code]; if (n) tecla(n, false); });
    function solta() { ctl.querySelectorAll('.on').forEach(function (b) { b.classList.remove('on'); }); }
    function botao(n, rot, cl) { var b = el('button', cl || '', rot); b.type = 'button'; var larga = function () { if (!b.classList.contains('on')) return; b.classList.remove('on'); tecla(n, false); }; b.addEventListener('pointerdown', function (e) { e.preventDefault(); b.classList.add('on'); tecla(n, true); if (navigator.vibrate) try { navigator.vibrate(8); } catch (x) {} }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (q) { b.addEventListener(q, larga); }); b.setAttribute('aria-label', n); return b; }
    if (J.ctl) { ctl.className = 'tem'; if (J.ctl === 'cruz') { var z = el('div', 'cruz'); z.append(el('span'), botao('cima', '▲'), el('span'), botao('esq', '◀'), botao('baixo', '▼'), botao('dir', '▶')); ctl.append(z); } else J.ctl.forEach(function (lado) { var d = el('div'); lado.forEach(function (b) { d.append(botao(b[0], b[1], b[2])); }); ctl.append(d); }); }
    function onde(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * J.w / r.width, (e.clientY - r.top) * J.h / r.height]; }
    var ini = null;
    palco.addEventListener('pointerdown', function (e) { if (K.est !== 'jogando') return; var p = onde(e); K.mouse.x = p[0]; K.mouse.y = p[1]; K.mouse.on = K.mouse.ja = true; ini = { x: e.clientX, y: e.clientY, foi: false }; try { palco.setPointerCapture(e.pointerId); } catch (x) {} if (J.aperta) J.aperta(K, p[0], p[1]); });
    palco.addEventListener('pointermove', function (e) { var p = onde(e); if (K.est !== 'jogando') return; K.mouse.x = p[0]; K.mouse.y = p[1]; K.mouse.ja = true; if (J.move) J.move(K, p[0], p[1]); if (ini && J.desliza) { var dx = e.clientX - ini.x, dy = e.clientY - ini.y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 22) { J.desliza(K, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'dir' : 'esq') : dy > 0 ? 'baixo' : 'cima'); ini = J.deslizaUma ? null : { x: e.clientX, y: e.clientY }; } } });
    ['pointerup', 'pointercancel'].forEach(function (q) { palco.addEventListener(q, function () { ini = null; K.mouse.on = false; if (K.est === 'jogando' && J.solta) J.solta(K); }); });
    addEventListener('contextmenu', function (e) { e.preventDefault(); });
    // ---------- laço: 120 passos por segundo, sempre iguais em qualquer tela ----------
    var ult = null, acc = 0, PASSO = 1 / 120;
    function quadro(t) {
      requestAnimationFrame(quadro); if (ult == null) ult = t; var dt = Math.min(0.1, (t - ult) / 1000); ult = t;
      if (K.est === 'jogando' || K.est === 'acabando') { acc += dt; while (acc >= PASSO) { acc -= PASSO; if (K.est === 'jogando') { K.t += PASSO; J.passo(K, PASSO); } } }
      if (K.est !== 'pausa') efeitos(dt);
      g.setTransform(esc, 0, 0, esc, 0, 0); g.globalAlpha = 1; g.save(); if (treme > 0) g.translate((Math.random() - 0.5) * treme, (Math.random() - 0.5) * treme);
      J.desenha(K, g, t / 1000); pintaEfeitos(); g.restore();
    }
    mede(); J.novo(K); K.p = 0; mostra(nP, 0); mostra(nR, K.rec); inicio(); requestAnimationFrame(quadro); if (document.fonts && document.fonts.ready) document.fonts.ready.then(mede);
    try { parent.postMessage({ fliper: J.id, pronto: 1 }, '*'); } catch (e) {}
    K.jogo = J; window.K = K; return K;
  };
})();

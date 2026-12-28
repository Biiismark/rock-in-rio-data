// Idioma do jogo (inglês e espanhol). O jogo continua falando português por dentro: nomes de salas, avisos entre
// pessoas e o que fica no banco são os mesmos para todo mundo, então gente de países diferentes divide o mesmo prédio.
// Aqui só o que aparece na tela é trocado, em cada aparelho. Em português este arquivo não faz nada.
(function () {
'use strict';
var L = 'pt';
try {
  var q = /[?&]idioma=(pt|en|es)\b/.exec(location.search); if (q) localStorage.setItem('salinha.idioma', q[1]);
  L = localStorage.getItem('salinha.idioma') || '';
  if (!/^(pt|en|es)$/.test(L)) {
    var z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var n = (navigator.language || '').slice(0, 2);
    L = /^America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Maceio|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Araguaina|Santarem|Noronha|Eirunepe)$/.test(z) || (n !== 'en' && n !== 'es') ? 'pt' : n;
  }
} catch (e) { L = 'pt'; }
window.SALINHA_IDIOMA = L; window.SALINHA_T = function (s) { return s; };
var NO_JOGO = !!(document.currentScript && document.currentScript.hasAttribute('data-app'));
// troca de idioma: aparece nas telas de fora do prédio (entrar, criar, convite)
function botoes() {
  if (!NO_JOGO || document.getElementById('idiomas')) return;
  var d = document.createElement('div'); d.id = 'idiomas'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', L === 'en' ? 'Language' : 'Idioma');
  [['pt', 'Português'], ['en', 'English'], ['es', 'Español']].forEach(function (x) {
    var b = document.createElement('button'); b.type = 'button'; b.lang = x[0]; b.title = x[1]; b.textContent = x[0].toUpperCase(); if (x[0] === L) b.setAttribute('aria-current', 'true');
    b.onclick = function () { if (x[0] === L) return; try { localStorage.setItem('salinha.idioma', x[0]); } catch (e) {} document.cookie = 'salinha_idioma=' + x[0] + ';path=/;max-age=31536000;samesite=lax'; location.replace(location.href.replace(/([?&])idioma=\w+&?/, '$1')); location.reload(); };
    d.append(b);
  });
  var s = document.createElement('style');
  s.textContent = '#idiomas{position:fixed;right:10px;bottom:10px;z-index:60;display:flex;gap:2px;padding:3px;border-radius:12px;background:rgba(20,22,31,.88);border:1px solid #343a55}#idiomas button{min-width:38px;min-height:34px;padding:0 9px;border-radius:9px;background:transparent;color:#c9cde0;font:700 13px Nunito,system-ui,sans-serif}#idiomas button[aria-current]{background:#343a55;color:#fff}body:has(#game:not([hidden])) #idiomas{display:none}' +
    (L === 'pt' ? '' : '#fjDica{flex-wrap:wrap;width:max-content;justify-content:center}.tile.muted .nm::after{content:" · ' + (L === 'en' ? 'muted' : 'en silencio') + '"!important}.tile.wait .nm::after{content:" · ' + (L === 'en' ? 'connecting' : 'conectando') + '"!important}');
  document.head.append(s); document.body.append(d);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', botoes); else botoes();
if (L === 'pt') return;
document.documentElement.lang = L;
window.__idiomaPronto = function () {
window.__idiomaPronto = null;
var D = window.SALINHA_DIC, LOC = L === 'en' ? 'en-US' : 'es-MX', VOZ = L === 'en' ? 'en-US' : 'es-419';
if (!D) return;
var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }, P = null, guarda = new Map(), falta = window.__idiomaFalta = new Map();
var monta = function () { P = D.p.map(function (x) { return { r: new RegExp('^' + x[0].split('{}').map(esc).join('([\\s\\S]*?)') + '$'), s: x[1], k: x[0].split('{}').sort(function (a, b) { return b.length - a.length; })[0] }; }); };
function acha(t, f) {
  var v = D.e[t]; if (v !== undefined) return v;
  if (!/[A-Za-zÀ-ú]{2}/.test(t) || t.length > 900) return null;
  if (!P) monta();
  for (var i = 0; i < P.length; i++) {
    var p = P[i]; if (p.k && t.indexOf(p.k) < 0) continue;
    var m = p.r.exec(t); if (!m) continue; var n = 0;
    return p.s.replace(/\{(\d?)\}/g, function (_, k) { var g = m[k ? +k : ++n]; return g == null ? '' : f < 3 ? tr(g, f + 1) : g; });
  }
  // frase montada com mais de uma parte: traduz parte por parte
  var corte = /( · |\n+|(?:[.!?…:]) +(?=[A-ZÀ-Ú0-9"(🎉☕🍅📅]))/;
  if (f < 3 && corte.test(t)) { var mudou = false, o = t.split(corte).map(function (x, i, a) { if (i % 2) return x; var fim = i + 1 < a.length && /^[.!?…:]/.test(a[i + 1]) ? a[i + 1][0] : ''; var y = acha(x + fim, f + 1); if (y != null) { mudou = true; return fim && y.slice(-1) === fim ? y.slice(0, -1) : y; } y = acha(x, f + 1); if (y != null) { mudou = true; return y; } return x; }).join(''); if (mudou) return o; }
  var ic = /^([^A-Za-zÀ-ú0-9("'\[{·,.;:]+\s)(.+)$/.exec(t); if (ic && f < 3) { var yi = acha(ic[2], f + 1); if (yi != null) return ic[1] + yi; }
  if (t.length < 90 && t.indexOf(', ') > 0) { var c = t.split(', '), ok = 0, r = c.map(function (x) { var y = D.e[x]; if (y !== undefined) { ok++; return y; } return x; }); if (ok && ok >= c.length - 1) return r.join(', '); }
  return null;
}
function tr(s, f) {
  if (typeof s !== 'string' || s.length < 2) return s;
  var t = s.replace(/\s+/g, ' ').trim(); if (!t) return s;
  var v = guarda.get(t); if (v === undefined) { v = acha(t, f || 0); if (v == null && t === t.toUpperCase() && t.length > 2) { var c = MAI[t]; if (c) v = c.toUpperCase(); } if (guarda.size > 6000) guarda.clear(); guarda.set(t, v); if (v == null && !f) falta.set(t, 1); }
  return v == null ? s : /^\s/.test(s) || /\s$/.test(s) ? s.match(/^\s*/)[0] + v + s.match(/\s*$/)[0] : v;
}
var MAI = {}; Object.keys(D.e).forEach(function (k) { if (k.length < 40) MAI[k.toUpperCase()] = D.e[k]; });
window.SALINHA_T = function (s) { return tr(s); };
// o que as pessoas escrevem não é traduzido
var fora = function (e) { if (!e || !e.closest) return false; if (e.closest('script,style,textarea,[translate=no],[contenteditable=true]')) return true; var m = e.closest('#msgs'); return !!m && !e.closest('.sys,.vazio'); };
var AT = ['title', 'placeholder', 'aria-label', 'alt', 'data-rotulo'];
function atr(e, k) { var v = e.getAttribute(k); if (!v) return; var n = tr(v); if (n !== v) e.setAttribute(k, n); }
// no passeio as frases vêm picadas em volta do negrito: as palavrinhas soltas têm tradução própria ali
var TUT = L === 'en' ? { ', a': ', the', Pular: 'Skip', O: 'The', A: 'The', o: 'the', a: 'the', e: 'and', no: '', na: 'in the', 'Clique no': 'Click', 'Toque no': 'Tap', 'à': 'to the', ao: 'to the' } : { ', a': ', la', ou: 'o bien', Pular: 'Omitir', O: 'El', A: 'La', o: 'el', a: 'la', e: 'y', no: 'en', na: 'en la', 'Clique no': 'Haz clic en', 'Toque no': 'Toca', 'à': 'a la', ao: 'al' };
function no(n) {
  if (n.nodeType === 3) { var v = n.data, k = v.trim(); if (k.length < 10 && TUT.hasOwnProperty(k) && n.parentElement && n.parentElement.tagName !== 'KBD' && n.parentElement.closest('#ttCaixa')) { n.data = v.replace(k, TUT[k]); return; } if (v.length < 2 || fora(n.parentElement)) return; var t = tr(v); if (t !== v) n.data = t; return; }
  if (n.nodeType !== 1) return;
  if (n.shadowRoot) olha(n.shadowRoot);
  if (!fora(n.tagName === 'TEXTAREA' ? n.parentElement : n)) AT.forEach(function (k) { if (n.hasAttribute(k)) atr(n, k); });
  for (var c = n.firstChild; c; c = c.nextSibling) no(c);
}
function olha(raiz) {
  new MutationObserver(function (l) { for (var i = 0; i < l.length; i++) { var m = l[i]; if (m.type === 'childList') m.addedNodes.forEach(no); else if (m.type === 'characterData') no(m.target); else if (!fora(m.target.tagName === 'TEXTAREA' ? m.target.parentElement : m.target)) atr(m.target, m.attributeName); } })
    .observe(raiz, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: AT });
  for (var c = raiz.firstChild; c; c = c.nextSibling) no(c);
}
olha(document.documentElement);
// textos desenhados no mapa e nos telões
[window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D].forEach(function (K) {
  if (!K) return; var p = K.prototype;
  ['fillText', 'strokeText', 'measureText'].forEach(function (f) { var o = p[f]; p[f] = function (t) { if (typeof t === 'string' && t.length > 1) arguments[0] = tr(t); return o.apply(this, arguments); }; });
});
['alert', 'confirm', 'prompt'].forEach(function (f) { var o = window[f]; if (o) window[f] = function (t, d) { return f === 'prompt' ? o.call(window, tr(String(t == null ? '' : t)), d) : o.call(window, tr(String(t == null ? '' : t))); }; });
// datas e horas no formato do lugar (os valores em reais continuam em reais)
['toLocaleDateString', 'toLocaleTimeString', 'toLocaleString'].forEach(function (f) { var o = Date.prototype[f]; Date.prototype[f] = function (l, op) { return o.call(this, l === 'pt-BR' ? LOC : l, op); }; });
// a transcrição e as tarefas por voz ouvem no idioma escolhido
[window.SpeechRecognition, window.webkitSpeechRecognition].forEach(function (K, i, a) {
  if (!K || (i && K === a[0])) return; var d = Object.getOwnPropertyDescriptor(K.prototype, 'lang');
  if (d && d.set) Object.defineProperty(K.prototype, 'lang', { configurable: true, enumerable: d.enumerable, get: d.get, set: function (v) { d.set.call(this, v === 'pt-BR' ? VOZ : v); } });
});
};
// o dicionário entra antes do resto da página, para nada aparecer em português primeiro
if (document.readyState === 'loading' && document.currentScript) document.write('<script src="/idioma-' + L + '.js"><\/script>');
else { var sc = document.createElement('script'); sc.src = '/idioma-' + L + '.js'; document.head.append(sc); }
})();

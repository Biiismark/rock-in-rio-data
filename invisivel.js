// Painel de adm: um botão só, para os adm da Salinha, que mostra os poderes de adm e deixa ligar e desligar cada um.
// Invisível: o adm some do mapa, da lista de pessoas e da lotação, e circula por qualquer prédio sem ninguém ver.
// Microfone e câmera ficam desligados e nenhuma chamada se forma. Ao aparecer de novo, entra como qualquer pessoa, sem aviso.
// Os outros poderes (coroa, alcance das chamadas, prédio lotado) ficam guardados neste aparelho (foto.js: SALINHA_ADM_PODER).
(() => {
const S = window.SALINHA; if (!S || window.SALINHA_INVISIVEL) return;
const { $, el } = S;

const css = el('style');
css.textContent = '#bPoder{background:linear-gradient(160deg,#3a3f5c,#23263a)!important;color:#ffd98a!important}#bPoder.on{background:linear-gradient(160deg,#8f7bd6,#6b56c0)!important;color:#fff!important}'
  + '#bPoder span{font:800 9px Nunito,system-ui,sans-serif;display:block}'
  + '#admPainel{position:fixed;z-index:85;width:min(320px,calc(100vw - 24px));background:#171a26;color:#f3f1ea;border:1px solid rgba(255,255,255,.12);border-radius:16px;box-shadow:0 18px 44px rgba(0,0,0,.5);padding:14px 14px 10px;font:600 13px Nunito,system-ui,sans-serif}'
  + '#admPainel h3{margin:0 0 2px;font:900 15px Nunito,system-ui,sans-serif;color:#ffd98a}#admPainel .sub{margin:0 0 10px;color:#9aa0b6;font-size:12px}'
  + '#admPainel .lin{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid rgba(255,255,255,.08)}#admPainel .lin div{flex:1;min-width:0}'
  + '#admPainel .lin b{display:block;font:800 13.5px Nunito,system-ui,sans-serif}#admPainel .lin small{display:block;color:#9aa0b6;font-size:11.5px;line-height:1.35;margin-top:2px}'
  + '#admPainel .chave{flex:none;width:44px;height:26px;border-radius:999px;border:0;background:#3a3f55;position:relative;cursor:pointer;transition:background .15s}'
  + '#admPainel .chave::after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .15s}'
  + '#admPainel .chave[aria-checked="true"]{background:#5fd39c}#admPainel .chave[aria-checked="true"]::after{transform:translateX(18px)}'
  + '#admPainel .chave:disabled{opacity:.4;cursor:not-allowed}#admPainel .chave:focus-visible,#admPainel .abrir:focus-visible{outline:2px solid #ffd98a;outline-offset:2px}'
  + '#admPainel .abrir{flex:none;border:0;border-radius:10px;padding:7px 12px;background:#f2b84b;color:#231a05;font:800 12px Nunito,system-ui,sans-serif;cursor:pointer}'
  + '@media (prefers-reduced-motion:reduce){#admPainel .chave,#admPainel .chave::after{transition:none}}'
  + '#ghostAviso{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:80;display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:rgba(107,86,192,.95);color:#fff;font:800 13px Nunito,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.4)}'
  + '#ghostAviso button{background:rgba(255,255,255,.2);border:0;color:#fff;font:800 12px Nunito,system-ui,sans-serif;padding:5px 10px;border-radius:999px;cursor:pointer}';
document.head.append(css);

const P = () => window.SALINHA_ADM_PODER;
const PODERES = [
  ['invisivel', 'Invisível', 'Ninguém te vê no mapa, na lista nem na lotação. Microfone e câmera desligam e nenhuma chamada se forma.'],
  ['coroa', 'Coroa e visual de adm', 'Os outros veem a coroa e o visual de adm no seu boneco.'],
  ['alcance', 'Alcance maior nas chamadas', 'A conversa por proximidade alcança 2,5 vezes mais longe com você por perto. Precisa da coroa ligada.'],
  ['lotacao', 'Entrar em prédio lotado', 'Você entra mesmo com o prédio no limite de pessoas do plano.'],
];
const ligado = (k) => (k === 'invisivel' ? !!(S.ghost && S.ghost()) : !P() || P().get(k));

let aviso = null, painel = null;
function pinta() {
  const on = ligado('invisivel'), b = $('#bPoder'); if (b) b.classList.toggle('on', on);
  if (on && !aviso) {
    aviso = el('div'); aviso.id = 'ghostAviso';
    const sair = el('button', null, 'Aparecer'); sair.type = 'button'; sair.onclick = () => muda('invisivel', false);
    aviso.append(el('span', null, '👻 Você está invisível — ninguém te vê'), sair); document.body.append(aviso);
  } else if (!on && aviso) { aviso.remove(); aviso = null; }
  if (painel) painel.querySelectorAll('.chave').forEach((c) => {
    const k = c.dataset.k; c.setAttribute('aria-checked', ligado(k) ? 'true' : 'false'); c.disabled = k === 'alcance' && !ligado('coroa');
  });
}
function muda(k, on) {
  if (k === 'invisivel') { if (S.invisivel) S.invisivel(on); S.toast(on ? 'Agora você está invisível. Ninguém te vê nem te ouve.' : 'Você voltou a aparecer.'); }
  else if (P()) { P().set(k, on); const nome = PODERES.find((p) => p[0] === k)[1]; S.toast(nome + (on ? ': ligado.' : ': desligado.')); }
  pinta();
}
function fecha() { if (painel) { painel.remove(); painel = null; document.removeEventListener('pointerdown', fora, true); document.removeEventListener('keydown', tecla, true); const b = $('#bPoder'); if (b) b.setAttribute('aria-expanded', 'false'); } }
function fora(e) { if (painel && !painel.contains(e.target) && !(e.target.closest && e.target.closest('#bPoder'))) fecha(); }
function tecla(e) { if (e.key === 'Escape') { fecha(); const b = $('#bPoder'); if (b) b.focus(); } }
function abre() {
  if (painel) return fecha();
  painel = el('div'); painel.id = 'admPainel'; painel.setAttribute('role', 'dialog'); painel.setAttribute('aria-label', 'Poderes de adm');
  painel.append(el('h3', null, 'Poderes de adm'), el('p', 'sub', 'Ligue e desligue quando quiser. Só você vê este painel.'));
  PODERES.forEach(([k, nome, texto]) => {
    const lin = el('div', 'lin'), tx = el('div'), c = el('button', 'chave'); c.type = 'button'; c.dataset.k = k; c.setAttribute('role', 'switch'); c.setAttribute('aria-label', nome);
    c.onclick = () => muda(k, !ligado(k)); tx.append(el('b', null, nome), el('small', null, texto)); lin.append(tx, c); painel.append(lin);
  });
  if ($('#bEditor')) {
    const lin = el('div', 'lin'), tx = el('div'), a = el('button', 'abrir', 'Abrir'); a.type = 'button';
    a.onclick = () => { fecha(); const e = $('#bEditor'); if (e) e.click(); };
    tx.append(el('b', null, 'Editor de mapa'), el('small', null, 'Mover, trocar e colocar móveis no mapa deste tipo de prédio.')); lin.append(tx, a); painel.append(lin);
  }
  document.body.append(painel);
  const b = $('#bPoder'), r = b.getBoundingClientRect(), w = painel.offsetWidth, h = painel.offsetHeight;
  let x = r.left - w - 10; if (x < 12) x = Math.min(innerWidth - w - 12, Math.max(12, r.right - w));
  let y = Math.min(innerHeight - h - 12, Math.max(12, r.top + r.height / 2 - h / 2)); if (r.left - w - 10 < 12) y = Math.max(12, r.top - h - 10);
  painel.style.left = Math.round(x) + 'px'; painel.style.top = Math.round(y) + 'px'; b.setAttribute('aria-expanded', 'true');
  document.addEventListener('pointerdown', fora, true); document.addEventListener('keydown', tecla, true); pinta();
}
function botao() {
  if (!window.SALINHA_EU_ADM || $('#bPoder') || !S.invisivel) return;
  const canto = $('#canto'); if (!canto) return;
  const b = el('button'); b.id = 'bPoder'; b.type = 'button'; b.title = 'Poderes de adm'; b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false');
  b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5l8-3zm0 5.2l-1.4 2.9-3.1.4 2.3 2.2-.6 3.1 2.8-1.5 2.8 1.5-.6-3.1 2.3-2.2-3.1-.4L12 7.2z"/></svg>';
  b.append(el('span', null, 'Adm')); b.onclick = abre; canto.prepend(b); pinta();
}
document.addEventListener('salinha-adm', botao);
document.addEventListener('salinha-adm-poder', pinta);
S.on && S.on('enter', () => { fecha(); setTimeout(botao, 900); setTimeout(botao, 4000); });
window.SALINHA_INVISIVEL = { alterna: () => muda('invisivel', !ligado('invisivel')), abre };
})();

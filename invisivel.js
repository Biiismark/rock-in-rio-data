// Botão "Ficar invisível", só para os adm da Salinha.
// Invisível: o adm some do mapa, da lista de pessoas e da lotação, e circula por qualquer prédio sem ninguém ver.
// Microfone e câmera ficam desligados e nenhuma chamada se forma. Ao aparecer de novo, entra como qualquer pessoa, sem aviso.
(() => {
const S = window.SALINHA; if (!S || window.SALINHA_INVISIVEL) return;
const { $, el } = S;

const css = el('style');
css.textContent = '#bGhost{background:rgba(20,22,31,.9)!important;color:#f3f1ea!important}#bGhost.on{background:linear-gradient(160deg,#8f7bd6,#6b56c0)!important;color:#fff!important}'
  + '#ghostAviso{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:80;display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:rgba(107,86,192,.95);color:#fff;font:800 13px Nunito,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.4)}'
  + '#ghostAviso button{background:rgba(255,255,255,.2);border:0;color:#fff;font:800 12px Nunito,system-ui,sans-serif;padding:5px 10px;border-radius:999px;cursor:pointer}';
document.head.append(css);

let aviso = null;
function pinta() {
  const on = S.ghost && S.ghost(); const b = $('#bGhost');
  if (b) { b.classList.toggle('on', on); const t = b.querySelector('span'); if (t) t.textContent = on ? 'Invisível' : 'Invisível'; }
  if (on && !aviso) {
    aviso = el('div'); aviso.id = 'ghostAviso';
    const sair = el('button', null, 'Aparecer'); sair.type = 'button'; sair.onclick = () => alterna();
    aviso.append(el('span', null, '👻 Você está invisível — ninguém te vê'), sair); document.body.append(aviso);
  } else if (!on && aviso) { aviso.remove(); aviso = null; }
}
function alterna() {
  const novo = !(S.ghost && S.ghost()); S.invisivel(novo);
  S.toast(novo ? 'Agora você está invisível. Ninguém te vê nem te ouve.' : 'Você voltou a aparecer.');
  pinta();
}
function botao() {
  if (!window.SALINHA_EU_ADM || $('#bGhost') || !S.invisivel) return;
  const canto = $('#canto'); if (!canto) return;
  const b = el('button'); b.id = 'bGhost'; b.type = 'button'; b.title = 'Ficar invisível (adm)';
  b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7v10l2.2-1.6L9.4 19l2.6-1.8L14.6 19l2.2-1.6L19 19V9a7 7 0 0 0-7-7zm-2.5 7.5a1.2 1.2 0 1 1 0 .01zm5 0a1.2 1.2 0 1 1 0 .01z"/></svg>';
  const t = el('span'); t.textContent = 'Invisível'; t.style.cssText = 'font:800 9px Nunito,system-ui,sans-serif;display:block';
  b.append(t); b.onclick = alterna; canto.prepend(b); pinta();
}
document.addEventListener('salinha-adm', botao);
S.on && S.on('enter', () => { setTimeout(botao, 900); setTimeout(botao, 4000); });
window.SALINHA_INVISIVEL = { alterna };
})();

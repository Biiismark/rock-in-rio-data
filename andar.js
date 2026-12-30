// Como andar: cada pessoa liga e desliga o toque na tela, o controle (alavanca) e o teclado. Fica guardado neste aparelho.
(() => {
const S = window.SALINHA; if (!S || window.SALINHA_ANDAR) return; window.SALINHA_ANDAR = 1;
const { $, el } = S, dedo = matchMedia('(pointer:coarse)').matches, tecl = !dedo || matchMedia('(any-hover:hover)').matches;
const guardado = S.store.get('andar', null) || {}, v = { tela: guardado.tela !== false, controle: typeof guardado.controle === 'boolean' ? guardado.controle : dedo, teclado: guardado.teclado !== false };
const visiveis = () => ['tela', 'controle'].concat(tecl ? ['teclado'] : []);
if (!visiveis().some((k) => v[k])) v.tela = true;
S.anda = (k) => v[k] !== false;
const css = el('style'); css.textContent = `
body.an-com #joy{display:block!important}body.an-sem #joy{display:none!important}@media (pointer:fine){#joy{bottom:112px;cursor:grab}}
#anTela{position:fixed;inset:0;z-index:70;display:grid;place-items:center;padding:14px;background:rgba(8,9,14,.66);font-family:Nunito,system-ui,sans-serif}#anTela>div{width:min(100%,410px);box-sizing:border-box;max-height:calc(100dvh - 28px);overflow:auto;padding:18px;border-radius:22px;background:#1b1f2e;border:1px solid rgba(255,255,255,.13);color:#f3f1ea;box-shadow:0 26px 70px rgba(0,0,0,.6)}
#anTela h2{margin:0;font:900 20px Nunito,system-ui,sans-serif;color:#f3f1ea;text-transform:none;letter-spacing:0}#anTela p{margin:4px 0 14px;color:#b4bad0;font-weight:700;font-size:14.5px;line-height:1.4}#anTela .op{display:grid;grid-template-columns:46px 1fr 52px;gap:12px;align-items:center;width:100%;margin-bottom:9px;padding:12px;border:1.5px solid rgba(255,255,255,.1);border-radius:16px;background:#262b40;color:inherit;font:inherit;text-align:left;cursor:pointer}#anTela .op[aria-checked=true]{border-color:#5fd39c;background:#243a3a}#anTela .op:focus-visible{outline:3px solid #f2b84b}
#anTela .op svg{width:46px;height:46px;padding:10px;box-sizing:border-box;border-radius:13px;background:rgba(255,255,255,.09);fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#anTela .op b{display:block;font-weight:900;font-size:16px}#anTela .op span{color:#b4bad0;font-weight:700;font-size:13.5px;line-height:1.35}
#anTela .op i{position:relative;width:52px;height:30px;border-radius:99px;background:#4a5170;transition:background .15s}#anTela .op i::after{content:'';position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .15s}#anTela .op[aria-checked=true] i{background:#3aa874}#anTela .op[aria-checked=true] i::after{transform:translateX(22px)}
#anTela .av{min-height:20px;margin:0 0 10px;color:#ffd066;font-size:13.5px}#anTela .ok{width:100%;min-height:48px;border:0;border-radius:14px;background:linear-gradient(160deg,#ffd066,#f2a23c);color:#231a05;font:900 16px Nunito,system-ui,sans-serif;cursor:pointer}`;
document.head.append(css);
const aplica = () => { document.body.classList.toggle('an-com', v.controle); document.body.classList.toggle('an-sem', !v.controle); if (S.soltaTeclas) S.soltaTeclas(); };
const OP = {
  tela: [dedo ? 'Toque na tela' : 'Clique na tela', dedo ? 'Toque num lugar e o boneco vai até lá.' : 'Clique num lugar e o boneco vai até lá.', '<path d="M9 12V5.500a1.500 1.500 0 0 1 3 0V11l5.200 1.200A2.300 2.300 0 0 1 19 14.500V17a5 5 0 0 1-5 5h-1.500a5 5 0 0 1-4.100-2.200L5 15a1.500 1.500 0 0 1 2.400-1.800L9 14.800"/><path d="M5.500 7a5 5 0 0 1 10 0"/>'],
  controle: ['Controle na tela', 'Aparece uma alavanca no canto: arraste para o lado que quer ir.', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.500"/><path d="M12 3.500v2M12 18.500v2M3.500 12h2M18.500 12h2"/>'],
  teclado: ['Teclado', 'Ande com as setas ou com W, A, S e D.', '<rect x="8.500" y="3" width="7" height="7" rx="1.500"/><rect x="1.500" y="12" width="7" height="7" rx="1.500"/><rect x="8.500" y="12" width="7" height="7" rx="1.500"/><rect x="15.500" y="12" width="7" height="7" rx="1.500"/>']
};
let volta = null; const fecha = () => { const t = $('#anTela'); if (t) t.remove(); if (volta && volta.focus) volta.focus(); volta = null; };
function abre() {
  if ($('#anTela')) return fecha(); volta = document.activeElement; S.closePops(); const t = el('div'), c = el('div'), av = el('p', 'av'); t.id = 'anTela'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-label', 'Como você quer andar'); av.setAttribute('role', 'status'); c.append(el('h2', null, 'Como você quer andar'), el('p', null, 'Deixe ligado só o que você usa. Vale só para este aparelho.'));
  visiveis().forEach((k) => { const [n, d, s] = OP[k], b = el('button', 'op'), tx = el('div'), i = el('i'); b.type = 'button'; b.dataset.k = k; b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(v[k])); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + s + '</svg>'; tx.append(el('b', null, n), el('span', null, d)); b.append(tx, i);
    b.onclick = () => { if (v[k] && !visiveis().some((q) => q !== k && v[q])) { av.textContent = 'Deixe pelo menos um ligado, senão você não anda.'; return; } av.textContent = ''; v[k] = !v[k]; b.setAttribute('aria-checked', String(v[k])); S.store.set('andar', Object.assign({}, v)); aplica(); }; c.append(b); });
  const ok = el('button', 'ok', 'Pronto'); ok.type = 'button'; ok.onclick = fecha; c.append(av, ok); t.append(c); t.addEventListener('pointerdown', (e) => { if (e.target === t) fecha(); }); document.body.append(t); c.querySelector('.op').focus();
}
S.comoAndar = abre;
addEventListener('keydown', (e) => { if (!$('#anTela')) return; if (e.key === 'Escape') { e.stopPropagation(); fecha(); } else if (/^(Arrow|Key|Space)/.test(e.code)) e.stopPropagation(); }, true);
let avisos = 0; S.toqueDesligado = () => { if (avisos++ < 2) S.toast((dedo ? 'O toque' : 'O clique') + ' para andar está desligado. Para ligar, abra Como andar.', 4500); };
function botao() {
  const canto = $('#canto'); if (!canto || $('#bAndar')) return; const b = el('button'); b.id = 'bAndar'; b.type = 'button'; b.title = 'Como andar'; b.dataset.rotulo = 'Como andar'; b.setAttribute('aria-label', 'Como andar'); b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/></svg>'; b.onclick = (e) => { e.stopPropagation(); abre(); };
  const aj = $('#bAjuda'); if (aj) aj.before(b); else canto.append(b);
}
aplica(); setInterval(botao, 1500); S.on('enter', () => setTimeout(botao, 800));
})();

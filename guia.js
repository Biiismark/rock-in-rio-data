// Passo a passo de quem acabou de criar a conta pelo site (o painel manda para /app?guia=1):
// 1) na entrada, um aviso diz o que fazer para criar o prédio; 2) o passeio do tutorial mostra o prédio;
// 3) quando o passeio termina, um cartão pede para chamar o time, com o link pronto para copiar ou mandar no WhatsApp.
// Quem chega por convite nunca passa por aqui: o link de convite não leva o ?guia=1.
(() => {
'use strict';
const S = window.SALINHA; if (!S || window.SALINHA_GUIA) return; window.SALINHA_GUIA = true;
const { $, el, store } = S;
const par = new URLSearchParams(location.search);
try { if (par.get('guia') === '1' && !par.get('p')) sessionStorage.setItem('salinha.guia', String(Date.now())); } catch (e) {}
const ativo = () => { try { const t = +sessionStorage.getItem('salinha.guia') || 0; return t && Date.now() - t < 3 * 36e5; } catch (e) { return false; } };
const fim = () => { try { sessionStorage.removeItem('salinha.guia'); } catch (e) {} };
if (!ativo()) return;

const css = el('style');
css.textContent = `
#guiaFaixa{display:flex;gap:12px;align-items:center;margin:0 0 16px;padding:12px 16px;border-radius:16px;background:rgba(242,184,75,.1);box-shadow:inset 0 0 0 2px rgba(242,184,75,.45);font-size:15px;line-height:1.4}
#guiaFaixa b{display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:50%;background:#f2b84b;color:#231a05;font-weight:900}
#guiaCartao{position:fixed;z-index:72;left:50%;bottom:96px;transform:translateX(-50%);width:min(420px,calc(100vw - 24px));padding:18px 18px 14px;border-radius:22px;background:linear-gradient(170deg,#262c4a,#14161f 75%);border:1.5px solid rgba(242,184,75,.55);box-shadow:0 26px 60px rgba(0,0,0,.6);color:#f3f1ea;font-family:Nunito,system-ui,sans-serif}
#guiaCartao h3{margin:0;font-size:20px;font-weight:900}
#guiaCartao p{margin:6px 0 0;color:#b9bdd0;font-size:14.5px;line-height:1.45}
#guiaCartao .lk{margin-top:12px;padding:10px 12px;border-radius:12px;background:#0f1119;border:1px solid #343a55;font-size:13.5px;font-weight:800;overflow-wrap:anywhere;user-select:all;-webkit-user-select:all}
#guiaCartao .bts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
#guiaCartao button,#guiaCartao a{display:block;text-align:center;text-decoration:none;border:0;border-radius:13px;padding:12px 10px;font:900 15px Nunito,system-ui,sans-serif;cursor:pointer}
#guiaCartao .um{background:#f2b84b;color:#231a05;box-shadow:0 4px 0 #b97f1c}
#guiaCartao .zap{background:#25d366;color:#0b2a17;box-shadow:0 4px 0 #128c4a}
#guiaCartao .dep{grid-column:1/-1;background:transparent;color:#9aa0b8;padding:8px}
#guiaCartao .dep:hover{color:#f3f1ea}
#guiaCartao button:focus-visible,#guiaCartao a:focus-visible{outline:3px solid #f3f1ea;outline-offset:2px}
@media (max-width:760px){#guiaCartao{bottom:150px}}`;
document.head.append(css);

// passo 1: na tela de criar o prédio
function faixa() {
  if ($('#guiaFaixa') || par.get('p')) return;
  const lobby = $('#lobby'); if (!lobby || lobby.hidden) return;
  const f = el('div'); f.id = 'guiaFaixa'; f.setAttribute('role', 'status');
  f.append(el('b', null, '1'), el('span', null, 'Dê um nome ao seu prédio, escolha o mapa e clique em entrar. Depois mostramos como chamar o seu time.'));
  lobby.prepend(f);
}
faixa(); setTimeout(faixa, 300); setTimeout(faixa, 1200); S.on('lobby', () => setTimeout(faixa, 60));

// passo 3: depois do passeio, chamar o time
function cartao() {
  if ($('#guiaCartao')) return;
  const id = new URLSearchParams(location.search).get('p'); if (!id) return;
  const link = location.origin + '/app?p=' + encodeURIComponent(id), nome = (S.predio && S.predio() && S.predio().nome) || document.title.replace(/ · Salinha$/, '') || 'meu escritório';
  const c = el('div'), lk = el('div', 'lk', link), bts = el('div', 'bts'), cp = el('button', 'um', 'Copiar convite'), zap = el('a', 'zap', 'Mandar no WhatsApp'), dep = el('button', 'dep', 'Agora não');
  c.id = 'guiaCartao'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-labelledby', 'guiaTit'); cp.type = dep.type = 'button';
  zap.href = 'https://wa.me/?text=' + encodeURIComponent('Entra no nosso escritório na Salinha: ' + link); zap.target = '_blank'; zap.rel = 'noopener';
  const h = el('h3', null, 'Agora chame o seu time'); h.id = 'guiaTit';
  c.append(h, el('p', null, 'Mande este link. Cada pessoa cria uma conta grátis e cai direto no prédio ' + nome + '.'), lk, bts); bts.append(cp, zap, dep);
  const fecha = () => { fim(); c.remove(); };
  cp.onclick = () => {
    const ok = () => { S.toast && S.toast('Convite copiado. É só colar no grupo do time.'); fecha(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(ok, () => { try { getSelection().selectAllChildren(lk); } catch (e) {} });
    else { try { getSelection().selectAllChildren(lk); } catch (e) {} }
  };
  zap.onclick = () => setTimeout(fecha, 300);
  dep.onclick = fecha;
  document.body.append(c); cp.focus();
}
S.on('enter', () => {
  if (!(S.dono && S.dono())) { fim(); return; }       // só o dono do prédio recém-criado vê o passo 3
  let n = 0, livre = 0; const t = setInterval(() => {
    n++; if (n > 400 || !ativo()) { clearInterval(t); return; }                                  // espera o passeio do tutorial terminar (até ~10 min)
    const T = window.SALINHA_TUTORIAL, noPasseio = $('#ttCaixa') || $('#fjTela') || (T && T.passo && T.passo() >= 0);
    if (noPasseio) livre = 0; else livre++;
    if (n < 3 || livre < 14 || $('#ptEspera') || (!store.get('tutorial', 0) && n < 20)) return;    // ~20 s de folga depois do passeio e da foto, para não emendar uma tela na outra
    clearInterval(t); cartao();
  }, 1500);
});
})();

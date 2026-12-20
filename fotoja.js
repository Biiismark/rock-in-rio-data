// Foto de perfil a um toque: sem sair do prédio, a pessoa escolhe a foto, confere o recorte e pronto.
// Antes isso só existia no painel da conta. A foto continua guardada na conta (mesmo lugar e mesma regra do painel).
(() => {
'use strict';
const S = window.SALINHA, CFG = window.SALINHA_CONFIG || {}; if (!S || window.SALINHA_FOTOJA) return;
const { $, el, store } = S, URL0 = CFG.supabaseUrl, KEY = CFG.supabaseKey;
const PREF = (URL0 || '') + '/storage/v1/object/public/salinha-fotos/';
const conta = () => window.SALINHA_CONTA || null;
const css = el('style');
css.textContent = `
#fjTela{position:fixed;inset:0;z-index:120;display:grid;place-items:center;padding:16px;background:rgba(8,9,14,.78);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);font-family:Nunito,system-ui,sans-serif;color:#f3f1ea}
#fjTela .cx{width:min(400px,100%);border-radius:24px;padding:22px;text-align:center;background:linear-gradient(170deg,#262c4a,#14161f 75%);border:1px solid rgba(255,255,255,.14);box-shadow:0 26px 60px rgba(0,0,0,.6)}
#fjTela h3{margin:0;font:800 22px/1.15 "Bricolage Grotesque",Nunito,system-ui,sans-serif;text-transform:none}
#fjTela p{margin:8px 0 0;color:#cfd3e4;font-weight:700;font-size:14px;line-height:1.45}
#fjTela .rd{position:relative;width:200px;height:200px;margin:18px auto 0;border-radius:50%;overflow:hidden;background:#2a3047;border:4px solid #f2b84b;touch-action:none;cursor:grab}
#fjTela .rd canvas{width:100%;height:100%;display:block}
#fjTela .rd.vazio{display:grid;place-items:center;cursor:pointer;border-style:dashed;border-color:rgba(255,255,255,.3)}
#fjTela .rd.vazio svg{width:54px;height:54px;fill:none;stroke:#b8bdd4;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#fjTela input[type=range]{width:200px;margin:12px auto 0;display:block;accent-color:#f2b84b}
#fjTela .bt{display:flex;flex-direction:column;gap:8px;margin-top:16px}
#fjTela button,#fjTela a.b{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;margin:0;height:46px;border-radius:13px;background:rgba(255,255,255,.1);color:#f3f1ea;font:900 15px Nunito,system-ui,sans-serif;cursor:pointer;text-decoration:none}
#fjTela button.vai,#fjTela a.vai{background:linear-gradient(160deg,#ffd066,#f2a23c);color:#231a05;box-shadow:0 4px 0 #b97f1c}
#fjTela button:disabled{opacity:.6}#fjTela .tira{background:transparent;color:#ffb4b4;height:36px;font-size:13.5px}#fjTela button[hidden]{display:none}
.tile .tc .fj{display:flex}.tile.big .tc .fj{display:none}
#fjDica{position:fixed;z-index:70;left:50%;bottom:104px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;max-width:min(430px,calc(100vw - 20px));padding:10px 10px 10px 14px;border-radius:16px;background:rgba(20,22,31,.96);border:1px solid rgba(242,184,75,.55);box-shadow:0 14px 34px rgba(0,0,0,.5);color:#f3f1ea;font:800 14px Nunito,system-ui,sans-serif}
#fjDica span{flex:1;min-width:0}#fjDica button{flex:none;margin:0;height:36px;padding:0 13px;border-radius:11px;font:900 13.5px Nunito,system-ui,sans-serif;cursor:pointer;background:rgba(255,255,255,.1);color:#f3f1ea}
#fjDica button.vai{background:#f2b84b;color:#231a05}
`;
document.head.append(css);
const CAM = "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M4 8h3l2-3h6l2 3h3v11H4z'/><circle cx='12' cy='13' r='3.6'/></svg>";

const chama = async (fn, args, jwt) => { const r = await fetch(URL0 + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, authorization: 'Bearer ' + jwt, 'content-type': 'application/json' }, body: JSON.stringify(args) }); if (!r.ok) throw new Error('rpc ' + r.status); return r.json(); };
let perfil = null;
// sem p_pid: assim a consulta não mexe na prova de adm que o foto.js pediu
async function meuPerfil() {
  const C = conta(); if (!C || !C.token || !URL0) return null;
  try { const jwt = await C.token(); if (!jwt) return null; const d = await chama('salinha_perfil_meu', { p_pid: null }, jwt); if (d && d.ok) perfil = d; return perfil; } catch (e) { return null; }
}
const temFoto = () => !!(perfil && typeof perfil.foto === 'string' && perfil.foto.indexOf(PREF) === 0);
async function salva(foto, jwt) {
  const p = perfil || {};
  return chama('salinha_perfil_salvar', { p_foto: foto, p_capa: p.capa || null, p_recado: String(p.recado || '').slice(0, 70), p_cargo: String(p.cargo || '').slice(0, 40), p_bio: String(p.bio || '').slice(0, 160) }, jwt);
}
const recarrega = () => { try { if (window.SALINHA_FOTO_RECARREGA) window.SALINHA_FOTO_RECARREGA(); } catch (e) {} };

function abre() {
  if ($('#fjTela')) return; if (S.closePops) try { S.closePops(); } catch (e) {}
  const tela = el('div'), cx = el('div', 'cx'); tela.id = 'fjTela'; tela.setAttribute('role', 'dialog'); tela.setAttribute('aria-modal', 'true'); tela.setAttribute('aria-label', 'Foto do perfil'); tela.append(cx); document.body.append(tela);
  const fecha = () => { tela.remove(); removeEventListener('keydown', tecla, true); }, tecla = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fecha(); } };
  addEventListener('keydown', tecla, true); tela.addEventListener('pointerdown', (e) => { if (e.target === tela) fecha(); });
  const C = conta();
  if (!C || !URL0) {
    const a = el('a', 'b vai', 'Entrar ou criar conta'), n = el('button', null, 'Agora não'); n.type = 'button'; n.onclick = fecha; a.href = '/conta?voltar=' + encodeURIComponent(location.pathname + location.search);
    const bt = el('div', 'bt'); bt.append(a, n);
    cx.append(el('h3', null, 'Foto do perfil'), el('p', null, 'A foto fica guardada na sua conta e aparece no seu cartão em todos os prédios. A conta é grátis e leva um minuto.'), bt); a.focus(); return;
  }
  const rd = el('div', 'rd vazio'), cv = el('canvas'), zoom = el('input'), arq = el('input'), bt = el('div', 'bt'), usa = el('button', 'vai', 'Usar esta foto'), escolhe = el('button', null, 'Escolher uma foto'), tira = el('button', 'tira', 'Tirar a foto atual'), sai = el('button', null, 'Cancelar'), dica = el('p', null, 'Carregando…');
  cv.width = cv.height = 512; zoom.type = 'range'; zoom.min = '1'; zoom.max = '3'; zoom.step = '0.01'; zoom.value = '1'; zoom.hidden = true; zoom.setAttribute('aria-label', 'Aproximar a foto');
  arq.type = 'file'; arq.accept = 'image/*'; arq.hidden = true; usa.type = escolhe.type = tira.type = sai.type = 'button'; usa.hidden = true; tira.hidden = true; rd.innerHTML = CAM; rd.setAttribute('role', 'button'); rd.tabIndex = 0; rd.setAttribute('aria-label', 'Escolher uma foto');
  bt.append(usa, escolhe, sai, tira); cx.append(el('h3', null, 'Foto do perfil'), dica, rd, zoom, arq, bt); sai.onclick = fecha;
  let img = null, z = 1, px = 0, py = 0;
  const pinta = () => { if (!img) return; const c = cv.getContext('2d'), k = Math.max(512 / img.width, 512 / img.height) * z, w = img.width * k, h = img.height * k; px = Math.min(0, Math.max(512 - w, px)); py = Math.min(0, Math.max(512 - h, py)); c.fillStyle = '#2a3047'; c.fillRect(0, 0, 512, 512); c.imageSmoothingQuality = 'high'; c.drawImage(img, px, py, w, h); };
  const pega = () => { arq.value = ''; arq.click(); };
  escolhe.onclick = pega; rd.onclick = () => { if (!img) pega(); }; rd.onkeydown = (e) => { if (!img && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pega(); } };
  arq.onchange = () => {
    const f = arq.files && arq.files[0]; if (!f) return; if (!/^image\//.test(f.type)) { S.toast('Escolha um arquivo de imagem.'); return; }
    const i = new Image(), u = URL.createObjectURL(f);
    i.onload = () => { URL.revokeObjectURL(u); img = i; z = 1; zoom.value = '1'; const k = Math.max(512 / i.width, 512 / i.height); px = (512 - i.width * k) / 2; py = (512 - i.height * k) / 2; rd.classList.remove('vazio'); rd.textContent = ''; rd.append(cv); rd.removeAttribute('role'); rd.removeAttribute('tabindex'); pinta(); zoom.hidden = false; usa.hidden = false; tira.hidden = true; escolhe.textContent = 'Escolher outra'; escolhe.classList.remove('vai'); dica.textContent = 'Arraste para ajustar e use a barra para aproximar.'; usa.focus(); };
    i.onerror = () => { URL.revokeObjectURL(u); S.toast('Não consegui abrir esta imagem. Tente outra.'); }; i.src = u;
  };
  zoom.oninput = () => { const v = z; z = parseFloat(zoom.value) || 1; px = 256 - (256 - px) * z / v; py = 256 - (256 - py) * z / v; pinta(); };
  let arr = null;
  rd.addEventListener('pointerdown', (e) => { if (!img) return; arr = { x: e.clientX, y: e.clientY, px, py }; try { rd.setPointerCapture(e.pointerId); } catch (x) {} });
  rd.addEventListener('pointermove', (e) => { if (!arr) return; const k = 512 / rd.clientWidth; px = arr.px + (e.clientX - arr.x) * k; py = arr.py + (e.clientY - arr.y) * k; pinta(); });
  const solta = () => { arr = null; }; rd.addEventListener('pointerup', solta); rd.addEventListener('pointercancel', solta);
  usa.onclick = () => {
    if (!img) return; usa.disabled = escolhe.disabled = true; usa.textContent = 'Enviando…';
    const fim = (ok) => { usa.disabled = escolhe.disabled = false; usa.textContent = 'Usar esta foto'; if (!ok) S.toast('Não consegui enviar a foto agora. Tente de novo.', 5000); };
    cv.toBlob(async (b) => {
      try {
        const jwt = await C.token(); if (!b || !jwt) return fim(false);
        const r = await fetch(URL0 + '/storage/v1/object/salinha-fotos/' + C.uid + '/foto', { method: 'POST', headers: { apikey: KEY, authorization: 'Bearer ' + jwt, 'content-type': 'image/jpeg', 'cache-control': 'max-age=3600', 'x-upsert': 'true' }, body: b });
        if (!r.ok) return fim(false);
        const foto = PREF + C.uid + '/foto?v=' + Date.now(), s = await salva(foto, jwt); if (!s || s.ok === false) return fim(false);
        if (perfil) perfil.foto = foto; fecha(); S.toast('Foto de perfil atualizada!', 3500); recarrega(); const d = $('#fjDica'); if (d) d.remove();
      } catch (e) { fim(false); }
    }, 'image/jpeg', 0.88);
  };
  tira.onclick = async () => { tira.disabled = true; try { const jwt = await C.token(), s = await salva(null, jwt); if (s && s.ok !== false) { if (perfil) perfil.foto = null; fecha(); S.toast('Foto removida.'); recarrega(); return; } } catch (e) {} tira.disabled = false; S.toast('Não consegui remover agora.'); };
  meuPerfil().then(() => {
    if (!tela.isConnected || img) return; dica.textContent = temFoto() ? 'Esta é a sua foto de agora. Ela aparece no seu cartão em todos os prédios.' : 'Escolha uma foto do seu aparelho. Ela aparece no seu cartão em todos os prédios.';
    if (temFoto()) { const f = el('img'); f.alt = 'Sua foto de agora'; f.referrerPolicy = 'no-referrer'; f.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block'; f.src = perfil.foto; rd.classList.remove('vazio'); rd.textContent = ''; rd.append(f); rd.style.cursor = 'pointer'; escolhe.textContent = 'Trocar a foto'; tira.hidden = false; }
    escolhe.classList.add('vai'); escolhe.focus();
  });
}
window.SALINHA_FOTOJA = { abre };

// 1) no quadradinho "Você", junto dos botões da chamada
function noQuadrado() {
  const t = document.querySelector('#tiles .tile'); if (!t) return; const bar = t.querySelector('.tc'); if (!bar || bar.querySelector('.fj')) return;
  const b = el('button', 'fj'); b.type = 'button'; b.title = 'Foto do perfil'; b.setAttribute('aria-label', 'Foto do perfil'); b.innerHTML = CAM; b.onclick = (e) => { e.stopPropagation(); abre(); }; bar.prepend(b);
}
// 2) no cartão da própria pessoa: o botão que o foto.js já põe lá abre esta tela (window.SALINHA_FOTOJA.abre)
// 3) um lembrete, uma vez por semana, para quem tem conta e ainda está sem foto
function lembra() {
  if ($('#fjDica') || $('#fjTela') || !conta() || temFoto() || Date.now() - (store.get('fotoDica', 0) || 0) < 7 * 864e5) return;
  const d = el('div'), s = el('span', null, 'Seu perfil ainda está sem foto.'), sim = el('button', 'vai', 'Pôr foto'), nao = el('button', null, 'Depois'); d.id = 'fjDica'; d.setAttribute('role', 'status'); sim.type = nao.type = 'button';
  const some = () => { store.set('fotoDica', Date.now()); d.remove(); }; sim.onclick = () => { some(); abre(); }; nao.onclick = some; d.append(s, sim, nao); document.body.append(d); setTimeout(() => { if (d.isConnected) some(); }, 25000);
}
S.on('enter', () => {
  setInterval(noQuadrado, 1500); setTimeout(noQuadrado, 900);
  setTimeout(async () => { await meuPerfil(); lembra(); }, 14000);
});
})();

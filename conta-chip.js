// Salinha: mostra, na entrada do app, se a pessoa está com a conta aberta. Quem chega por convite não vê nada.
(() => {
'use strict';
const CFG = window.SALINHA_CONFIG || {}, S = window.SALINHA;
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
if (!window.supabase || !CFG.supabaseUrl || /[?&]p=/.test(location.search)) return;
const css = document.createElement('style');
css.textContent = '#contaChip{position:fixed;top:12px;right:12px;z-index:6;display:flex;align-items:center;gap:8px;max-width:60vw;padding:8px 14px;border-radius:999px;background:rgba(30,34,49,.86);border:1px solid rgba(255,255,255,.1);color:#f3f1ea;font-weight:700;font-size:14px;text-decoration:none;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}#contaChip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#contaChip i{width:9px;height:9px;border-radius:50%;background:#5fd39c;flex:none}#contaChip.fora i{background:#f2b84b}@media (max-width:760px){#contaChip{position:static;margin:0 auto 10px;width:max-content;max-width:100%}}';
document.head.append(css);
const chip = document.createElement('a'), ponto = document.createElement('i'), txt = document.createElement('span');
chip.id = 'contaChip'; chip.href = '/conta'; chip.append(ponto, txt); chip.hidden = true;
const lobby = document.querySelector('#lobby'); if (!lobby) return;
lobby.prepend(chip);
if (S && S.on) S.on('enter', () => { chip.hidden = true; });
const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { storageKey: 'salinha-conta', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
sb.auth.getSession().then(({ data }) => {
  const u = data && data.session && data.session.user;
  if (u) {
    const m = u.user_metadata || {}, nome = (m.nome || m.full_name || m.name || u.email || '').split(' ')[0];
    const dias = Math.ceil((new Date(u.created_at).getTime() + 7 * 864e5 - Date.now()) / 864e5);
    txt.textContent = nome + (dias > 0 ? ' (teste grátis: ' + dias + (dias === 1 ? ' dia)' : ' dias)') : '');
    chip.title = 'Sua conta';
  } else { chip.classList.add('fora'); txt.textContent = 'Entrar ou criar conta'; }
  chip.hidden = !!document.querySelector('#game:not([hidden])');
}).catch(() => {});
})();

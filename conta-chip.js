// Salinha: a conta dentro do app.
// - mostra quem está com a conta aberta;
// - quando o servidor de contas já deixa qualquer pessoa se cadastrar (Google ligado ou cadastro sem e-mail de
//   confirmação), pede conta para criar prédio e para entrar por convite;
// - lembra ao convidado que, com a conta, ele também pode ter o prédio dele.
(() => {
'use strict';
const CFG = window.SALINHA_CONFIG || {}, S = window.SALINHA;
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
const lobby = document.querySelector('#lobby');
if (!window.supabase || !CFG.supabaseUrl || !lobby) return;
const convite = (/[?&]p=([^&#]+)/.exec(location.search) || [])[1] || '';
const aqui = location.pathname + location.search;
const css = document.createElement('style');
css.textContent = '#contaChip{position:fixed;top:12px;right:12px;z-index:6;display:flex;align-items:center;gap:8px;max-width:60vw;padding:8px 14px;border-radius:999px;background:rgba(30,34,49,.86);border:1px solid rgba(255,255,255,.1);color:#f3f1ea;font-weight:700;font-size:14px;text-decoration:none;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}#contaChip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#contaChip i{width:9px;height:9px;border-radius:50%;background:#5fd39c;flex:none}#contaChip.fora i{background:#f2b84b}'
  + '#seuPredio{max-width:760px;margin:16px auto 0;padding:14px 18px;border-radius:16px;background:rgba(242,184,75,.1);border:1px solid rgba(242,184,75,.35);color:#f3f1ea;font-size:14px;line-height:1.45;display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px}#seuPredio b{font-weight:900}#seuPredio span{flex:1 1 260px}#seuPredio a{color:#f2b84b;font-weight:900;text-underline-offset:3px;white-space:nowrap}'
  + '#portaria{position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:18px;background:rgba(13,15,22,.82);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}#portaria div{width:100%;max-width:420px;background:#1e2231;border:1px solid #343a55;border-top:6px solid #454d7a;border-radius:18px;padding:26px;color:#f3f1ea}#portaria h2{font-size:26px;font-weight:900;letter-spacing:-.3px;text-transform:none;color:#f3f1ea;margin:0;line-height:1.15}#portaria p{color:#c9cbd8;margin:10px 0 0;line-height:1.5}#portaria a{display:block;text-align:center;text-decoration:none;font-weight:900;font-size:18px;border-radius:14px;padding:14px 20px;margin-top:18px;background:#f2b84b;color:#231a05;box-shadow:0 5px 0 #b97f1c}#portaria a+a{margin-top:14px;background:transparent;color:#f3f1ea;box-shadow:inset 0 0 0 2px #343a55}'
  + '@media (max-width:760px){#contaChip{position:static;margin:0 auto 10px;width:max-content;max-width:100%}}';
document.head.append(css);
const el = (t, txt) => { const e = document.createElement(t); if (txt) e.textContent = txt; return e; };
const chip = el('a'), txt = el('span');
chip.id = 'contaChip'; chip.href = '/conta'; chip.append(el('i'), txt); chip.hidden = true; lobby.prepend(chip);
const noJogo = () => !!document.querySelector('#game:not([hidden])');
if (S && S.on) S.on('enter', () => { chip.hidden = true; const b = document.querySelector('#seuPredio'); if (b) b.hidden = true; });

const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { storageKey: 'salinha-conta', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
const nomePredio = () => !convite ? Promise.resolve('') : Promise.resolve(sb.rpc('salinha_info', { p_id: convite })).then((r) => (r.data && r.data.nome) || '').catch(() => '');

// O cadastro já funciona para qualquer pessoa? (consulta guardada por 5 minutos)
function contasAbertas() {
  if (CFG.exigirConta === true || CFG.exigirConta === false) return Promise.resolve(CFG.exigirConta);
  try { const c = JSON.parse(sessionStorage.getItem('salinha-contas') || 'null'); if (c && Date.now() - c.t < 3e5) return Promise.resolve(c.v); } catch (e) {}
  return fetch(CFG.supabaseUrl + '/auth/v1/settings', { headers: { apikey: CFG.supabaseKey } }).then((r) => r.json()).then((s) => {
    const v = !!(s && ((s.external && s.external.google) || s.mailer_autoconfirm));
    try { sessionStorage.setItem('salinha-contas', JSON.stringify({ v, t: Date.now() })); } catch (e) {}
    return v;
  }).catch(() => false);
}

function portaria(predio) {
  const fundo = el('div'), box = el('div'), ir = '&voltar=' + encodeURIComponent(aqui);
  fundo.id = 'portaria'; fundo.setAttribute('role', 'dialog'); fundo.setAttribute('aria-modal', 'true');
  const criar = el('a', 'Criar conta grátis'), entrar = el('a', 'Já tenho conta');
  criar.href = '/conta?criar=1' + ir; entrar.href = '/conta?entrar=1' + ir;
  box.append(
    el('h2', convite ? (predio ? 'Você foi convidado para o prédio ' + predio : 'Você foi convidado para um prédio') : 'Crie sua conta para abrir um prédio'),
    el('p', convite ? 'Para entrar, crie sua conta. É grátis e leva um minuto. Com ela você também pode criar o seu próprio prédio quando quiser.' : 'É grátis por 7 dias, sem cartão. Depois é só mandar o link para o time.'),
    criar, entrar);
  fundo.append(box); document.body.append(fundo); criar.focus();
}

sb.auth.getSession().then(({ data }) => {
  const u = data && data.session && data.session.user;
  if (!u) {
    chip.classList.add('fora'); txt.textContent = 'Entrar ou criar conta'; chip.href = '/conta?voltar=' + encodeURIComponent(aqui); chip.hidden = noJogo();
    contasAbertas().then((sim) => { if (sim) nomePredio().then(portaria); });
    return;
  }
  const m = u.user_metadata || {}, inteiro = m.nome || m.full_name || m.name || '', nome = (inteiro || u.email || '').split(' ')[0];
  const dias = Math.ceil((new Date(u.created_at).getTime() + 7 * 864e5 - Date.now()) / 864e5);
  txt.textContent = nome + (!convite && dias > 0 ? ' (teste grátis: ' + dias + (dias === 1 ? ' dia)' : ' dias)') : '');
  chip.title = 'Sua conta'; chip.hidden = noJogo();
  // o nome da conta já vem preenchido
  const preenche = () => { const campo = document.querySelector('#name'); if (campo && !campo.value && inteiro && !noJogo()) { campo.value = inteiro.split(' ')[0].slice(0, 18); campo.dispatchEvent(new Event('input', { bubbles: true })); } };
  preenche(); setTimeout(preenche, 400); setTimeout(preenche, 1500); if (S && S.on) S.on('lobby', () => setTimeout(preenche, 60));
  // convidado: com a mesma conta ele também pode ter o prédio dele
  if (convite) {
    const b = el('div'), t = el('span'), a1 = el('a', 'Criar meu prédio'), a2 = el('a', 'Ver planos');
    b.id = 'seuPredio'; t.append(el('b', 'Quer um prédio só seu? '), 'Com a sua conta você também pode criar o seu e convidar o seu time.');
    a1.href = '/app'; a2.href = '/#planos'; a1.target = a2.target = '_blank'; a1.rel = a2.rel = 'noopener';
    b.append(t, a1, a2); b.hidden = noJogo(); lobby.append(b);
    if (S && S.on && S.toast) S.on('enter', () => setTimeout(() => { if (!(S.dono && S.dono())) S.toast('Dica: com a sua conta você também pode criar o seu prédio.'); }, 5000));
  }
}).catch(() => {});
})();

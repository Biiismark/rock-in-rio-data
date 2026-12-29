// Modo app: dentro do app das lojas (ou instalado na tela inicial) não aparece nada de compra nem de planos.
(() => {
  try {
    const q = /[?&]origem=app\b/.test(location.search);
    // no computador (Windows, Microsoft Store, Mac) o app instalado mostra tudo; a restrição de compra vale só para celular e tablet
    const ua = navigator.userAgent, mov = /Android|iPhone|iPad|iPod/i.test(ua) || !!(navigator.userAgentData && navigator.userAgentData.mobile) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    const s = (((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true) && mov) || /SalinhaApp/i.test(ua) || document.referrer.indexOf('android-app://') === 0;
    if (q || s || sessionStorage.getItem('salinha.app') === '1') { sessionStorage.setItem('salinha.app', '1'); document.documentElement.classList.add('modo-app'); }
  } catch (e) {}
  const st = document.createElement('style');
  st.textContent = 'html.modo-app a[href*="planos"],html.modo-app a[href*="azirt"],html.modo-app .venda,html.modo-app #instalarApp,html.modo-app .as-pag{display:none!important}';
  document.head.append(st);
})();
// Quem já tem conta e abre a Salinha "pelo começo" (app do computador, app do celular, atalho, /app sem prédio)
// vai direto para "Meus prédios" no painel, em vez de cair na tela de criar prédio.
(() => {
  try {
    if (location.pathname.replace(/\.html$/, '') !== '/app') return;
    const q = new URLSearchParams(location.search);
    for (const k of q.keys()) if (k !== 'origem' && !/^utm_/.test(k)) return;      // link de prédio, guia, novo prédio etc.: segue normal
    if (sessionStorage.getItem('salinha.voltar') || sessionStorage.getItem('salinha.pausado')) return;   // recarregando de dentro de um prédio, ou janela pausada
    const t = JSON.parse(localStorage.getItem('salinha-conta') || 'null');
    if (!t || !(t.refresh_token || (t.currentSession && t.currentSession.refresh_token))) return;
    document.documentElement.style.visibility = 'hidden';
    location.replace('/painel' + (q.get('origem') === 'app' ? '?origem=app' : ''));
  } catch (e) {}
})();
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

// Convite para instalar o aplicativo: aparece no cantinho para quem está usando pelo navegador.
(() => {
  const instalado = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches || navigator.standalone === true;
  let visto = 0; try { visto = +localStorage.getItem('salinha.instalar') || 0; } catch (e) {}
  if (instalado || Date.now() - visto < 7 * 864e5) return;                       // quem fechou só vê de novo depois de uma semana
  const celular = matchMedia('(max-width: 760px)').matches, iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) && !window.MSStream;
  const st = document.createElement('style');
  st.textContent = '#instalarApp{position:fixed;left:12px;bottom:12px;z-index:60;display:flex;align-items:center;gap:10px;max-width:min(360px,calc(100vw - 24px));padding:10px 8px 10px 12px;border-radius:16px;background:rgba(22,25,36,.93);border:1px solid rgba(255,255,255,.12);color:#f3f1ea;box-shadow:0 12px 30px rgba(0,0,0,.4);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);font-size:13px;line-height:1.3;animation:instSobe .45s ease both}'
    + '#instalarApp img{width:36px;height:36px;border-radius:10px;flex:none}#instalarApp div{flex:1;min-width:0;color:#c9cbd8}#instalarApp b{display:block;font-size:14px;font-weight:900;color:#f3f1ea}'
    + '#instalarApp .ir{flex:none;background:#f2b84b;color:#231a05;font-weight:900;border-radius:10px;padding:9px 13px;font-size:13px;box-shadow:0 3px 0 #b97f1c}#instalarApp .ir:active{transform:translateY(2px);box-shadow:0 1px 0 #b97f1c}'
    + '#instalarApp .x{flex:none;background:transparent;color:#9aa0b8;font-size:20px;line-height:1;padding:4px 6px;border-radius:8px}#instalarApp .x:hover{color:#f3f1ea;background:rgba(255,255,255,.08)}'
    + '@keyframes instSobe{from{opacity:0;transform:translateY(14px)}}body:has(#game:not([hidden])) #instalarApp{bottom:auto;top:12px;max-width:300px}@media (max-width:760px){#instalarApp{position:static;margin:14px auto 0;animation:none}}';
  document.head.append(st);
  let pedido = null, card = null;
  const fecha = (lembrar) => { if (card) card.remove(); card = null; if (lembrar) try { localStorage.setItem('salinha.instalar', String(Date.now())); } catch (e) {} };
  function mostra(dica) {
    if (card) return;
    card = document.createElement('div'); card.id = 'instalarApp'; card.setAttribute('role', 'region'); card.setAttribute('aria-label', 'Instalar o aplicativo');
    const img = document.createElement('img'), txt = document.createElement('div'), t = document.createElement('b'), x = document.createElement('button');
    img.src = '/icone-192.png'; img.alt = ''; t.textContent = celular ? 'Instale a Salinha no celular' : 'Instale a Salinha no computador';
    txt.append(t, dica || 'Abre com um clique, em janela própria.');
    x.className = 'x'; x.type = 'button'; x.textContent = '×'; x.title = 'Agora não'; x.setAttribute('aria-label', 'Agora não'); x.onclick = () => fecha(true);
    card.append(img, txt);
    if (!dica) {
      const ir = document.createElement('button'); ir.className = 'ir'; ir.type = 'button'; ir.textContent = 'Instalar';
      ir.onclick = () => { const p = pedido; if (!p) return; pedido = null; p.prompt(); Promise.resolve(p.userChoice).then((r) => fecha(!r || r.outcome !== 'accepted')).catch(() => fecha(false)); };
      card.append(ir);
    }
    card.append(x);
    if (celular && lobby) lobby.append(card); else if (!celular) document.body.append(card);   // no celular fica na entrada, sem cobrir o jogo
  }
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pedido = e; mostra(); });
  addEventListener('appinstalled', () => fecha(false));
  if (iphone && celular) mostra('Toque em Compartilhar e depois em "Adicionar à Tela de Início".');
})();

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
    el('p', convite ? 'Para entrar, crie sua conta. É grátis e leva um minuto. Com ela você também pode criar o seu próprio prédio quando quiser.' : document.documentElement.classList.contains('modo-app') ? 'Crie o seu prédio e mande o link para o time.' : 'É grátis por 7 dias, sem cartão. Depois é só mandar o link para o time.'),
    criar, entrar);
  fundo.append(box); document.body.append(fundo); criar.focus();
}

// reta final do teste grátis (3 dias ou menos): o dono vê, uma vez por dia e dentro do prédio dele, quando o teste acaba e o que acontece depois
let dadosTeste = null;
function avisoTeste(d) {
  if (d) dadosTeste = d; d = dadosTeste;
  if (!d || !d.teste_fim || document.documentElement.classList.contains('modo-app')) return;
  if (d.assinatura && d.assinatura.vale && d.assinatura.status === 'ativa') return;
  const resta = new Date(d.teste_fim).getTime() - Date.now(), dias = Math.ceil(resta / 864e5); if (!(resta > 0) || dias > 3) return;
  if (!noJogo() || !(S && S.dono && S.dono()) || document.querySelector('#avisoTeste,#ptEspera,#ttCaixa,#guiaCartao')) return;
  const hoje = new Date().toDateString(); try { if (localStorage.getItem('salinha.avisoTeste') === hoje) return; localStorage.setItem('salinha.avisoTeste', hoje); } catch (e) {}
  if (!document.querySelector('#avisoTesteCss')) { const c = document.createElement('style'); c.id = 'avisoTesteCss'; c.textContent = '#avisoTeste{position:fixed;z-index:60;left:16px;bottom:92px;width:min(360px,calc(100vw - 32px));padding:16px 16px 12px;border-radius:18px;background:linear-gradient(170deg,#2c2540,#14161f 80%);border:1.5px solid rgba(239,123,123,.6);box-shadow:0 20px 50px rgba(0,0,0,.55);color:#f3f1ea;font-family:Nunito,system-ui,sans-serif}#avisoTeste h3{margin:0;font-size:18px;font-weight:900}#avisoTeste p{margin:6px 0 0;color:#c3c6d6;font-size:14px;line-height:1.45}#avisoTeste .bts{display:flex;gap:8px;margin-top:12px}#avisoTeste a,#avisoTeste button{flex:1;text-align:center;text-decoration:none;border:0;border-radius:12px;padding:10px;font:900 14.5px Nunito,system-ui,sans-serif;cursor:pointer}#avisoTeste a{background:#f2b84b;color:#231a05;box-shadow:0 3px 0 #b97f1c}#avisoTeste button{background:transparent;color:#9aa0b8}#avisoTeste button:hover{color:#f3f1ea}@media (max-width:760px){#avisoTeste{left:50%;transform:translateX(-50%);bottom:150px}}'; document.head.append(c); }
  const box = document.createElement('div'), h = document.createElement('h3'), p = document.createElement('p'), bts = document.createElement('div'), a = document.createElement('a'), x = document.createElement('button');
  box.id = 'avisoTeste'; box.setAttribute('role', 'status'); bts.className = 'bts'; x.type = 'button';
  h.textContent = dias <= 1 ? 'Seu teste grátis acaba em menos de 1 dia' : 'Seu teste grátis acaba em ' + dias + ' dias';
  p.textContent = 'Depois disso o prédio fica pausado e o time não consegue entrar. Tudo o que você montou continua guardado. Os planos começam em R$ 49,90 por mês.';
  a.href = '/painel#planos'; a.textContent = 'Ver planos'; x.textContent = 'Depois';
  x.onclick = () => box.remove(); bts.append(a, x); box.append(h, p, bts); document.body.append(box);
}
if (S && S.on) S.on('enter', () => setTimeout(() => avisoTeste(), 9000));
function pausa(negado) {
  if (document.querySelector('#portaria')) return; const fundo = el('div'), box = el('div'), a1 = el('a', 'Ativar um plano'), a2 = el('a', 'Abrir meu painel');
  fundo.id = 'portaria'; fundo.setAttribute('role', 'dialog'); fundo.setAttribute('aria-modal', 'true'); a1.href = '/painel#planos'; a2.href = '/painel';
  if (negado) box.append(el('h2', 'Teste grátis já usado'), el('p', 'O teste de 7 dias vale uma vez por pessoa, e este aparelho ou e-mail já usou o seu. Para criar ou abrir prédios, ative um plano. Quem foi convidado para um prédio continua entrando normalmente.'), a1, a2);
  else if (document.documentElement.classList.contains('modo-app')) box.append(el('h2', 'Seu teste grátis terminou'), el('p', 'Enviamos para o seu e-mail como continuar. O que você já montou continua guardado.'), a2);
  else box.append(el('h2', 'Seu teste grátis terminou'), el('p', 'Para criar ou abrir prédios, ative um plano na sua conta. O que você já montou continua guardado.'), a1, a2);
  fundo.append(box); document.body.append(fundo); a1.focus();
}

// Afiliados dentro do jogo: um botão brilhando no canto do mapa e outro no menu do prédio (junto de "Plano e assinatura")
// levam ao painel de afiliado. Só para quem está com a conta aberta e fora do app das lojas.
function afiliadoNoJogo(sb) {
  if (document.documentElement.classList.contains('modo-app') || document.querySelector('#afilBtn')) return;
  const st = document.createElement('style');
  st.textContent = '@keyframes afilBrilho{0%,100%{box-shadow:0 0 0 1.5px #f2b84b,0 0 14px 2px rgba(242,184,75,.45),0 10px 24px rgba(0,0,0,.45)}50%{box-shadow:0 0 0 1.5px #ffd27a,0 0 26px 7px rgba(242,184,75,.75),0 10px 24px rgba(0,0,0,.45)}}'
    + '@keyframes afilReflexo{0%,55%{transform:translateX(-130%) skewX(-20deg)}100%{transform:translateX(330%) skewX(-20deg)}}'
    + '#afilBtn{position:fixed;left:12px;top:12px;z-index:58;display:flex;align-items:center;gap:8px;padding:8px 8px 8px 12px;border-radius:999px;background:linear-gradient(135deg,#2b2412,#1a1c28 60%);color:#f3f1ea;font:800 14px/1.1 Nunito,system-ui,sans-serif;border:0;cursor:pointer;overflow:hidden;animation:afilBrilho 1.8s ease-in-out infinite;max-width:calc(100vw - 24px)}'
    + '#afilBtn::after{content:"";position:absolute;top:0;bottom:0;left:0;width:34%;background:linear-gradient(90deg,transparent,rgba(255,230,160,.38),transparent);animation:afilReflexo 3.2s ease-in-out infinite;pointer-events:none}'
    + '#afilBtn .ic{font-size:18px}#afilBtn b{color:#f2b84b;font-weight:900}#afilBtn .tag{font-size:11px;font-weight:900;color:#231a05;background:#f2b84b;border-radius:999px;padding:3px 8px;white-space:nowrap}'
    + '#afilBtn .x{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;color:#9aa0b8;font-size:15px;line-height:1}#afilBtn .x:hover{background:rgba(255,255,255,.1);color:#f3f1ea}'
    + '#afilBtn:hover{filter:brightness(1.08)}#afilBtn:focus-visible{outline:3px solid #f2b84b;outline-offset:3px}'
    + '#afilCard{position:fixed;left:12px;top:64px;z-index:75;width:min(360px,calc(100vw - 24px));padding:18px;border-radius:20px;background:linear-gradient(170deg,#2b2614,#14161f 70%);border:1.5px solid rgba(242,184,75,.7);box-shadow:0 0 30px rgba(242,184,75,.25),0 24px 56px rgba(0,0,0,.6);color:#f3f1ea;font-family:Nunito,system-ui,sans-serif}'
    + '#afilCard h3{margin:0 0 8px;font:800 21px/1.15 "Bricolage Grotesque",Nunito,sans-serif;letter-spacing:-.01em}#afilCard p{margin:0 0 10px;font-size:15px;color:#d6d8e3;line-height:1.45}#afilCard .faixa{display:inline-block;margin-bottom:10px;font-size:12px;font-weight:900;color:#231a05;background:#f2b84b;border-radius:999px;padding:4px 10px}'
    + '#afilCard .num{display:flex;gap:8px;margin:4px 0 12px}#afilCard .num div{flex:1;background:rgba(15,17,25,.7);border:1px solid #2f3550;border-radius:12px;padding:8px 10px}#afilCard .num b{display:block;font:800 22px/1 "Bricolage Grotesque",sans-serif;color:#5fd39c}#afilCard .num span{font-size:12px;color:#9aa0b8;font-weight:800}'
    + '#afilCard .acoes{display:flex;gap:8px;flex-wrap:wrap}#afilCard .acoes a,#afilCard .acoes button{flex:1 1 140px;text-align:center;text-decoration:none;font:900 14px Nunito,sans-serif;border-radius:12px;padding:11px 12px;border:0;cursor:pointer}'
    + '#afilCard .ir{background:#f2b84b;color:#231a05;box-shadow:0 3px 0 #b97f1c}#afilCard .cp{background:rgba(255,255,255,.09);color:#f3f1ea}#afilCard .fx{position:absolute;right:10px;top:8px;background:none;border:0;color:#9aa0b8;font-size:20px;cursor:pointer}'
    + '#afilMenu{display:block;margin:10px 14px 2px;width:calc(100% - 28px);padding:12px;border-radius:12px;border:0;cursor:pointer;font:900 15px Nunito,sans-serif;color:#231a05;background:linear-gradient(90deg,#f2b84b,#ffd27a,#f2b84b);background-size:200% 100%;animation:afilBrilho 1.8s ease-in-out infinite,afilFaixa 2.6s linear infinite;text-align:left}'
    + '#afilMenu small{display:block;font-size:12px;font-weight:800;opacity:.75}@keyframes afilFaixa{to{background-position:-200% 0}}'
    + '@media (max-width:760px){#afilBtn{font-size:12.5px;padding:6px 6px 6px 10px}#afilBtn .long{display:none}#afilCard{top:56px}}'
    + '@media (prefers-reduced-motion:reduce){#afilBtn,#afilMenu{animation:none;box-shadow:0 0 0 1.5px #f2b84b,0 0 18px 4px rgba(242,184,75,.55)}#afilBtn::after{display:none}}';
  document.head.append(st);
  let fechado = false, card = null, dados = null;
  const pegaDados = () => dados ? Promise.resolve(dados) : Promise.resolve(sb.rpc('salinha_afiliado_meu')).then((r) => { if (r && r.data && r.data.ok) dados = r.data; return dados; }).catch(() => null);
  const real = (c) => (Number(c || 0) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  function abreCard() {
    if (card) { card.remove(); card = null; return; }
    card = el('div'); card.id = 'afilCard'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Programa de afiliados');
    const fx = el('button', '×'); fx.className = 'fx'; fx.type = 'button'; fx.setAttribute('aria-label', 'Fechar'); fx.onclick = () => { card.remove(); card = null; };
    const num = el('div'); num.className = 'num';
    const ir = el('a', 'Abrir meu painel de afiliado'); ir.className = 'ir'; ir.href = '/afiliados'; ir.target = '_blank'; ir.rel = 'noopener';
    const cp = el('button', 'Copiar meu link'); cp.className = 'cp'; cp.type = 'button';
    cp.onclick = () => pegaDados().then((d) => {
      if (!d) { cp.textContent = 'Abra o painel para pegar o link'; return; }
      const link = 'https://usesalinha.com/r/' + d.codigo;
      (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(link) : Promise.reject()).then(() => { cp.textContent = 'Link copiado!'; if (S && S.toast) S.toast('Seu link de afiliado foi copiado: ' + link.replace('https://', ''), 5000); }, () => { cp.textContent = link.replace('https://', ''); });
    });
    const acoes = el('div'); acoes.className = 'acoes'; acoes.append(ir, cp);
    const faixa = el('span', 'Condição de lançamento'); faixa.className = 'faixa';
    card.append(fx, faixa, el('h3', 'Indique a Salinha e ganhe 60%'),
      el('p', 'Quem criar conta pelo seu link e assinar um plano vale 60% do primeiro pagamento para você, e mais 20% de cada renovação. O dinheiro cai por Pix.'),
      el('p', 'Os 60% são uma oportunidade de lançamento, enquanto a Salinha está começando. Aproveite agora.'), num, acoes);
    document.body.append(card);
    pegaDados().then((d) => { if (!d || !card) return; num.textContent = ''; [[d.numeros.cadastros || 0, 'contas pelo seu link'], [real((d.saldos.disponivel || 0) + (d.saldos.espera || 0)), 'a receber']].forEach((x) => { const c = el('div'); c.append(el('b', String(x[0])), el('span', x[1])); num.append(c); }); });
  }
  const btn = el('button'); btn.id = 'afilBtn'; btn.type = 'button'; btn.hidden = true; btn.setAttribute('aria-label', 'Programa de afiliados: ganhe 60% indicando a Salinha');
  const ic = el('span', '💰'); ic.className = 'ic'; const tx = el('span'); tx.append(el('span', 'Ganhe '), el('b', '60%'), (() => { const l = el('span', ' indicando a Salinha'); l.className = 'long'; return l; })());
  const tag = el('span', 'Só agora'); tag.className = 'tag';
  const x = el('span', '×'); x.className = 'x'; x.setAttribute('role', 'button'); x.setAttribute('aria-label', 'Esconder');
  // fechou: some por 7 dias neste aparelho (antes voltava a cada entrada). O acesso continua pelo menu do Prédio.
  x.onclick = (ev) => { ev.stopPropagation(); fechado = true; btn.hidden = true; try { localStorage.setItem('salinha.afilFechado', String(Date.now())); } catch (e2) {} if (card) { card.remove(); card = null; } };
  try { if (Date.now() - Number(localStorage.getItem('salinha.afilFechado') || 0) < 7 * 864e5) fechado = true; } catch (e3) {}
  btn.append(ic, tx, tag, x); btn.onclick = abreCard; document.body.append(btn);
  // aparece no jogo, fora do tutorial; desce se o convite para instalar o app estiver no mesmo canto
  setInterval(() => {
    const T = window.SALINHA_TUTORIAL, tut = !!(T && T.passo && T.passo() >= 0) || !!window.SALINHA_NOVATO || !!document.querySelector('#guiaCartao');      // na primeira visita não aparece
    btn.hidden = fechado || !noJogo() || tut;
    // procura um lugar livre na coluna da esquerda: não fica em cima de vídeo, botão, chat, aviso nem do joystick
    let topo = -1;
    if (!btn.hidden) {
      const OBST = '#tiles .tile, #game button:not(#afilBtn), #game a, #game .pop:not([hidden]), #chat:not([hidden]), #people:not([hidden]), #escAviso, #zone, #canto, #toast, #joy, #novaVersao, #instalarApp, #avisoTeste, #guiaFaixa, #ptEspera, #ttCaixa, #portaria, .tut, #tutorial';
      const W = innerWidth, H = innerHeight, larg = btn.offsetWidth || 230, alt = btn.offsetHeight || 36, m = 6;
      const caixas = [...document.querySelectorAll(OBST)].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 4 && r.height > 4 && r.width * r.height < W * H * 0.4 && r.bottom > 0 && r.top < H);
      const livre = (y) => caixas.every((r) => r.right < 12 - m || r.left > 12 + larg + m || r.bottom < y - m || r.top > y + alt + m);
      for (let y = 12; y < H - alt - 90; y += 8) { if (livre(y)) { topo = y; break; } }
    }
    if (topo < 0) { if (!btn.hidden) btn.style.visibility = 'hidden'; topo = 12; } else btn.style.visibility = '';
    btn.style.top = topo + 'px'; if (card) card.style.top = Math.max(8, Math.min(topo + (btn.offsetHeight || 36) + 10, innerHeight - card.offsetHeight - 8)) + 'px';
    if (card && !noJogo()) { card.remove(); card = null; }
    // menu do prédio: botão logo abaixo de "Plano e assinatura"
    const pop = document.querySelector('#admin');
    if (pop && !pop.querySelector('#afilMenu')) {
      const m = el('button'); m.id = 'afilMenu'; m.type = 'button'; m.append('💰 Afiliados: ganhe 60% indicando', el('small', 'Oportunidade de lançamento. Abre o seu painel de afiliado.'));
      m.onclick = () => { window.open('/afiliados', '_blank', 'noopener'); };
      const as = pop.querySelector('#asBotao'); if (as) as.after(m); else pop.prepend(m);
    } else if (pop) { const m = pop.querySelector('#afilMenu'), as = pop.querySelector('#asBotao'); if (m && as && as.nextElementSibling !== m) as.after(m); }
  }, 1200);
}

sb.auth.getSession().then(({ data }) => {
  const u = data && data.session && data.session.user;
  if (!u) {
    chip.classList.add('fora'); txt.textContent = 'Entrar ou criar conta'; chip.href = '/conta?voltar=' + encodeURIComponent(aqui); chip.hidden = noJogo();
    contasAbertas().then((sim) => { if (sim) nomePredio().then(portaria); });
    return;
  }
  const m = u.user_metadata || {}, inteiro = m.nome || m.full_name || m.name || '', nome = (inteiro || u.email || '').split(' ')[0];
  // a conta de quem está aqui: os cargos do prédio ficam presos a ela (o servidor confere pela sessão, não pelo nome)
  window.SALINHA_CONTA = { uid: u.id, nome: inteiro, token: () => sb.auth.getSession().then((r) => (r.data && r.data.session ? r.data.session.access_token : null)) };
  const dias = Math.ceil((new Date(u.created_at).getTime() + 7 * 864e5 - Date.now()) / 864e5);
  txt.textContent = nome + (!convite && dias > 0 ? ' (teste grátis: ' + dias + (dias === 1 ? ' dia)' : ' dias)') : '');
  chip.title = 'Seu painel: prédios e assinatura'; chip.href = '/painel'; chip.hidden = noJogo();
  afiliadoNoJogo(sb);
  // o prédio fica ligado à conta de quem criou: assim ele aparece no painel e o dono entra por qualquer aparelho
  if (S && S.on && S.store) S.on('enter', () => setTimeout(() => { try { const id = new URLSearchParams(location.search).get('p'), tok = (S.store.get('donos', {}) || {})[id]; if (id && tok) Promise.resolve(sb.rpc('salinha_predio_vincular', { p_id: id, p_token: tok })).catch(() => {}); } catch (e) {} }, 1500));
  // teste vencido e sem plano: não dá para criar prédio novo
  // e confere se este aparelho já teve teste antes (uma vez por pessoa)
  const aparelho = () => new Promise((ok) => { if (window.salinhaAparelho) return ok(window.salinhaAparelho(sb)); const s = document.createElement('script'); s.src = '/aparelho.js'; s.onload = () => ok(window.salinhaAparelho ? window.salinhaAparelho(sb) : null); s.onerror = () => ok(null); document.head.append(s); });
  aparelho().then((ap) => {
    if (ap && ap.teste_fim && !convite) { const d = Math.ceil((new Date(ap.teste_fim).getTime() - Date.now()) / 864e5); txt.textContent = nome + (d > 0 ? ' (teste grátis: ' + d + (d === 1 ? ' dia)' : ' dias)') : ''); }
    if (!convite) Promise.resolve(sb.rpc('salinha_painel')).then((r) => { if (r && r.data && r.data.bloqueada && !noJogo()) pausa(r.data.teste_negado); else if (r && r.data) avisoTeste(r.data); }).catch(() => {});
  });
  // o nome da conta já vem preenchido
  const preenche = () => { const campo = document.querySelector('#name'); if (campo && !campo.value && inteiro && !noJogo()) { campo.value = inteiro.split(' ')[0].slice(0, 18); campo.dispatchEvent(new Event('input', { bubbles: true })); } };
  preenche(); setTimeout(preenche, 400); setTimeout(preenche, 1500); if (S && S.on) S.on('lobby', () => setTimeout(preenche, 60));
  // convidado: com a mesma conta ele também pode ter o prédio dele
  if (convite) {
    const b = el('div'), t = el('span'), a1 = el('a', 'Criar meu prédio'), a2 = el('a', 'Ver planos');
    b.id = 'seuPredio'; t.append(el('b', 'Quer um prédio só seu? '), 'Com a sua conta você também pode criar o seu e convidar o seu time.');
    a1.href = '/app'; a2.href = '/#planos'; a1.target = a2.target = '_blank'; a1.rel = a2.rel = 'noopener';
    b.append(t, a1, a2); b.hidden = noJogo(); lobby.append(b);
    if (S && S.on && S.toast) S.on('enter', () => setTimeout(() => { if (!window.SALINHA_NOVATO && !(S.dono && S.dono())) S.toast('Dica: com a sua conta você também pode criar o seu prédio.'); }, 5000));
  }
}).catch(() => {});
})();

// Celular: a coluna de botões da direita começa recolhida num botão só ("Mais"); um toque abre, outro fecha.
// No computador fica tudo à mostra, como sempre.
(() => {
  const pequeno = () => matchMedia('(max-width: 760px), (max-height: 500px)').matches;
  const st = document.createElement('style');
  st.textContent = '#canto.recolhe>button:not(#cantoMais){display:none!important}#canto.recolhe.espia>button::after,#canto.recolhe.espia>button::before{display:none!important}'
    + '#cantoMais{position:relative;order:-1}#cantoMais svg{transition:transform .2s}#canto:not(.recolhe) #cantoMais svg{transform:rotate(45deg)}'
    + '#cantoMais i{position:absolute;top:4px;right:4px;width:9px;height:9px;border-radius:50%;background:#ef7b7b;box-shadow:0 0 0 2px #14161f}'
    + '@media (min-width:761px) and (min-height:501px){#cantoMais{display:none!important}}';
  document.head.append(st);
  let feito = false;
  const liga = () => {
    const c = document.getElementById('canto'); if (!c) return;
    if (!document.getElementById('cantoMais')) {
      const b = document.createElement('button'); b.id = 'cantoMais'; b.type = 'button'; b.setAttribute('aria-label', 'Mais ferramentas'); b.setAttribute('aria-expanded', 'false');
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
      b.onclick = (e) => { e.stopPropagation(); c.classList.toggle('recolhe'); b.setAttribute('aria-expanded', String(!c.classList.contains('recolhe'))); };
      c.prepend(b);
      // tocou numa ferramenta: a coluna volta a recolher
      c.addEventListener('click', (e) => { const t = e.target.closest('button'); if (t && t !== b && pequeno()) setTimeout(() => { c.classList.add('recolhe'); b.setAttribute('aria-expanded', 'false'); }, 250); });
      document.addEventListener('pointerdown', (e) => { if (pequeno() && !c.contains(e.target) && !c.classList.contains('recolhe')) { c.classList.add('recolhe'); b.setAttribute('aria-expanded', 'false'); } }, true);
    }
    if (!feito) { feito = true; if (pequeno()) c.classList.add('recolhe'); }
    // aviso escondido (por exemplo, alguém esperando na portaria): bolinha vermelha no botão "Mais"
    const b = document.getElementById('cantoMais'), aviso = [...c.querySelectorAll('button:not(#cantoMais) em')].some((e) => !e.hidden && e.textContent.trim() && e.textContent.trim() !== '0');
    let i = b.querySelector('i'); if (aviso && !i) { i = document.createElement('i'); b.append(i); } else if (!aviso && i) i.remove();
  };
  setInterval(liga, 1000);
  addEventListener('resize', () => { const c = document.getElementById('canto'); if (c && !pequeno()) c.classList.remove('recolhe'); else if (c && pequeno() && !c.classList.contains('recolhe')) c.classList.add('recolhe'); });
})();

// Versão nova no ar: quem está com a página aberta há tempo recebe um convite para atualizar (as novidades só entram ao recarregar).
(() => {
  const ARQ = ['app.js', 'bonecos.js', 'cenario.js', 'jogos.js', 'jogos2.js', 'telao.js', 'reuniao.js', 'planos.js', 'supremo.js', 'tutorial.js', 'portaria.js', 'voz.js', 'arquivos.js', 'montavel.js', 'fliperama.js', 'mural.js', 'equipe.js', 'campanhas.js', 'escritorios.js', 'tarefas-voz.js', 'objetos.js', 'vivos.js', 'termometro.js', 'agenda.js', 'escaninho.js', 'foto.js', 'config.js', 'conta-chip.js']; let base = null, avisou = false;
  const marca = (modo) => Promise.all(ARQ.map((f) => fetch(f, { method: 'HEAD', cache: modo || 'no-store' }).then((r) => (r.ok ? r.headers.get('etag') || r.headers.get('last-modified') || '' : '')).catch(() => null))).then((l) => (l.includes(null) ? null : l.join('|')));
  function mostra(m) {
    try { if (m && localStorage.getItem('salinha.versaoVista') === m) return; } catch (e) {}   // já dispensou esta versão: não insiste
    avisou = true;
    const st = document.createElement('style');
    st.textContent = '#novaVersao{position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:80;display:flex;align-items:center;gap:10px;padding:9px 10px 9px 16px;border-radius:999px;background:rgba(20,22,31,.96);border:1.5px solid #f2b84b;box-shadow:0 0 0 5px rgba(242,184,75,.14),0 16px 36px rgba(0,0,0,.5);color:#f3f1ea;font:800 14px Nunito,system-ui,sans-serif;white-space:nowrap;animation:nvCai .5s cubic-bezier(.2,1.4,.4,1) both}#novaVersao button{border-radius:999px;padding:8px 14px;background:linear-gradient(160deg,#ffd066,#f2a23c);color:#231a05;font:900 13.5px Nunito,system-ui,sans-serif}#novaVersao button.x{background:none;color:#9aa0b8;padding:6px 8px}@keyframes nvCai{from{opacity:0;transform:translate(-50%,-40px)}to{opacity:1;transform:translate(-50%,0)}}';
    const b = document.createElement('div'), t = document.createElement('span'), ok = document.createElement('button'), x = document.createElement('button');
    b.id = 'novaVersao'; t.textContent = 'Tem novidade na Salinha'; ok.type = x.type = 'button'; ok.textContent = 'Atualizar agora'; x.textContent = '✕'; x.className = 'x'; x.title = 'Depois';
    const vista = () => { try { if (m) localStorage.setItem('salinha.versaoVista', m); } catch (e) {} };
    ok.onclick = () => { vista(); if (window.SALINHA_VOLTAR) window.SALINHA_VOLTAR(); location.reload(); }; x.onclick = () => { vista(); b.remove(); }; b.append(t, ok, x); document.head.append(st); document.body.append(b);
  }
  // base = a versão que esta página carregou (o que está no cache do navegador); se o app abriu com arquivos velhos, o aviso aparece logo
  const confere = () => { if (avisou || document.hidden) return; (base == null ? marca('force-cache').then((b) => { if (b != null) base = b; }) : Promise.resolve()).then(() => marca()).then((m) => { if (m == null || base == null) return; if (m !== base) mostra(m); }); };
  setTimeout(confere, 5000); setInterval(confere, 120000); document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(confere, 800); });
  window.SALINHA_VERSAO = { confere, mostra };
})();

// Trocas de tela sem "piscada": atualizar, recarregar (F5), trocar de prédio e sair passam por uma tela de espera só,
// e quem estava dentro do prédio volta direto para dentro, sem passar pela tela de entrada.
(() => {
  const K = 'salinha.voltar', dentro = () => { const g = document.getElementById('game'); return !!(g && !g.hidden); };
  const le = () => { try { return JSON.parse(sessionStorage.getItem(K) || 'null'); } catch (e) { return null; } };
  const grava = (o) => { try { sessionStorage.setItem(K, JSON.stringify(o)); } catch (e) {} };
  const senha = () => { try { return window.__salinhaSenha || ''; } catch (e) { return ''; } };
  let saindo = false;
  // "volte direto para dentro deste prédio": chamado antes de um recarregamento pedido pelo app
  const marca = (txt) => { if (!dentro()) return; grava({ u: location.href, t: Date.now(), fixo: 1, txt: typeof txt === 'string' && txt ? txt : 'Atualizando a Salinha…', s: senha() }); };
  window.SALINHA_VOLTAR = marca;
  try { new MutationObserver(() => { const t = document.getElementById('toast'); if (t && /Recarregando/.test(t.textContent || '')) { const v = le(); if (!(v && v.fixo && Date.now() - v.t < 8000)) marca('Recarregando o prédio…'); } }).observe(document.body, { childList: true, subtree: true, characterData: true }); } catch (e) {}
  // F5 (ou o botão de recarregar do navegador) com a pessoa dentro do prédio: também volta direto
  addEventListener('pagehide', () => { if (saindo || !dentro()) return; const v = le(); if (v && v.fixo && Date.now() - v.t < 8000) return; grava({ u: location.href, t: Date.now(), txt: 'Voltando para o prédio…', s: senha() }); });
  // tela de espera na página atual (a mesma que a página seguinte mostra ao abrir): a troca não mostra nada no meio
  const cobre = (txt) => {
    if (document.getElementById('abrindo')) return;
    const ov = document.createElement('div'), box = document.createElement('div'), tx = document.createElement('span'); ov.id = 'abrindo'; ov.setAttribute('role', 'status'); tx.textContent = txt;
    ov.style.cssText = 'position:fixed;inset:0;z-index:9000;display:grid;place-items:center;background:#14161f;color:#f3f1ea;font:800 17px Nunito,system-ui,sans-serif;animation:none';
    box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:14px;padding:24px;text-align:center'; box.append(document.createElement('i'), tx); ov.append(box); document.body.append(ov);
  };
  // ir para outra tela do app: "entra" = cair direto dentro do prédio de destino (trocar de prédio)
  window.SALINHA_TROCA = (u, txt, entra) => {
    let abs = u; try { abs = new URL(u, location.href).href; } catch (e) {}
    txt = String(txt || 'Abrindo a Salinha…').slice(0, 60); saindo = true;
    try { sessionStorage.setItem('salinha.abrindo', JSON.stringify({ txt, t: Date.now() })); } catch (e) {}
    if (entra) grava({ u: abs, t: Date.now(), fixo: 1, txt }); else try { sessionStorage.removeItem(K); } catch (e) {}
    cobre(txt); setTimeout(() => { location.href = abs; }, 70);
  };

  const v = le(); try { sessionStorage.removeItem(K); } catch (e) {}
  if (!v || v.u !== location.href || document.getElementById('viagemCapa')) return;      // a viagem tem a própria chegada
  const idade = Date.now() - v.t; let tipo = ''; try { tipo = performance.getEntriesByType('navigation')[0].type; } catch (e) {}
  if (v.fixo ? idade > 120000 : (idade > 120000 || tipo !== 'reload')) return;
  // trava: no máximo 4 voltas automáticas por minuto (nunca fica recarregando e entrando sem parar)
  try { let c = JSON.parse(sessionStorage.getItem('salinha.voltas') || 'null'); if (!c || Date.now() - c.t > 60000) c = { n: 0, t: Date.now() }; if (c.n >= 4) return; c.n++; sessionStorage.setItem('salinha.voltas', JSON.stringify(c)); } catch (e) {}
  const txt = String(v.txt || 'Voltando para o prédio…').slice(0, 60), A = window.SALINHA_ABRINDO; let tira;
  if (A && A.segura(txt)) tira = () => A.solta();
  else {      // página sem a tela de espera própria: cobre por aqui
    const st = document.createElement('style');
    st.textContent = '#voltando{position:fixed;inset:0;z-index:999;display:grid;place-items:center;background:#14161f;color:#f3f1ea;font:800 17px Nunito,system-ui,sans-serif;transition:opacity .25s}#voltando div{display:flex;flex-direction:column;align-items:center;gap:14px}#voltando i{width:34px;height:34px;border-radius:50%;border:4px solid rgba(242,184,75,.25);border-top-color:#f2b84b;animation:voltaGira .8s linear infinite}@keyframes voltaGira{to{transform:rotate(360deg)}}';
    const ov = document.createElement('div'), box = document.createElement('div'), ic = document.createElement('i'), tx = document.createElement('span');
    ov.id = 'voltando'; tx.textContent = txt; box.append(ic, tx); ov.append(box); document.head.append(st); document.body.append(ov);
    tira = () => { ov.style.opacity = '0'; setTimeout(() => ov.remove(), 260); };
  }
  let clicou = 0, visto = 0, vezes = 0; const infoOk = () => { try { return !!(window.SALINHA && window.SALINHA.predio && window.SALINHA.predio()); } catch (e) { return false; } }; const t0 = Date.now(), fim = () => { clearInterval(iv); tira(); };
  const iv = setInterval(() => {
    if (dentro()) return fim();
    const b = document.getElementById('enter'), nm = document.getElementById('name'), agora = Date.now();
    if (!clicou) {
      if (!visto && document.querySelector('#lobby .wiz')) visto = agora;
      // só entra com o app inteiro carregado (quem entra antes dos módulos fica sem parte dos botões)
      const pronto = window.SALINHA_MODULOS_OK || (visto && agora - visto > 7000);
      // e com os dados do prédio na tela: apertar antes disso se perdia, e a pessoa ficava parada na porta
      if (pronto && infoOk() && b && !b.disabled && nm && nm.value.trim()) {
        const sp = document.getElementById('bpass');
        if (sp && !sp.value) { if (v.s) sp.value = v.s; else return fim(); }      // prédio com senha: a pessoa digita na tela normal
        clicou = agora; vezes++; b.click();
      }
    } else if (b && !b.disabled && vezes < 3 && agora - clicou > 900 && !(document.getElementById('toast') || {}).textContent) { clicou = agora; vezes++; b.click();      // o toque se perdeu: tenta de novo
    } else if (b && !b.disabled && agora - clicou > 2500) return fim();      // a entrada falhou (senha trocada, portaria...): mostra a tela normal
    else if (document.getElementById('ptEspera')) return fim();             // portaria: a tela de "aguardando" aparece
    if (agora - t0 > 45000) fim();
  }, 100);
})();

// Uma presença por conta: se a mesma conta entra em outra janela ou aparelho, a janela mais antiga sai do prédio
// e avisa. Assim não aparecem dois bonecos iguais com o mesmo nome. Cada janela anuncia "conta + quando entrou".
(() => {
  const S = window.SALINHA; if (!S || !S.on || window.SALINHA_SESSAO_UNICA) return; window.SALINHA_SESSAO_UNICA = true;
  const conta = () => (window.SALINHA_CONTA && window.SALINHA_CONTA.uid) || '';
  let desde = 0, timer = null, saindo = false;
  const anuncia = () => { const me = S.me && S.me(), c = conta(); if (!me || !c || saindo) return; try { S.send({ k: 'sessao', conta: c, desde, id: me.id }); } catch (e) {} };
  function pausa() {
    if (saindo) return; saindo = true; clearInterval(timer);
    try { sessionStorage.setItem('salinha.pausado', '1'); sessionStorage.setItem('salinha.deOnde', location.href); } catch (e) {}
    location.href = location.pathname;                                            // sai do prédio sem derrubar a outra janela
  }
  S.on('enter', () => { desde = Date.now(); clearInterval(timer); setTimeout(anuncia, 1500); timer = setInterval(anuncia, 20000); });
  S.on('msg', (d) => {
    if (!d || d.k !== 'sessao' || saindo) return; const me = S.me && S.me(), c = conta();
    if (!me || !c || d.conta !== c || d.id === me.id) return;
    if (d.desde > desde || (d.desde === desde && String(d.id) > String(me.id))) pausa();   // a outra é mais nova: ela fica
    else anuncia();                                                                       // a outra é mais velha: avisa para ela sair
  });
  // na tela de entrada, explica por que a janela saiu
  try {
    let rem = null; try { rem = JSON.parse(sessionStorage.getItem('salinha.removido') || 'null'); } catch (e) {}
    const pausada = sessionStorage.getItem('salinha.pausado'); if (pausada) sessionStorage.removeItem('salinha.pausado');
    if (pausada && (!rem || rem.tipo === 'outra_janela')) {      // expulso, banido ou prédio fechado têm o próprio aviso (moderacao.js)
      const deOnde = sessionStorage.getItem('salinha.deOnde'); sessionStorage.removeItem('salinha.deOnde'); if (rem) sessionStorage.removeItem('salinha.removido');
      const mostra = () => {
        if (!document.body) return setTimeout(mostra, 200);
        const st = document.createElement('style');
        st.textContent = '#sessaoAviso{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:90;max-width:min(520px,calc(100vw - 24px));display:flex;gap:12px;align-items:center;padding:12px 14px 12px 18px;border-radius:14px;background:#171a26;color:#f3f1ea;border:1.5px solid #f2b84b;box-shadow:0 14px 34px rgba(0,0,0,.45);font:700 14px/1.4 Nunito,system-ui,sans-serif}#sessaoAviso button{flex:none;border:0;border-radius:10px;padding:8px 12px;background:#f2b84b;color:#231a05;font:800 13px Nunito,system-ui,sans-serif;cursor:pointer}';
        const b = document.createElement('div'), t = document.createElement('span'), x = document.createElement('button');
        b.id = 'sessaoAviso'; b.setAttribute('role', 'status'); t.textContent = 'Você entrou na Salinha em outra janela ou aparelho, então esta saiu do prédio para não aparecer dois de você.'; x.type = 'button'; x.textContent = 'Fechar';
        const titulo = document.title; document.title = '⏸ Pausada · Salinha'; x.onclick = () => { b.remove(); document.title = titulo; }; b.append(t);
        if (deOnde && new URL(deOnde).origin === location.origin) { const aqui = document.createElement('button'); aqui.type = 'button'; aqui.textContent = 'Usar aqui'; aqui.onclick = () => { try { sessionStorage.setItem('salinha.voltar', JSON.stringify({ u: deOnde, t: Date.now(), fixo: 1, txt: 'Voltando para o prédio…' })); } catch (e) {} location.href = deOnde; }; b.append(aqui); x.style.background = 'rgba(255,255,255,.12)'; x.style.color = '#f3f1ea'; }
        b.append(x); document.head.append(st); document.body.append(b);      // fica na tela até a pessoa voltar a esta janela e escolher
      };
      mostra();
    }
  } catch (e) {}
})();

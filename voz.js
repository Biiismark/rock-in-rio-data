// Ajuda de voz: quando o navegador deste computador não consegue abrir nenhuma rota de áudio (VPN, extensão, firewall
// ou permissão do sistema), ou quando o microfone está bloqueado, mostra um cartão com o passo a passo para resolver.
(() => {
const S = window.SALINHA; if (!S || window.SALINHA_VOZ) return;
const { $, el } = S, ua = navigator.userAgent, MAC = /Macintosh/.test(ua) && !(navigator.maxTouchPoints > 1), WIN = /Windows/.test(ua);
const nav = /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'navegador';
const css = el('style');
css.textContent = `
#vzCard{position:fixed;z-index:78;left:50%;top:50%;transform:translate(-50%,-50%);width:min(460px,calc(100vw - 24px));max-height:86vh;overflow-y:auto;border-radius:22px;padding:18px;background:linear-gradient(170deg,#3a2530,#14161f 75%);border:1.5px solid rgba(255,140,140,.55);box-shadow:0 26px 60px rgba(0,0,0,.65);color:#f3f1ea;font-family:Nunito,system-ui,sans-serif}
#vzCard h3{margin:0;font:900 19px/1.2 "Bricolage Grotesque",Nunito,sans-serif}#vzCard p{margin:10px 0 0;font-size:14px;line-height:1.45;color:#e6e7ee;font-weight:700}
#vzCard ol{margin:12px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:8px;font-size:14px;line-height:1.4;font-weight:700}#vzCard ol b{color:#ffd066}
#vzCard .ac{display:flex;gap:8px;justify-content:flex-end;margin-top:16px}#vzCard button{border-radius:12px;padding:10px 14px;font:900 14px Nunito,system-ui,sans-serif;background:rgba(255,255,255,.1);color:#f3f1ea}#vzCard button.vai{background:linear-gradient(160deg,#ffd066,#f2a23c);color:#231a05}
`;
document.head.append(css);
const vistos = new Set();
function cartao(chave, titulo, texto, passos) {
  if (vistos.has(chave) || $('#vzCard')) return; vistos.add(chave);
  const c = el('div'), ol = el('ol'), ac = el('div', 'ac'), f = el('button', null, 'Fechar'), r = el('button', 'vai', 'Recarregar a página'); c.id = 'vzCard'; c.setAttribute('role', 'alertdialog'); f.type = r.type = 'button';
  passos.forEach((h) => { const li = el('li'); li.innerHTML = h; ol.append(li); }); f.onclick = () => c.remove(); r.onclick = () => location.reload(); ac.append(f, r);
  c.append(el('h3', null, titulo), el('p', null, texto), ol, ac); document.body.append(c);
}
const PASSOS_REDE = () => [
  'Desligue <b>VPN</b> e extensões de VPN, proxy ou "proteção de IP" do ' + nav + '. Para testar rápido, abra a Salinha numa <b>janela anônima</b>, que roda sem extensões.',
  MAC ? 'No Mac: <b>Ajustes do Sistema → Privacidade e Segurança → Rede Local</b> e ative o ' + nav + '.' : WIN ? 'No Windows: no antivírus ou firewall, permita o ' + nav + ' em redes privadas e públicas.' : 'Confira se algum antivírus ou firewall está bloqueando o ' + nav + '.',
  MAC ? 'Feche o ' + nav + ' por completo (<b>Cmd + Q</b>) e abra de novo.' : 'Feche o ' + nav + ' por completo e abra de novo.',
  'Se continuar, teste em outra rede (o 4G do celular como roteador, por exemplo): redes de empresa e de hotel às vezes bloqueiam chamadas.'
];
const PASSOS_MIC = () => [
  'Clique no <b>ícone ao lado do endereço</b> do site (cadeado ou ajustes) e mude <b>Microfone</b> para <b>Permitir</b>.',
  MAC ? 'No Mac: <b>Ajustes do Sistema → Privacidade e Segurança → Microfone</b> e ative o ' + nav + '.' : WIN ? 'No Windows: <b>Configurações → Privacidade e segurança → Microfone</b> e deixe os apps de área de trabalho usarem o microfone.' : 'Nos ajustes do aparelho, permita o microfone para o ' + nav + '.',
  'Recarregue a página.'
];
// 1) nenhuma rota de áudio normal (UDP) aparece neste navegador
let ruins = 0;
setInterval(() => {
  const game = $('#game'); if (!S.me() || !game || game.hidden) return; const now = performance.now(); let tent = 0, sem = 0;
  S.peers.forEach((p) => { if (!p.pc || p.linked || !p.dg || now - p.pcSince < 6000) return; tent++; if (!Object.keys(p.dg.loc || {}).some((k) => k === 'host' || k === 'srflx' || k === 'relay' || k === 'prflx')) sem++; });
  if (sem) ruins++; else if (tent === 0 && [...S.peers.values()].some((p) => p.linked)) ruins = 0;
  if (ruins >= 2) cartao('rede', 'Seu ' + nav + ' está bloqueando a chamada de voz', 'A Salinha não conseguiu abrir nenhuma rota de áudio neste computador. Quase sempre é VPN, extensão de privacidade, firewall ou uma permissão do sistema.', PASSOS_REDE());
}, 3000);
// 2) microfone bloqueado para o site
S.on('enter', () => setTimeout(async () => {
  try { if (!navigator.permissions || !navigator.permissions.query) return; const st = await navigator.permissions.query({ name: 'microphone' }); if (st.state === 'denied') cartao('mic', 'O microfone está bloqueado para a Salinha', 'Você entrou no mudo porque o ' + nav + ' não tem permissão de microfone neste site.', PASSOS_MIC()); } catch (e) {}
}, 3500));
// 3) botão "Ouvir": silencia a voz de todo mundo para você e desliga o seu microfone junto (como no Discord).
//    Ao voltar a ouvir, o microfone volta como estava; ligar o microfone enquanto não ouve também faz voltar a ouvir.
let surdo = false, micEstava = false, mexendo = false;
const micLigado = () => { const m = $('#bMic'); return !!m && !m.classList.contains('off'); };
const clicaMic = () => { const m = $('#bMic'); if (!m) return; mexendo = true; m.click(); setTimeout(() => { mexendo = false; }, 400); };
// quem foi silenciado só para mim (chamada.js marca data-calado) continua mudo mesmo com o Ouvir ligado;
// data-longe é a ligação em espera de quem acabou de sair do alcance
const aplicaSom = () => { document.querySelectorAll('#tiles audio').forEach((a) => { const m = surdo || a.dataset.calado === '1' || a.dataset.longe === '1'; if (a.muted !== m) a.muted = m; }); };
window.SALINHA_SOM = aplicaSom;
function botaoOuvir() {
  if ($('#bOuv') || !$('#bMic')) return;
  const b = el('button'); b.id = 'bOuv'; b.type = 'button';
  b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="6.5" rx="1.8"/><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.8"/></svg>';
  b.append(el('small', null, 'Ouvir'));
  const pinta = () => { b.classList.toggle('off', surdo); b.title = surdo ? 'Voltar a ouvir as pessoas' : 'Parar de ouvir as pessoas'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', surdo ? 'true' : 'false'); };
  b.onclick = () => {
    surdo = !surdo; aplicaSom(); pinta();
    if (surdo) { micEstava = micLigado(); if (micEstava) clicaMic(); }
    else { if (micEstava && !micLigado()) clicaMic(); micEstava = false; }
    S.toast(surdo ? 'Você não está ouvindo ninguém e o seu microfone foi desligado.' : 'Você voltou a ouvir as pessoas' + (micLigado() || mexendo ? ' e o microfone voltou.' : '.'), surdo ? 4500 : 2500);
  };
  // ligou o microfone enquanto não ouvia: volta a ouvir também
  $('#bMic').addEventListener('click', () => { if (mexendo || !surdo) return; setTimeout(() => { if (surdo && micLigado()) { surdo = false; micEstava = false; aplicaSom(); pinta(); S.toast('Você voltou a ouvir as pessoas.', 2500); } }, 300); });
  pinta(); $('#bMic').after(b);
}
const cssOuv = el('style'); cssOuv.textContent = '#bar #bOuv:not(.off){background:#2f8f68;color:#fff}'; document.head.append(cssOuv);
botaoOuvir(); S.on('enter', botaoOuvir); setInterval(aplicaSom, 400);
window.SALINHA_VOZ = { cartao: (q) => cartao(q + Date.now(), q === 'mic' ? 'O microfone está bloqueado para a Salinha' : 'Seu ' + nav + ' está bloqueando a chamada de voz', '', q === 'mic' ? PASSOS_MIC() : PASSOS_REDE()) };
})();

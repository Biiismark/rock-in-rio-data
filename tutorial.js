// Tutorial do primeiro acesso: um passeio guiado pelo que a Salinha faz, com destaque nos botões e passos que avançam
// sozinhos quando a pessoa faz o que foi pedido. Dá para pular a qualquer momento e rever depois pelo botão "?" no canto.
(() => {
const S = window.SALINHA; if (!S || window.SALINHA_TUTORIAL) return;
const { $, el, store } = S, toque = matchMedia('(pointer: coarse)').matches;
let passo = -1, caixa = null, foco = null, tm = 0, base = null;

const css = el('style');
css.textContent = `
#ttFoco{position:fixed;z-index:70;border-radius:16px;pointer-events:none;box-shadow:0 0 0 4px #ffd066,0 0 0 9999px rgba(8,9,14,.62);transition:all .35s cubic-bezier(.2,.9,.3,1);animation:ttPulsa 1.6s ease-in-out infinite}
@keyframes ttPulsa{50%{box-shadow:0 0 0 8px rgba(255,208,102,.55),0 0 0 9999px rgba(8,9,14,.62)}}
#ttCaixa{position:fixed;z-index:71;left:50%;bottom:118px;transform:translateX(-50%);width:min(440px,calc(100vw - 24px));border-radius:22px;padding:18px 18px 14px;background:linear-gradient(170deg,#262c4a,#14161f 75%);border:1.5px solid rgba(255,208,102,.55);box-shadow:0 0 0 6px rgba(242,184,75,.1),0 26px 60px rgba(0,0,0,.6);color:#f3f1ea;font-family:Nunito,system-ui,sans-serif;animation:ttEntra .35s cubic-bezier(.2,1.3,.4,1) both}
#ttCaixa.alto{bottom:auto;top:84px}
@keyframes ttEntra{from{opacity:0;transform:translateX(-50%) translateY(16px) scale(.96)}to{opacity:1;transform:translateX(-50%)}}
#ttCaixa .topo{display:flex;align-items:center;gap:12px}
#ttCaixa .topo i{font-style:normal;flex:none;width:46px;height:46px;border-radius:15px;display:grid;place-items:center;font-size:25px;background:linear-gradient(160deg,#ffd066,#f2a23c);box-shadow:0 4px 0 #b97f1c;animation:ttIcone .5s cubic-bezier(.2,1.6,.4,1) both}
@keyframes ttIcone{from{transform:scale(.4) rotate(-20deg)}to{transform:none}}
#ttCaixa h3{margin:0;font:900 19px/1.15 "Bricolage Grotesque",Nunito,system-ui,sans-serif;letter-spacing:-.01em}
#ttCaixa .topo small{display:block;color:#9aa0b8;font-weight:800;font-size:12px;margin-top:2px}
#ttCaixa .x{margin-left:auto;flex:none;width:34px;height:34px;border-radius:11px;background:rgba(255,255,255,.08);color:#cfd3e4;font-weight:900;font-size:15px}
#ttCaixa p{margin:12px 0 0;font-size:15px;line-height:1.5;color:#e6e7ee;font-weight:600}#ttCaixa p b{color:#ffd066;font-weight:900}
#ttCaixa kbd{font:900 12.5px Nunito,system-ui,sans-serif;background:#0d0f17;color:#ffd066;border:1px solid rgba(255,208,102,.35);border-radius:7px;padding:2px 7px}
#ttCaixa .tarefa{display:flex;align-items:center;gap:9px;margin-top:12px;padding:9px 12px;border-radius:13px;background:rgba(95,211,156,.1);border:1px dashed rgba(95,211,156,.5);font-weight:800;font-size:13.5px;color:#b9f5d8}
#ttCaixa .tarefa.feito{background:rgba(95,211,156,.22);border-style:solid}#ttCaixa .tarefa s{flex:none;width:20px;height:20px;border-radius:50%;border:2px solid #5fd39c;display:grid;place-items:center;text-decoration:none;font-size:12px;color:#06281a}#ttCaixa .tarefa.feito s{background:#5fd39c}
#ttCaixa .pe{display:flex;align-items:center;gap:8px;margin-top:14px}
#ttCaixa .pontos{display:flex;gap:5px;flex:1;flex-wrap:wrap}#ttCaixa .pontos s{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.2);transition:all .25s}#ttCaixa .pontos s.on{background:#ffd066;width:20px;border-radius:999px}
#ttCaixa .pe button{border-radius:12px;padding:10px 14px;font:900 14px Nunito,system-ui,sans-serif;background:rgba(255,255,255,.08);color:#f3f1ea}
#ttCaixa .pe button.vai{background:linear-gradient(160deg,#ffd066,#f2a23c);color:#231a05;box-shadow:0 4px 0 #b97f1c}#ttCaixa .pe button.vai:active{transform:translateY(3px);box-shadow:0 1px 0 #b97f1c}
#ttCaixa .pular{background:none!important;color:#9aa0b8!important;padding:10px 6px!important;font-size:13px!important}
#canto #bAjuda{font:900 19px "Bricolage Grotesque",Nunito,system-ui,sans-serif}
@media (max-width:760px){#ttCaixa{bottom:96px;padding:15px 14px 12px}#ttCaixa p{font-size:14.5px}#ttCaixa.alto{top:70px}}
@media (prefers-reduced-motion:reduce){#ttFoco,#ttCaixa,#ttCaixa .topo i{animation:none;transition:none}}
`;
document.head.append(css);

const K = (t) => '<kbd>' + t + '</kbd>';
// cada passo: ícone, título, texto (HTML fixo, escrito aqui), alvo a destacar, e uma tarefa opcional que avança sozinha
const PASSOS = [
  { i: '👋', t: () => 'Bem-vindo à Salinha, ' + (S.me() ? S.me().name : '') + '!', x: 'Este é o escritório do seu time. Em <b>um minuto</b> você aprende a andar, conversar, mostrar a tela e usar tudo o que tem por aqui.' },
  { i: '🕹️', t: () => 'Ande pelo prédio', x: toque ? 'Use o <b>controle</b> no canto da tela para andar, ou toque em qualquer lugar do chão que o boneco vai até lá. Empurre o controle até a borda para <b>correr</b>.' : 'Ande com ' + K('W') + K('A') + K('S') + K('D') + ' ou as setas, ou <b>clique no chão</b> que o boneco vai até lá. Segure ' + K('Shift') + ' para correr e aperte ' + K('Espaço') + ' para pular.',
    tarefa: 'Dê alguns passos para continuar', ini: () => { const m = S.me(); base = m ? [m.x, m.y] : null; }, ok: () => { const m = S.me(); return !!(m && base && Math.abs(m.x - base[0]) + Math.abs(m.y - base[1]) >= 2); } },
  { i: '🗣️', t: () => 'Chegou perto, a voz liga', x: 'O <b>círculo</b> em volta do seu boneco é o alcance da sua voz. Quem entra nele ouve você, e quem sai deixa de ouvir, como num escritório de verdade. Não precisa ligar para ninguém.' },
  { i: '🎙️', t: () => 'Microfone, câmera e tela', alvo: ['#bMic', '#bCam', '#bScr'], x: 'Aqui você <b>silencia o microfone</b>, liga a <b>câmera</b> e <b>compartilha a tela</b> com quem está na conversa. A tela compartilha pelo computador; no celular dá para assistir.' },
  { i: '🚪', t: () => 'Salas com porta', x: 'Cada sala tem uma <b>porta que abre quando você chega</b>. O que se fala lá dentro só ouve quem entrou: reunião, auditório, café, sala de jogos e por aí vai.' },
  { i: '🗺️', t: () => 'Chat, pessoas e mapa', alvo: ['#bChat', '#bPpl', '#bMap'], x: 'Mande mensagem no <b>Chat</b>, veja quem está online em <b>Pessoas</b> e abra o <b>Mapa</b> para ver quem está em cada sala e ir até lá com um toque.' },
  { i: '🧑‍🎨', t: () => 'Seu boneco, seu jeito', x: (toque ? 'Toque' : 'Clique') + ' no <b>seu boneco</b> para trocar o nome, o personagem, o cargo e o status. ' + (toque ? 'Toque' : 'Clique') + ' em outra pessoa para ver o perfil dela' + (toque ? '.' : ' e, chegando bem perto, aperte ' + K('F') + ' para dar um soquinho de brincadeira.') },
  { i: '📝', t: () => 'Reunião com ata automática', alvo: ['#bTrans', '#bRec'], alto: true, x: 'O botão de <b>folha</b> transcreve a conversa e, se você quiser, gera um <b>resumo por IA</b> no final. O botão <b>redondo</b> grava a tela com o som da conversa. Todo mundo é avisado.' },
  { i: '🔍', t: () => 'Zoom e tela cheia', alvo: ['#bZin', '#bZout', '#bFull'], alto: true, x: 'Aproxime, afaste ou coloque em <b>tela cheia</b>. ' + (toque ? 'Com dois dedos você dá zoom e, arrastando, olha em volta.' : 'A rodinha do mouse também dá zoom, e arrastando o mapa você olha em volta.') },
  { i: '🎱', t: () => 'Hora do intervalo', x: 'Na <b>sala de jogos</b> tem sinuca, totó e xadrez. No <b>lounge</b> a jukebox toca rádio ou Spotify. No <b>auditório</b> o telão mostra as vendas ao vivo. Chegue perto de cada um e aperte ' + (toque ? 'o botão amarelo' : K('E')) + '.' },
  { i: '🔗', t: () => 'Chame o time', alvo: ['#bLink'], x: 'Toque em <b>Convidar</b> para copiar o link do prédio e mandar para quem você quiser. A pessoa escolhe um boneco e pede para entrar; o dono do prédio aceita no aviso que aparece no alto da tela, e nas próximas vezes ela entra direto.' },
  { i: '🎉', t: () => 'Pronto, é com você!', x: 'Você já sabe o essencial. Para rever este passeio é só tocar no <b>?</b> no canto direito. Bom trabalho por aí!' }
];

function alvoDe(p) {
  if (!p.alvo) return null; let r = null;
  for (const sel of p.alvo) { const e = $(sel); if (!e || e.hidden || !e.offsetParent) continue; const b = e.getBoundingClientRect(); if (!b.width) continue; r = r ? { l: Math.min(r.l, b.left), t: Math.min(r.t, b.top), r: Math.max(r.r, b.right), b: Math.max(r.b, b.bottom) } : { l: b.left, t: b.top, r: b.right, b: b.bottom }; }
  return r;
}
function ajusta() {
  if (passo < 0) return; const p = PASSOS[passo], r = alvoDe(p);
  if (r) { if (!foco) { foco = el('div'); foco.id = 'ttFoco'; document.body.append(foco); } foco.style.left = r.l - 7 + 'px'; foco.style.top = r.t - 7 + 'px'; foco.style.width = r.r - r.l + 14 + 'px'; foco.style.height = r.b - r.t + 14 + 'px'; }
  else if (foco) { foco.remove(); foco = null; }
  if (caixa) caixa.classList.toggle('alto', !!(r && r.b > innerHeight - 190) || (!r && false));
}
function mostra(n) {
  passo = n; const p = PASSOS[n], ultimo = n === PASSOS.length - 1; if (caixa) caixa.remove(); if (p.ini) p.ini();
  caixa = el('div'); caixa.id = 'ttCaixa'; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-label', 'Tutorial da Salinha');
  const topo = el('div', 'topo'), tit = el('div'), x = el('button', 'x', '✕'), txt = el('p'), pe = el('div', 'pe'), pontos = el('div', 'pontos');
  x.type = 'button'; x.title = 'Fechar o tutorial'; x.onclick = fecha; tit.append(el('h3', null, p.t()), el('small', null, 'Passo ' + (n + 1) + ' de ' + PASSOS.length)); topo.append(el('i', null, p.i), tit, x);
  txt.innerHTML = p.x; caixa.append(topo, txt);
  let tar = null; if (p.tarefa) { tar = el('div', 'tarefa'); tar.append(el('s', null, ''), p.tarefa); caixa.append(tar); }
  PASSOS.forEach((_, k) => pontos.append(el('s', k === n ? 'on' : '')));
  const b = (t, c, f) => { const e = el('button', c, t); e.type = 'button'; e.onclick = f; return e; };
  pe.append(pontos); if (!ultimo) pe.append(b('Pular', 'pular', fecha)); if (n > 0) pe.append(b('Voltar', '', () => mostra(n - 1))); pe.append(b(ultimo ? 'Começar a usar' : 'Próximo', 'vai', () => (ultimo ? fecha() : mostra(n + 1))));
  caixa.append(pe); document.body.append(caixa); ajusta();
  clearInterval(tm); tm = setInterval(() => {
    if (passo !== n) return; ajusta(); const game = $('#game'); if (!game || game.hidden) { fecha(true); return; }
    if (tar && !tar.classList.contains('feito') && p.ok && p.ok()) { tar.classList.add('feito'); tar.firstChild.textContent = '✓'; tar.lastChild.textContent = 'Isso! Vamos para o próximo.'; setTimeout(() => { if (passo === n) mostra(n + 1); }, 900); }
  }, 250);
}
function fecha(semGuardar) { clearInterval(tm); passo = -1; if (caixa) { caixa.remove(); caixa = null; } if (foco) { foco.remove(); foco = null; } if (semGuardar !== true) store.set('tutorial', 1); }
function abre() { if (passo >= 0) return; const game = $('#game'); if (!game || game.hidden || !S.me()) return; if (S.closePops) S.closePops(); mostra(0); }
addEventListener('keydown', (e) => { if (passo < 0) return; if (e.key === 'Escape') fecha(); else if (e.key === 'Enter' && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) { e.preventDefault(); if (passo === PASSOS.length - 1) fecha(); else mostra(passo + 1); } });
addEventListener('resize', ajusta);

function botao() {
  const canto = $('#canto'); if (!canto || $('#bAjuda')) return;
  const b = el('button', null, '?'); b.id = 'bAjuda'; b.type = 'button'; b.title = 'Rever o tutorial'; b.setAttribute('aria-label', 'Rever o tutorial'); b.onclick = () => { b.blur(); abre(); }; canto.append(b);
}
S.on('enter', () => { setTimeout(botao, 700); if (!store.get('tutorial', 0) && !navigator.webdriver) setTimeout(abre, 1800); });          // navegador de teste automático não abre sozinho
window.SALINHA_TUTORIAL = { abre, fecha, passo: () => passo };
})();

// Tutorial do primeiro acesso: quatro passos curtos que avançam sozinhos quando a pessoa faz o que foi pedido, com "Pular"
// sempre à vista. Todo o resto (o que dá para fazer, ferramentas da equipe) só abre quando a pessoa pede, no botão "?".
// Tem também o passeio das ferramentas da Equipe (placa, foco, mesa pesada, mural, sino de venda, daily): ele mostra
// cada coisa acontecendo no próprio boneco da pessoa, e o dono vê os passos a mais de quem lidera o time.
(() => {
const S = window.SALINHA; if (!S || window.SALINHA_TUTORIAL) return;
const { $, el, store } = S, toque = matchMedia('(pointer: coarse)').matches;
// primeira visita: os outros convites e dicas (escaninho, escritórios, afiliados, reunião) esperam a próxima vez que a pessoa entrar
const novato = !store.get('tutorial', 0) && !navigator.webdriver; window.SALINHA_NOVATO = novato;
if (novato) { store.set('dicaMover', 1); store.set('dicaReuniao', 1); }      // o passeio já ensina a andar; a reunião está no "?"
let passo = -1, caixa = null, foco = null, tm = 0, base = null, lista = null, menu = null;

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
#ttCaixa.curto{width:min(360px,calc(100vw - 24px));padding:15px 15px 13px;border-radius:18px;background:#1b1f30}#ttCaixa.curto .topo i svg{width:25px;height:25px;fill:none;stroke:#231a05;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}
#ttCaixa.curto h3{font-size:18px}#ttCaixa.curto p{margin-top:10px}#ttCaixa.curto .pe .pular{padding:10px 14px!important;background:rgba(255,255,255,.1)!important;color:#f3f1ea!important;font-size:14px!important}
#canto #bAjuda{font:900 19px "Bricolage Grotesque",Nunito,system-ui,sans-serif}
#ttCaixa .pe button.extra{background:rgba(95,211,156,.16);color:#b9f5d8;border:1px solid rgba(95,211,156,.45)}
#ttMenu{position:fixed;z-index:72;display:flex;flex-direction:column;gap:6px;padding:8px;border-radius:18px;background:rgba(20,22,31,.97);border:1.5px solid rgba(255,208,102,.5);box-shadow:0 18px 44px rgba(0,0,0,.55);font-family:Nunito,system-ui,sans-serif;animation:ttEntra2 .22s ease both}
#ttMenu button{display:flex;align-items:center;gap:10px;text-align:left;border-radius:12px;padding:10px 12px;background:rgba(255,255,255,.06);color:#f3f1ea;font:800 14px Nunito,system-ui,sans-serif;white-space:nowrap}
#ttMenu button:hover{background:rgba(255,255,255,.13)}#ttMenu button i{font-style:normal;font-size:19px}#ttMenu button small{display:block;color:#9aa0b8;font-weight:700;font-size:12px}
#ttMenu button.novo::after{content:"novo";margin-left:auto;padding:2px 7px;border-radius:999px;background:#5fd39c;color:#06281a;font:900 11px Nunito,system-ui,sans-serif}
@keyframes ttEntra2{from{opacity:0;transform:translateX(8px)}to{opacity:1;transform:none}}
@media (max-width:760px){#ttCaixa{bottom:96px;padding:15px 14px 12px}#ttCaixa p{font-size:14.5px}#ttCaixa.alto{top:70px}}
@media (prefers-reduced-motion:reduce){#ttFoco,#ttCaixa,#ttCaixa .topo i{animation:none;transition:none}}
`;
document.head.append(css);

const K = (t) => '<kbd>' + t + '</kbd>';
// cada passo: ícone, título, texto (HTML fixo, escrito aqui), alvo a destacar, e uma tarefa opcional que avança sozinha
// o passeio de quem chega: quatro passos curtos, quase todos avançam sozinhos quando a pessoa faz o que está escrito
const ic = (d) => "<svg viewBox='0 0 24 24' aria-hidden='true'>" + d + '</svg>';
const alguem = () => { const me = S.me(); let q = null, bd = 1e9; if (me) S.peers.forEach((p) => { if (!p.known) return; const d = Math.hypot(p.x - me.x, p.y - me.y); if (d < bd) { bd = d; q = p; } }); return q && { p: q, d: bd }; };
const rapido = () => {
  const outro = alguem(), dono = !!(S.dono && S.dono()), dica = toque ? 'Toque' : 'Clique';
  return [
    { curto: 1, alto: toque, i: ic("<path d='M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3'/>"), t: () => 'Oi, ' + (S.me() ? S.me().name : '') + '! Dê uma volta', x: toque ? 'Toque no chão ou use o controle da esquerda.' : 'Clique no chão ou use as setas do teclado.',
      tarefa: 'Dê alguns passos', ini: () => { const m = S.me(); base = m ? [m.x, m.y] : null; }, ok: () => { const m = S.me(); return !!(m && base && Math.abs(m.x - base[0]) + Math.abs(m.y - base[1]) >= 2); } },
    { curto: 1, alvo: ['#bMic'], i: ic("<rect x='9' y='3' width='6' height='11' rx='3'/><path d='M5 11a7 7 0 0 0 14 0M12 18v3'/>"), t: () => 'Chegou perto, a voz liga', x: 'Quem está dentro do círculo do seu boneco ouve você. Este botão liga e desliga o seu microfone.',
      tarefa: outro ? 'Chegue perto de ' + outro.p.name : null, ok: () => { const q = alguem(); return !!q && q.d <= 3; }, botao: outro ? { t: 'Me leva', f: () => { const q = alguem(); if (q) S.goTo(q.p.x, q.p.y); } } : null },
    { curto: 1, alvo: ['#bPpl'], i: ic("<circle cx='9' cy='8' r='3.500'/><path d='M3 20c0-4 2.500-6 6-6s6 2 6 6M16 5a3.500 3.500 0 0 1 0 6.500M17.500 14.500c2.300.6 3.500 2.500 3.500 5.500'/>"), t: () => 'Ache qualquer pessoa', x: 'Aqui você vê quem está no prédio e vai até a pessoa.',
      tarefa: dica + ' em Pessoas', ok: () => { const p = $('#people'); return !!p && !p.hidden; }, sai: () => { if (S.closePops) S.closePops(); } },
    { curto: 1, alvo: dono ? ['#bLink'] : ['#bAjuda'], i: ic("<path d='M5 12.500l4.500 4.500L19 7.500'/>"), t: () => 'Pronto, é só isso', x: (dono ? 'Quando quiser, chame o time em <b>Convidar</b>. ' : '') + 'O resto você descobre andando. Se tiver dúvida, ' + (innerWidth < 761 ? 'toque no <b>+</b> da direita e depois no <b>?</b>.' : 'use o botão <b>?</b> no canto direito.') }
  ];
};

// o conteúdo completo: só abre quando a pessoa pede, no botão "?"
const TUDO = [
  { i: '🕹️', t: () => 'Ande pelo prédio', x: toque ? 'Use o <b>controle</b> no canto da tela para andar, ou toque em qualquer lugar do chão que o boneco vai até lá. Empurre o controle até a borda para <b>correr</b>.' : 'Ande com ' + K('W') + K('A') + K('S') + K('D') + ' ou as setas, ou <b>clique no chão</b> que o boneco vai até lá. Segure ' + K('Shift') + ' para correr e aperte ' + K('Espaço') + ' para pular.',
    tarefa: 'Dê alguns passos para continuar', ini: () => { const m = S.me(); base = m ? [m.x, m.y] : null; }, ok: () => { const m = S.me(); return !!(m && base && Math.abs(m.x - base[0]) + Math.abs(m.y - base[1]) >= 2); } },
  { i: '🗣️', t: () => 'Chegou perto, a voz liga', x: 'O <b>círculo</b> em volta do seu boneco é o alcance da sua voz. Quem entra nele ouve você, e quem sai deixa de ouvir, como num escritório de verdade. Não precisa ligar para ninguém.' },
  { i: '🎙️', t: () => 'Microfone, câmera e tela', alvo: ['#bMic', '#bCam', '#bScr'], x: 'Aqui você <b>silencia o microfone</b>, liga a <b>câmera</b> e <b>compartilha a tela</b> com quem está na conversa. A tela compartilha pelo computador; no celular dá para assistir.' },
  { i: '🚪', t: () => 'Salas com porta', x: 'Cada sala tem uma <b>porta que abre quando você chega</b>. O que se fala lá dentro só ouve quem entrou: reunião, auditório, café, sala de jogos e por aí vai.' },
  { i: '🗺️', t: () => 'Chat, pessoas e mapa', alvo: ['#bChat', '#bPpl', '#bMap'], x: 'Mande mensagem no <b>Chat</b>, veja quem está online em <b>Pessoas</b> e abra o <b>Mapa</b> para ver quem está em cada sala e ir até lá com um toque.' },
  { i: '🧑‍🎨', t: () => 'Seu boneco, seu jeito', x: (toque ? 'Toque' : 'Clique') + ' no <b>seu boneco</b> para trocar o nome, o personagem, o cargo e o status. ' + (toque ? 'Toque' : 'Clique') + ' em outra pessoa para ver o perfil dela' + (toque ? '.' : ' e, chegando bem perto, aperte ' + K('F') + ' para dar um soquinho de brincadeira.') },
  { i: '📝', t: () => 'Reunião com ata automática', alvo: ['#bTrans', '#bRec'], alto: true, x: 'O botão de <b>folha</b> transcreve a conversa e, se você quiser, gera um <b>resumo por IA</b> no final. O botão <b>redondo</b> grava a sua tela inteira, até quando você sai para um jogo ou outro programa. Todo mundo é avisado.' },
  { i: '🔍', t: () => 'Zoom e tela cheia', alvo: ['#bZin', '#bZout', '#bFull'], alto: true, x: 'Aproxime, afaste ou coloque em <b>tela cheia</b>. ' + (toque ? 'Com dois dedos você dá zoom e, arrastando, olha em volta.' : 'A rodinha do mouse também dá zoom, e arrastando o mapa você olha em volta.') },
  { i: '🎱', t: () => 'Hora do intervalo', x: 'Na <b>sala de jogos</b> tem sinuca, totó e xadrez. No <b>lounge</b> a jukebox toca rádio ou Spotify. No <b>auditório</b> o telão mostra as vendas ao vivo. Chegue perto de cada um e aperte ' + (toque ? 'o botão amarelo' : K('E')) + '.' },
  { i: '🔗', t: () => 'Chame o time', alvo: ['#bLink'], x: 'Toque em <b>Convidar</b> para copiar o link do prédio e mandar para quem você quiser. A pessoa escolhe um boneco e pede para entrar; o dono do prédio aceita no aviso que aparece no alto da tela, e nas próximas vezes ela entra direto.' }
];

// ---------- passeio das ferramentas da Equipe ----------
const E = () => window.SALINHA_EQUIPE, demo = (d) => { const e = E(); if (e && e.demo) e.demo(d); };
function corkPerto() {
  const m = S.map(), me = S.me(); if (!m || !m.cena || !me) return null; let best = null, bd = 1e9;
  (m.cena.walls || m.cena.wall || []).forEach((o) => { if (o.k !== 'cork') return; const d = Math.hypot(o.x - me.x, o.y + 1 - me.y); if (d < bd) { bd = d; best = o; } }); return best;
}
function equipe() {
  const dono = !!(S.dono && S.dono()), cork = corkPerto(), clique = toque ? 'Toque' : 'Clique', E2 = toque ? 'o botão amarelo' : K('E');
  const l = [
    { i: '🧭', t: () => 'Ferramentas da equipe', alvo: ['#bEquipe'], x: 'Tudo o que ajuda a <b>tocar o time</b> fica neste botão: <b>Equipe</b> (o ícone de pessoas). Ao tocar, abre um menu com cada parte pelo nome: placa, time, campanhas, relatório… Passando o mouse em qualquer botão do canto, aparece o nome dele. Vou mostrar cada coisa acontecendo no <b>seu boneco</b>, assim fica fácil de entender.' },
    { i: '📋', t: () => 'Placa na mesa', demo: { c: 'Loja da Bia', t: 'Criativos Black Friday', d: Date.now() - 42 * 60000 }, x: 'Olha em cima do seu boneco: é a sua <b>placa</b>. Ela mostra o <b>cliente</b>, a <b>tarefa</b> e <b>há quanto tempo</b> você está nela. Todo mundo vê, então ninguém precisa perguntar "o que você está fazendo?".<br>Você preenche em <b>Equipe → Minha placa</b>.' },
    { i: '📚', t: () => 'Mesa pesada', demo: { c: 'Loja da Bia', t: 'Criativos Black Friday', d: Date.now() - 42 * 60000, n: 9 }, x: 'Cada <b>tarefa aberta</b> vira um papel na pilha do seu lado. Com 8 ou mais, a pilha fica <b>vermelha e balança</b>: o dono vê de longe quem está sobrecarregado.<br>Suas tarefas ficam em <b>Equipe → Minha placa</b>; marque como feita e a pilha diminui.' },
    { i: '🔒', t: () => 'Modo foco', demo: { c: 'Loja da Bia', t: 'Criativos Black Friday', d: Date.now() - 42 * 60000, f: 1 }, x: 'Precisa se concentrar? Ligue o <b>modo foco</b>: você fica numa <b>cabine de vidro</b> e ninguém puxa conversa por voz. Quem chegar perto vê o botão <b>"Bater na porta"</b> e você escolhe se deixa entrar.' },
    { i: '🔔', t: () => 'Sino de venda', venda: 1, x: dono ? 'Quando sai uma venda, o <b>sino toca</b> e cai <b>confete em cima de quem vendeu</b>. Para saber de quem é, cada pessoa tem um <b>código</b> (ex.: <b>lucas</b>) que vai no link de venda dela: <b>?src=lucas</b> na Hotmart e Kiwify, <b>utm_content=lucas</b> na Eduzz. Você cadastra os códigos em <b>Equipe → Vendas por pessoa</b>.' : 'Quando sai uma venda sua, o <b>sino toca</b> e cai <b>confete em cima de você</b>. Para isso, o dono cadastra o seu <b>código de venda</b>, e você coloca ele no seu link (ex.: <b>?src=seunome</b>). Veja o seu em <b>Equipe → Minha placa</b>.' },
    { i: '🖼️', t: () => 'Mural de criativos', alto: true, x: cork ? 'O <b>quadro de cortiça</b> na parede de cada sala é o mural de aprovação. O designer <b>pendura a arte</b>; o dono <b>aprova</b> ou <b>devolve com comentário</b> e um alfinete no ponto do ajuste. Cada arte guarda as versões (v1, v2, v3), sem "qual é a final?".' : 'Nos mapas com <b>quadro de cortiça</b> na parede, ele vira o mural de aprovação: o designer pendura a arte e o dono aprova ou devolve com comentário.',
      tarefa: cork ? 'Chegue perto do quadro de cortiça' : null, ok: () => { const b = $('#jgPerto'); return !!(b && /mural/i.test(b.textContent)); },
      botao: cork ? { t: 'Me leva até lá', f: () => { const o = corkPerto(); if (o) S.goTo(Math.floor(o.x), o.y + 1); } } : null }
    ,{ i: '✨', t: () => 'Objetos vivos no mapa', x: 'Chegue perto e aperte o botão que aparece: <b>☕ máquina de café</b> (pausa e chama o time), <b>🍅 relógio</b> das salas de escritório (sprint de foco), <b>📅 agenda</b> na porta das salas de reunião, <b>📬 escaninho</b> nas mesas (escolha a sua e receba recados), <b>🌡️ termômetro da meta</b> no palco do auditório e a <b>🌱 planta do time</b>, que cresce com as tarefas concluídas.' }
    ,{ i: '🎤', t: () => 'Tarefas por voz', alvo: ['#bEquipe'], x: 'Com preguiça de digitar? Em <b>Equipe</b> → <b>Minha placa</b>, toque em <b>🎤 Falar</b> e diga tudo o que tem para fazer, do jeito que vier: "ligar pro João até as 15h, mandar a proposta da Clínica Sol…". A <b>IA separa em tarefas</b>, entende os <b>prazos</b> e você confere antes de pôr na mesa.' }
    ,{ i: '🎙️', t: () => 'Ata automática da reunião', alvo: ['#bTrans'], x: 'Na reunião, toque no botão de <b>transcrever</b> e escolha <b>com ata por IA</b>. Quando você parar, sai a <b>ata</b> e a lista de <b>tarefas de cada um</b>. Um toque em <b>"Mandar para as mesas"</b> e cada tarefa vira um papel na mesa da pessoa.' }
  ];
  if (dono) l.push(
    { i: '🔌', t: () => 'Ligar as vendas', x: 'Para as vendas chegarem, vá até o <b>telão do auditório</b>, aperte ' + E2 + ' e toque em <b>"Conectar minhas vendas"</b>. Lá estão os endereços para colar na <b>Hotmart, Kiwify, Eduzz, Stripe e Shopify</b>, com o passo a passo de cada uma. Depois mande uma <b>venda de teste</b> para ver o sino tocar.' },
    { i: '☀️', t: () => 'Daily na porta', x: 'Em <b>Equipe → Daily</b> você liga a daily. Na primeira entrada do dia, cada pessoa responde 3 perguntas: <b>o que fez ontem</b>, <b>o que vai fazer hoje</b> e <b>se algo está travando</b>. Quem está travado aparece primeiro, e você recebe um aviso.' },
    { i: '🏷️', t: () => 'Cargos', x: clique + ' no <b>boneco de alguém</b> e toque nos <b>cargos</b>: CEO, Co-CEO, Gestor de tráfego, Designer, Social media, Copywriter, Closer… Dá para dar <b>vários cargos</b> para a mesma pessoa, e as permissões somam. Ex.: com alguém no cargo <b>Designer</b>, só quem tem cargo de criação pendura artes no mural. Crie cargos novos em <b>Equipe → Cargos</b>.' },
    { i: '🏢', t: () => 'Escritórios dos times', x: 'No botão <b>Equipe</b> → <b>🏢 Escritórios</b>, dê uma <b>sala para cada time</b>: o nome do time vai para a <b>placa da porta</b>, você marca <b>quem é do time</b> (cada um recebe o caminho até a sala) e cria um <b>cartaz</b> que fica pendurado na parede. Dá para marcar o seu <b>escritório de CEO</b> e deixar a porta <b>só para o time</b>.' },
    { i: '📈', t: () => 'Telão de campanhas', x: 'No botão <b>Equipe</b>, toque em <b>📈 Campanhas</b>: lá você conecta o <b>Meta Ads</b> e liga cada conta a um <b>cliente</b>, à <b>sala</b> dele no mapa, ao <b>gestor</b> e a uma <b>meta de custo</b>. Se o custo por resultado dispara, a <b>sala fica vermelha</b> e toca um <b>alarme</b> para o gestor e para você.' },
    { i: '📊', t: () => 'Relatório de sexta', x: 'Toda <b>sexta à tarde</b> o relatório da semana fica pronto: vendas, tarefas concluídas, artes aprovadas, quem ficou travado e os destaques do time. Fica no botão <b>Equipe</b> → <b>📊 Relatório</b>, com um botão para <b>copiar e mandar no WhatsApp</b>.' },
    { i: '👀', t: () => 'O time inteiro num olhar', alvo: ['#bEquipe'], x: 'Em <b>Equipe → Time agora</b> você vê quem está no prédio, quem está em foco, quem está com a mesa cheia e o que cada um está fazendo. Em <b>Criativos</b>, quantas artes esperam você em cada mural, com um botão para ir até lá.' });
  l.push({ i: '🚀', t: () => 'Agora é com você!', alvo: ['#bEquipe'], x: dono ? 'Comece cadastrando os <b>códigos de venda</b> do time e ligando a <b>daily</b>. Para rever este passeio, toque no <b>?</b> e escolha <b>Ferramentas da equipe</b>.' : 'Comece preenchendo a sua <b>placa</b> e as suas <b>tarefas</b>. Para rever este passeio, toque no <b>?</b> e escolha <b>Ferramentas da equipe</b>.',
    botao: { t: dono ? 'Abrir o Equipe' : 'Preencher minha placa', f: () => { fecha(); const E2 = window.SALINHA_EQUIPE; if (E2 && E2.abrePainel) E2.abrePainel(dono ? null : 'Minha placa'); } } });
  return l;
}

let marca = 'tutorial';
function alvoDe(p) {
  if (!p.alvo) return null; let r = null;
  for (const sel of p.alvo) { const e = $(sel); if (!e || e.hidden || !e.offsetParent) continue; const b = e.getBoundingClientRect(); if (!b.width) continue; r = r ? { l: Math.min(r.l, b.left), t: Math.min(r.t, b.top), r: Math.max(r.r, b.right), b: Math.max(r.b, b.bottom) } : { l: b.left, t: b.top, r: b.right, b: b.bottom }; }
  return r;
}
function ajusta() {
  if (passo < 0) return; const p = lista[passo], r = alvoDe(p);
  if (r) { if (!foco) { foco = el('div'); foco.id = 'ttFoco'; document.body.append(foco); } foco.style.left = r.l - 7 + 'px'; foco.style.top = r.t - 7 + 'px'; foco.style.width = r.r - r.l + 14 + 'px'; foco.style.height = r.b - r.t + 14 + 'px'; }
  else if (foco) { foco.remove(); foco = null; }
  if (caixa) caixa.classList.toggle('alto', !!(r && r.b > innerHeight - 190) || !!p.alto);
}
function mostra(n) {
  passo = n; const p = lista[n], ultimo = n === lista.length - 1; if (caixa) caixa.remove(); if (p.ini) p.ini();
  demo(p.demo ? Object.assign({ c: '', t: '', d: 0, f: 0, n: 0, v: 0 }, p.demo) : null);
  if (p.venda) setTimeout(() => { const e = E(); if (passo === n && e && e.festa) e.festa(S.me(), 'venda', '+R$ 197,90'); }, 500);
  caixa = el('div'); caixa.id = 'ttCaixa'; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-label', 'Tutorial da Salinha');
  if (p.curto) caixa.classList.add('curto');
  const topo = el('div', 'topo'), tit = el('div'), x = el('button', 'x', '✕'), txt = el('p'), pe = el('div', 'pe'), pontos = el('div', 'pontos');
  x.type = 'button'; x.title = 'Fechar o tutorial'; x.onclick = fecha; tit.append(el('h3', null, p.t())); if (!p.curto) tit.append(el('small', null, 'Passo ' + (n + 1) + ' de ' + lista.length)); const ico = el('i'); if (p.curto) ico.innerHTML = p.i; else ico.textContent = p.i; topo.append(ico, tit); if (!p.curto) topo.append(x);
  txt.innerHTML = p.x; caixa.append(topo, txt);
  let tar = null; if (p.tarefa) { tar = el('div', 'tarefa'); tar.append(el('s', null, ''), p.tarefa); caixa.append(tar); }
  lista.forEach((_, k) => pontos.append(el('s', k === n ? 'on' : '')));
  const b = (t, c, f) => { const e = el('button', c, t); e.type = 'button'; e.onclick = f; return e; };
  pe.append(pontos); if (!ultimo) pe.append(b('Pular', 'pular', fecha)); if (n > 0 && !p.curto) pe.append(b('Voltar', '', () => mostra(n - 1))); if (p.botao) pe.append(b(p.botao.t, 'extra', p.botao.f)); pe.append(b(ultimo ? (p.botao ? 'Fechar' : 'Começar a usar') : 'Próximo', 'vai', () => (ultimo ? fecha() : segue(n))));
  caixa.append(pe); document.body.append(caixa); ajusta();
  clearInterval(tm); tm = setInterval(() => {
    if (passo !== n) return; ajusta(); const game = $('#game'); if (!game || game.hidden) { fecha(true); return; }
    if (tar && !tar.classList.contains('feito') && p.ok && p.ok()) { tar.classList.add('feito'); tar.firstChild.textContent = '✓'; tar.lastChild.textContent = p.curto ? 'Isso!' : 'Isso! Vamos para o próximo.'; setTimeout(() => { if (passo === n) segue(n); }, p.curto && p.sai ? 1600 : 900); }
  }, 250);
}
const segue = (n) => { const p = lista[n]; if (p.sai) p.sai(); mostra(n + 1); };
function fecha(semGuardar) { if (passo >= 0 && lista[passo].sai) lista[passo].sai(); clearInterval(tm); passo = -1; demo(null); if (caixa) { caixa.remove(); caixa = null; } if (foco) { foco.remove(); foco = null; } if (semGuardar !== true) store.set(marca, 1); }
function mostraLista(l, chave) { if (caixa) { caixa.remove(); caixa = null; } passo = -1; lista = l; marca = chave; mostra(0); }
function abre(qual) {
  if (passo >= 0) return; const game = $('#game'); if (!game || game.hidden || !S.me()) return; if (S.closePops) S.closePops();
  const J = window.SALINHA_JOGOS; if (J && J.fechar) J.fechar(); fechaMenu();
  if (qual === 'equipe') mostraLista(equipe(), 'tutorialEquipe'); else if (qual === 'tudo') mostraLista(TUDO, 'tutorialTudo'); else mostraLista(rapido(), 'tutorial');
}
function fechaMenu() { if (menu) { menu.remove(); menu = null; } }
function escolhe(b) {
  if (menu) { fechaMenu(); return; } const r = b.getBoundingClientRect(); menu = el('div'); menu.id = 'ttMenu';
  const op = (i, t, sub, f, cls) => { const x = el('button', cls || ''); x.type = 'button'; const d = el('span'); d.append(t, el('small', null, sub)); x.append(el('i', null, i), d); x.onclick = f; return x; };
  menu.append(op('🏢', 'Passeio rápido', 'O básico, em quatro passos', () => abre()), op('📖', 'Tudo que dá para fazer', 'Salas, reunião, chat, mapa e jogos', () => abre('tudo')), op('🧭', 'Ferramentas da equipe', 'Placa, foco, mural, sino de venda e daily', () => abre('equipe'), store.get('tutorialEquipe', 0) ? '' : 'novo'));
  document.body.append(menu); const m = menu.getBoundingClientRect();
  menu.style.left = Math.max(8, r.left - m.width - 10) + 'px'; menu.style.top = Math.min(innerHeight - m.height - 8, Math.max(8, r.top + r.height / 2 - m.height / 2)) + 'px';
  setTimeout(() => addEventListener('pointerdown', function f(e) { if (menu && !menu.contains(e.target) && e.target !== b) { fechaMenu(); removeEventListener('pointerdown', f, true); } else if (!menu) removeEventListener('pointerdown', f, true); }, true), 0);
}
addEventListener('keydown', (e) => { if (e.key === 'Escape') fechaMenu(); if (passo < 0) return; if (e.key === 'Escape') fecha(); else if (e.key === 'Enter' && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) { e.preventDefault(); if (passo === lista.length - 1) fecha(); else segue(passo); } });
addEventListener('resize', ajusta);

function botao() {
  const canto = $('#canto'); if (!canto || $('#bAjuda')) return;
  const b = el('button', null, '?'); b.id = 'bAjuda'; b.type = 'button'; b.title = 'Rever o tutorial'; b.setAttribute('aria-label', 'Rever o tutorial'); b.onclick = () => { b.blur(); escolhe(b); }; canto.append(b);
}
S.on('enter', () => {
  setTimeout(botao, 700); if (navigator.webdriver) return;          // navegador de teste automático não abre sozinho
  if (store.get('tutorial', 0)) return;                             // quem já viu não vê de novo; as ferramentas da equipe ficam no "?"
  let n = 0; const t = setInterval(() => { if (++n > 240 || passo >= 0) { clearInterval(t); return; } if ($('#eqDaily') || $('#portaria') || $('#jogo') || $('#fjTela') || document.hidden) return; clearInterval(t); abre(); }, 900);
});
window.SALINHA_TUTORIAL = { abre, fecha, passo: () => passo };
})();
